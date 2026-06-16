import React, { useEffect, useState } from 'react';
import { moviesAPI, usersAPI, reviewsAPI } from '../services/api';

const GENRES = ['Action','Comedy','Drama','Horror','Romance','Sci-Fi','Thriller','Animation','Documentary','Fantasy','Adventure','Crime','Mystery','Biography','Musical'];

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('movies');
  const [movies, setMovies] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movieForm, setMovieForm] = useState({
    title: '', genre: [], releaseYear: '', poster: '', description: '', director: '', cast: ''
  });
  const [editingMovie, setEditingMovie] = useState(null);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [m, u, r] = await Promise.all([
          moviesAPI.getAll({ limit: 100 }),
          usersAPI.getAll(),
          reviewsAPI.getAll(),
        ]);
        setMovies(m.data.movies);
        setUsers(u.data);
        setReviews(r.data);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleGenreToggle = (g) => {
    setMovieForm(prev => ({
      ...prev,
      genre: prev.genre.includes(g) ? prev.genre.filter(x => x !== g) : [...prev.genre, g]
    }));
  };

  const resetForm = () => {
    setMovieForm({ title: '', genre: [], releaseYear: '', poster: '', description: '', director: '', cast: '' });
    setEditingMovie(null);
    setFormError('');
  };

  const handleEditMovie = (movie) => {
    setEditingMovie(movie._id);
    setMovieForm({
      title: movie.title,
      genre: movie.genre,
      releaseYear: movie.releaseYear,
      poster: movie.poster || '',
      description: movie.description,
      director: movie.director || '',
      cast: movie.cast?.join(', ') || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitMovie = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    if (!movieForm.title || !movieForm.genre.length || !movieForm.releaseYear || !movieForm.description) {
      return setFormError('Title, genre, year, and description are required');
    }
    setSubmitting(true);
    try {
      const payload = {
        ...movieForm,
        releaseYear: Number(movieForm.releaseYear),
        cast: movieForm.cast ? movieForm.cast.split(',').map(s => s.trim()).filter(Boolean) : [],
      };
      if (editingMovie) {
        const { data } = await moviesAPI.update(editingMovie, payload);
        setMovies(prev => prev.map(m => m._id === editingMovie ? data : m));
        setFormSuccess('Movie updated successfully!');
      } else {
        const { data } = await moviesAPI.create(payload);
        setMovies(prev => [data, ...prev]);
        setFormSuccess('Movie added successfully!');
      }
      resetForm();
    } catch (err) {
      setFormError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save movie');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!confirm('Delete this movie and all its reviews?')) return;
    try {
      await moviesAPI.delete(id);
      setMovies(prev => prev.filter(m => m._id !== id));
    } catch {
      // silent
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Delete this user and all their reviews?')) return;
    try {
      await usersAPI.delete(id);
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch {
      // silent
    }
  };

  const handleDeleteReview = async (id) => {
    if (!confirm('Delete this review?')) return;
    try {
      await reviewsAPI.delete(id);
      setReviews(prev => prev.filter(r => r._id !== id));
    } catch {
      // silent
    }
  };

  const tabs = [
    { id: 'movies', label: `Movies (${movies.length})` },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'reviews', label: `Reviews (${reviews.length})` },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex items-center gap-3">
        <span className="text-3xl">⚙️</span>
        <div>
          <h1 className="section-title mb-0">Admin Panel</h1>
          <p className="text-gray-500 text-sm">Manage your MovieVerse platform</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-dark-700">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-brand-500 text-brand-500'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Movies Tab */}
      {activeTab === 'movies' && (
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div>
            <h2 className="text-lg font-bold text-white mb-4">
              {editingMovie ? 'Edit Movie' : 'Add New Movie'}
            </h2>
            <div className="card p-6">
              {formError && <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-3 py-2 text-sm mb-4">{formError}</div>}
              {formSuccess && <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg px-3 py-2 text-sm mb-4">{formSuccess}</div>}
              <form onSubmit={handleSubmitMovie} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Title *</label>
                  <input type="text" value={movieForm.title} onChange={e => setMovieForm(p => ({...p, title: e.target.value}))} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Genres * (select at least one)</label>
                  <div className="flex flex-wrap gap-2">
                    {GENRES.map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleGenreToggle(g)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                          movieForm.genre.includes(g)
                            ? 'bg-brand-500 border-brand-500 text-white'
                            : 'bg-dark-700 border-dark-600 text-gray-400 hover:border-gray-500'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Release Year *</label>
                    <input type="number" value={movieForm.releaseYear} onChange={e => setMovieForm(p => ({...p, releaseYear: e.target.value}))} min="1888" max="2030" className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Director</label>
                    <input type="text" value={movieForm.director} onChange={e => setMovieForm(p => ({...p, director: e.target.value}))} className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Poster URL</label>
                  <input type="url" value={movieForm.poster} onChange={e => setMovieForm(p => ({...p, poster: e.target.value}))} placeholder="https://..." className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Cast (comma-separated)</label>
                  <input type="text" value={movieForm.cast} onChange={e => setMovieForm(p => ({...p, cast: e.target.value}))} placeholder="Actor 1, Actor 2, …" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Description *</label>
                  <textarea value={movieForm.description} onChange={e => setMovieForm(p => ({...p, description: e.target.value}))} rows={3} className="input-field resize-none" required />
                </div>
                <div className="flex gap-2">
                  <button type="submit" disabled={submitting} className="btn-primary">
                    {submitting ? 'Saving…' : editingMovie ? 'Update Movie' : 'Add Movie'}
                  </button>
                  {editingMovie && (
                    <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Movie List */}
          <div>
            <h2 className="text-lg font-bold text-white mb-4">All Movies</h2>
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {movies.map(movie => (
                <div key={movie._id} className="card p-4 flex items-center gap-3">
                  <img
                    src={movie.poster || 'https://via.placeholder.com/48x72/1c1c27/f97316?text=?'}
                    alt={movie.title}
                    className="w-10 h-14 object-cover rounded"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/48x72/1c1c27/f97316?text=?'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{movie.title}</p>
                    <p className="text-gray-500 text-xs">{movie.releaseYear} · ⭐ {movie.averageRating || 0}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => handleEditMovie(movie)} className="text-xs text-brand-500 hover:text-brand-600 px-2 py-1 border border-brand-500/30 rounded">Edit</button>
                    <button onClick={() => handleDeleteMovie(movie._id)} className="text-xs text-red-400 hover:text-red-300 px-2 py-1 border border-red-500/30 rounded">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4">All Users</h2>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-700 bg-dark-700/50">
                    <th className="text-left text-gray-400 font-medium px-5 py-3">User</th>
                    <th className="text-left text-gray-400 font-medium px-5 py-3">Email</th>
                    <th className="text-left text-gray-400 font-medium px-5 py-3">Role</th>
                    <th className="text-left text-gray-400 font-medium px-5 py-3">Joined</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} className="border-b border-dark-700 last:border-0 hover:bg-dark-700/30">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                            {u.profilePic ? <img src={u.profilePic} alt={u.name} className="w-full h-full object-cover" /> : u.name?.[0]?.toUpperCase()}
                          </div>
                          <span className="text-white font-medium">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-400">{u.email}</td>
                      <td className="px-5 py-3">
                        <span className={`badge ${u.role === 'admin' ? 'bg-brand-500/20 text-brand-500 border border-brand-500/30' : 'bg-dark-700 text-gray-400 border border-dark-600'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-3">
                        {u.role !== 'admin' && (
                          <button onClick={() => handleDeleteUser(u._id)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4">All Reviews</h2>
          <div className="space-y-3">
            {reviews.map(review => (
              <div key={review._id} className="card p-4 flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-white text-sm font-medium">{review.user?.name}</span>
                    <span className="text-gray-500 text-xs">reviewed</span>
                    <span className="text-brand-500 text-sm">{review.movie?.title}</span>
                    <span className="text-yellow-400 text-xs">{'★'.repeat(review.rating)}</span>
                  </div>
                  <p className="text-gray-400 text-sm line-clamp-2">{review.reviewText}</p>
                  <p className="text-gray-600 text-xs mt-1">{new Date(review.createdAt).toLocaleDateString()}</p>
                </div>
                <button onClick={() => handleDeleteReview(review._id)} className="text-xs text-red-400 hover:text-red-300 flex-shrink-0 px-2 py-1 border border-red-500/30 rounded">
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
