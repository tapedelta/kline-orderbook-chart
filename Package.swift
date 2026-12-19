// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.5.18 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.5.18/KlineOrderbookChart.xcframework.zip",
            checksum: "93c4e587e71cd74cd3c83e783e2378549c78a7db2a97252cc6da43f0dc4a96b1"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.5.18/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "6105a90cf1983c7495d5c72a7671e89df7e6c02a725fb9b6566cc9929849459a"
        ),
    ]
)
