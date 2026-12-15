const mongoose = require('mongoose');
const Review = require('../models/Review');
const Book = require('../models/Book');

async function getBookReviews(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.bookId)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }

    const reviews = await Review.find({ book: req.params.bookId })
      .populate('user', 'name role')
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load reviews.' });
  }
}

async function createReview(req, res) {
  try {
    const { bookId, rating, comment } = req.body;
    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({ message: 'Valid Book ID is required.' });
    }

    const parsedRating = Number(rating);
    if (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const cleanComment = comment ? comment.trim() : '';
    if (!cleanComment) {
      return res.status(400).json({ message: 'Review comment cannot be empty.' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    const existing = await Review.findOne({ user: req.user._id, book: bookId });
    if (existing) {
      return res.status(409).json({
        message: 'You have already reviewed this book. You can edit your existing review.'
      });
    }

    const review = await Review.create({
      user: req.user._id,
      book: bookId,
      rating: parsedRating,
      comment: cleanComment
    });

    await Review.recalculateBookRating(bookId);
    const updatedBook = await Book.findById(bookId);
    await review.populate('user', 'name role');

    res.status(201).json({ review, book: updatedBook });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to submit review.' });
  }
}

async function updateReview(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid review ID.' });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own reviews.' });
    }

    if (req.body.rating !== undefined) {
      const parsedRating = Number(req.body.rating);
      if (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
      }
      review.rating = parsedRating;
    }

    if (req.body.comment !== undefined) {
      const cleanComment = req.body.comment.trim();
      if (!cleanComment) {
        return res.status(400).json({ message: 'Review comment cannot be empty.' });
      }
      review.comment = cleanComment;
    }

    await review.save();
    await Review.recalculateBookRating(review.book);
    const updatedBook = await Book.findById(review.book);
    await review.populate('user', 'name role');

    res.json({ review, book: updatedBook });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update review.' });
  }
}

async function deleteReview(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid review ID.' });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this review.' });
    }

    const bookId = review.book;
    await Review.findByIdAndDelete(review._id);
    await Review.recalculateBookRating(bookId);
    const updatedBook = await Book.findById(bookId);

    res.json({ message: 'Review deleted.', book: updatedBook });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete review.' });
  }
}

module.exports = { getBookReviews, createReview, updateReview, deleteReview };
