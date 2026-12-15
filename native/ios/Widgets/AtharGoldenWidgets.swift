import WidgetKit
import SwiftUI

/// WidgetKit extension (separate XcodeGen target).
/// Widgets: next prayer, daily ayah, wird, favourite-ayah rotation,
/// Hijri date. Live Activities (prayer countdown / istighfar) use
/// ActivityKit — add the activity attributes target when signing is set.
/// Data flows via App Group UserDefaults (group.com.athargolden.app);
/// the app writes prayerDay/dailyAyah there on refresh.
struct PrayerEntry: TimelineEntry {
    let date: Date
    let nextPrayer: String
    let nextTime: String
    let hijri: String
    let dailyAyahRef: String
}

struct PrayerProvider: TimelineProvider {
    func placeholder(in context: Context) -> PrayerEntry {
        PrayerEntry(date: Date(), nextPrayer: "Next prayer",
                    nextTime: "—", hijri: "—",
                    dailyAyahRef: "Daily ayah")
    }
    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) {
        completion(load())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        let entry = load()
        let next = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date()
        completion(Timeline(entries: [entry], policy: .after(next)))
    }
    private func load() -> PrayerEntry {
        let defaults = UserDefaults(suiteName: "group.com.athargolden.app")
        return PrayerEntry(
            date: Date(),
            nextPrayer: defaults?.string(forKey: "widget.nextPrayer") ?? "Open the app",
            nextTime: defaults?.string(forKey: "widget.nextTime") ?? "—",
            hijri: defaults?.string(forKey: "widget.hijri") ?? "—",
            dailyAyahRef: defaults?.string(forKey: "widget.dailyAyahRef") ?? "Daily ayah")
    }
}

struct PrayerWidgetView: View {
    var entry: PrayerEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Label("Quran Tayiba", systemImage: "moon.stars.fill")
                .font(.caption.bold()).foregroundColor(Color(hex: "#755C08"))
            Text(entry.nextPrayer).font(.title2.bold())
            Text(entry.nextTime).font(.headline).foregroundColor(Color(hex: "#0E7A4A"))
            Text(entry.hijri).font(.caption2).foregroundColor(.secondary)
            Text(entry.dailyAyahRef).font(.caption2).foregroundColor(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding().background(Color(hex: "#FBF3DC"))
    }
}

struct PrayerWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "AtharGoldenPrayer", provider: PrayerProvider()) { entry in
            PrayerWidgetView(entry: entry)
        }
        .configurationDisplayName("Next prayer")
        .description("Next prayer, Hijri date and daily ayah.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryCircular])
    }
}

@main
struct AtharGoldenWidgetBundle: WidgetBundle {
    var body: some Widget { PrayerWidget() }
}

/// Local hex helper (extension cannot import the app target).
extension Color {
    init(hex: String) {
        let s = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        var v: UInt64 = 0
        Scanner(string: s).scanHexInt64(&v)
        self.init(red: Double((v >> 16) & 0xFF) / 255,
                  green: Double((v >> 8) & 0xFF) / 255,
                  blue: Double(v & 0xFF) / 255)
    }
}
