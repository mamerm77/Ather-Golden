import SwiftUI

public enum AppearanceMode: String, CaseIterable, Identifiable {
    case system, light, dark
    public var id: String { rawValue }
    public var label: String { rawValue.capitalized }
    public var colorScheme: ColorScheme? {
        switch self { case .system: return nil; case .light: return .light; case .dark: return .dark }
    }
}

/// Persisted design-pack selection. Golden is the default main design.
public final class ThemeManager: ObservableObject {
    @Published public var packID: String {
        didSet { UserDefaults.standard.set(packID, forKey: "ag.themePack") }
    }
    @Published public var appearance: AppearanceMode {
        didSet { UserDefaults.standard.set(appearance.rawValue, forKey: "ag.appearance") }
    }
    /// Prayer-time auto-tint (design doc §11.4) — optional, off by default.
    @Published public var prayerAutoTint: Bool {
        didSet { UserDefaults.standard.set(prayerAutoTint, forKey: "ag.autoTint") }
    }
    public init() {
        packID = UserDefaults.standard.string(forKey: "ag.themePack") ?? "golden"
        appearance = AppearanceMode(rawValue: UserDefaults.standard.string(forKey: "ag.appearance") ?? "system") ?? .system
        prayerAutoTint = UserDefaults.standard.bool(forKey: "ag.autoTint")
    }
    public var pack: ThemePack { ThemeCatalog.pack(id: packID) }
    public func tokens(for scheme: ColorScheme) -> ThemeTokens { pack.tokens(for: scheme) }
}

/// Convenience: every screen reads `@Environment(\.agTokens)`.
private struct TokensKey: EnvironmentKey {
    static let defaultValue: ThemeTokens = ThemeCatalog.all[0].light
}
public extension EnvironmentValues {
    var agTokens: ThemeTokens {
        get { self[TokensKey.self] }
        set { self[TokensKey.self] = newValue }
    }
}
