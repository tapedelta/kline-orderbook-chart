# kline-orderbook-chart — starter

The terminal UI around the chart: **toolbar, instrument search, timeframes, chart types,
indicator catalog and settings, watchlist, right-click menu, saved workspaces and a 1 / 2 / 4
chart grid.** Plain JavaScript and CSS, no framework, no dependencies beyond the chart itself.

The library draws charts. This repository is the rest of a terminal, written against its public
API, for you to copy into your product and restyle. Everything here is MIT — take the files you
want, delete the rest.

```bash
npm install
npm run dev          # http://localhost:5180
```

A license key is optional: the free tier runs without one. To unlock footprint, the heatmaps and
the side panels, put your key in `.env`:

```
VITE_KLINE_LICENSE_KEY=your-key
```

## What is wired, and where

| You want | File |
|---|---|
| Boot, 1 / 2 / 4 grid, saved workspaces, keyboard | `src/main.js` |
| One chart cell: engine, datafeed controller, teardown | `src/panel.js` |
| Your data: history, realtime, instrument search | `src/datafeed.js` |
| Toolbar: instrument, timeframes, chart type, drawing tools | `src/ui/toolbar.js` |
| Instrument search dialog | `src/ui/symbolSearch.js` |
| Indicator catalog + settings built from each indicator's schema | `src/ui/indicators.js` |
| OHLC legend with indicator values | `src/ui/legend.js` |
| Watchlist with last price and change | `src/ui/watchlist.js` |
| Right-click / long-press menu | `src/ui/contextMenu.js` |
| Popover, menu, modal and element helpers | `src/ui/dom.js` |
| What is remembered between launches | `src/store.js` |

## Three things worth copying

**The datafeed is yours.** `src/datafeed.js` answers `resolveSymbol`, `getBars`, `subscribeBars`
and `searchSymbols` from a public sample endpoint so the starter runs with no backend. Point those
four functions at your own data and nothing else changes — `createDatafeedController` handles
symbol and timeframe switching, paging on scroll, realtime bars and the resync after a hidden tab.

**The indicator dialog is generated.** `listBuiltinIndicatorTypes()` publishes each indicator's
parameters (`bool`, `int`, `float`, `color`, `enum`, with ranges and options) and its templates.
`src/ui/indicators.js` renders rows from that schema, so a new indicator — or a new parameter on
one — needs no change in the UI.

**Every chart is destroyed.** A chart you drop without `destroy()` keeps its engine memory and its
listeners. `createChartPanel()` returns a `destroy()` that tears down the engine, the datafeed
controller, the toolbar, the legend and the context menu, and the grid calls it before building a
new layout. Switch between 1, 2 and 4 charts a few times with the memory profiler open.

## Assets and bundlers

The engine resolves its own files relative to itself, and the side panels paint in a worker that
loads the engine from its own folder. `vite.config.js` copies the package's `dist/` into
`public/kline/` on dev start and into the build output, and excludes the package from dependency
pre-bundling. Copy that plugin — it is the whole integration.

## Not included

Order entry, account state and alert storage: those belong to your backend, not to a chart.
The starter shows where they hook in (`panel.addAlert`, the context menu, the legend row).

---

MIT. The chart library itself is commercial — see
[tapedelta.io](https://tapedelta.io/pricing) and its own LICENSE.
