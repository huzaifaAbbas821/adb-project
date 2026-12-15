const User = require('../models/User');
const Book = require('../models/Book');
const UserBook = require('../models/UserBook');
const Review = require('../models/Review');

const SEED_BOOKS = [
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    description:
      'A philosophical fable about Santiago, an Andalusian shepherd boy who travels from Spain to the Egyptian desert in search of treasure and discovers the true meaning of following his Personal Legend.',
    genre: 'Fiction',
    isbn: '978-0062315007',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg',
    publicationYear: 1988,
    totalPages: 208
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    description:
      'An actionable, evidence-based guide to building good habits and breaking bad ones through tiny, incremental 1% improvements that compound into remarkable long-term results.',
    genre: 'Non-Fiction',
    isbn: '978-0735211292',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
    publicationYear: 2018,
    totalPages: 320
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    description:
      'Set on the desert planet Arrakis, Dune follows young Paul Atreides as noble houses, mystics, and desert warriors battle for control of the universe’s most coveted substance: melange.',
    genre: 'Sci-Fi',
    isbn: '978-0441172719',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg',
    publicationYear: 1965,
    totalPages: 688
  },
  {
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    description:
      'Famous painter Alicia Berenson shoots her husband five times and never speaks another word. Criminal psychotherapist Theo Faber becomes obsessed with unlocking her silence.',
    genre: 'Mystery',
    isbn: '978-1250301697',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9781250301697-L.jpg',
    publicationYear: 2019,
    totalPages: 336
  },
  {
    title: "Harry Potter and the Philosopher's Stone",
    author: 'J.K. Rowling',
    description:
      'On his eleventh birthday, Harry Potter discovers he is a wizard and enters Hogwarts School of Witchcraft and Wizardry, uncovering secrets about his past and a dark power rising.',
    genre: 'Fantasy',
    isbn: '978-0747532699',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780747532699-L.jpg',
    publicationYear: 1997,
    totalPages: 309
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    description:
      'Nineteen short stories exploring the strange ways people think about money, revealing that financial success is driven more by behavior and temperament than spreadsheets.',
    genre: 'Non-Fiction',
    isbn: '978-0857197689',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg',
    publicationYear: 2020,
    totalPages: 256
  },
  {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    description:
      'Bilbo Baggins, a comfort-loving hobbit, is swept into an unexpected quest with Gandalf and thirteen dwarves to reclaim the Lonely Mountain from the dragon Smaug.',
    genre: 'Fantasy',
    isbn: '978-0547928227',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg',
    publicationYear: 1937,
    totalPages: 310
  },
  {
    title: '1984',
    author: 'George Orwell',
    description:
      'In a totalitarian Oceania ruled by Big Brother and the Thought Police, Winston Smith dares to keep a forbidden diary and question the Party’s absolute control over truth.',
    genre: 'Sci-Fi',
    isbn: '978-0451524935',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
    publicationYear: 1949,
    totalPages: 328
  },
  {
    title: 'The Shadow of the Wind',
    author: 'Carlos Ruiz Zafon',
    description:
      'In 1945 Barcelona, a young boy is taken to the Cemetery of Forgotten Books and chooses a mysterious novel that draws him into a labyrinth of literary intrigue and dark secrets.',
    genre: 'Mystery',
    isbn: '978-0143034902',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780143034902-L.jpg',
    publicationYear: 2001,
    totalPages: 487
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    description:
      'Through the eyes of young Scout Finch, a classic portrait of moral courage, childhood innocence, and racial injustice in the American South.',
    genre: 'Fiction',
    isbn: '978-0061120084',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg',
    publicationYear: 1960,
    totalPages: 336
  }
];

async function seedMongoDatabase() {
  const count = await Book.countDocuments();
  if (count > 0) {
    console.log(`MongoDB already seeded (${count} books found). Skipping seed.`);
    return;
  }

  console.log('Seeding MongoDB database (booktracker_app)...');

  let adminUser = await User.findOne({ email: 'admin@booktracker.com' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Admin Curator',
      email: 'admin@booktracker.com',
      password: 'admin123',
      role: 'admin'
    });
  }

  let readerUser = await User.findOne({ email: 'reader@booktracker.com' });
  if (!readerUser) {
    readerUser = await User.create({
      name: 'Musa Salman',
      email: 'reader@booktracker.com',
      password: 'reader123',
      role: 'reader'
    });
  }

  const insertedBooks = await Book.insertMany(SEED_BOOKS);
  const byTitle = {};
  for (const b of insertedBooks) byTitle[b.title] = b;

  const shelfEntries = [
    { user: readerUser._id, book: byTitle['The Alchemist']._id, status: 'completed', currentPage: 208 },
    { user: readerUser._id, book: byTitle['Atomic Habits']._id, status: 'completed', currentPage: 320 },
    { user: readerUser._id, book: byTitle['The Hobbit']._id, status: 'reading', currentPage: 155 },
    { user: readerUser._id, book: byTitle['Dune']._id, status: 'on-hold', currentPage: 210 },
    { user: readerUser._id, book: byTitle['The Silent Patient']._id, status: 'want-to-read', currentPage: 0 }
  ];

  for (const entry of shelfEntries) {
    await UserBook.create(entry);
  }

  const sampleReviews = [
    {
      user: readerUser._id,
      book: byTitle['The Alchemist']._id,
      rating: 5,
      comment: 'A luminous, poetic fable that stays with you long after the final page.'
    },
    {
      user: adminUser._id,
      book: byTitle['The Alchemist']._id,
      rating: 4,
      comment: 'Simple yet resonant prose; an ideal weekend read.'
    },
    {
      user: readerUser._id,
      book: byTitle['Atomic Habits']._id,
      rating: 5,
      comment: 'Clear, practical frameworks for habit loops. Every chapter has actionable takeaways.'
    },
    {
      user: adminUser._id,
      book: byTitle['Dune']._id,
      rating: 5,
      comment: 'Unmatched sci-fi world-building and political depth.'
    },
    {
      user: readerUser._id,
      book: byTitle['The Hobbit']._id,
      rating: 5,
      comment: 'Cozy, adventurous, and endlessly charming.'
    },
    {
      user: adminUser._id,
      book: byTitle['To Kill a Mockingbird']._id,
      rating: 5,
      comment: 'An essential literary classic with unforgettable characters.'
    }
  ];

  await Review.insertMany(sampleReviews);

  const uniqueBookIds = [...new Set(sampleReviews.map((r) => r.book.toString()))];
  for (const bookId of uniqueBookIds) {
    await Review.recalculateBookRating(bookId);
  }

  console.log('MongoDB seeded successfully with users, 10 books, shelf entries, and reviews.');
}

module.exports = { seedMongoDatabase };
