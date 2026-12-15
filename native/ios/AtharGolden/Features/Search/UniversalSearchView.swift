import SwiftUI

/// Search Everything (blueprint §3.1): a utility overlay from hub quiet
/// footers, never a tab or stack. Features group first ("zakat" lands on
/// the calculator, "designs" on Look & Feel), then surahs. Production
/// search returns production-visible features only — placeholder, gated
/// and unlicensed entries are absent, not greyed teasers. With the
/// internal QA flag on, the full registry is searchable and labelled.
public struct UniversalSearchView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var query = ""
    public init() {}

    private var features: [FeatureItem] {
        FeatureRegistry.searchProduction(query, includeInternal: store.qaModeEnabled)
    }
    private var surahs: [SurahMeta] {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        guard !q.isEmpty else { return [] }
        return SurahCatalog.all.filter {
            $0.englishName.lowercased().contains(q) || $0.arabicName.contains(query)
        }
    }

    public var body: some View {
        ScreenScaffold(title: "Search everything") {
            TextField("Search features, surahs, duas…", text: $query)
                .textFieldStyle(.roundedBorder)
                .frame(minHeight: 52)
                .autocorrectionDisabled()
            if query.isEmpty {
                GroupTitle("Try")
                ForEach(["zakat", "qibla", "hisn", "wird", "designs", "kahf"],
                        id: \.self) { term in
                    Button { query = term } label: {
                        GroupedRow(icon: "magnifyingglass", title: term)
                    }.buttonStyle(.plain)
                }
                SourceNote("Search is the safety net, not the architecture: daily worship is at most two taps from Home, everything else at most three from its tab.")
            } else {
                if !features.isEmpty {
                    GroupTitle("Features")
                    ForEach(features) { feature in
                        NavigationLink { FeatureDetailView(feature: feature) } label: {
                            GroupedRow(icon: icon(for: feature),
                                       title: feature.name,
                                       subtitle: "\(feature.placement.rawValue)"
                                           + (feature.productionVisible
                                              ? "" : " · internal QA"))
                        }.buttonStyle(.plain)
                    }
                }
                if !surahs.isEmpty {
                    GroupTitle("Surahs")
                    ForEach(surahs) { surah in
                        NavigationLink { ReaderView(surah: surah.number) } label: {
                            AGCard {
                                HStack(spacing: 14) {
                                    NumberMedallion(surah.number, size: 38)
                                    Text(surah.englishName)
                                        .font(GoldenType.cardTitle)
                                        .foregroundColor(t.textColor)
                                    Spacer()
                                    Text(surah.arabicName).font(.system(size: 22))
                                        .foregroundColor(t.textColor)
                                }
                            }
                        }.buttonStyle(.plain)
                    }
                }
                if features.isEmpty && surahs.isEmpty {
                    CompletionArch(caption: "Nothing found for “\(query)”. "
                                   + "Try a feature, a surah, or a dua.")
                }
            }
            NavigationLink { QuranSearchView() } label: {
                GroupedRow(icon: "text.magnifyingglass",
                           title: "Search inside the Quran",
                           subtitle: "Translation text search")
            }.buttonStyle(.plain)
        }
    }

    private func icon(for feature: FeatureItem) -> String {
        switch feature.placement {
        case .home: return "house"
        case .quran: return "book.closed"
        case .dhikr: return "circle.circle"
        case .prayer: return "clock"
        case .me: return "person.crop.circle"
        case .contextual: return "sparkles"
        }
    }
}
