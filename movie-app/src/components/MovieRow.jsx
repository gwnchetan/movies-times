import { useRef } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import styles from "./MovieRow.module.css";

const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w300";

function MovieRow({ title, movies = [], onMovieClick }) {
  const trackRef = useRef(null);

  const scrollByAmount = (offset) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  const renderStars = (voteAverage) => {
    const outOfFive = Number(voteAverage || 0) / 2;
    return Array.from({ length: 5 }).map((_, index) => {
      const filled = index < Math.round(outOfFive);
      return (
        <Star
          key={`star-${index}`}
          size={13}
          className={`${styles.star} ${filled ? styles.starFilled : ""}`}
        />
      );
    });
  };

  return (
    <section className={styles.row}>
      <h2 className={styles.title}>{title}</h2>

      <div className={styles.carousel}>
        <button
          type="button"
          className={`${styles.arrow} ${styles.leftArrow}`}
          onClick={() => scrollByAmount(-600)}
          aria-label={`Scroll ${title} left`}
        >
          <ChevronLeft size={20} />
        </button>

        <div className={styles.track} ref={trackRef}>
          {movies.map((movie) => {
            const posterUrl = movie.poster_path ? `${POSTER_BASE_URL}${movie.poster_path}` : "";
            const movieTitle = movie.title || movie.name || "Untitled";
            const year = movie.release_date ? String(movie.release_date).slice(0, 4) : "N/A";
            const runtime = movie.runtime ? `${movie.runtime} min` : "N/A";
            const voteAverage = Number(movie.vote_average || 0).toFixed(1);

            return (
              <article
                key={movie.id}
                className={styles.card}
                onClick={() => onMovieClick?.(movie.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    onMovieClick?.(movie.id);
                  }
                }}
              >
                <div className={styles.posterArea}>
                  {posterUrl ? (
                    <img className={styles.poster} src={posterUrl} alt={movieTitle} />
                  ) : (
                    <div className={styles.noPoster}>No Image</div>
                  )}
                </div>

                <div className={styles.info}>
                  <p className={styles.movieTitle}>{movieTitle}</p>
                  <p className={styles.metaLine}>
                    {year} <span className={styles.dot}>•</span> {runtime}
                  </p>
                  <div className={styles.ratingRow}>
                    <div className={styles.stars}>{renderStars(movie.vote_average)}</div>
                    <span className={styles.ratingBadge}>{voteAverage}</span>
                  </div>
                  <button
                    type="button"
                    className={styles.watchBtn}
                    onClick={(event) => {
                      event.stopPropagation();
                      onMovieClick?.(movie.id);
                    }}
                  >
                    ▶ Watch
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          className={`${styles.arrow} ${styles.rightArrow}`}
          onClick={() => scrollByAmount(600)}
          aria-label={`Scroll ${title} right`}
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </section>
  );
}

export default MovieRow;
