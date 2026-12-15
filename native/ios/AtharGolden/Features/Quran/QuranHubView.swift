import SwiftUI

/// Quran hub: surah list + search, Mushaf Library (14 editions), bookmarks,
/// universal search, catalogues, visual Quran, playlists, learn pathways.
public struct QuranHubView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var query = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Quran") {
            NavigationLink { ReaderView(surah: store.lastSurah) } label: {
                AGCard {
                    HStack {
                        Image(systemName: "bookmark.fill").foregroundColor(t.goldColor)
                        VStack(alignment: .leading) {
                            Text("Continue reading").font(.headline).foregroundColor(t.textColor)
                            Text(SurahCatalog.surah(store.lastSurah)?.englishName ?? "Al-Faatiha")
                                .font(.caption).foregroundColor(t.mutedColor)
                        }
                        Spacer(); Image(systemName: "chevron.right").foregroundColor(t.mutedColor)
                    }
                }
            }
            TileGrid {
                NavigationLink { MushafLibraryView() } label: { HubTile(icon: "books.vertical.fill", title: "Mushaf Library", subtitle: "14 editions, saved position each") }
                NavigationLink { QuranSearchView() } label: { HubTile(icon: "magnifyingglass", title: "Search", subtitle: "Universal + voice search") }
                NavigationLink { BookmarksView() } label: { HubTile(icon: "bookmark.fill", title: "Bookmarks & notes", subtitle: "\(store.bookmarks.count) saved") }
                NavigationLink { CataloguesView() } label: { HubTile(icon: "list.bullet.rectangle.fill", title: "Catalogues", subtitle: "Reciters · translations · tafsir") }
                NavigationLink { VisualQuranView() } label: { HubTile(icon: "photo.on.rectangle.angled", title: "Visual Quran", subtitle: "Themes & topic colour-coding") }
                NavigationLink { PlaylistsView() } label: { HubTile(icon: "music.note.list", title: "Playlists", subtitle: "Repeat ranges, offline audio") }
            }
            SectionTitle("Surahs", subtitle: "114 surahs · tap to read, listen, mark words")
            TextField("Search surah name or number", text: $query)
                .textFieldStyle(.roundedBorder)
            ForEach(SurahCatalog.search(query)) { surah in
                NavigationLink { ReaderView(surah: surah.number) } label: {
                    AGCard {
                        HStack(spacing: 12) {
                            ZStack {
                                Circle().stroke(t.goldColor, lineWidth: 1.5).frame(width: 42, height: 42)
                                Text("\(surah.number)").font(.subheadline.bold()).foregroundColor(t.goldTextColor)
                            }
                            VStack(alignment: .leading, spacing: 2) {
                                Text(surah.englishName).font(.headline).foregroundColor(t.textColor)
                                Text("\(surah.ayahCount) ayahs · Juz \(surah.startJuz) · Page \(surah.startPage)")
                                    .font(.caption).foregroundColor(t.mutedColor)
                            }
                            Spacer()
                            Image(systemName: "chevron.right").foregroundColor(t.mutedColor)
                        }
                    }
                }
            }
        }
    }
}

public struct MushafLibraryView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Mushaf Library") {
            PlaceholderNote("14 editions. Hafs/flowing/tajweed read live text now; Warsh, Qaloon, King Fahd, Indo-Pak and other page-image editions need licensed text/images — labelled per edition, never substituted with Hafs.")
            ForEach(ContentData.mushafEditions) { edition in
                NavigationLink { MushafPageView(edition: edition) } label: {
                    AGCard {
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(edition.name).font(.headline).foregroundColor(t.textColor)
                                Spacer()
                                if let page = store.editionPositions[edition.id] {
                                    Text("p. \(page)").font(.caption.bold()).foregroundColor(t.primaryColor)
                                }
                            }
                            Text("\(edition.riwayah) · \(edition.script) · \(edition.kind)\(edition.pages > 0 ? " · \(edition.pages) pages" : "")")
                                .font(.caption).foregroundColor(t.mutedColor)
                            Text(edition.licensingNote).font(.caption2).foregroundColor(t.goldTextColor)
                        }
                    }
                }
            }
        }
    }
}

/// Page reader: 604-page navigation, fullscreen, bookmark, saved position
/// per edition. Page images are licensed placeholders; text layer is live.
public struct MushafPageView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public let edition: MushafEdition
    @State private var page: Int
    @State private var fullscreen = false
    @State private var pageText = ""
    public init(edition: MushafEdition) {
        self.edition = edition
        _page = State(initialValue: 1)
    }
    public var body: some View {
        VStack(spacing: 0) {
            if !fullscreen {
                HStack {
                    Text(edition.name).font(.headline).foregroundColor(t.textColor)
                    Spacer()
                    Button { fullscreen = true } label: { Image(systemName: "arrow.up.left.and.arrow.down.right") }
                        .accessibilityLabel("Fullscreen")
                }.padding()
            }
            ZStack {
                t.mushafPageColor.ignoresSafeArea()
                VStack(spacing: 14) {
                    Text("بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم")
                        .font(.title3).foregroundColor(t.goldTextColor)
                    if pageText.isEmpty {
                        Image(systemName: "book.closed.fill").font(.system(size: 56))
                            .foregroundColor(t.goldColor.opacity(0.6))
                        Text("Licensed \(edition.name) page image\nplaceholder — page \(page) of \(max(edition.pages, 604))")
                            .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                        Text(edition.licensingNote).font(.caption2).foregroundColor(t.goldTextColor)
                            .multilineTextAlignment(.center).padding(.horizontal)
                    } else {
                        ScrollView {
                            Text(pageText).font(.system(size: store.readerFontSize))
                                .foregroundColor(t.mushafTextColor).lineSpacing(14)
                                .multilineTextAlignment(.trailing)
                                .frame(maxWidth: .infinity, alignment: .trailing)
                        }
                    }
                    Text("— \(page) —").font(.caption).foregroundColor(t.mutedColor)
                }.padding(20)
            }
            .onTapGesture { if fullscreen { fullscreen = false } }
            if !fullscreen {
                VStack(spacing: 10) {
                    HStack {
                        Button { move(-1) } label: { Label("Previous", systemImage: "chevron.left") }
                        Spacer()
                        Button {
                            store.toggleBookmark(surah: surahForPage(page), ayah: 1, editionID: edition.id)
                        } label: { Image(systemName: "bookmark") }.accessibilityLabel("Bookmark page")
                        Spacer()
                        Button { move(1) } label: { Label("Next", systemImage: "chevron.right") }
                    }
                    HStack {
                        Text("Page").font(.caption)
                        Slider(value: Binding(get: { Double(page) },
                                              set: { page = Int($0); savePosition() }),
                               in: 1...Double(max(edition.pages, 604)), step: 1)
                        Text("\(page)").font(.caption.monospacedDigit())
                    }
                    Stepper("Go to page \(page)", value: $page, in: 1...max(edition.pages, 604))
                        .onChange(of: page) { _ in savePosition() }
                }.padding()
            }
        }
        .background(t.pageColor.ignoresSafeArea())
        .navigationBarHidden(fullscreen)
        .onAppear {
            page = store.editionPositions[edition.id] ?? 1
            loadText()
        }
    }
    private func move(_ delta: Int) {
        page = min(max(1, page + delta), max(edition.pages, 604))
        savePosition(); loadText()
    }
    private func savePosition() { store.editionPositions[edition.id] = page }
    private func surahForPage(_ p: Int) -> Int {
        SurahCatalog.all.last { $0.startPage <= p }?.number ?? 1
    }
    private func loadText() {
        // Live text layer only for text editions; page-image riwayahs stay
        // honest placeholders until licensed (never show Hafs as Warsh/Qaloon).
        guard ["flowing", "tajweed", "hafs-madani", "night", "large-print", "hifz"].contains(edition.id) else {
            pageText = ""; return
        }
        let surah = surahForPage(page)
        Task {
            if let ayahs = try? await QuranService.surah(surah) {
                await MainActor.run { pageText = ayahs.prefix(12).map(\.arabic).joined(separator: " ۝ ") }
            }
        }
    }
}

public struct BookmarksView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Bookmarks & notes") {
            if store.bookmarks.isEmpty { AGCard { Text("No bookmarks yet. Tap the bookmark on any ayah.").foregroundColor(t.mutedColor) } }
            ForEach(store.bookmarks) { b in
                NavigationLink { ReaderView(surah: b.surah) } label: {
                    AGCard {
                        Text("\(SurahCatalog.surah(b.surah)?.englishName ?? "Surah \(b.surah)") \(b.surah):\(b.ayah) · \(b.editionID)")
                            .foregroundColor(t.textColor)
                    }
                }
            }
            SectionTitle("Notes")
            if store.notes.isEmpty { AGCard { Text("No notes yet.").foregroundColor(t.mutedColor) } }
            ForEach(store.notes) { note in
                AGCard {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(note.reference).font(.caption).foregroundColor(t.mutedColor)
                        Text(note.body).foregroundColor(t.textColor)
                    }
                }
            }
        }
    }
}

public struct QuranSearchView: View {
    @Environment(\.agTokens) private var t
    @State private var query = ""
    @State private var hits: [QuranService.SearchHit] = []
    @State private var message = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Search") {
            HStack {
                TextField("Search translation text, e.g. mercy", text: $query)
                    .textFieldStyle(.roundedBorder)
                Button("Search") { run() }.buttonStyle(.borderedProminent)
            }
            NavigationLink { VoiceSearchView() } label: {
                AGCard { Label("Voice search", systemImage: "mic.fill").foregroundColor(t.textColor) }
            }
            NavigationLink { FeatureIndexView() } label: {
                AGCard { Label("Universal search — all 144 features", systemImage: "square.grid.2x2").foregroundColor(t.textColor) }
            }
            if !message.isEmpty { Text(message).font(.caption).foregroundColor(t.mutedColor) }
            ForEach(hits) { hit in
                NavigationLink { ReaderView(surah: hit.surah.number) } label: {
                    AGCard {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("\(hit.surah.englishName) \(hit.surah.number):\(hit.numberInSurah)")
                                .font(.caption).foregroundColor(t.mutedColor)
                            Text(hit.text).foregroundColor(t.textColor)
                        }
                    }
                }
            }
            PlaceholderNote("Arabic root search + Spotlight indexing are labelled upgrades; translation search is live via AlQuran Cloud.")
        }
    }
    private func run() {
        guard !query.isEmpty else { return }
        message = "Searching…"
        Task {
            do {
                let results = try await QuranService.search(query)
                await MainActor.run { hits = results; message = "\(results.count) matches" }
            } catch {
                await MainActor.run { message = "Search failed (offline?)." }
            }
        }
    }
}

public struct CataloguesView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Catalogues") {
            PlaceholderNote("Catalogue honesty rule: counts come from the licensed manifest. Goals are 200 reciters / 60 translations / 70 tafsirs — never displayed as already available. Samples below are live public editions.")
            SectionTitle("Reciters", subtitle: "Selected: \(store.reciterEdition)")
            ForEach(ContentData.recitersSample, id: \.edition) { r in
                Button { store.reciterEdition = r.edition } label: {
                    AGCard { HStack { Text(r.name).foregroundColor(t.textColor); Spacer()
                        if store.reciterEdition == r.edition { Image(systemName: "checkmark").foregroundColor(t.primaryColor) } } }
                }
            }
            SectionTitle("Translations", subtitle: "Selected: \(store.translationEdition)")
            ForEach(ContentData.translationsSample, id: \.edition) { tr in
                Button { store.translationEdition = tr.edition } label: {
                    AGCard { HStack { Text(tr.name).foregroundColor(t.textColor); Spacer()
                        if store.translationEdition == tr.edition { Image(systemName: "checkmark").foregroundColor(t.primaryColor) } } }
                }
            }
            SectionTitle("Tafsir", subtitle: "13-book ATHAR set + licensed library")
            ForEach(ContentData.tafsirSample, id: \.self) { name in
                AGCard { Text(name).foregroundColor(t.textColor) }
            }
            PlaceholderNote("Full tafsir texts ship under licence with scholarly review badges; reader shows the selected book per ayah.")
        }
    }
}
