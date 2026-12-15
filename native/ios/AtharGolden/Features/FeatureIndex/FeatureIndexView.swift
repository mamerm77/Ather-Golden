import SwiftUI

/// Searchable index of ALL 144 features by source app (ATHAR + 15),
/// each linking to its real screen (or honestly-labelled detail).
public struct FeatureIndexView: View {
    @Environment(\.agTokens) private var t
    @State private var query = ""
    @State private var appFilter: String? = nil
    public init() {}
    private var results: [FeatureItem] { FeatureCatalog.search(query, app: appFilter) }
    public var body: some View {
        ScreenScaffold(title: "All features") {
            Text("\(FeatureCatalog.all.count) features across \(FeatureCatalog.sourceApps.count) apps — nothing missing, nothing buried.")
                .font(.subheadline).foregroundColor(t.mutedColor)
            TextField("Search features or apps", text: $query).textFieldStyle(.roundedBorder)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    chip("All", selected: appFilter == nil) { appFilter = nil }
                    ForEach(FeatureCatalog.sourceApps, id: \.self) { app in
                        chip(app, selected: appFilter == app) { appFilter = app }
                    }
                }
            }
            Text("\(results.count) shown").font(.caption).foregroundColor(t.mutedColor)
            ForEach(results) { feature in
                NavigationLink { FeatureDetailView(feature: feature) } label: {
                    AGCard {
                        HStack(spacing: 10) {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(feature.name).font(.subheadline.weight(.semibold))
                                    .foregroundColor(t.textColor)
                                Text(feature.sourceApp).font(.caption).foregroundColor(t.mutedColor)
                            }
                            Spacer()
                            StatusBadge(feature.status)
                            Image(systemName: "chevron.right").font(.caption).foregroundColor(t.mutedColor)
                        }
                    }
                }
            }
            PlaceholderNote("Status: working = functional · ui = screen built, data/backend placeholder · placeholder = labelled, licensed/backend/native required. Refused: ads, tracking, streak shame, leaderboards, virtual currency, premium-locking sacred content, AI-as-imam/fatwa, unmoderated forums/livestreams.")
        }
    }
    private func chip(_ label: String, selected: Bool, action: @escaping () -> Void) -> some View {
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

/// Routes every catalogue entry to its screen; long-tail entries get a
/// complete detail screen (what it is, status honesty, entry points).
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
        case "istighfar", "island", "companion", "dailyAyah", "ayahDeck": HomeView()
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
        case "reader", "quran": QuranHubView()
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
        case "forbidden", "prayer", "dailyPlan", "blessed", "masjidMode": PrayerHubView()
        case "tracker": TrackerView()
        case "designs": DesignsView()
        case "settings", "onboarding": SettingsView()
        case "search": QuranSearchView()
        case "catalogues": CataloguesView()
        case "dhikr": DhikrHubView()
        default: GenericFeatureView(feature: feature)
        }
        }
    }
}

public struct GenericFeatureView: View {
    @Environment(\.agTokens) private var t
    public let feature: FeatureItem
    public init(feature: FeatureItem) { self.feature = feature }
    public var body: some View {
        ScreenScaffold(title: feature.name) {
            AGCard {
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text(feature.sourceApp).font(.caption.bold()).foregroundColor(t.mutedColor)
                        Spacer(); StatusBadge(feature.status)
                    }
                    Text(feature.name).font(.title3.bold()).foregroundColor(t.textColor)
                    Text(description).foregroundColor(t.mutedColor)
                }
            }
            TileGrid {
                NavigationLink { HomeView() } label: { HubTile(icon: "house.fill", title: "Home", subtitle: "Today at a glance") }
                NavigationLink { FeatureIndexView() } label: { HubTile(icon: "square.grid.2x2.fill", title: "All features", subtitle: "144 by source app") }
            }
            PlaceholderNote("Honest status: \(feature.status). Licensed content, moderated backend or native entitlement work is labelled here — never faked.")
        }
    }
    private var description: String {
        switch feature.status {
        case "working": return "Functional in this build, on-device and offline-capable."
        case "ui": return "Screen built natively; data/backend integration is the remaining step and is labelled in place."
        default: return "Planned with its requirements named — licensed content, moderated backend, or native platform entitlement."
        }
    }
}
