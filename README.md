<p align="center">
  <img src="https://raw.githubusercontent.com/tapedelta/kline-orderbook-chart/main/assets/media/terminal.jpg" alt="Footprint chart, volume profile and tick heatmap in the Tape Delta terminal, built on kline-orderbook-chart" width="100%" />
</p>

<h1 align="center">kline-orderbook-chart</h1>

<p align="center">
  Candlestick chart library for trading products, with an orderbook depth heatmap, tick heatmap, footprint chart, TPO / market profile, volume profiles and order-flow indicators.
</p>

<p align="center">
  <a href="https://tapedelta.io/docs/charting-library/getting-started"><strong>Documentation</strong></a> ·
  <a href="https://tapedelta.io/docs/charting-library/api-reference">API reference</a> ·
  <a href="https://tapedelta.io/examples">Live demos</a> ·
  <a href="https://tapedelta.io/pricing">Pricing</a> ·
  <a href="https://tapedelta.io/releases">Release notes</a> ·
  <a href="./CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/kline-orderbook-chart"><img alt="npm version" src="https://img.shields.io/npm/v/kline-orderbook-chart?color=0a7cff&label=npm" /></a>
  <img alt="dependencies" src="https://img.shields.io/badge/dependencies-0-brightgreen" />
  <img alt="license" src="https://img.shields.io/badge/license-commercial-orange" />
</p>

---

## Install

```bash
npm install kline-orderbook-chart
```

With **Vite**, exclude the package from dependency pre-bundling so the dev server serves its engine file:

```javascript
// vite.config.js
export default { optimizeDeps: { exclude: ['kline-orderbook-chart'] } }
```

Other bundlers and SSR frameworks: see [Getting Started → Bundlers](https://tapedelta.io/docs/charting-library/getting-started#bundlers).

## Quick start

<!-- facts:quickstart -->
```html
<div style="width: 100%; height: 600px">
  <canvas id="chart" style="width: 100%; height: 100%; display: block"></canvas>
</div>
```

```javascript
import { createChartBridge, prefetchEngine } from 'kline-orderbook-chart'

prefetchEngine() // optional: start downloading the engine early

async function mountChart() {
  const canvas = document.getElementById('chart')
  const chart = await createChartBridge(canvas, { licenseKey: 'YOUR_LICENSE_KEY' })

  const res = await fetch('https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=1000')
  const rows = await res.json()

  chart.setCandleInterval(3600)                // seconds per candle
  chart.setPrecision(2)                        // price decimals
  chart.setKlines(
    rows.map(r => r[0] / 1000),                // Unix seconds
    rows.map(r => +r[1]), rows.map(r => +r[2]),
    rows.map(r => +r[3]), rows.map(r => +r[4]),
    rows.map(r => +r[5]),
  )
  chart.enableVolume()
  chart.start()
  new ResizeObserver(() => chart.resize()).observe(canvas.parentElement)

  // Live: update the forming bar; append a new bar when its time starts
  let lastBar = rows[rows.length - 1][0] / 1000
  const ws = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@kline_1h')
  ws.onmessage = (e) => {
    const k = JSON.parse(e.data).k
    const t = k.t / 1000
    if (t > lastBar) { chart.appendKline(t, +k.o, +k.h, +k.l, +k.c, +k.v); lastBar = t }
    else chart.updateLastKline(t, +k.o, +k.h, +k.l, +k.c, +k.v)
  }
  return chart
}

mountChart()
```
<!-- /facts:quickstart -->

`updateLastKline` changes the forming bar and `appendKline` adds a new one. Call `chart.destroy()` when the component unmounts.

## License keys

| Key | Result |
|---|---|
| None | Free tier: candles, volume and basic drawing tools, with a small brand mark. No expiry. |
| Trial key | Every feature for 30 days, with a "Trial" badge. Get one at [tapedelta.io/checkout?plan=trial](https://tapedelta.io/checkout?plan=trial). |
| Paid key | Your plan's features, no watermark, on the domains (web) or app platform (desktop, mobile) in the key. |

Keys are verified on the device; no network request is made. `createChartBridge` never rejects because of a license problem: an invalid key shows a notice on the canvas, an expired paid key keeps working for its grace period (7 days, 30 days for an annual key) and then runs the free tier, and a string that is not a key (such as `'trial'`) runs the free tier. Details: [Licensing](https://tapedelta.io/docs/charting-library/licensing).

## Features

<!-- facts:features -->
| Area | Included |
|---|---|
| Chart types | Candles, hollow candles, bars, line, area, baseline, Heikin Ashi, columns, high-low, step line, line with markers; Renko, range, line break, Kagi and Point & Figure built from your bars; footprint with 28 ready-made styles; TPO chart with 26 ready-made styles |
| Price scale | Linear, logarithmic, percent; localized month names and number format |
| Order flow | Orderbook depth heatmap, footprint with stacked imbalances and a statistics table, liquidation heatmap, large trade bubbles, aggregated liquidations |
| Classic indicators | 27 on every plan: SMA, EMA, WMA, HMA, VWMA, MA ribbon and cross, Bollinger Bands, Keltner, Donchian, Ichimoku, Parabolic SAR, Supertrend, VWAP, MACD, Stochastic, Stochastic RSI, CCI, Williams %R, MFI, Momentum, ROC, ATR, ADX, OBV |
| Volume and profile | Volume, Volume Heatmap, VRVP, Volume Profile, Delta Profile, TPO / Market Profile with 11 ready-made styles, CVD, VPIN |
| Structure | RSI, EMA Structure, Gaussian VWAP Cloud, Smart Ranges |
| Derivatives | Open Interest, Funding Rate |
| Drawing | Trend lines, horizontals, channels, measure tools, text, emoji, images, brush, path on every plan; Fibonacci, positions, anchored VWAP, fixed-range profile, Elliott and chart patterns on Professional and above |
| Multi-chart | Crosshair, visible range and drawing sync, compare series, pane order and heights |
| Custom indicators | JavaScript plugin API (Professional, Enterprise) |
| Side panels | Orderbook · Depth Profile, DOM Ladder with click trading, Tick Stream, Time & Sales tape (Enterprise) |
| Options (Enterprise) | GEX levels and profile on the chart, GEX heatmap behind the candles; GEX heatmap, gamma curve and IV surface engines |
| Interaction | Pan, zoom, pinch, crosshair, price-alert lines, marks, tooltips; keyboard shortcuts you can limit or turn off |
<!-- /facts:features -->

The library renders data you supply; it does not include market data, application UI (toolbars, settings dialogs, symbol search) or alert delivery.

## The app built on it

The image at the top is the **Tape Delta terminal** — our own trading product, running this same engine in production every day, on live markets, for real traders. It is where every feature of this library is proven before it ships here, and it is the fastest way to see the engine under load without integrating anything:

- **Open the terminal:** **[app.tapedelta.com](https://app.tapedelta.com/)** — footprint, orderbook heatmap, volume profiles and the tick chart on live data.
- **About the product:** [tapedelta.com](https://tapedelta.com) — the same engine in the web app, in an Electron desktop app and in the native mobile apps.

The terminal's own chrome — toolbars, menus, settings dialogs and some overlays (iceberg tracking, the gauges) — belongs to that product, not to this package. The UI the library does ship a copy of is in [`examples/starter`](https://github.com/tapedelta/kline-orderbook-chart/tree/main/examples/starter).

Everything about the **library** — docs, demos, pricing, release notes, account — lives on [tapedelta.io](https://tapedelta.io).

## Orderbook heatmap

The depth matrix is row-major `[rows × cols]`: price rows from `yStart` upward, time columns from `xStart`.

```javascript
const matrix = new Float32Array(rows * cols)
// matrix[r * cols + c] = resting size at price yStart + r * yStep, time xStart + c * xStep
chart.setHeatmap(matrix, rows, cols, xStart, xStep, yStart, yStep)

// each new snapshot: one value per price row
chart.appendHeatmapColumn(column, snapshotTs, yStart, yStep)
```

## Footprint

```javascript
chart.setFootprintTickSize(10)
chart.footprintEnsureLen(candleCount)
// 5 numbers per trade: [barIndex, price, qty, isBuyerMaker (0|1), tsSec]
chart.footprintAddTradeBatch(new Float64Array(flatTrades))
chart.setChartType(1)        // 0 candles, 1 footprint, 2 Renko, 3 TPO
```

## TPO chart

```javascript
chart.setChartType('tpo')
chart.setTpoChartSettings({ levels: { poc: { show: true, extend: 'until_touched' } } })
const s = chart.getTpoChartSession(chart.getTpoChartSessionAt(x))   // { poc, vah, val, high, low, volume, delta, … }
```

## Tick heatmap

The order book as a heatmap over time, trades as bubbles (Enterprise). [Guide](https://tapedelta.io/docs/charting-library/tick-heatmap)

```javascript
import { createTickBridge } from 'kline-orderbook-chart'

const tick = await createTickBridge(canvas, { licenseKey, tickSize: 0.1, pricePrecision: 1 })
tick.setHeatmapPriceScale({ byPrice: true })
tick.start()
tick.pushBook(tsMs, bidsFlat, asksFlat, mid)     // each book snapshot
tick.pushTrade(tsMs, price, qty, side)           // side 0 = buy, 1 = sell
tick.setTickSettings({ tk_palette: '9' })        // every panel setting, see getTickSettingsSchema()
```

## Drawings

```javascript
chart.startDrawing('fib')                          // user places it
const json = chart.exportDrawingsJson()            // save
chart.importDrawingsJson(json)                     // restore
chart.onDrawingComplete(() => save(chart.exportDrawingsJson()))
```

## React

```jsx
import { useEffect, useRef } from 'react'
import { createChartBridge } from 'kline-orderbook-chart'

export function Chart({ licenseKey, candles }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    createChartBridge(canvasRef.current, { licenseKey }).then((chart) => {
      if (cancelled) { chart.destroy(); return }
      chartRef.current = chart
      chart.start()
    })
    return () => { cancelled = true; chartRef.current?.destroy(); chartRef.current = null }
  }, [licenseKey])

  useEffect(() => {
    const chart = chartRef.current
    if (chart && candles) chart.setKlines(candles.t, candles.o, candles.h, candles.l, candles.c, candles.v)
  }, [candles])

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
}
```

Vue, Svelte and resize handling: [framework integration](https://tapedelta.io/docs/charting-library/react-integration).

## TypeScript

The package ships `index.d.ts`. The methods declared there are the supported API, and the [API reference](https://tapedelta.io/docs/charting-library/api-reference) is generated from it. Other members visible on the runtime objects are internal.

## Performance

<!-- facts:performance -->
Measured on Apple M4 in Chrome 158 with the GPU on, version 2.5.11. Times are CPU time per operation, the median of three fresh browser sessions; the GPU draws in parallel. A 60 Hz display allows 16.7 ms per frame.

| Measurement | Median | p95 |
|---|---|---|
| Download, engine and JavaScript (gzip / brotli) | 2.6 MB / 1.9 MB | — |
| Engine start: download from a local server and compile | 96 ms | — |
| First load of 50,000 bars, through the first frame | 20 ms | — |
| Frame, 100,000 bars loaded, default view | 0.2 ms | 0.3 ms |
| Frame with volume, RSI and EMA Structure | 0.1 ms | 0.2 ms |
| Pan frame | 0.2 ms | 0.9 ms |
| Crosshair frame | < 0.1 ms | 0.2 ms |
| Live candle update and frame | 0.1 ms | 0.2 ms |
| Heatmap column (400 price rows) and frame | 0.1 ms | 0.2 ms |
| Frame with all 100,000 bars on screen (zoomed fully out) | 35 ms | 51 ms |
<!-- /facts:performance -->

## Browser support

Chrome and Edge 90+, Firefox 90+, Safari 15.4+, iOS Safari 15+, Android Chrome 90+.

## Desktop and mobile apps

The package runs in desktop apps built with Electron or Tauri (Professional and Enterprise) and in mobile apps through a web view: Capacitor, Cordova or React Native WebView (Enterprise). Each platform has its own key. A native iOS and Android SDK (XCFramework and AAR, Swift and Kotlin API) is in demo on the Enterprise plan — not on sale yet. There is no desktop SDK.

## Starter UI kit

The library draws charts; a terminal also needs a toolbar, instrument search, timeframes, an
indicator dialog, a watchlist, a right-click menu and saved layouts. Those are in
[`examples/starter`](https://github.com/tapedelta/kline-orderbook-chart/tree/main/examples/starter)
— plain JavaScript and CSS, MIT, with a 1 / 2 / 4 chart grid, a datafeed you repoint at your own
data, an indicator dialog generated from each indicator's schema, and a `destroy()` on every cell.

```bash
git clone https://github.com/tapedelta/kline-orderbook-chart
cd kline-orderbook-chart/examples/starter && npm install && npm run dev
```

## Versioning, support and continuity

- **Versioning.** [Semantic Versioning](https://semver.org/). Breaking changes to the declared API happen only in major versions, and are listed in the [changelog](./CHANGELOG.md).
- **Release cadence.** 39 versions since April 2026, most weeks several. Every version has notes: [release notes](https://tapedelta.io/releases) ·
  [GitHub releases](https://github.com/tapedelta/kline-orderbook-chart/releases) · [CHANGELOG](./CHANGELOG.md).
- **Support.** Email <support@tapedelta.com>. First response, in business days: 1 (Enterprise), 2 (Professional), 3 (Standard), best effort on the free tier and the trial.
- **No uptime SLA, by design.** The library runs inside your application; it calls no server of ours, at install or at runtime. Nothing of ours can be down for your users, so there is nothing to put an uptime SLA on. You host `dist/` yourself and the key is verified offline.
- **Continuity.** If the product ends, or no new version ships for twelve months, every valid paid Enterprise key is replaced — at no cost — with a **perpetual key** for the last version released in its term, same features, platforms and domains (LICENSE §8).
- **Who you are buying from.** Tape Delta, the trading name of an individual developer, Vietnam — the licensor named in the [LICENSE](./LICENSE). Invoices are issued to your company on request.
- **Source.** This repository publishes the built package, the examples and the docs. The engine's sources stay private, which is why the history is short: it is a published artifact, not a mirror of development.

## License

Commercial software. Use requires a license from Tape Delta, except for the free tier described above. See [LICENSE](./LICENSE).

© 2025–2026 Tape Delta. All rights reserved.
