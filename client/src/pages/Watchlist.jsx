import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usersAPI } from '../services/api';
import MovieCard from '../components/MovieCard';

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await usersAPI.getWatchlist();
        setWatchlist(data);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleRemove = async (movieId) => {
    try {
      await usersAPI.removeFromWatchlist(movieId);
      setWatchlist(prev => prev.filter(m => m._id !== movieId));
    } catch {
      // silent
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title mb-1">My Watchlist</h1>
          <p className="text-gray-500 text-sm">{watchlist.length} movie{watchlist.length !== 1 ? 's' : ''} saved</p>
        </div>
        <Link to="/" className="btn-secondary text-sm">+ Add more</Link>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📋</p>
          <p className="text-xl font-semibold text-white mb-2">Your watchlist is empty</p>
          <p className="text-gray-500 mb-6">Browse movies and pin them to your watchlist</p>
          <Link to="/" className="btn-primary inline-block">Explore Movies</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {watchlist.map(movie => (
            <MovieCard
              key={movie._id}
              movie={movie}
              onWatchlistToggle={(id) => handleRemove(id)}
              inWatchlist={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
