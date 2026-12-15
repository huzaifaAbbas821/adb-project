const mongoose = require('mongoose');
const Book = require('./Book');

const userBookSchema = new mongoose.Schema(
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
    status: {
      type: String,
      enum: ['want-to-read', 'reading', 'completed', 'on-hold'],
      default: 'want-to-read'
    },
    currentPage: {
      type: Number,
      default: 0,
      min: [0, 'Current page cannot be negative']
    },
    startedAt: {
      type: Date,
      default: null
    },
    completedAt: {
      type: Date,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { collection: 'userbooks' }
);

userBookSchema.index({ user: 1, book: 1 }, { unique: true });

userBookSchema.pre('save', async function (next) {
  const book = await Book.findById(this.book);
  if (!book) return next(new Error('Referenced book not found'));
  if (this.currentPage > book.totalPages) {
    return next(new Error(`Current page cannot exceed total pages (${book.totalPages})`));
  }
  if (this.currentPage === book.totalPages) {
    this.status = 'completed';
    this.completedAt = this.completedAt || new Date();
  }
  next();
});

module.exports = mongoose.model('UserBook', userBookSchema);
