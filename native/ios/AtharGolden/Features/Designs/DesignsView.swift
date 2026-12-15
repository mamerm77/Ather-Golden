import SwiftUI

/// Design pack picker: Golden main + 16 selectable packs. Selecting applies
/// instantly app-wide (every screen reads semantic tokens) and persists.
public struct DesignsView: View {
    @EnvironmentObject private var theme: ThemeManager
    @Environment(\.agTokens) private var t
    @Environment(\.colorScheme) private var scheme
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Designs") {
            PlaceholderNote("Golden is the main design. Every other analysed app's design is selectable as an original colour interpretation — no copied artwork or branding. Sacred surfaces stay identical across packs.")
            Picker("Appearance", selection: $theme.appearance) {
                ForEach(AppearanceMode.allCases) { Text($0.label).tag($0) }
            }.pickerStyle(.segmented)
            ForEach(ThemeCatalog.all) { pack in
                Button { theme.packID = pack.id } label: {
                    packCard(pack)
                }.buttonStyle(.plain)
            }
        }
    }
    private func packCard(_ pack: ThemePack) -> some View {
        let tokens = pack.tokens(for: scheme)
        let selected = theme.packID == pack.id
        return HStack(spacing: 14) {
            ZStack {
                RoundedRectangle(cornerRadius: 14).fill(Color(hex: tokens.page))
                    .frame(width: 74, height: 74)
                    .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color(hex: tokens.border), lineWidth: 1))
                VStack(spacing: 5) {
                    RoundedRectangle(cornerRadius: 4).fill(Color(hex: tokens.header)).frame(width: 52, height: 13)
                    RoundedRectangle(cornerRadius: 4).fill(Color(hex: tokens.primary)).frame(width: 52, height: 13)
                    RoundedRectangle(cornerRadius: 4).fill(Color(hex: tokens.gold)).frame(width: 52, height: 9)
                }
            }
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 6) {
                    Text(pack.name).font(.headline).foregroundColor(t.textColor)
                    if pack.isMain {
                        Text("MAIN").font(.caption2.bold()).padding(.horizontal, 6).padding(.vertical, 2)
                            .background(t.goldColor).foregroundColor(.black).clipShape(Capsule())
                    }
                }
                Text(pack.source).font(.caption).foregroundColor(t.mutedColor)
                Text(pack.blurb).font(.caption2).foregroundColor(t.mutedColor)
                Text("\(tokens.page) · \(tokens.primary) · \(tokens.gold)")
                    .font(.caption2.monospaced()).foregroundColor(t.mutedColor)
            }
            Spacer()
            if selected {
                Image(systemName: "checkmark.circle.fill").font(.title3).foregroundColor(t.primaryColor)
            }
        }
        .padding(14)
        .background(t.cardColor)
        .overlay(RoundedRectangle(cornerRadius: 18)
            .stroke(selected ? t.goldColor : t.borderColor, lineWidth: selected ? 2 : 1))
        .clipShape(RoundedRectangle(cornerRadius: 18))
        .accessibilityLabel("\(pack.name) design pack\(selected ? ", selected" : "")")
    }
}
