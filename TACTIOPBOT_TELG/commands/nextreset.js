const { getNextReset, getTimeRemaining, formatResetDate } = require('../../utils/clanMissionNotifier');

module.exports = {
  name: 'nextreset',
  description: 'Shows when the next Clan Mission reset will occur',
  async handler(ctx) {
    const nextReset = getNextReset();
    return ctx.reply(`Next Clan Mission Reset\n\n${getTimeRemaining(nextReset)}\n${formatResetDate(nextReset)}`);
  }
};
