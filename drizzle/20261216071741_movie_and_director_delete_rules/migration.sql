ALTER TABLE "movies" DROP CONSTRAINT "movies_director_id_directors_id_fkey", ADD CONSTRAINT "movies_director_id_directors_id_fkey" FOREIGN KEY ("director_id") REFERENCES "directors"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "watchlist_movies" DROP CONSTRAINT "watchlist_movies_movie_id_movies_id_fkey", ADD CONSTRAINT "watchlist_movies_movie_id_movies_id_fkey" FOREIGN KEY ("movie_id") REFERENCES "movies"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "movies" ALTER CONSTRAINT "movies_director_id_directors_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;--> statement-breakpoint
ALTER TABLE "watchlist_movies" ALTER CONSTRAINT "watchlist_movies_movie_id_movies_id_fkey" DEFERRABLE INITIALLY IMMEDIATE;
