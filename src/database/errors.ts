import { DrizzleQueryError } from 'drizzle-orm/errors';
import { DatabaseError } from 'pg';

// https://www.postgresql.org/docs/current/errcodes-appendix.html
const UNIQUE_VIOLATION = '23505';
const FOREIGN_KEY_VIOLATION = '23503';
const EXCLUSION_VIOLATION = '23P01';

/** Drizzle wraps the Postgres error, so the original one is in `cause`. */
export function isUniqueViolation(e: unknown) {
  return (
    e instanceof DrizzleQueryError &&
    e.cause instanceof DatabaseError &&
    e.cause.code === UNIQUE_VIOLATION
  );
}

export function isForeignKeyViolation(e: unknown) {
  return (
    e instanceof DrizzleQueryError &&
    e.cause instanceof DatabaseError &&
    e.cause.code === FOREIGN_KEY_VIOLATION
  );
}

export function isExclusionViolation(e: unknown) {
  return (
    e instanceof DrizzleQueryError &&
    e.cause instanceof DatabaseError &&
    e.cause.code === EXCLUSION_VIOLATION
  );
}
