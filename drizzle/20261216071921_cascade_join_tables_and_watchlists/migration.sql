ALTER TABLE "movie_actors" DROP CONSTRAINT "movie_actors_movie_id_movies_id_fkey", ADD CONSTRAINT "movie_actors_movie_id_movies_id_fkey" FOREIGN KEY ("movie_id") REFERENCES "movies"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "movie_genres" DROP CONSTRAINT "movie_genres_movie_id_movies_id_fkey", ADD CONSTRAINT "movie_genres_movie_id_movies_id_fkey" FOREIGN KEY ("movie_id") REFERENCES "movies"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "watchlist_movies" DROP CONSTRAINT "watchlist_movies_watchlist_id_watchlists_user_id_fkey", ADD CONSTRAINT "watchlist_movies_watchlist_id_watchlists_user_id_fkey" FOREIGN KEY ("watchlist_id") REFERENCES "watchlists"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "watchlists" DROP CONSTRAINT "watchlists_user_id_users_id_fkey", ADD CONSTRAINT "watchlists_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "movie_actors" ALTER CONSTRAINT "movie_actors_movie_id_movies_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "movie_genres" ALTER CONSTRAINT "movie_genres_movie_id_movies_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "watchlist_movies" ALTER CONSTRAINT "watchlist_movies_watchlist_id_watchlists_user_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "watchlists" ALTER CONSTRAINT "watchlists_user_id_users_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;
