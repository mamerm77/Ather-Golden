package com.athargolden.app.screens

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.ParcelFileDescriptor
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.ChipRow
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.WhiteCard
import java.io.File
import java.net.URL
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** Way2Quran downloadable Mushaf catalogue (51 PDFs). Source:
 * way2quran.com/en/download-mushaf — download from source, never
 * rehosted. Sizes HEAD-verified 2026-12-16. */
data class W2QMushaf(val id: String, val title: String,
    val arabic: String, val category: String,
    val bytes: Long, val url: String) {
    val sizeLabel: String get() = if (bytes >= 1_000_000_000L)
        "%.2f GB".format(bytes / 1e9)
        else "${Math.round(bytes / 1048576.0)} MB"
}

object Way2QuranCatalogue {
    const val SOURCE = "https://way2quran.com/en/download-mushaf"
    val all: List<W2QMushaf> = listOf(
        W2QMushaf("w2q-madina-mushaf", "Madina Mushaf", "مصحف المدينة المنورة", "mushaf", 134126939L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9.pdf"),
        W2QMushaf("w2q-tajweed-quran", "Tajweed Quran", "مصحف التجويد", "mushaf", 201651504L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%A7%D9%84%D8%AA%D8%AC%D9%88%D9%8A%D8%AF.pdf"),
        W2QMushaf("w2q-qatar-mushaf", "Qatar Mushaf", "مصحف دولة قطر", "mushaf", 251441752L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%AF%D9%88%D9%84%D8%A9-%D9%82%D8%B7%D8%B1.pdf"),
        W2QMushaf("w2q-kuwait-mushaf", "Kuwait Mushaf", "مصحف دولة الكويت", "mushaf", 399401194L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%AF%D9%88%D9%84%D8%A9-%D8%A7%D9%84%D9%83%D9%88%D9%8A%D8%AA.pdf"),
        W2QMushaf("w2q-holy-quran-warsh-an-nafi-azraq-path", "Holy Quran — Warsh an Nafi (Azraq path)", "", "qiraat", 234021291L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D9%88%D8%B1%D8%B4-%D8%B9%D9%86-%D9%86%D8%A7%D9%81%D8%B9.pdf"),
        W2QMushaf("w2q-holy-quran-shu-bah-an-asim", "Holy Quran — Shu'bah an Asim", "", "qiraat", 162525663L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%B4%D8%B9%D8%A8%D8%A9-%D8%B9%D9%86-%D8%B9%D8%A7%D8%B5%D9%85.pdf"),
        W2QMushaf("w2q-juz-tabarak", "Juz' Tabarak", "جزء تبارك", "mushaf", 14190666L, "https://media.way2quran.com/quran-pdf/%D8%AC%D8%B2%D8%A1-%D8%AA%D8%A8%D8%A7%D8%B1%D9%83.pdf"),
        W2QMushaf("w2q-holy-quran-qalun-an-nafi-tajweed-edition", "Holy Quran — Qalun an Nafi (tajweed edition)", "", "qiraat", 142067952L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D9%82%D8%A7%D9%84%D9%88%D9%86-%D8%B9%D9%86-%D9%86%D8%A7%D9%81%D8%B9.pdf"),
        W2QMushaf("w2q-holy-quran-al-susi-an-abi-amr", "Holy Quran — al-Susi an Abi Amr", "", "qiraat", 212834876L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%A7%D9%84%D8%B3%D9%88%D8%B3%D9%8A-%D8%B9%D9%86-%D8%A3%D8%A8%D9%8A-%D8%B9%D9%85%D8%B1%D9%88.pdf"),
        W2QMushaf("w2q-shamarly-mushaf", "Shamarly Mushaf", "مصحف الشمرلي", "mushaf", 97351067L, "https://media.way2quran.com/mushaf/pdf/shamarly-mushaf.pdf"),
        W2QMushaf("w2q-quran-in-indonesian-bahasa-indonesia", "Quran in Indonesian (Bahasa Indonesia)", "", "translation", 584354142L, "https://media.way2quran.com/quran-pdf/indonesian.pdf"),
        W2QMushaf("w2q-quran-in-english-english", "Quran in English (English)", "", "translation", 2668146L, "https://media.way2quran.com/quran-pdf/english.pdf"),
        W2QMushaf("w2q-juz-qad-samia", "Juz' Qad Samia", "جزء قد سمع", "mushaf", 12807428L, "https://media.way2quran.com/quran-pdf/%D8%AC%D8%B2%D8%A1-%D9%82%D8%AF-%D8%B3%D9%85%D8%B9.pdf"),
        W2QMushaf("w2q-holy-quran-al-bazzi-an-ibn-kathir", "Holy Quran — al-Bazzi an Ibn Kathir", "", "qiraat", 100324844L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%A7%D9%84%D8%A8%D8%B2%D9%8A-%D8%B9%D9%86-%D8%A7%D8%A8%D9%86-%D9%83%D8%AB%D9%8A%D8%B1.pdf"),
        W2QMushaf("w2q-quran-in-urdu", "Quran in Urdu (اردو)", "", "translation", 370047012L, "https://media.way2quran.com/quran-pdf/urdu.pdf"),
        W2QMushaf("w2q-holy-quran-al-duri-an-al-kisai", "Holy Quran — al-Duri an al-Kisai", "", "qiraat", 2998786L, "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81%20-%D8%A7%D9%84%D8%AF%D9%88%D8%B1%D9%8A-%D8%B9%D9%86-%D8%A7%D9%84%D9%83%D8%B3%D8%A7%D8%A6%D9%8A.pdf"),
        W2QMushaf("w2q-quran-in-malay-bahasa-melayu", "Quran in Malay (Bahasa Melayu)", "", "translation", 235316782L, "https://media.way2quran.com/quran-pdf/malay.pdf"),
        W2QMushaf("w2q-holy-quran-hafs-an-asim", "Holy Quran — Hafs an Asim", "", "qiraat", 100958248L, "https://media.way2quran.com/mushaf/pdf/hafs-standalone.pdf"),
        W2QMushaf("w2q-holy-quran-khalaf-khallad-an-hamzah", "Holy Quran — Khalaf & Khallad an Hamzah", "", "qiraat", 217925082L, "https://media.way2quran.com/mushaf/pdf/hamzah-combined.pdf"),
        W2QMushaf("w2q-quran-in-turkish-t-rk-e", "Quran in Turkish (Türkçe)", "", "translation", 186510049L, "https://media.way2quran.com/quran-pdf/turkish.pdf"),
        W2QMushaf("w2q-holy-quran-10-qiraat-karim-rajih-margin-format", "Holy Quran — 10 Qiraat (Karim Rajih, margin format)", "", "qiraat", 60500201L, "https://media.way2quran.com/mushaf/pdf/ten-in-one-rajih.pdf"),
        W2QMushaf("w2q-quran-in-bengali", "Quran in Bengali (বাংলা)", "", "translation", 333220943L, "https://media.way2quran.com/quran-pdf/bengali.pdf"),
        W2QMushaf("w2q-quran-in-french-fran-ais", "Quran in French (Français)", "", "translation", 32743611L, "https://media.way2quran.com/quran-pdf/france.pdf"),
        W2QMushaf("w2q-holy-quran-al-bazzi-qunbul-an-ibn-kathir", "Holy Quran — al-Bazzi & Qunbul an Ibn Kathir", "", "qiraat", 393949787L, "https://media.way2quran.com/mushaf/pdf/ibn-kathir-combined.pdf"),
        W2QMushaf("w2q-quran-in-persian", "Quran in Persian (فارسی)", "", "translation", 313305486L, "https://media.way2quran.com/quran-pdf/persian.pdf"),
        W2QMushaf("w2q-holy-quran-warsh-an-nafi", "Holy Quran — Warsh an Nafi", "", "qiraat", 152309873L, "https://media.way2quran.com/mushaf/pdf/warsh-standalone.pdf"),
        W2QMushaf("w2q-holy-quran-qalun-an-nafi", "Holy Quran — Qalun an Nafi", "", "qiraat", 48453607L, "https://media.way2quran.com/mushaf/pdf/qalun-standalone.pdf"),
        W2QMushaf("w2q-holy-quran-10-qiraat-dar-al-sahaba", "Holy Quran — 10 Qiraat (Dar al-Sahaba)", "", "qiraat", 59411181L, "https://media.way2quran.com/mushaf/pdf/ten-in-one-sharaf.pdf"),
        W2QMushaf("w2q-quran-in-russian", "Quran in Russian (Русский)", "", "translation", 23092535L, "https://media.way2quran.com/quran-pdf/russia.pdf"),
        W2QMushaf("w2q-quran-in-hindi", "Quran in Hindi (हिन्दी)", "", "translation", 230163247L, "https://media.way2quran.com/quran-pdf/hindi.pdf"),
        W2QMushaf("w2q-quran-in-sawahili-kiswahili", "Quran in Sawahili (Kiswahili)", "", "translation", 24865904L, "https://media.way2quran.com/quran-pdf/sawahili.pdf"),
        W2QMushaf("w2q-holy-quran-abu-al-harith-al-duri-an-al-kisai", "Holy Quran — Abu al-Harith & al-Duri an al-Kisai", "", "qiraat", 87987071L, "https://media.way2quran.com/mushaf/pdf/kisai-combined.pdf"),
        W2QMushaf("w2q-holy-quran-ibn-wardan-ibn-jammaz-an-abi-jafar", "Holy Quran — Ibn Wardan & Ibn Jammaz an Abi Jafar", "", "qiraat", 91175019L, "https://media.way2quran.com/mushaf/pdf/abu-jafar-combined.pdf"),
        W2QMushaf("w2q-holy-quran-hisham-ibn-dhakwan-an-ibn-amir", "Holy Quran — Hisham & Ibn Dhakwan an Ibn Amir", "", "qiraat", 85630705L, "https://media.way2quran.com/mushaf/pdf/ibn-amir-combined.pdf"),
        W2QMushaf("w2q-quran-in-chinese", "Quran in Chinese (中文)", "", "translation", 14676312L, "https://media.way2quran.com/quran-pdf/chinese.pdf"),
        W2QMushaf("w2q-holy-quran-ishaq-idris-an-khalaf-al-ashir", "Holy Quran — Ishaq & Idris an Khalaf al-Ashir", "", "qiraat", 197422266L, "https://media.way2quran.com/mushaf/pdf/khalaf-ashir-combined.pdf"),
        W2QMushaf("w2q-holy-quran-ruwais-rawh-an-yaqub", "Holy Quran — Ruwais & Rawh an Yaqub", "", "qiraat", 93857885L, "https://media.way2quran.com/mushaf/pdf/yaqub-combined.pdf"),
        W2QMushaf("w2q-quran-in-german-deutsch", "Quran in German (Deutsch)", "", "translation", 444453501L, "https://media.way2quran.com/quran-pdf/german.pdf"),
        W2QMushaf("w2q-quran-in-mandariya-mandinka", "Quran in Mandariya (Mandinka)", "", "translation", 340894460L, "https://media.way2quran.com/quran-pdf/mandariya.pdf"),
        W2QMushaf("w2q-quran-in-korean", "Quran in Korean (한국어)", "", "translation", 28734980L, "https://media.way2quran.com/quran-pdf/korean.pdf"),
        W2QMushaf("w2q-quran-in-amharic", "Quran in Amharic (አማርኛ)", "", "translation", 14789382L, "https://media.way2quran.com/quran-pdf/amharic.pdf"),
        W2QMushaf("w2q-quran-in-spanish-espa-ol", "Quran in Spanish (Español)", "", "translation", 27584982L, "https://media.way2quran.com/quran-pdf/spain.pdf"),
        W2QMushaf("w2q-quran-in-japanese", "Quran in Japanese (日本語)", "", "translation", 695010472L, "https://media.way2quran.com/quran-pdf/japanese.pdf"),
        W2QMushaf("w2q-quran-in-filipino-filipino", "Quran in Filipino (Filipino)", "", "translation", 62699824L, "https://media.way2quran.com/quran-pdf/philipino.pdf"),
        W2QMushaf("w2q-quran-in-thai", "Quran in Thai (ไทย)", "", "translation", 324638233L, "https://media.way2quran.com/quran-pdf/thai.pdf"),
        W2QMushaf("w2q-quran-in-folani-fulfulde", "Quran in Folani (Fulfulde)", "", "translation", 321075428L, "https://media.way2quran.com/quran-pdf/folani.pdf"),
        W2QMushaf("w2q-quran-in-swedish-svenska", "Quran in Swedish (Svenska)", "", "translation", 23800085L, "https://media.way2quran.com/quran-pdf/swedish.pdf"),
        W2QMushaf("w2q-quran-in-vietnamese-ti-ng-vi-t", "Quran in Vietnamese (Tiếng Việt)", "", "translation", 369036640L, "https://media.way2quran.com/quran-pdf/vietnamese.pdf"),
        W2QMushaf("w2q-quran-in-italian-italiano", "Quran in Italian (Italiano)", "", "translation", 18556454L, "https://media.way2quran.com/quran-pdf/italy.pdf"),
        W2QMushaf("w2q-quran-in-portuguese-portugu-s", "Quran in Portuguese (Português)", "", "translation", 20688783L, "https://media.way2quran.com/quran-pdf/portugal.pdf"),
        W2QMushaf("w2q-quran-in-nepali", "Quran in Nepali (नेपाली)", "", "translation", 141791293L, "https://media.way2quran.com/quran-pdf/nepali.pdf"),
    )
}
/**
 * Downloadable Mushaf copies — Way2Quran catalogue (51 PDFs).
 * Downloads stream from media.way2quran.com (source) with real
 * progress and cache in app files for offline PdfRenderer reading;
 * nothing is rehosted.
 */
@Composable
fun MushafDownloadsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var query by remember { mutableStateOf("") }
    var cat by remember { mutableStateOf("All 51") }
    var error by remember { mutableStateOf("") }
    var refresh by remember { mutableIntStateOf(0) }
    var reading by remember { mutableStateOf<W2QMushaf?>(null) }
    val progress = remember { mutableStateMapOf<String, Float>() }
    val dir = remember {
        File(context.filesDir, "MushafPDFs").apply { mkdirs() }
    }
    fun fileOf(m: W2QMushaf) = File(dir, m.id + ".pdf")
    val catId = when (cat) {
        "Mushafs · 7" -> "mushaf"
        "Qira'at · 18" -> "qiraat"
        "Translations · 26" -> "translation"
        else -> "all"
    }
    val list = Way2QuranCatalogue.all.filter {
        (catId == "all" || it.category == catId) &&
            (query.isBlank() || it.title.contains(query, true) ||
                it.arabic.contains(query))
    }

    val current = reading
    if (current != null) {
        W2QReader(current, fileOf(current)) { reading = null }
        return
    }
    ScreenColumn {
        GoldenTitle("Download Mushaf")
        Text("مصحف المدينة · مصحف التجويد — 51 printed copies via Way2Quran",
            color = t.muted)
        WhiteCard {
            Text("7 Mushafs · 18 Qira'at · 26 translations",
                color = t.text, fontWeight = FontWeight.Bold)
            Text("Files download directly from Way2Quran (source) and " +
                "cache on this device for offline reading. Most prints " +
                "are 50–400 MB — use Wi-Fi. Printed PDF: no ayah tap layer.",
                color = t.muted)
        }
        OutlinedTextField(query, { query = it },
            label = { Text("Search Madina, Tajweed, Warsh, Urdu…") },
            modifier = Modifier.fillMaxWidth())
        ChipRow(listOf("All 51", "Mushafs · 7", "Qira'at · 18",
            "Translations · 26"), cat) { cat = it }
        if (error.isNotBlank()) Text(error, color = t.muted)
        Text("${list.size} copies", color = t.muted)
        list.forEach { m ->
            val cached = remember(refresh, m.id) { fileOf(m).exists() }
            WhiteCard {
                Text(m.title, color = t.text, fontWeight = FontWeight.Bold,
                    fontSize = 17.sp)
                if (m.arabic.isNotBlank())
                    Text(m.arabic, color = t.primary, fontSize = 18.sp)
                Text("${when (m.category) {
                    "mushaf" -> "Mushaf print"
                    "qiraat" -> "Qira'at"
                    else -> "Translation" }} · PDF · ${m.sizeLabel}" +
                    if (cached) " · ✓ offline" else "", color = t.muted)
                progress[m.id]?.let { p ->
                    LinearProgressIndicator(progress = { p },
                        modifier = Modifier.fillMaxWidth())
                    Text("Downloading… ${(p * 100).toInt()}%", color = t.muted)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (cached) {
                        BrownPill("Read offline") { reading = m }
                        OutlinePill("Delete") {
                            fileOf(m).delete(); refresh++
                        }
                    } else {
                        BrownPill("↓ Download") {
                            if (progress[m.id] == null) {
                                progress[m.id] = 0f
                                scope.launch {
                                    try {
                                        withContext(Dispatchers.IO) {
                                            val conn = URL(m.url)
                                                .openConnection()
                                            val total = conn.contentLengthLong
                                            conn.getInputStream().use { input ->
                                                fileOf(m).outputStream()
                                                    .use { out ->
                                                        val buf = ByteArray(65536)
                                                        var done = 0L
                                                        while (true) {
                                                            val n = input.read(buf)
                                                            if (n < 0) break
                                                            out.write(buf, 0, n)
                                                            done += n
                                                            if (total > 0) {
                                                                val f = done.toFloat() / total
                                                                withContext(Dispatchers.Main) {
                                                                    progress[m.id] = f
                                                                }
                                                            }
                                                        }
                                                    }
                                            }
                                        }
                                    } catch (e: Exception) {
                                        error = "Download failed: ${e.message}"
                                        fileOf(m).delete()
                                    }
                                    progress.remove(m.id); refresh++
                                }
                            }
                        }
                        OutlinePill("Open PDF") {
                            context.startActivity(Intent(Intent.ACTION_VIEW,
                                Uri.parse(m.url)))
                        }
                    }
                }
            }
        }
        Text("Catalogue via way2quran.com/en/download-mushaf — " +
            "redistribution gated in the rights register; the app " +
            "downloads from the source and does not rehost these PDFs.",
            color = t.muted)
    }
}

/** Offline PDF page reader (PdfRenderer), prev/next page flip. */
@Composable
private fun W2QReader(m: W2QMushaf, file: File, onClose: () -> Unit) {
    val t = LocalTokens.current
    var page by remember { mutableIntStateOf(0) }
    var count by remember { mutableIntStateOf(0) }
    var bitmap by remember { mutableStateOf<Bitmap?>(null) }
    LaunchedEffect(page) {
        withContext(Dispatchers.IO) {
            val fd = ParcelFileDescriptor.open(file,
                ParcelFileDescriptor.MODE_READ_ONLY)
            val renderer = PdfRenderer(fd)
            count = renderer.pageCount
            val p = renderer.openPage(page.coerceIn(0, count - 1))
            val bmp = Bitmap.createBitmap(p.width * 2, p.height * 2,
                Bitmap.Config.ARGB_8888)
            bmp.eraseColor(android.graphics.Color.WHITE)
            p.render(bmp, null, null,
                PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
            p.close(); renderer.close(); fd.close()
            bitmap = bmp
        }
    }
    ScreenColumn {
        GoldenTitle(m.title)
        Text("Page ${page + 1} of $count · offline · Way2Quran source",
            color = t.muted)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinePill("‹ Catalogue") { onClose() }
            OutlinePill("‹ Prev") { if (page > 0) page-- }
            OutlinePill("Next ›") { if (page < count - 1) page++ }
        }
        bitmap?.let {
            Image(it.asImageBitmap(), contentDescription = m.title,
                modifier = Modifier.fillMaxWidth().height(640.dp))
        }
    }
}
