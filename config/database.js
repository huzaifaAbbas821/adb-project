const mongoose = require('mongoose');

/**
 * Database Configuration Module
 * Prepared for MongoDB Atlas integration in Phase 3.
 * In temporary development mode (DATA_MODE=temporary-dev), no MongoDB connection is opened.
 */
async function connectDatabase() {
  const mode = process.env.DATA_MODE || 'temporary-dev';

  if (mode === 'temporary-dev' || !process.env.MONGODB_URI) {
    console.log('[TEMPORARY DEV MODE] Skipping MongoDB connection. Using local JSON data store.');
    return { connected: false, mode: 'temporary-dev' };
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`Connected to MongoDB Atlas (database: ${mongoose.connection.name})`);
  return { connected: true, mode: 'mongodb', database: mongoose.connection.name };
}

function getDatabaseStatus() {
  const mode = process.env.DATA_MODE || 'temporary-dev';
  return {
    mode,
    mongoConnected: mongoose.connection.readyState === 1
  };
}

module.exports = { connectDatabase, getDatabaseStatus };
