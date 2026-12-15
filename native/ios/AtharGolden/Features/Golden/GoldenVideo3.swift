import SwiftUI
#if canImport(UIKit)
import UIKit
#endif
#if canImport(AVFoundation)
import AVFoundation
#endif

// MARK: - Golden Quran video3 gaps (native mirror)
//
// Misbaha (beads / tap-anywhere / loops / trophy / daily goal),
// dhikr list + search + target editing + custom dhikr + after-prayer
// reminders, Misbaha settings, a clearly SIMULATED competition,
// progress levels + 75 badges + statistics, Tools explore, Islamic
// calendar, 99 Names expand/share, Zakat simple/advanced, Ramadan
// make-up years, Qaida (17 lessons) and Quran Kids (10 worlds).
// Everything is original Quran Tayiba work: no copied artwork, text
// or branding. Competition rows are sample data, labelled as such —
// never presented as real people. Zakat metal prices are manual /
// sample-labelled. Counts and progress are real, on-device only.

/// Small persisted helpers shared by the video3 screens.
public enum V3Store {
    private static var defaults: UserDefaults { UserDefaults.standard }
    public static func bool(_ key: String, _ fallback: Bool = false) -> Bool {
        defaults.object(forKey: "ag.v3." + key) as? Bool ?? fallback
    }
    public static func setBool(_ key: String, _ value: Bool) {
        defaults.set(value, forKey: "ag.v3." + key)
    }
    public static func int(_ key: String, _ fallback: Int = 0) -> Int {
        defaults.object(forKey: "ag.v3." + key) as? Int ?? fallback
    }
    public static func setInt(_ key: String, _ value: Int) {
        defaults.set(value, forKey: "ag.v3." + key)
    }
    public static func string(_ key: String, _ fallback: String = "") -> String {
        defaults.string(forKey: "ag.v3." + key) ?? fallback
    }
    public static func setString(_ key: String, _ value: String) {
        defaults.set(value, forKey: "ag.v3." + key)
    }
    public static func stringSet(_ key: String) -> Set<String> {
        Set(GoldenStringList.decode(string(key, "[]")))
    }
    public static func setStringSet(_ key: String, _ value: Set<String>) {
        setString(key, GoldenStringList.encode(Array(value).sorted()))
    }
    public static func clearAll() {
        for key in defaults.dictionaryRepresentation().keys
        where key.hasPrefix("ag.v3.") {
            defaults.removeObject(forKey: key)
        }
    }
    public static var todayKey: String { TayibaReadingLog.dayKey() }
}

/// Original confetti: falling gold/emerald/bronze shapes drawn in
/// code, used for Qaida/Kids completion. No copied artwork.
public struct V3Confetti: View {
    @Environment(\.agTokens) private var t
    @State private var fall = false
    public init() {}
    public var body: some View {
        GeometryReader { geo in
            ZStack {
                ForEach(0..<36, id: \.self) { i in
                    let x = geo.size.width * CGFloat((i * 37) % 100) / 100
                    let delay = Double(i % 9) * 0.07
                    Group {
                        if i % 3 == 0 {
                            Circle().fill(color(i))
                                .frame(width: 9, height: 9)
                        } else {
                            RoundedRectangle(cornerRadius: 2)
                                .fill(color(i))
                                .frame(width: 7, height: 12)
                        }
                    }
                    .rotationEffect(.degrees(fall ? Double((i * 53) % 360) : 0))
                    .position(x: x,
                              y: fall ? geo.size.height + 24
                                      : -24 - CGFloat(i % 5) * 18)
                    .animation(.easeIn(duration: 1.6).delay(delay),
                               value: fall)
                }
            }
        }
        .allowsHitTesting(false)
        .onAppear { fall = true }
        .accessibilityHidden(true)
    }
    private func color(_ i: Int) -> Color {
        switch i % 4 {
        case 0: return t.goldColor
        case 1: return t.primaryColor
        case 2: return Color(hex: "#2E7D5B")
        default: return Color(hex: "#B7791F")
        }
    }
}

// MARK: - Misbaha catalogue

public struct V3Dhikr: Identifiable, Equatable {
    public let id: String
    public let arabic: String
    public let transliteration: String
    public let meaning: String
    public let defaultTarget: Int
    public let source: String
    public let isCustom: Bool
    /// Counter key in AppStore.counterCounts. The istighfar key
    /// contains "istighfar" so the lifetime journey stays in step.
    public var counterKey: String { "v3-" + id }
}

public enum V3DhikrCatalogue {
    public static let builtIn: [V3Dhikr] = [
        V3Dhikr(id: "istighfar",
                arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
                transliteration: "Astaghfirullahal-'azim wa atubu ilayh",
                meaning: "I seek the forgiveness of Allah the Magnificent and repent to Him.",
                defaultTarget: 100, source: "Istighfar (Abu Dawud, Tirmidhi)",
                isCustom: false),
        V3Dhikr(id: "subhanallah", arabic: "سُبْحَانَ اللَّهِ",
                transliteration: "SubhanAllah",
                meaning: "Glory be to Allah.",
                defaultTarget: 33, source: "After-salah adhkar (Muslim)",
                isCustom: false),
        V3Dhikr(id: "alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ",
                transliteration: "Alhamdulillah",
                meaning: "All praise is for Allah.",
                defaultTarget: 33, source: "After-salah adhkar (Muslim)",
                isCustom: false),
        V3Dhikr(id: "allahuakbar", arabic: "اللَّهُ أَكْبَرُ",
                transliteration: "Allahu akbar",
                meaning: "Allah is the Greatest.",
                defaultTarget: 33, source: "After-salah adhkar (Muslim)",
                isCustom: false),
        V3Dhikr(id: "tahlil", arabic: "لَا إِلَهَ إِلَّا اللَّهُ",
                transliteration: "La ilaha illallah",
                meaning: "None worthy of worship but Allah.",
                defaultTarget: 100, source: "Tahlil", isCustom: false),
        V3Dhikr(id: "salawat",
                arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
                transliteration: "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad",
                meaning: "O Allah, send blessings upon Muhammad and the family of Muhammad.",
                defaultTarget: 100, source: "Salawat", isCustom: false),
        V3Dhikr(id: "hawqala",
                arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
                transliteration: "La hawla wa la quwwata illa billah",
                meaning: "There is no might and no power except with Allah.",
                defaultTarget: 100, source: "Hawqala (Bukhari, Muslim)",
                isCustom: false),
        V3Dhikr(id: "hasbunallah",
                arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
                transliteration: "Hasbunallahu wa ni'mal-wakil",
                meaning: "Allah is sufficient for us, and He is the best Disposer of affairs.",
                defaultTarget: 100, source: "Quran 3:173", isCustom: false),
    ]

    public static func all(store: AppStore) -> [V3Dhikr] {
        var out = builtIn
        for (i, item) in store.customAthkar.enumerated() {
            out.append(V3Dhikr(
                id: "custom-\(i)", arabic: item.arabic,
                transliteration: item.transliteration,
                meaning: item.meaning,
                defaultTarget: max(1, item.target),
                source: "Your custom dhikr", isCustom: true))
        }
        return out
    }

    public static func target(for dhikr: V3Dhikr) -> Int {
        let override = V3Store.int("target." + dhikr.id, 0)
        return override > 0 ? override : dhikr.defaultTarget
    }
    public static func setTarget(_ target: Int, for dhikr: V3Dhikr) {
        V3Store.setInt("target." + dhikr.id, max(1, target))
    }
}

// MARK: - Misbaha

public struct GoldenMisbahaView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage("ag.v3.selectedDhikr") private var selectedID = "istighfar"
    @AppStorage("ag.v3.dailyGoal") private var dailyGoal = 300
    @AppStorage("ag.v3.tapAnywhere") private var tapAnywhere = true
    @AppStorage("ag.v3.vibration") private var vibration = true
    @AppStorage("ag.v3.celebratedDay") private var celebratedDay = ""
    @State private var query = ""
    @State private var showGoalComplete = false
    @State private var editingTarget: V3Dhikr?
    @State private var targetDraft = 33
    @State private var newArabic = ""
    @State private var newTranslit = ""
    @State private var newTarget = 33
    @State private var reminderTick = 0
    public init() {}

    private var catalogue: [V3Dhikr] { V3DhikrCatalogue.all(store: store) }
    private var selected: V3Dhikr {
        catalogue.first { $0.id == selectedID } ?? catalogue[0]
    }
    private func count(_ dhikr: V3Dhikr) -> Int {
        store.counterCounts[dhikr.counterKey] ?? 0
    }
    private var target: Int { V3DhikrCatalogue.target(for: selected) }
    private var loops: Int { target > 0 ? count(selected) / target : 0 }
    private var inLoop: Int { target > 0 ? count(selected) % target : 0 }
    private var totalAll: Int {
        catalogue.reduce(0) { $0 + count($1) }
    }
    private var todayCount: Int {
        store.dailyStats[store.todayKey]?["misbaha"] ?? 0
    }
    private var goalMet: Bool { dailyGoal > 0 && todayCount >= dailyGoal }
    private var filtered: [V3Dhikr] {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        guard !q.isEmpty else { return catalogue }
        return catalogue.filter {
            $0.transliteration.lowercased().contains(q)
                || $0.meaning.lowercased().contains(q)
                || $0.arabic.contains(query)
        }
    }

    public var body: some View {
        GScreen("Misbaha",
                subtitle: "Beads, loops and a gentle daily goal",
                showBack: true) {
            chips
            counterCard
            goalCard
            dhikrList
            addCustomCard
            reminderCard
            NavigationLink { GoldenMisbahaSettingsView() } label: {
                GRow(icon: "gearshape", title: "Misbaha settings",
                     subtitle: "General, counter, sound and your data")
            }
            NavigationLink { GoldenCompetitionView() } label: {
                GRow(icon: "trophy", title: "Dhikr competition",
                     subtitle: "Simulated sample boards — no real people")
            }
        }
        .sheet(isPresented: $showGoalComplete) { goalCompleteSheet }
        .sheet(item: $editingTarget) { dhikr in
            targetEditor(dhikr)
        }
    }

    private var chips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(catalogue) { dhikr in
                    GChip(shortName(dhikr),
                          selected: dhikr.id == selected.id) {
                        selectedID = dhikr.id
                    }
                }
            }
            .padding(.vertical, 2)
        }
    }
    private func shortName(_ dhikr: V3Dhikr) -> String {
        dhikr.transliteration.split(separator: " ").first
            .map(String.init) ?? dhikr.transliteration
    }

    private var counterCard: some View {
        GCard {
            VStack(spacing: 14) {
                Text(selected.arabic)
                    .font(GoldenType.quran(size: 30))
                    .foregroundColor(t.textColor)
                    .multilineTextAlignment(.center)
                Text(selected.transliteration)
                    .font(.subheadline.weight(.semibold))
                    .foregroundColor(t.primaryColor)
                    .multilineTextAlignment(.center)
                Text(selected.meaning)
                    .font(.footnote).foregroundColor(t.mutedColor)
                    .multilineTextAlignment(.center)
                beadRing
                HStack(spacing: 18) {
                    stat("\(inLoop)", "of \(target)")
                    stat("\(loops)", loops == 1 ? "loop" : "loops")
                    stat("\(count(selected))", "this dhikr")
                    stat("\(totalAll)", "total")
                }
                Text(tapAnywhere
                     ? "Tap anywhere on this card to count"
                     : "Tap the beads to count")
                    .font(.caption).foregroundColor(t.mutedColor)
                HStack(spacing: 12) {
                    GWhitePill(title: "Undo", icon: "arrow.uturn.backward") {
                        undo()
                    }
                    GBrownPill(title: "Count", icon: "plus") { tap() }
                    GWhitePill(title: "Reset", icon: "arrow.counterclockwise") {
                        store.counterCounts[selected.counterKey] = 0
                    }
                }
                Text("Source: \(selected.source)")
                    .font(.caption2).foregroundColor(t.mutedColor)
            }
            .frame(maxWidth: .infinity)
        }
        .contentShape(Rectangle())
        .onTapGesture { if tapAnywhere { tap() } }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(
            "\(selected.transliteration), \(inLoop) of \(target), "
            + "\(loops) loops. Tap to count.")
    }

    /// 33-bead ring; filled beads follow progress through the
    /// current loop (scaled when the target is not 33).
    private var beadRing: some View {
        let beads = 33
        let filled = target > 0
            ? Int((Double(inLoop) / Double(target) * Double(beads)).rounded())
            : 0
        return ZStack {
            ForEach(0..<beads, id: \.self) { i in
                let angle = Double(i) / Double(beads) * 2 * Double.pi
                    - Double.pi / 2
                Circle()
                    .fill(i < filled ? t.goldColor
                          : t.primaryColor.opacity(0.16))
                    .overlay(Circle().stroke(
                        t.primaryColor.opacity(0.35), lineWidth: 1))
                    .frame(width: i == 0 ? 20 : 15,
                           height: i == 0 ? 20 : 15)
                    .offset(x: CGFloat(cos(angle)) * 92,
                            y: CGFloat(sin(angle)) * 92)
            }
            VStack(spacing: 2) {
                Text("\(inLoop)")
                    .font(.system(size: 52, weight: .bold))
                    .foregroundColor(t.primaryColor)
                    .monospacedDigit()
                Text("of \(target)")
                    .font(.subheadline).foregroundColor(t.mutedColor)
                if loops > 0 {
                    Label("\(loops) \(loops == 1 ? "loop" : "loops")",
                          systemImage: "arrow.triangle.2.circlepath")
                        .font(.caption.weight(.bold))
                        .foregroundColor(t.goldTextColor)
                }
            }
        }
        .frame(width: 224, height: 224)
        .contentShape(Circle())
        .onTapGesture { if !tapAnywhere { tap() } }
    }

    private func stat(_ value: String, _ label: String) -> some View {
        VStack(spacing: 1) {
            Text(value).font(.headline).foregroundColor(t.textColor)
                .monospacedDigit()
            Text(label).font(.caption2).foregroundColor(t.mutedColor)
        }
        .frame(maxWidth: .infinity)
    }

    private func tap() {
        store.incrementCounter(selected.counterKey)
        if vibration {
            #if canImport(UIKit)
            let done = target > 0 && count(selected) % target == 0
            UIImpactFeedbackGenerator(style: done ? .heavy : .light)
                .impactOccurred()
            #endif
        }
        if goalMet && celebratedDay != V3Store.todayKey {
            celebratedDay = V3Store.todayKey
            showGoalComplete = true
        }
    }
    private func undo() {
        let current = count(selected)
        if current > 0 {
            store.counterCounts[selected.counterKey] = current - 1
        }
    }

    private var goalCard: some View {
        GCard {
            HStack(spacing: 14) {
                Image(systemName: goalMet ? "trophy.fill" : "trophy")
                    .font(.title2)
                    .foregroundColor(goalMet ? t.goldColor : t.mutedColor)
                    .frame(width: 48, height: 48)
                    .background(t.goldColor.opacity(goalMet ? 0.22 : 0.10))
                    .clipShape(Circle())
                VStack(alignment: .leading, spacing: 5) {
                    Text(goalMet ? "Daily goal complete — MashaAllah"
                                 : "Today's dhikr goal")
                        .font(.headline).foregroundColor(t.textColor)
                    GoldProgressRule(
                        progress: dailyGoal > 0
                            ? min(1, Double(todayCount) / Double(dailyGoal))
                            : 0)
                    Text("\(todayCount) of \(dailyGoal) today · "
                         + "lifetime istighfar \(store.istighfarLifetime)")
                        .font(.footnote).foregroundColor(t.mutedColor)
                }
                Stepper("", value: $dailyGoal, in: 33...10000, step: 33)
                    .labelsHidden()
                    .accessibilityLabel("Daily goal, \(dailyGoal)")
            }
        }
    }

    private var goalCompleteSheet: some View {
        NavigationStack {
            ZStack {
                VStack(spacing: 16) {
                    Image(systemName: "trophy.fill")
                        .font(.system(size: 56))
                        .foregroundColor(t.goldColor)
                    Text("MashaAllah!")
                        .font(.system(size: 32, weight: .bold))
                        .foregroundColor(t.textColor)
                    Text("You reached today's dhikr goal of \(dailyGoal). "
                         + "May Allah accept it and keep your heart "
                         + "in remembrance.")
                        .multilineTextAlignment(.center)
                        .foregroundColor(t.mutedColor)
                    ShareLink(item: "MashaAllah — I completed today's "
                              + "dhikr goal in Quran Tayiba. "
                              + "May Allah accept it from us all.") {
                        Label("Share the good news",
                              systemImage: "square.and.arrow.up")
                            .font(.headline)
                            .foregroundColor(t.onPrimaryColor)
                            .frame(maxWidth: .infinity, minHeight: 54)
                            .background(t.primaryColor)
                            .clipShape(Capsule())
                    }
                    GBrownPill(title: "Continue counting") {
                        showGoalComplete = false
                    }
                }
                .padding(24)
                V3Confetti()
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Daily goal")
            .navigationBarTitleDisplayMode(.inline)
        }
        .presentationDetents([.medium])
    }

    private var dhikrList: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Dhikr", trailing: "\(filtered.count) shown")
            TextField("Search dhikr or meaning", text: $query)
                .textFieldStyle(.roundedBorder)
                .frame(minHeight: 44)
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(filtered.enumerated()),
                            id: \.element.id) { i, dhikr in
                        HStack(spacing: 10) {
                            Button {
                                selectedID = dhikr.id
                            } label: {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(dhikr.transliteration)
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundColor(t.textColor)
                                        .multilineTextAlignment(.leading)
                                    Text("\(count(dhikr)) counted · "
                                         + "target \(V3DhikrCatalogue.target(for: dhikr))"
                                         + (dhikr.isCustom ? " · custom" : ""))
                                        .font(.caption)
                                        .foregroundColor(t.mutedColor)
                                }
                                .frame(maxWidth: .infinity,
                                       alignment: .leading)
                            }
                            .buttonStyle(.plain)
                            if dhikr.id == selected.id {
                                Image(systemName: "checkmark.circle.fill")
                                    .foregroundColor(t.primaryColor)
                            }
                            Button {
                                targetDraft =
                                    V3DhikrCatalogue.target(for: dhikr)
                                editingTarget = dhikr
                            } label: {
                                Image(systemName: "pencil.circle")
                                    .foregroundColor(t.primaryColor)
                            }
                            .accessibilityLabel(
                                "Edit target for \(dhikr.transliteration)")
                        }
                        .padding(.vertical, 6)
                        if i < filtered.count - 1 { Divider() }
                    }
                    if filtered.isEmpty {
                        Text("No dhikr matches “\(query)”.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                            .padding(.vertical, 8)
                    }
                }
            }
        }
    }

    private func targetEditor(_ dhikr: V3Dhikr) -> some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 16) {
                Text(dhikr.arabic)
                    .font(GoldenType.quran(size: 26))
                    .foregroundColor(t.textColor)
                Text(dhikr.transliteration)
                    .font(.headline).foregroundColor(t.textColor)
                Stepper("Target per loop: \(targetDraft)",
                        value: $targetDraft, in: 1...10000)
                HStack(spacing: 8) {
                    ForEach([33, 99, 100, 500, 1000], id: \.self) { value in
                        GChip("\(value)", selected: targetDraft == value) {
                            targetDraft = value
                        }
                    }
                }
                GBrownPill(title: "Save target") {
                    V3DhikrCatalogue.setTarget(targetDraft, for: dhikr)
                    editingTarget = nil
                }
                Spacer()
            }
            .padding(20)
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Edit target")
            .navigationBarTitleDisplayMode(.inline)
        }
        .presentationDetents([.medium])
    }

    private var addCustomCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Add your own dhikr")
            GCard {
                VStack(spacing: 12) {
                    TextField("Arabic text", text: $newArabic)
                        .textFieldStyle(.roundedBorder)
                    TextField("Transliteration / meaning",
                              text: $newTranslit)
                        .textFieldStyle(.roundedBorder)
                    Stepper("Target: \(newTarget)",
                            value: $newTarget, in: 1...10000)
                    GBrownPill(title: "Add custom dhikr", icon: "plus") {
                        let arabic = newArabic.trimmingCharacters(
                            in: .whitespaces)
                        guard !arabic.isEmpty else { return }
                        store.customAthkar.append(DhikrItem(
                            arabic: arabic,
                            transliteration: newTranslit.isEmpty
                                ? arabic : newTranslit,
                            meaning: newTranslit,
                            target: newTarget, source: "Custom"))
                        selectedID = "custom-\(store.customAthkar.count - 1)"
                        newArabic = ""; newTranslit = ""
                    }
                }
            }
        }
    }

    private var reminderCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Remind me after prayers")
            GCard {
                VStack(spacing: 2) {
                    ForEach(["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"],
                            id: \.self) { prayer in
                        Toggle("After \(prayer)", isOn: Binding(
                            get: {
                                _ = reminderTick
                                return V3Store.bool("remind." + prayer)
                            },
                            set: { on in
                                V3Store.setBool("remind." + prayer, on)
                                reminderTick += 1
                            }))
                        .padding(.vertical, 4)
                        if prayer != "Isha" { Divider() }
                    }
                    Text("Preferences are saved on this device and "
                         + "follow your Alerts notification settings; "
                         + "a gentle nudge to count after salah.")
                        .font(.caption).foregroundColor(t.mutedColor)
                        .padding(.top, 6)
                }
            }
        }
    }
}

// MARK: - Misbaha settings (general / counter / sound / data)

public struct GoldenMisbahaSettingsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage("ag.v3.tapAnywhere") private var tapAnywhere = true
    @AppStorage("ag.v3.vibration") private var vibration = true
    @AppStorage("ag.v3.showTotal") private var showTotal = true
    @AppStorage("ag.v3.keepAwake") private var keepAwake = false
    @AppStorage("ag.v3.resetOnTarget") private var resetOnTarget = false
    @AppStorage("ag.v3.autoAdvance") private var autoAdvance = false
    @AppStorage("ag.v3.dailyGoal") private var dailyGoal = 300
    @AppStorage("ag.v3.clickSound") private var clickSound = false
    @AppStorage("ag.v3.completionChime") private var completionChime = true
    @AppStorage("ag.v3.soundVolume") private var soundVolume = 0.5
    @State private var confirmDelete = false
    @State private var deleted = false
    public init() {}

    private var exportText: String {
        let rows = V3DhikrCatalogue.all(store: store).map { dhikr in
            "\(dhikr.transliteration): "
                + "\(store.counterCounts[dhikr.counterKey] ?? 0) "
                + "(target \(V3DhikrCatalogue.target(for: dhikr)))"
        }
        return "Quran Tayiba — Misbaha export\n"
            + rows.joined(separator: "\n")
            + "\nLifetime istighfar: \(store.istighfarLifetime)"
            + "\nDaily goal: \(dailyGoal)"
    }

    public var body: some View {
        GScreen("Misbaha settings",
                subtitle: "General, counter, sound and your data",
                showBack: true) {
            GSectionTitle("General")
            GCard {
                VStack(spacing: 2) {
                    Toggle("Tap anywhere to count", isOn: $tapAnywhere)
                    Divider()
                    Toggle("Vibration on tap", isOn: $vibration)
                    Divider()
                    Toggle("Show total across dhikr", isOn: $showTotal)
                    Divider()
                    Toggle("Keep screen awake while counting",
                           isOn: $keepAwake)
                }
            }
            GSectionTitle("Counter")
            GCard {
                VStack(spacing: 12) {
                    Toggle("Restart loop display at target",
                           isOn: $resetOnTarget)
                    Divider()
                    Toggle("Move to next dhikr at target",
                           isOn: $autoAdvance)
                    Divider()
                    Stepper("Daily goal: \(dailyGoal)",
                            value: $dailyGoal, in: 33...10000, step: 33)
                    Text("Loops and totals always keep counting — "
                         + "nothing is lost at a target.")
                        .font(.caption).foregroundColor(t.mutedColor)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            GSectionTitle("Sound")
            GCard {
                VStack(spacing: 12) {
                    Toggle("Soft click on tap", isOn: $clickSound)
                    Divider()
                    Toggle("Chime when a loop completes",
                           isOn: $completionChime)
                    Divider()
                    HStack {
                        Text("Volume").foregroundColor(t.textColor)
                        Slider(value: $soundVolume, in: 0...1)
                            .accessibilityLabel("Sound volume")
                        Text("\(Int(soundVolume * 100))%")
                            .font(.footnote).foregroundColor(t.mutedColor)
                            .monospacedDigit()
                    }
                    Text("Sound preferences are saved on this device; "
                         + "vibration works today, click/chime audio "
                         + "uses original recordings when bundled.")
                        .font(.caption).foregroundColor(t.mutedColor)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            GSectionTitle("Your data")
            GCard {
                VStack(alignment: .leading, spacing: 12) {
                    ShareLink(item: exportText) {
                        Label("Export my Misbaha data",
                              systemImage: "square.and.arrow.up")
                            .font(.headline).foregroundColor(t.primaryColor)
                    }
                    Divider()
                    Button(role: .destructive) {
                        confirmDelete = true
                    } label: {
                        Label("Delete Misbaha data",
                              systemImage: "trash")
                            .font(.headline)
                    }
                    if deleted {
                        Text("Misbaha counts, targets and reminders "
                             + "were deleted from this device.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    }
                    Text("Export shares a plain-text summary. Delete "
                         + "clears Misbaha counts, custom targets, "
                         + "goals and reminders on this device only.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
            }
        }
        .confirmationDialog("Delete all Misbaha data?",
                            isPresented: $confirmDelete,
                            titleVisibility: .visible) {
            Button("Delete", role: .destructive) { deleteData() }
            Button("Cancel", role: .cancel) {}
        }
    }

    private func deleteData() {
        for dhikr in V3DhikrCatalogue.all(store: store) {
            store.counterCounts[dhikr.counterKey] = nil
        }
        V3Store.clearAll()
        deleted = true
    }
}

// MARK: - Competition (SIMULATED sample boards)

/// Friendly dhikr competition boards. There is no server and no
/// other real participant: every board is deterministic sample data,
/// labelled SIMULATED on screen, with placeholder names such as
/// "Sample participant A" — never invented real people. Your own
/// row uses your real on-device count for the chosen period.
public struct GoldenCompetitionView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @AppStorage("ag.v3.displayName") private var displayName = "You"
    @State private var scope = "Individuals"
    @State private var period = "Today"
    @State private var editingName = false
    @State private var nameDraft = ""
    public init() {}

    private struct Entry: Identifiable {
        var id: String { name }
        let name: String
        let count: Int
        let isYou: Bool
    }

    private var periodFactor: Int {
        switch period {
        case "Week": return 6
        case "Month": return 24
        case "All time": return 140
        default: return 1
        }
    }
    private var yourCount: Int {
        let today = store.dailyStats[store.todayKey]?["misbaha"] ?? 0
        switch period {
        case "Week", "Month":
            let days = period == "Week" ? 7 : 30
            let cal = Calendar(identifier: .gregorian)
            return (0..<days).reduce(0) { sum, offset in
                guard let date = cal.date(
                    byAdding: .day, value: -offset, to: Date())
                else { return sum }
                let key = TayibaReadingLog.dayKey(date)
                return sum + (store.dailyStats[key]?["misbaha"] ?? 0)
            }
        case "All time":
            return V3DhikrCatalogue.all(store: store)
                .reduce(0) { $0 + (store.counterCounts[$1.counterKey] ?? 0) }
        default:
            return today
        }
    }

    private var entries: [Entry] {
        let base: [(String, Int)]
        switch scope {
        case "Cities":
            base = [("Sample city — Dubai", 48200),
                    ("Sample city — Abu Dhabi", 41750),
                    ("Sample city — Sharjah", 36900),
                    ("Sample city — Riyadh", 33400),
                    ("Sample city — Cairo", 29850),
                    ("Sample city — Kuala Lumpur", 25100),
                    ("Sample city — Istanbul", 21900),
                    ("Sample city — London", 18450)]
        case "Countries":
            base = [("Sample country — UAE", 128400),
                    ("Sample country — Saudi Arabia", 112900),
                    ("Sample country — Egypt", 96750),
                    ("Sample country — Indonesia", 84300),
                    ("Sample country — Malaysia", 72150),
                    ("Sample country — Türkiye", 64800),
                    ("Sample country — Pakistan", 55900),
                    ("Sample country — United Kingdom", 41250)]
        default:
            base = [("Sample participant A", 1250),
                    ("Sample participant B", 1080),
                    ("Sample participant C", 940),
                    ("Sample participant D", 815),
                    ("Sample participant E", 690),
                    ("Sample participant F", 540),
                    ("Sample participant G", 420),
                    ("Sample participant H", 310)]
        }
        var rows = base.map {
            Entry(name: $0.0,
                  count: scope == "Individuals"
                      ? $0.1 * periodFactor / (period == "Today" ? 4 : 1)
                      : $0.1 * periodFactor / 4,
                  isYou: false)
        }
        rows.append(Entry(
            name: displayName.isEmpty ? "You" : displayName,
            count: yourCount, isYou: true))
        return rows.sorted { $0.count > $1.count }
    }
    private var yourRank: Int {
        (entries.firstIndex { $0.isYou } ?? entries.count - 1) + 1
    }

    public var body: some View {
        GScreen("Dhikr competition",
                subtitle: "Encouragement, never showing off",
                showBack: true) {
            GCard {
                HStack(spacing: 10) {
                    Image(systemName: "exclamationmark.circle.fill")
                        .foregroundColor(t.goldTextColor)
                    Text("SIMULATED — sample boards for preview only. "
                         + "No real people, cities or countries are "
                         + "ranked here; only your own row is real, "
                         + "from this device.")
                        .font(.footnote.weight(.semibold))
                        .foregroundColor(t.textColor)
                }
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(["Individuals", "Cities", "Countries"],
                            id: \.self) { value in
                        GChip(value, selected: scope == value) {
                            scope = value
                        }
                    }
                }
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(["Today", "Week", "Month", "All time"],
                            id: \.self) { value in
                        GChip(value, selected: period == value) {
                            period = value
                        }
                    }
                }
            }
            podium
            GCard {
                HStack(spacing: 12) {
                    Image(systemName: "person.crop.circle.fill")
                        .font(.title2).foregroundColor(t.primaryColor)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(displayName.isEmpty ? "You" : displayName)
                            .font(.headline).foregroundColor(t.textColor)
                        Text("Your rank #\(yourRank) of \(entries.count) "
                             + "· \(yourCount) counted (\(period.lowercased()))")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    }
                    Spacer()
                    Button("Edit name") {
                        nameDraft = displayName
                        editingName = true
                    }
                    .font(.subheadline.weight(.bold))
                    .foregroundColor(t.primaryColor)
                }
            }
            GSectionTitle("\(scope) · \(period)")
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(entries.enumerated()),
                            id: \.element.id) { i, entry in
                        HStack(spacing: 12) {
                            Text("#\(i + 1)")
                                .font(.headline)
                                .foregroundColor(i < 3
                                    ? t.goldTextColor : t.mutedColor)
                                .frame(width: 40, alignment: .leading)
                                .monospacedDigit()
                            Text(entry.name)
                                .font(entry.isYou
                                      ? .headline : .subheadline)
                                .foregroundColor(t.textColor)
                            if entry.isYou { GBadge("You") }
                            Spacer()
                            Text("\(entry.count)")
                                .font(.subheadline.weight(.semibold))
                                .foregroundColor(t.primaryColor)
                                .monospacedDigit()
                        }
                        .padding(.vertical, 7)
                        .background(entry.isYou
                            ? t.primaryColor.opacity(0.07) : Color.clear)
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        if i < entries.count - 1 { Divider() }
                    }
                }
            }
            Text("Counts are a companion, never a score before "
                 + "Allah. If competing ever distracts from "
                 + "sincerity, the Misbaha alone is enough.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .sheet(isPresented: $editingName) {
            NavigationStack {
                VStack(alignment: .leading, spacing: 16) {
                    Text("Display name")
                        .font(.headline).foregroundColor(t.textColor)
                    TextField("e.g. Abu Maryam", text: $nameDraft)
                        .textFieldStyle(.roundedBorder)
                    Text("Shown only on this device while boards are "
                         + "simulated.")
                        .font(.caption).foregroundColor(t.mutedColor)
                    GBrownPill(title: "Save name") {
                        displayName = nameDraft.trimmingCharacters(
                            in: .whitespaces)
                        editingName = false
                    }
                    Spacer()
                }
                .padding(20)
                .background(t.pageColor.ignoresSafeArea())
                .navigationTitle("Edit name")
                .navigationBarTitleDisplayMode(.inline)
            }
            .presentationDetents([.medium])
        }
    }

    private var podium: some View {
        let top = Array(entries.prefix(3))
        return GCard {
            HStack(alignment: .bottom, spacing: 12) {
                if top.count > 1 { podiumColumn(top[1], rank: 2, height: 64) }
                if top.count > 0 { podiumColumn(top[0], rank: 1, height: 92) }
                if top.count > 2 { podiumColumn(top[2], rank: 3, height: 48) }
            }
            .frame(maxWidth: .infinity)
        }
    }
    private func podiumColumn(_ entry: Entry, rank: Int,
                              height: CGFloat) -> some View {
        VStack(spacing: 6) {
            Image(systemName: rank == 1 ? "trophy.fill" : "medal.fill")
                .font(rank == 1 ? .title : .title3)
                .foregroundColor(rank == 1 ? t.goldColor
                                 : t.primaryColor.opacity(0.75))
            Text(entry.name)
                .font(.caption.weight(.bold))
                .foregroundColor(t.textColor)
                .multilineTextAlignment(.center)
                .lineLimit(2)
            Text("\(entry.count)")
                .font(.caption).foregroundColor(t.mutedColor)
                .monospacedDigit()
            ZStack {
                RoundedRectangle(cornerRadius: 10)
                    .fill(rank == 1 ? t.goldColor.opacity(0.35)
                          : t.primaryColor.opacity(0.14))
                Text("\(rank)").font(.title2.weight(.bold))
                    .foregroundColor(t.primaryColor)
            }
            .frame(maxWidth: .infinity)
            .frame(height: height)
        }
        .frame(maxWidth: .infinity)
        .accessibilityLabel("Rank \(rank), \(entry.name), \(entry.count)")
    }
}

// MARK: - Progress levels, 75 badges, statistics

public struct V3Badge: Identifiable {
    public var id: String { category + "-\(tier)" }
    public let category: String
    public let tier: Int
    public let threshold: Int
    public let unit: String
    public let icon: String
    public var title: String { "\(category) \(tier)" }
}

public enum V3Badges {
    /// 5 categories x 15 tiers = 75 badges, earned from real
    /// on-device records only. Thresholds grow gently.
    public static let categories: [(name: String, unit: String,
                                    icon: String, steps: [Int])] = [
        ("Reading", "distinct pages", "book",
         [1, 5, 10, 20, 30, 50, 75, 100, 150, 200, 300, 400, 500, 580, 604]),
        ("Dhikr", "counted adhkar", "circle.circle",
         [33, 100, 300, 500, 1000, 2500, 5000, 10000, 20000, 35000,
          50000, 75000, 100000, 150000, 250000]),
        ("Prayer", "prayers recorded", "clock",
         [1, 5, 10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1500]),
        ("Fasting", "fasts recorded", "moon.stars",
         [1, 2, 3, 5, 7, 10, 14, 20, 30, 40, 50, 60, 90, 120, 180]),
        ("Learning", "lessons completed", "graduationcap",
         [1, 2, 3, 5, 7, 10, 13, 17, 20, 24, 27, 30, 34, 38, 42]),
    ]
    public static var all: [V3Badge] {
        categories.flatMap { category in
            category.steps.enumerated().map { i, threshold in
                V3Badge(category: category.name, tier: i + 1,
                        threshold: threshold, unit: category.unit,
                        icon: category.icon)
            }
        }
    }
}

public struct GoldenProgress3View: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var badgeCategory = "All"
    public init() {}

    private var distinctPages: Int {
        Set(TayibaReadingLog.loadLog().values.flatMap { $0 }).count
    }
    private var dhikrTotal: Int {
        V3DhikrCatalogue.all(store: store)
            .reduce(0) { $0 + (store.counterCounts[$1.counterKey] ?? 0) }
            + store.istighfarLifetime
    }
    private var prayersRecorded: Int {
        store.prayerTracker.values
            .reduce(0) { $0 + $1.values.filter { $0 }.count }
    }
    private var lessonsCompleted: Int {
        V3Store.stringSet("qaida.done").count
            + V3Store.stringSet("kids.done").count
    }
    private func value(for category: String) -> Int {
        switch category {
        case "Reading": return distinctPages
        case "Dhikr": return dhikrTotal
        case "Prayer": return prayersRecorded
        case "Fasting": return store.fastingDays.count
        default: return lessonsCompleted
        }
    }
    private var earnedCount: Int {
        V3Badges.all.filter { value(for: $0.category) >= $0.threshold }
            .count
    }
    private var points: Int { distinctPages + dhikrTotal / 10 }
    private let levels: [(String, Int)] = [
        ("Beginning", 0), ("Growing", 25), ("Steady", 100),
        ("Rooted", 300), ("Flourishing", 700), ("Radiant", 1500),
    ]
    private var levelIndex: Int {
        levels.lastIndex { points >= $0.1 } ?? 0
    }
    private var shownBadges: [V3Badge] {
        badgeCategory == "All" ? V3Badges.all
            : V3Badges.all.filter { $0.category == badgeCategory }
    }
    private var recentHistory: [TayibaHistoryItem] {
        TayibaReadingLog.loadHistory()
    }
    private var topDhikr: [(V3Dhikr, Int)] {
        V3DhikrCatalogue.all(store: store)
            .map { ($0, store.counterCounts[$0.counterKey] ?? 0) }
            .filter { $0.1 > 0 }
            .sorted { $0.1 > $1.1 }
    }

    public var body: some View {
        GScreen("Progress",
                subtitle: "Levels, badges and quiet statistics",
                showBack: true) {
            levelCard
            wirdCard
            weeklyCard
            topRecentCard
            badgesSection
            customTasbehasCard
        }
    }

    private var levelCard: some View {
        GCard {
            VStack(alignment: .leading, spacing: 10) {
                Label("Level · \(levels[levelIndex].0)",
                      systemImage: "leaf.fill")
                    .font(.title3.weight(.bold))
                    .foregroundColor(t.primaryColor)
                GoldProgressRule(progress: levelProgress)
                Text("\(points) points from \(distinctPages) distinct "
                     + "pages read and \(dhikrTotal) counted adhkar "
                     + "(a point per page, a point per 10 adhkar). "
                     + "\(earnedCount) of 75 badges earned.")
                    .font(.footnote).foregroundColor(t.mutedColor)
                HStack(spacing: 6) {
                    ForEach(Array(levels.enumerated()),
                            id: \.offset) { i, level in
                        VStack(spacing: 3) {
                            Image(systemName: i <= levelIndex
                                  ? "checkmark.circle.fill" : "circle")
                                .foregroundColor(i <= levelIndex
                                    ? t.primaryColor : t.mutedColor)
                            Text(level.0).font(.caption2)
                                .foregroundColor(t.mutedColor)
                                .lineLimit(1).minimumScaleFactor(0.7)
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
            }
        }
    }
    private var levelProgress: Double {
        guard levelIndex + 1 < levels.count else { return 1 }
        let from = levels[levelIndex].1
        let to = levels[levelIndex + 1].1
        return min(1, Double(points - from) / Double(max(1, to - from)))
    }

    private var wirdCard: some View {
        GCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Label("Today's wird", systemImage: "book.pages")
                        .font(.headline).foregroundColor(t.textColor)
                    Spacer()
                    Text(store.wirdDoneToday ? "Complete ✓"
                         : "\(store.wirdPagesPerDay) pages")
                        .font(.subheadline.weight(.bold))
                        .foregroundColor(t.primaryColor)
                }
                GoldProgressRule(progress: store.wirdProgress)
                Text("Last read \(SurahCatalog.surah(store.lastSurah)?.englishName ?? "—")"
                     + " · page \(store.lastMushafPage) of 604 · "
                     + "\(Int(store.wirdProgress * 100))% of the Mushaf")
                    .font(.footnote).foregroundColor(t.mutedColor)
                Toggle("Wird done today", isOn: $store.wirdDoneToday)
            }
        }
    }

    private var weeklyCard: some View {
        let cal = Calendar(identifier: .gregorian)
        let days: [(String, Int, Int)] = (0..<7).reversed().map { offset in
            let date = cal.date(byAdding: .day, value: -offset,
                                to: Date()) ?? Date()
            let key = TayibaReadingLog.dayKey(date)
            let f = DateFormatter(); f.dateFormat = "EEE"
            let dhikr = (store.dailyStats[key]?["misbaha"] ?? 0)
                + (store.dailyStats[key]?["athkar"] ?? 0)
            let pages = TayibaReadingLog.loadLog()[key]?.count ?? 0
            return (f.string(from: date), dhikr, pages)
        }
        let maxDhikr = max(1, days.map { $0.1 }.max() ?? 1)
        return VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Statistics · last 7 days")
            GCard {
                VStack(spacing: 12) {
                    HStack(alignment: .bottom, spacing: 8) {
                        ForEach(Array(days.enumerated()),
                                id: \.offset) { i, day in
                            VStack(spacing: 4) {
                                Text("\(day.1)").font(.caption2)
                                    .foregroundColor(t.mutedColor)
                                    .monospacedDigit()
                                RoundedRectangle(cornerRadius: 6)
                                    .fill(i == days.count - 1
                                          ? t.primaryColor
                                          : t.goldColor.opacity(0.55))
                                    .frame(height: 14 + 62
                                           * CGFloat(day.1)
                                           / CGFloat(maxDhikr))
                                Text(day.0).font(.caption2)
                                    .foregroundColor(t.mutedColor)
                                Text("\(day.2)p").font(.caption2)
                                    .foregroundColor(t.goldTextColor)
                            }
                            .frame(maxWidth: .infinity)
                        }
                    }
                    Text("Bars: counted adhkar/dhikr per day. "
                         + "“p”: Mushaf pages read that day. "
                         + "Private, on-device only.")
                        .font(.caption).foregroundColor(t.mutedColor)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
    }

    private var topRecentCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Top dhikr & recent reading")
            GCard {
                VStack(spacing: 2) {
                    if topDhikr.isEmpty {
                        Text("Count some dhikr in the Misbaha and "
                             + "your most-loved phrases appear here.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                            .padding(.vertical, 6)
                    } else {
                        ForEach(Array(topDhikr.prefix(5).enumerated()),
                                id: \.offset) { i, row in
                            HStack {
                                Text("\(i + 1). \(row.0.transliteration)")
                                    .font(.subheadline)
                                    .foregroundColor(t.textColor)
                                    .lineLimit(1)
                                Spacer()
                                Text("\(row.1)")
                                    .font(.subheadline.weight(.bold))
                                    .foregroundColor(t.primaryColor)
                                    .monospacedDigit()
                            }
                            .padding(.vertical, 6)
                            if i < min(topDhikr.count, 5) - 1 { Divider() }
                        }
                    }
                    Divider()
                    if recentHistory.isEmpty {
                        Text("Recently read: nothing yet — open any "
                             + "surah and your place appears here.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                            .padding(.vertical, 6)
                    } else {
                        ForEach(Array(recentHistory.prefix(3).enumerated()),
                                id: \.offset) { _, item in
                            GRow(icon: "book.closed",
                                 title: "\(SurahCatalog.surah(item.surah)?.englishName ?? "Surah \(item.surah)") · page \(item.page)",
                                 subtitle: "Recently read",
                                 chevron: false)
                        }
                    }
                }
            }
        }
    }

    private var badgesSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Badges",
                          trailing: "\(earnedCount) of 75 earned")
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(["All"] + V3Badges.categories.map { $0.name },
                            id: \.self) { value in
                        GChip(value, selected: badgeCategory == value) {
                            badgeCategory = value
                        }
                    }
                }
            }
            LazyVGrid(columns: [GridItem(.flexible()),
                                GridItem(.flexible()),
                                GridItem(.flexible())], spacing: 10) {
                ForEach(shownBadges) { badge in
                    let earned = value(for: badge.category)
                        >= badge.threshold
                    VStack(spacing: 5) {
                        Image(systemName: earned
                              ? "rosette" : "lock.circle")
                            .font(.title3)
                            .foregroundColor(earned ? t.goldColor
                                             : t.mutedColor)
                        Text(badge.title)
                            .font(.caption.weight(.bold))
                            .foregroundColor(t.textColor)
                            .multilineTextAlignment(.center)
                        Text("\(badge.threshold) \(badge.unit)")
                            .font(.caption2).foregroundColor(t.mutedColor)
                            .multilineTextAlignment(.center)
                        Text(earned ? "Earned ✓"
                             : "\(value(for: badge.category))/\(badge.threshold)")
                            .font(.caption2.weight(.semibold))
                            .foregroundColor(earned ? t.primaryColor
                                             : t.mutedColor)
                            .monospacedDigit()
                    }
                    .frame(maxWidth: .infinity, minHeight: 104)
                    .padding(10)
                    .background(t.cardColor)
                    .overlay(RoundedRectangle(cornerRadius: 16)
                        .stroke(earned ? t.goldColor.opacity(0.7)
                                : t.borderColor, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                    .opacity(earned ? 1 : 0.72)
                    .accessibilityLabel(
                        "\(badge.title), \(badge.threshold) "
                        + "\(badge.unit), "
                        + (earned ? "earned" : "not yet earned"))
                }
            }
            Text("Badges describe your own record on this device. "
                 + "They never go down and are never shared unless "
                 + "you choose to share them.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private var customTasbehasCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("My custom tasbehas")
            GCard {
                VStack(spacing: 2) {
                    if store.customAthkar.isEmpty {
                        Text("None yet — add your own dhikr in the "
                             + "Misbaha and it appears here.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                            .padding(.vertical, 6)
                    } else {
                        ForEach(Array(store.customAthkar.enumerated()),
                                id: \.offset) { i, item in
                            GRow(icon: "circle.dotted",
                                 title: item.transliteration.isEmpty
                                     ? item.arabic : item.transliteration,
                                 subtitle: "Target \(item.target) · "
                                     + "\(store.counterCounts["v3-custom-\(i)"] ?? 0) counted",
                                 chevron: false)
                            if i < store.customAthkar.count - 1 {
                                Divider()
                            }
                        }
                    }
                    NavigationLink { GoldenMisbahaView() } label: {
                        GRow(icon: "plus.circle",
                             title: "Open Misbaha",
                             subtitle: "Count or add a custom tasbeha")
                    }
                }
            }
        }
    }
}

// MARK: - Tools explore

public struct GoldenToolsExploreView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        GScreen("Explore tools",
                subtitle: "Every companion in one place",
                showBack: true) {
            LazyVGrid(columns: [GridItem(.flexible()),
                                GridItem(.flexible())], spacing: 12) {
                tile("circle.dotted", "Misbaha",
                     "Beads, loops, daily goal") { GoldenMisbahaView() }
                tile("trophy", "Competition",
                     "Simulated sample boards") {
                    GoldenCompetitionView()
                }
                tile("rosette", "Progress & badges",
                     "Levels, 75 badges, statistics") {
                    GoldenProgress3View()
                }
                tile("calendar", "Islamic calendar",
                     "Events, white days, Eid") {
                    GoldenIslamicCalendarView()
                }
                tile("sparkles", "99 Names",
                     "Expand and share each Name") {
                    GoldenNames99View()
                }
                tile("hand.raised", "Zakat",
                     "Simple & advanced, karat, nisab") {
                    GoldenZakatView()
                }
                tile("moon.stars", "Ramadan make-up",
                     "Owed and made-up fasts by year") {
                    GoldenRamadanMakeupView()
                }
                tile("textformat.abc", "Qaida",
                     "17 lessons to reading Arabic") {
                    GoldenQaida17View()
                }
                tile("star.circle", "Quran Kids",
                     "10 worlds, XP, parents area") {
                    GoldenQuranKidsView()
                }
                tile("gearshape", "Misbaha settings",
                     "General, counter, sound, data") {
                    GoldenMisbahaSettingsView()
                }
                tile("sun.max", "Athkar",
                     "Morning, evening, sleep & Hisn") {
                    GoldenAthkarView()
                }
                tile("book.pages", "Khatmah",
                     "Your wird, day by day") { GoldenKhatmahView() }
                tile("location.north.line", "Qibla & mosques",
                     "Compass and nearby mosques") { GoldenQiblaView() }
                tile("moon", "Ramadan",
                     "Countdown and preparation") { RamadanView() }
            }
        }
    }
    private func tile<Destination: View>(
        _ icon: String, _ title: String, _ subtitle: String,
        @ViewBuilder destination: @escaping () -> Destination
    ) -> some View {
        NavigationLink { destination() } label: {
            GCard {
                VStack(alignment: .leading, spacing: 8) {
                    Image(systemName: icon)
                        .font(.title3).foregroundColor(t.primaryColor)
                        .frame(width: 44, height: 44)
                        .background(t.primaryColor.opacity(0.10))
                        .clipShape(Circle())
                    Text(title).font(.headline)
                        .foregroundColor(t.textColor)
                        .multilineTextAlignment(.leading)
                    Text(subtitle).font(.footnote)
                        .foregroundColor(t.mutedColor)
                        .multilineTextAlignment(.leading)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("\(title). \(subtitle)")
    }
}

// MARK: - Islamic calendar (events / white days / Ramadan / Eid)

public struct GoldenIslamicCalendarView: View {
    @Environment(\.agTokens) private var t
    @State private var monthOffset = 0
    @State private var remindTick = 0
    public init() {}

    private static let monthNames = [
        "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
        "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban",
        "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah",
    ]
    private static let events: [(month: Int, day: Int, name: String,
                                 note: String)] = [
        (1, 1, "Islamic New Year", "1 Muharram"),
        (1, 10, "Day of 'Ashura", "Fast recommended"),
        (7, 27, "Isra & Mi'raj", "27 Rajab — observance varies"),
        (8, 15, "Mid-Sha'ban", "15 Sha'ban — observance varies"),
        (9, 1, "Ramadan begins", "Fasting begins, by moon sighting"),
        (9, 21, "Last ten nights begin",
         "Laylat al-Qadr is sought in the odd nights"),
        (10, 1, "Eid al-Fitr", "1 Shawwal"),
        (12, 9, "Day of 'Arafah", "Fast recommended for non-pilgrims"),
        (12, 10, "Eid al-Adha", "10 Dhul-Hijjah"),
    ]

    private var hijri: Calendar {
        Calendar(identifier: .islamicUmmAlQura)
    }
    private func parts(_ date: Date) -> (day: Int, month: Int, year: Int) {
        let c = hijri.dateComponents([.day, .month, .year], from: date)
        return (c.day ?? 1, c.month ?? 1, c.year ?? 1447)
    }
    private var monthStart: Date {
        let now = parts(Date())
        var components = DateComponents()
        components.year = now.year
        components.month = now.month
        components.day = 1
        let first = hijri.date(from: components) ?? Date()
        return hijri.date(byAdding: .month, value: monthOffset,
                          to: first) ?? first
    }
    private var monthDays: [Date] {
        let start = monthStart
        let count = hijri.range(of: .day, in: .month, for: start)?.count
            ?? 30
        return (0..<count).compactMap {
            hijri.date(byAdding: .day, value: $0, to: start)
        }
    }
    /// Next Gregorian date (within ~400 days) matching a Hijri
    /// month/day; Umm al-Qura conversion, moon sighting may differ.
    private func nextOccurrence(month: Int, day: Int) -> Date? {
        let cal = Calendar(identifier: .gregorian)
        for offset in 0..<400 {
            guard let date = cal.date(
                byAdding: .day, value: offset,
                to: cal.startOfDay(for: Date())) else { continue }
            let p = parts(date)
            if p.month == month && p.day == day { return date }
        }
        return nil
    }
    private func daysUntil(_ date: Date?) -> Int? {
        guard let date else { return nil }
        let cal = Calendar(identifier: .gregorian)
        return cal.dateComponents(
            [.day], from: cal.startOfDay(for: Date()),
            to: cal.startOfDay(for: date)).day
    }
    private func gregorianLabel(_ date: Date?) -> String {
        guard let date else { return "—" }
        let f = DateFormatter(); f.dateFormat = "EEE d MMM yyyy"
        return f.string(from: date)
    }
    private var nextWhiteDay: Date? {
        let cal = Calendar(identifier: .gregorian)
        for offset in 0..<40 {
            guard let date = cal.date(
                byAdding: .day, value: offset,
                to: cal.startOfDay(for: Date())) else { continue }
            if [13, 14, 15].contains(parts(date).day) { return date }
        }
        return nil
    }

    public var body: some View {
        let today = parts(Date())
        let shown = parts(monthStart)
        return GScreen("Islamic calendar",
                       subtitle: "Hijri dates, blessed days and reminders",
                       showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 6) {
                    Text("\(today.day) \(Self.monthNames[today.month - 1]) "
                         + "\(today.year) AH")
                        .font(.title3.weight(.bold))
                        .foregroundColor(t.textColor)
                    Text(gregorianLabel(Date())
                         + " · Umm al-Qura calendar; local moon "
                         + "sighting may differ by a day.")
                        .font(.footnote).foregroundColor(t.mutedColor)
                }
            }
            HStack {
                Button {
                    monthOffset -= 1
                } label: {
                    Image(systemName: "chevron.left")
                        .frame(width: 40, height: 40)
                }
                .accessibilityLabel("Previous month")
                Spacer()
                Text("\(Self.monthNames[shown.month - 1]) \(shown.year) AH")
                    .font(.headline).foregroundColor(t.textColor)
                Spacer()
                Button {
                    monthOffset += 1
                } label: {
                    Image(systemName: "chevron.right")
                        .frame(width: 40, height: 40)
                }
                .accessibilityLabel("Next month")
            }
            .foregroundColor(t.primaryColor)
            monthGrid(shown: shown, today: today)
            countdownCard(title: "Ramadan", icon: "moon.stars",
                          date: nextOccurrence(month: 9, day: 1),
                          remindKey: "cal.ramadan")
            countdownCard(title: "Eid al-Fitr", icon: "sparkles",
                          date: nextOccurrence(month: 10, day: 1),
                          remindKey: "cal.eidFitr")
            countdownCard(title: "Eid al-Adha", icon: "sparkles",
                          date: nextOccurrence(month: 12, day: 10),
                          remindKey: "cal.eidAdha")
            whiteDaysCard
            eventsSection
        }
    }

    private func monthGrid(
        shown: (day: Int, month: Int, year: Int),
        today: (day: Int, month: Int, year: Int)
    ) -> some View {
        let firstWeekday = Calendar(identifier: .gregorian)
            .component(.weekday, from: monthStart) // 1 = Sunday
        let blanks = firstWeekday - 1
        return GCard {
            VStack(spacing: 8) {
                HStack(spacing: 4) {
                    ForEach(["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
                            id: \.self) { label in
                        Text(label).font(.caption2.weight(.bold))
                            .foregroundColor(t.mutedColor)
                            .frame(maxWidth: .infinity)
                    }
                }
                LazyVGrid(columns: Array(
                    repeating: GridItem(.flexible()), count: 7),
                    spacing: 4) {
                    ForEach(0..<blanks, id: \.self) { _ in
                        Text(" ").frame(maxWidth: .infinity)
                    }
                    ForEach(monthDays, id: \.self) { date in
                        let p = parts(date)
                        let isToday = p.day == today.day
                            && p.month == today.month
                            && p.year == today.year
                        let isWhite = [13, 14, 15].contains(p.day)
                        let hasEvent = Self.events.contains {
                            $0.month == p.month && $0.day == p.day
                        }
                        VStack(spacing: 1) {
                            Text("\(p.day)")
                                .font(.subheadline.weight(
                                    isToday ? .bold : .regular))
                                .foregroundColor(isToday
                                    ? t.onPrimaryColor : t.textColor)
                                .monospacedDigit()
                            Circle()
                                .fill(hasEvent ? t.goldColor
                                      : isWhite
                                          ? t.primaryColor.opacity(0.5)
                                          : Color.clear)
                                .frame(width: 5, height: 5)
                        }
                        .frame(maxWidth: .infinity, minHeight: 40)
                        .background(isToday ? t.primaryColor
                                    : Color.clear)
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        .accessibilityLabel(
                            "\(p.day) \(Self.monthNames[p.month - 1])"
                            + (isToday ? ", today" : "")
                            + (isWhite ? ", white day" : "")
                            + (hasEvent ? ", Islamic event" : ""))
                    }
                }
                Text("Gold dot: Islamic event · pale dot: white day "
                     + "(13–15, fasting recommended).")
                    .font(.caption).foregroundColor(t.mutedColor)
            }
        }
    }

    private func countdownCard(title: String, icon: String,
                               date: Date?,
                               remindKey: String) -> some View {
        GCard {
            HStack(spacing: 14) {
                Image(systemName: icon).font(.title3)
                    .foregroundColor(t.primaryColor)
                    .frame(width: 44, height: 44)
                    .background(t.primaryColor.opacity(0.10))
                    .clipShape(Circle())
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).font(.headline)
                        .foregroundColor(t.textColor)
                    Text("\(gregorianLabel(date))"
                         + (daysUntil(date).map { " · in \($0) days" }
                            ?? ""))
                        .font(.footnote).foregroundColor(t.mutedColor)
                }
                Spacer()
                VStack(spacing: 2) {
                    Toggle("", isOn: remindBinding(remindKey))
                        .labelsHidden()
                        .accessibilityLabel("Remind me about \(title)")
                    Text("Remind").font(.caption2)
                        .foregroundColor(t.mutedColor)
                }
            }
        }
    }

    private var whiteDaysCard: some View {
        GCard {
            HStack(spacing: 14) {
                Image(systemName: "moon.fill").font(.title3)
                    .foregroundColor(t.goldTextColor)
                    .frame(width: 44, height: 44)
                    .background(t.goldColor.opacity(0.14))
                    .clipShape(Circle())
                VStack(alignment: .leading, spacing: 2) {
                    Text("White days (Ayyam al-Bid)")
                        .font(.headline).foregroundColor(t.textColor)
                    Text("13–15 of each Hijri month. Next: "
                         + gregorianLabel(nextWhiteDay)
                         + (daysUntil(nextWhiteDay).map {
                             " · in \($0) days" } ?? ""))
                        .font(.footnote).foregroundColor(t.mutedColor)
                }
                Spacer()
                VStack(spacing: 2) {
                    Toggle("", isOn: remindBinding("cal.whiteDays"))
                        .labelsHidden()
                        .accessibilityLabel("Remind me about white days")
                    Text("Remind").font(.caption2)
                        .foregroundColor(t.mutedColor)
                }
            }
        }
    }

    private func remindBinding(_ key: String) -> Binding<Bool> {
        Binding(get: { _ = remindTick; return V3Store.bool(key) },
                set: { on in
                    V3Store.setBool(key, on)
                    remindTick += 1
                })
    }

    private var eventsSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Islamic events")
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(Self.events.enumerated()),
                            id: \.offset) { i, event in
                        let date = nextOccurrence(month: event.month,
                                                  day: event.day)
                        HStack(spacing: 10) {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(event.name)
                                    .font(.subheadline.weight(.semibold))
                                    .foregroundColor(t.textColor)
                                Text("\(event.note) · "
                                     + gregorianLabel(date)
                                     + (daysUntil(date).map {
                                         " · in \($0)d" } ?? ""))
                                    .font(.caption)
                                    .foregroundColor(t.mutedColor)
                            }
                            Spacer()
                            Toggle("", isOn: remindBinding(
                                "cal.event.\(event.month)-\(event.day)"))
                                .labelsHidden()
                                .accessibilityLabel(
                                    "Remind me about \(event.name)")
                        }
                        .padding(.vertical, 6)
                        if i < Self.events.count - 1 { Divider() }
                    }
                    Text("Reminder preferences are saved on this "
                         + "device and follow your Alerts settings. "
                         + "Observance notes respect differing "
                         + "scholarly views.")
                        .font(.caption).foregroundColor(t.mutedColor)
                        .padding(.top, 6)
                }
            }
        }
    }
}

// MARK: - 99 Names (grid, expand, share)

public struct GoldenNames99View: View {
    @Environment(\.agTokens) private var t
    @State private var query = ""
    @State private var expanded: TayibaName?
    public init() {}

    private var results: [TayibaName] {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        guard !q.isEmpty else { return TayibaNames.all }
        return TayibaNames.all.filter {
            $0.transliteration.lowercased().contains(q)
                || $0.meaning.lowercased().contains(q)
                || $0.arabic.contains(query)
                || String($0.number) == q
        }
    }

    public var body: some View {
        GScreen("99 Names of Allah",
                subtitle: "Al-Asma ul-Husna — tap a Name to expand",
                showBack: true) {
            TextField("Search name, meaning or number", text: $query)
                .textFieldStyle(.roundedBorder)
                .frame(minHeight: 44)
            Text("\(results.count) of 99 · meaning summaries — "
                 + "cross-check with Dorar (dorar.net) and scholarly "
                 + "sources before release; Dorar is named here as "
                 + "the reference to verify against, not copied.")
                .font(.caption).foregroundColor(t.mutedColor)
            if let name = expanded {
                expandedCard(name)
            }
            LazyVGrid(columns: [GridItem(.flexible()),
                                GridItem(.flexible()),
                                GridItem(.flexible())], spacing: 10) {
                ForEach(results) { name in
                    Button {
                        expanded = expanded?.number == name.number
                            ? nil : name
                    } label: {
                        VStack(spacing: 4) {
                            Text("\(name.number)")
                                .font(.caption2.weight(.bold))
                                .foregroundColor(t.goldTextColor)
                            Text(name.arabic)
                                .font(GoldenType.quran(size: 22))
                                .foregroundColor(t.textColor)
                                .multilineTextAlignment(.center)
                                .lineLimit(2)
                                .minimumScaleFactor(0.7)
                            Text(name.transliteration)
                                .font(.caption.weight(.bold))
                                .foregroundColor(t.textColor)
                                .multilineTextAlignment(.center)
                                .lineLimit(2)
                            Text(name.meaning)
                                .font(.caption2)
                                .foregroundColor(t.mutedColor)
                                .multilineTextAlignment(.center)
                                .lineLimit(2)
                        }
                        .frame(maxWidth: .infinity, minHeight: 118)
                        .padding(8)
                        .background(t.cardColor)
                        .overlay(RoundedRectangle(cornerRadius: 16)
                            .stroke(expanded?.number == name.number
                                    ? t.goldColor : t.borderColor,
                                    lineWidth: expanded?.number
                                        == name.number ? 2 : 1))
                        .clipShape(RoundedRectangle(cornerRadius: 16))
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(
                        "\(name.number). \(name.transliteration), "
                        + "\(name.meaning). Tap to expand.")
                }
            }
        }
    }

    private func expandedCard(_ name: TayibaName) -> some View {
        GCard {
            VStack(spacing: 10) {
                Text("\(name.number) of 99")
                    .font(.caption.weight(.bold))
                    .foregroundColor(t.goldTextColor)
                Text(name.arabic)
                    .font(GoldenType.quran(size: 44))
                    .foregroundColor(t.textColor)
                    .multilineTextAlignment(.center)
                Text(name.transliteration)
                    .font(.title3.weight(.bold))
                    .foregroundColor(t.primaryColor)
                Text(name.meaning)
                    .font(.body).foregroundColor(t.textColor)
                    .multilineTextAlignment(.center)
                Text("Call upon Allah by this Name in your dua. "
                     + "Meaning summary — verify with Dorar / "
                     + "scholarly review before release.")
                    .font(.footnote).foregroundColor(t.mutedColor)
                    .multilineTextAlignment(.center)
                HStack(spacing: 12) {
                    ShareLink(item: "\(name.arabic) — "
                              + "\(name.transliteration): "
                              + "\(name.meaning) "
                              + "(from the 99 Names of Allah)") {
                        Label("Share", systemImage: "square.and.arrow.up")
                            .font(.headline)
                            .foregroundColor(t.onPrimaryColor)
                            .frame(maxWidth: .infinity, minHeight: 50)
                            .background(t.primaryColor)
                            .clipShape(Capsule())
                    }
                    GWhitePill(title: "Close", icon: "xmark") {
                        expanded = nil
                    }
                }
            }
            .frame(maxWidth: .infinity)
        }
    }
}

// MARK: - Zakat (simple / advanced, karat, nisab)

public struct GoldenZakatView: View {
    @Environment(\.agTokens) private var t
    @State private var advanced = false
    @State private var cash = ""
    @State private var goldGrams = ""
    @State private var karat = 24
    @State private var silverGrams = ""
    @State private var businessAssets = ""
    @State private var receivables = ""
    @State private var debts = ""
    // Sample-labelled manual prices; the user edits to today's price.
    @State private var goldPrice = "260"
    @State private var silverPrice = "3.2"
    @State private var nisabBasis = "Gold"
    public init() {}

    private func value(_ text: String) -> Double {
        Double(text.replacingOccurrences(of: ",", with: ".")) ?? 0
    }
    /// Pure-gold value: grams x karat/24 x 24k price per gram.
    private var goldValue: Double {
        value(goldGrams) * Double(karat) / 24 * value(goldPrice)
    }
    private var silverValue: Double {
        value(silverGrams) * value(silverPrice)
    }
    private var wealth: Double {
        value(cash) + goldValue + silverValue
            + (advanced ? value(businessAssets) + value(receivables) : 0)
            - value(debts)
    }
    /// Nisab: 85g pure gold or 595g silver.
    private var nisab: Double {
        nisabBasis == "Gold" ? 85 * value(goldPrice)
                             : 595 * value(silverPrice)
    }
    private var due: Double {
        nisab > 0 && wealth >= nisab ? wealth * 0.025 : 0
    }
    private func money(_ amount: Double) -> String {
        String(format: "%.2f AED", amount)
    }

    public var body: some View {
        GScreen("Zakat calculator",
                subtitle: "Private and on-device — nothing is sent anywhere",
                showBack: true) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    GChip("Simple", selected: !advanced) {
                        advanced = false
                    }
                    GChip("Advanced", selected: advanced) {
                        advanced = true
                    }
                }
            }
            GCard {
                VStack(spacing: 12) {
                    field("Cash & savings (AED)", $cash)
                    field("Gold owned (grams)", $goldGrams)
                    HStack {
                        Text("Gold karat").font(.caption)
                            .foregroundColor(t.mutedColor)
                        Spacer()
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 6) {
                                ForEach([24, 22, 21, 18], id: \.self) { k in
                                    GChip("\(k)k", selected: karat == k) {
                                        karat = k
                                    }
                                }
                            }
                        }
                    }
                    field("Silver owned (grams)", $silverGrams)
                    if advanced {
                        field("Business assets / stock (AED)",
                              $businessAssets)
                        field("Money owed to you (AED)", $receivables)
                    }
                    field("Debts you owe (AED)", $debts)
                }
            }
            GSectionTitle("Prices & nisab")
            GCard {
                VStack(spacing: 12) {
                    field("Gold price, 24k per gram (AED)", $goldPrice)
                    field("Silver price per gram (AED)", $silverPrice)
                    HStack {
                        Text("Nisab basis").font(.caption)
                            .foregroundColor(t.mutedColor)
                        Spacer()
                        HStack(spacing: 6) {
                            ForEach(["Gold", "Silver"], id: \.self) { basis in
                                GChip(basis,
                                      selected: nisabBasis == basis) {
                                    nisabBasis = basis
                                }
                            }
                        }
                    }
                    Text("Prices above are SAMPLE starting values — "
                         + "type today's price before relying on the "
                         + "result. Nisab is 85g of pure gold or "
                         + "595g of silver; gold is valued by karat "
                         + "(grams x karat/24).")
                        .font(.caption).foregroundColor(t.goldTextColor)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            GSectionTitle("Summary")
            GCard {
                VStack(spacing: 8) {
                    summaryRow("Cash & savings", value(cash))
                    summaryRow("Gold (\(goldGrams.isEmpty ? "0" : goldGrams)g, \(karat)k)",
                               goldValue)
                    summaryRow("Silver", silverValue)
                    if advanced {
                        summaryRow("Business assets",
                                   value(businessAssets))
                        summaryRow("Owed to you", value(receivables))
                    }
                    summaryRow("Less debts", -value(debts))
                    Divider()
                    summaryRow("Zakatable wealth", wealth, bold: true)
                    summaryRow("Nisab (\(nisabBasis.lowercased()))", nisab)
                    Divider()
                    if due > 0 {
                        HStack {
                            Text("Zakat due (2.5%)")
                                .font(.headline)
                                .foregroundColor(t.textColor)
                            Spacer()
                            Text(money(due))
                                .font(.title3.weight(.bold))
                                .foregroundColor(t.primaryColor)
                                .monospacedDigit()
                        }
                    } else {
                        Text(nisab <= 0
                             ? "Enter a metal price to calculate nisab."
                             : "Below nisab — no zakat due on this "
                               + "calculation. Sadaqah is always open.")
                            .font(.subheadline)
                            .foregroundColor(t.mutedColor)
                            .frame(maxWidth: .infinity,
                                   alignment: .leading)
                    }
                }
            }
            Text("Confirm personal cases — hawl (a lunar year above "
                 + "nisab), livestock, crops, pensions, jewellery "
                 + "opinions — with a qualified scholar.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func summaryRow(_ label: String, _ amount: Double,
                            bold: Bool = false) -> some View {
        HStack {
            Text(label)
                .font(bold ? .headline : .subheadline)
                .foregroundColor(t.textColor)
            Spacer()
            Text(money(amount))
                .font(bold ? .headline : .subheadline)
                .foregroundColor(bold ? t.primaryColor : t.mutedColor)
                .monospacedDigit()
        }
    }
    private func field(_ label: String,
                       _ value: Binding<String>) -> some View {
        HStack {
            Text(label).font(.caption).foregroundColor(t.mutedColor)
            Spacer()
            TextField("0", text: value)
                .keyboardType(.decimalPad)
                .multilineTextAlignment(.trailing)
                .frame(width: 130)
                .textFieldStyle(.roundedBorder)
                .accessibilityLabel(label)
        }
    }
}

// MARK: - Ramadan make-up fasts (years sheet)

public struct GoldenRamadanMakeupView: View {
    @Environment(\.agTokens) private var t
    /// Encoded "1447:owed:made;1446:owed:made" in one AppStorage.
    @AppStorage("ag.v3.makeupYears")
    private var encoded = "1447:0:0;1446:0:0;1445:0:0"
    @State private var showYears = false
    @State private var newYear = ""
    public init() {}

    private struct YearRow: Identifiable {
        var id: Int { year }
        let year: Int
        var owed: Int
        var made: Int
        var remaining: Int { max(0, owed - made) }
    }
    private var rows: [YearRow] {
        encoded.split(separator: ";").compactMap { part in
            let fields = part.split(separator: ":")
            guard fields.count == 3,
                  let year = Int(fields[0]),
                  let owed = Int(fields[1]),
                  let made = Int(fields[2]) else { return nil }
            return YearRow(year: year, owed: owed, made: made)
        }.sorted { $0.year > $1.year }
    }
    private func save(_ rows: [YearRow]) {
        encoded = rows.sorted { $0.year > $1.year }
            .map { "\($0.year):\($0.owed):\($0.made)" }
            .joined(separator: ";")
    }
    private func update(year: Int, owed: Int? = nil, made: Int? = nil) {
        var next = rows
        guard let i = next.firstIndex(where: { $0.year == year })
        else { return }
        if let owed { next[i].owed = max(0, owed) }
        if let made { next[i].made = max(0, made) }
        save(next)
    }
    private var totalRemaining: Int {
        rows.reduce(0) { $0 + $1.remaining }
    }
    private var totalMade: Int { rows.reduce(0) { $0 + $1.made } }

    public var body: some View {
        GScreen("Ramadan make-up",
                subtitle: "Qada fasts, year by year — gently, no shame",
                showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 8) {
                    Label(totalRemaining == 0
                          ? "All recorded make-up fasts complete"
                          : "\(totalRemaining) fasts still to make up",
                          systemImage: "moon.stars.fill")
                        .font(.headline).foregroundColor(t.primaryColor)
                    Text("\(totalMade) made up across \(rows.count) "
                         + "Ramadans. Excused days are never debt — "
                         + "this is simply your own record, kept "
                         + "privately on this device.")
                        .font(.footnote).foregroundColor(t.mutedColor)
                    GBrownPill(title: "All years", icon: "calendar") {
                        showYears = true
                    }
                }
            }
            ForEach(rows) { row in
                yearCard(row)
            }
            GCard {
                VStack(spacing: 12) {
                    HStack {
                        TextField("Add a Hijri year, e.g. 1444",
                                  text: $newYear)
                            .keyboardType(.numberPad)
                            .textFieldStyle(.roundedBorder)
                        Button("Add year") {
                            guard let year = Int(newYear),
                                  year > 1300, year < 1600,
                                  !rows.contains(where: {
                                      $0.year == year
                                  }) else { return }
                            save(rows + [YearRow(year: year,
                                                 owed: 0, made: 0)])
                            newYear = ""
                        }
                        .font(.subheadline.weight(.bold))
                        .foregroundColor(t.primaryColor)
                    }
                }
            }
        }
        .sheet(isPresented: $showYears) { yearsSheet }
    }

    private func yearCard(_ row: YearRow) -> some View {
        GCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Text("Ramadan \(row.year) AH")
                        .font(.headline).foregroundColor(t.textColor)
                    Spacer()
                    GBadge(row.remaining == 0 && row.owed > 0
                           ? "Complete ✓"
                           : "\(row.remaining) remaining")
                }
                GoldProgressRule(progress: row.owed > 0
                    ? min(1, Double(row.made) / Double(row.owed)) : 0)
                Stepper("Days owed: \(row.owed)",
                        value: Binding(
                            get: { row.owed },
                            set: { update(year: row.year, owed: $0) }),
                        in: 0...60)
                Stepper("Days made up: \(row.made)",
                        value: Binding(
                            get: { row.made },
                            set: { update(year: row.year, made: $0) }),
                        in: 0...60)
                if row.remaining > 0 {
                    Button("I fasted one make-up day") {
                        update(year: row.year, made: row.made + 1)
                    }
                    .font(.subheadline.weight(.bold))
                    .foregroundColor(t.primaryColor)
                }
            }
        }
    }

    private var yearsSheet: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("\(totalRemaining) fasts remaining · "
                         + "\(totalMade) made up")
                        .font(.headline).foregroundColor(t.textColor)
                    ForEach(rows) { row in
                        GCard {
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text("Ramadan \(row.year) AH")
                                        .font(.headline)
                                        .foregroundColor(t.textColor)
                                    Text("\(row.made) of \(row.owed) "
                                         + "made up")
                                        .font(.footnote)
                                        .foregroundColor(t.mutedColor)
                                }
                                Spacer()
                                Text(row.remaining == 0
                                     ? "✓" : "\(row.remaining) left")
                                    .font(.subheadline.weight(.bold))
                                    .foregroundColor(t.primaryColor)
                            }
                        }
                    }
                    Text("Make up fasts before the next Ramadan "
                         + "where you are able; ask a scholar about "
                         + "fidya or long-term illness.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
                .padding(16)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Make-up years")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Done") { showYears = false }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }
}

// MARK: - Qaida (17 lessons, locks, goal, practice cards)

/// The existing 9 Tayiba Qaida lessons extended to 17 with original
/// lesson text (madd, hamza, lam rules, waqf, small letters, dagger
/// alif, short-surah reading, review). Sequential locks, a weekly
/// goal, letter practice cards and a confetti completion.
public enum V3Qaida {
    public static var lessons: [TayibaQaida.Lesson] {
        let letters = TayibaQaida.letters
        let sample = Array(letters.prefix(9))
        let fatha = "\u{064E}", kasra = "\u{0650}", damma = "\u{064F}"
        let sukun = "\u{0652}"
        let extra: [TayibaQaida.Lesson] = [
            TayibaQaida.Lesson(
                title: "Madd — stretching sounds",
                intro: "A madd letter stretches its vowel: alif after fatha, ya after kasra, waw after damma. Hold for two counts.",
                tiles: sample.flatMap {
                    [TayibaQaida.Tile($0.arabic + fatha + "ا", "aa"),
                     TayibaQaida.Tile($0.arabic + kasra + "ي", "ii"),
                     TayibaQaida.Tile($0.arabic + damma + "و", "uu")]
                }, columns: 3),
            TayibaQaida.Lesson(
                title: "Hamza and its seats",
                intro: "Hamza is a catch in the throat. It sits on alif, waw, ya — or alone on the line.",
                tiles: ["أَ", "إِ", "ؤُ", "ئِ", "ءَ", "رَأْس", "سُؤَال",
                        "شَيْء", "قُرْآن"].map { TayibaQaida.Tile($0) },
                columns: 3),
            TayibaQaida.Lesson(
                title: "Lam shamsiyya & qamariyya",
                intro: "With sun letters the lam of 'al-' melts into the next letter; with moon letters it is pronounced clearly.",
                tiles: [("الشَّمْس", "sun — lam silent"),
                        ("الْقَمَر", "moon — lam heard"),
                        ("النُّور", "sun"), ("الْكِتَاب", "moon"),
                        ("الرَّحْمَن", "sun"), ("الْحَمْد", "moon")]
                    .map { TayibaQaida.Tile($0.0, $0.1) }, columns: 2),
            TayibaQaida.Lesson(
                title: "Waqf — where to stop",
                intro: "Small signs guide stopping: a tiny meem means stop, jeem means stopping is allowed, la means do not stop.",
                tiles: [("ۘ", "stop"), ("ۚ", "may stop"),
                        ("ۙ", "do not stop"), ("ۗ", "better to stop"),
                        ("ۖ", "better to continue"), ("ۛ", "stop at one")]
                    .map { TayibaQaida.Tile($0.0, $0.1) }, columns: 3),
            TayibaQaida.Lesson(
                title: "Small letters in the Mushaf",
                intro: "Tiny alif, waw and ya above or below a letter stretch its sound, just like their full-size forms.",
                tiles: ["هَٰذَا", "ذَٰلِكَ", "الرَّحْمَٰن", "إِلَٰه",
                        "مَٰلِك", "ٱلصِّرَٰط"].map { TayibaQaida.Tile($0) },
                columns: 3),
            TayibaQaida.Lesson(
                title: "Dagger alif & silent letters",
                intro: "Some written letters are not pronounced, and the dagger alif adds a long 'aa' where no full alif is written.",
                tiles: [("ٱللَّه", "Allah"), ("هَٰذَا", "haadha"),
                        ("أُولَٰئِكَ", "ulaa'ika"),
                        ("ٱقْرَأْ", "iqra'")]
                    .map { TayibaQaida.Tile($0.0, $0.1) }, columns: 2),
            TayibaQaida.Lesson(
                title: "Reading short surahs",
                intro: "Read Al-Ikhlas word by word, slowly and aloud. Accuracy first, speed later.",
                tiles: ["قُلْ", "هُوَ", "ٱللَّهُ", "أَحَدٌ", "ٱللَّهُ",
                        "ٱلصَّمَدُ", "لَمْ", "يَلِدْ", "وَلَمْ",
                        "يُولَدْ"].map { TayibaQaida.Tile($0) },
                columns: 3),
            TayibaQaida.Lesson(
                title: "Review & fluency",
                intro: "Bring it together: letters, vowels, madd and stopping signs. Read each word, then Al-Fatihah in full.",
                tiles: (["بِسْمِ", "ٱللَّهِ", "ٱلْحَمْدُ", "لِلَّهِ",
                         "رَبِّ", "ٱلْعَٰلَمِينَ"]
                        + sample.map { $0.arabic + fatha + sukun })
                    .map { TayibaQaida.Tile($0) }, columns: 3),
        ]
        return TayibaQaida.lessons + extra
    }
}

public struct GoldenQaida17View: View {
    @Environment(\.agTokens) private var t
    @AppStorage("ag.v3.qaidaGoal") private var weeklyGoal = 3
    @State private var done = V3Store.stringSet("qaida.done")
    @State private var cardIndex = 0
    @State private var cardFlipped = false
    @State private var quizPick: String?
    public init() {}

    private var lessons: [TayibaQaida.Lesson] { V3Qaida.lessons }
    private func isDone(_ i: Int) -> Bool { done.contains("\(i)") }
    private func isUnlocked(_ i: Int) -> Bool {
        i == 0 || isDone(i - 1) || isDone(i)
    }
    private var letter: TayibaQaida.Letter {
        TayibaQaida.letters[cardIndex % TayibaQaida.letters.count]
    }
    private var quizOptions: [TayibaQaida.Letter] {
        let all = TayibaQaida.letters
        let a = all[(cardIndex + 5) % all.count]
        let b = all[(cardIndex + 11) % all.count]
        return [letter, a, b].sorted { $0.name < $1.name }
    }

    public var body: some View {
        GScreen("Qaida",
                subtitle: "17 lessons from letters to reading",
                showBack: true) {
            goalCard
            practiceCard
            GSectionTitle("Lessons",
                          trailing: "\(done.count) of \(lessons.count) done")
            ForEach(Array(lessons.enumerated()),
                    id: \.offset) { i, lesson in
                lessonRow(i, lesson)
            }
            Text("Original lesson text in the spirit of a Noorani "
                 + "Qaida. A teacher's correction is still the best "
                 + "way to perfect pronunciation.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .onAppear { done = V3Store.stringSet("qaida.done") }
    }

    private var goalCard: some View {
        GCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Label("Your Qaida goal", systemImage: "target")
                        .font(.headline).foregroundColor(t.textColor)
                    Spacer()
                    Text("\(done.count)/\(lessons.count) lessons")
                        .font(.subheadline.weight(.bold))
                        .foregroundColor(t.primaryColor)
                }
                GoldProgressRule(progress: lessons.isEmpty ? 0
                    : Double(done.count) / Double(lessons.count))
                Stepper("Goal: \(weeklyGoal) lessons a week",
                        value: $weeklyGoal, in: 1...17)
                Text(done.count >= lessons.count
                     ? "All 17 lessons complete — MashaAllah! Keep "
                       + "reading a little every day."
                     : "Next: lesson \(min(done.count + 1, lessons.count)) "
                       + "— \(lessons[min(done.count, lessons.count - 1)].title)")
                    .font(.footnote).foregroundColor(t.mutedColor)
            }
        }
    }

    private var practiceCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Practice letter cards")
            GCard {
                VStack(spacing: 12) {
                    Button {
                        cardFlipped.toggle()
                    } label: {
                        VStack(spacing: 6) {
                            Text(letter.arabic)
                                .font(GoldenType.quran(size: 72))
                                .foregroundColor(t.textColor)
                            if cardFlipped {
                                Text("\(letter.name) · "
                                     + "\(letter.transliteration)")
                                    .font(.headline)
                                    .foregroundColor(t.primaryColor)
                                Text(letter.tip)
                                    .font(.footnote)
                                    .foregroundColor(t.mutedColor)
                                    .multilineTextAlignment(.center)
                            } else {
                                Text("Tap the card to reveal its name")
                                    .font(.caption)
                                    .foregroundColor(t.mutedColor)
                            }
                        }
                        .frame(maxWidth: .infinity, minHeight: 150)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(cardFlipped
                        ? "\(letter.name), \(letter.tip)"
                        : "Letter card, tap to reveal")
                    Text("Which letter is this?")
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(t.textColor)
                    HStack(spacing: 8) {
                        ForEach(quizOptions) { option in
                            GChip(option.name,
                                  selected: quizPick == option.name) {
                                quizPick = option.name
                                if option.name == letter.name {
                                    cardFlipped = true
                                }
                            }
                        }
                    }
                    if let pick = quizPick {
                        Text(pick == letter.name
                             ? "Correct — \(letter.name)! ✓"
                             : "Not quite — try again, you can do it.")
                            .font(.footnote.weight(.semibold))
                            .foregroundColor(pick == letter.name
                                ? t.primaryColor : t.goldTextColor)
                    }
                    HStack(spacing: 12) {
                        GWhitePill(title: "Previous",
                                   icon: "chevron.left") {
                            cardIndex = (cardIndex
                                + TayibaQaida.letters.count - 1)
                                % TayibaQaida.letters.count
                            cardFlipped = false; quizPick = nil
                        }
                        GBrownPill(title: "Next letter",
                                   icon: "chevron.right") {
                            cardIndex = (cardIndex + 1)
                                % TayibaQaida.letters.count
                            cardFlipped = false; quizPick = nil
                        }
                    }
                }
            }
        }
    }

    @ViewBuilder
    private func lessonRow(_ i: Int,
                           _ lesson: TayibaQaida.Lesson) -> some View {
        if isUnlocked(i) {
            NavigationLink {
                GoldenQaidaLessonView(index: i, lesson: lesson)
            } label: {
                lessonCard(i, lesson)
            }
            .buttonStyle(.plain)
        } else {
            lessonCard(i, lesson)
                .opacity(0.55)
                .accessibilityLabel(
                    "Lesson \(i + 1), \(lesson.title), locked. "
                    + "Finish lesson \(i) first.")
        }
    }

    private func lessonCard(_ i: Int,
                            _ lesson: TayibaQaida.Lesson) -> some View {
        GCard {
            HStack(spacing: 14) {
                ZStack {
                    Circle()
                        .fill(isDone(i) ? t.primaryColor
                              : t.primaryColor.opacity(0.10))
                        .frame(width: 44, height: 44)
                    if isDone(i) {
                        Image(systemName: "checkmark")
                            .foregroundColor(t.onPrimaryColor)
                            .font(.headline)
                    } else if !isUnlocked(i) {
                        Image(systemName: "lock.fill")
                            .foregroundColor(t.mutedColor)
                    } else {
                        Text("\(i + 1)").font(.headline)
                            .foregroundColor(t.primaryColor)
                    }
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text(lesson.title).font(.headline)
                        .foregroundColor(t.textColor)
                    Text(isUnlocked(i) ? lesson.intro
                         : "Finish lesson \(i) to unlock")
                        .font(.footnote).foregroundColor(t.mutedColor)
                        .lineLimit(2)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                if isUnlocked(i) {
                    Image(systemName: "chevron.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundColor(t.mutedColor)
                }
            }
        }
    }
}

public struct GoldenQaidaLessonView: View {
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let index: Int
    public let lesson: TayibaQaida.Lesson
    @State private var completed = false
    public init(index: Int, lesson: TayibaQaida.Lesson) {
        self.index = index
        self.lesson = lesson
    }
    public var body: some View {
        ZStack {
            GScreen("Lesson \(index + 1) · \(lesson.title)",
                    subtitle: lesson.intro, showBack: true) {
                LazyVGrid(
                    columns: Array(repeating: GridItem(.flexible()),
                                   count: max(2, lesson.columns)),
                    spacing: 10) {
                    ForEach(Array(lesson.tiles.enumerated()),
                            id: \.offset) { _, tile in
                        VStack(spacing: 4) {
                            Text(tile.arabic)
                                .font(GoldenType.quran(size: 32))
                                .foregroundColor(t.mushafTextColor)
                                .environment(\.layoutDirection,
                                             .rightToLeft)
                                .multilineTextAlignment(.center)
                            if let label = tile.label {
                                Text(label).font(.caption)
                                    .foregroundColor(t.mutedColor)
                                    .multilineTextAlignment(.center)
                            }
                        }
                        .frame(maxWidth: .infinity, minHeight: 76)
                        .padding(.vertical, 10).padding(.horizontal, 4)
                        .background(t.mushafPageColor)
                        .overlay(RoundedRectangle(cornerRadius: 14)
                            .stroke(t.goldColor.opacity(0.45),
                                    lineWidth: 1))
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    }
                }
                if completed {
                    GCard {
                        VStack(spacing: 8) {
                            Image(systemName: "rosette")
                                .font(.largeTitle)
                                .foregroundColor(t.goldColor)
                            Text("Lesson complete — MashaAllah!")
                                .font(.headline)
                                .foregroundColor(t.textColor)
                            Text(index + 1 < V3Qaida.lessons.count
                                 ? "Lesson \(index + 2) is now unlocked."
                                 : "That was the final lesson. "
                                   + "Keep reading every day.")
                                .font(.footnote)
                                .foregroundColor(t.mutedColor)
                            GBrownPill(title: "Back to lessons") {
                                dismiss()
                            }
                        }
                        .frame(maxWidth: .infinity)
                    }
                } else {
                    GBrownPill(title: "Mark lesson complete",
                               icon: "checkmark.circle") {
                        var done = V3Store.stringSet("qaida.done")
                        done.insert("\(index)")
                        V3Store.setStringSet("qaida.done", done)
                        completed = true
                    }
                }
            }
            if completed { V3Confetti() }
        }
        .onAppear {
            completed = V3Store.stringSet("qaida.done")
                .contains("\(index)")
        }
    }
}

// MARK: - Quran Kids (10 worlds, listen & choose, XP, parents)

public struct V3KidsWorld: Identifiable {
    public var id: Int { number }
    public let number: Int
    public let name: String
    public let focus: String
    public let arabic: String
    public let listenText: String
    public let question: String
    public let choices: [String]
    public let answer: String
    public let colorHex: String
}

public enum V3Kids {
    /// Original world names/themes; short-surah and letter content
    /// only, no copied characters or artwork.
    public static let worlds: [V3KidsWorld] = [
        V3KidsWorld(number: 1, name: "Letter Garden",
                    focus: "First letters ا ب ت", arabic: "ا ب ت",
                    listenText: "Alif, ba, ta",
                    question: "Which letter says “b”?",
                    choices: ["ا", "ب", "ت"], answer: "ب",
                    colorHex: "#2E7D5B"),
        V3KidsWorld(number: 2, name: "Bismillah Bridge",
                    focus: "Saying Bismillah", arabic: "بِسْمِ ٱللَّهِ",
                    listenText: "Bismillah",
                    question: "What do we say before we begin?",
                    choices: ["Bismillah", "Goodbye", "Please"],
                    answer: "Bismillah", colorHex: "#8A5A12"),
        V3KidsWorld(number: 3, name: "Al-Fatihah Meadow",
                    focus: "The Opening surah", arabic: "ٱلْحَمْدُ لِلَّهِ",
                    listenText: "Alhamdu lillah",
                    question: "Al-Fatihah is also called…",
                    choices: ["The Opening", "The Cave", "The Bee"],
                    answer: "The Opening", colorHex: "#33691E"),
        V3KidsWorld(number: 4, name: "Al-Ikhlas Oasis",
                    focus: "Allah is One", arabic: "قُلْ هُوَ ٱللَّهُ أَحَدٌ",
                    listenText: "Qul huwallahu ahad",
                    question: "Al-Ikhlas teaches that Allah is…",
                    choices: ["One", "Many", "Far away"],
                    answer: "One", colorHex: "#00695C"),
        V3KidsWorld(number: 5, name: "Al-Falaq Dawn",
                    focus: "Morning protection", arabic: "قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ",
                    listenText: "Qul a'udhu bi rabbil falaq",
                    question: "Al-Falaq means the…",
                    choices: ["Daybreak", "Night", "Rain"],
                    answer: "Daybreak", colorHex: "#6A1B9A"),
        V3KidsWorld(number: 6, name: "An-Nas Village",
                    focus: "Seeking refuge", arabic: "قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ",
                    listenText: "Qul a'udhu bi rabbin nas",
                    question: "An-Nas means…",
                    choices: ["Mankind", "The Sun", "The River"],
                    answer: "Mankind", colorHex: "#283593"),
        V3KidsWorld(number: 7, name: "Al-Kawthar River",
                    focus: "A river in Jannah", arabic: "إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ",
                    listenText: "Inna a'taynakal kawthar",
                    question: "Al-Kawthar is a river in…",
                    choices: ["Jannah", "The desert", "The sea"],
                    answer: "Jannah", colorHex: "#0277BD"),
        V3KidsWorld(number: 8, name: "Al-Asr Orchard",
                    focus: "Using time well", arabic: "وَٱلْعَصْرِ",
                    listenText: "Wal asr",
                    question: "Al-Asr reminds us to use our…",
                    choices: ["Time", "Toys", "Shoes"],
                    answer: "Time", colorHex: "#AD1457"),
        V3KidsWorld(number: 9, name: "Al-Fil Trail",
                    focus: "The elephant story", arabic: "أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ",
                    listenText: "Alam tara kayfa fa'ala rabbuk",
                    question: "Al-Fil tells about the…",
                    choices: ["Elephant", "Whale", "Horse"],
                    answer: "Elephant", colorHex: "#4E342E"),
        V3KidsWorld(number: 10, name: "Quraysh Caravan",
                    focus: "Safe journeys", arabic: "لِإِيلَٰفِ قُرَيْشٍ",
                    listenText: "Li ilafi Quraysh",
                    question: "Quraysh travelled safely in…",
                    choices: ["Winter and summer", "Only night",
                              "Only rain"],
                    answer: "Winter and summer", colorHex: "#B7791F"),
    ]
}

public struct GoldenQuranKidsView: View {
    @Environment(\.agTokens) private var t
    @State private var done = V3Store.stringSet("kids.done")
    @State private var xp = V3Store.int("kids.xp")
    @State private var showParentsGate = false
    @State private var gateAnswer = ""
    @State private var parentsUnlocked = false
    @State private var gateWrong = false
    public init() {}

    private func isDone(_ world: V3KidsWorld) -> Bool {
        done.contains("\(world.number)")
    }
    private func isUnlocked(_ world: V3KidsWorld) -> Bool {
        world.number == 1 || done.contains("\(world.number - 1)")
            || isDone(world)
    }

    public var body: some View {
        GScreen("Quran Kids",
                subtitle: "10 worlds of letters and short surahs",
                showBack: true) {
            GCard {
                HStack(spacing: 14) {
                    Image(systemName: "star.fill").font(.title2)
                        .foregroundColor(t.goldColor)
                        .frame(width: 48, height: 48)
                        .background(t.goldColor.opacity(0.16))
                        .clipShape(Circle())
                    VStack(alignment: .leading, spacing: 4) {
                        Text("\(xp) XP · \(done.count) of 10 worlds")
                            .font(.headline).foregroundColor(t.textColor)
                        GoldProgressRule(
                            progress: Double(done.count) / 10)
                        Text("Finish a world to unlock the next. "
                             + "No ads, no chat, no external links.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    }
                }
            }
            ForEach(V3Kids.worlds) { world in
                worldNode(world)
            }
            GWhitePill(title: "Parents area", icon: "lock.shield") {
                gateAnswer = ""; gateWrong = false
                parentsUnlocked = false
                showParentsGate = true
            }
        }
        .onAppear {
            done = V3Store.stringSet("kids.done")
            xp = V3Store.int("kids.xp")
        }
        .sheet(isPresented: $showParentsGate) { parentsSheet }
    }

    @ViewBuilder
    private func worldNode(_ world: V3KidsWorld) -> some View {
        HStack {
            if world.number % 2 == 0 { Spacer(minLength: 48) }
            if isUnlocked(world) {
                NavigationLink {
                    GoldenKidsLessonView(world: world)
                } label: { worldCard(world) }
                .buttonStyle(.plain)
            } else {
                worldCard(world).opacity(0.55)
            }
            if world.number % 2 == 1 { Spacer(minLength: 48) }
        }
    }

    private func worldCard(_ world: V3KidsWorld) -> some View {
        HStack(spacing: 14) {
            ZStack {
                Circle().fill(Color(hex: world.colorHex))
                    .frame(width: 56, height: 56)
                if isDone(world) {
                    Image(systemName: "checkmark")
                        .font(.headline).foregroundColor(.white)
                } else if !isUnlocked(world) {
                    Image(systemName: "lock.fill")
                        .foregroundColor(.white)
                } else {
                    Text("\(world.number)").font(.headline)
                        .foregroundColor(.white)
                }
            }
            VStack(alignment: .leading, spacing: 2) {
                Text("World \(world.number) · \(world.name)")
                    .font(.headline).foregroundColor(t.textColor)
                Text(isUnlocked(world) ? world.focus
                     : "Finish world \(world.number - 1) to unlock")
                    .font(.footnote).foregroundColor(t.mutedColor)
                Text(world.arabic)
                    .font(GoldenType.quran(size: 20))
                    .foregroundColor(t.goldTextColor)
                    .lineLimit(1)
            }
            Spacer()
            if isUnlocked(world) {
                Image(systemName: "play.circle.fill")
                    .font(.title3).foregroundColor(t.primaryColor)
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(t.cardColor)
        .overlay(RoundedRectangle(cornerRadius: 20)
            .stroke(t.borderColor, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: 20))
        .shadow(color: .black.opacity(0.05), radius: 10, y: 3)
        .accessibilityLabel(
            "World \(world.number), \(world.name), \(world.focus)"
            + (isDone(world) ? ", complete"
               : isUnlocked(world) ? "" : ", locked"))
    }

    private var parentsSheet: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 16) {
                if parentsUnlocked {
                    Text("Parents area")
                        .font(.title3.weight(.bold))
                        .foregroundColor(t.textColor)
                    GCard {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("XP earned: \(xp)")
                                .foregroundColor(t.textColor)
                            Text("Worlds complete: \(done.count) of 10")
                                .foregroundColor(t.textColor)
                            Text("Lessons are original short-surah "
                                 + "and letter activities. Listen uses "
                                 + "device speech until licensed "
                                 + "recordings are bundled.")
                                .font(.footnote)
                                .foregroundColor(t.mutedColor)
                        }
                    }
                    Button(role: .destructive) {
                        V3Store.setStringSet("kids.done", [])
                        V3Store.setInt("kids.xp", 0)
                        done = []; xp = 0
                    } label: {
                        Label("Reset Kids progress",
                              systemImage: "arrow.counterclockwise")
                            .font(.headline)
                    }
                } else {
                    Label("Grown-ups only", systemImage: "lock.shield")
                        .font(.title3.weight(.bold))
                        .foregroundColor(t.textColor)
                    Text("To open the parents area, answer: "
                         + "what is 7 + 5?")
                        .foregroundColor(t.mutedColor)
                    TextField("Answer", text: $gateAnswer)
                        .keyboardType(.numberPad)
                        .textFieldStyle(.roundedBorder)
                    if gateWrong {
                        Text("Not quite — please try again.")
                            .font(.footnote)
                            .foregroundColor(t.goldTextColor)
                    }
                    GBrownPill(title: "Open parents area") {
                        if Int(gateAnswer.trimmingCharacters(
                            in: .whitespaces)) == 12 {
                            parentsUnlocked = true
                        } else {
                            gateWrong = true
                        }
                    }
                }
                Spacer()
            }
            .padding(20)
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Parents")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { showParentsGate = false }
                }
            }
        }
        .presentationDetents([.medium])
    }
}

public struct GoldenKidsLessonView: View {
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let world: V3KidsWorld
    @State private var correctCount = 0
    @State private var pick: String?
    @State private var completed = false
    #if canImport(AVFoundation)
    @State private var synthesizer = AVSpeechSynthesizer()
    #endif
    public init(world: V3KidsWorld) { self.world = world }

    public var body: some View {
        ZStack {
            GScreen("World \(world.number) · \(world.name)",
                    subtitle: world.focus, showBack: true) {
                GCard {
                    VStack(spacing: 14) {
                        Text(world.arabic)
                            .font(GoldenType.quran(size: 38))
                            .foregroundColor(t.textColor)
                            .multilineTextAlignment(.center)
                        GBrownPill(title: "Listen",
                                   icon: "speaker.wave.2.fill") {
                            speak()
                        }
                        Text("Listen, then choose the right answer. "
                             + "Get it right 3 times to finish the "
                             + "world (+10 XP each time).")
                            .font(.footnote).foregroundColor(t.mutedColor)
                            .multilineTextAlignment(.center)
                        HStack(spacing: 6) {
                            ForEach(0..<3, id: \.self) { i in
                                Image(systemName: i < correctCount
                                      ? "star.fill" : "star")
                                    .foregroundColor(t.goldColor)
                            }
                            Text("\(correctCount) of 3")
                                .font(.footnote)
                                .foregroundColor(t.mutedColor)
                        }
                    }
                    .frame(maxWidth: .infinity)
                }
                GSectionTitle(world.question)
                ForEach(world.choices, id: \.self) { choice in
                    Button {
                        choose(choice)
                    } label: {
                        HStack {
                            Text(choice).font(.headline)
                                .foregroundColor(t.textColor)
                            Spacer()
                            if pick == choice {
                                Image(systemName: choice == world.answer
                                      ? "checkmark.circle.fill"
                                      : "xmark.circle.fill")
                                    .foregroundColor(
                                        choice == world.answer
                                            ? t.primaryColor
                                            : t.goldTextColor)
                            }
                        }
                        .padding(16)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(t.cardColor)
                        .overlay(RoundedRectangle(cornerRadius: 16)
                            .stroke(pick == choice
                                    ? t.goldColor : t.borderColor,
                                    lineWidth: pick == choice ? 2 : 1))
                        .clipShape(RoundedRectangle(cornerRadius: 16))
                    }
                    .buttonStyle(.plain)
                    .disabled(completed)
                }
                if let pick, !completed {
                    Text(pick == world.answer
                         ? "Well done! Listen again and choose once more."
                         : "Good try! Listen again — you can do it.")
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(t.primaryColor)
                }
                if completed {
                    GCard {
                        VStack(spacing: 8) {
                            Image(systemName: "trophy.fill")
                                .font(.largeTitle)
                                .foregroundColor(t.goldColor)
                            Text("World complete — MashaAllah!")
                                .font(.headline)
                                .foregroundColor(t.textColor)
                            Text(world.number < 10
                                 ? "World \(world.number + 1) is unlocked."
                                 : "You finished all 10 worlds!")
                                .font(.footnote)
                                .foregroundColor(t.mutedColor)
                            GBrownPill(title: "Back to the path") {
                                dismiss()
                            }
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
            }
            if completed { V3Confetti() }
        }
        .onAppear {
            completed = V3Store.stringSet("kids.done")
                .contains("\(world.number)")
            if completed { correctCount = 3 }
        }
    }

    private func speak() {
        #if canImport(AVFoundation)
        let utterance = AVSpeechUtterance(string: world.listenText)
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 0.8
        synthesizer.speak(utterance)
        #endif
    }
    private func choose(_ choice: String) {
        pick = choice
        guard choice == world.answer, !completed else { return }
        correctCount += 1
        V3Store.setInt("kids.xp", V3Store.int("kids.xp") + 10)
        if correctCount >= 3 {
            var done = V3Store.stringSet("kids.done")
            done.insert("\(world.number)")
            V3Store.setStringSet("kids.done", done)
            completed = true
        }
    }
}
