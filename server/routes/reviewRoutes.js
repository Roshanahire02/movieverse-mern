const express = require('express');
const { body } = require('express-validator');
const {
  getMovieReviews,
  createReview,
  updateReview,
  deleteReview,
  toggleLike,
  getAllReviews,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', protect, admin, getAllReviews);
router.get('/movie/:movieId', getMovieReviews);

router.post(
  '/',
  protect,
  [
    body('movieId').notEmpty().withMessage('Movie ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5'),
    body('reviewText').trim().notEmpty().withMessage('Review text is required'),
  ],
  createReview
);

router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);
router.put('/:id/like', protect, toggleLike);

module.exports = router;
