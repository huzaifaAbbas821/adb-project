const User = require('../models/User');
const Book = require('../models/Book');
const UserBook = require('../models/UserBook');
const Review = require('../models/Review');
const { getDatabaseStatus } = require('../config/database');

async function getAdminStats(req, res) {
  try {
    const dbStatus = getDatabaseStatus();

    const [totalBooks, totalUsers, totalReviews, totalShelfEntries, readingAgg, recentReviews] =
      await Promise.all([
        Book.countDocuments(),
        User.countDocuments(),
        Review.countDocuments(),
        UserBook.countDocuments(),
        UserBook.aggregate([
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
        ]),
        Review.find().populate('user', 'name').populate('book', 'title').sort({ createdAt: -1 })
      ]);

    const readingStats =
      readingAgg.length > 0
        ? {
            wantToRead: readingAgg[0].wantToRead,
            reading: readingAgg[0].reading,
            completed: readingAgg[0].completed,
            onHold: readingAgg[0].onHold,
            totalPagesRead: readingAgg[0].totalPagesRead
          }
        : { wantToRead: 0, reading: 0, completed: 0, onHold: 0, totalPagesRead: 0 };

    const reviews = recentReviews.map((r) => ({
      _id: r._id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      userName: r.user ? r.user.name : 'Reader',
      bookTitle: r.book ? r.book.title : 'Unknown Book',
      bookId: r.book ? r.book._id : null
    }));

    res.json({
      ...dbStatus,
      totalBooks,
      totalUsers,
      totalReviews,
      totalShelfEntries,
      readingStats,
      reviews
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load admin statistics.' });
  }
}

async function getAdminUsers(req, res) {
  try {
    const [users, shelfCounts, reviewCounts] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }),
      UserBook.aggregate([{ $group: { _id: '$user', count: { $sum: 1 } } }]),
      Review.aggregate([{ $group: { _id: '$user', count: { $sum: 1 } } }])
    ]);

    const shelfMap = new Map(shelfCounts.map((s) => [s._id.toString(), s.count]));
    const revMap = new Map(reviewCounts.map((r) => [r._id.toString(), r.count]));

    const enriched = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      shelfCount: shelfMap.get(u._id.toString()) || 0,
      reviewCount: revMap.get(u._id.toString()) || 0
    }));

    res.json({ users: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load users.' });
  }
}

module.exports = { getAdminStats, getAdminUsers };
