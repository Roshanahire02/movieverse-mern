const User = require('../models/User');
const Review = require('../models/Review');
const Movie = require('../models/Movie');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('watchlist', 'title poster releaseYear averageRating genre');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const reviews = await Review.find({ user: req.user._id })
      .populate('movie', 'title poster genre')
      .sort({ createdAt: -1 });

    res.json({ user, reviews });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, profilePic, bio } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (profilePic !== undefined) user.profilePic = profilePic;
    if (bio !== undefined) user.bio = bio;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updated = await user.save();
    res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      profilePic: updated.profilePic,
      bio: updated.bio,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

// @desc    Add movie to watchlist
// @route   POST /api/users/watchlist/:movieId
// @access  Private
const addToWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const movie = await Movie.findById(req.params.movieId);

    if (!movie) return res.status(404).json({ message: 'Movie not found' });

    if (user.watchlist.includes(req.params.movieId)) {
      return res.status(400).json({ message: 'Movie already in watchlist' });
    }

    user.watchlist.push(req.params.movieId);
    await user.save();
    res.json({ message: 'Movie added to watchlist', watchlist: user.watchlist });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding to watchlist' });
  }
};

// @desc    Remove movie from watchlist
// @route   DELETE /api/users/watchlist/:movieId
// @access  Private
const removeFromWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.watchlist = user.watchlist.filter(
      (id) => id.toString() !== req.params.movieId
    );
    await user.save();
    res.json({ message: 'Movie removed from watchlist', watchlist: user.watchlist });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error removing from watchlist' });
  }
};

// @desc    Get watchlist
// @route   GET /api/users/watchlist
// @access  Private
const getWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'watchlist',
      'title poster releaseYear averageRating genre description'
    );
    res.json(user.watchlist);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching watchlist' });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/users/dashboard
// @access  Private
const getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('watchlist');
    const reviews = await Review.find({ user: req.user._id }).populate('movie', 'genre title poster');

    const genreCount = {};
    reviews.forEach((r) => {
      if (r.movie && r.movie.genre) {
        r.movie.genre.forEach((g) => {
          genreCount[g] = (genreCount[g] || 0) + 1;
        });
      }
    });

    const favoriteGenres = Object.entries(genreCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, count }));

    const avgRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    res.json({
      totalReviews: reviews.length,
      watchlistCount: user.watchlist.length,
      favoriteGenres,
      avgRating,
      recentReviews: reviews.slice(0, 5),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching dashboard' });
  }
};

// @desc    Get all users (admin)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot delete admin user' });
    await Review.deleteMany({ user: req.params.id });
    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  addToWatchlist,
  removeFromWatchlist,
  getWatchlist,
  getDashboard,
  getAllUsers,
  deleteUser,
};
