import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { discoverMovies, getMovieGenres } from "../services/tmdb";
import { addToWatchHistory } from "../store/movieSlice";
import styles from "./Movies.module.css";

const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w300";

function Movies() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const sentinelRef = useRef(null);

  const [genres, setGenres] = useState([]);
  const [activeGenre, setActiveGenre] = useState("all");
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    getMovieGenres()
      .then((data) => {
        if (isMounted) setGenres(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (isMounted) setGenres([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
    setError("");
  }, [activeGenre]);

  useEffect(() => {
    let isMounted = true;
    const genreId = activeGenre === "all" ? undefined : activeGenre;

    setIsFetching(true);
    discoverMovies(page, genreId)
      .then((data) => {
        if (!isMounted) return;
        const results = Array.isArray(data?.results) ? data.results : [];
        const totalPages = Number(data?.total_pages || 1);

        setMovies((prev) => {
          if (page === 1) return results;
          const seen = new Set(prev.map((item) => item.id));
          const merged = [...prev];
          results.forEach((movie) => {
            if (!seen.has(movie.id)) merged.push(movie);
          });
          return merged;
        });

        setHasMore(page < totalPages && results.length > 0);
      })
      .catch(() => {
        if (isMounted) setError("Failed to load movies.");
      })
      .finally(() => {
        if (isMounted) setIsFetching(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeGenre, page]);

  useEffect(() => {
    if (!sentinelRef.current || !hasMore) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !isFetching) {
          setPage((prev) => prev + 1);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, isFetching]);

  const handleCardClick = (movie) => {
    dispatch(addToWatchHistory(movie));
    navigate(`/movie/${movie.id}`);
  };

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Movies</h1>

      <div className={styles.genreRow}>
        <button
          type="button"
          className={`${styles.genrePill} ${activeGenre === "all" ? styles.genrePillActive : ""}`}
          onClick={() => setActiveGenre("all")}
        >
          All
        </button>
        {genres.map((genre) => (
          <button
            key={genre.id}
            type="button"
            className={`${styles.genrePill} ${activeGenre === genre.id ? styles.genrePillActive : ""}`}
            onClick={() => setActiveGenre(genre.id)}
          >
            {genre.name}
          </button>
        ))}
      </div>

      {error ? <p className={styles.error}>{error}</p> : null}

      <div className={styles.grid}>
        {movies.map((movie) => {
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
              onClick={() => handleCardClick(movie)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  handleCardClick(movie);
                }
              }}
            >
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

      {isFetching && page > 1 ? <div className={styles.loader} /> : null}
      <div ref={sentinelRef} className={styles.sentinel} />
    </section>
  );
}

export default Movies;
