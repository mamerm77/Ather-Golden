import SwiftUI

/// Tools tab, as recorded: Today's Worship with Athkar and Khatmah
/// cards, a Hijri / prayer strip, Qibla & Mosques, Statistics
/// (Reading · Athkar · Misbaha) and Explore (Misbaha · Islamic ·
/// Ramadan countdown). ATHAR's extra features live below in
/// "More in Quran Tayiba" so the Golden flow stays intact.
public struct GoldenToolsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    // Khatmah's own persisted state, read for the daily-progress
    // door so Tools never disagrees with the khatmah screen.
    @AppStorage("ag.khatmah.active") private var khatmahActive = false
    @AppStorage("ag.khatmah.days") private var khatmahDays = 30
    @AppStorage("ag.khatmah.page") private var khatmahPage = 1
    @AppStorage("ag.khatmah.started") private var khatmahStarted = 0.0
    @State private var showExploreMode = false
    public init() {}

    private var khatmahProgress: Double {
        min(1, Double(max(1, khatmahPage) - 1) / 604.0)
    }
    private var khatmahPagesPerDay: Int {
        max(1, Int(ceil(604.0 / Double(max(khatmahDays, 1)))))
    }
    private var khatmahDayNumber: Int {
        guard khatmahStarted > 0 else { return 1 }
        let elapsed = Int((Date().timeIntervalSince1970 - khatmahStarted) / 86_400)
        return min(khatmahDays, elapsed + 1)
    }

    public var body: some View {
        GScreen("Tools", subtitle: "Worship, prayer and daily companions") {
            homeDoor
            hijriPrayerStrip
            todaysWorship
            qiblaMosques
            statistics
            explore
            TayibaToolsSection()
            atharExtras
        }
        .task { if store.prayerDay == nil { await store.refreshPrayer() } }
        .sheet(isPresented: $showExploreMode) {
            ExploreModeOverlayView()
        }
    }

    // MARK: Home door (ATHAR daily home, first in Tools)

    /// ATHAR's daily home — prayer hero, due adhkar, wird, ayah of
    /// the day — is the first door in Tools, never buried at the
    /// bottom. Every door below is unchanged.
    private var homeDoor: some View {
        NavigationLink { HomeView() } label: {
            GCard {
                HStack(spacing: 14) {
                    Image(systemName: "house.fill")
                        .font(.title3).foregroundColor(t.primaryColor)
                        .frame(width: 44, height: 44)
                        .background(t.primaryColor.opacity(0.10))
                        .clipShape(Circle())
                    VStack(alignment: .leading, spacing: 3) {
                        Text("Home")
                            .font(.system(size: 18, weight: .bold))
                            .foregroundColor(t.textColor)
                        Text("ATHAR daily home — prayer, adhkar, wird & ayah of the day")
                            .font(.footnote).foregroundColor(t.mutedColor)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    Image(systemName: "chevron.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundColor(t.mutedColor)
                }
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Home, ATHAR daily home")
    }

    // MARK: Hijri / prayer strip (place-timezone, audit fixes kept)

    private var hijriToday: String {
        if let day = store.prayerDay, !day.hijriDay.isEmpty {
            return "\(day.hijriDay) \(day.hijriMonth) \(day.hijriYear) AH"
        }
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .islamicUmmAlQura)
        f.dateFormat = "d MMMM yyyy"
        return f.string(from: Date()) + " AH"
    }

    private var hijriPrayerStrip: some View {
        GCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack(spacing: 10) {
                    Image(systemName: "moon.stars.fill")
                        .foregroundColor(t.goldColor)
                    VStack(alignment: .leading, spacing: 1) {
                        Text(hijriToday).font(.headline).foregroundColor(t.textColor)
                        Text("\(store.city), \(store.country)")
                            .font(.caption).foregroundColor(t.mutedColor)
                    }
                    Spacer()
                    if let day = store.prayerDay, let next = day.nextPrayer() {
                        VStack(alignment: .trailing, spacing: 1) {
                            Text("Next · \(next.name)")
                                .font(.caption.weight(.semibold)).foregroundColor(t.mutedColor)
                            Text(day.timings[next.name] ?? "")
                                .font(.headline).foregroundColor(t.primaryColor)
                                .monospacedDigit()
                        }
                    }
                }
                if let day = store.prayerDay {
                    // Sunrise is a boundary marker, shown muted and
                    // never presented as the next prayer (audit fix).
                    HStack(spacing: 6) {
                        ForEach(PrayerDay.orderedNames, id: \.self) { name in
                            let isNext = day.nextPrayer()?.name == name
                            VStack(spacing: 3) {
                                Text(name).font(.caption2.weight(.semibold))
                                    .foregroundColor(isNext ? t.onPrimaryColor : t.mutedColor)
                                Text(day.timings[name] ?? "—")
                                    .font(.caption.weight(.bold)).monospacedDigit()
                                    .foregroundColor(isNext ? t.onPrimaryColor : t.textColor)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 8)
                            .background(isNext ? t.primaryColor
                                               : t.primaryColor.opacity(0.07))
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                            .opacity(name == "Sunrise" ? 0.65 : 1)
                        }
                    }
                    if store.prayerError != nil {
                        Text("Showing last saved times for \(store.city) — connect to refresh.")
                            .font(.caption).foregroundColor(t.goldTextColor)
                    }
                } else {
                    HStack(spacing: 10) {
                        ProgressView()
                        Text("Loading prayer times for \(store.city)…")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    }
                }
                HStack(spacing: 16) {
                    NavigationLink { PrayerTimesView() } label: {
                        Text("Prayer & adhan by city · \(store.city)")
                            .font(.footnote.weight(.bold)).foregroundColor(t.primaryColor)
                    }
                    NavigationLink { GoldenNotificationsView() } label: {
                        Text("Adhan alerts")
                            .font(.footnote.weight(.bold)).foregroundColor(t.primaryColor)
                    }
                }
            }
        }
    }

    // MARK: Today's Worship

    private var todaysWorship: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Today's Worship", trailing: store.dueAdhkarTitle)
            HStack(spacing: 12) {
                NavigationLink { GoldenAthkarView() } label: {
                    worshipCard(icon: "sun.max", title: "Athkar",
                                subtitle: "Morning, evening, sleep & Hisn",
                                arabic: "أذكار")
                }
                .buttonStyle(.plain)
                NavigationLink { GoldenKhatmahView() } label: {
                    worshipCard(icon: "book.pages", title: "Khatmah",
                                subtitle: "Your wird, day by day",
                                arabic: "ختمة")
                }
                .buttonStyle(.plain)
            }
            GCard {
                VStack(spacing: 2) {
                    NavigationLink {
                        GoldenAthkarSetView(title: store.dueAdhkarTitle,
                                            items: dueItems)
                    } label: {
                        GRow(icon: "clock.badge.checkmark",
                             title: "Due now · \(store.dueAdhkarTitle)",
                             subtitle: "Anchored to \(store.city) prayer times")
                    }
                    Divider()
                    NavigationLink { GoldenMisbahaView() } label: {
                        GRow(icon: "circle.circle", title: "Misbaha",
                             subtitle: "Istighfar lifetime \(store.istighfarLifetime)")
                    }
                    Divider()
                    NavigationLink {
                        GoldenAthkarSetView(title: "Morning adhkar",
                                            items: ContentData.morningAdhkar)
                    } label: {
                        GRow(icon: "sunrise", title: "Morning azkar",
                             subtitle: "\(ContentData.morningAdhkar.count) adhkar")
                    }
                    Divider()
                    NavigationLink {
                        GoldenAthkarSetView(title: "Evening adhkar",
                                            items: ContentData.eveningAdhkar)
                    } label: {
                        GRow(icon: "sunset", title: "Evening azkar",
                             subtitle: "\(ContentData.eveningAdhkar.count) adhkar")
                    }
                    Divider()
                    NavigationLink { HifzView() } label: {
                        GRow(icon: "brain.head.profile", title: "Hifz",
                             subtitle: "Hide & peek, word marking, review queue")
                    }
                    Divider()
                    NavigationLink { GoldenKhatmahView() } label: {
                        VStack(alignment: .leading, spacing: 6) {
                            GRow(icon: "book.pages", title: "Khatmah daily progress",
                                 subtitle: khatmahActive
                                    ? "Day \(khatmahDayNumber) of \(khatmahDays) · page \(khatmahPage) of 604 · today's wird \(khatmahPagesPerDay) pages"
                                    : "No khatmah yet — choose a duration",
                                 value: khatmahActive
                                    ? "\(Int(khatmahProgress * 100))%" : nil)
                            if khatmahActive {
                                GoldProgressRule(progress: khatmahProgress)
                            }
                        }
                    }
                    Divider()
                    NavigationLink { TrackerView() } label: {
                        GRow(icon: "checkmark.circle", title: "Prayer tracker",
                             subtitle: "Gentle record, no streak shame")
                    }
                }
            }
        }
    }

    private var dueItems: [DhikrItem] {
        switch store.dueAdhkarTitle {
        case "Morning adhkar": return ContentData.morningAdhkar
        case "Evening adhkar": return ContentData.eveningAdhkar
        case "Before sleeping": return ContentData.sleepAdhkar
        default: return ContentData.afterSalahAdhkar
        }
    }

    private func worshipCard(icon: String, title: String,
                             subtitle: String, arabic: String) -> some View {
        GCard(padding: 16) {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Image(systemName: icon)
                        .font(.title3).foregroundColor(t.primaryColor)
                        .frame(width: 44, height: 44)
                        .background(t.primaryColor.opacity(0.10)).clipShape(Circle())
                    Spacer()
                    Text(arabic).font(.system(size: 20, weight: .semibold))
                        .foregroundColor(t.goldTextColor)
                }
                Text(title).font(.system(size: 18, weight: .bold))
                    .foregroundColor(t.textColor)
                Text(subtitle).font(.footnote).foregroundColor(t.mutedColor)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }

    // MARK: Qibla & Mosques

    private var qiblaMosques: some View {
        VStack(alignment: .leading, spacing: 12) {
            // Video2: Qibla & Mosques LIVE once place times load.
            GSectionTitle("Qibla & Mosques",
                          trailing: store.prayerDay != nil
                              ? "● LIVE · \(store.city)" : nil)
            HStack(spacing: 12) {
                NavigationLink { GoldenQiblaView() } label: {
                    worshipCard(icon: "location.north.line", title: "Qibla",
                                subtitle: "Compass & map", arabic: "قبلة")
                }
                .buttonStyle(.plain)
                NavigationLink { GoldenQiblaView(mosquesFirst: true) } label: {
                    worshipCard(icon: "building.columns", title: "Mosques",
                                subtitle: "Nearby on satellite map", arabic: "مساجد")
                }
                .buttonStyle(.plain)
            }
            NavigationLink { GoldenQibla4View() } label: {
                GRow(icon: "globe",
                     title: "Qibla map & 200 nearby",
                     subtitle: "Pins, zoom, globe, bearing & directions · sample")
            }
            NavigationLink { GoldenMapPicker5View() } label: {
                GRow(icon: "mappin.and.ellipse",
                     title: "Map picker",
                     subtitle: "Mosques, schools, halal & shops · OSM sample")
            }
        }
    }

    // MARK: Statistics (real counters only)

    private var athkarTotal: Int { store.counterCounts.values.reduce(0, +) }

    private var statistics: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Statistics")
            GCard {
                VStack(spacing: 14) {
                    statRow(icon: "book", title: "Reading",
                            detail: "Last read \(SurahCatalog.surah(store.lastSurah)?.englishName ?? "—") · wird \(store.wirdPagesPerDay) pages/day",
                            progress: store.wirdProgress,
                            value: "\(Int(store.wirdProgress * 100))%")
                    Divider()
                    statRow(icon: "sun.max", title: "Athkar",
                            detail: "Counted adhkar on this device",
                            progress: min(1, Double(athkarTotal) / 1000),
                            value: "\(athkarTotal)")
                    Divider()
                    statRow(icon: "circle.circle", title: "Misbaha",
                            detail: "Lifetime istighfar journey",
                            progress: min(1, Double(store.istighfarLifetime) / 10000),
                            value: "\(store.istighfarLifetime)")
                    Text("Private, on-device only. Counts are a companion, never a score.")
                        .font(.caption).foregroundColor(t.mutedColor)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            GoldenWeeklyStatistics()
            NavigationLink { GoldenStatistics4View() } label: {
                GRow(icon: "chart.bar",
                     title: "Statistics & More Insights",
                     subtitle: "Reading · Athkar · Misbaha, periods, shine & Smart Reminder")
            }
        }
    }

    private func statRow(icon: String, title: String, detail: String,
                         progress: Double, value: String) -> some View {
        HStack(spacing: 12) {
            Image(systemName: icon).foregroundColor(t.primaryColor)
                .frame(width: 38, height: 38)
                .background(t.primaryColor.opacity(0.10)).clipShape(Circle())
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text(title).font(.headline).foregroundColor(t.textColor)
                    Spacer()
                    Text(value).font(.headline).foregroundColor(t.primaryColor)
                        .monospacedDigit()
                }
                GoldProgressRule(progress: progress)
                Text(detail).font(.caption).foregroundColor(t.mutedColor)
            }
        }
    }

    // MARK: Explore

    private var ramadanDays: Int {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: "Asia/Dubai") ?? .current
        let target = cal.date(from: DateComponents(year: 2027, month: 2, day: 8)) ?? Date()
        return max(0, cal.dateComponents([.day], from: cal.startOfDay(for: Date()),
                                         to: cal.startOfDay(for: target)).day ?? 0)
    }

    private var explore: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Explore")
            Button { showExploreMode = true } label: {
                GCard {
                    HStack(spacing: 14) {
                        Image(systemName: "safari")
                            .font(.title3).foregroundColor(t.primaryColor)
                            .frame(width: 44, height: 44)
                            .background(t.primaryColor.opacity(0.10))
                            .clipShape(Circle())
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Explore Mode")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("Index, bookmarks, search and daily companions in one overlay")
                                .font(.footnote).foregroundColor(t.mutedColor)
                                .multilineTextAlignment(.leading)
                        }
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.footnote.weight(.semibold))
                            .foregroundColor(t.mutedColor)
                    }
                }
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Explore Mode overlay")
            NavigationLink { RamadanView() } label: {
                GCard {
                    HStack(spacing: 14) {
                        ZStack {
                            Circle().stroke(t.borderColor, lineWidth: 7)
                            Circle().trim(from: 0, to: min(1, 1 - Double(ramadanDays) / 365))
                                .stroke(t.goldColor, style: StrokeStyle(lineWidth: 7, lineCap: .round))
                                .rotationEffect(.degrees(-90))
                            VStack(spacing: 0) {
                                Text("\(ramadanDays)").font(.headline)
                                    .foregroundColor(t.textColor).monospacedDigit()
                                Text("days").font(.caption2).foregroundColor(t.mutedColor)
                            }
                        }
                        .frame(width: 72, height: 72)
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Ramadan countdown")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("Expected around 8 February 2027 in the UAE — confirmed by moon sighting.")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.footnote.weight(.semibold)).foregroundColor(t.mutedColor)
                    }
                }
            }
            .buttonStyle(.plain)
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { GoldenMisbahaView() } label: {
                        GRow(icon: "circle.dotted", title: "Misbaha",
                             subtitle: "Calm counter with presets")
                    }
                    Divider()
                    NavigationLink { GoldenIslamicCalendarView() } label: {
                        GRow(icon: "calendar", title: "Islamic calendar",
                             subtitle: "Hijri dates and blessed days")
                    }
                    Divider()
                    NavigationLink { GoldenNames99View() } label: {
                        GRow(icon: "sparkles", title: "99 Names",
                             subtitle: "Reflect, name by name")
                    }
                    Divider()
                    NavigationLink { SeerahView() } label: {
                        GRow(icon: "moon.stars", title: "Seerah & stories",
                             subtitle: "Sourced, gentle reading")
                    }
                    Divider()
                    NavigationLink { GoldenToolsExploreView() } label: {
                        GRow(icon: "square.grid.2x2",
                             title: "Explore all tools",
                             subtitle: "Competition, badges, Qaida, Kids & more")
                    }
                    Divider()
                    NavigationLink { GoldenCompetitionView() } label: {
                        GRow(icon: "trophy", title: "Dhikr competition",
                             subtitle: "Simulated sample boards")
                    }
                    Divider()
                    NavigationLink { GoldenProgress3View() } label: {
                        GRow(icon: "rosette",
                             title: "Progress & badges",
                             subtitle: "Levels, 75 badges, statistics")
                    }
                    Divider()
                    NavigationLink { GoldenQaida17View() } label: {
                        GRow(icon: "textformat.abc", title: "Qaida",
                             subtitle: "17 lessons to reading Arabic")
                    }
                    Divider()
                    NavigationLink { GoldenQuranKidsView() } label: {
                        GRow(icon: "star.circle", title: "Quran Kids",
                             subtitle: "10 worlds, XP, parents area")
                    }
                    Divider()
                    NavigationLink { GoldenRamadanMakeupView() } label: {
                        GRow(icon: "moon.stars",
                             title: "Ramadan make-up",
                             subtitle: "Owed and made-up fasts by year")
                    }
                    Divider()
                    NavigationLink { GoldenVideo4View() } label: {
                        GRow(icon: "square.grid.2x2",
                             title: "Explore companions",
                             subtitle: "Athkar counts, Awrad, khatmah, Qibla & insights")
                    }
                    Divider()
                    NavigationLink { GoldenMapPicker5View() } label: {
                        GRow(icon: "mappin.and.ellipse",
                             title: "Map picker",
                             subtitle: "Mosques, schools, halal & shops · OSM sample")
                    }
                }
            }
        }
    }

    // MARK: ATHAR extras (kept inside Tools)

    private var atharExtras: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("More in Quran Tayiba")
            GCard {
                VStack(spacing: 2) {
                    // Home lives at the top of Tools (homeDoor);
                    // it is not duplicated down here.
                    NavigationLink { PrayerHubView() } label: {
                        GRow(icon: "clock", title: "Prayer hub",
                             subtitle: "Times, qada, Fajr alarm, halal finder")
                    }
                    Divider()
                    NavigationLink { DhikrHubView() } label: {
                        GRow(icon: "heart", title: "Dhikr & duas hub",
                             subtitle: "Hisn, hadith, ruqyah, loved ones")
                    }
                    Divider()
                    NavigationLink { GoldenZakatView() } label: {
                        GRow(icon: "hand.raised", title: "Zakat calculator",
                             subtitle: "Private, on-device")
                    }
                    Divider()
                    NavigationLink { MeHubView() } label: {
                        GRow(icon: "person.crop.circle", title: "Me",
                             subtitle: "Journal, giving, family, downloads")
                    }
                    Divider()
                    NavigationLink { UniversalSearchView() } label: {
                        GRow(icon: "magnifyingglass", title: "Search everything",
                             subtitle: "Every feature, one search")
                    }
                }
            }
        }
    }
}


/// Explore Mode overlay (Video1): one calm sheet over Tools or
/// the Mushaf reader gathering the exploring doors — Index,
/// bookmarks & notes, search, Misbaha, Names, Ramadan, Qibla —
/// each the existing screen, nothing duplicated. Original
/// glyphs/artwork only.
public struct ExploreModeOverlayView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public init() {}
    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Wander with purpose — jump to a surah, part, note or bookmark, or open a daily companion. Your place in the Mushaf is kept.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    LazyVGrid(columns: [GridItem(.flexible()),
                                        GridItem(.flexible())],
                              spacing: 12) {
                        tile("list.bullet", "Index",
                             "Surah · Parts · Notes · Bookmarks") {
                            SurahIndexView()
                        }
                        tile("bookmark", "Bookmarks & notes",
                             "\(store.bookmarks.count) bookmarks · \(store.notes.count) notes") {
                            BookmarksView()
                        }
                        tile("magnifyingglass", "Search",
                             "Ayahs, surahs, features") {
                            GoldenSearchView()
                        }
                        tile("circle.dotted", "Misbaha",
                             "Beads, loops, daily goal") {
                            GoldenMisbahaView()
                        }
                        tile("sparkles", "99 Names",
                             "Expand and share each Name") {
                            GoldenNames99View()
                        }
                        tile("moon.stars", "Ramadan",
                             "Countdown and preparation") {
                            RamadanView()
                        }
                        tile("location.north.line", "Qibla",
                             "Orientation and mosques") {
                            QiblaView()
                        }
                        tile("books.vertical", "Quran copies",
                             "Prints and other narrations") {
                            MushafLibraryView()
                        }
                    }
                    spreads
                }
                .padding(16)
                .padding(.bottom, 32)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Explore Mode")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }
    /// Two-page spreads (Video2 Explore): facing pages around
    /// your place, scrolled vertically; tap a spread to open
    /// the book there. Arabic order: earlier page on the right.
    private var spreads: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Two-page spreads")
            Text("Scroll the facing pages around page \(store.lastMushafPage). Tap a spread to open it in the book.")
                .font(.footnote).foregroundColor(t.mutedColor)
            ForEach(spreadStarts, id: \.self) { first in
                NavigationLink {
                    GoldenMushafView(page: first)
                } label: {
                    VStack(spacing: 6) {
                        HStack(spacing: 2) {
                            spreadPage(min(first + 1, 604))
                            spreadPage(first)
                        }
                        Text("Pages \(first)–\(min(first + 1, 604))")
                            .font(.caption.weight(.semibold))
                            .foregroundColor(t.mutedColor)
                    }
                }
                .buttonStyle(.plain)
                .accessibilityLabel(
                    "Spread pages \(first) and \(min(first + 1, 604)). Open in the book")
            }
        }
    }
    private var spreadStarts: [Int] {
        let current = min(max(1, store.lastMushafPage), 603)
        let base = current % 2 == 1 ? current : current - 1
        return [base - 2, base, base + 2]
            .map { min(max(1, $0), 603) }
            .reduce(into: [Int]()) { acc, page in
                if !acc.contains(page) { acc.append(page) }
            }
    }
    private func spreadPage(_ page: Int) -> some View {
        TayibaMushafPageView(
            pageNumber: page,
            pageColor: t.mushafPageColor,
            selectedReference: nil,
            onTapAyah: { _, _ in }) {
            ZStack {
                t.mushafPageColor
                Text("Page \(page)")
                    .font(.caption).foregroundColor(t.mutedColor)
            }
        }
        .frame(maxWidth: .infinity)
        .frame(height: 240)
        .clipShape(RoundedRectangle(cornerRadius: 8))
        .overlay(RoundedRectangle(cornerRadius: 8)
            .stroke(t.borderColor, lineWidth: 1))
        .allowsHitTesting(false)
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
