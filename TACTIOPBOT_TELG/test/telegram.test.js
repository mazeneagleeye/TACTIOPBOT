const test = require('node:test');
const assert = require('node:assert/strict');

const { loadConfig, validateConfig, ROOT_ENV_PATH } = require('../config');
const { createCommandRegistry } = require('../commands/registry');
const startCommand = require('../commands/start');
const { createTelegramBot } = require('../index');
const clanMissionCommand = require('../commands/clanmission');
const missionsCommand = require('../commands/missions');
const nextResetCommand = require('../commands/nextreset');
const reminderStatusCommand = require('../commands/reminderstatus');
const setCmNotifCommand = require('../commands/setcmnotif');
const editCmNotifCommand = require('../commands/editcmnotif');
const deleteCmNotifCommand = require('../commands/deletecmnotif');
const { createReminderScheduler } = require('../utils/reminderScheduler');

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
