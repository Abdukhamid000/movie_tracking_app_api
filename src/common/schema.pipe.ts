import {
  StandardSchemaValidationPipe,
  type ArgumentMetadata,
} from '@nestjs/common';

/**
 * Validates like `@Body({ schema })`, but Swagger doesn't see the schema.
 * Use it with `@ApiBody()`, which Swagger ignores when `@Body()` has a schema.
 */
export class SchemaPipe extends StandardSchemaValidationPipe {
  constructor(private readonly schema: ArgumentMetadata['schema']) {
    super();
  }

  override transform<T>(value: T, metadata: ArgumentMetadata) {
    return super.transform(value, { ...metadata, schema: this.schema });
  }
}
