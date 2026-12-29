const { missionData } = require('../../missionDataActive');
const { sortOperatorsByColor } = require('../../utils/operatorColors');
const { getCommandText, parseArgs } = require('../utils/telegram');

function optimizeMissionPlacement(missions) {
  const missionMaxes = {};
  const operatorMaxMissions = {};
  const allOperatorsSet = new Set();

  missions.forEach((mission, index) => {
    if (!missionData[mission]) return;
    const missionOps = missionData[mission];
    const maxValue = Math.max(...Object.values(missionOps));
    missionMaxes[index] = {
      mission,
      maxValue,
      operatorsWithMax: Object.entries(missionOps)
        .filter(([, value]) => value === maxValue)
        .map(([operator]) => operator)
    };
    missionMaxes[index].operatorsWithMax.forEach((operator) => {
      operatorMaxMissions[operator] ||= [];
      operatorMaxMissions[operator].push(index);
    });
    Object.keys(missionOps).forEach((operator) => allOperatorsSet.add(operator));
  });

  const assignments = {};
  missions.forEach((_, index) => { assignments[index] = []; });
  const used = new Set();
  const allOperators = Array.from(allOperatorsSet);
  missions.forEach((mission, index) => {
    const exclusive = (missionMaxes[index]?.operatorsWithMax || [])
      .filter((operator) => operatorMaxMissions[operator].length === 1 && !used.has(operator))
      .sort((a, b) => missionData[mission][b] - missionData[mission][a]);
    exclusive.forEach((operator) => { assignments[index].push(operator); used.add(operator); });
  });
  missions.forEach((mission, index) => {
    const shared = (missionMaxes[index]?.operatorsWithMax || [])
      .filter((operator) => operatorMaxMissions[operator].length > 1 && !used.has(operator))
      .sort((a, b) => missionData[mission][b] - missionData[mission][a]);
    shared.forEach((operator) => { assignments[index].push(operator); used.add(operator); });
  });
  missions.forEach((mission, index) => {
    allOperators
      .filter((operator) => !used.has(operator) && missionData[mission]?.[operator])
      .sort((a, b) => missionData[mission][b] - missionData[mission][a])
      .forEach((operator) => { assignments[index].push(operator); used.add(operator); });
  });
  return assignments;
}

module.exports = {
  name: 'missions',
  description: 'Show optimized operator placement for up to eight missions',
  async handler(ctx) {
    const input = getCommandText(ctx);
    if (!input) {
      const { startMissions } = require('../utils/interactive');
      return startMissions(ctx);
    }
    const missions = parseArgs(input).slice(0, 8);
    if (!missions.length) return ctx.reply('You must pick at least one mission.');
    if (missions.some((mission) => !missionData[mission])) {
      return ctx.reply('Invalid mission option. Use exact mission names as quoted arguments.');
    }
    const assignments = optimizeMissionPlacement(missions);
    let response = '**Optimized Mission Placement (All Operators):**\n\n';
    missions.forEach((mission, index) => {
      const selected = assignments[index] || [];
      response += `M${index + 1} - ${mission}: ${selected.length ? sortOperatorsByColor(selected).join(' , ') : '(no operators)'}\n\n`;
    });
    return ctx.reply(response);
  },
  _internal: { optimizeMissionPlacement }
};
