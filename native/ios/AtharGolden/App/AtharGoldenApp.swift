import SwiftUI

/// ATHAR Golden — fully native SwiftUI (blueprint §0.1: native-first,
/// permanently; React Native is a labelled web preview, never the app).
/// Golden design is the main design; packs live in Me → Look & Feel.
/// Original branding and artwork throughout; no copied assets.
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
                .onOpenURL { AppRoute.handle($0, store: store) }
        }
    }
}

/// Stable route registry (blueprint §4.7), shared in spirit with Kotlin:
/// athar://home · athar://quran/reader?surah=18&ayah=1 · athar://dhikr ·
/// athar://prayer · athar://me/look-feel. Deep links, widgets and
/// notifications land on the exact task in its canonical tab — never on
/// marketing, onboarding or a paywall. Gated routes land on the nearest hub.
public enum AppRoute {
    public static func handle(_ url: URL, store: AppStore) {
        guard url.scheme == "athar" else { return }
        switch url.host {
        case "quran":
            store.selectedTab = 1
            if let surah = URLComponents(url: url, resolvingAgainstBaseURL: false)?
                .queryItems?.first(where: { $0.name == "surah" })?.value,
               let n = Int(surah), (1...114).contains(n) {
                store.lastSurah = n
            }
        case "dhikr": store.selectedTab = 2
        case "prayer": store.selectedTab = 3
        case "me": store.selectedTab = 4
        default: store.selectedTab = 0
        }
    }
}

/// Exactly five tabs, forever (blueprint §3.1): Home · Quran · Dhikr ·
/// Prayer · Me. Designs is a setting (Me → Look & Feel); the Feature Index
/// is internal QA only. Independent stack per tab, preserved on switch.
public struct RootTabView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        TabView(selection: $store.selectedTab) {
            NavigationStack { HomeView() }
                .tabItem { Label("Home", systemImage: "house") }
                .tag(0)
            NavigationStack { QuranHubView() }
                .tabItem { Label("Quran", systemImage: "book.closed") }
                .tag(1)
            NavigationStack { DhikrHubView() }
                .tabItem { Label("Dhikr", systemImage: "circle.circle") }
                .tag(2)
            NavigationStack { PrayerHubView() }
                .tabItem { Label("Prayer", systemImage: "clock") }
                .tag(3)
            NavigationStack { MeHubView() }
                .tabItem { Label("Me", systemImage: "person.crop.circle") }
                .tag(4)
        }
        .tint(t.primaryColor)
        .sheet(isPresented: .constant(!store.onboarded)) {
            OnboardingView().interactiveDismissDisabled()
        }
    }
}

/// Onboarding → Home in seven steps (blueprint §4.1): no account wall,
/// explainer before every permission, every step skippable, replayable
/// from Settings without reset. Denied location = labelled preset, never
/// silent wrong times; denied notifications = countdown + settings card.
public struct OnboardingView: View {
    public static let stepCount = 7
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var theme: ThemeManager
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    @State private var step = 0
    @State private var city = "Dubai"
    @State private var country = "UAE"
    @State private var look = "Golden"
    @State private var edition = "flowing"
    @State private var intention = ""

    public init() {}

    public var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            HStack {
                Text("Step \(step + 1) of \(Self.stepCount)")
                    .font(GoldenType.caption).foregroundColor(t.mutedColor)
                Spacer()
                if step > 0 {
                    Button("Skip") { advance() }.font(GoldenType.secondary)
                }
            }
            GoldProgressRule(progress: Double(step + 1) / Double(Self.stepCount))
            ScrollView { stepBody.frame(maxWidth: .infinity, alignment: .leading) }
            Button(primaryLabel) { primaryAction() }.agPrimaryButton()
            if step > 0 {
                Button("Back") { step -= 1 }.agSecondaryButton()
            }
        }
        .padding(24)
        .background(t.pageColor.ignoresSafeArea())
    }

    private var primaryLabel: String {
        switch step {
        case 0: return "Begin"
        case 1: return "Continue"
        case 2: return "Use this place"
        case 3: return "Enable adhan alerts"
        case 4: return "Understood"
        case 5: return "Continue"
        default: return "Begin istighfar"
        }
    }

    private func advance() { step = min(step + 1, Self.stepCount - 1) }

    private func primaryAction() {
        switch step {
        case 2:
            store.city = city; store.country = country
            Task { await store.refreshPrayer() }
            advance()
        case 3:
            Task {
                let granted = await NotificationService.requestAuthorization()
                await MainActor.run {
                    store.notificationsOn = granted
                    Task { await store.refreshPrayer() }
                }
            }
            advance()
        case 5:
            applyLook()
            store.preferredEditionID = edition
            advance()
        case 6:
            store.intentionToday = intention
            store.onboarded = true
            store.selectedTab = 2
            dismiss()
        default:
            advance()
        }
    }

    private func applyLook() {
        switch look {
        case "Night":
            theme.packID = "golden"; theme.appearance = .dark
        case "Light":
            theme.packID = "golden"; theme.appearance = .light
        default:
            theme.packID = "golden"; theme.appearance = .system
        }
    }

    @ViewBuilder private var stepBody: some View {
        switch step {
        case 0: welcomeStep
        case 1: languageStep
        case 2: locationStep
        case 3: notificationsStep
        case 4: privacyStep
        case 5: lookStep
        default: firstRunStep
        }
    }

    private var welcomeStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("أثر").font(.system(size: 64, weight: .semibold))
                .foregroundColor(t.goldTextColor)
            Text("ATHAR Golden").font(GoldenType.title).foregroundColor(t.textColor)
            Text("A trace that remains. Quran, prayer, dhikr and calm in one "
                 + "place — organised by your day, from Fajr to sleep.")
                .foregroundColor(t.mutedColor)
            SourceNote("No ads, no tracking, no account. Sacred content is free forever.")
        }
    }

    private var languageStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            SectionTitle("Language", subtitle: "Arabic and Urdu are fully right-to-left")
            Picker("Language", selection: $store.language) {
                ForEach(ContentData.languages, id: \.self) { Text($0).tag($0) }
            }.pickerStyle(.menu)
            Text("Draft translations are labelled as drafts in Settings — never "
                 + "presented as finished.")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
        }
    }

    private var locationStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            SectionTitle("Place & method",
                         subtitle: "Prayer times need a place and a calculation method")
            TextField("City", text: $city).textFieldStyle(.roundedBorder)
            TextField("Country", text: $country).textFieldStyle(.roundedBorder)
            Picker("Calculation method", selection: $store.methodID) {
                ForEach(CalculationMethod.all) { Text($0.name).tag($0.id) }
            }.pickerStyle(.menu)
            Text("City entry works fully — precise location is optional and "
                 + "stays on this device. If you skip, times are labelled with "
                 + "the preset place so they are never silently wrong.")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
        }
    }

    private var notificationsStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            SectionTitle("Adhan alerts",
                         subtitle: "One gentle alert at each prayer, nothing else")
            if let day = store.prayerDay, let next = day.nextPrayer() {
                AGCard {
                    Label("\(next.name) \(day.timings[next.name] ?? "") — ready to schedule",
                          systemImage: "checkmark.circle")
                        .foregroundColor(t.textColor)
                }
            }
            Text("You can decline: the countdown on Home still works, and "
                 + "alerts can be enabled later in Settings.")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
        }
    }

    private var privacyStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            SectionTitle("Private & offline",
                         subtitle: "Guest-first, on-device by default")
            GroupedRow(icon: "person.crop.circle.badge.xmark", title: "No account",
                       subtitle: "Your record belongs to you")
            GroupedRow(icon: "mic.slash", title: "Microphone off",
                       subtitle: "Only when you tap record for hifz or voice search")
            GroupedRow(icon: "arrow.down.circle", title: "Works offline",
                       subtitle: "Prayer, adhkar and your wird need no connection")
        }
    }

    private var lookStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            SectionTitle("Look, companion, edition",
                         subtitle: "Golden is the main design; change anytime in Me → Look & Feel")
            Picker("Look", selection: $look) {
                ForEach(["Golden", "Light", "Night"], id: \.self) { Text($0).tag($0) }
            }.pickerStyle(.segmented)
            TextField("Companion name", text: $store.companionName)
                .textFieldStyle(.roundedBorder)
            Picker("Mushaf edition", selection: $edition) {
                ForEach(ContentData.mushafEditions.filter(\.isLicensedForProduction)) {
                    Text($0.name).tag($0.id)
                }
            }.pickerStyle(.menu)
            Text("Skipping keeps the Hafs flowing reader. More riwayahs appear "
                 + "as their licensed editions are ready.")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
        }
    }

    private var firstRunStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            SectionTitle("Your first moment",
                         subtitle: "Set an intention, then begin — the day organises itself")
            TextField("Today's intention (private)", text: $intention)
                .textFieldStyle(.roundedBorder)
            ScriptureCard(frame: .half) {
                VStack(spacing: 10) {
                    ArabicText("أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
                               alignment: .center)
                    Text("I seek the forgiveness of Allah the Magnificent and repent to Him.")
                        .font(GoldenType.secondary).foregroundColor(t.mutedColor)
                        .multilineTextAlignment(.center)
                }
            }
            Text("Fajr → morning adhkar → wird → daily ayah → istighfar. "
                 + "That spine is your Home.")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
        }
    }
}
