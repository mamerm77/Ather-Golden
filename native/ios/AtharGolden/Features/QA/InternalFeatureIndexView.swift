import SwiftUI

/// INTERNAL QA ONLY (blueprint §0.2, §3.1, §8): the feature registry as an
/// audit tool. Reachable only via Me → About → Internal QA with the QA flag
/// on. It is not a tab, not a hub tile, and never production-prominent.
/// Placeholder / gated / unlicensed features are labelled here — and only
/// here; production surfaces simply do not contain them.
public struct InternalFeatureIndexView: View {
    @Environment(\.agTokens) private var t
    @State private var query = ""
    @State private var placementFilter: FeaturePlacement? = nil
    public init() {}

    private var results: [FeatureItem] {
        FeatureCatalog.all.filter { f in
            (placementFilter == nil || f.placement == placementFilter)
                && (query.isEmpty
                    || f.name.localizedCaseInsensitiveContains(query)
                    || f.sourceApp.localizedCaseInsensitiveContains(query)
                    || f.status.localizedCaseInsensitiveContains(query))
        }
    }

    public var body: some View {
        ScreenScaffold(title: "Feature registry (internal)") {
            SourceNote("Internal QA. \(FeatureCatalog.all.count) features — "
                       + "Home \(FeatureRegistry.count(placement: .home)) · "
                       + "Quran \(FeatureRegistry.count(placement: .quran)) · "
                       + "Dhikr \(FeatureRegistry.count(placement: .dhikr)) · "
                       + "Prayer \(FeatureRegistry.count(placement: .prayer)) · "
                       + "Me \(FeatureRegistry.count(placement: .me)) · "
                       + "Contextual \(FeatureRegistry.count(placement: .contextual)). "
                       + "Tiers T1 \(FeatureRegistry.count(tier: "T1")) · "
                       + "T2 \(FeatureRegistry.count(tier: "T2")) · "
                       + "T3 \(FeatureRegistry.count(tier: "T3")). "
                       + "Production-visible \(FeatureRegistry.productionFeatures.count); "
                       + "the rest are absent from production, labelled here.")
            TextField("Search features, apps, status", text: $query)
                .textFieldStyle(.roundedBorder).frame(minHeight: 48)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    chip("All", selected: placementFilter == nil) { placementFilter = nil }
                    ForEach(FeaturePlacement.allCases, id: \.self) { p in
                        chip("\(p.rawValue) \(FeatureRegistry.count(placement: p))",
                             selected: placementFilter == p) { placementFilter = p }
                    }
                }
            }
            Text("\(results.count) shown").font(GoldenType.caption)
                .foregroundColor(t.mutedColor)
            ForEach(results) { feature in
                NavigationLink { FeatureDetailView(feature: feature) } label: {
                    AGCard {
                        HStack(spacing: 10) {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(feature.name)
                                    .font(.subheadline.weight(.semibold))
                                    .foregroundColor(t.textColor)
                                Text("\(feature.sourceApp) · \(feature.placement.rawValue) · "
                                     + "\(feature.tier) · ≤\(feature.registry.maxTapsFromTabRoot) taps"
                                     + (feature.productionVisible ? "" : " · INTERNAL ONLY"))
                                    .font(GoldenType.caption)
                                    .foregroundColor(feature.productionVisible
                                                     ? t.mutedColor : t.goldTextColor)
                            }
                            Spacer()
                            StatusBadge(feature.status)
                            Image(systemName: "chevron.right")
                                .font(.caption).foregroundColor(t.mutedColor)
                        }
                    }
                }
                .buttonStyle(.plain)
            }
            PlaceholderNote("Status: working = functional · ui = screen built, data/backend placeholder · placeholder = labelled, licensed/backend/native required. Refused: ads, tracking, streak shame, leaderboards, virtual currency, premium-locking sacred content, AI-as-imam/fatwa, unmoderated forums/livestreams.")
        }
    }

    private func chip(_ label: String, selected: Bool,
                      action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label).font(.caption.bold())
                .padding(.horizontal, 12).padding(.vertical, 7)
                .background(selected ? t.primaryColor : t.cardColor)
                .foregroundColor(selected ? t.onPrimaryColor : t.textColor)
                .clipShape(Capsule())
                .overlay(Capsule().stroke(t.borderColor, lineWidth: 1))
        }
    }
}

/// Routes a registry entry to its canonical screen. Internal QA and
/// Search Everything share this router; production search only ever
/// passes production-visible features, so no generic detail screen can
/// appear in the shipped app (blueprint §0.6).
public struct FeatureDetailView: View {
    public let feature: FeatureItem
    public init(feature: FeatureItem) { self.feature = feature }
    public var body: some View {
        Group {
            switch feature.destination {
            case "mushaf": MushafLibraryView()
            case "qibla": QiblaView()
            case "zakat": ZakatView()
            case "ramadan": RamadanView()
            case "khatmah", "wird": KhatmahPlannerView()
            case "istighfar": IstighfarView()
            case "island", "companion": CompanionStudioView()
            case "dailyAyah": DailyAyahArchiveView()
            case "ayahDeck": AyahDeckView()
            case "legacy": LegacyView()
            case "journal": JournalView()
            case "sadaqa": SadaqaView()
            case "academy": AcademyView()
            case "qurantv": QuranTVView()
            case "halal": HalalFinderView()
            case "mosques": MosquesView()
            case "fajr": FajrAlarmView()
            case "calm": CalmView()
            case "hisn": HisnView()
            case "hadith": HadithView()
            case "seerah": SeerahView()
            case "kids": KidsView()
            case "car": CarModeView()
            case "walking": WalkingTasbihView()
            case "majlis": MajlisView()
            case "rootGalaxy": RootGalaxyView()
            case "coach": RecitationCoachView()
            case "hifz": HifzView()
            case "reader": ReaderView(surah: 1)
            case "quran": QuranHubView()
            case "playlists": PlaylistsView()
            case "visualQuran": VisualQuranView()
            case "linguistics": LinguisticsView(surah: 1)
            case "mutashabihat": MutashabihatView(surah: 1)
            case "customAthkar": CustomAthkarView()
            case "lovedOnes": LovedOnesView()
            case "ruqyah": RuqyahView()
            case "rabbana": RabbanaView()
            case "personalDuas": PersonalDuasView()
            case "missedRakah": MissedRakahView()
            case "greetingCards": GreetingCardsView()
            case "duaWall", "family": DuaWallView()
            case "imamLive": ImamLiveView()
            case "voiceSearch": VoiceSearchView()
            case "aiGuide": GuideView()
            case "dreams": DreamsView()
            case "eLibrary", "foundations": ELibraryView()
            case "engagement", "shareCards": EngagementView()
            case "forbidden", "prayer", "blessed", "masjidMode": PrayerHubView()
            case "dailyPlan": DailyPlanView()
            case "tracker": TrackerView()
            case "designs": LookAndFeelView()
            case "settings", "onboarding": SettingsView()
            case "search": QuranSearchView()
            case "catalogues": CataloguesView()
            case "dhikr": DhikrHubView()
            default: InternalFeatureDetailView(feature: feature)
            }
        }
    }
}

/// Internal-only detail for entries with no production screen yet. This
/// view must never be reachable in production: Search Everything filters
/// to production-visible features, and this index sits behind the QA flag.
public struct InternalFeatureDetailView: View {
    @Environment(\.agTokens) private var t
    public let feature: FeatureItem
    public init(feature: FeatureItem) { self.feature = feature }
    public var body: some View {
        ScreenScaffold(title: feature.name) {
            AGCard {
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text(feature.sourceApp).font(.caption.bold())
                            .foregroundColor(t.mutedColor)
                        Spacer(); StatusBadge(feature.status)
                    }
                    Text(feature.name).font(.title3.bold())
                        .foregroundColor(t.textColor)
                    Text("Placement \(feature.placement.rawValue) · \(feature.tier) · "
                         + "route \(feature.destination) · "
                         + (feature.productionVisible ? "production" : "internal only"))
                        .font(GoldenType.caption).foregroundColor(t.mutedColor)
                    Text(description).foregroundColor(t.mutedColor)
                }
            }
            PlaceholderNote("Honest status: \(feature.status). Licensed content, moderated backend or native entitlement work is labelled here — never faked, and absent from production until ready.")
        }
    }
    private var description: String {
        switch feature.status {
        case "working": return "Functional in this build, on-device and offline-capable."
        case "ui": return "Screen built natively; data/backend integration is the remaining step."
        default: return "Planned with its requirements named — licensed content, moderated backend, or native platform entitlement."
        }
    }
}
