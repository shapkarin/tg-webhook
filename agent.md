# Agent Plan: Telegram Webhook Manager SPA

## Goal

Build a single-file autonomous HTML page (`public/tg/index.html`) that manages Telegram Bot webhooks and provides real-time messaging from the browser.
No backend required. All logic is pure HTML + JS + CDN CSS framework.

## Tech Stack

- Any CSS framework from CDN (Pico, Bootstrap, Bulma, etc.)
- **Themes**: Light / Dark / Hack — persisted via `localStorage` in key `tg_webhook_theme`. Default: dark. Apply via `data-theme` attribute on `<html>`.
- **JS**: Vanilla ES5-compatible (no frameworks, no build step)
- **Storage**: `localStorage` for all persistence

## Hack Theme Specification

The Hack (Matrix/Hacker) theme must override ALL interactive elements:

```
Background:     #0a0a0a (near black)
Surface:        #0a0f0a (very dark green tint)
Surface raised: #0f1a0f
Border:         #008000 (dark green)
Text:           #00FF41 (classic Matrix green)
Muted text:     #008000 (dark green)
Primary:        #00FF41
Focus/active:   #0f2f0f (dark green tint, NOT bright)
Success:        #1a6b2a (dark green, NOT bright)
Accent:         #50C878 (emerald)
Error:          #cc0033
Font:           Courier New, monospace (override body font)
```

**Non-obvious Hack theme rules:**
- ALL `<input>` and `<textarea>` must have dark background (`#0a0a0a`), green border (`#008000`), green text (`#00FF41`). Use `!important` to override framework defaults.
- ALL `<h1>`, `<h2>`, `<h3>` headings must be green (`#00FF41`), not default gray/black.
- Placeholders must be very dark green (`#004d00`).
- Pico CSS and other frameworks set white input backgrounds by default — always override explicitly.

## Architecture: Three Main Sections

### Section 1: Login / Token Selector (`#view-login`)

Full-viewport centered card.

**Layout:**
```
┌─────────────────────────────┐
│         Bot Manager         │
│   Select a bot or add...    │
│                             │
│  ┌───────────────────────┐  │
│  │ 🟢 @botname  token…  ×│  │  ← card per saved token
│  └───────────────────────┘  │
│  ...                        │
│  ──── or add new token ──── │
│  ┌───────────────────────┐  │
│  │ token input           │  │
│  └───────────────────────┘  │
│  ┌───────────────────────┐  │
│  │      Add Token        │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
```

**Non-obvious behaviors:**
- On page load, ALL saved tokens are verified in parallel via `getMe`.
- Bot avatars are loaded via `getUserProfilePhotos` + `getFile` and cached in localStorage.
- Saved avatar URLs are shown immediately (before API fetch completes), then refreshed in background.
- Status badges: `online` (green) / `error` (red) / loading spinner.
- Error tokens show error status but do NOT auto-delete — user must click ×.
- Token cards: click → enter manager. × button → delete with fade animation + toast.
- Add form: validates format `^[0-9]{8,12}:[A-Za-z0-9_-]{30,45}$` before API call.
- If token already exists (same @username), it updates in place (upsert).
- New token form and add form are stacked vertically (flex-direction: column).
- Avatar is saved to localStorage on successful fetch via `updateTokenAvatar(token, url)`.
- When `getMe` returns username that differs from stored, it's updated via `updateTokenUsername`.

### Section 2: Manager (`#view-manager`)

**Layout:**
```
┌──────────────────────────────────────────────────┐
│ ← Back    Webhook Manager    @botname            │
├──────────────────────────────────────────────────┤
│ ┌──────────┐ ┌─────────────────────────────────┐ │
│ │ LEFT     │ │ RIGHT PANEL                     │ │
│ │ PANEL    │ │ [Webhook Settings] [Messaging]  │ │
│ │          │ │                                 │ │
│ │ Bot Info │ │ (tab content)                   │ │
│ │ @name    │ │                                 │ │
│ │ token    │ │                                 │ │
│ │ [Copy]   │ │                                 │ │
│ │          │ │                                 │ │
│ │ Saved    │ │                                 │ │
│ │ Bots...  │ │                                 │ │
│ │          │ │                                 │ │
│ │ Quick Add│ │                                 │ │
│ │ [input]  │ │                                 │ │
│ │ [+]      │ │                                 │ │
│ └──────────┘ └─────────────────────────────────┘ │
│ ◄──────────────────────────────────────────────► │
│ Event Log                               [Clear]  │
└──────────────────────────────────────────────────┘
```

### Left Panel Details

**Panel resizer** — A draggable splitter strip (5px wide) between the left panel and right panel:
- CSS: `cursor:col-resize`, highlight on hover with primary color
- Visual indicator: 2px vertical line appears on hover/drag (via `::after` pseudo-element)
- **Drag**: mousedown on resizer → track mouse → resize panel width (min 60px, max 600px). If dragged below 60px, panel collapses.
- **Double-click**: toggles collapse/expand (sets width to 0 or restores to 320px)
- **Restore button**: When collapsed, a small `▶` button appears fixed on the left edge. Click to restore panel to 320px.
- Panel collapses via `.collapsed` class (`width:0!important`)
- During drag: `document.body.style.cursor='col-resize'` and `userSelect='none'` to prevent text selection

**Bot Info section** — Shows bot avatar (loaded via API, cached in localStorage), bot name, @username, masked token with Copy button, webhook status.

**Saved Bots list** — Each card shows avatar image (from localStorage cache) or initials fallback, @username, and online/offline status dot. Click to switch bots. Avatar images have `overflow:hidden` and `object-fit:cover` on circular containers.

**Token display** — Show masked token with a Copy button:
- Copy button uses `navigator.clipboard.writeText()` with fallback to `document.execCommand('copy')`.
- Button text changes to "Copied!" with green border for 1.5 seconds on success.

**Quick Add form** — Input and button on separate lines (`flex-direction: column`).

### Tab 1: Webhook Settings

**Non-obvious behaviors:**
- Webhook health check: `HEAD` request to webhook URL with 5s timeout.
- Health dots: green (reachable), red (unreachable), white (no URL set), gray (unknown).
- Dirty detection: Compare form values against ACTUAL saved webhook data (not form state). `originalSettings` is set from `currentWebhookData` before form is populated, so if suggested URL differs from saved empty URL, buttons become active.
- URL suggestion: Only suggested if `window.location.protocol` is `http:` or `https:`. For `file:`, `chrome-extension:`, etc. returns empty string.
- URL validation: Apply only enabled when URL matches `^https?://.+`.
- Preset save dialog: default name = `hostname: allowed_updates_abbreviated`.
- Both Draft and Apply trigger preset save dialog.
- Preset deduplication: On save, removes existing presets with BOTH same name AND same parameters (URL, max_connections, secret_token, ip_address, allowed_updates, drop_pending).
- Draft saves to localStorage only. Apply saves + calls `setWebhook`.
- Changes logged as JSON diff (before → after) in shared log section.
- **Allowed Updates display**: Each update type shown as a chip/span with background (`var(--bg3)`), border, rounded corners, and bold text. Rendered in a flex-wrap container.

### Tab 2: Messaging

**Non-obvious behaviors:**
- **Initial data load**: On first entry to Messaging tab, `cmLoadInitial()` fetches recent updates via `getUpdates({offset:-100, limit:100, timeout:0})`. **CRITICAL: `timeout:0`** to avoid long-polling, which would conflict with subsequent `cmPoll()`. Both requests compete for `getUpdates` lock → Conflict.
- **Auto-start**: When entering Messaging tab, polling auto-starts. Button must show "Stop Listening" (hide start, show stop).
- **Polling must use AbortController** — stored in `cmPollController`. On stop, abort in-flight request.
- **Conflict retry**: If API returns Conflict error, retry after 3 seconds.
- **Groups support**: `cmProcessUpdate` routes `chatType==='private'` → `cmUsers`, `group/supergroup/channel` → `cmGroups`.
- **Users/Groups toggle**: Two tab buttons in sidebar header. Clicking one hides the other's list. Default: Users.
- **User avatars**: On private message, fetch profile photo via `getUserProfilePhotos` + `getFile`. Store URL in `cmUsers[id].avatar`. Show `<img>` in list, fallback to initials.
- **Group icons**: Show first letter of group name (uppercase) instead of `#`.
- **Group messages**: Show sender name in brackets `[Sender] message text`.
- **Start/Stop buttons**: Click handlers inline the button toggling directly — NOT via function wrapper.

**Messaging layout:**
```
┌──────────────────────────────────────────────┐
│ Sidebar        │ Chat Panel                  │
│ [Users][Groups]│                             │
│ Users (3)      │ ┌─────────────────────────┐ │
│ ─── Session ── │ │ Header: @user / Group   │ │
│ 🟢 John        │ ├─────────────────────────┤ │
│ ─── Online ──  │ │ Messages...             │ │
│ 🟡 Mary (2)    │ │                         │ │
│ ─── Offline ── │ ├─────────────────────────┤ │
│ ⚪ Bob         │ │ [textarea] [Send]       │ │
│                │ └─────────────────────────┘ │
│ [Mass Send]    │                             │
└──────────────────────────────────────────────┘
```

## Shared Event Log

Visible on BOTH views, placed at bottom of manager view.

**Rules:**
- NO informational logs ("Fetching...", "Loading...", "Ready")
- Only: API errors and webhook changes (set/delete)
- Changes shown as JSON diff: before → after, 2-column grid
- JSON block is clickable to copy
- Log persisted per `@username` in localStorage key `tg_webhook_logs`
- On entering manager: restore stored logs for that bot
- On returning to login: clear log panel

## localStorage Schemas

### `tg_webhook_tokens`
```json
[
  { "token": "123456:ABC...XXX", "username": "mybot", "avatar": "https://api.telegram.org/file/bot..." }
]
```

### `tg_webhook_logs`
```json
{
  "mybot": [
    { "type": "change", "time": "12:34:56", "html": "...", "ts": 1710000000000 },
    { "type": "error", "time": "12:35:01", "html": "...", "ts": 1710000001000 }
  ]
}
```

### `tg_webhook_settings`
```json
{
  "mybot": {
    "url": "https://example.com/webhook.php",
    "max_connections": 40,
    "ip_address": "",
    "allowed_updates": ["message", "callback_query"],
    "has_custom_certificate": false,
    "pending_update_count": 0,
    "last_error_date": null,
    "last_error_message": "",
    "saved_at": 1710000000000
  }
}
```

### `tg_webhook_presets`
```json
{
  "mybot": [
    {
      "name": "example.com: msg,cb",
      "url": "https://example.com/webhook.php",
      "max_connections": 40,
      "secret_token": "",
      "ip_address": "",
      "allowed_updates": ["message", "callback_query"],
      "drop_pending": false,
      "created_at": 1710000000000
    }
  ]
}
```

### `tg_webhook_theme`
```
"dark" | "light" | "hack"
```

## Key Functions Reference

### Storage
| Function | Purpose |
|---|---|
| `getSavedTokens()` / `saveTokens()` | Token CRUD (objects with token, username, avatar) |
| `upsertToken(token, username)` | Insert or update by username (preserves avatar) |
| `updateTokenUsername(token, username)` | Update username (preserves avatar) |
| `updateTokenAvatar(token, url)` | Save avatar URL to token object |
| `getTokenAvatar(token)` | Read saved avatar URL for token |
| `maskToken(t)` | `123456...XXXX` |
| `getBotLogs(u)` / `saveBotLog(u, e)` / `clearBotLogs(u)` | Log persistence |
| `getPresets(u)` / `savePreset(u, p)` / `deletePreset(u, n)` | Preset CRUD |
| `getSavedWebhook(u)` / `saveWebhookSettings(u, info)` | Webhook cache |
| `getTheme()` / `setTheme(n)` | Theme persistence |

### API
| Function | Purpose |
|---|---|
| `tgApi(token, method, params)` | Generic Telegram API call (15s timeout) |
| `fetchBotInfo(token)` | `getMe` with error toast |
| `fetchBotAvatar(token, userId)` | `getUserProfilePhotos` + `getFile` → image URL |
| `checkWebhookHealth(url)` | HEAD request (5s timeout) |
| `cmApi(method, params)` | Messaging API calls (30s timeout) |
| `cmApiWithCtrl(method, params, controller)` | Messaging with shared AbortController |

### Views
| Function | Purpose |
|---|---|
| `showLogin()` | Switch to token selector, stop polling, clear state |
| `showManager(token)` | Switch to manager, load bot data |
| `loadManager()` | Fetch bot info + webhook, restore logs |
| `switchRightTab(tabId)` | Switch between Webhook Settings / Messaging tabs |

### Messaging
| Function | Purpose |
|---|---|
| `cmLoadInitial()` | Fetch 100 recent updates to populate users/groups before polling |
| `cmPoll()` | Long-poll loop with AbortController |
| `startCmPolling()` / `stopCmPolling()` | Start/abort polling |
| `cmProcessUpdate(update)` | Route to users (private) or groups |
| `cmRenderUserList()` | Render user list with Session/Online/Offline groups |
| `cmRenderGroupList()` | Render groups list |
| `cmSwitchSection(section)` | Toggle Users/Groups visibility |
| `cmRenderChat(u)` | Open chat panel for user or group |
| `cmSendMessage()` | Send message with pending→success/error status |
| `cmMassSend()` | Broadcast to selected recipients with retry |

## Allowed Updates

```javascript
['message', 'edited_message', 'channel_post', 'edited_channel_post',
 'callback_query', 'inline_query', 'chosen_inline_result',
 'my_chat_member', 'chat_member', 'chat_join_request']
```

Default selected: `['message', 'edited_channel_post', 'callback_query']`

## Telegram API Endpoints

| Method | Purpose |
|---|---|
| `getMe` | Bot info (name, username, id) |
| `getUserProfilePhotos` | Get bot avatar file_id |
| `getFile` | Get file_path for avatar download |
| `getWebhookInfo` | Current webhook |
| `setWebhook` | Set/update webhook |
| `deleteWebhook` | Remove webhook |
| `getUpdates` | Long polling + initial data load (Messaging) |
| `sendMessage` | Send message (Messaging) |

All requests: `Content-Type: application/x-www-form-urlencoded`, body as `URLSearchParams`.

## Footer

Centered, with link and version:
```html
<footer class="app-footer">
  <a href="https://bagart.github.io/tg-webhook" target="_blank" rel="noopener">Latest Version: bagart.github.io/tg-webhook</a>
  <div class="version">Telegram Bot Api Webhook Manager v0.9a</div>
</footer>
```

## Build Checklist

1. [ ] HTML skeleton: `<html data-theme="dark">`, CSS framework CDN
2. [ ] CSS: all three theme variable blocks, login card, token cards, manager layout, left panel with resizer, info cards, messaging sidebar with Users/Groups tabs, log section, diff grid, copyable JSON, toast, footer
3. [ ] CSS: hack theme overrides for inputs, textareas, headings (green), dark backgrounds (`--pf:#0f2f0f`, `--green:#1a6b2a`)
4. [ ] HTML: `#view-login` with token list + add form (stacked vertically)
5. [ ] HTML: `#view-manager` with topbar, left panel + resizer strip + restore button, right panel with tabs
6. [ ] HTML: Left panel Bot Info section with avatar, bot name, masked token + Copy button
7. [ ] HTML: Quick Add form (input and button on separate lines)
8. [ ] HTML: Messaging tab with Users/Groups toggle tabs in sidebar
9. [ ] HTML: Shared log section at bottom
10. [ ] HTML: Footer with link + version
11. [ ] JS constants: storage keys, API base, webhook path, allowed updates, timeouts
12. [ ] JS state: `currentToken`, `currentBotUsername`, `currentWebhookData`, `cmUsers`, `cmGroups`, `cmActiveSection`, `cmPollController`
13. [ ] JS helpers: `maskToken`, `getInitials`, `escapeHtml`, `now`, `showToast`, `setLoading`, `getSuggestedUrl` (protocol check)
14. [ ] JS storage: tokens CRUD (with avatar field), logs CRUD, webhook cache, presets CRUD (with parameter dedup)
15. [ ] JS API: `tgApi`, `fetchBotInfo`, `fetchBotAvatar`, `checkWebhookHealth`, `cmApi`, `cmApiWithCtrl`
16. [ ] JS polling: `cmPoll` with shared AbortController, Conflict retry (3s), `stopCmPolling` aborts in-flight, `cmLoadInitial` with `timeout:0`
17. [ ] JS processing: `cmProcessUpdate` routes private→`cmUsers` (with avatar fetch), group→`cmGroups`
18. [ ] JS rendering: `cmRenderUserList` (with avatar images), `cmRenderGroupList` (with name initial), `cmSwitchSection`
19. [ ] JS panel resizer: drag to resize (mousedown/move/up), double-click to collapse, restore button
20. [ ] JS token copy: clipboard API with fallback
21. [ ] JS dirty detection: compare form against ACTUAL saved webhook data, not form state
22. [ ] JS init: `showLogin()` at end of IIFE
23. [ ] Test: add token → manager → webhook changes → messaging (users+groups+avatars) → theme switching → panel drag/collapse → token copy → back

## File Structure

```
public/tg/
├── index.html    ← The application (single file)
├── agent.md      ← This file
├── chat.html     ← Legacy standalone chat monitor
└── README.md     ← User-facing documentation
```

No external JS files. All constants at top of IIFE.
