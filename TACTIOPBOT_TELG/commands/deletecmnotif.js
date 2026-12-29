const { deletePlatformConfig } = require('../../utils/clanMissionNotifier');
const { getTargetId } = require('../utils/telegram');

module.exports = {
  name: 'deletecmnotif',
  description: 'Delete this Telegram chat Clan Mission notification configuration',
  async handler(ctx) {
    if (!ctx.message || !String(ctx.message.text || '').includes(' ')) {
      const { startDeleteNotification } = require('../utils/interactive');
      return startDeleteNotification(ctx);
    }
    const targetId = getTargetId(ctx);
    if (!targetId) return ctx.reply('Unable to identify this Telegram chat.');
    try {
      const deleted = await deletePlatformConfig('telegram', targetId);
      if (!deleted) {
        return ctx.reply('No notification configuration found to delete.');
      }
      return ctx.reply('Clan Mission notification configuration has been deleted.');
    } catch (error) {
      return ctx.reply('Could not delete the notification configuration. Please try again later.');
    }
  }
};
