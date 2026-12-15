import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

// MARK: - Shared helpers for the enhancement batch
//
// Reader khatmah/clock overlays, athkar favourites, progress
// levels, credits/contact/follow, and weekly statistics. Every
// control here is persisted on-device or honestly labelled
// planned; nothing is faked, and no streaks or leaderboards.

/// Notification preference keys, shared by Settings (the "N on"
/// count) and the Notifications screen so defaults never drift.
/// Prayer alerts use the existing `store.notificationsOn` master.
public enum GoldenNotifyKey {
    public static let adhkar = "ag.golden.notifyAdhkar"          // default on
    public static let dhikr = "ag.golden.notifyDhikr"            // default on
    public static let wird = "ag.golden.notifyWird"              // daily khatmah, default on
    public static let longSinceRecited = "ag.golden.notifyLongSinceRecited" // default on
    public static let weeklySummary = "ag.golden.notifyWeeklySummary"       // default on
    public static let hadith = "ag.golden.notifyHadith"          // default on
    public static let jumuah = "ag.golden.notifyJumuah"          // default on
    public static let islamicEvents = "ag.golden.notifyIslamicEvents"       // default on
    public static let monThuFasting = "ag.golden.notifyMonThuFasting"       // default OFF
    public static let whiteDaysFasting = "ag.golden.notifyWhiteDaysFasting" // default OFF
}

/// A persisted [String] kept in one @AppStorage string (JSON),
/// used for athkar favourites and suggested-book save/dismiss.
public enum GoldenStringList {
    public static func decode(_ raw: String) -> [String] {
        guard let data = raw.data(using: .utf8),
              let list = try? JSONDecoder().decode([String].self, from: data)
        else { return [] }
        return list
    }
    public static func encode(_ list: [String]) -> String {
        guard let data = try? JSONEncoder().encode(list),
              let raw = String(data: data, encoding: .utf8)
        else { return "[]" }
        return raw
    }
    public static func toggled(_ raw: String, _ value: String) -> String {
        var list = decode(raw)
        if let i = list.firstIndex(of: value) { list.remove(at: i) }
        else { list.append(value) }
        return encode(list)
    }
}

/// Golden search field, matching the recorded search screen.
public struct GoldenSearchField: View {
    @Environment(\.agTokens) private var t
    @Binding public var query: String
    public let placeholder: String
    public init(query: Binding<String>, placeholder: String) {
        _query = query; self.placeholder = placeholder
    }
    public var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass").foregroundColor(t.primaryColor)
            TextField(placeholder, text: $query)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.search)
            if !query.isEmpty {
                Button { query = "" } label: {
                    Image(systemName: "xmark.circle.fill")
                        .foregroundColor(t.mutedColor)
                }
                .accessibilityLabel("Clear search")
            }
        }
        .padding(.horizontal, 16).frame(height: 54)
        .background(t.cardColor).clipShape(Capsule())
        .overlay(Capsule().stroke(t.borderColor, lineWidth: 1))
        .shadow(color: .black.opacity(0.05), radius: 8, y: 2)
    }
}

// MARK: - Athkar favourites (starred dhikr)

/// Favourites are keyed by content (Arabic + source), never by
/// DhikrItem.id — the bundled sets mint fresh UUIDs each launch.
public enum GoldenAthkarFavourites {
    public static let storageKey = "ag.golden.athkarFavourites"
    public static func key(for item: DhikrItem) -> String {
        item.arabic + "\u{1}" + item.source
    }
    /// The searchable/starrable sets, in hub order.
    public static var sets: [(title: String, items: [DhikrItem])] {
        [
            ("Morning", ContentData.morningAdhkar),
            ("Evening", ContentData.eveningAdhkar),
            ("Sleep", ContentData.sleepAdhkar),
            ("After Prayer", ContentData.afterSalahAdhkar),
            ("Awrad", ContentData.tasbihPresets),
        ]
    }
    /// Starred items resolved back to their dhikr, set order,
    /// duplicates (same text in two sets) shown once.
    public static func starredItems(raw: String) -> [DhikrItem] {
        let keys = Set(GoldenStringList.decode(raw))
        var seen = Set<String>()
        var result: [DhikrItem] = []
        for set in sets {
            for item in set.items {
                let k = key(for: item)
                if keys.contains(k) && !seen.contains(k) {
                    seen.insert(k)
                    result.append(item)
                }
            }
        }
        return result
    }
    public static func matches(_ item: DhikrItem, setTitle: String,
                               query: String) -> Bool {
        let q = query.trimmingCharacters(in: .whitespaces)
        guard !q.isEmpty else { return false }
        if item.arabic.contains(q) { return true }
        let folded = q.folding(options: [.diacriticInsensitive, .caseInsensitive],
                               locale: nil)
        return [item.transliteration, item.meaning, item.source, setTitle]
            .contains {
                $0.folding(options: [.diacriticInsensitive, .caseInsensitive],
                           locale: nil).contains(folded)
            }
    }
}

/// Star toggle for one dhikr; persists immediately.
public struct AthkarStarButton: View {
    @Environment(\.agTokens) private var t
    @AppStorage(GoldenAthkarFavourites.storageKey) private var raw = "[]"
    public let item: DhikrItem
    public init(item: DhikrItem) { self.item = item }
    private var starred: Bool {
        GoldenStringList.decode(raw)
            .contains(GoldenAthkarFavourites.key(for: item))
    }
    public var body: some View {
        Button {
            raw = GoldenStringList.toggled(
                raw, GoldenAthkarFavourites.key(for: item))
        } label: {
            Image(systemName: starred ? "star.fill" : "star")
                .font(.system(size: 18, weight: .semibold))
                .foregroundColor(starred ? t.goldColor : t.mutedColor)
                .frame(width: 40, height: 40)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(starred
            ? "Remove from Favorites" : "Star, save to Favorites")
        .accessibilityAddTraits(starred ? [.isSelected] : [])
    }
}

// MARK: - Reader overlays (khatmah bar + visible clock)

/// Compact khatmah progress row sharing the reader's slim
/// reserved top cream band (44pt at reference) with the
/// header pills: header + row compress together into the
/// band (row ~9.9pt on a tall phone) without overlapping
/// the page contents; `height` compresses further on short
/// screens and the fonts/padding below scale with it so
/// nothing spills.
/// Absent with no active khatmah. The pill takes touches in the reader
/// (long-press-drag moves the
/// khatmah/clock row, tap toggles the bars — DraggableChrome
/// in GoldenQuran); page turns, zoom and ayah taps elsewhere
/// on the page are unaffected.
/// Opacity follows Settings → Appearance page transparency
/// (1 − transparency × 0.5, clamped readable).
public struct GoldenReaderKhatmahBar: View {
    @Environment(\.agTokens) private var t
    @AppStorage("ag.khatmah.active") private var active = false
    @AppStorage("ag.khatmah.days") private var days = 30
    @AppStorage("ag.golden.pageTransparency") private var transparency = 0.0
    public let page: Int
    public let height: CGFloat
    public init(page: Int, height: CGFloat = 30) {
        self.page = page
        self.height = height
    }

    private var clampedPage: Int { min(max(1, page), 604) }
    private var perDay: Int {
        max(1, Int(ceil(604.0 / Double(max(days, 1)))))
    }
    private var progress: Double { Double(clampedPage - 1) / 604.0 }

    public var body: some View {
        if active {
            HStack(spacing: 5) {
                Image(systemName: "book.pages")
                    .font(.system(size: min(11, max(7, height * 0.58)),
                                  weight: .semibold))
                Text("Khatmah \(Int((progress * 100).rounded()))%")
                    .font(.system(size: min(12, max(7.5, height * 0.64)),
                                  weight: .bold))
                    .monospacedDigit()
                    .lineLimit(1)
                Text("Wird \(clampedPage)–\(min(604, clampedPage + perDay - 1))")
                    .font(.system(size: min(11, max(7, height * 0.58)),
                                  weight: .semibold))
                    .monospacedDigit()
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
                GoldProgressRule(progress: progress)
                    .frame(width: 26)
            }
            .foregroundColor(Color(hex: GoldenSpec.pillInk))
            .padding(.horizontal, 9)
            .frame(height: height)
            .background(Color(hex: GoldenSpec.pillBeige))
            .clipShape(Capsule())
            .shadow(color: .black.opacity(0.10), radius: 8, y: 2)
            .opacity(min(1, max(0.55, 1 - transparency * 0.5)))
            .contentShape(Capsule())
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(
                "Khatmah \(Int((progress * 100).rounded())) percent. "
                + "Current wird pages \(clampedPage) to "
                + "\(min(604, clampedPage + perDay - 1)) of 604.")
        }
    }
}

/// Small clock pill in the reader's slim top band (same
/// compressed row height as the khatmah bar), only when Reading
/// settings → Visible clock is on. Updates every minute;
/// like the khatmah bar it takes touches in the reader
/// (long-press-drag moves the row, tap toggles the bars).
public struct GoldenReaderClockPill: View {
    @AppStorage("ag.golden.visibleClock") private var visibleClock = false
    public let height: CGFloat
    public init(height: CGFloat = 30) { self.height = height }
    public var body: some View {
        if visibleClock {
            TimelineView(.periodic(from: .now, by: 60)) { context in
                HStack(spacing: 4) {
                    Image(systemName: "clock")
                        .font(.system(size: min(11, max(7, height * 0.58)),
                                      weight: .semibold))
                    Text(context.date, format: .dateTime.hour().minute())
                        .font(.system(size: min(12, max(7.5, height * 0.64)),
                                      weight: .bold))
                        .monospacedDigit()
                        .lineLimit(1)
                }
                .foregroundColor(Color(hex: GoldenSpec.pillInk))
                .padding(.horizontal, 9).frame(height: height)
                .background(Color(hex: GoldenSpec.pillBeige))
                .clipShape(Capsule())
                .shadow(color: .black.opacity(0.10), radius: 8, y: 2)
                .contentShape(Capsule())
            }
            .accessibilityLabel("Current time")
        }
    }
}

// MARK: - Progress levels (descriptive, never a score)

/// Levels simply describe how reading and athkar have grown on
/// this device. No streaks, no leaderboards, no shame, and a
/// level never goes down: it is built from distinct pages ever
/// read plus lifetime counted adhkar, both only ever growing.
public struct GoldenProgressLevelsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}

    private var distinctPages: Int {
        Set(TayibaReadingLog.loadLog().values.flatMap { $0 }).count
    }
    private var countedAdhkar: Int {
        store.counterCounts.values.reduce(0, +)
    }
    /// Transparent points: 1 per distinct page read, 1 per 10
    /// counted adhkar. Shown on screen so nothing is hidden.
    private var points: Int { distinctPages + countedAdhkar / 10 }

    private let levels: [(name: String, threshold: Int, note: String)] = [
        ("Beginning", 0, "First steps — every page and dhikr counts."),
        ("Growing", 25, "A gentle habit is taking root."),
        ("Steady", 100, "Reading and remembrance are part of the day."),
        ("Rooted", 300, "A deep, settled companionship with the Quran."),
        ("Flourishing", 700, "A life well watered by the Book and dhikr."),
    ]
    private var currentIndex: Int {
        levels.lastIndex { points >= $0.threshold } ?? 0
    }

    public var body: some View {
        GScreen("Progress Levels",
                subtitle: "A quiet description, never a score",
                showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Label(levels[currentIndex].name,
                          systemImage: "leaf.fill")
                        .font(.title3.weight(.bold))
                        .foregroundColor(t.primaryColor)
                    Text(levels[currentIndex].note)
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    Divider()
                    Text("Built from your own record on this device: "
                         + "\(distinctPages) distinct pages read and "
                         + "\(countedAdhkar) counted adhkar "
                         + "(\(points) points: a point per page, a point "
                         + "per 10 adhkar). Last read page "
                         + "\(store.lastMushafPage) of 604.")
                        .font(.footnote).foregroundColor(t.mutedColor)
                }
            }
            GSectionTitle("Levels")
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(levels.enumerated()), id: \.offset) { i, level in
                        HStack(spacing: 12) {
                            Image(systemName: i == currentIndex
                                  ? "checkmark.circle.fill" : "circle")
                                .foregroundColor(i == currentIndex
                                                 ? t.primaryColor : t.mutedColor)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(level.name).font(.headline)
                                    .foregroundColor(t.textColor)
                                Text(level.note).font(.footnote)
                                    .foregroundColor(t.mutedColor)
                            }
                            Spacer()
                            Text("\(level.threshold)+ pts")
                                .font(.footnote).foregroundColor(t.mutedColor)
                                .monospacedDigit()
                        }
                        .padding(.vertical, 6)
                        .accessibilityLabel(
                            "\(level.name), from \(level.threshold) points"
                            + (i == currentIndex ? ", your current level" : ""))
                        if i < levels.count - 1 { Divider() }
                    }
                }
            }
            Text("Levels only ever rise as your reading and athkar grow. "
                 + "There are no streaks to break, no leaderboards, and "
                 + "nothing is shared — this stays between you and Allah.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }
}

// MARK: - Credits, contact, follow (honest, nothing invented)

public struct GoldenCreditsView: View {
    @Environment(\.agTokens) private var t
    public init() {}

    private let credits: [(icon: String, title: String, note: String)] = [
        ("book.closed", "Printed Mushaf pages",
         "604 Madinah page artworks (KFQC / quran.ws SVG pages, served from cdn.quran.ws), cached on-device after first view. Licence terms to verify before release."),
        ("textformat", "Quran font",
         "KFGQPC Uthmanic Hafs for the text-page fallback. Licence terms to verify before release."),
        ("doc.text", "Quran text fallback",
         "QPC Hafs text via the Quran.com / Quran Foundation API when page artwork cannot load. (Text only — not transliteration.)"),
        ("waveform", "Recitation audio",
         "Sample audio via AlQuran Cloud / islamic.network CDN patterns; the licensed reciter library replaces samples before release."),
        ("clock", "Prayer times & Hijri",
         "Aladhan prayer-times API, anchored to the labelled place's timezone."),
        ("map", "Nearby places",
         "OpenStreetMap / Overpass data (ODbL) for nearby halal places and mosques where shown."),
        ("sun.max", "Athkar & hadith",
         "Each item names its source (e.g. Hisn al-Muslim, Bukhari, Muslim). Scholarly review is still pending; samples are labelled as such."),
        ("paintpalette", "Design & artwork",
         "Original Quran Tayiba design and artwork, drawn and generated for this app — no copied assets from other apps."),
    ]

    public var body: some View {
        GScreen("Credits & Sources",
                subtitle: "Where the content comes from", showBack: true) {
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(credits.enumerated()), id: \.offset) { i, credit in
                        // Full note text, never truncated (GRow
                        // subtitles cap at two lines).
                        HStack(alignment: .top, spacing: 12) {
                            Image(systemName: credit.icon)
                                .font(.system(size: 16, weight: .medium))
                                .foregroundColor(t.primaryColor)
                                .frame(width: 38, height: 38)
                                .background(t.primaryColor.opacity(0.10))
                                .clipShape(Circle())
                            VStack(alignment: .leading, spacing: 3) {
                                Text(credit.title)
                                    .font(.system(size: 16, weight: .semibold))
                                    .foregroundColor(t.textColor)
                                Text(credit.note)
                                    .font(.footnote)
                                    .foregroundColor(t.mutedColor)
                                    .fixedSize(horizontal: false,
                                               vertical: true)
                            }
                            Spacer(minLength: 0)
                        }
                        .padding(.vertical, 6)
                        if i < credits.count - 1 { Divider() }
                    }
                }
            }
            Text("Items marked licence-verify must have their terms "
                 + "confirmed before public release; they are never "
                 + "presented as fully licensed until then.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }
}

public struct GoldenContactView: View {
    @Environment(\.agTokens) private var t
    @State private var copied = false
    public init() {}

    private var template: String {
        "Assalamu alaikum, Quran Tayiba feedback:\n"
        + "• What I was doing:\n• What happened:\n"
        + "• What I expected:\n• App version / device:"
    }

    public var body: some View {
        GScreen("Contact Us", subtitle: "We would love to hear from you",
                showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Label("Contact channels are not published yet",
                          systemImage: "envelope")
                        .font(.headline).foregroundColor(t.textColor)
                    Text("There is no public email address or support "
                         + "channel for Quran Tayiba yet, so we will not "
                         + "invent one. When a channel opens it will "
                         + "appear here.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                }
            }
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Prepare your feedback")
                        .font(.headline).foregroundColor(t.textColor)
                    Text(template)
                        .font(.footnote).foregroundColor(t.mutedColor)
                    Button {
                        #if canImport(UIKit)
                        UIPasteboard.general.string = template
                        #endif
                        copied = true
                    } label: {
                        Label(copied ? "Copied" : "Copy feedback template",
                              systemImage: copied ? "checkmark" : "doc.on.doc")
                            .font(.subheadline.weight(.bold))
                            .foregroundColor(t.primaryColor)
                    }
                    .accessibilityLabel("Copy feedback template")
                }
            }
        }
    }
}

public struct GoldenFollowView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        GScreen("Follow Us", subtitle: "Stay close to the journey",
                showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Label("No public accounts yet",
                          systemImage: "person.2")
                        .font(.headline).foregroundColor(t.textColor)
                    Text("Quran Tayiba has no published social accounts "
                         + "yet, so there is nothing honest to link to. "
                         + "When accounts open, they will be listed here.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                }
            }
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Share Quran Tayiba with someone you love")
                        .font(.headline).foregroundColor(t.textColor)
                    ShareLink(item: "Quran Tayiba — Quran, athkar, prayer and books in one calm place.") {
                        Label("Share the app",
                              systemImage: "square.and.arrow.up")
                            .font(.subheadline.weight(.bold))
                            .foregroundColor(t.primaryColor)
                    }
                }
            }
        }
    }
}

// MARK: - Weekly statistics (real local records only)

/// Last-7-days bars + daily averages. Pages come from the
/// Tayiba per-day reading log (distinct pages per day, written
/// by the reader); athkar/dhikr from AppStore's daily counter
/// log. Zero weeks say so plainly. No streaks.
public struct GoldenWeeklyStatistics: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var refreshToken = 0
    public init() {}

    private struct DayStat {
        let label: String
        let pages: Int
        let counted: Int
    }

    private var days: [DayStat] {
        _ = refreshToken  // re-read the page log on appear
        let log = TayibaReadingLog.loadLog()
        let cal = Calendar(identifier: .gregorian)
        let weekday = DateFormatter()
        weekday.dateFormat = "EEEEE"  // single-letter weekday
        return (0..<7).reversed().map { offset in
            let date = cal.date(byAdding: .day, value: -offset,
                                to: Date()) ?? Date()
            let key = TayibaReadingLog.dayKey(date)
            let bucket = store.dailyStats[key] ?? [:]
            return DayStat(
                label: weekday.string(from: date),
                pages: log[key]?.count ?? 0,
                counted: (bucket["athkar"] ?? 0) + (bucket["misbaha"] ?? 0))
        }
    }

    public var body: some View {
        let week = days
        let totalPages = week.reduce(0) { $0 + $1.pages }
        let totalCounted = week.reduce(0) { $0 + $1.counted }
        return VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("This Week")
            GCard {
                if totalPages == 0 && totalCounted == 0 {
                    Text("Nothing recorded this week yet. Pages you read "
                         + "and adhkar you count will appear here — "
                         + "quietly, with no streak to keep.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                } else {
                    VStack(alignment: .leading, spacing: 16) {
                        barGroup(title: "Pages read",
                                 values: week.map(\.pages),
                                 labels: week.map(\.label),
                                 total: totalPages, unit: "pages")
                        Divider()
                        barGroup(title: "Athkar & dhikr counted",
                                 values: week.map(\.counted),
                                 labels: week.map(\.label),
                                 total: totalCounted, unit: "counted")
                    }
                }
            }
        }
        .onAppear { refreshToken += 1 }
    }

    private func barGroup(title: String, values: [Int],
                          labels: [String], total: Int,
                          unit: String) -> some View {
        let peak = max(values.max() ?? 0, 1)
        let average = Double(total) / 7.0
        return VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(title).font(.headline).foregroundColor(t.textColor)
                Spacer()
                Text("\(total) \(unit) · avg "
                     + String(format: "%.1f", average) + "/day")
                    .font(.footnote).foregroundColor(t.mutedColor)
                    .monospacedDigit()
            }
            HStack(alignment: .bottom, spacing: 8) {
                ForEach(Array(values.enumerated()), id: \.offset) { i, value in
                    VStack(spacing: 4) {
                        Text("\(value)")
                            .font(.caption2.weight(.semibold))
                            .foregroundColor(t.mutedColor).monospacedDigit()
                        RoundedRectangle(cornerRadius: 5)
                            .fill(value > 0 ? t.primaryColor
                                            : t.borderColor)
                            .frame(height: max(4, 56 * CGFloat(value)
                                               / CGFloat(peak)))
                        Text(labels[i])
                            .font(.caption2).foregroundColor(t.mutedColor)
                    }
                    .frame(maxWidth: .infinity)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(
                        "\(title), \(labels[i]): \(value)")
                }
            }
            .frame(height: 92, alignment: .bottom)
        }
    }
}
