# Crypto Market Terminal

Real-time cryptocurrency market analysis terminal. The Node.js backend collects Bybit spot data, normalizes it, and serves it to the Next.js frontend over HTTP and WebSocket.

**Analysis only.** No order execution, balances, portfolios, or PnL. Long/Short Position drawings are chart annotations for risk/reward analysis.

## Stack

| Layer | Version | Purpose |
| --- | --- | --- |
| Node.js | 26.13.1 (`.nvmrc`) | Runtime for backend, frontend build and tests |
| Next.js | 16.4.6 | React framework, standalone production output |
| React / React DOM | 19.3.1 | UI |
| TypeScript | 6.0.3 | Frontend type checking |
| Tailwind CSS / PostCSS | 4.3.5 / 8.5.34 | Styling pipeline |
| ESLint / eslint-config-next | 9.39.5 / 16.4.6 | Linting |
| `ws` | 8.23.1 | Backend WebSocket gateway |
| lightweight-charts | 5.3.0 | Chart rendering |
| Zustand | 5.1.0 | Client state |

TypeScript stays on 6.0.x and ESLint on 9.x: `typescript-eslint` (used by `eslint-config-next@16.4.6`) does not support TS 7 yet, and Next's ESLint plugins do not support ESLint 10 yet.

## Features

### Market data

- Bybit spot WebSocket collector with automatic reconnection and sequence recovery.
- In-process `EventBus` and WebSocket gateway; no external broker.
- Live tickers, order book (50 levels from Bybit), recent trades and klines.
- REST kline history with a disk mirror, gap detection and background crawl.
- Connection states: LIVE, STALE, RECONNECTING, CONNECTING.
- Live instrument discovery with tick/lot precision; offline fallback snapshot of 389 USDT pairs.

### Charts and tools

- Candlestick chart with 9 timeframes and independent oscillator scales.
- SMA, EMA, Bollinger Bands, RSI and MACD.
- Crosshair, Horizontal Line, Vertical Line, Trendline, Ray, Fibonacci Retracement (7 levels), Measure, Long Position and Short Position.
- SVG drawing overlays with select, drag, resize, lock, hide and delete; undo/redo.
- Drawings persist in browser `localStorage`, per symbol.

### Interface

- Watchlist with favorites (defaults: BTC, ETH, SOL, BNB, XRP), searchable symbol selector.
- Order book, recent trades, alerts with toast notifications.
- Resizable/collapsible panels, persisted layout, desktop three-column and mobile tab layouts.
- Keyboard shortcuts: `1`–`9` timeframes, `F` fullscreen, `R` reset view, `V/H/B/T/J/G/M/L/K` tools, `Ctrl/⌘+Z/Y` undo/redo, `Del` delete, `Esc` cancel, `?` shortcut help.

## Architecture

```text
Bybit WebSocket ──> Collector ──> EventBus ──> Gateway ──┬──> REST API ──> history
                                                        └──> WebSocket ──> frontend stores ──> UI
```

- `backend/src/collector/` — exchange connectivity and normalization.
- `backend/src/gateway/` — client hub, sequencer, kline store and HTTP/WS server.
- `backend/src/instruments.js`, `backend/src/symbols.js` — instrument registry and offline snapshot.
- `frontend/app/` — Next.js App Router entry point.
- `frontend/components/` — UI panels, chart toolbar and drawing layer.
- `frontend/lib/store/`, `frontend/lib/ws/`, `frontend/lib/api/` — state, socket client and REST client.
- `tests/` — Node test suite (`npm test`); `e2e/` — Playwright specs; `docs/PROTOCOL.md` — wire protocol.

## Requirements

- Node.js 26 (26.13.1 pinned in `.nvmrc`; all `package.json` engines require `>=26.0.0 <27`).
- npm.
- Internet access for live Bybit data; an offline instrument snapshot is used when discovery fails.
- Docker and Docker Compose only for the container workflow.

## Installation

```bash
nvm use                  # or install Node 26.13.1 another way
npm run install:all       # npm install in backend/ and frontend/
```

For locked installs, run `npm ci` in the root, `backend/` and `frontend/`.

## Development

```bash
npm run dev               # backend on :8080 + frontend on :3000
```

Run separately:

```bash
npm run dev:backend
npm run dev:frontend
```

## Production (without Docker)

```bash
npm run build             # frontend standalone build
npm run start             # backend on :8080 + frontend on :3000
```

Or start each process with `npm run start:backend` and `npm run start:frontend`. The frontend build output is `frontend/.next/standalone`.

## Docker

```bash
docker compose up --build
docker compose down
```

Services:

- `backend` — `node:26.13.1-alpine`, port 8080, kline mirror in the `backend-data` volume.
- `frontend` — `node:26.13.1-alpine`, standalone build, port 3000.

Client endpoints default to the browser's own host: `http(s)://<page-host>:8080` for REST and `ws(s)://<page-host>:8080/ws` for WebSocket, so remote clients work without hardcoded `localhost`. `https:` pages use `https`/`wss`.

`NEXT_PUBLIC_*` values are baked into the client bundle at **build time**. For a different gateway origin (for example, behind TLS on another port), set them before building:

```bash
NEXT_PUBLIC_API_BASE=https://api.example.com \
NEXT_PUBLIC_GATEWAY_WS_URL=wss://api.example.com/ws \
docker compose up --build
```

Compose forwards them as build args. See `frontend/.env.local.example` for local development overrides.

## Environment variables

Backend (`backend/src/index.js`, `backend/src/gateway/server.js`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8080` | Gateway HTTP/WS port |
| `QUOTE` | `USDT` | Quote asset for instrument discovery |
| `SYMBOLS` | unset | Comma-separated symbol allowlist |
| `BYBIT_REST` | `https://api.bybit.com` | Bybit REST base URL |
| `KLINE_DIR` | `backend/data/klines` | Kline mirror directory |
| `INSTRUMENTS_CACHE` | `backend/data/instruments.json` | Instrument cache file |
| `TICKER_SEED_MS` | `20000` | REST ticker seed interval |
| `KLINE_REFRESH_MS` | `20000` | Recent-window refresh interval |

Frontend (build time):

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE` | derived from page origin | Base URL for `/api/klines` |
| `NEXT_PUBLIC_GATEWAY_WS_URL` | derived from page origin | WebSocket URL for `/ws` |

## HTTP and WebSocket API

Backend on port 8080, CORS enabled:

| Endpoint | Description |
| --- | --- |
| `GET /healthz` | `{ ok, venue, instruments, source }` |
| `GET /api/symbols` | `{ data: { venue, instruments } }` |
| `GET /api/klines?symbol=BTCUSDT&interval=1m&limit=1000&endTime=` | Kline history; `symbol` required, `limit` 1–1000, `endTime` optional epoch ms |
| `WS /ws` | JSON envelope protocol; see `docs/PROTOCOL.md` |

Clients send `subscribe`, `unsubscribe`, `select_symbol` and `ping`. Server frames include `symbols`, `orderbook_snapshot`, `orderbook_delta`, `trade`, `kline`, `ticker`, `pong` and `error`.

## Tests and checks

```bash
npm test               # backend, protocol, stores, indicators, drawings, kline feed (206 tests)
npm run typecheck      # tsc --noEmit in frontend/
npm run lint           # eslint . in frontend/
npm run build          # next build
```

Playwright specs live in `e2e/`. Start both apps (`npm run dev`) before running `npx playwright test`.

Refresh the offline instrument snapshot:

```bash
node backend/scripts/refresh-instruments.mjs
```

## Limitations

- No trade execution, account state, balances or portfolio PnL.
- Drawings, alerts, watchlist and layout are stored only in browser `localStorage`; no cross-device sync.
- Only SMA, EMA, Bollinger Bands, RSI and MACD are implemented.
- Alerts evaluate in the browser while the tab is open; no persistent backend alert service.
- Bybit is the only active exchange. `backend/src/collector/binance.js` is preliminary and not enabled.
- Bybit spot mark/index prices are not published in this phase.

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
