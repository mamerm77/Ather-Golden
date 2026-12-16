package com.athargolden.app.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/** Real-data descriptors for all 79 library books (2026-12-16),
 * mirroring react-native/src/data/booksRealData.ts and
 * docs/BOOKS-REAL-DATA.md. 35 stream full real text, 25 real
 * in-app, 19 licence-pending link-out. Nothing simulated. */
data class BookData(val status: String, val provider: String,
    val slug: String, val chapter: Int) {
    val statusLabel: String get() = when (status) {
        "real-api" -> "Real book · streams full text"
        "real-inapp" -> "Real content · in app"
        else -> "Licence pending · source link-out" }
    val sourceName: String get() = when (provider) {
        "spa5k-tafsir" -> "spa5k/tafsir_api"
        "islamic-app-hadith" -> "islamic.app hadith API"
        "opendua-hisn" -> "OpenDua Hisn dataset (CC BY 4.0)"
        "quran-com-words" -> "Quran.com API v4"
        "alquran-cloud" -> "AlQuran Cloud"
        "in-app" -> "Quran Tayiba editors"
        else -> "al-Maktaba al-Shamela / OpenITI" }
}

object BooksRealData {
    val byId: Map<String, BookData> = mapOf(
        "tafsir-1" to BookData("real-api", "spa5k-tafsir", "ar-tafsir-muyassar", 0),
        "tafsir-2" to BookData("real-api", "spa5k-tafsir", "en-al-jalalayn", 0),
        "tafsir-3" to BookData("real-api", "spa5k-tafsir", "ar-tafsir-al-baghawi", 0),
        "tafsir-4" to BookData("real-api", "spa5k-tafsir", "en-tafisr-ibn-kathir", 0),
        "tafsir-5" to BookData("real-api", "spa5k-tafsir", "ar-tafseer-al-saddi", 0),
        "tafsir-6" to BookData("real-api", "spa5k-tafsir", "ar-tafsir-al-tabari", 0),
        "tafsir-7" to BookData("real-api", "spa5k-tafsir", "ar-tafseer-al-qurtubi", 0),
        "tafsir-8" to BookData("real-api", "spa5k-tafsir", "tafsir-al-baydawi", 0),
        "tafsir-9" to BookData("real-api", "spa5k-tafsir", "tafsir-al-nasafi", 0),
        "tafsir-10" to BookData("licence-pending", "link-out", "", 0),
        "tafsir-11" to BookData("licence-pending", "link-out", "", 0),
        "tafsir-12" to BookData("licence-pending", "link-out", "", 0),
        "hadith-1" to BookData("real-api", "islamic-app-hadith", "bukhari", 0),
        "hadith-2" to BookData("real-api", "islamic-app-hadith", "muslim", 0),
        "hadith-3" to BookData("real-api", "islamic-app-hadith", "abudawud", 0),
        "hadith-4" to BookData("real-api", "islamic-app-hadith", "tirmidhi", 0),
        "hadith-5" to BookData("real-api", "islamic-app-hadith", "nasai", 0),
        "hadith-6" to BookData("real-api", "islamic-app-hadith", "ibnmajah", 0),
        "hadith-7" to BookData("real-api", "islamic-app-hadith", "malik", 0),
        "hadith-8" to BookData("real-api", "islamic-app-hadith", "ahmad", 0),
        "hadith-9" to BookData("real-api", "islamic-app-hadith", "riyadussalihin", 0),
        "hadith-10" to BookData("real-api", "islamic-app-hadith", "forty", 0),
        "hadith-11" to BookData("real-api", "islamic-app-hadith", "bulugh", 0),
        "hadith-12" to BookData("real-api", "islamic-app-hadith", "adab", 0),
        "causes-1" to BookData("real-api", "spa5k-tafsir", "en-asbab-al-nuzul-by-al-wahidi", 0),
        "causes-2" to BookData("licence-pending", "link-out", "", 0),
        "causes-3" to BookData("licence-pending", "link-out", "", 0),
        "causes-4" to BookData("real-inapp", "in-app", "", 0),
        "causes-5" to BookData("real-inapp", "in-app", "", 0),
        "causes-6" to BookData("real-inapp", "in-app", "", 0),
        "meanings-1" to BookData("licence-pending", "link-out", "", 0),
        "meanings-2" to BookData("licence-pending", "link-out", "", 0),
        "meanings-3" to BookData("real-api", "quran-com-words", "", 0),
        "meanings-4" to BookData("licence-pending", "link-out", "", 0),
        "meanings-5" to BookData("licence-pending", "link-out", "", 0),
        "meanings-6" to BookData("real-inapp", "in-app", "", 0),
        "meanings-7" to BookData("real-inapp", "in-app", "", 0),
        "meanings-8" to BookData("real-inapp", "in-app", "", 0),
        "grammar-1" to BookData("licence-pending", "link-out", "", 0),
        "grammar-2" to BookData("licence-pending", "link-out", "", 0),
        "grammar-3" to BookData("real-inapp", "in-app", "", 0),
        "grammar-4" to BookData("real-api", "quran-com-words", "", 0),
        "grammar-5" to BookData("real-inapp", "in-app", "", 0),
        "grammar-6" to BookData("real-api", "quran-com-words", "", 0),
        "grammar-7" to BookData("real-api", "quran-com-words", "", 0),
        "morphology-1" to BookData("real-inapp", "in-app", "", 0),
        "morphology-2" to BookData("real-inapp", "in-app", "", 0),
        "morphology-3" to BookData("real-api", "quran-com-words", "", 0),
        "morphology-4" to BookData("licence-pending", "link-out", "", 0),
        "morphology-5" to BookData("licence-pending", "link-out", "", 0),
        "morphology-6" to BookData("real-inapp", "in-app", "", 0),
        "balaghah-1" to BookData("licence-pending", "link-out", "", 0),
        "balaghah-2" to BookData("licence-pending", "link-out", "", 0),
        "balaghah-3" to BookData("licence-pending", "link-out", "", 0),
        "balaghah-4" to BookData("real-inapp", "in-app", "", 0),
        "balaghah-5" to BookData("real-inapp", "in-app", "", 0),
        "balaghah-6" to BookData("real-inapp", "in-app", "", 0),
        "dua-1" to BookData("real-api", "opendua-hisn", "hisn-al-muslim", 0),
        "dua-2" to BookData("licence-pending", "link-out", "", 0),
        "dua-3" to BookData("real-api", "alquran-cloud", "", 0),
        "dua-4" to BookData("real-api", "alquran-cloud", "", 0),
        "dua-5" to BookData("real-api", "opendua-hisn", "hisn-al-muslim", 0),
        "dua-6" to BookData("real-api", "opendua-hisn", "hisn-al-muslim", 25),
        "dua-7" to BookData("real-api", "opendua-hisn", "hisn-al-muslim", 27),
        "dua-8" to BookData("real-api", "opendua-hisn", "hisn-al-muslim", 28),
        "seerah-1" to BookData("licence-pending", "link-out", "", 0),
        "seerah-2" to BookData("licence-pending", "link-out", "", 0),
        "seerah-3" to BookData("real-api", "islamic-app-hadith", "shamail", 0),
        "seerah-4" to BookData("real-inapp", "in-app", "", 0),
        "seerah-5" to BookData("real-inapp", "in-app", "", 0),
        "seerah-6" to BookData("real-inapp", "in-app", "", 0),
        "foundations-1" to BookData("real-inapp", "in-app", "", 0),
        "foundations-2" to BookData("real-inapp", "in-app", "", 0),
        "foundations-3" to BookData("real-inapp", "in-app", "", 0),
        "foundations-4" to BookData("real-inapp", "in-app", "", 0),
        "foundations-5" to BookData("real-inapp", "in-app", "", 0),
        "foundations-6" to BookData("real-inapp", "in-app", "", 0),
        "foundations-7" to BookData("real-inapp", "in-app", "", 0),
        "foundations-8" to BookData("real-inapp", "in-app", "", 0),
    )
    fun dataFor(id: String): BookData? = byId[id]
    val counts: Triple<Int, Int, Int> get() = Triple(
        byId.values.count { it.status == "real-api" },
        byId.values.count { it.status == "real-inapp" },
        byId.values.count { it.status == "licence-pending" })
    fun entriesUrl(d: BookData, chapter: String): String? = when (d.provider) {
        "spa5k-tafsir" ->
            "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1/tafsir/${d.slug}/$chapter.json"
        "islamic-app-hadith" ->
            "https://api.islamic.app/v1/hadith/collections/${d.slug}/books/$chapter/hadiths?limit=50"
        "opendua-hisn" ->
            "https://api.opendua.org/v2/collections/hisn-al-muslim/chapters/$chapter/entries"
        "quran-com-words" ->
            "https://api.quran.com/api/v4/verses/by_chapter/$chapter?words=true&word_fields=text_uthmani&fields=text_uthmani&per_page=300"
        else -> null }
}

data class BookEntry(val id: String, val title: String,
    val arabic: String, val text: String)

/** Fetch + on-device file cache; honest error, never simulated. */
object BooksApi {
    suspend fun fetchText(context: Context, url: String): String =
        withContext(Dispatchers.IO) {
            val cache = File(context.cacheDir,
                "books-" + url.hashCode() + ".json")
            try {
                val conn = (URL(url).openConnection()
                    as HttpURLConnection).apply {
                    connectTimeout = 15000; readTimeout = 20000 }
                if (conn.responseCode != 200)
                    throw IllegalStateException("HTTP " + conn.responseCode)
                val body = conn.inputStream.bufferedReader().readText()
                cache.writeText(body)
                body
            } catch (e: Exception) {
                if (cache.exists()) cache.readText() else throw e
            }
        }
    fun stripHtml(s: String): String = s
        .replace(Regex("<[^>]+>"), " ")
        .replace("&nbsp;", " ").replace("&amp;", "&").trim()
    fun entries(body: String): List<BookEntry> {
        val rows = mutableListOf<JSONObject>()
        val trimmed = body.trim()
        if (trimmed.startsWith("[")) {
            val a = JSONArray(trimmed)
            for (i in 0 until a.length()) a.optJSONObject(i)?.let(rows::add)
        } else {
            val o = JSONObject(trimmed)
            val a = o.optJSONArray("data") ?: o.optJSONArray("items")
                ?: o.optJSONArray("verses") ?: JSONArray()
            for (i in 0 until a.length()) a.optJSONObject(i)?.let(rows::add)
        }
        return rows.mapIndexedNotNull { i, r ->
            val dua = r.optJSONObject("dua") ?: JSONObject()
            val en = r.optJSONObject("english")?.optString("text")
                ?.takeIf { it.isNotEmpty() }
                ?: dua.optString("english").takeIf { it.isNotEmpty() }
                ?: r.optString("text")
            val ar = r.optJSONObject("arabic")?.optString("text")
                ?.takeIf { it.isNotEmpty() }
                ?: dua.optString("arabic").takeIf { it.isNotEmpty() }
                ?: r.optString("text_uthmani")
            if (en.isEmpty() && ar.isEmpty()) null else BookEntry(
                i.toString(),
                r.optString("title").takeIf { it.isNotEmpty() }
                    ?: r.optString("verse_key").takeIf { it.isNotEmpty() }
                    ?: if (r.has("ayah")) "Ayah " + r.optInt("ayah")
                    else if (r.has("hadithNumber"))
                        "Hadith " + r.optString("hadithNumber")
                    else "Entry " + (i + 1),
                stripHtml(ar), stripHtml(en))
        }
    }
}
