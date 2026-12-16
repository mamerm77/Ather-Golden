import Foundation
import SwiftUI

/// Real-data descriptors for all 79 library books (2026-12-16),
/// mirroring react-native/src/data/booksRealData.ts and
/// docs/BOOKS-REAL-DATA.md. 35 stream full real text from public
/// sources, 25 are real in-app content, 19 are licence-pending
/// with source link-out. Nothing is simulated.
public struct BookData {
    public let status: String, provider: String, slug: String
    public let chapter: Int
    public var statusLabel: String {
        switch status {
        case "real-api": return "Real book · streams full text"
        case "real-inapp": return "Real content · in app"
        default: return "Licence pending · source link-out" } }
    public var sourceName: String {
        switch provider {
        case "spa5k-tafsir": return "spa5k/tafsir_api"
        case "islamic-app-hadith": return "islamic.app hadith API"
        case "opendua-hisn": return "OpenDua Hisn dataset (CC BY 4.0)"
        case "quran-com-words": return "Quran.com API v4"
        case "alquran-cloud": return "AlQuran Cloud"
        case "in-app": return "Quran Tayiba editors"
        default: return "al-Maktaba al-Shamela / OpenITI" } }
}

public enum BooksRealData {
    public static let byId: [String: BookData] = [
        "tafsir-1": .init(status: "real-api", provider: "spa5k-tafsir", slug: "ar-tafsir-muyassar", chapter: 0),
        "tafsir-2": .init(status: "real-api", provider: "spa5k-tafsir", slug: "en-al-jalalayn", chapter: 0),
        "tafsir-3": .init(status: "real-api", provider: "spa5k-tafsir", slug: "ar-tafsir-al-baghawi", chapter: 0),
        "tafsir-4": .init(status: "real-api", provider: "spa5k-tafsir", slug: "en-tafisr-ibn-kathir", chapter: 0),
        "tafsir-5": .init(status: "real-api", provider: "spa5k-tafsir", slug: "ar-tafseer-al-saddi", chapter: 0),
        "tafsir-6": .init(status: "real-api", provider: "spa5k-tafsir", slug: "ar-tafsir-al-tabari", chapter: 0),
        "tafsir-7": .init(status: "real-api", provider: "spa5k-tafsir", slug: "ar-tafseer-al-qurtubi", chapter: 0),
        "tafsir-8": .init(status: "real-api", provider: "spa5k-tafsir", slug: "tafsir-al-baydawi", chapter: 0),
        "tafsir-9": .init(status: "real-api", provider: "spa5k-tafsir", slug: "tafsir-al-nasafi", chapter: 0),
        "tafsir-10": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "tafsir-11": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "tafsir-12": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "hadith-1": .init(status: "real-api", provider: "islamic-app-hadith", slug: "bukhari", chapter: 0),
        "hadith-2": .init(status: "real-api", provider: "islamic-app-hadith", slug: "muslim", chapter: 0),
        "hadith-3": .init(status: "real-api", provider: "islamic-app-hadith", slug: "abudawud", chapter: 0),
        "hadith-4": .init(status: "real-api", provider: "islamic-app-hadith", slug: "tirmidhi", chapter: 0),
        "hadith-5": .init(status: "real-api", provider: "islamic-app-hadith", slug: "nasai", chapter: 0),
        "hadith-6": .init(status: "real-api", provider: "islamic-app-hadith", slug: "ibnmajah", chapter: 0),
        "hadith-7": .init(status: "real-api", provider: "islamic-app-hadith", slug: "malik", chapter: 0),
        "hadith-8": .init(status: "real-api", provider: "islamic-app-hadith", slug: "ahmad", chapter: 0),
        "hadith-9": .init(status: "real-api", provider: "islamic-app-hadith", slug: "riyadussalihin", chapter: 0),
        "hadith-10": .init(status: "real-api", provider: "islamic-app-hadith", slug: "forty", chapter: 0),
        "hadith-11": .init(status: "real-api", provider: "islamic-app-hadith", slug: "bulugh", chapter: 0),
        "hadith-12": .init(status: "real-api", provider: "islamic-app-hadith", slug: "adab", chapter: 0),
        "causes-1": .init(status: "real-api", provider: "spa5k-tafsir", slug: "en-asbab-al-nuzul-by-al-wahidi", chapter: 0),
        "causes-2": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "causes-3": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "causes-4": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "causes-5": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "causes-6": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "meanings-1": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "meanings-2": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "meanings-3": .init(status: "real-api", provider: "quran-com-words", slug: "", chapter: 0),
        "meanings-4": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "meanings-5": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "meanings-6": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "meanings-7": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "meanings-8": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "grammar-1": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "grammar-2": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "grammar-3": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "grammar-4": .init(status: "real-api", provider: "quran-com-words", slug: "", chapter: 0),
        "grammar-5": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "grammar-6": .init(status: "real-api", provider: "quran-com-words", slug: "", chapter: 0),
        "grammar-7": .init(status: "real-api", provider: "quran-com-words", slug: "", chapter: 0),
        "morphology-1": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "morphology-2": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "morphology-3": .init(status: "real-api", provider: "quran-com-words", slug: "", chapter: 0),
        "morphology-4": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "morphology-5": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "morphology-6": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "balaghah-1": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "balaghah-2": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "balaghah-3": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "balaghah-4": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "balaghah-5": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "balaghah-6": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "dua-1": .init(status: "real-api", provider: "opendua-hisn", slug: "hisn-al-muslim", chapter: 0),
        "dua-2": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "dua-3": .init(status: "real-api", provider: "alquran-cloud", slug: "", chapter: 0),
        "dua-4": .init(status: "real-api", provider: "alquran-cloud", slug: "", chapter: 0),
        "dua-5": .init(status: "real-api", provider: "opendua-hisn", slug: "hisn-al-muslim", chapter: 0),
        "dua-6": .init(status: "real-api", provider: "opendua-hisn", slug: "hisn-al-muslim", chapter: 25),
        "dua-7": .init(status: "real-api", provider: "opendua-hisn", slug: "hisn-al-muslim", chapter: 27),
        "dua-8": .init(status: "real-api", provider: "opendua-hisn", slug: "hisn-al-muslim", chapter: 28),
        "seerah-1": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "seerah-2": .init(status: "licence-pending", provider: "link-out", slug: "", chapter: 0),
        "seerah-3": .init(status: "real-api", provider: "islamic-app-hadith", slug: "shamail", chapter: 0),
        "seerah-4": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "seerah-5": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "seerah-6": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "foundations-1": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "foundations-2": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "foundations-3": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "foundations-4": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "foundations-5": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "foundations-6": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "foundations-7": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
        "foundations-8": .init(status: "real-inapp", provider: "in-app", slug: "", chapter: 0),
    ]
    public static func data(for id: String) -> BookData? { byId[id] }
    public static var counts: (api: Int, inApp: Int, pending: Int) {
        (byId.values.filter { $0.status == "real-api" }.count,
         byId.values.filter { $0.status == "real-inapp" }.count,
         byId.values.filter { $0.status == "licence-pending" }.count)
    }
    public static func chaptersURL(_ d: BookData) -> URL? {
        switch d.provider {
        case "islamic-app-hadith":
            return URL(string: "https://api.islamic.app/v1/hadith/collections/\(d.slug)/books")
        case "opendua-hisn":
            return URL(string: "https://api.opendua.org/v2/collections/hisn-al-muslim/chapters")
        default: return nil }
    }
    public static func entriesURL(_ d: BookData, chapter: String) -> URL? {
        switch d.provider {
        case "spa5k-tafsir":
            return URL(string: "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1/tafsir/\(d.slug)/\(chapter).json")
        case "islamic-app-hadith":
            return URL(string: "https://api.islamic.app/v1/hadith/collections/\(d.slug)/books/\(chapter)/hadiths?limit=50")
        case "opendua-hisn":
            return URL(string: "https://api.opendua.org/v2/collections/hisn-al-muslim/chapters/\(chapter)/entries")
        case "quran-com-words":
            return URL(string: "https://api.quran.com/api/v4/verses/by_chapter/\(chapter)?words=true&word_fields=text_uthmani&fields=text_uthmani&per_page=300")
        default: return nil }
    }
}

public struct BookEntry: Identifiable {
    public let id: String, title: String
    public let arabic: String, text: String
}

/// Fetch + on-device file cache. A failed fetch with no cache is
/// an honest error; cached copies keep their fetch date.
public enum BooksApi {
    public static func fetchJSON(_ url: URL) async throws -> Any {
        let cache = FileManager.default.urls(for: .cachesDirectory,
            in: .userDomainMask)[0]
            .appendingPathComponent("books-" +
                String(abs(url.absoluteString.hashValue)) + ".json")
        do {
            let (data, response) = try await URLSession.shared.data(from: url)
            guard (response as? HTTPURLResponse)?.statusCode == 200 else {
                throw URLError(.badServerResponse) }
            try? data.write(to: cache)
            return try JSONSerialization.jsonObject(with: data)
        } catch {
            if let data = try? Data(contentsOf: cache) {
                return try JSONSerialization.jsonObject(with: data) }
            throw error
        }
    }
    public static func stripHTML(_ s: String) -> String {
        s.replacingOccurrences(of: "<[^>]+>", with: " ",
            options: .regularExpression)
            .replacingOccurrences(of: "&nbsp;", with: " ")
            .replacingOccurrences(of: "&amp;", with: "&")
            .trimmingCharacters(in: .whitespacesAndNewlines)
    }
    /// Generic entry extraction for tafsir/hadith/hisn/words payloads.
    public static func entries(from json: Any) -> [BookEntry] {
        var rows: [[String: Any]] = []
        if let a = json as? [[String: Any]] { rows = a }
        else if let o = json as? [String: Any] {
            if let a = o["data"] as? [[String: Any]] { rows = a }
            else if let a = o["items"] as? [[String: Any]] { rows = a }
            else if let a = o["verses"] as? [[String: Any]] { rows = a }
        }
        return rows.enumerated().compactMap { i, r in
            let dua = r["dua"] as? [String: Any] ?? [:]
            let en = (r["english"] as? [String: Any])?["text"] as? String
                ?? dua["english"] as? String ?? r["text"] as? String ?? ""
            let ar = (r["arabic"] as? [String: Any])?["text"] as? String
                ?? dua["arabic"] as? String ?? r["text_uthmani"] as? String ?? ""
            let title = r["title"] as? String
                ?? (r["ayah"] != nil ? "Ayah \(r["ayah"]!)" : nil)
                ?? (r["hadithNumber"] != nil ? "Hadith \(r["hadithNumber"]!)" : nil)
                ?? r["verse_key"] as? String ?? "Entry \(i + 1)"
            guard !en.isEmpty || !ar.isEmpty else { return nil }
            return BookEntry(id: "\(i)", title: title,
                arabic: stripHTML(ar), text: stripHTML(en))
        }
    }
}

/// Reader: chapters (surahs/books) -> real entries, searchable.
/// Licence-pending books show status + Shamela link-out only.
public struct BookReaderView: View {
    public let book: LibraryBook
    @State private var chapter = "1"
    @State private var entries: [BookEntry] = []
    @State private var query = ""
    @State private var note = "Loading real data…"
    public init(book: LibraryBook) { self.book = book }
    private var data: BookData? { BooksRealData.data(for: book.id) }
    private var shown: [BookEntry] {
        query.isEmpty ? entries : entries.filter {
            ($0.title + $0.arabic + $0.text)
                .localizedCaseInsensitiveContains(query) } }
    public var body: some View {
        GScreen(book.title, subtitle: "\(book.author) · \(data?.statusLabel ?? "")",
                showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 6) {
                    Text(book.about)
                    Text("Source: \(data?.sourceName ?? "—")").font(.caption)
                    Text(note).font(.caption)
                }
            }
            if data?.status == "licence-pending" {
                Link("Open source on Shamela (link-out)",
                     destination: URL(string: "https://shamela.ws/search?q=" +
                        book.title.addingPercentEncoding(
                            withAllowedCharacters: .urlQueryAllowed)!)!)
            } else if data?.status == "real-api" {
                HStack {
                    TextField("Chapter / surah number", text: $chapter)
                        .textFieldStyle(.roundedBorder)
                    Button("Load") { Task { await load() } }
                }
                TextField("Search in chapter", text: $query)
                    .textFieldStyle(.roundedBorder)
                ForEach(shown.prefix(50)) { e in
                    GCard {
                        VStack(alignment: .leading, spacing: 6) {
                            Text(e.title).font(.headline)
                            if !e.arabic.isEmpty { Text(e.arabic) }
                            if !e.text.isEmpty { Text(e.text) }
                        }
                    }
                }
            }
        }
        .task { await load() }
    }
    private func load() async {
        guard let d = data, d.status == "real-api",
              let url = BooksRealData.entriesURL(d, chapter: chapter)
        else { note = data?.statusLabel ?? ""; return }
        do {
            let json = try await BooksApi.fetchJSON(url)
            entries = BooksApi.entries(from: json)
            note = "Live/cached from \(d.sourceName) · \(entries.count) entries"
        } catch {
            entries = []
            note = "Could not load real data. Nothing simulated is shown."
        }
    }
}
