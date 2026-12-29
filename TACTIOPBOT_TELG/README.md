# TACTIOPBOT Telegram

This directory contains an independent Telegram bot implementation using Telegraf.
It does not import Discord or WhatsApp modules and uses the root repository's
existing dependency set.

## Install

From the repository root:

```powershell
npm install
```

## Environment

Set `TELEGRAM_BOT_TOKEN` and `MONGODB_URI` in the root `.env` file. Do not create
second token or database files and never commit `.env`. Telegram uses the existing
`TACTIOPBOT` database and `db.js` connection manager.

Telegram notification settings are stored in the existing
`cm_notification_settings` collection using explicit `platform: "telegram"` and
Telegram chat target identity fields. Discord records remain backward-compatible
and the Discord scheduler filters them from Telegram records.

## Start independently

```powershell
node TACTIOPBOT_TELG/index.js
```

Stop with `Ctrl+C`. The bot handles `SIGINT` and `SIGTERM` and stops Telegraf cleanly.

For the Altare/combined deployment, run `npm start` from the repository root.
The root supervisor starts Discord and Telegram together, forwards shutdown
signals, and restarts either process after an unexpected exit. Discord retains
the existing HTTP server and WhatsApp bridge.

## Tests

```powershell
npm run test:telegram
```

The tests use a mocked Telegraf interaction and do not send Telegram messages.

## Structure

- `index.js`: entry point and lifecycle
- `config/`: environment loading and validation
- `commands/`: command modules and scalable registry
- `events/`: Telegram event handlers
- `handlers/`: reusable handlers
- `utils/`: logging utilities

The module is isolated from Discord and WhatsApp startup behavior. Its `/start`
command is the initial smoke-test command.

The Telegram native command menu is registered at startup in English and Arabic.
`/clanmission` and `/missions` start inline mission-selection workflows with
language, slot, mission, mode, Back, Cancel, and Generate controls. Notification
commands use inline enable/disable, language, and confirmation choices.

## Discord command parity

Telegram supports the Discord command set through Telegram-compatible argument
syntax:

- `/start`
- `/clanmission <language> [mission 1] ... [mission 8] [default|smart_balance|gamechat]`
- `/missions [mission 1] ... [mission 8]`
- `/nextreset`
- `/reminderstatus`
- `/setcmnotif [enabled true|false] [language <name>]`
- `/editcmnotif [enabled true|false] [language <name>]`
- `/deletecmnotif`

Mission names containing spaces must be quoted. Telegram does not have Discord
guild channels, roles, embeds, buttons, or modals, so notification setup uses the
current Telegram chat as the delivery target and does not expose Discord role
pings. Clan mission workflows are represented as text; Telegram inline callbacks
can be added later without changing the shared assignment logic.
