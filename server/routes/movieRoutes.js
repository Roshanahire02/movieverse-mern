const express = require('express');
const { body } = require('express-validator');
const {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movieController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', getMovies);
router.get('/:id', getMovieById);

router.post(
  '/',
  protect,
  admin,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('genre').isArray({ min: 1 }).withMessage('At least one genre is required'),
    body('releaseYear').isNumeric().withMessage('Release year must be a number'),
    body('description').trim().notEmpty().withMessage('Description is required'),
  ],
  createMovie
);

router.put('/:id', protect, admin, updateMovie);
router.delete('/:id', protect, admin, deleteMovie);

module.exports = router;
