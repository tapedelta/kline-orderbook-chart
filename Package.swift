// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.5.15 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.5.15/KlineOrderbookChart.xcframework.zip",
            checksum: "dc5b339926a132f9ec1c6b53267bcd3d765e3d5aa2c4f4a4c9a1d75a7bb107fc"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.5.15/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "4fe8266e39c3d769ffa04fb01c022889dd51295b6bfd2b228b2f68b0dc38c293"
        ),
    ]
)
