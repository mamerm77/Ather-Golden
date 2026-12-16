import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

/// Quran tab (rightmost): selecting it IS picking up the physical
/// Mushaf — the ornate navy/gold cover fills the screen edge to
/// edge, no tab bar and no header over it (the shell hides its
/// floating bar for this tab). Tapping / swiping the cover curls
/// it open (the existing UIPageViewController page-curl book:
/// cover → title page → Al-Fatihah → … → back cover). The exit
/// pill on the cover/reader returns to the Dashboard, and the
/// copies button opens the hub sheet below — Continue reading,
/// Start Al-Fatihah, Add new Quran Copy, index, bookmarks and
/// tools (Settings → Appearance customisation via its gear) all
/// stay one tap away without ever covering the cover. The
/// boards are the photorealistic navy-leather/gold `QuranCover`
/// asset (OrnateQuranCover: sheen, spine hinge, page block;
/// original generated artwork, code-drawn fallback if the asset
/// is missing), and the title/end leaves sit on its endpaper.
public struct GoldenQuranHomeView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var showAddCopy = false
    @State private var showHub = false
    /// Where the hosted book (re)opens: the front cover on every
    /// Quran-tab selection; Continue/Start jump inside from the hub.
    @State private var bookStartPage = 1
    @State private var bookOpensAtCover = true
    @State private var bookInstance = 0
    public init() {}

    private var lastMeta: SurahMeta? { SurahCatalog.surah(store.lastSurah) }
    private var edition: MushafEdition {
        ContentData.mushafEditions.first { $0.id == store.preferredEditionID }
            ?? ContentData.mushafEditions[3]
    }

    public var body: some View {
        GoldenMushafView(
            page: bookStartPage,
            opensAtCover: bookOpensAtCover,
            // Way back to the tabs: never stranded on the cover.
            onClose: { store.selectedTab = GoldenTab.dashboard.rawValue },
            onShowHub: { showHub = true })
        // A fresh book at its front cover on every Quran selection
        // and every hub jump; the persisted place is untouched.
        .id("\(store.quranCoverResetToken)-\(bookInstance)")
        .onChange(of: store.quranCoverResetToken) { _ in
            bookOpensAtCover = true
            bookStartPage = store.lastMushafPage
        }
        .sheet(isPresented: $showHub) {
            NavigationStack { hub }
        }
    }

    /// Close the hub and open the hosted book at `page`
    /// (or at its cover when `atCover`).
    private func openBook(page: Int, atCover: Bool) {
        bookStartPage = GoldenMushafView.clampPage(page)
        bookOpensAtCover = atCover
        bookInstance += 1
        showHub = false
    }

    /// The former Quran home, now a sheet over the cover: current
    /// copy, last-read/wird, Continue, Start, Add copy, index,
    /// bookmarks, more tools. Its gear opens Settings, where
    /// Appearance (font size, Mushaf edition, page colour) lives.
    private var hub: some View {
        GScreen("Quran", subtitle: edition.name, showBack: true) {
            // Copies carousel: swipe between copies; the centred
            // copy becomes Current, tap opens its cover.
            QuranCopiesCarousel { _ in
                openBook(page: 1, atCover: true)
            }

            if let meta = lastMeta {
                GCard {
                    HStack(spacing: 12) {
                        NumberMedallion(meta.number, size: 44)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Last read · \(meta.englishName)")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("\(meta.arabicName) · page \(store.lastMushafPage) of 604")
                                .font(GoldenType.quran(size: 17))
                                .foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Text("\(Int(store.wirdProgress * 100))%")
                            .font(.headline).foregroundColor(t.primaryColor)
                            .monospacedDigit()
                    }
                    // Real wird progress: computed from the last-read
                    // surah, never a hard-coded fraction.
                    GoldProgressRule(progress: store.wirdProgress)
                        .padding(.top, 10)
                }
            }

            Button { openBook(page: store.lastMushafPage, atCover: false) } label: {
                HStack(spacing: 8) {
                    Image(systemName: "book.pages")
                    Text("Continue reading").font(.system(size: 16, weight: .bold))
                }
                .foregroundColor(t.onPrimaryColor)
                .frame(maxWidth: .infinity, minHeight: 54)
                .background(t.primaryColor).clipShape(Capsule())
                .shadow(color: t.primaryColor.opacity(0.35), radius: 10, y: 4)
            }

            Button { openBook(page: 1, atCover: false) } label: {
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
    }
}

/// Copies carousel (Video1 cover): swipe through My Quran
/// Copies with edge dots (n / total past seven); the centred
/// copy becomes Current on settle and keeps its own page.
/// Original cover artwork only (OrnateQuranCover).
public struct QuranCopiesCarousel: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public var height: CGFloat = 430
    public let onOpen: (MushafEdition) -> Void
    public init(height: CGFloat = 430,
                onOpen: @escaping (MushafEdition) -> Void) {
        self.height = height; self.onOpen = onOpen
    }
    private var copies: [MushafEdition] {
        ContentData.mushafEditions.filter(\.isLicensedForProduction)
    }
    @State private var selection = 0
    public var body: some View {
        VStack(spacing: 8) {
            TabView(selection: $selection) {
                ForEach(Array(copies.enumerated()), id: \.element.id) {
                    index, edition in
                    Button { onOpen(edition) } label: {
                        ZStack(alignment: .topTrailing) {
                            OrnateQuranCover(title: edition.riwayah)
                                .frame(height: height)
                                .frame(maxWidth: .infinity)
                            if store.preferredEditionID == edition.id {
                                GBadge("Current").padding(14)
                            }
                        }
                    }
                    .buttonStyle(.plain)
                    .tag(index)
                    .accessibilityLabel(
                        "\(store.copyName(for: edition)), \(edition.script)"
                        + (store.preferredEditionID == edition.id
                           ? ", current copy" : "")
                        + ". Tap to open, swipe for other copies")
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .frame(height: height)
            .onAppear {
                selection = copies.firstIndex {
                    $0.id == store.preferredEditionID
                } ?? 0
            }
            .onChange(of: selection) { index in
                if copies.indices.contains(index) {
                    store.preferredEditionID = copies[index].id
                }
            }
            if copies.indices.contains(selection) {
                Text(store.copyName(for: copies[selection]))
                    .font(.headline).foregroundColor(t.textColor)
                Text("\(copies[selection].riwayah) · \(copies[selection].script) · page \(store.editionPositions[copies[selection].id] ?? 1) of 604")
                    .font(.footnote).foregroundColor(t.mutedColor)
            }
            if copies.count > 7 {
                Text("\(selection + 1) / \(copies.count)")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(t.mutedColor).monospacedDigit()
            } else {
                HStack(spacing: 6) {
                    ForEach(copies.indices, id: \.self) { index in
                        Circle()
                            .fill(index == selection
                                  ? t.primaryColor
                                  : t.mutedColor.opacity(0.35))
                            .frame(width: 7, height: 7)
                    }
                }
                .accessibilityLabel(
                    "Copy \(selection + 1) of \(copies.count)")
            }
        }
    }
}

/// "Add new Quran Copy" (Video1): segmented Prints | Other
/// narrations, a name for the copy, and download with real
/// progress — the 604 printed Madinah pages caching for offline
/// reading (TayibaMushafPageStore.downloadAll, pages cached /
/// 604). Unlicensed narrations stay honestly labelled and cannot
/// be downloaded or read — never Hafs-substituted.
public struct AddQuranCopySheet: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public init() {}

    private enum Segment: String, CaseIterable {
        case prints = "Prints"
        case narrations = "Other narrations"
    }
    @State private var segment: Segment = .prints
    @State private var copyName = ""
    @State private var downloadingID: String?
    @State private var cachedPages = TayibaMushafSVG.cachedPageCount
    @State private var downloadNote = ""

    private var editions: [MushafEdition] {
        ContentData.mushafEditions.filter { edition in
            segment == .prints
                ? edition.riwayah.contains("Hafs")
                : !edition.riwayah.contains("Hafs")
        }
    }
    private var downloadProgress: Double {
        Double(cachedPages) / Double(TayibaMushafSVG.totalPages)
    }

    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Choose a print or narration, name your copy, and download it for offline reading. Your place is saved per copy.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    Picker("Copy kind", selection: $segment) {
                        ForEach(Segment.allCases, id: \.self) {
                            Text($0.rawValue).tag($0)
                        }
                    }
                    .pickerStyle(.segmented)
                    TextField("Name this copy (optional)", text: $copyName)
                        .textFieldStyle(.roundedBorder)
                        .frame(minHeight: 48)
                        .accessibilityLabel("Name this copy, optional")
                    GSectionTitle("Cover edition")
                    GCard { QuranCoverEditionPicker() }
                    Text("Cover choice is saved and applied everywhere.")
                        .font(.caption).foregroundColor(t.mutedColor)
                    if editions.isEmpty {
                        GCard {
                            Text(segment == .prints
                                 ? "No prints available yet."
                                 : "No other narrations available yet — licensed editions are in preparation.")
                                .foregroundColor(t.mutedColor)
                        }
                    }
                    ForEach(editions) { edition in
                        editionCard(edition)
                    }
                    if !downloadNote.isEmpty {
                        Text(downloadNote).font(.footnote)
                            .foregroundColor(t.mutedColor)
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

    private func editionCard(_ edition: MushafEdition) -> some View {
        let licensed = edition.isLicensedForProduction
        let downloaded = store.downloadedCopyIDs.contains(edition.id)
            || cachedPages >= TayibaMushafSVG.totalPages
        return GCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 14) {
                    OrnateQuranCover(title: edition.riwayah, compact: true)
                        .frame(width: 58, height: 78)
                    VStack(alignment: .leading, spacing: 3) {
                        Text(store.copyName(for: edition))
                            .font(.headline).foregroundColor(t.textColor)
                        Text("\(edition.riwayah) · \(edition.script) · \(edition.kind)")
                            .font(.footnote).foregroundColor(t.mutedColor)
                        if store.preferredEditionID == edition.id {
                            GBadge("Current")
                        } else if !licensed {
                            Text("Licensed edition in preparation")
                                .font(.caption.weight(.semibold))
                                .foregroundColor(t.goldTextColor)
                        } else if downloaded {
                            Text("Downloaded ✓ · offline ready")
                                .font(.caption.weight(.semibold))
                                .foregroundColor(t.primaryColor)
                        }
                    }
                    Spacer()
                }
                if downloadingID == edition.id {
                    VStack(alignment: .leading, spacing: 4) {
                        ProgressView(value: downloadProgress)
                            .tint(t.primaryColor)
                        Text("Downloading printed pages… \(cachedPages) of \(TayibaMushafSVG.totalPages) · \(Int(downloadProgress * 100))%")
                            .font(.caption).foregroundColor(t.mutedColor)
                            .monospacedDigit()
                    }
                    .accessibilityLabel(
                        "Downloading \(edition.name), \(Int(downloadProgress * 100)) percent")
                }
                if licensed {
                    HStack(spacing: 10) {
                        Button {
                            store.setCopyName(copyName, for: edition.id)
                            store.preferredEditionID = edition.id
                            dismiss()
                        } label: {
                            Text(store.preferredEditionID == edition.id
                                 ? "Current copy" : "Add this copy")
                                .font(.subheadline.weight(.bold))
                                .foregroundColor(t.onPrimaryColor)
                                .padding(.horizontal, 16)
                                .frame(minHeight: 44)
                                .background(t.primaryColor)
                                .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)
                        Button {
                            download(edition)
                        } label: {
                            Text(downloaded ? "Downloaded ✓"
                                 : downloadingID == edition.id
                                    ? "Downloading…"
                                    : "Download")
                                .font(.subheadline.weight(.semibold))
                                .foregroundColor(t.primaryColor)
                                .padding(.horizontal, 16)
                                .frame(minHeight: 44)
                                .overlay(Capsule().stroke(
                                    t.primaryColor.opacity(0.45),
                                    lineWidth: 1))
                                .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)
                        .disabled(downloadingID != nil || downloaded)
                    }
                }
            }
        }
        .opacity(licensed ? 1 : 0.65)
    }

    private func download(_ edition: MushafEdition) {
        guard downloadingID == nil else { return }
        store.setCopyName(copyName, for: edition.id)
        downloadingID = edition.id
        downloadNote = ""
        Task {
            let done = await TayibaMushafPageStore.shared
                .downloadAll { pages in
                    Task { @MainActor in cachedPages = pages }
                }
            await MainActor.run {
                cachedPages = done
                downloadingID = nil
                if done >= TayibaMushafSVG.totalPages {
                    store.markCopyDownloaded(edition.id)
                    downloadNote = "\(store.copyName(for: edition)) is downloaded — all 604 printed pages are on this device."
                } else {
                    downloadNote = "Download paused at \(done) of 604 pages (connection?). Tap Download to continue — cached pages are kept."
                }
            }
        }
    }
}

// MARK: - Mushaf reader (a physical Arabic book, page-curl)

/// One side of one leaf of the physical book, in reading order:
/// front cover → inside title page → Mushaf pages 1…604 → end
/// page → back cover. Indices are the book's true sequence, so
/// `index + 1` is always the next side the reader turns to.
private enum BookLeaf: Equatable {
    case frontCover
    case titlePage
    case mushaf(Int)
    case endPage
    case backCover

    static let count = 608  // cover + title + 604 + end + back

    var index: Int {
        switch self {
        case .frontCover: return 0
        case .titlePage: return 1
        case .mushaf(let page): return GoldenMushafView.clampPage(page) + 1
        case .endPage: return 606
        case .backCover: return 607
        }
    }

    init(index: Int) {
        switch min(max(0, index), Self.count - 1) {
        case 0: self = .frontCover
        case 1: self = .titlePage
        case 606: self = .endPage
        case 607: self = .backCover
        case let i: self = .mushaf(i - 1)
        }
    }

    var mushafPage: Int? {
        if case .mushaf(let page) = self { return page }
        return nil
    }
}

/// Where a tap fell on the leaf. An Arabic book's fore-edge is
/// the LEFT edge and its spine the RIGHT, so the left zone turns
/// forward, the right zone turns back, the centre is the page's
/// own (chrome toggle on a Mushaf page).
private enum BookTapZone { case left, centre, right }

/// Shared reader geometry (Mohammed, 2026-12-15): the header
/// and footer live in slim reserved cream bands hugging the
/// screen edges so shown bars never overlap Quran contents,
/// and the side margins keep the words from stretching.
///
/// Bands are measured from the screen edges and INCLUDE the
/// safe-area inset: top 44pt, bottom 56pt at the reference
/// height (Mohammed, 2026-12-15: upper/bottom margins still
/// too much after 96/152 -> 64/88, so cut drastically to
/// 44/56; left/right margins were right and stay 14), each
/// growing by `safeInset - 14` when that inset exceeds 14,
/// so the header clears the notch / Dynamic Island (and the
/// footer the home indicator) while the chrome space inside
/// the safe area stays constant. On short screens the bands
/// scale down first (reference height 844), before that
/// growth:
///   top    = min(44, max(28, H * 44 / 844))
///   bottom = min(56, max(32, H * 56 / 844))
/// Pages 3–604 sit in the box between the bands, side margin
/// 14pt, width capped so the printed ink (aspect 341/548 ≈
/// 0.622) stretches at most 12% horizontally:
///   boxH = H - topBand - bottomBand
///   boxW = min(W - 28, boxH * 0.622 * 1.12), centred.
/// The page therefore runs near full height between the slim
/// bands; on tall phones the 14pt side margins cap the width
/// first, so the fill's stretch is vertical (~18% on a
/// 14 Plus — Mohammed's Option C full-height choice).
/// Pages 1–2 are exempt: exact aspect in their existing
/// large cream margins, unzoomed, unchanged.
///
/// Arithmetic: iPhone 14 Plus (428×926, safe 59/34) — bands
/// 89/76, usable inside safe area 30/42, box 400×761 at the
/// unchanged 14pt side margins. iPhone 14 (390×844, safe
/// 59/34) — bands 89/76, box 362×679. iPhone SE (375×667,
/// safe 20/0) — scaled bands 34.8/44.3 growing to 40.8/44.3,
/// usable 20.8/44.3, box 347×582 at 14pt side margins.
struct MushafReaderGeometry {
    /// Full leaf size (safe-area size plus insets).
    let fullSize: CGSize
    let safeInsets: EdgeInsets
    /// Reserved cream bands from the screen edges.
    let topBand: CGFloat
    let bottomBand: CGFloat
    /// Where pages 3–604 (printed page or text fallback) sit.
    let pageBox: CGRect

    static let sideMargin: CGFloat = 14

    init(safeSize: CGSize, safeInsets: EdgeInsets) {
        self.safeInsets = safeInsets
        let width = safeSize.width + safeInsets.leading
            + safeInsets.trailing
        let height = safeSize.height + safeInsets.top
            + safeInsets.bottom
        fullSize = CGSize(width: width, height: height)
        let scaledTop = min(44, max(28, height * 44 / 844))
        let scaledBottom = min(56, max(32, height * 56 / 844))
        topBand = scaledTop + max(0, safeInsets.top - 14)
        bottomBand = scaledBottom + max(0, safeInsets.bottom - 14)
        let boxHeight = max(0, height - topBand - bottomBand)
        let boxWidth = min(max(0, width - 2 * Self.sideMargin),
                           boxHeight * 0.622 * 1.12)
        pageBox = CGRect(x: (width - boxWidth) / 2, y: topBand,
                         width: boxWidth, height: boxHeight)
    }

    /// Chrome space inside the safe area, top / bottom: the
    /// part of each band the bars may occupy (30 / 42 on a
    /// tall phone; less on short screens, where the bar rows
    /// below compress proportionally to stay in the band).
    var usableTop: CGFloat { max(0, topBand - safeInsets.top) }
    var usableBottom: CGFloat {
        max(0, bottomBand - safeInsets.bottom)
    }

    /// Header row hugging the top edge: 28 alone, 1pt below
    /// the safe-area top and 1pt clear of the page box
    /// (28+1+1 = 30 = usableTop on a tall phone). When the
    /// optional khatmah/clock row shows (off by default) the
    /// two rows share the same slim band instead of growing
    /// it: header 21 + 1pt gap + row 12, scaled by one factor
    /// to the budget (17.3 / 9.9 on a tall phone), so shown
    /// bars still never overlap the contents. On short
    /// screens every row scales by the same factor. Row
    /// contents (fonts, padding) scale with these heights in
    /// the pill views, so nothing spills its row.
    func topChrome(hasKhatmahRow: Bool)
        -> (header: CGFloat, gap: CGFloat, row: CGFloat) {
        let headerBase: CGFloat = hasKhatmahRow ? 21 : 28
        let rowBase: CGFloat = hasKhatmahRow ? 12 : 0
        let gapBase: CGFloat = hasKhatmahRow ? 1 : 0
        let natural = headerBase + gapBase + rowBase
        let budget = max(0, usableTop - 1 - 1)
        let scale = natural > 0 ? min(1, budget / natural) : 1
        return (header: headerBase * scale,
                gap: gapBase * scale,
                row: rowBase * scale)
    }

    /// Bottom rows hugging the bottom edge: toolbar (21)
    /// above the footer row (18, page number / hizb / exit
    /// at the extreme bottom corner), 1pt gap, 1pt above the
    /// safe-area bottom and 1pt clear of the page box
    /// (21+1+18+1+1 = 42 = usableBottom on a tall phone).
    /// Follow-along no longer stacks as its own row: when
    /// recitation plays its pill merges beside the toolbar
    /// pill in the same 21pt row, so the band never grows
    /// and the foot row never moves. Short screens scale
    /// every row by one factor (the footer itself stays
    /// anchored to the bottom padding).
    func bottomChrome(hasFollowAlong: Bool)
        -> (follow: CGFloat, toolbar: CGFloat,
            foot: CGFloat, gap: CGFloat) {
        let natural: CGFloat = 21 + 1 + 18
        let budget = max(0, usableBottom - 1 - 1)
        let scale = natural > 0 ? min(1, budget / natural) : 1
        return (follow: hasFollowAlong ? 21 * scale : 0,
                toolbar: 21 * scale,
                foot: 18 * scale,
                gap: 1 * scale)
    }
}

/// The Mushaf reader as a practical, physical Arabic book.
///
/// Page turning is a real `UIPageViewController` page-curl (see
/// `BookPageCurlView`), not a sliding pager: the spine is on the
/// RIGHT (`.max` — `.min` would bind it like a Latin book), the
/// reader lifts the left fore-edge and swipes RIGHT for the next
/// page, left to go back, and the curl is double-sided so the
/// reverse of the turning leaf is the next side of the book,
/// never a blank grey back. The sequence is the whole book:
/// front cover → inside title page → pages 1…604 → end page →
/// back cover, each side a view controller wrapping its SwiftUI
/// page. Tapping the cover curls it open to the title page, and
/// tapping the title page curls to Al-Fatihah. Tap zones turn
/// pages (left = next, right = previous, centre = show/hide
/// the header/footer bars in their reserved cream bands —
/// MushafReaderGeometry — so they never overlap the Quran
/// contents; pages 3-604 sit near full height in the box
/// between the slim 44/56 bands with 14pt side margins,
/// pages 1-2 exact aspect in large margins). The
/// page-number pill is the one exception: it is ALWAYS
/// visible and never auto-hides. Everything else — top
/// pills, khatmah bar, clock, toolbar/follow-along and the
/// exit ("Tabs"/"Back") pill — is always shown by default.
/// Auto-hide is opt-in only: enabling it in Settings →
/// Reading (`ag.autoHideBarsV4`, default off) hides those
/// bars on entry, a centre tap or edge swipe shows them,
/// and they hide again after the delay (default 4s);
/// an ayah's menu is on long-press so single taps stay page
/// turns. The cream page itself is unchanged from the recording:
/// top pills (bookmark + "Juz' N", grid, surah name), justified
/// 15-line Uthmani block, ornate surah band + Basmala, bottom
/// quarter-of-hizb pill — now with the book's own furniture over
/// it: gutter shadow at the right spine, page-edge stack on the
/// left fore-edge (thinner as the book is read), and the ribbon
/// marker hanging at the gutter. Each Mushaf leaf is the exact
/// printed Madinah page from Quran Tayiba (604 SVG pages from
/// cdn.quran.ws, KFQC Hafs, ayahPolygon hit areas, disk-cached,
/// neighbours prefetched); tapping an ayah opens its menu. The
/// AlQuran Cloud page API supplies the text layer alongside
/// (translation/audio for the menu, and the KFGQPC fallback page
/// if the artwork cannot be loaded). The current page persists
/// and adjacent pages preload.
public struct GoldenMushafView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    /// Settings → Appearance page colour, applied to the page.
    @AppStorage(MushafAppearance.pageColourKey) private var pageColour = "Cream"
    /// Settings → Reading: header/footer bars auto-hide in
    /// their reserved bands only when the reader turns it on
    /// there — except the page-number pill, which always
    /// shows. Default off = every bar always visible. V4 is
    /// a fresh key so the new default (off) applies even
    /// where V3 stored "on"; the delay key is unchanged, so
    /// a chosen delay is preserved for when it is enabled.
    @AppStorage("ag.autoHideBarsV4") private var autoHideBars = false
    @AppStorage("ag.autoHideDelaySec") private var autoHideDelaySec = 4
    /// Same keys/defaults as GoldenReaderKhatmahBar /
    /// GoldenReaderClockPill (GoldenEnhancements) and Settings →
    /// Reading, so the khatmah/clock row is only in the chrome
    /// hierarchy when one of them actually shows — an empty row
    /// must not become an invisible long-press target.
    @AppStorage("ag.khatmah.active") private var khatmahActive = false
    @AppStorage("ag.golden.visibleClock") private var visibleClock = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    public let startSurah: Int
    /// When hosted as the Quran tab's full-screen cover there is
    /// nothing to dismiss to: closing returns to the tabs instead.
    /// Nil when pushed (search, hub) — then dismiss pops as before.
    private let onClose: (() -> Void)?
    /// Opens the Quran hub sheet (copies, Continue, settings gear).
    private let onShowHub: (() -> Void)?
    /// The side of the book currently open.
    @State private var leaf: BookLeaf
    /// Last Mushaf page opened (1…604): drives the pills, loading
    /// and persistence, and survives a visit to cover/end/back so
    /// those sides never overwrite the reader's place.
    @State private var page: Int
    @State private var pages: [Int: QuranService.MushafPage] = [:]
    @State private var loadingPages: Set<Int> = []
    @State private var failedPages: Set<Int> = []
    /// Auto-hiding header/footer chrome currently shown: top
    /// pills, khatmah/clock, toolbar/follow-along, exit pill.
    /// The page-number pill is NOT part of this state — it is
    /// always visible (see `pageNumberPill` in `footRow`).
    /// Shown by default on reader entry, matching auto-hide
    /// being off by default; both inits seed this from the
    /// stored V4 value so an opted-in reader still starts
    /// hidden (centre tap / edge swipe summons the bars,
    /// which then auto-hide after the chosen delay, 4s
    /// default) with no first-frame flash either way.
    @State private var chrome = true
    /// Pending auto-hide countdown; cancelled/rescheduled on
    /// every interaction, paused while a sheet is open.
    @State private var autoHideTask: Task<Void, Never>?
    /// Chrome element being long-press-dragged to a new home
    /// (DraggableChrome id), if any: auto-hide is paused for
    /// the whole drag and the dragged group lifts above the
    /// other chrome group.
    @State private var draggingChromeID: String?
    /// Last measured default frame per chrome element id.
    /// Auto-hiding elements leave the hierarchy when hidden
    /// (and the page number swaps corner branch on parity
    /// flips), so a recreated DraggableChrome starts from
    /// this cache and renders at its remembered place on the
    /// first frame instead of snapping there from default.
    @State private var chromeDefaultFrames: [String: CGRect] = [:]
    @State private var showIndex = false
    @State private var showExplore = false
    @State private var showViewMenu = false
    @State private var indexInitialTab = "Surah"
    /// Zoom slider (Video2): 100–210% with readout; tajweed
    /// zoom shows its honest state at zoom.
    @State private var zoomPercent: Double = 100
    @AppStorage("ag.tajweedZoom") private var tajweedZoom = false
    /// Bookmark toast (Video1): transient confirmation capsule
    /// over the page foot, auto-dismissed; never blocks turns.
    @State private var bookmarkToast: String?
    @State private var bookmarkToastTask: Task<Void, Never>?
    @State private var showTranslation = false
    @State private var selectedAyah: QuranService.MushafPageAyah?
    /// A tap-zone action waiting to see whether the tap was really
    /// on an ayah polygon (the JS bridge reports a beat later).
    /// An ayah tap cancels it, so tapping a verse anywhere on the
    /// printed page opens its menu instead of turning the leaf.
    @State private var pendingTapZoneTask: Task<Void, Never>?
    /// The open printed page is pinching or zoomed past 1×
    /// (reported by the leaf): the curl pan and tap zones are
    /// disabled, so the leaf only turns at zoom 1.
    @State private var zoomLocked = false
    /// Bumped on every leaf change; leaves reset to zoom 1, so a
    /// programmatic jump (index, accessibility) out of a zoomed
    /// page never leaves the book locked or a leaf zoomed.
    @State private var zoomResetToken = 0
    /// One-touch font zoom (iMuslim360 pattern): each tap steps
    /// the printed page 1× → 1.5× → 2.1× → 1× and the text
    /// reader/sheet font with it; a page turn returns to 1×.
    @State private var fontZoomStep = 0
    @State private var zoomRequestToken = 0
    /// Recitation follow-along (iMuslim360 pattern): highlight
    /// the ayah being recited on the printed page, repeat each
    /// ayah before advancing. Both persist.
    @AppStorage("ag.followAlongHighlight") private var followHighlight = true
    @AppStorage("ag.followAlongRepeat") private var followRepeat = 1
    private static let fontZoomScales: [CGFloat] = [1, 1.5, 2.1]
    private static let fontZoomSizes: [Double] = [26, 32, 38]

    public init(surah: Int, opensAtCover: Bool = false,
                onClose: (() -> Void)? = nil,
                onShowHub: (() -> Void)? = nil) {
        self.onClose = onClose
        self.onShowHub = onShowHub
        startSurah = surah
        let clamped = Self.clampPage(SurahCatalog.surah(surah)?.startPage ?? 1)
        _page = State(initialValue: clamped)
        _leaf = State(initialValue: opensAtCover ? .frontCover : .mushaf(clamped))
        // Auto-hide off (the default, incl. no stored V4
        // value) = bars shown from the first frame; opted
        // in via Settings = hidden on entry as before.
        _chrome = State(initialValue:
            !UserDefaults.standard.bool(forKey: "ag.autoHideBarsV4"))
    }

    public init(page: Int, opensAtCover: Bool = false,
                onClose: (() -> Void)? = nil,
                onShowHub: (() -> Void)? = nil) {
        self.onClose = onClose
        self.onShowHub = onShowHub
        let clamped = Self.clampPage(page)
        startSurah = SurahCatalog.all.last { $0.startPage <= clamped }?.number ?? 1
        _page = State(initialValue: clamped)
        _leaf = State(initialValue: opensAtCover ? .frontCover : .mushaf(clamped))
        // Auto-hide off (the default, incl. no stored V4
        // value) = bars shown from the first frame; opted
        // in via Settings = hidden on entry as before.
        _chrome = State(initialValue:
            !UserDefaults.standard.bool(forKey: "ag.autoHideBarsV4"))
    }

    public static func clampPage(_ page: Int) -> Int { min(max(1, page), 604) }

    /// Reader view menu (Video2): Bookmarks · Pages · Vertical
    /// page scrolling · Vertical with translation, plus the
    /// zoom slider with % readout and tajweed zoom toggle.
    private var viewMenuSheet: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    GSectionTitle("View")
                    GCard {
                        VStack(spacing: 2) {
                            Button {
                                indexInitialTab = "Bookmarks"
                                showViewMenu = false
                                showIndex = true
                            } label: {
                                GRow(icon: "bookmark", title: "Bookmarks",
                                     subtitle: "\(store.bookmarks.count) saved pages and ayahs")
                            }
                            .buttonStyle(.plain)
                            Divider()
                            Button {
                                indexInitialTab = "Surah"
                                showViewMenu = false
                                showIndex = true
                            } label: {
                                GRow(icon: "square.grid.2x2", title: "Pages",
                                     subtitle: "Surah and parts index, page \(page) of 604")
                            }
                            .buttonStyle(.plain)
                            Divider()
                            NavigationLink {
                                ReaderView(surah: surahNumber)
                            } label: {
                                GRow(icon: "arrow.up.and.down",
                                     title: "Vertical page scrolling",
                                     subtitle: "Continuous vertical reading from \(meta?.englishName ?? "this surah")")
                            }
                            .buttonStyle(.plain)
                            Divider()
                            NavigationLink {
                                ReaderView(surah: surahNumber)
                            } label: {
                                GRow(icon: "text.book.closed",
                                     title: "Vertical with translation",
                                     subtitle: "Vertical reading with \(store.translationEdition) under each ayah")
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    GSectionTitle("Zoom")
                    GCard {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack {
                                Text("Page zoom").font(.headline)
                                    .foregroundColor(t.textColor)
                                Spacer()
                                Text("\(Int(zoomPercent))%")
                                    .font(.headline)
                                    .foregroundColor(t.primaryColor)
                                    .monospacedDigit()
                            }
                            Slider(value: $zoomPercent, in: 100...210,
                                   step: 5)
                                .tint(t.primaryColor)
                                .accessibilityLabel(
                                    "Zoom slider, \(Int(zoomPercent)) percent")
                                .onChange(of: zoomPercent) { percent in
                                    store.readerFontSize =
                                        min(38, 26 * percent / 100)
                                    zoomRequestToken += 1
                                    scheduleAutoHide()
                                }
                            HStack {
                                GChip("100%", selected: zoomPercent == 100) {
                                    zoomPercent = 100
                                }
                                GChip("150%", selected: zoomPercent == 150) {
                                    zoomPercent = 150
                                }
                                GChip("210%", selected: zoomPercent == 210) {
                                    zoomPercent = 210
                                }
                            }
                            Toggle("Tajweed zoom", isOn: $tajweedZoom)
                                .foregroundColor(t.textColor)
                            Text(tajweedZoom
                                 ? (zoomPercent > 100
                                    ? "Tajweed colours at \(Int(zoomPercent))% — reviewer-confirmed tajweed markup is licence-pending, so the printed page is shown uncoloured rather than guessed."
                                    : "Zoom past 100% to inspect tajweed detail.")
                                 : "Tajweed zoom off.")
                                .font(.caption).foregroundColor(t.mutedColor)
                        }
                    }
                }
                .padding(16).padding(.bottom, 32)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("View")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { showViewMenu = false }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }

    /// Toggle a bookmark and confirm with the toast capsule.
    private func toggleBookmarkWithToast(surah: Int, ayah: Int) {
        let wasBookmarked = store.isBookmarked(surah: surah, ayah: ayah)
        store.toggleBookmark(surah: surah, ayah: ayah,
                             editionID: store.preferredEditionID)
        let name = SurahCatalog.surah(surah)?.englishName ?? "Surah"
        showBookmarkToast(wasBookmarked
            ? "Bookmark removed · \(name) \(surah):\(ayah)"
            : "Bookmark added · \(name) \(surah):\(ayah)")
    }
    private func showBookmarkToast(_ message: String) {
        bookmarkToastTask?.cancel()
        withAnimation(.easeInOut(duration: 0.2)) {
            bookmarkToast = message
        }
        bookmarkToastTask = Task {
            try? await Task.sleep(nanoseconds: 2_200_000_000)
            guard !Task.isCancelled else { return }
            await MainActor.run {
                withAnimation(.easeInOut(duration: 0.25)) {
                    bookmarkToast = nil
                }
            }
        }
    }

    /// Put the book down: back to the tabs when hosted as the
    /// Quran tab cover, pop when pushed. Never stranded.
    private func closeBook() {
        if let onClose { onClose() } else { dismiss() }
    }
    private var pageColor: Color { MushafAppearance.pageColor(named: pageColour) }
    private var pageTextColor: Color {
        MushafAppearance.textColor(named: pageColour, fallback: t.mushafTextColor)
    }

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
    private var edition: MushafEdition {
        ContentData.mushafEditions.first { $0.id == store.preferredEditionID }
            ?? ContentData.mushafEditions[3]
    }

    public var body: some View {
        // Measured inside the safe area, so the geometry knows
        // the true insets (a leaf ignoring the safe area cannot
        // see them); leaves and chrome share the one geometry,
        // and a rotation re-measures and refreshes open leaves
        // through BookPageCurlView.update.
        GeometryReader { geo in
            let geometry = MushafReaderGeometry(
                safeSize: geo.size, safeInsets: geo.safeAreaInsets)
            ZStack {
            // The desk under the book: deep navy shows only in the
            // curl's reveal and past the fore-edge, never as page.
            Color(hex: GoldenSpec.coverNavyDeep).ignoresSafeArea()

            #if canImport(UIKit)
            BookPageCurlView(
                leaf: $leaf,
                makeLeaf: { candidate in
                    AnyView(leafView(candidate, geometry: geometry)
                        .environment(\.agTokens, t)
                        .ignoresSafeArea())
                },
                leafBackground: { candidate in
                    switch candidate {
                    case .frontCover, .backCover:
                        return UIColor(Color(hex: GoldenSpec.coverNavyDeep))
                    case .titlePage, .mushaf, .endPage:
                        return UIColor(pageColor)
                    }
                },
                zoomLocked: zoomLocked,
                onTapZone: handleTapZone,
                onEdgeSwipe: showChromeFromEdge,
                onLeafWillShow: leafWillShow,
                onLeafDidShow: leafDidShow)
            .ignoresSafeArea()
            #else
            leafView(leaf, geometry: geometry).ignoresSafeArea()
            #endif

            if leaf.mushafPage != nil {
                chromeOverlay(geometry: geometry)
            } else {
                bookChromeOverlay
            }
            if let bookmarkToast {
                VStack {
                    Spacer()
                    HStack(spacing: 8) {
                        Image(systemName: "bookmark.fill")
                        Text(bookmarkToast)
                            .font(.subheadline.weight(.semibold))
                            .lineLimit(1)
                    }
                    .foregroundColor(Color(hex: GoldenSpec.pillInk))
                    .padding(.horizontal, 16).padding(.vertical, 10)
                    .background(Color(hex: GoldenSpec.pillBeige)
                        .opacity(0.95))
                    .clipShape(Capsule())
                    .shadow(color: .black.opacity(0.18), radius: 12, y: 4)
                    .padding(.bottom, 92)
                }
                .allowsHitTesting(false)
                .transition(.move(edge: .bottom)
                    .combined(with: .opacity))
                .accessibilityLabel(bookmarkToast)
            }
            }
            .frame(width: geo.size.width, height: geo.size.height)
        }
        .navigationBarHidden(true)
        .toolbar(.hidden, for: .navigationBar)
        .onAppear {
            store.mushafReaderActive = true
            if leaf.mushafPage != nil { persistPosition() }
            // Entry state: bars always visible by default
            // (auto-hide off); hidden on entry only when the
            // reader enabled auto-hide in Settings (summoned
            // by centre tap / edge swipe, then they auto-hide
            // after the delay). The page-number pill shows
            // either way.
            cancelAutoHide()
            chrome = !autoHideBars
        }
        .onDisappear {
            store.mushafReaderActive = false
            cancelAutoHide()
        }
        .onChange(of: autoHideBars) { enabled in
            // Off = always visible, immediately; on = start the
            // countdown from now.
            if enabled { scheduleAutoHide() }
            else { cancelAutoHide(); setChrome(true) }
        }
        .onChange(of: autoHideDelaySec) { _ in scheduleAutoHide() }
        // Sheets pause the countdown (ayah menu above all: the
        // bars must not vanish behind it); closing restarts it.
        .onChange(of: selectedAyah?.reference) { _ in
            if selectedAyah != nil { cancelAutoHide() }
            else { scheduleAutoHide() }
        }
        .onChange(of: showIndex) { open in
            if open { cancelAutoHide() } else { scheduleAutoHide() }
        }
        .onChange(of: showTranslation) { open in
            if open { cancelAutoHide() } else { scheduleAutoHide() }
        }
        // Pinch/pan/double-tap zoom is interaction: it resets
        // the countdown (bars stay as they are — a zoomed page
        // is never force-shown its bars, nor force-hidden).
        .onChange(of: zoomLocked) { _ in scheduleAutoHide() }
        .onChange(of: leaf) { _ in
            // A new side is open: every leaf back to zoom 1 and
            // the curl unlocked (a zoomed page cannot be turned
            // by gesture, but the index/accessibility can jump).
            zoomLocked = false
            zoomResetToken += 1
            fontZoomStep = 0
            // A page turn is interaction: it resets the auto-hide
            // countdown if the bars are up, and leaves them down
            // if they are down (reading stays immersive). Cover/
            // title/end/back have no bars to time.
            if leaf.mushafPage != nil { scheduleAutoHide() }
            else { cancelAutoHide() }
            #if canImport(UIKit)
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            #endif
        }
        .task(id: page) { await loadAroundCurrentPage() }
        .sheet(isPresented: $showIndex) {
            SurahGridSheet(initialTab: indexInitialTab) { surah, pickedPage in
                page = Self.clampPage(pickedPage)
                leaf = .mushaf(page)
                store.lastMushafPage = page
                store.editionPositions[store.preferredEditionID] = page
                store.lastSurah = surah
                TayibaReadingLog.record(page: page, surah: surah)
                showIndex = false
            }
        }
        .sheet(isPresented: $showExplore) {
            ExploreModeOverlayView()
        }
        .sheet(isPresented: $showViewMenu) {
            viewMenuSheet
        }
        .sheet(isPresented: $showTranslation) {
            PageTranslationSheet(page: current)
        }
        .sheet(item: $selectedAyah) { ayah in
            AyahMenuSheet(
                ayah: ayah,
                pageQueue: (pages[ayah.page]?.ayahs ?? [ayah]).map {
                    AudioPlayer.QueueItem(
                        urlString: $0.audioURL,
                        ayahReference: $0.reference,
                        label: "\($0.surahEnglishName) \($0.reference)")
                },
                onBookmarkToggle: { surah, ayahNumber in
                    toggleBookmarkWithToast(surah: surah, ayah: ayahNumber)
                })
                .presentationDetents([.medium, .large])
                .presentationDragIndicator(.visible)
        }
        .accessibilityAction(named: "Next page") { turnLeaf(1) }
        .accessibilityAction(named: "Previous page") { turnLeaf(-1) }
        .accessibilityAction(named: Text(verbatim: chrome ? "Hide reader bars" : "Show reader bars")) {
            toggleChrome()
        }
        .accessibilityAction(named: "One-touch font zoom") {
            cycleFontZoom()
        }
        .accessibilityAction(named: "Next ayah") { audio.next() }
        .accessibilityAction(named: "Previous ayah") { audio.previous() }
        .accessibilityAction(named: "Ayah actions") {
            if leaf.mushafPage != nil, let first = current?.firstAyah {
                selectedAyah = first
            }
        }
    }

    // MARK: Leaves of the book

    @ViewBuilder
    private func leafView(_ candidate: BookLeaf,
                          geometry: MushafReaderGeometry) -> some View {
        switch candidate {
        case .frontCover:
            ZStack(alignment: .bottom) {
                OrnateQuranCover(fullBleed: true)
                leafHint("Tap to open · swipe right to turn")
            }
            .accessibilityElement(children: .combine)
            .accessibilityLabel("Front cover of the Quran. Tap to open to the title page.")
        case .titlePage:
            ZStack(alignment: .bottom) {
                titlePage
                leafHint("Tap to begin Al-Fatihah")
            }
        case .mushaf(let candidatePage):
            // The exact printed Madinah page (Quran Tayiba's 604
            // SVG pages, ayahPolygon hit areas, disk-cached and
            // prefetched) inside the same physical book leaf.
            // Tapping an ayah opens its menu; pinch/double-tap
            // zooms the printed page (1–5×, pan while zoomed)
            // and locks the curl until back at zoom 1. If the
            // artwork cannot be loaded the KFGQPC text page is
            // the fallback, never a blank leaf.
            ZStack {
                pageColor
                // Pages 3-604 sit in the box between the
                // reserved header/footer cream bands (see
                // MushafReaderGeometry): the printed page, its
                // loading skeleton, the text fallback and the
                // retry pill all fit between the slim bands,
                // near full height, centred with the 14pt side
                // margin. Pages 1-2 are unchanged: full leaf,
                // exact aspect in
                // large cream margins (the SVG fit does that).
                if candidatePage >= 3 {
                    tayibaPage(candidatePage)
                        .frame(width: geometry.pageBox.width,
                               height: geometry.pageBox.height)
                        .position(x: geometry.pageBox.midX,
                                  y: geometry.pageBox.midY)
                } else {
                    tayibaPage(candidatePage)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 2)
                }
            }
            // Book furniture follows the page box on pages
            // 3-604 (gutter/ribbon at its right edge, fore-edge
            // stack at its left), the full leaf on pages 1-2.
            .overlay {
                if candidatePage >= 3 {
                    BookPageEdges(
                        progress: Double(candidatePage) / 604,
                        bookmarked: isBookmarkedPage(candidatePage))
                        .frame(width: geometry.pageBox.width,
                               height: geometry.pageBox.height)
                        .position(x: geometry.pageBox.midX,
                                  y: geometry.pageBox.midY)
                } else {
                    BookPageEdges(
                        progress: Double(candidatePage) / 604,
                        bookmarked: isBookmarkedPage(candidatePage))
                }
            }
        case .endPage:
            ZStack(alignment: .bottom) {
                endPage
                leafHint("Tap the left edge for the back cover")
            }
        case .backCover:
            ZStack(alignment: .bottom) {
                OrnateQuranCover(fullBleed: true, showTitle: false)
                leafHint("Tap to turn back")
            }
            .accessibilityElement(children: .combine)
            .accessibilityLabel("Back cover of the Quran. Tap to turn back to the end page.")
        }
    }

    /// Inside title page: the printed book's first leaf after the
    /// cover — the cover's own endpaper (blurred navy leather and
    /// gold tooling) framing the cream title sheet, the title in
    /// the Mushaf face, the edition and pagination beneath.
    private var titlePage: some View {
        ZStack {
            QuranEndpaperBackground(pageColor: pageColor)
            VStack(spacing: 18) {
                Spacer()
                EightPointStar().stroke(t.goldColor, lineWidth: 1.5)
                    .frame(width: 72, height: 72)
                Text("القرآن الكريم")
                    .font(GoldenType.quran(size: 46))
                    .foregroundColor(pageTextColor)
                    .environment(\.layoutDirection, .rightToLeft)
                Rectangle().fill(t.goldColor).frame(width: 72, height: 1.5)
                Text(edition.name)
                    .font(.headline).foregroundColor(t.primaryColor)
                Text("\(edition.riwayah) · \(edition.script)")
                    .font(.subheadline).foregroundColor(t.mutedColor)
                Text("Madani pagination · 604 pages")
                    .font(.footnote).foregroundColor(t.mutedColor)
                Text("QURAN TAYIBA")
                    .font(.system(size: 11, weight: .bold)).kerning(3)
                    .foregroundColor(t.goldTextColor)
                    .padding(.top, 10)
                Spacer()
            }
            // Inset clear of the endpaper sheet's double gold rule.
            .padding(.horizontal, 56)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            BookPageEdges(progress: 0, bookmarked: false)
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Title page, \(edition.name). Tap to begin Al-Fatihah.")
    }

    /// End page after page 604: a quiet completion leaf on the
    /// cover's endpaper, before the back board. No composed du'a
    /// text — only the customary closing phrase and the way back
    /// into the book.
    private var endPage: some View {
        ZStack {
            QuranEndpaperBackground(pageColor: pageColor)
            VStack(spacing: 18) {
                Spacer()
                CompletionArch()
                Text("صدق الله العظيم")
                    .font(GoldenType.quran(size: 36))
                    .foregroundColor(pageTextColor)
                    .environment(\.layoutDirection, .rightToLeft)
                Text("You have reached the end of the Mushaf.")
                    .font(.headline).foregroundColor(pageTextColor)
                Text("تقبل الله منا ومنكم")
                    .font(GoldenType.quran(size: 22))
                    .foregroundColor(t.primaryColor)
                    .environment(\.layoutDirection, .rightToLeft)
                VStack(spacing: 10) {
                    Button {
                        page = 1
                        leaf = .mushaf(1)
                        persistPosition()
                    } label: {
                        HStack(spacing: 8) {
                            Image(systemName: "book.pages")
                            Text("Return to Al-Fatihah")
                                .font(.system(size: 16, weight: .bold))
                        }
                        .foregroundColor(t.onPrimaryColor)
                        .frame(maxWidth: .infinity, minHeight: 52)
                        .background(t.primaryColor).clipShape(Capsule())
                    }
                    Button { closeBook() } label: {
                        Text("Close the book")
                            .font(.system(size: 16, weight: .semibold))
                            .foregroundColor(t.primaryColor)
                            .frame(maxWidth: .infinity, minHeight: 52)
                            .background(t.cardColor)
                            .overlay(Capsule()
                                .stroke(t.primaryColor.opacity(0.45), lineWidth: 1))
                            .clipShape(Capsule())
                    }
                }
                // Inset clear of the endpaper sheet's gold rule.
                .padding(.horizontal, 56)
                .padding(.top, 8)
                Spacer()
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            BookPageEdges(progress: 1, bookmarked: false)
        }
    }

    /// One printed page (or its text fallback) with the
    /// reader's selection, zoom and retry wiring; the caller
    /// frames it (page box on pages 3-604, full leaf 1-2).
    private func tayibaPage(_ candidatePage: Int) -> some View {
        TayibaMushafPageView(
        pageNumber: candidatePage,
        pageColor: pageColor,
        // Follow-along wins over the tapped ayah: the
        // recited ayah is the one lit on the page.
        selectedReference: followHighlight
            && (pages[candidatePage]?.ayahs.contains {
                $0.reference == audio.currentAyahReference
            } ?? false)
            ? audio.currentAyahReference
            : (selectedAyah?.page == candidatePage
               ? selectedAyah?.reference : nil),
        onTapAyah: { surah, ayah in
            selectAyah(surah: surah, ayah: ayah,
                       page: candidatePage)
        },
        onZoomLockChange: { zoomLocked = $0 },
        onInteraction: { scheduleAutoHide() },
        zoomResetToken: zoomResetToken,
        requestedZoomScale: candidatePage == page
            ? max(Self.fontZoomScales[fontZoomStep],
                  CGFloat(zoomPercent) / 100) : 1,
        zoomRequestToken: zoomRequestToken) {
        MushafPageContentView(
            pageNumber: candidatePage,
            data: pages[candidatePage],
            failed: failedPages.contains(candidatePage),
            readerFontSize: store.readerFontSize,
            pageColor: pageColor,
            pageTextColor: pageTextColor,
            onLongPressAyah: { selectedAyah = $0 },
            onRetry: { retry(candidatePage) })
        }
    }

    /// Small translucent hint pill low on cover/title/end/back —
    /// the book teaches its own handling, then gets out of the way.
    private func leafHint(_ text: String) -> some View {
        Text(text)
            .font(.footnote.weight(.semibold))
            .foregroundColor(.white)
            .padding(.horizontal, 14).padding(.vertical, 8)
            .background(.black.opacity(0.38)).clipShape(Capsule())
            .padding(.bottom, 34)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }

    private func isBookmarkedPage(_ candidatePage: Int) -> Bool {
        guard let first = pages[candidatePage]?.firstAyah else { return false }
        return store.isBookmarked(surah: first.surahNumber,
                                  ayah: first.numberInSurah)
    }

    // MARK: Turning, tapping, arriving

    /// Tap zones, book-fashion: left fore-edge = next side, right
    /// spine side = previous side, centre = the page's own action
    /// (chrome on a Mushaf page; opening the cover/title/end).
    private func handleTapZone(_ zone: BookTapZone, yFraction: CGFloat) {
        switch leaf {
        case .frontCover:
            turnLeaf(1)  // tap anywhere: curl the cover open
        case .titlePage:
            turnLeaf(zone == .right ? -1 : 1)  // on to Al-Fatihah
        case .mushaf:
            // Zoomed (or pinching): taps belong to the page —
            // ayah menu, pan, double-tap zoom — never a turn.
            guard !zoomLocked else { return }
            // Single taps on the printed page belong first to the
            // ayah under the finger (ayahPolygon bridge). The
            // tap-zone action waits a beat; an ayah tap cancels
            // it. Swipes curl immediately, unaffected.
            pendingTapZoneTask?.cancel()
            pendingTapZoneTask = Task { @MainActor in
                try? await Task.sleep(nanoseconds: 320_000_000)
                // Re-check the lock: the tap that scheduled this
                // may have been the first half of a double-tap
                // zoom, in which case the leaf must not turn.
                guard !Task.isCancelled, !zoomLocked else { return }
                switch zone {
                case .left: turnLeaf(1)
                case .right: turnLeaf(-1)
                case .centre:
                    // Centre tap shows/toggles the bars (an ayah
                    // tap has already cancelled this task and
                    // opens its sheet instead).
                    toggleChrome()
                }
            }
        case .endPage:
            // The end page's own buttons sit in its middle band;
            // taps there are theirs, never a page turn. Edge taps
            // above/below the buttons still turn the leaf.
            guard !(0.40...0.82).contains(yFraction) else { return }
            turnLeaf(zone == .right ? -1 : 1)
        case .backCover:
            turnLeaf(-1)  // tap anywhere: turn back into the book
        }
    }

    /// An ayah polygon was tapped on the printed page: cancel any
    /// pending tap-zone turn and open that ayah's menu. The text
    /// layer (translation/audio for the menu) loads alongside the
    /// artwork; if it has not landed yet, fetch then open.
    private func selectAyah(surah: Int, ayah: Int, page: Int) {
        pendingTapZoneTask?.cancel()
        pendingTapZoneTask = nil
        // The ayah sheet pauses auto-hide from the tap itself,
        // including while its text layer is still fetching.
        cancelAutoHide()
        if let found = pages[page]?.ayahs.first(where: {
            $0.surahNumber == surah && $0.numberInSurah == ayah
        }) {
            selectedAyah = found
            return
        }
        Task { @MainActor in
            await ensurePage(page, force: true)
            selectedAyah = pages[page]?.ayahs.first(where: {
                $0.surahNumber == surah && $0.numberInSurah == ayah
            })
            // No sheet opened (text layer unavailable): resume
            // the countdown the tap paused.
            if selectedAyah == nil { scheduleAutoHide() }
        }
    }

    private func turnLeaf(_ delta: Int) {
        leaf = BookLeaf(index: leaf.index + delta)
        if let opened = leaf.mushafPage {
            page = opened
            persistPosition()
        }
    }

    /// A curl has begun toward this side: start loading its page
    /// (and neighbours) before the leaf lands.
    private func leafWillShow(_ candidate: BookLeaf) {
        if let opened = candidate.mushafPage {
            TayibaMushafPageStore.shared.prefetch(around: opened)
            if opened != page { page = opened }
        }
    }

    /// A curl landed: this side is now open. Persist only Mushaf
    /// pages — cover/title/end/back never move the reader's place.
    private func leafDidShow(_ candidate: BookLeaf) {
        if leaf != candidate { leaf = candidate }
        if let opened = candidate.mushafPage {
            page = opened
            persistPosition()
            // Interaction (including a cancelled curl landing
            // back here, where `leaf` never changed).
            scheduleAutoHide()
        } else {
            cancelAutoHide()
        }
    }

    // MARK: Chrome (top pills + bottom toolbar / quarter pill)

    /// Cover/title/end/back carry no reader pills — a physical
    /// cover has none — only a quiet exit pill, always present so
    /// the book can always be put down.
    private var bookChromeOverlay: some View {
        VStack {
            HStack {
                // Labelled exit pill — never an unlabelled chevron —
                // so leaving the full-screen cover is always clear.
                Button { closeBook() } label: {
                    HStack(spacing: 4) {
                        Image(systemName: "chevron.left")
                            .font(.system(size: 14, weight: .bold))
                        Text(onClose == nil ? "Back" : "Tabs")
                            .font(.system(size: 15, weight: .bold))
                    }
                    .padding(.horizontal, 16)
                    .frame(minWidth: GoldenSpec.headerTarget,
                           minHeight: GoldenSpec.headerTarget)
                    .background(Color(hex: GoldenSpec.pillBeige))
                    .clipShape(Capsule())
                    .shadow(color: .black.opacity(0.14), radius: 8, y: 2)
                    .contentShape(Capsule())
                }
                .foregroundColor(t.primaryColor)
                .accessibilityLabel(onClose == nil
                    ? "Close the book, back"
                    : "Close the book, back to the tabs")
                Spacer()
                if let onShowHub {
                    Button { onShowHub() } label: {
                        Image(systemName: "books.vertical")
                            .font(.system(size: 16, weight: .semibold))
                            .frame(width: GoldenSpec.headerTarget,
                                   height: GoldenSpec.headerTarget)
                            .background(Color(hex: GoldenSpec.pillBeige))
                            .clipShape(Circle())
                            .shadow(color: .black.opacity(0.14), radius: 8, y: 2)
                    }
                    .foregroundColor(t.primaryColor)
                    .accessibilityLabel("Quran copies, Continue reading and settings")
                }
            }
            Spacer()
        }
        .padding(.horizontal, 14)
        .padding(.top, 2)
    }

    /// Header/footer info bars in the slim reserved cream
    /// bands (MushafReaderGeometry): header (sharing the top
    /// band with the compact khatmah/clock row when that
    /// optional row is on) at the top edge, toolbar — with
    /// the follow-along pill merged beside it while playing
    /// — above the footer row at the bottom edge, 14pt side
    /// margins, so shown bars never overlap the page contents (pages
    /// 3-604 sit in the box between the bands) and Dynamic
    /// Island / home indicator never collide. Only when the
    /// reader has enabled auto-hide in Settings (off by
    /// default) do the
    /// top pills, khatmah/clock, toolbar/follow-along and
    /// exit pill start hidden on reader entry, appear on a
    /// centre tap or edge swipe, and fade/slide away after
    /// the chosen delay (4s default); a page turn never pops
    /// them up, and when hidden they are out of the hierarchy
    /// entirely, so page-curl, zoom and ayah taps own the
    /// whole screen. The page-number pill alone is exempt:
    /// it renders unconditionally in `footRow`, outside every
    /// `if chrome` group, at the same bottom position whether
    /// the rest of the chrome is up or down. With auto-hide
    /// off, `chrome` stays true and everything always shows.
    /// Every element here — header pills, khatmah/clock,
    /// toolbar, exit, hizb and the page number — is also
    /// long-press-draggable to a place of the reader's
    /// choosing (DraggableChrome): the place is remembered
    /// per element (`ag.chromePos.<id>`, reset in Settings →
    /// Reading) and wins over these default rows, including
    /// the page number's odd/even corner. Until an element
    /// is moved its default below is the band row; the
    /// measured default frames DraggableChrome snaps to are
    /// these new rows.
    private func chromeOverlay(
        geometry: MushafReaderGeometry) -> some View {
        GeometryReader { geo in
            let hasKhatmahRow = khatmahActive || visibleClock
            let top = geometry.topChrome(
                hasKhatmahRow: hasKhatmahRow)
            let hasFollowAlong = audio.isFollowAlong
                || audio.isPlaying
            let bottom = geometry.bottomChrome(
                hasFollowAlong: hasFollowAlong)
            VStack(spacing: 0) {
                if chrome {
                    VStack(spacing: 0) {
                        draggableChrome("header", container: geo.size) {
                            topPills(height: top.header)
                        }
                        // Khatmah progress + optional clock under
                        // the top pills; they hide with the
                        // header. Long-press either pill to move
                        // the row (the spacer between them is not
                        // a touch target); a plain tap on a pill
                        // toggles the bars like a centre tap.
                        if hasKhatmahRow {
                            draggableChrome("khatmah", container: geo.size,
                                            onTap: toggleChrome) {
                                HStack(alignment: .center, spacing: 10) {
                                    GoldenReaderKhatmahBar(
                                        page: page, height: top.row)
                                    Spacer(minLength: 0)
                                    GoldenReaderClockPill(
                                        height: top.row)
                                }
                                .frame(height: top.row)
                            }
                            .padding(.top, top.gap)
                            .opacity(0.92)
                        }
                    }
                    .zIndex(draggingChromeID == "header"
                            || draggingChromeID == "khatmah" ? 2 : 0)
                    .transition(.move(edge: .top)
                        .combined(with: .opacity))
                    // Touches on the bars are interaction: taps
                    // restart the countdown (buttons still fire
                    // — simultaneous, never cancelling) and a
                    // downward drag summons/resets like the
                    // hidden-state top-edge swipe. Attached to
                    // the bar group only, never the full-screen
                    // overlay, so empty areas stay transparent
                    // to centre taps, curl and ayah taps.
                    .simultaneousGesture(TapGesture().onEnded {
                        scheduleAutoHide()
                    })
                    .simultaneousGesture(
                        DragGesture(minimumDistance: 20)
                            .onEnded { value in
                                if value.translation.height > 20,
                                   abs(value.translation.height)
                                    > abs(value.translation.width) {
                                    showChromeFromEdge()
                                }
                            })
                }
                Spacer()
                // Bottom chrome: follow-along + toolbar are in
                // the auto-hiding `if chrome` group, inside the
                // bottom band above the footer; `footRow` is
                // NOT — it always renders so the page-number
                // pill never hides, anchored at the extreme
                // bottom corner of the band (1pt above the
                // safe-area bottom) whether the toolbar is up
                // or down. Only the exit pill inside `footRow`
                // follows `chrome`.
                VStack(spacing: 0) {
                    if chrome {
                        // One merged row: the follow-along pill
                        // sits beside the toolbar pill at the
                        // same height instead of stacking above
                        // it, so playing recitation never grows
                        // the bottom band or covers the page.
                        // Overflow, never crowding: with the
                        // 8pt gaps below, toolbar + follow-
                        // along exceed a phone's width, so the
                        // merged row scrolls sideways (as on
                        // Android) instead of squeezing the
                        // buttons together. Centred when it
                        // fits (minWidth = row width); the
                        // band height is unchanged.
                        ScrollView(.horizontal,
                                   showsIndicators: false) {
                            HStack(spacing: GoldenSpec
                                       .headerInnerGap) {
                                if hasFollowAlong {
                                    followAlongPill(
                                        height: bottom.follow)
                                }
                                toolbarPill(container: geo.size,
                                            height: bottom.toolbar)
                            }
                            .frame(minWidth: max(0, geo.size.width
                                - 2 * MushafReaderGeometry
                                    .sideMargin))
                        }
                        // Fixed cross-axis height so the
                        // scroll view cannot grow up the band
                        // and lift the toolbar off the foot row.
                        .frame(height: bottom.toolbar)
                        .padding(.bottom, bottom.gap)
                        .transition(.move(edge: .bottom)
                            .combined(with: .opacity))
                        .simultaneousGesture(TapGesture().onEnded {
                            scheduleAutoHide()
                        })
                        .simultaneousGesture(
                            DragGesture(minimumDistance: 20)
                                .onEnded { value in
                                    if value.translation.height < -20,
                                       abs(value.translation.height)
                                        > abs(value.translation.width) {
                                        showChromeFromEdge()
                                    }
                                })
                    }
                    footRow(container: geo.size,
                            height: bottom.foot)
                }
                .zIndex(draggingChromeID == "toolbar"
                        || draggingChromeID == "exit"
                        || draggingChromeID == "hizb"
                        || draggingChromeID == "pageNumber" ? 2 : 0)
            }
            // This overlay's frame is the safe area; the
            // paddings place the default rows inside the
            // reserved bands (1pt below the safe-area top,
            // footer 1pt above its bottom, 14pt sides — the
            // page box's own side margin). The page underneath
            // ignores the safe area completely. The named
            // space is the safe-area frame itself:
            // DraggableChrome measures each element's default
            // (band-row) frame in it, snaps to it and clamps
            // drags inside it; remembered places are fractions
            // of it, unchanged.
            .padding(.horizontal, MushafReaderGeometry.sideMargin)
            .padding(.top, 1)
            .padding(.bottom, 1)
            .frame(width: geo.size.width, height: geo.size.height)
            .coordinateSpace(name: DraggableChrome.coordinateSpaceName)
        }
    }

    /// Wrap one chrome element so a long press (0.45s) lifts
    /// it for dragging and its dropped place is remembered
    /// (`ag.chromePos.<id>`); normal taps pass to the element
    /// (or to `onTap` for the button-less pills). Auto-hide
    /// pauses for the whole drag.
    private func draggableChrome<Content: View>(
        _ id: String, container: CGSize,
        onTap: (() -> Void)? = nil,
        @ViewBuilder content: () -> Content
    ) -> some View {
        content().modifier(DraggableChrome(
            id: id, containerSize: container, onTap: onTap,
            initialFrame: chromeDefaultFrames[id] ?? .zero,
            onFrameMeasured: { frame in
                if chromeDefaultFrames[id] != frame {
                    chromeDefaultFrames[id] = frame
                }
            },
            onDragStateChanged: chromeDragChanged))
    }

    private func chromeDragChanged(_ id: String, _ active: Bool) {
        if active {
            draggingChromeID = id
            cancelAutoHide()
        } else {
            if draggingChromeID == id { draggingChromeID = nil }
            scheduleAutoHide()
        }
    }

    /// Beige pill ground, translucent so the printed page
    /// shows faintly through the floating bars.
    private var pillGround: Color {
        Color(hex: GoldenSpec.pillBeige).opacity(0.88)
    }

    /// Left pill = bookmark + "Juz' N"; right cluster = play
    /// circle, contents-grid circle and surah-name pill as
    /// three distinct buttons 8pt apart (they used to overlap
    /// by 11pt — Mohammed: buttons too near, 2026-12-16).
    /// Beige pills, bold pill ink; the
    /// row height is the top band's header height (28 on a
    /// tall phone; less when the khatmah/clock row shares the
    /// band or on short screens); fonts and padding scale
    /// with it so the pills never spill the row.
    private func topPills(height: CGFloat) -> some View {
        let font = min(13, max(7.5, height * 0.46))
        let pad = min(11, max(5, height * 0.36))
        HStack(spacing: 0) {
            Button {
                scheduleAutoHide()  // interaction resets the timer
                toggleBookmarkWithToast(surah: bookmarkTarget.surah,
                                        ayah: bookmarkTarget.ayah)
            } label: {
                HStack(spacing: 6) {
                    Image(systemName: bookmarked
                          ? "bookmark.fill" : "bookmark")
                        .font(.system(size: font - 1, weight: .semibold))
                    Text("Juz' \(juz)")
                        .font(.system(size: font, weight: .bold))
                        .monospacedDigit()
                }
                .foregroundColor(Color(hex: GoldenSpec.pillInk))
                .padding(.horizontal, pad)
                .frame(height: height)
                .background(pillGround)
                .clipShape(Capsule())
                .shadow(color: .black.opacity(0.10), radius: 8, y: 2)
                .contentShape(Capsule())
            }
            .accessibilityLabel(bookmarked
                ? "Remove bookmark, Juz' \(juz)"
                : "Bookmark this page, Juz' \(juz)")

            Spacer(minLength: 8)

            HStack(spacing: GoldenSpec.headerInnerGap) {
                Button { playOrPausePage() } label: {
                    Image(systemName: audio.isPlaying
                          ? "pause.fill" : "play.fill")
                        .font(.system(size: font, weight: .bold))
                        .foregroundColor(Color(hex: GoldenSpec.pillInk))
                        .frame(width: height, height: height)
                        .background(pillGround)
                        .clipShape(Circle())
                        .shadow(color: .black.opacity(0.10),
                                radius: 8, y: 2)
                        .contentShape(Circle())
                }
                .zIndex(2)
                .accessibilityLabel(audio.isPlaying
                    ? "Pause recitation"
                    : "Play recitation from this page")

                Button { showIndex = true } label: {
                    Image(systemName: "square.grid.2x2.fill")
                        .font(.system(size: font - 1, weight: .semibold))
                        .foregroundColor(Color(hex: GoldenSpec.pillInk))
                        .frame(width: height, height: height)
                        .background(pillGround)
                        .clipShape(Circle())
                        .shadow(color: .black.opacity(0.10),
                                radius: 8, y: 2)
                        .contentShape(Circle())
                }
                .zIndex(1)
                .accessibilityLabel("Surah index, all 114 surahs")

                Button { showIndex = true } label: {
                    HStack(spacing: 7) {
                        Text("‹").font(.system(size: font - 1, weight: .bold))
                        Text(meta?.englishName ?? "Quran")
                            .font(.system(size: font, weight: .bold))
                            .lineLimit(1)
                            .minimumScaleFactor(0.75)
                            // Narrower cap so the widened
                            // cluster still fits a 360pt phone
                            // beside the bookmark/Juz' pill;
                            // long names scale/truncate.
                            .frame(maxWidth: 104, alignment: .leading)
                    }
                    .foregroundColor(Color(hex: GoldenSpec.pillInk))
                    .padding(.horizontal, pad)
                    .frame(height: height)
                    .background(pillGround)
                    .clipShape(Capsule())
                    .shadow(color: .black.opacity(0.10),
                            radius: 8, y: 2)
                    .contentShape(Capsule())
                }
                .accessibilityLabel(
                    "Surah \(meta?.englishName ?? ""). Open surah index")
            }
        }
    }

    /// Tap-toggled white toolbar pill in the bottom band
    /// just above the extreme-bottom foot row, centred there
    /// alone or beside the merged follow-along pill while
    /// playing. The pill itself (not the row) is the
    /// long-press-draggable element, so it can be moved
    /// sideways as well as up/down.
    private func toolbarPill(container: CGSize,
                             height: CGFloat) -> some View {
        draggableChrome("toolbar", container: container) {
            HStack(spacing: GoldenSpec.headerInnerGap) {
                Button { closeBook() } label: {
                    toolbarIcon(height: height, "chevron.left")
                }
                .accessibilityLabel(onClose == nil
                    ? "Back to Quran cover"
                    : "Close the book, back to the tabs")
                Button { playOrPausePage() } label: {
                    toolbarIcon(height: height, audio.isPlaying
                                ? "pause.fill" : "play.fill")
                }
                .accessibilityLabel(audio.isPlaying
                    ? "Pause recitation"
                    : "Play recitation from this page")
                Button { showTranslation = true } label: {
                    toolbarIcon(height: height, "text.book.closed")
                }
                .accessibilityLabel("Translation of this page")
                Button { cycleFontZoom() } label: {
                    HStack(spacing: 1) {
                        toolbarIcon(height: height, "textformat.size")
                        Text(fontZoomStep == 0 ? "" : "\(fontZoomStep)")
                            .font(.system(size: min(10, max(7.5, height * 0.42)), weight: .bold))
                    }
                }
                .accessibilityLabel(
                    "One-touch font zoom, step \(fontZoomStep) of 2. Tap to enlarge the page and text.")
                NavigationLink {
                    ReaderView(surah: surahNumber)
                } label: {
                    toolbarIcon(height: height, "ellipsis.circle")
                }
                .accessibilityLabel(
                    "Reader tools: flowing, memorise, notes")
                if let onShowHub {
                    Button { onShowHub() } label: {
                        toolbarIcon(height: height, "books.vertical")
                    }
                    .accessibilityLabel(
                        "Quran copies, Continue reading and settings")
                }
                Button { showExplore = true } label: {
                    toolbarIcon(height: height, "safari")
                }
                .accessibilityLabel(
                    "Explore Mode: index, bookmarks, search and tools")
                Button { showViewMenu = true } label: {
                    toolbarIcon(height: height, "rectangle.split.2x1")
                }
                .accessibilityLabel(
                    "View menu: bookmarks, pages, vertical scrolling, zoom")
            }
            .foregroundColor(t.primaryColor)
            .padding(.horizontal, 6)
            .frame(height: height)
            .background(t.cardColor.opacity(0.92))
            .clipShape(Capsule())
            .shadow(color: .black.opacity(0.16), radius: 18, y: 6)
            .contentShape(Capsule())
        }
    }

    /// Follow-along controls (iMuslim360 pattern): previous /
    /// next ayah, repeat-each, highlight on/off and stop, with
    /// the recited ayah named. Shown only while recitation is
    /// loaded, merged beside the toolbar pill in the same
    /// bottom row (never a stacked row of its own), so the
    /// page stays clean and uncovered otherwise.
    private func followAlongPill(height: CGFloat) -> some View {
        HStack(spacing: GoldenSpec.headerInnerGap) {
            Text(audio.currentAyahReference ?? audio.currentReference)
                .font(.system(size: min(11, max(7.5, height * 0.5)),
                              weight: .bold))
                .monospacedDigit()
                .lineLimit(1)
                .minimumScaleFactor(0.7)
                .padding(.horizontal, 4)
            Button { audio.previous() } label: {
                toolbarIcon(height: height, "backward.end.fill")
            }
            .disabled(!audio.hasPrevious)
            .accessibilityLabel("Previous ayah")
            Button { playOrPausePage() } label: {
                toolbarIcon(height: height, audio.isPlaying ? "pause.fill" : "play.fill")
            }
            .accessibilityLabel(audio.isPlaying
                ? "Pause recitation" : "Resume recitation")
            Button { audio.next() } label: {
                toolbarIcon(height: height, "forward.end.fill")
            }
            .disabled(!audio.hasNext)
            .accessibilityLabel("Next ayah")
            Button {
                followRepeat = followRepeat >= 3 ? 1 : followRepeat + 1
                audio.repeatEach = followRepeat
                scheduleAutoHide()
            } label: {
                HStack(spacing: 1) {
                    toolbarIcon(height: height, "repeat")
                    Text("×\(followRepeat)")
                        .font(.system(size: min(10, max(7.5, height * 0.46)), weight: .bold))
                }
            }
            .accessibilityLabel(
                "Repeat each ayah \(followRepeat) times. Tap to change.")
            Button {
                followHighlight.toggle()
                scheduleAutoHide()
            } label: {
                toolbarIcon(height: height, followHighlight
                            ? "highlighter" : "highlighter")
                    .opacity(followHighlight ? 1 : 0.4)
            }
            .accessibilityLabel(followHighlight
                ? "Follow-along highlight on. Tap to turn off."
                : "Follow-along highlight off. Tap to turn on.")
            Button { audio.stop() } label: {
                toolbarIcon(height: height, "stop.fill")
            }
            .accessibilityLabel("Stop recitation")
        }
        .foregroundColor(t.primaryColor)
        .padding(.horizontal, 6)
        .frame(height: height)
        .background(t.cardColor.opacity(0.92))
        .clipShape(Capsule())
        .shadow(color: .black.opacity(0.16), radius: 18, y: 6)
        .contentShape(Capsule())
    }

    /// One tap enlarges page + text; third tap returns to full
    /// page. The printed leaf zooms (pan while zoomed, curl
    /// locked) and the fallback/sheet font follows the step.
    private func cycleFontZoom() {
        scheduleAutoHide()
        fontZoomStep = (fontZoomStep + 1) % Self.fontZoomScales.count
        store.readerFontSize = Self.fontZoomSizes[fontZoomStep]
        zoomRequestToken += 1
    }

    /// Foot row, always in the hierarchy: the page-number
    /// pill on the outer corner of the spread (bottom-right
    /// on odd pages, bottom-left on even) is ALWAYS visible
    /// — auto-hide is cancelled for the page number only.
    /// The labelled exit ("Tabs"/"Back") pill centred in the
    /// same row is ordinary chrome: it follows `chrome`
    /// (always visible by default; only if auto-hide is
    /// enabled in Settings is it hidden on entry, shown by
    /// centre tap / edge swipe, and hidden after the
    /// delay). All three pills are
    /// long-press-draggable and remember their place; a
    /// remembered page-number place wins over the odd/even
    /// corner, which is only the never-moved default.
    private func footRow(container: CGSize,
                         height: CGFloat) -> some View {
        ZStack {
            // Extreme bottom corners of the bottom band (the
            // overlay's 14pt side margin, 1pt above the
            // safe-area bottom): page number on the outer
            // corner, separate hizb pill opposite it. Only the
            // page number is always shown; hizb follows
            // auto-hide.
            HStack {
                if page % 2 == 0 {
                    draggableChrome("pageNumber", container: container,
                                    onTap: toggleChrome) { pageNumberPill(height: height) }
                } else if chrome {
                    draggableChrome("hizb", container: container,
                                    onTap: toggleChrome) { hizbPill(height: height) }
                        .transition(.opacity)
                }
                Spacer()
                if page % 2 == 1 {
                    draggableChrome("pageNumber", container: container,
                                    onTap: toggleChrome) { pageNumberPill(height: height) }
                } else if chrome {
                    draggableChrome("hizb", container: container,
                                    onTap: toggleChrome) { hizbPill(height: height) }
                        .transition(.opacity)
                }
            }
            if chrome {
                draggableChrome("exit", container: container) { exitPill(height: height) }
                    .transition(.opacity)
                    // Touches on the exit pill are interaction,
                    // like the other bars (button still fires).
                    .simultaneousGesture(TapGesture().onEnded {
                        scheduleAutoHide()
                    })
            }
        }
    }

    private func exitPill(height: CGFloat) -> some View {
        Button { closeBook() } label: {
            HStack(spacing: 3) {
                Image(systemName: "chevron.left")
                    .font(.system(size: min(11, max(7.5, height * 0.48)),
                                  weight: .bold))
                Text(onClose == nil ? "Back" : "Tabs")
                    .font(.system(size: min(12, max(8, height * 0.52)),
                                  weight: .bold))
                    .lineLimit(1)
            }
            .foregroundColor(Color(hex: GoldenSpec.pillInk))
            .padding(.horizontal, 9)
            .frame(height: height)
            .background(pillGround)
            .clipShape(Capsule())
            .shadow(color: .black.opacity(0.10), radius: 8, y: 2)
            .contentShape(Capsule())
        }
        .frame(height: height)
        .accessibilityLabel(onClose == nil
            ? "Close the book, back"
            : "Close the book, back to the tabs")
    }

    /// Diamond · bordered page number · diamond, beige pill
    /// filling the footer row height (18 on a tall phone).
    /// Page number only; hizb is its own auto-hiding pill.
    /// Always visible: never gated on `chrome`. It takes
    /// touches now (long-press-drag to move it, tap toggles
    /// the bars), so a tap exactly on the pill no longer
    /// falls through to the page turn / ayah underneath —
    /// everywhere else on the page is unchanged.
    private func pageNumberPill(height: CGFloat) -> some View {
        HStack(spacing: 6) {
            footDiamond
            Text("\(page)")
                .font(.system(size: min(12, max(8, height * 0.54)),
                              weight: .bold))
                .monospacedDigit()
                .lineLimit(1)
                .foregroundColor(Color(hex: GoldenSpec.pillInk))
                .padding(.horizontal, 8)
                .padding(.vertical, 1)
                .overlay(RoundedRectangle(cornerRadius: 8)
                    .stroke(Color(hex: "#C29A3B"), lineWidth: 1.2))
            footDiamond
        }
        .padding(.horizontal, 8)
        .frame(height: height)
        .background(pillGround)
        .clipShape(Capsule())
        .shadow(color: .black.opacity(0.10), radius: 8, y: 2)
        .contentShape(Capsule())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(
            "Page \(page) of 604")
    }

    /// Hizb info, separate from the page number: ordinary
    /// chrome, auto-hides with the other bars, and
    /// long-press-draggable like them (tap toggles the bars).
    private func hizbPill(height: CGFloat) -> some View {
        Text("Quarter \((hizbQuarter - 1) % 4 + 1) of Hizb \((hizbQuarter - 1) / 4 + 1)")
            .font(.system(size: min(11, max(7.5, height * 0.48)),
                          weight: .bold))
            .lineLimit(1)
            .minimumScaleFactor(0.8)
            .foregroundColor(Color(hex: GoldenSpec.pillInk))
            .padding(.horizontal, 9)
            .frame(height: height)
            .background(pillGround)
            .clipShape(Capsule())
            .shadow(color: .black.opacity(0.10), radius: 8, y: 2)
            .contentShape(Capsule())
            .frame(height: height)
            .accessibilityLabel(
                "Quarter \((hizbQuarter - 1) % 4 + 1) of hizb \((hizbQuarter - 1) / 4 + 1)")
    }

    private var footDiamond: some View {
        Rectangle()
            .stroke(Color(hex: "#C29A3B"), lineWidth: 1.2)
            .frame(width: 6, height: 6)
            .rotationEffect(.degrees(45))
            .accessibilityHidden(true)
    }

    /// Icon in the merged toolbar/follow row of the given
    /// height. The 44/56 band rule caps the row at 21pt, so
    /// a 44pt-tall target cannot exist here without covering
    /// the ink; instead each button takes the FULL row
    /// height and a 28pt width (was a 15x15pt target 2pt
    /// from its neighbour — pitch 17pt, now 28+8=36pt).
    /// Glyph size is unchanged.
    private func toolbarIcon(height: CGFloat,
                             _ name: String) -> some View {
        let glyph = min(18, max(10, height - 6))
        return Image(systemName: name)
            .font(.system(size: min(13, glyph * 0.66),
                          weight: .semibold))
            .frame(width: 28, height: height)
            .contentShape(Rectangle())
    }

    // MARK: Actions & loading

    // MARK: Auto-hide header/footer bars

    /// True while a sheet is over the reader or a bar is
    /// being long-press-dragged: the countdown is paused,
    /// never firing behind the ayah menu / index /
    /// translation sheet or mid-drag.
    private var autoHidePaused: Bool {
        selectedAyah != nil || showIndex || showTranslation
            || draggingChromeID != nil
    }

    private func setChrome(_ visible: Bool) {
        let animation: Animation? = reduceMotion
            ? nil : .easeInOut(duration: 0.28)
        withAnimation(animation) { chrome = visible }
    }

    /// Centre tap: show the bars (and start the countdown) or
    /// hide them now. With auto-hide off the bars are always
    /// visible, so the tap only ever confirms them.
    private func toggleChrome() {
        if !autoHideBars {
            cancelAutoHide()
            setChrome(true)
        } else if chrome {
            cancelAutoHide()
            setChrome(false)
        } else {
            setChrome(true)
            scheduleAutoHide()
        }
    }

    /// Swipe in from the top/bottom edge: bring the bars back
    /// (works while zoomed too, where centre taps belong to
    /// the page) and restart the countdown.
    private func showChromeFromEdge() {
        guard leaf.mushafPage != nil else { return }
        setChrome(true)
        scheduleAutoHide()
    }

    private func cancelAutoHide() {
        autoHideTask?.cancel()
        autoHideTask = nil
    }

    /// (Re)start the countdown. Called on every interaction —
    /// page turn, bar buttons, zoom lock change, sheet close,
    /// settings change — so the bars only hide after a full
    /// quiet delay. No-ops when auto-hide is off, the bars are
    /// already hidden, a sheet pauses it, the open side is not
    /// a Mushaf page, or VoiceOver is running (controls must
    /// not vanish under assistive focus).
    private func scheduleAutoHide() {
        cancelAutoHide()
        guard autoHideBars, chrome, !autoHidePaused,
              leaf.mushafPage != nil else { return }
        #if canImport(UIKit)
        guard !UIAccessibility.isVoiceOverRunning else { return }
        #endif
        let delay = UInt64(min(max(autoHideDelaySec, 1), 60))
        autoHideTask = Task { @MainActor in
            try? await Task.sleep(nanoseconds: delay * 1_000_000_000)
            guard !Task.isCancelled, autoHideBars, chrome,
                  !autoHidePaused, leaf.mushafPage != nil else { return }
            #if canImport(UIKit)
            guard !UIAccessibility.isVoiceOverRunning else { return }
            #endif
            setChrome(false)
        }
    }

    private func persistPosition() {
        store.lastMushafPage = page
        store.editionPositions[store.preferredEditionID] = page
        // Surah of the page actually open: loaded data for this
        // page, else the catalogue division — never a previous
        // page's surah left in `current` during a jump.
        store.lastSurah = (current?.number == page ? current?.surahNumber : nil)
            ?? SurahCatalog.all.last { $0.startPage <= page }?.number
            ?? surahNumber
        // Quran Tayiba reading progress: per-day page log +
        // recently-read history, on-device.
        TayibaReadingLog.record(page: page, surah: store.lastSurah)
    }

    private func playOrPausePage() {
        scheduleAutoHide()  // interaction resets the timer
        if audio.isPlaying { audio.toggle(); return }
        // Paused/finished follow-along resumes in place; a fresh
        // play queues the whole page ayah by ayah so the
        // highlight can follow the recitation across it.
        if audio.isFollowAlong, audio.toggle() { return }
        guard let ayahs = current?.ayahs, !ayahs.isEmpty else { return }
        audio.playQueue(
            ayahs.map {
                AudioPlayer.QueueItem(
                    urlString: $0.audioURL, ayahReference: $0.reference,
                    label: "\($0.surahEnglishName) \($0.reference)")
            },
            repeatEach: followRepeat)
    }

    private func retry(_ candidate: Int) {
        Task { await ensurePage(candidate, force: true) }
    }

    /// Load the visible page first, then its neighbours so the
    /// curl reveals text, not a spinner; the service also warms
    /// ±2 in the background cache.
    private func loadAroundCurrentPage() async {
        TayibaMushafPageStore.shared.prefetch(around: page)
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
            // Fast turn cancelled this load; the page is not
            // failed and will load when it is shown again.
        } catch {
            if !Task.isCancelled { failedPages.insert(target) }
        }
        loadingPages.remove(target)
    }
}

// MARK: - Draggable reader chrome (long-press to move, remembered)

/// Persisted places for the reader's header/footer elements,
/// one key per element: `ag.chromePos.<id>` holding the
/// element centre as "x,y" fractions of the safe-area
/// container, so a place survives rotation and screen-size
/// change. No key = never moved = the default row/corner.
/// Settings → Reading clears every key ("Reset bar
/// positions"); the reader's `@AppStorage` in DraggableChrome
/// then falls back to the defaults.
enum ChromePositionKey {
    static let ids = ["header", "khatmah", "hizb", "exit",
                      "toolbar", "pageNumber"]
    static func key(for id: String) -> String { "ag.chromePos.\(id)" }
    static func resetAll() {
        for id in ids {
            UserDefaults.standard.removeObject(forKey: key(for: id))
        }
    }
}

/// Default (un-offset) frame of one draggable element in the
/// chrome overlay's named coordinate space. A PreferenceKey
/// is the iOS 16 route (no `onGeometryChange` at this
/// deployment target); each DraggableChrome listens only to
/// its own subtree, so sibling elements never cross-report.
private struct ChromeFramePreferenceKey: PreferenceKey {
    static var defaultValue: CGRect = .zero
    static func reduce(value: inout CGRect, nextValue: () -> CGRect) {
        let next = nextValue()
        if next != .zero { value = next }
    }
}

/// Long-press (0.45s) lifts a chrome element — scale, shadow,
/// gold stroke, light haptic — then dragging moves it; on
/// release it clamps fully inside the safe area (4pt margin),
/// snaps to its default row/column, the container centre or
/// an edge when within ~14pt, and remembers the place.
///
/// How it stays out of the page's way:
/// - The element keeps its normal layout slot; only a visual
///   `.offset` moves it, so defaults and neighbours are
///   untouched and the measured default frame stays stable
///   (offset/scale do not change layout geometry).
/// - The sequenced long-press→drag is a high-priority
///   gesture: a quick tap fails the long press and the
///   element's own buttons (or `onTap` for button-less
///   pills) fire as before; once the long press lands, the
///   buttons lose the touch, and hit testing stays off until
///   a beat after release so no button fires on drop.
/// - The touch starts on the pill, in the overlay above the
///   book, so the page-curl pan, tap zones, zoom and ayah
///   taps underneath never receive it.
/// - `onDragStateChanged` pauses the auto-hide countdown
///   for the whole drag (see `chromeDragChanged`).
private struct DraggableChrome: ViewModifier {
    /// Named space on the chrome overlay: the safe-area frame.
    static let coordinateSpaceName = "ag.chrome"
    private static let margin: CGFloat = 4
    private static let snapDistance: CGFloat = 14

    let id: String
    let containerSize: CGSize
    /// Plain-tap action for button-less pills (page number,
    /// hizb, khatmah/clock); nil where the element's own
    /// buttons own the tap.
    let onTap: (() -> Void)?
    /// Reports the measured default frame so the reader can
    /// cache it across auto-hide/parity recreation (see
    /// `chromeDefaultFrames`).
    let onFrameMeasured: (CGRect) -> Void
    let onDragStateChanged: (String, Bool) -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @AppStorage private var storedPosition: String
    /// Layout frame before any offset, in the named space
    /// (seeded from the reader's cache, then measured live).
    @State private var defaultFrame: CGRect
    @State private var dragTranslation: CGSize = .zero
    @State private var isDragging = false
    /// Buttons/tap stay suppressed from lift until just
    /// after release, so dropping never fires the element.
    @State private var suppressTap = false

    init(id: String, containerSize: CGSize,
         onTap: (() -> Void)? = nil,
         initialFrame: CGRect = .zero,
         onFrameMeasured: @escaping (CGRect) -> Void = { _ in },
         onDragStateChanged: @escaping (String, Bool) -> Void) {
        self.id = id
        self.containerSize = containerSize
        self.onTap = onTap
        self.onFrameMeasured = onFrameMeasured
        self.onDragStateChanged = onDragStateChanged
        _storedPosition = AppStorage(
            wrappedValue: "", ChromePositionKey.key(for: id))
        _defaultFrame = State(initialValue: initialFrame)
    }

    /// Remembered centre as container fractions, if moved.
    private var storedCentreFraction: CGPoint? {
        let parts = storedPosition.split(separator: ",")
        guard parts.count == 2,
              let x = Double(parts[0]), let y = Double(parts[1]),
              x.isFinite, y.isFinite else { return nil }
        return CGPoint(x: CGFloat(x), y: CGFloat(y))
    }

    /// Offset from the default slot to the remembered place.
    /// Absolute (not a delta from the default), so the page
    /// number stays where it was put on odd and even pages
    /// alike; zero until the element is first moved.
    private var baseOffset: CGSize {
        guard defaultFrame != .zero,
              containerSize.width > 0, containerSize.height > 0,
              let fraction = storedCentreFraction else { return .zero }
        return clamped(CGSize(
            width: fraction.x * containerSize.width - defaultFrame.midX,
            height: fraction.y * containerSize.height - defaultFrame.midY))
    }

    private var visualOffset: CGSize {
        clamped(CGSize(width: baseOffset.width + dragTranslation.width,
                       height: baseOffset.height + dragTranslation.height))
    }

    /// Keep the element fully inside the container, 4pt
    /// margin; an element wider/taller than the container
    /// (the full-width header row) centres on that axis.
    private func clamped(_ offset: CGSize) -> CGSize {
        guard defaultFrame != .zero,
              containerSize.width > 0, containerSize.height > 0
        else { return offset }
        return CGSize(
            width: clampAxis(offset.width, frameMin: defaultFrame.minX,
                             frameLength: defaultFrame.width,
                             containerLength: containerSize.width),
            height: clampAxis(offset.height, frameMin: defaultFrame.minY,
                              frameLength: defaultFrame.height,
                              containerLength: containerSize.height))
    }

    private func clampAxis(_ offset: CGFloat, frameMin: CGFloat,
                           frameLength: CGFloat,
                           containerLength: CGFloat) -> CGFloat {
        let low = Self.margin - frameMin
        let high = containerLength - Self.margin - frameMin - frameLength
        if low > high {
            return (containerLength - frameLength) / 2 - frameMin
        }
        return min(max(offset, low), high)
    }

    /// Snap the dropped centre to the default row/column,
    /// the container centre or an edge, nearest within ~14pt
    /// per axis; then clamp again.
    private func snapped(_ offset: CGSize) -> CGSize {
        guard defaultFrame != .zero,
              containerSize.width > 0, containerSize.height > 0
        else { return offset }
        let centre = CGPoint(x: defaultFrame.midX + offset.width,
                             y: defaultFrame.midY + offset.height)
        let x = snapAxis(centre.x, candidates: [
            defaultFrame.midX, containerSize.width / 2,
            Self.margin + defaultFrame.width / 2,
            containerSize.width - Self.margin - defaultFrame.width / 2])
        let y = snapAxis(centre.y, candidates: [
            defaultFrame.midY, containerSize.height / 2,
            Self.margin + defaultFrame.height / 2,
            containerSize.height - Self.margin - defaultFrame.height / 2])
        return clamped(CGSize(width: x - defaultFrame.midX,
                              height: y - defaultFrame.midY))
    }

    private func snapAxis(_ value: CGFloat,
                          candidates: [CGFloat]) -> CGFloat {
        var best = value
        var bestDistance = CGFloat.greatestFiniteMagnitude
        for candidate in candidates {
            let distance = abs(candidate - value)
            if distance <= Self.snapDistance, distance < bestDistance {
                best = candidate
                bestDistance = distance
            }
        }
        return best
    }

    func body(content: Content) -> some View {
        content
            .allowsHitTesting(!isDragging && !suppressTap)
            .background(GeometryReader { proxy in
                Color.clear.preference(
                    key: ChromeFramePreferenceKey.self,
                    value: proxy.frame(
                        in: .named(Self.coordinateSpaceName)))
            })
            .onPreferenceChange(ChromeFramePreferenceKey.self) { frame in
                guard frame != .zero else { return }
                if abs(frame.minX - defaultFrame.minX) > 0.5
                    || abs(frame.minY - defaultFrame.minY) > 0.5
                    || abs(frame.width - defaultFrame.width) > 0.5
                    || abs(frame.height - defaultFrame.height) > 0.5 {
                    defaultFrame = frame
                    onFrameMeasured(frame)
                }
            }
            .overlay {
                if isDragging {
                    RoundedRectangle(cornerRadius: 20)
                        .stroke(Color(hex: "#C29A3B"), lineWidth: 1.6)
                        .padding(-3)
                }
            }
            .scaleEffect(isDragging && !reduceMotion ? 1.04 : 1)
            .shadow(color: .black.opacity(isDragging ? 0.28 : 0),
                    radius: isDragging ? 16 : 0,
                    y: isDragging ? 6 : 0)
            .offset(visualOffset)
            .zIndex(isDragging ? 10 : 0)
            .animation(reduceMotion ? nil
                       : .easeInOut(duration: 0.18), value: isDragging)
            .highPriorityGesture(
                LongPressGesture(minimumDuration: 0.45,
                                 maximumDistance: 12)
                    .sequenced(before: DragGesture(
                        minimumDistance: 0,
                        coordinateSpace: .named(Self.coordinateSpaceName)))
                    .onChanged { value in
                        switch value {
                        case .first(_):
                            activateDrag()
                        case .second(_, let drag):
                            activateDrag()
                            if let drag {
                                dragTranslation = drag.translation
                            }
                        }
                    }
                    .onEnded { value in
                        switch value {
                        case .first(_):
                            finishDrag(translation: .zero)
                        case .second(_, let drag):
                            finishDrag(translation: drag?.translation
                                       ?? dragTranslation)
                        }
                    })
            .simultaneousGesture(TapGesture().onEnded {
                if !isDragging, !suppressTap { onTap?() }
            })
            .accessibilityHint(
                "Long-press and drag to move. Its position is remembered.")
            .onDisappear {
                if isDragging {
                    isDragging = false
                    dragTranslation = .zero
                    suppressTap = false
                    onDragStateChanged(id, false)
                }
            }
    }

    private func activateDrag() {
        guard !isDragging else { return }
        isDragging = true
        suppressTap = true
        #if canImport(UIKit)
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        #endif
        onDragStateChanged(id, true)
    }

    private func finishDrag(translation: CGSize) {
        guard isDragging else { return }
        // A lift-and-release without moving keeps whatever
        // place (or default) the element already had.
        let moved = hypot(translation.width, translation.height) > 2
        let finalOffset = snapped(clamped(CGSize(
            width: baseOffset.width + translation.width,
            height: baseOffset.height + translation.height)))
        withAnimation(reduceMotion ? nil
                      : .easeInOut(duration: 0.18)) {
            if moved, defaultFrame != .zero,
               containerSize.width > 0, containerSize.height > 0 {
                let centre = CGPoint(
                    x: defaultFrame.midX + finalOffset.width,
                    y: defaultFrame.midY + finalOffset.height)
                storedPosition = String(
                    format: "%.5f,%.5f",
                    Double(centre.x / containerSize.width),
                    Double(centre.y / containerSize.height))
            }
            dragTranslation = .zero
            isDragging = false
        }
        onDragStateChanged(id, false)
        // Suppression outlives the release by a beat so the
        // drop itself can never land as a button/tap action.
        Task { @MainActor in
            try? await Task.sleep(nanoseconds: 350_000_000)
            suppressTap = false
        }
    }
}

// MARK: - Book furniture (gutter, page-edge stack, ribbon)

/// The physical book over the cream page, drawn in SwiftUI and
/// never hit-tested: gutter shadow falling from the RIGHT spine,
/// the unread page-edge stack on the LEFT fore-edge (thick at
/// Al-Fatihah, thinning to a hairline at page 604, with the read
/// stack gathering behind the gutter), and the ribbon marker
/// hanging from the top of the spine — longer and brighter on a
/// bookmarked page.
private struct BookPageEdges: View {
    @Environment(\.agTokens) private var t
    /// 0 at the title page, 1 at the end page.
    let progress: Double
    let bookmarked: Bool

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .topLeading) {
                foreEdgeStack(height: geo.size.height)
                gutter(height: geo.size.height, width: geo.size.width)
                ribbon(width: geo.size.width)
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    /// Layered page edges on the left: a cream stack whose width
    /// is the unread remainder of the book, ruled with hairlines.
    private func foreEdgeStack(height: CGFloat) -> some View {
        let stackWidth = 2.5 + 9.5 * (1 - progress)
        return ZStack(alignment: .leading) {
            Rectangle()
                .fill(LinearGradient(
                    colors: [t.mushafBorderColor, t.mushafPageColor],
                    startPoint: .leading, endPoint: .trailing))
                .frame(width: stackWidth, height: height)
            ForEach(0..<5, id: \.self) { line in
                Rectangle()
                    .fill(t.primaryColor.opacity(0.16))
                    .frame(width: 0.7, height: height)
                    .offset(x: stackWidth * CGFloat(line + 1) / 6)
            }
            Rectangle()
                .fill(.black.opacity(0.10))
                .frame(width: 1, height: height)
                .offset(x: stackWidth)
        }
    }

    /// Gutter: the page curving down into the right spine, with
    /// the read stack gathering behind it as the book progresses.
    private func gutter(height: CGFloat, width: CGFloat) -> some View {
        let readWidth = 1.5 + 5.5 * progress
        return HStack(spacing: 0) {
            Spacer()
            LinearGradient(colors: [.clear, .black.opacity(0.13)],
                           startPoint: .leading, endPoint: .trailing)
                .frame(width: 16, height: height)
            Rectangle()
                .fill(LinearGradient(
                    colors: [t.mushafPageColor, t.mushafBorderColor],
                    startPoint: .leading, endPoint: .trailing))
                .frame(width: readWidth, height: height)
            Rectangle()
                .fill(.black.opacity(0.28))
                .frame(width: 1.5, height: height)
        }
        .frame(width: width, height: height)
    }

    /// Ribbon marker at the spine: hangs in the right margin,
    /// clear of the text block, with a swallow-tail notch.
    private func ribbon(width: CGFloat) -> some View {
        RibbonShape()
            .fill(LinearGradient(
                colors: [t.primaryColor, t.goldColor],
                startPoint: .top, endPoint: .bottom))
            .frame(width: 11, height: bookmarked ? 176 : 118)
            .opacity(bookmarked ? 0.95 : 0.55)
            .shadow(color: .black.opacity(0.18), radius: 3, x: -1, y: 2)
            .offset(x: width - 13, y: 0)
    }
}

private struct RibbonShape: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: rect.minX, y: rect.minY))
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.minY))
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
        path.addLine(to: CGPoint(x: rect.midX, y: rect.maxY - 12))
        path.addLine(to: CGPoint(x: rect.minX, y: rect.maxY))
        path.closeSubpath()
        return path
    }
}

// MARK: - Page-curl book (UIPageViewController, spine right)

#if canImport(UIKit)
/// Hosts one side of the book; `leafIndex` is its place in the
/// sequence, read back by the data source and delegate.
private final class BookLeafHostingController: UIHostingController<AnyView> {
    var leafIndex: Int
    init(rootView: AnyView, leafIndex: Int) {
        self.leafIndex = leafIndex
        super.init(rootView: rootView)
    }
    @available(*, unavailable)
    required init?(coder aDecoder: NSCoder) { fatalError("init(coder:) has not been implemented") }
}

/// `UIPageViewController` with `.pageCurl`, configured as an
/// Arabic book:
///
/// - **Spine `.max`** (right edge). `.min` binds a Latin book
///   (spine left, swipe left for next); an Arabic book is bound
///   on the right, its fore-edge on the left, and the reader
///   swipes RIGHT for the next page. With spine `.max` the
///   system's curl, pan gesture and `.forward`/`.reverse`
///   directions all mirror to that handling, and the data
///   source's `viewControllerAfter` stays the next side in
///   reading order — no mirrored-view hacks, text never flips.
/// - **Double-sided**: the reverse of the turning leaf shows the
///   next side of the book (cover→title, page→next page), as a
///   real leaf does, instead of a blank back.
/// - The controller's built-in tap-to-turn is disabled; tap
///   zones are handled here so centre taps can toggle chrome
///   and cover taps can open the book, without double turns.
/// - **Zoom lock**: while the open printed page is pinching or
///   zoomed past 1× (`zoomLocked`, reported by the leaf), the
///   curl pan and the tap-zone recognizer are disabled — a leaf
///   only turns at zoom 1, and panning a zoomed page can never
///   curl it. Disabling the pan mid-gesture also cancels a curl
///   the first pinch finger had started.
/// - **Edge swipes**: a swipe down starting at the top edge or
///   up starting at the bottom edge reports `onEdgeSwipe` (the
///   reader shows its auto-hidden header/footer bars). They
///   are vertical, simultaneous and non-cancelling, so they
///   never fight the horizontal curl, the zoom pan, or ayah
///   taps, and they stay live while zoomed — the one way to
///   summon the bars when centre taps belong to the page.
private struct BookPageCurlView: UIViewControllerRepresentable {
    @Binding var leaf: BookLeaf
    let makeLeaf: (BookLeaf) -> AnyView
    let leafBackground: (BookLeaf) -> UIColor
    let zoomLocked: Bool
    let onTapZone: (BookTapZone, CGFloat) -> Void
    let onEdgeSwipe: () -> Void
    let onLeafWillShow: (BookLeaf) -> Void
    let onLeafDidShow: (BookLeaf) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(parent: self) }

    func makeUIViewController(context: Context) -> UIPageViewController {
        let pageViewController = UIPageViewController(
            transitionStyle: .pageCurl,
            navigationOrientation: .horizontal,
            options: [.spineLocation:
                        NSNumber(value: UIPageViewController.SpineLocation.max.rawValue)])
        pageViewController.isDoubleSided = true
        pageViewController.dataSource = context.coordinator
        pageViewController.delegate = context.coordinator
        pageViewController.view.backgroundColor =
            UIColor(Color(hex: GoldenSpec.coverNavyDeep))
        context.coordinator.pageViewController = pageViewController
        context.coordinator.show(index: leaf.index, animated: false)
        // Tap zones: our own recognizer on the book, simultaneous
        // with the curl pan (a moving touch fails the tap, so
        // swipes still curl) and never cancelling touches, so
        // buttons and the ayah long-press still receive theirs.
        let tap = UITapGestureRecognizer(
            target: context.coordinator,
            action: #selector(Coordinator.handleTap(_:)))
        tap.cancelsTouchesInView = false
        tap.delaysTouchesEnded = false
        tap.delegate = context.coordinator
        pageViewController.view.addGestureRecognizer(tap)
        context.coordinator.tapZoneRecognizer = tap
        // Edge swipes that summon the auto-hidden bars. The
        // delegate only lets them receive touches that start
        // in the top/bottom edge band (see shouldReceive).
        let edgeSwipes: [(UISwipeGestureRecognizer.Direction, Bool)] =
            [(.down, true), (.up, false)]
        for (direction, isTop) in edgeSwipes {
            let swipe = UISwipeGestureRecognizer(
                target: context.coordinator,
                action: #selector(Coordinator.handleEdgeSwipe(_:)))
            swipe.direction = direction
            swipe.cancelsTouchesInView = false
            swipe.delaysTouchesEnded = false
            swipe.delegate = context.coordinator
            pageViewController.view.addGestureRecognizer(swipe)
            if isTop { context.coordinator.topEdgeSwipeRecognizer = swipe }
            else { context.coordinator.bottomEdgeSwipeRecognizer = swipe }
        }
        context.coordinator.applyZoomLock()
        return pageViewController
    }

    func updateUIViewController(_ pageViewController: UIPageViewController,
                                context: Context) {
        context.coordinator.update(parent: self)
    }

    final class Coordinator: NSObject, UIPageViewControllerDataSource,
                             UIPageViewControllerDelegate,
                             UIGestureRecognizerDelegate {
        var parent: BookPageCurlView
        weak var pageViewController: UIPageViewController?
        private var cache: [Int: BookLeafHostingController] = [:]
        /// Side currently open (or being curled to programmatically).
        private var currentIndex: Int
        private var isAnimating = false
        private var pendingIndex: Int?
        private var tapTouchBeganAt: Date?
        weak var tapZoneRecognizer: UITapGestureRecognizer?
        weak var topEdgeSwipeRecognizer: UISwipeGestureRecognizer?
        weak var bottomEdgeSwipeRecognizer: UISwipeGestureRecognizer?

        init(parent: BookPageCurlView) {
            self.parent = parent
            currentIndex = parent.leaf.index
        }

        // MARK: Leaf view controllers

        private func viewController(for index: Int) -> BookLeafHostingController {
            let leaf = BookLeaf(index: index)
            if let cached = cache[index] {
                // Refresh in place: page data, bookmarks and theme
                // tokens reach leaves already in the book.
                cached.rootView = parent.makeLeaf(leaf)
                cached.view.backgroundColor = parent.leafBackground(leaf)
                return cached
            }
            let controller = BookLeafHostingController(
                rootView: parent.makeLeaf(leaf), leafIndex: index)
            controller.view.backgroundColor = parent.leafBackground(leaf)
            cache[index] = controller
            return controller
        }

        private func pruneCache() {
            // Keep the open side and its neighbours; a reader who
            // turns the whole book must not accumulate 608 hosts.
            let visible = Set((pageViewController?.viewControllers ?? [])
                .compactMap { ($0 as? BookLeafHostingController)?.leafIndex })
            cache = cache.filter {
                abs($0.key - currentIndex) <= 3 || visible.contains($0.key)
            }
        }

        // MARK: Data source (reading order, spine right)

        func pageViewController(
            _ pageViewController: UIPageViewController,
            viewControllerBefore viewController: UIViewController
        ) -> UIViewController? {
            guard let index = (viewController as? BookLeafHostingController)?.leafIndex,
                  index > 0 else { return nil }
            return self.viewController(for: index - 1)
        }

        func pageViewController(
            _ pageViewController: UIPageViewController,
            viewControllerAfter viewController: UIViewController
        ) -> UIViewController? {
            guard let index = (viewController as? BookLeafHostingController)?.leafIndex,
                  index < BookLeaf.count - 1 else { return nil }
            return self.viewController(for: index + 1)
        }

        // MARK: Delegate

        func pageViewController(
            _ pageViewController: UIPageViewController,
            willTransitionTo pendingViewControllers: [UIViewController]
        ) {
            isAnimating = true
            applyZoomLock()
            if let index = (pendingViewControllers.first
                            as? BookLeafHostingController)?.leafIndex {
                parent.onLeafWillShow(BookLeaf(index: index))
            }
        }

        func pageViewController(
            _ pageViewController: UIPageViewController,
            didFinishAnimating finished: Bool,
            previousViewControllers: [UIViewController],
            transitionCompleted completed: Bool
        ) {
            isAnimating = false
            applyZoomLock()
            if let index = (pageViewController.viewControllers?.first
                            as? BookLeafHostingController)?.leafIndex {
                if completed {
                    currentIndex = index
                    parent.onLeafDidShow(BookLeaf(index: index))
                } else if pendingIndex == nil {
                    // Curl cancelled: the old side is still open,
                    // so page/pills revert to it (willTransition
                    // had already pointed them at the pending side).
                    currentIndex = index
                    parent.onLeafDidShow(BookLeaf(index: index))
                }
            }
            pruneCache()
            applyPendingIfNeeded()
        }

        // MARK: Programmatic turns (tap zones, index, cover tap)

        func update(parent: BookPageCurlView) {
            self.parent = parent
            applyZoomLock()
            // Loaded page data / theme changes reach open leaves.
            for (index, controller) in cache {
                controller.rootView = parent.makeLeaf(BookLeaf(index: index))
            }
            let target = parent.leaf.index
            guard target != currentIndex else { return }
            if isAnimating {
                pendingIndex = target
            } else {
                show(index: target, animated: true)
            }
        }

        func show(index: Int, animated: Bool) {
            guard let pageViewController else { return }
            let direction: UIPageViewController.NavigationDirection =
                index >= currentIndex ? .forward : .reverse
            currentIndex = index
            isAnimating = animated
            pageViewController.setViewControllers(
                [viewController(for: index)],
                direction: direction, animated: animated
            ) { [weak self] _ in
                guard let self else { return }
                self.isAnimating = false
                self.pruneCache()
                self.applyPendingIfNeeded()
            }
            if !animated { isAnimating = false }
        }

        private func applyPendingIfNeeded() {
            guard let pending = pendingIndex, pending != currentIndex else {
                pendingIndex = nil
                return
            }
            pendingIndex = nil
            show(index: pending, animated: true)
            parent.onLeafDidShow(BookLeaf(index: pending))
        }

        // MARK: Tap zones

        /// The controller's own tap-to-turn would double-turn
        /// against our zones, so it stays disabled always. Its
        /// pan (the curl swipe) and our tap zones live only at
        /// zoom 1: while the leaf is pinching/zoomed both are
        /// disabled, and disabling the pan mid-gesture cancels
        /// any curl the first pinch finger had started.
        /// Re-applied on every update and transition, as the
        /// controller may re-add or re-enable its recognizers.
        func applyZoomLock() {
            for recognizer in pageViewController?.gestureRecognizers ?? [] {
                recognizer.isEnabled =
                    !(recognizer is UITapGestureRecognizer)
                    && !parent.zoomLocked
            }
            tapZoneRecognizer?.isEnabled = !parent.zoomLocked
            // Edge swipes stay enabled at any zoom: summoning
            // the bars must work on a zoomed page too.
        }

        @objc func handleEdgeSwipe(_ recognizer: UISwipeGestureRecognizer) {
            parent.onEdgeSwipe()
        }

        @objc func handleTap(_ recognizer: UITapGestureRecognizer) {
            // Zoomed: taps are the page's (ayah, pan, double-tap
            // zoom), never a turn. The reader re-checks this
            // before its delayed tap-zone action as well.
            guard !parent.zoomLocked else { return }
            // A long-press on an ayah must not also land as a tap
            // zone when the finger lifts.
            if let began = tapTouchBeganAt,
               Date().timeIntervalSince(began) > 0.4 { return }
            guard let view = recognizer.view, view.bounds.width > 0 else { return }
            let point = recognizer.location(in: view)
            let x = point.x / view.bounds.width
            let y = view.bounds.height > 0
                ? point.y / view.bounds.height : 0.5
            parent.onTapZone(x < 0.22 ? .left : (x > 0.78 ? .right : .centre), y)
        }

        func gestureRecognizer(
            _ gestureRecognizer: UIGestureRecognizer,
            shouldReceive touch: UITouch
        ) -> Bool {
            // Edge swipes only receive touches starting in
            // their edge band, so an ordinary vertical pan or
            // scroll mid-page never summons the bars. They are
            // exempt from the zoom lock (see applyZoomLock).
            if gestureRecognizer === topEdgeSwipeRecognizer
                || gestureRecognizer === bottomEdgeSwipeRecognizer {
                guard let view = gestureRecognizer.view,
                      view.bounds.height > 0 else { return false }
                let y = touch.location(in: view).y
                let band: CGFloat = 56
                return gestureRecognizer === topEdgeSwipeRecognizer
                    ? y <= band
                    : y >= view.bounds.height - band
            }
            // The tap-zone recognizer is disabled while zoomed;
            // this covers a touch already in flight when the
            // zoom lock landed.
            guard !parent.zoomLocked else { return false }
            tapTouchBeganAt = Date()
            return true
        }

        func gestureRecognizer(
            _ gestureRecognizer: UIGestureRecognizer,
            shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer
        ) -> Bool { true }
    }
}
#endif

// MARK: - One cream Mushaf page

/// A single page of the Mushaf text fallback: ~8pt margins
/// inside its frame — the page box between the header/footer
/// bands on pages 3-604, the full leaf on pages 1-2 — then
/// the text block sized so fifteen lines fill that frame,
/// scaled down as far as the frame demands so it never
/// spills into the bands. Where a surah opens on the page,
/// its ornate header
/// band and the Basmala sit above its first ayah, as printed.
/// Single taps belong to the book (tap zones turn pages / toggle
/// chrome, handled by `BookPageCurlView`); long-pressing an ayah
/// (text or its circled marker) opens that ayah's menu sheet.
private struct MushafPageContentView: View {
    @Environment(\.agTokens) private var t
    let pageNumber: Int
    let data: QuranService.MushafPage?
    let failed: Bool
    /// Settings → Appearance customisation, passed in (leaf hosts
    /// do not inherit the reader's environment objects reliably).
    let readerFontSize: Double
    let pageColor: Color
    let pageTextColor: Color
    let onLongPressAyah: (QuranService.MushafPageAyah) -> Void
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
            // Fifteen lines filling the frame (the page box
            // between the bands on pages 3-604): the font is
            // derived from the height actually available, so
            // the block fits between the bands and never
            // scrolls. Ornate band + Basmala above a surah
            // opening take a proportional allowance (148pt on
            // a full-height leaf, less in the shorter box).
            let headerAllowance: CGFloat = segments.contains(where: \.opensSurah)
                ? min(148, geo.size.height * 0.24) : 0
            let textHeight = geo.size.height - 8 - headerAllowance
            // Fifteen lines fill the page (page-8 reference: very
            // large, thin-stroked KFGQPC, elongated justified
            // joins). Fitted size = line pitch / 1.80em; the
            // Settings font size (22–40, default 30) scales it,
            // clamped so the block stays on the page.
            let fitSize = textHeight / 15 / 1.80
            let userScale = min(1.12, max(0.78, CGFloat(readerFontSize) / 30))
            // Floor 12, not 16: in the page box a surah-opening
            // page's fitted size is ~13-15, and a 16 floor
            // would spill the block into the footer band.
            let fontSize = min(36, max(12, fitSize * userScale))
            // Al-Fatihah (page 1) is the Mushaf's opening page, not a
            // 15-line body page: seven short ayahs set larger inside
            // an ornate frame, centred on the page (QA 2026-12-15 —
            // it previously sat in the top 40% over blank cream).
            let isOpeningPage = pageNumber == 1
                && segments.first?.surahNumber == 1
                && (segments.first?.opensSurah ?? false)
            let openingFontSize = min(34, max(20,
                (geo.size.height - 220) / 13 * userScale))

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
                                textColor: pageTextColor,
                                onLongPressAyah: onLongPressAyah)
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
            .padding(.horizontal, isOpeningPage ? 10 : 8)
            .padding(.top, 4)
            .padding(.bottom, 4)
            .frame(width: geo.size.width, height: geo.size.height,
                   alignment: .top)
            // Guard: the fitted block should never reach the
            // bands; if an estimate is off, clip at the frame
            // rather than overlap the header/footer.
            .clipped()
            // No tap gesture here: single taps are the book's tap
            // zones (turn / chrome), recognised on the page-curl
            // controller above this page.
            .background(pageColor)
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
                    textColor: pageTextColor,
                    onLongPressAyah: onLongPressAyah)
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 22)
            .frame(maxWidth: .infinity)
            .background(
                LinearGradient(
                    colors: [t.goldColor.opacity(0.10),
                             pageColor,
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
    /// and long-press target, and excluded from the flowing text by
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
        if segment.surahNumber == 1, let first {
            JustifiedAyahTextView(
                ayahs: [first],
                fontSize: fontSize + 2,
                centered: true,
                textColor: pageTextColor,
                onLongPressAyah: onLongPressAyah)
        } else if segment.surahNumber != 9 {
            Text("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ")
                // KFGQPC Uthmanic Hafs, same face as the page text
                // (bundled; system Arabic is the fallback only).
                .font(GoldenType.quran(size: Double(fontSize)))
                .foregroundColor(pageTextColor)
                .multilineTextAlignment(.center)
                .frame(maxWidth: .infinity, alignment: .center)
                .environment(\.layoutDirection, .rightToLeft)
                .accessibilityLabel("Bismillah ar-Rahman ar-Rahim")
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
    /// marker alike) so a long-press anywhere on the ayah finds it.
    static let agAyahNumber = NSAttributedString.Key("ag.ayahNumber")
}

/// The 15-line block. SwiftUI Text cannot justify, so the page is
/// a non-editable UITextView: one shaped Arabic string per surah
/// segment (never per-letter spans, never letter-spacing — audit
/// P0), justified paragraph style, right-to-left base direction,
/// and a drawn circled marker after each ayah. KFGQPC Uthmanic Hafs is bundled; system Arabic is fallback only.
/// Single taps belong to the book's tap zones; the ayah menu is
/// on long-press (text or marker), with a haptic on landing.
private struct JustifiedAyahTextView: UIViewRepresentable {
    let ayahs: [QuranService.MushafPageAyah]
    let fontSize: CGFloat
    let centered: Bool
    let textColor: Color
    let onLongPressAyah: (QuranService.MushafPageAyah) -> Void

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
        let longPress = UILongPressGestureRecognizer(
            target: context.coordinator,
            action: #selector(Coordinator.handleLongPress(_:)))
        longPress.minimumPressDuration = 0.45
        longPress.cancelsTouchesInView = false
        view.addGestureRecognizer(longPress)
        context.coordinator.textView = view
        return view
    }

    func updateUIView(_ view: UITextView, context: Context) {
        context.coordinator.ayahsByNumber = Dictionary(
            ayahs.map { ($0.globalNumber, $0) }, uniquingKeysWith: { first, _ in first })
        context.coordinator.onLongPressAyah = onLongPressAyah
        let renderKey = ayahs.map { String($0.globalNumber) }.joined(separator: ",")
            + "|\(fontSize)|\(centered)|\(UIColor(textColor).cgColor.components ?? [])"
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
        var onLongPressAyah: ((QuranService.MushafPageAyah) -> Void)?

        @objc func handleLongPress(_ recognizer: UILongPressGestureRecognizer) {
            guard recognizer.state == .began, let view = textView else { return }
            let point = recognizer.location(in: view)
            let layoutManager = view.layoutManager
            let glyphIndex = layoutManager.glyphIndex(
                for: point, in: view.textContainer)
            // A long-press below/beside the printed lines is not
            // an ayah press; the book's tap zones own the page.
            let lineRect = layoutManager.lineFragmentRect(
                forGlyphAt: glyphIndex, effectiveRange: nil)
            guard lineRect.contains(point) else { return }
            let charIndex = layoutManager.characterIndexForGlyph(at: glyphIndex)
            guard charIndex < view.attributedText.length,
                  let number = view.attributedText.attribute(
                    .agAyahNumber, at: charIndex, effectiveRange: nil) as? Int,
                  let ayah = ayahsByNumber[number] else { return }
            UIImpactFeedbackGenerator(style: .medium).impactOccurred()
            onLongPressAyah?(ayah)
        }
    }

    private static func attributedText(
        ayahs: [QuranService.MushafPageAyah], fontSize: CGFloat,
        centered: Bool, textColor: UIColor) -> NSAttributedString {
        let paragraph = NSMutableParagraphStyle()
        paragraph.alignment = centered ? .center : .justified
        paragraph.baseWritingDirection = .rightToLeft
        // Page-8 pitch: KFGQPC's own line height is 1.758em, so
        // fifteen large lines fill the page at a fixed 1.80em
        // pitch with no extra lineSpacing (thin strokes, tall
        // marks, justified elongated joins as printed).
        paragraph.lineSpacing = 0
        paragraph.minimumLineHeight = fontSize * 1.80
        paragraph.maximumLineHeight = fontSize * 1.80
        paragraph.lineBreakMode = .byWordWrapping
        // Exact KFGQPC Uthmanic Hafs V22 (Madinah Mushaf), bundled
        // Resources/Fonts/UthmanicHafs.ttf and registered via
        // UIAppFonts. No system/serif fallback: if registration
        // breaks, that is a release-blocking bug to surface, not
        // a face to silently substitute for the Quran.
        guard let font = UIFont(name: GoldenType.quranFontName,
                                size: fontSize) else {
            preconditionFailure(
                "KFGQPC Uthmanic Hafs (\(GoldenType.quranFontName)) "
                + "not registered — check UIAppFonts/UthmanicHafs.ttf")
        }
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
                // Arabic-Indic numerals in the exact KFGQPC face,
                // dark bronze ink — never small pale gold on cream.
                .font: Self.markerFont(size: fontSize * 1.15),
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

    private static func markerFont(size: CGFloat) -> UIFont {
        guard let font = UIFont(name: GoldenType.quranFontName,
                                size: size) else {
            preconditionFailure(
                "KFGQPC Uthmanic Hafs not registered — check UIAppFonts")
        }
        return font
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

/// Long-pressing an ayah on the page opens this menu: the ayah, its
/// translation, and the quiet actions — play, bookmark, copy,
/// share, and the deeper reader tools. No counts, no streaks.
private struct AyahMenuSheet: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    let ayah: QuranService.MushafPageAyah
    /// This page's ayahs as a follow-along queue (play from the
    /// tapped ayah to the page end, highlight following).
    var pageQueue: [AudioPlayer.QueueItem] = []
    /// Reports the bookmark toggle so the reader can toast it
    /// once this sheet closes over the page.
    var onBookmarkToggle: ((Int, Int) -> Void)? = nil
    @AppStorage("ag.followAlongRepeat") private var followRepeat = 1
    @State private var copied = false

    private var meta: SurahMeta? { SurahCatalog.surah(ayah.surahNumber) }
    private var bookmarked: Bool {
        store.isBookmarked(surah: ayah.surahNumber, ayah: ayah.numberInSurah)
    }
    private var shareText: String {
        "\(ayah.arabic)\n\(ayah.translation)\n— Quran \(ayah.reference) · Quran Tayiba"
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
                        .font(GoldenType.quran(size: store.readerFontSize))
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
                        menuButton(audio.isPlaying ? "Pause" : "Play · follow along",
                                   icon: audio.isPlaying ? "pause.fill" : "play.fill") {
                            if audio.isPlaying { audio.toggle() }
                            else if !pageQueue.isEmpty {
                                audio.playQueue(
                                    pageQueue,
                                    startIndex: pageQueue.firstIndex {
                                        $0.ayahReference == ayah.reference
                                    } ?? 0,
                                    repeatEach: followRepeat)
                            } else {
                                audio.play(urlString: ayah.audioURL,
                                           reference: "\(ayah.surahEnglishName) \(ayah.reference)",
                                           ayahReference: ayah.reference)
                            }
                        }
                        menuButton(bookmarked ? "Bookmarked" : "Bookmark",
                                   icon: bookmarked ? "bookmark.fill" : "bookmark") {
                            if let onBookmarkToggle {
                                onBookmarkToggle(ayah.surahNumber,
                                                 ayah.numberInSurah)
                            } else {
                                store.toggleBookmark(
                                    surah: ayah.surahNumber,
                                    ayah: ayah.numberInSurah,
                                    editionID: store.preferredEditionID)
                            }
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
                    AyahStudySections(surah: ayah.surahNumber,
                                      arabic: ayah.arabic)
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

/// The grid pill's index (Video1): Surah · Parts · Notes ·
/// Bookmarks tabs with sort + empty states (QuranIndexTabsView).
/// Picking a row turns the Mushaf to that page and closes.
public struct SurahGridSheet: View {
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let onPick: (Int, Int) -> Void
    public let initialTab: String
    public init(initialTab: String = "Surah",
                onPick: @escaping (Int, Int) -> Void) {
        self.initialTab = initialTab
        self.onPick = onPick
    }
    public var body: some View {
        NavigationStack {
            ScrollView {
                QuranIndexTabsView(initialTab: initialTab) { surah, page in
                    onPick(surah, page)
                }
                .padding(16)
                .padding(.bottom, 32)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Index")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }
}
