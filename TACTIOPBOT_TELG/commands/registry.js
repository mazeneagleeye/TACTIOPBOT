function createCommandRegistry() {
  const commands = new Map();

  function register(command) {
    if (!command || typeof command.name !== 'string' || typeof command.handler !== 'function') {
      throw new Error('Invalid Telegram command module');
    }
    if (commands.has(command.name)) {
      throw new Error(`Duplicate Telegram command: ${command.name}`);
    }
    commands.set(command.name, command);
  }

  function registerAll(bot) {
    for (const command of commands.values()) {
      bot.command(command.name, command.handler);
    }
  }

  function list() {
    return Array.from(commands.values());
  }

  return { register, registerAll, list };
}

module.exports = { createCommandRegistry };
