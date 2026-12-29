const logger = {
  info(message, details = {}) {
    console.log(`[telegram] ${message}`, details);
  },
  warn(message, details = {}) {
    console.warn(`[telegram] ${message}`, details);
  },
  error(message, details = {}) {
    console.error(`[telegram] ${message}`, details);
  }
};

module.exports = logger;
