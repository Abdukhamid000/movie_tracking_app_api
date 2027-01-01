import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';

// Drizzle cannot express DEFERRABLE foreign keys, column comments or EXCLUDE
// constraints. All are applied by hand-written SQL in the migrations. Adding a foreign key, or changing
// its delete rule (which recreates it), needs `ALTER CONSTRAINT ... DEFERRABLE`
// added to the generated migration.

export const userRoles = pgEnum('user_roles', ['admin', 'user']);

export const bookingStatus = pgEnum('booking_status', [
  'pending',
  'paid',
  'canceled',
  'expired',
]);

export const users = pgTable('users', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  name: varchar('name', { length: 255 }),
  role: userRoles('role').notNull().default('user'),
  password: varchar('password', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 16 }).notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const watchlists = pgTable('watchlists', {
  userId: integer('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const directors = pgTable('directors', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  name: varchar('name', { length: 255 }).notNull(),
});

export const movies = pgTable(
  'movies',
  {
    id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
    directorId: integer('director_id')
      .notNull()
      .references(() => directors.id, { onDelete: 'restrict' }),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'),
    releaseYear: integer('release_year').notNull(),
    /** In minutes. */
    duration: integer('duration').notNull(),
    imageKey: varchar('image_key', { length: 255 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('movies_director_id_title_release_year_idx').on(
      t.directorId,
      t.title,
      t.releaseYear,
    ),
    index('movies_release_year_idx').on(t.releaseYear),
    index('movies_title_trgm_idx').using('gin', t.title.op('gin_trgm_ops')),
  ],
);

export const halls = pgTable('halls', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  name: varchar('name', { length: 255 }).notNull(),
  rowCount: integer('row_count').notNull(),
  seatCount: integer('seat_count').notNull(),
});

export const seats = pgTable(
  'seats',
  {
    id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
    hallId: integer('hall_id')
      .notNull()
      .references(() => halls.id, { onDelete: 'cascade' }),
    active: boolean('active').notNull().default(true),
    row: varchar('row', { length: 2 }).notNull(),
    seatNumber: integer('seat_number').notNull(),
  },
  (t) => [
    uniqueIndex('seats_hall_id_row_seat_number_idx').on(
      t.hallId,
      t.row,
      t.seatNumber,
    ),
  ],
);

// The migration also adds `showtimes_no_overlap_excl`, an EXCLUDE constraint that
// rejects overlapping showtimes in one hall (SQLSTATE 23P01).
export const showtimes = pgTable(
  'showtimes',
  {
    id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
    hallId: integer('hall_id')
      .notNull()
      .references(() => halls.id, { onDelete: 'restrict' }),
    movieId: integer('movie_id')
      .notNull()
      .references(() => movies.id, { onDelete: 'restrict' }),
    price: numeric('price', { precision: 10, scale: 2 }).notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('showtimes_hall_id_starts_at_idx').on(t.hallId, t.startsAt),
    index('showtimes_movie_id_idx').on(t.movieId),
  ],
);

export const bookings = pgTable(
  'bookings',
  {
    id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
    showtimeId: integer('showtime_id')
      .notNull()
      .references(() => showtimes.id, { onDelete: 'restrict' }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    totalPrice: numeric('total_price', { precision: 10, scale: 2 }).notNull(),
    status: bookingStatus('status').notNull().default('pending'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('bookings_user_id_idx').on(t.userId),
    index('bookings_showtime_id_idx').on(t.showtimeId),
    index('bookings_status_expires_at_idx').on(t.status, t.expiresAt),
  ],
);

export const bookingSeats = pgTable(
  'booking_seats',
  {
    bookingId: integer('booking_id')
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    seatId: integer('seat_id')
      .notNull()
      .references(() => seats.id, { onDelete: 'restrict' }),
    showtimeId: integer('showtime_id')
      .notNull()
      .references(() => showtimes.id),
  },
  // A seat can be booked only once per showtime.
  (t) => [primaryKey({ columns: [t.showtimeId, t.seatId] })],
);

export const watchlistMovies = pgTable(
  'watchlist_movies',
  {
    watchlistId: integer('watchlist_id')
      .notNull()
      .references(() => watchlists.userId, { onDelete: 'cascade' }),
    movieId: integer('movie_id')
      .notNull()
      .references(() => movies.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.watchlistId, t.movieId] })],
);

export const actors = pgTable('actors', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  name: varchar('name', { length: 255 }).notNull(),
  birthDate: date('birth_date'),
  bio: text('bio'),
});

export const movieActors = pgTable(
  'movie_actors',
  {
    movieId: integer('movie_id')
      .notNull()
      .references(() => movies.id, { onDelete: 'cascade' }),
    actorId: integer('actor_id')
      .notNull()
      .references(() => actors.id),
    characterName: varchar('character_name', { length: 255 }),
    /** 1 = top billed / lead role */
    castOrder: integer('cast_order'),
  },
  (t) => [primaryKey({ columns: [t.movieId, t.actorId] })],
);

export const genres = pgTable('genres', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  name: varchar('name', { length: 255 }).notNull().unique(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
});

export const movieGenres = pgTable(
  'movie_genres',
  {
    movieId: integer('movie_id')
      .notNull()
      .references(() => movies.id, { onDelete: 'cascade' }),
    genreId: integer('genre_id')
      .notNull()
      .references(() => genres.id),
  },
  (t) => [
    primaryKey({ columns: [t.movieId, t.genreId] }),
    index('movie_genres_genre_id_idx').on(t.genreId),
  ],
);

export const reviews = pgTable(
  'reviews',
  {
    id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
    title: varchar('title', { length: 255 }),
    body: text('body'),
    userId: integer('user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    movieId: integer('movie_id')
      .notNull()
      .references(() => movies.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex('reviews_user_id_movie_id_idx').on(t.userId, t.movieId),
    index('reviews_movie_id_idx').on(t.movieId),
    check('reviews_rating_check', sql`${t.rating} >= 1 AND ${t.rating} <= 10`),
  ],
);
