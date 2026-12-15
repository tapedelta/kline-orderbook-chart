// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.5.14 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.5.14/KlineOrderbookChart.xcframework.zip",
            checksum: "f982eaba749d838105a70af5be092346e57ad272c0d01d225855c31be8b428ae"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.5.14/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "a49e539a7a6240f3767f7f02669eed1ac5578ce640e068bf92dbeb93c5e7629d"
        ),
    ]
)
