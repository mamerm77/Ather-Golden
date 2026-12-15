import SwiftUI

/// The recording's five tabs, left → right:
/// Books · Audio · Alerts · Tools · Quran (Quran rightmost).
/// ATHAR's extra features live inside Tools and Books so this flow
/// is never broken (see GoldenToolsView / GoldenBooksView).
public enum GoldenTab: Int, CaseIterable, Identifiable {
    case books = 0, audio = 1, alerts = 2, tools = 3, quran = 4
    public var id: Int { rawValue }
    public var title: String {
        switch self {
        case .books: return "Books"
        case .audio: return "Audio"
        case .alerts: return "Alerts"
        case .tools: return "Tools"
        case .quran: return "Quran"
        }
    }
    public var icon: String {
        switch self {
        case .books: return "books.vertical"
        case .audio: return "headphones"
        case .alerts: return "bell"
        case .tools: return "square.grid.2x2"
        case .quran: return "book.closed"
        }
    }
    public var selectedIcon: String {
        switch self {
        case .books: return "books.vertical.fill"
        case .audio: return "headphones"
        case .alerts: return "bell.fill"
        case .tools: return "square.grid.2x2.fill"
        case .quran: return "book.closed.fill"
        }
    }
}

/// App shell: one preserved NavigationStack per tab under a floating
/// white pill tab bar (selected tab = cream pill, brown ink). Stacks stay
/// alive on switch, exactly like a system TabView.
public struct GoldenShellView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}

    private var selected: GoldenTab { GoldenTab(rawValue: store.selectedTab) ?? .quran }

    public var body: some View {
        ZStack(alignment: .bottom) {
            tabStack(.books) { GoldenBooksView() }
            tabStack(.audio) { GoldenAudioView() }
            tabStack(.alerts) { GoldenAlertsView() }
            tabStack(.tools) { GoldenToolsView() }
            tabStack(.quran) { GoldenQuranHomeView() }
            // Selecting Quran is selecting the physical Mushaf:
            // its navy/gold cover fills the screen edge to edge
            // with no tab bar and no header over it, and the
            // reader inside stays full-bleed. The cover/reader's
            // exit pill is the way back to the tabs (it switches
            // to Tools, where this bar returns) — never stranded.
            if selected != .quran {
                floatingTabBar
                    .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(.easeInOut(duration: 0.22), value: selected)
        .background(t.pageColor.ignoresSafeArea())
    }

    @ViewBuilder
    private func tabStack<Content: View>(_ tab: GoldenTab,
                                         @ViewBuilder content: () -> Content) -> some View {
        NavigationStack { content() }
            .opacity(selected == tab ? 1 : 0)
            .allowsHitTesting(selected == tab)
            .accessibilityHidden(selected != tab)
            .zIndex(selected == tab ? 1 : 0)
    }

    /// Floating pill tab bar from the recording: white capsule,
    /// soft shadow, cream pill behind the selected tab (preview:
    /// #FBF3DC ground, brown glyph + label, 54pt tall, bottom 14).
    private var floatingTabBar: some View {
        HStack(spacing: 2) {
            ForEach(GoldenTab.allCases) { tab in
                Button {
                    withAnimation(.easeInOut(duration: 0.18)) {
                        // Every Quran selection lands on the
                        // full-screen cover, even if the book was
                        // left open mid-page last time.
                        if tab == .quran { store.quranCoverResetToken += 1 }
                        store.selectedTab = tab.rawValue
                    }
                } label: {
                    // Icon + label on every tab, always both visible.
                    VStack(spacing: 3) {
                        Image(systemName: selected == tab ? tab.selectedIcon : tab.icon)
                            .font(.system(size: 19, weight: .medium))
                            .frame(height: 22)
                        Text(tab.title)
                            .font(.system(size: 11, weight: .semibold))
                            .lineLimit(1)
                            .minimumScaleFactor(0.8)
                    }
                    .foregroundColor(selected == tab ? t.primaryColor : t.mutedColor)
                    .frame(maxWidth: .infinity, minHeight: 54)
                    .background(selected == tab ? Color(hex: "#FBF3DC") : Color.clear)
                    .clipShape(Capsule())
                    .contentShape(Capsule())
                }
                .accessibilityLabel(tab.title)
                .accessibilityAddTraits(selected == tab ? [.isSelected] : [])
            }
        }
        .padding(6)
        .background(t.cardColor)
        .clipShape(Capsule())
        .overlay(Capsule().stroke(t.borderColor, lineWidth: 1))
        .shadow(color: .black.opacity(0.14), radius: 18, y: 6)
        .padding(.horizontal, 16)
        .padding(.bottom, 14)
        .zIndex(2)
    }
}
