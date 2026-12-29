const { getPlatformConfig, getNextReset, formatResetDate } = require('../../utils/clanMissionNotifier');
const { getTargetId } = require('../utils/telegram');

module.exports = {
  name: 'reminderstatus',
  description: 'Show the current Clan Mission notification configuration',
  async handler(ctx) {
    const targetId = getTargetId(ctx);
    if (!targetId) return ctx.reply('Unable to identify this Telegram chat.');
    try {
      const config = await getPlatformConfig('telegram', targetId);
      if (!config) {
        return ctx.reply('No notification configuration found. Use /setcmnotif to create one.');
      }
      const nextReset = new Date(config.nextReset || getNextReset());
      return ctx.reply([
        'Clan Mission Notification Status',
        '',
        `Chat: ${targetId}`,
        'Role: None (Telegram has no Discord roles)',
        `Enabled: ${config.enabled ? 'Yes' : 'No'}`,
        `Language: ${config.language || 'English'}`,
        '',
        'Next Reset:',
        formatResetDate(nextReset)
      ].join('\n'));
    } catch (error) {
      return ctx.reply('Could not load the notification configuration. Please try again later.');
    }
  }
};
