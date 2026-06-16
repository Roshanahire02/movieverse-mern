import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { moviesAPI, reviewsAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';
import ReviewCard from '../components/ReviewCard';

const PLACEHOLDER = 'https://via.placeholder.com/400x600/1c1c27/f97316?text=No+Poster';

const MovieDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 0, reviewText: '' });
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [{ data: m }, { data: r }] = await Promise.all([
          moviesAPI.getById(id),
          reviewsAPI.getByMovie(id),
        ]);
        setMovie(m);
        setReviews(r);
        if (user) {
          setHasReviewed(r.some(rev => rev.user?._id === user._id));
          const wl = await usersAPI.getWatchlist();
          setInWatchlist(wl.data.some(m => m._id === id));
        }
      } catch {
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user, navigate]);

  const handleWatchlist = async () => {
    if (!user) return navigate('/login');
    setWatchlistLoading(true);
    try {
      if (inWatchlist) {
        await usersAPI.removeFromWatchlist(id);
        setInWatchlist(false);
      } else {
        await usersAPI.addToWatchlist(id);
        setInWatchlist(true);
      }
    } catch {
      // silent
    } finally {
      setWatchlistLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    if (!newReview.rating) return setReviewError('Please select a star rating');
    if (!newReview.reviewText.trim()) return setReviewError('Please write a review');
    if (!user) return navigate('/login');

    setSubmitting(true);
    try {
      const { data } = await reviewsAPI.create({ movieId: id, ...newReview });
      setReviews(prev => [data, ...prev]);
      setNewReview({ rating: 0, reviewText: '' });
      setHasReviewed(true);
      // Refresh movie for updated rating
      const { data: updated } = await moviesAPI.getById(id);
      setMovie(updated);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!confirm('Delete this review?')) return;
    try {
      await reviewsAPI.delete(reviewId);
      setReviews(prev => prev.filter(r => r._id !== reviewId));
      if (user && reviews.find(r => r._id === reviewId)?.user?._id === user._id) {
        setHasReviewed(false);
      }
      const { data: updated } = await moviesAPI.getById(id);
      setMovie(updated);
    } catch {
      // silent
    }
  };

  const handleEditReview = (updated) => {
    setReviews(prev => prev.map(r => r._id === updated._id ? updated : r));
  };

  const handleLikeToggle = (reviewId, likes) => {
    setReviews(prev => prev.map(r => r._id === reviewId ? { ...r, likes } : r));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!movie) return null;

  return (
    <div className="min-h-screen">
      {/* Hero banner */}
      <div className="relative h-72 bg-dark-800 overflow-hidden">
        {movie.poster && (
          <img src={movie.poster} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-110" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900 to-dark-900/60" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Movie info card */}
        <div className="flex flex-col md:flex-row gap-8 -mt-32 relative z-10 mb-12">
          <div className="flex-shrink-0">
            <img
              src={movie.poster || PLACEHOLDER}
              alt={movie.title}
              className="w-48 h-72 object-cover rounded-xl shadow-2xl border-2 border-dark-700 mx-auto md:mx-0"
              onError={(e) => { e.target.src = PLACEHOLDER; }}
            />
          </div>

          <div className="flex-1 pt-4 md:pt-20">
            <div className="flex flex-wrap gap-2 mb-3">
              {movie.genre?.map(g => (
                <span key={g} className="badge bg-brand-500/20 text-brand-500 border border-brand-500/30">{g}</span>
              ))}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2">
              {movie.title}
              <span className="text-gray-500 text-2xl ml-3">({movie.releaseYear})</span>
            </h1>

            {movie.director && <p className="text-gray-400 text-sm mb-4">Directed by <span className="text-white">{movie.director}</span></p>}

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-2">
                <RatingStars rating={movie.averageRating} size="md" />
                <span className="text-white font-bold">{movie.averageRating || '—'}</span>
                <span className="text-gray-500 text-sm">({movie.totalRatings} review{movie.totalRatings !== 1 ? 's' : ''})</span>
              </div>
            </div>

            <p className="text-gray-300 leading-relaxed mb-6 max-w-2xl">{movie.description}</p>

            {movie.cast?.length > 0 && (
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-1">Cast</p>
                <p className="text-gray-300 text-sm">{movie.cast.join(', ')}</p>
              </div>
            )}

            <button
              onClick={handleWatchlist}
              disabled={watchlistLoading}
              className={`flex items-center gap-2 ${inWatchlist ? 'btn-danger' : 'btn-secondary'} text-sm`}
            >
              {watchlistLoading ? '…' : inWatchlist ? '🔖 In Watchlist' : '📌 Add to Watchlist'}
            </button>
          </div>
        </div>

        {/* Reviews section */}
        <div className="grid lg:grid-cols-3 gap-8 pb-16">
          <div className="lg:col-span-2">
            <h2 className="section-title">Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <div className="card p-10 text-center">
                <p className="text-3xl mb-3">💬</p>
                <p className="text-gray-400">No reviews yet. Be the first!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map(review => (
                  <ReviewCard
                    key={review._id}
                    review={review}
                    onDelete={handleDeleteReview}
                    onEdit={handleEditReview}
                    onLikeToggle={handleLikeToggle}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Write review */}
          <div>
            <h2 className="section-title">Your Review</h2>
            {!user ? (
              <div className="card p-6 text-center">
                <p className="text-gray-400 mb-4">Sign in to write a review</p>
                <a href="/login" className="btn-primary inline-block">Sign in</a>
              </div>
            ) : hasReviewed ? (
              <div className="card p-6 text-center">
                <p className="text-2xl mb-2">✅</p>
                <p className="text-gray-300 text-sm">You've already reviewed this movie. Find your review above to edit it.</p>
              </div>
            ) : (
              <div className="card p-6">
                {reviewError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-3 py-2 text-sm mb-4">
                    {reviewError}
                  </div>
                )}
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Your Rating</label>
                    <RatingStars rating={newReview.rating} interactive onRate={(r) => setNewReview(p => ({ ...p, rating: r }))} size="lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Your Review</label>
                    <textarea
                      value={newReview.reviewText}
                      onChange={(e) => setNewReview(p => ({ ...p, reviewText: e.target.value }))}
                      rows={5}
                      placeholder="Share your thoughts about this film…"
                      className="input-field resize-none"
                      maxLength={1000}
                    />
                    <p className="text-xs text-gray-600 mt-1">{newReview.reviewText.length}/1000</p>
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Submitting…' : 'Submit Review'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
