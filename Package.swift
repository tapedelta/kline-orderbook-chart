// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.9.1 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.9.1/KlineOrderbookChart.xcframework.zip",
            checksum: "12f39b15de01e5771e25aa8d1e9705a838bfe00450174e1f51d90b00774c1ac1"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.9.1/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "1bda63335c2b99a068c8d874893344d3fa1228cc848bee1245cba78c0fe25197"
        ),
    ]
)
