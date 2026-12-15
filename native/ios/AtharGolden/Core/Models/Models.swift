import Foundation

// MARK: - Prayer
public struct PrayerDay: Codable, Equatable {
    public var timings: [String: String]          // Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha, Imsak…
    public var hijriDay: String
    public var hijriMonth: String
    public var hijriYear: String
    public var gregorianReadable: String
    /// IANA timezone of the labelled place (Aladhan meta.timezone).
    /// "Now" is always read in this zone, never the device clock, so a
    /// traveller sees the selected city's next prayer correctly.
    public var timeZoneID: String
    public init(timings: [String: String] = [:], hijriDay: String = "", hijriMonth: String = "",
                hijriYear: String = "", gregorianReadable: String = "",
                timeZoneID: String = "Asia/Dubai") {
        self.timings = timings; self.hijriDay = hijriDay; self.hijriMonth = hijriMonth
        self.hijriYear = hijriYear; self.gregorianReadable = gregorianReadable
        self.timeZoneID = timeZoneID
    }
    public var calendar: Calendar {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: timeZoneID) ?? .current
        return cal
    }
    /// Minutes since midnight in the place's timezone.
    public func minutesNow(from now: Date = Date()) -> Int {
        let c = calendar.dateComponents([.hour, .minute], from: now)
        return (c.hour ?? 0) * 60 + (c.minute ?? 0)
    }
    public func timingMinutes(_ name: String) -> Int? {
        guard let raw = timings[name] else { return nil }
        let parts = raw.split(separator: " ").first?
            .split(separator: ":").compactMap { Int($0) } ?? []
        return parts.count >= 2 ? parts[0] * 60 + parts[1] : nil
    }
    public static let orderedNames = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]
    /// Next prayer (name, date) from "HH:mm" strings; wraps to tomorrow's Fajr.
    /// Sunrise is a boundary marker, never the next prayer.
    public func nextPrayer(from now: Date = Date()) -> (name: String, date: Date)? {
        let cal = calendar
        for name in Self.orderedNames where name != "Sunrise" {
            guard let raw = timings[name],
                  let d = Self.dateToday(raw, cal: cal, reference: now) else { continue }
            if d > now { return (name, d) }
        }
        if let raw = timings["Fajr"],
           let d = Self.dateToday(raw, cal: cal, reference: now) {
            return ("Fajr", cal.date(byAdding: .day, value: 1, to: d) ?? d)
        }
        return nil
    }
    public static func dateToday(_ hhmm: String, cal: Calendar = .current,
                                 reference: Date = Date()) -> Date? {
        let clean = hhmm.split(separator: " ").first.map(String.init) ?? hhmm
        let parts = clean.split(separator: ":").compactMap { Int($0) }
        guard parts.count >= 2 else { return nil }
        return cal.date(bySettingHour: parts[0], minute: parts[1], second: 0, of: reference)
    }
    /// Forbidden periods (Deen): sunrise +~15m, zawal before Dhuhr, sunset −~15m.
    public var forbiddenWindows: [(label: String, range: String)] {
        var out: [(String, String)] = []
        if let s = timings["Sunrise"] { out.append(("After sunrise", "\(s) for ~15 min")) }
        if let d = timings["Dhuhr"] { out.append(("Zawal (sun at zenith)", "shortly before \(d)")) }
        if let m = timings["Maghrib"] { out.append(("Before sunset", "~15 min before \(m)")) }
        return out
    }
}

public struct CalculationMethod: Identifiable, Hashable {
    public let id: Int; public let name: String
    public static let all: [CalculationMethod] = [
        .init(id: 8, name: "Gulf Region (UAE)"), .init(id: 4, name: "Umm Al-Qura, Makkah"),
        .init(id: 3, name: "Muslim World League"), .init(id: 2, name: "ISNA (North America)"),
        .init(id: 5, name: "Egyptian General Authority"), .init(id: 1, name: "Univ. of Islamic Sciences, Karachi"),
        .init(id: 13, name: "Diyanet (Türkiye)"), .init(id: 7, name: "Institute of Geophysics, Tehran"),
        .init(id: 0, name: "Shia Ithna-Ansari"), .init(id: 9, name: "Kuwait"), .init(id: 10, name: "Qatar"),
        .init(id: 11, name: "Singapore (MUIS)"), .init(id: 12, name: "UOIF (France)"),
        .init(id: 14, name: "Spiritual Admin. of Muslims of Russia"), .init(id: 15, name: "Moonsighting Committee"),
    ]
    private init(id: Int, name: String) { self.id = id; self.name = name }
}

// MARK: - Quran
public struct Ayah: Identifiable, Codable, Equatable {
    public var id: Int { globalNumber }
    public let globalNumber: Int
    public let numberInSurah: Int
    public let arabic: String
    public var translation: String
    public var transliteration: String
    public var audioURL: String
    public init(globalNumber: Int, numberInSurah: Int, arabic: String,
                translation: String = "", transliteration: String = "", audioURL: String = "") {
        self.globalNumber = globalNumber; self.numberInSurah = numberInSurah; self.arabic = arabic
        self.translation = translation; self.transliteration = transliteration; self.audioURL = audioURL
    }
    public var words: [String] { arabic.split(separator: " ").map(String.init) }
}

public struct MushafEdition: Identifiable, Hashable {
    public let id: String, name: String, riwayah: String, script: String
    public let pages: Int, kind: String, licensingNote: String
    public init(id: String, name: String, riwayah: String, script: String, pages: Int, kind: String, licensingNote: String) {
        self.id = id; self.name = name; self.riwayah = riwayah; self.script = script
        self.pages = pages; self.kind = kind; self.licensingNote = licensingNote
    }
    /// Blueprint §4.3: the 14-edition catalogue is retained as data, but an
    /// edition whose text/page images are not yet licensed is ABSENT from
    /// the production library (labelled in internal QA only) and is never
    /// substituted with Hafs text. Text-live Hafs editions ship now.
    public var isLicensedForProduction: Bool {
        ["flowing", "hafs-madani", "large-print", "night", "hifz"].contains(id)
    }
}

public struct Bookmark: Identifiable, Codable, Hashable {
    public var id = UUID()
    public var surah: Int; public var ayah: Int; public var editionID: String; public var note: String
    public init(surah: Int, ayah: Int, editionID: String, note: String = "") {
        self.surah = surah; self.ayah = ayah; self.editionID = editionID; self.note = note
    }
}

public struct AyahNote: Identifiable, Codable, Hashable {
    public var id = UUID()
    public var reference: String; public var body: String; public var created: Date
    public init(reference: String, body: String, created: Date = Date()) {
        self.reference = reference; self.body = body; self.created = created
    }
}

/// Word marking for hifz & tajweed (Quran Majeed pattern, original UI):
/// green tick = mastered/correct, red oval = needs work. Meanings are
/// user-configurable; do not hard-code a teacher's convention as universal.
public enum WordMark: String, Codable { case none, mastered, needsWork }

// MARK: - Dhikr / duas
public struct DhikrItem: Identifiable, Codable, Hashable {
    public var id = UUID()
    public var arabic: String; public var transliteration: String; public var meaning: String
    public var target: Int; public var source: String
    public init(arabic: String, transliteration: String, meaning: String, target: Int, source: String) {
        self.arabic = arabic; self.transliteration = transliteration; self.meaning = meaning
        self.target = target; self.source = source
    }
}

public struct DuaItem: Identifiable, Codable, Hashable {
    public var id = UUID()
    public var title: String; public var arabic: String; public var translation: String; public var source: String
    public init(title: String, arabic: String, translation: String, source: String) {
        self.title = title; self.arabic = arabic; self.translation = translation; self.source = source
    }
}

// MARK: - Personal records (all on-device by default; privacy-first)
public struct JournalEntry: Identifiable, Codable, Hashable {
    public var id = UUID(); public var date: Date; public var title: String; public var body: String
    public init(date: Date = Date(), title: String, body: String) { self.date = date; self.title = title; self.body = body }
}

public struct LegacyLetter: Identifiable, Codable, Hashable {
    public var id = UUID(); public var recipient: String; public var title: String
    public var body: String; public var sealed: Bool
    public init(recipient: String, title: String, body: String, sealed: Bool = true) {
        self.recipient = recipient; self.title = title; self.body = body; self.sealed = sealed
    }
}

public struct LedgerEntry: Identifiable, Codable, Hashable {
    public var id = UUID(); public var date: Date; public var cause: String
    public var amount: Double; public var currency: String; public var note: String
    public init(date: Date = Date(), cause: String, amount: Double, currency: String = "AED", note: String = "") {
        self.date = date; self.cause = cause; self.amount = amount; self.currency = currency; self.note = note
    }
}

public struct Playlist: Identifiable, Codable, Hashable {
    public var id = UUID(); public var name: String; public var references: [String]
    public var repeatCount: Int; public var speed: Double
    public init(name: String, references: [String] = [], repeatCount: Int = 1, speed: Double = 1.0) {
        self.name = name; self.references = references; self.repeatCount = repeatCount; self.speed = speed
    }
}

public enum PrayerName: String, CaseIterable, Codable { case fajr, dhuhr, asr, maghrib, isha }
