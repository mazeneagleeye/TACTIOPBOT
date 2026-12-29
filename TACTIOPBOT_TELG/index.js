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
const { handleCallback } = require('./utils/interactive');

const ENGLISH_COMMANDS = [
  { command: 'start', description: 'Confirm the Telegram bot is online' },
  { command: 'clanmission', description: 'Interactively choose missions and generate operator placement' },
  { command: 'missions', description: 'Interactively choose missions and show optimized placement' },
  { command: 'nextreset', description: 'Show the next Clan Mission reset time' },
  { command: 'reminderstatus', description: 'Show Clan Mission notification settings' },
  { command: 'setcmnotif', description: 'Configure Clan Mission notifications for this chat' },
  { command: 'editcmnotif', description: 'Edit this chat notification settings' },
  { command: 'deletecmnotif', description: 'Delete this chat notification settings' }
];

const ARABIC_COMMANDS = [
  { command: 'start', description: 'تأكيد أن بوت تلغرام يعمل' },
  { command: 'clanmission', description: 'اختيار المهام وإنشاء توزيع المشغلين' },
  { command: 'missions', description: 'اختيار المهام وعرض التوزيع الأمثل' },
  { command: 'nextreset', description: 'عرض وقت إعادة تعيين مهام العشيرة القادم' },
  { command: 'reminderstatus', description: 'عرض إعدادات إشعارات مهام العشيرة' },
  { command: 'setcmnotif', description: 'إعداد إشعارات مهام العشيرة لهذه المحادثة' },
  { command: 'editcmnotif', description: 'تعديل إعدادات إشعارات هذه المحادثة' },
  { command: 'deletecmnotif', description: 'حذف إعدادات إشعارات هذه المحادثة' }
];

async function registerNativeCommands(bot) {
  await bot.telegram.setMyCommands(ENGLISH_COMMANDS);
  await bot.telegram.setMyCommands(ARABIC_COMMANDS, { language_code: 'ar' });
}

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
  bot.on('callback_query', handleCallback);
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
  await registerNativeCommands(bot);
  logger.info('Telegram native command menu registered');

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
  start,
  ENGLISH_COMMANDS,
  ARABIC_COMMANDS,
  registerNativeCommands
};
