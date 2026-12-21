const { loadConfig, validateConfig } = require("./src/config");
const { createWhatsAppRouter } = require("./src");
const { createWhatsAppClient } = require("./src/services/whatsappApi");
const db = require("./src/utils/db");
const logger = require("./src/utils/logger");
const { getScheduler } = require("./src/services/reminderScheduler");
const reminderDelivery = require("./src/services/reminderDelivery");
const notificationService = require("./src/services/notificationService");

async function startWhatsAppBridge(app) {
  const config = loadConfig();
  logger.registerSecrets([config.accessToken, config.appSecret, config.verifyToken]);

  const validation = validateConfig(config);
  validation.warnings.forEach((warning) => logger.warn(warning));
  if (!validation.ok) {
    validation.errors.forEach((error) => logger.error(`Configuration error: ${error}`));
    logger.error("WhatsApp bridge disabled; fix the configuration and restart.");
    return null;
  }

  const client = createWhatsAppClient(config);
  const { router, devEnabled } = createWhatsAppRouter(config, client, {
    includeHealth: false
  });
  app.use(router);

  let stopped = false;
  let monitorTimer = null;
  let reminderScheduler = null;
  let connectPromise = null;

  async function connectAndStartScheduler() {
    if (stopped) return;
    if (connectPromise) return connectPromise;

    connectPromise = (async () => {
      const dbConnected = await db.connect(config.mongodbUri, config.mongodbDatabase);
      if (!dbConnected) {
        logger.warn('WhatsApp database unavailable; scheduler will retry');
        return;
      }

      if (!reminderScheduler) {
        reminderScheduler = getScheduler(
          config,
          client,
          reminderDelivery,
          notificationService,
          notificationService.getAllSubscriptions
        );
      }
      await reminderScheduler.start();
    })();

    try {
      await connectPromise;
    } finally {
      connectPromise = null;
    }
  }

  await connectAndStartScheduler();
  monitorTimer = setInterval(connectAndStartScheduler, 15_000);
  if (monitorTimer.unref) monitorTimer.unref();

  logger.info("WhatsApp bridge mounted", {
    mode: config.mode,
    environment: config.nodeEnv,
    devSimulator: devEnabled,
    database: db.isConnected()
  });

  return {
    config,
    client,
    isDatabaseConnected: () => db.isConnected(),
    async stop() {
      stopped = true;
      if (monitorTimer) clearInterval(monitorTimer);
      if (reminderScheduler) reminderScheduler.stop();
      await db.close();
    }
  };
}

module.exports = { startWhatsAppBridge };
