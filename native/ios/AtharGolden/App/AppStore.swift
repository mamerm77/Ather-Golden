import Foundation
import SwiftUI

/// Central on-device state. Everything persists locally by default;
/// no account, no tracking, no ads, no streak shame, no leaderboards,
/// no premium-locking sacred content (refused list, FEATURES.md).
public final class AppStore: ObservableObject {
    // Prayer
    @Published public var city: String { didSet { save(city, "city") } }
    @Published public var country: String { didSet { save(country, "country") } }
    @Published public var methodID: Int { didSet { save(methodID, "method") } }
    @Published public var prayerDay: PrayerDay? { didSet { if let prayerDay { Persistence.save(prayerDay, key: "prayerDay") } } }
    @Published public var prayerError: String?

    // Istighfar lifetime journey + counters
    @Published public var istighfarLifetime: Int { didSet { save(istighfarLifetime, "istighfar") } }
    @Published public var counterCounts: [String: Int] { didSet { Persistence.save(counterCounts, key: "counters") } }
    /// Per-day counted adhkar/dhikr for weekly statistics:
    /// day key (yyyy-MM-dd) → bucket ("athkar" / "misbaha") → count.
    /// Pages read live in TayibaReadingLog's per-day page log.
    @Published public var dailyStats: [String: [String: Int]] { didSet { Persistence.save(dailyStats, key: "dailyStats") } }

    // Quran
    @Published public var bookmarks: [Bookmark] { didSet { Persistence.save(bookmarks, key: "bookmarks") } }
    @Published public var notes: [AyahNote] { didSet { Persistence.save(notes, key: "notes") } }
    @Published public var editionPositions: [String: Int] { didSet { Persistence.save(editionPositions, key: "editionPositions") } }
    /// User-given name per Quran copy (edition id -> name, Video1
    /// Add Copy); absent = the edition's own name.
    @Published public var copyNames: [String: String] { didSet { Persistence.save(copyNames, key: "copyNames") } }
    /// Copies whose offline download finished on this device.
    @Published public var downloadedCopyIDs: [String] { didSet { Persistence.save(downloadedCopyIDs, key: "downloadedCopyIDs") } }
    @Published public var wordMarks: [String: WordMark] { didSet { Persistence.save(wordMarks, key: "wordMarks") } }
    @Published public var playlists: [Playlist] { didSet { Persistence.save(playlists, key: "playlists") } }
    @Published public var lastSurah: Int { didSet { save(lastSurah, "lastSurah") } }
    /// Last Mushaf page read (1...604, Madani division). Persisted on
    /// every page turn so "Continue reading" reopens the exact page,
    /// not just the surah. Clamped by the reader before use.
    @Published public var lastMushafPage: Int { didSet { save(lastMushafPage, "lastMushafPage") } }
    /// True while the full-bleed Mushaf reader is on screen. The
    /// shell hides its floating tab bar then — the recorded reader
    /// has no tab bar, only the page and its pills. Not persisted.
    @Published public var mushafReaderActive: Bool = false
    /// Bumped every time the Quran tab is selected: the tab always
    /// reopens on the full-screen Mushaf cover (Mohammed, 2026-12-15),
    /// never mid-page and never on a hub screen. Not persisted.
    @Published public var quranCoverResetToken: Int = 0
    @Published public var reciterEdition: String { didSet { save(reciterEdition, "reciter") } }
    @Published public var translationEdition: String { didSet { save(translationEdition, "translation") } }
    @Published public var readerFontSize: Double { didSet { save(readerFontSize, "readerFont") } }
    @Published public var toolbarTools: [String] { didSet { Persistence.save(toolbarTools, key: "toolbar") } }

    // Wird / khatmah / tracker
    @Published public var wirdPagesPerDay: Int { didSet { save(wirdPagesPerDay, "wirdPages") } }
    @Published public var wirdDoneToday: Bool { didSet { save(wirdDoneToday, "wirdDone") } }
    @Published public var prayerTracker: [String: [String: Bool]] { didSet { Persistence.save(prayerTracker, key: "tracker") } }
    @Published public var qadaCounts: [String: Int] { didSet { Persistence.save(qadaCounts, key: "qada") } }
    @Published public var fastingDays: [String] { didSet { Persistence.save(fastingDays, key: "fasting") } }

    // Personal
    @Published public var journal: [JournalEntry] { didSet { Persistence.saveFile(journal, name: "journal.json") } }
    @Published public var legacyLetters: [LegacyLetter] { didSet { Persistence.saveFile(legacyLetters, name: "legacy.json") } }
    @Published public var ledger: [LedgerEntry] { didSet { Persistence.save(ledger, key: "ledger") } }
    @Published public var customAthkar: [DhikrItem] { didSet { Persistence.save(customAthkar, key: "customAthkar") } }
    @Published public var personalDuas: [DuaItem] { didSet { Persistence.save(personalDuas, key: "personalDuas") } }
    @Published public var lovedOnes: [String] { didSet { Persistence.save(lovedOnes, key: "lovedOnes") } }
    @Published public var duaWall: [String] { didSet { Persistence.save(duaWall, key: "duaWall") } }
    @Published public var companionName: String { didSet { save(companionName, "companion") } }

    // Settings
    @Published public var language: String { didSet { save(language, "language") } }
    @Published public var notificationsOn: Bool { didSet { save(notificationsOn, "notifications") } }
    @Published public var ramadanMode: Bool { didSet { save(ramadanMode, "ramadan") } }
    @Published public var simpleMode: Bool { didSet { save(simpleMode, "simpleMode") } }
    @Published public var hideCountsOnShare: Bool { didSet { save(hideCountsOnShare, "hideCounts") } }
    @Published public var onboarded: Bool { didSet { save(onboarded, "onboarded") } }

    // Golden shell state (2026-12-15 recording): five tabs, QA gate.
    /// Selected tab (0 Dashboard · 1 Books · 2 Audio · 3 Alerts ·
    /// 4 Tools · 5 Quran). The Dashboard is the landing page on
    /// app open (Mohammed, 2026-12-15); Quran is rightmost and
    /// still opens on its full-screen cover. ATHAR extras live
    /// inside Tools/Books. Stacks are preserved on switch.
    @Published public var selectedTab: Int = GoldenTab.dashboard.rawValue
    /// Internal QA flag: reveals placeholder labelling + feature index.
    /// Off in production; toggled only in Me → About → Internal QA.
    @Published public var qaModeEnabled: Bool { didSet { save(qaModeEnabled, "qaMode") } }
    /// Preferred Mushaf edition (onboarding step 6 / edition sheet).
    @Published public var preferredEditionID: String {
        didSet {
            // Guard every write, not just the pickers.
            if !ContentData.mushafEditions.contains(where: {
                $0.id == preferredEditionID
                    && $0.isLicensedForProduction }) {
                preferredEditionID = oldValue
                return
            }
            save(preferredEditionID, "edition")
        }
    }
    /// Remembered adhkar set length: 2 / 5 / 10 minutes (blueprint §4.5).
    @Published public var adhkarMinutes: Int { didSet { save(adhkarMinutes, "adhkarMinutes") } }
    /// Today's intention (onboarding step 7 / Home first-run), private.
    @Published public var intentionToday: String { didSet { save(intentionToday, "intention") } }
    /// Excused prayers today (illness/travel/menses/grief): penalty-free,
    /// neutral ink, never debt (blueprint §3).
    @Published public var excusedToday: [String] { didSet { Persistence.save(excusedToday, key: "excused") } }

    private func save<T: Codable>(_ v: T, _ key: String) { Persistence.save(v, key: key) }

    public init() {
        city = Persistence.load(String.self, key: "city") ?? "Dubai"
        country = Persistence.load(String.self, key: "country") ?? "UAE"
        methodID = Persistence.load(Int.self, key: "method") ?? 8
        prayerDay = Persistence.load(PrayerDay.self, key: "prayerDay")
        istighfarLifetime = Persistence.load(Int.self, key: "istighfar") ?? 0
        counterCounts = Persistence.load([String: Int].self, key: "counters") ?? [:]
        dailyStats = Persistence.load([String: [String: Int]].self, key: "dailyStats") ?? [:]
        bookmarks = Persistence.load([Bookmark].self, key: "bookmarks") ?? []
        notes = Persistence.load([AyahNote].self, key: "notes") ?? []
        editionPositions = Persistence.load([String: Int].self, key: "editionPositions") ?? [:]
        copyNames = Persistence.load([String: String].self, key: "copyNames") ?? [:]
        downloadedCopyIDs = Persistence.load([String].self, key: "downloadedCopyIDs") ?? []
        wordMarks = Persistence.load([String: WordMark].self, key: "wordMarks") ?? [:]
        playlists = Persistence.load([Playlist].self, key: "playlists") ?? [Playlist(name: "Morning listening", references: ["36:1-12", "67:1-30"])]
        lastSurah = Persistence.load(Int.self, key: "lastSurah") ?? 1
        lastMushafPage = min(max(1, Persistence.load(Int.self, key: "lastMushafPage") ?? 1), 604)
        reciterEdition = Persistence.load(String.self, key: "reciter") ?? "ar.alafasy"
        translationEdition = Persistence.load(String.self, key: "translation") ?? "en.sahih"
        readerFontSize = Persistence.load(Double.self, key: "readerFont") ?? 30
        toolbarTools = Persistence.load([String].self, key: "toolbar") ?? ["play", "bookmark", "note", "share", "mark"]
        wirdPagesPerDay = Persistence.load(Int.self, key: "wirdPages") ?? 4
        wirdDoneToday = Persistence.load(Bool.self, key: "wirdDone") ?? false
        prayerTracker = Persistence.load([String: [String: Bool]].self, key: "tracker") ?? [:]
        qadaCounts = Persistence.load([String: Int].self, key: "qada") ?? [:]
        fastingDays = Persistence.load([String].self, key: "fasting") ?? []
        journal = Persistence.loadFile([JournalEntry].self, name: "journal.json") ?? []
        legacyLetters = Persistence.loadFile([LegacyLetter].self, name: "legacy.json") ?? []
        ledger = Persistence.load([LedgerEntry].self, key: "ledger") ?? []
        customAthkar = Persistence.load([DhikrItem].self, key: "customAthkar") ?? []
        personalDuas = Persistence.load([DuaItem].self, key: "personalDuas") ?? []
        lovedOnes = Persistence.load([String].self, key: "lovedOnes") ?? []
        duaWall = Persistence.load([String].self, key: "duaWall") ?? []
        companionName = Persistence.load(String.self, key: "companion") ?? "Noor"
        language = Persistence.load(String.self, key: "language") ?? "English"
        notificationsOn = Persistence.load(Bool.self, key: "notifications") ?? false
        ramadanMode = Persistence.load(Bool.self, key: "ramadan") ?? false
        simpleMode = Persistence.load(Bool.self, key: "simpleMode") ?? false
        hideCountsOnShare = Persistence.load(Bool.self, key: "hideCounts") ?? true
        onboarded = Persistence.load(Bool.self, key: "onboarded") ?? false
        qaModeEnabled = Persistence.load(Bool.self, key: "qaMode") ?? false
        // Licence-pending riwayahs (Warsh/Qaloon/…) are never
        // selectable; a persisted one falls back, never Hafs-
        // substituted under another riwayah's name.
        preferredEditionID = {
            let saved = Persistence.load(String.self, key: "edition")
                ?? "flowing"
            return ContentData.mushafEditions.contains {
                $0.id == saved && $0.isLicensedForProduction }
                ? saved : "flowing"
        }()
        adhkarMinutes = Persistence.load(Int.self, key: "adhkarMinutes") ?? 5
        intentionToday = Persistence.load(String.self, key: "intention") ?? ""
        excusedToday = Persistence.load([String].self, key: "excused") ?? []
        if let prayerDay { WidgetDataWriter.write(day: prayerDay) }
    }

    /// Due adhkar set for the current hour (daily spine, blueprint §4.2):
    /// morning before noon, evening from Asr-time afternoon, else after salah.
    public var dueAdhkarTitle: String {
        // Anchored to the labelled place's prayer boundaries in its
        // timezone — never the device clock (audit 2026-12-15).
        if let day = prayerDay,
           let fajr = day.timingMinutes("Fajr"), let dhuhr = day.timingMinutes("Dhuhr"),
           let asr = day.timingMinutes("Asr"), let isha = day.timingMinutes("Isha") {
            let mins = day.minutesNow()
            if mins >= fajr && mins < dhuhr { return "Morning adhkar" }
            if mins >= asr && mins < isha { return "Evening adhkar" }
            if mins >= isha || mins < fajr { return "Before sleeping" }
            return "After salah"
        }
        // No times yet: Dubai-clock hour bands (default place), not device.
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: "Asia/Dubai") ?? .current
        let h = cal.component(.hour, from: Date())
        if h >= 4 && h < 12 { return "Morning adhkar" }
        if h >= 15 && h < 20 { return "Evening adhkar" }
        if h >= 20 || h < 4 { return "Before sleeping" }
        return "After salah"
    }
    /// Real wird progress: ayahs before last-read surah / 6,236.
    /// Never a hard-coded fraction.
    public var wirdProgress: Double {
        if wirdDoneToday { return 1 }
        let before = SurahCatalog.all
            .filter { $0.number < lastSurah }
            .reduce(0) { $0 + $1.ayahCount }
        return min(1, max(0, Double(before) / 6236.0))
    }
    public func markPrayerToday(_ name: String, prayed: Bool) {
        var day = prayerTracker[todayKey] ?? [:]
        day[name] = prayed
        prayerTracker[todayKey] = day
        if prayed { excusedToday.removeAll { $0 == name } }
    }
    public func excusePrayerToday(_ name: String) {
        if !excusedToday.contains(name) { excusedToday.append(name) }
    }

    public func refreshPrayer() async {
        do {
            let day = try await AladhanService.timings(city: city, country: country, method: methodID)
            await MainActor.run {
                prayerDay = day; prayerError = nil
                WidgetDataWriter.write(day: day)
                if notificationsOn { NotificationService.schedulePrayerAlerts(day: day) }
            }
        } catch {
            await MainActor.run { prayerError = "Could not load prayer times (offline?). Showing last saved times if available." }
        }
    }

    public func incrementCounter(_ key: String) {
        counterCounts[key, default: 0] += 1
        if key.contains("istighfar") { istighfarLifetime += 1 }
        // Daily log for weekly statistics (athkar sets vs
        // misbaha/dhikr counters), kept about 400 days.
        let bucket = key.hasPrefix("athkar-") ? "athkar" : "misbaha"
        var stats = dailyStats
        stats[todayKey, default: [:]][bucket, default: 0] += 1
        if stats.count > 400 {
            for old in stats.keys.sorted().prefix(stats.count - 400) {
                stats[old] = nil
            }
        }
        dailyStats = stats
    }
    public func toggleBookmark(surah: Int, ayah: Int, editionID: String = "flowing") {
        if let i = bookmarks.firstIndex(where: { $0.surah == surah && $0.ayah == ayah }) {
            bookmarks.remove(at: i)
        } else { bookmarks.append(Bookmark(surah: surah, ayah: ayah, editionID: editionID)) }
    }
    public func copyName(for edition: MushafEdition) -> String {
        let custom = copyNames[edition.id]?.trimmingCharacters(in: .whitespaces)
        return (custom?.isEmpty == false) ? custom! : edition.name
    }
    public func setCopyName(_ name: String, for editionID: String) {
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        if trimmed.isEmpty { copyNames[editionID] = nil }
        else { copyNames[editionID] = trimmed }
    }
    public func markCopyDownloaded(_ editionID: String) {
        if !downloadedCopyIDs.contains(editionID) {
            downloadedCopyIDs.append(editionID)
        }
    }
    public func isBookmarked(surah: Int, ayah: Int) -> Bool {
        bookmarks.contains { $0.surah == surah && $0.ayah == ayah }
    }
    public var todayKey: String {
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; return f.string(from: Date())
    }
}
