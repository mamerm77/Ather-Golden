// swift-tools-version:5.9
// Quran Tayiba — native iOS (SwiftUI). Original branding; no copied assets.
// NOTE: Swift Package builds the app *library* target for syntax/CI checks.
// The shippable app + WidgetKit extension + Watch app are generated with
// XcodeGen from project.yml (run `xcodegen generate` on macOS, then open
// AtharGolden.xcodeproj). Widgets/ and Watch/ are separate targets there
// and intentionally not part of this package's iOS library target.
import PackageDescription

let package = Package(
    name: "AtharGolden",
    platforms: [.iOS(.v16)],
    products: [.library(name: "AtharGolden", targets: ["AtharGolden"])],
    targets: [
        .target(name: "AtharGolden", path: "AtharGolden", exclude: ["Info.plist", "AtharGolden.entitlements", "Resources"]),
        .testTarget(name: "AtharGoldenTests", dependencies: ["AtharGolden"], path: "Tests"),
    ]
)
