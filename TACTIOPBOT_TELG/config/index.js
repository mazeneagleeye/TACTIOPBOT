const path = require('node:path');
const dotenv = require('dotenv');

const ROOT_ENV_PATH = path.resolve(__dirname, '..', '..', '.env');

function loadEnv(envPath = ROOT_ENV_PATH) {
  return dotenv.config({ path: envPath });
}

function loadConfig(env = process.env) {
  return {
    telegramBotToken: typeof env.TELEGRAM_BOT_TOKEN === 'string'
      ? env.TELEGRAM_BOT_TOKEN.trim()
      : '',
    mongodbUri: typeof env.MONGODB_URI === 'string' ? env.MONGODB_URI.trim() : '',
    mongodbDatabase: 'TACTIOPBOT'
  };
}

function validateConfig(config) {
  const errors = [];
  if (!config.telegramBotToken) {
    errors.push('TELEGRAM_BOT_TOKEN is required.');
  }
  if (!config.mongodbUri) {
    errors.push('MONGODB_URI is required.');
  }
  return { ok: errors.length === 0, errors };
}

module.exports = {
  ROOT_ENV_PATH,
  loadEnv,
  loadConfig,
  validateConfig
};
