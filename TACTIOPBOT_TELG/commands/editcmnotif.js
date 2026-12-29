const {
  getPlatformConfig,
  setPlatformConfig
} = require('../../utils/clanMissionNotifier');
const { getLanguageChoices } = require('../../utils/cmNotificationLanguages');
const { getCommandText, getTargetId, parseArgs } = require('../utils/telegram');

const languages = new Set(getLanguageChoices().map((choice) => choice.value));

function parseOptions(input) {
  const args = parseArgs(input);
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    const name = args[index].toLowerCase();
    const value = args[index + 1];
    if (name === 'enabled' && value != null) {
      options.enabled = value.toLowerCase() === 'true';
      index += 1;
    } else if ((name === 'language' || name === 'lang') && value != null) {
      options.language = value;
      index += 1;
    }
  }
  return options;
}

module.exports = {
  name: 'editcmnotif',
  description: 'Edit this Telegram chat Clan Mission notification configuration',
  async handler(ctx) {
    if (!getCommandText(ctx)) {
      const { startEditNotification } = require('../utils/interactive');
      return startEditNotification(ctx);
    }
    const targetId = getTargetId(ctx);
    if (!targetId) return ctx.reply('Unable to identify this Telegram chat.');
    const options = parseOptions(getCommandText(ctx));
    if (options.language && !languages.has(options.language)) {
      return ctx.reply(`Invalid language. Supported languages: ${Array.from(languages).join(', ')}`);
    }
    try {
      const existing = await getPlatformConfig('telegram', targetId);
      if (!existing) {
        return ctx.reply('No notification configuration found. Use /setcmnotif to create one first.');
      }
      const updated = {
        ...existing,
        enabled: options.enabled === undefined ? existing.enabled : options.enabled,
        language: options.language || existing.language
      };
      await setPlatformConfig('telegram', targetId, updated);
      return ctx.reply(`Notification configuration updated!\nChat: ${targetId}\nEnabled: ${updated.enabled ? 'Yes' : 'No'}\nLanguage: ${updated.language}`);
    } catch (error) {
      return ctx.reply('Could not save the notification configuration. Please try again later.');
    }
  },
  _internal: { parseOptions }
};
