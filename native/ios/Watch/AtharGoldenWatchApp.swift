import SwiftUI

/// watchOS companion (separate XcodeGen target): next prayer, Qibla bearing,
/// tasbih with Digital Crown, daily ayah. Syncs via WatchConnectivity /
/// App Group; complication uses WidgetKit accessory families.
/// NOTE: placeholder target source — build/sign on macOS with Xcode.
@main
struct AtharGoldenWatchApp: App {
    var body: some Scene {
        WindowGroup { WatchRootView() }
    }
}

struct WatchRootView: View {
    @State private var count = 0
    var body: some View {
        TabView {
            VStack(spacing: 6) {
                Image(systemName: "moon.stars.fill").foregroundColor(.yellow)
                Text("Maghrib").font(.headline)
                Text("18:04").font(.title3.bold()).foregroundColor(.green)
                Text("Qibla 258°").font(.caption).foregroundColor(.secondary)
            }
            VStack(spacing: 8) {
                Text("أَسْتَغْفِرُ اللَّهَ").font(.headline)
                Text("\(count)").font(.system(size: 40, weight: .bold, design: .rounded))
                Button("Count") { count += 1 }
                Button("Reset") { count = 0 }.font(.caption)
            }
            VStack(spacing: 6) {
                Text("Daily ayah").font(.caption).foregroundColor(.secondary)
                Text("Ar-Ra'd 13:28").font(.headline)
                Text("In the remembrance of Allah do hearts find rest.")
                    .font(.caption).multilineTextAlignment(.center)
            }
        }
    }
}
