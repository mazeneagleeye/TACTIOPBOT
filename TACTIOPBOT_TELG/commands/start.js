const START_RESPONSE = 'TACTIOPBOT Telegram bot is online.';

module.exports = {
  name: 'start',
  description: 'Confirm the Telegram bot is online',
  handler(ctx) {
    return ctx.reply(START_RESPONSE);
  }
};
