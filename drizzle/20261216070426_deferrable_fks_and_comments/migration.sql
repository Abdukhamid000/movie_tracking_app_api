ALTER TABLE "movie_actors" ALTER CONSTRAINT "movie_actors_movie_id_movies_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "movie_actors" ALTER CONSTRAINT "movie_actors_actor_id_actors_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "movie_genres" ALTER CONSTRAINT "movie_genres_movie_id_movies_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "movie_genres" ALTER CONSTRAINT "movie_genres_genre_id_genres_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "movies" ALTER CONSTRAINT "movies_director_id_directors_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "reviews" ALTER CONSTRAINT "reviews_user_id_users_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "reviews" ALTER CONSTRAINT "reviews_movie_id_movies_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "watchlist_movies" ALTER CONSTRAINT "watchlist_movies_watchlist_id_watchlists_user_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "watchlist_movies" ALTER CONSTRAINT "watchlist_movies_movie_id_movies_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "watchlists" ALTER CONSTRAINT "watchlists_user_id_users_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
COMMENT ON COLUMN "movie_actors"."cast_order" IS '1 = top billed / lead role';
