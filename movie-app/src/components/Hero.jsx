import { useEffect, useMemo, useState } from "react";
import styles from "./Hero.module.css";

const BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/original";
const POSTER_FALLBACK_URL = "https://image.tmdb.org/t/p/w500";

function getMovieImage(movie) {
  if (movie?.backdrop_path) return `${BACKDROP_BASE_URL}${movie.backdrop_path}`;
  if (movie?.poster_path) return `${POSTER_FALLBACK_URL}${movie.poster_path}`;
  return "";
}

function HeroCard({ movie, onTrailerClick }) {
  if (!movie) return null;

  const title = movie.title || movie.name || "Untitled";
  const overview = movie.overview || "No description available.";
  const rating = Number(movie.vote_average || 0).toFixed(1);
  const backgroundImage = getMovieImage(movie);

  return (
    <article className={styles.card}>
      <div
        className={styles.background}
        style={{ backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none" }}
      />
      <div className={styles.overlay} />
      <div className={styles.content}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.overview}>{overview}</p>
        <p className={styles.rating}>
          Rating: <span className={styles.ratingValue}>{rating}</span> / 10
        </p>
        <button className={styles.watchBtn} type="button" onClick={() => onTrailerClick?.(movie)}>
          ▶ Watch Trailer
        </button>
      </div>
    </article>
  );
}

function Hero({ movies = [], onTrailerClick }) {
  const movieList = useMemo(() => (Array.isArray(movies) ? movies.filter(Boolean) : []), [movies]);
  const total = movieList.length;
  const canSlide = total > 1;

  const slides = useMemo(() => {
    if (total === 0) return [];
    if (total === 1) return [movieList[0], movieList[0]];
    return [...movieList, movieList[0], movieList[1] || movieList[0]];
  }, [movieList, total]);

  const [index, setIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    setIndex(0);
    setIsAnimating(true);
  }, [total]);

  useEffect(() => {
    if (!canSlide) return undefined;
    const intervalId = setInterval(() => {
      setIsAnimating(true);
      setIndex((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(intervalId);
  }, [canSlide]);

  const handleTransitionEnd = () => {
    if (!canSlide) return;
    if (index >= total) {
      setIsAnimating(false);
      setIndex(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsAnimating(true));
      });
    }
  };

  const handleNext = () => {
    if (!canSlide) return;
    setIsAnimating(true);
    setIndex((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (!canSlide) return;

    if (index === 0) {
      setIsAnimating(false);
      setIndex(total);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
          setIndex(total - 1);
        });
      });
      return;
    }

    setIsAnimating(true);
    setIndex((prev) => prev - 1);
  };

  const currentDot = total > 0 ? index % total : 0;

  if (!total) return null;

  return (
    <section className={styles.hero}>
      <div className={styles.carousel}>
        <button type="button" className={`${styles.arrow} ${styles.leftArrow}`} onClick={handlePrev} aria-label="Previous featured movies">
          ‹
        </button>

        <div className={styles.viewport}>
          <div
            className={`${styles.strip} ${isAnimating ? styles.animated : ""}`}
            style={{ "--index": index }}
            onTransitionEnd={handleTransitionEnd}
          >
            {slides.map((movie, slideIndex) => (
              <div className={styles.slide} key={`${movie?.id || "movie"}-${slideIndex}`}>
                <HeroCard movie={movie} onTrailerClick={onTrailerClick} />
              </div>
            ))}
          </div>
        </div>

        <button type="button" className={`${styles.arrow} ${styles.rightArrow}`} onClick={handleNext} aria-label="Next featured movies">
          ›
        </button>
      </div>

      <div className={styles.dots}>
        {movieList.map((movie, dotIndex) => (
          <button
            key={`hero-dot-${movie?.id || dotIndex}`}
            type="button"
            className={`${styles.dot} ${currentDot === dotIndex ? styles.dotActive : ""}`}
            onClick={() => {
              setIsAnimating(true);
              setIndex(dotIndex);
            }}
            aria-label={`Go to slide ${dotIndex + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

export default Hero;
