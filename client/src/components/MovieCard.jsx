import React from 'react';
import { Link } from 'react-router-dom';
import RatingStars from './RatingStars';

const PLACEHOLDER = 'https://via.placeholder.com/300x450/1c1c27/f97316?text=No+Poster';

const MovieCard = ({ movie, onWatchlistToggle, inWatchlist }) => {
  return (
    <div className="card group hover:border-brand-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-brand-500/10">
      <Link to={`/movies/${movie._id}`}>
        <div className="relative overflow-hidden aspect-[2/3]">
          <img
            src={movie.poster || PLACEHOLDER}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { e.target.src = PLACEHOLDER; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent opacity-80" />

          {/* Rating badge */}
          {movie.averageRating > 0 && (
            <div className="absolute top-3 right-3 bg-dark-900/80 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1">
              <span className="text-yellow-400 text-sm">★</span>
              <span className="text-white text-sm font-semibold">{movie.averageRating}</span>
            </div>
          )}

          {/* Year badge */}
          <div className="absolute top-3 left-3 bg-dark-900/80 backdrop-blur-sm rounded-lg px-2 py-1">
            <span className="text-gray-300 text-xs">{movie.releaseYear}</span>
          </div>
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/movies/${movie._id}`}>
          <h3 className="font-semibold text-white truncate hover:text-brand-500 transition-colors mb-1">
            {movie.title}
          </h3>
        </Link>

        <div className="flex flex-wrap gap-1 mb-2">
          {movie.genre?.slice(0, 2).map((g) => (
            <span key={g} className="badge bg-dark-700 text-gray-400 border border-dark-600">
              {g}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RatingStars rating={movie.averageRating} size="sm" />
            <span className="text-xs text-gray-500">({movie.totalRatings})</span>
          </div>

          {onWatchlistToggle && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onWatchlistToggle(movie._id, inWatchlist);
              }}
              className={`text-lg transition-transform hover:scale-110 ${inWatchlist ? 'text-brand-500' : 'text-gray-600 hover:text-brand-500'}`}
              title={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              {inWatchlist ? '🔖' : '📌'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
