import SwiftUI

/// Hex colour helper. Tokens are stored as hex strings (design-doc values)
/// so packs stay data, not code, and can be audited against the spec.
public extension Color {
    init(hex: String) {
        let s = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        var v: UInt64 = 0
        Scanner(string: s).scanHexInt64(&v)
        let r = Double((v >> 16) & 0xFF) / 255.0
        let g = Double((v >> 8) & 0xFF) / 255.0
        let b = Double(v & 0xFF) / 255.0
        self.init(red: r, green: g, blue: b)
    }
}

/// Semantic tokens for one appearance of one design pack.
/// Rule (design doc §1): views use semantic tokens only, never raw hex.
/// Three-field hierarchy (blueprint §2.3) — the Golden correction:
/// emerald frame (orientation) → warm sand `#F3EAD3` page (daily life) →
/// Mushaf cream `#FBF3DC` (scripture ONLY). Cream everywhere destroyed the
/// threshold; `page` must never be the Mushaf cream in a light pack.
/// Gold `#C9A227` is significance only (medallions, selected, completion);
/// small gold text uses `#755C08`. No view uses raw hex — tokens only.
public struct ThemeTokens: Equatable {
    public let page, surface, card, header, primary, onPrimary: String
    public let accent, gold, goldText, text, muted, border, mushafPage, mushafText: String
    /// Emerald depth gradient ends (`surface.frame` #04382B → #064E3B).
    public let frameDeep, frame: String
    /// Opaque sheet ground; primary-action pressed state; cream-field hairline.
    public let sheet, primaryPressed, mushafBorder: String
    public init(page: String, surface: String, card: String, header: String, primary: String,
                onPrimary: String, accent: String, gold: String, goldText: String, text: String,
                muted: String, border: String, mushafPage: String = "#FBF3DC", mushafText: String = "#1A1A14",
                frameDeep: String = "#04382B", frame: String = "#064E3B",
                sheet: String = "#FBF7EE", primaryPressed: String = "#0B6B45",
                mushafBorder: String = "#EFE3CC") {
        self.page = page; self.surface = surface; self.card = card; self.header = header
        self.primary = primary; self.onPrimary = onPrimary; self.accent = accent; self.gold = gold
        self.goldText = goldText; self.text = text; self.muted = muted; self.border = border
        self.mushafPage = mushafPage; self.mushafText = mushafText
        self.frameDeep = frameDeep; self.frame = frame; self.sheet = sheet
        self.primaryPressed = primaryPressed; self.mushafBorder = mushafBorder
    }
    public var pageColor: Color { Color(hex: page) }
    public var surfaceColor: Color { Color(hex: surface) }
    public var cardColor: Color { Color(hex: card) }
    public var headerColor: Color { Color(hex: header) }
    public var primaryColor: Color { Color(hex: primary) }
    public var onPrimaryColor: Color { Color(hex: onPrimary) }
    public var accentColor: Color { Color(hex: accent) }
    public var goldColor: Color { Color(hex: gold) }
    public var goldTextColor: Color { Color(hex: goldText) }
    public var textColor: Color { Color(hex: text) }
    public var mutedColor: Color { Color(hex: muted) }
    public var borderColor: Color { Color(hex: border) }
    public var mushafPageColor: Color { Color(hex: mushafPage) }
    public var mushafTextColor: Color { Color(hex: mushafText) }
    public var frameDeepColor: Color { Color(hex: frameDeep) }
    public var frameColor: Color { Color(hex: frame) }
    public var sheetColor: Color { Color(hex: sheet) }
    public var primaryPressedColor: Color { Color(hex: primaryPressed) }
    public var mushafBorderColor: Color { Color(hex: mushafBorder) }
    /// Emerald frame gradient: headers, prayer arch hero, Qibla.
    public var frameGradient: LinearGradient {
        LinearGradient(colors: [frameDeepColor, frameColor],
                       startPoint: .top, endPoint: .bottom)
    }
}

/// One selectable design pack (Me → Look & Feel only — never a tab):
/// Golden is the main design; the other 16 are
/// original colour interpretations of the analysed apps' patterns.
/// No copied artwork, medallions, calligraphy or branding.
public struct ThemePack: Identifiable, Equatable {
    public let id: String
    public let name: String
    public let source: String
    public let blurb: String
    public let isMain: Bool
    /// One of the five launch packs executed completely (blueprint §7);
    /// the remaining packs are retained data, polished later, shown under
    /// "More packs" in Me → Look & Feel — never as a tab.
    public var isLaunchPack: Bool = false
    public let light: ThemeTokens
    public let dark: ThemeTokens
    public func tokens(for scheme: ColorScheme) -> ThemeTokens { scheme == .dark ? dark : light }
}

private func darkVariant(page: String = "#0A1510", card: String = "#12261B", header: String = "#04382B",
                         primary: String = "#0E7A4A", accent: String = "#D9B84A") -> ThemeTokens {
    ThemeTokens(page: page, surface: "#0E2016", card: card, header: header, primary: primary,
                onPrimary: "#FFFFFF", accent: accent, gold: "#D9B84A", goldText: "#D9B84A",
                text: "#E8E3D0", muted: "#B9C9BC", border: "#1E4A3A",
                mushafPage: "#141A12", mushafText: "#E8E3D0")
}

public enum ThemeCatalog {
    /// Golden main + retained packs, then Quran Tayiba's 25 themes
    /// as further selectable packs (Tools → Tayiba themes, and
    /// Look & Feel → More packs). Golden remains the default.
    public static let all: [ThemePack] =
        launchAndRetained + TayibaThemeCatalog.packs
    private static let launchAndRetained: [ThemePack] = [
        ThemePack(id: "golden", name: "Golden", source: "Golden Quran — MAIN DESIGN",
                  blurb: "As recorded: light grey ground, white cards, brown/bronze primary, cream Mushaf page, navy/gold cover.",
                  isMain: true,
                  isLaunchPack: true,
                  light: ThemeTokens(page: "#F2F2F4", surface: "#FFFFFF", card: "#FFFFFF", header: "#FFFFFF",
                                     primary: "#8A5A12", onPrimary: "#FFFFFF", accent: "#C9A227", gold: "#C9A227",
                                     goldText: "#8A5A12", text: "#111111", muted: "#6E6E73", border: "#E5E5EA",
                                     mushafPage: "#FBF3DC", mushafText: "#1A1A14",
                                     frameDeep: "#0D1A38", frame: "#14264C",
                                     sheet: "#FFFFFF", primaryPressed: "#6E470D",
                                     mushafBorder: "#EFE3CC"),
                  dark: darkVariant(page: "#101014", card: "#1C1C1F", header: "#1C1C1F",
                                    primary: "#C9973F", accent: "#E8C766")),
        ThemePack(id: "emerald-majeed", name: "Emerald Majeed", source: "Quran Majeed",
                  blurb: "Fresh emerald, mint cards, friendly.",
                  isMain: false,
                  isLaunchPack: true,
                  light: ThemeTokens(page: "#F3F9F1", surface: "#E6F4EA", card: "#FFFFFF", header: "#064E3B",
                                     primary: "#0E7A4A", onPrimary: "#FFFFFF", accent: "#C9A227", gold: "#C9A227",
                                     goldText: "#755C08", text: "#14231B", muted: "#3D5546", border: "#D3E4D6"),
                  dark: darkVariant()),
        ThemePack(id: "athar-emerald", name: "Emerald", source: "Emerald design",
                  blurb: "Calm prototype identity evolved: deep emerald, sand warmth.",
                  isMain: false,
                  isLaunchPack: true,
                  light: ThemeTokens(page: "#E6F4EA", surface: "#F4FBF6", card: "#FFFFFF", header: "#04382B",
                                     primary: "#0B6B45", onPrimary: "#FFFFFF", accent: "#C9A227", gold: "#C9A227",
                                     goldText: "#755C08", text: "#14231B", muted: "#5F7267", border: "#CBE6D4"),
                  dark: darkVariant()),
        ThemePack(id: "athkar-blue", name: "Athkar Blue", source: "Athkar",
                  blurb: "Bright sky blue, calligraphic, simple.",
                  isMain: false,
                  light: ThemeTokens(page: "#E1F5FE", surface: "#F2FAFE", card: "#FFFFFF", header: "#0B5FA5",
                                     primary: "#1B9BD8", onPrimary: "#FFFFFF", accent: "#0B5FA5", gold: "#C9A227",
                                     goldText: "#755C08", text: "#0C2B3E", muted: "#5E7A8C", border: "#B3E5FC"),
                  dark: darkVariant(page: "#06131D", card: "#0D2233", header: "#083A63", primary: "#1B9BD8", accent: "#4FC3F7")),
        ThemePack(id: "deen-black", name: "Deen Black", source: "Deen",
                  blurb: "Minimal monochrome, high contrast.",
                  isMain: false,
                  isLaunchPack: true,
                  light: ThemeTokens(page: "#FFFFFF", surface: "#F5F5F5", card: "#FFFFFF", header: "#0A0A0A",
                                     primary: "#0A0A0A", onPrimary: "#FFFFFF", accent: "#C9A227", gold: "#C9A227",
                                     goldText: "#755C08", text: "#0A0A0A", muted: "#5A5A5A", border: "#E2E2E2"),
                  dark: darkVariant(page: "#0A0A0A", card: "#1C1C1E", header: "#000000", primary: "#FFFFFF", accent: "#C9A227")),
        ThemePack(id: "nihayet-night", name: "NihAyet Night", source: "NihAyet",
                  blurb: "Mihrab-arch quiet: deep green, gold, cream.",
                  isMain: false,
                  isLaunchPack: true,
                  light: ThemeTokens(page: "#F7F3E3", surface: "#FFFDF4", card: "#FFFFFF", header: "#07332A",
                                     primary: "#0E7A4A", onPrimary: "#FFFFFF", accent: "#C9A227", gold: "#C9A227",
                                     goldText: "#755C08", text: "#17352C", muted: "#5F7267", border: "#DCD2AC"),
                  dark: darkVariant(page: "#0E2A23", card: "#1A4436", header: "#081B15", primary: "#C9A227", accent: "#E8C766")),
        ThemePack(id: "huzur-calm", name: "Huzur Calm", source: "Huzur",
                  blurb: "Soft sage and sand, spacious, sleep-friendly.",
                  isMain: false,
                  light: ThemeTokens(page: "#F4EFE6", surface: "#FBF8F1", card: "#FFFFFF", header: "#2E4A38",
                                     primary: "#4A7C59", onPrimary: "#FFFFFF", accent: "#7FA98C", gold: "#B9975B",
                                     goldText: "#755C08", text: "#22301F", muted: "#71806E", border: "#DCE6DA"),
                  dark: darkVariant(page: "#10160F", card: "#1B261A", header: "#16241A", primary: "#4A7C59", accent: "#A8C3A0")),
        ThemePack(id: "tarteel-flow", name: "Tarteel Flow", source: "Tarteel",
                  blurb: "Energetic green-to-blue, AI/hifz-forward.",
                  isMain: false,
                  light: ThemeTokens(page: "#E6FBF2", surface: "#F4FFFA", card: "#FFFFFF", header: "#00796B",
                                     primary: "#00A884", onPrimary: "#FFFFFF", accent: "#1E90FF", gold: "#C9A227",
                                     goldText: "#755C08", text: "#0C2E2A", muted: "#5E7F7A", border: "#B2EBE0"),
                  dark: darkVariant(page: "#04150F", card: "#0C2B24", header: "#004D40", primary: "#2ED573", accent: "#1E90FF")),
        ThemePack(id: "khatmah-noir", name: "Khatmah Noir", source: "Khatmah",
                  blurb: "Focused wird minimalism: black, bright green sparingly.",
                  isMain: false,
                  light: ThemeTokens(page: "#FFFFFF", surface: "#F4F4F4", card: "#FFFFFF", header: "#111111",
                                     primary: "#0E7A4A", onPrimary: "#FFFFFF", accent: "#39FF64", gold: "#C9A227",
                                     goldText: "#755C08", text: "#111111", muted: "#666666", border: "#E0E0E0"),
                  dark: darkVariant(page: "#111111", card: "#222222", header: "#000000", primary: "#39FF64", accent: "#39FF64")),
        ThemePack(id: "imuslim-teal", name: "iMuslim Teal", source: "iMuslim360",
                  blurb: "Teal-to-blue crescent/book calm.",
                  isMain: false,
                  light: ThemeTokens(page: "#E0F2F1", surface: "#F2FAF9", card: "#FFFFFF", header: "#004D5A",
                                     primary: "#159A8C", onPrimary: "#FFFFFF", accent: "#2477C8", gold: "#C9A227",
                                     goldText: "#755C08", text: "#0F2E33", muted: "#5B7A80", border: "#B2DFDB"),
                  dark: darkVariant(page: "#04181C", card: "#0B2E33", header: "#00323C", primary: "#159A8C", accent: "#2477C8")),
        ThemePack(id: "ayahdeck-medallion", name: "AyahDeck Medallion", source: "AyahDeck",
                  blurb: "Card-deck medallion headers, ornate gold on deep green.",
                  isMain: false,
                  light: ThemeTokens(page: "#F3EAD3", surface: "#FFFFFF", card: "#FFFFFF", header: "#064E3B",
                                     primary: "#0B6B45", onPrimary: "#FFFFFF", accent: "#D4AF37", gold: "#D4AF37",
                                     goldText: "#755C08", text: "#1E2A24", muted: "#6B7A70", border: "#E7D9AE"),
                  dark: darkVariant(page: "#0B3D2E", card: "#155C43", header: "#07281E", primary: "#D4AF37", accent: "#E8C766")),
        ThemePack(id: "ihsan-navy", name: "Ihsan Navy", source: "Ihsan Flow",
                  blurb: "Geometric-star navy and silver, Fajr discipline.",
                  isMain: false,
                  light: ThemeTokens(page: "#E8EEF7", surface: "#F5F8FC", card: "#FFFFFF", header: "#123B8F",
                                     primary: "#1B3A6B", onPrimary: "#FFFFFF", accent: "#4A7FC2", gold: "#C9A227",
                                     goldText: "#755C08", text: "#12233F", muted: "#5E718C", border: "#C5D3E8"),
                  dark: darkVariant(page: "#060F22", card: "#10233F", header: "#0E2142", primary: "#4A7FC2", accent: "#C9A227")),
        ThemePack(id: "islambook-colour", name: "Islambook Colour", source: "Islambook",
                  blurb: "Colourful community warmth, restrained.",
                  isMain: false,
                  light: ThemeTokens(page: "#FFF4EC", surface: "#FFF9F4", card: "#FFFFFF", header: "#1593C9",
                                     primary: "#C2185B", onPrimary: "#FFFFFF", accent: "#1593C9", gold: "#C9A227",
                                     goldText: "#755C08", text: "#33131F", muted: "#7A5E6A", border: "#F8BBD0"),
                  dark: darkVariant(page: "#160A12", card: "#2A1420", header: "#0B4A63", primary: "#E91E63", accent: "#1593C9")),
        ThemePack(id: "muslim-green", name: "Muslim Green", source: "Muslim App",
                  blurb: "Practical map/pin green with mint.",
                  isMain: false,
                  light: ThemeTokens(page: "#E8F5E9", surface: "#F4FBF4", card: "#FFFFFF", header: "#14532D",
                                     primary: "#3FA46A", onPrimary: "#FFFFFF", accent: "#2E9E5B", gold: "#C9A227",
                                     goldText: "#755C08", text: "#14301E", muted: "#5F7A68", border: "#C8E6C9"),
                  dark: darkVariant(page: "#071A0E", card: "#122A1A", header: "#0B3319", primary: "#3FA46A", accent: "#3FA46A")),
        ThemePack(id: "dua-gold", name: "Dua Gold", source: "Dua & Azkar",
                  blurb: "Elegant silhouette minimalism: gold, black, cream.",
                  isMain: false,
                  light: ThemeTokens(page: "#F5EEDD", surface: "#FFFDF5", card: "#FFFFFF", header: "#1A1A1A",
                                     primary: "#8D6E63", onPrimary: "#FFFFFF", accent: "#D9B36A", gold: "#D9B36A",
                                     goldText: "#755C08", text: "#2E211C", muted: "#7A6A62", border: "#E0D2B8"),
                  dark: darkVariant(page: "#12100C", card: "#211D16", header: "#000000", primary: "#D9B36A", accent: "#D9B36A")),
        ThemePack(id: "muna-green", name: "Muna Green", source: "Muslim Muna",
                  blurb: "Friendly live/community green, yellow crescent accent.",
                  isMain: false,
                  light: ThemeTokens(page: "#E6F7EE", surface: "#F4FCF7", card: "#FFFFFF", header: "#005C3A",
                                     primary: "#12A66A", onPrimary: "#FFFFFF", accent: "#FFD93B", gold: "#C9A227",
                                     goldText: "#755C08", text: "#0E2E1F", muted: "#5E7F6E", border: "#B9E8CF"),
                  dark: darkVariant(page: "#041A10", card: "#0C2E1E", header: "#003D27", primary: "#12A66A", accent: "#FFD93B")),
        ThemePack(id: "night-tahajjud", name: "Night / Tahajjud", source: "All dark modes",
                  blurb: "True dark OLED, near-black emerald, Fajr-safe.",
                  isMain: false,
                  light: ThemeTokens(page: "#101613", surface: "#141A12", card: "#1A2118", header: "#04150F",
                                     primary: "#0B4A36", onPrimary: "#E8E3D0", accent: "#B9974A", gold: "#B9974A",
                                     goldText: "#D9B84A", text: "#D8D2C0", muted: "#9AA79B", border: "#243028",
                                     mushafPage: "#101613", mushafText: "#D8D2C0"),
                  dark: darkVariant(page: "#04150F", card: "#0C1F16", header: "#020B07", primary: "#0B4A36", accent: "#B9974A")),
    ]
    public static func pack(id: String) -> ThemePack { all.first { $0.id == id } ?? all[0] }
    /// Golden main + four alternatives, executed completely at launch.
    public static var launchPacks: [ThemePack] { all.filter(\.isLaunchPack) }
    /// Retained pack definitions, polished after launch (Look & Feel → More).
    public static var morePacks: [ThemePack] { all.filter { !$0.isLaunchPack } }
}

/// Tajweed colours are theme-invariant hues (design doc §2.3), night-lightened.
public enum TajweedColors {
    public static let madd = "#C0392B", ghunnah = "#0E7A6B", qalqalah = "#1D5FA8"
    public static let idgham = "#7B2D8B", ikhfa = "#A85B00", silent = "#5B6572"
}
