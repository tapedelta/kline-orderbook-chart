<p align="center">
  <img src="https://raw.githubusercontent.com/tapedelta/kline-orderbook-chart/main/assets/media/terminal.jpg" alt="Footprint chart, volume profile and tick heatmap in the Tape Delta terminal, built on kline-orderbook-chart" width="100%" />
</p>

<h1 align="center">kline-orderbook-chart</h1>

<p align="center">
  Candlestick chart library for trading products, with an orderbook depth heatmap, tick heatmap, footprint chart, TPO / market profile, volume profiles and order-flow indicators.
</p>

<p align="center">
  <a href="https://tapedelta.io/docs/charting-library/introduction"><strong>Documentation</strong></a> ·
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

Bundler and framework setup, the API and examples are in the [plan docs](#documentation).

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

## What you can build

- **Orderbook heatmap**: resting size by price over time behind the candles, from depth snapshots you supply.
- **Footprint**: bid × ask, delta and volume per price inside each bar, with stacked imbalances and ready-made styles.
- **TPO chart**: market profile sessions with POC, value area and levels.
- **Tick heatmap** (Enterprise): the order book as a heatmap over time, trades as bubbles.
- **Drawings**: the full drawing toolbar, saved and restored with the chart.
- **Frameworks**: React, Vue, Svelte or plain JavaScript; the package ships its TypeScript declarations.

## Documentation

- **Overview** of every feature and the plan it needs: [tapedelta.io/docs](https://tapedelta.io/docs/charting-library/introduction).
- **Step-by-step guides**, with the API reference, every option and examples, are part of your plan: sign in to [your account](https://tapedelta.io/account?tab=docs). Each plan includes the guides of its features and of the plans below it.

## Performance

<!-- facts:performance -->
Measured on Apple M4 in Chrome 159 with the GPU on, version 2.5.16. Times are CPU time per operation, the median of three fresh browser sessions; the GPU draws in parallel. A 60 Hz display allows 16.7 ms per frame.

| Measurement | Median | p95 |
|---|---|---|
| Download, engine and JavaScript (gzip / brotli) | 2.6 MB / 1.9 MB | — |
| Engine start: download from a local server and compile | 393 ms | — |
| First load of 50,000 bars, through the first frame | 49 ms | — |
| Frame, 100,000 bars loaded, default view | 0.2 ms | 0.9 ms |
| Frame with volume, RSI and EMA Structure | 0.2 ms | 0.7 ms |
| Pan frame | 0.3 ms | 1.3 ms |
| Crosshair frame | < 0.1 ms | 0.4 ms |
| Live candle update and frame | 0.2 ms | 0.8 ms |
| Heatmap column (400 price rows) and frame | 0.2 ms | 0.6 ms |
| Frame with all 100,000 bars on screen (zoomed fully out) | 46 ms | 134 ms |
<!-- /facts:performance -->

## Browser support

Chrome and Edge 90+, Firefox 90+, Safari 15.4+, iOS Safari 15+, Android Chrome 90+.

## Desktop and mobile apps

The package runs in desktop apps built with Electron or Tauri (Professional and Enterprise) and in mobile apps through a web view: Capacitor, Cordova or React Native WebView (Enterprise). Each platform has its own key.

Native apps (Enterprise) use the iOS and Android SDKs: the same chart with Swift and Kotlin APIs, no web view.

- **iOS:** Swift Package Manager, `https://github.com/tapedelta/kline-orderbook-chart`, product `KlineOrderbookChart`.
- **Android:** Maven repository `https://tapedelta.io/sdk/maven`, artifact `io.tapedelta:kline-orderbook-chart`.

The native version follows this package's version. A desktop SDK (C / C++) for native macOS and Windows apps is sent on request.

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

## Terminal UI (paid plans)

A complete trading-terminal interface around the chart, included with every paid plan (Standard,
Professional, Enterprise) and downloaded from your account at tapedelta.io:

- Toolbar with symbol search, timeframes, chart types, indicators, replay, layouts, snapshot and themes.
- Indicator catalog and a settings dialog for every indicator; chart settings with presets.
- Drawing rail with favourites, magnet, lock and a floating edit bar for the selected drawing.
- 1 / 2 / 3 / 4 / 6-chart layouts, watchlist, right-click menu with price alerts, bar replay.
- The workspace (charts, indicators, drawings, layout) is saved in the browser or on your server.
- Dark and light, English / Vietnamese / Japanese / Chinese, phone and tablet layouts.
- One call mounts it in any framework; the full Vue 3 source is included to change and rebuild.

```javascript
const terminal = await createTradingTerminal(el, { licenseKey, datafeed, symbol: 'ES', resolution: '5' })
```

Guide: [Terminal UI](https://tapedelta.io/docs/charting-library/terminal-ui). The free starter above is
the minimal, MIT version.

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
