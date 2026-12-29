require('dotenv').config();

const { spawn } = require('node:child_process');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const RESTART_INITIAL_MS = 2000;
const RESTART_MAX_MS = 30000;

const processes = new Map();
let shuttingDown = false;

function createProcessSpec(name, entryPoint) {
  return {
    name,
    entryPoint,
    child: null,
    restartDelayMs: RESTART_INITIAL_MS,
    restartTimer: null
  };
}

const specs = [
  createProcessSpec('discord', path.join(ROOT_DIR, 'index.js')),
  createProcessSpec('telegram', path.join(ROOT_DIR, 'TACTIOPBOT_TELG', 'index.js'))
];

function log(name, message) {
  console.log(`[platform-supervisor] ${name}: ${message}`);
}

function scheduleRestart(spec) {
  if (shuttingDown || spec.restartTimer) return;

  const delayMs = spec.restartDelayMs;
  spec.restartTimer = setTimeout(() => {
    spec.restartTimer = null;
    startProcess(spec);
  }, delayMs);

  spec.restartDelayMs = Math.min(spec.restartDelayMs * 2, RESTART_MAX_MS);
  log(spec.name, `restart scheduled in ${Math.ceil(delayMs / 1000)}s`);
}

function startProcess(spec) {
  if (shuttingDown || spec.child) return;

  log(spec.name, 'starting');
  const child = spawn(process.execPath, [spec.entryPoint], {
    cwd: ROOT_DIR,
    env: process.env,
    stdio: 'inherit'
  });
  spec.child = child;
  processes.set(spec.name, child);

  child.on('error', (error) => {
    log(spec.name, `could not start (${error && error.code ? error.code : error.name})`);
  });

  child.on('exit', (code, signal) => {
    if (spec.child === child) spec.child = null;
    processes.delete(spec.name);

    if (shuttingDown) {
      log(spec.name, `stopped (${signal || code})`);
      return;
    }

    if (code === 0 && signal === null) {
      spec.restartDelayMs = RESTART_INITIAL_MS;
      log(spec.name, 'exited cleanly; restarting');
    } else {
      log(spec.name, `exited unexpectedly (${signal || code}); restarting`);
    }
    scheduleRestart(spec);
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;

  log('supervisor', `received ${signal}; stopping managed bots`);
  for (const spec of specs) {
    if (spec.restartTimer) {
      clearTimeout(spec.restartTimer);
      spec.restartTimer = null;
    }
    const child = spec.child;
    if (child && !child.killed) {
      child.kill(signal);
    }
  }

  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    const running = Array.from(processes.values()).some((child) => child.exitCode === null);
    if (!running) break;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  for (const child of processes.values()) {
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

function main() {
  const telegramConfigured = Boolean(process.env.TELEGRAM_BOT_TOKEN);
  log('supervisor', telegramConfigured
    ? 'TELEGRAM_BOT_TOKEN is configured'
    : 'TELEGRAM_BOT_TOKEN is missing');

  for (const spec of specs) startProcess(spec);
}

process.once('SIGINT', () => {
  shutdown('SIGINT').finally(() => process.exit(0));
});

process.once('SIGTERM', () => {
  shutdown('SIGTERM').finally(() => process.exit(0));
});

main();

module.exports = {
  specs,
  startProcess,
  shutdown
};
