import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

/// Golden Quran design/flow rebuild (Mohammed's screen recording,
/// 2026-12-15). Layout, flow and behaviour follow the recording;
/// artwork, text and branding are original Quran Tayiba work — no
/// copied assets, medallions, calligraphy or copy from any app.
///
/// Visual language observed in the recording:
/// light grey `#F2F2F4` ground, white rounded cards with soft shadow,
/// brown/bronze primary ~`#8A5A12`, black bold titles, gold/brown
/// icons, a floating pill tab bar, a gear+search pill top-left and
/// share/swap actions top-right. Cream is reserved for the Mushaf
/// page itself (audit fix retained: cream = scripture only).
public enum GoldenSpec {
    public static let page = "#F2F2F4"
    public static let card = "#FFFFFF"
    public static let primary = "#8A5A12"      // brown / bronze
    public static let primaryPressed = "#6E470D"
    public static let gold = "#C9A227"
    public static let ink = "#111111"
    public static let muted = "#6E6E73"
    public static let hairline = "#E5E5EA"
    public static let mushafCream = "#FFF9EA"  // scripture page only
    public static let coverNavy = "#14264C"
    public static let coverNavyDeep = "#0D1A38"
    public static let tabBarClearance: CGFloat = 104
    /// Header/toolbar chrome tokens (Mohammed, 2026-12-16:
    /// header buttons too near / not organised). Every
    /// non-reader header button is a >=44pt target; distinct
    /// buttons sit 8pt apart inside a grouped pill and 10pt
    /// apart between groups. The Mushaf reader pills are the
    /// one exception: their height is capped by the reserved
    /// 44/56 bands (never overlap the ink), so there the
    /// 8pt gap and full-row-height / widened targets apply
    /// instead of the 44pt height.
    public static let headerTarget: CGFloat = 44
    public static let headerInnerGap: CGFloat = 8
    public static let headerGroupGap: CGFloat = 10
    /// Beige ground of the reader's top/bottom pills (page-8
    /// reference: warm beige pills, not white, over the cream page).
    public static let pillBeige = "#F0E1C0"
    /// Ink on the beige reader pills (preview PILL_TEXT).
    public static let pillInk = "#6E5518"
}

/// Settings → Appearance page-colour customisation, shared by the
/// settings preview and the Mushaf reader so the choice the user
/// picks is the colour the page actually turns (same AppStorage key
/// `ag.golden.pageColour` in both places).
public enum MushafAppearance {
    public static let pageColourKey = "ag.golden.pageColour"
    public static let pageColours: [(name: String, hex: String)] = [
        ("Cream", "#FFF9EA"), ("White", "#FFFFFF"), ("Sand", "#F3EAD3"),
        ("Mint", "#E6F4EA"), ("Night", "#141A12"), ("Sepia", "#EFE0C8"),
    ]
    public static func pageColor(named name: String) -> Color {
        Color(hex: pageColours.first { $0.name == name }?.hex
              ?? GoldenSpec.mushafCream)
    }
    /// Scripture ink on the chosen page colour (pale on Night).
    public static func textColor(named name: String,
                                 fallback: Color) -> Color {
        name == "Night" ? Color(hex: "#E8E3D0") : fallback
    }
}

// MARK: - Screen scaffold (grey ground + recording's top chrome)

/// Every Golden tab root / pushed screen: grey ground, top row with
/// gear+search pill (left) and share/swap (right), black bold title,
/// scrolling white-card content, clearance for the floating tab bar.
public struct GScreen<Content: View>: View {
    @Environment(\.agTokens) private var t
    @EnvironmentObject private var store: AppStore
    @Environment(\.dismiss) private var dismiss
    public let title: String
    public var subtitle: String? = nil
    public var showChrome: Bool = true
    /// Pushed screens show a back circle before the gear+search pill
    /// (the system nav bar is hidden for the recorded chrome).
    public var showBack: Bool = false
    private let content: Content
    public init(_ title: String, subtitle: String? = nil, showChrome: Bool = true,
                showBack: Bool = false,
                @ViewBuilder content: () -> Content) {
        self.title = title; self.subtitle = subtitle
        self.showChrome = showChrome; self.showBack = showBack
        self.content = content()
    }
    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                if showChrome { topChrome }
                VStack(alignment: .leading, spacing: 4) {
                    Text(title)
                        .font(.system(size: 30, weight: .bold))
                        .foregroundColor(t.textColor)
                    if let subtitle {
                        Text(subtitle).font(.subheadline).foregroundColor(t.mutedColor)
                    }
                }
                content
            }
            .padding(.horizontal, 16)
            .padding(.top, 10)
            .padding(.bottom, GoldenSpec.tabBarClearance)
            .frame(maxWidth: 640)
            .frame(maxWidth: .infinity)
        }
        .background(t.pageColor.ignoresSafeArea())
        .navigationBarHidden(true)
    }

    /// Gear + search pill (left), share + swap (right) — as recorded.
    /// Gear opens Settings, search opens the Golden search screen,
    /// share shares the app name, swap jumps to the Quran copy picker
    /// (Books) — the recording's copy-switch behaviour.
    private var topChrome: some View {
        HStack(spacing: GoldenSpec.headerGroupGap) {
            if showBack {
                Button { dismiss() } label: {
                    // .backward mirrors itself in RTL.
                    Image(systemName: "chevron.backward")
                        .font(.system(size: 16, weight: .semibold))
                        .frame(width: GoldenSpec.headerTarget,
                               height: GoldenSpec.headerTarget)
                        .background(t.cardColor).clipShape(Circle())
                        .shadow(color: .black.opacity(0.07), radius: 8, y: 2)
                }
                .foregroundColor(t.primaryColor)
                .accessibilityLabel("Back")
            }
            // Grouped pill, but gear and search are distinct
            // buttons: 44pt targets, 8pt clear either side of
            // the divider (was 40pt targets 2pt apart).
            HStack(spacing: GoldenSpec.headerInnerGap) {
                NavigationLink { GoldenSettingsView() } label: {
                    Image(systemName: "gearshape")
                        .font(.system(size: 17, weight: .medium))
                        .frame(width: GoldenSpec.headerTarget,
                               height: GoldenSpec.headerTarget)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("Settings")
                Rectangle().fill(t.borderColor).frame(width: 1, height: 20)
                NavigationLink { GoldenSearchView() } label: {
                    Image(systemName: "magnifyingglass")
                        .font(.system(size: 17, weight: .medium))
                        .frame(width: GoldenSpec.headerTarget,
                               height: GoldenSpec.headerTarget)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("Search")
            }
            .foregroundColor(t.primaryColor)
            .background(t.cardColor)
            .clipShape(Capsule())
            .shadow(color: .black.opacity(0.07), radius: 8, y: 2)

            Spacer()

            ShareLink(item: "Quran Tayiba — Quran, athkar, prayer and books in one calm place.") {
                Image(systemName: "square.and.arrow.up")
                    .font(.system(size: 16, weight: .medium))
                    .frame(width: GoldenSpec.headerTarget,
                           height: GoldenSpec.headerTarget)
                    .background(t.cardColor).clipShape(Circle())
                    .shadow(color: .black.opacity(0.07), radius: 8, y: 2)
            }
            .foregroundColor(t.primaryColor)
            .accessibilityLabel("Share")

            Button { store.selectedTab = GoldenTab.books.rawValue } label: {
                Image(systemName: "arrow.left.arrow.right")
                    .font(.system(size: 15, weight: .semibold))
                    .frame(width: GoldenSpec.headerTarget,
                           height: GoldenSpec.headerTarget)
                    .background(t.cardColor).clipShape(Circle())
                    .shadow(color: .black.opacity(0.07), radius: 8, y: 2)
            }
            .foregroundColor(t.primaryColor)
            .accessibilityLabel("Switch Quran copy")
        }
    }
}

// MARK: - Cards, rows, chips, buttons

/// White rounded card on the grey ground, soft shadow, hairline edge.
public struct GCard<Content: View>: View {
    @Environment(\.agTokens) private var t
    public var padding: CGFloat = 16
    private let content: Content
    public init(padding: CGFloat = 16, @ViewBuilder content: () -> Content) {
        self.padding = padding; self.content = content()
    }
    public var body: some View {
        content
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(padding)
            .background(t.cardColor)
            .overlay(RoundedRectangle(cornerRadius: 20).stroke(t.borderColor, lineWidth: 1))
            .clipShape(RoundedRectangle(cornerRadius: 20))
            .shadow(color: .black.opacity(0.05), radius: 10, y: 3)
    }
}

public struct GSectionTitle: View {
    @Environment(\.agTokens) private var t
    public let title: String
    public var trailing: String? = nil
    public init(_ title: String, trailing: String? = nil) {
        self.title = title; self.trailing = trailing
    }
    public var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(title).font(.system(size: 20, weight: .bold)).foregroundColor(t.textColor)
            Spacer()
            if let trailing {
                Text(trailing).font(.footnote.weight(.semibold)).foregroundColor(t.primaryColor)
            }
        }
        .accessibilityAddTraits(.isHeader)
    }
}

/// Grouped-list row: gold/brown icon in a tinted circle, black title,
/// grey subtitle, optional trailing value and chevron.
public struct GRow: View {
    @Environment(\.agTokens) private var t
    public let icon: String
    public let title: String
    public var subtitle: String? = nil
    public var value: String? = nil
    public var chevron: Bool = true
    public init(icon: String, title: String, subtitle: String? = nil,
                value: String? = nil, chevron: Bool = true) {
        self.icon = icon; self.title = title; self.subtitle = subtitle
        self.value = value; self.chevron = chevron
    }
    public var body: some View {
        HStack(spacing: 12) {
            Image(systemName: icon)
                .font(.system(size: 16, weight: .medium))
                .foregroundColor(t.primaryColor)
                .frame(width: 38, height: 38)
                .background(t.primaryColor.opacity(0.10))
                .clipShape(Circle())
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 16, weight: .semibold))
                    .foregroundColor(t.textColor)
                if let subtitle {
                    Text(subtitle).font(.footnote).foregroundColor(t.mutedColor)
                        .lineLimit(2)
                }
            }
            Spacer()
            if let value {
                Text(value).font(.subheadline).foregroundColor(t.mutedColor)
            }
            if chevron {
                Image(systemName: "chevron.forward")
                    .font(.footnote.weight(.semibold)).foregroundColor(t.mutedColor.opacity(0.7))
            }
        }
        .contentShape(Rectangle())
        // 38pt icon + 2x6 padding = 50pt row target (>=44).
        .padding(.vertical, 6)
    }
}

/// Selectable pill chip (search filters, juz', categories).
public struct GChip: View {
    @Environment(\.agTokens) private var t
    public let title: String
    public var selected: Bool = false
    public let action: () -> Void
    public init(_ title: String, selected: Bool = false, action: @escaping () -> Void) {
        self.title = title; self.selected = selected; self.action = action
    }
    public var body: some View {
        Button(action: action) {
            Text(title)
                .font(.subheadline.weight(.semibold))
                .foregroundColor(selected ? t.onPrimaryColor : t.textColor)
                .padding(.horizontal, 16).padding(.vertical, 9)
                .frame(minWidth: GoldenSpec.headerTarget,
                       minHeight: GoldenSpec.headerTarget)
                .contentShape(Capsule())
                .background(selected ? t.primaryColor : t.cardColor)
                .overlay(Capsule().stroke(selected ? t.primaryColor : t.borderColor, lineWidth: 1))
                .clipShape(Capsule())
        }
        .accessibilityAddTraits(selected ? [.isSelected] : [])
    }
}

/// The recording's brown pill primary action.
public struct GBrownPill: View {
    @Environment(\.agTokens) private var t
    public let title: String
    public var icon: String? = nil
    public let action: () -> Void
    public init(_ title: String, icon: String? = nil, action: @escaping () -> Void) {
        self.title = title; self.icon = icon; self.action = action
    }
    public var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                if let icon { Image(systemName: icon) }
                Text(title).font(.system(size: 16, weight: .bold))
            }
            .foregroundColor(t.onPrimaryColor)
            .frame(maxWidth: .infinity, minHeight: 54)
            .background(t.primaryColor)
            .clipShape(Capsule())
            .shadow(color: t.primaryColor.opacity(0.35), radius: 10, y: 4)
        }
    }
}

/// White pill secondary action with brown text.
public struct GWhitePill: View {
    @Environment(\.agTokens) private var t
    public let title: String
    public var icon: String? = nil
    public let action: () -> Void
    public init(_ title: String, icon: String? = nil, action: @escaping () -> Void) {
        self.title = title; self.icon = icon; self.action = action
    }
    public var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                if let icon { Image(systemName: icon) }
                Text(title).font(.system(size: 16, weight: .semibold))
            }
            .foregroundColor(t.primaryColor)
            .frame(maxWidth: .infinity, minHeight: 54)
            .background(t.cardColor)
            .overlay(Capsule().stroke(t.primaryColor.opacity(0.45), lineWidth: 1))
            .clipShape(Capsule())
        }
    }
}

/// Small status badge (e.g. "Current" on the Quran cover).
public struct GBadge: View {
    @Environment(\.agTokens) private var t
    public let text: String
    public init(_ text: String) { self.text = text }
    public var body: some View {
        Text(text)
            .font(.caption.weight(.bold))
            .foregroundColor(t.onPrimaryColor)
            .padding(.horizontal, 10).padding(.vertical, 5)
            .background(t.primaryColor)
            .clipShape(Capsule())
    }
}

// MARK: - Original ornate artwork (geometric, drawn in code)

/// Photorealistic navy-leather, gold-tooled Quran cover — the
/// bundled `QuranCover` asset (original generated artwork:
/// Resources/Assets.xcassets/QuranCover.imageset/cover.jpg,
/// 1152×2048), never a copied cover. The photograph itself is
/// the front board — maximal, whole tooled frame visible, on
/// its blurred leather backdrop full-screen — and, a shade
/// deeper, the back board; compact copies/shelf thumbnails use
/// the same image
/// with the edition's riwayah on a small gold-on-navy label, so
/// every copy of the book is recognisably the same physical
/// Mushaf. Light keeps it alive: a slow sheen sweeps the
/// tooling (still under Reduce Motion), the spine throws its
/// hinge shadow down the RIGHT edge (an Arabic book's spine),
/// the cream page block peeks at the left fore-edge and foot,
/// and card sizes cast a board's drop shadow. If the asset is
/// ever missing from the bundle the original code-drawn cover
/// (`drawnCover`) is the fallback — never a blank board.
/// Both covers Mohammed approved (2026-12-15) — keep both,
/// reader picks; persisted, applies front/back/inside/thumbs.
public enum QuranCoverEdition: String, CaseIterable {
    case classic, tall
    public static let storageKey = "ag.coverEdition"
    public var name: String {
        self == .tall ? "Navy Tall Full Frame" : "Navy Classic"
    }
    public var detail: String {
        self == .tall ? "Complete gilt frame, tall phones"
                      : "Original navy leather, gold medallion"
    }
    public var assetName: String {
        self == .tall ? "QuranCoverTall" : "QuranCover"
    }
    public var aspect: CGFloat { self == .tall ? 720.0/1624.0 : 1152.0/2048.0 }
}

public struct OrnateQuranCover: View {
    public var title: String = "القرآن الكريم"
    public var subtitle: String = "QURAN TAYIBA"
    public var compact: Bool = false
    /// Physical-book mode (page-curl reader): the cover fills the
    /// whole screen edge to edge — square corners, no card shadow,
    /// a hinge shadow down the RIGHT edge (an Arabic book's spine)
    /// and the page block at the left fore-edge, where the thumb
    /// lifts.
    public var fullBleed: Bool = false
    /// Front board when true; the back board (same leather, a
    /// shade deeper and quieter, no label) when false.
    public var showTitle: Bool = true
    /// Explicit edition (picker previews); nil = persisted choice.
    public var edition: QuranCoverEdition? = nil
    @AppStorage(QuranCoverEdition.storageKey) private var storedEdition = "classic"
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private var coverEdition: QuranCoverEdition {
        edition ?? QuranCoverEdition(rawValue: storedEdition) ?? .classic
    }
    /// Sheen band position, -1 (off the fore-edge) … 1 (off the
    /// spine); swept slowly on the full-size boards only.
    @State private var sheen: CGFloat = -1
    public init(title: String = "القرآن الكريم", subtitle: String = "QURAN TAYIBA",
                compact: Bool = false, fullBleed: Bool = false,
                showTitle: Bool = true,
                edition: QuranCoverEdition? = nil) {
        self.title = title; self.subtitle = subtitle; self.compact = compact
        self.fullBleed = fullBleed; self.showTitle = showTitle
        self.edition = edition
    }
    public var body: some View {
        Group {
            if hasCoverImage { photoCover } else { drawnCover }
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Navy leather and gold Quran cover, \(subtitle)")
    }
    private var hasCoverImage: Bool {
        #if canImport(UIKit)
        return UIImage(named: coverEdition.assetName) != nil
        #else
        return true
        #endif
    }

    // MARK: Photorealistic board

    /// The board at its true 1152×2048 proportions, as large as
    /// the space allows: filling a tall phone (or a squarish
    /// thumbnail) edge to edge would crop the gold tooled frame
    /// off the leather, so the whole board is shown, centred on
    /// its own blurred leather backdrop full-screen — the book
    /// lying on the desk — and on deep navy in thumbnails.
    private var photoCover: some View {
        GeometryReader { geo in
            let aspect: CGFloat = coverEdition.aspect
            // Full-bleed (the closed book) fills the display edge
            // to edge and crops, exactly as the preview/Android;
            // thumbnails keep the whole board in frame.
            let boardW = fullBleed ? geo.size.width
                : min(geo.size.width, geo.size.height * aspect)
            let boardH = fullBleed ? geo.size.height : boardW / aspect
            ZStack(alignment: .topLeading) {
                backdrop(width: geo.size.width, height: geo.size.height)
                ZStack {
                    Image(coverEdition.assetName)
                        .resizable()
                        .scaledToFill()
                        .frame(width: boardW, height: boardH)
                        // The back board: same leather, deeper
                        // and quieter than the front.
                        .brightness(showTitle ? 0 : -0.06)
                        .saturation(showTitle ? 1 : 0.88)
                    vignette
                    sheenBand(width: boardW, height: boardH)
                    pageEdges(width: boardW, height: boardH)
                    spineShadow(width: boardW, height: boardH)
                    if compact && showTitle && boardW >= 56 {
                        compactTitleLabel
                            .padding(.bottom, 8)
                            .frame(width: boardW, height: boardH,
                                   alignment: .bottom)
                    }
                }
                .frame(width: boardW, height: boardH)
                .clipShape(RoundedRectangle(
                    cornerRadius: fullBleed ? 0 : cornerRadius))
                .overlay(RoundedRectangle(
                    cornerRadius: fullBleed ? 6 : cornerRadius)
                    .strokeBorder(Color(hex: GoldenSpec.gold).opacity(0.35),
                                  lineWidth: 1))
                .shadow(color: .black.opacity(fullBleed ? 0 : 0.55),
                        radius: fullBleed ? 0 : (compact ? 6 : 14),
                        x: compact ? 2 : 4, y: fullBleed ? 0 : 6)
                .offset(x: (geo.size.width - boardW) / 2,
                        y: (geo.size.height - boardH) / 2)
            }
            .frame(width: geo.size.width, height: geo.size.height)
        }
        .clipShape(RoundedRectangle(cornerRadius: cornerRadius))
        .overlay(RoundedRectangle(cornerRadius: cornerRadius)
            .strokeBorder(Color(hex: GoldenSpec.gold)
                .opacity(fullBleed ? 0 : 0.55), lineWidth: 1))
        .shadow(color: .black.opacity(fullBleed ? 0 : 0.30),
                radius: compact ? 7 : 18,
                x: compact ? 2 : 4, y: compact ? 3 : 10)
        .onAppear { startSheen() }
    }
    /// Behind the board: its own leather, blurred and deepened
    /// (full-size), or a plain deep-navy field (thumbnails, so a
    /// shelf of copies stays light to render).
    @ViewBuilder
    private func backdrop(width: CGFloat, height: CGFloat) -> some View {
        if compact {
            LinearGradient(colors: [Color(hex: GoldenSpec.coverNavy),
                                    Color(hex: GoldenSpec.coverNavyDeep)],
                           startPoint: .topLeading, endPoint: .bottomTrailing)
                .frame(width: width, height: height)
        } else {
            ZStack {
                Color(hex: GoldenSpec.coverNavyDeep)
                Image(coverEdition.assetName)
                    .resizable()
                    .scaledToFill()
                    .frame(width: width, height: height)
                    .scaleEffect(1.18)
                    .blur(radius: 28)
                    .saturation(0.90)
                    .brightness(-0.16)
                Color(hex: GoldenSpec.coverNavyDeep).opacity(0.35)
            }
            .frame(width: width, height: height)
            .clipped()
        }
    }
    private var cornerRadius: CGFloat { fullBleed ? 0 : (compact ? 10 : 16) }

    /// A slow diagonal light sweeping the gold tooling, as if
    /// the book were tilted under a lamp. Full-size boards only;
    /// thumbnails and Reduce Motion hold one still glint.
    private func startSheen() {
        guard !compact, !reduceMotion else { sheen = -0.30; return }
        withAnimation(.easeInOut(duration: 6.5)
            .repeatForever(autoreverses: true)) { sheen = 1 }
    }
    private func sheenBand(width: CGFloat, height: CGFloat) -> some View {
        Rectangle()
            .fill(LinearGradient(
                colors: [.clear, .white.opacity(0.05),
                         Color(hex: "#FFE9A8").opacity(0.16),
                         .white.opacity(0.05), .clear],
                startPoint: .leading, endPoint: .trailing))
            .frame(width: max(60, width * 0.55), height: height * 1.6)
            .rotationEffect(.degrees(16))
            .offset(x: sheen * width * 0.95)
            .blendMode(.screen)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }
    /// Top light, foot shadow: the board sits in a room, not on
    /// a flat swatch, and the hint pill keeps its contrast.
    private var vignette: some View {
        LinearGradient(colors: [.black.opacity(0.20), .clear, .clear,
                                .black.opacity(0.30)],
                       startPoint: .top, endPoint: .bottom)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }
    /// Hinge shadow and groove down the RIGHT (spine) edge, with
    /// the pale catch-light just beside the groove where the
    /// leather bends.
    private func spineShadow(width: CGFloat, height: CGFloat) -> some View {
        let grooveX = width - (fullBleed ? 20 : (compact ? 7 : 12))
        return ZStack(alignment: .topLeading) {
            HStack(spacing: 0) {
                Spacer()
                LinearGradient(colors: [.clear, .black.opacity(0.50)],
                               startPoint: .leading, endPoint: .trailing)
                    .frame(width: fullBleed ? 38 : (compact ? 12 : 22),
                           height: height)
            }
            Rectangle().fill(.white.opacity(0.16))
                .frame(width: 1, height: height)
                .offset(x: grooveX - 2.5)
            Rectangle().fill(.black.opacity(0.45))
                .frame(width: 1.5, height: height)
                .offset(x: grooveX)
        }
        .frame(width: width, height: height)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
    /// The cream page block peeking past the board at the left
    /// fore-edge and the foot — ruled hairlines, and the board's
    /// shadow falling onto the leaves beside it.
    private func pageEdges(width: CGFloat, height: CGFloat) -> some View {
        let edgeW: CGFloat = fullBleed ? 7 : (compact ? 3.5 : 5)
        let footH: CGFloat = fullBleed ? 6 : (compact ? 3 : 4.5)
        return ZStack(alignment: .topLeading) {
            Rectangle()
                .fill(LinearGradient(
                    colors: [Color(hex: "#F7ECD2"), Color(hex: "#E2D0A8")],
                    startPoint: .leading, endPoint: .trailing))
                .frame(width: edgeW, height: height)
            ForEach(0..<3, id: \.self) { line in
                Rectangle().fill(Color(hex: "#8A5A12").opacity(0.20))
                    .frame(width: 0.7, height: height)
                    .offset(x: edgeW * CGFloat(line + 1) / 4)
            }
            LinearGradient(colors: [.black.opacity(0.28), .clear],
                           startPoint: .leading, endPoint: .trailing)
                .frame(width: 10, height: height)
                .offset(x: edgeW)
            Rectangle()
                .fill(LinearGradient(
                    colors: [Color(hex: "#E2D0A8"), Color(hex: "#F7ECD2")],
                    startPoint: .top, endPoint: .bottom))
                .frame(width: width, height: footH)
                .offset(y: height - footH)
            ForEach(0..<2, id: \.self) { line in
                Rectangle().fill(Color(hex: "#8A5A12").opacity(0.20))
                    .frame(width: width, height: 0.7)
                    .offset(y: height - footH * CGFloat(line + 1) / 3)
            }
            LinearGradient(colors: [.clear, .black.opacity(0.24)],
                           startPoint: .top, endPoint: .bottom)
                .frame(width: width, height: 9)
                .offset(y: height - footH - 9)
        }
        .frame(width: width, height: height)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
    /// Edition label on copy/shelf thumbnails: the riwayah (or
    /// the Arabic title) in gold on deep navy, so copies that
    /// share the one leather board stay tellable apart.
    private var compactTitleLabel: some View {
        let isArabic = title.unicodeScalars.contains { $0.value > 0x600 }
        return Text(title)
            .font(isArabic ? GoldenType.quran(size: 16)
                           : .system(size: 10.5, weight: .bold))
            .foregroundColor(Color(hex: "#E8C766"))
            .lineLimit(1)
            .minimumScaleFactor(0.65)
            .padding(.horizontal, 8).padding(.vertical, 4)
            .background(Color(hex: GoldenSpec.coverNavyDeep).opacity(0.80))
            .overlay(Capsule().stroke(
                Color(hex: GoldenSpec.gold).opacity(0.65), lineWidth: 0.8))
            .clipShape(Capsule())
            .shadow(color: .black.opacity(0.35), radius: 4, y: 2)
            .allowsHitTesting(false)
    }

    // MARK: Code-drawn fallback (asset missing from the bundle)

    private var drawnCover: some View {
        ZStack {
            LinearGradient(colors: [Color(hex: GoldenSpec.coverNavy),
                                    Color(hex: GoldenSpec.coverNavyDeep)],
                           startPoint: .topLeading, endPoint: .bottomTrailing)
            starField
            VStack(spacing: compact ? 6 : 14) {
                medallion
                if showTitle {
                    Text(title)
                        // Cover title in the exact KFGQPC face.
                        .font(GoldenType.quran(size: compact ? 19.0 : 34.0))
                        .foregroundColor(Color(hex: "#E8C766"))
                    if !compact {
                        Rectangle().fill(Color(hex: GoldenSpec.gold))
                            .frame(width: 64, height: 1.5)
                        Text(subtitle)
                            .font(.system(size: 11, weight: .bold))
                            .kerning(3)
                            .foregroundColor(Color(hex: "#E8C766").opacity(0.85))
                    }
                }
            }
            .padding(compact ? 10 : 28)
            if fullBleed { spineHinge }
        }
        .overlay(RoundedRectangle(cornerRadius: fullBleed ? 4 : 14)
            .stroke(Color(hex: GoldenSpec.gold), lineWidth: 1.5)
            .padding(fullBleed ? 14 : 7))
        .overlay(RoundedRectangle(cornerRadius: fullBleed ? 3 : 10)
            .stroke(Color(hex: GoldenSpec.gold).opacity(0.55), lineWidth: 1)
            .padding(fullBleed ? 20 : 12))
        .overlay(corners)
        .clipShape(RoundedRectangle(cornerRadius: fullBleed ? 0 : 16))
        .shadow(color: .black.opacity(fullBleed ? 0 : 0.25), radius: 16, y: 8)
    }
    /// Hinge shadow + gold rule down the right (spine) edge and a
    /// pale fore-edge highlight on the left — the cover reads as a
    /// bound board hinged on the right, lifted from the left.
    private var spineHinge: some View {
        HStack(spacing: 0) {
            LinearGradient(colors: [.white.opacity(0.20), .clear],
                           startPoint: .leading, endPoint: .trailing)
                .frame(width: 7)
            Spacer()
            Rectangle().fill(Color(hex: GoldenSpec.gold).opacity(0.45))
                .frame(width: 1.5)
            LinearGradient(colors: [.clear, .black.opacity(0.55)],
                           startPoint: .leading, endPoint: .trailing)
                .frame(width: 26)
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
    private var medallion: some View {
        ZStack {
            EightPointStar().stroke(Color(hex: GoldenSpec.gold), lineWidth: 1.5)
            EightPointStar().stroke(Color(hex: GoldenSpec.gold).opacity(0.5), lineWidth: 1)
                .padding(8)
            Circle().stroke(Color(hex: GoldenSpec.gold).opacity(0.8), lineWidth: 1)
                .padding(16)
            EightPointStar().fill(Color(hex: "#E8C766")).frame(width: 18, height: 18)
        }
        .frame(width: compact ? 54 : 104, height: compact ? 54 : 104)
    }
    private var starField: some View {
        GeometryReader { geo in
            let cols = max(3, Int(geo.size.width / 56))
            let rows = max(3, Int(geo.size.height / 56))
            ForEach(0..<(cols * rows), id: \.self) { i in
                EightPointStar()
                    .stroke(Color(hex: GoldenSpec.gold).opacity(0.13), lineWidth: 1)
                    .frame(width: 30, height: 30)
                    .position(x: (CGFloat(i % cols) + 0.5) * geo.size.width / CGFloat(cols),
                              y: (CGFloat(i / cols) + 0.5) * geo.size.height / CGFloat(rows))
            }
        }
        .allowsHitTesting(false)
    }
    private var corners: some View {
        GeometryReader { geo in
            ForEach(0..<4, id: \.self) { i in
                EightPointStar().fill(Color(hex: GoldenSpec.gold))
                    .frame(width: 13, height: 13)
                    .position(x: i % 2 == 0 ? 18 : geo.size.width - 18,
                              y: i < 2 ? 18 : geo.size.height - 18)
            }
        }
        .allowsHitTesting(false)
    }
}

/// Inside of the board: the title/end endpaper derived from the
/// cover itself — the same navy leather and gold tooling, soft-
/// blurred and deepened, framing the cream title sheet (the
/// reader's chosen page colour) with its double gold rule. The
/// sheet casts its shadow on the endpaper, the spine hinge
/// darkens the right edge and the page block lines the left,
/// so opening the cover lands inside the same physical book.
/// Content (title/end text) is laid over it by the reader,
/// inset clear of the sheet's rule.
public struct QuranEndpaperBackground: View {
    @AppStorage(QuranCoverEdition.storageKey) private var storedEdition = "classic"
    private var coverEdition: QuranCoverEdition {
        QuranCoverEdition(rawValue: storedEdition) ?? .classic
    }
    public var pageColor: Color
    public init(pageColor: Color = Color(hex: GoldenSpec.mushafCream)) {
        self.pageColor = pageColor
    }
    public var body: some View {
        GeometryReader { geo in
            ZStack {
                Color(hex: GoldenSpec.coverNavyDeep)
                Image(coverEdition.assetName)
                    .resizable()
                    .scaledToFill()
                    .frame(width: geo.size.width, height: geo.size.height)
                    .scaleEffect(1.18)
                    .blur(radius: 24)
                    .saturation(0.85)
                Color(hex: GoldenSpec.coverNavyDeep).opacity(0.42)
                // The cream title sheet pasted inside the board.
                RoundedRectangle(cornerRadius: 18)
                    .fill(pageColor)
                    .padding(.horizontal, 26).padding(.vertical, 34)
                    .shadow(color: .black.opacity(0.45), radius: 18, y: 6)
                RoundedRectangle(cornerRadius: 14)
                    .stroke(Color(hex: GoldenSpec.gold), lineWidth: 1.6)
                    .padding(.horizontal, 38).padding(.vertical, 46)
                RoundedRectangle(cornerRadius: 11)
                    .stroke(Color(hex: GoldenSpec.gold).opacity(0.50),
                            lineWidth: 1)
                    .padding(.horizontal, 44).padding(.vertical, 52)
                // Spine hinge (right) and page block (left).
                HStack(spacing: 0) {
                    Rectangle()
                        .fill(LinearGradient(
                            colors: [Color(hex: "#F7ECD2"),
                                     Color(hex: "#E2D0A8")],
                            startPoint: .leading, endPoint: .trailing))
                        .frame(width: 6)
                    LinearGradient(colors: [.black.opacity(0.25), .clear],
                                   startPoint: .leading, endPoint: .trailing)
                        .frame(width: 10)
                    Spacer()
                    LinearGradient(colors: [.clear, .black.opacity(0.50)],
                                   startPoint: .leading, endPoint: .trailing)
                        .frame(width: 34)
                }
            }
            .frame(width: geo.size.width, height: geo.size.height)
            .clipped()
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

/// Ornate surah header band for the Mushaf page (QA 2026-12-15:
/// no longer a flat pale rectangle): deep gold gradient ground,
/// double gold rule, star medallions at both ends, shaped Arabic
/// surah name centred in the KFGQPC face, facts beneath. The
/// facts line never repeats the Juz' — that already sits in the
/// reader's top pill. Original geometry; live shaped text.
public struct SurahHeaderBand: View {
    @Environment(\.agTokens) private var t
    public let arabicName: String
    public let facts: String
    public init(arabicName: String, facts: String) {
        self.arabicName = arabicName; self.facts = facts
    }
    public var body: some View {
        HStack(spacing: 12) {
            endMedallion
            VStack(spacing: 2) {
                Text("سورة \(arabicName)")
                    // KFGQPC Uthmanic Hafs, same face as the page
                    // text (bundled; system Arabic fallback only).
                    .font(GoldenType.quran(size: 28))
                    .foregroundColor(t.goldTextColor)
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)
                HStack(spacing: 8) {
                    Rectangle().fill(t.goldColor.opacity(0.70))
                        .frame(width: 26, height: 1)
                    Text(facts)
                        .font(.caption.weight(.semibold))
                        .foregroundColor(t.primaryColor)
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)
                    Rectangle().fill(t.goldColor.opacity(0.70))
                        .frame(width: 26, height: 1)
                }
            }
            .frame(maxWidth: .infinity)
            endMedallion
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 12).padding(.horizontal, 16)
        .background(
            LinearGradient(colors: [t.goldColor.opacity(0.34),
                                    t.goldColor.opacity(0.12),
                                    t.goldColor.opacity(0.34)],
                           startPoint: .leading, endPoint: .trailing))
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16)
            .stroke(t.goldColor, lineWidth: 1.6))
        .overlay(RoundedRectangle(cornerRadius: 12)
            .stroke(t.goldColor.opacity(0.55), lineWidth: 1).padding(4))
        .accessibilityElement(children: .combine)
    }

    /// Star in a double gold ring, closing each end of the band.
    private var endMedallion: some View {
        ZStack {
            Circle().fill(t.mushafPageColor.opacity(0.65))
            Circle().stroke(t.goldColor, lineWidth: 1.4)
            Circle().stroke(t.goldColor.opacity(0.55), lineWidth: 1)
                .padding(3.5)
            EightPointStar().fill(t.goldTextColor)
                .frame(width: 15, height: 15)
        }
        .frame(width: 38, height: 38)
        .accessibilityHidden(true)
    }
}

/// Mini book cover used in Books / Search shelves: navy or tinted
/// ground, gold rule, Arabic title. Original, code-drawn.
public struct GBookCover: View {
    public let title: String
    public var arabic: String? = nil
    public var tint: String = GoldenSpec.coverNavy
    public init(title: String, arabic: String? = nil, tint: String = GoldenSpec.coverNavy) {
        self.title = title; self.arabic = arabic; self.tint = tint
    }
    public var body: some View {
        ZStack {
            LinearGradient(colors: [Color(hex: tint), Color(hex: tint).opacity(0.78)],
                           startPoint: .topLeading, endPoint: .bottomTrailing)
            VStack(spacing: 6) {
                EightPointStar().stroke(Color(hex: GoldenSpec.gold), lineWidth: 1.2)
                    .frame(width: 30, height: 30)
                if let arabic {
                    Text(arabic).font(GoldenType.quran(size: 17))
                        .foregroundColor(Color(hex: "#E8C766"))
                        .multilineTextAlignment(.center).lineLimit(2)
                }
                Text(title).font(.system(size: 10, weight: .bold))
                    .foregroundColor(.white.opacity(0.9))
                    .multilineTextAlignment(.center).lineLimit(3)
            }
            .padding(10)
        }
        .overlay(RoundedRectangle(cornerRadius: 10)
            .stroke(Color(hex: GoldenSpec.gold).opacity(0.8), lineWidth: 1).padding(5))
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .shadow(color: .black.opacity(0.18), radius: 8, y: 4)
    }
}


/// Cover edition picker — Settings Appearance + Add Copy.
public struct QuranCoverEditionPicker: View {
    @AppStorage(QuranCoverEdition.storageKey) private var storedEdition = "classic"
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        HStack(alignment: .top, spacing: 16) {
            ForEach(QuranCoverEdition.allCases, id: \.rawValue) { edition in
                let selected = storedEdition == edition.rawValue
                Button { storedEdition = edition.rawValue } label: {
                    VStack(spacing: 7) {
                        OrnateQuranCover(compact: true, edition: edition)
                            .frame(width: 104, height: 150)
                            .overlay(RoundedRectangle(cornerRadius: 12)
                                .stroke(selected ? t.primaryColor : t.borderColor,
                                        lineWidth: selected ? 3 : 1))
                        Text(edition.name + (selected ? " ●" : ""))
                            .font(.subheadline.weight(.bold))
                            .foregroundColor(t.textColor)
                            .multilineTextAlignment(.center)
                        Text(edition.detail)
                            .font(.caption).foregroundColor(t.mutedColor)
                            .multilineTextAlignment(.center)
                    }
                    .frame(maxWidth: .infinity)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Use \(edition.name) cover")
                .accessibilityAddTraits(selected ? [.isSelected] : [])
            }
        }
    }
}
