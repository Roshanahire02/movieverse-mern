import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';

const StatCard = ({ icon, label, value, color = 'brand' }) => (
  <div className="card p-6 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color === 'brand' ? 'bg-brand-500/20' : color === 'green' ? 'bg-green-500/20' : 'bg-purple-500/20'}`}>
      {icon}
    </div>
    <div>
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="text-gray-400 text-sm">{label}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersAPI.getDashboard()
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="section-title mb-1">Dashboard</h1>
        <p className="text-gray-400">Welcome back, <span className="text-white font-medium">{user?.name?.split(' ')[0]}</span></p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard icon="✍️" label="Reviews Written" value={data?.totalReviews || 0} color="brand" />
        <StatCard icon="📋" label="Watchlist" value={data?.watchlistCount || 0} color="green" />
        <StatCard icon="⭐" label="Avg. Rating Given" value={data?.avgRating || '—'} color="purple" />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Favorite Genres */}
        <div>
          <h2 className="section-title text-lg">Favorite Genres</h2>
          {data?.favoriteGenres?.length > 0 ? (
            <div className="card p-6 space-y-4">
              {data.favoriteGenres.map(({ genre, count }, i) => {
                const max = data.favoriteGenres[0]?.count || 1;
                const pct = Math.round((count / max) * 100);
                return (
                  <div key={genre}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-300 font-medium">{genre}</span>
                      <span className="text-gray-500">{count} review{count !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-brand-500 to-orange-400 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <p className="text-gray-500 text-sm">Write reviews to see your genre preferences</p>
            </div>
          )}
        </div>

        {/* Recent Reviews */}
        <div>
          <h2 className="section-title text-lg">Recent Reviews</h2>
          {data?.recentReviews?.length > 0 ? (
            <div className="space-y-3">
              {data.recentReviews.map(review => (
                <Link
                  key={review._id}
                  to={`/movies/${review.movie?._id}`}
                  className="card p-4 flex items-center gap-4 hover:border-brand-500/50 transition-colors"
                >
                  <img
                    src={review.movie?.poster || 'https://via.placeholder.com/48x72/1c1c27/f97316?text=?'}
                    alt={review.movie?.title}
                    className="w-12 h-16 object-cover rounded-lg flex-shrink-0"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/48x72/1c1c27/f97316?text=?'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm truncate">{review.movie?.title}</p>
                    <RatingStars rating={review.rating} size="sm" />
                    <p className="text-gray-500 text-xs mt-1 truncate">{review.reviewText}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <p className="text-gray-500 text-sm mb-4">No reviews yet</p>
              <Link to="/" className="btn-primary text-sm inline-block">Browse movies</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
