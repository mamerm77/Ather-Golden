import SwiftUI
import Combine

/// Dashboard — the landing page on app open (Mohammed, 2026-12-15):
/// one calm Golden screen over every tab. Greeting with Gregorian +
/// Hijri date, next prayer with a live countdown, Continue reading
/// with the Mushaf cover thumbnail, the daily ayah, the adhkar due
/// now, khatmah progress, then tiles for all five recorded tabs
/// (Books · Audio · Alerts · Tools · Quran) and for Prayer, Qibla,
/// Athkar, Tasbih, Zakat, Names, Duas, Search and Settings.
///
/// Everything reads the existing store/data — prayer day, last-read
/// surah/page, wird, the khatmah's own AppStorage keys and the
/// daily-ayah service — and anything not loaded yet is labelled as
/// such, never invented. Tab tiles switch tabs (Quran still lands
/// on its full-screen cover); the rest push the existing screens
/// inside the Dashboard stack, so Back always returns here.
public struct GoldenDashboardView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var now = Date()
    @State private var dailyArabic = ""
    @State private var dailyTranslation = ""
    @State private var dailyRef = ""
    @State private var dailyFailed = false
    private let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    // The khatmah's own persisted state (GoldenKhatmahView's keys),
    // read here so the dashboard never disagrees with that screen.
    @AppStorage("ag.khatmah.active") private var khatmahActive = false
    @AppStorage("ag.khatmah.days") private var khatmahDays = 30
    @AppStorage("ag.khatmah.page") private var khatmahPage = 1
    @AppStorage("ag.khatmah.occasion") private var khatmahOccasion = "Personal wird"
    @AppStorage("ag.khatmah.started") private var khatmahStarted = 0.0

    public init() {}

    public var body: some View {
        GScreen("Assalamu alaikum", subtitle: dateLine) {
            nextPrayerCard
            continueReadingCard
            dailyAyahCard
            dueAzkarCard
            khatmahCard
            tabTiles
            worshipTiles
        }
        .onReceive(timer) { now = $0 }
        .task {
            if store.prayerDay == nil { await store.refreshPrayer() }
            if dailyArabic.isEmpty {
                if let d = try? await QuranService.dailyAyah() {
                    dailyArabic = d.arabic
                    dailyTranslation = d.translation
                    dailyRef = d.reference
                } else {
                    dailyFailed = true
                }
            }
        }
    }

    // MARK: Greeting dates (labelled place's timezone, never device)

    private var placeTimeZone: TimeZone {
        store.prayerDay.map { TimeZone(identifier: $0.timeZoneID) ?? .current }
            ?? TimeZone(identifier: "Asia/Dubai") ?? .current
    }

    private var hijriToday: String {
        if let day = store.prayerDay, !day.hijriDay.isEmpty {
            return "\(day.hijriDay) \(day.hijriMonth) \(day.hijriYear) AH"
        }
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .islamicUmmAlQura)
        f.timeZone = placeTimeZone
        f.dateFormat = "d MMMM yyyy"
        return f.string(from: now) + " AH"
    }

    private var dateLine: String {
        let f = DateFormatter()
        f.timeZone = placeTimeZone
        f.dateFormat = "EEEE d MMMM yyyy"
        return "\(f.string(from: now)) · \(hijriToday)"
    }

    // MARK: Next prayer

    private func countdown(to date: Date) -> String {
        let s = max(0, Int(date.timeIntervalSince(now)))
        return String(format: "%d:%02d:%02d", s / 3600, (s % 3600) / 60, s % 60)
    }

    private var nextPrayerCard: some View {
        GCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack(spacing: 10) {
                    Image(systemName: "moon.stars.fill")
                        .foregroundColor(t.goldColor)
                    VStack(alignment: .leading, spacing: 1) {
                        Text(hijriToday)
                            .font(.headline).foregroundColor(t.textColor)
                        Text("\(store.city), \(store.country)")
                            .font(.caption).foregroundColor(t.mutedColor)
                    }
                    Spacer()
                    NavigationLink { PrayerTimesView() } label: {
                        Text("All times")
                            .font(.footnote.weight(.bold))
                            .foregroundColor(t.primaryColor)
                    }
                }
                if let day = store.prayerDay, let next = day.nextPrayer(from: now) {
                    HStack(alignment: .firstTextBaseline, spacing: 10) {
                        VStack(alignment: .leading, spacing: 1) {
                            Text("Next prayer")
                                .font(.caption.weight(.semibold))
                                .foregroundColor(t.mutedColor)
                            Text(next.name)
                                .font(.system(size: 30, weight: .bold))
                                .foregroundColor(t.textColor)
                        }
                        Spacer()
                        VStack(alignment: .trailing, spacing: 1) {
                            Text(day.timings[next.name] ?? "")
                                .font(.system(size: 24, weight: .bold))
                                .foregroundColor(t.primaryColor)
                                .monospacedDigit()
                            Text("in \(countdown(to: next.date))")
                                .font(.footnote.weight(.semibold))
                                .foregroundColor(t.goldTextColor)
                                .monospacedDigit()
                        }
                    }
                    // Sunrise is a boundary marker, shown muted and
                    // never presented as the next prayer (audit fix).
                    HStack(spacing: 6) {
                        ForEach(PrayerDay.orderedNames, id: \.self) { name in
                            let isNext = next.name == name
                            VStack(spacing: 3) {
                                Text(name).font(.caption2.weight(.semibold))
                                    .foregroundColor(isNext ? t.onPrimaryColor : t.mutedColor)
                                    .lineLimit(1).minimumScaleFactor(0.75)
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
                } else if let error = store.prayerError {
                    Text(error)
                        .font(.footnote).foregroundColor(t.mutedColor)
                    Button("Retry") { Task { await store.refreshPrayer() } }
                        .font(.footnote.weight(.bold))
                        .foregroundColor(t.primaryColor)
                } else {
                    HStack(spacing: 10) {
                        ProgressView()
                        Text("Loading prayer times for \(store.city)…")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    }
                }
            }
        }
    }

    // MARK: Continue reading (cover thumbnail → exact saved page)

    private var continueReadingCard: some View {
        // Pushed inside the Dashboard stack at the exact saved
        // page; the Quran tab itself still opens on its
        // full-screen cover, exactly as Mohammed directed.
        NavigationLink { GoldenMushafView(page: store.lastMushafPage) } label: {
            GCard {
                HStack(spacing: 16) {
                    OrnateQuranCover(compact: true)
                        .frame(width: 72, height: 104)
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Continue reading")
                            .font(.caption.weight(.semibold))
                            .foregroundColor(t.mutedColor)
                        if let meta = SurahCatalog.surah(store.lastSurah) {
                            Text(meta.englishName)
                                .font(.system(size: 20, weight: .bold))
                                .foregroundColor(t.textColor)
                            Text("\(meta.arabicName) · Surah \(meta.number) of 114")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Text("Page \(store.lastMushafPage) of 604 · wird \(store.wirdPagesPerDay) pages/day\(store.wirdDoneToday ? " · done today" : "")")
                            .font(.footnote).foregroundColor(t.mutedColor)
                        GoldProgressRule(progress: Double(store.lastMushafPage) / 604.0)
                            .padding(.top, 4)
                    }
                    Spacer(minLength: 0)
                    Image(systemName: "chevron.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundColor(t.mutedColor)
                }
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Continue reading, page \(store.lastMushafPage) of 604")
    }

    // MARK: Daily ayah + adhkar due now

    private var dailyAyahCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Ayah of the day", trailing: dailyRef.isEmpty ? nil : dailyRef)
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    if !dailyArabic.isEmpty {
                        ArabicText(dailyArabic, font: GoldenType.quran(size: 26))
                        Text(dailyTranslation)
                            .font(.subheadline).foregroundColor(t.mutedColor)
                    } else if dailyFailed {
                        Text("Today's ayah could not be loaded — connect to the internet and reopen the Dashboard.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    } else {
                        HStack(spacing: 10) {
                            ProgressView()
                            Text("Loading today's ayah…")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                    }
                    NavigationLink { DailyAyahArchiveView() } label: {
                        Text("Past days")
                            .font(.footnote.weight(.bold))
                            .foregroundColor(t.primaryColor)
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

    private var dueAzkarCard: some View {
        NavigationLink {
            GoldenAthkarSetView(title: store.dueAdhkarTitle, items: dueItems)
        } label: {
            GCard {
                HStack(spacing: 14) {
                    Image(systemName: "sun.max")
                        .font(.title3).foregroundColor(t.primaryColor)
                        .frame(width: 44, height: 44)
                        .background(t.primaryColor.opacity(0.10))
                        .clipShape(Circle())
                    VStack(alignment: .leading, spacing: 3) {
                        Text("Azkar due now")
                            .font(.caption.weight(.semibold))
                            .foregroundColor(t.mutedColor)
                        Text(store.dueAdhkarTitle)
                            .font(.system(size: 18, weight: .bold))
                            .foregroundColor(t.textColor)
                        Text("\(dueItems.count) adhkar · anchored to \(store.city) prayer times")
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
        .accessibilityLabel("Azkar due now, \(store.dueAdhkarTitle)")
    }

    // MARK: Khatmah progress (the khatmah screen's own state)

    private var khatmahProgress: Double {
        min(1, Double(max(1, khatmahPage) - 1) / 604.0)
    }
    private var khatmahPagesPerDay: Int {
        max(1, Int(ceil(604.0 / Double(max(khatmahDays, 1)))))
    }
    private var khatmahDayNumber: Int {
        guard khatmahStarted > 0 else { return 1 }
        let elapsed = Int((now.timeIntervalSince1970 - khatmahStarted) / 86_400)
        return min(khatmahDays, elapsed + 1)
    }

    private var khatmahCard: some View {
        NavigationLink { GoldenKhatmahView() } label: {
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 14) {
                        Image(systemName: "book.pages")
                            .font(.title3).foregroundColor(t.primaryColor)
                            .frame(width: 44, height: 44)
                            .background(t.primaryColor.opacity(0.10))
                            .clipShape(Circle())
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Khatmah")
                                .font(.system(size: 18, weight: .bold))
                                .foregroundColor(t.textColor)
                            Text(khatmahActive
                                 ? "\(khatmahOccasion) · day \(khatmahDayNumber) of \(khatmahDays)"
                                 : "No khatmah yet — choose a duration and begin gently")
                                .font(.footnote).foregroundColor(t.mutedColor)
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        if khatmahActive {
                            Text("\(Int(khatmahProgress * 100))%")
                                .font(.headline).foregroundColor(t.primaryColor)
                                .monospacedDigit()
                        }
                        Image(systemName: "chevron.right")
                            .font(.footnote.weight(.semibold))
                            .foregroundColor(t.mutedColor)
                    }
                    if khatmahActive {
                        GoldProgressRule(progress: khatmahProgress)
                        Text("Page \(khatmahPage) of 604 · today's wird \(khatmahPagesPerDay) pages")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    }
                }
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel(khatmahActive
                            ? "Khatmah, \(Int(khatmahProgress * 100)) percent, page \(khatmahPage) of 604"
                            : "Khatmah, none started yet")
    }

    // MARK: Tiles — every tab, then worship & more

    private let tileColumns = [GridItem(.flexible(), spacing: 12),
                               GridItem(.flexible(), spacing: 12),
                               GridItem(.flexible(), spacing: 12)]

    private func tileLabel(icon: String, title: String, subtitle: String) -> some View {
        GCard(padding: 14) {
            VStack(alignment: .leading, spacing: 8) {
                Image(systemName: icon)
                    .font(.system(size: 19, weight: .medium))
                    .foregroundColor(t.primaryColor)
                    .frame(width: 42, height: 42)
                    .background(t.primaryColor.opacity(0.10))
                    .clipShape(Circle())
                Text(title)
                    .font(.system(size: 16, weight: .bold))
                    .foregroundColor(t.textColor)
                    .lineLimit(1).minimumScaleFactor(0.8)
                Text(subtitle)
                    .font(.caption).foregroundColor(t.mutedColor)
                    .lineLimit(2)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            .frame(maxWidth: .infinity, minHeight: 104, alignment: .topLeading)
        }
    }

    /// A recorded tab: switches the shell. Quran bumps the cover
    /// token so it always lands on the full-screen cover.
    private func tabTile(_ tab: GoldenTab, subtitle: String) -> some View {
        Button {
            withAnimation(.easeInOut(duration: 0.18)) {
                if tab == .quran { store.quranCoverResetToken += 1 }
                store.selectedTab = tab.rawValue
            }
        } label: {
            tileLabel(icon: tab.icon, title: tab.title, subtitle: subtitle)
        }
        .buttonStyle(.plain)
        .accessibilityLabel("\(tab.title) tab")
    }

    /// An existing screen, pushed in the Dashboard stack.
    private func pushTile<Destination: View>(
        icon: String, title: String, subtitle: String,
        @ViewBuilder destination: () -> Destination
    ) -> some View {
        NavigationLink { destination() } label: {
            tileLabel(icon: icon, title: title, subtitle: subtitle)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(title)
    }

    private var tabTiles: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("All tabs")
            LazyVGrid(columns: tileColumns, spacing: 12) {
                tabTile(.books, subtitle: "Library & copies")
                tabTile(.audio, subtitle: "Recitation")
                tabTile(.alerts, subtitle: "Adhan & daily")
                tabTile(.tools, subtitle: "Worship & more")
                tabTile(.quran, subtitle: "The Mushaf cover")
                pushTile(icon: "house", title: "Home",
                         subtitle: "ATHAR daily home") { HomeView() }
            }
        }
    }

    private var worshipTiles: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Worship & more")
            LazyVGrid(columns: tileColumns, spacing: 12) {
                // iMuslim360-style doors, reusing existing screens:
                // prayer/adhan by city, Qibla, morning & evening
                // azkar as their own doors, hifz, khatmah progress.
                pushTile(icon: "clock", title: "Prayer & adhan",
                         subtitle: "\(store.city), \(store.country) · by city") { PrayerTimesView() }
                pushTile(icon: "speaker.wave.2", title: "Adhan alerts",
                         subtitle: "Sound & prayer alerts") { GoldenNotificationsView() }
                pushTile(icon: "location.north.line", title: "Qibla",
                         subtitle: "Compass & mosques") { GoldenQiblaView() }
                pushTile(icon: "sunrise", title: "Morning azkar",
                         subtitle: "\(ContentData.morningAdhkar.count) adhkar") {
                    GoldenAthkarSetView(title: "Morning adhkar",
                                        items: ContentData.morningAdhkar)
                }
                pushTile(icon: "sunset", title: "Evening azkar",
                         subtitle: "\(ContentData.eveningAdhkar.count) adhkar") {
                    GoldenAthkarSetView(title: "Evening adhkar",
                                        items: ContentData.eveningAdhkar)
                }
                pushTile(icon: "sun.max", title: "Athkar",
                         subtitle: "All sets & Hisn") { GoldenAthkarView() }
                pushTile(icon: "brain.head.profile", title: "Hifz",
                         subtitle: "Memorise & review") { HifzView() }
                pushTile(icon: "book.pages", title: "Khatmah",
                         subtitle: khatmahActive
                            ? "Day \(khatmahDayNumber)/\(khatmahDays) · page \(khatmahPage)/604 · \(Int(khatmahProgress * 100))%"
                            : "Daily wird progress") { GoldenKhatmahView() }
                pushTile(icon: "circle.circle", title: "Tasbih",
                         subtitle: "Calm counter") { TasbihView() }
                pushTile(icon: "banknote", title: "Zakat",
                         subtitle: "Private calculator") { ZakatView() }
                pushTile(icon: "sparkles", title: "Names",
                         subtitle: "99 Names of Allah") { TayibaNamesView() }
                pushTile(icon: "hand.raised", title: "Duas",
                         subtitle: "From the Quran") { TayibaDuasView() }
                pushTile(icon: "magnifyingglass", title: "Search",
                         subtitle: "Quran & features") { GoldenSearchView() }
                pushTile(icon: "gearshape", title: "Settings",
                         subtitle: "Design & alerts") { GoldenSettingsView() }
            }
        }
    }
}
