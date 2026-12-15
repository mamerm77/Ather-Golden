import SwiftUI

/// Look & Feel — Me → Look & Feel → Design Packs (blueprint §3.1).
/// Designs is a setting, never a tab. Golden is the main design, executed
/// completely; five launch packs are primary, the remaining retained pack
/// definitions sit under "More packs". Packs change appearance only:
/// order, targets and the Mushaf are invariant, and sacred surfaces keep
/// the three-field hierarchy in every pack.
public struct LookAndFeelView: View {
    @EnvironmentObject private var theme: ThemeManager
    @Environment(\.agTokens) private var t
    @Environment(\.colorScheme) private var scheme
    @State private var showMore = false
    public init() {}

    public var body: some View {
        ScreenScaffold(title: "Look & Feel") {
            previewCard
            GroupTitle("Appearance")
            Picker("Appearance", selection: $theme.appearance) {
                ForEach(AppearanceMode.allCases) { Text($0.label).tag($0) }
            }.pickerStyle(.segmented)
            Toggle("Prayer-time auto-tint", isOn: $theme.prayerAutoTint)
                .font(GoldenType.secondary)

            GroupTitle("Launch design packs")
            Text("Golden is the main design. Every pack is an original colour "
                 + "interpretation — no copied artwork or branding.")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
            ForEach(ThemeCatalog.launchPacks) { pack in
                Button { theme.packID = pack.id } label: { packCard(pack) }
                    .buttonStyle(.plain)
            }

            Button {
                withAnimation(.easeOut(duration: 0.2)) { showMore.toggle() }
            } label: {
                GroupedRow(icon: "paintpalette",
                           title: "More packs",
                           subtitle: "\(ThemeCatalog.morePacks.count) further designs",
                           value: showMore ? "Hide" : "Show")
            }
            .buttonStyle(.plain)
            if showMore {
                ForEach(ThemeCatalog.morePacks) { pack in
                    Button { theme.packID = pack.id } label: { packCard(pack) }
                        .buttonStyle(.plain)
                }
            }
            SourceNote("Counter styles follow the selected pack. Layout, order and the Mushaf never change with a pack.")
        }
    }

    /// Live preview: Home hero, reader page and azkar card in miniature,
    /// so a pack is judged on real surfaces, not swatches.
    private var previewCard: some View {
        let tokens = theme.tokens(for: scheme)
        return VStack(spacing: 10) {
            HStack(spacing: 10) {
                VStack(spacing: 4) {
                    Text("Maghrib").font(.caption.bold())
                        .foregroundColor(Color(hex: tokens.onPrimary))
                    Text("18:04").font(.caption.monospacedDigit())
                        .foregroundColor(Color(hex: tokens.gold))
                }
                .frame(maxWidth: .infinity, minHeight: 64)
                .background(LinearGradient(
                    colors: [Color(hex: tokens.frameDeep), Color(hex: tokens.frame)],
                    startPoint: .top, endPoint: .bottom))
                .clipShape(MihrabArchShape(bottomRadius: 10))
                VStack(spacing: 4) {
                    Text("الفاتحة").font(GoldenType.quran(size: 22))
                        .foregroundColor(Color(hex: tokens.mushafText))
                    Text("Reader").font(.caption2)
                        .foregroundColor(Color(hex: tokens.muted))
                }
                .frame(maxWidth: .infinity, minHeight: 64)
                .background(Color(hex: tokens.mushafPage))
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12)
                    .stroke(Color(hex: tokens.gold), lineWidth: 1.5))
                VStack(spacing: 4) {
                    Image(systemName: "sunrise")
                        .foregroundColor(Color(hex: tokens.primary))
                    Text("Morning adhkar").font(.caption2)
                        .foregroundColor(Color(hex: tokens.text))
                }
                .frame(maxWidth: .infinity, minHeight: 64)
                .background(Color(hex: tokens.card))
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12)
                    .stroke(Color(hex: tokens.border), lineWidth: 1))
            }
            Text("Preview — \(theme.pack.name) · prayer, reader, adhkar")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
        }
        .padding(14)
        .background(Color(hex: tokens.page))
        .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.card))
        .overlay(RoundedRectangle(cornerRadius: GoldenRadius.card)
            .stroke(t.borderColor, lineWidth: 1))
    }

    private func packCard(_ pack: ThemePack) -> some View {
        let tokens = pack.tokens(for: scheme)
        let selected = theme.packID == pack.id
        return HStack(spacing: 14) {
            ZStack {
                RoundedRectangle(cornerRadius: 14).fill(Color(hex: tokens.page))
                    .frame(width: 74, height: 74)
                    .overlay(RoundedRectangle(cornerRadius: 14)
                        .stroke(Color(hex: tokens.border), lineWidth: 1))
                VStack(spacing: 5) {
                    RoundedRectangle(cornerRadius: 4)
                        .fill(Color(hex: tokens.header)).frame(width: 52, height: 13)
                    RoundedRectangle(cornerRadius: 4)
                        .fill(Color(hex: tokens.card)).frame(width: 52, height: 13)
                        .overlay(RoundedRectangle(cornerRadius: 4)
                            .stroke(Color(hex: tokens.border), lineWidth: 1))
                    RoundedRectangle(cornerRadius: 4)
                        .fill(Color(hex: tokens.mushafPage)).frame(width: 52, height: 9)
                        .overlay(RoundedRectangle(cornerRadius: 4)
                            .stroke(Color(hex: tokens.gold), lineWidth: 1))
                }
            }
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 6) {
                    Text(pack.name).font(GoldenType.cardTitle)
                        .foregroundColor(t.textColor)
                    if pack.isMain {
                        Text("MAIN").font(.caption2.bold())
                            .padding(.horizontal, 6).padding(.vertical, 2)
                            .background(t.goldColor).foregroundColor(.black)
                            .clipShape(Capsule())
                    }
                }
                Text(pack.blurb).font(GoldenType.caption)
                    .foregroundColor(t.mutedColor)
            }
            Spacer()
            if selected {
                Image(systemName: "checkmark.circle.fill")
                    .font(.title3).foregroundColor(t.primaryColor)
            }
        }
        .padding(14)
        .background(t.cardColor)
        .overlay(RoundedRectangle(cornerRadius: GoldenRadius.tile)
            .stroke(selected ? t.goldColor : t.borderColor,
                    lineWidth: selected ? 2 : 1))
        .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.tile))
        .contentShape(RoundedRectangle(cornerRadius: GoldenRadius.tile))
        .accessibilityLabel("\(pack.name) design pack\(selected ? ", selected" : "")")
    }
}
