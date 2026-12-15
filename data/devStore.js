/**
 * TEMPORARY DEVELOPMENT MODE DATA STORE
 * -------------------------------------
 * Persists development data to data/dev-db.json without connecting to MongoDB.
 * In Phase 3/4, services and controllers can switch to the Mongoose models
 * in /models without changing API routes or frontend code.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const DB_FILE = path.join(__dirname, 'dev-db.json');

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function buildInitialData() {
  const adminId = generateId();
  const readerId = generateId();

  const adminHash = bcrypt.hashSync('admin123', 10);
  const readerHash = bcrypt.hashSync('reader123', 10);

  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 86400000).toISOString();

  const users = [
    {
      _id: adminId,
      name: 'Admin Curator',
      email: 'admin@booktracker.com',
      password: adminHash,
      role: 'admin',
      createdAt: daysAgo(30)
    },
    {
      _id: readerId,
      name: 'Musa Salman',
      email: 'reader@booktracker.com',
      password: readerHash,
      role: 'reader',
      createdAt: daysAgo(20)
    }
  ];

  const books = [
    {
      _id: generateId(),
      title: 'The Alchemist',
      author: 'Paulo Coelho',
      description:
        'A philosophical fable about Santiago, an Andalusian shepherd boy who travels from Spain to the Egyptian desert in search of treasure and discovers the true meaning of following his Personal Legend.',
      genre: 'Fiction',
      isbn: '978-0062315007',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg',
      publicationYear: 1988,
      totalPages: 208,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(18)
    },
    {
      _id: generateId(),
      title: 'Atomic Habits',
      author: 'James Clear',
      description:
        'An actionable, evidence-based guide to building good habits and breaking bad ones through tiny, incremental 1% improvements that compound into remarkable long-term results.',
      genre: 'Non-Fiction',
      isbn: '978-0735211292',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
      publicationYear: 2018,
      totalPages: 320,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(15)
    },
    {
      _id: generateId(),
      title: 'Dune',
      author: 'Frank Herbert',
      description:
        'Set on the desert planet Arrakis, Dune follows young Paul Atreides as noble houses, mystics, and desert warriors battle for control of the universe’s most coveted substance: melange.',
      genre: 'Sci-Fi',
      isbn: '978-0441172719',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg',
      publicationYear: 1965,
      totalPages: 688,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(14)
    },
    {
      _id: generateId(),
      title: 'The Silent Patient',
      author: 'Alex Michaelides',
      description:
        'Famous painter Alicia Berenson shoots her husband five times and never speaks another word. Criminal psychotherapist Theo Faber becomes obsessed with unlocking her silence.',
      genre: 'Mystery',
      isbn: '978-1250301697',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9781250301697-L.jpg',
      publicationYear: 2019,
      totalPages: 336,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(12)
    },
    {
      _id: generateId(),
      title: "Harry Potter and the Philosopher's Stone",
      author: 'J.K. Rowling',
      description:
        'On his eleventh birthday, Harry Potter discovers he is a wizard and enters Hogwarts School of Witchcraft and Wizardry, uncovering secrets about his past and a dark power rising.',
      genre: 'Fantasy',
      isbn: '978-0747532699',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780747532699-L.jpg',
      publicationYear: 1997,
      totalPages: 309,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(10)
    },
    {
      _id: generateId(),
      title: 'The Psychology of Money',
      author: 'Morgan Housel',
      description:
        'Nineteen short stories exploring the strange ways people think about money, revealing that financial success is driven more by behavior and temperament than spreadsheets.',
      genre: 'Non-Fiction',
      isbn: '978-0857197689',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg',
      publicationYear: 2020,
      totalPages: 256,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(7)
    },
    {
      _id: generateId(),
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      description:
        'Bilbo Baggins, a comfort-loving hobbit, is swept into an unexpected quest with Gandalf and thirteen dwarves to reclaim the Lonely Mountain from the dragon Smaug.',
      genre: 'Fantasy',
      isbn: '978-0547928227',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg',
      publicationYear: 1937,
      totalPages: 310,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(5)
    },
    {
      _id: generateId(),
      title: '1984',
      author: 'George Orwell',
      description:
        'In a totalitarian Oceania ruled by Big Brother and the Thought Police, Winston Smith dares to keep a forbidden diary and question the Party’s absolute control over truth.',
      genre: 'Sci-Fi',
      isbn: '978-0451524935',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
      publicationYear: 1949,
      totalPages: 328,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(3)
    },
    {
      _id: generateId(),
      title: 'The Shadow of the Wind',
      author: 'Carlos Ruiz Zafon',
      description:
        'In 1945 Barcelona, a young boy is taken to the Cemetery of Forgotten Books and chooses a mysterious novel that draws him into a labyrinth of literary intrigue and dark secrets.',
      genre: 'Mystery',
      isbn: '978-0143034902',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780143034902-L.jpg',
      publicationYear: 2001,
      totalPages: 487,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(2)
    },
    {
      _id: generateId(),
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      description:
        'Through the eyes of young Scout Finch, a classic portrait of moral courage, childhood innocence, and racial injustice in the American South.',
      genre: 'Fiction',
      isbn: '978-0061120084',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg',
      publicationYear: 1960,
      totalPages: 336,
      averageRating: 0,
      reviewCount: 0,
      createdAt: daysAgo(1)
    }
  ];

  const userbooks = [
    {
      _id: generateId(),
      user: readerId,
      book: books[0]._id,
      status: 'completed',
      currentPage: 208,
      startedAt: daysAgo(14),
      completedAt: daysAgo(9),
      createdAt: daysAgo(14)
    },
    {
      _id: generateId(),
      user: readerId,
      book: books[1]._id,
      status: 'completed',
      currentPage: 320,
      startedAt: daysAgo(12),
      completedAt: daysAgo(6),
      createdAt: daysAgo(12)
    },
    {
      _id: generateId(),
      user: readerId,
      book: books[6]._id,
      status: 'reading',
      currentPage: 155,
      startedAt: daysAgo(4),
      completedAt: null,
      createdAt: daysAgo(4)
    },
    {
      _id: generateId(),
      user: readerId,
      book: books[2]._id,
      status: 'on-hold',
      currentPage: 210,
      startedAt: daysAgo(10),
      completedAt: null,
      createdAt: daysAgo(10)
    },
    {
      _id: generateId(),
      user: readerId,
      book: books[3]._id,
      status: 'want-to-read',
      currentPage: 0,
      startedAt: null,
      completedAt: null,
      createdAt: daysAgo(2)
    }
  ];

  const reviews = [
    {
      _id: generateId(),
      user: readerId,
      book: books[0]._id,
      rating: 5,
      comment: 'A luminous, poetic fable that stays with you long after the final page.',
      createdAt: daysAgo(8),
      updatedAt: daysAgo(8)
    },
    {
      _id: generateId(),
      user: adminId,
      book: books[0]._id,
      rating: 4,
      comment: 'Simple yet resonant prose; an ideal weekend read.',
      createdAt: daysAgo(7),
      updatedAt: daysAgo(7)
    },
    {
      _id: generateId(),
      user: readerId,
      book: books[1]._id,
      rating: 5,
      comment: 'Clear, practical frameworks for habit loops. Every chapter has actionable takeaways.',
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5)
    },
    {
      _id: generateId(),
      user: adminId,
      book: books[2]._id,
      rating: 5,
      comment: 'Unmatched sci-fi world-building and political depth.',
      createdAt: daysAgo(4),
      updatedAt: daysAgo(4)
    },
    {
      _id: generateId(),
      user: readerId,
      book: books[6]._id,
      rating: 5,
      comment: 'Cozy, adventurous, and endlessly charming.',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2)
    },
    {
      _id: generateId(),
      user: adminId,
      book: books[9]._id,
      rating: 5,
      comment: 'An essential literary classic with unforgettable characters.',
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1)
    }
  ];

  const data = { users, books, userbooks, reviews };
  for (const book of data.books) {
    applyBookRating(data, book._id);
  }
  return data;
}

function applyBookRating(data, bookId) {
  const book = data.books.find((b) => b._id === bookId);
  if (!book) return;
  const bookReviews = data.reviews.filter((r) => r.book === bookId);
  book.reviewCount = bookReviews.length;
  if (bookReviews.length === 0) {
    book.averageRating = 0;
  } else {
    const sum = bookReviews.reduce((acc, r) => acc + r.rating, 0);
    book.averageRating = Math.round((sum / bookReviews.length) * 10) / 10;
  }
}

function ensureStore() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = buildInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readStore() {
  ensureStore();
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeStore(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = {
  generateId,
  readStore,
  writeStore,
  applyBookRating
};
