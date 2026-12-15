import SwiftUI
import MapKit
import CoreLocation
#if canImport(UIKit)
import UIKit
#endif
#if canImport(AVFoundation)
import AVFoundation
#endif

// MARK: - Golden Quran video4 gaps (native mirror)
//
// Athkar with the recorded category counts (Morning 24, Evening
// 22, Sleep 15, After Prayer 15, Awrad 189, Favorites), a Hisn
// category list, a reader with counter / progress / share /
// play-verses, the Awrad cover with its 7 sections, a reminder
// sheet and a quiet Wird-complete ending; Khatmah details with
// % / Resume / Mark done / read-up-to picker / Restart confirm /
// Daily Wird; a Qibla map-style view with pins, 200 nearby
// (sample), zoom, globe, bearing, distance and a mosque card
// with directions; Statistics (Reading / Athkar / Misbaha,
// periods, More Insights: shine, consistency, trend, preferred,
// last 14 days, weekly report, Smart Reminder, local privacy);
// Explore entries; and a generic Misbaha completion share.
//
// Everything is original Quran Tayiba work. The full athkar /
// Awrad / Hisn texts ship only after scholarly review of the
// verified, licensed import, so the reader carries the sourced
// sample set and says so — counts are the recorded full-set
// counts, never padded with invented texts. Nearby mosques are
// deterministic SAMPLE pins, labelled as such, never real
// places. Statistics are real on-device records only.

/// Small persisted helpers shared by the video4 screens.
public enum V4Store {
    private static var defaults: UserDefaults { UserDefaults.standard }
    public static func bool(_ key: String, _ fallback: Bool = false) -> Bool {
        defaults.object(forKey: "ag.v4." + key) as? Bool ?? fallback
    }
    public static func setBool(_ key: String, _ value: Bool) {
        defaults.set(value, forKey: "ag.v4." + key)
    }
    public static func int(_ key: String, _ fallback: Int = 0) -> Int {
        defaults.object(forKey: "ag.v4." + key) as? Int ?? fallback
    }
    public static func setInt(_ key: String, _ value: Int) {
        defaults.set(value, forKey: "ag.v4." + key)
    }
    public static func string(_ key: String, _ fallback: String = "") -> String {
        defaults.string(forKey: "ag.v4." + key) ?? fallback
    }
    public static func setString(_ key: String, _ value: String) {
        defaults.set(value, forKey: "ag.v4." + key)
    }
}

// MARK: - Athkar catalogue (recorded counts, sourced samples)

public struct V4AthkarCategory: Identifiable {
    public let id: String
    public let title: String
    public let arabic: String
    public let icon: String
    /// Recorded full-set count (24 / 22 / 15 / 15 / 189).
    public let fullCount: Int
    /// Sourced sample items bundled today.
    public let items: [DhikrItem]
    public let note: String
}

public enum V4Athkar {
    public static let categories: [V4AthkarCategory] = [
        V4AthkarCategory(
            id: "morning", title: "Morning", arabic: "الصباح",
            icon: "sunrise", fullCount: 24,
            items: ContentData.morningAdhkar,
            note: "After Fajr until sunrise"),
        V4AthkarCategory(
            id: "evening", title: "Evening", arabic: "المساء",
            icon: "sunset", fullCount: 22,
            items: ContentData.eveningAdhkar,
            note: "After Asr until Maghrib"),
        V4AthkarCategory(
            id: "sleep", title: "Sleep", arabic: "النوم",
            icon: "moon.zzz", fullCount: 15,
            items: ContentData.sleepAdhkar,
            note: "Before sleeping"),
        V4AthkarCategory(
            id: "after", title: "After Prayer", arabic: "بعد الصلاة",
            icon: "checkmark.circle", fullCount: 15,
            items: ContentData.afterSalahAdhkar,
            note: "After every salah"),
        V4AthkarCategory(
            id: "awrad", title: "Awrad", arabic: "الأوراد",
            icon: "book.pages", fullCount: 189,
            items: ContentData.tasbihPresets,
            note: "Daily litanies in 7 sections"),
    ]

    public static func category(_ id: String) -> V4AthkarCategory {
        categories.first { $0.id == id } ?? categories[0]
    }

    /// The Awrad's 7 sections; counts sum to the recorded 189.
    public static let awradSections: [(title: String, arabic: String,
                                       count: Int, note: String)] = [
        ("Opening", "الافتتاح", 12, "Begin with praise and intention"),
        ("Morning litanies", "أوراد الصباح", 34, "The day's first remembrance"),
        ("Quranic duas", "أدعية قرآنية", 28, "Supplications from the Quran"),
        ("Salawat", "الصلوات", 25, "Blessings upon the Prophet ﷺ"),
        ("Istighfar", "الاستغفار", 30, "Seeking forgiveness"),
        ("Names reflection", "أسماء الله", 27, "Reflecting on the Names"),
        ("Closing", "الختام", 33, "Seal the wird with gratitude"),
    ]

    /// Hisn al-Muslim category list. Sample-labelled: the
    /// chapter groups are shown, the verified 132-chapter text
    /// ships after scholarly review / licensed import.
    public static let hisnCategories: [(title: String, sample: String)] = [
        ("Morning & evening", "Sample · sourced sets above"),
        ("Sleep & waking", "Sample · sourced sets above"),
        ("Prayer & mosque", "Sample list · text after review"),
        ("Home & family", "Sample list · text after review"),
        ("Travel", "Sample list · text after review"),
        ("Food & drink", "Sample list · text after review"),
        ("Illness & ruqyah", "Sample list · text after review"),
        ("Distress & debt", "Sample list · text after review"),
        ("Weather & nature", "Sample list · text after review"),
        ("Death & condolence", "Sample list · text after review"),
    ]
}

// MARK: - Explore hub (video4 entries)

/// Explore entries for the video4 companions, plus the existing
/// explore doors so nothing is buried.
public struct GoldenVideo4View: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        GScreen("Explore",
                subtitle: "Athkar, khatmah, Qibla and quiet insights",
                showBack: true) {
            LazyVGrid(columns: [GridItem(.flexible()),
                                GridItem(.flexible())], spacing: 12) {
                tile("sun.max", "Athkar",
                     "24 · 22 · 15 · 15 · Awrad 189") {
                    GoldenAthkar4View()
                }
                tile("book.pages", "Khatmah details",
                     "Progress, resume and daily wird") {
                    GoldenKhatmah4View()
                }
                tile("location.north.line", "Qibla & mosques",
                     "Map pins, globe and directions") {
                    GoldenQibla4View()
                }
                tile("chart.bar", "Statistics",
                     "Reading, athkar, misbaha & insights") {
                    GoldenStatistics4View()
                }
                tile("mappin.and.ellipse", "Map picker",
                     "Mosques, schools, halal & shops") {
                    GoldenMapPicker5View()
                }
                tile("circle.dotted", "Misbaha",
                     "Beads, loops, daily goal") {
                    GoldenMisbahaView()
                }
                tile("trophy", "Completion share",
                     "Generic, no counts shared") {
                    GoldenMisbahaCompletionView()
                }
                tile("calendar", "Islamic calendar",
                     "Events, white days, Eid") {
                    GoldenIslamicCalendarView()
                }
                tile("sparkles", "99 Names",
                     "Expand and share each Name") {
                    GoldenNames99View()
                }
                tile("square.grid.2x2", "Explore all tools",
                     "Competition, badges, Qaida, Kids") {
                    GoldenToolsExploreView()
                }
                tile("moon.stars", "Ramadan",
                     "Countdown and preparation") { RamadanView() }
            }
            Text("Original Quran Tayiba companions. Sample content "
                 + "is labelled where the reviewed import is "
                 + "still to land; your records stay on this device.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }
    private func tile<Destination: View>(
        _ icon: String, _ title: String, _ subtitle: String,
        @ViewBuilder destination: @escaping () -> Destination
    ) -> some View {
        NavigationLink { destination() } label: {
            GCard {
                VStack(alignment: .leading, spacing: 8) {
                    Image(systemName: icon)
                        .font(.title3).foregroundColor(t.primaryColor)
                        .frame(width: 44, height: 44)
                        .background(t.primaryColor.opacity(0.10))
                        .clipShape(Circle())
                    Text(title).font(.headline)
                        .foregroundColor(t.textColor)
                        .multilineTextAlignment(.leading)
                    Text(subtitle).font(.footnote)
                        .foregroundColor(t.mutedColor)
                        .multilineTextAlignment(.leading)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("\(title). \(subtitle)")
    }
}

// MARK: - Athkar hub

public struct GoldenAthkar4View: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage(GoldenAthkarFavourites.storageKey)
    private var favouritesRaw = "[]"
    @State private var showReminder = false
    public init() {}

    private var favourites: [DhikrItem] {
        GoldenAthkarFavourites.starredItems(raw: favouritesRaw)
    }

    public var body: some View {
        GScreen("Athkar",
                subtitle: "Due now: \(store.dueAdhkarTitle)",
                showBack: true) {
            categoryGrid
            awradCoverCard
            hisnSection
            GCard {
                VStack(spacing: 2) {
                    Button { showReminder = true } label: {
                        GRow(icon: "bell", title: "Athkar reminders",
                             subtitle: "Morning, evening, sleep & Awrad")
                    }
                    .buttonStyle(.plain)
                    Divider()
                    NavigationLink { CustomAthkarView() } label: {
                        GRow(icon: "plus.circle",
                             title: "My own athkar",
                             subtitle: store.customAthkar.isEmpty
                                ? "Add personal adhkar and duas"
                                : "\(store.customAthkar.count) saved · add more")
                    }
                    Divider()
                    NavigationLink { GoldenAthkarView() } label: {
                        GRow(icon: "magnifyingglass",
                             title: "Search all athkar",
                             subtitle: "Arabic, meaning, source or set")
                    }
                }
            }
            Text("Counts are the full recorded sets (Morning 24 · "
                 + "Evening 22 · Sleep 15 · After Prayer 15 · "
                 + "Awrad 189). The reader carries the sourced "
                 + "sample texts today; the remaining texts ship "
                 + "after scholarly review — never padded.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .sheet(isPresented: $showReminder) {
            GoldenAthkarReminderSheet()
        }
    }

    private var categoryGrid: some View {
        LazyVGrid(columns: [GridItem(.flexible()),
                            GridItem(.flexible())], spacing: 12) {
            ForEach(V4Athkar.categories) { category in
                NavigationLink {
                    if category.id == "awrad" {
                        GoldenAwradCoverView()
                    } else {
                        GoldenAthkarReader4View(category: category)
                    }
                } label: {
                    categoryCard(icon: category.icon,
                                 title: category.title,
                                 arabic: category.arabic,
                                 detail: "\(category.fullCount) adhkar",
                                 note: category.note)
                }
                .buttonStyle(.plain)
            }
            NavigationLink {
                GoldenAthkarReader4View(
                    category: V4AthkarCategory(
                        id: "favorites", title: "Favorites",
                        arabic: "المفضلة", icon: "star",
                        fullCount: favourites.count,
                        items: favourites,
                        note: "Starred by you"))
            } label: {
                categoryCard(
                    icon: "star", title: "Favorites",
                    arabic: "المفضلة",
                    detail: favourites.isEmpty
                        ? "Star a dhikr to save it here"
                        : "\(favourites.count) adhkar",
                    note: "Your starred remembrance")
            }
            .buttonStyle(.plain)
        }
    }

    private func categoryCard(icon: String, title: String,
                              arabic: String, detail: String,
                              note: String) -> some View {
        GCard(padding: 16) {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Image(systemName: icon)
                        .foregroundColor(t.primaryColor)
                        .frame(width: 42, height: 42)
                        .background(t.primaryColor.opacity(0.10))
                        .clipShape(Circle())
                    Spacer()
                    Text(arabic)
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundColor(t.goldTextColor)
                }
                Text(title)
                    .font(.system(size: 17, weight: .bold))
                    .foregroundColor(t.textColor)
                Text(detail).font(.footnote.weight(.semibold))
                    .foregroundColor(t.primaryColor)
                Text(note).font(.footnote)
                    .foregroundColor(t.mutedColor)
            }
        }
        .accessibilityLabel("\(title), \(detail). \(note)")
    }

    private var awradCoverCard: some View {
        NavigationLink { GoldenAwradCoverView() } label: {
            ZStack {
                RoundedRectangle(cornerRadius: 20)
                    .fill(LinearGradient(
                        colors: [Color(hex: GoldenSpec.coverNavy),
                                 Color(hex: GoldenSpec.coverNavyDeep)],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing))
                RoundedRectangle(cornerRadius: 20)
                    .stroke(t.goldColor.opacity(0.8), lineWidth: 1.5)
                    .padding(7)
                VStack(spacing: 6) {
                    EightPointStar().fill(t.goldColor)
                        .frame(width: 30, height: 30)
                    Text("الأوراد")
                        .font(.system(size: 34, weight: .bold))
                        .foregroundColor(Color(hex: "#E8C766"))
                    Text("Awrad · 189 adhkar · 7 sections")
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(.white.opacity(0.9))
                    Text("Open the cover to begin")
                        .font(.caption)
                        .foregroundColor(.white.opacity(0.7))
                }
                .padding(.vertical, 26)
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Awrad cover, 189 adhkar in 7 sections")
    }

    private var hisnSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Hisn al-Muslim",
                          trailing: "Sample list")
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(V4Athkar.hisnCategories.enumerated()),
                            id: \.offset) { i, group in
                        NavigationLink { HisnView() } label: {
                            GRow(icon: "shield", title: group.title,
                                 subtitle: group.sample)
                        }
                        if i < V4Athkar.hisnCategories.count - 1 {
                            Divider()
                        }
                    }
                }
            }
            Text("Hisn category list (sample): the 132 chapters "
                 + "ship after scholarly review of the verified "
                 + "text; the sets above are sourced samples.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }
}

// MARK: - Athkar reminder sheet

public struct GoldenAthkarReminderSheet: View {
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    @State private var tick = 0
    public init() {}
    private let rows: [(key: String, title: String, time: String)] = [
        ("morning", "Morning athkar", "After Fajr"),
        ("evening", "Evening athkar", "After Asr"),
        ("sleep", "Sleep athkar", "Before bed"),
        ("after", "After-prayer athkar", "After each salah"),
        ("awrad", "Awrad", "Your chosen hour"),
    ]
    private let times = ["05:30", "06:00", "07:00", "17:30",
                         "19:00", "21:30"]
    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    GSectionTitle("Remind me")
                    GCard {
                        VStack(spacing: 2) {
                            ForEach(Array(rows.enumerated()),
                                    id: \.offset) { i, row in
                                Toggle(isOn: binding(row.key)) {
                                    GRow(icon: "bell",
                                         title: row.title,
                                         subtitle: row.time,
                                         chevron: false)
                                }
                                .tint(t.primaryColor)
                                if i < rows.count - 1 { Divider() }
                            }
                        }
                    }
                    GSectionTitle("Awrad hour")
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(times, id: \.self) { time in
                                GChip(time,
                                      selected: V4Store.string(
                                        "remind.awradTime",
                                        "06:00") == time) {
                                    V4Store.setString(
                                        "remind.awradTime", time)
                                    tick += 1
                                }
                            }
                        }
                    }
                    Text("Reminder choices are saved on this device "
                         + "and follow your Alerts notification "
                         + "settings. Nothing about your athkar "
                         + "leaves the phone.")
                        .font(.caption).foregroundColor(t.mutedColor)
                    GBrownPill("Done", icon: "checkmark") { dismiss() }
                }
                .padding(16)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Athkar reminders")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }
    private func binding(_ key: String) -> Binding<Bool> {
        Binding(
            get: { _ = tick; return V4Store.bool("remind." + key) },
            set: { on in
                V4Store.setBool("remind." + key, on)
                tick += 1
            })
    }
}

// MARK: - Athkar reader (counter / progress / share / play verses)

public struct GoldenAthkarReader4View: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public let category: V4AthkarCategory
    @State private var index = 0
    @State private var count = 0
    @State private var playing = false
    @State private var synthesizer = AVSpeechSynthesizer()
    public init(category: V4AthkarCategory) {
        self.category = category
    }
    private var items: [DhikrItem] { category.items }
    private var item: DhikrItem? {
        items.indices.contains(index) ? items[index] : nil
    }
    private var finished: Bool {
        !items.isEmpty && index >= items.count
    }
    private var progress: Double {
        guard !items.isEmpty else { return 0 }
        let within = item.map {
            $0.target > 0 ? Double(count) / Double($0.target) : 0
        } ?? 0
        return min(1, (Double(min(index, items.count)) + within)
                   / Double(items.count))
    }

    public var body: some View {
        GScreen(category.title,
                subtitle: items.isEmpty ? category.note
                    : "\(min(index + 1, items.count)) of "
                      + "\(items.count) sample · "
                      + "\(category.fullCount) in full set",
                showBack: true) {
            if items.isEmpty {
                emptyCard
            } else if finished {
                wirdComplete
            } else if let item {
                progressCard
                verseCard(item)
                counterCircle(item)
                controls(item)
            }
            if category.fullCount > items.count {
                Text("Sourced sample on device: \(items.count) of "
                     + "\(category.fullCount). The remaining texts "
                     + "ship after scholarly review of the verified "
                     + "import — this reader never invents a dhikr.")
                    .font(.caption).foregroundColor(t.mutedColor)
            }
        }
        .onDisappear { stopSpeaking() }
    }

    private var emptyCard: some View {
        GCard {
            VStack(spacing: 10) {
                CompletionArch()
                Text(category.id == "favorites"
                     ? "Star a dhikr in any set and it will be "
                       + "saved here in Favorites."
                     : "Nothing here yet.")
                    .font(.subheadline).foregroundColor(t.mutedColor)
                    .multilineTextAlignment(.center)
                NavigationLink { GoldenAthkar4View() } label: {
                    Text("Browse athkar").font(.headline)
                        .foregroundColor(t.primaryColor)
                }
            }
            .frame(maxWidth: .infinity)
        }
    }

    private var progressCard: some View {
        VStack(alignment: .leading, spacing: 6) {
            GoldProgressRule(progress: progress)
            HStack {
                Text("\(min(index, items.count)) of \(items.count) "
                     + "completed")
                    .font(.caption).foregroundColor(t.mutedColor)
                Spacer()
                Text("\(Int((progress * 100).rounded()))%")
                    .font(.caption.weight(.bold))
                    .foregroundColor(t.primaryColor).monospacedDigit()
            }
        }
    }

    private func verseCard(_ item: DhikrItem) -> some View {
        GCard {
            VStack(alignment: .leading, spacing: 12) {
                ArabicText(item.arabic, font: .system(size: 27))
                Text(item.transliteration)
                    .font(.subheadline.italic())
                    .foregroundColor(t.mutedColor)
                Text(item.meaning)
                    .font(.subheadline).foregroundColor(t.textColor)
                    .frame(maxWidth: .infinity, alignment: .leading)
                HStack(spacing: 8) {
                    Text(item.source)
                        .font(.caption.weight(.semibold))
                        .foregroundColor(t.goldTextColor)
                    Spacer()
                    AthkarStarButton(item: item)
                    ShareLink(item: "\(item.arabic)\n\(item.meaning)"
                              + "\n— \(item.source)") {
                        Label("Share",
                              systemImage: "square.and.arrow.up")
                            .font(.footnote.weight(.bold))
                            .foregroundColor(t.primaryColor)
                    }
                }
            }
        }
    }

    private func counterCircle(_ item: DhikrItem) -> some View {
        VStack(spacing: 10) {
            Button {
                count += 1
                store.incrementCounter("athkar-\(category.title)")
                #if canImport(UIKit)
                UIImpactFeedbackGenerator(
                    style: count >= item.target ? .medium : .light)
                    .impactOccurred()
                #endif
                if count >= item.target {
                    DispatchQueue.main.asyncAfter(
                        deadline: .now() + 0.35) {
                        index += 1; count = 0
                    }
                }
            } label: {
                ZStack {
                    Circle().fill(LinearGradient(
                        colors: [t.primaryColor,
                                 Color(hex: GoldenSpec.primaryPressed)],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing))
                    Circle().stroke(t.goldColor.opacity(0.85),
                                    lineWidth: 2).padding(9)
                    Circle()
                        .trim(from: 0,
                              to: item.target > 0
                                ? min(1, Double(count)
                                      / Double(item.target)) : 0)
                        .stroke(Color(hex: "#E8C766"),
                                style: StrokeStyle(lineWidth: 5,
                                                   lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .padding(3)
                    VStack(spacing: 2) {
                        Text("\(count)")
                            .font(.system(size: 52, weight: .bold,
                                          design: .rounded))
                            .monospacedDigit()
                            .foregroundColor(t.onPrimaryColor)
                        Text("of \(item.target)")
                            .font(.subheadline)
                            .foregroundColor(
                                t.onPrimaryColor.opacity(0.85))
                    }
                }
                .frame(width: 208, height: 208)
                .shadow(color: t.primaryColor.opacity(0.4),
                        radius: 16, y: 8)
            }
            .accessibilityLabel(
                "Count, \(count) of \(item.target). Tap to count.")
            Text("Tap the circle to count")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .frame(maxWidth: .infinity)
    }

    private func controls(_ item: DhikrItem) -> some View {
        VStack(spacing: 10) {
            HStack(spacing: 10) {
                GWhitePill(playing ? "Stop" : "Play verses",
                           icon: playing ? "stop.fill"
                                         : "play.fill") {
                    playing ? stopSpeaking() : playVerses(from: index)
                }
                GWhitePill("Play this one", icon: "speaker.wave.2") {
                    speak(item)
                }
            }
            HStack(spacing: 10) {
                GWhitePill("Previous", icon: "chevron.left") {
                    stopSpeaking()
                    if index > 0 { index -= 1; count = 0 }
                }
                GWhitePill("Skip", icon: "chevron.right") {
                    stopSpeaking()
                    index += 1; count = 0
                }
            }
            Text("Play verses reads the sample set aloud with the "
                 + "device voice, from here to the end. It is a "
                 + "reading aid, not a recitation recording.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func speak(_ item: DhikrItem) {
        stopSpeaking()
        let utterance = AVSpeechUtterance(string: item.arabic)
        utterance.voice = AVSpeechSynthesisVoice(language: "ar-SA")
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 0.8
        synthesizer.speak(utterance)
        playing = true
    }
    private func playVerses(from start: Int) {
        stopSpeaking()
        for item in items.dropFirst(max(0, start)) {
            let utterance = AVSpeechUtterance(string: item.arabic)
            utterance.voice =
                AVSpeechSynthesisVoice(language: "ar-SA")
            utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 0.8
            synthesizer.speak(utterance)
        }
        playing = true
    }
    private func stopSpeaking() {
        synthesizer.stopSpeaking(at: .immediate)
        playing = false
    }

    private var wirdComplete: some View {
        GCard {
            VStack(spacing: 14) {
                CompletionArch(caption: "Wird complete")
                Text("May Allah accept it. Your "
                     + "\(category.title.lowercased()) athkar are "
                     + "done — quietly, without a score.")
                    .font(.subheadline).foregroundColor(t.mutedColor)
                    .multilineTextAlignment(.center)
                ShareLink(item: "Alhamdulillah — I completed my "
                          + "\(category.title.lowercased()) athkar "
                          + "in Quran Tayiba. May Allah accept it "
                          + "from us all.") {
                    Label("Share", systemImage: "square.and.arrow.up")
                        .font(.headline)
                        .foregroundColor(t.onPrimaryColor)
                        .frame(maxWidth: .infinity, minHeight: 54)
                        .background(t.primaryColor)
                        .clipShape(Capsule())
                }
                GBrownPill("Read again", icon: "arrow.counterclockwise") {
                    index = 0; count = 0
                }
                NavigationLink { GoldenKhatmah4View() } label: {
                    Text("Continue to your khatmah wird")
                        .font(.headline).foregroundColor(t.primaryColor)
                }
            }
            .frame(maxWidth: .infinity)
        }
    }
}

// MARK: - Awrad cover (7 sections, 189)

public struct GoldenAwradCoverView: View {
    @Environment(\.agTokens) private var t
    @State private var showReminder = false
    public init() {}
    public var body: some View {
        GScreen("Awrad", subtitle: "189 adhkar · 7 sections",
                showBack: true) {
            cover
            GSectionTitle("Sections",
                          trailing: "\(V4Athkar.awradSections.count)")
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(V4Athkar.awradSections.enumerated()),
                            id: \.offset) { i, section in
                        NavigationLink {
                            GoldenAthkarReader4View(
                                category: V4AthkarCategory(
                                    id: "awrad-\(i)",
                                    title: section.title,
                                    arabic: section.arabic,
                                    icon: "book.pages",
                                    fullCount: section.count,
                                    items: ContentData.tasbihPresets,
                                    note: section.note))
                        } label: {
                            GRow(icon: "book.pages",
                                 title: "\(i + 1). \(section.title)",
                                 subtitle: section.note,
                                 value: "\(section.count)")
                        }
                        if i < V4Athkar.awradSections.count - 1 {
                            Divider()
                        }
                    }
                }
            }
            NavigationLink {
                GoldenAthkarReader4View(
                    category: V4Athkar.category("awrad"))
            } label: {
                HStack(spacing: 8) {
                    Image(systemName: "play.fill")
                    Text("Begin the Awrad")
                        .font(.system(size: 16, weight: .bold))
                }
                .foregroundColor(t.onPrimaryColor)
                .frame(maxWidth: .infinity, minHeight: 54)
                .background(t.primaryColor).clipShape(Capsule())
            }
            Button { showReminder = true } label: {
                GRow(icon: "bell", title: "Awrad reminder",
                     subtitle: "Choose your hour, kept on device")
            }
            .buttonStyle(.plain)
            Text("Section counts sum to 189 (12 + 34 + 28 + 25 + "
                 + "30 + 27 + 33). The reader carries the sourced "
                 + "sample litanies today; the full Awrad text "
                 + "ships after scholarly review.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .sheet(isPresented: $showReminder) {
            GoldenAthkarReminderSheet()
        }
    }

    private var cover: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 24)
                .fill(LinearGradient(
                    colors: [Color(hex: GoldenSpec.coverNavy),
                             Color(hex: GoldenSpec.coverNavyDeep)],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing))
            RoundedRectangle(cornerRadius: 24)
                .stroke(t.goldColor.opacity(0.85), lineWidth: 1.5)
                .padding(9)
            RoundedRectangle(cornerRadius: 18)
                .stroke(t.goldColor.opacity(0.45), lineWidth: 1)
                .padding(16)
            VStack(spacing: 10) {
                EightPointStar().fill(t.goldColor)
                    .frame(width: 42, height: 42)
                Text("الأوراد")
                    .font(.system(size: 52, weight: .bold))
                    .foregroundColor(Color(hex: "#E8C766"))
                Text("AWRAD")
                    .font(.system(size: 15, weight: .bold))
                    .tracking(6)
                    .foregroundColor(.white.opacity(0.85))
                Text("Daily litanies · 189 adhkar · 7 sections")
                    .font(.subheadline)
                    .foregroundColor(.white.opacity(0.75))
            }
            .padding(.vertical, 44)
        }
        .accessibilityLabel(
            "Awrad cover. Daily litanies, 189 adhkar, 7 sections.")
    }
}

// MARK: - Khatmah details (% / Resume / Mark done / read-up-to /
// Restart confirm / Daily Wird)

public struct GoldenKhatmah4View: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    // Same persisted keys as GoldenKhatmahView, so the two
    // screens can never disagree.
    @AppStorage("ag.khatmah.active") private var active = false
    @AppStorage("ag.khatmah.days") private var days = 30
    @AppStorage("ag.khatmah.page") private var page = 1
    @AppStorage("ag.khatmah.occasion")
    private var occasion = "Personal wird"
    @AppStorage("ag.khatmah.reminder") private var reminder = true
    @AppStorage("ag.khatmah.continuous")
    private var continuous = false
    @AppStorage("ag.khatmah.started") private var started = 0.0
    @State private var readUpTo = 1
    @State private var confirmRestart = false
    @State private var showCreate = false
    public init() {}

    private var pagesPerDay: Int {
        max(1, Int(ceil(604.0 / Double(max(days, 1)))))
    }
    private var readPages: Int { min(604, max(0, page - 1)) }
    private var progress: Double { Double(readPages) / 604.0 }
    private var percent: Int { Int((progress * 100).rounded()) }
    private var dayNumber: Int {
        guard started > 0 else { return 1 }
        let elapsed = Int((Date().timeIntervalSince1970 - started)
                          / 86_400)
        return min(days, elapsed + 1)
    }
    private var wirdEnd: Int { min(604, page + pagesPerDay - 1) }

    public var body: some View {
        GScreen("Khatmah details",
                subtitle: active
                    ? "\(occasion) · day \(dayNumber) of \(days)"
                    : "Finish the Quran, gently and steadily",
                showBack: true) {
            if active { details } else { empty }
        }
        .onAppear { readUpTo = readPages }
        .sheet(isPresented: $showCreate) {
            GoldenKhatmahCreateView { chosenDays, chosenOccasion,
                                      remind, cont in
                days = chosenDays; occasion = chosenOccasion
                reminder = remind; continuous = cont
                page = 1; started = Date().timeIntervalSince1970
                active = true
            }
        }
        .confirmationDialog("Restart this khatmah?",
                            isPresented: $confirmRestart,
                            titleVisibility: .visible) {
            Button("Restart from page 1", role: .destructive) {
                page = 1
                started = Date().timeIntervalSince1970
                store.wirdDoneToday = false
                readUpTo = 0
            }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("Your place returns to Al-Fatihah and the plan "
                 + "starts again today. Reading history is kept.")
        }
    }

    private var empty: some View {
        GCard {
            VStack(spacing: 14) {
                OrnateQuranCover(compact: true)
                    .frame(width: 150, height: 200)
                Text("No khatmah yet")
                    .font(.system(size: 20, weight: .bold))
                    .foregroundColor(t.textColor)
                Text("Choose a duration and Quran Tayiba will "
                     + "portion the 604 pages into a calm daily wird.")
                    .font(.subheadline).foregroundColor(t.mutedColor)
                    .multilineTextAlignment(.center)
                GBrownPill("Add khatmah", icon: "plus") {
                    showCreate = true
                }
            }
            .frame(maxWidth: .infinity)
        }
    }

    private var details: some View {
        VStack(spacing: 16) {
            GCard {
                VStack(spacing: 14) {
                    HStack {
                        VStack(alignment: .leading, spacing: 3) {
                            Text(occasion).font(.headline)
                                .foregroundColor(t.textColor)
                            Text("Page \(page) of 604 · "
                                 + "\(readPages) pages read")
                                .font(.footnote)
                                .foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        if continuous { GBadge("Continuous") }
                    }
                    ProgressRing(progress: progress,
                                 label: "\(percent)%")
                    GoldProgressRule(progress: progress)
                    Text("Today's wird: pages \(page)–\(wirdEnd) "
                         + "(\(pagesPerDay) pages)")
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(t.primaryColor)
                        .frame(maxWidth: .infinity,
                               alignment: .leading)
                }
            }
            NavigationLink { GoldenMushafView(page: page) } label: {
                HStack(spacing: 8) {
                    Image(systemName: "book.pages")
                    Text("Resume · page \(page)")
                        .font(.system(size: 16, weight: .bold))
                }
                .foregroundColor(t.onPrimaryColor)
                .frame(maxWidth: .infinity, minHeight: 54)
                .background(t.primaryColor).clipShape(Capsule())
            }
            GCard {
                VStack(spacing: 12) {
                    Button { markDone() } label: {
                        GRow(icon: "checkmark.circle",
                             title: "Mark today's wird done",
                             subtitle: "Advance \(pagesPerDay) pages "
                                + "to page \(min(604, wirdEnd + 1))")
                    }
                    .buttonStyle(.plain)
                    Divider()
                    readUpToPicker
                    Divider()
                    Toggle(isOn: $reminder) {
                        GRow(icon: "bell", title: "Daily reminder",
                             subtitle: "Once, at a calm time",
                             chevron: false)
                    }
                    .tint(t.primaryColor)
                    Divider()
                    Button(role: .destructive) {
                        confirmRestart = true
                    } label: {
                        GRow(icon: "arrow.counterclockwise",
                             title: "Restart khatmah",
                             subtitle: "Begin again from Al-Fatihah")
                    }
                    .buttonStyle(.plain)
                }
            }
            wirdList
        }
    }

    private var readUpToPicker: some View {
        VStack(alignment: .leading, spacing: 10) {
            GRow(icon: "bookmark", title: "I have read up to",
                 subtitle: "Set your place by page",
                 value: "Page \(readUpTo)", chevron: false)
            Slider(value: Binding(
                get: { Double(readUpTo) },
                set: { readUpTo = Int($0.rounded()) }),
                   in: 0...604, step: 1)
                .tint(t.primaryColor)
                .accessibilityLabel("Read up to page \(readUpTo)")
            HStack(spacing: 8) {
                ForEach([0, 100, 200, 302, 400, 500, 604],
                        id: \.self) { value in
                    GChip("\(value)", selected: readUpTo == value) {
                        readUpTo = value
                    }
                }
            }
            Stepper("Page \(readUpTo)", value: $readUpTo,
                    in: 0...604)
            GBrownPill("Save place · resume at page "
                       + "\(min(604, readUpTo + 1))",
                       icon: "checkmark") {
                page = min(604, max(1, readUpTo + 1))
                if readUpTo >= 604 && continuous {
                    page = 1
                    started = Date().timeIntervalSince1970
                }
            }
        }
    }

    private func markDone() {
        page = min(604, wirdEnd + 1)
        store.wirdDoneToday = true
        readUpTo = readPages
        if page >= 604 && wirdEnd >= 604 && continuous {
            page = 1
            started = Date().timeIntervalSince1970
            readUpTo = 0
        }
    }

    private struct WirdDay {
        let number: Int
        let date: Date
        let start: Int
        let end: Int
        let isDone: Bool
        let isCurrent: Bool
    }
    private var wirdDays: [WirdDay] {
        let cal = Calendar.current
        let startDate = started > 0
            ? Date(timeIntervalSince1970: started) : Date()
        let firstDay = cal.startOfDay(for: startDate)
        let needed = Int(ceil(604.0 / Double(pagesPerDay)))
        let totalDays = min(max(1, days), max(1, needed))
        var currentAssigned = false
        return (1...totalDays).map { i in
            let start = min(604, (i - 1) * pagesPerDay + 1)
            let end = min(604, i * pagesPerDay)
            let done = end < page
            let current = !done && !currentAssigned
            if current { currentAssigned = true }
            return WirdDay(
                number: i,
                date: cal.date(byAdding: .day, value: i - 1,
                               to: firstDay) ?? firstDay,
                start: start, end: end,
                isDone: done, isCurrent: current)
        }
    }

    private var wirdList: some View {
        let list = wirdDays
        return VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Daily Wird",
                          trailing: "\(pagesPerDay) pages a day")
            GCard {
                LazyVStack(alignment: .leading, spacing: 2) {
                    ForEach(list, id: \.number) { wird in
                        if wird.isCurrent {
                            NavigationLink {
                                GoldenMushafView(page: wird.start)
                            } label: { wirdRow(wird) }
                            .buttonStyle(.plain)
                        } else {
                            wirdRow(wird)
                        }
                        if wird.number < list.count { Divider() }
                    }
                }
            }
            Text("Tap the current wird to resume in the Mushaf. "
                 + "Dates run from the day this khatmah started.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func wirdRow(_ wird: WirdDay) -> some View {
        let isToday = Calendar.current.isDateInToday(wird.date)
        let state = wird.isDone ? "Done"
            : (wird.isCurrent ? "Current" : "Upcoming")
        return HStack(spacing: 12) {
            Image(systemName: wird.isDone
                  ? "checkmark.circle.fill"
                  : (wird.isCurrent ? "book.pages" : "circle"))
                .foregroundColor(wird.isCurrent ? t.primaryColor
                                                : t.mutedColor)
                .frame(width: 38, height: 38)
                .background(t.primaryColor.opacity(
                    wird.isCurrent ? 0.14 : 0.07))
                .clipShape(Circle())
            VStack(alignment: .leading, spacing: 2) {
                Text("Wird \(wird.number) · "
                     + wird.date.formatted(date: .abbreviated,
                                           time: .omitted)
                     + (isToday ? " · Today" : ""))
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(t.textColor)
                Text("Pages \(wird.start)–\(wird.end) · \(state)")
                    .font(.footnote).foregroundColor(t.mutedColor)
            }
            Spacer()
            if wird.isCurrent {
                Image(systemName: "chevron.right")
                    .font(.footnote.weight(.semibold))
                    .foregroundColor(t.mutedColor.opacity(0.7))
            }
        }
        .contentShape(Rectangle())
        .padding(.vertical, 4)
        .opacity(wird.isDone ? 0.65 : 1)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(
            "Wird \(wird.number), pages \(wird.start) to "
            + "\(wird.end), \(state)")
    }
}

// MARK: - Qibla map-style (pins / 200 nearby sample / zoom /
// globe / bearing / distance / mosque card + directions)

public struct V4Mosque: Identifiable {
    public let id: Int
    public let name: String
    public let coordinate: CLLocationCoordinate2D
    public let distanceKm: Double
    public let bearing: Double
}

public enum V4Qibla {
    public static func haversineKm(
        _ a: CLLocationCoordinate2D,
        _ b: CLLocationCoordinate2D) -> Double {
        let r = 6371.0
        let dLat = (b.latitude - a.latitude) * .pi / 180
        let dLon = (b.longitude - a.longitude) * .pi / 180
        let lat1 = a.latitude * .pi / 180
        let lat2 = b.latitude * .pi / 180
        let h = sin(dLat / 2) * sin(dLat / 2)
            + cos(lat1) * cos(lat2) * sin(dLon / 2) * sin(dLon / 2)
        return r * 2 * atan2(sqrt(h), sqrt(1 - h))
    }
    public static func bearingDegrees(
        from a: CLLocationCoordinate2D,
        to b: CLLocationCoordinate2D) -> Double {
        let lat1 = a.latitude * .pi / 180
        let lat2 = b.latitude * .pi / 180
        let dLon = (b.longitude - a.longitude) * .pi / 180
        let y = sin(dLon) * cos(lat2)
        let x = cos(lat1) * sin(lat2)
            - sin(lat1) * cos(lat2) * cos(dLon)
        return (atan2(y, x) * 180 / .pi + 360)
            .truncatingRemainder(dividingBy: 360)
    }
    /// 200 deterministic SAMPLE mosques around the centre,
    /// sorted closest first. Labelled sample everywhere they
    /// appear — never presented as real places.
    public static func sampleMosques(
        centre: CLLocationCoordinate2D) -> [V4Mosque] {
        (0..<200).map { i in
            // Golden-angle spiral: even, deterministic spread.
            let angle = Double(i) * 2.399963
            let radius = 0.004 + 0.055 * sqrt(Double(i) / 200.0)
            let coord = CLLocationCoordinate2D(
                latitude: centre.latitude + radius * cos(angle),
                longitude: centre.longitude
                    + radius * sin(angle)
                    / max(0.2, cos(centre.latitude * .pi / 180)))
            return V4Mosque(
                id: i,
                name: "Sample Mosque \(i + 1)",
                coordinate: coord,
                distanceKm: haversineKm(centre, coord),
                bearing: bearingDegrees(from: centre, to: coord))
        }
        .sorted { $0.distanceKm < $1.distanceKm }
    }
}

public struct GoldenQibla4View: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var location: LocationService
    @Environment(\.agTokens) private var t
    @State private var mode = "Map"
    @State private var zoom = 1.0
    @State private var pickedName = "Dubai (preset)"
    @State private var centre = CLLocationCoordinate2D(
        latitude: 25.2048, longitude: 55.2708)
    @State private var selectedID: Int? = nil
    @State private var shown = 20
    public init() {}

    private let presets: [(name: String, lat: Double, lon: Double)] = [
        ("Dubai", 25.2048, 55.2708), ("Abu Dhabi", 24.4539, 54.3773),
        ("Sharjah", 25.3463, 55.4209), ("Makkah", 21.4225, 39.8262),
        ("Madinah", 24.4672, 39.6111), ("London", 51.5074, -0.1278),
        ("Kuala Lumpur", 3.1390, 101.6869),
    ]
    private var mosques: [V4Mosque] {
        V4Qibla.sampleMosques(centre: centre)
    }
    private var selected: V4Mosque? {
        mosques.first { $0.id == selectedID } ?? mosques.first
    }
    private var bearing: Double {
        QiblaMath.bearing(latitude: centre.latitude,
                          longitude: centre.longitude)
    }
    private var distance: Double {
        QiblaMath.distanceKm(latitude: centre.latitude,
                             longitude: centre.longitude)
    }

    public var body: some View {
        GScreen("Qibla & mosques",
                subtitle: "From \(pickedName) · 200 nearby (sample)",
                showBack: true) {
            HStack(spacing: 8) {
                ForEach(["Map", "Satellite", "Globe"], id: \.self) {
                    value in
                    GChip(value, selected: mode == value) {
                        mode = value
                    }
                }
                Spacer()
                GChip("−", selected: false) {
                    zoom = max(0.5, zoom - 0.25)
                }
                .accessibilityLabel("Zoom out")
                Text("\(Int((zoom * 100).rounded()))%")
                    .font(.footnote.weight(.bold))
                    .foregroundColor(t.primaryColor).monospacedDigit()
                GChip("+", selected: false) {
                    zoom = min(3, zoom + 0.25)
                }
                .accessibilityLabel("Zoom in")
            }
            mapCard
            bearingCard
            locationPicker
            if let selected { mosqueCard(selected) }
            nearbyList
            NavigationLink { GoldenQiblaView() } label: {
                GRow(icon: "location.north.line",
                     title: "Compass & live map",
                     subtitle: "Heading needle and satellite map")
            }
            Text("Nearby mosques are 200 deterministic sample pins "
                 + "around the chosen place, labelled sample, "
                 + "until the licensed places feed is connected. "
                 + "Bearing and distance to the Kaaba are real "
                 + "great-circle maths, offline.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .onAppear { location.request() }
        .onChange(of: location.coordinate?.latitude) { _ in
            if let coordinate = location.coordinate {
                centre = coordinate
                pickedName = "your location"
            }
        }
    }

    private var mapCard: some View {
        ZStack(alignment: .bottomLeading) {
            Canvas { context, size in
                drawMap(context: context, size: size)
            }
            .frame(height: 320)
            .clipShape(RoundedRectangle(cornerRadius: 20))
            .overlay(RoundedRectangle(cornerRadius: 20)
                .stroke(t.borderColor, lineWidth: 1))
            Text(mode == "Globe"
                 ? "Globe · gold arc to the Kaaba"
                 : "\(mode) style · sample pins in brown")
                .font(.caption.weight(.semibold))
                .foregroundColor(t.textColor)
                .padding(.horizontal, 10).padding(.vertical, 6)
                .background(t.cardColor.opacity(0.92))
                .clipShape(Capsule())
                .padding(10)
        }
        .accessibilityLabel(
            "\(mode) view with mosque pins around \(pickedName). "
            + "Qibla bearing \(Int(bearing.rounded())) degrees.")
    }

    private func drawMap(context: GraphicsContext, size: CGSize) {
        let rect = CGRect(origin: .zero, size: size)
        if mode == "Globe" {
            context.fill(Path(rect),
                         with: .color(Color(hex: "#0D1A38")))
            let centrePoint = CGPoint(x: size.width / 2,
                                      y: size.height / 2)
            let radius = min(size.width, size.height) * 0.42 * zoom
            let globe = Path(ellipseIn: CGRect(
                x: centrePoint.x - radius,
                y: centrePoint.y - radius,
                width: radius * 2, height: radius * 2))
            context.fill(globe,
                         with: .color(Color(hex: "#1D5FA8")
                            .opacity(0.85)))
            context.stroke(globe,
                           with: .color(t.goldColor), lineWidth: 2)
            // Meridians / parallels (original line work).
            for i in -2...2 {
                let f = CGFloat(i) / 3
                var meridian = Path()
                meridian.addEllipse(in: CGRect(
                    x: centrePoint.x - radius * abs(1 - abs(f)),
                    y: centrePoint.y - radius,
                    width: radius * 2 * abs(1 - abs(f)),
                    height: radius * 2))
                context.stroke(meridian,
                               with: .color(.white.opacity(0.35)),
                               lineWidth: 1)
                var parallel = Path()
                parallel.move(to: CGPoint(
                    x: centrePoint.x - radius,
                    y: centrePoint.y + radius * f))
                parallel.addLine(to: CGPoint(
                    x: centrePoint.x + radius,
                    y: centrePoint.y + radius * f))
                context.stroke(parallel,
                               with: .color(.white.opacity(0.35)),
                               lineWidth: 1)
            }
            // You -> Kaaba arc, by bearing.
            let a = bearing * .pi / 180
            let kaaba = CGPoint(
                x: centrePoint.x + radius * 0.78 * CGFloat(sin(a)),
                y: centrePoint.y - radius * 0.78 * CGFloat(cos(a)))
            var arc = Path()
            arc.move(to: centrePoint)
            arc.addQuadCurve(
                to: kaaba,
                control: CGPoint(
                    x: (centrePoint.x + kaaba.x) / 2,
                    y: min(centrePoint.y, kaaba.y) - radius * 0.35))
            context.stroke(arc, with: .color(t.goldColor),
                           lineWidth: 3)
            context.fill(Path(ellipseIn: CGRect(
                x: kaaba.x - 9, y: kaaba.y - 9,
                width: 18, height: 18)),
                         with: .color(Color(hex: "#14264A")))
            context.stroke(Path(ellipseIn: CGRect(
                x: kaaba.x - 9, y: kaaba.y - 9,
                width: 18, height: 18)),
                           with: .color(t.goldColor), lineWidth: 2)
            context.fill(Path(ellipseIn: CGRect(
                x: centrePoint.x - 7, y: centrePoint.y - 7,
                width: 14, height: 14)),
                         with: .color(.white))
            return
        }
        // Map / Satellite style: original drawn street grid.
        context.fill(Path(rect), with: .color(
            mode == "Satellite" ? Color(hex: "#2E4A38")
                                : Color(hex: "#E9E4D8")))
        let step = 56 * zoom
        var x = step
        while x < size.width {
            var line = Path()
            line.move(to: CGPoint(x: x, y: 0))
            line.addLine(to: CGPoint(x: x, y: size.height))
            context.stroke(line,
                           with: .color(.white.opacity(0.75)),
                           lineWidth: 10)
            x += step
        }
        var y = step
        while y < size.height {
            var line = Path()
            line.move(to: CGPoint(x: 0, y: y))
            line.addLine(to: CGPoint(x: size.width, y: y))
            context.stroke(line,
                           with: .color(.white.opacity(0.75)),
                           lineWidth: 10)
            y += step
        }
        let me = CGPoint(x: size.width / 2, y: size.height / 2)
        // Qibla ray.
        let a = bearing * .pi / 180
        var ray = Path()
        ray.move(to: me)
        ray.addLine(to: CGPoint(
            x: me.x + 190 * CGFloat(sin(a)),
            y: me.y - 190 * CGFloat(cos(a))))
        context.stroke(ray, with: .color(t.primaryColor),
                       lineWidth: 4)
        // Pins: nearest 36 sample mosques, spread by zoom.
        for mosque in mosques.prefix(36) {
            let dx = (mosque.coordinate.longitude
                      - centre.longitude) * 2600 * zoom
            let dy = (centre.latitude
                      - mosque.coordinate.latitude) * 2600 * zoom
            let p = CGPoint(x: me.x + CGFloat(dx),
                            y: me.y + CGFloat(dy))
            guard rect.insetBy(dx: -20, dy: -20).contains(p)
            else { continue }
            let isSelected = mosque.id == selected?.id
            let r: CGFloat = isSelected ? 13 : 9
            context.fill(Path(ellipseIn: CGRect(
                x: p.x - r, y: p.y - r, width: r * 2, height: r * 2)),
                         with: .color(t.primaryColor))
            context.fill(Path(ellipseIn: CGRect(
                x: p.x - 3.5, y: p.y - 3.5, width: 7, height: 7)),
                         with: .color(.white))
            if isSelected {
                context.stroke(Path(ellipseIn: CGRect(
                    x: p.x - r - 4, y: p.y - r - 4,
                    width: (r + 4) * 2, height: (r + 4) * 2)),
                               with: .color(t.goldColor),
                               lineWidth: 2.5)
            }
        }
        context.fill(Path(ellipseIn: CGRect(
            x: me.x - 9, y: me.y - 9, width: 18, height: 18)),
                     with: .color(Color(hex: "#1D5FA8")))
        context.stroke(Path(ellipseIn: CGRect(
            x: me.x - 9, y: me.y - 9, width: 18, height: 18)),
                       with: .color(.white), lineWidth: 3.5)
    }

    private var bearingCard: some View {
        GCard {
            HStack(spacing: 18) {
                ZStack {
                    Circle().stroke(t.borderColor, lineWidth: 2)
                    ForEach(0..<12, id: \.self) { tick in
                        Rectangle().fill(t.mutedColor.opacity(0.6))
                            .frame(width: 2,
                                   height: tick % 3 == 0 ? 12 : 7)
                            .offset(y: -62)
                            .rotationEffect(
                                .degrees(Double(tick) * 30))
                    }
                    Text("N").font(.caption.weight(.bold))
                        .foregroundColor(t.mutedColor)
                        .offset(y: -44)
                    VStack(spacing: 0) {
                        Image(systemName: "location.north.fill")
                            .font(.title)
                            .foregroundColor(t.primaryColor)
                        Rectangle().fill(t.primaryColor)
                            .frame(width: 3, height: 34)
                    }
                    .offset(y: -22)
                    .rotationEffect(
                        .degrees(bearing - location.heading))
                    EightPointStar().fill(t.goldColor)
                        .frame(width: 16, height: 16)
                }
                .frame(width: 140, height: 140)
                VStack(alignment: .leading, spacing: 6) {
                    Text("Qibla direction").font(.headline)
                        .foregroundColor(t.textColor)
                    Text("\(Int(bearing.rounded()))° from north")
                        .font(.system(size: 26, weight: .bold,
                                      design: .rounded))
                        .foregroundColor(t.primaryColor)
                        .monospacedDigit()
                    Text("\(Int(distance.rounded())) km to the Kaaba")
                        .font(.subheadline)
                        .foregroundColor(t.mutedColor)
                    Text(location.coordinate == nil
                         ? "From the labelled place until location "
                           + "is allowed."
                         : "Needle follows your live heading.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
                Spacer()
            }
        }
    }

    private var locationPicker: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Location")
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    GChip("Use my location",
                          selected: pickedName == "your location") {
                        location.request()
                    }
                    ForEach(Array(presets.enumerated()),
                            id: \.offset) { _, preset in
                        GChip(preset.name,
                              selected: pickedName == preset.name) {
                            centre = CLLocationCoordinate2D(
                                latitude: preset.lat,
                                longitude: preset.lon)
                            pickedName = preset.name
                            selectedID = nil
                            shown = 20
                        }
                    }
                }
                .padding(.vertical, 2)
            }
            Text("Precise location stays on this device. A preset "
                 + "is always labelled, never silently wrong.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func mosqueCard(_ mosque: V4Mosque) -> some View {
        GCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 12) {
                    Image(systemName: "building.columns")
                        .foregroundColor(t.primaryColor)
                        .frame(width: 44, height: 44)
                        .background(t.primaryColor.opacity(0.10))
                        .clipShape(Circle())
                    VStack(alignment: .leading, spacing: 2) {
                        Text(mosque.name).font(.headline)
                            .foregroundColor(t.textColor)
                        Text(String(
                            format: "%.1f km · %d° from %@ · sample pin",
                            mosque.distanceKm,
                            Int(mosque.bearing.rounded()),
                            pickedName))
                            .font(.footnote)
                            .foregroundColor(t.mutedColor)
                    }
                    Spacer()
                    GBadge("Sample")
                }
                HStack(spacing: 10) {
                    GBrownPill("Directions", icon: "arrow.triangle.turn.up.right.diamond") {
                        openDirections(to: mosque)
                    }
                    ShareLink(item: "\(mosque.name) (sample pin) — "
                              + String(format: "%.1f km from %@",
                                       mosque.distanceKm,
                                       pickedName)
                              + " in Quran Tayiba.") {
                        Label("Share",
                              systemImage: "square.and.arrow.up")
                            .font(.system(size: 16, weight: .semibold))
                            .foregroundColor(t.primaryColor)
                            .frame(maxWidth: .infinity,
                                   minHeight: 54)
                            .background(t.cardColor)
                            .overlay(Capsule().stroke(
                                t.primaryColor.opacity(0.45),
                                lineWidth: 1))
                            .clipShape(Capsule())
                    }
                }
            }
        }
    }

    private func openDirections(to mosque: V4Mosque) {
        let placemark = MKPlacemark(coordinate: mosque.coordinate)
        let item = MKMapItem(placemark: placemark)
        item.name = mosque.name + " (sample)"
        item.openInMaps(launchOptions: [
            MKLaunchOptionsDirectionsModeKey:
                MKLaunchOptionsDirectionsModeWalking,
        ])
    }

    private var nearbyList: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Nearby mosques",
                          trailing: "200 nearby · sample")
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(mosques.prefix(shown).enumerated()),
                            id: \.element.id) { i, mosque in
                        Button { selectedID = mosque.id } label: {
                            GRow(
                                icon: "building.columns",
                                title: mosque.name,
                                subtitle: String(
                                    format: "%.1f km · %d° · sample",
                                    mosque.distanceKm,
                                    Int(mosque.bearing.rounded())),
                                value: mosque.id == selected?.id
                                    ? "Selected" : nil)
                        }
                        .buttonStyle(.plain)
                        if i < min(shown, mosques.count) - 1 {
                            Divider()
                        }
                    }
                }
            }
            if shown < mosques.count {
                GWhitePill("Show more (\(mosques.count - shown) "
                           + "more sample mosques)",
                           icon: "chevron.down") {
                    shown = min(mosques.count, shown + 40)
                }
            }
        }
    }
}

// MARK: - Statistics (Reading / Athkar / Misbaha, periods,
// More Insights, Smart Reminder, local privacy)

public struct GoldenStatistics4View: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var tab = "Reading"
    @State private var period = "Week"
    @State private var tick = 0
    public init() {}

    private struct DayValue {
        let date: Date
        let key: String
        let reading: Int
        let athkar: Int
        let misbaha: Int
        func value(_ tab: String) -> Int {
            switch tab {
            case "Athkar": return athkar
            case "Misbaha": return misbaha
            default: return reading
            }
        }
        var total: Int { reading + athkar + misbaha }
    }

    private var days14: [DayValue] {
        _ = tick
        let log = TayibaReadingLog.loadLog()
        let cal = Calendar(identifier: .gregorian)
        return (0..<14).reversed().map { offset in
            let date = cal.date(byAdding: .day, value: -offset,
                                to: Date()) ?? Date()
            let key = TayibaReadingLog.dayKey(date)
            let bucket = store.dailyStats[key] ?? [:]
            return DayValue(
                date: date, key: key,
                reading: log[key]?.count ?? 0,
                athkar: bucket["athkar"] ?? 0,
                misbaha: bucket["misbaha"] ?? 0)
        }
    }
    private var periodDays: Int {
        switch period {
        case "Today": return 1
        case "Month": return 30
        case "All": return 3650
        default: return 7
        }
    }
    private func periodTotal(_ name: String) -> Int {
        if period == "All" {
            switch name {
            case "Reading":
                return Set(TayibaReadingLog.loadLog().values
                    .flatMap { $0 }).count
            case "Athkar":
                return store.counterCounts
                    .filter { $0.key.hasPrefix("athkar-") }
                    .values.reduce(0, +)
            default:
                return store.istighfarLifetime
                    + store.counterCounts
                        .filter { $0.key.hasPrefix("v3-") }
                        .values.reduce(0, +)
            }
        }
        // Month reads the full daily log, not only the 14-day
        // insight window.
        let log = TayibaReadingLog.loadLog()
        let cal = Calendar(identifier: .gregorian)
        var total = 0
        for offset in 0..<periodDays {
            let date = cal.date(byAdding: .day, value: -offset,
                                to: Date()) ?? Date()
            let key = TayibaReadingLog.dayKey(date)
            switch name {
            case "Reading": total += log[key]?.count ?? 0
            case "Athkar":
                total += store.dailyStats[key]?["athkar"] ?? 0
            default:
                total += store.dailyStats[key]?["misbaha"] ?? 0
            }
        }
        return total
    }
    private var unit: String {
        tab == "Reading" ? "pages" : "counted"
    }

    public var body: some View {
        GScreen("Statistics",
                subtitle: "Private, on-device only",
                showBack: true) {
            HStack(spacing: 8) {
                ForEach(["Reading", "Athkar", "Misbaha"],
                        id: \.self) { value in
                    GChip(value, selected: tab == value) {
                        tab = value
                    }
                }
            }
            HStack(spacing: 8) {
                ForEach(["Today", "Week", "Month", "All"],
                        id: \.self) { value in
                    GChip(value, selected: period == value) {
                        period = value
                    }
                }
            }
            summaryCard
            last14Card
            moreInsights
            weeklyReportCard
            smartReminderCard
            Text("Local privacy: statistics are computed from "
                 + "records on this device only. Nothing is "
                 + "uploaded, compared or ranked, and counts are "
                 + "a companion — never a score.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .onAppear { tick += 1 }
    }

    private var summaryCard: some View {
        let total = periodTotal(tab)
        let average = period == "All" ? 0
            : Double(total) / Double(max(1, periodDays))
        return GCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .firstTextBaseline) {
                    Text("\(total)")
                        .font(.system(size: 40, weight: .bold,
                                      design: .rounded))
                        .foregroundColor(t.primaryColor)
                        .monospacedDigit()
                    Text("\(unit) · \(tab.lowercased()) · "
                         + period.lowercased())
                        .font(.subheadline)
                        .foregroundColor(t.mutedColor)
                    Spacer()
                    if period != "All" {
                        Text(String(format: "avg %.1f/day", average))
                            .font(.footnote.weight(.semibold))
                            .foregroundColor(t.goldTextColor)
                            .monospacedDigit()
                    }
                }
                ForEach(["Reading", "Athkar", "Misbaha"],
                        id: \.self) { name in
                    let value = periodTotal(name)
                    let peak = max(1, ["Reading", "Athkar", "Misbaha"]
                        .map { periodTotal($0) }.max() ?? 1)
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text(name).font(.subheadline.weight(
                                name == tab ? .bold : .regular))
                                .foregroundColor(t.textColor)
                            Spacer()
                            Text("\(value)")
                                .font(.subheadline.weight(.bold))
                                .foregroundColor(t.primaryColor)
                                .monospacedDigit()
                        }
                        GoldProgressRule(
                            progress: Double(value) / Double(peak))
                    }
                }
                if total == 0 {
                    Text("Nothing recorded for \(tab.lowercased()) "
                         + "in this period yet. What you read and "
                         + "count will appear here, quietly.")
                        .font(.footnote).foregroundColor(t.mutedColor)
                }
            }
        }
    }

    private var last14Card: some View {
        let days = days14
        let values = days.map { $0.value(tab) }
        let peak = max(1, values.max() ?? 1)
        let f = DateFormatter(); f.dateFormat = "EEEEE"
        return VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Last 14 days", trailing: tab)
            GCard {
                HStack(alignment: .bottom, spacing: 5) {
                    ForEach(Array(days.enumerated()),
                            id: \.offset) { i, day in
                        VStack(spacing: 4) {
                            Text("\(values[i])")
                                .font(.caption2)
                                .foregroundColor(t.mutedColor)
                                .monospacedDigit()
                                .lineLimit(1)
                                .minimumScaleFactor(0.6)
                            RoundedRectangle(cornerRadius: 5)
                                .fill(values[i] > 0
                                      ? t.primaryColor
                                      : t.borderColor)
                                .frame(height: max(
                                    4, 64 * CGFloat(values[i])
                                        / CGFloat(peak)))
                            Text(f.string(from: day.date))
                                .font(.caption2)
                                .foregroundColor(t.mutedColor)
                        }
                        .frame(maxWidth: .infinity)
                        .accessibilityElement(children: .ignore)
                        .accessibilityLabel(
                            "\(tab), \(day.key): \(values[i])")
                    }
                }
                .frame(height: 104, alignment: .bottom)
            }
        }
    }

    private var moreInsights: some View {
        let days = days14
        let activeDays = days.filter { $0.total > 0 }.count
        let consistency = Int((Double(activeDays) / 14 * 100)
            .rounded())
        let shine = days.max { $0.total < $1.total }
        let last7 = days.suffix(7).reduce(0) { $0 + $1.total }
        let prior7 = days.prefix(7).reduce(0) { $0 + $1.total }
        let trend: String = {
            if prior7 == 0 {
                return last7 > 0
                    ? "A new beginning this week"
                    : "A quiet fortnight"
            }
            let pct = Int(((Double(last7 - prior7)
                            / Double(prior7)) * 100).rounded())
            if pct > 0 { return "Up \(pct)% on the week before" }
            if pct < 0 { return "Down \(abs(pct))% — gently, no shame" }
            return "Steady with the week before"
        }()
        let totals: [(String, Int)] = [
            ("Reading", days.reduce(0) { $0 + $1.reading }),
            ("Athkar", days.reduce(0) { $0 + $1.athkar }),
            ("Misbaha", days.reduce(0) { $0 + $1.misbaha }),
        ]
        let preferred = totals.max { $0.1 < $1.1 }
        return VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("More Insights")
            shineCard(shine: shine, activeDays: activeDays)
            GCard {
                VStack(spacing: 2) {
                    insightRow(
                        icon: "calendar.badge.checkmark",
                        title: "Consistency",
                        detail: "\(activeDays) of 14 days with "
                            + "reading or remembrance",
                        value: "\(consistency)%")
                    Divider()
                    insightRow(icon: "chart.line.uptrend.xyaxis",
                               title: "Trend",
                               detail: trend,
                               value: "\(last7) this week")
                    Divider()
                    insightRow(
                        icon: "heart",
                        title: "Preferred practice",
                        detail: (preferred?.1 ?? 0) > 0
                            ? "\(preferred?.0 ?? "—") leads your "
                              + "last 14 days"
                            : "Read or count and your preferred "
                              + "practice appears here",
                        value: (preferred?.1 ?? 0) > 0
                            ? "\(preferred?.1 ?? 0)" : nil)
                }
            }
        }
    }

    private func shineCard(shine: DayValue?,
                           activeDays: Int) -> some View {
        ZStack(alignment: .leading) {
            RoundedRectangle(cornerRadius: 20)
                .fill(LinearGradient(
                    colors: [Color(hex: "#B7791F"),
                             Color(hex: GoldenSpec.gold)],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing))
            VStack(alignment: .leading, spacing: 6) {
                Label("Your shine", systemImage: "sun.max.fill")
                    .font(.headline).foregroundColor(.white)
                if let shine, shine.total > 0 {
                    Text(shine.date.formatted(date: .complete,
                                              time: .omitted))
                        .font(.title3.weight(.bold))
                        .foregroundColor(.white)
                    Text("\(shine.reading) pages · \(shine.athkar) "
                         + "athkar · \(shine.misbaha) misbaha — "
                         + "your brightest of the last 14 days.")
                        .font(.subheadline)
                        .foregroundColor(.white.opacity(0.92))
                } else {
                    Text("Your shine is still to come")
                        .font(.title3.weight(.bold))
                        .foregroundColor(.white)
                    Text("One page or one dhikr today lights the "
                         + "first day. No streak to protect.")
                        .font(.subheadline)
                        .foregroundColor(.white.opacity(0.92))
                }
            }
            .padding(18)
        }
    }

    private func insightRow(icon: String, title: String,
                            detail: String,
                            value: String?) -> some View {
        GRow(icon: icon, title: title, subtitle: detail,
             value: value, chevron: false)
    }

    private var weeklyReportText: String {
        let days = days14.suffix(7)
        let pages = days.reduce(0) { $0 + $1.reading }
        let athkar = days.reduce(0) { $0 + $1.athkar }
        let misbaha = days.reduce(0) { $0 + $1.misbaha }
        let active = days.filter { $0.total > 0 }.count
        return "Quran Tayiba — my week\n"
            + "Reading: \(pages) pages\n"
            + "Athkar: \(athkar) counted\n"
            + "Misbaha: \(misbaha) counted\n"
            + "Active days: \(active) of 7\n"
            + "May Allah accept it from us all."
    }

    private var weeklyReportCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Weekly report")
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text(weeklyReportText)
                        .font(.subheadline)
                        .foregroundColor(t.textColor)
                    ShareLink(item: weeklyReportText) {
                        Label("Share weekly report",
                              systemImage: "square.and.arrow.up")
                            .font(.headline)
                            .foregroundColor(t.primaryColor)
                    }
                    Text("Sharing is always your choice, and the "
                         + "report contains only these totals.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
            }
        }
    }

    private var smartReminderCard: some View {
        let days = days14
        let activeDays = days.filter { $0.total > 0 }.count
        let suggestion = activeDays >= 10
            ? "You are steady — a short after-Fajr nudge keeps "
              + "the rhythm without noise."
            : (activeDays >= 4
               ? "After Maghrib suits a growing rhythm: athkar "
                 + "then a page of wird."
               : "Start tiny: one reminder after Fajr, one "
                 + "dhikr, one page. Presence over numbers.")
        return VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Smart Reminder")
            GCard {
                VStack(alignment: .leading, spacing: 12) {
                    Text(suggestion)
                        .font(.subheadline)
                        .foregroundColor(t.textColor)
                    Toggle(isOn: Binding(
                        get: { _ = tick
                               return V4Store.bool("smartReminder") },
                        set: { on in
                            V4Store.setBool("smartReminder", on)
                            tick += 1
                        })) {
                        GRow(icon: "bell.badge",
                             title: "Smart Reminder",
                             subtitle: "One gentle nudge, chosen "
                                + "from your local rhythm",
                             chevron: false)
                    }
                    .tint(t.primaryColor)
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(["After Fajr", "After Dhuhr",
                                     "After Asr", "After Maghrib",
                                     "After Isha"], id: \.self) {
                                value in
                                GChip(value, selected: V4Store.string(
                                    "smartReminderTime",
                                    "After Fajr") == value) {
                                    V4Store.setString(
                                        "smartReminderTime", value)
                                    tick += 1
                                }
                            }
                        }
                    }
                    Text("The suggestion is worked out on this "
                         + "device from your last 14 days. Your "
                         + "records never leave the phone, and the "
                         + "reminder follows your Alerts settings.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
            }
        }
    }
}

// MARK: - Misbaha completion share (generic)

public struct GoldenMisbahaCompletionView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage("ag.v3.dailyGoal") private var dailyGoal = 300
    public init() {}
    private var todayCount: Int {
        store.dailyStats[store.todayKey]?["misbaha"] ?? 0
    }
    private var goalMet: Bool {
        dailyGoal > 0 && todayCount >= dailyGoal
    }
    /// Generic by design: no counts, no name, no score.
    public static let genericShareText =
        "Alhamdulillah — I completed my dhikr in Quran Tayiba. "
        + "May Allah accept it from us all and keep our hearts "
        + "in His remembrance."
    public var body: some View {
        GScreen("Completion share",
                subtitle: "Generic — no counts ever shared",
                showBack: true) {
            GCard {
                VStack(spacing: 14) {
                    Image(systemName: goalMet
                          ? "trophy.fill" : "circle.dotted")
                        .font(.system(size: 52))
                        .foregroundColor(goalMet ? t.goldColor
                                                 : t.mutedColor)
                    Text(goalMet
                         ? "Daily goal complete — MashaAllah"
                         : "Your dhikr, kept private")
                        .font(.title3.weight(.bold))
                        .foregroundColor(t.textColor)
                        .multilineTextAlignment(.center)
                    Text("\(todayCount) of \(dailyGoal) today · "
                         + "lifetime istighfar "
                         + "\(store.istighfarLifetime). "
                         + "These numbers stay on this screen.")
                        .font(.subheadline)
                        .foregroundColor(t.mutedColor)
                        .multilineTextAlignment(.center)
                    GoldProgressRule(
                        progress: dailyGoal > 0
                            ? min(1, Double(todayCount)
                                  / Double(dailyGoal)) : 0)
                    ShareLink(item: Self.genericShareText) {
                        Label("Share completion (generic)",
                              systemImage: "square.and.arrow.up")
                            .font(.headline)
                            .foregroundColor(t.onPrimaryColor)
                            .frame(maxWidth: .infinity,
                                   minHeight: 54)
                            .background(t.primaryColor)
                            .clipShape(Capsule())
                    }
                    Text("The shared message is generic: it carries "
                         + "no count, goal, name or score — only "
                         + "gratitude, so sincerity stays protected.")
                        .font(.caption).foregroundColor(t.mutedColor)
                        .multilineTextAlignment(.center)
                    NavigationLink { GoldenMisbahaView() } label: {
                        Text("Open Misbaha").font(.headline)
                            .foregroundColor(t.primaryColor)
                    }
                }
                .frame(maxWidth: .infinity)
            }
        }
    }
}
