import SwiftUI

/// Quran hub — sequence: library → edition → reader → ayah panel → study
/// (blueprint §4.3). Four bands: Resume (one primary action) → core grid →
/// grouped Study / Memorise / Library / Learn → quiet footer. One reader,
/// many modes; editions are a sheet/library, never rival apps.
public struct QuranHubView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Quran") {
            // Band 1 — resume/due-now
            ResumeCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionTitle("Continue reading",
                                 subtitle: continueSubtitle)
                    GoldProgressRule(progress: wirdProgress)
                    NavigationLink { ReaderView(surah: store.lastSurah) } label: {
                        Label("Resume \(SurahCatalog.surah(store.lastSurah)?.englishName ?? "Al-Faatiha")",
                              systemImage: "book.closed")
                    }
                    .agPrimaryButton()
                }
            }
            // Band 2 — core grid (fixed by blueprint)
            TileGrid {
                NavigationLink { SurahIndexView() } label: {
                    HubTile(icon: "list.bullet", title: "Index",
                            subtitle: "114 surahs · juz · page")
                }
                NavigationLink { MushafLibraryView() } label: {
                    HubTile(icon: "books.vertical", title: "Mushaf editions",
                            subtitle: editionSubtitle)
                }
                NavigationLink { QuranSearchView() } label: {
                    HubTile(icon: "magnifyingglass", title: "Search",
                            subtitle: "Ayahs, surahs, features")
                }
                NavigationLink { KhatmahPlannerView() } label: {
                    HubTile(icon: "calendar.badge.clock", title: "Khatmah & wird",
                            subtitle: "\(store.wirdPagesPerDay) pages a day")
                }
                NavigationLink { BookmarksView() } label: {
                    HubTile(icon: "bookmark", title: "Bookmarks & notes",
                            subtitle: "\(store.bookmarks.count) saved")
                }
                NavigationLink { PlaylistsView() } label: {
                    HubTile(icon: "music.note.list", title: "Listen",
                            subtitle: "Playlists · repeat ranges")
                }
            }
            // Band 3 — grouped list
            VStack(alignment: .leading, spacing: 10) {
                GroupTitle("Study")
                NavigationLink { ReaderView(surah: store.lastSurah) } label: {
                    GroupedRow(icon: "text.word.spacing", title: "Word by word",
                               subtitle: "Marking and gloss inside the reader")
                }.buttonStyle(.plain)
                NavigationLink { CataloguesView() } label: {
                    GroupedRow(icon: "text.book.closed", title: "Tafseer & translations",
                               subtitle: "Reciters, translations, tafsir books")
                }.buttonStyle(.plain)
                NavigationLink { VisualQuranView() } label: {
                    GroupedRow(icon: "sparkles", title: "Visual Quran",
                               subtitle: "Themes across the Quran")
                }.buttonStyle(.plain)

                GroupTitle("Memorise").padding(.top, 8)
                NavigationLink { HifzView() } label: {
                    GroupedRow(icon: "brain.head.profile", title: "Hifz",
                               subtitle: "Hide & peek, word marking, review")
                }.buttonStyle(.plain)

                GroupTitle("Learn").padding(.top, 8)
                NavigationLink { KidsView() } label: {
                    GroupedRow(icon: "teddybear", title: "Kids & Qaida",
                               subtitle: "Stories and Noorania, parent-gated")
                }.buttonStyle(.plain)
                NavigationLink { AcademyView() } label: {
                    GroupedRow(icon: "graduationcap", title: "Learn pathways",
                               subtitle: "Structured courses and foundations")
                }.buttonStyle(.plain)
            }
            // Band 4 — quiet footer
            QuietFooter(offlineLine: "Downloaded surahs and audio work offline")
        }
    }

    private var continueSubtitle: String {
        let s = SurahCatalog.surah(store.lastSurah)
        return "\(s?.englishName ?? "Al-Faatiha") · edition: \(preferredEditionName)"
    }
    private var preferredEditionName: String {
        ContentData.mushafEditions.first { $0.id == store.preferredEditionID }?.name
            ?? "Flowing Reader"
    }
    private var editionSubtitle: String {
        let n = ContentData.mushafEditions.filter(\.isLicensedForProduction).count
        return "\(n) editions ready · position saved"
    }
    private var wirdProgress: Double { store.wirdProgress }
}

/// Index (Video1): four tabs — Surah · Parts · Notes ·
/// Bookmarks — each with its own sort chips and an honest empty
/// state (never fake rows). Search filters the open tab. Picking
/// a row reports (surah, page); the reader sheet turns the book
/// there, the hub pushes the flowing reader. Parts are the 30
/// ajza' with their Madani start pages; notes/bookmarks read the
/// real on-device store.
public struct QuranIndexTabsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public let onPick: (Int, Int) -> Void
    public init(initialTab: String = "Surah",
                onPick: @escaping (Int, Int) -> Void) {
        self.onPick = onPick
        _tab = State(initialValue: Tab(rawValue: initialTab) ?? .surah)
        _sort = State(initialValue: initialTab == "Parts" ? "1–30"
                      : initialTab == "Surah" ? "1–114" : "Recent")
    }

    private enum Tab: String, CaseIterable {
        case surah = "Surah", parts = "Parts"
        case notes = "Notes", bookmarks = "Bookmarks"
    }
    @State private var tab: Tab = .surah
    @State private var query = ""
    @State private var sort = "1–114"

    /// Madani start page of each juz' (1...30).
    public static let juzStartPages = [
        1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242,
        262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482,
        502, 522, 542, 562, 582,
    ]

    private var sortOptions: [String] {
        switch tab {
        case .surah: return ["1–114", "Name A–Z", "Most ayahs"]
        case .parts: return ["1–30", "30–1"]
        case .notes, .bookmarks: return ["Recent", "Reference"]
        }
    }
    private var q: String {
        query.trimmingCharacters(in: .whitespaces).lowercased()
    }

    private var surahs: [SurahMeta] {
        var rows = SurahCatalog.all.filter {
            q.isEmpty || $0.englishName.lowercased().contains(q)
                || $0.arabicName.contains(query)
                || String($0.number) == q || "juz \($0.startJuz)" == q
        }
        switch sort {
        case "Name A–Z": rows.sort { $0.englishName < $1.englishName }
        case "Most ayahs": rows.sort { $0.ayahCount > $1.ayahCount }
        default: rows.sort { $0.number < $1.number }
        }
        return rows
    }
    private var parts: [Int] {
        var rows = Array(1...30).filter {
            q.isEmpty || String($0) == q || "juz \($0)" == q
                || "part \($0)" == q
        }
        if sort == "30–1" { rows.reverse() }
        return rows
    }
    private var notes: [AyahNote] {
        var rows = store.notes.filter {
            q.isEmpty || $0.body.lowercased().contains(q)
                || $0.reference.contains(q)
        }
        if sort == "Reference" {
            rows.sort { refKey($0.reference) < refKey($1.reference) }
        } else { rows.sort { $0.created > $1.created } }
        return rows
    }
    private var bookmarks: [Bookmark] {
        var rows = store.bookmarks.filter { b in
            q.isEmpty || "\(b.surah):\(b.ayah)".contains(q)
                || (SurahCatalog.surah(b.surah)?.englishName
                    .lowercased().contains(q) ?? false)
        }
        if sort == "Reference" {
            rows.sort { ($0.surah, $0.ayah) < ($1.surah, $1.ayah) }
        } else { rows.reverse() }  // most recently added first
        return rows
    }
    private func refKey(_ reference: String) -> (Int, Int) {
        let p = reference.split(separator: ":").compactMap { Int($0) }
        return (p.first ?? 0, p.count > 1 ? p[1] : 0)
    }
    private func surahAt(page: Int) -> SurahMeta? {
        SurahCatalog.all.last { $0.startPage <= page }
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Picker("Index tab", selection: $tab) {
                ForEach(Tab.allCases, id: \.self) {
                    Text($0.rawValue).tag($0)
                }
            }
            .pickerStyle(.segmented)
            .onChange(of: tab) { _ in sort = sortOptions.first ?? sort }
            TextField("Search this tab — try “kahf”", text: $query)
                .textFieldStyle(.roundedBorder)
                .frame(minHeight: 44)
            HStack(spacing: 8) {
                Text("Sort").font(GoldenType.caption)
                    .foregroundColor(t.mutedColor)
                ForEach(sortOptions, id: \.self) { option in
                    GChip(option, selected: sort == option) {
                        sort = option
                    }
                }
                Spacer()
            }
            switch tab {
            case .surah: surahRows
            case .parts: partRows
            case .notes: noteRows
            case .bookmarks: bookmarkRows
            }
        }
    }

    private func empty(_ title: String, _ detail: String) -> some View {
        AGCard {
            VStack(alignment: .leading, spacing: 6) {
                Text(title).font(.headline).foregroundColor(t.textColor)
                Text(detail).font(.footnote).foregroundColor(t.mutedColor)
                if !q.isEmpty {
                    Button("Clear search") { query = "" }
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(t.primaryColor)
                }
            }
        }
    }
    private func row(number: Int, title: String, detail: String,
                     arabic: String?, action: @escaping () -> Void)
        -> some View {
        Button(action: action) {
            AGCard {
                HStack(spacing: 14) {
                    NumberMedallion(number)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(title).font(GoldenType.cardTitle)
                            .foregroundColor(t.textColor)
                            .multilineTextAlignment(.leading)
                        Text(detail).font(GoldenType.caption)
                            .foregroundColor(t.mutedColor)
                            .multilineTextAlignment(.leading)
                    }
                    Spacer()
                    if let arabic {
                        Text(arabic).font(GoldenType.quran(size: 24))
                            .foregroundColor(t.textColor)
                    }
                }
            }
        }
        .buttonStyle(.plain)
    }

    @ViewBuilder private var surahRows: some View {
        Text("\(surahs.count) of 114 surahs")
            .font(GoldenType.caption).foregroundColor(t.mutedColor)
        if surahs.isEmpty {
            empty("No surah matches “\(query)”",
                  "Try a name like “kahf”, an Arabic name, or a number 1–114.")
        }
        ForEach(surahs) { surah in
            row(number: surah.number, title: surah.englishName,
                detail: "\(surah.ayahCount) ayahs · \(surah.revelation) · Juz' \(surah.startJuz) · Page \(min(surah.startPage, 604))",
                arabic: surah.arabicName) {
                onPick(surah.number, min(surah.startPage, 604))
            }
        }
    }
    @ViewBuilder private var partRows: some View {
        Text("\(parts.count) of 30 parts (ajza')")
            .font(GoldenType.caption).foregroundColor(t.mutedColor)
        if parts.isEmpty {
            empty("No part matches “\(query)”",
                  "Parts are numbered 1–30 — try “juz 18”.")
        }
        ForEach(parts, id: \.self) { juz in
            row(number: juz, title: "Juz' \(juz)",
                detail: "Page \(Self.juzStartPages[juz - 1])"
                    + (surahAt(page: Self.juzStartPages[juz - 1])
                        .map { " · begins in \($0.englishName)" } ?? ""),
                arabic: surahAt(page: Self.juzStartPages[juz - 1])?.arabicName) {
                onPick(surahAt(page: Self.juzStartPages[juz - 1])?.number ?? 1,
                       Self.juzStartPages[juz - 1])
            }
        }
    }
    @ViewBuilder private var noteRows: some View {
        Text("\(notes.count) notes on this device")
            .font(GoldenType.caption).foregroundColor(t.mutedColor)
        if notes.isEmpty {
            empty(q.isEmpty ? "No notes yet" : "No note matches “\(query)”",
                  q.isEmpty
                    ? "Notes you write on an ayah in the reader appear here."
                    : "Try a word from the note, or its reference like 2:255.")
        }
        ForEach(notes) { note in
            row(number: max(1, refKey(note.reference).0),
                title: note.body,
                detail: "\(SurahCatalog.surah(refKey(note.reference).0)?.englishName ?? "Surah") \(note.reference)",
                arabic: SurahCatalog.surah(refKey(note.reference).0)?.arabicName) {
                onPick(max(1, refKey(note.reference).0),
                       min(SurahCatalog.surah(refKey(note.reference).0)?.startPage ?? 1, 604))
            }
        }
    }
    @ViewBuilder private var bookmarkRows: some View {
        Text("\(bookmarks.count) bookmarks on this device")
            .font(GoldenType.caption).foregroundColor(t.mutedColor)
        if bookmarks.isEmpty {
            empty(q.isEmpty ? "No bookmarks yet"
                            : "No bookmark matches “\(query)”",
                  q.isEmpty
                    ? "Tap the bookmark pill in the Mushaf reader and the page is saved here."
                    : "Try a surah name or a reference like 18:1.")
        }
        ForEach(bookmarks) { b in
            row(number: b.surah,
                title: "\(SurahCatalog.surah(b.surah)?.englishName ?? "Surah") \(b.surah):\(b.ayah)",
                detail: b.note.isEmpty ? "Page bookmark" : b.note,
                arabic: SurahCatalog.surah(b.surah)?.arabicName) {
                onPick(b.surah,
                       min(SurahCatalog.surah(b.surah)?.startPage ?? 1, 604))
            }
        }
    }
}

/// Surah index (blueprint §4.3 step 2): the four-tab index above;
/// picking a row pushes the flowing reader at that surah.
public struct SurahIndexView: View {
    @State private var pushed: SurahMeta?
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Index") {
            QuranIndexTabsView { surah, _ in
                pushed = SurahCatalog.surah(surah)
            }
        }
        .navigationDestination(item: $pushed) { surah in
            ReaderView(surah: surah.number)
        }
    }
}

/// Mushaf editions (blueprint §4.3): 14-edition catalogue retained as
/// data; production lists only licensed, ready editions. Unlicensed
/// riwayahs (Warsh, Qaloon, page-image prints…) are absent here — not
/// greyed teasers, never Hafs-substituted — and labelled in internal QA.
public struct MushafLibraryView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    private var editions: [MushafEdition] {
        store.qaModeEnabled
            ? ContentData.mushafEditions
            : ContentData.mushafEditions.filter(\.isLicensedForProduction)
    }
    public var body: some View {
        ScreenScaffold(title: "Mushaf editions") {
            SectionTitle("Choose your Mushaf",
                         subtitle: "Your place is kept when you switch editions")
            ForEach(editions) { edition in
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
                            if store.qaModeEnabled {
                                Text(edition.licensingNote).font(.caption2).foregroundColor(t.goldTextColor)
                            }
                            if store.preferredEditionID == edition.id {
                                Label("Your edition", systemImage: "checkmark.circle.fill")
                                    .font(GoldenType.caption).foregroundColor(t.primaryColor)
                            }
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
                        .font(GoldenType.quran(size: 24)).foregroundColor(t.goldTextColor)
                    if pageText.isEmpty {
                        Image(systemName: "book.closed.fill").font(.system(size: 56))
                            .foregroundColor(t.goldColor.opacity(0.6))
                        Text("Licensed \(edition.name) page image\nplaceholder — page \(page) of \(max(edition.pages, 604))")
                            .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                        Text(edition.licensingNote).font(.caption2).foregroundColor(t.goldTextColor)
                            .multilineTextAlignment(.center).padding(.horizontal)
                    } else {
                        ScrollView {
                            Text(pageText).font(GoldenType.quran(size: store.readerFontSize))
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
            NavigationLink { UniversalSearchView() } label: {
                AGCard { Label("Search everything — features and surahs", systemImage: "magnifyingglass").foregroundColor(t.textColor) }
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
