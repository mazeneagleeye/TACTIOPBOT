const logger = require('../utils/logger');

function registerErrorHandler(bot) {
  bot.catch((error, ctx) => {
    logger.error('Telegram update failed', {
      updateType: ctx && ctx.updateType ? ctx.updateType : 'unknown',
      error: error && error.name ? error.name : 'unknown'
    });
  });
}

module.exports = { registerErrorHandler };
