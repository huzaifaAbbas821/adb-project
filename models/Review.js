const mongoose = require('mongoose');
const Book = require('./Book');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book reference is required']
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5']
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true
    }
  },
  {
    collection: 'reviews',
    timestamps: true
  }
);

reviewSchema.index({ user: 1, book: 1 }, { unique: true });

reviewSchema.statics.recalculateBookRating = async function (bookId) {
  const objectId = new mongoose.Types.ObjectId(bookId);
  const stats = await this.aggregate([
    { $match: { book: objectId } },
    {
      $group: {
        _id: '$book',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await Book.findByIdAndUpdate(objectId, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      reviewCount: stats[0].reviewCount
    });
  } else {
    await Book.findByIdAndUpdate(objectId, {
      averageRating: 0,
      reviewCount: 0
    });
  }
};

module.exports = mongoose.model('Review', reviewSchema);
