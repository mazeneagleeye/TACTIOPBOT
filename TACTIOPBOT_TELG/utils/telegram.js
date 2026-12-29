function getCommandText(ctx) {
  const text = ctx && ctx.message && typeof ctx.message.text === 'string'
    ? ctx.message.text
    : '';
  const firstSpace = text.indexOf(' ');
  return firstSpace === -1 ? '' : text.slice(firstSpace + 1).trim();
}

function parseArgs(input) {
  const args = [];
  let current = '';
  let quote = null;
  let escaped = false;

  for (const char of input || '') {
    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }
    if (char === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (char === quote) quote = null;
      else current += char;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (/\s/.test(char)) {
      if (current) {
        args.push(current);
        current = '';
      }
      continue;
    }
    current += char;
  }
  if (escaped) current += '\\';
  if (current) args.push(current);
  return args;
}

function getTargetId(ctx) {
  const chatId = ctx && ctx.chat && ctx.chat.id;
  return chatId == null ? null : String(chatId);
}

module.exports = {
  getCommandText,
  parseArgs,
  getTargetId
};
