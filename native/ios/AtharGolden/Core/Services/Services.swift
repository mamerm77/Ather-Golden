import Foundation
import AVFoundation
import CoreLocation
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
        return try? JSONDecoder().decode(type, from: data)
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
        return try? JSONDecoder().decode(type, from: data)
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
public final class AudioPlayer: ObservableObject {
    @Published public var isPlaying = false
    @Published public var currentReference = ""
    public var speed: Double = 1.0 { didSet { player?.rate = Float(speed) } }
    private var player: AVPlayer?
    public func play(urlString: String, reference: String) {
        guard let url = URL(string: urlString) else { return }
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
        try? AVAudioSession.sharedInstance().setActive(true)
        player = AVPlayer(url: url)
        player?.rate = Float(speed)
        player?.play()
        isPlaying = true
        currentReference = reference
    }
    public func toggle() {
        guard let player else { return }
        if isPlaying { player.pause() } else { player.rate = Float(speed); player.play() }
        isPlaying.toggle()
    }
    public func stop() { player?.pause(); isPlaying = false; currentReference = "" }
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
