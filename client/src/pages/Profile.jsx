import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '', profilePic: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await usersAPI.getProfile();
        setProfile(data.user);
        setReviews(data.reviews);
        setForm({ name: data.user.name, bio: data.user.bio || '', profilePic: data.user.profilePic || '' });
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const { data } = await usersAPI.updateProfile(form);
      setProfile(prev => ({ ...prev, ...data }));
      updateUser(data);
      setEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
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
    <div className="min-h-screen max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Profile Header */}
      <div className="card p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-24 h-24 rounded-full bg-brand-500 flex items-center justify-center text-white text-3xl font-bold overflow-hidden flex-shrink-0">
            {profile?.profilePic ? (
              <img src={profile.profilePic} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              profile?.name?.[0]?.toUpperCase()
            )}
          </div>

          <div className="flex-1">
            {!editing ? (
              <>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-2xl font-bold text-white">{profile?.name}</h1>
                  {profile?.role === 'admin' && (
                    <span className="badge bg-brand-500/20 text-brand-500 border border-brand-500/30">Admin</span>
                  )}
                </div>
                <p className="text-gray-500 text-sm mb-2">{profile?.email}</p>
                {profile?.bio && <p className="text-gray-300 text-sm">{profile.bio}</p>}
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                  <span>📝 {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
                  <span>📋 {profile?.watchlist?.length || 0} in watchlist</span>
                  <span>📅 Joined {new Date(profile?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </div>
                <button onClick={() => setEditing(true)} className="btn-secondary text-sm mt-4">Edit Profile</button>
              </>
            ) : (
              <form onSubmit={handleSave} className="space-y-4 w-full max-w-lg">
                {saveError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-3 py-2 text-sm">{saveError}</div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Profile Picture URL</label>
                  <input
                    type="url"
                    value={form.profilePic}
                    onChange={(e) => setForm(p => ({ ...p, profilePic: e.target.value }))}
                    placeholder="https://..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Bio</label>
                  <textarea
                    value={form.bio}
                    onChange={(e) => setForm(p => ({ ...p, bio: e.target.value }))}
                    rows={3}
                    maxLength={200}
                    placeholder="Tell us about yourself…"
                    className="input-field resize-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save changes'}</button>
                  <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>

        {saveSuccess && (
          <div className="mt-4 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg px-4 py-2 text-sm">
            Profile updated successfully!
          </div>
        )}
      </div>

      {/* Reviews */}
      <div>
        <h2 className="section-title">My Reviews</h2>
        {reviews.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="text-3xl mb-3">✍️</p>
            <p className="text-gray-400 mb-4">No reviews yet</p>
            <Link to="/" className="btn-primary text-sm inline-block">Browse movies</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review._id} className="card p-5 flex items-start gap-4">
                <Link to={`/movies/${review.movie?._id}`}>
                  <img
                    src={review.movie?.poster || 'https://via.placeholder.com/60x90/1c1c27/f97316?text=?'}
                    alt={review.movie?.title}
                    className="w-14 h-20 object-cover rounded-lg"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/60x90/1c1c27/f97316?text=?'; }}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/movies/${review.movie?._id}`} className="font-semibold text-white hover:text-brand-500 transition-colors">
                    {review.movie?.title}
                  </Link>
                  <div className="my-1">
                    <RatingStars rating={review.rating} size="sm" />
                  </div>
                  <p className="text-gray-400 text-sm line-clamp-2">{review.reviewText}</p>
                  <p className="text-gray-600 text-xs mt-1">{new Date(review.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
