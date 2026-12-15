const mongoose = require('mongoose');
const UserBook = require('../models/UserBook');
const Book = require('../models/Book');

const ALLOWED_STATUSES = ['want-to-read', 'reading', 'completed', 'on-hold'];

async function getLibrary(req, res) {
  try {
    const [entries, agg] = await Promise.all([
      UserBook.find({ user: req.user._id }).populate('book').sort({ createdAt: -1 }),
      UserBook.aggregate([
        { $match: { user: req.user._id } },
        {
          $group: {
            _id: null,
            wantToRead: { $sum: { $cond: [{ $eq: ['$status', 'want-to-read'] }, 1, 0] } },
            reading: { $sum: { $cond: [{ $eq: ['$status', 'reading'] }, 1, 0] } },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
            onHold: { $sum: { $cond: [{ $eq: ['$status', 'on-hold'] }, 1, 0] } },
            totalPagesRead: { $sum: '$currentPage' }
          }
        }
      ])
    ]);

    const filtered = entries.filter((e) => e.book !== null);
    const stats =
      agg.length > 0
        ? {
            wantToRead: agg[0].wantToRead,
            reading: agg[0].reading,
            completed: agg[0].completed,
            onHold: agg[0].onHold,
            totalPagesRead: agg[0].totalPagesRead
          }
        : { wantToRead: 0, reading: 0, completed: 0, onHold: 0, totalPagesRead: 0 };

    res.json({ items: filtered, stats });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load library.' });
  }
}

async function addToLibrary(req, res) {
  try {
    const { bookId, status = 'want-to-read', currentPage } = req.body;
    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({ message: 'Valid Book ID is required.' });
    }
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid shelf status.' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    let entry = await UserBook.findOne({ user: req.user._id, book: bookId });
    const now = new Date();

    if (entry) {
      entry.status = status;
      if (currentPage !== undefined) {
        entry.currentPage = Number(currentPage);
      } else if (status === 'completed' && entry.currentPage === 0) {
        entry.currentPage = book.totalPages;
      }
      if (status === 'reading' && !entry.startedAt) entry.startedAt = now;
      if (status === 'completed') entry.completedAt = entry.completedAt || now;
      await entry.save();
    } else {
      const initialPage =
        currentPage !== undefined
          ? Number(currentPage)
          : status === 'completed'
            ? book.totalPages
            : 0;

      entry = await UserBook.create({
        user: req.user._id,
        book: bookId,
        status,
        currentPage: initialPage,
        startedAt: status === 'reading' || status === 'completed' ? now : null,
        completedAt: status === 'completed' ? now : null
      });
    }

    await entry.populate('book');
    res.status(201).json({ entry });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to add book to library.' });
  }
}

async function updateLibraryEntry(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid library entry ID.' });
    }

    const entry = await UserBook.findOne({ _id: req.params.id, user: req.user._id });
    if (!entry) {
      return res.status(404).json({ message: 'Library entry not found.' });
    }

    const book = await Book.findById(entry.book);
    if (!book) {
      return res.status(404).json({ message: 'Associated book not found.' });
    }

    const { status, currentPage, totalPages } = req.body;

    if (totalPages !== undefined) {
      const parsedTotal = Number(totalPages);
      if (Number.isNaN(parsedTotal) || parsedTotal < 1) {
        return res.status(400).json({ message: 'Total pages must be at least 1.' });
      }
      book.totalPages = parsedTotal;
      await book.save();
    }

    if (currentPage !== undefined) {
      const parsedPage = Number(currentPage);
      if (Number.isNaN(parsedPage) || parsedPage < 0) {
        return res.status(400).json({ message: 'Current page cannot be negative.' });
      }
      entry.currentPage = parsedPage;
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid shelf status.' });
      }
      entry.status = status;
      if (status === 'reading' && !entry.startedAt) entry.startedAt = new Date();
      if (status === 'completed') entry.completedAt = entry.completedAt || new Date();
    }

    await entry.save();
    await entry.populate('book');
    res.json({ entry });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update reading progress.' });
  }
}

async function removeFromLibrary(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid library entry ID.' });
    }

    const deleted = await UserBook.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Library entry not found.' });
    }

    res.json({ message: 'Book removed from your library.' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to remove book.' });
  }
}

module.exports = { getLibrary, addToLibrary, updateLibraryEntry, removeFromLibrary };
