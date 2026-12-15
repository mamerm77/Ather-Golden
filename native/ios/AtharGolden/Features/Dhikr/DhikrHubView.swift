import SwiftUI

/// Dhikr hub — sequence (blueprint §4.5): due-now set first → counter →
/// phrase library → Hisn → duas → Names/hadith/calm. Four bands: due-now
/// resume → core grid → grouped Duas / Learn & calm / Make your own →
/// quiet footer. Seerah, Kids and Car mode are not Dhikr destinations
/// (canonical homes: Home Learn / contextual) and no longer tile here.
public struct DhikrHubView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Dhikr") {
            // Band 1 — due now
            ResumeCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionTitle(store.dueAdhkarTitle,
                                 subtitle: "Due now · \(store.adhkarMinutes) minutes · counted inline")
                    NavigationLink {
                        AdhkarSetView(title: store.dueAdhkarTitle, items: dueItems)
                    } label: {
                        Label("Begin \(store.dueAdhkarTitle.lowercased())",
                              systemImage: "sunrise")
                    }
                    .agPrimaryButton()
                }
            }
            // Band 2 — core grid
            TileGrid {
                NavigationLink { AdhkarSetView(title: "Morning adhkar", items: ContentData.morningAdhkar) } label: {
                    HubTile(icon: "sunrise", title: "Morning", subtitle: "Adhkar with counter")
                }
                NavigationLink { AdhkarSetView(title: "Evening adhkar", items: ContentData.eveningAdhkar) } label: {
                    HubTile(icon: "sunset", title: "Evening", subtitle: "Adhkar with counter")
                }
                NavigationLink { AdhkarSetView(title: "After salah", items: ContentData.afterSalahAdhkar) } label: {
                    HubTile(icon: "hands.sparkles", title: "After salah", subtitle: "33 · 33 · 33")
                }
                NavigationLink { TasbihView() } label: {
                    HubTile(icon: "circle.circle", title: "Tasbih counter",
                            subtitle: "Phrase, intention, focus")
                }
                NavigationLink { HisnView() } label: {
                    HubTile(icon: "shield", title: "Hisn al-Muslim",
                            subtitle: "Fortress of the Muslim")
                }
                NavigationLink { RabbanaView() } label: {
                    HubTile(icon: "text.quote", title: "40 Rabbana",
                            subtitle: "Quranic duas")
                }
            }
            // Band 3 — grouped list
            VStack(alignment: .leading, spacing: 10) {
                GroupTitle("Duas")
                NavigationLink { PersonalDuasView() } label: {
                    GroupedRow(icon: "person.text.rectangle", title: "My duas",
                               subtitle: "Write, save, restore")
                }.buttonStyle(.plain)
                NavigationLink { LovedOnesView() } label: {
                    GroupedRow(icon: "heart", title: "Loved ones",
                               subtitle: "A dua file for each person")
                }.buttonStyle(.plain)
                NavigationLink { RuqyahView() } label: {
                    GroupedRow(icon: "cross.case", title: "Ruqyah",
                               subtitle: "Quran and authentic sunnah, sourced")
                }.buttonStyle(.plain)
                NavigationLink { DuaWallView() } label: {
                    GroupedRow(icon: "hands.sparkles", title: "Dua wall",
                               subtitle: "Pray for someone")
                }.buttonStyle(.plain)

                GroupTitle("Learn & calm").padding(.top, 8)
                NavigationLink { NamesView() } label: {
                    GroupedRow(icon: "sparkles", title: "99 Names",
                               subtitle: "Learn and reflect")
                }.buttonStyle(.plain)
                NavigationLink { HadithView() } label: {
                    GroupedRow(icon: "text.book.closed", title: "Hadith",
                               subtitle: "Nine collections, graded")
                }.buttonStyle(.plain)
                NavigationLink { CalmView() } label: {
                    GroupedRow(icon: "wind", title: "Calm now",
                               subtitle: "Breathing, sleep, quiet sounds")
                }.buttonStyle(.plain)
                NavigationLink { WalkingTasbihView() } label: {
                    GroupedRow(icon: "figure.walk", title: "Walking tasbih",
                               subtitle: "Count as you walk")
                }.buttonStyle(.plain)

                GroupTitle("Make your own").padding(.top, 8)
                NavigationLink { CustomAthkarView() } label: {
                    GroupedRow(icon: "plus.circle", title: "Custom athkar",
                               subtitle: "Build a set with sources")
                }.buttonStyle(.plain)
            }
            QuietFooter(offlineLine: "Adhkar and counters work fully offline")
        }
    }

    private var dueItems: [DhikrItem] {
        switch store.dueAdhkarTitle {
        case "Evening adhkar": return ContentData.eveningAdhkar
        case "After salah": return ContentData.afterSalahAdhkar
        case "Before sleeping": return ContentData.sleepAdhkar
        default: return ContentData.morningAdhkar
        }
    }
}

public struct AdhkarSetView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public let title: String
    public let items: [DhikrItem]
    @State private var index = 0
    public init(title: String, items: [DhikrItem]) { self.title = title; self.items = items }
    public var body: some View {
        ScreenScaffold(title: title) {
            if index >= items.count {
                // Quiet completion (arch place 3): back returns to the hub,
                // nothing is demanded next (blueprint §4.2 step 8).
                CompletionArch(caption: "\(title) complete. May Allah accept it.")
                Button("Begin again") { index = 0 }.agSecondaryButton()
            } else if items.indices.contains(index) {
                let item = items[index]
                let key = "\(title)-\(index)"
                let count = store.counterCounts[key] ?? 0
                ScriptureCard(frame: .half) {
                    VStack(spacing: 14) {
                        Text("\(index + 1) of \(items.count)").font(.caption).foregroundColor(t.mutedColor)
                        GoldProgressRule(progress: Double(index) / Double(max(items.count, 1)))
                        ArabicText(item.arabic, font: GoldenType.devotionalArabic,
                                   alignment: .center)
                        Text(item.transliteration).font(.subheadline).italic()
                            .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                        Text(item.meaning).multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                        Text(item.source).font(.caption2).foregroundColor(t.goldTextColor)
                        CounterOrb(count: count, target: item.target) {
                            store.incrementCounter(key)
                            if count + 1 >= item.target {
                                DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) {
                                    index += 1
                                }
                            }
                        }
                        HStack {
                            Button("Previous") { index = max(0, index - 1) }.disabled(index == 0)
                            Spacer()
                            Button("Reset") { store.counterCounts[key] = 0 }
                            Spacer()
                            Button("Next") { index = min(items.count - 1, index + 1) }
                                .disabled(index >= items.count - 1)
                        }
                    }
                }
            }
            PlaceholderNote("Simplified listing + counting (Mohammed's direction): one dhikr, one orb, auto-advance. Full verified sets after scholarly review.")
        }
    }
}

public struct TasbihView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var selected = 0
    @State private var note = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Tasbih") {
            Picker("Dhikr", selection: $selected) {
                ForEach(Array(ContentData.tasbihPresets.enumerated()), id: \.offset) { i, item in
                    Text(item.transliteration).tag(i)
                }
            }.pickerStyle(.menu)
            let item = ContentData.tasbihPresets[selected]
            AGCard {
                VStack(spacing: 14) {
                    Text(item.arabic).font(.system(size: 30)).multilineTextAlignment(.center)
                        .foregroundColor(t.textColor)
                    Text(item.meaning).font(.caption).foregroundColor(t.mutedColor)
                        .multilineTextAlignment(.center)
                    CounterOrb(count: store.counterCounts["tasbih-\(selected)"] ?? 0, target: item.target) {
                        store.incrementCounter("tasbih-\(selected)")
                    }
                    Button("Reset counter") { store.counterCounts["tasbih-\(selected)"] = 0 }
                }
            }
            SectionTitle("Tasbih note", subtitle: "Attach a niyyah to this session")
            TextField("e.g. for my mother's health", text: $note).textFieldStyle(.roundedBorder)
            PlaceholderNote("Counter styles live in Me → Look & Feel; focus mode dims everything but the orb.")
        }
    }
}

public struct HisnView: View {
    @Environment(\.agTokens) private var t
    @State private var query = ""
    public init() {}
    private var shown: [(Int, String)] {
        Array(LibraryCatalog.hisnCategories.enumerated())
            .filter { query.isEmpty
                || $0.element.localizedCaseInsensitiveContains(query)
                || String($0.offset + 1) == query }
            .map { ($0.offset + 1, $0.element) }
    }
    public var body: some View {
        ScreenScaffold(title: "Hisn al-Muslim") {
            PlaceholderNote("114 categories — title only. The chapter text is licence-pending; no substitute dua is shown under a chapter.")
            TextField("Search categories, e.g. travel, sleep, debt",
                      text: $query).textFieldStyle(.roundedBorder)
            NavigationLink {
                AdhkarSetView(title: "Morning adhkar",
                              items: ContentData.morningAdhkar)
            } label: {
                AGCard { Text("Morning adhkar — open the counted set")
                    .foregroundColor(t.textColor) }
            }
            NavigationLink {
                AdhkarSetView(title: "Evening adhkar",
                              items: ContentData.eveningAdhkar)
            } label: {
                AGCard { Text("Evening adhkar — open the counted set")
                    .foregroundColor(t.textColor) }
            }
            ForEach(shown, id: \.0) { n, title in
                AGCard {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("\(n). \(title)").foregroundColor(t.textColor)
                        Text("Title only — text licence-pending.")
                            .font(.caption).foregroundColor(t.mutedColor)
                    }
                }
            }
        }
    }
}

public struct HadithView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Hadith") {
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("“Actions are but by intentions…”").font(.title3).foregroundColor(t.textColor)
                    Text("Sahih al-Bukhari 1 · Sahih Muslim 1907 — sample entry with grading and narrator chain in the full library.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
            }
            SectionTitle("9 collections")
            ForEach(ContentData.hadithCollections, id: \.self) { name in
                AGCard { Text(name).foregroundColor(t.textColor) }
            }
            PlaceholderNote("Full collections ship from verified datasets with grading shown; never ungraded or unsourced hadith.")
        }
    }
}

public struct NamesView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "99 Names of Allah") {
            TileGrid {
                ForEach(Array(ContentData.namesSample.enumerated()), id: \.offset) { _, name in
                    AGCard {
                        VStack(spacing: 6) {
                            Text(name.arabic).font(.title2).foregroundColor(t.goldTextColor)
                            Text(name.transliteration).font(.subheadline.bold()).foregroundColor(t.textColor)
                            Text(name.meaning).font(.caption).foregroundColor(t.mutedColor)
                                .multilineTextAlignment(.center)
                        }.frame(maxWidth: .infinity)
                    }
                }
            }
            PlaceholderNote("Sample of 12 shown; the full 99 with meanings and dua-by-Name ship after review of the verified list.")
        }
    }
}

public struct CalmView: View {
    @Environment(\.agTokens) private var t
    @State private var breathing = false
    @State private var scale: CGFloat = 1
    @State private var minutes = 5
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Calm Now") {
            AGCard {
                VStack(spacing: 16) {
                    ZStack {
                        Circle().fill(t.surfaceColor).frame(width: 190, height: 190)
                        Circle().stroke(t.goldColor, lineWidth: 2).frame(width: 190, height: 190)
                        Text(breathing ? "Breathe…" : "Calm")
                            .font(.headline).foregroundColor(t.textColor)
                    }.scaleEffect(scale)
                    Text("4 · 4 · 6 breathing with dhikr pacing").font(.caption).foregroundColor(t.mutedColor)
                    Button(breathing ? "Stop" : "Begin breathing") {
                        breathing.toggle()
                        if breathing {
                            withAnimation(.easeInOut(duration: 4).repeatForever(autoreverses: true)) { scale = 1.18 }
                        } else {
                            withAnimation(.easeOut(duration: 0.4)) { scale = 1 }
                        }
                    }.agPrimaryButton()
                }
            }
            SectionTitle("Sleep & meditation")
            Stepper("Sleep timer: \(minutes) min", value: $minutes, in: 1...120)
            ForEach(["Quran for sleep (Al-Mulk)", "Evening adhkar audio", "Ney / oud ambience", "Rain & night sounds"], id: \.self) { item in
                AGCard { HStack { Image(systemName: "moon.zzz.fill").foregroundColor(t.primaryColor)
                    Text(item).foregroundColor(t.textColor); Spacer()
                    Image(systemName: "play.circle").foregroundColor(t.mutedColor) } }
            }
            PlaceholderNote("Audio library is licensed/original recordings only; moments duas surface by time and place with consent.")
        }
    }
}

public struct WalkingTasbihView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Walking tasbih") {
            AGCard {
                VStack(spacing: 14) {
                    Image(systemName: "figure.walk").font(.system(size: 44)).foregroundColor(t.primaryColor)
                    Text("Each step, one dhikr. Large target, eyes-up design, haptic every 33.")
                        .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                    CounterOrb(count: store.counterCounts["walking"] ?? 0, target: 100) {
                        store.incrementCounter("walking")
                    }
                    Button("Reset") { store.counterCounts["walking"] = 0 }
                }
            }
            PlaceholderNote("Step-synced counting uses CoreMotion with permission; manual orb works without it.")
        }
    }
}

public struct SeerahView: View {
    @Environment(\.agTokens) private var t
    private let stops = ["Makkah — birth & revelation", "Taif", "Madinah — the Hijrah", "Badr", "Uhud", "Hudaybiyyah", "Conquest of Makkah", "Farewell sermon"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Seerah") {
            ForEach(Array(stops.enumerated()), id: \.offset) { i, stop in
                AGCard {
                    HStack(spacing: 12) {
                        ZStack { Circle().stroke(t.goldColor, lineWidth: 1.5).frame(width: 36, height: 36)
                            Text("\(i + 1)").font(.caption.bold()).foregroundColor(t.goldTextColor) }
                        Text(stop).foregroundColor(t.textColor)
                    }
                }
            }
            PlaceholderNote("Seerah routes/collections from sourced texts with maps; no dramatised or unsourced narratives.")
        }
    }
}

public struct CarModeView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Car mode") {
            AGCard {
                VStack(spacing: 16) {
                    Image(systemName: "car.fill").font(.system(size: 52)).foregroundColor(t.primaryColor)
                    Text("Eyes on the road. Audio-first: adhkar, Quran and duas play hands-free; two giant targets only.")
                        .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                    Button("Play morning adhkar") {}.agPrimaryButton()
                    Button("Play Al-Kahf") {}.buttonStyle(.bordered)
                }
            }
            PlaceholderNote("CarPlay entitlement + driving-focus integration are native follow-ups; do not interact while driving.")
        }
    }
}

public struct KidsView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Kids & Qaida") {
            TileGrid {
                HubTile(icon: "textformat.abc", title: "Qaida Noorania", subtitle: "Letters & sounds")
                HubTile(icon: "book.fill", title: "Kids stories", subtitle: "Prophets, sourced")
                HubTile(icon: "star.fill", title: "Short surahs", subtitle: "Listen & repeat")
                HubTile(icon: "heart.fill", title: "Duas for kids", subtitle: "Daily duas")
            }
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن هـ و ي")
                        .font(.title3).foregroundColor(t.textColor)
                        .frame(maxWidth: .infinity, alignment: .trailing)
                    Text("Tap a letter to hear it (licensed/original audio).").font(.caption).foregroundColor(t.mutedColor)
                }
            }
            SourceNote("Safeguarding first: no ads, no chat, no external links, parental gate for settings.")
        }
    }
}

public struct CustomAthkarView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var arabic = ""
    @State private var meaning = ""
    @State private var target = 33
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Custom athkar") {
            SectionTitle("Build your own")
            TextField("Arabic text", text: $arabic).textFieldStyle(.roundedBorder)
            TextField("Meaning / transliteration", text: $meaning).textFieldStyle(.roundedBorder)
            Stepper("Target: \(target)", value: $target, in: 1...1000)
            Button("Add to my athkar") {
                guard !arabic.isEmpty else { return }
                store.customAthkar.append(DhikrItem(arabic: arabic, transliteration: meaning,
                                                    meaning: meaning, target: target, source: "Custom"))
                arabic = ""; meaning = ""
            }.agPrimaryButton()
            if !store.customAthkar.isEmpty {
                NavigationLink { AdhkarSetView(title: "My athkar", items: store.customAthkar) } label: {
                    AGCard { Text("Open my athkar (\(store.customAthkar.count))").foregroundColor(t.textColor) }
                }
                ForEach(store.customAthkar) { item in
                    AGCard { Text(item.arabic).foregroundColor(t.textColor) }
                }
            }
        }
    }
}

public struct LovedOnesView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var name = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Loved ones") {
            HStack {
                TextField("Name, e.g. Mother", text: $name).textFieldStyle(.roundedBorder)
                Button("Add") {
                    guard !name.isEmpty else { return }
                    store.lovedOnes.append(name); name = ""
                }.buttonStyle(.borderedProminent)
            }
            ForEach(store.lovedOnes, id: \.self) { person in
                AGCard {
                    VStack(alignment: .leading, spacing: 6) {
                        Label(person, systemImage: "heart.fill").foregroundColor(t.textColor)
                        Text("Dua file: health, forgiveness, Jannah — tap to count 33 salawat for \(person).")
                            .font(.caption).foregroundColor(t.mutedColor)
                        CounterOrb(count: store.counterCounts["loved-\(person)"] ?? 0, target: 33) {
                            store.incrementCounter("loved-\(person)")
                        }.frame(maxWidth: .infinity)
                    }
                }
            }
            if store.lovedOnes.isEmpty {
                AGCard { Text("Add the people you make dua for. Files stay private on this device.").foregroundColor(t.mutedColor) }
            }
        }
    }
}

public struct RuqyahView: View {
    @Environment(\.agTokens) private var t
    private let items = ["Al-Fatiha", "Ayat al-Kursi (2:255)", "Last two ayahs of Al-Baqarah", "Al-Ikhlas, Al-Falaq, An-Nas", "Morning/evening protection adhkar"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Ruqyah") {
            ForEach(items, id: \.self) { item in
                AGCard { HStack { Image(systemName: "shield.fill").foregroundColor(t.primaryColor)
                    Text(item).foregroundColor(t.textColor); Spacer()
                    Image(systemName: "play.circle").foregroundColor(t.mutedColor) } }
            }
            SourceNote("Ruqyah from Quran and authentic sunnah only, with sources; not a substitute for medical care.")
        }
    }
}

public struct RabbanaView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "40 Rabbana duas") {
            Text("40 distinct Quranic supplications by reference. Tap one to read its Arabic in the Mushaf — never retyped here.")
                .font(.subheadline).foregroundColor(t.mutedColor)
            ForEach(LibraryCatalog.rabbana) { dua in
                Button {
                    let parts = dua.ref.split(separator: ":")
                    if let surah = parts.first.flatMap({ Int($0) }) {
                        store.lastSurah = surah
                    }
                    store.quranCoverResetToken += 1
                    store.selectedTab = GoldenTab.quran.rawValue
                } label: {
                    AGCard {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("\(dua.n). \(dua.title)")
                                    .foregroundColor(t.textColor)
                                Text("Quran \(dua.ref) · open in reader")
                                    .font(.caption)
                                    .foregroundColor(t.goldTextColor)
                            }
                            Spacer()
                            Image(systemName: "chevron.right")
                                .foregroundColor(t.mutedColor)
                        }
                    }
                }
                .buttonStyle(.plain)
            }
        }
    }
}

public struct PersonalDuasView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var title = ""
    @State private var body_ = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "My duas") {
            TextField("Title", text: $title).textFieldStyle(.roundedBorder)
            TextEditor(text: $body_).frame(height: 100)
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(t.borderColor, lineWidth: 1))
            Button("Save dua") {
                guard !body_.isEmpty else { return }
                store.personalDuas.append(DuaItem(title: title.isEmpty ? "My dua" : title,
                                                  arabic: "", translation: body_, source: "Personal"))
                title = ""; body_ = ""
            }.agPrimaryButton()
            ForEach(store.personalDuas) { dua in
                AGCard {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(dua.title).font(.headline).foregroundColor(t.textColor)
                        Text(dua.translation).foregroundColor(t.mutedColor)
                    }
                }
            }
            PlaceholderNote("Personal duas restore from your on-device backup/export; nothing leaves the phone without your action.")
        }
    }
}

public struct MissedRakahView: View {
    @Environment(\.agTokens) private var t
    @State private var scenario = "Forgot a rakah"
    private let guidance: [String: String] = [
        "Forgot a rakah": "Stand and complete the missed rakah, then perform sujud as-sahw (two prostrations) before or after taslim per your school — details with evidences in the full guide.",
        "Unsure of count": "Build on certainty (the lesser number), complete the prayer, then sujud as-sahw. (Muslim)",
        "Missed tashahhud": "If you stood fully, continue and do sujud as-sahw before taslim; if still sitting, return to tashahhud.",
        "Extra rakah": "If you realise during it, sit immediately, tashahhud, taslim, then sujud as-sahw.",
    ]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Missed rakah guide") {
            Picker("What happened?", selection: $scenario) {
                ForEach(Array(guidance.keys).sorted(), id: \.self) { Text($0) }
            }.pickerStyle(.menu)
            AGCard { Text(guidance[scenario] ?? "").foregroundColor(t.textColor) }
            SourceNote("Educational summary with evidences; for personal rulings ask a qualified scholar.")
        }
    }
}
