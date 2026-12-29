<p align="center">
  <img src="assets/icon.png" alt="Bleedr app icon" width="76" height="76">
</p>

<h1 align="center">Bleedr</h1>

<p align="center">
  A Tinder-swipe RSS reader built in <strong><a href="https://github.com/erkamyaman/blood-native">Blood Native</a></strong> (real native iOS/Android views via Expo + Fabric, zero React in the render path).
</p>

> [!NOTE]
> **Coded with AI support:** This repository is built with AI coding assistance alongside human direction, review, and testing.

Bleedr connects to **Miniflux** for your unread stack, sends keepers straight to **Karakeep**, and automatically reports crisp reading-taste signals to an included zero-dependency **Streamable HTTP MCP server** so your AI agents actually know what you like reading and what you skip.

![Bleedr swipe deck and Reading Taste MCP demo](assets/demo.gif)

## Gestures & Signal Model

| Action | Miniflux / Karakeep | Taste Signal | Weight | Counted As |
| --- | --- | --- | --- | --- |
| **Swipe Left** / Skip | Marks read in Miniflux | `skip` | `-1` | Skipped (never Read) |
| **Open Reader → <25% read** | Optional Mark Read clears unread | `skim` | `0` | Skimmed (<25%) |
| **Open Reader → ≥25% read** | Optional Done Reading clears unread | `read` | `+2` | Verified Read (≥25%) |
| **Swipe Right** | Saves to Karakeep + marks read | `save` | `+3` | Saved |
| **Reader ≥25% → Save** | Saves to Karakeep + marks read | `read_and_save` | `+4` | Read + Saved |
| **Safari / Share** | Opens browser or share sheet | `open_browser` / `share` | `+2` | Positive engagement |
| **Undo** | Restores card + marks unread | `undo` | `0` | Correction |

- Opening the Reader View does not emit a positive signal on its own — only closing/acting after reading at least **25%** counts as `read` (estimated from word count / `reading_time`, paused automatically while backgrounded).
- Demo mode (**Try Demo Stack**) never logs events to your insights or MCP server.

## Tabs

- **Stack:** 2D spring-driven swipe deck with directional stamps (`SKIP`, `KARAKEEP`, `OPEN READER`), haptics, accessible action dock, background sync retry pill, and native Reader View with `Aa−`/`Aa+`, Serif/Sans toggle, live reading progress bar, and **Fetch Full** (`/v1/entries/{id}/fetch-content`).
- **Insights:** On-device KPI summary (Signals, Saved, Read ≥25%, Skipped), feed affinity bars, topic/tag signals, recent activity, and one-tap **Share Markdown** / **Share JSONL** export.
- **Settings:** Miniflux URL + `X-Auth-Token`, Karakeep save mode (`Direct API` via `POST /api/v1/bookmarks` or `Via Miniflux` via `POST /v1/entries/{id}/save`), MCP/webhook endpoint + Bearer token, sort order, **Test Connections**, and reader typography defaults.

## Development

Prerequisites: Node 22.13+, [Blood](https://blood-lang.org) 0.0.23, LLVM/LLD (`brew install llvm lld`), and Xcode + CocoaPods for native iOS builds.

```sh
npm install
blood check
npm test           # runs all tests in src/*_tests.blood
npm run web        # browser preview
npm start          # Expo Go / dev server
```

To build a standalone native iOS app with compiled ARM64 Blood machine code, change `expo.ios.bundleIdentifier` in `app.json` to your own reverse-domain ID and run:

```sh
npx expo run:ios --device --configuration Release
```

## Self-Hosting the Reading Taste MCP Server

`collector/server.mjs` is a zero-dependency Node.js server exposing both a plain HTTP webhook and a stateless **Streamable HTTP MCP** endpoint:

```sh
PORT=8787 DATA_DIR=./data BLEEDR_COLLECTOR_TOKEN=your-secret npm run collector
```

| Endpoint | Description |
| --- | --- |
| `POST /mcp` | Streamable HTTP MCP (JSON-RPC 2.0) |
| `POST /events` | Plain JSON webhook ingest |
| `GET /events` | Recent logged events (`?limit=50`) |
| `GET /profile.md` | Live Markdown Reading Taste Profile |
| `GET /health` | Health check |

**MCP Tools:** `record_reading_event`, `get_taste_profile`, `get_reading_signals`, `get_feed_stats`  
**MCP Resources:** `bleedr://taste-profile`, `bleedr://recent-events`

Point **Settings → Usage Data Stack → MCP Server or Webhook URL** at `https://<your-host>/mcp` (or `http://<lan-ip>:8787/events`) with your Bearer token.

### Self-Hosting with Docker Compose

Run the collector in a single container with persistent storage and health checks:

```sh
cp .env.example .env
# Edit .env and set BLEEDR_COLLECTOR_TOKEN to a long random secret
docker compose up -d
```

Data is persisted to the `bleedr_data` volume (`/data/usage.jsonl` and `/data/taste_profile.md`).

### MCP Client Configuration

Point any Streamable HTTP MCP client (Claude, Cursor, or custom agents) at your collector endpoint:

```json
{
  "mcpServers": {
    "bleedr": {
      "type": "http",
      "url": "https://<your-host>/mcp",
      "headers": {
        "Authorization": "Bearer <your-bleedr-collector-token>"
      }
    }
  }
}
```

### Querying with DuckDB

```sql
SELECT feed_title, SUM(signal) AS score, COUNT(*) AS events
FROM read_json_auto('./data/usage.jsonl')
GROUP BY feed_title
ORDER BY score DESC;
```

## License

Licensed under the [MIT License](LICENSE).
