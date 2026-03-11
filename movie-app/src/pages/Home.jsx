import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Hero from "../components/Hero";
import MovieRow from "../components/MovieRow";
import CategoryPills from "../components/CategoryPills";
import SkeletonLoader from "../components/SkeletonLoader";
import TrailerModal from "../components/TrailerModal";
import { getTrending, getPopularMovies, getPopularTV, getMovieVideos } from "../services/tmdb";
import {
  addToWatchHistory,
  setError,
  setLoading,
  setPopularMovies,
  setPopularTV,
  setTrending,
} from "../store/movieSlice";
import styles from "./Home.module.css";

function normalizeResults(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.results)) return payload.results;
  if (payload && payload.data && Array.isArray(payload.data.results)) return payload.data.results;
  return [];
}

function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { trending, popularMovies, popularTV, loading, error } = useSelector((state) => state.movies);

  const [rowsLoading, setRowsLoading] = useState({
    trending: true,
    popularMovies: true,
    popularTV: true,
  });
  const [activeCategory, setActiveCategory] = useState("Trending");
  const [trailerKey, setTrailerKey] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchHomeData = async () => {
      dispatch(setLoading(true));
      dispatch(setError(null));

      const trackError = () => {
        dispatch(setError("Some content could not be loaded. Please try again."));
      };

      const loadTrending = getTrending()
        .then((data) => {
          if (!isMounted) return;
          dispatch(setTrending(normalizeResults(data)));
        })
        .catch(() => {
          if (isMounted) trackError();
        })
        .finally(() => {
          if (isMounted) {
            setRowsLoading((prev) => ({ ...prev, trending: false }));
          }
        });

      const loadPopularMovies = getPopularMovies()
        .then((data) => {
          if (!isMounted) return;
          dispatch(setPopularMovies(normalizeResults(data)));
        })
        .catch(() => {
          if (isMounted) trackError();
        })
        .finally(() => {
          if (isMounted) {
            setRowsLoading((prev) => ({ ...prev, popularMovies: false }));
          }
        });

      const loadPopularTV = getPopularTV()
        .then((data) => {
          if (!isMounted) return;
          dispatch(setPopularTV(normalizeResults(data)));
        })
        .catch(() => {
          if (isMounted) trackError();
        })
        .finally(() => {
          if (isMounted) {
            setRowsLoading((prev) => ({ ...prev, popularTV: false }));
          }
        });

      await Promise.allSettled([loadTrending, loadPopularMovies, loadPopularTV]);
      if (isMounted) {
        dispatch(setLoading(false));
      }
    };

    fetchHomeData();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const handleTrailerClick = async (movie) => {
    const selectedMovie = movie || trending?.[0];
    if (!selectedMovie?.id) return;

    try {
      const videoData = await getMovieVideos(selectedMovie.id);
      const videos = normalizeResults(videoData);

      const trailer =
        videos.find((item) => item?.site === "YouTube" && item?.type === "Trailer") ||
        videos.find((item) => item?.site === "YouTube");

      if (trailer?.key) {
        setTrailerKey(trailer.key);
        setShowTrailer(true);
      } else {
        dispatch(setError("Trailer not available for this title."));
      }
    } catch {
      dispatch(setError("Unable to load trailer right now."));
    }
  };

  const handleRowMovieClick = (movies) => (movieId) => {
    try {
      const selectedMovie = movies.find((item) => item.id === movieId);
      if (selectedMovie) {
        dispatch(addToWatchHistory(selectedMovie));
      }
      navigate(`/movie/${movieId}`);
    } catch {
      dispatch(setError("Unable to open movie details."));
    }
  };

  const renderRowSkeleton = (sectionTitle) => (
    <section className={styles.rowSection}>
      <h2 className={styles.rowTitle}>{sectionTitle}</h2>
      <div className={styles.skeletonTrack}>
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonLoader key={`${sectionTitle}-skeleton-${index}`} variant="card" />
        ))}
      </div>
    </section>
  );

  return (
    <div className={styles.page}>
      {loading ? <SkeletonLoader variant="hero" /> : <Hero movies={trending} onTrailerClick={handleTrailerClick} />}
      <CategoryPills activeCategory={activeCategory} onCategoryChange={setActiveCategory} />

      {error ? <p className={styles.message}>{error}</p> : null}

      {rowsLoading.trending
        ? renderRowSkeleton("Trending Now")
        : <MovieRow title="Trending Now" movies={trending} onMovieClick={handleRowMovieClick(trending)} />}

      {rowsLoading.popularMovies
        ? renderRowSkeleton("Popular Movies")
        : <MovieRow title="Popular Movies" movies={popularMovies} onMovieClick={handleRowMovieClick(popularMovies)} />}

      {rowsLoading.popularTV
        ? renderRowSkeleton("Popular TV Shows")
        : <MovieRow title="Popular TV Shows" movies={popularTV} onMovieClick={handleRowMovieClick(popularTV)} />}

      {showTrailer ? <TrailerModal videoKey={trailerKey} onClose={() => setShowTrailer(false)} /> : null}
    </div>
  );
}

export default Home;
