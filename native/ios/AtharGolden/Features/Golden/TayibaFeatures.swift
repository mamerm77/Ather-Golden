import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

// MARK: - Quran Tayiba features merged into Tools / Books

/// Quran Tayiba's feature set inside the preserved Golden flow:
/// the five tabs (Books · Audio · Alerts · Tools · Quran) are
/// unchanged, and Tayiba's tools sit as one section in Tools and
/// Books. Features Tayiba and this app already shared (tasbeeh,
/// zakat, search, bookmarks) link to the existing native screens;
/// the ones that were missing or sampled (25 themes, memorise
/// passages with spaced review, Qaida lessons, the full 99 Names,
/// duas from the Quran, Hijri month calendar, nearby mosques &
/// halal food from OpenStreetMap, reading progress with a khatm
/// plan) are implemented here, on-device and private by default.
public struct TayibaToolsSection: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Quran Tayiba")
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { TayibaProgressView() } label: {
                        GRow(icon: "chart.bar", title: "Your reading",
                             subtitle: "Pages read, khatm plan, recently read")
                    }
                    Divider()
                    NavigationLink { TayibaMemoriseView() } label: {
                        GRow(icon: "brain.head.profile", title: "Memorise",
                             subtitle: "Passages with gentle spaced review")
                    }
                    Divider()
                    NavigationLink { TayibaQaidaView() } label: {
                        GRow(icon: "graduationcap", title: "Learn to read Arabic",
                             subtitle: "Qaida lessons, alphabet to Al-Fatihah")
                    }
                    Divider()
                    NavigationLink { TayibaThemesView() } label: {
                        GRow(icon: "paintpalette", title: "Themes",
                             subtitle: "25 Tayiba reading themes")
                    }
                    Divider()
                    NavigationLink { TayibaNamesView() } label: {
                        GRow(icon: "sparkles", title: "99 Names of Allah",
                             subtitle: "Al-Asma ul-Husna, with meanings")
                    }
                    Divider()
                    NavigationLink { TayibaDuasView() } label: {
                        GRow(icon: "hand.raised", title: "Duas from the Quran",
                             subtitle: "33 supplications by topic")
                    }
                    Divider()
                    NavigationLink { TayibaHijriView() } label: {
                        GRow(icon: "calendar", title: "Hijri calendar",
                             subtitle: "Umm al-Qura month and key dates")
                    }
                    Divider()
                    NavigationLink { TayibaNearbyView() } label: {
                        GRow(icon: "mappin.and.ellipse",
                             title: "Mosques and halal food",
                             subtitle: "Nearby, from OpenStreetMap")
                    }
                    Divider()
                    NavigationLink { TasbihView() } label: {
                        GRow(icon: "circle.circle", title: "Tasbeeh",
                             subtitle: "A counter for dhikr, with targets")
                    }
                    Divider()
                    NavigationLink { ZakatView() } label: {
                        GRow(icon: "calculator", title: "Zakat calculator",
                             subtitle: "Savings, gold and business, on-device")
                    }
                    Divider()
                    NavigationLink { GoldenSearchView() } label: {
                        GRow(icon: "magnifyingglass", title: "Search",
                             subtitle: "Surah, page, reciter and Quran text")
                    }
                    Divider()
                    NavigationLink { BookmarksView() } label: {
                        GRow(icon: "bookmark", title: "Bookmarks",
                             subtitle: "Saved ayahs and notes",
                             value: "\(store.bookmarks.count)")
                    }
                }
            }
        }
    }
}

// MARK: - Themes (25 Tayiba reading themes)

public struct TayibaThemesView: View {
    @EnvironmentObject private var theme: ThemeManager
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        GScreen("Themes",
                subtitle: "Quran Tayiba's 25 reading themes. Golden stays the main design; the printed Mushaf page never changes.",
                showBack: true) {
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())],
                      spacing: 12) {
                ForEach(TayibaThemeCatalog.packs) { pack in
                    let tokens = pack.light
                    let selected = theme.packID == pack.id
                    Button {
                        theme.packID = pack.id
                        theme.appearance =
                            pack.blurb.contains("dark") ? .dark : .light
                    } label: {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack(spacing: 6) {
                                swatch(tokens.page)
                                swatch(tokens.primary)
                                swatch(tokens.text)
                                Spacer()
                                if selected {
                                    Image(systemName: "checkmark.circle.fill")
                                        .foregroundColor(t.primaryColor)
                                }
                            }
                            Text(pack.name.replacingOccurrences(
                                of: "Tayiba ", with: ""))
                                .font(.headline)
                                .foregroundColor(t.textColor)
                            Text("Aa · بِسْمِ ٱللَّهِ")
                                .font(.subheadline)
                                .foregroundColor(Color(hex: tokens.text))
                                .padding(.horizontal, 10).padding(.vertical, 7)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(Color(hex: tokens.page))
                                .overlay(RoundedRectangle(cornerRadius: 10)
                                    .stroke(Color(hex: tokens.border),
                                            lineWidth: 1))
                                .clipShape(RoundedRectangle(cornerRadius: 10))
                        }
                        .padding(14)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(t.cardColor)
                        .overlay(RoundedRectangle(cornerRadius: 18)
                            .stroke(selected ? t.goldColor : t.borderColor,
                                    lineWidth: selected ? 2 : 1))
                        .clipShape(RoundedRectangle(cornerRadius: 18))
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(
                        "\(pack.name) theme\(selected ? ", selected" : "")")
                    .accessibilityAddTraits(selected ? [.isSelected] : [])
                }
            }
            Button {
                theme.packID = "golden"
                theme.appearance = .system
            } label: {
                GRow(icon: "arrow.uturn.backward",
                     title: "Back to Golden",
                     subtitle: "The main design, as recorded")
            }
            .buttonStyle(.plain)
        }
    }
    private func swatch(_ hex: String) -> some View {
        Circle().fill(Color(hex: hex))
            .overlay(Circle().stroke(t.borderColor, lineWidth: 1))
            .frame(width: 22, height: 22)
    }
}

// MARK: - 99 Names (full Tayiba list)

public struct TayibaNamesView: View {
    @Environment(\.agTokens) private var t
    @State private var query = ""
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
                subtitle: "Al-Asma ul-Husna, with meanings",
                showBack: true) {
            TextField("Search name or meaning", text: $query)
                .textFieldStyle(.roundedBorder)
                .frame(minHeight: 44)
            Text("\(results.count) of 99")
                .font(.caption).foregroundColor(t.mutedColor)
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())],
                      spacing: 12) {
                ForEach(results) { name in
                    GCard(padding: 14) {
                        VStack(spacing: 6) {
                            Text("\(name.number)")
                                .font(.caption.weight(.bold))
                                .foregroundColor(t.goldTextColor)
                            Text(name.arabic)
                                .font(GoldenType.quran(size: 26))
                                .foregroundColor(t.textColor)
                                .multilineTextAlignment(.center)
                            Text(name.transliteration)
                                .font(.subheadline.weight(.bold))
                                .foregroundColor(t.textColor)
                                .multilineTextAlignment(.center)
                            Text(name.meaning)
                                .font(.caption).foregroundColor(t.mutedColor)
                                .multilineTextAlignment(.center)
                        }
                        .frame(maxWidth: .infinity)
                    }
                    .accessibilityElement(children: .combine)
                    .accessibilityLabel(
                        "\(name.number). \(name.transliteration), \(name.meaning)")
                }
            }
        }
    }
}

// MARK: - Duas from the Quran (33, by topic)

public struct TayibaDuasView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        GScreen("Duas from the Quran",
                subtitle: "Supplications from the Quran, by topic",
                showBack: true) {
            ForEach(TayibaDuas.topics, id: \.self) { topic in
                GSectionTitle(topic)
                GCard {
                    VStack(spacing: 2) {
                        let duas = TayibaDuas.all.filter { $0.topic == topic }
                        ForEach(Array(duas.enumerated()), id: \.offset) { i, dua in
                            NavigationLink {
                                ReaderView(surah: dua.surah)
                            } label: {
                                GRow(icon: "hand.raised", title: dua.title,
                                     subtitle: "Quran \(dua.reference)")
                            }
                            if i < duas.count - 1 { Divider() }
                        }
                    }
                }
            }
        }
    }
}

// MARK: - Qaida (learn to read Arabic)

/// Beginner Arabic reading lessons in the spirit of a Noorani
/// Qaida, ported from Quran Tayiba: 28 letters, letter shapes,
/// joined letters, short vowels, tanween, sukun, shadda, long
/// vowels, then reading Al-Fatihah word by word.
public enum TayibaQaida {
    public struct Letter: Identifiable {
        public var id: String { arabic }
        public let arabic: String
        public let name: String
        public let transliteration: String
        public let tip: String
    }
    public static let letters: [Letter] = [
        .init(arabic: "ا", name: "Alif", transliteration: "a", tip: "Carries a vowel or lengthens one."),
        .init(arabic: "ب", name: "Ba", transliteration: "b", tip: "As in “bat”."),
        .init(arabic: "ت", name: "Ta", transliteration: "t", tip: "Soft t, tongue behind the top teeth."),
        .init(arabic: "ث", name: "Tha", transliteration: "th", tip: "As in “think”."),
        .init(arabic: "ج", name: "Jim", transliteration: "j", tip: "As in “jam”."),
        .init(arabic: "ح", name: "Ha", transliteration: "ḥ", tip: "A breathy h from the middle of the throat."),
        .init(arabic: "خ", name: "Kha", transliteration: "kh", tip: "Like clearing the throat, as in Scottish “loch”."),
        .init(arabic: "د", name: "Dal", transliteration: "d", tip: "Soft d, tongue behind the top teeth."),
        .init(arabic: "ذ", name: "Dhal", transliteration: "dh", tip: "As in “this”."),
        .init(arabic: "ر", name: "Ra", transliteration: "r", tip: "A rolled r."),
        .init(arabic: "ز", name: "Zay", transliteration: "z", tip: "As in “zoo”."),
        .init(arabic: "س", name: "Sin", transliteration: "s", tip: "As in “sun”."),
        .init(arabic: "ش", name: "Shin", transliteration: "sh", tip: "As in “shoe”."),
        .init(arabic: "ص", name: "Sad", transliteration: "ṣ", tip: "A heavy s, mouth full and rounded."),
        .init(arabic: "ض", name: "Dad", transliteration: "ḍ", tip: "A heavy d from the sides of the tongue."),
        .init(arabic: "ط", name: "Taa", transliteration: "ṭ", tip: "A heavy t."),
        .init(arabic: "ظ", name: "Dhaa", transliteration: "ẓ", tip: "A heavy “th” as in “this”."),
        .init(arabic: "ع", name: "Ayn", transliteration: "ʿ", tip: "Squeezed from the middle of the throat."),
        .init(arabic: "غ", name: "Ghayn", transliteration: "gh", tip: "Like a gargle, close to a French r."),
        .init(arabic: "ف", name: "Fa", transliteration: "f", tip: "As in “fan”."),
        .init(arabic: "ق", name: "Qaf", transliteration: "q", tip: "A deep k from the back of the throat."),
        .init(arabic: "ك", name: "Kaf", transliteration: "k", tip: "As in “kite”."),
        .init(arabic: "ل", name: "Lam", transliteration: "l", tip: "As in “leaf”."),
        .init(arabic: "م", name: "Mim", transliteration: "m", tip: "As in “moon”."),
        .init(arabic: "ن", name: "Nun", transliteration: "n", tip: "As in “noon”."),
        .init(arabic: "ه", name: "Ha", transliteration: "h", tip: "A light h, as in “hat”."),
        .init(arabic: "و", name: "Waw", transliteration: "w", tip: "As in “wet”; also lengthens u."),
        .init(arabic: "ي", name: "Ya", transliteration: "y", tip: "As in “yes”; also lengthens i."),
    ]

    public struct Tile: Identifiable {
        public var id: String { arabic + (label ?? "") }
        public let arabic: String
        public let label: String?
        public init(_ arabic: String, _ label: String? = nil) {
            self.arabic = arabic; self.label = label
        }
    }
    public struct Lesson: Identifiable {
        public var id: String { title }
        public let title: String
        public let intro: String
        public let tiles: [Tile]
        public let columns: Int
    }

    private static let nonJoiningLeft: Set<String> = ["ا", "د", "ذ", "ر", "ز", "و"]
    private static let zwj = "\u{200D}"
    private static func forms(_ letter: String)
        -> (isolated: String, initial: String, medial: String, final: String) {
        let joins = !nonJoiningLeft.contains(letter)
        return (letter,
                joins ? letter + zwj : letter,
                joins ? zwj + letter + zwj : zwj + letter,
                zwj + letter)
    }

    public static var lessons: [Lesson] {
        let fatha = "\u{064E}", kasra = "\u{0650}", damma = "\u{064F}"
        let fathatan = "\u{064B}", kasratan = "\u{064D}", dammatan = "\u{064C}"
        let sukun = "\u{0652}", shadda = "\u{0651}"
        let sample = ["ب", "ت", "س", "م", "ن", "ل", "ك", "ق", "ر", "ج", "ف", "د"]
        return [
            Lesson(title: "The letters",
                   intro: "Arabic has 28 letters, read from right to left. Learn each shape and its sound.",
                   tiles: letters.map { Tile($0.arabic, "\($0.name) · \($0.transliteration)") },
                   columns: 4),
            Lesson(title: "Letter shapes",
                   intro: "Most letters change shape depending on where they sit in a word: alone, at the start, in the middle or at the end.",
                   tiles: letters[1...12].flatMap { letter -> [Tile] in
                       let f = forms(letter.arabic)
                       return [Tile(f.final, "end"), Tile(f.medial, "middle"),
                               Tile(f.initial, "start"), Tile(f.isolated, letter.name)]
                   },
                   columns: 4),
            Lesson(title: "Joined letters",
                   intro: "Letters join to make words. Read each pair and three-letter group slowly, right to left.",
                   tiles: ["بت", "تب", "لم", "من", "قل", "كن", "سلم", "علم",
                           "قلم", "ملك", "خلق", "كتب"].map { Tile($0) },
                   columns: 4),
            Lesson(title: "Fatha, kasra, damma",
                   intro: "Short vowels sit above or below a letter. Fatha (a line above) says “a”, kasra (a line below) says “i”, damma (a small waw above) says “u”.",
                   tiles: sample.flatMap {
                       [Tile($0 + fatha, "a"), Tile($0 + kasra, "i"),
                        Tile($0 + damma, "u")]
                   },
                   columns: 3),
            Lesson(title: "Tanween",
                   intro: "A doubled vowel adds an “n” sound at the end: “an”, “in”, “un”.",
                   tiles: sample.flatMap {
                       [Tile($0 + fathatan + "ا", "an"), Tile($0 + kasratan, "in"),
                        Tile($0 + dammatan, "un")]
                   },
                   columns: 3),
            Lesson(title: "Sukun",
                   intro: "A small circle means the letter has no vowel. It closes the sound before it.",
                   tiles: [["ب", "ل"], ["م", "ن"], ["ق", "د"], ["ك", "م"], ["س", "ب"],
                           ["ع", "ن"], ["ل", "م"], ["ق", "ل"], ["ف", "ي"]]
                       .map { Tile($0[0] + fatha + $0[1] + sukun) },
                   columns: 3),
            Lesson(title: "Shadda",
                   intro: "The shadda (like a small w) doubles a letter: hold it, then release it with its vowel.",
                   tiles: [["ر", "ب"], ["ث", "م"], ["ح", "ق"], ["ع", "ل"], ["ك", "ل"],
                           ["م", "د"], ["س", "ر"], ["ظ", "ن"], ["ل", "ه"]]
                       .map { Tile($0[0] + fatha + $0[1] + shadda + fatha) },
                   columns: 3),
            Lesson(title: "Long vowels",
                   intro: "Alif, waw and ya stretch a vowel to two counts: “aa”, “uu”, “ii”.",
                   tiles: sample.prefix(9).flatMap {
                       [Tile($0 + fatha + "ا", "aa"), Tile($0 + kasra + "ي", "ii"),
                        Tile($0 + damma + "و", "uu")]
                   },
                   columns: 3),
            Lesson(title: "Reading from the Quran",
                   intro: "Put it together with the words of Al-Fatihah. Read each word, then the whole verse.",
                   tiles: ["بِسْمِ", "ٱللَّهِ", "ٱلرَّحْمَٰنِ", "ٱلرَّحِيمِ",
                           "ٱلْحَمْدُ", "لِلَّهِ", "رَبِّ", "ٱلْعَٰلَمِينَ",
                           "مَٰلِكِ", "يَوْمِ", "ٱلدِّينِ", "إِيَّاكَ",
                           "نَعْبُدُ", "نَسْتَعِينُ", "ٱهْدِنَا", "ٱلصِّرَٰطَ",
                           "ٱلْمُسْتَقِيمَ"].map { Tile($0) },
                   columns: 3),
        ]
    }
}

public struct TayibaQaidaView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        GScreen("Learn to read Arabic",
                subtitle: "Qaida lessons from the alphabet to Al-Fatihah",
                showBack: true) {
            ForEach(Array(TayibaQaida.lessons.enumerated()), id: \.offset) { i, lesson in
                NavigationLink {
                    TayibaQaidaLessonView(lesson: lesson)
                } label: {
                    GCard {
                        HStack(spacing: 14) {
                            NumberMedallion(i + 1, size: 42)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(lesson.title).font(.headline)
                                    .foregroundColor(t.textColor)
                                Text(lesson.intro).font(.footnote)
                                    .foregroundColor(t.mutedColor)
                                    .lineLimit(2)
                            }
                            Spacer()
                            Image(systemName: "chevron.right")
                                .font(.footnote.weight(.semibold))
                                .foregroundColor(t.mutedColor)
                        }
                    }
                }
                .buttonStyle(.plain)
            }
        }
    }
}

public struct TayibaQaidaLessonView: View {
    @Environment(\.agTokens) private var t
    public let lesson: TayibaQaida.Lesson
    public init(lesson: TayibaQaida.Lesson) { self.lesson = lesson }
    public var body: some View {
        GScreen(lesson.title, subtitle: lesson.intro, showBack: true) {
            LazyVGrid(
                columns: Array(repeating: GridItem(.flexible()),
                               count: lesson.columns),
                spacing: 10) {
                ForEach(Array(lesson.tiles.enumerated()), id: \.offset) { _, tile in
                    VStack(spacing: 4) {
                        Text(tile.arabic)
                            .font(GoldenType.quran(size: 34))
                            .foregroundColor(t.mushafTextColor)
                            .environment(\.layoutDirection, .rightToLeft)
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
                        .stroke(t.goldColor.opacity(0.45), lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: 14))
                }
            }
            if lesson.title == "The letters" {
                GSectionTitle("Sounds to listen for")
                GCard {
                    VStack(alignment: .leading, spacing: 8) {
                        ForEach(TayibaQaida.letters) { letter in
                            HStack(spacing: 12) {
                                Text(letter.arabic)
                                    .font(GoldenType.quran(size: 26))
                                    .foregroundColor(t.textColor)
                                    .frame(width: 36)
                                VStack(alignment: .leading, spacing: 1) {
                                    Text("\(letter.name) · \(letter.transliteration)")
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundColor(t.textColor)
                                    Text(letter.tip).font(.caption)
                                        .foregroundColor(t.mutedColor)
                                }
                                Spacer()
                            }
                        }
                    }
                }
            }
        }
    }
}

// MARK: - Memorise (passages + spaced review)

public struct TayibaMemoPassage: Identifiable, Codable, Equatable {
    public var id: String
    public var surah: Int
    public var fromAyah: Int
    public var toAyah: Int
    /// learning → revising → memorised
    public var status: String
    public var lastReviewed: Date?
    public var nextReview: Date?
    public var statusLabel: String { status.capitalized }
    /// Days until the next review after a successful one, by status
    /// (Quran Tayiba's REVIEW_DAYS).
    public var reviewDays: Int {
        switch status {
        case "revising": return 3
        case "memorised": return 14
        default: return 1
        }
    }
    public var isDue: Bool {
        guard let nextReview else { return true }
        return nextReview <= Date()
    }
    public var dueLabel: String {
        guard let nextReview else { return "Not started" }
        let days = Calendar.current.dateComponents(
            [.day], from: Calendar.current.startOfDay(for: Date()),
            to: Calendar.current.startOfDay(for: nextReview)).day ?? 0
        if days < 0 {
            return "Review was due \(-days) day\(days == -1 ? "" : "s") ago"
        }
        if days == 0 { return "Review today" }
        return "Next review in \(days) day\(days == 1 ? "" : "s")"
    }
}

public enum TayibaMemoStore {
    public static func load() -> [TayibaMemoPassage] {
        (Persistence.load([TayibaMemoPassage].self, key: "tayibaMemo") ?? [])
            .sorted {
                ($0.nextReview ?? .distantPast) < ($1.nextReview ?? .distantPast)
            }
    }
    public static func save(_ items: [TayibaMemoPassage]) {
        Persistence.save(items, key: "tayibaMemo")
    }
}

public struct TayibaMemoriseView: View {
    @Environment(\.agTokens) private var t
    @State private var items: [TayibaMemoPassage] = TayibaMemoStore.load()
    @State private var surah = 78
    @State private var fromAyah = 1
    @State private var toAyah = 10
    @State private var error: String?
    public init() {}

    private var maxAyah: Int { SurahCatalog.surah(surah)?.ayahCount ?? 1 }
    private var dueCount: Int { items.filter(\.isDue).count }

    public var body: some View {
        GScreen("Memorise",
                subtitle: "Add the passages you're learning. Each review pushes the next one further out (1, 3, then 14 days), and a slip brings it back to daily.",
                showBack: true) {
            addCard
            GSectionTitle("Your passages",
                          trailing: items.isEmpty ? nil : "\(dueCount) to review")
            if items.isEmpty {
                GCard {
                    Text("Nothing here yet. Many people start with Juz ʿAmma, the last juz, beginning at An-Naba (78).")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                }
            }
            ForEach(items) { item in
                passageCard(item)
            }
            Text("Saved on this device only.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private var addCard: some View {
        GCard {
            VStack(alignment: .leading, spacing: 12) {
                Text("Add a passage").font(.headline)
                    .foregroundColor(t.textColor)
                Picker("Surah", selection: $surah) {
                    ForEach(SurahCatalog.all) { meta in
                        Text("\(meta.number). \(meta.englishName) (\(meta.ayahCount))")
                            .tag(meta.number)
                    }
                }
                .pickerStyle(.menu)
                .onChange(of: surah) { _ in
                    fromAyah = 1
                    toAyah = min(10, maxAyah)
                }
                HStack(spacing: 12) {
                    Stepper("From \(fromAyah)", value: $fromAyah,
                            in: 1...maxAyah)
                    Stepper("To \(toAyah)", value: $toAyah,
                            in: 1...maxAyah)
                }
                .font(.subheadline)
                if let error {
                    Text(error).font(.footnote).foregroundColor(.red)
                }
                Button("Add passage") { add() }
                    .font(.headline).foregroundColor(t.onPrimaryColor)
                    .frame(maxWidth: .infinity, minHeight: 48)
                    .background(t.primaryColor).clipShape(Capsule())
            }
        }
    }

    private func passageCard(_ item: TayibaMemoPassage) -> some View {
        let name = SurahCatalog.surah(item.surah)?.englishName
            ?? "Surah \(item.surah)"
        return GCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack(alignment: .top, spacing: 10) {
                    VStack(alignment: .leading, spacing: 3) {
                        Text("\(name) \(item.surah):\(item.fromAyah)"
                             + (item.toAyah != item.fromAyah
                                ? "–\(item.toAyah)" : ""))
                            .font(.headline).foregroundColor(t.textColor)
                        HStack(spacing: 8) {
                            GBadge(item.statusLabel)
                            Text(item.dueLabel)
                                .font(.footnote)
                                .fontWeight(item.isDue ? .semibold : .regular)
                                .foregroundColor(item.isDue
                                                 ? t.primaryColor
                                                 : t.mutedColor)
                        }
                    }
                    Spacer()
                    Button(role: .destructive) {
                        items.removeAll { $0.id == item.id }
                        TayibaMemoStore.save(items)
                    } label: {
                        Image(systemName: "trash")
                            .foregroundColor(t.mutedColor)
                            .frame(width: 40, height: 40)
                    }
                    .accessibilityLabel("Remove \(name) \(item.fromAyah) to \(item.toAyah)")
                }
                HStack(spacing: 8) {
                    NavigationLink { ReaderView(surah: item.surah) } label: {
                        Label("Practise", systemImage: "book.pages")
                            .font(.subheadline.weight(.semibold))
                            .foregroundColor(t.primaryColor)
                            .padding(.horizontal, 14).frame(minHeight: 42)
                            .overlay(Capsule().stroke(
                                t.primaryColor.opacity(0.45), lineWidth: 1))
                            .clipShape(Capsule())
                    }
                    Button { review(item, remembered: true) } label: {
                        Label("I remembered it", systemImage: "checkmark")
                            .font(.subheadline.weight(.bold))
                            .foregroundColor(t.onPrimaryColor)
                            .padding(.horizontal, 14).frame(minHeight: 42)
                            .background(t.primaryColor).clipShape(Capsule())
                    }
                    Button { review(item, remembered: false) } label: {
                        Label("I slipped", systemImage: "arrow.counterclockwise")
                            .font(.subheadline.weight(.semibold))
                            .foregroundColor(t.textColor)
                            .padding(.horizontal, 14).frame(minHeight: 42)
                            .overlay(Capsule().stroke(t.borderColor,
                                                      lineWidth: 1))
                            .clipShape(Capsule())
                    }
                }
            }
        }
        .overlay(RoundedRectangle(cornerRadius: 20)
            .stroke(item.isDue ? t.primaryColor.opacity(0.55) : .clear,
                    lineWidth: 1.5))
    }

    private func add() {
        guard fromAyah >= 1, toAyah >= fromAyah, toAyah <= maxAyah else {
            error = "Choose verses between 1 and \(maxAyah), with the first one not after the last."
            return
        }
        error = nil
        items.append(TayibaMemoPassage(
            id: UUID().uuidString, surah: surah,
            fromAyah: fromAyah, toAyah: toAyah,
            status: "learning", lastReviewed: nil, nextReview: nil))
        items = items.sorted {
            ($0.nextReview ?? .distantPast) < ($1.nextReview ?? .distantPast)
        }
        TayibaMemoStore.save(items)
    }

    private func review(_ item: TayibaMemoPassage, remembered: Bool) {
        guard let index = items.firstIndex(where: { $0.id == item.id })
        else { return }
        let order = ["learning", "revising", "memorised"]
        var updated = item
        if remembered {
            let current = order.firstIndex(of: item.status) ?? 0
            let advance = item.lastReviewed == nil ? 0 : 1
            updated.status = order[min(current + advance, 2)]
        } else {
            updated.status = "learning"
        }
        updated.lastReviewed = Date()
        updated.nextReview = Calendar.current.date(
            byAdding: .day, value: updated.reviewDays, to: Date())
        items[index] = updated
        items = items.sorted {
            ($0.nextReview ?? .distantPast) < ($1.nextReview ?? .distantPast)
        }
        TayibaMemoStore.save(items)
    }
}

// MARK: - Reading progress + khatm plan

public struct TayibaKhatmPlan: Codable, Equatable {
    public var startDay: String  // yyyy-MM-dd
    public var days: Int
    public var startPage: Int
}
public struct TayibaHistoryItem: Codable, Equatable {
    public var surah: Int
    public var page: Int
    public var at: Date
}

/// Per-day log of Mushaf pages read, a khatm plan and recent
/// history — Quran Tayiba's progress model, kept on-device.
/// Wording stays gentle: days in a row is a companion, never a
/// score, and nothing is shamed for a missed day.
public enum TayibaReadingLog {
    public static func dayKey(_ date: Date = Date()) -> String {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.dateFormat = "yyyy-MM-dd"
        return f.string(from: date)
    }
    public static func loadLog() -> [String: [Int]] {
        Persistence.load([String: [Int]].self, key: "tayibaReadingLog") ?? [:]
    }
    public static func loadPlan() -> TayibaKhatmPlan? {
        Persistence.load(TayibaKhatmPlan.self, key: "tayibaKhatmPlan")
    }
    public static func savePlan(_ plan: TayibaKhatmPlan?) {
        if let plan {
            Persistence.save(plan, key: "tayibaKhatmPlan")
        } else {
            UserDefaults.standard.removeObject(forKey: "ag.tayibaKhatmPlan")
        }
    }
    public static func loadHistory() -> [TayibaHistoryItem] {
        Persistence.load([TayibaHistoryItem].self,
                         key: "tayibaHistory") ?? []
    }
    /// Called by the Mushaf reader whenever a page is opened.
    public static func record(page: Int, surah: Int) {
        let page = TayibaMushafSVG.clamp(page)
        var log = loadLog()
        let today = dayKey()
        if !(log[today]?.contains(page) ?? false) {
            log[today, default: []].append(page)
            // Keep about 400 days of history.
            if log.count > 400 {
                for key in log.keys.sorted().prefix(log.count - 400) {
                    log[key] = nil
                }
            }
            Persistence.save(log, key: "tayibaReadingLog")
        }
        var history = loadHistory()
        if let first = history.first, first.surah == surah,
           Date().timeIntervalSince(first.at) < 30 * 60 {
            history[0] = TayibaHistoryItem(surah: surah, page: page,
                                           at: Date())
        } else {
            history.insert(TayibaHistoryItem(surah: surah, page: page,
                                             at: Date()), at: 0)
            history = Array(history.prefix(20))
        }
        Persistence.save(history, key: "tayibaHistory")
    }
    public static func streak(log: [String: [Int]]) -> Int {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = .current
        var cursor = Date()
        if log[dayKey(cursor)]?.isEmpty ?? true {
            cursor = cal.date(byAdding: .day, value: -1, to: cursor) ?? cursor
        }
        var count = 0
        while !(log[dayKey(cursor)]?.isEmpty ?? true) {
            count += 1
            guard let previous = cal.date(byAdding: .day, value: -1,
                                          to: cursor) else { break }
            cursor = previous
        }
        return count
    }
    public static func pagesInLastDays(_ log: [String: [Int]],
                                       days: Int) -> Int {
        let cal = Calendar(identifier: .gregorian)
        return (0..<days).reduce(0) { sum, offset in
            let date = cal.date(byAdding: .day, value: -offset, to: Date())
                ?? Date()
            return sum + (log[dayKey(date)]?.count ?? 0)
        }
    }
}

public struct TayibaProgressView: View {
    @Environment(\.agTokens) private var t
    @State private var log: [String: [Int]] = TayibaReadingLog.loadLog()
    @State private var plan: TayibaKhatmPlan? = TayibaReadingLog.loadPlan()
    @State private var history: [TayibaHistoryItem] =
        TayibaReadingLog.loadHistory()
    @State private var chosenDays = 30
    public init() {}

    private let planOptions = [7, 10, 15, 30, 60, 90]
    private var todayPages: Int {
        log[TayibaReadingLog.dayKey()]?.count ?? 0
    }

    private struct KhatmState {
        var readCount: Int; var percent: Int; var perDay: Int
        var dayNumber: Int; var todayFrom: Int; var todayTo: Int
        var behindBy: Int; var todayRead: Int; var done: Bool
    }
    private var khatm: KhatmState? {
        guard let plan else { return nil }
        let read = Set(log.filter { $0.key >= plan.startDay }
            .values.flatMap { $0 })
        let perDay = Int(ceil(Double(TayibaMushafSVG.totalPages)
                              / Double(plan.days)))
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        let start = formatter.date(from: plan.startDay) ?? Date()
        let cal = Calendar(identifier: .gregorian)
        let dayIndex = max(0, cal.dateComponents(
            [.day], from: cal.startOfDay(for: start),
            to: cal.startOfDay(for: Date())).day ?? 0)
        let dayNumber = min(plan.days, dayIndex + 1)
        let todayFrom = min(TayibaMushafSVG.totalPages,
                            (plan.startPage - 1 + dayIndex * perDay)
                                % TayibaMushafSVG.totalPages + 1)
        let expected = min(TayibaMushafSVG.totalPages,
                           (dayNumber - 1) * perDay)
        return KhatmState(
            readCount: read.count,
            percent: Int((Double(read.count)
                          / Double(TayibaMushafSVG.totalPages) * 100)
                .rounded()),
            perDay: perDay, dayNumber: dayNumber,
            todayFrom: todayFrom,
            todayTo: min(TayibaMushafSVG.totalPages,
                         todayFrom + perDay - 1),
            behindBy: max(0, expected - read.count),
            todayRead: todayPages,
            done: read.count >= TayibaMushafSVG.totalPages)
    }

    public var body: some View {
        GScreen("Your reading",
                subtitle: "Pages read and your khatm plan, kept on this device",
                showBack: true) {
            HStack(spacing: 12) {
                statCard(value: "\(TayibaReadingLog.streak(log: log))",
                         label: "days in a row", icon: "flame")
                statCard(value: "\(TayibaReadingLog.pagesInLastDays(log, days: 7))",
                         label: "pages in the last 7 days", icon: "book")
                statCard(value: "\(todayPages)",
                         label: "pages today", icon: "sun.max")
            }
            khatmCard
            GSectionTitle("Recently read")
            GCard {
                if history.isEmpty {
                    Text("Nothing yet. Open any surah and your place will appear here.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                } else {
                    VStack(spacing: 2) {
                        ForEach(Array(history.prefix(10).enumerated()),
                                id: \.offset) { i, item in
                            NavigationLink {
                                GoldenMushafView(page: item.page)
                            } label: {
                                GRow(
                                    icon: "book.closed",
                                    title: "\(SurahCatalog.surah(item.surah)?.englishName ?? "Surah \(item.surah)") · page \(item.page)",
                                    subtitle: item.at.formatted(
                                        date: .medium, time: .shortened))
                            }
                            if i < min(history.count, 10) - 1 { Divider() }
                        }
                    }
                }
            }
        }
        .onAppear {
            log = TayibaReadingLog.loadLog()
            plan = TayibaReadingLog.loadPlan()
            history = TayibaReadingLog.loadHistory()
        }
    }

    private func statCard(value: String, label: String,
                          icon: String) -> some View {
        GCard(padding: 14) {
            VStack(alignment: .leading, spacing: 6) {
                Image(systemName: icon).foregroundColor(t.goldTextColor)
                Text(value).font(.system(size: 28, weight: .bold))
                    .foregroundColor(t.textColor).monospacedDigit()
                Text(label).font(.caption).foregroundColor(t.mutedColor)
            }
        }
    }

    @ViewBuilder
    private var khatmCard: some View {
        GSectionTitle("Khatm plan")
        GCard {
            if let plan, let khatm {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Day \(khatm.dayNumber) of \(plan.days) · \(khatm.perDay) pages a day")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    GoldProgressRule(
                        progress: Double(khatm.percent) / 100)
                    Text("\(khatm.readCount) of \(TayibaMushafSVG.totalPages) pages read (\(khatm.percent)%)"
                         + (khatm.done
                            ? " · Complete, masha'Allah."
                            : khatm.behindBy > 0
                                ? " · \(khatm.behindBy) pages behind plan — pick up gently where you are."
                                : " · On track")
                         + (khatm.done
                            ? ""
                            : " · \(min(khatm.todayRead, khatm.perDay)) of \(khatm.perDay) today"))
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    if !khatm.done {
                        NavigationLink {
                            GoldenMushafView(page: khatm.todayFrom)
                        } label: {
                            Label("Today: pages \(khatm.todayFrom)–\(khatm.todayTo)",
                                  systemImage: "book.pages")
                                .font(.headline)
                                .foregroundColor(t.onPrimaryColor)
                                .padding(.horizontal, 18)
                                .frame(minHeight: 50)
                                .background(t.primaryColor)
                                .clipShape(Capsule())
                        }
                    }
                    Button("End plan") {
                        TayibaReadingLog.savePlan(nil)
                        self.plan = nil
                    }
                    .font(.subheadline.weight(.semibold))
                    .foregroundColor(t.mutedColor)
                }
            } else {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Choose how many days to complete the whole Quran. We'll show you which pages to read each day.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    LazyVGrid(columns: [GridItem(.flexible()),
                                        GridItem(.flexible()),
                                        GridItem(.flexible())],
                              spacing: 8) {
                        ForEach(planOptions, id: \.self) { days in
                            GChip("\(days) days · \(Int(ceil(604.0 / Double(days))))/day",
                                  selected: chosenDays == days) {
                                chosenDays = days
                            }
                        }
                    }
                    Button("Start plan") {
                        let newPlan = TayibaKhatmPlan(
                            startDay: TayibaReadingLog.dayKey(),
                            days: chosenDays, startPage: 1)
                        TayibaReadingLog.savePlan(newPlan)
                        plan = newPlan
                    }
                    .font(.headline).foregroundColor(t.onPrimaryColor)
                    .padding(.horizontal, 22).frame(minHeight: 50)
                    .background(t.primaryColor).clipShape(Capsule())
                }
            }
        }
    }
}

// MARK: - Hijri calendar (Umm al-Qura month + key dates)

public struct TayibaHijriView: View {
    @Environment(\.agTokens) private var t
    @State private var monthOffset = 0
    public init() {}

    private static let months = [
        "Muharram", "Safar", "Rabiʿ al-Awwal", "Rabiʿ al-Thani",
        "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Shaʿban",
        "Ramadan", "Shawwal", "Dhu al-Qaʿdah", "Dhu al-Hijjah",
    ]
    private static let events: [(month: Int, day: Int, name: String,
                                 note: String?)] = [
        (1, 1, "Islamic New Year", nil),
        (1, 10, "Day of ʿAshura", nil),
        (9, 1, "Ramadan begins", nil),
        (9, 21, "Last ten nights of Ramadan begin",
         "Laylat al-Qadr is sought in the odd nights"),
        (10, 1, "Eid al-Fitr", nil),
        (12, 8, "Hajj begins", nil),
        (12, 9, "Day of ʿArafah", nil),
        (12, 10, "Eid al-Adha", nil),
    ]

    private var hijri: Calendar { Calendar(identifier: .islamicUmmAlQura) }

    private func parts(_ date: Date) -> (day: Int, month: Int, year: Int) {
        let c = hijri.dateComponents([.day, .month, .year], from: date)
        return (c.day ?? 1, c.month ?? 1, c.year ?? 1447)
    }
    private func event(month: Int, day: Int)
        -> (name: String, note: String?)? {
        Self.events.first { $0.month == month && $0.day == day }
            .map { ($0.name, $0.note) }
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
        let count = hijri.range(of: .day, in: .month, for: start)?.count ?? 30
        return (0..<count).compactMap {
            hijri.date(byAdding: .day, value: $0, to: start)
        }
    }
    private var upcoming: [(date: Date, name: String, note: String?,
                            day: Int, month: Int)] {
        var out: [(Date, String, String?, Int, Int)] = []
        let cal = Calendar(identifier: .gregorian)
        for offset in 0..<400 {
            guard let date = cal.date(byAdding: .day, value: offset,
                                      to: cal.startOfDay(for: Date()))
            else { continue }
            let p = parts(date)
            if let found = event(month: p.month, day: p.day) {
                out.append((date, found.name, found.note, p.day, p.month))
                if out.count >= 8 { break }
            }
        }
        return out
    }

    public var body: some View {
        let today = parts(Date())
        let shown = parts(monthStart)
        let lead = Calendar(identifier: .gregorian)
            .component(.weekday, from: monthStart) - 1
        return GScreen("Hijri calendar",
                       subtitle: "Calculated with the Umm al-Qura calendar. Your local moon sighting may differ by a day.",
                       showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 4) {
                    Text("TODAY").font(.caption.weight(.bold)).kerning(2)
                        .foregroundColor(t.goldTextColor)
                    Text("\(today.day) \(Self.months[today.month - 1]) \(today.year) AH")
                        .font(.title2.weight(.bold))
                        .foregroundColor(t.textColor)
                    Text(Date().formatted(date: .complete, time: .omitted))
                        .font(.subheadline).foregroundColor(t.mutedColor)
                }
            }
            GCard {
                VStack(spacing: 12) {
                    HStack {
                        Button { monthOffset -= 1 } label: {
                            Image(systemName: "chevron.left")
                                .frame(width: 40, height: 40)
                        }
                        .accessibilityLabel("Previous month")
                        Spacer()
                        VStack(spacing: 1) {
                            Text("\(Self.months[shown.month - 1]) \(shown.year)")
                                .font(.headline).foregroundColor(t.textColor)
                            if let first = monthDays.first,
                               let last = monthDays.last {
                                Text("\(first.formatted(.dateTime.month(.abbreviated).day())) – \(last.formatted(.dateTime.month(.abbreviated).day().year()))")
                                    .font(.caption)
                                    .foregroundColor(t.mutedColor)
                            }
                        }
                        Spacer()
                        Button { monthOffset += 1 } label: {
                            Image(systemName: "chevron.right")
                                .frame(width: 40, height: 40)
                        }
                        .accessibilityLabel("Next month")
                    }
                    .foregroundColor(t.primaryColor)
                    LazyVGrid(
                        columns: Array(repeating: GridItem(.flexible()),
                                       count: 7),
                        spacing: 4) {
                        ForEach(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                                id: \.self) { day in
                            Text(day).font(.caption2)
                                .foregroundColor(t.mutedColor)
                        }
                        ForEach(0..<lead, id: \.self) { _ in
                            Color.clear.frame(height: 44)
                        }
                        ForEach(Array(monthDays.enumerated()),
                                id: \.offset) { _, date in
                            dayCell(date)
                        }
                    }
                }
            }
            GSectionTitle("Coming up")
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array(upcoming.enumerated()),
                            id: \.offset) { i, item in
                        VStack(alignment: .leading, spacing: 2) {
                            Text(item.name).font(.subheadline.weight(.bold))
                                .foregroundColor(t.textColor)
                            Text("\(item.day) \(Self.months[item.month - 1]) · \(item.date.formatted(date: .abbreviated, time: .omitted))")
                                .font(.footnote).foregroundColor(t.mutedColor)
                            let days = Calendar(identifier: .gregorian)
                                .dateComponents(
                                    [.day],
                                    from: Calendar(identifier: .gregorian)
                                        .startOfDay(for: Date()),
                                    to: item.date).day ?? 0
                            Text((days == 0 ? "Today"
                                  : days == 1 ? "Tomorrow"
                                  : "In \(days) days")
                                 + (item.note.map { " · \($0)" } ?? ""))
                                .font(.caption).foregroundColor(t.mutedColor)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.vertical, 6)
                        if i < upcoming.count - 1 { Divider() }
                    }
                }
            }
        }
    }

    private func dayCell(_ date: Date) -> some View {
        let p = parts(date)
        let isToday = Calendar(identifier: .gregorian)
            .isDateInToday(date)
        let found = event(month: p.month, day: p.day)
        return VStack(spacing: 1) {
            Text("\(p.day)").font(.body.weight(.bold))
                .foregroundColor(isToday ? t.onPrimaryColor : t.textColor)
            Text(date.formatted(.dateTime.day().month(.abbreviated)))
                .font(.system(size: 9))
                .foregroundColor(isToday
                                 ? t.onPrimaryColor.opacity(0.85)
                                 : t.mutedColor)
                .lineLimit(1).minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity, minHeight: 44)
        .background(isToday ? t.primaryColor
                    : found != nil ? t.goldColor.opacity(0.22) : .clear)
        .clipShape(RoundedRectangle(cornerRadius: 10))
        .accessibilityElement(children: .combine)
        .accessibilityLabel(
            "\(p.day) \(Self.months[p.month - 1])"
            + (found.map { ", \($0.name)" } ?? "")
            + (isToday ? ", today" : ""))
    }
}

// MARK: - Nearby mosques & halal food (OpenStreetMap / Overpass)

public struct TayibaNearbyPlace: Identifiable {
    public let id: String
    public let name: String
    public let latitude: Double
    public let longitude: Double
    public let kilometres: Double
    public let detail: String
    public let address: String
}

/// Quran Tayiba's nearby search: mosques and halal food from
/// OpenStreetMap via the public Overpass instances, tried in
/// order. Data © OpenStreetMap contributors, ODbL; "halal" is as
/// tagged by mappers — check with the place.
public enum TayibaNearbyService {
    private static let endpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
        "https://overpass.private.coffee/api/interpreter",
    ]
    public enum Kind: String, CaseIterable {
        case mosque = "Mosques"
        case halal = "Halal food"
    }
    public enum NearbyError: Error { case busy, unreachable }

    public static func nearby(
        kind: Kind, latitude: Double, longitude: Double, radiusKm: Int
    ) async throws -> [TayibaNearbyPlace] {
        let around = "(around:\(radiusKm * 1000),\(latitude),\(longitude))"
        let query = kind == .mosque
            ? "[out:json][timeout:25];(nwr[\"amenity\"=\"place_of_worship\"][\"religion\"=\"muslim\"]\(around););out center 80;"
            : "[out:json][timeout:25];nwr[\"diet:halal\"~\"^(yes|only)$\"]\(around);out center 80;"
        var busy = false
        for endpoint in endpoints {
            var request = URLRequest(url: URL(string: endpoint)!)
            request.httpMethod = "POST"
            request.timeoutInterval = 20
            request.setValue("application/x-www-form-urlencoded",
                             forHTTPHeaderField: "Content-Type")
            request.httpBody = "data=\(query.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? query)"
                .data(using: .utf8)
            do {
                let (data, response) =
                    try await URLSession.shared.data(for: request)
                let status = (response as? HTTPURLResponse)?.statusCode ?? 0
                if status == 429 || status == 504 { busy = true; continue }
                guard (200..<300).contains(status),
                      let decoded = try? JSONDecoder().decode(
                        Response.self, from: data) else {
                    busy = true
                    continue
                }
                return places(from: decoded, kind: kind,
                              latitude: latitude, longitude: longitude)
            } catch is CancellationError {
                throw CancellationError()
            } catch {
                continue  // try the next instance
            }
        }
        throw busy ? NearbyError.busy : NearbyError.unreachable
    }

    private struct Response: Decodable {
        struct Element: Decodable {
            struct Center: Decodable { let lat: Double; let lon: Double }
            let type: String
            let id: Int
            let lat: Double?
            let lon: Double?
            let center: Center?
            let tags: [String: String]?
        }
        let elements: [Element]
    }

    private static func places(
        from response: Response, kind: Kind,
        latitude: Double, longitude: Double
    ) -> [TayibaNearbyPlace] {
        var seen: Set<String> = []
        var out: [TayibaNearbyPlace] = []
        for element in response.elements {
            let lat = element.center?.lat ?? element.lat
            let lon = element.center?.lon ?? element.lon
            guard let lat, let lon else { continue }
            let id = "\(element.type)/\(element.id)"
            guard seen.insert(id).inserted else { continue }
            let tags = element.tags ?? [:]
            let detail: String
            if kind == .mosque {
                detail = (tags["denomination"] != nil
                          && tags["denomination"] != "sunni")
                    ? tags["denomination"]! : ""
            } else {
                let amenity = tags["amenity"]?
                    .replacingOccurrences(of: "_", with: " ")
                    ?? tags["shop"].map { "\($0) shop" } ?? ""
                let cuisine = tags["cuisine"]?
                    .split(separator: ";").prefix(2)
                    .joined(separator: ", ") ?? ""
                detail = [amenity, cuisine]
                    .filter { !$0.isEmpty }.joined(separator: " · ")
            }
            let address = [tags["addr:housenumber"], tags["addr:street"],
                           tags["addr:city"]]
                .compactMap { $0 }.joined(separator: " ")
            out.append(TayibaNearbyPlace(
                id: id,
                name: tags["name"] ?? tags["name:en"]
                    ?? (kind == .mosque ? "Mosque (unnamed)"
                                        : "Halal place (unnamed)"),
                latitude: lat, longitude: lon,
                kilometres: kilometres(fromLat: latitude, fromLon: longitude,
                                       toLat: lat, toLon: lon),
                detail: detail, address: address))
        }
        return Array(out.sorted { $0.kilometres < $1.kilometres }.prefix(50))
    }

    private static func kilometres(fromLat: Double, fromLon: Double,
                                   toLat: Double, toLon: Double) -> Double {
        let rad = { (degrees: Double) in degrees * .pi / 180 }
        let x = pow(sin(rad(toLat - fromLat) / 2), 2)
            + cos(rad(fromLat)) * cos(rad(toLat))
            * pow(sin(rad(toLon - fromLon) / 2), 2)
        return 6371 * 2 * atan2(sqrt(x), sqrt(1 - x))
    }
}

public struct TayibaNearbyView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var location: LocationService
    @Environment(\.agTokens) private var t
    @State private var kind: TayibaNearbyService.Kind = .mosque
    @State private var radiusKm = 5
    @State private var places: [TayibaNearbyPlace] = []
    @State private var status = "idle"  // idle|loading|done|busy|error
    public init() {}

    /// Device location when granted; otherwise the saved city
    /// (Dubai by default) so the screen always has somewhere to
    /// search from, labelled as such.
    private var origin: (lat: Double, lon: Double, label: String) {
        if let coordinate = location.coordinate {
            return (coordinate.latitude, coordinate.longitude,
                    "Your location")
        }
        return (25.2048, 55.2708, "\(store.city) (saved city)")
    }

    public var body: some View {
        GScreen("Mosques and halal food nearby",
                subtitle: "From OpenStreetMap, the free community map. Places can be missing or out of date.",
                showBack: true) {
            HStack(spacing: 10) {
                Picker("Looking for", selection: $kind) {
                    ForEach(TayibaNearbyService.Kind.allCases, id: \.self) {
                        Text($0.rawValue).tag($0)
                    }
                }
                .pickerStyle(.segmented)
                Picker("Within", selection: $radiusKm) {
                    ForEach([2, 5, 10], id: \.self) { Text("\($0) km").tag($0) }
                }
                .pickerStyle(.menu)
            }
            HStack(spacing: 8) {
                Label(origin.label, systemImage: "mappin")
                    .font(.footnote).foregroundColor(t.mutedColor)
                Spacer()
                Button("Use my current location") { location.request() }
                    .font(.footnote.weight(.semibold))
                    .foregroundColor(t.primaryColor)
            }
            content
            Text("Map data © OpenStreetMap contributors, ODbL. “Halal” is as tagged by mappers: check with the place.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .task(id: "\(kind.rawValue)-\(radiusKm)-\(origin.lat)-\(origin.lon)") {
            await search()
        }
    }

    @ViewBuilder
    private var content: some View {
        switch status {
        case "loading":
            HStack(spacing: 10) {
                ProgressView()
                Text("Searching OpenStreetMap…")
                    .font(.subheadline).foregroundColor(t.mutedColor)
            }
        case "busy", "error":
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text(status == "busy"
                         ? "The map service is busy right now."
                         : "We couldn't reach the map service.")
                        .font(.subheadline).foregroundColor(t.textColor)
                    Button("Try again") { Task { await search() } }
                        .font(.subheadline.weight(.bold))
                        .foregroundColor(t.primaryColor)
                }
            }
        case "done" where places.isEmpty:
            GCard {
                Text("Nothing mapped within \(radiusKm) km. Try a wider radius. If you know a place that's missing, you can add it at openstreetmap.org.")
                    .font(.subheadline).foregroundColor(t.mutedColor)
            }
        case "done":
            Text("\(places.count) found, nearest first.")
                .font(.footnote).foregroundColor(t.mutedColor)
            ForEach(places) { place in
                GCard(padding: 14) {
                    HStack(spacing: 12) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(place.name).font(.headline)
                                .foregroundColor(t.textColor).lineLimit(1)
                            Text([distance(place.kilometres), place.detail,
                                  place.address]
                                .filter { !$0.isEmpty }
                                .joined(separator: " · "))
                                .font(.footnote)
                                .foregroundColor(t.mutedColor).lineLimit(2)
                        }
                        Spacer()
                        Link(destination: URL(string:
                            "https://www.google.com/maps/dir/?api=1&destination=\(place.latitude),\(place.longitude)")!) {
                            Label("Directions", systemImage: "location.north")
                                .font(.subheadline.weight(.semibold))
                                .foregroundColor(t.primaryColor)
                                .padding(.horizontal, 12)
                                .frame(minHeight: 42)
                                .overlay(Capsule().stroke(
                                    t.primaryColor.opacity(0.45),
                                    lineWidth: 1))
                                .clipShape(Capsule())
                        }
                        .accessibilityLabel(
                            "Directions to \(place.name) (opens Google Maps)")
                    }
                }
            }
        default:
            EmptyView()
        }
    }

    private func distance(_ km: Double) -> String {
        km < 1 ? "\(Int((km * 1000).rounded())) m"
               : String(format: "%.1f km", km)
    }

    private func search() async {
        status = "loading"
        do {
            places = try await TayibaNearbyService.nearby(
                kind: kind, latitude: origin.lat, longitude: origin.lon,
                radiusKm: radiusKm)
            status = "done"
        } catch is CancellationError {
            // Kind/radius changed mid-search; the new task owns it.
        } catch TayibaNearbyService.NearbyError.busy {
            status = "busy"
        } catch {
            status = "error"
        }
    }
}
