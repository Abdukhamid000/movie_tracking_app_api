import { sql } from 'drizzle-orm';
import {
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';

// Drizzle cannot express DEFERRABLE foreign keys or column comments. Both are
// applied by hand-written SQL in the migrations. Adding a foreign key, or changing
// its delete rule (which recreates it), needs `ALTER CONSTRAINT ... DEFERRABLE`
// added to the generated migration.

export const userRoles = pgEnum('user_roles', ['admin', 'user']);

export const users = pgTable('users', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  name: varchar('name', { length: 255 }),
  role: userRoles('role').notNull().default('user'),
  password: varchar('password', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 16 }).notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const watchlists = pgTable('watchlists', {
  userId: integer('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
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
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('movies_director_id_title_release_year_idx').on(
      t.directorId,
      t.title,
      t.releaseYear,
    ),
    index('movies_release_year_idx').on(t.releaseYear),
  ],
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
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('reviews_user_id_movie_id_idx').on(t.userId, t.movieId),
    index('reviews_movie_id_idx').on(t.movieId),
    check('reviews_rating_check', sql`${t.rating} >= 1 AND ${t.rating} <= 10`),
  ],
);
