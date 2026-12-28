import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { DataInterceptor } from './common/data.interceptor.js';
import type { Env } from './config/env.schema.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Closes the database pool on SIGTERM/SIGINT.
  app.enableShutdownHooks();
  app.useSecurityHeaders();
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useGlobalInterceptors(new DataInterceptor());

  // The docs routes bypass guards, so they are not exposed in production.
  if (process.env.NODE_ENV !== 'production') {
    const openApiConfig = new DocumentBuilder()
      .setTitle('Movie Tracking API')
      .setVersion('1.0')
      .addBearerAuth()
      // Sends the token with every request, so controllers need no decorator.
      .addSecurityRequirements('bearer')
      .build();
    SwaggerModule.setup('api', app, () =>
      SwaggerModule.createDocument(app, openApiConfig),
    );
  }

  const config = app.get<ConfigService<Env, true>>(ConfigService);
  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
