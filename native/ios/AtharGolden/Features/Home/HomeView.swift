import SwiftUI

/// Home hub: prayer countdown, daily ayah, wird, istighfar lifetime
/// journey, 3D-island journey (native 2.5D scene), companion studio entry,
/// ayah deck, quick tiles into every hub.
public struct HomeView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var dailyArabic = ""
    @State private var dailyTranslation = ""
    @State private var dailyRef = ""
    @State private var now = Date()
    private let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    public init() {}

    public var body: some View {
        ScreenScaffold(title: "ATHAR Golden") {
            headerCard
            prayerCountdownCard
            dailyAyahCard
            wirdCard
            istighfarCard
            islandCard
            SectionTitle("Explore", subtitle: "Every feature, reachable — nothing buried in Settings")
            TileGrid {
                NavigationLink { QuranHubView() } label: { HubTile(icon: "book.fill", title: "Quran", subtitle: "Mushaf library, reader, search") }
                NavigationLink { DhikrHubView() } label: { HubTile(icon: "circle.circle.fill", title: "Dhikr", subtitle: "Adhkar, Hisn, calm, tasbih") }
                NavigationLink { PrayerHubView() } label: { HubTile(icon: "clock.fill", title: "Prayer", subtitle: "Times, Qibla, Ramadan, zakat") }
                NavigationLink { FeatureIndexView() } label: { HubTile(icon: "square.grid.2x2.fill", title: "All Features", subtitle: "144 features by source app") }
                NavigationLink { DesignsView() } label: { HubTile(icon: "paintpalette.fill", title: "Designs", subtitle: "Golden main + 16 packs") }
                NavigationLink { MeHubView() } label: { HubTile(icon: "person.fill", title: "Me", subtitle: "Journal, legacy, settings") }
            }
            if store.ramadanMode {
                NavigationLink { RamadanView() } label: {
                    AGCard { Label("Ramadan mode is on — suhoor, iftar, taraweeh, Laylat al-Qadr", systemImage: "moon.stars.fill")
                        .foregroundColor(t.textColor) }
                }
            }
        }
        .onReceive(timer) { now = $0 }
        .task {
            if store.prayerDay == nil { await store.refreshPrayer() }
            if let d = try? await QuranService.dailyAyah() {
                dailyArabic = d.arabic; dailyTranslation = d.translation; dailyRef = d.reference
            }
        }
    }

    private var headerCard: some View {
        AGCard {
            VStack(alignment: .leading, spacing: 6) {
                Text("بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم").font(.title3).foregroundColor(t.goldTextColor)
                    .frame(maxWidth: .infinity, alignment: .trailing)
                if let day = store.prayerDay, !day.hijriDay.isEmpty {
                    Text("\(day.hijriDay) \(day.hijriMonth) \(day.hijriYear) AH · \(day.gregorianReadable)")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                }
                Text("\(store.city), \(store.country)").font(.caption).foregroundColor(t.mutedColor)
            }
        }
    }

    private var prayerCountdownCard: some View {
        AGCard {
            VStack(alignment: .leading, spacing: 10) {
                SectionTitle("Next prayer")
                if let day = store.prayerDay, let next = day.nextPrayer(from: now) {
                    HStack(alignment: .firstTextBaseline) {
                        Text(next.name).font(.largeTitle.bold()).foregroundColor(t.textColor)
                        Spacer()
                        Text(countdown(to: next.date)).font(.title3.monospacedDigit())
                            .foregroundColor(t.primaryColor)
                    }
                    HStack(spacing: 8) {
                        ForEach(PrayerDay.orderedNames, id: \.self) { name in
                            VStack(spacing: 2) {
                                Text(name).font(.caption2).foregroundColor(t.mutedColor)
                                Text(day.timings[name] ?? "—").font(.caption.bold())
                                    .foregroundColor(name == next.name ? t.primaryColor : t.textColor)
                            }.frame(maxWidth: .infinity)
                        }
                    }
                } else {
                    Text(store.prayerError ?? "Loading prayer times…").foregroundColor(t.mutedColor)
                    Button("Retry") { Task { await store.refreshPrayer() } }
                }
                NavigationLink("All prayer tools") { PrayerHubView() }.font(.subheadline)
            }
        }
    }

    private func countdown(to date: Date) -> String {
        let s = max(0, Int(date.timeIntervalSince(now)))
        return String(format: "%d:%02d:%02d", s / 3600, (s % 3600) / 60, s % 60)
    }

    private var dailyAyahCard: some View {
        AGCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    SectionTitle("Ayah of the day", subtitle: dailyRef.isEmpty ? "Daily ayah editorial" : dailyRef)
                    NavigationLink("Archive") { DailyAyahArchiveView() }.font(.caption)
                }
                if dailyArabic.isEmpty {
                    Text("Loading today's ayah…").foregroundColor(t.mutedColor)
                } else {
                    Text(dailyArabic).font(.system(size: 26)).foregroundColor(t.textColor)
                        .multilineTextAlignment(.trailing).frame(maxWidth: .infinity, alignment: .trailing)
                        .lineSpacing(10)
                    Text(dailyTranslation).foregroundColor(t.mutedColor)
                }
                HStack {
                    NavigationLink("Ayah deck") { AyahDeckView() }
                    Spacer()
                    NavigationLink("Ayah for my heart") { AyahForMyHeartView() }
                }.font(.subheadline)
            }
        }
    }

    private var wirdCard: some View {
        AGCard {
            VStack(alignment: .leading, spacing: 10) {
                SectionTitle("Today's wird", subtitle: "\(store.wirdPagesPerDay) pages · khatmah planner")
                ProgressRing(progress: store.wirdDoneToday ? 1 : 0.35,
                             label: store.wirdDoneToday ? "Done" : "\(store.wirdPagesPerDay) pp")
                    .frame(maxWidth: .infinity)
                Toggle("Wird complete today", isOn: $store.wirdDoneToday)
                Stepper("Pages per day: \(store.wirdPagesPerDay)", value: $store.wirdPagesPerDay, in: 1...40)
                NavigationLink("Khatmah planner & group khatmah") { KhatmahPlannerView() }.font(.subheadline)
            }
        }
    }

    private var istighfarCard: some View {
        AGCard {
            VStack(alignment: .leading, spacing: 10) {
                SectionTitle("Istighfar lifetime journey",
                             subtitle: "A lifetime count, kept private on this device. No leaderboard, no shame.")
                Text("\(store.istighfarLifetime)").font(.system(size: 40, weight: .bold, design: .rounded))
                    .foregroundColor(t.goldTextColor)
                CounterOrb(count: store.counterCounts["istighfar-home"] ?? 0, target: 100) {
                    store.incrementCounter("istighfar-home")
                }.frame(maxWidth: .infinity)
                Text("أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ")
                    .frame(maxWidth: .infinity, alignment: .center).foregroundColor(t.textColor)
            }
        }
    }

    private var islandCard: some View {
        AGCard {
            VStack(alignment: .leading, spacing: 10) {
                SectionTitle("Your island", subtitle: "Companion \(store.companionName) tends it as you remember Allah")
                IslandSceneView(progress: min(1, Double(store.istighfarLifetime) / 10_000))
                HStack {
                    NavigationLink("Companion studio") { CompanionStudioView() }
                    Spacer()
                    NavigationLink("Walking tasbih") { WalkingTasbihView() }
                }.font(.subheadline)
            }
        }
    }
}

/// Native layered island scene (SceneKit/RealityKit 3D island is a labelled
/// upgrade path; this 2.5D scene is fully native, opaque, and never overlays
/// controls — fixing the prototype's companion-overlay defect).
public struct IslandSceneView: View {
    @Environment(\.agTokens) private var t
    public let progress: Double
    public init(progress: Double) { self.progress = progress }
    public var body: some View {
        ZStack {
            LinearGradient(colors: [t.surfaceColor, t.pageColor], startPoint: .top, endPoint: .bottom)
            Circle().fill(t.goldColor.opacity(0.85)).frame(width: 46, height: 46)
                .offset(x: 90, y: -52)
            Ellipse().fill(t.primaryColor).frame(width: 230, height: 74).offset(y: 42)
            Ellipse().fill(t.headerColor).frame(width: 150, height: 48).offset(y: 30)
            Image(systemName: "leaf.fill").font(.system(size: 34)).foregroundColor(t.accentColor)
                .offset(x: -44, y: 2)
            Image(systemName: "moon.stars.fill").font(.title2).foregroundColor(t.goldColor)
                .offset(x: 36, y: -6)
            VStack {
                Spacer()
                ProgressView(value: progress).tint(t.goldColor).padding(.horizontal, 28)
                Text("Island growth \(Int(progress * 100))%").font(.caption2).foregroundColor(t.mutedColor)
            }.padding(.bottom, 8)
        }
        .frame(height: 190).clipShape(RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(t.borderColor, lineWidth: 1))
        .accessibilityLabel("Island journey scene, \(Int(progress * 100)) percent grown")
    }
}

public struct CompanionStudioView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var style = "Emerald sash"
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Companion studio") {
            AGCard {
                VStack(spacing: 12) {
                    Image(systemName: "person.crop.circle.badge.checkmark")
                        .font(.system(size: 72)).foregroundColor(t.primaryColor)
                    TextField("Companion name", text: $store.companionName)
                        .textFieldStyle(.roundedBorder).multilineTextAlignment(.center)
                    Picker("Style", selection: $style) {
                        ForEach(["Emerald sash", "Golden trim", "Night cloak", "Sand robe"], id: \.self) { Text($0) }
                    }.pickerStyle(.segmented)
                    Text("Your companion encourages, never shames: gentle reminders, no streak-loss warnings, and it never covers controls.")
                        .font(.caption).foregroundColor(t.mutedColor).multilineTextAlignment(.center)
                }
            }
            PlaceholderNote("3D companion/island (SceneKit) is an upgrade path; this native studio + 2.5D island ship now. Original character art only.")
        }
    }
}

public struct AyahDeckView: View {
    @Environment(\.agTokens) private var t
    @State private var index = 0
    private let refs = [2, 94, 112, 36, 67, 18, 55, 93] // surah seeds for deck cards
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Ayah deck") {
            AGCard {
                VStack(spacing: 14) {
                    Text("Card \(index + 1) of \(refs.count)").font(.caption).foregroundColor(t.mutedColor)
                    if let s = SurahCatalog.surah(refs[index]) {
                        Text(s.englishName).font(.largeTitle.bold()).foregroundColor(t.textColor)
                        Text("Surah \(s.number) · \(s.ayahCount) ayahs · page \(s.startPage)")
                            .foregroundColor(t.mutedColor)
                        NavigationLink("Read this surah") { ReaderView(surah: s.number) }.agPrimaryButton()
                    }
                    HStack {
                        Button("Previous") { index = (index + refs.count - 1) % refs.count }
                        Spacer()
                        Button("Next card") { index = (index + 1) % refs.count }
                    }
                }
            }
            PlaceholderNote("Deck artwork is original medallion styling; favourite-card widget rotation is in Widgets (labelled).")
        }
    }
}

public struct DailyAyahArchiveView: View {
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Past days") {
            ForEach(0..<14, id: \.self) { offset in
                let date = Calendar.current.date(byAdding: .day, value: -offset, to: Date()) ?? Date()
                NavigationLink { DailyAyahDayView(date: date) } label: {
                    AGCard { Text(date, style: .date).foregroundColor(.primary) }
                }
            }
            PlaceholderNote("Editorial daily-ayah curation (NihAyet pattern) layers over the deterministic ayah; Friday Jumu'ah card appears on Fridays.")
        }
    }
}

public struct DailyAyahDayView: View {
    public let date: Date
    @State private var text = "Loading…"
    @State private var ref = ""
    public init(date: Date) { self.date = date }
    public var body: some View {
        ScreenScaffold(title: "Daily ayah") {
            AGCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text(ref).font(.caption)
                    Text(text).font(.title3).lineSpacing(8)
                }
            }
        }.task {
            if let d = try? await QuranService.dailyAyah(date: date) {
                text = d.arabic + "\n\n" + d.translation; ref = d.reference
            } else { text = "Offline — connect to load this day's ayah." }
        }
    }
}

public struct AyahForMyHeartView: View {
    @Environment(\.agTokens) private var t
    @State private var feeling = "Anxious"
    private let map: [String: (Int, Int, String)] = [
        "Anxious": (13, 28, "Verily, in the remembrance of Allah do hearts find rest."),
        "Grateful": (14, 7, "If you are grateful, I will surely increase you."),
        "Grieving": (2, 286, "Allah does not burden a soul beyond what it can bear."),
        "Hopeful": (39, 53, "Do not despair of the mercy of Allah."),
        "Lost": (93, 7, "And He found you lost and guided you."),
    ]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Ayah for my heart") {
            Picker("How is your heart?", selection: $feeling) {
                ForEach(Array(map.keys).sorted(), id: \.self) { Text($0) }
            }.pickerStyle(.segmented)
            if let hit = map[feeling] {
                AGCard {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Surah \(hit.0):\(hit.1)").font(.caption).foregroundColor(t.mutedColor)
                        Text(hit.2).font(.title3).foregroundColor(t.textColor)
                        NavigationLink("Read in context") { ReaderView(surah: hit.0) }
                    }
                }
            }
            PlaceholderNote("Curated, sourced comfort ayahs — not therapy and not a fatwa. For distress, please also reach out to people you trust.")
        }
    }
}
