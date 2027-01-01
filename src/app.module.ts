import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { StorageModule } from '@nestjs/storage';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { envSchema } from './config/env.schema.js';
import { DatabaseModule } from './database/database.module.js';
import { DirectorsModule } from './directors/directors.module.js';
import { AuthGuard } from './guards/jwt-auth.guard.js';
import { HallsModule } from './halls/halls.module.js';
import { MoviesModule } from './movies/movies.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { ShowtimesModule } from './showtimes/showtimes.module.js';
import { createStorageOptions } from './storage/storage.config.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema,
    }),
    StorageModule.forRootAsync({
      inject: [ConfigService],
      useFactory: createStorageOptions,
    }),
    // At most 100 requests a minute to each route, per IP address.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    ScheduleModule.forRoot(),
    DatabaseModule,
    AuthModule,
    UsersModule,
    DirectorsModule,
    MoviesModule,
    ReviewsModule,
    HallsModule,
    ShowtimesModule,
    BookingsModule,
  ],
  // Guards run in this order, so requests with a bad token are counted too.
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AppModule {}
