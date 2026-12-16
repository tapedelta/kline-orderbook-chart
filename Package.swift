// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.5.16 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.5.16/KlineOrderbookChart.xcframework.zip",
            checksum: "7beefdbebbaa0108eded75b22f21e5cdba9d6eea72261533b578df4718ad3025"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.5.16/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "c8ae5e9d74bd62e6c52a0b43774a013b4a6aebbe366f3ea99ce07adad88e43a3"
        ),
    ]
)
