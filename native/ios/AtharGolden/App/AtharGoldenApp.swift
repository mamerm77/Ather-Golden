import SwiftUI

/// Quran Tayiba — fully native SwiftUI. Design/flow follow Mohammed's
/// Golden Quran screen recording (2026-12-15): Books · Audio · Alerts
/// · Tools · Quran floating pill tabs, grey ground, white cards,
/// brown primary. ATHAR extras live inside Tools/Books. Original
/// branding and artwork throughout; no copied assets or text.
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

/// Stable route registry, shared in spirit with Kotlin:
/// athar://quran/reader?surah=18 · athar://dashboard (or home) ·
/// athar://books · athar://audio · athar://alerts · athar://tools
/// (dhikr/prayer/me land in Tools, where ATHAR extras live).
/// Deep links land on the exact task in its canonical tab —
/// never on marketing, onboarding or a paywall.
public enum AppRoute {
    public static func handle(_ url: URL, store: AppStore) {
        guard url.scheme == "athar" else { return }
        switch url.host {
        case "quran":
            store.quranCoverResetToken += 1
            store.selectedTab = GoldenTab.quran.rawValue
            if let surah = URLComponents(url: url, resolvingAgainstBaseURL: false)?
                .queryItems?.first(where: { $0.name == "surah" })?.value,
               let n = Int(surah), (1...114).contains(n) {
                store.lastSurah = n
            }
        case "dashboard", "home": store.selectedTab = GoldenTab.dashboard.rawValue
        case "books": store.selectedTab = GoldenTab.books.rawValue
        case "audio": store.selectedTab = GoldenTab.audio.rawValue
        case "alerts": store.selectedTab = GoldenTab.alerts.rawValue
        case "tools", "dhikr", "prayer", "me":
            store.selectedTab = GoldenTab.tools.rawValue
        default:
            store.selectedTab = GoldenTab.dashboard.rawValue
        }
    }
}

/// Dashboard landing first, then the recording's five tabs —
/// Books · Audio · Alerts · Tools · Quran (rightmost) — in a
/// floating pill bar. See GoldenShellView.
public struct RootTabView: View {
    @EnvironmentObject private var store: AppStore
    public init() {}
    public var body: some View {
        GoldenShellView()
            .sheet(isPresented: .constant(!store.onboarded)) {
                OnboardingView().interactiveDismissDisabled()
            }
    }
}

/// Onboarding → Quran in seven steps: no account wall,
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
            store.selectedTab = GoldenTab.dashboard.rawValue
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
            Text("Quran Tayiba").font(GoldenType.title).foregroundColor(t.textColor)
            Text("A trace that remains. Quran, athkar, prayer, audio and "
                 + "books in one calm place.")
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
                         subtitle: "Golden is the main design; change anytime in Settings → Design packs")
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
            Text("Quran first, then Tools for athkar and prayer, Books "
                 + "for your library. That is the whole flow.")
                .font(GoldenType.caption).foregroundColor(t.mutedColor)
        }
    }
}
