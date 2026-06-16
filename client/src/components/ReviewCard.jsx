import React, { useState } from 'react';
import RatingStars from './RatingStars';
import { reviewsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ReviewCard = ({ review, onDelete, onEdit, onLikeToggle }) => {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(review.reviewText);
  const [editRating, setEditRating] = useState(review.rating);
  const [saving, setSaving] = useState(false);
  const [liking, setLiking] = useState(false);

  const isOwner = user && review.user?._id === user._id;
  const isAdmin = user?.role === 'admin';
  const liked = user && review.likes?.some((id) => id === user._id || id?._id === user._id);
  const likeCount = review.likes?.length || 0;

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      const { data } = await reviewsAPI.update(review._id, { rating: editRating, reviewText: editText });
      onEdit(data);
      setEditing(false);
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const handleLike = async () => {
    if (!user || liking) return;
    setLiking(true);
    try {
      const { data } = await reviewsAPI.toggleLike(review._id);
      onLikeToggle(review._id, data.likes);
    } catch {
      // silent
    } finally {
      setLiking(false);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
            {review.user?.profilePic ? (
              <img src={review.user.profilePic} alt={review.user?.name} className="w-full h-full object-cover" />
            ) : (
              review.user?.name?.[0]?.toUpperCase() || '?'
            )}
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{review.user?.name || 'Anonymous'}</p>
            <p className="text-xs text-gray-500">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        <RatingStars rating={editing ? editRating : review.rating} interactive={editing} onRate={setEditRating} size="sm" />
      </div>

      {editing ? (
        <div className="space-y-3">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={3}
            className="input-field resize-none text-sm"
            maxLength={1000}
          />
          <div className="flex gap-2">
            <button onClick={handleSaveEdit} disabled={saving} className="btn-primary text-sm py-1.5 px-3">
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button onClick={() => setEditing(false)} className="btn-secondary text-sm py-1.5 px-3">Cancel</button>
          </div>
        </div>
      ) : (
        <p className="text-gray-300 text-sm leading-relaxed">{review.reviewText}</p>
      )}

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-dark-700">
        <button
          onClick={handleLike}
          disabled={!user || liking}
          className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? 'text-red-400' : 'text-gray-500 hover:text-red-400'} disabled:opacity-40`}
        >
          <span>{liked ? '❤️' : '🤍'}</span>
          <span>{likeCount}</span>
        </button>

        {(isOwner || isAdmin) && !editing && (
          <div className="flex gap-2">
            {isOwner && (
              <button
                onClick={() => setEditing(true)}
                className="text-xs text-gray-500 hover:text-brand-500 transition-colors px-2 py-1"
              >
                Edit
              </button>
            )}
            <button
              onClick={() => onDelete(review._id)}
              className="text-xs text-gray-500 hover:text-red-400 transition-colors px-2 py-1"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewCard;
