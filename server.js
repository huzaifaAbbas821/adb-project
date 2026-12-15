require('dotenv').config();
const path = require('path');
const express = require('express');
const { connectDatabase, getDatabaseStatus } = require('./config/database');
const { seedMongoDatabase } = require('./scripts/seed');

const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const trackerRoutes = require('./routes/trackerRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

let initPromise = null;
async function ensureDatabaseReady() {
  if (!initPromise) {
    initPromise = (async () => {
      const dbResult = await connectDatabase();
      if (dbResult.connected) {
        await seedMongoDatabase();
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure MongoDB connection is ready before API requests (supports Vercel serverless)
app.use('/api', async (_req, res, next) => {
  try {
    await ensureDatabaseReady();
    next();
  } catch (err) {
    res.status(500).json({ message: `Database connection error: ${err.message}` });
  }
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/tracker', trackerRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// Health & Database Status Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    ...getDatabaseStatus()
  });
});

// SPA Fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  ensureDatabaseReady()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`BookShelf Tracker running at http://localhost:${PORT} [${getDatabaseStatus().mode}]`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err.message);
      process.exit(1);
    });
}

module.exports = app;
