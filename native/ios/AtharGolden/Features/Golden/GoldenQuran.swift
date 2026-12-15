import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

/// Quran tab (rightmost), as recorded: the current copy's ornate
/// navy/gold cover with a "Current" badge, a brown "Continue
/// reading" pill, "Start Al-Fatihah", and "Add new Quran Copy".
/// The cover artwork is drawn in code (see OrnateQuranCover) —
/// original geometry, no copied medallion, calligraphy or assets.
/// Continue reopens the exact persisted Mushaf page.
public struct GoldenQuranHomeView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var showAddCopy = false
    public init() {}

    private var lastMeta: SurahMeta? { SurahCatalog.surah(store.lastSurah) }
    private var edition: MushafEdition {
        ContentData.mushafEditions.first { $0.id == store.preferredEditionID }
            ?? ContentData.mushafEditions[3]
    }

    public var body: some View {
        GScreen("Quran", subtitle: edition.name) {
            ZStack(alignment: .topTrailing) {
                NavigationLink { GoldenMushafView(page: store.lastMushafPage) } label: {
                    OrnateQuranCover()
                        .frame(height: 430)
                        .frame(maxWidth: .infinity)
                }
                .accessibilityLabel("Open current Quran copy, continue on page \(store.lastMushafPage)")
                GBadge("Current").padding(14)
            }

            if let meta = lastMeta {
                GCard {
                    HStack(spacing: 12) {
                        NumberMedallion(meta.number, size: 44)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Last read · \(meta.englishName)")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("\(meta.arabicName) · page \(store.lastMushafPage) of 604")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Text("\(Int(store.wirdProgress * 100))%")
                            .font(.headline).foregroundColor(t.primaryColor)
                            .monospacedDigit()
                    }
                    // Real wird progress (audit fix): computed from the
                    // last-read surah, never a hard-coded fraction.
                    GoldProgressRule(progress: store.wirdProgress)
                        .padding(.top, 10)
                }
            }

            NavigationLink { GoldenMushafView(page: store.lastMushafPage) } label: {
                HStack(spacing: 8) {
                    Image(systemName: "book.pages")
                    Text("Continue reading").font(.system(size: 16, weight: .bold))
                }
                .foregroundColor(t.onPrimaryColor)
                .frame(maxWidth: .infinity, minHeight: 54)
                .background(t.primaryColor).clipShape(Capsule())
                .shadow(color: t.primaryColor.opacity(0.35), radius: 10, y: 4)
            }

            NavigationLink { GoldenMushafView(page: 1) } label: {
                HStack(spacing: 8) {
                    Image(systemName: "play.circle")
                    Text("Start Al-Fatihah").font(.system(size: 16, weight: .semibold))
                }
                .foregroundColor(t.primaryColor)
                .frame(maxWidth: .infinity, minHeight: 54)
                .background(t.cardColor)
                .overlay(Capsule().stroke(t.primaryColor.opacity(0.45), lineWidth: 1))
                .clipShape(Capsule())
            }

            Button { showAddCopy = true } label: {
                GCard {
                    HStack(spacing: 12) {
                        Image(systemName: "plus.circle.fill")
                            .font(.title2).foregroundColor(t.primaryColor)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Add new Quran Copy")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("Madani, tajweed, large print, night and more prints")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.footnote.weight(.semibold)).foregroundColor(t.mutedColor)
                    }
                }
            }
            .buttonStyle(.plain)

            // ATHAR depth stays one tap away without breaking the flow.
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { SurahIndexView() } label: {
                        GRow(icon: "list.bullet", title: "Surah index",
                             subtitle: "All 114 surahs, Arabic first")
                    }
                    Divider()
                    NavigationLink { BookmarksView() } label: {
                        GRow(icon: "bookmark", title: "Bookmarks & notes",
                             value: "\(store.bookmarks.count)")
                    }
                    Divider()
                    NavigationLink { QuranHubView() } label: {
                        GRow(icon: "sparkles", title: "More Quran tools",
                             subtitle: "Hifz, word study, catalogues, search")
                    }
                }
            }
        }
        .sheet(isPresented: $showAddCopy) { AddQuranCopySheet() }
        // Opening route (Mushaf QA 2026-12-15): the app opens on
        // this Quran cover — never straight into the reader — with
        // the floating pill tabs visible and "Continue reading"
        // above. The reader raises `mushafReaderActive` to hide the
        // pill tabs on the cream page; the cover always clears it,
        // so returning here can never strand the tabs hidden.
        .onAppear { store.mushafReaderActive = false }
    }
}

/// "Add new Quran Copy": choose a print; unlicensed riwayah prints
/// stay honestly labelled and absent from production reading
/// (audit/licensing rule retained — never substitute Hafs text).
public struct AddQuranCopySheet: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public init() {}
    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Choose a print to add to My Quran Copies. Your place is saved per copy.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    ForEach(ContentData.mushafEditions) { edition in
                        Button {
                            guard edition.isLicensedForProduction else { return }
                            store.preferredEditionID = edition.id
                            dismiss()
                        } label: {
                            GCard {
                                HStack(spacing: 14) {
                                    OrnateQuranCover(title: edition.riwayah, compact: true)
                                        .frame(width: 58, height: 78)
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(edition.name).font(.headline)
                                            .foregroundColor(t.textColor)
                                        Text("\(edition.script) · \(edition.kind)")
                                            .font(.footnote).foregroundColor(t.mutedColor)
                                        if store.preferredEditionID == edition.id {
                                            GBadge("Current")
                                        } else if !edition.isLicensedForProduction {
                                            Text("Licensed edition in preparation")
                                                .font(.caption.weight(.semibold))
                                                .foregroundColor(t.goldTextColor)
                                        }
                                    }
                                    Spacer()
                                    if edition.isLicensedForProduction {
                                        Image(systemName: "plus.circle")
                                            .foregroundColor(t.primaryColor)
                                    }
                                }
                            }
                        }
                        .buttonStyle(.plain)
                        .disabled(!edition.isLicensedForProduction)
                        .opacity(edition.isLicensedForProduction ? 1 : 0.65)
                    }
                }
                .padding(16)
                .padding(.bottom, 32)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Add new Quran Copy")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }
}

// MARK: - Mushaf reader (full-bleed cream page, as recorded)

/// The Mushaf reader, rebuilt to the Golden Quran recording:
/// a full-bleed cream page with **no tab bar and no navigation
/// bar**; top pills — left bookmark + "Juz' N", centre grid icon,
/// right surah name; a justified 15-line Uthmani text block with
/// ~18pt margins, large Arabic type and circled ayah markers;
/// ornate surah header band + Basmala where a surah opens; and a
/// bottom-right pill naming the quarter of the hizb and the page.
/// Pages turn right-to-left (swipe right = next page) through a
/// page-style TabView laid out right-to-left. Tapping the page
/// toggles the toolbar pills; tapping an ayah opens its menu
/// sheet. Data is the AlQuran Cloud page API (604 Madani pages);
/// the current page persists and adjacent pages preload. There
/// are no page-image URLs here, guessed or otherwise — the text
/// layer is the page until licensed images arrive via manifest.
public struct GoldenMushafView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let startSurah: Int
    @State private var page: Int
    @State private var pages: [Int: QuranService.MushafPage] = [:]
    @State private var loadingPages: Set<Int> = []
    @State private var failedPages: Set<Int> = []
    @State private var chrome = true
    @State private var showIndex = false
    @State private var showTranslation = false
    @State private var selectedAyah: QuranService.MushafPageAyah?

    public init(surah: Int) {
        startSurah = surah
        _page = State(initialValue: Self.clampPage(
            SurahCatalog.surah(surah)?.startPage ?? 1))
    }

    public init(page: Int) {
        let clamped = Self.clampPage(page)
        startSurah = SurahCatalog.all.last { $0.startPage <= clamped }?.number ?? 1
        _page = State(initialValue: clamped)
    }

    public static func clampPage(_ page: Int) -> Int { min(max(1, page), 604) }

    private var current: QuranService.MushafPage? { pages[page] }
    private var surahNumber: Int {
        current?.surahNumber
            ?? SurahCatalog.all.last { $0.startPage <= page }?.number ?? startSurah
    }
    private var meta: SurahMeta? { SurahCatalog.surah(surahNumber) }
    /// Juz' from the page data once loaded; the page/20 estimate is
    /// only a placeholder for the first paint, never presented as
    /// the division once the real metadata is in.
    private var juz: Int { current?.juz ?? min(30, (page - 1) / 20 + 1) }
    private var hizbQuarter: Int { current?.hizbQuarter ?? min(240, (page - 1) / 3 + 1) }
    private var bookmarkTarget: (surah: Int, ayah: Int) {
        if let first = current?.firstAyah {
            return (first.surahNumber, first.numberInSurah)
        }
        return (surahNumber, 1)
    }
    private var bookmarked: Bool {
        store.isBookmarked(surah: bookmarkTarget.surah, ayah: bookmarkTarget.ayah)
    }

    public var body: some View {
        ZStack {
            // Full-bleed cream: the page itself fills the screen,
            // under the status bar and home indicator.
            t.mushafPageColor.ignoresSafeArea()

            // RTL page turn: a page-style TabView in a right-to-left
            // layout puts page 1 at the right and turns pages the
            // Mushaf way — swipe right for the next page, left to
            // go back. Only the current page ±2 render real content;
            // the rest are cream placeholders the pager never shows.
            TabView(selection: $page) {
                ForEach(1...604, id: \.self) { candidate in
                    Group {
                        if abs(candidate - page) <= 2 {
                            MushafPageContentView(
                                pageNumber: candidate,
                                data: pages[candidate],
                                failed: failedPages.contains(candidate),
                                onTapEmpty: { toggleChrome() },
                                onTapAyah: { selectedAyah = $0 },
                                onRetry: { retry(candidate) })
                        } else {
                            t.mushafPageColor
                        }
                    }
                    .environment(\.layoutDirection, .leftToRight)
                    .tag(candidate)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .environment(\.layoutDirection, .rightToLeft)

            if chrome { chromeOverlay }
        }
        .navigationBarHidden(true)
        .toolbar(.hidden, for: .navigationBar)
        .onAppear {
            store.mushafReaderActive = true
            persistPosition()
        }
        .onDisappear { store.mushafReaderActive = false }
        .onChange(of: page) { _ in
            persistPosition()
            #if canImport(UIKit)
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            #endif
        }
        .task(id: page) { await loadAroundCurrentPage() }
        .sheet(isPresented: $showIndex) {
            SurahGridSheet { picked in
                page = Self.clampPage(picked.startPage)
                store.lastSurah = picked.number
                showIndex = false
            }
        }
        .sheet(isPresented: $showTranslation) {
            PageTranslationSheet(page: current)
        }
        .sheet(item: $selectedAyah) { ayah in
            AyahMenuSheet(ayah: ayah)
                .presentationDetents([.medium, .large])
                .presentationDragIndicator(.visible)
        }
        .accessibilityAction(named: "Next page") { turnPage(1) }
        .accessibilityAction(named: "Previous page") { turnPage(-1) }
        .accessibilityAction(named: Text(verbatim: chrome ? "Hide toolbar" : "Show toolbar")) {
            toggleChrome()
        }
    }

    // MARK: Chrome (top pills + bottom toolbar / quarter pill)

    private var chromeOverlay: some View {
        VStack(spacing: 0) {
            topPills
            Spacer()
            bottomBar
        }
        .padding(.horizontal, 14)
        .padding(.top, 8)
        .padding(.bottom, 10)
        .transition(.opacity)
    }

    /// Recording order, exactly: left pill = bookmark + "Juz' N",
    /// centre pill = grid icon alone, right pill = surah name.
    private var topPills: some View {
        ZStack {
            HStack(spacing: 8) {
                HStack(spacing: 0) {
                    Button {
                        store.toggleBookmark(surah: bookmarkTarget.surah,
                                             ayah: bookmarkTarget.ayah,
                                             editionID: store.preferredEditionID)
                    } label: {
                        Image(systemName: bookmarked ? "bookmark.fill" : "bookmark")
                            .font(.system(size: 15, weight: .semibold))
                            .frame(width: 40, height: 42)
                    }
                    .accessibilityLabel(bookmarked ? "Remove bookmark" : "Bookmark this page")
                    Rectangle().fill(t.borderColor).frame(width: 1, height: 20)
                    Text("Juz' \(juz)")
                        .font(.footnote.weight(.bold)).monospacedDigit()
                        .padding(.horizontal, 12)
                }
                .foregroundColor(t.primaryColor)
                .background(t.cardColor).clipShape(Capsule())
                .shadow(color: .black.opacity(0.10), radius: 8, y: 2)

                Spacer()

                Button { showIndex = true } label: {
                    Text(meta?.arabicName ?? "")
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundColor(t.textColor)
                        .padding(.horizontal, 16).frame(height: 42)
                        .background(t.cardColor).clipShape(Capsule())
                        .shadow(color: .black.opacity(0.10), radius: 8, y: 2)
                }
                .accessibilityLabel("Surah \(meta?.englishName ?? ""). Open surah index")
            }

            Button { showIndex = true } label: {
                Image(systemName: "square.grid.3x3")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(t.primaryColor)
                    .frame(width: 46, height: 42)
                    .background(t.cardColor).clipShape(Capsule())
                    .shadow(color: .black.opacity(0.10), radius: 8, y: 2)
            }
            .accessibilityLabel("Surah index, all 114 surahs")
        }
    }

    /// Bottom row: quiet toolbar pill on the left (exit, recitation,
    /// translation, reader tools) and, bottom-right as recorded,
    /// the quarter-of-hizb + page-number pill.
    private var bottomBar: some View {
        HStack(alignment: .bottom, spacing: 10) {
            HStack(spacing: 2) {
                Button { dismiss() } label: { toolbarIcon("chevron.left") }
                    .accessibilityLabel("Back to Quran cover")
                Button { playOrPausePage() } label: {
                    toolbarIcon(audio.isPlaying ? "pause.fill" : "play.fill")
                }
                .accessibilityLabel(audio.isPlaying ? "Pause recitation" : "Play recitation from this page")
                Button { showTranslation = true } label: {
                    toolbarIcon("text.book.closed")
                }
                .accessibilityLabel("Translation of this page")
                NavigationLink { ReaderView(surah: surahNumber) } label: {
                    toolbarIcon("ellipsis.circle")
                }
                .accessibilityLabel("Reader tools: flowing, memorise, notes")
            }
            .foregroundColor(t.primaryColor)
            .padding(.horizontal, 6).frame(height: 48)
            .background(t.cardColor).clipShape(Capsule())
            .shadow(color: .black.opacity(0.12), radius: 12, y: 4)

            Spacer()

            HStack(spacing: 8) {
                Text("Quarter of Hizb \(hizbQuarter)")
                    .font(.footnote.weight(.bold)).monospacedDigit()
                    .foregroundColor(t.primaryColor)
                Text("\(page)")
                    .font(.footnote.weight(.bold)).monospacedDigit()
                    .foregroundColor(t.onPrimaryColor)
                    .frame(minWidth: 30, minHeight: 30)
                    .background(t.primaryColor).clipShape(Circle())
            }
            .padding(.leading, 14).padding(.trailing, 8)
            .frame(height: 48)
            .background(t.cardColor).clipShape(Capsule())
            .shadow(color: .black.opacity(0.12), radius: 12, y: 4)
            .accessibilityElement(children: .combine)
            .accessibilityLabel("Quarter of hizb \(hizbQuarter), page \(page) of 604")
        }
    }

    private func toolbarIcon(_ name: String) -> some View {
        Image(systemName: name)
            .font(.system(size: 16, weight: .semibold))
            .frame(width: 40, height: 40)
            .contentShape(Rectangle())
    }

    // MARK: Actions & loading

    private func toggleChrome() {
        withAnimation(.easeInOut(duration: 0.2)) { chrome.toggle() }
    }

    private func turnPage(_ delta: Int) {
        page = Self.clampPage(page + delta)
    }

    private func persistPosition() {
        store.lastMushafPage = page
        store.editionPositions[store.preferredEditionID] = page
        store.lastSurah = surahNumber
    }

    private func playOrPausePage() {
        if audio.isPlaying { audio.toggle(); return }
        if let first = current?.firstAyah, !first.audioURL.isEmpty {
            audio.play(urlString: first.audioURL,
                       reference: "\(first.surahEnglishName) \(first.reference)")
        }
    }

    private func retry(_ candidate: Int) {
        Task { await ensurePage(candidate, force: true) }
    }

    /// Load the visible page first, then its neighbours so the
    /// swipe reveals text, not a spinner; the service also warms
    /// ±2 in the background cache.
    private func loadAroundCurrentPage() async {
        await ensurePage(page)
        QuranService.preloadAdjacentPages(
            around: page, translationEdition: store.translationEdition,
            reciterEdition: store.reciterEdition)
        if page < 604 { await ensurePage(page + 1) }
        if page > 1 { await ensurePage(page - 1) }
    }

    @MainActor
    private func ensurePage(_ candidate: Int, force: Bool = false) async {
        let target = Self.clampPage(candidate)
        guard pages[target] == nil, !loadingPages.contains(target),
              force || !failedPages.contains(target) else { return }
        loadingPages.insert(target)
        failedPages.remove(target)
        do {
            pages[target] = try await QuranService.page(
                target, translationEdition: store.translationEdition,
                reciterEdition: store.reciterEdition)
            if target == page { persistPosition() }
        } catch is CancellationError {
            // Fast swipe cancelled this load; the page is not
            // failed and will load when it is shown again.
        } catch {
            if !Task.isCancelled { failedPages.insert(target) }
        }
        loadingPages.remove(target)
    }
}

// MARK: - One cream Mushaf page

/// A single page of the Mushaf: ~18pt margins, then the text
/// block sized so fifteen lines fill the page (large Arabic,
/// ~27pt on a tall phone, scaled down only as far as the screen
/// demands). Where a surah opens on the page, its ornate header
/// band and the Basmala sit above its first ayah, as printed.
/// Tapping empty page toggles the chrome; tapping an ayah (text
/// or its circled marker) opens that ayah's menu sheet.
private struct MushafPageContentView: View {
    @Environment(\.agTokens) private var t
    let pageNumber: Int
    let data: QuranService.MushafPage?
    let failed: Bool
    let onTapEmpty: () -> Void
    let onTapAyah: (QuranService.MushafPageAyah) -> Void
    let onRetry: () -> Void

    /// Consecutive ayahs of one surah, so a surah opening mid-page
    /// gets its header band between the two text blocks.
    private struct Segment: Identifiable {
        var id: Int { ayahs.first?.globalNumber ?? 0 }
        let surahNumber: Int
        let ayahs: [QuranService.MushafPageAyah]
        var opensSurah: Bool { ayahs.first?.opensSurah ?? false }
    }

    private var segments: [Segment] {
        guard let data else { return [] }
        var result: [Segment] = []
        for ayah in data.ayahs {
            if result.last?.surahNumber == ayah.surahNumber {
                result[result.count - 1] = Segment(
                    surahNumber: ayah.surahNumber,
                    ayahs: result[result.count - 1].ayahs + [ayah])
            } else {
                result.append(Segment(surahNumber: ayah.surahNumber, ayahs: [ayah]))
            }
        }
        return result
    }

    var body: some View {
        GeometryReader { geo in
            // Fifteen lines between the pill rows: the font is
            // derived from the height actually available, capped
            // at the recorded ~27pt, so the block never scrolls
            // and never clips on a shorter phone.
            // Ornate band + Basmala line above a surah opening.
            let headerAllowance: CGFloat = segments.contains(where: \.opensSurah) ? 148 : 0
            let textHeight = geo.size.height - 54 - 60 - headerAllowance
            let fontSize = min(36, max(24, textHeight / 15 / 1.92))
            // Al-Fatihah (page 1) is the Mushaf's opening page, not a
            // 15-line body page: seven short ayahs set larger inside
            // an ornate frame, centred on the page (QA 2026-12-15 —
            // it previously sat in the top 40% over blank cream).
            let isOpeningPage = pageNumber == 1
                && segments.first?.surahNumber == 1
                && (segments.first?.opensSurah ?? false)
            let openingFontSize = min(32, max(22, (geo.size.height - 300) / 13))

            VStack(spacing: 10) {
                if let data {
                    if isOpeningPage, let segment = segments.first {
                        openingPage(segment, fontSize: openingFontSize)
                    } else {
                        ForEach(segments) { segment in
                            if segment.opensSurah {
                                surahOpening(segment, fontSize: fontSize)
                            }
                            JustifiedAyahTextView(
                                ayahs: flowingAyahs(segment),
                                fontSize: fontSize,
                                centered: false,
                                textColor: t.mushafTextColor,
                                onTapAyah: onTapAyah,
                                onTapEmpty: onTapEmpty)
                        }
                    }
                    if data.ayahs.isEmpty { emptyState }
                } else if failed {
                    failureState
                } else {
                    loadingState
                }
                if !isOpeningPage { Spacer(minLength: 0) }
            }
            .padding(.horizontal, isOpeningPage ? 14 : 18)
            .padding(.top, 54)
            .padding(.bottom, 60)
            .frame(width: geo.size.width, height: geo.size.height,
                   alignment: .top)
            // Toggle-chrome tap lives on the background: taps the
            // text view or a button claims never reach it, so an
            // ayah tap opens its sheet without also flipping chrome.
            .background {
                t.mushafPageColor
                    .contentShape(Rectangle())
                    .onTapGesture { onTapEmpty() }
            }
        }
    }

    /// Ayahs that flow in the justified block. Al-Fatihah's first
    /// ayah is the Basmala and is set on its own centred line by
    /// `surahOpening`, so it is dropped here — shown once, never
    /// duplicated, and never flowing inline into ayah 2 (QA
    /// 2026-12-15). Every other surah flows whole; its unnumbered
    /// Basmala prefix is stripped in `displayText`.
    private func flowingAyahs(_ segment: Segment) -> [QuranService.MushafPageAyah] {
        if segment.opensSurah && segment.surahNumber == 1 {
            return Array(segment.ayahs.dropFirst())
        }
        return segment.ayahs
    }

    /// The Madinah opening page: Al-Fatihah centred vertically
    /// inside a double gold frame with corner stars — band,
    /// Basmala on its own line, ornament rule, then ayahs 2–7
    /// centred at opening-page size. Original geometry only.
    private func openingPage(_ segment: Segment, fontSize: CGFloat) -> some View {
        VStack(spacing: 0) {
            Spacer(minLength: 0)
            VStack(spacing: 14) {
                surahOpening(segment, fontSize: fontSize)
                ornamentRule
                JustifiedAyahTextView(
                    ayahs: flowingAyahs(segment),
                    fontSize: fontSize,
                    centered: true,
                    textColor: t.mushafTextColor,
                    onTapAyah: onTapAyah,
                    onTapEmpty: onTapEmpty)
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 22)
            .frame(maxWidth: .infinity)
            .background(
                LinearGradient(
                    colors: [t.goldColor.opacity(0.10),
                             t.mushafPageColor,
                             t.goldColor.opacity(0.10)],
                    startPoint: .top, endPoint: .bottom))
            .overlay(RoundedRectangle(cornerRadius: 18)
                .stroke(t.goldColor, lineWidth: 1.6))
            .overlay(RoundedRectangle(cornerRadius: 14)
                .stroke(t.goldColor.opacity(0.50), lineWidth: 1)
                .padding(5))
            .overlay(openingCornerStars)
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var openingCornerStars: some View {
        VStack {
            HStack {
                EightPointStar().fill(t.goldColor).frame(width: 15, height: 15)
                Spacer()
                EightPointStar().fill(t.goldColor).frame(width: 15, height: 15)
            }
            Spacer()
            HStack {
                EightPointStar().fill(t.goldColor).frame(width: 15, height: 15)
                Spacer()
                EightPointStar().fill(t.goldColor).frame(width: 15, height: 15)
            }
        }
        .padding(11)
        .allowsHitTesting(false)
    }

    /// Gold rule — star — gold rule, between Basmala and text.
    private var ornamentRule: some View {
        HStack(spacing: 10) {
            Rectangle().fill(t.goldColor.opacity(0.65)).frame(height: 1)
            EightPointStar().fill(t.goldColor).frame(width: 13, height: 13)
            Rectangle().fill(t.goldColor.opacity(0.65)).frame(height: 1)
        }
        .padding(.horizontal, 26)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    /// Ornate header band + Basmala on its own centred line.
    /// The band's facts never repeat the Juz' — that already sits
    /// in the top pill (QA 2026-12-15). Al-Fatihah's Basmala is
    /// its ayah 1: set alone, centred, with its circled marker
    /// and tap target, and excluded from the flowing text by
    /// `flowingAyahs` so it is never duplicated. At-Tawba opens
    /// without one. Every other surah gets the unnumbered Basmala
    /// line under its band, exactly as printed.
    @ViewBuilder
    private func surahOpening(_ segment: Segment, fontSize: CGFloat) -> some View {
        let meta = SurahCatalog.surah(segment.surahNumber)
        let first = segment.ayahs.first
        SurahHeaderBand(
            arabicName: meta?.arabicName ?? "",
            facts: "\(first?.revelationType ?? meta?.revelation ?? "") · "
                + "\(first?.ayahCountInSurah ?? meta?.ayahCount ?? 0) ayahs · "
                + "Surah \(segment.surahNumber)")
            .onTapGesture { onTapEmpty() }
        if segment.surahNumber == 1, let first {
            JustifiedAyahTextView(
                ayahs: [first],
                fontSize: fontSize + 2,
                centered: true,
                textColor: t.mushafTextColor,
                onTapAyah: onTapAyah,
                onTapEmpty: onTapEmpty)
        } else if segment.surahNumber != 9 {
            Text("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ")
                // KFGQPC Uthmanic Hafs, same face as the page text
                // (bundled; system Arabic is the fallback only).
                .font(.custom("kfgqpc_hafs_uthmanic_script", size: fontSize))
                .foregroundColor(t.mushafTextColor)
                .multilineTextAlignment(.center)
                .frame(maxWidth: .infinity, alignment: .center)
                .environment(\.layoutDirection, .rightToLeft)
                .accessibilityLabel("Bismillah ar-Rahman ar-Rahim")
                .onTapGesture { onTapEmpty() }
        }
    }

    private var loadingState: some View {
        VStack(spacing: 12) {
            Spacer()
            ProgressView()
            Text("Loading page \(pageNumber)…")
                .font(.footnote).foregroundColor(t.mutedColor)
            Spacer()
        }
        .frame(maxWidth: .infinity)
    }

    private var failureState: some View {
        VStack(spacing: 12) {
            Spacer()
            CompletionArch()
            Text("This page needs a connection once, then it is kept for offline reading.")
                .font(.subheadline).foregroundColor(t.mutedColor)
                .multilineTextAlignment(.center)
            Button("Try again", action: onRetry)
                .font(.headline).foregroundColor(t.primaryColor)
            Spacer()
        }
        .frame(maxWidth: .infinity)
    }

    private var emptyState: some View {
        VStack(spacing: 12) {
            Spacer()
            CompletionArch()
            Text("No text returned for page \(pageNumber).")
                .font(.subheadline).foregroundColor(t.mutedColor)
            Button("Try again", action: onRetry)
                .font(.headline).foregroundColor(t.primaryColor)
            Spacer()
        }
        .frame(maxWidth: .infinity)
    }
}

// MARK: - Justified Uthmani text with circled, tappable markers

#if canImport(UIKit)
private extension NSAttributedString.Key {
    /// Global ayah number carried by every run of an ayah (text and
    /// marker alike) so a tap anywhere on the ayah finds it.
    static let agAyahNumber = NSAttributedString.Key("ag.ayahNumber")
}

/// The 15-line block. SwiftUI Text cannot justify, so the page is
/// a non-editable UITextView: one shaped Arabic string per surah
/// segment (never per-letter spans, never letter-spacing — audit
/// P0), justified paragraph style, right-to-left base direction,
/// and a drawn circled marker after each ayah. KFGQPC Uthmanic Hafs is bundled; system Arabic is fallback only.
private struct JustifiedAyahTextView: UIViewRepresentable {
    let ayahs: [QuranService.MushafPageAyah]
    let fontSize: CGFloat
    let centered: Bool
    let textColor: Color
    let onTapAyah: (QuranService.MushafPageAyah) -> Void
    let onTapEmpty: () -> Void

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> UITextView {
        let view = UITextView()
        view.isEditable = false
        view.isSelectable = false
        view.isScrollEnabled = false
        view.backgroundColor = .clear
        view.textContainerInset = .zero
        view.textContainer.lineFragmentPadding = 0
        view.textContainer.widthTracksTextView = true
        view.setContentCompressionResistancePriority(.required, for: .vertical)
        let tap = UITapGestureRecognizer(
            target: context.coordinator,
            action: #selector(Coordinator.handleTap(_:)))
        view.addGestureRecognizer(tap)
        context.coordinator.textView = view
        return view
    }

    func updateUIView(_ view: UITextView, context: Context) {
        context.coordinator.ayahsByNumber = Dictionary(
            ayahs.map { ($0.globalNumber, $0) }, uniquingKeysWith: { first, _ in first })
        context.coordinator.onTapAyah = onTapAyah
        context.coordinator.onTapEmpty = onTapEmpty
        let renderKey = ayahs.map { String($0.globalNumber) }.joined(separator: ",")
            + "|\(fontSize)|\(centered)"
        if context.coordinator.lastRenderKey != renderKey {
            context.coordinator.lastRenderKey = renderKey
            view.attributedText = Self.attributedText(
                ayahs: ayahs, fontSize: fontSize, centered: centered,
                textColor: UIColor(textColor))
            view.invalidateIntrinsicContentSize()
        }
    }

    func sizeThatFits(_ proposal: ProposedViewSize, uiView: UITextView,
                      context: Context) -> CGSize? {
        let width = proposal.width ?? 320
        uiView.textContainer.size = CGSize(
            width: width, height: .greatestFiniteMagnitude)
        uiView.layoutManager.ensureLayout(for: uiView.textContainer)
        let used = uiView.layoutManager.usedRect(for: uiView.textContainer)
        return CGSize(width: width, height: ceil(used.height))
    }

    final class Coordinator: NSObject {
        weak var textView: UITextView?
        var ayahsByNumber: [Int: QuranService.MushafPageAyah] = [:]
        var lastRenderKey = ""
        var onTapAyah: ((QuranService.MushafPageAyah) -> Void)?
        var onTapEmpty: (() -> Void)?

        @objc func handleTap(_ recognizer: UITapGestureRecognizer) {
            guard let view = textView else { onTapEmpty?(); return }
            let point = recognizer.location(in: view)
            let layoutManager = view.layoutManager
            let glyphIndex = layoutManager.glyphIndex(
                for: point, in: view.textContainer)
            // A tap below/beside the printed lines is a page tap
            // (toggle chrome), not an ayah tap.
            let lineRect = layoutManager.lineFragmentRect(
                forGlyphAt: glyphIndex, effectiveRange: nil)
            guard lineRect.contains(point) else { onTapEmpty?(); return }
            let charIndex = layoutManager.characterIndexForGlyph(at: glyphIndex)
            guard charIndex < view.attributedText.length,
                  let number = view.attributedText.attribute(
                    .agAyahNumber, at: charIndex, effectiveRange: nil) as? Int,
                  let ayah = ayahsByNumber[number] else {
                onTapEmpty?()
                return
            }
            onTapAyah?(ayah)
        }
    }

    private static func attributedText(
        ayahs: [QuranService.MushafPageAyah], fontSize: CGFloat,
        centered: Bool, textColor: UIColor) -> NSAttributedString {
        let paragraph = NSMutableParagraphStyle()
        paragraph.alignment = centered ? .center : .justified
        paragraph.baseWritingDirection = .rightToLeft
        paragraph.lineSpacing = fontSize * 0.58
        paragraph.lineBreakMode = .byWordWrapping
        // KFGQPC Uthmanic Hafs V22 (Madinah Mushaf, Uthman Taha),
        // bundled Resources/Fonts/UthmanicHafs.ttf. Verify KFGQPC
        // EULA before release.
        let font = UIFont(name: "kfgqpc_hafs_uthmanic_script", size: fontSize)
            ?? UIFont(name: "UthmanicHafs", size: fontSize)
            ?? .systemFont(ofSize: fontSize)
        let result = NSMutableAttributedString()
        for ayah in ayahs {
            let attributes: [NSAttributedString.Key: Any] = [
                .font: font,
                .foregroundColor: textColor,
                .paragraphStyle: paragraph,
                .agAyahNumber: ayah.globalNumber,
            ]
            result.append(NSAttributedString(
                string: displayText(ayah) + " ", attributes: attributes))
            let marker = NSTextAttachment()
            marker.image = AyahMarkerImage.image(number: ayah.numberInSurah)
            // A true circle, slightly larger than the x-height so
            // the numeral inside stays legible at reading size —
            // never a wide pale cartouche (QA 2026-12-15).
            marker.bounds = CGRect(x: 0, y: -fontSize * 0.26,
                                   width: fontSize * 1.12,
                                   height: fontSize * 1.12)
            let markerString = NSMutableAttributedString(attachment: marker)
            markerString.addAttributes(
                attributes, range: NSRange(location: 0, length: markerString.length))
            result.append(markerString)
            result.append(NSAttributedString(string: " ", attributes: attributes))
        }
        return result
    }

    /// The page API prefixes the Basmala to ayah 1 of every surah
    /// except Al-Fatihah (where it is ayah 1) and At-Tawba. The
    /// reader prints it as its own line under the header band, so
    /// the prefixed copy is removed here — never shown twice.
    private static func displayText(_ ayah: QuranService.MushafPageAyah) -> String {
        guard ayah.opensSurah, ayah.surahNumber != 1, ayah.surahNumber != 9
        else { return ayah.arabic }
        let tokens = ayah.arabic.split(separator: " ").map(String.init)
        guard tokens.count > 4,
              tokens[0].contains("بِسْمِ") || tokens[0].contains("بسم")
        else { return ayah.arabic }
        return tokens.dropFirst(4).joined(separator: " ")
    }
}

/// Original drawn ayah marker: a gold double ring on cream with
/// the ayah number in Arabic-Indic numerals. Drawn in code and
/// cached per number — no copied medallion artwork.
private enum AyahMarkerImage {
    private static let cache = NSCache<NSNumber, UIImage>()

    static func image(number: Int) -> UIImage {
        let key = NSNumber(value: number)
        if let cached = cache.object(forKey: key) { return cached }
        let side: CGFloat = 72
        let renderer = UIGraphicsImageRenderer(
            size: CGSize(width: side, height: side))
        let image = renderer.image { context in
            let rect = CGRect(x: 3, y: 3, width: side - 6, height: side - 6)
            context.cgContext.setFillColor(
                UIColor(red: 0.996, green: 0.976, blue: 0.910, alpha: 1).cgColor)
            context.cgContext.fillEllipse(in: rect)
            // Deep gold double ring, heavy enough to read as a
            // circled marker at page size (QA 2026-12-15).
            context.cgContext.setStrokeColor(
                UIColor(red: 0.663, green: 0.475, blue: 0.043, alpha: 1).cgColor)
            context.cgContext.setLineWidth(4)
            context.cgContext.strokeEllipse(in: rect)
            context.cgContext.setLineWidth(1.6)
            context.cgContext.strokeEllipse(in: rect.insetBy(dx: 6, dy: 6))
            let digits = arabicIndic(number)
            let fontSize: CGFloat = digits.count >= 3 ? 27 : (digits.count == 2 ? 34 : 38)
            let attributes: [NSAttributedString.Key: Any] = [
                // Bold Arabic-Indic numerals in dark bronze ink —
                // never small pale gold on cream.
                .font: UIFont.systemFont(ofSize: fontSize, weight: .bold),
                .foregroundColor: UIColor(
                    red: 0.416, green: 0.259, blue: 0.039, alpha: 1),
            ]
            let textSize = digits.size(withAttributes: attributes)
            digits.draw(
                at: CGPoint(x: (side - textSize.width) / 2,
                            y: (side - textSize.height) / 2),
                withAttributes: attributes)
        }
        cache.setObject(image, forKey: key)
        return image
    }

    private static func arabicIndic(_ number: Int) -> String {
        let digits: [Character] = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"]
        return String(String(number).map { ch in
            ch.wholeNumberValue.map { digits[$0] } ?? ch
        })
    }
}
#endif

// MARK: - Ayah menu sheet & page translation

/// Tapping an ayah on the page opens this menu: the ayah, its
/// translation, and the quiet actions — play, bookmark, copy,
/// share, and the deeper reader tools. No counts, no streaks.
private struct AyahMenuSheet: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    let ayah: QuranService.MushafPageAyah
    @State private var copied = false

    private var meta: SurahMeta? { SurahCatalog.surah(ayah.surahNumber) }
    private var bookmarked: Bool {
        store.isBookmarked(surah: ayah.surahNumber, ayah: ayah.numberInSurah)
    }
    private var shareText: String {
        "\(ayah.arabic)\n\(ayah.translation)\n— Quran \(ayah.reference) · ATHAR Golden"
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    HStack(spacing: 10) {
                        NumberMedallion(ayah.numberInSurah, size: 40)
                        VStack(alignment: .leading, spacing: 1) {
                            Text("\(meta?.englishName ?? ayah.surahEnglishName) \(ayah.reference)")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("\(meta?.arabicName ?? "") · Juz' \(ayah.juz) · page \(ayah.page)")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                    }
                    Text(ayah.arabic)
                        .font(.system(size: 27))
                        .foregroundColor(t.mushafTextColor)
                        .lineSpacing(12)
                        .multilineTextAlignment(.trailing)
                        .frame(maxWidth: .infinity, alignment: .trailing)
                        .environment(\.layoutDirection, .rightToLeft)
                        .padding(16)
                        .background(t.mushafPageColor)
                        .overlay(RoundedRectangle(cornerRadius: 16)
                            .stroke(t.goldColor.opacity(0.55), lineWidth: 1))
                        .clipShape(RoundedRectangle(cornerRadius: 16))
                    if !ayah.translation.isEmpty {
                        Text(ayah.translation)
                            .font(.body).foregroundColor(t.textColor)
                        Text("Translation: \(store.translationEdition)")
                            .font(.caption).foregroundColor(t.mutedColor)
                    }
                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())],
                              spacing: 10) {
                        menuButton(audio.isPlaying ? "Pause" : "Play",
                                   icon: audio.isPlaying ? "pause.fill" : "play.fill") {
                            if audio.isPlaying { audio.toggle() } else {
                                audio.play(urlString: ayah.audioURL,
                                           reference: "\(ayah.surahEnglishName) \(ayah.reference)")
                            }
                        }
                        menuButton(bookmarked ? "Bookmarked" : "Bookmark",
                                   icon: bookmarked ? "bookmark.fill" : "bookmark") {
                            store.toggleBookmark(surah: ayah.surahNumber,
                                                 ayah: ayah.numberInSurah,
                                                 editionID: store.preferredEditionID)
                        }
                        menuButton(copied ? "Copied" : "Copy",
                                   icon: copied ? "checkmark" : "doc.on.doc") {
                            #if canImport(UIKit)
                            UIPasteboard.general.string = shareText
                            #endif
                            copied = true
                        }
                        ShareLink(item: shareText) {
                            menuLabel("Share", icon: "square.and.arrow.up")
                        }
                    }
                    NavigationLink { ReaderView(surah: ayah.surahNumber) } label: {
                        GRow(icon: "text.word.spacing", title: "Study this surah",
                             subtitle: "Word by word, memorise, notes and tafseer doors")
                    }
                    .buttonStyle(.plain)
                }
                .padding(18)
            }
            .background(t.sheetColor.ignoresSafeArea())
            .navigationTitle("Ayah \(ayah.reference)")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }

    private func menuButton(_ title: String, icon: String,
                            action: @escaping () -> Void) -> some View {
        Button(action: action) { menuLabel(title, icon: icon) }
            .buttonStyle(.plain)
    }

    private func menuLabel(_ title: String, icon: String) -> some View {
        HStack(spacing: 8) {
            Image(systemName: icon)
            Text(title).font(.subheadline.weight(.semibold))
        }
        .foregroundColor(t.primaryColor)
        .frame(maxWidth: .infinity, minHeight: 48)
        .background(t.cardColor)
        .overlay(Capsule().stroke(t.primaryColor.opacity(0.35), lineWidth: 1))
        .clipShape(Capsule())
    }
}

/// Translation of the visible page, ayah by ayah — kept in a sheet
/// so the cream page itself stays a pure 15-line Mushaf block.
private struct PageTranslationSheet: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    let page: QuranService.MushafPage?

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    if let page, !page.ayahs.isEmpty {
                        ForEach(page.ayahs) { ayah in
                            HStack(alignment: .top, spacing: 10) {
                                NumberMedallion(ayah.numberInSurah, size: 34)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(ayah.reference)
                                        .font(.caption.weight(.bold))
                                        .foregroundColor(t.primaryColor)
                                    Text(ayah.translation.isEmpty
                                         ? "Translation unavailable for this ayah."
                                         : ayah.translation)
                                        .font(.body).foregroundColor(t.textColor)
                                }
                            }
                        }
                        Text("Translation: \(store.translationEdition) · page \(page.number) of 604")
                            .font(.caption).foregroundColor(t.mutedColor)
                    } else {
                        Text("This page is still loading.")
                            .foregroundColor(t.mutedColor)
                    }
                }
                .padding(18)
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .background(t.sheetColor.ignoresSafeArea())
            .navigationTitle("Page translation")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }
}

// MARK: - Surah index (grid / list, all 114)

/// The grid pill's index: all 114 surahs as a grid or a list,
/// searchable by transliteration, Arabic name or number. Picking
/// a surah turns the Mushaf to its opening page.
public struct SurahGridSheet: View {
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let onPick: (SurahMeta) -> Void
    public init(onPick: @escaping (SurahMeta) -> Void) { self.onPick = onPick }

    private enum Mode: String, CaseIterable { case grid = "Grid", list = "List" }
    @State private var mode: Mode = .grid
    @State private var query = ""

    private var results: [SurahMeta] {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        guard !q.isEmpty else { return SurahCatalog.all }
        return SurahCatalog.all.filter {
            $0.englishName.lowercased().contains(q)
                || $0.arabicName.contains(query)
                || String($0.number) == q
        }
    }

    public var body: some View {
        NavigationStack {
            VStack(spacing: 12) {
                Picker("Index layout", selection: $mode) {
                    ForEach(Mode.allCases, id: \.self) { Text($0.rawValue).tag($0) }
                }
                .pickerStyle(.segmented)
                .padding(.horizontal, 16)
                TextField("Search surah, Arabic name or number", text: $query)
                    .textFieldStyle(.roundedBorder)
                    .frame(minHeight: 44)
                    .padding(.horizontal, 16)
                ScrollView {
                    if mode == .grid { grid } else { list }
                }
            }
            .padding(.top, 12)
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Surahs · \(results.count) of 114")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }

    private var grid: some View {
        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()),
                            GridItem(.flexible())], spacing: 12) {
            ForEach(results) { surah in
                Button { onPick(surah) } label: {
                    VStack(spacing: 4) {
                        Text(surah.arabicName)
                            .font(.system(size: 19, weight: .semibold))
                            .foregroundColor(t.textColor)
                            .lineLimit(1).minimumScaleFactor(0.7)
                        Text("\(surah.number) · \(surah.englishName)")
                            .font(.caption).foregroundColor(t.mutedColor)
                            .lineLimit(1)
                        Text("Juz' \(surah.startJuz) · p.\(min(surah.startPage, 604))")
                            .font(.caption2).foregroundColor(t.primaryColor)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14).padding(.horizontal, 6)
                    .background(t.cardColor)
                    .overlay(RoundedRectangle(cornerRadius: 16)
                        .stroke(t.borderColor, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Surah \(surah.number), \(surah.englishName), page \(min(surah.startPage, 604))")
            }
        }
        .padding(16)
    }

    private var list: some View {
        LazyVStack(spacing: 10) {
            ForEach(results) { surah in
                Button { onPick(surah) } label: {
                    HStack(spacing: 14) {
                        NumberMedallion(surah.number, size: 42)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(surah.englishName)
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundColor(t.textColor)
                            Text("\(surah.ayahCount) ayahs · \(surah.revelation) · Juz' \(surah.startJuz) · Page \(min(surah.startPage, 604))")
                                .font(.caption).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Text(surah.arabicName)
                            .font(.system(size: 22))
                            .foregroundColor(t.textColor)
                    }
                    .padding(14)
                    .background(t.cardColor)
                    .overlay(RoundedRectangle(cornerRadius: 16)
                        .stroke(t.borderColor, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                }
                .buttonStyle(.plain)
            }
        }
        .padding(16)
    }
}
