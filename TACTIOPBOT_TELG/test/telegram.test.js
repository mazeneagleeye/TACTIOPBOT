const test = require('node:test');
const assert = require('node:assert/strict');

const { loadConfig, validateConfig, ROOT_ENV_PATH } = require('../config');
const { createCommandRegistry } = require('../commands/registry');
const startCommand = require('../commands/start');
const {
  createTelegramBot,
  ENGLISH_COMMANDS,
  ARABIC_COMMANDS,
  registerNativeCommands
} = require('../index');
const clanMissionCommand = require('../commands/clanmission');
const missionsCommand = require('../commands/missions');
const nextResetCommand = require('../commands/nextreset');
const reminderStatusCommand = require('../commands/reminderstatus');
const setCmNotifCommand = require('../commands/setcmnotif');
const editCmNotifCommand = require('../commands/editcmnotif');
const deleteCmNotifCommand = require('../commands/deletecmnotif');
const { createReminderScheduler } = require('../utils/reminderScheduler');
const {
  startClanMission,
  startMissions,
  startSetNotification,
  startEditNotification,
  startDeleteNotification,
  handleCallback,
  states
} = require('../utils/interactive');

test('Telegram config validates token presence without exposing it', () => {
  const config = loadConfig({
    TELEGRAM_BOT_TOKEN: '  test-token  ',
    MONGODB_URI: 'mongodb://test'
  });
  assert.equal(config.telegramBotToken, 'test-token');
  assert.equal(validateConfig(config).ok, true);
  assert.doesNotMatch(JSON.stringify(validateConfig(config)), /test-token/);
  assert.equal(validateConfig(loadConfig({ TELEGRAM_BOT_TOKEN: '', MONGODB_URI: 'mongodb://test' })).ok, false);
});

test('Telegram config uses the root .env path', () => {
  assert.equal(ROOT_ENV_PATH, require('node:path').resolve(__dirname, '..', '..', '.env'));
});

test('command registry registers commands with Telegraf', () => {
  const calls = [];
  const registry = createCommandRegistry();
  registry.register(startCommand);
  registry.registerAll({ command: (name, handler) => calls.push({ name, handler }) });
  assert.deepEqual(calls.map((call) => call.name), ['start']);
  assert.equal(registry.list().length, 1);
});

test('Telegram command set covers every Discord command', () => {
  const telegramCommands = [
    startCommand,
    clanMissionCommand,
    missionsCommand,
    nextResetCommand,
    reminderStatusCommand,
    setCmNotifCommand,
    editCmNotifCommand,
    deleteCmNotifCommand
  ].map((command) => command.name);
  assert.deepEqual(telegramCommands, [
    'start',
    'clanmission',
    'missions',
    'nextreset',
    'reminderstatus',
    'setcmnotif',
    'editcmnotif',
    'deletecmnotif'
  ]);
});

test('Telegram mission commands share Discord mission data and assignment helpers', () => {
  const parsed = clanMissionCommand._internal.parseMissionArgs(
    'English "Breach" "Basic Mission"'
  );
  assert.deepEqual(parsed.missions.slice(0, 2), ['Breach', 'Basic Mission']);
  const assignments = missionsCommand._internal.optimizeMissionPlacement(['Breach']);
  assert.ok(assignments[0]);
});

test('Telegram reminder delivery uses the shared notification language data', () => {
  const scheduler = createReminderScheduler({
    telegram: { sendMessage: async () => ({ message_id: 1 }) }
  });
  const message = scheduler.buildNotificationMessage({
    language: 'English'
  });
  assert.match(message, /Clan Missions Reset/);
  assert.match(message, /send your operators/);
});

test('Telegram native command registration includes all eight commands in English and Arabic', async () => {
  const calls = [];
  await registerNativeCommands({
    telegram: {
      setMyCommands: async (commands, scope) => calls.push({ commands, scope })
    }
  });
  assert.equal(ENGLISH_COMMANDS.length, 8);
  assert.equal(ARABIC_COMMANDS.length, 8);
  assert.deepEqual(ENGLISH_COMMANDS.map((item) => item.command), [
    'start',
    'clanmission',
    'missions',
    'nextreset',
    'reminderstatus',
    'setcmnotif',
    'editcmnotif',
    'deletecmnotif'
  ]);
  assert.equal(calls[0].scope, undefined);
  assert.equal(calls[1].scope.language_code, 'ar');
});

test('Telegram clan mission workflow starts with inline language choices', async () => {
  states.clear();
  let reply;
  await startClanMission({
    chat: { id: 12345 },
    reply: async (text, extra) => { reply = { text, extra }; }
  });
  assert.match(reply.text, /language/i);
  assert.ok(reply.extra.reply_markup.inline_keyboard.length > 1);
  assert.ok(states.has('12345:' + [...states.keys()][0].split(':')[1]));
});

test('Telegram mission workflow uses inline slot choices', async () => {
  states.clear();
  let reply;
  await startMissions({
    chat: { id: 12346 },
    reply: async (text, extra) => { reply = { text, extra }; }
  });
  assert.match(reply.text, /mission slot/i);
  const labels = reply.extra.reply_markup.inline_keyboard.flat().map((button) => button.text);
  assert.ok(labels.some((label) => label.startsWith('M1:')));
  assert.ok(labels.some((label) => label.includes('Generate')));
});

test('Telegram notification commands use inline enable, edit, and confirm choices', async () => {
  states.clear();
  const replies = [];
  const ctx = {
    chat: { id: 12347 },
    reply: async (text, extra) => replies.push({ text, extra })
  };
  await startSetNotification(ctx);
  await startEditNotification(ctx);
  await startDeleteNotification(ctx);

  assert.match(replies[0].text, /Enable/i);
  assert.ok(replies[0].extra.reply_markup.inline_keyboard.flat().some((button) => button.text === 'Enable'));
  assert.ok(replies[1].extra.reply_markup.inline_keyboard.flat().some((button) => button.text === 'Change language'));
  assert.ok(replies[2].extra.reply_markup.inline_keyboard.flat().some((button) => button.text === 'Confirm'));
});

test('Telegram callback rejects stale sessions', async () => {
  let alert;
  const handled = await handleCallback({
    chat: { id: 999 },
    callbackQuery: { data: 'cm:expired:cancel:' },
    answerCbQuery: async (text, options) => {
      if (options && options.show_alert) alert = text;
    }
  });
  assert.equal(handled, true);
  assert.match(alert, /expired/i);
});

test('bot initialization registers /start and replies to a mocked interaction', async () => {
  const commandHandlers = new Map();
  let caught;
  class MockTelegraf {
    constructor(token) {
      assert.equal(token, 'test-token');
    }
    command(name, handler) {
      commandHandlers.set(name, handler);
    }
    catch(handler) {
      caught = handler;
    }
    on() {}
  }

  const { bot, registry } = createTelegramBot(
    { telegramBotToken: 'test-token', mongodbUri: 'mongodb://test', mongodbDatabase: 'TACTIOPBOT' },
    MockTelegraf
  );

  assert.ok(bot);
  assert.equal(registry.list()[0].name, 'start');
  assert.equal(typeof caught, 'function');
  assert.ok(commandHandlers.has('start'));

  let reply;
  await commandHandlers.get('start')({ reply: async (text) => { reply = text; } });
  assert.equal(reply, 'TACTIOPBOT Telegram bot is online.');
});

test('bot initialization rejects missing token', () => {
  assert.throws(
    () => createTelegramBot({ telegramBotToken: '', mongodbUri: 'mongodb://test' }),
    (error) => error.code === 'TELEGRAM_CONFIG_INVALID'
  );
});
