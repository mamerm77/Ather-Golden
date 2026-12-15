import SwiftUI

/// watchOS companion (separate XcodeGen target). PLACEHOLDER:
/// WatchConnectivity/App Group sync is not built yet, so prayer
/// and ayah values below are labelled sample in the UI itself —
/// never presented as live. Tasbih counting works locally.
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
                Text("Next prayer").font(.headline)
                Text("Sample — watch sync not connected yet")
                    .font(.caption).foregroundColor(.secondary)
                    .multilineTextAlignment(.center)
            }
            VStack(spacing: 8) {
                Text("أَسْتَغْفِرُ اللَّهَ").font(.headline)
                Text("\(count)").font(.system(size: 40, weight: .bold, design: .rounded))
                Button("Count") { count += 1 }
                Button("Reset") { count = 0 }.font(.caption)
            }
            VStack(spacing: 6) {
                Text("Daily ayah").font(.caption).foregroundColor(.secondary)
                Text("Sample — opens in the iPhone app until watch sync ships.")
                    .font(.caption).multilineTextAlignment(.center)
            }
        }
    }
}
