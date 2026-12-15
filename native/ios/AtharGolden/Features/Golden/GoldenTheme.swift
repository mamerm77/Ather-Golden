import SwiftUI

/// Golden Quran design/flow rebuild (Mohammed's screen recording,
/// 2026-12-15). Layout, flow and behaviour follow the recording;
/// artwork, text and branding are original ATHAR Golden work — no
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
    public static let mushafCream = "#FBF3DC"  // scripture page only
    public static let coverNavy = "#14264C"
    public static let coverNavyDeep = "#0D1A38"
    public static let tabBarClearance: CGFloat = 104
    /// Beige ground of the reader's top/bottom pills (page-8
    /// reference: warm beige pills, not white, over the cream page).
    public static let pillBeige = "#F3EAD3"
}

/// Settings → Appearance page-colour customisation, shared by the
/// settings preview and the Mushaf reader so the choice the user
/// picks is the colour the page actually turns (same AppStorage key
/// `ag.golden.pageColour` in both places).
public enum MushafAppearance {
    public static let pageColourKey = "ag.golden.pageColour"
    public static let pageColours: [(name: String, hex: String)] = [
        ("Cream", "#FBF3DC"), ("White", "#FFFFFF"), ("Sand", "#F3EAD3"),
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
        HStack(spacing: 10) {
            if showBack {
                Button { dismiss() } label: {
                    Image(systemName: "chevron.left")
                        .font(.system(size: 16, weight: .semibold))
                        .frame(width: 40, height: 40)
                        .background(t.cardColor).clipShape(Circle())
                        .shadow(color: .black.opacity(0.07), radius: 8, y: 2)
                }
                .foregroundColor(t.primaryColor)
                .accessibilityLabel("Back")
            }
            HStack(spacing: 2) {
                NavigationLink { GoldenSettingsView() } label: {
                    Image(systemName: "gearshape")
                        .font(.system(size: 17, weight: .medium))
                        .frame(width: 40, height: 40)
                }
                .accessibilityLabel("Settings")
                Rectangle().fill(t.borderColor).frame(width: 1, height: 20)
                NavigationLink { GoldenSearchView() } label: {
                    Image(systemName: "magnifyingglass")
                        .font(.system(size: 17, weight: .medium))
                        .frame(width: 40, height: 40)
                }
                .accessibilityLabel("Search")
            }
            .foregroundColor(t.primaryColor)
            .background(t.cardColor)
            .clipShape(Capsule())
            .shadow(color: .black.opacity(0.07), radius: 8, y: 2)

            Spacer()

            ShareLink(item: "ATHAR Golden — Quran, athkar, prayer and books in one calm place.") {
                Image(systemName: "square.and.arrow.up")
                    .font(.system(size: 16, weight: .medium))
                    .frame(width: 40, height: 40)
                    .background(t.cardColor).clipShape(Circle())
                    .shadow(color: .black.opacity(0.07), radius: 8, y: 2)
            }
            .foregroundColor(t.primaryColor)
            .accessibilityLabel("Share")

            Button { store.selectedTab = GoldenTab.books.rawValue } label: {
                Image(systemName: "arrow.left.arrow.right")
                    .font(.system(size: 15, weight: .semibold))
                    .frame(width: 40, height: 40)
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
                Image(systemName: "chevron.right")
                    .font(.footnote.weight(.semibold)).foregroundColor(t.mutedColor.opacity(0.7))
            }
        }
        .contentShape(Rectangle())
        .padding(.vertical, 4)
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

/// Original navy-and-gold ornate Quran cover: double gold rule, a
/// field of eight-point stars, corner diamonds and a central
/// medallion. Drawn from primitives — no copied artwork.
public struct OrnateQuranCover: View {
    public var title: String = "القرآن الكريم"
    public var subtitle: String = "ATHAR GOLDEN"
    public var compact: Bool = false
    /// Physical-book mode (page-curl reader): the cover fills the
    /// whole screen edge to edge — square corners, no card shadow,
    /// a hinge shadow down the RIGHT edge (an Arabic book's spine)
    /// and a pale fore-edge line on the left, where the thumb lifts.
    public var fullBleed: Bool = false
    /// Back covers are plain: medallion and star field, no title.
    public var showTitle: Bool = true
    public init(title: String = "القرآن الكريم", subtitle: String = "ATHAR GOLDEN",
                compact: Bool = false, fullBleed: Bool = false,
                showTitle: Bool = true) {
        self.title = title; self.subtitle = subtitle; self.compact = compact
        self.fullBleed = fullBleed; self.showTitle = showTitle
    }
    public var body: some View {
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
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Ornate navy and gold Quran cover, \(subtitle)")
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
