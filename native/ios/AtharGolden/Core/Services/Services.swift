import Foundation
import Combine
import AVFoundation
import CoreLocation
import CoreMedia
import UserNotifications

// MARK: - Persistence (UserDefaults + JSON files in Documents; offline-first)
public enum Persistence {
    public static func save<T: Codable>(_ value: T, key: String) {
        if let data = try? JSONEncoder().encode(value) {
            UserDefaults.standard.set(data, forKey: "ag.\(key)")
        }
    }
    public static func load<T: Codable>(_ type: T.Type, key: String) -> T? {
        guard let data = UserDefaults.standard.data(forKey: "ag.\(key)") else { return nil }
        do {
            return try JSONDecoder().decode(type, from: data)
        } catch {
            // Never silently wipe: keep the corrupt blob under a
            // backup key before any later save overwrites it.
            let backupKey = "ag.\(key).corrupt-backup"
            if UserDefaults.standard.data(forKey: backupKey) != data {
                UserDefaults.standard.set(data, forKey: backupKey)
            }
            return nil
        }
    }
    public static func fileURL(_ name: String) -> URL {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent(name)
    }
    public static func saveFile<T: Codable>(_ value: T, name: String) {
        if let data = try? JSONEncoder().encode(value) { try? data.write(to: fileURL(name)) }
    }
    public static func loadFile<T: Codable>(_ type: T.Type, name: String) -> T? {
        guard let data = try? Data(contentsOf: fileURL(name)) else { return nil }
        do {
            return try JSONDecoder().decode(type, from: data)
        } catch {
            let backup = fileURL(name + ".corrupt-backup")
            if (try? Data(contentsOf: backup)) != data {
                try? data.write(to: backup)
            }
            return nil
        }
    }
}


// MARK: - Widget App Group writer
/// Writes the next prayer + Hijri date the WidgetKit extension
/// reads (group.com.athargolden.app). Called on every prayer
/// refresh and at launch from the saved day; without the App
/// Group entitlement (signing) the suite is nil and this no-ops.
public enum WidgetDataWriter {
    public static let suiteName = "group.com.athargolden.app"
    public static func write(day: PrayerDay) {
        guard let defaults = UserDefaults(suiteName: suiteName)
        else { return }
        if let next = day.nextPrayer() {
            defaults.set(next.name, forKey: "widget.nextPrayer")
            let f = DateFormatter()
            f.dateFormat = "HH:mm"
            f.timeZone = day.calendar.timeZone
            defaults.set(f.string(from: next.date),
                         forKey: "widget.nextTime")
        }
        defaults.set("\(day.hijriDay) \(day.hijriMonth) \(day.hijriYear)",
                     forKey: "widget.hijri")
    }
}

// MARK: - Aladhan: prayer times + Hijri (public API, no key)
public enum AladhanService {
    private struct Response: Decodable {
        struct DataBox: Decodable {
            let timings: [String: String]
            let date: DateBox
            let meta: Meta?
            struct Meta: Decodable { let timezone: String? }
        }
        struct DateBox: Decodable {
            struct Hijri: Decodable {
                let day: String; let year: String
                struct Month: Decodable { let en: String; let ar: String }
                let month: Month
            }
            struct Gregorian: Decodable { let readable: String }
            let hijri: Hijri; let gregorian: Gregorian
        }
        let data: DataBox
    }
    public static func timings(city: String, country: String, method: Int) async throws -> PrayerDay {
        var c = URLComponents(string: "https://api.aladhan.com/v1/timingsByCity")!
        c.queryItems = [.init(name: "city", value: city), .init(name: "country", value: country),
                        .init(name: "method", value: String(method))]
        let (data, _) = try await URLSession.shared.data(from: c.url!)
        let r = try JSONDecoder().decode(Response.self, from: data)
        return PrayerDay(timings: r.data.timings, hijriDay: r.data.date.hijri.day,
                         hijriMonth: r.data.date.hijri.month.en, hijriYear: r.data.date.hijri.year,
                         gregorianReadable: r.data.date.gregorian.readable,
                         timeZoneID: r.data.meta?.timezone ?? "Asia/Dubai")
    }
    public static func timings(latitude: Double, longitude: Double, method: Int) async throws -> PrayerDay {
        var c = URLComponents(string: "https://api.aladhan.com/v1/timings")!
        c.queryItems = [.init(name: "latitude", value: String(latitude)),
                        .init(name: "longitude", value: String(longitude)),
                        .init(name: "method", value: String(method))]
        let (data, _) = try await URLSession.shared.data(from: c.url!)
        let r = try JSONDecoder().decode(Response.self, from: data)
        return PrayerDay(timings: r.data.timings, hijriDay: r.data.date.hijri.day,
                         hijriMonth: r.data.date.hijri.month.en, hijriYear: r.data.date.hijri.year,
                         gregorianReadable: r.data.date.gregorian.readable,
                         timeZoneID: r.data.meta?.timezone ?? "Asia/Dubai")
    }
    /// Qibla bearing/distance from Aladhan (fallback: local great-circle below).
    public static func qibla(latitude: Double, longitude: Double) async throws -> (bearing: Double, distanceKm: Double) {
        let url = URL(string: "https://api.aladhan.com/v1/qibla/\(latitude)/\(longitude)")!
        let (data, _) = try await URLSession.shared.data(from: url)
        struct R: Decodable { struct D: Decodable { let direction: Double; let distance: Double }; let data: D }
        let r = try JSONDecoder().decode(R.self, from: data)
        return (r.data.direction, r.data.distance)
    }
}

// MARK: - AlQuran Cloud: surah / ayah / search / audio editions (public API)
public enum QuranService {
    private struct SurahResponse: Decodable {
        struct DataBox: Decodable {
            struct AyahBox: Decodable { let number: Int; let numberInSurah: Int; let text: String }
            let ayahs: [AyahBox]
        }
        let data: DataBox
    }
    /// Arabic (Uthmani) + translation edition merged; audio = Alafasy CDN pattern.
    /// Licensed reciter/translation/tafsir catalogues replace these public
    /// editions before release — see Catalogues screen (200/60/70 honesty rule).
    public static func surah(_ number: Int, translationEdition: String = "en.sahih",
                             reciterEdition: String = "ar.alafasy") async throws -> [Ayah] {
        async let ar = fetchEdition(number, "quran-uthmani")
        async let tr = fetchEdition(number, translationEdition)
        let (arabic, translated) = try await (ar, tr)
        return arabic.enumerated().map { i, a in
            Ayah(globalNumber: a.number, numberInSurah: a.numberInSurah, arabic: a.text,
                 translation: i < translated.count ? translated[i].text : "",
                 audioURL: "https://cdn.islamic.network/quran/audio/128/\(reciterEdition)/\(a.number).mp3")
        }
    }
    // MARK: Mushaf page (Madani 604-page division)

    /// One ayah as it sits on a Mushaf page, with the division
    /// metadata the reader chrome needs (juz', hizb quarter, surah).
    /// Text is the live Uthmani layer only — this app never builds
    /// or guesses page-image URLs; licensed page images, when they
    /// land, replace the text layer through the edition manifest.
    public struct MushafPageAyah: Identifiable, Equatable, Sendable {
        public var id: Int { globalNumber }
        public let globalNumber: Int
        public let numberInSurah: Int
        public let surahNumber: Int
        public let surahEnglishName: String
        public let surahArabicName: String
        public let revelationType: String
        public let ayahCountInSurah: Int
        public let arabic: String
        public var translation: String
        public let audioURL: String
        public let juz: Int
        public let hizbQuarter: Int
        public let page: Int
        /// "2:255" — the reference shown in the ayah menu sheet.
        public var reference: String { "\(surahNumber):\(numberInSurah)" }
        /// True when this ayah opens its surah on this page, so the
        /// reader draws the ornate header band (and Basmala) above it.
        public var opensSurah: Bool { numberInSurah == 1 }
    }

    /// One full Mushaf page (1...604) in reading order.
    public struct MushafPage: Equatable, Sendable {
        public let number: Int
        public let ayahs: [MushafPageAyah]
        /// Chrome metadata comes from the first ayah on the page,
        /// exactly as printed (juz' / quarter can change mid-page;
        /// the pills name where the page begins).
        public var firstAyah: MushafPageAyah? { ayahs.first }
        public var juz: Int { firstAyah?.juz ?? 1 }
        public var hizbQuarter: Int { firstAyah?.hizbQuarter ?? 1 }
        public var surahNumber: Int { firstAyah?.surahNumber ?? 1 }
    }

    private struct PageResponse: Decodable {
        struct DataBox: Decodable {
            struct AyahBox: Decodable {
                struct SurahBox: Decodable {
                    let number: Int
                    let name: String
                    let englishName: String
                    let numberOfAyahs: Int
                    let revelationType: String
                }
                let number: Int
                let text: String
                let surah: SurahBox
                let numberInSurah: Int
                let juz: Int
                let page: Int
                let hizbQuarter: Int
            }
            let ayahs: [AyahBox]
        }
        let data: DataBox
    }

    /// In-memory page cache. A page is fetched once per session and
    /// kept, so swiping back is instant and preloading the adjacent
    /// pages makes the next turn feel like paper, not a spinner.
    /// In-flight fetches are shared, so a preload and a page turn
    /// racing for the same page make one request, not two.
    private actor PageCache {
        static let shared = PageCache()
        private var pages: [String: MushafPage] = [:]
        private var inFlight: [String: Task<MushafPage, Error>] = [:]

        func page(key: String,
                  fetch: @escaping @Sendable () async throws -> MushafPage)
            async throws -> MushafPage {
            if let cached = pages[key] { return cached }
            if let task = inFlight[key] { return try await task.value }
            let task = Task.detached { try await fetch() }
            inFlight[key] = task
            do {
                let fetched = try await task.value
                pages[key] = fetched
                inFlight[key] = nil
                return fetched
            } catch {
                inFlight[key] = nil
                throw error
            }
        }
    }

    /// GET /v1/page/{page}/quran-uthmani merged with the same page
    /// in the chosen translation edition (translation is best-effort:
    /// the Arabic page still renders if that edition fails).
    public static func page(_ number: Int, translationEdition: String = "en.sahih",
                            reciterEdition: String = "ar.alafasy") async throws -> MushafPage {
        let clamped = min(max(1, number), 604)
        let key = "\(clamped)|\(translationEdition)|\(reciterEdition)"
        return try await PageCache.shared.page(key: key) {
            try await fetchMergedPage(clamped, translationEdition: translationEdition,
                                      reciterEdition: reciterEdition)
        }
    }

    private static func fetchMergedPage(_ clamped: Int, translationEdition: String,
                                        reciterEdition: String) async throws -> MushafPage {
        async let arabicPage = fetchPageEdition(clamped, "quran-uthmani")
        async let translationPage = try? fetchPageEdition(clamped, translationEdition)
        let (arabic, translated) = try await (arabicPage, translationPage)
        let translations = Dictionary(
            (translated ?? []).map { ($0.number, $0.text) },
            uniquingKeysWith: { first, _ in first })
        let result = MushafPage(number: clamped, ayahs: arabic.map { a in
            MushafPageAyah(
                globalNumber: a.number,
                numberInSurah: a.numberInSurah,
                surahNumber: a.surah.number,
                surahEnglishName: a.surah.englishName,
                surahArabicName: a.surah.name,
                revelationType: a.surah.revelationType,
                ayahCountInSurah: a.surah.numberOfAyahs,
                arabic: a.text,
                translation: translations[a.number] ?? "",
                audioURL: "https://cdn.islamic.network/quran/audio/128/\(reciterEdition)/\(a.number).mp3",
                juz: a.juz, hizbQuarter: a.hizbQuarter, page: a.page)
        })
        return result
    }

    /// Warm the cache for the pages either side of `number` so a
    /// swipe never waits on the network. Fire-and-forget by design:
    /// a failed preload is retried for real when the page is shown.
    public static func preloadAdjacentPages(around number: Int,
                                            translationEdition: String = "en.sahih",
                                            reciterEdition: String = "ar.alafasy") {
        for candidate in [number - 1, number + 1, number - 2, number + 2]
        where (1...604).contains(candidate) {
            Task.detached(priority: .utility) {
                _ = try? await page(candidate, translationEdition: translationEdition,
                                    reciterEdition: reciterEdition)
            }
        }
    }

    private static func fetchPageEdition(_ page: Int, _ edition: String)
        async throws -> [PageResponse.DataBox.AyahBox] {
        let url = URL(string: "https://api.alquran.cloud/v1/page/\(page)/\(edition)")!
        let (data, response) = try await URLSession.shared.data(from: url)
        if let http = response as? HTTPURLResponse, !(200..<300).contains(http.statusCode) {
            throw URLError(.badServerResponse)
        }
        return try JSONDecoder().decode(PageResponse.self, from: data).data.ayahs
    }

    private static func fetchEdition(_ surah: Int, _ edition: String) async throws -> [SurahResponse.DataBox.AyahBox] {
        let url = URL(string: "https://api.alquran.cloud/v1/surah/\(surah)/\(edition)")!
        let (data, _) = try await URLSession.shared.data(from: url)
        return try JSONDecoder().decode(SurahResponse.self, from: data).data.ayahs
    }
    public static func ayah(globalNumber: Int) async throws -> (arabic: String, translation: String, reference: String) {
        struct R: Decodable {
            struct D: Decodable {
                let text: String; let numberInSurah: Int
                struct S: Decodable { let number: Int; let englishName: String }
                let surah: S
            }
            let data: D
        }
        func one(_ edition: String) async throws -> R.D {
            let url = URL(string: "https://api.alquran.cloud/v1/ayah/\(globalNumber)/\(edition)")!
            let (data, _) = try await URLSession.shared.data(from: url)
            return try JSONDecoder().decode(R.self, from: data).data
        }
        async let ar = one("quran-uthmani")
        async let en = one("en.sahih")
        let (a, e) = try await (ar, en)
        return (a.text, e.text, "\(a.surah.englishName) \(a.surah.number):\(a.numberInSurah)")
    }
    /// Daily ayah: deterministic by day-of-epoch over 6236 ayahs (editorial
    /// curation + past-days archive layer on top in the UI).
    public static func dailyAyah(date: Date = Date()) async throws -> (arabic: String, translation: String, reference: String) {
        let day = Int(date.timeIntervalSince1970 / 86_400)
        return try await ayah(globalNumber: (day % 6236) + 1)
    }
    public struct SearchHit: Identifiable, Decodable {
        public var id: Int { number }
        public let number: Int; public let text: String; public let numberInSurah: Int
        public struct SurahBox: Decodable { public let number: Int; public let englishName: String }
        public let surah: SurahBox
    }
    public static func search(_ keyword: String, edition: String = "en.sahih") async throws -> [SearchHit] {
        let q = keyword.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? keyword
        let url = URL(string: "https://api.alquran.cloud/v1/search/\(q)/all/\(edition)")!
        let (data, _) = try await URLSession.shared.data(from: url)
        struct R: Decodable { struct D: Decodable { let matches: [SearchHit] }; let data: D }
        return try JSONDecoder().decode(R.self, from: data).data.matches
    }
}

// MARK: - Qibla maths (offline great-circle; Kaaba 21.4225, 39.8262)
public enum QiblaMath {
    public static func bearing(latitude: Double, longitude: Double) -> Double {
        let kaabaLat = 21.4225 * .pi / 180, kaabaLon = 39.8262 * .pi / 180
        let lat = latitude * .pi / 180
        let dLon = kaabaLon - longitude * .pi / 180
        let y = sin(dLon)
        let x = cos(lat) * tan(kaabaLat) - sin(lat) * cos(dLon)
        return (atan2(y, x) * 180 / .pi + 360).truncatingRemainder(dividingBy: 360)
    }
    public static func distanceKm(latitude: Double, longitude: Double) -> Double {
        let kaaba = CLLocation(latitude: 21.4225, longitude: 39.8262)
        return CLLocation(latitude: latitude, longitude: longitude).distance(from: kaaba) / 1000
    }
}

// MARK: - Audio player (ayah audio, repeat ranges, speed)
/// Recitation player with follow-along queue (iMuslim360 pattern,
/// original implementation): a queue of ayahs plays in order, the
/// current ayah reference is published so the Mushaf leaf / flowing
/// reader can highlight it, and each ayah can repeat before the
/// queue advances. Single-ayah `play` keeps its old behaviour.
public final class AudioPlayer: ObservableObject {
    public struct QueueItem: Equatable {
        public let urlString: String
        /// "surah:ayah" — the highlight key on the printed page.
        public let ayahReference: String
        public let label: String
        public init(urlString: String, ayahReference: String, label: String) {
            self.urlString = urlString
            self.ayahReference = ayahReference
            self.label = label
        }
    }

    @Published public var isPlaying = false
    @Published public var currentReference = ""
    /// "surah:ayah" currently reciting (or paused on), for the
    /// follow-along highlight; nil for non-ayah audio.
    @Published public private(set) var currentAyahReference: String?
    @Published public private(set) var queueIndex = 0
    @Published public private(set) var queueCount = 0
    /// Times each queued ayah repeats before advancing (1 = once).
    @Published public var repeatEach = 1
    public var speed: Double = 1.0 { didSet { player?.rate = Float(speed) } }
    /// Amplifier (Video2 player): output gain 0...1 applied to
    /// the player; system volume stays the reader's own.
    @Published public var volume: Double = 1.0 {
        didSet { player?.volume = Float(min(max(volume, 0), 1)) }
    }
    /// Up-next labels after the current queue item (Watch/Listen).
    public var upNextLabels: [String] {
        guard queueCount > 0, queueIndex + 1 < queue.count else { return [] }
        return Array(queue[(queueIndex + 1)...].prefix(5)).map(\.label)
    }
    /// Replay verse: restart the current ayah from its beginning.
    public func replayCurrent() {
        guard let player else { return }
        player.seek(to: .zero)
        player.rate = Float(speed)
        player.play()
        isPlaying = true
    }
    public var isFollowAlong: Bool { queueCount > 0 }
    public var hasNext: Bool { queueIndex + 1 < queueCount }
    public var hasPrevious: Bool { queueIndex > 0 }

    private var player: AVPlayer?
    private var queue: [QueueItem] = []
    private var repeatsLeft = 0
    private var endObserver: NSObjectProtocol?

    public func play(urlString: String, reference: String,
                     ayahReference: String? = nil) {
        queue = []; queueCount = 0; queueIndex = 0; repeatsLeft = 0
        currentAyahReference = ayahReference
        start(urlString: urlString, label: reference)
    }

    /// Play ayahs in order from `startIndex`, highlighting each as
    /// it recites. Empty/invalid queues are ignored, never crash.
    public func playQueue(_ items: [QueueItem], startIndex: Int = 0,
                          repeatEach: Int = 1) {
        let valid = items.filter { URL(string: $0.urlString) != nil }
        guard !valid.isEmpty else { return }
        queue = valid
        queueCount = valid.count
        self.repeatEach = min(max(repeatEach, 1), 10)
        playQueueItem(at: min(max(startIndex, 0), valid.count - 1))
    }

    public func next() {
        guard hasNext else { return }
        playQueueItem(at: queueIndex + 1)
    }

    public func previous() {
        guard hasPrevious else { return }
        playQueueItem(at: queueIndex - 1)
    }

    /// Pause/resume. Returns false when nothing is loaded, so
    /// callers can start playback instead of toggling silence.
    @discardableResult
    public func toggle() -> Bool {
        guard let player else { return false }
        if isPlaying { player.pause() } else {
            // A finished queue's last ayah replays from its start.
            if let item = player.currentItem, item.duration.isNumeric,
               player.currentTime() >= item.duration - CMTime(seconds: 0.25, preferredTimescale: 600) {
                player.seek(to: .zero)
            }
            player.rate = Float(speed); player.play()
        }
        isPlaying.toggle()
        return true
    }

    public func stop() {
        removeEndObserver()
        player?.pause(); player = nil
        isPlaying = false; currentReference = ""
        currentAyahReference = nil
        queue = []; queueCount = 0; queueIndex = 0; repeatsLeft = 0
    }

    private func playQueueItem(at index: Int) {
        guard queue.indices.contains(index) else { return }
        queueIndex = index
        repeatsLeft = repeatEach - 1
        let item = queue[index]
        currentAyahReference = item.ayahReference
        start(urlString: item.urlString, label: item.label)
    }

    private func start(urlString: String, label: String) {
        guard let url = URL(string: urlString) else { return }
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
        try? AVAudioSession.sharedInstance().setActive(true)
        removeEndObserver()
        let item = AVPlayerItem(url: url)
        player = AVPlayer(playerItem: item)
        endObserver = NotificationCenter.default.addObserver(
            forName: .AVPlayerItemDidPlayToEndTime, object: item,
            queue: .main) { [weak self] _ in
            self?.itemFinished()
        }
        player?.volume = Float(min(max(volume, 0), 1))
        player?.rate = Float(speed)
        player?.play()
        isPlaying = true
        currentReference = label
    }

    private func itemFinished() {
        if repeatsLeft > 0 {
            repeatsLeft -= 1
            player?.seek(to: .zero)
            player?.rate = Float(speed)
            player?.play()
            isPlaying = true
        } else if hasNext {
            playQueueItem(at: queueIndex + 1)
        } else {
            // Queue finished: keep the last ayah highlighted and
            // loaded so Previous / replay stay one tap away.
            isPlaying = false
        }
    }

    private func removeEndObserver() {
        if let endObserver {
            NotificationCenter.default.removeObserver(endObserver)
            self.endObserver = nil
        }
    }
}

// MARK: - Notifications (prayer alerts; user-controlled, no streak shame)
public enum NotificationService {
    public static func requestAuthorization() async -> Bool {
        (try? await UNUserNotificationCenter.current()
            .requestAuthorization(options: [.alert, .sound, .badge])) ?? false
    }
    public static func schedulePrayerAlerts(day: PrayerDay) {
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: PrayerDay.orderedNames.map { "ag.prayer.\($0)" })
        for name in PrayerDay.orderedNames where name != "Sunrise" {
            guard let raw = day.timings[name], let date = PrayerDay.dateToday(raw, cal: day.calendar), date > Date() else { continue }
            let content = UNMutableNotificationContent()
            content.title = "\(name) prayer"
            content.body = "It is time for \(name)."
            content.sound = .default
            let comps = Calendar.current.dateComponents([.hour, .minute], from: date)
            let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: false)
            center.add(UNNotificationRequest(identifier: "ag.prayer.\(name)", content: content, trigger: trigger))
        }
    }
}

// MARK: - Location (prayer/Qibla/mosques; on-device only)
public final class LocationService: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published public var coordinate: CLLocationCoordinate2D?
    @Published public var heading: Double = 0
    private let manager = CLLocationManager()
    public override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyHundredMeters
    }
    public func request() {
        manager.requestWhenInUseAuthorization()
        manager.requestLocation()
        if CLLocationManager.headingAvailable() { manager.startUpdatingHeading() }
    }
    public func locationManager(_ m: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        coordinate = locations.last?.coordinate
    }
    public func locationManager(_ m: CLLocationManager, didUpdateHeading newHeading: CLHeading) {
        heading = newHeading.trueHeading >= 0 ? newHeading.trueHeading : newHeading.magneticHeading
    }
    public func locationManager(_ m: CLLocationManager, didFailWithError error: Error) { /* UI falls back to city entry */ }
}
