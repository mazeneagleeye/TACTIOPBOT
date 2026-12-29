const {
  assignBestOperators,
  assignSmartBalanceOperators
} = require('../../utils/clanMissionAssignment');
const { buildGameChatMessages } = require('../../utils/gameChatMode');
const { missionData } = require('../../missionDataActive');
const { normalizeLanguage, translateMission, translateOperator, translateUi } = require('../../translations');
const { sortOperatorsByColor } = require('../../utils/operatorColors');
const { getCommandText, parseArgs } = require('../utils/telegram');

const MODES = new Set(['default', 'smart_balance', 'gamechat']);

function parseMissionArgs(input) {
  const args = parseArgs(input);
  const language = normalizeLanguage(args.shift() || 'English');
  let mode = 'default';
  const last = args[args.length - 1];
  if (MODES.has(String(last).toLowerCase())) {
    mode = String(args.pop()).toLowerCase();
  }
  const missions = args.slice(0, 8).map((mission) => mission === '-' ? 'Skip' : mission);
  while (missions.length < 8) missions.push('Skip');
  return { language, mode, missions };
}

function buildResponse({ language, missions, mode }) {
  const selected = missions.filter((mission) => mission && mission.toLowerCase() !== 'skip');
  if (!selected.length) return translateUi('mustPickMission', language);

  const smartResults = mode === 'smart_balance'
    ? assignSmartBalanceOperators(missions)
    : null;
  const results = smartResults || assignBestOperators(missions);
  let response = `${translateUi('title', language)}\n\n`;
  missions.forEach((mission, index) => {
    const missionLabel = mission.toLowerCase() === 'skip'
      ? `(${translateUi('skipped', language)})`
      : translateMission(mission, language);
    response += `M${index + 1} - ${missionLabel}\n`;
    if (mission.toLowerCase() === 'skip') {
      response += '\n';
      return;
    }
    const operators = sortOperatorsByColor(smartResults ? (smartResults[index] || []) : (results[mission] || []))
      .map((operator) => translateOperator(operator.op, language));
    response += operators.length
      ? `- ${operators.join(' , ')}\n\n`
      : `- ${translateUi('noOperators', language)}\n\n`;
  });
  if (mode === 'gamechat') {
    const gamePlacements = missions.map((mission, index) => {
      if (mission.toLowerCase() === 'skip') return { mission: null, operators: [] };
      return {
        mission: translateMission(mission, language),
        operators: sortOperatorsByColor(results[mission] || [])
          .map((operator) => translateOperator(operator.op, language))
      };
    });
    response += `\n${buildGameChatMessages(gamePlacements).join('\n\n')}\n`;
  }
  return response;
}

module.exports = {
  name: 'clanmission',
  description: 'Pick missions and get best operator placement',
  async handler(ctx) {
    if (!getCommandText(ctx)) {
      const { startClanMission } = require('../utils/interactive');
      return startClanMission(ctx);
    }
    const parsed = parseMissionArgs(getCommandText(ctx));
    const validMission = (mission) => mission === 'Skip' || Boolean(missionData[mission]);
    if (parsed.missions.some((mission) => !validMission(mission))) {
      return ctx.reply('Invalid mission option. Use exact mission names, or Skip, as quoted arguments.');
    }
    if (!MODES.has(parsed.mode)) {
      return ctx.reply('Invalid placement mode. Use default, smart_balance, or gamechat.');
    }
    return ctx.reply(buildResponse(parsed));
  },
  _internal: { parseMissionArgs, buildResponse }
};
