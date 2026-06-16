const express = require('express');
const {
  getProfile,
  updateProfile,
  addToWatchlist,
  removeFromWatchlist,
  getWatchlist,
  getDashboard,
  getAllUsers,
  deleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/watchlist', protect, getWatchlist);
router.post('/watchlist/:movieId', protect, addToWatchlist);
router.delete('/watchlist/:movieId', protect, removeFromWatchlist);
router.get('/dashboard', protect, getDashboard);

// Admin routes
router.get('/', protect, admin, getAllUsers);
router.delete('/:id', protect, admin, deleteUser);

module.exports = router;
