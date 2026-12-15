package com.athargolden.app.data

import com.athargolden.app.model.FeatureHome
import com.athargolden.app.model.FeatureItem
import com.athargolden.app.model.FeatureTier

/**
 * Canonical placement registry for all 144 features (blueprint section 6,
 * approved 2026-12-15). One canonical home per feature; other screens may
 * hold a door, never a second copy. Home 33 / Quran 35 / Dhikr 16 /
 * Prayer 18 / Me 18 / Contextual 24.
 *
 * Production rule: a feature whose status is "placeholder" (unbuilt,
 * unlicensed or gated) is ABSENT from production navigation and search.
 * It exists here, and in the debug-only internal QA index, so coverage
 * stays auditable without shipping a teaser or a generic detail screen.
 */
data class PlacedFeature(
    val feature: FeatureItem,
    val home: FeatureHome,
    val tier: FeatureTier,
    val route: String,
    val synonyms: String
) {
    val productionVisible: Boolean get() = feature.status != "placeholder"
}

object FeaturePlacement {
    private data class Entry(
        val name: String, val home: FeatureHome, val tier: FeatureTier,
        val route: String, val synonyms: String
    )

    private val entries: List<Entry> = listOf(
        Entry("Istighfar lifetime journey", FeatureHome.DHIKR, FeatureTier.T1, "istighfar", "astaghfirullah forgiveness"),
        Entry("Companion studio", FeatureHome.ME, FeatureTier.T2, "companion", "companion noor"),
        Entry("Legacy letters", FeatureHome.ME, FeatureTier.T2, "legacy", "letters vault will"),
        Entry("Hisn al-Muslim 114 categories — text licence pending", FeatureHome.DHIKR, FeatureTier.T1, "hisn", "hisn fortress duas"),
        Entry("Hadith 9 collections", FeatureHome.HOME, FeatureTier.T2, "hadith", "hadith sunnah collections"),
        Entry("Seerah routes", FeatureHome.HOME, FeatureTier.T2, "seerah", "seerah prophet biography routes"),
        Entry("Kids stories", FeatureHome.HOME, FeatureTier.T2, "kids", "kids children stories"),
        Entry("Car mode", FeatureHome.CONTEXTUAL, FeatureTier.T2, "tasbih", ""),
        Entry("Walking tasbih", FeatureHome.DHIKR, FeatureTier.T2, "tasbih", "tasbih counter dhikr"),
        Entry("Majlis QR gather", FeatureHome.CONTEXTUAL, FeatureTier.T3, "family", "majlis qr gather circle"),
        Entry("Root Galaxy", FeatureHome.QURAN, FeatureTier.T3, "study", "roots morphology"),
        Entry("Recitation coach", FeatureHome.QURAN, FeatureTier.T2, "hifz", ""),
        Entry("Hifz spaced review", FeatureHome.QURAN, FeatureTier.T2, "hifz", ""),
        Entry("Mushaf Hafs", FeatureHome.QURAN, FeatureTier.T1, "mushafLibrary", ""),
        Entry("Mushaf Warsh", FeatureHome.QURAN, FeatureTier.T2, "mushafLibrary", "warsh riwaya"),
        Entry("Mushaf Fahd", FeatureHome.QURAN, FeatureTier.T2, "mushafLibrary", ""),
        Entry("Ramadan mode", FeatureHome.HOME, FeatureTier.T1, "ramadan", "ramadan fasting suhoor iftar taraweeh"),
        Entry("Zakat calculator", FeatureHome.HOME, FeatureTier.T2, "zakat", "zakat nisab charity giving"),
        Entry("Guide (scripted)", FeatureHome.HOME, FeatureTier.T2, "guide", "guide help assistant"),
        Entry("Prayer & qada tracker", FeatureHome.PRAYER, FeatureTier.T1, "tracker", "salah qada missed tracker"),
        Entry("AR Qibla", FeatureHome.PRAYER, FeatureTier.T2, "qibla", "qibla camera direction kaaba"),
        Entry("Calm meditation/sleep/breathing", FeatureHome.DHIKR, FeatureTier.T2, "calm", "calm sleep breathing anxiety"),
        Entry("Scroll-to-read Quran", FeatureHome.QURAN, FeatureTier.T1, "readerHome", ""),
        Entry("AI assistant (guardrailed)", FeatureHome.CONTEXTUAL, FeatureTier.T2, "guide", ""),
        Entry("Widgets & Live Activities", FeatureHome.CONTEXTUAL, FeatureTier.T3, "downloads", ""),
        Entry("Worship stats", FeatureHome.ME, FeatureTier.T2, "progress", "worship progress stats"),
        Entry("Nearby mosques", FeatureHome.PRAYER, FeatureTier.T2, "places", "masjid mosque prayer space"),
        Entry("Khatmah planner by duration", FeatureHome.QURAN, FeatureTier.T2, "khatmah", "khatma completion plan"),
        Entry("Daily wird", FeatureHome.QURAN, FeatureTier.T1, "khatmah", "wird khatmah portion"),
        Entry("Friday Kahf reminder", FeatureHome.CONTEXTUAL, FeatureTier.T2, "dailyPlan", ""),
        Entry("Share wird card", FeatureHome.CONTEXTUAL, FeatureTier.T3, "shareStudio", ""),
        Entry("Group khatmah", FeatureHome.QURAN, FeatureTier.T3, "khatmah", ""),
        Entry("Satellite Qibla map", FeatureHome.PRAYER, FeatureTier.T2, "qibla", "qibla map direction"),
        Entry("Special Fajr adhan", FeatureHome.PRAYER, FeatureTier.T3, "adhan", ""),
        Entry("33-language framework", FeatureHome.ME, FeatureTier.T3, "settings", ""),
        Entry("Ethical donations", FeatureHome.HOME, FeatureTier.T3, "giving", ""),
        Entry("Offline packs", FeatureHome.ME, FeatureTier.T3, "downloads", "downloads offline storage"),
        Entry("Ayah deck cards", FeatureHome.HOME, FeatureTier.T2, "ayahDeck", "ayah deck cards flip"),
        Entry("Learn pathways", FeatureHome.HOME, FeatureTier.T2, "academy", "learn pathways academy"),
        Entry("Surah audio offline", FeatureHome.QURAN, FeatureTier.T3, "downloads", ""),
        Entry("Reading reminders", FeatureHome.CONTEXTUAL, FeatureTier.T3, "settings", ""),
        Entry("Daily ayah editorial", FeatureHome.HOME, FeatureTier.T1, "dailyAyah", "ayah of the day verse"),
        Entry("Past-days archive", FeatureHome.HOME, FeatureTier.T3, "dailyArchive", "archive past daily ayah"),
        Entry("Friday Jumu'ah card", FeatureHome.HOME, FeatureTier.T1, "jumuah", ""),
        Entry("Kahf Friday / Mulk rhythm", FeatureHome.HOME, FeatureTier.T2, "dailyPlan", ""),
        Entry("Favourite widget rotation", FeatureHome.CONTEXTUAL, FeatureTier.T3, "downloads", ""),
        Entry("Ney/oud sounds", FeatureHome.DHIKR, FeatureTier.T3, "calm", ""),
        Entry("Fajr alarm challenges", FeatureHome.PRAYER, FeatureTier.T2, "fajr", "fajr alarm wake"),
        Entry("Sadaqa hub", FeatureHome.HOME, FeatureTier.T2, "giving", "sadaqa charity giving"),
        Entry("Giving ledger (wallet)", FeatureHome.ME, FeatureTier.T2, "giving", "sadaqa charity giving ledger"),
        Entry("Moments duas", FeatureHome.DHIKR, FeatureTier.T2, "moments", ""),
        Entry("AI hifz mistake detection", FeatureHome.QURAN, FeatureTier.T2, "hifz", ""),
        Entry("Hidden/peeking verses", FeatureHome.QURAN, FeatureTier.T2, "hifz", ""),
        Entry("Voice search", FeatureHome.CONTEXTUAL, FeatureTier.T2, "search", ""),
        Entry("Mistake log", FeatureHome.QURAN, FeatureTier.T3, "hifz", ""),
        Entry("Indo-Pak Mushaf", FeatureHome.QURAN, FeatureTier.T2, "mushafLibrary", ""),
        Entry("Teacher sharing", FeatureHome.QURAN, FeatureTier.T3, "hifz", ""),
        Entry("Halal food finder", FeatureHome.HOME, FeatureTier.T2, "places", "halal restaurants food"),
        Entry("Mosque finder", FeatureHome.PRAYER, FeatureTier.T2, "places", "masjid mosque"),
        Entry("Islamic events", FeatureHome.HOME, FeatureTier.T2, "events", "events hijri calendar eid"),
        Entry("Dreams (gated)", FeatureHome.HOME, FeatureTier.T3, "dreams", ""),
        Entry("Community circles", FeatureHome.HOME, FeatureTier.T3, "family", ""),
        Entry("Apple Watch", FeatureHome.CONTEXTUAL, FeatureTier.T3, "downloads", ""),
        Entry("3D globe Qibla", FeatureHome.PRAYER, FeatureTier.T3, "qibla", "qibla globe direction"),
        Entry("Desk clock / Prayer Focus", FeatureHome.CONTEXTUAL, FeatureTier.T3, "prayerHome", ""),
        Entry("Adhan sound library", FeatureHome.PRAYER, FeatureTier.T2, "adhan", "adhan muezzin azan call"),
        Entry("Transliteration", FeatureHome.QURAN, FeatureTier.T3, "readerSettings", ""),
        Entry("Jumu'ah eve", FeatureHome.HOME, FeatureTier.T2, "dailyPlan", ""),
        Entry("Imsakiyah", FeatureHome.PRAYER, FeatureTier.T2, "ramadan", ""),
        Entry("Catalogue reciters/translations/tafseer", FeatureHome.QURAN, FeatureTier.T2, "catalogues", "reciters translations tafsir catalogue"),
        Entry("Hifz word marking", FeatureHome.QURAN, FeatureTier.T2, "hifz", "memorisation memorization hifz"),
        Entry("Customisable toolbar", FeatureHome.CONTEXTUAL, FeatureTier.T3, "readerSettings", ""),
        Entry("Visual Quran", FeatureHome.QURAN, FeatureTier.T3, "study", ""),
        Entry("Academy", FeatureHome.HOME, FeatureTier.T2, "academy", "academy learn courses"),
        Entry("QuranTV / Live", FeatureHome.QURAN, FeatureTier.T3, "quranTv", ""),
        Entry("Engagement & gift pool", FeatureHome.ME, FeatureTier.T3, "progress", ""),
        Entry("Touch Cloth", FeatureHome.CONTEXTUAL, FeatureTier.T3, "readerHome", ""),
        Entry("Word by Word", FeatureHome.QURAN, FeatureTier.T2, "study", "word gloss meaning"),
        Entry("Playlist", FeatureHome.QURAN, FeatureTier.T2, "playlists", "playlist audio"),
        Entry("Custom athkar builder", FeatureHome.DHIKR, FeatureTier.T2, "customAthkar", "custom dhikr sets"),
        Entry("Loved-ones dua files", FeatureHome.DHIKR, FeatureTier.T2, "personalDuas", "family loved ones dua"),
        Entry("Ruqyah library", FeatureHome.DHIKR, FeatureTier.T2, "ruqyah", "ruqya healing duas"),
        Entry("Greeting cards", FeatureHome.CONTEXTUAL, FeatureTier.T3, "shareStudio", "eid ramadan greeting card"),
        Entry("Gift booklet PDF", FeatureHome.CONTEXTUAL, FeatureTier.T3, "shareStudio", ""),
        Entry("Prayer timetable PDF", FeatureHome.PRAYER, FeatureTier.T3, "prayerHome", ""),
        Entry("Blind Qibla", FeatureHome.PRAYER, FeatureTier.T3, "qibla", "qibla accessible audio haptic"),
        Entry("Focus mode", FeatureHome.DHIKR, FeatureTier.T2, "tasbih", ""),
        Entry("Tadabbur", FeatureHome.QURAN, FeatureTier.T2, "study", ""),
        Entry("Widget designer", FeatureHome.CONTEXTUAL, FeatureTier.T3, "downloads", ""),
        Entry("TV app", FeatureHome.CONTEXTUAL, FeatureTier.T3, "downloads", ""),
        Entry("Hijri icon", FeatureHome.CONTEXTUAL, FeatureTier.T3, "settings", ""),
        Entry("Qaloon riwayah", FeatureHome.QURAN, FeatureTier.T3, "mushafLibrary", "qalun qalon riwaya"),
        Entry("Line-by-line Mushaf", FeatureHome.QURAN, FeatureTier.T1, "mushafLibrary", ""),
        Entry("Topic colour-coding", FeatureHome.QURAN, FeatureTier.T3, "study", ""),
        Entry("Linguistics i'rab/morphology", FeatureHome.QURAN, FeatureTier.T3, "study", "irab grammar morphology"),
        Entry("Mutashabihat", FeatureHome.QURAN, FeatureTier.T3, "study", "similar verses"),
        Entry("Share ayah video", FeatureHome.CONTEXTUAL, FeatureTier.T3, "shareStudio", ""),
        Entry("Playlists & repeat ranges", FeatureHome.QURAN, FeatureTier.T2, "playlists", "playlist repeat audio"),
        Entry("Spotlight search", FeatureHome.CONTEXTUAL, FeatureTier.T3, "search", ""),
        Entry("Kids & Qaida Noorania", FeatureHome.HOME, FeatureTier.T2, "kids", "kids qaida noorania letters children"),
        Entry("Hajj/Umrah guide", FeatureHome.HOME, FeatureTier.T3, "seerah", ""),
        Entry("200/60/70 catalogue ops", FeatureHome.ME, FeatureTier.T3, "catalogues", "catalogue reciters translations tafsir"),
        Entry("Forbidden prayer periods", FeatureHome.PRAYER, FeatureTier.T1, "prayerHome", "makruh sunrise zawal sunset"),
        Entry("Prayer end times", FeatureHome.PRAYER, FeatureTier.T2, "prayerHome", ""),
        Entry("Bangla depth", FeatureHome.ME, FeatureTier.T3, "settings", ""),
        Entry("Nurani edition", FeatureHome.QURAN, FeatureTier.T3, "mushafLibrary", ""),
        Entry("Foundations curriculum", FeatureHome.HOME, FeatureTier.T2, "academy", "foundations basics islam"),
        Entry("E-library", FeatureHome.HOME, FeatureTier.T2, "eLibrary", "library books reading"),
        Entry("Tasbih notes", FeatureHome.DHIKR, FeatureTier.T3, "tasbih", ""),
        Entry("After-salah azkar", FeatureHome.DHIKR, FeatureTier.T1, "adhkarAfterSalah", "adhkar after prayer salah"),
        Entry("40 Rabbana duas", FeatureHome.DHIKR, FeatureTier.T2, "rabbana", "rabbana quranic duas"),
        Entry("Missed rakah guide", FeatureHome.PRAYER, FeatureTier.T3, "tracker", ""),
        Entry("Personal duas restore", FeatureHome.DHIKR, FeatureTier.T2, "personalDuas", "my duas personal"),
        Entry("Error-report workflow", FeatureHome.ME, FeatureTier.T3, "settings", ""),
        Entry("Simple mode", FeatureHome.ME, FeatureTier.T2, "settings", "easy large simple elderly"),
        Entry("Imam Live scholar Q&A", FeatureHome.HOME, FeatureTier.T2, "imamLive", ""),
        Entry("Halal restaurants", FeatureHome.HOME, FeatureTier.T2, "places", "halal food"),
        Entry("Muezzin library", FeatureHome.PRAYER, FeatureTier.T3, "adhan", "muezzin adhan azan"),
        Entry("Offline-first", FeatureHome.ME, FeatureTier.T3, "downloads", ""),
        Entry("Bahasa depth", FeatureHome.ME, FeatureTier.T3, "settings", ""),
        Entry("Seerah collections", FeatureHome.HOME, FeatureTier.T3, "seerah", "seerah prophet biography"),
        Entry("3D island journey", FeatureHome.HOME, FeatureTier.T2, "istighfar", "island istighfar journey"),
        Entry("Journal", FeatureHome.ME, FeatureTier.T2, "journal", "reflection diary journal"),
        Entry("Dua wall", FeatureHome.DHIKR, FeatureTier.T2, "family", "dua wall pray"),
        Entry("Pray for someone", FeatureHome.DHIKR, FeatureTier.T2, "family", "pray someone dua"),
        Entry("Flowing reader", FeatureHome.QURAN, FeatureTier.T1, "readerHome", ""),
        Entry("Tajweed reader", FeatureHome.QURAN, FeatureTier.T2, "readerHome", ""),
        Entry("Tafseer catalogue — 3 streaming; rest licence pending", FeatureHome.QURAN, FeatureTier.T2, "study", "tafsir commentary exegesis"),
        Entry("Ayah for my heart", FeatureHome.HOME, FeatureTier.T1, "ayahHeart", "heart comfort verse"),
        Entry("Reading stats", FeatureHome.ME, FeatureTier.T2, "progress", "reading progress stats"),
        Entry("Offline audio", FeatureHome.QURAN, FeatureTier.T3, "downloads", "downloads audio offline"),
        Entry("Themes 25 / counter styles", FeatureHome.ME, FeatureTier.T2, "lookAndFeel", "look feel design packs themes appearance"),
        Entry("Languages EN AR UR + drafts", FeatureHome.ME, FeatureTier.T2, "settings", "language arabic urdu english"),
        Entry("Family Circle", FeatureHome.HOME, FeatureTier.T3, "family", "family circle group"),
        Entry("Schools", FeatureHome.HOME, FeatureTier.T3, "family", ""),
        Entry("Widgets", FeatureHome.CONTEXTUAL, FeatureTier.T3, "downloads", "widget home screen"),
        Entry("Share cards hide counts", FeatureHome.CONTEXTUAL, FeatureTier.T3, "shareStudio", "share ayah card hide counts"),
        Entry("Progress calendar", FeatureHome.ME, FeatureTier.T2, "progress", "progress stats calendar"),
        Entry("Masjid mode", FeatureHome.PRAYER, FeatureTier.T2, "masjidMode", "masjid mosque silent mode"),
        Entry("Daily plan", FeatureHome.HOME, FeatureTier.T1, "dailyPlan", "today plan rhythm"),
        Entry("Blessed times", FeatureHome.HOME, FeatureTier.T1, "blessed", "blessed times friday kahf mulk"),
        Entry("Mosque guide models", FeatureHome.PRAYER, FeatureTier.T3, "places", ""),
        Entry("Onboarding", FeatureHome.CONTEXTUAL, FeatureTier.T1, "onboarding", "welcome setup first run"),
        Entry("Universal search", FeatureHome.CONTEXTUAL, FeatureTier.T1, "search", "search find everything"),
    )

    val all: List<PlacedFeature> = entries.map { entry ->
        PlacedFeature(
            feature = FeatureCatalog.all.first { it.name == entry.name },
            home = entry.home, tier = entry.tier,
            route = entry.route, synonyms = entry.synonyms
        )
    }

    fun forFeature(feature: FeatureItem): PlacedFeature? =
        all.firstOrNull { it.feature.name == feature.name }

    fun inHome(home: FeatureHome): List<PlacedFeature> = all.filter { it.home == home }

    fun countIn(home: FeatureHome): Int = all.count { it.home == home }

    /** Production search: visible features only, matched on name/synonyms. */
    fun searchProduction(query: String): List<PlacedFeature> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return emptyList()
        return all.filter {
            it.productionVisible && (
                it.feature.name.lowercase().contains(q) ||
                    it.synonyms.lowercase().contains(q) ||
                    it.home.label.lowercase() == q
                )
        }
    }

    /** Internal QA only (debug builds): every feature, any status. */
    fun searchInternal(query: String): List<PlacedFeature> {
        val q = query.trim().lowercase()
        return all.filter {
            q.isEmpty() || it.feature.name.lowercase().contains(q) ||
                it.synonyms.lowercase().contains(q) ||
                it.feature.sourceApp.lowercase().contains(q) ||
                it.home.label.lowercase().contains(q)
        }
    }
}
