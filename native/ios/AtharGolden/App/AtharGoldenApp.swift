import SwiftUI

/// ATHAR Golden — fully native SwiftUI. Golden design is the main design;
/// 16 further design packs are selectable in Designs. Original branding.
@main
public struct AtharGoldenApp: App {
    @StateObject private var theme = ThemeManager()
    @StateObject private var store = AppStore()
    @StateObject private var audio = AudioPlayer()
    @StateObject private var location = LocationService()
    @Environment(\.colorScheme) private var systemScheme

    public init() {}

    public var body: some Scene {
        WindowGroup {
            RootTabView()
                .environmentObject(theme)
                .environmentObject(store)
                .environmentObject(audio)
                .environmentObject(location)
                .environment(\.agTokens, theme.tokens(for: theme.appearance.colorScheme ?? systemScheme))
                .preferredColorScheme(theme.appearance.colorScheme)
                .tint(theme.tokens(for: theme.appearance.colorScheme ?? systemScheme).primaryColor)
        }
    }
}

public struct RootTabView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        TabView {
            NavigationStack { HomeView() }
                .tabItem { Label("Home", systemImage: "house.fill") }
            NavigationStack { QuranHubView() }
                .tabItem { Label("Quran", systemImage: "book.fill") }
            NavigationStack { DhikrHubView() }
                .tabItem { Label("Dhikr", systemImage: "circle.circle.fill") }
            NavigationStack { PrayerHubView() }
                .tabItem { Label("Prayer", systemImage: "clock.fill") }
            NavigationStack { MeHubView() }
                .tabItem { Label("Me", systemImage: "person.fill") }
        }
        .sheet(isPresented: .constant(!store.onboarded)) { OnboardingView() }
    }
}

public struct OnboardingView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var city = "Dubai"
    @State private var country = "UAE"
    public init() {}
    public var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            Spacer()
            Image(systemName: "moon.stars.fill").font(.system(size: 52)).foregroundColor(t.goldColor)
            Text("ATHAR Golden").font(.largeTitle.bold()).foregroundColor(t.textColor)
            Text("أثر — a trace that remains. Quran, prayer, dhikr and calm in one place. No ads, no tracking, sacred content never paywalled.")
                .foregroundColor(t.mutedColor)
            TextField("City", text: $city).textFieldStyle(.roundedBorder)
            TextField("Country", text: $country).textFieldStyle(.roundedBorder)
            Button("Begin") {
                store.city = city; store.country = country; store.onboarded = true
                Task { await store.refreshPrayer() }
            }.agPrimaryButton()
            Text("Location is optional — city entry works fully. You can change design packs anytime in Me → Designs.")
                .font(.caption).foregroundColor(t.mutedColor)
            Spacer()
        }.padding(24).background(t.pageColor.ignoresSafeArea())
    }
}
