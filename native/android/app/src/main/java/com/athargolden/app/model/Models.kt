package com.athargolden.app.model

import java.util.Calendar
import java.util.Date
import java.util.TimeZone

/** Domain models mirroring iOS `Core/Models/Models.swift`. */

// MARK: Prayer
data class PrayerDay(
    val timings: Map<String, String> = emptyMap(),
    val hijriDay: String = "",
    val hijriMonth: String = "",
    val hijriYear: String = "",
    val gregorianReadable: String = "",
    /** IANA timezone of the labelled place (Aladhan meta.timezone).
     *  "Now" is read in this zone, never the device clock. */
    val timeZoneId: String = "Asia/Dubai"
) {
    fun calendar(): Calendar =
        Calendar.getInstance(TimeZone.getTimeZone(timeZoneId))

    fun minutesNow(now: Date = Date()): Int {
        val cal = calendar().apply { time = now }
        return cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
    }

    fun timingMinutes(name: String): Int? {
        val parts = timings[name]?.substringBefore(' ')?.split(":")
            ?.mapNotNull { it.toIntOrNull() } ?: return null
        return if (parts.size >= 2) parts[0] * 60 + parts[1] else null
    }

    /** Due azkar set anchored to this day's prayer boundaries. */
    fun dueAzkarSetId(now: Date = Date()): String {
        val fajr = timingMinutes("Fajr"); val dhuhr = timingMinutes("Dhuhr")
        val asr = timingMinutes("Asr"); val isha = timingMinutes("Isha")
        if (fajr == null || dhuhr == null || asr == null || isha == null) {
            return dueAzkarSetIdDubaiClock(now)
        }
        val mins = minutesNow(now)
        return when {
            mins in fajr until dhuhr -> "morning"
            mins in asr until isha -> "evening"
            mins >= isha || mins < fajr -> "evening"
            else -> "after-salah"
        }
    }
    /** Next prayer (Sunrise is a boundary, never next), in place timezone. */
    fun nextPrayer(now: Date = Date()): Pair<String, Date>? {
        for (name in ORDERED) {
            if (name == "Sunrise") continue
            val raw = timings[name] ?: continue
            val d = dateToday(raw, timeZoneId, now) ?: continue
            if (d.after(now)) return name to d
        }
        val fajr = timings["Fajr"]?.let { dateToday(it, timeZoneId, now) } ?: return null
        val cal = calendar().apply { time = fajr; add(Calendar.DAY_OF_YEAR, 1) }
        return "Fajr" to cal.time
    }

    /** Forbidden periods (Deen): sunrise +~15m, zawal before Dhuhr, sunset −~15m. */
    val forbiddenWindows: List<Pair<String, String>>
        get() {
            val out = mutableListOf<Pair<String, String>>()
            timings["Sunrise"]?.let { out.add("After sunrise" to "$it for ~15 min") }
            timings["Dhuhr"]?.let { out.add("Zawal (sun at zenith)" to "shortly before $it") }
            timings["Maghrib"]?.let { out.add("Before sunset" to "~15 min before $it") }
            return out
        }

    companion object {
        val ORDERED = listOf("Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha")

        fun dateToday(
            hhmm: String, timeZoneId: String = "Asia/Dubai", reference: Date = Date()
        ): Date? {
            val clean = hhmm.substringBefore(' ')
            val parts = clean.split(":").mapNotNull { it.toIntOrNull() }
            if (parts.size < 2) return null
            return Calendar.getInstance(TimeZone.getTimeZone(timeZoneId)).apply {
                time = reference
                set(Calendar.HOUR_OF_DAY, parts[0]); set(Calendar.MINUTE, parts[1])
                set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
            }.time
        }

        /** Fallback due set by Dubai clock (default place), not device. */
        fun dueAzkarSetIdDubaiClock(now: Date = Date()): String {
            val cal = Calendar.getInstance(TimeZone.getTimeZone("Asia/Dubai"))
                .apply { time = now }
            return when (cal.get(Calendar.HOUR_OF_DAY)) {
                in 4..11 -> "morning"
                in 15..23 -> "evening"
                else -> "after-salah"
            }
        }
    }
}

data class CalculationMethod(val id: Int, val name: String) {
    companion object {
        val all = listOf(
            CalculationMethod(8, "Gulf Region (UAE)"),
            CalculationMethod(4, "Umm Al-Qura, Makkah"),
            CalculationMethod(3, "Muslim World League"),
            CalculationMethod(2, "ISNA (North America)"),
            CalculationMethod(5, "Egyptian General Authority"),
            CalculationMethod(1, "Univ. of Islamic Sciences, Karachi"),
            CalculationMethod(13, "Diyanet (Türkiye)"),
            CalculationMethod(7, "Institute of Geophysics, Tehran"),
            CalculationMethod(0, "Shia Ithna-Ansari"),
            CalculationMethod(9, "Kuwait"),
            CalculationMethod(10, "Qatar"),
            CalculationMethod(11, "Singapore (MUIS)"),
            CalculationMethod(12, "UOIF (France)"),
            CalculationMethod(14, "Spiritual Admin. of Muslims of Russia"),
            CalculationMethod(15, "Moonsighting Committee")
        )
    }
}

// MARK: Quran
data class Ayah(
    val globalNumber: Int,
    val numberInSurah: Int,
    val arabic: String,
    val translation: String = "",
    val transliteration: String = "",
    val audioUrl: String = "",
    /** Mushaf page context (AlQuran Cloud page API); 0 = not page-sourced. */
    val surahNumber: Int = 0,
    val surahEnglish: String = "",
    val surahArabic: String = "",
    val juz: Int = 0,
    val hizbQuarter: Int = 0,
    val page: Int = 0,
    val sajda: Boolean = false
) {
    val words: List<String> get() = arabic.split(" ").filter { it.isNotBlank() }
}

data class SurahMeta(
    val number: Int, val englishName: String, val ayahCount: Int,
    val startPage: Int, val startJuz: Int,
    /** Shaped Arabic surah name, rendered as one live-text string —
     *  never per-letter spans or letter-spacing (shaping is a release blocker). */
    val arabicName: String = ""
)

/** Whether an edition may appear in production navigation. Unlicensed
 *  editions stay in the 14-edition catalogue data and the debug QA index,
 *  absent from production — never substituted with another riwayah. */
enum class EditionAvailability { LIVE_TEXT, LICENSED_PENDING }

data class MushafEdition(
    val id: String, val name: String, val riwayah: String, val script: String,
    val pages: Int, val kind: String, val licensingNote: String,
    val availability: EditionAvailability = EditionAvailability.LICENSED_PENDING
) {
    val productionVisible: Boolean get() = availability == EditionAvailability.LIVE_TEXT
}

/** One reader, many modes; switching mode preserves the exact ayah. */
enum class ReaderMode(val label: String) {
    MUSHAF("Mushaf"), FLOWING("Flowing"), SCROLL("Scroll"),
    DECK("Deck"), TADABBUR("Tadabbur"), MEMORISE("Memorise")
}

data class Bookmark(
    val surah: Int, val ayah: Int, val editionId: String, val note: String = ""
) {
    fun encode(): String = "$surah|$ayah|$editionId|$note"
    companion object {
        fun decode(s: String): Bookmark? {
            val p = s.split("|")
            if (p.size < 3) return null
            return Bookmark(p[0].toIntOrNull() ?: return null, p[1].toIntOrNull() ?: return null,
                p[2], p.getOrElse(3) { "" })
        }
    }
}

/**
 * Word marking for hifz & tajweed (Quran Majeed pattern, original UI):
 * green tick = mastered/correct, red oval = needs work. Meanings are
 * user-configurable; do not hard-code a teacher's convention as universal.
 */
enum class WordMark { NONE, MASTERED, NEEDS_WORK }

// MARK: Dhikr / duas
data class DhikrItem(
    val arabic: String, val transliteration: String, val meaning: String,
    val target: Int, val source: String
)

data class DuaItem(
    val title: String, val arabic: String, val translation: String, val source: String
)

// MARK: Feature catalogue
/** Canonical home of a feature (blueprint section 6). Contextual features
 *  live in sheets/search/system surfaces, never in a tab of their own. */
enum class FeatureHome(val label: String) {
    HOME("Home"), QURAN("Quran"), DHIKR("Dhikr"),
    PRAYER("Prayer"), ME("Me"), CONTEXTUAL("Contextual")
}

/** T1 visible at a tab root · T2 one tap into a named hub ·
 *  T3 search/settings/context/system — findable, never buried. */
enum class FeatureTier { T1, T2, T3 }

/** status: working = functional · ui = screen built, sourced sample data ·
 *  placeholder = unbuilt/unlicensed/gated, absent from production. */
data class FeatureItem(
    val sourceApp: String, val name: String, val status: String, val destination: String
) {
    val id: String get() = "$sourceApp|$name"
}

// MARK: Personal records (all on-device by default; privacy-first)
data class JournalEntry(val dateMillis: Long, val title: String, val body: String)
data class LegacyLetter(val recipient: String, val title: String, val body: String, val sealed: Boolean = true)
data class LedgerEntry(
    val dateMillis: Long, val cause: String, val amount: Double,
    val currency: String = "AED", val note: String = ""
)
data class Playlist(
    val name: String, val references: List<String> = emptyList(),
    val repeatCount: Int = 1, val speed: Double = 1.0
)

enum class PrayerName(val label: String) {
    FAJR("Fajr"), DHUHR("Dhuhr"), ASR("Asr"), MAGHRIB("Maghrib"), ISHA("Isha")
}
