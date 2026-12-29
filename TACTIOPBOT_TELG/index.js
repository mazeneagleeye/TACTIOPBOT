require('dotenv').config({ path: require('node:path').resolve(__dirname, '..', '.env') });

const { Telegraf } = require('telegraf');
const { loadConfig, validateConfig } = require('./config');
const logger = require('./utils/logger');
const { createCommandRegistry } = require('./commands/registry');
const startCommand = require('./commands/start');
const clanMissionCommand = require('./commands/clanmission');
const missionsCommand = require('./commands/missions');
const nextResetCommand = require('./commands/nextreset');
const reminderStatusCommand = require('./commands/reminderstatus');
const setCmNotifCommand = require('./commands/setcmnotif');
const editCmNotifCommand = require('./commands/editcmnotif');
const deleteCmNotifCommand = require('./commands/deletecmnotif');
const { registerErrorHandler } = require('./events/error');
const { connectToDatabase, disconnectFromDatabase } = require('../db');
const { createReminderScheduler } = require('./utils/reminderScheduler');

function createTelegramBot(config, TelegrafImpl = Telegraf) {
  const validation = validateConfig(config);
  if (!validation.ok) {
    const error = new Error(validation.errors.join(' '));
    error.code = 'TELEGRAM_CONFIG_INVALID';
    throw error;
  }

  const bot = new TelegrafImpl(config.telegramBotToken);
  const registry = createCommandRegistry();
  [
    startCommand,
    clanMissionCommand,
    missionsCommand,
    nextResetCommand,
    reminderStatusCommand,
    setCmNotifCommand,
    editCmNotifCommand,
    deleteCmNotifCommand
  ].forEach((command) => registry.register(command));
  registry.registerAll(bot);
  registerErrorHandler(bot);

  return { bot, registry };
}

async function start() {
  const config = loadConfig();
  const { bot } = createTelegramBot(config);
  const reminderScheduler = createReminderScheduler(bot);
  let stopping = false;

  await connectToDatabase({
    uri: config.mongodbUri,
    databaseName: config.mongodbDatabase
  });

  const shutdown = async (signal) => {
    if (stopping) return;
    stopping = true;
    logger.info(`Received ${signal}; shutting down`);
    reminderScheduler.stop();
    bot.stop(signal);
    await disconnectFromDatabase();
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));

  await bot.telegram.getMe();
  logger.info('Telegram API connection successful');

  const launchPromise = bot.launch({ dropPendingUpdates: true });
  launchPromise.catch((error) => {
    logger.error('Telegram polling failed', {
      error: error && error.name ? error.name : 'unknown'
    });
    process.exitCode = 1;
  });
  reminderScheduler.start();
  logger.info('Telegram bot startup successful');
  return { bot, shutdown, launchPromise };
}

if (require.main === module) {
  start().catch((error) => {
    logger.error('Telegram bot startup failed', {
      error: error && error.code ? error.code : (error && error.name ? error.name : 'unknown')
    });
    process.exit(1);
  });
}

module.exports = {
  createTelegramBot,
  start
};
