// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.8.0 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.8.0/KlineOrderbookChart.xcframework.zip",
            checksum: "6a4d8178dbd671cf7a1ef1725d5c1b2c5fb2e14f855e7bd9472c90163771fe31"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.8.0/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "962a0304d9340a8331cc84862e2b49a5f2592f2ba707013a99fb22bac4c28601"
        ),
    ]
)
