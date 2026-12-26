# Changelog

All notable changes to `kline-orderbook-chart` are documented here.
This project follows [Semantic Versioning](https://semver.org/).

---

## Unreleased

## 2.9.1 — 2026-12-26
### Added
- DOM ladder tape strip: drag sideways to move back in time, wheel to stretch or squeeze the time span, click a
  trade bubble for its price, age, buy / sell split and delta, drag the strip's inner edge to resize it
  (`onTapeWidth(cb)` reports the width to save), double-click to return to live. `setTape({ bubble3d })` turns
  the glossy trade bubbles on or off (on by default); `width` accepts 40–360 px.
- Drawing props: the price range box takes `barsAlign`, `pricesAlign`, `textAlign`, `textVAlign` and its centre line
  `midLineColor`, `midLineWidth`, `midLineStyle`; the text note takes `textBorderWidth`.
- Session dividers in the chart settings (`sessions` group of `getChartSettingsSchema`): a line at each Asia,
  London and New York open, each in its own colour, with line style, width and labels. Off until you turn it on.
- Fixed Range Volume Profile (`frvp`) is the Volume Profile of the bars between its two points: the same per-price
  data (`pushTrades`, `setOrderflowBar`), rows on the instrument's tick grid, the same profile types, colour modes and
  styles, POC and value area with developing lines and extension until touched, VWAP with bands, peaks and valleys,
  labels, row values, a summary and the hover readout. Bars without per-price data are estimated and marked EST.
- Fixed Range TPO (`frtpo`): the letter or block grid of a range, alone, beside a profile or under it, with single
  prints, poor high / low, tails and the stats block.
- Per-drawing tool settings: `getDrawingToolSettingsOf(id)`, `setDrawingToolSettingsOf(id, patch)`,
  `resetDrawingToolSettingsOf(id)`, and `getDrawingSettingsLayout(type)` for the tabs, sections and rows of a
  tool's settings dialog.

### Improved
- DOM ladder tape: the resting-size field and the trade bubbles step whole pixels together, so the strip scrolls
  rigidly at every zoom. Prints at one price gather into one bubble per time slot, sized by volume, with readable
  sizes inside.
- Trade bubbles in 3D mode on the tick heatmap and the DOM tape are lit from the upper left with a soft rim.
- Volume profiles in the Combined style outline each run of rows and hug centred bars, across price gaps.
- A script's table anchored at the top of the price pane starts below the OHLC legend row.

### Changed
- `frvp` tool settings follow the Volume Profile indicator's names (`profileType`, `rowMode`, `vaPct`, `pocExtend`,
  `envOn`, …; see `getDrawingToolSettingsSchema('frvp')`). The earlier names still work: `valueAreaPct`,
  `showValueArea`, `width`, `placement`, `extendRight` and the colour keys map to the new ones. The TPO, single-print,
  imbalance and structure keys (`mode`, `tpoStyle`, `showImbalance`, …) are accepted with no effect on `frvp` and are
  removed in the next major; the same settings are on `frtpo`.

## 2.9.0 — 2026-12-25
### Added
- DeltaDSL scripting, on Enterprise annual and perpetual licenses and in the trial: indicators written in a
  scripting language, added to the chart through the API or written by your users. Scripts draw lines, bands,
  markers, labels, boxes, tables and their own panes, and raise alerts in your application.
  - `compileScript(source)` checks a script and returns its errors with line and column, or its name, pane and inputs.
  - `addScript(source, { params })`, `updateScriptSource(id, source)`, `updateScriptParams(id, params)`,
    `setScriptVisible(id, visible)`, `removeScript(id)` and `getScripts()`. Up to 20 scripts per chart; a refusal
    is a result code (`PLAN`, `LIMIT`, `SYNTAX`, `RUNTIME`), never an exception.
  - `onScriptAlert`, `onScriptError` and `onScriptLog` deliver alerts, errors and log lines to your code.
  - `setScriptDataSource({ takerBuyVolume, openInterest, fundingRate })` gives scripts order-flow and futures
    series; a series you do not provide reads as `na`.
  - `saveChartState()` / `loadChartState()` carry the scripts with their settings.
  - Scripts run sandboxed: no network, no access to the page, limits on loops, memory and run time (1 second per run).
- Terminal UI: a script editor for your users. `createScriptEditor(el, { chart, source, theme, locale })` on any
  page, `src/script-editor/ScriptEditor.vue` for Vue and `<ScriptEditor>` from `kline-terminal-ui/react`. Highlighting,
  completion, errors underlined as you type, a log panel, a settings table that applies at once, one Add / Update
  button (Mod-Enter, Mod-S), light and dark themes, touch screens, English, Vietnamese, Japanese and Chinese. The
  editor loads the first time it is created.

### Changed
- Indicator hover readouts and on-chart reads start switched off. Each indicator's tooltip and read settings
  (`showTooltip`, `showRead`) turn them on.
- Delta Profile draws one delta bar per volume row, aligned with its volume bar. `deltaLayout` is deprecated: it is
  still accepted, has no effect, and is removed in the next major version.
- A Volume Profile or Delta Profile of the visible or whole loaded range sits at the chart's edge, beside the candles.

## 2.8.0 — 2026-12-24
- Improved: Fib Retracement, Fib Extension, Anchored VWAP, long / short position, chart pattern and Fixed Range Volume
  Profile drawings each keep the tool settings they were drawn with. `exportDrawingsJson` and `saveChartState` carry
  them, so a restored chart paints as it was saved. `setDrawingToolSettings(type, patch)` applies to every drawing of
  the group, as before.
- Keyboard scope `'active'` (`keyboard: { scope: 'active' }`, `setKeyboardOptions`): with several charts on one page,
  keys and a pasted image or text go to the chart the user last pressed on.
- Terminal UI: options views for Vue (`src/parts/`), React and any page, each with its menus and a read of the
  market (now, the level price is likely drawn to or pushed through, how it is changing):
  - Surface (`createOptionsSurface`, `<OptionsSurface>`): strike × expiry, GEX, vanna, charm, OI, premium, IV, skew, delta.
  - GEX heatmap (`createOptionsGexHeatmap`, `<OptionsGexHeatmap>`): strike × time, one column per load, `history`
    for earlier snapshots, net GEX or OI, call and put walls.
  - Gamma curve (`createOptionsGammaCurve`, `<OptionsGammaCurve>`): net dealer gamma across spot and the gamma flip.
  - Skew (`createOptionsSkew`, `<OptionsSkew>`): front ATM IV, 25Δ risk reversal and butterfly, term structure.
  `optionsSurfaceGrid`, `skewTable`, `createGexHistory` and `gammaCurveData` turn an options chain into each view's
  data. The example chain loader reads one more venue, takes a per-venue config (base URL, headers, API
  credentials) and shares one load between views.

## 2.7.0 — 2026-12-22
- Tick heatmap crosshair: `setCrosshairColor(hex | 'auto', alpha)`, `setCrosshairStyle(style)`,
  `setCrosshairWidth(px)`, `setCrosshairVisible(on)` / `isCrosshairVisible()`, and the same choices as
  `setTickSettings` keys (`crosshair_color`, `crosshair_style`, `crosshair_width`, `cursor_type`).
- Mouse cursor over the plot, on the candle chart and the tick heatmap: `setCursorType('cross' | 'bold_cross' |
  'dot' | 'arrow')` and `getCursorType()`; `CURSOR_TYPES` lists them.
- Changed: the default crosshair opacity is 160 on both charts, readable over candles and heatmap colours.
- Footprint style `of_ratio` (Order Flow Ratio): Bid × Ask with the order-flow ratio printed at each closed bar's
  high and low, and a zone on each strong extreme that runs until price trades past it. The same readout is a
  footprint setting on every style: `ext_ratio`, `ext_ratio_strong`, `ext_ratio_weak`, `ext_ratio_zones`,
  `ext_ratio_up_color`, `ext_ratio_dn_color` (`setFootprintSettings`).
- Footprint signals: Delta Flip (`sig_delta_flip`), Delta Surge (`sig_delta_surge`) and POC Outside Body
  (`sig_poc_outside`), off by default. `sig_levels` (on by default) extends Absorption, Exhaustion, Delta Flip and
  POC Outside Body levels until a bar closes through them, solid until price returns to the level, dashed after.
- Changed: every Volume Profile and Delta Profile is anchored to its own bars and moves with them when the chart is
  dragged. `delta_profile` starts on `period: 'composite'`; `period: 'visible'` follows the bars on screen.
  `alwaysVisible` is deprecated: it is accepted and has no effect.
- VRVP `periodCount`: one profile over the last 1–30 days, weeks, months or sessions, always on the edge of the chart.
- VRVP market read (`showRead`, `readPos`: `'beside_top'`, `'left_bottom'`, `'beside_bottom'`): where price is against
  value, the next level and what voids it. The hover readout has two styles (`tooltipStyle`: `'table'`, `'mini_chart'`).
- Changed: VRVP signals use the levels of the previous completed profile and the real buy / sell split, on closed bars.
  `absorptionMult` sets the opposing delta a hold needs; `pocDistancePct` is now a multiple of ATR and `signalCooldown`
  the closes needed on one side before a level is tested. `showSignalLevels` keeps each level until a close through it.

## 2.6.0 — 2026-12-19
- Panes collapse: `setPaneCollapsed(key, on)`, `togglePaneCollapsed(key)`, `isPaneCollapsed(key)`,
  `getCollapsedPanes()` / `setCollapsedPanes(keys)`. A collapsed pane keeps a header strip and gives its height to
  the other panes; `saveChartState()` keeps the collapsed set.
- `getPaneState()`: every pane on screen with its state, its rect and the actions it allows, to draw your own pane
  buttons. The price pane collapses too, while an expanded sub-pane can take its height.
- Pane scales: `setPaneScale(key, { log, inverted })`, `getPaneScales()` / `setPaneScales(scales)` and
  `paneAction(key, action)`, including `auto` to return a zoomed pane to its fit. RSI, Open Interest, Funding Rate,
  CVD, VPIN, OB Flow, Liquidations and custom-indicator panes each have their own log and inverted scale;
  `saveChartState()` keeps the scales.
- Several indicators in one pane: `paneAction(key, 'merge_up' | 'merge_down')` moves a pane's indicators into its
  neighbour (the price pane included), `'unmerge'` gives one its own pane back, `getPaneState()` lists each pane's
  `members`, and `getPaneHosts()` / `setPaneHosts()` save and restore the merges (also in `saveChartState()`).
- Double-click on a pane body maximizes that pane, any pane, and restores it on the next double-click; `onPaneAction`
  reports it. `setPaneDoubleClick(false)` hands the gesture to `onChartDblClick` as before.

## 2.5.18 — 2026-12-19
- LICENSE revision 4 of 19 December 2026: licensor details updated.
- New built-in indicator type `candle_projection`: the last higher-timeframe candles (5m to monthly, or picked
  from the chart timeframe) drawn after the last bar, with the forming candle's open, the prior high / low and 50%,
  sweeps, imbalances, an optional profile per candle and a readout from `getBuiltinIndicatorReadout`.
- New built-in indicator types `hvn_zones` (high-volume nodes of every period, carried forward until price trades
  back into them) and `absorption_prints` (large aggressive prints met by passive liquidity, with a hold test). Both
  read the per-price cells you already feed the profiles, ship templates, and return a readout from
  `getBuiltinIndicatorReadout`.

## 2.5.17 — 2026-12-17
- Terminal UI for React: `<TradingTerminal>` (the whole terminal, every option a prop, live `symbol`, `resolution`,
  `theme`, `locale`, `layout`, `panel` and `chartType`), `<KlineChart>` (one chart driven by a datafeed, indicators
  as a prop), `<ChartProvider>`, `useTradingTerminal()` and `useTerminalEvent()`, with TypeScript types and a React +
  Next.js example.
- Terminal UI: command palette (Ctrl / ⌘ K) with every action, timeframe, chart type, layout, panel and indicator;
  new API `setChartType`, `setPanel` and `open(dialog)`.

## 2.5.16 — 2026-12-16
- Orderbook · Depth Profile: the mouse wheel and a two-finger swipe now scroll the price axis, like the DOM
  Ladder; Ctrl / ⌘ + wheel and a trackpad pinch zoom. Double-click centres on the market.
- `footprintSetBar` documents its optional `sideKnown`, `trades` and `additive` arguments, so a source with volume
  per price but no buy / sell split draws in the volume looks without inventing one.
- The "+" on the price axis of the candle chart now has a public action: `setOnQuickTrade(cb)` gives the
  price and click position, `setQuickTradeBtnEnabled(on)` shows or hides it (same as the tick chart).
- Snapshots: `legend: true` now draws the legend in the image even when `setLegendOptions({ visible: false })`
  hides it on screen, so a page with its own legend still gets the symbol and indicator names in the picture.
- Snapshots: new `overlay` option. Pass your own HTML legend and the image shows it exactly as it looks on
  screen (same place, font, colour), instead of a separate header.
- Terminal UI:
  - Right panel with Watchlist, Trade, Object tree, DOM Ladder and Depth Profile tabs; drag its edge to resize.
    DOM and Depth have full settings (rows, grouping, colours, columns), a row-size menu saved per symbol, and
    Depth can show one column per venue with the venue name on hover.
  - Trading: order ticket, positions and orders, buy / sell from the chart's right-click menu and the price
    axis "+", orders and stop-loss / take-profit you drag on the chart, click-trading on the DOM. Connect your
    broker with the `broker` option, or try it with the built-in demo account (`broker: 'demo'`).
  - Footprint fed with trades and smaller candles (`orderflow` option) on every recent bar, a Footprint ▸ style
    menu with a volume style, open interest (`openInterest`) and options GEX (`optionsChain`) feeds.
  - Bar replay: pick the start bar on the chart, drag the replay bar, scrub, change speed, keyboard shortcuts.
  - Symbol search across every venue of the datafeed, with a venue filter and venue logos in the watchlist.
  - Snapshots look exactly like the chart on screen, legend included. Right-click opens the terminal's menus only.
  - Crypto example on Binance (spot and futures), Bybit, OKX and Hyperliquid public data: candle history and
    realtime, the full order book, trades, open interest, every listed symbol, and options GEX from the
    exchanges that list options.

## 2.5.15 — 2026-12-15
- Classic indicators (moving averages, Bollinger Bands, MACD, Stochastic, Supertrend and the rest) now
  draw on markets with session breaks and weekends (futures, stocks, forex).
- Terminal UI for paid plans: a complete trading-terminal interface around the chart (toolbar, symbol
  search, indicator and chart settings, drawing tools, multi-chart layouts, watchlist, replay, saved
  workspace, four languages, phone layout), with full Vue 3 source. Download it from Account → Terminal UI.

## 2.5.14 — 2026-12-15
- iOS and Android SDKs (Enterprise): the same chart in native apps, with Swift and Kotlin APIs and no web view.
  iOS through Swift Package Manager (`https://github.com/tapedelta/kline-orderbook-chart`, product
  `KlineOrderbookChart`, iOS 15+); Android through Maven (`https://tapedelta.io/sdk/maven`,
  `io.tapedelta:kline-orderbook-chart`, API 26+). The native version follows the npm version. A native key lists
  the app's bundle ID or package name.
- Documentation: guides for the iOS SDK, the Android SDK and the native API reference (methods on native and
  the web methods not on native yet).
- Datafeed adapters (MIT, `examples/datafeeds` in the repository): REST + WebSocket, Server-Sent Events and
  CSV / JSON file datafeeds, a kit for writing your own (paging, one shared socket, reconnect, reload after
  missed bars), and a Node backend template. Ready-made adapters for public exchange APIs are in the plan docs.
- The getting-started docs are public in full: Quick Start, Installation, Core Concepts, Glossary, React, Vue,
  Vanilla JavaScript / Svelte / Angular, Datafeed, Datafeed Interface Reference, Datafeed Adapters, Content
  Security Policy, Mobile Web and WebView, Server-side Rendering, Troubleshooting, Upgrading.

## 2.5.13 — 2026-12-15
- Orderbook heatmap history: `prependHeatmapColumns` keeps older levels outside the loaded price range: the
  grid grows to hold them, and the columns on screen keep their place and colors.
  `prependHeatmapColumnsAt(matrix, rows, cols, yStarts, yStep)` takes one price origin per column. Also in the
  native SDK (`tdm_heatmap_prepend_at`, Swift / Kotlin `prependHeatmapColumnsAt`).
- Bar replay: bar and timescale marks after the cursor are hidden and come back as the cursor reaches them;
  compare series follow the cursor.
- Compare series follow every new bar (a replay step or a live `appendKline`) instead of waiting for the next
  `setCompareSeries`.
- `createImageDrawing` takes a `pane` option (main by default, a built-in pane or an indicator pane id); a size in
  px is measured on that pane's scale.
- Tick heatmap: `tk_zoom_opt` (Zoom-out optimization, off by default). Zoomed out, nearby orders add up, so
  stacked liquidity reads as larger, brighter zones instead of each pixel showing only its biggest order.
- Tick heatmap: Auto mid price uses the standard band; the `tk_auto_mid_band` row is retired.
- Tick heatmap: cut-off defaults are now 50 % (`tk_cut_lo`) and 90 % (`tk_cut_hi`), so more resting size
  reaches the bright end of the colour scale.
- Tick heatmap: `tk_speed` adds 20 ms and 50 ms cells for high-speed trading.
- Tick heatmap: the hover lens paints each cell in the heatmap's own colour for that size (empty under the
  lower cut-off), so it reads like the heatmap under the cursor.
- Tick heatmap: a long or deep session folds older history into coarser cells before the heatmap outgrows
  GPU drawing, so panning stays smooth after hours of data; the newest minutes keep every change.
- Tick heatmap: cut-off percentages map exactly to the value set, so the upper cut-off decides precisely how
  much of the heatmap reaches the top colour.
- Tick heatmap: the depth indicator takes only the width of its longest bar (`depthBarPct`) and draws under the
  bid/ask tracks, trade bubbles and volume bars. It draws bars only, with no backdrop or label plates, and
  levels under the heatmap's lower cutoff get no bar. It reserves no strip: indicator lines and tags run to
  the chart edge over it. `depthWidthPct`,
  `depthSteepness` and `depthBackdropColor` are retired.

## 2.5.12 — 2026-12-14
- Documentation: the step-by-step guides, the API reference and the example sources are in your account
  (tapedelta.io/account → Docs) for your plan; the public docs give an overview of each feature. Type
  comments in the package are one line each.
- Drawing tool settings: the settings every drawing of a tool shares (Fib and Fib Extension levels and
  labels, Anchored VWAP, Fixed Range Volume Profile, long / short position, chart patterns, Elliott
  detection) are public — `getDrawingToolSettingsSchema(type)`, `getDrawingToolSettings(type)`,
  `setDrawingToolSettings(type, patch)`, `resetDrawingToolSettings(type)`. `listDrawingTools()` names each
  tool's group in `settings`; `saveChartState` saves them as `drawingToolSettings`. New row type `colors`.
- Text note: `labelPosition` prop.
- Tick heatmap indicators: `listTickIndicators()` returns the whole indicator list (24), now including
  Liquidations, Options Levels, GEX Confluence, Anchored VWAP, Cross BBO, Trades & Orders and Break-even, each
  with its settings schema, values, on/off and reset. Each row says which data it needs (`needs`).
- Tick heatmap indicator data: `setAvwapLines` is new; `pushLiquidations`, `setOptionsGex*`,
  `setTickIcebergLevels`, `pushTickIcebergTracks`, `pushSwMbo` / `setSwMboLive`, `setCrossBboSlot` /
  `pushCrossBbo`, `setBreakevenScopes`, `setTradeOverlay` and their clear calls are documented and typed.
- Tick heatmap drawings: `addDrawingListener`, `getDrawingType`, `getDrawingLocked`, `getDrawingHidden`,
  `cloneDrawing`, `bringDrawingToFront` / `sendDrawingToBack` / `bringDrawingForward` /
  `sendDrawingBackward`, `exportDrawingById` and the tool settings calls.
- Native SDK: the candle chart's drawing calls in C — `tdm_draw_catalog`, `tdm_draw_props_schema`,
  `tdm_draw_create`, `tdm_draw_list`, `tdm_draw_get`, `tdm_draw_by_uid`, `tdm_draw_set_props`,
  `tdm_draw_set_points`, `tdm_draw_set_meta`, `tdm_draw_remove`, `tdm_draw_select`, `tdm_draw_reorder`,
  `tdm_draw_clone`, `tdm_draw_signature` — and `tdm_draw_tool_settings_*` / `tdm_tick_draw_tool_settings_*`.
- Native SDK, tick heatmap drawings: `tdm_tick_draw_props` (a drawing's current prop values),
  `tdm_tick_draw_reorder`, `tdm_tick_draw_clone`; C++ `drawingProps`, `reorderDrawing`, `cloneDrawing`.
- Drawing sync scope 3: the charts that share one link colour.
- Chart overlays: `listChartOverlays()`, `setChartOverlayEnabled(id, on)`, `isChartOverlayEnabled(id)`,
  `getChartOverlaySettings(id)`, `setChartOverlaySettings(id, patch)` — the full settings of the orderbook
  heatmap, liquidation heatmap, Open Interest, Volume, DOM Tape, the five options overlays (GEX levels, GEX
  heatmap, gamma profile, expected move, charm heatmap) and the MBO DOM. Each row says which data it needs.
- Options on the candle chart: gamma profile, expected move, charm heatmap and GEX bursts are documented and
  typed (`setOptionsGammaProfileData`, `setOptionsExpectedMoveData`, `pushOptionsCharmHeatmapColumn`,
  `setOptionsCharmHeatmapForecast`, `setOptionsGexBursts`, their enable / clear calls).
- Order book on the candle chart: DOM Tape (`pushBookDomTape`, `pushTradeDomTape`, `pushTradesFlatDomTape`,
  `pushLiqDomTape`), MBO DOM (`setMboDomOrders`, `mboDomPriceWindow`, `mboDomMaxBlocks`, `setMboDomStatus`),
  iceberg (`setIcebergLevels`, `setIcebergFilter`) and MBO trackers (`setMboIceTracks`, `setMboStopRuns`,
  `setMboSweeps`) are documented and typed.
- Built-in indicator params carry `enabledWhen` for rows that depend on another setting.
- Chart settings: `getChartSettingsSchema()`, `getChartSettings()`, `setChartSettings(partial)`,
  `resetChartSettings()`, `applyChartSettingsPreset(id)` — every display setting of the chart (candles,
  themes, background, text, crosshair, zoom, price) with `enabled_when` gates, candle / theme / background
  presets and `device_keys`.
- Lock view is per chart: `setLockView(on)` / `getLockView()` on the chart and on the tick heatmap. Each
  chart on the page keeps its own. It is the same value as the `lock_view` chart
  setting.
- DOM ladder: market-by-order queue (`setMboBlocks`, `setMboLive`, `setShowMboQueue`, `clearMbo`,
  `setOwnQueue`), icebergs (`setIcebergLevels`, `setIcebergFilter`, `setShowIceberg`), the row readout
  (`rowInfo`, `rowInfoAt`, `onRowInfo`, the `ROW_INFO` field map), `columnAt`, `orderAt`, `viewRange`,
  `isViewLocked`, `getMomentum`, column scroll (`getColumnScroll`, `scrollColumnsBy`, `resetColumnScroll`),
  `setProfileBaseTick`, `setThemePalette` and `captureFrame`. `onRowInfo` now fires on the main-thread
  renderer too, and delivers the current readout when a callback is set.
- Orderbook: `bookLayout()` — where the levels and the read strip sit, for your own overlays.
- Options GEX heatmap view: `setLogScale(on)`. The three options views expose their drawing tools on
  `view.drawing`; `VIEW_DRAWING_TOOLS` lists the tool ids.
- Tick heatmap: view window (`getViewWindow`, `setViewWindow`, `anchorViewRight`, `isFollowLive`,
  `isAutoScaleY`, `timeAtX`), panes (`paneRects`, `paneLayoutSig`, `paneHeightFrac`, `setPaneHeightFrac`,
  `setCvdHeightFrac`, `setDomPaneTitles`), crosshair linking with a candle chart, quick trade, order-flow
  alerts (`setOnOrderflowEvent`), `setPostRenderCallback`, `pushBbo`, `markBookGap`, `resetCvdNow`, gauges,
  the side volume profile (`setVolumeProfile`, `volumeProfileStatus`), `setHeatmapBreakpoint`,
  `setScaleDamp`, `setShowHoverTooltip`, `setLargePrint`, `setBackgroundColor`, `setWheelMode`,
  `setZoomStep`, `avwapLineAt`, `setTickIcebergFilter`, `tickIcebergTrackCount` and `captureFrame`.
- Built-in indicator data: each type in `listBuiltinIndicatorTypes()` lists the data it reads in `feeds`;
  `setBuiltinIndicatorData(target, key, a, b)` feeds a copy or every copy of a type (Liquidation Bubbles,
  Liquidation Magnets, Volume Bubble Ultimate, …).
- `setTakerBuyVolume(takerBuy, total)`: one call feeds every indicator and copy that reads the per-bar
  taker-buy split (CVD, VPIN, VRVP, TPO, Auction Market, Volume Bubble, AMT Flow, Volume Heatmap,
  Orderflow Pro, Volume / Delta Profile, CME Delta).
- Data for catalog indicators that read more than candles: `setLiveSignalsData`, `clearLiveSignals`,
  `setLiveSignalsLoading`, `setQscSmtSeries`, `clearQscSmtSeries`, `setRsiMtfConfig`, `setRsiMtfSlotData`,
  `setRsiMtfSeries`, `setAggLiqSignals`, `pushAggLiqSignal`.
- Chart data: `appendRealTimestamp` / `prependKlinesWithReal` (range, volume and tick bars),
  `updateLastHeatmapColumn`, `getHeatmapSnapshot`.
- Tick heatmap text: `setTickSettings` takes the candle chart's text keys (`font_axis`, `font_general`,
  `axis_label_color`, `price_tag_text_color`, `crosshair_label_text_color`). Every axis size
  applies, and a colour of `'auto'` follows the theme.
- Economic calendar overlay (`economic_events`): settings through `setChartOverlaySettings`, events through
  `setEconomicEventsData` / `clearEconomicEvents`; flag images with `nextImageId` / `registerImage` / `unregisterImage`.
- Liquidation heatmap: each leverage tier per side (`levHighLong` … `levLowShort`) and each table column
  (`colDist` … `colRank`) is a setting; `getChartOverlayReadout('liq_heatmap')` returns the legend scale;
  `clearLiqHeatmapOiData`.
- Footprint presets: `getFootprintPresets()` / `applyFootprintPreset(id)`.
- Volume Profile / Delta Profile: `getBuiltinIndicatorReadout(id)` returns every profile a copy draws (POC,
  value area, VWAP, totals, rows, developing levels); a custom range through `setBuiltinIndicatorState`;
  `getVolumeProfileAt(x)` / `mergeVolumeProfile(id, x, action)`; merges and the custom range save with the
  chart state.
- CME Volume Delta: documented; `getBuiltinIndicatorValues` (delta, CVD, buy, sell), a read-out of the session
  (now / next / trend), `setCmeDeltaLabels` with `CME_DELTA_LABEL_KEYS`, templates, and `setTakerBuyVolume`
  now reaches it when it is the only order-flow indicator on the chart.
- `listBuiltinIndicatorTypes()` rows say `readout: true` for types with a read-out.
- `setBuiltinIndicatorVisible(id, visible)` / `isBuiltinIndicatorVisible(id)`: hide one copy without removing it;
  its pane folds away and comes back at the same height; saved as `enabled` in the chart state.
- `movePane(key, -1 | 1)`.
- More settings in `setBuiltinIndicatorParams`: Smart Ranges (text size, order blocks shown, mitigation, FVG theme
  and mitigation, statistics type and position), Scalp Signals (profile, text size), Aggregated Liquidations
  (value mode), Large Trades (bubble style and size, colour scheme, unit, border width), MBO trackers (minimum
  size), Iceberg (text size).
- DOM Tape reads you compute: `setDomTapeWalls`, `setDomTapeGaps`, `setDomTapeCom`, `setDomTapeMicro`;
  `clearLiqDomTape`; `onDomTapeWidthResized(cb)`.
- Options: `onOptionsGexExpiryClick(cb)`, `pinOptionsExpectedMoveAnchor()`.
- Ctrl + right-drag zoom: `setRightDragZoom(on)` / `getRightDragZoom()`. The gesture now behaves the same in
  the browser and in the native SDK (`tdm_mouse_right_down`, `tdm_mouse_right_up`, `TDM_MOUSE_ZOOM`,
  `tdm_set_right_drag_zoom`, `tdm_set_lock_view`).

## 2.5.11 — 2026-12-13

- TPO chart and TPO profile: value area and point of control refined.
- Footprint imbalances refined. New setting: `footprintSetStackedImbalanceZeroMinPct(pct)`, also
  `si_zero_min_pct` in `setFootprintSettings` (default 10).

- Tick heatmap is in the API Reference, with a guide: create it, feed books and trades, load history,
  change settings. New: `beginOlderData()` / `olderBook()` / `olderTrade()` / `endOlderData()` load
  data older than the chart holds while live keeps streaming.
- Tick heatmap `tk_cell_style`: glow rows or flat cells, as a setting.
- TPO chart: every setting as data — `getTpoChartSettingsSchema()`, `getTpoChartSettings()`,
  `setTpoChartSettings(partial)`, `resetTpoChartSettings()`; your own bars — `setTpoChartBars()`, `pushTpoChartBar()`,
  `setTpoChartTickSize()`; each session's POC, value area, range, volume, delta, single prints and poor
  high / low — `getTpoChartSessionAt(x)`, `getTpoChartSession(id)`; split and merge sessions.
- Footprint: every setting as data — `getFootprintSettingsSchema()`, `getFootprintSettings()`,
  `setFootprintSettings(partial)`, `resetFootprintSettings()` — and `footprintBarCount()`,
  `footprintClearBar()`, `footprintStackedZoneCount()`, `footprintSignalCount()`,
  `footprintSideMissing()`, `onFootprintSideChange()`, `footprintRecomputeStackedImbalances()`.
- Tick heatmap trade bubbles are anti-aliased and shaded on native hosts as in the browser.

- Tick heatmap: every setting the panel has is now in the public API — `getTickSettingsSchema()`
  (groups, rows with their kind, range, choices, default and the condition that enables them),
  `getTickSettings()`, `setTickSettings(partial)` and `resetTickSettings()`. Keys are the schema's or
  the names the web app saves them under, mixed freely; unknown keys are refused by name. The native
  `tdm_tick_schema / get_config / set_config` take the web app's names too.
- Tick heatmap: `setHeatmapPriceScale({ byPrice: true })` is now public. It groups rows from the
  price level.
- Axis drag zooms that axis on the candle chart, with the same feel as the tick chart.
- Tick heatmap `pushTrade` / `pushTradesFlat` typings: the side is 0 = buy, 1 = sell.
- Native desktop SDK (C and C++): feed the tick heatmap with your own data —
  `tdm_tick_push_book`, `tdm_tick_push_trade`, `tdm_tick_push_trades`, `tdm_tick_push_bbo`,
  `tdm_tick_set_heatmap_price_scale` — and forward the mouse: `tdm_mouse_*` for candles,
  `tdm_tick_mouse_*` and `tdm_tick_wheel` for the tick chart, each with a cursor query. Axis drags
  zoom, plot drags pan, the wheel zooms and a double-click resets the area under it, as on the web.
- Tick heatmap right-click: `addChartListener('contextmenu', cb)` gives the zone, price, time and the
  drawing under the pointer so you can open your own menu. Native: `tdm_tick_context_menu`.
- Tick heatmap indicators: `listTickIndicators()`, `getTickIndicatorSchema(id)`,
  `getTickIndicatorSettings(id)`, `setTickIndicatorSettings(id, partial)`, `resetTickIndicator(id)`,
  `setTickIndicatorEnabled(id, on)`.
- Tick heatmap drawings: the candle chart's drawing calls (`listDrawingTools`, `startDrawing`,
  `createDrawing`, `listDrawings`, `setDrawingProps`, `removeDrawing`, `exportDrawingsJson`, …) and
  mouse placement, Esc and Delete. Native: `tdm_tick_draw_*`, `tdm_tick_key_escape`,
  `tdm_tick_key_delete`. Breaking for the native SDK: `tdm_tick_mouse_down` / `_move` take `mods`, and
  `tdm_tick_mouse_up` takes the release point and returns result bits.
- C++: `tdm_tick.hpp`, a header-only wrapper for the tick heatmap.

---

## 2.5.10 — 2026-12-11

- LICENSE revision 3 of 11 December 2026, answering what buyers asked before signing: a
  multi-tenant product is ONE application however many customers it serves; an application may run
  on the domains its key lists, including domains belonging to the licensee's own customers; an
  Enterprise licensee may remove every visible mark of the library and ship it under its own brand;
  and a perpetual key issued under the continuity clause keeps every feature of the plan working
  with no time limit and with nothing of ours in the path.
- A plan can be bought outright: a perpetual key licenses the features in every version up to the
  one it states, with no time limit, plus 12 months of new versions and support (LICENSE 6A). A
  build above that version runs as the free tier with "Version not licensed" and says which version
  the key covers — it never blocks or blanks the chart.
- Performance: the published figures now carry p95 next to the median, plus a load run — many
  charts on one page for an hour, an orderbook stream, memory before and after `destroy()`, and the
  same with the processor throttled.

---

## 2.5.9 — 2026-12-11

No API changes. Upgrade from any earlier version.

### The last price moves as one block

- The last-price line, its axis tag and the live candle body glide toward each new price
  together. They stay on one price while the bar forms, and a fast move snaps to the market.
  The tag number and its up / down colour stay on the real close.
- Footprint and cluster bars read the same value, so the live column matches the line.
- On by default. `chart.setLastPriceSmooth(false)` keeps the line on the exact close;
  `chart.setLastPriceSmoothResponse(factor)` sets how fast it glides.

### Improved

- A price-axis label is hidden only when a tag covers it completely. A partial overlap keeps
  both labels readable.
- Wheel and pinch on the price axis scale around the middle of the axis, so the visible range
  stays centred.
- Volume Bubble: the baseline holds against a single outsized print, so the bubbles after it keep
  their size.
- Tick Stream: two trade tags side by side keep a hairline of air, so their frames never merge.

---

## 2.5.8 — 2026-12-10

No API changes. Upgrade from any earlier version.

- Smaller bundle and worker files.
- License handling updated.
- Performance docs: a `Float64Array` passed to `setKlines` skips the conversion of a plain array on
  each load.

---

## 2.5.7 — 2026-12-10

65 ready-made order-flow looks, two new profile indicators, and a TPO chart that draws on its own.
Professional and Enterprise, no key change needed.

### Highlights

- **28 footprint styles.** One call switches the whole look: Bid × Ask, Delta, Imbalance, Heatmap,
  Delta Heatmap, Clusters, Ladder, Absorption, Profile Outline, Bid × Ask + Delta with value area,
  hollow and mono variants, ES Scalp, and more. `listFootprintStyles()` · `setFootprintStyle(id)`.
- **26 TPO chart styles.** Letters, blocks, heatmap, split volume, delta, naked levels, RTH / ETH
  split, weekly composite, period spectrum and outline layouts. `listTpoChartStyles()` ·
  `setTpoChartStyle(id)`.
- **11 TPO profile styles** for the overlay on candles: Classic Letters, Clean Blocks, Auction
  Levels, Volume + Delta, Weekly Composite, New York session and more. `listTpoProfileStyles()` ·
  `setTpoProfileStyle(id)`.
- **Volume Profile** and **Delta Profile** indicators. Add as many copies as you need with
  `addBuiltinIndicator('volume_profile' | 'delta_profile')`. Session, composite, visible-range and
  custom-range profiles; POC, value area, VWAP bands, high and low volume nodes, delta per row, size
  filters, heatmap colouring, a hover readout with a mini profile. Every option (84 and 44) is in the
  schema from `listBuiltinIndicatorTypes()`, with three templates each.

Styles change the look only. Your tick size, row size, sessions, colours and text size stay.

### Your data, our engine

- Volume Profile and Delta Profile read the trades you already send (`pushTrades`), per-price
  history (`setOrderflowBar`) or footprint cells. With candles only they estimate each row and tag
  it. The chart fetches nothing.
- The TPO chart (`setChartType('tpo')`) now builds its profiles from your candles and follows
  `setKlines`, `appendKline` and `prependKlines` by itself, with no extra call.
- Charts with gaps between bars (a daily session break, weekends, a market holiday) draw every bar
  in view, footprint, candles and indicator values included, by reading each bar's real time.
- `setSessions` now drives the session options of Volume Profile and Delta Profile (`rth`, `split`,
  session filters) even when the Session Volume Profile is off.

### Plans

- Volume Profile, Delta Profile and the Session Volume Profile need Professional or Enterprise.
  Before this version Volume Profile and Delta Profile could be added on any plan through
  `addBuiltinIndicator`.

### Docs

- New page: [TPO Chart and TPO Profile](https://tapedelta.io/docs/charting-library/tpo-chart).
- Footprint Chart: style list. Order Flow Studies: Volume Profile and Delta Profile.

---

## 2.5.6 — 2026-12-09

No API or engine changes.

### License

- LICENSE revision 2 of 9 December 2026: licensor details updated; the library website is
  https://tapedelta.io.

---

## 2.5.5 — 2026-12-09

No API or engine changes.

### License

- LICENSE version of 9 December 2026: each license covers one application; each further
  application needs its own license. Per license: one developer and one domain on Standard, five
  developers and three domains on Professional, ten developers and five domains on Enterprise (a
  wildcard counts as one domain). No limit on end users or traffic. Brokers, exchanges and trading
  venues, prop firms and other regulated financial firms license the library under an Enterprise
  agreement.

---

## 2.5.4 — 2026-12-08

No API or engine changes.

### License

- LICENSE revision 2 of 8 December 2026: a renewal is a new purchase at the list price at that
  time, with the plan's features at that time. A change of prices or plans does not affect a key
  already issued, which keeps its features until it expires.

---

## 2.5.3 — 2026-12-08

No API or engine changes.

### Changed

- README: the performance table is measured on the published build in a real browser with the
  GPU on, and includes the download size. The same numbers are on the website.
- README: the quick start appends a new bar with `appendKline` when a live message opens one and
  updates the forming bar with `updateLastKline`.
- README: the feature list names every chart type and the 27 classic indicators (SMA, EMA,
  Bollinger Bands, MACD, Stochastic, …), which are included in every plan.
- `package.json`: the description lists only what the package contains; the homepage is the
  documentation.

---

## 2.5.2 — 2026-12-08

### Added

- Drawing identity: every drawing has a stable `uid` string, on `getDrawing`, `listDrawings` and
  every drawing event. It survives `exportDrawingsJson` / `importDrawingsJson`, `saveChartState` /
  `loadChartState` (merge too), undo / redo and `createChartSync`; a clone gets a new one.
- `createDrawing(type, points, props, pane, { uid, meta })` sets your own unique uid and a JSON
  metadata object (4 KB max). New `getDrawingByUid(uid)`, `setDrawingMeta(id, meta | null)` and a
  `'meta'` drawing event.
- `drawingValueAt(id, time)`: the price of a trend line, ray, extended line, horizontal line or
  ray, channel edge, regression line or pitchfork line at a time, extended parts and times past
  the last bar included. It matches the line as drawn on log and percent scales; channels return
  every edge, highest first, in `values`.
- Price alert lines accept `label`, `color`, `lineStyle` (`'solid' | 'dashed' | 'dotted'`) and
  `lineWidth` (1–4). New `onPriceAlertClick(cb)` and `onPriceAlertContextMenu(cb)` give
  `(handle, e)` with the pointer position, price, time and the line's price; a right-click on a
  line suppresses the browser menu. `isPriceAlertDragging()` is now in the typings.
- `addChartListener` events carry what is under the pointer: `alertHandle`, `mark` (bar or
  timescale mark) and `tradingLine` (order, position or execution line and the part hit), each
  `null` when nothing is there.
- Keyboard: new `keyboard` option (`false`, or `{ enabled, keys, scope, onKeyDown }`) and
  `setKeyboardEnabled` / `setKeyboardOptions` / `getKeyboardOptions` to turn off, limit or veto the
  chart's shortcuts.
- Touch: a long press raises `contextmenu` on the chart and on the drawing under the finger, with
  `pointerType: 'touch'`; `longPressContextMenu: false` / `setLongPressContextMenu(false)` turns
  it off.
- `setCrosshairVisible(on)` / `isCrosshairVisible()` hide the crosshair lines, axis tags and
  quick-trade button; tooltips and crosshair events keep working. Saved in the chart state.
- `drawingDefaultsStorage: 'local' | 'none'`, `getAllDefaultDrawingProps()` and
  `setAllDefaultDrawingProps(map)` to keep drawing defaults on your own server.
- `footprintPrependEmpty(count)` is public: call it after `prependKlines` when you write footprint
  rows yourself with `footprintSetBar`.
- `createBookFeed`: new `checksum` option and `meta.checksum` (a mismatch reaches `onGap` with
  `reason: 'checksum'`), `tickSize` to key levels on whole ticks, `maxPending`, `seq` / `pending`,
  and function targets for running the feed in a worker.
- Orderbook: `resetBookDelta()` restarts the book-delta window and baseline.

### Changed

- `createBookFeed` accepts Binance spot and futures depth out of the box (updates before the
  snapshot are held and replayed, and the first update may overlap it), OKX sequence resets and
  no-change messages, and Bybit `u = 1` snapshots, without reporting a gap. Pushes are about 20 %
  cheaper.
- `importDrawingsJson` keeps the numeric id of a drawing whose uid is already on the chart, so a
  reload reports edits instead of remove + create.
- `createChartSync` keeps a stable drawing id on every chart and fires precise drawing events
  there instead of remove + create for every drawing. It now also shares edits that change only a
  drawing's props (Fibonacci levels, extend, fill, labels).

### Improved

- Typings: the session-profile spec is `SessionProfileSpec`, so `regular` is optional in
  `SessionVolumeProfileOptions.session` and `CvdProfileOptions.session`.
- Arrow keys go to a focused `<select>` instead of the chart.
- `saveChartState()` saves the display options of bar and timescale marks; the marks are your data,
  set them again after a load.

### License

- LICENSE version of 8 December 2026: no limit on developers, end users or traffic; Enterprise
  keys for any number of domains, wildcards included; a perpetual key for the last version if the
  library is discontinued; the LICENSE takes precedence over the website terms.

---

## 2.5.1 — 2026-12-07

### Added

- `emoji` drawing tool: any Unicode character, emoji included, centred on a time and price, with
  `text`, `size` and `lineColor` props. Listed by `listDrawingTools()` in the annotation group.
- `createImageDrawing(source, { time, price, time2?, price2?, width?, height? })`: an image from a
  URL, a `Blob` or an image element, anchored to time and price. `getImageDrawingSource(id)` returns
  its URL.
- `saveChartState()` stores the URL of each image drawing under `images`; `loadChartState()` loads
  the images again before restoring the drawings.

---

## 2.5.0 — 2026-12-07

### Added

- Chart types Line, Area, Baseline and Heikin Ashi. `setChartType` takes a name as well as a
  number (`'line'`, `'area'`, `'baseline'`, `'heikinAshi'`, `'candles'`, `'hollow'`, `'bars'`,
  `'footprint'`, `'renko'`, `'tpo'`); `getChartTypeName()` reads it back. `setCandleStyle` accepts
  the same kinds.
- Heikin Ashi changes only the bars: the price-axis tag, crosshair label, tooltip, data window,
  `getLastClose()` and indicators keep the real prices.
- `setSeriesStyle` / `getSeriesStyle`: line color and width, area fill colors, baseline price and
  up / down colors, Heikin Ashi body / border / wick colors. CSS colors; `null` returns to the
  theme default.
- `onYAutoScaleChange(cb)`: called when price auto-scale turns off (axis drag) or on.
- Double-click or double-tap on the price axis turns auto-scale back on.
- `setLastPriceMode('off' | 'label' | 'line' | 'both')` / `getLastPriceMode()`,
  `setLastPriceStyle({ lineStyle, lineWidth, color })` / `getLastPriceStyle()`.
- `setBarCloseCountdown({ enabled: true })` counts down by itself from the bar time and interval
  when you do not pass `text`.
- Chart types Columns, High-low, Step line and Line with markers.
- Chart types built from the time bars: Renko bars (`'renkoBars'`), Range, Line break, Kagi and Point & figure.
  `setChartTypeSettings` / `getChartTypeSettings` set the box, range, lines and reversal sizes in
  price or ticks (automatic from the ATR by default), Renko wicks and the close or high / low source.
  Live updates extend the last brick; the time axis and tooltip show each brick's source time;
  indicators compute on the bricks. `getSourceBarCount()` returns the time bars loaded.
- Baseline base line (`baselineLineVisible`, `baselineLineStyle`, `baselineLineWidth`,
  `baselineLineColor`) with a tag on the price axis the user can drag; `onBaselinePriceChange(cb)`,
  `getBaselinePrice()`.
- Price auto-scale fits what the chart type draws (Heikin Ashi bars, closes for line types) and
  rescales when the type changes.

- Drawing tools: 88 tools in one catalogue. New: ray, extended line, info line, trend angle,
  horizontal ray, cross line, regression trend, flat top/bottom, disjoint channel, pitchfork
  (standard, Schiff, modified Schiff, inside), pitchfan, fib channel, fib time zone, trend-based fib
  time, fib wedge, Gann box, Gann square (fixed and free), Gann fan, fib speed fan, fib speed arcs,
  fib circles, fib spiral, highlighter, rectangle, ellipse, curve, double curve, polyline, triangle,
  rotated rectangle, arc, note, anchored note, signpost, callout, comment, price note, arrow marks
  left/right, flag, icon (40 symbols), Elliott triangle, cyclic lines, time cycles, sine line,
  forecast, date and price range, bars pattern, ghost feed, sector.
- Drawing API for every tool, new and existing: `listDrawingTools()`, `getDrawingPropsSchema(type)`,
  `createDrawing(type, points, props?)`, `getDrawing(id)`, `listDrawings()`, `setDrawingProps(id,
  patch)`, `setDrawingPoints` / `getDrawingPoints`, `removeAllDrawings`, `cloneDrawing`, z-order,
  `lockAllDrawings`, `hideAllDrawings`, `selectDrawing` / `deselectDrawing`,
  `setStayInDrawingMode`, `setDrawingMagnet('off' | 'weak' | 'strong')`,
  `setDefaultDrawingProps(type, props)` / `getDefaultDrawingProps(type)`, and
  `addDrawingListener(event, cb)` for create / remove / move / points / props / lock / hide / order /
  select / deselect / click / dblclick / contextmenu (undo and redo included).
- Drawing tool icons: `getDrawingToolIcon(id, { size })`, `listDrawingToolIcons()` (147 SVG icons).
- Shift constrains placement and handle drags per tool (square, circle, 45°).
- Touch placement on web: arming shows the aim cursor, a drag moves it, a tap places the point.
  A tap selects a drawing; only a selected drawing's body or handles move.
- `addChartListener('click' | 'dblclick' | 'contextmenu' | 'crosshair', cb)` with time, price,
  pane, bar and the drawing under the pointer.
- Object tree: `getObjectTree()`, `setObjectVisible`, `setObjectLocked`, `removeObject`,
  `selectObject`, `moveObjectZ`, `addObjectTreeListener`.
- Snapshots: `takeSnapshot(options)` (header, watermark, background, legend, drawings,
  indicators, trading lines, crosshair), `snapshotToBlob`, `downloadSnapshot`, `copySnapshot`,
  `openSnapshot`, `uploadSnapshot`, on the chart and on Orderbook, DOM Ladder and Tick Stream;
  `composeSnapshots`. Trading lines are left out unless `tradingLines: true`.
- Datafeed: `createDatafeedController(chart, datafeed, options)` with `resolveSymbol` /
  `getBars` / `subscribeBars`, history loaded on scroll-left, symbol info (precision, time zone,
  session), realtime updates and resync after a hidden tab.
- Save and load: `saveChartState()` / `loadChartState(state)`, `onChartStateChange(cb)`, indicator,
  drawing and chart templates, `createLocalStorageStore(prefix)`.
- Trading lines on the main chart: `createOrderLine`, `createPositionLine`, `createExecution`,
  `setOrderLines`, with drag to modify, cancel, close / reverse / TP-SL and live P&L.
- Classic indicators (27): SMA, EMA, WMA, HMA, VWMA, MA Ribbon, MA Cross, Bollinger Bands, %B,
  Bandwidth, Keltner, Donchian, Ichimoku, Parabolic SAR, Supertrend, VWAP (session to anchored, with
  bands), MACD, Stochastic, Stoch RSI, CCI, Williams %R, MFI, Momentum, ROC, ATR, ADX/DMI, OBV.
  `addBuiltinIndicator(type, params)`, `setBuiltinIndicatorParams`, `getBuiltinIndicatorValues`,
  `listBuiltinIndicatorTypes`, templates.
- Price and time scales: `setPriceFormatter`, `setVolumeFormatter`, `setTimeFormatter`,
  `setPriceFormat`, `setPriceScaleMargins`, `setPriceRange`, `setVisibleRange(from, to, { priceLow,
  priceHigh })`, `setPriceScaleInverted`, `setPriceScaleSide`, indexed scale, `setRightOffset`,
  `setBarSpacing`, `setMinBarSpacing`, `setTimeScrollLocked`, `setFixedEdges`,
  `setSeriesPriceScale`.
- Sessions: `setSessions`, `setSessionIntervals`, `setTimezone` (time labels use each bar's own
  offset across daylight-saving changes), session breaks, out-of-session shading and hiding.
- On-chart watermark: `setWatermark({ text, image, position, ... })`.
- Order flow: Session Volume Profile, CVD Profile, statistics table on candle charts, bar replay
  (`startReplay`, `replayStep`, `replayPlay`, `replayStop`), `pushTrades`.
- Orderbook and DOM: book delta mode, imbalance with a book read, quantity units
  (`setQtyUnits`), Time & Sales print merging and large-print filter.
- `createBookFeed()`: one order book from a snapshot plus level updates, with gap detection, feeding
  Orderbook, DOM Ladder and Tick Stream.
- Marks: bar marks and time-scale marks with click events and hover cards. Data window:
  `getDataWindow`, `onDataWindowChange`. Legend: `setLegendOptions`, `getLegendData`.
  Multi-chart sync: `createChartSync({ crosshair, timeRange, symbol, interval })`.

### Changed

- Price-axis labels under a tag (last price, crosshair, alerts, sub-pane tags) are hidden instead
  of drawn underneath it.
- New horizontal lines span the whole pane. Saved horizontal lines still load as before.
- Chart-pattern labels sit outside each vertex, with ratio labels at the leg midpoints.
- The vertical grid follows the time-axis labels in every time zone.

### Improved

- Undo skips the empty step a cancelled placement leaves.
- Drawing props and points read back exactly (no float rounding).
- The time axis shows the date label at midnight.


---

## 2.4.1 — Grace period per key

- A paid key can carry its own grace period. Annual keys get 30 days after expiry; monthly keys keep
  7 days. Keys issued before this release keep 7 days; ask support for a reissued annual key.
- LICENSE §6 states the grace periods and applies the renewal price within the grace period.
- Docs: the panel worker needs `chart_engine.js` and `chart_engine_bg.wasm` next to `panelWorker.js`
  (copying the worker alone made it fall back to the main thread).

---

## 2.4.0 — Options GEX engines, DOM click trading

### Added

- Three options engines (Enterprise), each on its own canvas: `createOptionsGexHeatmapView`
  (strike × time), `createGammaCurveView` (net gamma re-priced across spot) and
  `createOptionsSurfaceView` (strike × expiry: IV, skew, delta, OI, GEX, vanna, charm, premium).
- Options GEX on the chart (Enterprise): levels and a per-strike profile (`enableOptionsGex`,
  `setOptionsGexProfile`, `setOptionsGexAggregates`, `setOptionsGexLevels` and related) and a GEX
  heatmap behind the candles (`enableOptionsGexHeatmap`, `pushOptionsGexHeatmapColumn`).
- DOM Ladder click trading: `setTradeArmed`, `onTrade` (`place`, `move`, `cancel` intents),
  `setWorkingOrders`, `setTradePosition`, `setTradeTick`. The ladder reports intents; your code
  sends the orders.
- DOM Ladder columns and pointer: `setColumns`, `setColumnPreset`, `getColumns`,
  `setVolProfileMode`, `setShowFlash`, `setTape`, `scrollBy`, `resetBook`, `priceAt`, `onHover`,
  `onClick`.
- Orderbook · Depth Profile: `onHoverPrice`, `onClickPrice`, `onRangeUpdate` / `clearRange` (price
  range readout with resting size inside it), a delta column (`setDeltaFlat`, `setShowDelta`),
  `setShowHeatmap`, `setBarIntensity`, `setTextSize`, `setThemePalette` and `captureFrame`.
- LICENSE: payment terms (one-time payment per period, no automatic renewal, reminders, renewal
  price).
- Custom indicators: drawing in the indicator's own pane (`auxPaneSeriesLine`, `auxPaneBand`,
  `auxPaneHline`, `auxPaneBox`, `auxPaneLine`, `auxPaneLabel`, `auxPaneLabelXY`, `setAuxPaneYRange`,
  `setAuxPaneName`, with `this.paneId` in `render`), `seriesDashedLine`, `seriesCandles`, `markerUp`,
  `markerDown`, `shape`, `polylineWorld`, `visibleBars`, typed `box` / `label` options, the
  `calcOnEveryTick` option and `setIndicatorCalcOnEveryTick`.

### Improved

- Custom indicator colors accept the short `#rgb` / `#rgba` form.
- Types: a custom indicator's `compute` receives plain number arrays, not `Float64Array`s.

### Changed

- The options GEX overlay needs an Enterprise key. It was reachable but undocumented before.

---

## 2.3.1 — README: desktop and mobile apps

- README states how the package runs in apps: Electron or Tauri on the desktop, a web view
  (Capacitor, Cordova, React Native WebView) on mobile. There is no native iOS, Android or desktop
  SDK; the earlier "Native desktop" section is removed. No code changes.

---

## 2.3.0 — Price scales, locale, Volume Heatmap, multi-chart API

### Added

- Logarithmic and percent price scales: `setPriceScale('linear' | 'log' | 'percent')`,
  `getPriceScale()`. Candles, the orderbook heatmap, footprint cells and drawings follow the scale.
- Label locale: `setLocale({ months, weekdays, decimalSeparator, groupSeparator })` for the time
  axis, the crosshair labels, the price axis and the last-price tag.
- Visible range: `getVisibleRange()`, `setVisibleRange(from, to)`, `onVisibleRangeChange(cb)`.
- Volume Heatmap indicator (Professional): `enableVolumeHeatmap()`, `setVolumeHeatmapData()` and
  its settings.
- Footprint statistics table: `footprintSetClusterEnabled`, `footprintSetClusterRows`,
  `footprintSetClusterHeight` / `footprintGetClusterHeight`, `footprintSetStatsNegColor`.
- `fontUrl` option for the panel engines in worker mode, to load IBM Plex Mono from your own host
  (or `''` for no font). With it the library makes no request outside your domain.

### Now documented

These existed and are now part of the declared API: crosshair sync (`setCrosshairSyncHandler`,
`setCrosshairAtWorldX`, `hideCrosshairExternal`, `addCrosshairListener`), panes (`getPaneOrder`,
`setPaneOrder`, `togglePaneMaximized`, `maximizedPane`, `getPaneHeights`, `applyPaneHeights`,
`paneRects`, `onPaneLayoutChange`), compare series (`setCompareSeries` and related), the
liquidation heatmap's core methods, `setHeatmapWalls` and `setHeatmapPrefetchRange`.

### Changed

- The package exports only the declared API. Undeclared app modules (market-by-order engine, live
  ingest stream, tick history codec, script runtime) stay out of the package; nothing declared is
  removed.
- Footprint statistics cells stop at the price axis instead of running under the row labels.

---

## 2.2.3 — README image

- README image replaced with a screenshot of the Tape Delta terminal. No code changes.

---

## 2.2.2 — Orderbook and DOM Ladder input formats

### Improved

- DOM Ladder `pushBook` takes flat `[price, qty, …]` arrays, `number[]`, `Float64Array` and
  `[price, qty]` pairs, in worker mode (the default) and on the main thread.
- Orderbook `setSignalWalls` and `setSignalGaps` accept `[[price, qty], …]` pairs and flat arrays.

### Changed

- README screenshots are now rendered by the library from live market data.

---

## 2.2.1 — README screenshots

- README screenshots replaced with current tick heatmap captures. No code changes.

---

## 2.2.0 — Complete types, license handling, setup improvements

### Added

- RSI computes from the candles: Wilder's RSI with an EMA 9 and a WMA 45
  overlay, overbought / oversold zones at 80–90 and 10–20. `enableRsi()`
  needs no supplied state. Settings: `setRsiPeriod`, `setRsiShowWma`,
  `setRsiShowEma`, `setRsiLineColor`, `setRsiLineWidth`.
- Custom indicators (`addIndicator`) are included in the Professional plan.
- Desktop and mobile license keys (`platform: 'desktop'` / `'mobile'`).
  `chart.license` reports `platform`, `grace`, `graceEndsAt`, `warning`.

### Removed from the supported API

- Pullback Signals (`enableMrdPullback`, `setMrdPullbackStateJson` and related
  methods) and the RSI state methods (`setRsiStateJson`, `applyRsiTickJson`,
  `clearRsiState`, `isRsiStateDriven`). They are not declared in `index.d.ts`
  and may change or disappear in any release.

### Changed

- `createChartBridge` resolves whatever the license. An invalid
  key shows a notice on the canvas and logs one warning; read
  `chart.license` for the state. Code that caught the rejection to detect an
  expired trial should check `chart.license.expired` instead.
- An expired paid key keeps every plan feature for 7 days, with a "Renew
  license" badge, then runs the free tier with a "License expired" badge. A trial still ends
  on its expiry date.
- Keys issued from 2026-12-05 are bound to a platform: a web key does not
  run inside a desktop or mobile app (Electron, Tauri, Capacitor, Cordova,
  React Native, `file://`), and a desktop or mobile key does not run on a
  website. Both show "License invalid" with the reason in the console. Keys
  issued earlier keep working as in 2.1 until they expire; renewals are issued
  per platform at no extra cost.
- A `licenseKey` that is not a signed key (for example `'trial'` or a
  placeholder) now runs the free tier with a console notice. Trial keys are signed keys issued
  by Tape Delta.
- The library writes no cookies, `localStorage` or IndexedDB entries (the local trial
  timer is retired).

### Improved

- Candles loaded with `setKlines` before `setCandleInterval` take their
  interval from the timestamps until `setCandleInterval` is called.
- `addMarker` returns the marker id that `removeMarker` and `selectMarker`
  take.
- `setCrosshairStyle` accepts `'dashed'`, `'solid'` and `'dotted'` as well as
  `0`, `1`, `2`.
- Color setters accept three-digit hex (`#fff`).
- License expiry is read from `exp` as well as `e`, matching the engine.
- The package contains every worker file the bundle loads.
- When a bundler serves HTML instead of the engine file, the error names the
  setting to change (Vite `optimizeDeps.exclude`), and the non-streaming
  fallback loads the engine file from the package path.

### Types and documentation

- `index.d.ts` declares the complete supported API and is checked against the
  bundle on every release. Declarations completed since 2.1.0:
  - `setKlines(timestamps, open, high, low, close, volume)` takes six arrays.
  - `setHeatmap(matrix, rows, cols, xStart, xStep, yStart, yStep)`; the
    matrix is row-major with row 0 at the lowest price.
  - `enableVolume()` and `enableRsi()` take no arguments; each indicator has
    `disableX()` and `isXEnabled()`.
  - `enableHeatmap` is removed from the declarations.
  - Custom indicator ids are numbers.
  TypeScript code written against the 2.1.0 declarations may need these
  updates; runtime behavior of those methods is unchanged.
- Methods not declared in `index.d.ts` are internal.
- `hasPremiumCompute` is not part of the API.
- Documentation rewritten against the shipped API, with an API reference
  generated from `index.d.ts`:
  https://tapedelta.com/docs/charting-library/api-reference

---

## 2.1.0 — GPU heatmap performance

### Performance

- The heatmap depth field now rasterises into price BUCKETS sized to the
  zoom instead of one row per price level. Zoomed out, many ticks share a
  texel and a bucket is at most one pixel tall, so frame cost tracks the
  pane rather than the depth of the book. The field is bounded by a
  total-cell ceiling instead of by the level count, so memory stays flat
  however deep the book goes.
- Buckets fold by MAX, so a wall keeps its magnitude at every zoom level.
- Vertical smoothing is a Gaussian-weighted MAX dilate with a radius of
  ceil(3 sigma), capped at 64 rows. Sigma is derived from how many price
  levels a pixel row has to represent — i.e. from the zoom — rather than
  from texel height, which is always at most a pixel now and so says
  nothing about how much detail is still resolvable.
- The colour-window cut-off is picked from a log-binned histogram of the
  frame instead of a fixed bound.

### Added

- Candles on the tick heatmap — K-line or a per-candle volume / delta
  profile drawn as a footprint column, built from the recorded tape:
  `set_kl_enabled`, `set_kl_tf_ms`, `set_kl_style`, `set_kl_body_px`,
  `set_kl_col_px`, `set_kl_show_values`, `set_kl_text_size`, and the
  `set_kl_*_color` setters.
- Tick history encode + replay: `createTickHistoryEncoder()`,
  `TH_KEYFRAME_MS`.
- Live L2 + tape ingest stream: `openIngestStream()`, `ingestSupported()`,
  `setIngestRowBudget()`, `setIngestKeepBookHidden()`.
- A BBO track on the tick heatmap.

### Notes

- `index.d.ts` does not declare the new entry points yet — they are
  callable but untyped.
- RSI and Pullback Signals still render a state you supply; see 2.0.0.

---

## 2.0.0 — Performance & architecture

### Performance

- Indicator pipeline reworked around a columnar state model: series are
  installed as parallel typed arrays instead of being rebuilt per bar, and
  the live bar updates one slot per series rather than re-deriving the
  window. Lower per-bar work on fast feeds and on multi-chart layouts.
- Bar alignment is a single linear pass with no per-bar allocation.

### BREAKING — RSI and Pullback Signals now need a supplied state

`enableRsi()` and the Pullback Signals overlay RENDER a state you supply
instead of computing from candles in this package:

```js
chart.setRsiStateJson(json)            // from your own backend
chart.setMrdPullbackStateJson(json)
chart.isRsiStateDriven()               // → true once installed
chart.hasPremiumCompute()              // → false in this build
```

Enabling either without a state logs a one-off console warning and draws
an empty pane — it does not throw. Every other indicator (CVD, VRVP, TPO,
Open Interest, EMA Structure, Smart Ranges, VPIN, Funding Rate, the
footprint modes, the orderbook/liquidation heatmaps and the DOM ladder) is
unchanged and still computes locally.

If you need RSI / Pullback computed in-process, stay on `1.6.x` or contact
us about a licensed build.

### Added

- `setRsiStateJson` / `setMrdPullbackStateJson` — install a computed frame
  (columnar series + signal objects, aligned onto your bars by timestamp).
- `applyRsiTickJson` / `applyMrdPullbackTickJson` — update the forming
  bar's series without re-sending a frame.
- `clearRsiState` / `clearMrdPullbackState`, `isRsiStateDriven` /
  `isMrdPullbackStateDriven`, `hasPremiumCompute`.

---

## 1.6.1 — Maintenance

### Updates

- License verification now supports keyed signing (`kid`), so signing keys
  can be rotated without a lockstep engine release. Keys issued previously
  carry no `kid` and continue to verify exactly as before — no action needed.

---

## 1.6.2 — Performance update

### Updates

- Engine startup and internal refinements for a snappier load.

---

## 1.6.0 — Performance update

### Updates

- Leaner indicator core: calculation and drawing paths were separated, so
  recalculation on symbol and timeframe switches does less work per pass.

---

## 1.5.5 — Update

### Updates

- Maintenance release: updated repository and homepage links to the
  `tapedelta` GitHub organization. No API or engine changes.

---

## 1.5.4 — Update

### Updates

- Orderbook-heatmap signal rendering improvements and minor engine
  refinements for steadier real-time updates.

---

## 1.5.3 — Performance update

### Updates

- Further interaction and rendering refinements for a snappier feel across
  desktop and touch devices, with smoother handling of layered overlays and
  sub-panel sizing.

---

## 1.5.2 — Performance update

### Updates

- Lower-latency cursor and crosshair tracking with smoother panning and
  interaction, especially on busy charts with many overlays. General
  rendering pipeline tuning for a more responsive feel.

---

## 1.4.6 — Docs

### Updates

- Corrected the documentation links in the README to point at the
  Charting Library docs section.

---

## 1.4.5 — Performance update

### Updates

- GPU-accelerated heatmap rendering (WebGL2): the orderbook heatmap now
  draws on the GPU, so panning and history loading stay smooth with far
  lower CPU and battery usage on dense, high-resolution heatmaps —
  noticeably cooler and snappier on mobile devices.

---

## 1.4.4 — Docs

### Updates

- README now links to the live in-browser demos at
  [tapedelta.com/examples](https://tapedelta.com/examples).

---

## 1.4.3 — Performance update

### Updates

- Smoother indicator loading: chart interaction (pan / zoom) now stays
  responsive while indicator datasets are ingested, with heavy data
  updates scheduled to keep the main thread free for input.

---

## 1.4.2 — Performance update

### Updates

- Further heatmap rendering optimizations: smoother chart interaction
  (pan / zoom) during extended sessions and lower steady-state memory
  use under continuous streaming.

---

## 1.4.1 — Stability & performance update

### Updates

- Rendering-engine refinements for long-running sessions: more reliable
  chart viewport interaction and tighter memory bounds on the heatmap
  pipeline.

---

## 1.4.0 — Perpetual free tier + options GEX views

### Free tier

- The library now runs **without a license key** on a perpetual free
  tier: candlestick + volume rendering and five basic drawing tools
  (trendline, horizontal/vertical line, ray, rectangle), single domain,
  no expiry. A small brand mark links back to the docs.
- Paid indicators, the depth/DOM/tick microstructure engines, and the
  advanced drawing set remain license-gated (see 1.3.0). Gating is
  enforced inside the WASM engine, not in JS.

### New

- `createOptionsSurfaceView` — options GEX surface (3D-style) view.
- `createOptionsGexHeatmapView` — options GEX strike/expiry heatmap.

### Improved

- A briefly unavailable license token runs the free tier, so the chart keeps
  drawing.

---

## 1.3.0 — License gating for the standalone microstructure engines

The standalone `createOrderbookBridge` (orderbook depth panel),
`createDomLadderBridge` (DOM ladder), and `createTickBridge` (tick
heatmap) factories now enforce the license. They were previously
ungated — any plan could render them. Each is now **Enterprise-tier**.

### Behaviour

- Pass your license via `licenseKey` (or `key`) to these factories.
- Without a covering license the panel hard-blocks: it paints a single
  "Enterprise license required" notice and draws nothing else.
- The 30-day trial still unlocks them for evaluation.

### Notes

- The main `createChartBridge` and all candle/indicator features are
  unchanged.
- No action needed for existing Enterprise integrations — already covered.

---

## 1.2.0 — Plan tiers re-aligned to the engine (data feed is yours)

The library sells the **rendering engine**, not market data — you wire
your own OHLCV / orderbook / trade feed and the engine draws it. Plan
tiers now reflect that.

### Feature ladder

- **Standard** — Candlestick, Volume, RSI, RSI Pullback, EMA Structure,
  Gaussian VWAP Cloud, basic drawing tools. 1 domain.
- **Professional** — everything in Standard plus the full microstructure
  suite (Orderbook Heatmap, Footprint, CVD, Open Interest, Funding Rate,
  Large Trades, VPIN, Stops & Icebergs, Liquidation Heatmap, VRVP, TPO,
  Smart Ranges) and all drawing tools. 3 domains, web + mobile.
- **Enterprise** — everything in Professional plus the Custom Indicators
  (DeltaDSL) plugin engine, white-label, unlimited domains/seats.

### Notes

- Existing Professional licenses keep the full microstructure suite —
  no change for current customers.
- Forex Signals is a hosted signal product and is not part of the
  library SKU.

---

## 1.1.1 — License handling update

License checks updated. The public API is unchanged and existing keys keep working.

- A chart created without a license key shows an "Activate license →" badge until a valid key is set.
- The badge texts ("Trial: Nd left →", "License expired →", …) are unchanged.

No code changes required.

---

## 1.0.0 — Security release (breaking change)

> **All `0.x` versions are deprecated and contain a critical license-validation flaw. Please upgrade.**

### Why this release exists

Keys for `0.x` could be created by anyone who had the package. `1.0.0` uses a new key format that
only we can issue. A `0.x` key does not work with `1.0.0`: email us for a free replacement (same
plan, same expiry).

### Breaking changes

- **Removed export `generateLicenseKey`.**
 Keys are issued by us. Remove any call to `generateLicenseKey(...)`.

- **`createChartBridge(canvas, opts)` is fully asynchronous.**
 No change is needed in code that already used `await createChartBridge(...)`.

- **`chart.setLicenseKey(token)` is now async.**
 It returns a `Promise<{ valid, plan, … }>`. Callers must `await` it.

- **License key format changed.** Old keys looked like
 `eyJwIjoiZW50ZXJwcmlzZSIs…` (one base64 segment).
 New keys have three parts separated by dots. Any code that pattern-matches
 the old format (e.g. for storage) needs updating.

- **Browser requirement.** Chrome 114+, Firefox 130+, Safari 17+, Edge 114+.

### Non-breaking changes

- Trial mode (`licenseKey: 'trial'` or omitted) still works: 14 days, with a badge.
- All chart APIs (`setKlines`, `enableVolume`, `start`, drawings, footprint,
 heatmap, custom indicators) are byte-identical to `0.2.20`.

### Action for existing customers

1. `npm uninstall kline-orderbook-chart`
2. `npm install kline-orderbook-chart@1.0.0`
3. Email <support@tapedelta.com> with your previous license key for
 a free replacement key (same plan, same expiry).
4. Update any `generateLicenseKey` calls — there should be none in
 production code; they were only ever used during evaluation.
5. If you call `chart.setLicenseKey(...)`, add `await`.

### Security advisory

`0.x` versions are deprecated. Upgrade to a current version.

---

## 0.2.x

Frozen. No further releases. See `1.0.0` security advisory above for the
reason. Existing source-available demos in this repo continue to work in
trial mode.
