const {
  getPlatformConfig,
  setPlatformConfig,
  getNextReset
} = require('../../utils/clanMissionNotifier');
const { getLanguageChoices } = require('../../utils/cmNotificationLanguages');
const { getCommandText, getTargetId, parseArgs } = require('../utils/telegram');

const languages = new Set(getLanguageChoices().map((choice) => choice.value));

function parseOptions(input) {
  const args = parseArgs(input);
  const options = { enabled: true, language: 'English' };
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
  name: 'setcmnotif',
  description: 'Create automatic Clan Mission reset notifications for this Telegram chat',
  async handler(ctx) {
    if (!getCommandText(ctx)) {
      const { startSetNotification } = require('../utils/interactive');
      return startSetNotification(ctx);
    }
    const targetId = getTargetId(ctx);
    if (!targetId) return ctx.reply('Unable to identify this Telegram chat.');
    const options = parseOptions(getCommandText(ctx));
    if (!languages.has(options.language)) {
      return ctx.reply(`Invalid language. Supported languages: ${Array.from(languages).join(', ')}`);
    }
    try {
      const existing = await getPlatformConfig('telegram', targetId);
      if (existing) {
        return ctx.reply('A notification configuration already exists. Use /editcmnotif to update it.');
      }
      await setPlatformConfig('telegram', targetId, {
        enabled: options.enabled,
        language: options.language,
        roleId: null,
        nextReset: getNextReset().toISOString()
      });
      return ctx.reply(`Clan Mission notification configured!\nChat: ${targetId}\nEnabled: ${options.enabled ? 'Yes' : 'No'}\nLanguage: ${options.language}`);
    } catch (error) {
      return ctx.reply('Could not save the notification configuration. Please try again later.');
    }
  },
  _internal: { parseOptions }
};
