# Movie Tracking API

A REST API for a cinema. Visitors can browse movies, showtimes and reviews. Users can write reviews and book seats. Admins manage movies, halls and showtimes.

Built with [NestJS 12](https://docs.nestjs.com), PostgreSQL 18, [Drizzle ORM](https://orm.drizzle.team) and [Zod](https://zod.dev).

## Features

- Register and log in with a phone number and password (JWT)
- Movie list with title search and preview images
- Showtimes, with free and booked seats for each one
- Seat booking: a seat can be booked only once per showtime, and an unpaid booking expires after 5 minutes
- Reviews: one per user for each movie, and only the author can edit or delete it
- Admin-only routes
- Rate limiting

## Getting started

You need Node.js 24, pnpm and Docker.

**1. Install the packages**

```bash
pnpm install
```

**2. Create a `.env` file** in the project folder

```bash
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=change-me
DB_NAME=movies

# At least 32 characters. Create one with: openssl rand -base64 48
JWT_SECRET=

STORAGE_DRIVER=local
IMAGES_URL=http://localhost:3000/images
```

**3. Start the database and create the tables**

```bash
docker compose up -d db
pnpm exec drizzle-kit migrate
```

**4. Start the API**

```bash
pnpm start:dev
```

The API runs on `http://localhost:3000`. Swagger is on [`/api`](http://localhost:3000/api), except when `NODE_ENV=production`.

### Create the first admin

New users always get the `user` role. Register with `POST /users`, then change the role in the database:

```bash
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

```sql
UPDATE users SET role = 'admin' WHERE phone = '+998901234567';
```

To get something to book, create a director, a movie, a hall (its seats are created automatically) and a showtime, in that order.

## Environment variables

| Variable                                                  | Required  | Description                                         |
| --------------------------------------------------------- | --------- | --------------------------------------------------- |
| `PORT`                                                    | no        | Port of the API. Default: `3000`                    |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | yes       | PostgreSQL connection                               |
| `JWT_SECRET`                                              | yes       | Signs the login tokens. At least 32 characters      |
| `IMAGES_URL`                                              | yes       | Public address of the images, without the file name |
| `STORAGE_DRIVER`                                          | no        | `local` (default) or `s3`                           |
| `S3_REGION`, `S3_BUCKET`                                  | with `s3` | Where the images are stored                         |
| `S3_ENDPOINT`                                             | no        | For S3-compatible services such as Cloudflare R2    |

With `local`, images are saved in `storage/images`. With `s3`, the AWS credentials are also needed (`AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`), and `IMAGES_URL` must point to the bucket's public address.

## API

Send the token from `POST /auth/login` with every request that needs a login:

```
Authorization: Bearer <accessToken>
```

Successful JSON responses are wrapped in `data`:

```json
{ "data": { "id": 1, "title": "Doom" } }
```

| Method   | Route                          | Access | Description                                                               |
| -------- | ------------------------------ | ------ | ------------------------------------------------------------------------- |
| `POST`   | `/users`                       | public | Register                                                                  |
| `POST`   | `/auth/login`                  | public | Log in. The token is valid for 1 hour                                     |
| `GET`    | `/movies?title=`               | public | List or search movies                                                     |
| `GET`    | `/movies/:id`                  | public | One movie                                                                 |
| `GET`    | `/movies/:id/reviews`          | public | Reviews of a movie, newest first                                          |
| `GET`    | `/images/:file`                | public | A movie image (local storage)                                             |
| `GET`    | `/showtimes?movieId=`          | public | Upcoming showtimes, soonest first                                         |
| `GET`    | `/showtimes/:id/seats`         | public | All seats of the hall, with `isBooked`                                    |
| `GET`    | `/directors`                   | user   | List directors                                                            |
| `POST`   | `/reviews`                     | user   | Write a review                                                            |
| `PATCH`  | `/reviews/:id`                 | author | Edit the title or body                                                    |
| `DELETE` | `/reviews/:id`                 | author | Delete a review                                                           |
| `POST`   | `/bookings`                    | user   | Book seats for a showtime                                                 |
| `GET`    | `/bookings`                    | user   | Your bookings                                                             |
| `POST`   | `/directors`                   | admin  | Add a director                                                            |
| `POST`   | `/movies`                      | admin  | Add a movie. Multipart form with a JPEG, PNG or WebP `image`, up to 5 MiB |
| `DELETE` | `/movies/:id`                  | admin  | Delete a movie that has no showtimes                                      |
| `POST`   | `/halls`                       | admin  | Add a hall and its seats                                                  |
| `POST`   | `/halls/:id/seats`             | admin  | Add one seat                                                              |
| `POST`   | `/showtimes`                   | admin  | Add a showtime. Showtimes in one hall can't overlap                       |
| `GET`    | `/users`                       | admin  | List users                                                                |
| `GET`    | `/admin/bookings?page=&limit=` | admin  | All bookings                                                              |

**Rate limits**, per IP address: 100 requests a minute to each route, and 5 a minute for login and register. Images have no limit. Over the limit, the API answers `429`.

## Not finished yet

- Paying for a booking, so for now every booking expires
- Canceling a booking
- Updating movies, and updating or deleting directors, showtimes and users
- Watchlists, actors and genres (only the tables exist)
- CORS for a web client on another address
- Automated tests: the generated ones don't pass yet

Some of these routes already appear in Swagger, but they only return placeholder text.

## Scripts

| Command                          | Description                                                |
| -------------------------------- | ---------------------------------------------------------- |
| `pnpm start:dev`                 | Start and restart on changes                               |
| `pnpm build`                     | Compile to `dist`                                          |
| `pnpm start:prod`                | Run the compiled app                                       |
| `pnpm lint`                      | Check the code with oxlint                                 |
| `pnpm format`                    | Format the code with Prettier                              |
| `pnpm test`                      | Run the tests                                              |
| `pnpm exec drizzle-kit generate` | Create a migration after changing `src/database/schema.ts` |
| `pnpm exec drizzle-kit migrate`  | Apply new migrations                                       |

## Project structure

```
drizzle/            SQL migrations
src/
  auth/             login
  bookings/         bookings, and the job that expires them
  common/           shared pipes, interceptors and pagination
  config/           environment variable checks
  database/         schema, connection and error helpers
  decorators/       @Public() and @UserId()
  directors/  halls/  movies/  reviews/  showtimes/  users/
  guards/           login and admin checks
  storage/          local or S3 image storage
```
