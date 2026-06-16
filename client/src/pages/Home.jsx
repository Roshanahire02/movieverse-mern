import React, { useState, useEffect, useCallback } from 'react';
import MovieCard from '../components/MovieCard';
import { moviesAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const GENRES = ['Action','Comedy','Drama','Horror','Romance','Sci-Fi','Thriller','Animation','Documentary','Fantasy','Adventure','Crime','Mystery','Biography','Musical'];

const Home = () => {
  const { user } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [watchlist, setWatchlist] = useState([]);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await moviesAPI.getAll({ search, genre, sort, page, limit: 12 });
      setMovies(data.movies);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [search, genre, sort, page]);

  useEffect(() => { fetchMovies(); }, [fetchMovies]);

  useEffect(() => {
    if (user) {
      usersAPI.getWatchlist().then(({ data }) => setWatchlist(data.map(m => m._id)));
    }
  }, [user]);

  const handleWatchlistToggle = async (movieId, inList) => {
    if (!user) return;
    try {
      if (inList) {
        await usersAPI.removeFromWatchlist(movieId);
        setWatchlist(prev => prev.filter(id => id !== movieId));
      } else {
        await usersAPI.addToWatchlist(movieId);
        setWatchlist(prev => [...prev, movieId]);
      }
    } catch {
      // silent
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchMovies();
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative bg-gradient-to-b from-dark-800 to-dark-900 border-b border-dark-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-brand-500 text-sm font-semibold tracking-widest uppercase mb-4">Your Personal Cinema</p>
          <h1 className="font-display text-4xl sm:text-6xl font-bold text-white mb-4 leading-tight">
            Discover, Review &<br />
            <span className="text-gradient">Share Films</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto mb-10">
            The platform for cinephiles. Track what you've seen, share honest reviews, and discover your next great watch.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search movies, directors, genres…"
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary px-6 whitespace-nowrap">Search</button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <select
            value={genre}
            onChange={(e) => { setGenre(e.target.value); setPage(1); }}
            className="input-field w-auto py-2 pr-8"
          >
            <option value="">All Genres</option>
            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>

          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="input-field w-auto py-2 pr-8"
          >
            <option value="">Sort: Newest</option>
            <option value="rating">Sort: Rating</option>
            <option value="year">Sort: Year</option>
            <option value="title">Sort: Title A-Z</option>
          </select>

          {(search || genre) && (
            <button
              onClick={() => { setSearch(''); setGenre(''); setSort(''); setPage(1); }}
              className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1"
            >
              ✕ Clear filters
            </button>
          )}

          <span className="ml-auto text-sm text-gray-500">{total} movie{total !== 1 ? 's' : ''}</span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="aspect-[2/3] bg-dark-700" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-dark-700 rounded" />
                  <div className="h-3 bg-dark-700 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🎥</p>
            <p className="text-xl font-semibold text-white mb-2">No movies found</p>
            <p className="text-gray-500">Try a different search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {movies.map(movie => (
              <MovieCard
                key={movie._id}
                movie={movie}
                onWatchlistToggle={user ? handleWatchlistToggle : null}
                inWatchlist={watchlist.includes(movie._id)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="btn-secondary py-2 px-4 disabled:opacity-40"
            >
              ← Prev
            </button>
            <span className="flex items-center text-sm text-gray-400 px-4">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="btn-secondary py-2 px-4 disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
