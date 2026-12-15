import SwiftUI
import MapKit
import CoreLocation
#if canImport(UIKit)
import UIKit
#endif

// MARK: - Athkar

/// Athkar, as recorded: category cards (Morning · Evening · Sleep ·
/// After Prayer · Awrad · Favorites) and the Hisn al-Muslim chapter
/// list. Texts are the sourced sample set until the reviewed Hisn
/// import lands — labelled, never padded.
public struct GoldenAthkarView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage(GoldenAthkarFavourites.storageKey) private var favouritesRaw = "[]"
    @State private var query = ""
    public init() {}

    private var categories: [(icon: String, title: String, arabic: String,
                              items: [DhikrItem])] {
        [
            ("sunrise", "Morning", "الصباح", ContentData.morningAdhkar),
            ("sunset", "Evening", "المساء", ContentData.eveningAdhkar),
            ("moon.zzz", "Sleep", "النوم", ContentData.sleepAdhkar),
            ("checkmark.circle", "After Prayer", "بعد الصلاة", ContentData.afterSalahAdhkar),
            ("book.pages", "Awrad", "الأوراد", ContentData.tasbihPresets),
            ("star", "Favorites", "المفضلة",
             GoldenAthkarFavourites.starredItems(raw: favouritesRaw)),
        ]
    }

    /// Search across every set by Arabic, transliteration,
    /// meaning, source or set name. Tapping a result opens its
    /// set counter at that dhikr; the star saves to Favorites.
    private var searchResults: [(setTitle: String, items: [DhikrItem],
                                 index: Int, item: DhikrItem)] {
        guard !query.trimmingCharacters(in: .whitespaces).isEmpty
        else { return [] }
        var results: [(String, [DhikrItem], Int, DhikrItem)] = []
        for set in GoldenAthkarFavourites.sets {
            for (index, item) in set.items.enumerated()
            where GoldenAthkarFavourites.matches(item, setTitle: set.title,
                                                 query: query) {
                results.append((set.title, set.items, index, item))
            }
        }
        return results
    }

    public var body: some View {
        GScreen("Athkar", subtitle: "Due now: \(store.dueAdhkarTitle)", showBack: true) {
            GoldenSearchField(query: $query,
                              placeholder: "Search dhikr or dua…")
            if !query.trimmingCharacters(in: .whitespaces).isEmpty {
                searchResultsCard
            } else {
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())],
                      spacing: 12) {
                ForEach(Array((categories).enumerated()), id: \.offset) { _, category in
                    NavigationLink {
                        GoldenAthkarSetView(
                            title: category.title,
                            items: category.items,
                            emptyMessage: category.title == "Favorites"
                                ? "Star a dhikr in any set and it will be saved here in Favorites."
                                : nil)
                    } label: {
                        GCard(padding: 16) {
                            VStack(alignment: .leading, spacing: 8) {
                                HStack {
                                    Image(systemName: category.icon)
                                        .foregroundColor(t.primaryColor)
                                        .frame(width: 42, height: 42)
                                        .background(t.primaryColor.opacity(0.10))
                                        .clipShape(Circle())
                                    Spacer()
                                    Text(category.arabic)
                                        .font(.system(size: 18, weight: .semibold))
                                        .foregroundColor(t.goldTextColor)
                                }
                                Text(category.title)
                                    .font(.system(size: 17, weight: .bold))
                                    .foregroundColor(t.textColor)
                                Text(category.items.isEmpty
                                     ? (category.title == "Favorites"
                                        ? "Star a dhikr to save it here"
                                        : "Nothing saved yet")
                                     : "\(category.items.count) adhkar")
                                    .font(.footnote).foregroundColor(t.mutedColor)
                            }
                        }
                    }
                    .buttonStyle(.plain)
                }
            }

            NavigationLink { GoldenAthkar4View() } label: {
                GRow(icon: "sun.max",
                     title: "Athkar sets & Awrad",
                     subtitle: "Morning 24 · Evening 22 · Sleep 15 · After 15 · Awrad 189")
            }
            GSectionTitle("Hisn al-Muslim")
            GCard {
                VStack(spacing: 2) {
                    ForEach(ContentData.hisnChapterGroups, id: \.self) { group in
                        NavigationLink { HisnView() } label: {
                            GRow(icon: "shield", title: group,
                                 subtitle: "Fortress of the Muslim chapters")
                        }
                        if group != ContentData.hisnChapterGroups.last { Divider() }
                    }
                }
            }
            Text("132 Hisn chapters ship after scholarly review of the verified text; the sets above are sourced samples.")
                .font(.caption).foregroundColor(t.mutedColor)

            GCard {
                VStack(spacing: 2) {
                    NavigationLink { CustomAthkarView() } label: {
                        GRow(icon: "plus.circle", title: "My own athkar",
                             subtitle: store.customAthkar.isEmpty
                                 ? "Add personal adhkar and duas"
                                 : "\(store.customAthkar.count) saved · add more",
                             value: store.customAthkar.isEmpty
                                 ? nil : "\(store.customAthkar.count)")
                    }
                    Divider()
                    NavigationLink { PersonalDuasView() } label: {
                        GRow(icon: "hands.sparkles", title: "Personal duas",
                             subtitle: "Your words, kept private")
                    }
                    Divider()
                    NavigationLink { RabbanaView() } label: {
                        GRow(icon: "text.book.closed", title: "Rabbana duas",
                             subtitle: "Quranic duas with references")
                    }
                }
            }
            }
        }
    }

    private var searchResultsCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Results",
                          trailing: searchResults.isEmpty
                              ? nil : "\(searchResults.count)")
            GCard {
                if searchResults.isEmpty {
                    Text("No dhikr or dua matches “\(query)”. Try part "
                         + "of the transliteration, meaning or source.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                } else {
                    VStack(spacing: 2) {
                        ForEach(Array(searchResults.enumerated()),
                                id: \.offset) { i, result in
                            HStack(spacing: 4) {
                                NavigationLink {
                                    GoldenAthkarSetView(
                                        title: result.setTitle,
                                        items: result.items,
                                        startIndex: result.index)
                                } label: {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(result.item.transliteration)
                                            .font(.headline)
                                            .foregroundColor(t.textColor)
                                            .lineLimit(1)
                                        Text("\(result.setTitle) · \(result.item.source)")
                                            .font(.footnote)
                                            .foregroundColor(t.mutedColor)
                                            .lineLimit(1)
                                        Text(result.item.meaning)
                                            .font(.footnote)
                                            .foregroundColor(t.mutedColor)
                                            .lineLimit(2)
                                    }
                                    .frame(maxWidth: .infinity,
                                           alignment: .leading)
                                    .contentShape(Rectangle())
                                }
                                .buttonStyle(.plain)
                                AthkarStarButton(item: result.item)
                            }
                            .padding(.vertical, 4)
                            if i < searchResults.count - 1 { Divider() }
                        }
                    }
                }
            }
        }
    }
}

/// One athkar set, as recorded: counter card with Arabic +
/// translation + source, big brown circle count, progress through
/// the set, and a quiet "Wird complete" ending. No streak shame.
public struct GoldenAthkarSetView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public let title: String
    public let items: [DhikrItem]
    public let emptyMessage: String?
    @State private var index: Int
    @State private var count = 0
    public init(title: String, items: [DhikrItem], startIndex: Int = 0,
                emptyMessage: String? = nil) {
        self.title = title; self.items = items
        self.emptyMessage = emptyMessage
        _index = State(initialValue: items.isEmpty
                       ? 0 : min(max(0, startIndex), items.count - 1))
    }

    private var item: DhikrItem? { items.indices.contains(index) ? items[index] : nil }
    private var finished: Bool { index >= items.count }

    public var body: some View {
        GScreen(title, subtitle: items.isEmpty ? nil
                : "\(min(index + 1, items.count)) of \(items.count)",
                showBack: true) {
            if items.isEmpty {
                GCard {
                    VStack(spacing: 10) {
                        CompletionArch()
                        Text(emptyMessage
                             ?? "Nothing here yet. Add your own athkar and they will appear under My own athkar.")
                            .font(.subheadline).foregroundColor(t.mutedColor)
                            .multilineTextAlignment(.center)
                        NavigationLink { CustomAthkarView() } label: {
                            Text("Add athkar").font(.headline)
                                .foregroundColor(t.primaryColor)
                        }
                    }
                }
            } else if finished {
                wirdComplete
            } else if let item {
                progressBar
                counterCard(item)
                brownCounter(item)
                HStack(spacing: 10) {
                    GWhitePill("Previous", icon: "chevron.left") {
                        if index > 0 { index -= 1; count = 0 }
                    }
                    GWhitePill("Skip", icon: "chevron.right") {
                        index += 1; count = 0
                    }
                }
            }
        }
    }

    private var progressBar: some View {
        VStack(alignment: .leading, spacing: 6) {
            GoldProgressRule(progress: items.isEmpty ? 0
                             : Double(index) / Double(items.count))
            Text("\(index) of \(items.count) completed")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func counterCard(_ item: DhikrItem) -> some View {
        GCard {
            VStack(alignment: .leading, spacing: 12) {
                ArabicText(item.arabic, font: .system(size: 27))
                Text(item.transliteration)
                    .font(.subheadline.italic()).foregroundColor(t.mutedColor)
                Text(item.meaning)
                    .font(.subheadline).foregroundColor(t.textColor)
                    .frame(maxWidth: .infinity, alignment: .leading)
                HStack {
                    Text(item.source).font(.caption.weight(.semibold))
                        .foregroundColor(t.goldTextColor)
                    Spacer()
                    AthkarStarButton(item: item)
                    ShareLink(item: "\(item.arabic)\n\(item.meaning)\n— \(item.source)") {
                        Label("Share", systemImage: "square.and.arrow.up")
                            .font(.footnote.weight(.bold))
                            .foregroundColor(t.primaryColor)
                    }
                }
            }
        }
    }

    /// The recording's big brown counting circle.
    private func brownCounter(_ item: DhikrItem) -> some View {
        VStack(spacing: 10) {
            Button {
                count += 1
                store.incrementCounter("athkar-\(title)")
                UIImpactFeedbackGenerator(
                    style: count >= item.target ? .medium : .light).impactOccurred()
                if count >= item.target {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) {
                        index += 1; count = 0
                    }
                }
            } label: {
                ZStack {
                    Circle().fill(
                        LinearGradient(colors: [t.primaryColor,
                                                Color(hex: GoldenSpec.primaryPressed)],
                                       startPoint: .topLeading, endPoint: .bottomTrailing))
                    Circle().stroke(t.goldColor.opacity(0.85), lineWidth: 2).padding(9)
                    Circle().trim(from: 0,
                                  to: item.target > 0
                                      ? min(1, Double(count) / Double(item.target)) : 0)
                        .stroke(Color(hex: "#E8C766"),
                                style: StrokeStyle(lineWidth: 5, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .padding(3)
                    VStack(spacing: 2) {
                        Text("\(count)")
                            .font(.system(size: 52, weight: .bold, design: .rounded))
                            .monospacedDigit().foregroundColor(t.onPrimaryColor)
                        Text("of \(item.target)")
                            .font(.subheadline).foregroundColor(t.onPrimaryColor.opacity(0.85))
                    }
                }
                .frame(width: 208, height: 208)
                .shadow(color: t.primaryColor.opacity(0.4), radius: 16, y: 8)
            }
            .accessibilityLabel("Count, \(count) of \(item.target). Tap to count.")
            Text("Tap the circle to count")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .frame(maxWidth: .infinity)
    }

    private var wirdComplete: some View {
        GCard {
            VStack(spacing: 14) {
                CompletionArch(caption: "Wird complete")
                Text("May Allah accept it. Your \(title.lowercased()) athkar are done — quietly, without a score.")
                    .font(.subheadline).foregroundColor(t.mutedColor)
                    .multilineTextAlignment(.center)
                GBrownPill("Read again", icon: "arrow.counterclockwise") {
                    index = 0; count = 0
                }
                NavigationLink { GoldenKhatmahView() } label: {
                    Text("Continue to your khatmah wird")
                        .font(.headline).foregroundColor(t.primaryColor)
                }
            }
        }
    }
}

// MARK: - Khatmah

/// Khatmah, as recorded: empty state with Add, create flow
/// (duration · special occasion · reminder · continuous), then a
/// details screen with progress ring, today's wird, Continue,
/// Mark complete, Add pages and Restart. State persists on-device.
public struct GoldenKhatmahView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage("ag.khatmah.active") private var active = false
    @AppStorage("ag.khatmah.days") private var days = 30
    @AppStorage("ag.khatmah.page") private var page = 1
    @AppStorage("ag.khatmah.occasion") private var occasion = "Personal wird"
    @AppStorage("ag.khatmah.reminder") private var reminder = true
    @AppStorage("ag.khatmah.continuous") private var continuous = false
    @AppStorage("ag.khatmah.started") private var started = 0.0
    @State private var showCreate = false
    public init() {}

    private var pagesPerDay: Int { max(1, Int(ceil(604.0 / Double(max(days, 1))))) }
    private var progress: Double { min(1, Double(page - 1) / 604.0) }
    private var dayNumber: Int {
        guard started > 0 else { return 1 }
        let elapsed = Int((Date().timeIntervalSince1970 - started) / 86_400)
        return min(days, elapsed + 1)
    }

    public var body: some View {
        GScreen("Khatmah", subtitle: "Finish the Quran, gently and steadily", showBack: true) {
            if active { details } else { empty }
        }
        .sheet(isPresented: $showCreate) {
            GoldenKhatmahCreateView { chosenDays, chosenOccasion, remind, cont in
                days = chosenDays; occasion = chosenOccasion
                reminder = remind; continuous = cont
                page = 1; started = Date().timeIntervalSince1970
                active = true
            }
        }
    }

    private var empty: some View {
        VStack(spacing: 16) {
            GCard {
                VStack(spacing: 14) {
                    OrnateQuranCover(compact: true)
                        .frame(width: 150, height: 200)
                    Text("No khatmah yet")
                        .font(.system(size: 20, weight: .bold))
                        .foregroundColor(t.textColor)
                    Text("Choose a duration and Quran Tayiba will portion the 604 pages into a calm daily wird.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                        .multilineTextAlignment(.center)
                    GBrownPill("Add khatmah", icon: "plus") { showCreate = true }
                }
                .frame(maxWidth: .infinity)
            }
            GCard {
                NavigationLink { KhatmahPlannerView() } label: {
                    GRow(icon: "calendar", title: "Khatmah planner",
                         subtitle: "Ramadan and group plans")
                }
            }
        }
    }

    private var details: some View {
        VStack(spacing: 16) {
            GCard {
                VStack(spacing: 14) {
                    HStack {
                        VStack(alignment: .leading, spacing: 3) {
                            Text(occasion).font(.headline).foregroundColor(t.textColor)
                            Text("Day \(dayNumber) of \(days) · page \(page) of 604")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        if continuous { GBadge("Continuous") }
                    }
                    ProgressRing(progress: progress,
                                 label: "\(Int(progress * 100))%")
                    GoldProgressRule(progress: progress)
                    Text("Today's wird: pages \(page)–\(min(604, page + pagesPerDay - 1)) (\(pagesPerDay) pages)")
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(t.primaryColor)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            NavigationLink {
                GoldenMushafView(page: page)
            } label: {
                HStack(spacing: 8) {
                    Image(systemName: "book.pages")
                    Text("Continue reading").font(.system(size: 16, weight: .bold))
                }
                .foregroundColor(t.onPrimaryColor)
                .frame(maxWidth: .infinity, minHeight: 54)
                .background(t.primaryColor).clipShape(Capsule())
            }
            GCard {
                VStack(spacing: 2) {
                    Button {
                        page = min(604, page + pagesPerDay)
                        store.wirdDoneToday = true
                        if page >= 604 && continuous {
                            page = 1; started = Date().timeIntervalSince1970
                        }
                    } label: {
                        GRow(icon: "checkmark.circle", title: "Mark today's wird complete",
                             subtitle: "Advance \(pagesPerDay) pages")
                    }
                    .buttonStyle(.plain)
                    Divider()
                    Stepper(value: $page, in: 1...604) {
                        GRow(icon: "plus.circle", title: "Add pages read",
                             value: "Page \(page)", chevron: false)
                    }
                    Divider()
                    Toggle(isOn: $reminder) {
                        GRow(icon: "bell", title: "Daily reminder",
                             subtitle: "Once, at a calm time", chevron: false)
                    }
                    .tint(t.primaryColor)
                    Divider()
                    Button(role: .destructive) {
                        page = 1; started = Date().timeIntervalSince1970
                        store.wirdDoneToday = false
                    } label: {
                        GRow(icon: "arrow.counterclockwise", title: "Restart khatmah",
                             subtitle: "Begin again from Al-Fatihah")
                    }
                    .buttonStyle(.plain)
                    Divider()
                    Button(role: .destructive) { active = false } label: {
                        GRow(icon: "trash", title: "End this khatmah",
                             subtitle: "Your reading place is kept")
                    }
                    .buttonStyle(.plain)
                }
            }
            Text("The daily reminder choice is saved; notification "
                 + "scheduling for khatmah is still being built.")
                .font(.caption).foregroundColor(t.mutedColor)
                .frame(maxWidth: .infinity, alignment: .leading)
            NavigationLink { GoldenKhatmah4View() } label: {
                GRow(icon: "chart.bar",
                     title: "Khatmah details",
                     subtitle: "Resume, mark done, read-up-to & daily wird")
            }
            wirdList
        }
    }

    /// Dated daily wird list: the plan portions pages 1…604
    /// into `days` chunks of `pagesPerDay` (last clamped to
    /// 604), dated from the start day. Done = range behind the
    /// current page; current = first range not yet done (tap to
    /// open the reader at its first page); today is marked.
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
        // ceil(604/days) pages a day can finish inside the
        // chosen duration (e.g. 11/day ends a 60-day plan on
        // wird 55); list only the wirds the pages actually
        // need rather than repeating page 604.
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
            GSectionTitle("Daily wird",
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
            Text("Tap the current wird to open the Mushaf at its "
                 + "first page. Dates run from the day this khatmah "
                 + "started; the plan always portions from page 1."
                 + (list.count < days
                    ? " At \(pagesPerDay) pages a day the 604 pages "
                      + "complete in \(list.count) wirds, inside your "
                      + "\(days) days."
                    : ""))
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func wirdRow(_ wird: WirdDay) -> some View {
        let isToday = Calendar.current.isDateInToday(wird.date)
        let state = wird.isDone ? "Done"
            : (wird.isCurrent ? "Current" : "Upcoming")
        return HStack(spacing: 12) {
            Image(systemName: wird.isDone ? "checkmark.circle.fill"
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
            "Wird \(wird.number), "
            + wird.date.formatted(date: .abbreviated, time: .omitted)
            + (isToday ? ", today" : "")
            + ", pages \(wird.start) to \(wird.end), \(state)"
            + (wird.isCurrent ? ". Tap to open the Mushaf." : ""))
    }
}

public struct GoldenKhatmahCreateView: View {
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let onCreate: (Int, String, Bool, Bool) -> Void
    @State private var days = 30
    @State private var occasion = "Personal wird"
    @State private var reminder = true
    @State private var continuous = false
    public init(onCreate: @escaping (Int, String, Bool, Bool) -> Void) {
        self.onCreate = onCreate
    }
    private let occasions = ["Personal wird", "Ramadan", "For a loved one",
                             "Memorisation revision", "Family khatmah"]
    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    GSectionTitle("Duration")
                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()),
                                        GridItem(.flexible())], spacing: 10) {
                        ForEach([7, 10, 15, 30, 60, 90], id: \.self) { option in
                            GChip("\(option) days", selected: days == option) {
                                days = option
                            }
                        }
                    }
                    Stepper(value: $days, in: 1...365) {
                        Text("\(days) days · \(max(1, Int(ceil(604.0 / Double(days))))) pages a day")
                            .font(.subheadline).foregroundColor(t.textColor)
                    }
                    GSectionTitle("Special occasion")
                    GCard {
                        VStack(spacing: 2) {
                            ForEach(occasions, id: \.self) { option in
                                Button { occasion = option } label: {
                                    HStack {
                                        Text(option).font(.headline)
                                            .foregroundColor(t.textColor)
                                        Spacer()
                                        if occasion == option {
                                            Image(systemName: "checkmark.circle.fill")
                                                .foregroundColor(t.primaryColor)
                                        }
                                    }
                                    .padding(.vertical, 8)
                                    .contentShape(Rectangle())
                                }
                                .buttonStyle(.plain)
                                if option != occasions.last { Divider() }
                            }
                        }
                    }
                    GCard {
                        VStack(spacing: 6) {
                            Toggle(isOn: $reminder) {
                                GRow(icon: "bell", title: "Daily reminder",
                                     subtitle: "One gentle nudge", chevron: false)
                            }.tint(t.primaryColor)
                            Divider()
                            Toggle(isOn: $continuous) {
                                GRow(icon: "arrow.triangle.2.circlepath",
                                     title: "Continuous khatmah",
                                     subtitle: "Begin again when you finish",
                                     chevron: false)
                            }.tint(t.primaryColor)
                        }
                    }
                    GBrownPill("Start khatmah", icon: "book.pages") {
                        onCreate(days, occasion, reminder, continuous)
                        dismiss()
                    }
                }
                .padding(16)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("New khatmah")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
            }
        }
    }
}

// MARK: - Qibla & mosques

public struct GoldenMosquePin: Identifiable {
    public let id = UUID()
    public let name: String
    public let coordinate: CLLocationCoordinate2D
}

/// Qibla & Mosques, as recorded: location map picker, satellite
/// map with mosque pins, and a compass. Pins around the chosen
/// place are labelled sample data until the licensed places feed
/// lands; the bearing is real great-circle maths, offline.
public struct GoldenQiblaView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var location: LocationService
    @Environment(\.agTokens) private var t
    public var mosquesFirst: Bool = false
    @State private var satellite = true
    @State private var region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: 25.2048, longitude: 55.2708),
        span: MKCoordinateSpan(latitudeDelta: 0.08, longitudeDelta: 0.08))
    @State private var pickedName = "Dubai (preset)"
    public init(mosquesFirst: Bool = false) { self.mosquesFirst = mosquesFirst }

    private let presets: [(name: String, lat: Double, lon: Double)] = [
        ("Dubai", 25.2048, 55.2708), ("Abu Dhabi", 24.4539, 54.3773),
        ("Makkah", 21.4225, 39.8262), ("Madinah", 24.4672, 39.6111),
        ("London", 51.5074, -0.1278), ("Kuala Lumpur", 3.1390, 101.6869),
    ]
    private var centre: CLLocationCoordinate2D {
        location.coordinate ?? region.center
    }
    private var bearing: Double {
        QiblaMath.bearing(latitude: centre.latitude, longitude: centre.longitude)
    }
    private var distance: Double {
        QiblaMath.distanceKm(latitude: centre.latitude, longitude: centre.longitude)
    }
    private var pins: [GoldenMosquePin] {
        // Sample offsets around the chosen place, labelled as such.
        let c = region.center
        return [
            .init(name: "Grand Mosque (sample)",
                  coordinate: .init(latitude: c.latitude + 0.012,
                                    longitude: c.longitude + 0.010)),
            .init(name: "Neighbourhood Mosque (sample)",
                  coordinate: .init(latitude: c.latitude - 0.009,
                                    longitude: c.longitude + 0.014)),
            .init(name: "Jumu'ah Mosque (sample)",
                  coordinate: .init(latitude: c.latitude + 0.006,
                                    longitude: c.longitude - 0.016)),
        ]
    }

    public var body: some View {
        GScreen(mosquesFirst ? "Mosques" : "Qibla",
                subtitle: "From \(pickedName)", showBack: true) {
            mapCard
            locationPicker
            compassCard
            mosqueList
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { QiblaView() } label: {
                        GRow(icon: "location.north.line", title: "Qibla tools",
                             subtitle: "AR and detailed bearing")
                    }
                    Divider()
                    NavigationLink { MosquesView() } label: {
                        GRow(icon: "building.columns", title: "Mosque finder",
                             subtitle: "Prayer spaces and facilities")
                    }
                    Divider()
                    NavigationLink { GoldenQibla4View() } label: {
                        GRow(icon: "globe", title: "Qibla map & 200 nearby",
                             subtitle: "Pins, zoom, globe & directions · sample")
                    }
                    Divider()
                    NavigationLink { GoldenMapPicker5View() } label: {
                        GRow(icon: "mappin.and.ellipse", title: "Map picker",
                             subtitle: "Mosques, schools, halal & shops · OSM sample")
                    }
                }
            }
        }
        .onAppear { location.request() }
        .onChange(of: location.coordinate?.latitude) { _ in
            if let coordinate = location.coordinate {
                region.center = coordinate
                pickedName = "your location"
            }
        }
    }

    private var mapCard: some View {
        VStack(spacing: 10) {
            ZStack(alignment: .topTrailing) {
                GoldenMapView(region: $region, pins: pins, satellite: satellite)
                .frame(height: 320)
                .clipShape(RoundedRectangle(cornerRadius: 20))
                .overlay(RoundedRectangle(cornerRadius: 20)
                    .stroke(t.borderColor, lineWidth: 1))
                Picker("Map style", selection: $satellite) {
                    Text("Satellite").tag(true)
                    Text("Map").tag(false)
                }
                .pickerStyle(.segmented)
                .frame(width: 170)
                .padding(10)
            }
            Text(satellite
                 ? "Satellite view with mosque pins. Drag to explore; tap a preset below to move."
                 : "Standard map. Drag to explore; tap a preset below to move.")
                .font(.caption).foregroundColor(t.mutedColor)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private var locationPicker: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Location")
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    GChip("Use my location", selected: pickedName == "your location") {
                        location.request()
                    }
                    ForEach(Array((presets).enumerated()), id: \.offset) { _, preset in
                        GChip(preset.name,
                              selected: pickedName == preset.name) {
                            region.center = CLLocationCoordinate2D(
                                latitude: preset.lat, longitude: preset.lon)
                            pickedName = preset.name
                        }
                    }
                }
                .padding(.vertical, 2)
            }
            Text("Precise location stays on this device. A preset is always labelled, never silently wrong.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private var compassCard: some View {
        GCard {
            HStack(spacing: 18) {
                ZStack {
                    Circle().stroke(t.borderColor, lineWidth: 2)
                    ForEach(0..<12, id: \.self) { tick in
                        Rectangle().fill(t.mutedColor.opacity(0.6))
                            .frame(width: 2, height: tick % 3 == 0 ? 12 : 7)
                            .offset(y: -62)
                            .rotationEffect(.degrees(Double(tick) * 30))
                    }
                    Text("N").font(.caption.weight(.bold))
                        .foregroundColor(t.mutedColor).offset(y: -44)
                    // Qibla needle, corrected by live heading when present.
                    VStack(spacing: 0) {
                        Image(systemName: "location.north.fill")
                            .font(.title).foregroundColor(t.primaryColor)
                        Rectangle().fill(t.primaryColor).frame(width: 3, height: 34)
                    }
                    .offset(y: -22)
                    .rotationEffect(.degrees(bearing - location.heading))
                    EightPointStar().fill(t.goldColor).frame(width: 16, height: 16)
                }
                .frame(width: 140, height: 140)
                VStack(alignment: .leading, spacing: 6) {
                    Text("Qibla direction")
                        .font(.headline).foregroundColor(t.textColor)
                    Text("\(Int(bearing.rounded()))° from north")
                        .font(.system(size: 26, weight: .bold, design: .rounded))
                        .foregroundColor(t.primaryColor).monospacedDigit()
                    Text("\(Int(distance.rounded())) km to the Kaaba")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    Text(location.coordinate == nil
                         ? "Compass uses the labelled place until location is allowed."
                         : "Needle follows your live heading.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
                Spacer()
            }
        }
    }

    private var mosqueList: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Nearby mosques")
            GCard {
                VStack(spacing: 2) {
                    ForEach(pins) { pin in
                        Button {
                            region.center = pin.coordinate
                            pickedName = pin.name
                        } label: {
                            GRow(icon: "building.columns", title: pin.name,
                                 subtitle: "Tap to centre on the map")
                        }
                        .buttonStyle(.plain)
                        if pin.id != pins.last?.id { Divider() }
                    }
                }
            }
            Text("Sample pins around the chosen place until the licensed places feed is connected.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }
}

/// MKMapView bridge so the satellite toggle is real on iOS 16
/// (SwiftUI Map styling needs iOS 17). Mosque pins are annotations.
public struct GoldenMapView: UIViewRepresentable {
    @Binding public var region: MKCoordinateRegion
    public let pins: [GoldenMosquePin]
    public let satellite: Bool
    public init(region: Binding<MKCoordinateRegion>, pins: [GoldenMosquePin],
                satellite: Bool) {
        _region = region; self.pins = pins; self.satellite = satellite
    }
    public func makeUIView(context: Context) -> MKMapView {
        let map = MKMapView()
        map.delegate = context.coordinator
        map.showsUserLocation = true
        map.setRegion(region, animated: false)
        return map
    }
    public func updateUIView(_ map: MKMapView, context: Context) {
        map.mapType = satellite ? .satellite : .standard
        if abs(map.region.center.latitude - region.center.latitude) > 0.0001
            || abs(map.region.center.longitude - region.center.longitude) > 0.0001 {
            map.setRegion(region, animated: true)
        }
        let existing = map.annotations.compactMap { $0 as? MKPointAnnotation }
        let wanted = Set(pins.map(\.name))
        if Set(existing.compactMap(\.title)) != wanted {
            map.removeAnnotations(existing)
            map.addAnnotations(pins.map { pin in
                let annotation = MKPointAnnotation()
                annotation.coordinate = pin.coordinate
                annotation.title = pin.name
                return annotation
            })
        }
    }
    public func makeCoordinator() -> Coordinator { Coordinator(region: $region) }
    public final class Coordinator: NSObject, MKMapViewDelegate {
        @Binding var region: MKCoordinateRegion
        init(region: Binding<MKCoordinateRegion>) { _region = region }
        public func mapView(_ mapView: MKMapView, regionDidChangeAnimated animated: Bool) {
            region = mapView.region
        }
        public func mapView(_ mapView: MKMapView,
                            viewFor annotation: MKAnnotation) -> MKAnnotationView? {
            guard !(annotation is MKUserLocation) else { return nil }
            let view = MKMarkerAnnotationView(annotation: annotation,
                                              reuseIdentifier: "mosque")
            view.markerTintColor = UIColor(red: 0.54, green: 0.35, blue: 0.07, alpha: 1)
            view.glyphImage = UIImage(systemName: "building.columns.fill")
            view.canShowCallout = true
            return view
        }
    }
}
