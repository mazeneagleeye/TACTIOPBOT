const crypto = require('node:crypto');
const { Markup } = require('telegraf');
const {
  getPlatformConfig,
  setPlatformConfig,
  deletePlatformConfig,
  getNextReset
} = require('../../utils/clanMissionNotifier');
const { getLanguageChoices } = require('../../utils/cmNotificationLanguages');
const { missionData } = require('../../missionDataActive');
const generateMissionImage = require('../../image/generateMissionImage');
const clanMissionCommand = require('../commands/clanmission');
const missionsCommand = require('../commands/missions');

const states = new Map();
const MAX_STATES = 500;
const MISSION_NAMES = Object.keys(missionData);
const LANGUAGES = getLanguageChoices().map((choice) => choice.value);

function newSession(chatId, type) {
  if (states.size >= MAX_STATES) {
    const oldest = states.keys().next().value;
    if (oldest) states.delete(oldest);
  }
  const id = crypto.randomBytes(4).toString('hex');
  const state = {
    id,
    chatId: String(chatId),
    type,
    language: 'English',
    missions: Array(8).fill('Skip'),
    mode: 'default',
    step: 'language',
    updatedAt: Date.now()
  };
  states.set(`${chatId}:${id}`, state);
  return state;
}

function getState(chatId, id) {
  const key = `${chatId}:${id}`;
  const state = states.get(key);
  if (!state || Date.now() - state.updatedAt > 30 * 60 * 1000) {
    states.delete(key);
    return null;
  }
  state.updatedAt = Date.now();
  return state;
}

function callbackData(sessionId, action, value = '') {
  return `cm:${sessionId}:${action}:${value}`.slice(0, 64);
}

function languageKeyboard(sessionId) {
  const rows = [];
  for (let i = 0; i < LANGUAGES.length; i += 2) {
    rows.push(LANGUAGES.slice(i, i + 2).map((language, offset) => ({
      text: language,
      callback_data: callbackData(sessionId, 'lang', String(i + offset))
    })));
  }
  rows.push([{ text: 'Cancel', callback_data: callbackData(sessionId, 'cancel') }]);
  return Markup.inlineKeyboard(rows);
}

function slotKeyboard(sessionId, state) {
  const rows = [];
  for (let i = 0; i < 8; i += 2) {
    rows.push([i, i + 1].map((slot) => ({
      text: `M${slot + 1}: ${state.missions[slot]}`,
      callback_data: callbackData(sessionId, 'slot', String(slot))
    })));
  }
  const selectedCount = state.missions.filter((mission) => mission !== 'Skip').length;
  rows.push([
    { text: `Mode: ${state.mode}`, callback_data: callbackData(sessionId, 'mode') },
    { text: `Generate (${selectedCount})`, callback_data: callbackData(sessionId, 'generate') }
  ]);
  rows.push([
    { text: 'Back', callback_data: callbackData(sessionId, 'back') },
    { text: 'Cancel', callback_data: callbackData(sessionId, 'cancel') }
  ]);
  return Markup.inlineKeyboard(rows);
}

function missionKeyboard(sessionId, slot) {
  const rows = [];
  for (let i = 0; i < MISSION_NAMES.length; i += 2) {
    rows.push(MISSION_NAMES.slice(i, i + 2).map((mission, offset) => ({
      text: mission,
      callback_data: callbackData(sessionId, 'mission', `${slot}:${i + offset}`)
    })));
  }
  rows.push([
    { text: 'Skip', callback_data: callbackData(sessionId, 'mission', `${slot}:skip`) },
    { text: 'Back', callback_data: callbackData(sessionId, 'back') }
  ]);
  return Markup.inlineKeyboard(rows);
}

function modeKeyboard(sessionId) {
  return Markup.inlineKeyboard([
    [
      { text: 'Default', callback_data: callbackData(sessionId, 'modevalue', 'default') },
      { text: 'Smart Balance', callback_data: callbackData(sessionId, 'modevalue', 'smart_balance') }
    ],
    [
      { text: 'Game Chat', callback_data: callbackData(sessionId, 'modevalue', 'gamechat') },
      { text: 'Back', callback_data: callbackData(sessionId, 'back') }
    ],
    [{ text: 'Cancel', callback_data: callbackData(sessionId, 'cancel') }]
  ]);
}

async function startClanMission(ctx) {
  const state = newSession(ctx.chat.id, 'clanmission');
  await ctx.reply('Choose the output language:', languageKeyboard(state.id));
}

async function startMissions(ctx) {
  const state = newSession(ctx.chat.id, 'missions');
  state.step = 'slots';
  await ctx.reply('Select a mission slot to choose its mission:', slotKeyboard(state.id, state));
}

async function startSetNotification(ctx) {
  const state = newSession(ctx.chat.id, 'notif-set');
  state.step = 'enabled';
  await ctx.reply('Enable Clan Mission notifications?', Markup.inlineKeyboard([
    [{ text: 'Enable', callback_data: callbackData(state.id, 'enabled', 'true') }],
    [{ text: 'Disable', callback_data: callbackData(state.id, 'enabled', 'false') }],
    [{ text: 'Cancel', callback_data: callbackData(state.id, 'cancel') }]
  ]));
}

async function startEditNotification(ctx) {
  const state = newSession(ctx.chat.id, 'notif-edit');
  state.step = 'enabled';
  await ctx.reply('What would you like to change?', Markup.inlineKeyboard([
    [{ text: 'Enable notifications', callback_data: callbackData(state.id, 'enabled', 'true') }],
    [{ text: 'Disable notifications', callback_data: callbackData(state.id, 'enabled', 'false') }],
    [{ text: 'Change language', callback_data: callbackData(state.id, 'language') }],
    [{ text: 'Cancel', callback_data: callbackData(state.id, 'cancel') }]
  ]));
}

async function startDeleteNotification(ctx) {
  const state = newSession(ctx.chat.id, 'notif-delete');
  state.step = 'confirm';
  await ctx.reply('Delete this chat\'s Clan Mission notification configuration?', Markup.inlineKeyboard([
    [
      { text: 'Confirm', callback_data: callbackData(state.id, 'confirm') },
      { text: 'Cancel', callback_data: callbackData(state.id, 'cancel') }
    ]
  ]));
}

function buildMissionObjects(state) {
  const result = state.mode === 'smart_balance'
    ? require('../../utils/clanMissionAssignment').assignSmartBalanceOperators(state.missions)
    : require('../../utils/clanMissionAssignment').assignBestOperators(state.missions);
  const smart = state.mode === 'smart_balance';
  return {
    text: clanMissionCommand._internal.buildResponse(state),
    missionObjects: state.missions.map((mission, index) => ({
      name: require('../../translations').translateMission(mission, state.language),
      originalName: mission,
      skippedLabel: require('../../translations').translateUi('skipped', state.language).toUpperCase(),
      operators: mission === 'Skip'
        ? []
        : (smart ? (result[index] || []) : (result[mission] || [])).map((operator) => ({
            name: operator.op,
            originalName: operator.op,
            displayName: require('../../translations').translateOperator(operator.op, state.language),
            value: operator.value
          }))
    }))
  };
}

async function generate(ctx, state) {
  const selectedCount = state.missions.filter((mission) => mission !== 'Skip').length;
  if (!selectedCount) {
    await ctx.reply('Select at least one mission before generating.');
    return;
  }
  const result = buildMissionObjects(state);
  if (state.type === 'missions') {
    const assignments = missionsCommand._internal.optimizeMissionPlacement(state.missions);
    let text = '**Optimized Mission Placement (All Operators):**\n\n';
    state.missions.forEach((mission, index) => {
      const selected = assignments[index] || [];
      text += `M${index + 1} - ${mission}: ${selected.length ? selected.join(' , ') : '(no operators)'}\n\n`;
    });
    result.text = text;
  }
  await ctx.reply(result.text);
  if (state.mode !== 'gamechat') {
    try {
      const image = await generateMissionImage(result.missionObjects);
      if (image && image.length) {
        await ctx.replyWithPhoto({ source: image });
      }
    } catch (error) {
      await ctx.reply('The text plan was generated, but the mission image is unavailable.');
    }
  }
  states.delete(`${ctx.chat.id}:${state.id}`);
}

async function handleNotificationCallback(ctx, state, action, value) {
  const targetId = String(ctx.chat.id);
  if (action === 'enabled') {
    state.enabled = value === 'true';
    state.step = 'language';
    await ctx.editMessageText('Choose the notification language:', languageKeyboard(state.id));
    return;
  }
  if (action === 'lang') {
    state.language = LANGUAGES[Number(value)] || 'English';
    if (state.type === 'notif-set') {
      await setPlatformConfig('telegram', targetId, {
        enabled: state.enabled,
        language: state.language,
        roleId: null,
        nextReset: getNextReset().toISOString()
      });
      await ctx.editMessageText(`Clan Mission notifications configured.\nEnabled: ${state.enabled ? 'Yes' : 'No'}\nLanguage: ${state.language}`);
    } else {
      const existing = await getPlatformConfig('telegram', targetId);
      if (!existing) {
        await ctx.editMessageText('No notification configuration found. Use /setcmnotif to create one.');
        return;
      }
      await setPlatformConfig('telegram', targetId, {
        ...existing,
        enabled: state.enabled === undefined ? existing.enabled : state.enabled,
        language: state.language
      });
      await ctx.editMessageText(`Notification configuration updated.\nEnabled: ${state.enabled === undefined ? existing.enabled : state.enabled ? 'Yes' : 'No'}\nLanguage: ${state.language}`);
    }
    states.delete(`${ctx.chat.id}:${state.id}`);
    return;
  }
  if (action === 'language') {
    state.step = 'language';
    await ctx.editMessageText('Choose the notification language:', languageKeyboard(state.id));
  }
}

async function handleCallback(ctx) {
  const query = ctx.callbackQuery;
  if (!query || typeof query.data !== 'string') return false;
  await ctx.answerCbQuery().catch(() => {});
  const parts = query.data.split(':');
  if (parts[0] !== 'cm' || parts.length < 3) return false;
  const state = getState(ctx.chat.id, parts[1]);
  if (!state) {
    await ctx.answerCbQuery('This button has expired. Start the command again.', { show_alert: true }).catch(() => {});
    return true;
  }
  const action = parts[2];
  const value = parts.slice(3).join(':');

  if (action === 'cancel') {
    states.delete(`${ctx.chat.id}:${state.id}`);
    await ctx.editMessageText('Cancelled.');
    return true;
  }

  if (state.type === 'notif-set' || state.type === 'notif-edit') {
    await handleNotificationCallback(ctx, state, action, value);
    return true;
  }

  if (state.type === 'notif-delete') {
    if (action === 'confirm') {
      const deleted = await deletePlatformConfig('telegram', String(ctx.chat.id));
      await ctx.editMessageText(deleted
        ? 'Clan Mission notification configuration deleted.'
        : 'No notification configuration was found.');
      states.delete(`${ctx.chat.id}:${state.id}`);
    }
    return true;
  }

  if (action === 'lang') {
    state.language = LANGUAGES[Number(value)] || 'English';
    state.step = 'slots';
    await ctx.editMessageText('Select a mission slot to choose its mission:', slotKeyboard(state.id, state));
  } else if (action === 'slot') {
    const slot = Number(value);
    if (!Number.isInteger(slot) || slot < 0 || slot > 7) return true;
    state.selectedSlot = slot;
    state.step = 'mission';
    await ctx.editMessageText(`Choose M${slot + 1} mission:`, missionKeyboard(state.id, slot));
  } else if (action === 'mission') {
    const [slotText, missionText] = value.split(':');
    const slot = Number(slotText);
    if (!Number.isInteger(slot) || slot < 0 || slot > 7) return true;
    state.missions[slot] = missionText === 'skip' ? 'Skip' : (MISSION_NAMES[Number(missionText)] || 'Skip');
    state.step = 'slots';
    await ctx.editMessageText('Select a mission slot to choose its mission:', slotKeyboard(state.id, state));
  } else if (action === 'mode') {
    state.step = 'mode';
    await ctx.editMessageText('Choose a generation mode:', modeKeyboard(state.id));
  } else if (action === 'modevalue') {
    if (['default', 'smart_balance', 'gamechat'].includes(value)) state.mode = value;
    state.step = 'slots';
    await ctx.editMessageText('Select a mission slot to choose its mission:', slotKeyboard(state.id, state));
  } else if (action === 'back') {
    state.step = state.step === 'mission' ? 'slots' : 'language';
    if (state.step === 'slots') {
      await ctx.editMessageText('Select a mission slot to choose its mission:', slotKeyboard(state.id, state));
    } else {
      await ctx.editMessageText('Choose the output language:', languageKeyboard(state.id));
    }
  } else if (action === 'generate') {
    await generate(ctx, state);
  }
  return true;
}

module.exports = {
  startClanMission,
  startMissions,
  startSetNotification,
  startEditNotification,
  startDeleteNotification,
  handleCallback,
  states
};
