import SwiftUI
import Combine

/// Home = the worshipper's day, not a directory (blueprint §3–§4.2).
/// Fixed daily-spine order: prayer arch hero → (Ramadan) → due adhkar →
/// wird → daily ayah → tracker strip → istighfar Begin/Resume → Continue
/// doors → grouped Learn / Give / Explore → quiet footer. Completed items
/// quieten; the next due thing rises. One primary action per card.
/// Designs and the Feature Index are NOT here: packs live in
/// Me → Look & Feel, the index is internal QA only.
public struct HomeView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var dailyArabic = ""
    @State private var dailyTranslation = ""
    @State private var dailyRef = ""
    @State private var now = Date()
    private let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    public init() {}

    public var body: some View {
        ScreenScaffold(title: "Quran Tayiba") {
            prayerArchHero
            if store.ramadanMode { ramadanCard }
            dueAdhkarDoor
            wirdCard
            dailyAyahCard
            trackerStrip
            istighfarCard
            continueDoors
            learnGiveExplore
            QuietFooter()
        }
        .onReceive(timer) { now = $0 }
        .task {
            if store.prayerDay == nil { await store.refreshPrayer() }
            if let d = try? await QuranService.dailyAyah() {
                dailyArabic = d.arabic; dailyTranslation = d.translation; dailyRef = d.reference
            }
        }
    }

    // MARK: Band 1 — mihrab arch prayer hero (arch = prayer, §2.1 place 1)

    private var prayerArchHero: some View {
        VStack(spacing: 14) {
            Text("بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم")
                .font(.system(size: 22)).foregroundColor(t.goldColor)
                .padding(.top, 56)
            if let day = store.prayerDay, let next = day.nextPrayer(from: now) {
                Text("Next prayer").font(GoldenType.caption)
                    .foregroundColor(t.onPrimaryColor.opacity(0.8))
                Text(next.name).font(.system(size: 40, weight: .bold, design: .rounded))
                    .foregroundColor(t.onPrimaryColor)
                Text("in \(countdown(to: next.date))")
                    .font(.title3.monospacedDigit()).foregroundColor(t.goldColor)
                Text("\(store.city), \(store.country) · \(methodName)")
                    .font(GoldenType.caption)
                    .foregroundColor(t.onPrimaryColor.opacity(0.8))
                if !day.hijriDay.isEmpty {
                    Text("\(day.hijriDay) \(day.hijriMonth) \(day.hijriYear) AH")
                        .font(GoldenType.caption).foregroundColor(t.goldColor)
                }
                HStack(spacing: 8) {
                    ForEach(PrayerDay.orderedNames, id: \.self) { name in
                        VStack(spacing: 2) {
                            Text(name).font(.caption2)
                                .foregroundColor(t.onPrimaryColor.opacity(0.75))
                            Text(day.timings[name] ?? "—")
                                .font(.caption.bold()).monospacedDigit()
                                .foregroundColor(name == next.name
                                                 ? t.goldColor : t.onPrimaryColor)
                        }.frame(maxWidth: .infinity)
                    }
                }
                .padding(.top, 4)
            } else {
                Text(store.prayerError ?? "Loading prayer times…")
                    .foregroundColor(t.onPrimaryColor.opacity(0.85))
                    .multilineTextAlignment(.center)
                Button("Retry") { Task { await store.refreshPrayer() } }
                    .foregroundColor(t.goldColor)
            }
            // Home is pushed inside Tools, so switching tabs would
            // go nowhere; push the prayer hub in this stack instead.
            NavigationLink { PrayerHubView() } label: {
                Label("Open Prayer", systemImage: "clock")
                    .font(.headline).foregroundColor(t.frameDeepColor)
                    .frame(maxWidth: .infinity, minHeight: 50)
                    .background(t.goldColor)
                    .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.button))
            }
            .padding(.bottom, 6)
        }
        .padding(.horizontal, 28).padding(.bottom, 16)
        .frame(maxWidth: .infinity)
        .background(t.frameGradient)
        .clipShape(MihrabArchShape())
        .overlay(MihrabArchShape().stroke(t.goldColor.opacity(0.7), lineWidth: 1.5))
        .accessibilityElement(children: .contain)
    }

    private var methodName: String {
        CalculationMethod.all.first { $0.id == store.methodID }?.name ?? "Method"
    }

    private func countdown(to date: Date) -> String {
        let s = max(0, Int(date.timeIntervalSince(now)))
        return String(format: "%d:%02d:%02d", s / 3600, (s % 3600) / 60, s % 60)
    }

    private var ramadanCard: some View {
        NavigationLink { RamadanView() } label: {
            ResumeCard {
                VStack(alignment: .leading, spacing: 6) {
                    Label("Ramadan today", systemImage: "moon.stars")
                        .font(GoldenType.cardTitle).foregroundColor(t.textColor)
                    Text("Suhoor, iftar, taraweeh and giving — in one place.")
                        .font(GoldenType.secondary).foregroundColor(t.mutedColor)
                }
            }
        }.buttonStyle(.plain)
    }

    // MARK: Daily spine — due adhkar → wird → ayah → tracker → istighfar

    private var dueAdhkarDoor: some View {
        ResumeCard {
            VStack(alignment: .leading, spacing: 12) {
                SectionTitle(store.dueAdhkarTitle,
                             subtitle: "Due now · \(store.adhkarMinutes) minutes")
                Picker("Length", selection: $store.adhkarMinutes) {
                    Text("2 min").tag(2); Text("5 min").tag(5); Text("10 min").tag(10)
                }.pickerStyle(.segmented)
                NavigationLink {
                    AdhkarSetView(title: store.dueAdhkarTitle, items: dueItems)
                } label: {
                    Label("Begin \(store.dueAdhkarTitle.lowercased())",
                          systemImage: "sunrise")
                }
                .agPrimaryButton()
            }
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

    private var wirdCard: some View {
        ResumeCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    SectionTitle("Today's wird",
                                 subtitle: "\(store.wirdPagesPerDay) pages · khatmah")
                    if store.wirdDoneToday {
                        Label("Done", systemImage: "checkmark.circle.fill")
                            .font(GoldenType.secondary).foregroundColor(t.primaryColor)
                    }
                }
                GoldProgressRule(progress: store.wirdProgress)
                NavigationLink { ReaderView(surah: store.lastSurah) } label: {
                    Label(store.wirdDoneToday ? "Read more" : "Resume reading",
                          systemImage: "book.closed")
                }
                .agPrimaryButton()
                HStack {
                    Toggle("Wird complete today", isOn: $store.wirdDoneToday)
                        .font(GoldenType.secondary)
                    Spacer()
                    NavigationLink("Plan") { KhatmahPlannerView() }
                        .font(GoldenType.secondary)
                }
                Stepper("Pages per day: \(store.wirdPagesPerDay)",
                        value: $store.wirdPagesPerDay, in: 1...40)
                    .font(GoldenType.secondary)
            }
        }
    }

    /// Daily ayah: cream scripture field, half gold frame, shallow arch
    /// band heading (§2.1 place 2), Arabic first.
    private var dailyAyahCard: some View {
        VStack(spacing: 0) {
            HStack {
                Text("Ayah of the day").font(GoldenType.cardTitle)
                    .foregroundColor(t.onPrimaryColor)
                Spacer()
                Text(dailyRef).font(GoldenType.caption).foregroundColor(t.goldColor)
            }
            .padding(.horizontal, 20).padding(.top, 18).padding(.bottom, 12)
            .frame(maxWidth: .infinity)
            .background(t.frameGradient)
            .clipShape(ArchBandShape())
            ScriptureCard(frame: .half) {
                VStack(alignment: .leading, spacing: 12) {
                    if dailyArabic.isEmpty {
                        Text("Loading today's ayah…").foregroundColor(t.mutedColor)
                    } else {
                        ArabicText(dailyArabic, font: GoldenType.quran(size: 28))
                        Text(dailyTranslation).foregroundColor(t.mushafTextColor)
                    }
                    HStack(spacing: 18) {
                        NavigationLink("Read in context") {
                            ReaderView(surah: store.lastSurah)
                        }
                        NavigationLink("Ayah deck") { AyahDeckView() }
                        NavigationLink("For my heart") { AyahForMyHeartView() }
                        Spacer()
                        NavigationLink("Archive") { DailyAyahArchiveView() }
                    }
                    .font(GoldenType.secondary)
                }
            }
        }
    }

    private var trackerStrip: some View {
        AGCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Text("Today's prayers").font(GoldenType.cardTitle)
                        .foregroundColor(t.textColor)
                    Spacer()
                    NavigationLink("Tracker & qada") { TrackerView() }
                        .font(GoldenType.caption)
                }
                HStack(spacing: 8) {
                    ForEach(["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"], id: \.self) { name in
                        let done = store.prayerTracker[store.todayKey]?[name] ?? false
                        let excused = store.excusedToday.contains(name)
                        Button {
                            store.markPrayerToday(name, prayed: !done)
                        } label: {
                            VStack(spacing: 4) {
                                Image(systemName: done ? "checkmark.circle.fill"
                                      : (excused ? "minus.circle" : "circle"))
                                    .foregroundColor(done ? t.primaryColor : t.mutedColor)
                                Text(name).font(.caption2).foregroundColor(t.textColor)
                            }.frame(maxWidth: .infinity, minHeight: 48)
                        }
                        .accessibilityLabel("\(name), \(done ? "prayed" : (excused ? "excused" : "not marked"))")
                    }
                }
                Text("Excused days are penalty-free — mark them in the tracker.")
                    .font(GoldenType.caption).foregroundColor(t.mutedColor)
            }
        }
    }

    private var istighfarCard: some View {
        ResumeCard {
            VStack(alignment: .leading, spacing: 12) {
                SectionTitle("Istighfar",
                             subtitle: "A lifetime journey, private on this device")
                ArabicText("أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
                           font: .system(size: 24), color: t.textColor,
                           alignment: .center)
                NavigationLink { IstighfarView() } label: {
                    Label((store.counterCounts["istighfar-home"] ?? 0) > 0
                          ? "Resume istighfar" : "Begin istighfar",
                          systemImage: "circle.circle")
                }
                .agPrimaryButton()
                Text("Lifetime \(store.istighfarLifetime) · no leaderboard, no shame")
                    .font(GoldenType.caption).foregroundColor(t.mutedColor)
            }
        }
    }

    // MARK: Continue doors + grouped Learn / Give / Explore (Home placement)

    private var continueDoors: some View {
        VStack(alignment: .leading, spacing: 10) {
            GroupTitle("Continue")
            NavigationLink { ReaderView(surah: store.lastSurah) } label: {
                GroupedRow(icon: "book.closed", title: "Continue reading",
                           subtitle: SurahCatalog.surah(store.lastSurah)?.englishName)
            }.buttonStyle(.plain)
            NavigationLink { DailyPlanView() } label: {
                GroupedRow(icon: "list.bullet.clipboard", title: "Daily plan",
                           subtitle: "Blessed times through the day")
            }.buttonStyle(.plain)
        }
    }

    private var learnGiveExplore: some View {
        VStack(alignment: .leading, spacing: 10) {
            GroupTitle("Learn")
            NavigationLink { HadithView() } label: {
                GroupedRow(icon: "text.book.closed", title: "Hadith",
                           subtitle: "Nine collections, graded and sourced")
            }.buttonStyle(.plain)
            NavigationLink { SeerahView() } label: {
                GroupedRow(icon: "map", title: "Seerah",
                           subtitle: "Routes and collections")
            }.buttonStyle(.plain)
            NavigationLink { AcademyView() } label: {
                GroupedRow(icon: "graduationcap", title: "Learn pathways",
                           subtitle: "Academy, foundations, kids & Qaida")
            }.buttonStyle(.plain)
            NavigationLink { ELibraryView() } label: {
                GroupedRow(icon: "books.vertical", title: "E-library",
                           subtitle: "Foundations curriculum")
            }.buttonStyle(.plain)
            NavigationLink { GuideView() } label: {
                GroupedRow(icon: "bubble.left.and.bubble.right", title: "Guide",
                           subtitle: "Scripted answers from reviewed sources")
            }.buttonStyle(.plain)

            GroupTitle("Give").padding(.top, 8)
            NavigationLink { ZakatView() } label: {
                GroupedRow(icon: "banknote", title: "Zakat calculator",
                           subtitle: "Assumptions shown, nisab included")
            }.buttonStyle(.plain)
            NavigationLink { SadaqaView() } label: {
                GroupedRow(icon: "heart.circle", title: "Sadaqa & giving ledger",
                           subtitle: "Private record of your giving")
            }.buttonStyle(.plain)

            GroupTitle("Explore").padding(.top, 8)
            NavigationLink { HalalFinderView() } label: {
                GroupedRow(icon: "fork.knife", title: "Halal finder",
                           subtitle: "Food and restaurants")
            }.buttonStyle(.plain)
            NavigationLink { IslamicEventsView() } label: {
                GroupedRow(icon: "calendar", title: "Islamic events",
                           subtitle: "Hijri calendar and sacred days")
            }.buttonStyle(.plain)
            NavigationLink { CompanionStudioView() } label: {
                GroupedRow(icon: "leaf", title: "Your island & companion",
                           subtitle: "\(store.companionName) tends it as you remember Allah")
            }.buttonStyle(.plain)
        }
    }
}

/// Istighfar counter screen (daily spine step 7): phrase first, one orb,
/// intention label, exact save on interruption. Completion is quiet.
public struct IstighfarView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Istighfar") {
            ScriptureCard(frame: .half) {
                VStack(spacing: 16) {
                    ArabicText("أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
                               font: GoldenType.counterPhrase, alignment: .center)
                    Text("I seek the forgiveness of Allah the Magnificent and repent to Him.")
                        .font(GoldenType.secondary).foregroundColor(t.mutedColor)
                        .multilineTextAlignment(.center)
                    CounterOrb(count: store.counterCounts["istighfar-home"] ?? 0,
                               target: 100) {
                        store.incrementCounter("istighfar-home")
                    }
                    if (store.counterCounts["istighfar-home"] ?? 0) >= 100 {
                        CompletionArch(caption: "One hundred reached. May Allah accept it.")
                    }
                    Text("Lifetime \(store.istighfarLifetime) · kept private, exact count saved")
                        .font(GoldenType.caption).foregroundColor(t.mutedColor)
                    Button("Reset session") { store.counterCounts["istighfar-home"] = 0 }
                        .font(GoldenType.secondary)
                }
                .frame(maxWidth: .infinity)
            }
            SourceNote("Istighfar of the Prophet ﷺ — Abu Dawud and Tirmidhi, via Hisn al-Muslim.")
        }
    }
}

/// Native layered island scene (SceneKit/RealityKit 3D island is a labelled
/// upgrade path; this 2.5D scene is fully native, opaque, and never overlays
/// controls — fixing the prototype's companion-overlay defect).
public struct IslandSceneView: View {
    @Environment(\.agTokens) private var t
    public let progress: Double
    public init(progress: Double) { self.progress = progress }
    public var body: some View {
        ZStack {
            LinearGradient(colors: [t.surfaceColor, t.pageColor], startPoint: .top, endPoint: .bottom)
            Circle().fill(t.goldColor.opacity(0.85)).frame(width: 46, height: 46)
                .offset(x: 90, y: -52)
            Ellipse().fill(t.primaryColor).frame(width: 230, height: 74).offset(y: 42)
            Ellipse().fill(t.headerColor).frame(width: 150, height: 48).offset(y: 30)
            Image(systemName: "leaf.fill").font(.system(size: 34)).foregroundColor(t.accentColor)
                .offset(x: -44, y: 2)
            Image(systemName: "moon.stars.fill").font(.title2).foregroundColor(t.goldColor)
                .offset(x: 36, y: -6)
            VStack {
                Spacer()
                ProgressView(value: progress).tint(t.goldColor).padding(.horizontal, 28)
                Text("Island growth \(Int(progress * 100))%").font(.caption2).foregroundColor(t.mutedColor)
            }.padding(.bottom, 8)
        }
        .frame(height: 190).clipShape(RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(t.borderColor, lineWidth: 1))
        .accessibilityLabel("Island journey scene, \(Int(progress * 100)) percent grown")
    }
}

public struct CompanionStudioView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var style = "Emerald sash"
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Companion studio") {
            AGCard {
                VStack(spacing: 12) {
                    Image(systemName: "person.crop.circle.badge.checkmark")
                        .font(.system(size: 72)).foregroundColor(t.primaryColor)
                    TextField("Companion name", text: $store.companionName)
                        .textFieldStyle(.roundedBorder).multilineTextAlignment(.center)
                    Picker("Style", selection: $style) {
                        ForEach(["Emerald sash", "Golden trim", "Night cloak", "Sand robe"], id: \.self) { Text($0) }
                    }.pickerStyle(.segmented)
                    Text("Your companion encourages, never shames: gentle reminders, no streak-loss warnings, and it never covers controls.")
                        .font(.caption).foregroundColor(t.mutedColor).multilineTextAlignment(.center)
                }
            }
            PlaceholderNote("3D companion/island (SceneKit) is an upgrade path; this native studio + 2.5D island ship now. Original character art only.")
        }
    }
}

public struct AyahDeckView: View {
    @Environment(\.agTokens) private var t
    @State private var index = 0
    private let refs = [2, 94, 112, 36, 67, 18, 55, 93] // surah seeds for deck cards
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Ayah deck") {
            AGCard {
                VStack(spacing: 14) {
                    Text("Card \(index + 1) of \(refs.count)").font(.caption).foregroundColor(t.mutedColor)
                    if let s = SurahCatalog.surah(refs[index]) {
                        Text(s.englishName).font(.largeTitle.bold()).foregroundColor(t.textColor)
                        Text("Surah \(s.number) · \(s.ayahCount) ayahs · page \(s.startPage)")
                            .foregroundColor(t.mutedColor)
                        NavigationLink("Read this surah") { ReaderView(surah: s.number) }.agPrimaryButton()
                    }
                    HStack {
                        Button("Previous") { index = (index + refs.count - 1) % refs.count }
                        Spacer()
                        Button("Next card") { index = (index + 1) % refs.count }
                    }
                }
            }
            PlaceholderNote("Deck artwork is original medallion styling; favourite-card widget rotation is in Widgets (labelled).")
        }
    }
}

public struct DailyAyahArchiveView: View {
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Past days") {
            ForEach(0..<14, id: \.self) { offset in
                let date = Calendar.current.date(byAdding: .day, value: -offset, to: Date()) ?? Date()
                NavigationLink { DailyAyahDayView(date: date) } label: {
                    AGCard { Text(date, style: .date).foregroundColor(.primary) }
                }
            }
            PlaceholderNote("Editorial daily-ayah curation (NihAyet pattern) layers over the deterministic ayah; Friday Jumu'ah card appears on Fridays.")
        }
    }
}

public struct DailyAyahDayView: View {
    public let date: Date
    @State private var text = "Loading…"
    @State private var ref = ""
    public init(date: Date) { self.date = date }
    public var body: some View {
        ScreenScaffold(title: "Daily ayah") {
            AGCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text(ref).font(.caption)
                    Text(text).font(.title3).lineSpacing(8)
                }
            }
        }.task {
            if let d = try? await QuranService.dailyAyah(date: date) {
                text = d.arabic + "\n\n" + d.translation; ref = d.reference
            } else { text = "Offline — connect to load this day's ayah." }
        }
    }
}

public struct AyahForMyHeartView: View {
    @Environment(\.agTokens) private var t
    @State private var feeling = "Anxious"
    private let map: [String: (Int, Int, String)] = [
        "Anxious": (13, 28, "Verily, in the remembrance of Allah do hearts find rest."),
        "Grateful": (14, 7, "If you are grateful, I will surely increase you."),
        "Grieving": (2, 286, "Allah does not burden a soul beyond what it can bear."),
        "Hopeful": (39, 53, "Do not despair of the mercy of Allah."),
        "Lost": (93, 7, "And He found you lost and guided you."),
    ]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Ayah for my heart") {
            Picker("How is your heart?", selection: $feeling) {
                ForEach(Array(map.keys).sorted(), id: \.self) { Text($0) }
            }.pickerStyle(.segmented)
            if let hit = map[feeling] {
                AGCard {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Surah \(hit.0):\(hit.1)").font(.caption).foregroundColor(t.mutedColor)
                        Text(hit.2).font(.title3).foregroundColor(t.textColor)
                        NavigationLink("Read in context") { ReaderView(surah: hit.0) }
                    }
                }
            }
            SourceNote("Curated, sourced comfort ayahs — not therapy and not a fatwa. For distress, please also reach out to people you trust.")
        }
    }
}
