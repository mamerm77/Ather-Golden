import SwiftUI

/// Search, as recorded: Page / Surah / Reciter entry rows, filter
/// chips (All · Surah · Quran Text · Arabic Topics), a Books cover
/// shelf, Juz' chips, Suggestions as Arabic surah cards, and an
/// Ayat Al-Kursi card. Quran-text search uses the live service;
/// results are labelled, never fabricated offline.
public struct GoldenSearchView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var query = ""
    @State private var filter = "All"
    @State private var hits: [QuranService.SearchHit] = []
    @State private var searching = false
    @State private var searchFailed = false
    @State private var pageEntry = ""
    public init() {}

    private let filters = ["All", "Surah", "Quran Text", "Arabic Topics"]
    private let topics: [(arabic: String, english: String, surah: Int)] = [
        ("الرحمة", "Mercy", 55), ("الصبر", "Patience", 2), ("الشكر", "Gratitude", 14),
        ("التوبة", "Repentance", 66), ("الرزق", "Provision", 65), ("الوالدين", "Parents", 17),
        ("الجنة", "Paradise", 56), ("الصلاة", "Prayer", 29),
    ]
    private var surahResults: [SurahMeta] {
        query.isEmpty ? [] : SurahCatalog.search(query)
    }
    private var reciterResults: [(name: String, edition: String)] {
        query.isEmpty ? [] : ContentData.recitersSample.filter {
            $0.name.lowercased().contains(query.lowercased())
        }
    }

    public var body: some View {
        GScreen("Search", subtitle: "Page, surah, reciter, text and topics", showBack: true) {
            searchField
            filterChips
            if !query.isEmpty { results }
            entryRows
            booksShelf
            juzChips
            suggestions
            ayatAlKursi
        }
    }

    private var searchField: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass").foregroundColor(t.primaryColor)
            TextField("Search surah, page, reciter or words…", text: $query)
                .textInputAutocapitalization(.never)
                .submitLabel(.search)
                .onSubmit { Task { await runTextSearch() } }
            if !query.isEmpty {
                Button { query = ""; hits = [] } label: {
                    Image(systemName: "xmark.circle.fill").foregroundColor(t.mutedColor)
                }
                .accessibilityLabel("Clear search")
            }
        }
        .padding(.horizontal, 16).frame(height: 54)
        .background(t.cardColor).clipShape(Capsule())
        .overlay(Capsule().stroke(t.borderColor, lineWidth: 1))
        .shadow(color: .black.opacity(0.05), radius: 8, y: 2)
    }

    private var filterChips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(filters, id: \.self) { f in
                    GChip(f, selected: filter == f) { filter = f }
                }
            }
            .padding(.vertical, 2)
        }
    }

    @ViewBuilder private var results: some View {
        if filter == "All" || filter == "Surah" {
            if !surahResults.isEmpty {
                GSectionTitle("Surahs")
                GCard {
                    VStack(spacing: 2) {
                        ForEach(surahResults.prefix(8)) { surah in
                            NavigationLink { GoldenMushafView(surah: surah.number) } label: {
                                GRow(icon: "book.closed",
                                     title: "\(surah.number) · \(surah.englishName)",
                                     subtitle: "\(surah.arabicName) · \(surah.ayahCount) ayahs · Juz' \(surah.startJuz)")
                            }
                            if surah.id != surahResults.prefix(8).last?.id { Divider() }
                        }
                    }
                }
            }
        }
        if filter == "All" || filter == "Quran Text" {
            GSectionTitle("Quran text")
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    if searching {
                        HStack { ProgressView(); Text("Searching…").foregroundColor(t.mutedColor) }
                    } else if searchFailed {
                        Text("Text search needs a connection. Surah and topic search work offline.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    } else if hits.isEmpty {
                        Text("Press Search on the keyboard to find “\(query)” in the translation text.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    } else {
                        ForEach(hits.prefix(10)) { hit in
                            NavigationLink { ReaderView(surah: hit.surah.number) } label: {
                                VStack(alignment: .leading, spacing: 3) {
                                    Text("\(hit.surah.englishName) \(hit.surah.number):\(hit.numberInSurah)")
                                        .font(.footnote.weight(.bold)).foregroundColor(t.primaryColor)
                                    Text(hit.text).font(.subheadline).foregroundColor(t.textColor)
                                        .lineLimit(3)
                                        .frame(maxWidth: .infinity, alignment: .leading)
                                }
                            }
                            Divider()
                        }
                    }
                }
            }
        }
        if filter == "All" {
            if !reciterResults.isEmpty {
                GSectionTitle("Reciters")
                GCard {
                    VStack(spacing: 2) {
                        ForEach(Array((reciterResults).enumerated()), id: \.offset) { _, reciter in
                            Button {
                                store.reciterEdition = reciter.edition
                                store.selectedTab = GoldenTab.audio.rawValue
                            } label: {
                                GRow(icon: "person.wave.2", title: reciter.name,
                                     subtitle: store.reciterEdition == reciter.edition
                                        ? "Current reciter" : "Tap to listen")
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
            }
        }
        if filter == "Arabic Topics" || filter == "All" {
            let matched = topics.filter {
                $0.english.lowercased().contains(query.lowercased()) || $0.arabic.contains(query)
            }
            if !matched.isEmpty {
                GSectionTitle("Arabic topics")
                topicGrid(matched)
            }
        }
    }

    private var entryRows: some View {
        GCard {
            VStack(spacing: 2) {
                HStack(spacing: 12) {
                    Image(systemName: "doc.text")
                        .foregroundColor(t.primaryColor)
                        .frame(width: 38, height: 38)
                        .background(t.primaryColor.opacity(0.10)).clipShape(Circle())
                    Text("Go to page").font(.system(size: 16, weight: .semibold))
                        .foregroundColor(t.textColor)
                    Spacer()
                    TextField("1–604", text: $pageEntry)
                        .keyboardType(.numberPad)
                        .multilineTextAlignment(.trailing)
                        .frame(width: 70)
                    if let page = Int(pageEntry), (1...604).contains(page) {
                        NavigationLink {
                            GoldenMushafView(
                                surah: SurahCatalog.all.last { $0.startPage <= page }?.number ?? 1)
                        } label: {
                            Text("Open").font(.subheadline.weight(.bold))
                                .foregroundColor(t.onPrimaryColor)
                                .padding(.horizontal, 14).padding(.vertical, 8)
                                .background(t.primaryColor).clipShape(Capsule())
                        }
                    }
                }
                .padding(.vertical, 4)
                Divider()
                NavigationLink { SurahIndexView() } label: {
                    GRow(icon: "list.bullet", title: "Surah",
                         subtitle: "Browse all 114 surahs")
                }
                Divider()
                Button { store.selectedTab = GoldenTab.audio.rawValue } label: {
                    GRow(icon: "person.wave.2", title: "Reciter",
                         subtitle: "Murattal, mujawwad, hadr and learning styles")
                }
                .buttonStyle(.plain)
            }
        }
    }

    private var booksShelf: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Books", trailing: "See all")
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 14) {
                    ForEach(ContentData.mushafEditions.filter(\.isLicensedForProduction)) { edition in
                        Button { store.selectedTab = GoldenTab.books.rawValue } label: {
                            VStack(spacing: 8) {
                                OrnateQuranCover(title: edition.riwayah, compact: true)
                                    .frame(width: 104, height: 140)
                                Text(edition.name).font(.caption.weight(.semibold))
                                    .foregroundColor(t.textColor)
                                    .lineLimit(2).multilineTextAlignment(.center)
                                    .frame(width: 104)
                            }
                        }
                        .buttonStyle(.plain)
                    }
                    ForEach(ContentData.tafsirSample.prefix(3), id: \.self) { title in
                        Button { store.selectedTab = GoldenTab.books.rawValue } label: {
                            VStack(spacing: 8) {
                                GBookCover(title: title, arabic: "تفسير", tint: "#3E2A12")
                                    .frame(width: 104, height: 140)
                                Text(title).font(.caption.weight(.semibold))
                                    .foregroundColor(t.textColor)
                                    .lineLimit(2).multilineTextAlignment(.center)
                                    .frame(width: 104)
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.vertical, 4)
            }
        }
    }

    private var juzChips: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Juz'")
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 64), spacing: 8)], spacing: 8) {
                ForEach(1...30, id: \.self) { juz in
                    NavigationLink {
                        GoldenMushafView(
                            surah: SurahCatalog.all.first { $0.startJuz >= juz }?.number ?? 1)
                    } label: {
                        Text("Juz' \(juz)")
                            .font(.subheadline.weight(.semibold))
                            .foregroundColor(t.textColor)
                            .frame(maxWidth: .infinity).padding(.vertical, 10)
                            .background(t.cardColor)
                            .overlay(Capsule().stroke(t.borderColor, lineWidth: 1))
                            .clipShape(Capsule())
                    }
                }
            }
        }
    }

    private var suggestions: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Suggestions")
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                ForEach([36, 67, 18, 56, 2, 112], id: \.self) { number in
                    if let surah = SurahCatalog.surah(number) {
                        NavigationLink { GoldenMushafView(surah: number) } label: {
                            GCard(padding: 14) {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text(surah.arabicName)
                                        .font(.system(size: 24, weight: .semibold))
                                        .foregroundColor(t.textColor)
                                    Text(surah.englishName)
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundColor(t.primaryColor)
                                    Text("\(surah.ayahCount) ayahs · \(surah.revelation)")
                                        .font(.caption).foregroundColor(t.mutedColor)
                                }
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            if filter == "Arabic Topics" { topicGrid(topics) }
        }
    }

    private func topicGrid(_ list: [(arabic: String, english: String, surah: Int)]) -> some View {
        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()),
                            GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
            ForEach(Array((list).enumerated()), id: \.offset) { _, topic in
                NavigationLink { GoldenMushafView(surah: topic.surah) } label: {
                    VStack(spacing: 4) {
                        Text(topic.arabic)
                            .font(.system(size: 18, weight: .semibold))
                            .foregroundColor(t.textColor)
                        Text(topic.english).font(.caption).foregroundColor(t.mutedColor)
                    }
                    .frame(maxWidth: .infinity).padding(.vertical, 14)
                    .background(t.cardColor)
                    .overlay(RoundedRectangle(cornerRadius: 16)
                        .stroke(t.borderColor, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                }
                .buttonStyle(.plain)
            }
        }
    }

    private var ayatAlKursi: some View {
        NavigationLink { ReaderView(surah: 2) } label: {
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        GBadge("Ayat Al-Kursi")
                        Spacer()
                        Text("Al-Baqara 2:255").font(.caption.weight(.semibold))
                            .foregroundColor(t.mutedColor)
                    }
                    ArabicText("اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ",
                               font: .system(size: 24), alignment: .trailing)
                    Text("Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep…")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
        .buttonStyle(.plain)
    }

    private func runTextSearch() async {
        let q = query.trimmingCharacters(in: .whitespaces)
        guard q.count >= 3 else { return }
        searching = true; searchFailed = false
        do {
            let found = try await QuranService.search(q, edition: store.translationEdition)
            await MainActor.run { hits = found; searching = false }
        } catch {
            await MainActor.run { hits = []; searching = false; searchFailed = true }
        }
    }
}
