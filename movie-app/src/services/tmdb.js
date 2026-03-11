import axios from "axios";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

const tmdb = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
  },
});

export const getTrending = () =>
  tmdb.get("/trending/movie/day").then((res) => res.data.results);

export const getPopularMovies = () =>
  tmdb.get("/movie/popular").then((res) => res.data.results);

export const getPopularTV = () =>
  tmdb.get("/tv/popular").then((res) => res.data.results);

export const searchContent = (query) =>
  tmdb.get("/search/multi", { params: { query } }).then((res) => res.data.results);

export const getMovieDetails = (id) =>
  tmdb.get(`/movie/${id}`).then((res) => res.data);

export const getMovieVideos = (id) =>
  tmdb.get(`/movie/${id}/videos`).then((res) => res.data.results);

export const getMovieGenres = () =>
  tmdb.get("/genre/movie/list").then((res) => res.data.genres || []);

export const discoverMovies = (page = 1, genreId) =>
  tmdb
    .get("/discover/movie", {
      params: {
        sort_by: "popularity.desc",
        page,
        ...(genreId ? { with_genres: genreId } : {}),
      },
    })
    .then((res) => res.data);

export const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500";
