# kline-orderbook-chart — datafeed adapters

Datafeeds for `createDatafeedController`, ready to copy into your app. MIT.

| File | Use it for |
|---|---|
| `src/restWebSocket.js` | History over HTTP, bars over a WebSocket (talks to `server/`) |
| `src/sseDatafeed.js` | History over HTTP, bars over Server-Sent Events |
| `src/fileDatafeed.js` | Bars from a CSV or JSON file; coarser resolutions built from it |
| `src/createDatafeed.js` | Write an adapter for any other source: paging, clean bars, streams |
| `src/streamHub.js` | One shared WebSocket: reconnect with backoff, resubscribe, reload after missed bars |
| `src/resolution.js` | Resolution strings to seconds and bar open times |
| `server/` | Node backend template: HTTP history, WebSocket and SSE, in front of your source |

```javascript
import { createChartBridge, createDatafeedController } from 'kline-orderbook-chart'
import { restWebSocketDatafeed } from './datafeeds/restWebSocket.js'

const chart = await createChartBridge(canvas, { licenseKey })
chart.start()
const datafeed = restWebSocketDatafeed({ baseUrl: 'http://localhost:8787', wsUrl: 'ws://localhost:8787/ws' })
const feed = createDatafeedController(chart, datafeed, { symbol: 'DEMO-ES', resolution: '5', canvas })
```

Run the backend template with demo data:

```bash
cd server
npm install
npm start
```

Replace `server/demoSource.mjs` with your data source (`symbols`, `history`, `subscribe`). Credentials stay on
the server.

Guide: https://tapedelta.io/docs/charting-library/datafeed-adapters
