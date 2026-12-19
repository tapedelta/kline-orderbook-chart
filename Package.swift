// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.6.0 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.6.0/KlineOrderbookChart.xcframework.zip",
            checksum: "a11eeda38ea2dfe56e2d8237868878f7d16d4033887a0a1bbc1c0c026e532682"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.6.0/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "64d2001afb3b5fbc4a21d4247784b499cd90814063752d532d59eb61f58703f5"
        ),
    ]
)
