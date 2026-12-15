import SwiftUI

/// ATHAR Golden design language (blueprint §2) — original interpretation.
/// Threshold and reverence through structure, not decoration:
/// emerald frame → sand daily life → cream scripture → gold significance.
/// No copied name, medallion, calligraphy or artwork from any app.

// MARK: - Ornament hierarchy (§2.4) — mechanical rule

/// Every screen declares a level; components refuse ornament above it.
/// L1 Sacred: reader, surah headings, completion (full frame, arch band).
/// L2 Devotional: daily ayah, azkar, counter (single gold rule / arch outline).
/// L3 Functional calm: hubs, lists, settings, search (hairline + selected only).
public enum OrnamentLevel: Int {
    case sacred = 1, devotional = 2, functional = 3
}

// MARK: - Mihrab arch (§2.1) — exactly three places
//
// 1. Prayer hero + Qibla (tall arch-topped emerald panel).
// 2. Reader surah heading + daily-ayah card (shallow arch band).
// 3. Empty / completion (small gold-hairline arch outline).
// Never on settings, catalogue or tiles. Arch = prayer, learned silently.

/// Tall arch: semicircular apex constrained to width, straight sides,
/// card-radius bottom corners. RTL-safe (symmetric), grows with Dynamic Type
/// because it clips content rather than sizing it.
public struct MihrabArchShape: Shape {
    public var bottomRadius: CGFloat = GoldenRadius.card
    public init(bottomRadius: CGFloat = GoldenRadius.card) { self.bottomRadius = bottomRadius }
    public func path(in rect: CGRect) -> Path {
        var p = Path()
        let r = min(rect.width / 2, rect.height)
        p.move(to: CGPoint(x: rect.minX, y: rect.maxY - bottomRadius))
        p.addLine(to: CGPoint(x: rect.minX, y: rect.minY + r))
        p.addArc(center: CGPoint(x: rect.midX, y: rect.minY + r), radius: r,
                 startAngle: .degrees(180), endAngle: .degrees(0), clockwise: true)
        p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY - bottomRadius))
        p.addQuadCurve(to: CGPoint(x: rect.maxX - bottomRadius, y: rect.maxY),
                       control: CGPoint(x: rect.maxX, y: rect.maxY))
        p.addLine(to: CGPoint(x: rect.minX + bottomRadius, y: rect.maxY))
        p.addQuadCurve(to: CGPoint(x: rect.minX, y: rect.maxY - bottomRadius),
                       control: CGPoint(x: rect.minX, y: rect.maxY))
        p.closeSubpath()
        return p
    }
}

/// Shallow arch band for surah headings / daily ayah: 28pt top radius with a
/// small apex lift, card-radius bottom. Heading furniture, never body text.
public struct ArchBandShape: Shape {
    public init() {}
    public func path(in rect: CGRect) -> Path {
        var p = Path()
        let top: CGFloat = 28, bottom: CGFloat = GoldenRadius.card
        p.move(to: CGPoint(x: rect.minX, y: rect.maxY - bottom))
        p.addLine(to: CGPoint(x: rect.minX, y: rect.minY + top))
        p.addQuadCurve(to: CGPoint(x: rect.midX, y: rect.minY),
                       control: CGPoint(x: rect.minX + rect.width * 0.18, y: rect.minY))
        p.addQuadCurve(to: CGPoint(x: rect.maxX, y: rect.minY + top),
                       control: CGPoint(x: rect.maxX - rect.width * 0.18, y: rect.minY))
        p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY - bottom))
        p.addQuadCurve(to: CGPoint(x: rect.maxX - bottom, y: rect.maxY),
                       control: CGPoint(x: rect.maxX, y: rect.maxY))
        p.addLine(to: CGPoint(x: rect.minX + bottom, y: rect.maxY))
        p.addQuadCurve(to: CGPoint(x: rect.minX, y: rect.maxY - bottom),
                       control: CGPoint(x: rect.minX, y: rect.maxY))
        p.closeSubpath()
        return p
    }
}

/// Small gold-hairline arch outline: empty states and quiet completion only.
/// Never animated over Arabic.
public struct CompletionArch: View {
    @Environment(\.agTokens) private var t
    public var caption: String? = nil
    public init(caption: String? = nil) { self.caption = caption }
    public var body: some View {
        VStack(spacing: 12) {
            MihrabArchShape(bottomRadius: 10)
                .stroke(t.goldColor, lineWidth: 1.5)
                .frame(width: 72, height: 104)
                .overlay(
                    Image(systemName: "checkmark")
                        .font(.title3.weight(.semibold))
                        .foregroundColor(t.goldTextColor)
                        .offset(y: 14))
            if let caption {
                Text(caption).font(.subheadline).foregroundColor(t.mutedColor)
                    .multilineTextAlignment(.center)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 16)
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Gold frame (§2.2) — the Mushaf announces itself

public enum GoldFrameStrength { case full, half, none }

/// Full: outer 1pt rule, 4pt cream gap, inner 2.5pt rule, corner diamonds —
/// Mushaf reader and share studio only. Half: single 1pt rule — flowing ayah
/// blocks, daily-ayah/deck cards. None: hubs, lists, settings.
/// The frame never sits behind body text and never carries information.
public struct GoldFrame: ViewModifier {
    @Environment(\.agTokens) private var t
    public let strength: GoldFrameStrength
    public func body(content: Content) -> some View {
        switch strength {
        case .none:
            content
        case .half:
            content.overlay(
                RoundedRectangle(cornerRadius: GoldenRadius.card)
                    .stroke(t.goldColor.opacity(0.75), lineWidth: 1))
        case .full:
            content
                .overlay(
                    RoundedRectangle(cornerRadius: GoldenRadius.card - 6)
                        .stroke(t.goldColor, lineWidth: 2.5)
                        .padding(6))
                .overlay(
                    RoundedRectangle(cornerRadius: GoldenRadius.card)
                        .stroke(t.goldColor, lineWidth: 1))
                .overlay(corners)
        }
    }
    private var corners: some View {
        GeometryReader { geo in
            ForEach(0..<4, id: \.self) { i in
                EightPointStar()
                    .fill(t.goldColor)
                    .frame(width: 14, height: 14)
                    .position(x: i % 2 == 0 ? 6 : geo.size.width - 6,
                              y: i < 2 ? 6 : geo.size.height - 6)
            }
        }
        .allowsHitTesting(false)
    }
}

/// Original flat eight-point star/diamond corner mark (≤14pt).
public struct EightPointStar: Shape {
    public init() {}
    public func path(in rect: CGRect) -> Path {
        var p = Path()
        let c = CGPoint(x: rect.midX, y: rect.midY)
        let outer = min(rect.width, rect.height) / 2
        let inner = outer * 0.45
        for i in 0..<16 {
            let r = i % 2 == 0 ? outer : inner
            let a = Double(i) * .pi / 8 - .pi / 2
            let pt = CGPoint(x: c.x + r * CGFloat(cos(a)), y: c.y + r * CGFloat(sin(a)))
            if i == 0 { p.move(to: pt) } else { p.addLine(to: pt) }
        }
        p.closeSubpath()
        return p
    }
}

public extension View {
    func goldFrame(_ strength: GoldFrameStrength) -> some View {
        modifier(GoldFrame(strength: strength))
    }
}

// MARK: - Spacing / radius (§2.6)

public enum GoldenSpace {
    public static let inline: CGFloat = 20      // phone inline padding
    public static let cardPadding: CGFloat = 18
    public static let tileGap: CGFloat = 12
    public static let sectionGap: CGFloat = 28
    public static let bandGap: CGFloat = 24
}

public enum GoldenRadius {
    public static let sheetTop: CGFloat = 24
    public static let card: CGFloat = 20
    public static let tile: CGFloat = 18
    public static let button: CGFloat = 16
    public static let input: CGFloat = 14
}

// MARK: - Typography (§2.5) — Arabic first
//
// Quran: the exact bundled KFGQPC Uthmanic Hafs face
// (Resources/Fonts/UthmanicHafs.ttf, internal/PostScript family name
// `kfgqpc_hafs_uthmanic_script`, registered via UIAppFonts) — never a
// system/serif substitute for Quran text. User size 22–40pt.
// Devotional Arabic vocalised 24–28pt, counter phrase 36pt. Tashkeel is
// content. Arabic is shaped by CoreText as one string — never per-letter
// spans, never letter-spacing (audit P0: broken shaping is a release blocker).

public enum GoldenType {
    /// Internal name of the bundled KFGQPC Uthmanic Hafs font file
    /// (UthmanicHafs.ttf). The one Quran face, everywhere.
    public static let quranFontName = "kfgqpc_hafs_uthmanic_script"
    public static func quran(size: Double) -> Font {
        .custom(quranFontName, size: CGFloat(size))
    }
    public static let devotionalArabic: Font = .system(size: 27)
    public static let counterPhrase: Font = .system(size: 36)
    public static let surahNameArabic: Font =
        .custom(quranFontName, size: 30)
    public static let title: Font = .system(size: 28, weight: .bold, design: .rounded)
    public static let section: Font = .system(size: 22, weight: .semibold, design: .rounded)
    public static let cardTitle: Font = .system(size: 17, weight: .semibold)
    public static let body: Font = .system(size: 16)
    public static let secondary: Font = .system(size: 14)
    public static let caption: Font = .system(size: 12.5)
    /// Gold Latin numerals only at ≥20pt bold; small gold text uses goldText.
    public static let goldNumeral: Font = .system(size: 40, weight: .bold, design: .rounded)
}

/// Arabic scripture/devotional text: RTL, trailing, generous line height,
/// never truncated. One shaped string, always.
public struct ArabicText: View {
    @Environment(\.agTokens) private var t
    public let text: String
    public var font: Font = GoldenType.devotionalArabic
    public var color: Color? = nil
    public var alignment: TextAlignment = .trailing
    public init(_ text: String, font: Font = GoldenType.devotionalArabic,
                color: Color? = nil, alignment: TextAlignment = .trailing) {
        self.text = text; self.font = font; self.color = color; self.alignment = alignment
    }
    public var body: some View {
        Text(text)
            .font(font)
            .foregroundColor(color ?? t.mushafTextColor)
            .lineSpacing(14)
            .multilineTextAlignment(alignment)
            .frame(maxWidth: .infinity,
                   alignment: alignment == .center ? .center : .trailing)
            .environment(\.layoutDirection, .rightToLeft)
    }
}

/// Gold-ringed number medallion — the one flourish allowed on calm lists
/// (surah rows, ayah markers). Gold = significance, never body text.
public struct NumberMedallion: View {
    @Environment(\.agTokens) private var t
    public let number: Int
    public var size: CGFloat = 42
    public init(_ number: Int, size: CGFloat = 42) { self.number = number; self.size = size }
    public var body: some View {
        ZStack {
            EightPointStar().stroke(t.goldColor.opacity(0.55), lineWidth: 1)
                .frame(width: size, height: size)
            Circle().stroke(t.goldColor, lineWidth: 1.5)
                .frame(width: size * 0.78, height: size * 0.78)
            Text("\(number)")
                .font(.system(size: size * 0.34, weight: .bold, design: .rounded))
                .foregroundColor(t.goldTextColor)
                .monospacedDigit()
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}
