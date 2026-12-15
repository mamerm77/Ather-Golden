package com.athargolden.app.screens

import android.content.Intent
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.data.FeaturePlacement
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.model.Bookmark
import com.athargolden.app.service.PrayerService
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.BadgePill
import com.athargolden.app.ui.BookCoverArt
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.ChipRow
import com.athargolden.app.ui.ChromePill
import com.athargolden.app.ui.GoldenRow
import com.athargolden.app.ui.GoldenSection
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.IconDisc
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.ProgressRing
import com.athargolden.app.ui.QuranCoverArt
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SurahHeaderBand
import com.athargolden.app.ui.Tab
import com.athargolden.app.ui.ToggleRow
import com.athargolden.app.ui.WhiteCard
import kotlinx.coroutines.launch
import java.util.Calendar
import kotlin.math.cos
import kotlin.math.sin

/**
 * Golden flow screens from Mohammed's screen recording, rebuilt with
 * original artwork/content: layout, flow and behaviour duplicated,
 * never assets, text or branding. ATHAR extras sit inside Tools and
 * Books (see MoreTools / library categories) without breaking the
 * five-tab Golden shell. Prior audit fixes are preserved: place-
 * timezone prayer logic with Sunrise as boundary (Models.kt), honest
 * loading/error states, cream for scripture only, real wird progress.
 */

/** Madani Mushaf start page of each juz' (1..30). */
val JUZ_START_PAGES = listOf(
    1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282,
    302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582
)

private fun shareText(context: android.content.Context, text: String) {
    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"; putExtra(Intent.EXTRA_TEXT, text)
    }
    context.startActivity(Intent.createChooser(intent, "Share"))
}

// ---------------------------------------------------------------- Quran tab

/** Quran root: original navy/gold cover, Current badge, continue/start. */
@Composable
fun GoldenQuranScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val surah = SurahCatalog.all.firstOrNull { it.number == store.lastSurah }
    val page = store.mushafPositions[store.selectedEditionId] ?: (surah?.startPage ?: 1)
    val edition = ContentData.mushafEditions.firstOrNull { it.id == store.selectedEditionId }
    ScreenColumn {
        GoldenTitle("Quran")
        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.TopEnd) {
            QuranCoverArt(
                Modifier.fillMaxWidth(0.82f).aspectRatio(0.72f)
                    .clickable(role = Role.Button) { nav.openPage(page, store.selectedEditionId) }
                    .semantics { contentDescription = "Open current Quran copy" }
            )
            Box(Modifier.padding(top = 14.dp, end = 22.dp)) { BadgePill("Current") }
        }
        Text(
            "${edition?.name ?: "Hafs — Madani Mushaf"} · Page $page of 604",
            color = t.muted, textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )
        BrownPill(
            "Continue reading · ${surah?.englishName ?: "Al-Faatiha"} ${store.lastSurah}:${store.lastAyah}",
            Modifier.fillMaxWidth()
        ) { nav.openReader(store.lastSurah, store.selectedEditionId, store.lastAyah) }
        OutlinePill("Start Al-Fatihah") { nav.openReader(1, store.selectedEditionId, 1) }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
            Text("Contents", color = t.primary, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clickable(role = Role.Button) { nav.go("surahIndex") }.padding(8.dp))
            Text("Bookmarks", color = t.primary, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clickable(role = Role.Button) { nav.go("bookmarks") }.padding(8.dp))
            Text("Khatmah", color = t.primary, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clickable(role = Role.Button) { nav.go("khatmah") }.padding(8.dp))
            Text("Study reader", color = t.primary, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clickable(role = Role.Button) { nav.go("studyReader") }.padding(8.dp))
        }
        WhiteCard(onClick = { nav.goIn(Tab.BOOKS, "addCopy") }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconDisc("+")
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text("Add new Quran Copy", color = t.text,
                        fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                    Text("Another print, riwayah or large-print copy",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium)
                }
                Text("›", color = t.muted, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

/**
 * Mushaf page: cream scripture page, swipe between pages, top pills
 * (bookmark · Juz' · grid · surah name), ornate surah header band,
 * bottom page/hizb pill. Live Uthmani text; honest loading/error.
 */
@Composable
fun GoldenMushafScreen(
    store: AppStore, nav: Navigator, startPage: Int, editionId: String
) {
    val t = LocalTokens.current
    val pager = rememberPagerState(initialPage = (startPage - 1).coerceIn(0, 603)) { 604 }
    val scope = rememberCoroutineScope()
    var chrome by remember { mutableStateOf(true) }
    val cache = remember { mutableStateMapOf<Int, QuranService.MushafPageData>() }
    var error by remember { mutableStateOf<String?>(null) }
    var reload by remember { mutableIntStateOf(0) }
    val page = pager.currentPage + 1
    val data = cache[page]

    LaunchedEffect(page, reload) {
        if (cache[page] == null) {
            error = null
            runCatching { QuranService.fetchPage(page) }
                .onSuccess { cache[page] = it; store.setMushafPosition(editionId, page) }
                .onFailure { error = it.message ?: "Network error" }
        } else store.setMushafPosition(editionId, page)
    }

    Box(Modifier.fillMaxSize().background(t.page)) {
        HorizontalPager(state = pager, modifier = Modifier.fillMaxSize()) { index ->
            val p = index + 1
            val d = cache[p]
            Box(
                Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 64.dp)
                    .clip(RoundedCornerShape(18.dp)).background(t.mushafPage)
                    .border(1.5.dp, t.gold, RoundedCornerShape(18.dp))
                    .clickable(role = Role.Button) { chrome = !chrome }
                    .padding(horizontal = 20.dp, vertical = 16.dp)
            ) {
                Column(
                    Modifier.fillMaxSize().verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    when {
                        d != null -> {
                            val startsSurah = d.ayahs.firstOrNull()?.numberInSurah == 1
                            if (startsSurah || p == 1)
                                SurahHeaderBand(d.surahArabic, d.surahEnglish)
                            if (d.surahNumber != 9 && d.ayahs.firstOrNull()?.numberInSurah == 1)
                                Text("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
                                    color = t.mushafText, fontSize = 24.sp,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.fillMaxWidth())
                            Text(
                                d.ayahs.joinToString(" ") { "${it.arabic} ۝${it.numberInSurah}" },
                                color = t.mushafText, fontSize = store.arabicFontSize.sp,
                                lineHeight = (store.arabicFontSize * 2.1f).sp,
                                textAlign = TextAlign.End, modifier = Modifier.fillMaxWidth()
                            )
                        }
                        p == page && error != null -> Column(
                            Modifier.fillMaxWidth().padding(top = 60.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text("Could not load page $p", color = t.mushafText,
                                fontWeight = FontWeight.Bold, fontSize = 18.sp)
                            Text("Check connection — scripture is never fabricated offline.",
                                color = t.muted, textAlign = TextAlign.Center)
                            BrownPill("Retry") { reload++ }
                        }
                        else -> Text("Loading page $p…", color = t.muted,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.fillMaxWidth().padding(top = 60.dp))
                    }
                }
            }
        }

        if (chrome) {
            Row(
                Modifier.fillMaxWidth().align(Alignment.TopCenter)
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                val first = data?.ayahs?.firstOrNull()
                val marked = data != null && first != null &&
                    store.isBookmarked(data.surahNumber, first.numberInSurah)
                ChromePill(if (marked) "🔖" else "☆", "Bookmark this page") {
                    if (data != null && first != null)
                        store.toggleBookmark(Bookmark(data.surahNumber, first.numberInSurah, editionId))
                }
                ChromePill("Juz' ${data?.juz ?: "–"}", "Juz") { nav.go("surahIndex") }
                ChromePill("▦", "Contents grid") { nav.go("surahIndex") }
                ChromePill(data?.surahEnglish ?: "Quran", "Surah") { nav.go("studyReader") }
            }
            Row(
                Modifier.align(Alignment.BottomCenter).padding(bottom = 18.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                ChromePill("‹ Prev", "Previous page") {
                    scope.launch { pager.animateScrollToPage((page - 2).coerceAtLeast(0)) }
                }
                ChromePill(
                    "Page $page · Hizb ${((data?.hizbQuarter ?: 1) + 3) / 4}",
                    "Page and hizb"
                ) { nav.openSearch(page.toString()) }
                ChromePill("Next ›", "Next page") {
                    scope.launch { pager.animateScrollToPage(page.coerceAtMost(603)) }
                }
            }
            Box(Modifier.align(Alignment.TopStart).padding(top = 56.dp, start = 12.dp)) {
                ChromePill("‹", "Back") { nav.back() }
            }
        }
    }
}

// ---------------------------------------------------------------- Search

/** Golden search: Page/Surah/Reciter, chips, books, juz, suggestions. */
@Composable
fun GoldenSearchScreen(store: AppStore, nav: Navigator, initialQuery: String = "") {
    val t = LocalTokens.current
    var query by remember { mutableStateOf(initialQuery) }
    var mode by remember { mutableStateOf("Surah") }
    var chip by remember { mutableStateOf("All") }
    val q = query.trim().lowercase()
    ScreenColumn {
        GoldenTitle("Search")
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            placeholder = { Text("Search page, surah or reciter") },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(50)
        )
        ChipRow(listOf("Page", "Surah", "Reciter"), mode) { mode = it }
        ChipRow(listOf("All", "Surah", "Quran Text", "Arabic Topics"), chip) { chip = it }

        if (mode == "Page") {
            val p = query.trim().toIntOrNull()
            WhiteCard {
                Text("Go to page", color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                Text("Type a Madani Mushaf page number, 1–604.", color = t.muted)
                BrownPill(if (p != null) "Open page ${p.coerceIn(1, 604)}" else "Open page 1",
                    Modifier.fillMaxWidth()) { nav.openPage(p ?: 1, store.selectedEditionId) }
            }
        }
        if (mode == "Reciter" || chip == "All") {
            GoldenSection("Reciters")
            ContentData.recitersSample
                .filter { q.isEmpty() || it.first.lowercase().contains(q) }
                .take(if (mode == "Reciter") 6 else 3)
                .forEach { (name, id) ->
                    GoldenRow("♪", name,
                        if (store.reciterEdition == id) "Current reciter" else "Tap to use for audio") {
                        store.setReciter(id); nav.goIn(Tab.AUDIO, "audioList")
                    }
                }
        }
        if (chip == "All" || chip == "Surah") {
            GoldenSection("Books")
            Row(Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                listOf(
                    "Quran Prints" to Color(0xFF14264A), "Tafsir" to Color(0xFF5B3A12),
                    "Translations" to Color(0xFF274E3D), "Hadith" to Color(0xFF4A2C5A)
                ).forEach { (name, hue) ->
                    BookCoverArt(name, hue,
                        Modifier.width(104.dp).height(140.dp)
                            .clickable(role = Role.Button) {
                                store.setChoice("bookCategory", name); nav.goIn(Tab.BOOKS, "bookCategory")
                            })
                }
            }
            GoldenSection("Juz'")
            LazyVerticalGrid(
                columns = GridCells.Fixed(6),
                modifier = Modifier.height(150.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items((1..30).toList()) { juz ->
                    Box(
                        Modifier.clip(RoundedCornerShape(50)).background(t.card)
                            .border(1.dp, t.border, RoundedCornerShape(50))
                            .clickable(role = Role.Button) {
                                nav.openPage(JUZ_START_PAGES[juz - 1], store.selectedEditionId)
                            }.padding(vertical = 8.dp),
                        contentAlignment = Alignment.Center
                    ) { Text("$juz", color = t.primary, fontWeight = FontWeight.Bold) }
                }
            }
        }
        GoldenSection("Suggestions")
        WhiteCard(onClick = { nav.openReader(2, store.selectedEditionId, 255) }) {
            Text("Ayat Al-Kursi", color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
            Text("ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ",
                color = t.mushafText, fontSize = 22.sp, textAlign = TextAlign.End,
                modifier = Modifier.fillMaxWidth())
            Text("Al-Baqara 2:255 · open in Mushaf", color = t.muted)
        }
        val suggestions = SurahCatalog.all.filter {
            q.isEmpty() || it.englishName.lowercase().contains(q) ||
                it.arabicName.contains(query.trim()) || it.number.toString() == q
        }.let { if (q.isEmpty()) it.filter { s -> s.number in listOf(1, 2, 18, 36, 55, 67, 112) } else it.take(12) }
        suggestions.forEach { s ->
            WhiteCard(onClick = { nav.openReader(s.number, store.selectedEditionId, 1) }) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconDisc("${s.number}")
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(s.englishName, color = t.text, fontWeight = FontWeight.Bold)
                        Text("${s.ayahCount} ayahs · page ${s.startPage} · Juz' ${s.startJuz}",
                            color = t.muted)
                    }
                    Text(s.arabicName, color = t.primary, fontSize = 22.sp,
                        fontWeight = FontWeight.Bold)
                }
            }
        }
        if (q.isNotEmpty()) {
            val features = FeaturePlacement.searchProduction(query)
            if (features.isNotEmpty()) {
                GoldenSection("From ATHAR")
                features.take(8).forEach { placed ->
                    GoldenRow("✦", placed.feature.name, placed.home.label) {
                        nav.openFeature(placed)
                    }
                }
            }
        }
    }
}

// ---------------------------------------------------------------- Tools tab

/** Tools: Today's Worship, Hijri/prayer strip, Qibla, stats, explore. */
@Composable
fun GoldenToolsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var prayerLine by remember { mutableStateOf("Loading prayer times…") }
    var hijriLine by remember { mutableStateOf("") }
    LaunchedEffect(store.cityName, store.methodId) {
        runCatching {
            PrayerService.fetchDay(store.latitude, store.longitude, store.methodId,
                store.asrHanafi, store.hijriAdjust)
        }.onSuccess { day ->
            // Audit fix: next prayer in the place timezone; Sunrise is a
            // boundary, never "next". Saved/loading states stay honest.
            val next = day.nextPrayer()
            prayerLine = if (next != null)
                "Next: ${next.first} ${day.timings[next.first] ?: ""} · ${store.cityName}"
            else "${store.cityName} · prayer times saved"
            hijriLine = listOf(day.hijriDay, day.hijriMonth, day.hijriYear)
                .filter { it.isNotBlank() }.joinToString(" ")
                .ifBlank { day.gregorianReadable }
        }.onFailure {
            prayerLine = "${store.cityName} · times unavailable offline"
        }
    }
    val todayKey = remember {
        val c = Calendar.getInstance(java.util.TimeZone.getTimeZone("Asia/Dubai"))
        "${c.get(Calendar.YEAR)}-${c.get(Calendar.DAY_OF_YEAR)}"
    }
    val wirdDone = store.wirdDoneDate == todayKey
    ScreenColumn {
        GoldenTitle("Tools")
        GoldenSection("Today's Worship")
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Box(Modifier.weight(1f)) {
                WhiteCard(onClick = { nav.go("athkar") }) {
                    IconDisc("◉")
                    Text("Athkar", color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                    Text("Morning, evening & more", color = t.muted)
                }
            }
            Box(Modifier.weight(1f)) {
                WhiteCard(onClick = { nav.go("khatmah") }) {
                    IconDisc("۞")
                    Text("Khatmah", color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                    Text(
                        if (wirdDone) "Today's wird complete ✓"
                        else "Page ${store.khatmahPage} of 604 · ${store.khatmahDays}-day plan",
                        color = t.muted)
                    LinearProgressIndicator(
                        progress = { store.khatmahPage / 604f },
                        color = t.primary, trackColor = t.border,
                        modifier = Modifier.fillMaxWidth().height(6.dp)
                            .clip(RoundedCornerShape(50)))
                }
            }
        }
        WhiteCard(onClick = { nav.go("prayerHome") }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconDisc("☾")
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(if (hijriLine.isBlank()) "Prayer times" else hijriLine,
                        color = t.text, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    Text(prayerLine, color = t.muted)
                }
                Text("›", color = t.muted, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }
        }
        GoldenRow("⌖", "Qibla & Mosques", "Compass, map and nearby mosques") { nav.go("qibla") }
        GoldenSection("Statistics")
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            listOf(
                Triple("Reading", "Page ${store.khatmahPage}/604", "statistics"),
                Triple("Athkar", "${store.istighfarLifetime} istighfar", "statistics"),
                Triple("Misbaha", "${store.tasbihCount} counted", "tasbih")
            ).forEach { (title, sub, route) ->
                Box(Modifier.weight(1f)) {
                    WhiteCard(onClick = { nav.go(route) }) {
                        Text(title, color = t.text, fontWeight = FontWeight.Bold)
                        Text(sub, color = t.muted, fontSize = 13.sp)
                    }
                }
            }
        }
        GoldenSection("Explore")
        GoldenRow("◉", "Misbaha", "Tasbih counter") { nav.go("tasbih") }
        GoldenRow("☾", "Islamic", "Prayer, Ramadan, zakat, events") { nav.go("moreTools") }
        val ramadanDays = remember {
            val target = Calendar.getInstance().apply {
                set(2027, Calendar.FEBRUARY, 8, 0, 0, 0)
            }
            ((target.timeInMillis - System.currentTimeMillis()) / 86_400_000L)
                .coerceAtLeast(0)
        }
        GoldenRow("☾", "Ramadan countdown", "$ramadanDays days to Ramadan (expected)") {
            nav.go("ramadan")
        }
        GoldenRow("✦", "More from ATHAR",
            "Hadith, duas, hifz, family, journal and every extra") { nav.go("moreTools") }
    }
}

/** ATHAR extras hub — keeps Golden Tools clean, nothing dropped. */
@Composable
fun MoreToolsScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        GoldenTitle("More from ATHAR")
        listOf(
            Triple("☾", "Prayer times & tracker", "prayerHome"),
            Triple("◉", "Istighfar journey", "istighfar"),
            Triple("✿", "99 Names", "names"),
            Triple("۞", "Hadith collections", "hadith"),
            Triple("🤲", "40 Rabbana duas", "rabbana"),
            Triple("🤲", "Duas for moments", "moments"),
            Triple("✦", "Ayah deck & daily ayah", "ayahDeck"),
            Triple("✦", "Ayah for my heart", "ayahHeart"),
            Triple("☾", "Ramadan", "ramadan"),
            Triple("◈", "Zakat & giving", "zakat"),
            Triple("⌖", "Mosques & halal places", "places"),
            Triple("✦", "Learn & academy", "academy"),
            Triple("✦", "Seerah", "seerah"),
            Triple("✿", "Kids & Qaida", "kids"),
            Triple("۞", "Hifz & study", "hifz"),
            Triple("▦", "E-Library", "eLibrary"),
            Triple("✦", "Ruqyah & calm", "ruqyah"),
            Triple("✦", "Daily plan", "dailyPlan"),
            Triple("✿", "Family & majlis", "family"),
            Triple("✿", "Journal & legacy letters", "journal"),
            Triple("✿", "Companion", "companion"),
            Triple("◈", "Progress", "progress"),
            Triple("▦", "Downloads & storage", "downloads"),
            Triple("✦", "Share studio", "shareStudio"),
            Triple("✦", "Guide", "guide"),
            Triple("✦", "Sources & review", "sources")
        ).forEach { (icon, title, route) ->
            GoldenRow(icon, title) { nav.go(route) }
        }
    }
}

@Composable
fun GoldenStatisticsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Statistics")
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                ProgressRing(store.khatmahPage / 604f,
                    "${(store.khatmahPage * 100 / 604)}%")
                Spacer(Modifier.width(16.dp))
                Column {
                    Text("Reading", color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                    Text("Khatmah page ${store.khatmahPage} of 604", color = t.muted)
                    Text("Last read ${store.lastSurah}:${store.lastAyah}", color = t.muted)
                }
            }
        }
        GoldenRow("◉", "Athkar", "${store.istighfarLifetime} istighfar in total") { nav.go("athkar") }
        GoldenRow("◉", "Misbaha", "${store.tasbihCount} counted") { nav.go("tasbih") }
        GoldenRow("☾", "Prayer", "${store.prayedToday.size} marked today") { nav.go("tracker") }
        Text("Private on this device. No streaks, no leaderboards.",
            color = t.muted, textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth())
    }
}

// ---------------------------------------------------------------- Alerts tab

private data class AlertCard(
    val title: String, val arabic: String, val translation: String,
    val source: String, val surah: Int, val ayah: Int
)

/** Alerts: hadith/ayah cards with Arabic, source, Share / Open. */
@Composable
fun GoldenAlertsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val cards = listOf(
        AlertCard("Ayat Al-Kursi", "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ",
            "Allah — there is no deity except Him, the Ever-Living, the Sustainer of existence.",
            "Quran 2:255", 2, 255),
        AlertCard("Morning remembrance", "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
            "Glory and praise be to Allah — one hundred times.",
            "Hisn al-Muslim (Muslim)", 1, 1),
        AlertCard("Good in both worlds",
            "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً",
            "Our Lord, give us good in this world and good in the Hereafter.",
            "Quran 2:201", 2, 201),
        AlertCard("Ease after hardship", "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
            "Indeed, with hardship comes ease.",
            "Quran 94:6", 94, 6)
    )
    ScreenColumn {
        GoldenTitle("Alerts")
        ToggleRow("Daily ayah & hadith", "One gentle card each morning",
            store.flag("alertDaily", true)) { store.setFlag("alertDaily", it) }
        ToggleRow("Athkar reminders", "Morning and evening athkar",
            store.flag("alertAthkar", true)) { store.setFlag("alertAthkar", it) }
        cards.forEach { card ->
            WhiteCard {
                Text(card.title, color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                Text(card.arabic, color = t.mushafText, fontSize = 24.sp,
                    lineHeight = 44.sp, textAlign = TextAlign.End,
                    modifier = Modifier.fillMaxWidth())
                Text(card.translation, color = t.text)
                Text(card.source, color = t.primary, fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp)
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinePill("Share") {
                        shareText(context, "${card.arabic}\n${card.translation}\n— ${card.source}")
                    }
                    OutlinePill("Open") { nav.openReader(card.surah, store.selectedEditionId, card.ayah) }
                }
            }
        }
        GoldenRow("۞", "Hadith collections", "Nine collections, sourced") { nav.go("hadith") }
        GoldenRow("◔", "Notification settings", "Prayer, athkar and khatmah alerts") {
            nav.go("notificationSettings")
        }
    }
}

// ---------------------------------------------------------------- Audio tab

/** Audio: My Media Library, playlists, recitation style lists. */
@Composable
fun GoldenAudioScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Audio")
        GoldenSection("My Media Library")
        WhiteCard(onClick = { nav.go("playlists") }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconDisc("♪")
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text("My playlists", color = t.text, fontWeight = FontWeight.Bold)
                    Text(
                        if (store.playlists.isEmpty()) "No playlists yet — build one from any surah"
                        else "${store.playlists.size} playlist(s) · " +
                            store.playlists.joinToString { it.name },
                        color = t.muted)
                }
                Text("›", color = t.muted, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }
        }
        GoldenRow("⬇", "Downloaded audio", "Offline recitation on this device") {
            nav.go("downloads")
        }
        listOf("Suggested", "Murattal", "Mujawwad", "Hadr", "Learning", "Translated")
            .forEach { style ->
                GoldenSection(style, "See all") {
                    store.setChoice("audioStyle", style); nav.go("audioList")
                }
                Row(Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    ContentData.recitersSample.take(4).forEach { (name, id) ->
                        Box(Modifier.width(150.dp)) {
                            WhiteCard(onClick = {
                                store.setReciter(id)
                                store.setChoice("audioStyle", style)
                                nav.go("audioList")
                            }) {
                                IconDisc("♪")
                                Text(name, color = t.text, fontWeight = FontWeight.SemiBold)
                                Text(if (store.reciterEdition == id) "Current · $style" else style,
                                    color = t.muted, fontSize = 13.sp)
                            }
                        }
                    }
                }
            }
    }
}

@Composable
fun GoldenAudioListScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val style = store.choice("audioStyle", "Suggested")
    var surahQuery by remember { mutableStateOf("") }
    ScreenColumn {
        GoldenTitle(style)
        Text("Reciter: ${ContentData.recitersSample.firstOrNull { it.second == store.reciterEdition }?.first ?: store.reciterEdition}",
            color = t.muted)
        ChipRow(listOf("Suggested", "Murattal", "Mujawwad", "Hadr", "Learning", "Translated"),
            style) { store.setChoice("audioStyle", it) }
        OutlinedTextField(surahQuery, { surahQuery = it },
            placeholder = { Text("Search surah to play") }, singleLine = true,
            modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(50))
        GoldenSection("Reciters")
        ContentData.recitersSample.forEach { (name, id) ->
            GoldenRow("♪", name, if (store.reciterEdition == id) "Current reciter" else style) {
                store.setReciter(id)
            }
        }
        GoldenSection("Surahs")
        SurahCatalog.all.filter {
            surahQuery.isBlank() || it.englishName.lowercase()
                .contains(surahQuery.trim().lowercase())
        }.take(20).forEach { s ->
            GoldenRow("▶", s.englishName, "${s.ayahCount} ayahs · $style") {
                nav.go("studyReader"); store.setLastRead(s.number, 1)
            }
        }
    }
}

// ---------------------------------------------------------------- Books tab

private val BOOK_CATEGORIES = listOf(
    Triple("Quran prints", "▦", 14), Triple("Tafsir", "۞", 6),
    Triple("Translations", "✦", 8), Triple("Hadith", "۞", 9),
    Triple("Causes of revelation", "✦", 3), Triple("Meanings of words", "✿", 4),
    Triple("Grammar", "✿", 3), Triple("Morphology", "◈", 3),
    Triple("Balaghah", "✿", 2)
)

/** Books: Library — My Quran Copies / Downloaded / Suggested + categories. */
@Composable
fun GoldenBooksScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var tab by remember { mutableStateOf("My Quran Copies") }
    ScreenColumn {
        GoldenTitle("Library")
        ChipRow(listOf("My Quran Copies", "Downloaded", "Suggested"), tab) { tab = it }
        when (tab) {
            "My Quran Copies" -> {
                ContentData.mushafEditions.filter { it.productionVisible }.forEach { ed ->
                    WhiteCard(onClick = {
                        store.setSelectedEdition(ed.id); nav.openMushaf(ed.id)
                    }) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            QuranCoverArt(Modifier.width(54.dp).height(72.dp), compact = true)
                            Spacer(Modifier.width(12.dp))
                            Column(Modifier.weight(1f)) {
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(ed.name, color = t.text, fontWeight = FontWeight.Bold)
                                    if (ed.id == store.selectedEditionId) BadgePill("Current")
                                }
                                Text("${ed.riwayah} · ${ed.script}", color = t.muted)
                                Text("Page ${store.mushafPositions[ed.id] ?: 1} of 604",
                                    color = t.primary, fontWeight = FontWeight.SemiBold,
                                    fontSize = 13.sp)
                            }
                            Text("›", color = t.muted, fontSize = 20.sp,
                                fontWeight = FontWeight.Bold)
                        }
                    }
                }
                BrownPill("Add new Quran Copy", Modifier.fillMaxWidth()) { nav.go("addCopy") }
            }
            "Downloaded" -> {
                val downloaded = ContentData.mushafEditions.filter {
                    store.flag("downloaded_${it.id}")
                }
                if (downloaded.isEmpty()) WhiteCard {
                    Text("Nothing downloaded yet", color = t.text, fontWeight = FontWeight.Bold)
                    Text("Downloaded copies and audio appear here for offline reading.",
                        color = t.muted)
                }
                downloaded.forEach { ed ->
                    GoldenRow("⬇", ed.name, "On this device · page ${store.mushafPositions[ed.id] ?: 1}") {
                        store.setSelectedEdition(ed.id); nav.openMushaf(ed.id)
                    }
                }
                GoldenRow("⬇", "Downloads & storage", "Manage offline content") {
                    nav.go("downloads")
                }
            }
            else -> {
                GoldenSection("Suggested for you")
                listOf("Tafsir Ibn Kathir (abridged)", "Riyad as-Salihin",
                    "Hisn al-Muslim", "40 Rabbana duas").forEach { name ->
                    GoldenRow("▦", name, "Suggested") {
                        store.setChoice("bookCategory", name); nav.go("bookCategory")
                    }
                }
            }
        }
        GoldenSection("Categories")
        BOOK_CATEGORIES.forEach { (name, icon, count) ->
            GoldenRow(icon, name, "$count titles") {
                store.setChoice("bookCategory", name); nav.go("bookCategory")
            }
        }
        GoldenRow("▦", "E-Library", "ATHAR reading room") { nav.go("eLibrary") }
    }
}

@Composable
fun GoldenBookCategoryScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val category = store.choice("bookCategory", "Quran prints")
    val titles: List<String> = when (category) {
        "Quran prints" -> ContentData.mushafEditions.map { it.name }
        "Tafsir" -> ContentData.tafsirSample
        "Translations" -> ContentData.translationsSample.map { it.first }
        "Hadith" -> ContentData.hadithCollections
        "Causes of revelation" -> listOf("Asbab an-Nuzul — al-Wahidi (reviewed import)",
            "Lubab an-Nuqul — as-Suyuti (reviewed import)")
        "Meanings of words" -> listOf("Gharib al-Quran glossary", "Word-by-word meanings")
        "Grammar" -> listOf("I'rab al-Quran", "Arabic grammar for Quran readers")
        "Morphology" -> listOf("Sarf of Quranic words", "Root & pattern index")
        "Balaghah" -> listOf("Balaghah of the Quran", "Rhetorical devices index")
        else -> listOf(category)
    }
    ScreenColumn {
        GoldenTitle(category)
        Text("${titles.size} titles · licensed/reviewed texts only; " +
            "unlicensed editions stay out of production.", color = t.muted)
        titles.forEach { title ->
            val edition = ContentData.mushafEditions.firstOrNull { it.name == title }
            GoldenRow("▦", title, when {
                edition == null -> category
                edition.productionVisible -> "Open copy · page ${store.mushafPositions[edition.id] ?: 1}"
                else -> "Licensed edition in preparation"
            }) {
                if (edition != null && edition.productionVisible) {
                    store.setSelectedEdition(edition.id); nav.openMushaf(edition.id)
                } else if (category == "Hadith") nav.go("hadith")
                else nav.go("studyReader")
            }
        }
    }
}

@Composable
fun GoldenAddCopyScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Add new Quran Copy")
        Text("Choose a print to add to My Quran Copies. Each copy keeps " +
            "its own page position.", color = t.muted)
        ContentData.mushafEditions.forEach { ed ->
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    QuranCoverArt(Modifier.width(48.dp).height(64.dp), compact = true)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(ed.name, color = t.text, fontWeight = FontWeight.Bold)
                        Text("${ed.riwayah} · ${ed.script}", color = t.muted)
                        if (!ed.productionVisible)
                            Text(ed.licensingNote, color = t.primary, fontSize = 12.sp)
                    }
                }
                if (ed.productionVisible) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        BrownPill(if (ed.id == store.selectedEditionId) "Current copy" else "Use this copy") {
                            store.setSelectedEdition(ed.id); nav.openMushaf(ed.id)
                        }
                        OutlinePill(if (store.flag("downloaded_${ed.id}")) "Downloaded ✓" else "Download") {
                            store.setFlag("downloaded_${ed.id}", true)
                        }
                    }
                }
            }
        }
    }
}

// ---------------------------------------------------------------- Settings

/** Settings (gear pill): account, Mushaf, notifications, language… */
@Composable
fun GoldenSettingsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Settings")
        GoldenSection("Account & Sync")
        GoldenRow("✿", "Account & Sync", "Guest on this device · sync optional, private by default") {
            nav.go("family")
        }
        GoldenSection("Mushaf")
        GoldenRow("۞", "Mushaf Appearance", "Page colour, font, tajweed, transparency") {
            nav.go("appearance")
        }
        GoldenRow("▦", "Reading", "Keep screen on, tap to advance, translation") {
            nav.go("readingSettings")
        }
        GoldenRow("▦", "My Quran Copies", "Prints, riwayat, downloads") {
            nav.goIn(Tab.BOOKS, "addCopy")
        }
        GoldenSection("Notifications & Progress")
        GoldenRow("◔", "Notifications", "Prayer, athkar, khatmah, daily ayah") {
            nav.go("notificationSettings")
        }
        GoldenRow("◈", "Progress & Statistics", "Reading, athkar, misbaha") {
            nav.go("statistics")
        }
        GoldenSection("General")
        GoldenRow("✦", "Language", store.language) { nav.go("languageSettings") }
        GoldenRow("☾", "Hijri calendar", "Adjustment ${store.hijriAdjust} day(s) · ${store.cityName}") {
            nav.go("prayerHome")
        }
        GoldenRow("⬇", "Storage & Downloads", "Offline copies and audio") { nav.go("downloads") }
        GoldenRow("✿", "Design packs", "Golden is main; other looks selectable") {
            nav.go("lookAndFeel")
        }
        GoldenSection("Support")
        GoldenRow("✦", "Guide & help", "How ATHAR Golden works") { nav.go("guide") }
        GoldenRow("✦", "Sources & scholarly review", "Where every text comes from") {
            nav.go("sources")
        }
        Text("ATHAR Golden · original design and artwork · no ads, no tracking",
            color = t.muted, textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth())
    }
}

@Composable
fun GoldenLanguageScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        GoldenTitle("Language")
        ContentData.languages.forEach { lang ->
            GoldenRow("✦", lang, if (store.language == lang) "Current" else "",
                trailing = if (store.language == lang) "✓" else "›") {
                store.setLanguage(lang)
            }
        }
    }
}

/** Appearance: colour dots, font, tajweed/topic colours, transparency. */
@Composable
fun GoldenAppearanceScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val pageColors = listOf(
        "Cream" to Color(0xFFFBF3DC), "White" to Color.White,
        "Sand" to Color(0xFFF3EAD3), "Grey" to Color(0xFFF2F2F4),
        "Night" to Color(0xFF141A12)
    )
    val selectedColor = store.choice("pageColor", "Cream")
    ScreenColumn {
        GoldenTitle("Mushaf Appearance")
        GoldenSection("Page colour")
        WhiteCard {
            Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                pageColors.forEach { (name, color) ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(
                            Modifier.size(44.dp).clip(CircleShape).background(color)
                                .border(if (selectedColor == name) 3.dp else 1.dp,
                                    if (selectedColor == name) t.primary else t.border,
                                    CircleShape)
                                .clickable(role = Role.Button) {
                                    store.setChoice("pageColor", name)
                                    store.setDarkMode(name == "Night")
                                }
                                .semantics { contentDescription = "$name page colour" },
                            contentAlignment = Alignment.Center
                        ) {
                            if (selectedColor == name)
                                Text("✓", color = t.primary, fontWeight = FontWeight.Bold)
                        }
                        Text(name, color = t.muted, fontSize = 12.sp)
                    }
                }
            }
            Box(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp))
                    .background(pageColors.first { it.first == selectedColor }.second)
                    .border(1.dp, t.gold, RoundedCornerShape(14.dp)).padding(16.dp)
            ) {
                Text("ٱقْرَأْ بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ",
                    color = if (selectedColor == "Night") Color(0xFFE8E3D0) else t.mushafText,
                    fontSize = store.arabicFontSize.sp, textAlign = TextAlign.End,
                    modifier = Modifier.fillMaxWidth())
            }
        }
        GoldenSection("Font")
        ChipRow(listOf("Uthmani", "Amiri", "Naskh", "Large print"),
            store.choice("quranFont", "Uthmani")) { store.setChoice("quranFont", it) }
        WhiteCard {
            Text("Arabic size · ${store.arabicFontSize.toInt()}",
                color = t.text, fontWeight = FontWeight.SemiBold)
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinePill("A−") { store.setArabicFontSize(store.arabicFontSize - 2f) }
                OutlinePill("A+") { store.setArabicFontSize(store.arabicFontSize + 2f) }
            }
        }
        ToggleRow("Tajweed colours", "Madd, ghunnah, qalqalah and more",
            store.flag("tajweedColors", true)) { store.setFlag("tajweedColors", it) }
        ToggleRow("Topic colours", "Colour ayahs by theme in study reader",
            store.flag("topicColors")) { store.setFlag("topicColors", it) }
        GoldenSection("Transparency")
        ChipRow(listOf("Solid", "Soft", "Glass"),
            store.choice("chromeTransparency", "Solid")) {
            store.setChoice("chromeTransparency", it)
        }
        Text("Applies to the Mushaf pills and floating tab bar.",
            color = t.muted)
        GoldenRow("✿", "Design packs", "Golden main · emerald and others selectable") {
            nav.go("lookAndFeel")
        }
    }
}

/** Reading toggles. */
@Composable
fun GoldenReadingScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        GoldenTitle("Reading")
        ToggleRow("Keep screen on", "While reading the Mushaf",
            store.flag("keepScreenOn", true)) { store.setFlag("keepScreenOn", it) }
        ToggleRow("Tap to advance", "Tap page edge for next/previous",
            store.flag("tapAdvance", true)) { store.setFlag("tapAdvance", it) }
        ToggleRow("Swipe pages", "Horizontal swipe turns the page",
            store.flag("swipePages", true)) { store.setFlag("swipePages", it) }
        ToggleRow("Show translation", "Under each ayah in study reader",
            store.flag("showTranslation", true)) { store.setFlag("showTranslation", it) }
        ToggleRow("Transliteration", "Latin reading aid", store.showTransliteration) {
            store.setShowTransliteration(it)
        }
        ToggleRow("Hide verses (hifz)", "Peek to reveal while memorising",
            store.hideVerses) { store.setHideVerses(it) }
        ToggleRow("Auto-scroll", "Gentle scroll in flowing reader",
            store.flag("autoScroll")) { store.setFlag("autoScroll", it) }
        GoldenRow("♪", "Reciter",
            ContentData.recitersSample.firstOrNull { it.second == store.reciterEdition }?.first
                ?: store.reciterEdition) { nav.goIn(Tab.AUDIO, "audioList") }
        GoldenRow("✦", "Translation",
            ContentData.translationsSample.firstOrNull { it.first == store.translationEdition }
                ?.first ?: store.translationEdition) { nav.go("catalogues") }
        GoldenRow("۞", "Tafsir", store.tafsirName) { nav.go("catalogues") }
    }
}

/** Notification toggles. */
@Composable
fun GoldenNotificationsScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        GoldenTitle("Notifications")
        ToggleRow("Prayer times", "At each prayer in ${store.cityName}",
            store.flag("notifPrayer", true)) { store.setFlag("notifPrayer", it) }
        ToggleRow("Adhan sound", "Play adhan at prayer time",
            store.flag("notifAdhan")) { store.setFlag("notifAdhan", it) }
        ToggleRow("Morning athkar", "After Fajr", store.flag("notifMorning", true)) {
            store.setFlag("notifMorning", it)
        }
        ToggleRow("Evening athkar", "After Asr", store.flag("notifEvening", true)) {
            store.setFlag("notifEvening", it)
        }
        ToggleRow("Khatmah wird", "Daily portion reminder",
            store.flag("notifKhatmah", true)) { store.setFlag("notifKhatmah", it) }
        ToggleRow("Daily ayah & hadith", "One gentle card each morning",
            store.flag("alertDaily", true)) { store.setFlag("alertDaily", it) }
        ToggleRow("Fajr alarm", "Wake-up alarm before Fajr", store.fajrAlarmEnabled) {
            store.setFajrAlarm(it)
        }
        ToggleRow("Ramadan", "Suhoor and iftar in Ramadan",
            store.flag("notifRamadan", true)) { store.setFlag("notifRamadan", it) }
        GoldenRow("☾", "Adhan & prayer settings", "Method, madhab, adjustments") {
            nav.go("adhan")
        }
    }
}

// ---------------------------------------------------------------- Athkar

/** Athkar categories: Morning/Evening/Sleep/After/Awrad/Favorites/Hisn. */
@Composable
fun GoldenAthkarScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Athkar")
        listOf(
            Triple("☀", "Morning Athkar", "athkarMorning"),
            Triple("☾", "Evening Athkar", "athkarEvening"),
            Triple("☾", "Sleep Athkar", "athkarSleep"),
            Triple("۞", "After-Salah Athkar", "athkarAfter"),
            Triple("◉", "Awrad", "athkarAwrad"),
            Triple("♥", "Favorites", "athkarFavorites"),
            Triple("▦", "Hisn al-Muslim", "hisn")
        ).forEach { (icon, title, route) ->
            GoldenRow(icon, title, when (route) {
                "hisn" -> "132 chapters · fortress of the Muslim"
                "athkarFavorites" -> "Your saved athkar"
                else -> "Sourced texts with counters"
            }) { nav.go(route) }
        }
        GoldenRow("◉", "Misbaha", "Free tasbih counter") { nav.go("tasbih") }
        GoldenRow("✿", "Custom Athkar", "Your own wird") { nav.go("customAthkar") }
        Text("Every text carries its source. Counts protect presence, " +
            "not a numbers game.", color = t.muted,
            textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
    }
}

private fun athkarSet(key: String): Pair<String, List<com.athargolden.app.model.DhikrItem>> =
    when (key) {
        "athkarEvening" -> "Evening Athkar" to ContentData.eveningAdhkar
        "athkarAfter" -> "After-Salah Athkar" to ContentData.afterSalahAdhkar
        "athkarSleep" -> "Sleep Athkar" to listOf(
            com.athargolden.app.model.DhikrItem(
                "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
                "Bismika Allahumma amutu wa ahya",
                "In Your name, O Allah, I die and I live.", 1,
                "Hisn al-Muslim — sleep (Bukhari)"),
            com.athargolden.app.model.DhikrItem(
                "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَاللَّهُ أَكْبَرُ",
                "Subhanallah, wal-hamdu lillah, wallahu akbar",
                "Glory be to Allah, praise be to Allah, Allah is Greatest — 33/33/34 before sleep.",
                33, "Hisn al-Muslim — sleep (Bukhari, Muslim)")
        )
        "athkarAwrad" -> "Awrad" to ContentData.tasbihPresets
        "athkarFavorites" -> "Favourite Athkar" to
            (ContentData.morningAdhkar + ContentData.eveningAdhkar).take(3)
        else -> "Morning Athkar" to ContentData.morningAdhkar
    }

/**
 * Athkar counter: card with Arabic + translation + source, brown
 * circle count, progress, Wird complete at the end.
 */
@Composable
fun GoldenAthkarCounterScreen(store: AppStore, nav: Navigator, setKey: String) {
    val t = LocalTokens.current
    val (title, items) = athkarSet(setKey)
    var index by remember(setKey) { mutableIntStateOf(0) }
    var count by remember(setKey) { mutableIntStateOf(0) }
    val done = index >= items.size
    ScreenColumn {
        GoldenTitle(title)
        if (done) {
            WhiteCard {
                Column(horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    IconDisc("✓", 72)
                    Text("Wird complete", color = t.text, fontWeight = FontWeight.Bold,
                        fontSize = 22.sp)
                    Text("May Allah accept it. $title finished with presence.",
                        color = t.muted, textAlign = TextAlign.Center)
                    BrownPill("Back to Athkar", Modifier.fillMaxWidth()) { nav.back() }
                    OutlinePill("Read again") { index = 0; count = 0 }
                }
            }
        } else {
            val item = items[index]
            LinearProgressIndicator(
                progress = { (index + count.toFloat() / item.target.coerceAtLeast(1)) / items.size },
                color = t.primary, trackColor = t.border,
                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(50)))
            Text("${index + 1} of ${items.size}", color = t.muted)
            WhiteCard {
                Text(item.arabic, color = t.mushafText, fontSize = 28.sp,
                    lineHeight = 56.sp, textAlign = TextAlign.End,
                    modifier = Modifier.fillMaxWidth())
                if (item.transliteration.isNotBlank())
                    Text(item.transliteration, color = t.muted)
                Text(item.meaning, color = t.text, fontSize = 16.sp)
                Text(item.source, color = t.primary, fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp)
            }
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(
                        Modifier.size(132.dp).clip(CircleShape).background(t.primary)
                            .clickable(role = Role.Button) {
                                count++
                                if (count >= item.target) { index++; count = 0 }
                            }
                            .semantics { contentDescription = "Count dhikr" },
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("$count", color = t.onPrimary, fontSize = 40.sp,
                                fontWeight = FontWeight.Bold)
                            Text("of ${item.target}", color = t.onPrimary, fontSize = 14.sp)
                        }
                    }
                    Text("Tap the circle to count", color = t.muted, fontSize = 13.sp)
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                OutlinePill("♥ Favourite") {
                    store.setFlag("fav_${setKey}_$index", !store.flag("fav_${setKey}_$index"))
                }
                OutlinePill("Skip ›") { index++; count = 0 }
            }
        }
    }
}

// ---------------------------------------------------------------- Khatmah

/** Khatmah: empty state/Add, or details ring/wird/continue/mark. */
@Composable
fun GoldenKhatmahScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val active = store.flag("khatmahActive", true)
    val todayKey = remember {
        val c = Calendar.getInstance(java.util.TimeZone.getTimeZone("Asia/Dubai"))
        "${c.get(Calendar.YEAR)}-${c.get(Calendar.DAY_OF_YEAR)}"
    }
    val wirdDone = store.wirdDoneDate == todayKey
    val perDay = (604.0 / store.khatmahDays.coerceAtLeast(1)).toInt().coerceAtLeast(1)
    ScreenColumn {
        GoldenTitle("Khatmah")
        if (!active) {
            WhiteCard {
                Column(horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    QuranCoverArt(Modifier.width(110.dp).height(150.dp), compact = true)
                    Text("No khatmah yet", color = t.text, fontWeight = FontWeight.Bold,
                        fontSize = 20.sp)
                    Text("Plan a gentle completion of the Quran, page by page.",
                        color = t.muted, textAlign = TextAlign.Center)
                    BrownPill("Add khatmah", Modifier.fillMaxWidth()) {
                        nav.go("khatmahCreate")
                    }
                }
            }
        } else {
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    ProgressRing(store.khatmahPage / 604f,
                        "${store.khatmahPage * 100 / 604}%")
                    Spacer(Modifier.width(16.dp))
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("${store.khatmahDays}-day khatmah", color = t.text,
                            fontWeight = FontWeight.Bold, fontSize = 18.sp)
                        Text("Page ${store.khatmahPage} of 604", color = t.muted)
                        Text("Today's wird: $perDay page(s)" +
                            if (wirdDone) " · complete ✓" else "", color = t.primary,
                            fontWeight = FontWeight.SemiBold)
                        if (store.flag("khatmahContinuous"))
                            Text("Continuous — restarts on completion", color = t.muted,
                                fontSize = 13.sp)
                    }
                }
                LinearProgressIndicator(
                    progress = { store.khatmahPage / 604f },
                    color = t.primary, trackColor = t.border,
                    modifier = Modifier.fillMaxWidth().height(8.dp)
                        .clip(RoundedCornerShape(50)))
            }
            BrownPill("Continue wird · page ${store.khatmahPage}",
                Modifier.fillMaxWidth()) {
                nav.openPage(store.khatmahPage, store.selectedEditionId)
            }
            if (!wirdDone) OutlinePill("Mark today's wird complete") {
                store.setWirdDone(todayKey)
                store.setKhatmah(store.khatmahDays,
                    (store.khatmahPage + perDay).coerceAtMost(604))
            }
            GoldenRow("✦", "Khatmah details", "Duration, reminder, restart") {
                nav.go("khatmahDetails")
            }
            GoldenRow("+", "Add another khatmah", "Special or continuous plan") {
                nav.go("khatmahCreate")
            }
        }
    }
}

/** Create khatmah: duration / special / reminder / continuous. */
@Composable
fun GoldenKhatmahCreateScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var days by remember { mutableIntStateOf(store.khatmahDays) }
    var special by remember { mutableStateOf(store.choice("khatmahSpecial", "None")) }
    ScreenColumn {
        GoldenTitle("New Khatmah")
        GoldenSection("Duration")
        ChipRow(listOf("7 days", "15 days", "30 days", "60 days", "90 days", "365 days"),
            "$days days") { days = it.substringBefore(' ').toIntOrNull() ?: 30 }
        Text("About ${(604.0 / days).let { "%.1f".format(it) }} pages a day.",
            color = t.muted)
        GoldenSection("Special khatmah")
        ChipRow(listOf("None", "Ramadan", "For a loved one", "Memorisation"),
            special) { special = it }
        ToggleRow("Daily reminder", "Gentle wird reminder",
            store.flag("notifKhatmah", true)) { store.setFlag("notifKhatmah", it) }
        ToggleRow("Continuous khatmah", "Start again automatically on completion",
            store.flag("khatmahContinuous")) { store.setFlag("khatmahContinuous", it) }
        BrownPill("Start khatmah", Modifier.fillMaxWidth()) {
            store.setKhatmah(days, 1)
            store.setChoice("khatmahSpecial", special)
            store.setFlag("khatmahActive", true)
            store.setWirdDone("")
            nav.go("khatmahDetails")
        }
    }
}

@Composable
fun GoldenKhatmahDetailsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val perDay = (604.0 / store.khatmahDays.coerceAtLeast(1)).toInt().coerceAtLeast(1)
    ScreenColumn {
        GoldenTitle("Khatmah Details")
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                ProgressRing(store.khatmahPage / 604f, "${store.khatmahPage}/604")
                Spacer(Modifier.width(16.dp))
                Column {
                    Text("${store.khatmahDays}-day plan", color = t.text,
                        fontWeight = FontWeight.Bold, fontSize = 17.sp)
                    Text("Wird: $perDay page(s) a day", color = t.muted)
                    Text("Special: ${store.choice("khatmahSpecial", "None")}", color = t.muted)
                    Text("Reminder: ${if (store.flag("notifKhatmah", true)) "on" else "off"}",
                        color = t.muted)
                }
            }
        }
        BrownPill("Continue reading", Modifier.fillMaxWidth()) {
            nav.openPage(store.khatmahPage, store.selectedEditionId)
        }
        OutlinePill("Mark wird complete") {
            val c = Calendar.getInstance(java.util.TimeZone.getTimeZone("Asia/Dubai"))
            store.setWirdDone("${c.get(Calendar.YEAR)}-${c.get(Calendar.DAY_OF_YEAR)}")
            store.setKhatmah(store.khatmahDays,
                (store.khatmahPage + perDay).coerceAtMost(604))
        }
        GoldenRow("+", "Add pages today", "Read ahead, gently") {
            store.setKhatmah(store.khatmahDays,
                (store.khatmahPage + perDay).coerceAtMost(604))
        }
        GoldenRow("↺", "Restart khatmah", "Back to page 1") {
            store.setKhatmah(store.khatmahDays, 1); store.setWirdDone("")
        }
        GoldenRow("✕", "End khatmah", "Return to empty state") {
            store.setFlag("khatmahActive", false); nav.back()
        }
    }
}

// ---------------------------------------------------------------- Qibla

/**
 * Qibla: location map picker, satellite-style mosque view, compass.
 * Map is original drawn geometry (no third-party tiles copied).
 */
@Composable
fun GoldenQiblaScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var mode by remember { mutableStateOf("Compass") }
    var bearing by remember {
        mutableStateOf(PrayerService.qiblaBearingLocal(store.latitude, store.longitude))
    }
    LaunchedEffect(store.latitude, store.longitude) {
        bearing = PrayerService.fetchQibla(store.latitude, store.longitude)
    }
    val distance = PrayerService.distanceToMakkahKm(store.latitude, store.longitude)
    ScreenColumn {
        GoldenTitle("Qibla & Mosques")
        ChipRow(listOf("Compass", "Map", "Satellite"), mode) { mode = it }
        WhiteCard {
            when (mode) {
                "Compass" -> Column(
                    Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Canvas(Modifier.size(230.dp)) {
                        val c = center; val r = size.minDimension / 2f
                        drawCircle(Color(0xFFF2F2F4), r, c)
                        drawCircle(Color(0xFFC9A227), r, c,
                            style = androidx.compose.ui.graphics.drawscope.Stroke(3f))
                        drawCircle(Color(0xFF8A5A12), r * 0.78f, c,
                            style = androidx.compose.ui.graphics.drawscope.Stroke(1.2f))
                        for (deg in 0 until 360 step 30) {
                            val a = Math.toRadians(deg.toDouble())
                            drawLine(Color(0xFF8A5A12),
                                Offset(c.x + (r * 0.88f * sin(a)).toFloat(),
                                    c.y - (r * 0.88f * cos(a)).toFloat()),
                                Offset(c.x + (r * 0.96f * sin(a)).toFloat(),
                                    c.y - (r * 0.96f * cos(a)).toFloat()), 2f)
                        }
                        val a = Math.toRadians(bearing)
                        val tip = Offset(c.x + (r * 0.72f * sin(a)).toFloat(),
                            c.y - (r * 0.72f * cos(a)).toFloat())
                        drawLine(Color(0xFF8A5A12), c, tip, 7f)
                        drawCircle(Color(0xFF14264A), r * 0.13f, tip)
                        drawCircle(Color(0xFFC9A227), r * 0.13f, tip,
                            style = androidx.compose.ui.graphics.drawscope.Stroke(2.5f))
                        drawCircle(Color(0xFF111111), 7f, c)
                    }
                    Text("Qibla ${bearing.toInt()}° from north",
                        color = t.text, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    Text("${store.cityName} · ${distance.toInt()} km to Makkah",
                        color = t.muted)
                }
                else -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Canvas(
                        Modifier.fillMaxWidth().height(280.dp)
                            .clip(RoundedCornerShape(16.dp))
                    ) {
                        drawRect(if (mode == "Satellite") Color(0xFF2E4A38)
                            else Color(0xFFE9E4D8))
                        // Original street grid + blocks; mosque pins gold.
                        for (i in 1..5) {
                            drawLine(Color.White.copy(alpha = 0.75f),
                                Offset(size.width * i / 6f, 0f),
                                Offset(size.width * i / 6f, size.height), 10f)
                            drawLine(Color.White.copy(alpha = 0.75f),
                                Offset(0f, size.height * i / 6f),
                                Offset(size.width, size.height * i / 6f), 10f)
                        }
                        val pins = listOf(0.3f to 0.35f, 0.62f to 0.55f, 0.45f to 0.78f)
                        pins.forEach { (fx, fy) ->
                            val p = Offset(size.width * fx, size.height * fy)
                            drawCircle(Color(0xFF8A5A12), 20f, p)
                            drawCircle(Color.White, 7f, p)
                        }
                        val me = Offset(size.width * 0.5f, size.height * 0.5f)
                        drawCircle(Color(0xFF1D5FA8), 14f, me)
                        drawCircle(Color.White, 14f, me,
                            style = androidx.compose.ui.graphics.drawscope.Stroke(4f))
                        val a = Math.toRadians(bearing)
                        drawLine(Color(0xFF8A5A12), me,
                            Offset(me.x + (180 * sin(a)).toFloat(),
                                me.y - (180 * cos(a)).toFloat()), 5f)
                    }
                    Text(
                        if (mode == "Satellite") "Satellite view · mosques pinned in brown"
                        else "Map · tap a city below to move the pin",
                        color = t.muted)
                }
            }
        }
        GoldenSection("Location")
        listOf(
            Triple("Dubai", 25.2048, 55.2708), Triple("Abu Dhabi", 24.4539, 54.3773),
            Triple("Sharjah", 25.3463, 55.4209), Triple("Makkah", 21.4225, 39.8262),
            Triple("Madinah", 24.4672, 39.6111)
        ).forEach { (city, lat, lng) ->
            GoldenRow("⌖", city,
                if (store.cityName == city) "Current location" else "Set as location",
                trailing = if (store.cityName == city) "✓" else "›") {
                store.setLocation(lat, lng, city)
            }
        }
        GoldenRow("۞", "Nearby mosques", "Mosques and halal places near ${store.cityName}") {
            nav.go("places")
        }
    }
}
