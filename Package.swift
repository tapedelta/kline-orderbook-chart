// swift-tools-version:5.9
// iOS SDK of kline-orderbook-chart 2.7.0 (Enterprise license). Docs: https://tapedelta.io/docs/charting-library/ios-sdk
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
            url: "https://tapedelta.io/sdk/ios/2.7.0/KlineOrderbookChart.xcframework.zip",
            checksum: "c84221aacbc0badfab63738193c20eff288cd3da9e8c8dad4c418b0ba32fbad6"
        ),
        .binaryTarget(
            name: "KlineOrderbookChartEngine",
            url: "https://tapedelta.io/sdk/ios/2.7.0/KlineOrderbookChartEngine.xcframework.zip",
            checksum: "321d2f79b266396bcc1ae4e80ff448f79ce55ac95af5b4ce50f32b0f840c6b5d"
        ),
    ]
)
