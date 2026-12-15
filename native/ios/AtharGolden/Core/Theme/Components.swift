import SwiftUI

/// Shared SwiftUI components. Opaque sheets/cards only (audit P0: no
/// translucent text-bearing sheets), 44pt targets, Dynamic Type friendly.
public struct AGCard<Content: View>: View {
    @Environment(\.agTokens) private var t
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        content
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(16)
            .background(t.cardColor)
            .overlay(RoundedRectangle(cornerRadius: 18).stroke(t.borderColor, lineWidth: 1))
            .clipShape(RoundedRectangle(cornerRadius: 18))
    }
}

public struct SectionTitle: View {
    @Environment(\.agTokens) private var t
    public let title: String
    public var subtitle: String? = nil
    public init(_ title: String, subtitle: String? = nil) { self.title = title; self.subtitle = subtitle }
    public var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.headline).foregroundColor(t.textColor)
            if let subtitle { Text(subtitle).font(.caption).foregroundColor(t.mutedColor) }
        }.frame(maxWidth: .infinity, alignment: .leading)
    }
}

public struct HubTile: View {
    @Environment(\.agTokens) private var t
    public let icon: String, title: String, subtitle: String
    public init(icon: String, title: String, subtitle: String) {
        self.icon = icon; self.title = title; self.subtitle = subtitle
    }
    public var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Image(systemName: icon).font(.title3).foregroundColor(t.primaryColor)
                .frame(width: 40, height: 40)
                .background(t.surfaceColor).clipShape(Circle())
                .overlay(Circle().stroke(t.goldColor.opacity(0.55), lineWidth: 1))
            Text(title).font(.subheadline.weight(.semibold)).foregroundColor(t.textColor)
                .multilineTextAlignment(.leading).lineLimit(2)
            Text(subtitle).font(.caption).foregroundColor(t.mutedColor).lineLimit(2)
        }
        .frame(maxWidth: .infinity, minHeight: 118, alignment: .topLeading)
        .padding(14).background(t.cardColor)
        .overlay(RoundedRectangle(cornerRadius: 18).stroke(t.borderColor, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: 18))
    }
}

public struct TileGrid<Content: View>: View {
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
            content
        }
    }
}

/// Honest placeholder banner: licensed/backend/native work still required.
/// Never fake sacred content, counts, streams or catalogue sizes.
public struct PlaceholderNote: View {
    @Environment(\.agTokens) private var t
    public let text: String
    public init(_ text: String) { self.text = text }
    public var body: some View {
        HStack(alignment: .top, spacing: 8) {
            Image(systemName: "info.circle").foregroundColor(t.goldTextColor)
            Text(text).font(.caption).foregroundColor(t.mutedColor)
        }
        .padding(12).frame(maxWidth: .infinity, alignment: .leading)
        .background(t.surfaceColor).clipShape(RoundedRectangle(cornerRadius: 12))
    }
}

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

public struct ProgressRing: View {
    @Environment(\.agTokens) private var t
    public let progress: Double
    public let label: String
    public init(progress: Double, label: String) { self.progress = progress; self.label = label }
    public var body: some View {
        ZStack {
            Circle().stroke(t.borderColor, lineWidth: 10)
            Circle().trim(from: 0, to: min(max(progress, 0), 1))
                .stroke(t.primaryColor, style: StrokeStyle(lineWidth: 10, lineCap: .round))
                .rotationEffect(.degrees(-90))
            Text(label).font(.headline).foregroundColor(t.textColor)
        }.frame(width: 120, height: 120)
    }
}

/// Large tap counter orb with haptic-friendly button semantics.
public struct CounterOrb: View {
    @Environment(\.agTokens) private var t
    public let count: Int
    public let target: Int
    public let action: () -> Void
    public init(count: Int, target: Int, action: @escaping () -> Void) {
        self.count = count; self.target = target; self.action = action
    }
    public var body: some View {
        Button(action: action) {
            ZStack {
                Circle().fill(LinearGradient(colors: [t.primaryColor, t.headerColor],
                                             startPoint: .topLeading, endPoint: .bottomTrailing))
                Circle().stroke(t.goldColor, lineWidth: 2).padding(6)
                VStack(spacing: 2) {
                    Text("\(count)").font(.system(size: 44, weight: .bold, design: .rounded))
                        .foregroundColor(t.onPrimaryColor)
                    Text(target > 0 ? "of \(target)" : "tap to count")
                        .font(.caption).foregroundColor(t.onPrimaryColor.opacity(0.85))
                }
            }.frame(width: 190, height: 190)
        }
        .accessibilityLabel("Counter, \(count) of \(target). Tap to increment.")
    }
}

public struct ScreenScaffold<Content: View>: View {
    @Environment(\.agTokens) private var t
    public let title: String
    private let content: Content
    public init(title: String, @ViewBuilder content: () -> Content) {
        self.title = title; self.content = content()
    }
    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) { content }
                .padding(16)
        }
        .background(t.pageColor.ignoresSafeArea())
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
    }
}

public extension View {
    func agPrimaryButton() -> some View { modifier(AGPrimaryButton()) }
}
private struct AGPrimaryButton: ViewModifier {
    @Environment(\.agTokens) private var t
    func body(content: Content) -> some View {
        content.font(.headline).foregroundColor(t.onPrimaryColor)
            .frame(maxWidth: .infinity, minHeight: 50)
            .background(t.primaryColor).clipShape(RoundedRectangle(cornerRadius: 14))
    }
}
