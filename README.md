# Telegram Bot API Webhook Manager

> **v0.9a** — Autonomous browser-based tool for managing Telegram Bot webhooks and messaging.

**Latest version:** [bagart.github.io/tg-webhook](https://bagart.github.io/tg-webhook)

## Overview

A single-file HTML application that runs entirely in the browser. No backend, no server, no build step. Connects directly to the Telegram Bot API to manage webhook settings and chat with users/groups.

Open `index.html` in any modern browser and start managing your bots.

## Features

### Token Management

| Feature | Description |
|---|---|
| Multi-bot support | Store and switch between multiple bot tokens |
| Quick login | Click any saved bot card to instantly enter its manager |
| Token validation | Automatic verification via `getMe` on add and on page load |
| Secure storage | Tokens stored in browser `localStorage`, never sent anywhere except Telegram API |
| Delete tokens | Remove saved tokens with one click |
| Quick Add | Add new token directly from the manager sidebar |

### Webhook Management

| Feature | Description |
|---|---|
| Current status | View active webhook URL, certificate, pending updates, allowed updates, IP, last error |
| Health check | Visual indicator (green/red/white/gray) via HEAD request to webhook URL |
| Set webhook | Configure URL, max connections (1–100), secret token, IP address, allowed updates |
| Remove webhook | Delete webhook with confirmation |
| Smart suggestions | Auto-suggests webhook URL based on current page location |
| Dirty detection | Save button activates only when changes are made |
| Change preview | JSON diff dialog before saving — see exactly what will change |

### Presets

| Feature | Description |
|---|---|
| Save presets | Save current webhook configuration as named preset |
| Quick load | Click preset chip to load saved configuration |
| Auto-naming | Default preset name = hostname + allowed updates |
| Per-bot | Presets stored per `@username` |

### Messaging

| Feature | Description |
|---|---|
| Long polling | Real-time message listening via `getUpdates` with abort-safe controller |
| Users list | Private chat users grouped by session / online (<5m) / offline |
| Groups list | Groups and supergroups with same grouping |
| Section toggle | Switch between Users and Groups views (default: Users) |
| Chat panel | Direct messaging with incoming/outgoing bubbles |
| Mass broadcast | Send message to multiple selected users/groups with retry |
| Unread badges | Per-user/group unread message counters |
| Message status | Pending / success / error indicators on sent messages |
| Event log | Real-time polling status and send result log |

### Logging

| Feature | Description |
|---|---|
| Error-only logs | Only API errors and webhook changes — no noise |
| JSON diff format | Changes shown as before → after with pretty-printed JSON |
| Copy on click | Click any JSON block to copy it to clipboard |
| Per-bot persistence | Logs saved per `@username` in localStorage |
| Historical logs | Previously saved logs restored when entering a bot's manager |

### Themes

| Theme | Description |
|---|---|
| **Dark** (default) | GitHub Dark inspired — muted green accents, blue primary |
| **Light** | Clean light theme with standard colors |
| **Hack** | Matrix/Hacker style — monospace font, bright green on black |

Theme selection persists via `localStorage`.

## Supported Allowed Updates

| Type | Description |
|---|---|
| `message` | Ordinary messages |
| `edited_message` | Edited messages |
| `channel_post` | Channel posts |
| `edited_channel_post` | Edited channel posts |
| `callback_query` | Inline keyboard callbacks |
| `inline_query` | Inline mode queries |
| `chosen_inline_result` | Chosen inline results |
| `my_chat_member` | Bot's chat member status changes |
| `chat_member` | Chat member status changes |
| `chat_join_request` | Chat join requests |

## Telegram API Methods Used

| Method | Purpose |
|---|---|
| `getMe` | Retrieve bot information (name, username) |
| `getWebhookInfo` | Get current webhook configuration |
| `setWebhook` | Set or update webhook URL and options |
| `deleteWebhook` | Remove the current webhook |
| `getUpdates` | Long polling for messages (Messaging tab) |
| `sendMessage` | Send message to user/group (Messaging tab) |

## Browser Compatibility

Requires a modern browser with support for:

- `fetch` API with `AbortController`
- `async/await`
- `Promise.allSettled`
- `localStorage`
- CSS Custom Properties

Tested on: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

## Technology

| Component | Choice |
|---|---|
| CSS Framework | [Pico CSS v2](https://picocss.com/) (CDN) |
| JavaScript | Vanilla ES2020, no dependencies |
| Build | None — single HTML file |

## Project Structure

```
public/tg/
├── index.html     ← The application (single file)
├── agent.md       ← Build plan for AI agents
└── README.md      ← This file
```

## Quick Start

1. Download or clone the repository
2. Open `public/tg/index.html` in your browser
3. Enter your bot token (from [@BotFather](https://t.me/BotFather))
4. Click **Add** — the bot is validated and saved
5. Click the bot card to manage its webhook or messaging
6. Configure webhook URL and settings, then **Apply**

## Security

- Tokens are stored only in your browser's `localStorage`
- All API calls go directly from your browser to `api.telegram.org`
- No proxy, no backend, no data collection
- Clear browser data to remove all stored tokens

## Version History

| Version | Date | Notes |
|---|---|---|
| **0.9a** | 2026-03 | Initial autonomous release, dark theme, log persistence, webhook cache, messaging, groups, presets, hack theme |

## License

See repository license.

---

**Live:** [bagart.github.io/tg-webhook](https://bagart.github.io/tg-webhook)
