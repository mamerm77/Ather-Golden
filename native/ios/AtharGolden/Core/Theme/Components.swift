import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

/// Shared SwiftUI components in the Golden language (blueprint §2, §3.2, §5).
/// Cards are places with one primary action; lists are calm; sheets opaque
/// (audit P0: no translucent text-bearing sheets); targets ≥44pt; one
/// duotone SF Symbol family, no emoji chrome.

// MARK: - Cards (places, §2.7)

/// Daily-life card on the sand field. L3 functional calm: hairline only.
public struct AGCard<Content: View>: View {
    @Environment(\.agTokens) private var t
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        content
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(GoldenSpace.cardPadding)
            .background(t.cardColor)
            .overlay(RoundedRectangle(cornerRadius: GoldenRadius.card)
                .stroke(t.borderColor, lineWidth: 1))
            .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.card))
            .shadow(color: .black.opacity(0.05), radius: 10, y: 3)
    }
}

/// Scripture card: Mushaf cream + gold frame. Reserved for Quran / sacred
/// text (reader, daily ayah, Hisn/dua text, share cards) — the threshold
/// into scripture must register against the sand daily field.
public struct ScriptureCard<Content: View>: View {
    @Environment(\.agTokens) private var t
    public var frame: GoldFrameStrength = .half
    private let content: Content
    public init(frame: GoldFrameStrength = .half,
                @ViewBuilder content: () -> Content) {
        self.frame = frame; self.content = content()
    }
    public var body: some View {
        content
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(20)
            .background(t.mushafPageColor)
            .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.card))
            .goldFrame(frame)
    }
}

/// Band 1 of every hub: the resume / due-now card with the screen's one
/// primary action (blueprint §3.2). Gold rule = significance.
public struct ResumeCard<Content: View>: View {
    @Environment(\.agTokens) private var t
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        content
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(20)
            .background(t.cardColor)
            .overlay(alignment: .leading) {
                Rectangle().fill(t.goldColor).frame(width: 3)
            }
            .overlay(RoundedRectangle(cornerRadius: GoldenRadius.card)
                .stroke(t.borderColor, lineWidth: 1))
            .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.card))
    }
}

// MARK: - Titles & bands

public struct SectionTitle: View {
    @Environment(\.agTokens) private var t
    public let title: String
    public var subtitle: String? = nil
    public init(_ title: String, subtitle: String? = nil) {
        self.title = title; self.subtitle = subtitle
    }
    public var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(title).font(GoldenType.section).foregroundColor(t.textColor)
            if let subtitle {
                Text(subtitle).font(GoldenType.secondary).foregroundColor(t.mutedColor)
            }
            Rectangle().fill(t.goldColor.opacity(0.65)).frame(width: 44, height: 2)
                .padding(.top, 2)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityAddTraits(.isHeader)
    }
}

/// Plain grouped-list heading (hub band 3). Quieter than SectionTitle.
public struct GroupTitle: View {
    @Environment(\.agTokens) private var t
    public let title: String
    public init(_ title: String) { self.title = title }
    public var body: some View {
        Text(title.uppercased())
            .font(.system(size: 12.5, weight: .bold))
            .foregroundColor(t.mutedColor)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
    }
}

// MARK: - Hub tiles (band 2, 6–8 fixed by blueprint) & grouped rows (band 3)

public struct HubTile: View {
    @Environment(\.agTokens) private var t
    public let icon: String, title: String, subtitle: String
    public init(icon: String, title: String, subtitle: String) {
        self.icon = icon; self.title = title; self.subtitle = subtitle
    }
    public var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Image(systemName: icon)
                .font(.system(size: 19, weight: .medium))
                .foregroundColor(t.primaryColor)
                .frame(width: 42, height: 42)
                .background(t.surfaceColor)
                .clipShape(Circle())
                .overlay(Circle().stroke(t.goldColor.opacity(0.55), lineWidth: 1))
            Text(title).font(GoldenType.cardTitle).foregroundColor(t.textColor)
                .multilineTextAlignment(.leading).lineLimit(2)
            Text(subtitle).font(GoldenType.caption).foregroundColor(t.mutedColor)
                .lineLimit(2)
        }
        .frame(maxWidth: .infinity, minHeight: 104, alignment: .topLeading)
        .padding(14)
        .background(t.cardColor)
        .overlay(RoundedRectangle(cornerRadius: GoldenRadius.tile)
            .stroke(t.borderColor, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.tile))
        .contentShape(RoundedRectangle(cornerRadius: GoldenRadius.tile))
    }
}

public struct TileGrid<Content: View>: View {
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: GoldenSpace.tileGap),
                            GridItem(.flexible(), spacing: GoldenSpace.tileGap)],
                  spacing: GoldenSpace.tileGap) { content }
    }
}

/// Calm grouped-list row: duotone icon, label, optional value, chevron.
/// Whole row tappable (wrap in NavigationLink), ≥54pt tall.
public struct GroupedRow: View {
    @Environment(\.agTokens) private var t
    public let icon: String, title: String
    public var subtitle: String? = nil
    public var value: String? = nil
    public init(icon: String, title: String, subtitle: String? = nil, value: String? = nil) {
        self.icon = icon; self.title = title; self.subtitle = subtitle; self.value = value
    }
    public var body: some View {
        HStack(spacing: 14) {
            Image(systemName: icon)
                .font(.system(size: 16, weight: .medium))
                .foregroundColor(t.primaryColor)
                .frame(width: 36, height: 36)
                .background(t.surfaceColor).clipShape(Circle())
                .overlay(Circle().stroke(t.goldColor.opacity(0.4), lineWidth: 1))
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 16, weight: .medium))
                    .foregroundColor(t.textColor)
                if let subtitle {
                    Text(subtitle).font(GoldenType.caption).foregroundColor(t.mutedColor)
                }
            }
            Spacer()
            if let value {
                Text(value).font(GoldenType.secondary).foregroundColor(t.mutedColor)
            }
            Image(systemName: "chevron.forward")
                .font(.caption.weight(.semibold)).foregroundColor(t.mutedColor)
        }
        .padding(.horizontal, 14).padding(.vertical, 9)
        .frame(minHeight: 54)
        .background(t.cardColor)
        .overlay(RoundedRectangle(cornerRadius: GoldenRadius.tile)
            .stroke(t.borderColor, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.tile))
        .contentShape(RoundedRectangle(cornerRadius: GoldenRadius.tile))
    }
}

/// Hub band 4: quiet footer — downloads/offline state + Search door.
/// Search Everything is a utility (blueprint §3.1), never a tab.
public struct QuietFooter: View {
    @Environment(\.agTokens) private var t
    public var offlineLine: String = "Core worship works offline"
    public init(offlineLine: String = "Core worship works offline") {
        self.offlineLine = offlineLine
    }
    public var body: some View {
        VStack(spacing: 10) {
            NavigationLink { UniversalSearchView() } label: {
                GroupedRow(icon: "magnifyingglass", title: "Search everything",
                           subtitle: "Features, surahs, duas — try “zakat”")
            }
            .buttonStyle(.plain)
            Label(offlineLine, systemImage: "arrow.down.circle")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.top, 4)
    }
}

// MARK: - Honesty notes

/// Internal placeholder labelling. Blueprint §0.6: placeholders are absent
/// from production surfaces and labelled only in QA/internal. This view
/// therefore renders NOTHING unless the internal QA flag is on
/// (Me → About → Internal QA). Production screens must not rely on it to
/// explain themselves; user-facing source/safety text uses `SourceNote`.
public struct PlaceholderNote: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public let text: String
    public init(_ text: String) { self.text = text }
    public var body: some View {
        if store.qaModeEnabled {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "wrench.and.screwdriver").foregroundColor(t.goldTextColor)
                VStack(alignment: .leading, spacing: 2) {
                    Text("INTERNAL QA — NOT IN PRODUCTION")
                        .font(.caption2.weight(.bold)).foregroundColor(t.goldTextColor)
                    Text(text).font(.caption).foregroundColor(t.mutedColor)
                }
            }
            .padding(12).frame(maxWidth: .infinity, alignment: .leading)
            .background(t.surfaceColor)
            .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.input))
        }
    }
}

/// User-facing source / safety / review note. Always visible: sourced
/// religious content and honest limits are part of the product, not QA.
public struct SourceNote: View {
    @Environment(\.agTokens) private var t
    public let text: String
    public init(_ text: String) { self.text = text }
    public var body: some View {
        HStack(alignment: .top, spacing: 8) {
            Image(systemName: "checkmark.seal").foregroundColor(t.goldTextColor)
            Text(text).font(GoldenType.caption).foregroundColor(t.mutedColor)
        }
        .padding(12).frame(maxWidth: .infinity, alignment: .leading)
        .background(t.surfaceColor)
        .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.input))
    }
}

/// QA/internal status badge. Production surfaces do not show status badges;
/// a feature is either present and working or absent.
public struct StatusBadge: View {
    @Environment(\.agTokens) private var t
    public let status: String
    public init(_ status: String) { self.status = status }
    public var body: some View {
        Text(status)
            .font(.caption2.weight(.bold))
            .padding(.horizontal, 8).padding(.vertical, 3)
            .background(status == "working" ? t.primaryColor : t.surfaceColor)
            .foregroundColor(status == "working" ? t.onPrimaryColor : t.mutedColor)
            .clipShape(Capsule())
    }
}

// MARK: - Progress & counter

/// Gold progress rule (wird / khatmah). Missed days are neutral ink,
/// never red debt.
public struct GoldProgressRule: View {
    @Environment(\.agTokens) private var t
    public let progress: Double
    public init(progress: Double) { self.progress = progress }
    public var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(t.borderColor).frame(height: 5)
                Capsule().fill(t.goldColor)
                    .frame(width: geo.size.width * min(max(progress, 0), 1), height: 5)
            }
        }
        .frame(height: 5)
        .accessibilityLabel("Progress \(Int(min(max(progress, 0), 1) * 100)) percent")
    }
}

public struct ProgressRing: View {
    @Environment(\.agTokens) private var t
    public let progress: Double
    public let label: String
    public init(progress: Double, label: String) { self.progress = progress; self.label = label }
    public var body: some View {
        ZStack {
            Circle().stroke(t.borderColor, lineWidth: 10)
            Circle().trim(from: 0, to: min(max(progress, 0), 1))
                .stroke(t.goldColor, style: StrokeStyle(lineWidth: 10, lineCap: .round))
                .rotationEffect(.degrees(-90))
            Text(label).font(.headline).foregroundColor(t.textColor)
        }.frame(width: 120, height: 120)
    }
}

/// Large tap counter orb (L2 devotional): emerald depth, gold ring,
/// tabular numerals, light haptic per tap, stronger at goal. The companion
/// and navigation never cover it.
public struct CounterOrb: View {
    @Environment(\.agTokens) private var t
    public let count: Int
    public let target: Int
    public let action: () -> Void
    public init(count: Int, target: Int, action: @escaping () -> Void) {
        self.count = count; self.target = target; self.action = action
    }
    public var body: some View {
        Button {
            let style: UIImpactFeedbackGenerator.FeedbackStyle =
                (target > 0 && count + 1 >= target) ? .medium : .light
            UIImpactFeedbackGenerator(style: style).impactOccurred()
            action()
        } label: {
            ZStack {
                Circle().fill(LinearGradient(colors: [t.frameColor, t.frameDeepColor],
                                             startPoint: .topLeading, endPoint: .bottomTrailing))
                Circle().stroke(t.goldColor, lineWidth: 2).padding(6)
                VStack(spacing: 2) {
                    Text("\(count)")
                        .font(.system(size: 44, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundColor(t.onPrimaryColor)
                    Text(target > 0 ? "of \(target)" : "tap to count")
                        .font(.caption).foregroundColor(t.onPrimaryColor.opacity(0.85))
                }
            }.frame(width: 190, height: 190)
        }
        .accessibilityLabel("Counter, \(count) of \(target). Tap to increment.")
    }
}

// MARK: - Scaffold & buttons

/// Every screen: light grey field (#F2F2F4), white cards, 20pt inline padding,
/// section rhythm, bottom padding clear of the tab bar. Scripture screens
/// pass `scripture: true` for the cream field instead.
public struct ScreenScaffold<Content: View>: View {
    @Environment(\.agTokens) private var t
    public let title: String
    public var scripture: Bool = false
    private let content: Content
    public init(title: String, scripture: Bool = false,
                @ViewBuilder content: () -> Content) {
        self.title = title; self.scripture = scripture; self.content = content()
    }
    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: GoldenSpace.bandGap) { content }
                .padding(.horizontal, GoldenSpace.inline)
                .padding(.top, 16)
                .padding(.bottom, 110) // clear of the floating pill tab bar
                .frame(maxWidth: 640)
                .frame(maxWidth: .infinity)
        }
        .background((scripture ? t.mushafPageColor : t.pageColor).ignoresSafeArea())
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(t.pageColor, for: .navigationBar)
        .toolbarBackground(.visible, for: .navigationBar)
    }
}

public extension View {
    /// The one primary action per screen: 54pt brown pill, full width.
    func agPrimaryButton() -> some View { modifier(AGPrimaryButton()) }
    /// Secondary action: sand card, gold hairline.
    func agSecondaryButton() -> some View { modifier(AGSecondaryButton()) }
}

private struct AGPrimaryButton: ViewModifier {
    @Environment(\.agTokens) private var t
    func body(content: Content) -> some View {
        content.font(.headline).foregroundColor(t.onPrimaryColor)
            .frame(maxWidth: .infinity, minHeight: 54)
            .background(t.primaryColor)
            .clipShape(Capsule())
            .contentShape(Capsule())
    }
}

private struct AGSecondaryButton: ViewModifier {
    @Environment(\.agTokens) private var t
    func body(content: Content) -> some View {
        content.font(.headline).foregroundColor(t.textColor)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(t.cardColor)
            .overlay(RoundedRectangle(cornerRadius: GoldenRadius.button)
                .stroke(t.goldColor.opacity(0.7), lineWidth: 1))
            .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.button))
            .contentShape(RoundedRectangle(cornerRadius: GoldenRadius.button))
    }
}
