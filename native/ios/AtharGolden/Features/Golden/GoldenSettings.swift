import SwiftUI

/// Settings, as recorded: Account & Sync, Mushaf Appearance /
/// Reading, Notifications / Progress, Language / Hijri / Storage,
/// Support. Reached from the gear pill on every tab.
public struct GoldenSettingsView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var theme: ThemeManager
    @Environment(\.agTokens) private var t
    @AppStorage("ag.golden.hijriOffset") private var hijriOffset = 0
    // Same keys/defaults as GoldenNotificationsView, so the
    // Notifications row can show a truthful "N on" count.
    @AppStorage(GoldenNotifyKey.adhkar) private var notifyAdhkar = true
    @AppStorage(GoldenNotifyKey.dhikr) private var notifyDhikr = true
    @AppStorage(GoldenNotifyKey.wird) private var notifyWird = true
    @AppStorage(GoldenNotifyKey.longSinceRecited) private var notifyLongSince = true
    @AppStorage(GoldenNotifyKey.weeklySummary) private var notifyWeekly = true
    @AppStorage(GoldenNotifyKey.hadith) private var notifyHadith = true
    @AppStorage(GoldenNotifyKey.jumuah) private var notifyJumuah = true
    @AppStorage(GoldenNotifyKey.islamicEvents) private var notifyEvents = true
    @AppStorage(GoldenNotifyKey.monThuFasting) private var notifyMonThu = false
    @AppStorage(GoldenNotifyKey.whiteDaysFasting) private var notifyWhiteDays = false
    public init() {}

    private var notificationsOnCount: Int {
        [store.notificationsOn, notifyAdhkar, notifyDhikr, notifyWird,
         notifyLongSince, notifyWeekly, notifyHadith, notifyJumuah,
         notifyEvents, notifyMonThu, notifyWhiteDays]
            .filter { $0 }.count
    }

    public var body: some View {
        GScreen("Settings", subtitle: "Quran Tayiba · private by default", showBack: true) {
            group("Video 6 settings") {
                NavigationLink { GoldenVideo6SettingsView() } label: {
                    GRow(icon: "magnifyingglass", title: "Search settings",
                         subtitle: "Guest · appearance · prayer · premium", value: "Guest")
                }
            }
            group("Account & Sync") {
                NavigationLink { GoldenAccountView() } label: {
                    GRow(icon: "person.crop.circle", title: "Account & Sync",
                         subtitle: "Guest-first; sync only if you choose",
                         value: "Guest")
                }
                Divider()
                NavigationLink { FamilyCircleView() } label: {
                    GRow(icon: "person.2", title: "Family circle",
                         subtitle: "Share progress gently, by invitation")
                }
            }
            group("Mushaf") {
                NavigationLink { GoldenAppearanceView() } label: {
                    GRow(icon: "paintpalette", title: "Appearance",
                         subtitle: "Page colour, font, tajweed, topics")
                }
                Divider()
                NavigationLink { GoldenReadingView() } label: {
                    GRow(icon: "book.pages", title: "Reading",
                         subtitle: "Translation, reciter, wird, toolbar")
                }
                Divider()
                NavigationLink { LookAndFeelView() } label: {
                    GRow(icon: "swatchpalette", title: "Design packs",
                         subtitle: "Golden is main; others selectable",
                         value: theme.pack.name)
                }
            }
            group("Notifications & Progress") {
                NavigationLink { GoldenNotificationsView() } label: {
                    GRow(icon: "bell", title: "Notifications",
                         subtitle: "Prayer, adhkar and wird reminders",
                         value: "\(notificationsOnCount) on")
                }
                Divider()
                NavigationLink { TrackerView() } label: {
                    GRow(icon: "chart.bar", title: "Progress",
                         subtitle: "Prayer, reading and dhikr record")
                }
                Divider()
                NavigationLink { GoldenProgressLevelsView() } label: {
                    GRow(icon: "leaf", title: "Progress Levels",
                         subtitle: "How your reading and athkar are growing")
                }
            }
            group("Language, Hijri & Storage") {
                HStack(spacing: 12) {
                    Image(systemName: "globe").foregroundColor(t.primaryColor)
                        .frame(width: 38, height: 38)
                        .background(t.primaryColor.opacity(0.10)).clipShape(Circle())
                    Text("Language").font(.system(size: 16, weight: .semibold))
                        .foregroundColor(t.textColor)
                    Spacer()
                    Picker("Language", selection: $store.language) {
                        ForEach(ContentData.languages, id: \.self) { Text($0).tag($0) }
                    }
                    .pickerStyle(.menu)
                }
                .padding(.vertical, 4)
                Divider()
                Stepper(value: $hijriOffset, in: -2...2) {
                    GRow(icon: "moon.stars", title: "Hijri adjustment",
                         subtitle: "For local moon sighting",
                         value: hijriOffset == 0 ? "0 days"
                            : (hijriOffset > 0 ? "+\(hijriOffset) days" : "\(hijriOffset) days"),
                         chevron: false)
                }
                Divider()
                NavigationLink { DownloadsView() } label: {
                    GRow(icon: "internaldrive", title: "Storage",
                         subtitle: "Downloads and offline content")
                }
            }
            group("Support") {
                NavigationLink { GuideView() } label: {
                    GRow(icon: "questionmark.circle", title: "Guide",
                         subtitle: "How Quran Tayiba is organised")
                }
                Divider()
                NavigationLink { AboutView() } label: {
                    GRow(icon: "info.circle", title: "About",
                         subtitle: "Sources, licences and review")
                }
                Divider()
                NavigationLink { GoldenCreditsView() } label: {
                    GRow(icon: "list.bullet.rectangle", title: "Credits & sources",
                         subtitle: "Mushaf, font, audio, times and data")
                }
                Divider()
                ShareLink(item: "Quran Tayiba — Quran, athkar, prayer and books in one calm place.") {
                    GRow(icon: "square.and.arrow.up", title: "Share the app",
                         subtitle: "Invite someone you love to read")
                }
                Divider()
                NavigationLink { GoldenContactView() } label: {
                    GRow(icon: "envelope", title: "Contact us",
                         subtitle: "Feedback and support")
                }
                Divider()
                NavigationLink { GoldenFollowView() } label: {
                    GRow(icon: "person.2", title: "Follow us",
                         subtitle: "Accounts and updates")
                }
                Divider()
                NavigationLink { SettingsView() } label: {
                    GRow(icon: "gearshape.2", title: "All ATHAR settings",
                         subtitle: "Simple mode, privacy, QA and more")
                }
            }
            Text("No ads, no tracking, no account wall. Sacred content is free forever.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func group<Content: View>(_ title: String,
                                      @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            GSectionTitle(title)
            GCard { VStack(spacing: 2) { content() } }
        }
    }
}

/// Account & Sync: guest-first explanation; nothing leaves the
/// device unless the user opts in (no fake sign-in).
public struct GoldenAccountView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        GScreen("Account & Sync", showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Label("You are reading as a guest", systemImage: "person.crop.circle")
                        .font(.headline).foregroundColor(t.textColor)
                    Text("Bookmarks, wird, counters and journal stay on this device. An account is never required to read, pray or remember Allah.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                }
            }
            GCard {
                VStack(spacing: 2) {
                    GRow(icon: "icloud", title: "iCloud sync",
                         subtitle: "Optional, end-to-end where available",
                         value: "Off", chevron: false)
                    Divider()
                    GRow(icon: "arrow.up.arrow.down", title: "Export my data",
                         subtitle: "Your record belongs to you", chevron: false)
                    Divider()
                    GRow(icon: "lock.shield", title: "Privacy",
                         subtitle: "No ads, no tracking, microphone off by default",
                         chevron: false)
                }
            }
        }
    }
}

/// Mushaf Appearance, as recorded: page colour dots, font size,
/// tajweed colours, topic markers, page transparency.
public struct GoldenAppearanceView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var theme: ThemeManager
    @Environment(\.agTokens) private var t
    @AppStorage(MushafAppearance.pageColourKey) private var pageColour = "Cream"
    @AppStorage("ag.golden.tajweed") private var tajweed = false
    @AppStorage("ag.golden.topicMarkers") private var topicMarkers = true
    @AppStorage("ag.golden.pageTransparency") private var transparency = 0.0
    public init() {}

    private var colours: [(name: String, hex: String)] {
        MushafAppearance.pageColours
    }

    public var body: some View {
        GScreen("Appearance", subtitle: "Mushaf page look and feel", showBack: true) {
            GSectionTitle("Quran cover")
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    QuranCoverEditionPicker()
                    Text("Both navy covers are kept — choose either. Applies to front, back, inside pages and copy thumbnails; saved.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
            }

            GSectionTitle("Page colour")
            GCard {
                HStack(spacing: 14) {
                    ForEach(Array((colours).enumerated()), id: \.offset) { _, colour in
                        Button { pageColour = colour.name } label: {
                            VStack(spacing: 6) {
                                ZStack {
                                    Circle().fill(Color(hex: colour.hex))
                                        .overlay(Circle().stroke(t.borderColor, lineWidth: 1))
                                    if pageColour == colour.name {
                                        Image(systemName: "checkmark")
                                            .font(.footnote.weight(.bold))
                                            .foregroundColor(t.primaryColor)
                                    }
                                }
                                .frame(width: 42, height: 42)
                                Text(colour.name).font(.caption2)
                                    .foregroundColor(pageColour == colour.name
                                                     ? t.primaryColor : t.mutedColor)
                            }
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("Page colour \(colour.name)")
                        .accessibilityAddTraits(pageColour == colour.name ? [.isSelected] : [])
                    }
                }
                .frame(maxWidth: .infinity)
            }

            GSectionTitle("Preview")
            ZStack {
                RoundedRectangle(cornerRadius: 20)
                    .fill(MushafAppearance.pageColor(named: pageColour))
                VStack(spacing: 10) {
                    SurahHeaderBand(arabicName: "الفاتحة",
                                    facts: "Makki · 7 ayahs · Surah 1")
                    Text("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝١")
                        .font(GoldenType.quran(size: store.readerFontSize))
                        .foregroundColor(MushafAppearance.textColor(
                            named: pageColour, fallback: t.mushafTextColor))
                        .environment(\.layoutDirection, .rightToLeft)
                }
                .padding(18)
                .opacity(1 - transparency * 0.5)
            }
            .overlay(RoundedRectangle(cornerRadius: 20)
                .stroke(t.goldColor.opacity(0.5), lineWidth: 1))

            GSectionTitle("Font")
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text("Quran font size").font(.headline).foregroundColor(t.textColor)
                        Spacer()
                        Text("\(Int(store.readerFontSize)) pt")
                            .font(.subheadline).foregroundColor(t.mutedColor)
                            .monospacedDigit()
                    }
                    Slider(value: $store.readerFontSize, in: 22...40, step: 1)
                        .tint(t.primaryColor)
                    Text("Exact KFGQPC Uthmanic Hafs (bundled UthmanicHafs.ttf) at every size; tashkeel is content and is never stripped. Page colour and edition below apply to the Mushaf reader immediately.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
            }

            GSectionTitle("Mushaf edition")
            GCard {
                VStack(spacing: 2) {
                    ForEach(ContentData.mushafEditions) { edition in
                        Button {
                            guard edition.isLicensedForProduction else { return }
                            store.preferredEditionID = edition.id
                            // Each copy keeps its own place.
                            if let saved = store.editionPositions[edition.id] {
                                store.lastMushafPage =
                                    GoldenMushafView.clampPage(saved)
                            }
                        } label: {
                            HStack(spacing: 12) {
                                OrnateQuranCover(title: edition.riwayah,
                                                 compact: true)
                                    .frame(width: 44, height: 58)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(edition.name).font(.headline)
                                        .foregroundColor(t.textColor)
                                    Text("\(edition.script) · \(edition.kind)")
                                        .font(.footnote)
                                        .foregroundColor(t.mutedColor)
                                    if !edition.isLicensedForProduction {
                                        Text("Licensed edition in preparation")
                                            .font(.caption.weight(.semibold))
                                            .foregroundColor(t.goldTextColor)
                                    }
                                }
                                Spacer()
                                if store.preferredEditionID == edition.id {
                                    Image(systemName: "checkmark.circle.fill")
                                        .foregroundColor(t.primaryColor)
                                        .accessibilityLabel("Current edition")
                                }
                            }
                            .contentShape(Rectangle())
                            .padding(.vertical, 4)
                        }
                        .buttonStyle(.plain)
                        .disabled(!edition.isLicensedForProduction)
                        .opacity(edition.isLicensedForProduction ? 1 : 0.65)
                        .accessibilityAddTraits(
                            store.preferredEditionID == edition.id
                                ? [.isSelected] : [])
                        if edition.id != ContentData.mushafEditions.last?.id {
                            Divider()
                        }
                    }
                }
            }

            GCard {
                VStack(spacing: 6) {
                    Toggle(isOn: $tajweed) {
                        GRow(icon: "paintbrush", title: "Tajweed colours",
                             subtitle: "Madd, ghunnah, qalqalah and more",
                             chevron: false)
                    }
                    .tint(t.primaryColor)
                    Divider()
                    Toggle(isOn: $topicMarkers) {
                        GRow(icon: "circle.circle", title: "Topic markers",
                             subtitle: "Juz' and hizb markers on the page",
                             chevron: false)
                    }
                    .tint(t.primaryColor)
                    Divider()
                    VStack(alignment: .leading, spacing: 8) {
                        GRow(icon: "circle.lefthalf.filled", title: "Page transparency",
                             subtitle: "Soften the page over its ground",
                             value: "\(Int(transparency * 100))%", chevron: false)
                        Slider(value: $transparency, in: 0...0.8)
                            .tint(t.primaryColor)
                    }
                }
            }

            GSectionTitle("App appearance")
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Picker("Appearance", selection: $theme.appearance) {
                        ForEach(AppearanceMode.allCases) { mode in
                            Text(mode.label).tag(mode)
                        }
                    }
                    .pickerStyle(.segmented)
                    NavigationLink { LookAndFeelView() } label: {
                        GRow(icon: "swatchpalette", title: "Design packs",
                             subtitle: "Golden main; emerald and others selectable",
                             value: theme.pack.name)
                    }
                }
            }
        }
    }
}

/// Reading settings: translation, reciter, wird size, simple mode,
/// share privacy, reader toolbar.
public struct GoldenReadingView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage("ag.golden.showTranslationDefault") private var showTranslation = true
    @AppStorage("ag.golden.showTransliteration") private var showTransliteration = false
    @AppStorage("ag.golden.keepScreenAwake") private var keepAwake = false
    @AppStorage("ag.golden.visibleClock") private var visibleClock = false
    /// Reader header/footer bars: auto-hide over the full-screen
    /// page only when turned on here, page-number pill always
    /// excepted (same keys/defaults as GoldenMushafView; V4
    /// fresh key, default off so a stored V3 "on" is ignored,
    /// delay key/default unchanged at 4s and carried over).
    @AppStorage("ag.autoHideBarsV4") private var autoHideBars = false
    @AppStorage("ag.autoHideDelaySec") private var autoHideDelaySec = 4
    /// Confirmation shown after "Reset bar positions" is tapped.
    @State private var barPositionsReset = false
    public init() {}
    public var body: some View {
        GScreen("Reading", subtitle: "How the Mushaf behaves", showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 12) {
                    labelledPicker("Translation", selection: $store.translationEdition,
                                   options: ContentData.translationsSample.map {
                                       ($0.name, $0.edition) })
                    Divider()
                    labelledPicker("Reciter", selection: $store.reciterEdition,
                                   options: ContentData.recitersSample.map {
                                       ($0.name, $0.edition) })
                    Divider()
                    Stepper(value: $store.wirdPagesPerDay, in: 1...40) {
                        GRow(icon: "book.pages", title: "Daily wird",
                             value: "\(store.wirdPagesPerDay) pages", chevron: false)
                    }
                }
            }
            GCard {
                VStack(spacing: 6) {
                    Toggle(isOn: $showTranslation) {
                        GRow(icon: "text.book.closed", title: "Show translation",
                             subtitle: "Beneath the Arabic on the page", chevron: false)
                    }.tint(t.primaryColor)
                    Divider()
                    Toggle(isOn: $showTransliteration) {
                        GRow(icon: "character", title: "Show transliteration",
                             subtitle: "For learning pronunciation", chevron: false)
                    }.tint(t.primaryColor)
                    Divider()
                    Toggle(isOn: $keepAwake) {
                        GRow(icon: "sun.max", title: "Keep screen awake",
                             subtitle: "While reading the Mushaf", chevron: false)
                    }.tint(t.primaryColor)
                    Divider()
                    Toggle(isOn: $visibleClock) {
                        GRow(icon: "clock", title: "Visible clock",
                             subtitle: "Small clock pill over the Mushaf page",
                             chevron: false)
                    }.tint(t.primaryColor)
                    Divider()
                    Toggle(isOn: $autoHideBars) {
                        GRow(icon: "rectangle.topthird.inset.filled",
                             title: "Auto-hide page bars",
                             subtitle: "Off by default: all bars always show. Turn on to hide the other bars until a centre tap or edge swipe; the page number always shows",
                             chevron: false)
                    }.tint(t.primaryColor)
                    Divider()
                    HStack {
                        GRow(icon: "timer", title: "Hide bars after",
                             subtitle: autoHideBars
                                ? "Seconds without touching the page"
                                : "Only applies when auto-hide is on",
                             chevron: false)
                        Spacer()
                        Picker("Hide bars after", selection: $autoHideDelaySec) {
                            ForEach([2, 4, 6, 10], id: \.self) { seconds in
                                Text("\(seconds)s").tag(seconds)
                            }
                        }
                        .pickerStyle(.menu)
                        .disabled(!autoHideBars)
                    }
                    .opacity(autoHideBars ? 1 : 0.55)
                    Divider()
                    // Reader bars are long-press-draggable and
                    // remember their place per element
                    // (ag.chromePos.*, DraggableChrome in
                    // GoldenQuran); this clears every place so
                    // all bars return to their default rows and
                    // the page number to its odd/even corner.
                    Button {
                        ChromePositionKey.resetAll()
                        barPositionsReset = true
                    } label: {
                        GRow(icon: "arrow.uturn.backward",
                             title: "Reset bar positions",
                             subtitle: barPositionsReset
                                ? "Done — bars are back in their default places"
                                : "Header, khatmah/clock, hizb, exit, toolbar and page number",
                             chevron: false)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Reset bar positions")
                    .accessibilityHint(
                        "Returns every reader bar to its default place")
                    Text("Long-press any reader bar — header, khatmah/clock, hizb, exit, toolbar or the page number — and drag it where you want it. Its place is remembered on this device until you reset it here.")
                        .font(.caption).foregroundColor(t.mutedColor)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    Divider()
                    Toggle(isOn: $store.simpleMode) {
                        GRow(icon: "textformat.size", title: "Simple mode",
                             subtitle: "Larger type, fewer choices", chevron: false)
                    }.tint(t.primaryColor)
                    Divider()
                    Toggle(isOn: $store.hideCountsOnShare) {
                        GRow(icon: "eye.slash", title: "Hide counts when sharing",
                             subtitle: "Protects sincerity; counts stay private",
                             chevron: false)
                    }.tint(t.primaryColor)
                }
            }
            GCard {
                NavigationLink { ToolbarCustomiserView() } label: {
                    GRow(icon: "wrench.and.screwdriver", title: "Reader toolbar",
                         subtitle: store.toolbarTools.joined(separator: " · "))
                }
            }
        }
    }

    private func labelledPicker(_ title: String, selection: Binding<String>,
                                options: [(String, String)]) -> some View {
        HStack {
            Text(title).font(.headline).foregroundColor(t.textColor)
            Spacer()
            Picker(title, selection: selection) {
                ForEach(Array(options.enumerated()), id: \.offset) { _, option in Text(option.0).tag(option.1) }
            }
            .pickerStyle(.menu)
        }
    }
}

/// Notifications: prayer alerts master switch plus per-kind toggles.
/// Scheduling reuses NotificationService (place-timezone prayer day).
public struct GoldenNotificationsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage(GoldenNotifyKey.adhkar) private var notifyAdhkar = true
    @AppStorage(GoldenNotifyKey.dhikr) private var notifyDhikr = true
    @AppStorage(GoldenNotifyKey.wird) private var notifyWird = true
    @AppStorage(GoldenNotifyKey.longSinceRecited) private var notifyLongSince = true
    @AppStorage(GoldenNotifyKey.weeklySummary) private var notifyWeekly = true
    @AppStorage(GoldenNotifyKey.hadith) private var notifyHadith = true
    @AppStorage(GoldenNotifyKey.jumuah) private var notifyJumuah = true
    @AppStorage(GoldenNotifyKey.islamicEvents) private var notifyEvents = true
    @AppStorage(GoldenNotifyKey.monThuFasting) private var notifyMonThu = false
    @AppStorage(GoldenNotifyKey.whiteDaysFasting) private var notifyWhiteDays = false
    @AppStorage("ag.golden.adhanSound") private var adhanSound = "Gentle tone"
    public init() {}
    public var body: some View {
        GScreen("Notifications", subtitle: "Gentle, never nagging", showBack: true) {
            GCard {
                VStack(spacing: 6) {
                    Toggle(isOn: Binding(
                        get: { store.notificationsOn },
                        set: { on in
                            if on {
                                Task {
                                    let granted = await NotificationService
                                        .requestAuthorization()
                                    await MainActor.run {
                                        store.notificationsOn = granted
                                        if granted { Task { await store.refreshPrayer() } }
                                    }
                                }
                            } else {
                                store.notificationsOn = false
                            }
                        })) {
                        GRow(icon: "bell", title: "Prayer alerts",
                             subtitle: "One alert at each prayer in \(store.city)",
                             chevron: false)
                    }.tint(t.primaryColor)
                    Divider()
                    HStack {
                        GRow(icon: "speaker.wave.2", title: "Adhan sound", chevron: false)
                        Spacer()
                        Picker("Adhan sound", selection: $adhanSound) {
                            ForEach(["Gentle tone", "Adhan — Makkah", "Adhan — Madinah",
                                     "Silent"], id: \.self) { Text($0).tag($0) }
                        }
                        .pickerStyle(.menu)
                    }
                }
            }
            GSectionTitle("Reminders")
            GCard {
                VStack(spacing: 6) {
                    toggle($notifyAdhkar, icon: "sun.max", title: "Athkar & dhikr",
                           subtitle: "Morning and evening adhkar, at their times")
                    Divider()
                    toggle($notifyDhikr, icon: "circle.circle", title: "Dhikr",
                           subtitle: "A gentle misbaha reminder")
                    Divider()
                    toggle($notifyWird, icon: "book.pages", title: "Daily khatmah",
                           subtitle: "Your daily wird pages, once")
                    Divider()
                    toggle($notifyLongSince, icon: "clock.arrow.circlepath",
                           title: "Long since recited",
                           subtitle: "A kind nudge if the Mushaf has waited a while")
                    Divider()
                    toggle($notifyWeekly, icon: "chart.bar",
                           title: "Weekly summary",
                           subtitle: "Your pages and adhkar this week, quietly")
                }
            }
            GSectionTitle("Blessed days")
            GCard {
                VStack(spacing: 6) {
                    toggle($notifyHadith, icon: "text.book.closed", title: "Daily hadith",
                           subtitle: "One sourced hadith in Alerts")
                    Divider()
                    toggle($notifyJumuah, icon: "moon.stars", title: "Jumu'ah & blessed days",
                           subtitle: "Al-Kahf on Friday, white days, Ashura")
                    Divider()
                    toggle($notifyEvents, icon: "calendar", title: "Islamic events",
                           subtitle: "Ramadan, Eid and other Hijri dates")
                    Divider()
                    toggle($notifyMonThu, icon: "sun.horizon",
                           title: "Monday & Thursday fasting",
                           subtitle: "Sunnah fast reminder, the evening before")
                    Divider()
                    toggle($notifyWhiteDays, icon: "moon",
                           title: "White Days fasting",
                           subtitle: "13th–15th of each Hijri month")
                }
            }
            Text("Your choices are saved on this device. Prayer alerts "
                 + "are scheduled now; scheduling for the other kinds is "
                 + "still being built, so they will not notify yet — "
                 + "your preferences will apply when it lands. No streak "
                 + "warnings, no guilt notifications. Declining permission "
                 + "keeps the in-app countdown working.")
                .font(.caption).foregroundColor(t.mutedColor)
            GCard {
                NavigationLink { FajrAlarmView() } label: {
                    GRow(icon: "alarm", title: "Fajr alarm",
                         subtitle: "Wake gently for Fajr")
                }
            }
        }
    }

    private func toggle(_ binding: Binding<Bool>, icon: String,
                        title: String, subtitle: String) -> some View {
        Toggle(isOn: binding) {
            GRow(icon: icon, title: title, subtitle: subtitle, chevron: false)
        }
        .tint(t.primaryColor)
    }
}
