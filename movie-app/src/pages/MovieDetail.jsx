import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getMovieDetails, getMovieVideos, IMG_BASE_URL } from "../services/tmdb";
import { addFavorite, removeFavorite, addToWatchHistory } from "../store/movieSlice";
import TrailerModal from "../components/TrailerModal";
import SkeletonLoader from "../components/SkeletonLoader";
import styles from "./MovieDetail.module.css";

function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const favorites = useSelector((state) => state.movies.favorites);

  const [movie, setMovie] = useState(null);
  const [trailerKey, setTrailerKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const [movieData, videosData] = await Promise.all([
          getMovieDetails(id),
          getMovieVideos(id),
        ]);

        if (!isMounted) return;

        const videoList = Array.isArray(videosData)
          ? videosData
          : Array.isArray(videosData?.results)
            ? videosData.results
            : [];

        const trailer =
          videoList.find((item) => item?.site === "YouTube" && item?.type === "Trailer") ||
          videoList.find((item) => item?.site === "YouTube");

        setMovie(movieData || null);
        setTrailerKey(trailer?.key || "");
        if (movieData) {
          dispatch(addToWatchHistory(movieData));
        }
      } catch {
        if (isMounted) {
          setError("Unable to load movie details right now.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchData();
    } else {
      setLoading(false);
      setError("Invalid movie id.");
    }

    return () => {
      isMounted = false;
    };
  }, [dispatch, id]);

  const isFavorite = useMemo(() => {
    return favorites.some((item) => item.id === Number(id));
  }, [favorites, id]);

  const handleFavoriteToggle = () => {
    if (!movie) return;
    if (isFavorite) {
      dispatch(removeFavorite(movie.id));
    } else {
      dispatch(addFavorite(movie));
    }
  };

  if (loading) {
    return <SkeletonLoader variant="hero" />;
  }

  if (error && !movie) {
    return <p className={styles.error}>{error}</p>;
  }

  const title = movie?.title || movie?.name || "Untitled";
  const backdrop = movie?.backdrop_path ? `${IMG_BASE_URL}${movie.backdrop_path}` : "";
  const tagline = movie?.tagline || "";
  const overview = movie?.overview || "No overview available.";
  const rating = Number(movie?.vote_average || 0).toFixed(1);
  const releaseDate = movie?.release_date || "Unknown";
  const genres = Array.isArray(movie?.genres) && movie.genres.length > 0
    ? movie.genres.map((genre) => genre.name).join(", ")
    : "N/A";
  const runtime = movie?.runtime ? `${movie.runtime} min` : "N/A";

  return (
    <section className={styles.page}>
      <div className={styles.hero} style={{ backgroundImage: backdrop ? `url(${backdrop})` : "none" }}>
        <div className={styles.overlay} />

        <div className={styles.content}>
          <button type="button" className={styles.back} onClick={() => navigate(-1)}>
            ← Back
          </button>

          <h1 className={styles.title}>{title}</h1>
          {tagline ? <p className={styles.tagline}>{tagline}</p> : null}
          <p className={styles.overview}>{overview}</p>

          <ul className={styles.meta}>
            <li><span className={styles.label}>Rating:</span> {rating} / 10</li>
            <li><span className={styles.label}>Release:</span> {releaseDate}</li>
            <li><span className={styles.label}>Genres:</span> {genres}</li>
            <li><span className={styles.label}>Runtime:</span> {runtime}</li>
          </ul>

          <div className={styles.actions}>
            <button type="button" className={`${styles.button} ${styles.trailer}`} onClick={() => setShowTrailer(true)}>
              Watch Trailer
            </button>
            <button type="button" className={`${styles.button} ${styles.favorite}`} onClick={handleFavoriteToggle}>
              {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            </button>
          </div>

          {error ? <p className={styles.error}>{error}</p> : null}
        </div>
      </div>

      {showTrailer ? <TrailerModal videoKey={trailerKey} onClose={() => setShowTrailer(false)} /> : null}
    </section>
  );
}

export default MovieDetail;
