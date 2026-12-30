import { DrizzleQueryError } from 'drizzle-orm/errors';
import { DatabaseError } from 'pg';

// https://www.postgresql.org/docs/current/errcodes-appendix.html
const UNIQUE_VIOLATION = '23505';
const FOREIGN_KEY_VIOLATION = '23503';
const RESTRICT_VIOLATION = '23001';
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

/** A row can't be deleted because others point to it with `onDelete: 'restrict'`. */
export function isRestrictViolation(e: unknown) {
  return (
    e instanceof DrizzleQueryError &&
    e.cause instanceof DatabaseError &&
    e.cause.code === RESTRICT_VIOLATION
  );
}

export function isExclusionViolation(e: unknown) {
  return (
    e instanceof DrizzleQueryError &&
    e.cause instanceof DatabaseError &&
    e.cause.code === EXCLUSION_VIOLATION
  );
}
