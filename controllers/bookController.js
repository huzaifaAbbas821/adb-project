const bookService = require('../services/bookService');

async function getBooks(req, res) {
  try {
    const { search, genre, sort, page, limit } = req.query;
    const result = await bookService.listBooks({ search, genre, sort, page, limit });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load books.' });
  }
}

async function getBook(req, res) {
  try {
    const book = await bookService.getBookById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    res.json({ book });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load book.' });
  }
}

async function createBook(req, res) {
  try {
    const book = await bookService.createBook(req.body);
    res.status(201).json({ book });
  } catch (err) {
    res.status(err.status || 400).json({ message: err.message || 'Failed to create book.' });
  }
}

async function updateBook(req, res) {
  try {
    const book = await bookService.updateBook(req.params.id, req.body);
    res.json({ book });
  } catch (err) {
    res.status(err.status || 400).json({ message: err.message || 'Failed to update book.' });
  }
}

async function deleteBook(req, res) {
  try {
    await bookService.deleteBook(req.params.id);
    res.json({ message: 'Book and associated tracker/review records deleted.' });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message || 'Failed to delete book.' });
  }
}

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook };
