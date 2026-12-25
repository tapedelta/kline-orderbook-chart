// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.9.0 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.9.0/KlineOrderbookChart.xcframework.zip",
            checksum: "5c4acf59ca56bbd4f4651f733b1eeca7e38fbbf0af3440a4ecb4632349dac834"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.9.0/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "d4db58b0d319cfcc9ef08f9594c6c44feb0c78ed3b87c0a1c14c4dd712d20ab5"
        ),
    ]
)
