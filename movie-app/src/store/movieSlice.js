import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  trending: [],
  popularMovies: [],
  popularTV: [],
  searchResults: [],
  searchQuery: "",
  favorites: [],
  watchHistory: [],
  loading: false,
  error: null,
};

const movieSlice = createSlice({
  name: "movies",
  initialState,
  reducers: {
    setTrending: (state, action) => {
      state.trending = action.payload;
    },
    setPopularMovies: (state, action) => {
      state.popularMovies = action.payload;
    },
    setPopularTV: (state, action) => {
      state.popularTV = action.payload;
    },
    setSearchResults: (state, action) => {
      state.searchResults = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    addFavorite: (state, action) => {
      const movie = action.payload;
      const exists = state.favorites.some((item) => item.id === movie.id);
      if (!exists) {
        state.favorites.push(movie);
      }
    },
    removeFavorite: (state, action) => {
      const movieId = action.payload;
      state.favorites = state.favorites.filter((item) => item.id !== movieId);
    },
    addToWatchHistory: (state, action) => {
      const movie = action.payload;
      const filtered = state.watchHistory.filter((item) => item.id !== movie.id);
      state.watchHistory = [movie, ...filtered].slice(0, 20);
    },
  },
});

export const {
  setTrending,
  setPopularMovies,
  setPopularTV,
  setSearchResults,
  setSearchQuery,
  setLoading,
  setError,
  addFavorite,
  removeFavorite,
  addToWatchHistory,
} = movieSlice.actions;

export default movieSlice.reducer;
