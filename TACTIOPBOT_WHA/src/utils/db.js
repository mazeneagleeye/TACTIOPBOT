// Reusable MongoDB connection module for the TACTIOPBOT_WHA database.
// Explicitly selects the TACTIOPBOT_WHA database via WHATSAPP_DB_NAME.
// Connection string comes only from WHATSAPP_MONGODB_URI (never hardcoded).
// When credentials are not configured, the module degrades gracefully
// so mock mode keeps working without a database.

const { MongoClient } = require('mongodb');
const logger = require('./logger');

let client = null;
let db = null;
let connected = false;

/** Whether a database connection is currently established. */
function isConnected() {
  return connected && db != null;
}

/**
 * Connect to MongoDB and select the configured database.
 * Returns true on success, false on failure (mock mode continues).
 * Never logs the connection string or credentials.
 * @param {string} uri - MongoDB connection string (from WHATSAPP_MONGODB_URI)
 * @param {string} databaseName - database name (from WHATSAPP_DB_NAME)
 * @returns {Promise<boolean>}
 */
async function connect(uri, databaseName) {
  if (!uri || !databaseName) {
    logger.warn(
      'MongoDB not configured: WHATSAPP_MONGODB_URI or WHATSAPP_DB_NAME is missing. ' +
      'Running without database.'
    );
    return false;
  }

  if (client && connected) {
    try {
      await client.db(databaseName).command({ ping: 1 });
      return true;
    } catch (error) {
      await close();
    }
  }

  client = new MongoClient(uri);
  try {
    await client.connect();
    db = client.db(databaseName);
    await db.command({ ping: 1 });
    connected = true;
    logger.info('MongoDB connected', { database: databaseName });
    return true;
  } catch (error) {
    // Never log the full error: MongoDB error messages can embed the URI/credentials.
    logger.error('MongoDB connection failed', { error: error && error.name ? error.name : 'unknown' });
    client = null;
    db = null;
    connected = false;
    return false;
  }
}

/** Access the connected database. Throws if not connected. */
function getDb() {
  if (!isConnected()) {
    throw new Error('Database is not connected. Call connect() first.');
  }
  return db;
}

/** Gracefully close the MongoDB client. Safe to call when not connected. */
async function close() {
  if (!client) return;
  try {
    await client.close();
  } catch (error) {
    logger.error('MongoDB close error', { error: error && error.name ? error.name : 'unknown' });
  }
  client = null;
  db = null;
  connected = false;
}

module.exports = { connect, getDb, close, isConnected };
