// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.5.17 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
import PackageDescription

let package = Package(
    name: "KlineOrderbookChart",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "KlineOrderbookChart", targets: ["KlineOrderbookChart", "KlineOrderbookChartEngine"]),
    ],
    targets: [
        .binaryTarget(
            name: "KlineOrderbookChart",
            url: "https://tapedelta.io/sdk/ios/2.5.17/KlineOrderbookChart.xcframework.zip",
            checksum: "7cf99b1bee4f01bb5754fbc713154d5ccd5b823b6a6a8873049fceb122aaebb3"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.5.17/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "caec546c36194a0194acfc7b7ed514fccfa611d380764456cc4a5789881d4e50"
        ),
    ]
)
