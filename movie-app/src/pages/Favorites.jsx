import { Heart, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { removeFavorite } from "../store/movieSlice";
import styles from "./Favorites.module.css";

const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w300";

function Favorites() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const favorites = useSelector((state) => state.movies.favorites);

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>My Favorites</h1>

      {favorites.length === 0 ? (
        <div className={styles.emptyState}>
          <Heart size={26} />
          <p>No favorites yet</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {favorites.map((movie) => {
            const movieTitle = movie.title || movie.name || "Untitled";
            const year = movie.release_date
              ? String(movie.release_date).slice(0, 4)
              : movie.first_air_date
                ? String(movie.first_air_date).slice(0, 4)
                : "N/A";
            const rating = Number(movie.vote_average || 0).toFixed(1);
            const posterUrl = movie.poster_path ? `${POSTER_BASE_URL}${movie.poster_path}` : "";

            return (
              <article
                key={movie.id}
                className={styles.card}
                onClick={() => navigate(`/movie/${movie.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    navigate(`/movie/${movie.id}`);
                  }
                }}
              >
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={(event) => {
                    event.stopPropagation();
                    dispatch(removeFavorite(movie.id));
                  }}
                  aria-label={`Remove ${movieTitle} from favorites`}
                >
                  <X size={14} />
                </button>

                {posterUrl ? (
                  <img className={styles.poster} src={posterUrl} alt={movieTitle} />
                ) : (
                  <div className={styles.noPoster}>No Image</div>
                )}

                <div className={styles.info}>
                  <p className={styles.movieTitle}>{movieTitle}</p>
                  <p className={styles.meta}>
                    {year} <span className={styles.dot}>•</span> {rating} / 10
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Favorites;
