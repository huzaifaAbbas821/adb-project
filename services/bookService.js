const mongoose = require('mongoose');
const Book = require('../models/Book');
const UserBook = require('../models/UserBook');
const Review = require('../models/Review');

async function listBooks({ search = '', genre = '', sort = 'newest', page = 1, limit = 50 }) {
  const filter = {};
  const q = search.trim();

  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { author: regex }, { isbn: regex }];
  }

  if (genre && genre !== 'All') {
    filter.genre = genre;
  }

  let sortObj = { createdAt: -1 };
  if (sort === 'rating') {
    sortObj = { averageRating: -1, reviewCount: -1 };
  } else if (sort === 'year') {
    sortObj = { publicationYear: -1 };
  }

  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.max(1, Math.min(100, Number(limit) || 50));
  const skip = (parsedPage - 1) * parsedLimit;

  const [books, total] = await Promise.all([
    Book.find(filter).sort(sortObj).skip(skip).limit(parsedLimit),
    Book.countDocuments(filter)
  ]);

  return {
    books,
    pagination: {
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / parsedLimit) || 1
    }
  };
}

async function getBookById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return Book.findById(id);
}

async function createBook(payload) {
  const { title, author, description, genre, isbn, coverImage, publicationYear, totalPages } =
    payload;

  if (!title || !author || !genre || !isbn || !publicationYear || !totalPages) {
    const err = new Error('Title, author, genre, ISBN, publication year, and total pages are required.');
    err.status = 400;
    throw err;
  }

  const existing = await Book.findOne({ isbn: isbn.trim() });
  if (existing) {
    const err = new Error('A book with this ISBN already exists.');
    err.status = 409;
    throw err;
  }

  return Book.create({
    title: title.trim(),
    author: author.trim(),
    description: description ? description.trim() : '',
    genre: genre.trim(),
    isbn: isbn.trim(),
    coverImage: coverImage ? coverImage.trim() : '',
    publicationYear: Number(publicationYear),
    totalPages: Number(totalPages)
  });
}

async function updateBook(id, payload) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error('Invalid book ID.');
    err.status = 400;
    throw err;
  }

  const existing = await Book.findById(id);
  if (!existing) {
    const err = new Error('Book not found.');
    err.status = 404;
    throw err;
  }

  if (payload.isbn && payload.isbn.trim() !== existing.isbn) {
    const dup = await Book.findOne({ _id: { $ne: id }, isbn: payload.isbn.trim() });
    if (dup) {
      const err = new Error('Another book already uses this ISBN.');
      err.status = 409;
      throw err;
    }
  }

  if (payload.title !== undefined) existing.title = payload.title.trim();
  if (payload.author !== undefined) existing.author = payload.author.trim();
  if (payload.description !== undefined) existing.description = payload.description.trim();
  if (payload.genre !== undefined) existing.genre = payload.genre.trim();
  if (payload.isbn !== undefined) existing.isbn = payload.isbn.trim();
  if (payload.coverImage !== undefined) existing.coverImage = payload.coverImage.trim();
  if (payload.publicationYear !== undefined) existing.publicationYear = Number(payload.publicationYear);
  if (payload.totalPages !== undefined) existing.totalPages = Number(payload.totalPages);

  return existing.save();
}

async function deleteBook(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error('Invalid book ID.');
    err.status = 400;
    throw err;
  }

  const deleted = await Book.findByIdAndDelete(id);
  if (!deleted) {
    const err = new Error('Book not found.');
    err.status = 404;
    throw err;
  }

  await Promise.all([
    UserBook.deleteMany({ book: deleted._id }),
    Review.deleteMany({ book: deleted._id })
  ]);
}

module.exports = {
  listBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook
};
