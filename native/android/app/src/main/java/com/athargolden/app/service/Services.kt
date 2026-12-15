package com.athargolden.app.service

import com.athargolden.app.model.Ayah
import com.athargolden.app.model.PrayerDay
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Live services mirroring iOS `Core/Services/Services.swift` and
 * shared/api-contracts.md. Plain HttpURLConnection + coroutines (no extra
 * networking dependency); every failure surfaces as an honest error state,
 * never fabricated sacred content.
 */
object ApiClient {
    suspend fun getJson(url: String): JSONObject = withContext(Dispatchers.IO) {
        val conn = (URL(url).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 15_000
            readTimeout = 20_000
            setRequestProperty("Accept", "application/json")
            setRequestProperty("User-Agent", "ATHAR-Golden-Android/1.0")
        }
        try {
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val body = BufferedReader(InputStreamReader(stream, Charsets.UTF_8)).use { it.readText() }
            if (code !in 200..299) throw IllegalStateException("HTTP $code")
            JSONObject(body)
        } finally {
            conn.disconnect()
        }
    }
}

object PrayerService {
    /** Aladhan timings + Hijri for a date. school: 0 Shafi'i, 1 Hanafi. */
    suspend fun fetchDay(
        lat: Double, lng: Double, methodId: Int, hanafi: Boolean,
        hijriAdjust: Int = 0, date: Calendar = Calendar.getInstance()
    ): PrayerDay {
        val stamp = SimpleDateFormat("dd-MM-yyyy", Locale.US).format(date.time)
        val school = if (hanafi) 1 else 0
        val url = "https://api.aladhan.com/v1/timings/$stamp" +
            "?latitude=$lat&longitude=$lng&method=$methodId&school=$school" +
            "&adjustment=$hijriAdjust"
        val data = ApiClient.getJson(url).getJSONObject("data")
        val timingsJson = data.getJSONObject("timings")
        val timings = mutableMapOf<String, String>()
        val keys = timingsJson.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            timings[k] = timingsJson.optString(k).substringBefore(' ')
        }
        val dateJson = data.optJSONObject("date")
        val hijri = dateJson?.optJSONObject("hijri")
        val hijriMonth = hijri?.optJSONObject("month")?.optString("en") ?: ""
        return PrayerDay(
            timings = timings,
            hijriDay = hijri?.optString("day") ?: "",
            hijriMonth = hijriMonth,
            hijriYear = hijri?.optString("year") ?: "",
            gregorianReadable = dateJson?.optString("readable") ?: "",
            timeZoneId = data.optJSONObject("meta")?.optString("timezone")
                ?.takeIf { it.isNotBlank() } ?: "Asia/Dubai"
        )
    }

    /** Qibla bearing via Aladhan, with local great-circle fallback. */
    suspend fun fetchQibla(lat: Double, lng: Double): Double = runCatching {
        val url = "https://api.aladhan.com/v1/qibla/$lat/$lng"
        ApiClient.getJson(url).getJSONObject("data").getDouble("direction")
    }.getOrElse { qiblaBearingLocal(lat, lng) }

    /** Great-circle initial bearing to the Kaaba (21.4225, 39.8262). */
    fun qiblaBearingLocal(lat: Double, lng: Double): Double {
        val kaabaLat = Math.toRadians(21.4225)
        val kaabaLng = Math.toRadians(39.8262)
        val phi = Math.toRadians(lat)
        val dLambda = kaabaLng - Math.toRadians(lng)
        val y = sin(dLambda) * cos(kaabaLat)
        val x = cos(phi) * sin(kaabaLat) - sin(phi) * cos(kaabaLat) * cos(dLambda)
        return (Math.toDegrees(atan2(y, x)) + 360.0) % 360.0
    }

    /** Distance to Makkah in km (haversine). */
    fun distanceToMakkahKm(lat: Double, lng: Double): Double {
        val r = 6371.0
        val dLat = Math.toRadians(21.4225 - lat)
        val dLng = Math.toRadians(39.8262 - lng)
        val a = sin(dLat / 2) * sin(dLat / 2) +
            cos(Math.toRadians(lat)) * cos(Math.toRadians(21.4225)) *
            sin(dLng / 2) * sin(dLng / 2)
        return r * 2 * atan2(sqrt(a), sqrt(1 - a))
    }
}

object QuranService {
    /**
     * Surah with Arabic (Uthmani), chosen translation and reciter audio in
     * one AlQuran Cloud multi-edition call. Edition ids come from the
     * catalogue pickers (sample manifest until licensed catalogue lands).
     */
    suspend fun fetchSurah(
        surah: Int, translationEdition: String, reciterEdition: String
    ): List<Ayah> {
        val editions = "quran-uthmani,$translationEdition,$reciterEdition"
        val url = "https://api.alquran.cloud/v1/surah/$surah/editions/$editions"
        val data = ApiClient.getJson(url).getJSONArray("data")
        var arabic: List<Ayah> = emptyList()
        val translations = mutableMapOf<Int, String>()
        val audios = mutableMapOf<Int, String>()
        for (i in 0 until data.length()) {
            val edition = data.getJSONObject(i)
            val identifier = edition.optJSONObject("edition")?.optString("identifier") ?: ""
            val ayahs = edition.optJSONArray("ayahs") ?: continue
            when (identifier) {
                "quran-uthmani" -> arabic = List(ayahs.length()) { j ->
                    val a = ayahs.getJSONObject(j)
                    Ayah(a.optInt("number"), a.optInt("numberInSurah"), a.optString("text"))
                }
                translationEdition -> for (j in 0 until ayahs.length()) {
                    val a = ayahs.getJSONObject(j)
                    translations[a.optInt("numberInSurah")] = a.optString("text")
                }
                reciterEdition -> for (j in 0 until ayahs.length()) {
                    val a = ayahs.getJSONObject(j)
                    audios[a.optInt("numberInSurah")] = a.optString("audio")
                }
            }
        }
        return arabic.map {
            it.copy(
                translation = translations[it.numberInSurah] ?: "",
                audioUrl = audios[it.numberInSurah] ?: ""
            )
        }
    }

    data class MushafPageData(
        val page: Int, val ayahs: List<Ayah>, val surahNumber: Int,
        val surahEnglish: String, val surahArabic: String,
        val juz: Int, val hizbQuarter: Int
    )

    /** One Madani Mushaf page (1..604) of live Uthmani text. */
    suspend fun fetchPage(page: Int): MushafPageData {
        val p = page.coerceIn(1, 604)
        val url = "https://api.alquran.cloud/v1/page/$p/quran-uthmani"
        val data = ApiClient.getJson(url).getJSONObject("data")
        val arr = data.optJSONArray("ayahs")
        val ayahs = mutableListOf<Ayah>()
        var surahNo = 1; var surahEn = ""; var surahAr = ""; var juz = 1; var hizbQ = 1
        if (arr != null) for (i in 0 until arr.length()) {
            val a = arr.getJSONObject(i)
            ayahs.add(Ayah(a.optInt("number"), a.optInt("numberInSurah"), a.optString("text")))
            if (i == 0) {
                val surah = a.optJSONObject("surah")
                surahNo = surah?.optInt("number") ?: 1
                surahEn = surah?.optString("englishName") ?: ""
                surahAr = surah?.optString("name") ?: ""
                juz = a.optInt("juz", 1); hizbQ = a.optInt("hizbQuarter", 1)
            }
        }
        return MushafPageData(p, ayahs, surahNo, surahEn, surahAr, juz, hizbQ)
    }

    /** Single ayah by reference, e.g. "2:255". */
    suspend fun fetchAyah(reference: String, translationEdition: String): Ayah {
        val editions = "quran-uthmani,$translationEdition"
        val url = "https://api.alquran.cloud/v1/ayah/$reference/editions/$editions"
        val data = ApiClient.getJson(url).getJSONArray("data")
        var arabic = ""
        var translation = ""
        var global = 0
        var inSurah = 0
        for (i in 0 until data.length()) {
            val edition = data.getJSONObject(i)
            val identifier = edition.optJSONObject("edition")?.optString("identifier") ?: ""
            if (identifier == "quran-uthmani") {
                arabic = edition.optString("text")
                global = edition.optInt("number")
                inSurah = edition.optInt("numberInSurah")
            } else if (identifier == translationEdition) {
                translation = edition.optString("text")
            }
        }
        return Ayah(global, inSurah, arabic, translation)
    }

    /** Editorial daily-ayah rotation (also drives the past-days archive). */
    val dailyRefs = listOf(
        "2:152", "2:186", "2:255", "3:139", "13:28", "14:7", "40:60",
        "55:13", "65:3", "94:5", "94:6", "112:1", "2:201", "3:8", "25:74"
    )

    fun dailyRef(daysAgo: Int = 0): String {
        val cal = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, -daysAgo) }
        val day = cal.get(Calendar.DAY_OF_YEAR)
        return dailyRefs[((day % dailyRefs.size) + dailyRefs.size) % dailyRefs.size]
    }

    /** Deterministic daily ayah (editorial set rotates by day-of-year). */
    suspend fun fetchDailyAyah(translationEdition: String): Pair<String, Ayah> {
        val ref = dailyRef()
        return ref to fetchAyah(ref, translationEdition)
    }

    data class SearchHit(val reference: String, val text: String, val surahName: String)

    suspend fun search(query: String): List<SearchHit> {
        val q = URLEncoder.encode(query.trim(), "UTF-8")
        val url = "https://api.alquran.cloud/v1/search/$q/all/en"
        val data = ApiClient.getJson(url).optJSONObject("data") ?: return emptyList()
        val matches = data.optJSONArray("matches") ?: return emptyList()
        return List(matches.length()) { i ->
            val m = matches.getJSONObject(i)
            val surah = m.optJSONObject("surah")
            SearchHit(
                reference = "${surah?.optInt("number")}:${m.optInt("numberInSurah")}",
                text = m.optString("text"),
                surahName = surah?.optString("englishName") ?: ""
            )
        }
    }
}

/** Zakat maths (working): 2.5% of zakatable wealth above nisab. */
object ZakatCalculator {
    const val RATE = 0.025
    const val GOLD_NISAB_GRAMS = 87.48
    const val SILVER_NISAB_GRAMS = 612.36

    fun nisab(goldPricePerGram: Double): Double = GOLD_NISAB_GRAMS * goldPricePerGram

    fun zakatDue(
        cash: Double, goldGrams: Double, silverGrams: Double, tradeGoods: Double,
        receivables: Double, debts: Double, goldPricePerGram: Double,
        silverPricePerGram: Double
    ): Double {
        val wealth = cash + goldGrams * goldPricePerGram + silverGrams * silverPricePerGram +
            tradeGoods + receivables - debts
        return if (wealth >= nisab(goldPricePerGram) && wealth > 0) wealth * RATE else 0.0
    }
}

/** Khatmah planner maths (working): pages-per-day with mercy catch-up. */
object KhatmahPlanner {
    const val TOTAL_PAGES = 604

    fun pagesPerDay(days: Int): Double = TOTAL_PAGES.toDouble() / days.coerceAtLeast(1)

    /** Remaining pages spread over remaining days; never punitive. */
    fun catchUpPagesPerDay(currentPage: Int, daysLeft: Int): Double {
        val remaining = (TOTAL_PAGES - currentPage + 1).coerceAtLeast(0)
        return remaining.toDouble() / daysLeft.coerceAtLeast(1)
    }
}
