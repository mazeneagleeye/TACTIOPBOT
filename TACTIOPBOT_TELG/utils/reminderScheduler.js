const crypto = require('node:crypto');
const {
  getAllPlatformConfigs,
  claimGuildNotification,
  completeGuildNotification,
  releaseGuildNotificationClaim,
  getNextReset
} = require('../../utils/clanMissionNotifier');
const { languages } = require('../../utils/cmNotificationLanguages');
const logger = require('./logger');

const CLAIM_LEASE_MS = 2 * 60 * 1000;

function buildNotificationMessage(config) {
  const language = languages[config.language] || languages.English;
  return `${language.title}\n\n${language.message}\n${language.footer}`;
}

function createReminderScheduler(bot) {
  let timer = null;
  let activeCheck = null;

  async function runCheck() {
    const configs = await getAllPlatformConfigs('telegram');
    const now = new Date();
    for (const config of configs) {
      if (!config || !config.enabled) continue;
      const expectedNextReset = config.nextReset;
      if (!expectedNextReset || now < new Date(expectedNextReset)) continue;

      const token = crypto.randomUUID();
      const claimed = await claimGuildNotification(
        `telegram:${config.targetId}`,
        expectedNextReset,
        token,
        now,
        CLAIM_LEASE_MS
      );
      if (!claimed) continue;

      try {
        await bot.telegram.sendMessage(config.targetId, buildNotificationMessage(config));
        const nextReset = getNextReset(now).toISOString();
        const completed = await completeGuildNotification(
          `telegram:${config.targetId}`,
          expectedNextReset,
          token,
          nextReset
        );
        if (!completed) {
          await releaseGuildNotificationClaim(`telegram:${config.targetId}`, token);
        }
      } catch (error) {
        await releaseGuildNotificationClaim(`telegram:${config.targetId}`, token);
        logger.error('Telegram Clan Mission notification delivery failed', {
          targetId: config.targetId,
          error: error && error.name ? error.name : 'unknown'
        });
      }
    }
  }

  function check() {
    if (activeCheck) return activeCheck;
    activeCheck = runCheck().finally(() => { activeCheck = null; });
    return activeCheck;
  }

  function start() {
    if (timer) return;
    check().catch((error) => logger.error('Telegram reminder check failed', {
      error: error && error.name ? error.name : 'unknown'
    }));
    timer = setInterval(() => {
      check().catch((error) => logger.error('Telegram reminder check failed', {
        error: error && error.name ? error.name : 'unknown'
      }));
    }, 60 * 1000);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  return { start, stop, check, buildNotificationMessage };
}

module.exports = { createReminderScheduler };
