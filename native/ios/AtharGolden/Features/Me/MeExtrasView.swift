import SwiftUI

/// Guide/AI guide, voice search, hifz (AI listening UI, recitation coach,
/// spaced review), Root Galaxy, dreams (gated), e-library/Foundations,
/// settings (language/fonts/notifications/accessibility/offline).
public struct GuideView: View {
    @Environment(\.agTokens) private var t
    @State private var messages: [(String, Bool)] = [
        ("Assalamu alaikum. I can guide you to features, explain how things work, and point you to sourced content. I never give fatwa — for personal rulings, please ask a qualified scholar.", false)
    ]
    @State private var draft = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Guide") {
            ForEach(Array(messages.enumerated()), id: \.offset) { _, message in
                AGCard {
                    Text(message.0).foregroundColor(t.textColor)
                        .frame(maxWidth: .infinity, alignment: message.1 ? .trailing : .leading)
                }
            }
            HStack {
                TextField("Ask about a feature…", text: $draft).textFieldStyle(.roundedBorder)
                Button("Send") { send() }.buttonStyle(.borderedProminent)
            }
            HStack(spacing: 12) {
                NavigationLink("Search everything") { UniversalSearchView() }
                NavigationLink("Zakat") { ZakatView() }
                NavigationLink("Qibla") { QiblaView() }
            }.font(.caption)
            PlaceholderNote("Scripted guide works offline now. Guardrailed AI assistant answers only from reviewed sources, cites them, and refuses fatwa/personal rulings.")
        }
    }
    private func send() {
        guard !draft.isEmpty else { return }
        let q = draft.lowercased(); draft = ""
        messages.append((q, true))
        let reply: String
        if q.contains("zakat") { reply = "Zakat calculator is in Me → Giving & zakat (or search “zakat”). It uses the 85g-gold nisab and 2.5% rate, with assumptions shown." }
        else if q.contains("qibla") { reply = "Qibla is in Prayer → Qibla, with compass, AR, satellite, globe and blind modes." }
        else if q.contains("warsh") || q.contains("qaloon") { reply = "Warsh and Qaloon join Quran → Mushaf editions when their licensed text is ready — we never substitute Hafs text for another riwayah." }
        else if q.contains("fatwa") || q.contains("halal") && q.contains("is it") { reply = "I can't give rulings. For personal questions, please ask a qualified scholar you trust." }
        else { reply = "Try Search everything — features and surahs are searchable by name, in Arabic and English." }
        messages.append((reply, false))
    }
}

public struct VoiceSearchView: View {
    @Environment(\.agTokens) private var t
    @State private var listening = false
    @State private var transcript = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Voice search") {
            AGCard {
                VStack(spacing: 16) {
                    Button { listening.toggle() } label: {
                        Image(systemName: listening ? "mic.fill" : "mic.circle.fill")
                            .font(.system(size: 72)).foregroundColor(listening ? .red : t.primaryColor)
                    }.accessibilityLabel(listening ? "Stop listening" : "Start voice search")
                    Text(listening ? "Listening… recite or say a surah name" : "Tap and recite — find the ayah")
                        .foregroundColor(t.mutedColor)
                    if !transcript.isEmpty { Text("“\(transcript)”").foregroundColor(t.textColor) }
                    TextField("Or type what you heard", text: $transcript).textFieldStyle(.roundedBorder)
                    NavigationLink("Search text") { QuranSearchView() }
                }
            }
            PlaceholderNote("Speech framework (SFSpeechRecognizer, on-device where available) + ayah matching; microphone permission is requested only here.")
        }
    }
}

public struct HifzView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Hifz") {
            ResumeCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionTitle("Memorise today",
                                 subtitle: "Hide & peek in the reader, exact ayah kept")
                    NavigationLink { ReaderView(surah: 67) } label: {
                        Label("Hide & peek — Al-Mulk", systemImage: "eye.slash")
                    }
                    .agPrimaryButton()
                }
            }
            TileGrid {
                NavigationLink { SpacedReviewView() } label: { HubTile(icon: "repeat.circle", title: "Review queue", subtitle: "Due portions, shame-free") }
                NavigationLink { ReaderView(surah: 36) } label: { HubTile(icon: "pencil.circle", title: "Word marking", subtitle: "Green ✓ · red oval") }
            }
            PlaceholderNote("AI listening and recitation coach are internal QA until the on-device recitation model passes review; audio never leaves the phone by default.")
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Mistake log & teacher sharing").font(.headline).foregroundColor(t.textColor)
                    Text("Marked words (green ✓ / red oval), listening mistakes and review history share with your teacher only when you export them.")
                        .foregroundColor(t.mutedColor)
                }
            }
        }
    }
}

public struct AIHifzListeningView: View {
    @Environment(\.agTokens) private var t
    @State private var listening = false
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "AI hifz listening") {
            AGCard {
                VStack(spacing: 16) {
                    Text("Recite from memory — mistakes highlight as you go.")
                        .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                    Button { listening.toggle() } label: {
                        Image(systemName: listening ? "stop.circle.fill" : "mic.circle.fill")
                            .font(.system(size: 72)).foregroundColor(listening ? .red : t.primaryColor)
                    }
                    Text(listening ? "Listening…" : "Choose a surah in the reader, hide verses, then recite.")
                        .font(.caption).foregroundColor(t.mutedColor)
                    NavigationLink("Open hide & peek reader") { ReaderView(surah: 36) }
                }
            }
            PlaceholderNote("On-device speech model tuned for recitation is the native ML follow-up; UI, mistake log and privacy rules ship now. Audio never leaves the phone by default.")
        }
    }
}

public struct RecitationCoachView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Recitation coach") {
            AGCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Tajweed feedback, rule by rule").font(.headline).foregroundColor(t.textColor)
                    ForEach([("Madd", TajweedColors.madd), ("Ghunnah", TajweedColors.ghunnah),
                             ("Qalqalah", TajweedColors.qalqalah), ("Idgham", TajweedColors.idgham),
                             ("Ikhfa'", TajweedColors.ikhfa)], id: \.0) { rule, hex in
                        HStack {
                            Circle().fill(Color(hex: hex)).frame(width: 14, height: 14)
                            Text(rule).foregroundColor(t.textColor)
                            Spacer()
                            Text("practise").font(.caption).foregroundColor(t.mutedColor)
                        }
                    }
                }
            }
            PlaceholderNote("Coach feedback is educational, from reviewer-confirmed tajweed rules; ijazah remains with human teachers.")
        }
    }
}

public struct SpacedReviewView: View {
    @Environment(\.agTokens) private var t
    @State private var queue = ["Al-Mulk 1–10", "Ya-Sin 1–12", "Al-Kahf 1–8", "Ar-Rahman 1–16"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Hifz spaced review") {
            ForEach(queue, id: \.self) { item in
                AGCard {
                    HStack {
                        Text(item).foregroundColor(t.textColor)
                        Spacer()
                        Button("Reviewed") { queue.removeAll { $0 == item } }.font(.caption.bold())
                    }
                }
            }
            if queue.isEmpty { AGCard { Text("All caught up. Barakallahu feek.").foregroundColor(t.mutedColor) } }
            PlaceholderNote("Spaced-repetition intervals adapt to your marking/mistake history; schedule stays private and shame-free.")
        }
    }
}

public struct RootGalaxyView: View {
    @Environment(\.agTokens) private var t
    @State private var root = "ر ح م"
    private let roots: [String: [String]] = [
        "ر ح م": ["رحمة mercy", "رحمن Most Merciful", "رحيم Most Compassionate", "أرحام wombs/kinship"],
        "ع ل م": ["علم knowledge", "عليم All-Knowing", "عالمين worlds", "معلّم teacher"],
        "س ل م": ["سلام peace", "إسلام submission", "مسلم Muslim", "سليم sound/whole"],
        "ك ت ب": ["كتاب book", "كتب He prescribed", "كاتب scribe", "مكتوب written"],
    ]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Root Galaxy") {
            Picker("Root", selection: $root) {
                ForEach(Array(roots.keys).sorted(), id: \.self) { Text($0).tag($0) }
            }.pickerStyle(.segmented)
            ZStack {
                Circle().fill(t.headerColor).frame(width: 120, height: 120)
                Text(root).font(.title2.bold()).foregroundColor(t.onPrimaryColor)
                ForEach(Array((roots[root] ?? []).enumerated()), id: \.offset) { i, word in
                    Text(word).font(.caption.bold()).foregroundColor(t.textColor)
                        .padding(8).background(t.cardColor).clipShape(Capsule())
                        .overlay(Capsule().stroke(t.goldColor, lineWidth: 1))
                        .offset(orbit(i, count: (roots[root] ?? []).count))
                }
            }.frame(height: 320)
            PlaceholderNote("Full root network from the licensed morphology dataset; galaxy renders natively (SwiftUI/SceneKit).")
        }
    }
    private func orbit(_ i: Int, count: Int) -> CGSize {
        let angle = Double(i) / Double(max(count, 1)) * 2 * Double.pi
        return CGSize(width: cos(angle) * 118, height: sin(angle) * 118)
    }
}

public struct DreamsView: View {
    @Environment(\.agTokens) private var t
    @State private var acknowledged = false
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Dreams") {
            if !acknowledged {
                AGCard {
                    VStack(alignment: .leading, spacing: 12) {
                        Label("With caution", systemImage: "moon.zzz.fill")
                            .font(.headline).foregroundColor(t.textColor)
                        Text("Dream interpretation is sensitive and easily misused. ATHAR shows only classical, sourced material with its limits stated, and never personal predictions.")
                            .foregroundColor(t.mutedColor)
                        Button("I understand — continue") { acknowledged = true }.agPrimaryButton()
                    }
                }
            } else {
                AGCard {
                    Text("Classical entries (Ibn Sirin tradition) appear here with sources and the reminder that most dreams are from the self or Shaytan, and good dreams are from Allah (Bukhari).")
                        .foregroundColor(t.textColor)
                }
                PlaceholderNote("Gated by design (Islambook pattern): reviewed content only, no AI dream readings.")
            }
        }
    }
}

public struct ELibraryView: View {
    @Environment(\.agTokens) private var t
    private let shelves = ["Foundations curriculum — Aqeedah, Fiqh, Seerah, Akhlaq",
                           "Quran sciences", "Hadith sciences", "Arabic language",
                           "Family & marriage", "History", "Kids shelf"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "E-library") {
            ForEach(shelves, id: \.self) { shelf in
                AGCard { HStack { Image(systemName: "book.fill").foregroundColor(t.primaryColor)
                    Text(shelf).foregroundColor(t.textColor) } }
            }
            PlaceholderNote("Licensed e-books with offline reading; Foundations curriculum is the structured path through the shelves.")
        }
    }
}

/// Searchable grouped settings (blueprint §4.6 step 9): change one
/// setting, return to the hub. Onboarding is replayable without reset.
public struct SettingsView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var theme: ThemeManager
    @Environment(\.agTokens) private var t
    @State private var query = ""
    @State private var replayOnboarding = false
    public init() {}
    private func shows(_ keywords: String) -> Bool {
        query.isEmpty || keywords.lowercased()
            .contains(query.lowercased())
    }
    public var body: some View {
        ScreenScaffold(title: "Settings") {
            TextField("Search settings — try “adhan” or “language”", text: $query)
                .textFieldStyle(.roundedBorder).frame(minHeight: 48)
            if shows("look feel design packs appearance theme simple mode") {
            SectionTitle("Look & Feel")
            NavigationLink { LookAndFeelView() } label: {
                GroupedRow(icon: "paintpalette", title: "Design packs",
                           subtitle: "Golden main · five launch packs",
                           value: theme.pack.name)
            }.buttonStyle(.plain)
            Picker("Appearance", selection: $theme.appearance) {
                ForEach(AppearanceMode.allCases) { Text($0.label).tag($0) }
            }.pickerStyle(.segmented)
            Toggle("Prayer-time auto-tint", isOn: $theme.prayerAutoTint)
            Toggle("Simple mode", isOn: $store.simpleMode)
            }
            if shows("language fonts arabic urdu reader size") {
            SectionTitle("Language & fonts", subtitle: "33-language framework; drafts labelled")
            Picker("Language", selection: $store.language) {
                ForEach(ContentData.languages, id: \.self) { Text($0).tag($0) }
            }.pickerStyle(.menu)
            Text("EN / AR / UR are complete; Bangla and Bahasa depth are in progress; remaining locales are translation drafts.")
                .font(.caption2).foregroundColor(t.mutedColor)
            HStack { Text("Reader Arabic size").font(.caption)
                Slider(value: $store.readerFontSize, in: 20...44, step: 1) }
            Text("Quran face: exact KFGQPC Uthmanic Hafs (bundled UthmanicHafs.ttf). Other riwayah prints need their licensed font files.")
                .font(.caption2).foregroundColor(t.mutedColor)
            }
            if shows("prayer notifications adhan method city ramadan") {
            SectionTitle("Prayer & notifications")
            HStack {
                TextField("City", text: $store.city).textFieldStyle(.roundedBorder)
                TextField("Country", text: $store.country).textFieldStyle(.roundedBorder)
            }
            Picker("Calculation method", selection: $store.methodID) {
                ForEach(CalculationMethod.all) { Text($0.name).tag($0.id) }
            }.pickerStyle(.menu)
            Toggle("Prayer notifications", isOn: $store.notificationsOn)
                .onChange(of: store.notificationsOn) { on in
                    if on {
                        Task {
                            _ = await NotificationService.requestAuthorization()
                            await store.refreshPrayer()
                        }
                    }
                }
            Toggle("Ramadan mode", isOn: $store.ramadanMode)
            Button("Refresh prayer times") { Task { await store.refreshPrayer() } }
            }
            if shows("accessibility privacy share counts offline") {
            SectionTitle("Accessibility & privacy")
            Toggle("Hide counts on share cards", isOn: $store.hideCountsOnShare)
            AGCard {
                Text("Touch Cloth / large-target mode, VoiceOver labels, Dynamic Type and RTL (AR/UR) are supported throughout. No ads, no tracking, no account required. Offline packs: surah audio + text cache per reciter/edition.")
                    .font(.caption).foregroundColor(t.mutedColor)
            }
            }
            if shows("content quality error report review onboarding replay") {
            SectionTitle("Content quality")
            AGCard {
                Text("Error-report workflow: long-press any ayah/dua to report; reports go to scholarly review, and corrected content ships with a review badge.")
                    .font(.caption).foregroundColor(t.mutedColor)
            }
            Button("Replay welcome tour") { replayOnboarding = true }
                .agSecondaryButton()
            }
        }
        .sheet(isPresented: $replayOnboarding) { OnboardingView() }
    }
}
