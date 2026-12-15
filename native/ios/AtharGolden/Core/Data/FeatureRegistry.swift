import Foundation

/// Canonical feature registry (blueprint §6): every one of the 144 features has
/// exactly one placement (its canonical home) and one tier. Other screens may
/// hold a door, never a second copy. Counts: Home 33 · Quran 35 · Dhikr 16 ·
/// Prayer 18 · Me 18 · Contextual 24 = 144. Tiers: T1 18 · T2 69 · T3 57.
/// Generated to match docs/feature-registry.csv; keep the two in sync.
///
/// Production rule (blueprint §0.6): placeholder / gated / unlicensed features
/// are ABSENT from production surfaces (`productionVisible == false`) and are
/// labelled only in the internal QA index (Me → About → Internal QA). They are
/// never greyed teasers and never generic detail screens in the shipped app.
public enum FeaturePlacement: String, CaseIterable {
    case home = "Home", quran = "Quran", dhikr = "Dhikr"
    case prayer = "Prayer", me = "Me", contextual = "Contextual"
}

public struct FeatureRegistryEntry: Hashable {
    public let placement: FeaturePlacement
    public let tier: String              // T1 visible · T2 hub · T3 search/settings/context
    public let maxTapsFromTabRoot: Int   // depth rule: daily ≤2, any ≤3
    public let productionVisible: Bool
    public let synonyms: String
}

public extension FeatureItem {
    var registry: FeatureRegistryEntry {
        FeatureRegistry.entries[id] ?? FeatureRegistryEntry(
            placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3,
            productionVisible: false, synonyms: "")
    }
    var placement: FeaturePlacement { registry.placement }
    var tier: String { registry.tier }
    var productionVisible: Bool { registry.productionVisible }
}

public enum FeatureRegistry {
    public static let entries: [String: FeatureRegistryEntry] = [
        "ATHAR|Istighfar lifetime journey": .init(placement: .dhikr, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: "istighfar forgiveness counter"),
        "ATHAR|Companion studio": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Legacy letters": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: "legacy letters vault"),
        "ATHAR|Hisn al-Muslim 114 categories — text licence pending": .init(placement: .dhikr, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: "hisn fortress duas adhkar"),
        "ATHAR|Hadith 9 collections": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Seerah routes": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Kids stories": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Car mode": .init(placement: .contextual, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "ATHAR|Walking tasbih": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Majlis QR gather": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "ATHAR|Root Galaxy": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "ATHAR|Recitation coach": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "ATHAR|Hifz spaced review": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "ATHAR|Mushaf Hafs": .init(placement: .quran, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: "mushaf quran editions riwayah"),
        "ATHAR|Mushaf Warsh": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Mushaf Fahd": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Ramadan mode": .init(placement: .home, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: "ramadan fasting suhoor iftar"),
        "ATHAR|Zakat calculator": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: "zakat nisab giving charity"),
        "ATHAR|Guide (scripted)": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Huzur|Prayer & qada tracker": .init(placement: .prayer, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "Huzur|AR Qibla": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Huzur|Calm meditation/sleep/breathing": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Huzur|Scroll-to-read Quran": .init(placement: .quran, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: false, synonyms: ""),
        "Huzur|AI assistant (guardrailed)": .init(placement: .contextual, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Huzur|Widgets & Live Activities": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Huzur|Worship stats": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Huzur|Nearby mosques": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Khatmah|Khatmah planner by duration": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Khatmah|Daily wird": .init(placement: .quran, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: "wird khatmah portion"),
        "Khatmah|Friday Kahf reminder": .init(placement: .contextual, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Khatmah|Share wird card": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Khatmah|Group khatmah": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "iMuslim360|Satellite Qibla map": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "iMuslim360|Special Fajr adhan": .init(placement: .prayer, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "iMuslim360|33-language framework": .init(placement: .me, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "iMuslim360|Ethical donations": .init(placement: .home, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "iMuslim360|Offline packs": .init(placement: .me, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "AyahDeck|Ayah deck cards": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "AyahDeck|Learn pathways": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "AyahDeck|Surah audio offline": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "AyahDeck|Reading reminders": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "NihAyet|Daily ayah editorial": .init(placement: .home, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "NihAyet|Past-days archive": .init(placement: .home, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "NihAyet|Friday Jumu'ah card": .init(placement: .home, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: false, synonyms: ""),
        "NihAyet|Kahf Friday / Mulk rhythm": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "NihAyet|Favourite widget rotation": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "NihAyet|Ney/oud sounds": .init(placement: .dhikr, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Ihsan Flow|Fajr alarm challenges": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Ihsan Flow|Sadaqa hub": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Ihsan Flow|Giving ledger (wallet)": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Ihsan Flow|Moments duas": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Tarteel|AI hifz mistake detection": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Tarteel|Hidden/peeking verses": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Tarteel|Voice search": .init(placement: .contextual, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Tarteel|Mistake log": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Tarteel|Indo-Pak Mushaf": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Tarteel|Teacher sharing": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Islambook|Halal food finder": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Islambook|Mosque finder": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Islambook|Islamic events": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Islambook|Dreams (gated)": .init(placement: .home, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Islambook|Community circles": .init(placement: .home, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Muslim App|Apple Watch": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Muslim App|3D globe Qibla": .init(placement: .prayer, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "Muslim App|Desk clock / Prayer Focus": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Muslim App|Adhan sound library": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Muslim App|Transliteration": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Muslim App|Jumu'ah eve": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Muslim App|Imsakiyah": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Quran Majeed|Catalogue reciters/translations/tafseer": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Quran Majeed|Hifz word marking": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Quran Majeed|Customisable toolbar": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Quran Majeed|Visual Quran": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Quran Majeed|Academy": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Quran Majeed|QuranTV / Live": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Quran Majeed|Engagement & gift pool": .init(placement: .me, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Quran Majeed|Touch Cloth": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Quran Majeed|Word by Word": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Quran Majeed|Playlist": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Athkar|Custom athkar builder": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Athkar|Loved-ones dua files": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Athkar|Ruqyah library": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Athkar|Greeting cards": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "Athkar|Gift booklet PDF": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Athkar|Prayer timetable PDF": .init(placement: .prayer, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Athkar|Blind Qibla": .init(placement: .prayer, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "Athkar|Focus mode": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Athkar|Tadabbur": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Athkar|Widget designer": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Athkar|TV app": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Athkar|Hijri icon": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Golden Quran|Qaloon riwayah": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Golden Quran|Line-by-line Mushaf": .init(placement: .quran, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "Golden Quran|Topic colour-coding": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Golden Quran|Linguistics i'rab/morphology": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Golden Quran|Mutashabihat": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Golden Quran|Share ayah video": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Golden Quran|Playlists & repeat ranges": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Golden Quran|Spotlight search": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Golden Quran|Kids & Qaida Noorania": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Golden Quran|Hajj/Umrah guide": .init(placement: .home, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Golden Quran|200/60/70 catalogue ops": .init(placement: .me, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Deen|Forbidden prayer periods": .init(placement: .prayer, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "Deen|Prayer end times": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Deen|Bangla depth": .init(placement: .me, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Deen|Nurani edition": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Deen|Foundations curriculum": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Deen|E-library": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Deen|Tasbih notes": .init(placement: .dhikr, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Dua & Azkar|After-salah azkar": .init(placement: .dhikr, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: "after salah adhkar tasbih"),
        "Dua & Azkar|40 Rabbana duas": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Dua & Azkar|Missed rakah guide": .init(placement: .prayer, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Dua & Azkar|Personal duas restore": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Dua & Azkar|Error-report workflow": .init(placement: .me, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Dua & Azkar|Simple mode": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Muslim Muna|Imam Live scholar Q&A": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: false, synonyms: ""),
        "Muslim Muna|Halal restaurants": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "Muslim Muna|Muezzin library": .init(placement: .prayer, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "Muslim Muna|Offline-first": .init(placement: .me, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Muslim Muna|Bahasa depth": .init(placement: .me, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "Muslim Muna|Seerah collections": .init(placement: .home, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "ATHAR|3D island journey": .init(placement: .home, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Journal": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Dua wall": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Pray for someone": .init(placement: .dhikr, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Flowing reader": .init(placement: .quran, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "ATHAR|Tajweed reader": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Tafseer catalogue — 3 streaming; rest licence pending": .init(placement: .quran, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Ayah for my heart": .init(placement: .home, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "ATHAR|Reading stats": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Offline audio": .init(placement: .quran, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "ATHAR|Themes 25 / counter styles": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: "designs packs look feel theme appearance"),
        "ATHAR|Languages EN AR UR + drafts": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Family Circle": .init(placement: .home, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "ATHAR|Schools": .init(placement: .home, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "ATHAR|Widgets (ATHAR)": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "ATHAR|Share cards hide counts": .init(placement: .contextual, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: false, synonyms: ""),
        "ATHAR|Progress calendar": .init(placement: .me, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Masjid mode": .init(placement: .prayer, tier: "T2", maxTapsFromTabRoot: 2, productionVisible: true, synonyms: ""),
        "ATHAR|Daily plan": .init(placement: .home, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "ATHAR|Blessed times": .init(placement: .home, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "ATHAR|Mosque guide models": .init(placement: .prayer, tier: "T3", maxTapsFromTabRoot: 3, productionVisible: true, synonyms: ""),
        "ATHAR|Onboarding": .init(placement: .contextual, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: ""),
        "ATHAR|Universal search": .init(placement: .contextual, tier: "T1", maxTapsFromTabRoot: 1, productionVisible: true, synonyms: "search find everything"),
    ]

    public static func count(placement: FeaturePlacement) -> Int {
        FeatureCatalog.all.filter { $0.placement == placement }.count
    }
    public static func count(tier: String) -> Int {
        FeatureCatalog.all.filter { $0.tier == tier }.count
    }
    /// Features a production surface may show or search may return.
    public static var productionFeatures: [FeatureItem] {
        FeatureCatalog.all.filter(\.productionVisible)
    }
    /// Search Everything (blueprint §3.1): production features only, unless the
    /// internal QA flag is on. Matches name, source, placement and synonyms so
    /// "zakat" lands on the calculator and "designs" lands on Look & Feel.
    public static func searchProduction(_ query: String, includeInternal: Bool = false) -> [FeatureItem] {
        let pool = includeInternal ? FeatureCatalog.all : productionFeatures
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        guard !q.isEmpty else { return pool }
        return pool.filter {
            $0.name.lowercased().contains(q) || $0.sourceApp.lowercased().contains(q)
                || $0.placement.rawValue.lowercased().contains(q)
                || $0.registry.synonyms.contains(q)
                || (q == "designs" && $0.destination == "designs")
                || (q == "look" && $0.destination == "designs")
        }
    }
}
