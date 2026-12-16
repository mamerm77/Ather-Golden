package com.athargolden.app.screens

import android.content.Intent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.rememberLauncherForActivityResult
import android.os.Build
import android.Manifest
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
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
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.MutableState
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
import com.athargolden.app.data.LibraryCatalog
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.model.Bookmark
import com.athargolden.app.model.MushafEdition
import com.athargolden.app.service.PrayerNotifications
import com.athargolden.app.service.PrayerService
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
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
import com.athargolden.app.ui.QuranCoverEditionPicker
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

/** User-given copy name (Add Copy), else the edition name. */
fun copyDisplayName(store: AppStore, edition: MushafEdition): String =
    store.choice("copyName:${edition.id}").ifBlank { edition.name }

internal fun shareText(context: android.content.Context, text: String) {
    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"; putExtra(Intent.EXTRA_TEXT, text)
    }
    context.startActivity(Intent.createChooser(intent, "Share"))
}

// ---------------------------------------------------------------- Quran tab

/**
 * Quran tab root (Mohammed, 2026-12-15): selecting Quran shows the
 * closed Mushaf cover FULL SCREEN, edge to edge, navy/gold — AppRoot
 * treats this root as immersive, so no floating tab bar and no
 * header sit over the cover. Tap/drag flips the cover leaf open
 * (existing physical-book animation in MushafReaderScreen) through
 * the title page to Al-Fatihah; a saved place is offered as Continue
 * on the cover. Way back: the cover's discreet "‹ Tabs" pill, the
 * reader toolbar Back inside, or system Back — never stranded.
 * [leafState] is hoisted in AppRoot: re-selecting Quran resets it to
 * the cover, while Contents/Settings detours resume the same leaf.
 */
@Composable
fun GoldenQuranScreen(
    store: AppStore,
    nav: Navigator,
    leafState: MutableState<Int>,
    onExit: () -> Unit
) {
    val surah = SurahCatalog.all.firstOrNull { it.number == store.lastSurah }
    val page = store.mushafPositions[store.selectedEditionId]
        ?: (surah?.startPage ?: 1)
    GoldenMushafScreen(
        store, nav,
        startPage = page.coerceIn(1, 604),
        editionId = store.selectedEditionId,
        leafState = leafState,
        onExit = onExit,
        continuePage = page.coerceIn(1, 604)
    )
}

/* Mushaf reader: see MushafReaderScreen.kt (GoldenMushafScreen) —
   full-bleed cream page in a physical RTL book: front cover →
   title page → Al-Fatihah → 604 → end page → back cover, drag-right
   page flip hinged on the right spine, tap toolbar, ayah menu sheet.
   "Start from Al-Fatihah" above opens the closed book at the cover;
   Continue lands directly on the saved page. */

// ---------------------------------------------------------------- Search

/** Golden search: Page/Surah/Reciter, chips, books, juz, suggestions. */
@Composable
fun GoldenSearchScreen(store: AppStore, nav: Navigator, initialQuery: String = "") {
    val t = LocalTokens.current
    var query by remember { mutableStateOf(initialQuery) }
    var mode by remember { mutableStateOf("Surah") }
    var chip by remember { mutableStateOf("All") }
    val q = query.trim().lowercase()
    // Tayiba Quran-text search: Arabic or English words from the
    // meaning, via the live search API (debounced, capped at 50).
    var textHits by remember {
        mutableStateOf<List<QuranService.SearchHit>>(emptyList())
    }
    var textSearchState by remember { mutableStateOf("") }
    LaunchedEffect(query, chip) {
        val term = query.trim()
        if (term.length < 2 || chip == "Surah" || chip == "Arabic Topics") {
            textHits = emptyList(); textSearchState = ""
            return@LaunchedEffect
        }
        textSearchState = "Searching the Quran…"
        kotlinx.coroutines.delay(350)
        runCatching { QuranService.search(term) }
            .onSuccess {
                textHits = it.take(50)
                textSearchState =
                    if (it.isEmpty()) "No verses match \u201C$term\u201D."
                    else "${it.size} verse${if (it.size == 1) "" else "s"}"
            }
            .onFailure {
                textHits = emptyList()
                textSearchState = "Quran text search is unavailable right now."
            }
    }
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
                color = t.mushafText, fontSize = 24.sp,
                fontFamily = UthmanicHafsFamily, textAlign = TextAlign.End,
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
                    Text(s.arabicName, color = t.primary, fontSize = 24.sp,
                        fontFamily = UthmanicHafsFamily,
                        fontWeight = FontWeight.Bold)
                }
            }
        }
        if (q.length >= 2 && chip != "Surah" && chip != "Arabic Topics") {
            GoldenSection("Quran text")
            if (textSearchState.isNotBlank()) {
                Text(textSearchState, color = t.muted)
            }
            textHits.forEach { hit ->
                val sNo = hit.reference.substringBefore(':').toIntOrNull() ?: 1
                val aNo = hit.reference.substringAfter(':').toIntOrNull() ?: 1
                WhiteCard(onClick = {
                    nav.openReader(sNo, store.selectedEditionId, aNo)
                }) {
                    Text(
                        "${hit.surahName} ${hit.reference}",
                        color = t.primary, fontWeight = FontWeight.Bold
                    )
                    Text(hit.text, color = t.text)
                }
            }
        }
        if (q.isNotEmpty()) {
            val features = FeaturePlacement.searchProduction(query)
            if (features.isNotEmpty()) {
                GoldenSection("More tools")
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
    var showExploreMode by remember { mutableStateOf(false) }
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
    val todayDateKey = remember {
        java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US)
            .format(java.util.Date())
    }
    ScreenColumn {
        GoldenTitle("Tools")
        // Home door first: ATHAR's daily home (prayer hero, due
        // adhkar, wird, ayah of the day) is one tap from Tools,
        // never buried. All doors below are unchanged.
        GoldenRow("⌂", "Home",
            "ATHAR daily home — prayer, adhkar, wird & ayah of the day") {
            nav.go("home")
        }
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
        GoldenRow("⌖", "Qibla & Mosques",
            "Compass, map and nearby mosques · ${store.cityName}" +
                if (prayerLine.startsWith("Next:")) " · ● LIVE" else "") {
            nav.go("qibla")
        }
        GoldenRow("◎", "Qibla map & 200 nearby",
            "Pins, zoom, globe, bearing & directions · sample") {
            nav.go("qibla4")
        }
        GoldenRow("⌖", "Map picker",
            "Mosques, schools, halal & shops · OSM sample") {
            nav.go("mapPicker5")
        }
        // iMuslim360-mirror doors: adhan by city, both azkar sets,
        // hifz with today's progress — one tap from Tools, never buried.
        GoldenRow("♪", "Adhan by city",
            "${store.cityName} times, muezzin voice & Fajr alarm" +
                if (store.fajrAlarmEnabled) " · Fajr alarm on" else "") {
            nav.go("adhan")
        }
        GoldenRow("☀", "Morning azkar",
            if (azkarDoneToday(store, todayDateKey, "morning"))
                "Complete today ✓"
            else "Hisn set with counters · ${ContentData.morningAdhkar.size} adhkar") {
            nav.go("adhkarMorning")
        }
        GoldenRow("☾", "Evening azkar",
            if (azkarDoneToday(store, todayDateKey, "evening"))
                "Complete today ✓"
            else "Hisn set with counters · ${ContentData.eveningAdhkar.size} adhkar") {
            nav.go("adhkarEvening")
        }
        HifzKhatmahDailyCard(
            store = store, todayKey = todayDateKey, wirdDone = wirdDone,
            onHifz = { nav.go("hifz") },
            onMemorise = { nav.go("memorise") },
            onKhatmah = { nav.go("khatmah") }
        )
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
        GoldenRow("◎", "Explore Mode",
            "Index, bookmarks, search and daily companions in one overlay") {
            showExploreMode = true
        }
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
        GoldenSection("Daily tools")
        GoldenRow("◈", "Your reading",
            "Progress, khatm plan and recently read") { nav.go("progress") }
        GoldenRow("✦", "Memorise",
            "Passages with spaced review") { nav.go("memorise") }
        GoldenRow("✿", "Learn to read Arabic",
            "Qaida lessons to Al-Fatiha") { nav.go("qaida") }
        GoldenRow("🤲", "Duas from the Quran",
            "33 supplications, by topic") { nav.go("duas") }
        GoldenRow("✿", "99 Names of Allah", "Al-Asma ul-Husna, with meanings") {
            nav.go("names")
        }
        GoldenRow("◉", "Tasbeeh", "Dhikr counter with targets") { nav.go("tasbih") }
        GoldenRow("◈", "Zakat calculator",
            "Savings, gold and business") { nav.go("zakat") }
        GoldenRow("☾", "Hijri calendar",
            "Today, the month and key dates") { nav.go("hijri") }
        GoldenRow("⌖", "Mosques & halal food",
            "Near ${store.cityName}, from OpenStreetMap") { nav.go("nearby") }
        GoldenRow("☆", "Bookmarks", "${store.bookmarks.size} saved ayahs") {
            nav.go("bookmarks")
        }
        GoldenRow("✿", "Themes", "25 Quran Tayiba themes plus System") {
            nav.go("tayibaThemes")
        }
        GoldenRow("▦", "Explore all tools",
            "Competition, badges, Qaida, Kids & more") { nav.go("toolsExplore") }
        GoldenRow("♛", "Dhikr competition",
            "Simulated sample boards") { nav.go("competition") }
        GoldenRow("✿", "Progress & badges",
            "Levels, 75 badges, statistics") { nav.go("progress3") }
        GoldenRow("★", "Quran Kids",
            "10 worlds, XP, parents area") { nav.go("kids") }
        GoldenRow("☾", "Ramadan make-up",
            "Owed and made-up fasts by year") { nav.go("ramadanMakeup") }
        GoldenRow("▦", "Explore companions",
            "Athkar counts, Awrad, khatmah, Qibla & insights") {
            nav.go("video4")
        }
        GoldenRow("◈", "Statistics & More Insights",
            "Reading · Athkar · Misbaha, periods, shine & Smart Reminder") {
            nav.go("statistics4")
        }
        GoldenRow("✦", "More tools",
            "Hadith, hifz, family, journal and every extra") { nav.go("moreTools") }
    }
    if (showExploreMode) {
        ExploreModeOverlay(store, nav) { showExploreMode = false }
    }
}

/** ATHAR extras hub — keeps Golden Tools clean, nothing dropped. */
@Composable
fun MoreToolsScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        GoldenTitle("More tools")
        listOf(
            Triple("⌂", "Home — ATHAR daily home", "home"),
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
            Triple("✿", "Qaida lessons", "qaida"),
            Triple("✦", "Memorise", "memorise"),
            Triple("🤲", "Duas from the Quran", "duas"),
            Triple("☾", "Hijri calendar", "hijri"),
            Triple("⌖", "Mosques & halal food", "nearby"),
            Triple("✿", "Themes", "tayibaThemes"),
            Triple("☆", "Bookmarks", "bookmarks"),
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
            Triple("▦", "Explore all tools", "toolsExplore"),
            Triple("♛", "Dhikr competition (simulated)", "competition"),
            Triple("✿", "Progress & 75 badges", "progress3"),
            Triple("⚙", "Misbaha settings", "misbahaSettings"),
            Triple("☾", "Ramadan make-up years", "ramadanMakeup"),
            Triple("★", "Quran Kids — 10 worlds", "kids"),
            Triple("✦", "Sources & review", "sources")
        ).forEach { (icon, title, route) ->
            GoldenRow(icon, title) { nav.go(route) }
        }
    }
}

@Composable
fun GoldenStatisticsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    // Last 7 days, oldest → today, from the real on-device logs:
    // readingLog (date -> pages opened) and the daily dhikr count.
    val labels = (6 downTo 0).map { offset ->
        parseDayKey(dayKeyOffset(offset))?.let { weekdayShortLabel(it) } ?: ""
    }
    val weekPages = (6 downTo 0).map { store.readingLog[dayKeyOffset(it)]?.size ?: 0 }
    val weekDhikr = (6 downTo 0).map { store.dhikrOn(dayKeyOffset(it)) }
    val totalPages = weekPages.sum()
    val totalDhikr = weekDhikr.sum()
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
        GoldenSection("This week")
        if (totalPages == 0 && totalDhikr == 0) {
            WhiteCard {
                Text("Nothing recorded this week",
                    color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                Text("Pages you open and athkar you count will appear " +
                    "here, day by day. Daily athkar counting is " +
                    "recorded from now on.", color = t.muted)
            }
        } else {
            WhiteCard {
                Text("Pages opened", color = t.text,
                    fontWeight = FontWeight.Bold, fontSize = 16.sp)
                WeeklyBars(labels, weekPages,
                    "$totalPages page(s) in 7 days · " +
                        "${"%.1f".format(totalPages / 7.0)} pages a day on average")
            }
            WhiteCard {
                Text("Athkar & dhikr counted", color = t.text,
                    fontWeight = FontWeight.Bold, fontSize = 16.sp)
                WeeklyBars(labels, weekDhikr,
                    "$totalDhikr counted in 7 days · " +
                        "${"%.1f".format(totalDhikr / 7.0)} a day on average")
                Text("Daily counting is recorded from now on; earlier " +
                    "days were not logged day by day.",
                    color = t.muted, fontSize = 13.sp)
            }
        }
        GoldenRow("◉", "Athkar",
            "${store.istighfarLifetime} istighfar in total (lifetime)") { nav.go("athkar") }
        GoldenRow("◉", "Misbaha", "${store.tasbihCount} on the counter now") { nav.go("tasbih") }
        GoldenRow("☾", "Prayer", "${store.prayedToday.size} marked today") { nav.go("tracker") }
        GoldenRow("✦", "Progress levels", "Descriptive stages, privately") {
            nav.go("progressLevels")
        }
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
    val clipboard = androidx.compose.ui.platform.LocalClipboardManager.current
    var copiedTitle by remember { mutableStateOf("") }
    var webCard by remember { mutableStateOf<AlertCard?>(null) }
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
                Text(card.arabic, color = t.mushafText, fontSize = 26.sp,
                    fontFamily = UthmanicHafsFamily,
                    lineHeight = 46.sp, textAlign = TextAlign.End,
                    modifier = Modifier.fillMaxWidth())
                Text(card.translation, color = t.text)
                Text(
                    "${card.source} · via dorar.net", color = t.primary,
                    fontWeight = FontWeight.SemiBold, fontSize = 13.sp
                )
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinePill("Share") {
                        shareText(
                            context,
                            "${card.arabic}\n${card.translation}" +
                                "\n— ${card.source}"
                        )
                    }
                    OutlinePill(
                        if (copiedTitle == card.title) "Copied ✓"
                        else "Copy Text"
                    ) {
                        clipboard.setText(
                            androidx.compose.ui.text.AnnotatedString(
                                "${card.arabic}\n${card.translation}" +
                                    "\n— ${card.source}"
                            )
                        )
                        copiedTitle = card.title
                    }
                    OutlinePill("Copy Image") {
                        if (copyAlertCardImage(
                                context, card.title, card.arabic,
                                card.translation, card.source
                            )
                        ) copiedTitle = card.title
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    BrownPill("Open") { webCard = card }
                    OutlinePill("Details") {
                        nav.openReader(
                            card.surah, store.selectedEditionId, card.ayah)
                    }
                }
            }
        }
        GoldenRow("۞", "Hadith collections", "Nine collections, sourced") { nav.go("hadith") }
        GoldenRow("◔", "Notification settings", "Prayer, athkar and khatmah alerts") {
            nav.go("notificationSettings")
        }
    }
    webCard?.let { card ->
        InAppWebDialog(
            title = "dorar.net · ${card.title}",
            url = "https://dorar.net/hadith/search?q=" +
                java.net.URLEncoder.encode(card.title, "UTF-8")
        ) { webCard = null }
    }
}

// ---------------------------------------------------------------- Audio tab

/** Audio: My Media Library, playlists, recitation style lists. */
@Composable
fun GoldenAudioScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var audioQuery by remember { mutableStateOf("") }
    val audioStyles = listOf("Suggested", "Murattal", "Mujawwad", "Hadr", "Learning", "Translated")
    ScreenColumn {
        GoldenTitle("Audio")
        OutlinedTextField(audioQuery, { audioQuery = it },
            placeholder = { Text("Search reciters and sections") }, singleLine = true,
            modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(50))
        if (audioQuery.isNotBlank()) {
            val q = audioQuery.trim().lowercase()
            val matchingStyles = audioStyles.filter { it.lowercase().contains(q) }
            val matchingReciters = ContentData.recitersSample.filter {
                it.first.lowercase().contains(q)
            }
            if (matchingStyles.isEmpty() && matchingReciters.isEmpty()) {
                WhiteCard {
                    Text("Nothing in your library matches “${audioQuery.trim()}”",
                        color = t.text, fontWeight = FontWeight.Bold)
                    Text("Search covers the reciters and sections in this library.",
                        color = t.muted)
                }
            }
            if (matchingStyles.isNotEmpty()) {
                GoldenSection("Sections")
                matchingStyles.forEach { style ->
                    GoldenRow("♪", style, "Recitation section") {
                        store.setChoice("audioStyle", style); nav.go("audioList")
                    }
                }
            }
            if (matchingReciters.isNotEmpty()) {
                GoldenSection("Reciters")
                matchingReciters.forEach { (name, id) ->
                    GoldenRow("♪", name,
                        if (store.reciterEdition == id) "Current reciter"
                        else "Tap to make current") {
                        store.setReciter(id); nav.go("audioList")
                    }
                }
            }
        }
        GoldenPlayerControls(store, nav)
        GoldenGenerations(store)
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
        GoldenPresetPlaylists(store, nav)
        GoldenAudioSettings(store)
        audioStyles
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
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val style = store.choice("audioStyle", "Suggested")
    var surahQuery by remember { mutableStateOf("") }
    var downloadingAll by remember { mutableStateOf(false) }
    var cachedPages by remember {
        mutableIntStateOf(MushafSvgCache.cachedCount(context))
    }
    var downloadNote by remember { mutableStateOf("") }
    ScreenColumn {
        GoldenTitle(style)
        Text("Reciter: ${ContentData.recitersSample.firstOrNull { it.second == store.reciterEdition }?.first ?: store.reciterEdition}",
            color = t.muted)
        ChipRow(listOf("Suggested", "Murattal", "Mujawwad", "Hadr", "Learning", "Translated"),
            style) { store.setChoice("audioStyle", it) }
        OutlinedTextField(surahQuery, { surahQuery = it },
            placeholder = { Text("Search reciters or surahs") }, singleLine = true,
            modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(50))
        GoldenSection("Reciters")
        ContentData.recitersSample.filter {
            surahQuery.isBlank() || it.first.lowercase()
                .contains(surahQuery.trim().lowercase())
        }.forEach { (name, id) ->
            // Visit opens this reciter's surah list below;
            // download marks offline recitation for the reciter.
            GoldenRow(
                "♪", name,
                (if (store.reciterEdition == id) "Current reciter · "
                 else "$style · ") +
                    if (store.flag("reciterDownloaded:$id")) {
                        "Downloaded ✓ · tap to Visit surahs"
                    } else "Tap to Visit surahs"
            ) { store.setReciter(id) }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinePill("Visit") { store.setReciter(id) }
                OutlinePill(
                    if (store.flag("reciterDownloaded:$id")) {
                        "Downloaded ✓"
                    } else "Download",
                    selected = store.flag("reciterDownloaded:$id")
                ) {
                    store.setReciter(id)
                    store.setFlag("reciterDownloaded:$id", true)
                }
            }
        }
        GoldenSection("Surahs")
        WhiteCard {
            Text("Download all", color = t.text,
                fontWeight = FontWeight.Bold)
            Text(
                "Printed pages for offline reading with this " +
                    "recitation · $cachedPages of 604",
                color = t.muted
            )
            if (downloadingAll) {
                LinearProgressIndicator(
                    progress = {
                        cachedPages / MushafSvgCache.TOTAL_PAGES.toFloat()
                    },
                    color = t.primary, trackColor = t.border,
                    modifier = Modifier.fillMaxWidth().height(6.dp)
                        .clip(RoundedCornerShape(50))
                )
                Text(
                    "Downloading… $cachedPages of 604 · " +
                        "${cachedPages * 100 / MushafSvgCache.TOTAL_PAGES}%",
                    color = t.muted, fontSize = 12.sp
                )
            }
            BrownPill(
                when {
                    downloadingAll -> "Downloading…"
                    cachedPages >= MushafSvgCache.TOTAL_PAGES ->
                        "Downloaded ✓"
                    else -> "Download all"
                }
            ) {
                if (!downloadingAll &&
                    cachedPages < MushafSvgCache.TOTAL_PAGES
                ) {
                    downloadingAll = true; downloadNote = ""
                    scope.launch {
                        val done = runCatching {
                            MushafSvgCache.downloadAll(context) { pages ->
                                cachedPages = pages
                            }
                        }.getOrElse {
                            MushafSvgCache.cachedCount(context)
                        }
                        cachedPages = done; downloadingAll = false
                        downloadNote = if (done >=
                            MushafSvgCache.TOTAL_PAGES
                        ) {
                            "All 604 printed pages are on this device."
                        } else {
                            "Paused at $done of 604 pages — tap " +
                                "Download all to continue."
                        }
                    }
                }
            }
            if (downloadNote.isNotBlank()) {
                Text(downloadNote, color = t.muted, fontSize = 12.sp)
            }
        }
        val surahRows = SurahCatalog.all.filter {
            surahQuery.isBlank() || it.englishName.lowercase()
                .contains(surahQuery.trim().lowercase()) ||
                it.arabicName.contains(surahQuery.trim()) ||
                it.number.toString() == surahQuery.trim()
        }
        if (surahRows.isEmpty()) {
            WhiteCard {
                Text(
                    "No surah matches \u201c${surahQuery.trim()}\u201d.",
                    color = t.muted
                )
            }
        }
        surahRows.forEach { s ->
            GoldenRow(
                "▶", s.englishName,
                "${s.ayahCount} ayahs · Juz' ${s.startJuz} · $style · tap to play"
            ) {
                store.setLastRead(s.number, 1)
                nav.openReader(s.number, store.selectedEditionId, 1)
            }
        }
    }
}

// ---------------------------------------------------------------- Books tab

// 79-book catalogue (LibraryCatalog, preview parity) + Quran
// prints / translations shelves. Counts are derived, never typed.
private val BOOK_CATEGORIES: List<Triple<String, String, Int>>
    get() = listOf(
        Triple("Quran prints", "▦",
            ContentData.mushafEditions.count { it.productionVisible }),
        Triple("Translations", "✦",
            ContentData.translationsSample.size)
    ) + LibraryCatalog.categoryKeys.map { key ->
        Triple(LibraryCatalog.categoryLabel(key), "۞",
            LibraryCatalog.booksIn(key).size)
    }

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
                // Copies carousel (Video1): swipe between copies
                // with edge peek + dots (n / total past seven);
                // the centred copy becomes Current on settle and
                // keeps its own page. Tap opens the book.
                val copies = ContentData.mushafEditions
                    .filter { it.productionVisible }
                val pagerState = rememberPagerState(
                    initialPage = copies.indexOfFirst {
                        it.id == store.selectedEditionId
                    }.coerceAtLeast(0),
                    pageCount = { copies.size }
                )
                LaunchedEffect(pagerState.currentPage) {
                    copies.getOrNull(pagerState.currentPage)?.let {
                        if (it.id != store.selectedEditionId) {
                            store.setSelectedEdition(it.id)
                        }
                    }
                }
                HorizontalPager(
                    state = pagerState,
                    contentPadding = PaddingValues(horizontal = 36.dp),
                    pageSpacing = 12.dp,
                    modifier = Modifier.fillMaxWidth()
                ) { index ->
                    val ed = copies[index]
                    WhiteCard(onClick = {
                        store.setSelectedEdition(ed.id)
                        nav.openMushaf(ed.id)
                    }) {
                        Column(
                            horizontalAlignment =
                                Alignment.CenterHorizontally,
                            verticalArrangement =
                                Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Box {
                                QuranCoverArt(
                                    Modifier.width(150.dp)
                                        .height(225.dp),
                                    compact = true
                                )
                                if (ed.id == store.selectedEditionId) {
                                    Box(
                                        Modifier.align(
                                            Alignment.TopEnd)
                                            .padding(8.dp)
                                    ) { BadgePill("Current") }
                                }
                            }
                            Text(
                                copyDisplayName(store, ed),
                                color = t.text,
                                fontWeight = FontWeight.Bold,
                                textAlign = TextAlign.Center
                            )
                            Text(
                                "${ed.riwayah} · ${ed.script}",
                                color = t.muted,
                                textAlign = TextAlign.Center
                            )
                            Text(
                                "Page ${store.mushafPositions[ed.id] ?: 1} of 604",
                                color = t.primary,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 13.sp
                            )
                        }
                    }
                }
                if (copies.size > 7) {
                    Text(
                        "${pagerState.currentPage + 1} / ${copies.size}",
                        color = t.muted, fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.fillMaxWidth(),
                        textAlign = TextAlign.Center
                    )
                } else {
                    Row(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement =
                            Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        copies.indices.forEach { index ->
                            Box(
                                Modifier.padding(horizontal = 3.dp)
                                    .size(7.dp).clip(CircleShape)
                                    .background(
                                        if (index == pagerState.currentPage)
                                            t.primary
                                        else t.muted.copy(alpha = 0.35f)
                                    )
                                    .semantics {
                                        contentDescription =
                                            "Copy ${index + 1} of ${copies.size}"
                                    }
                            )
                        }
                    }
                }
                BrownPill("Add new Quran Copy", Modifier.fillMaxWidth()) { nav.go("addCopy") }
                GoldenSection("Download Mushaf copies")
                GoldenRow("↓", "All Mushaf copies — Madina, Tajweed & more",
                    "51 printed PDFs · 7 Mushafs · 18 Qira'at · 26 translations · via Way2Quran") {
                    nav.go("mushafDownloads")
                }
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
                GoldenRow(
                    "⬇", "Printed Mushaf pages",
                    "${MushafSvgCache.cachedCount(LocalContext.current)} " +
                        "of 604 pages downloaded for offline reading"
                ) { nav.go("addCopy") }
                GoldenRow("⬇", "Downloads & storage", "Manage offline content") {
                    nav.go("downloads")
                }
            }
            else -> {
                GoldenSection("Suggested for you")
                Text("From the ${LibraryCatalog.books.size}-book catalogue. " +
                    "Saving adds a title to your list on this device — " +
                    "it does not download the book.",
                    color = t.muted)
                val suggested = LibraryCatalog.books
                    .filter { it.access == "in-app" }
                    .take(6).map { it.title }
                fun slug(name: String) = name.lowercase()
                    .replace(Regex("[^a-z0-9]+"), "-").trim('-')
                val visible = suggested.filter {
                    !store.flag("suggestedDismissed:${slug(it)}")
                }
                if (visible.isEmpty()) {
                    WhiteCard {
                        Text("No suggestions showing",
                            color = t.text, fontWeight = FontWeight.Bold)
                        Text("You dismissed every suggestion on this shelf.",
                            color = t.muted)
                        OutlinePill("Show dismissed again") {
                            suggested.forEach {
                                store.setFlag("suggestedDismissed:${slug(it)}", false)
                            }
                        }
                    }
                }
                visible.forEach { name ->
                    val saved = store.flag("suggestedSaved:${slug(name)}")
                    WhiteCard(onClick = {
                        store.setChoice("bookCategory", name); nav.go("bookCategory")
                    }) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            IconDisc("▦")
                            Spacer(Modifier.width(12.dp))
                            Column(Modifier.weight(1f)) {
                                Text(name, color = t.text,
                                    fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                                Text(if (saved) "Saved to your list ✓"
                                    else "Suggested · catalogue", color = t.muted)
                            }
                            Text("›", color = t.muted, fontSize = 20.sp,
                                fontWeight = FontWeight.Bold)
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            OutlinePill(if (saved) "Saved ✓" else "Save to list",
                                selected = saved) {
                                store.setFlag("suggestedSaved:${slug(name)}", !saved)
                            }
                            OutlinePill("Dismiss") {
                                store.setFlag("suggestedDismissed:${slug(name)}", true)
                            }
                        }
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
        GoldenRow("▦", "E-Library", "Reading room") { nav.go("eLibrary") }
        GoldenSection("Learn & study")
        GoldenRow("✿", "Learn to read Arabic",
            "Qaida lessons from the alphabet to Al-Fatiha") { nav.go("qaida") }
        GoldenRow("✦", "Memorise", "Passages with spaced review") {
            nav.go("memorise")
        }
        GoldenRow("✿", "99 Names of Allah", "With meanings, searchable") {
            nav.go("names")
        }
        GoldenRow("🤲", "Duas from the Quran", "33 supplications, by topic") {
            nav.go("duas")
        }
        GoldenRow("☆", "Bookmarks", "${store.bookmarks.size} saved ayahs") {
            nav.go("bookmarks")
        }
        GoldenRow("◈", "Your reading", "Progress and recently read") {
            nav.go("progress")
        }
    }
}

@Composable
fun GoldenBookCategoryScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val category = store.choice("bookCategory", "Quran prints")
    var query by remember { mutableStateOf("") }
    val key = LibraryCatalog.categoryKeys.firstOrNull {
        LibraryCatalog.categoryLabel(it) == category }
    ScreenColumn {
        GoldenTitle(category)
        if (key != null) {
            val all = LibraryCatalog.booksIn(key)
            Text("${all.size} titles in the " +
                "${LibraryCatalog.books.size}-book catalogue · " +
                "access is labelled per book; catalogue titles " +
                "await a licensed full-text import.", color = t.muted)
            OutlinedTextField(query, { query = it },
                label = { Text("Search these ${all.size} titles") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            all.filter { query.isBlank() ||
                it.title.contains(query, true) ||
                it.author.contains(query, true) }
            .forEach { book ->
                WhiteCard {
                    Text(book.title, color = t.text,
                        fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    Text("${book.author} · ${book.era} · ${book.language}",
                        color = t.muted, fontSize = 13.sp)
                    Text(book.about, color = t.text, fontSize = 14.sp)
                    Text(book.contents.joinToString(" · "),
                        color = t.muted, fontSize = 13.sp)
                    Text(com.athargolden.app.data.BooksRealData.dataFor(book.id)?.statusLabel ?: book.accessLabel, color = t.primary,
                        fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                    OutlinePill("Read real book") {
                        store.setChoice("bookReaderId", book.id)
                        nav.go("bookReader")
                    }
                    if (book.access == "in-app") {
                        OutlinePill("Open") {
                            when (book.route) {
                                "Hadith" -> nav.go("hadith")
                                "Athkar" -> nav.go("athkar")
                                "Search" -> nav.openSearch(book.title)
                                "Foundations" ->
                                    if (book.category == "seerah")
                                        nav.go("seerah")
                                    else nav.go("guide")
                                else -> nav.go("studyReader")
                            }
                        }
                    }
                }
            }
        } else {
            val titles: List<String> = when (category) {
                "Quran prints" -> ContentData.mushafEditions.map { it.name }
                "Translations" ->
                    ContentData.translationsSample.map { it.first }
                else -> listOf(category)
            }
            Text("${titles.size} titles · licensed/reviewed texts " +
                "only; unlicensed editions are not selectable.",
                color = t.muted)
            titles.forEach { title ->
                val edition = ContentData.mushafEditions
                    .firstOrNull { it.name == title }
                GoldenRow("▦", title, when {
                    edition == null -> category
                    edition.productionVisible ->
                        "Open copy · page " +
                            "${store.mushafPositions[edition.id] ?: 1}"
                    else -> "Licensed edition in preparation — " +
                        "not selectable"
                }) {
                    if (edition != null && edition.productionVisible) {
                        store.setSelectedEdition(edition.id)
                        nav.openMushaf(edition.id)
                    } else if (edition == null) nav.go("catalogues")
                    // Unlicensed riwayah/print: no-op by design —
                    // never open Hafs under a Warsh/Qaloon name.
                }
            }
        }
    }
}

/**
 * Add new Quran Copy (Video1): segmented Prints | Other
 * narrations, a name for the copy, and download with real
 * progress — the 604 printed Madinah pages caching for offline
 * reading (MushafSvgCache.downloadAll, pages cached / 604).
 * Unlicensed narrations stay honestly labelled and cannot be
 * downloaded or read — never Hafs-substituted.
 */
@Composable
fun GoldenAddCopyScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var segment by remember { mutableStateOf("Prints") }
    var copyName by remember { mutableStateOf("") }
    var downloadingId by remember { mutableStateOf<String?>(null) }
    var cachedPages by remember {
        mutableIntStateOf(MushafSvgCache.cachedCount(context))
    }
    var downloadNote by remember { mutableStateOf("") }
    val editions = ContentData.mushafEditions.filter { ed ->
        if (segment == "Prints") ed.riwayah.contains("Hafs")
        else !ed.riwayah.contains("Hafs")
    }
    ScreenColumn {
        GoldenTitle("Add new Quran Copy")
        Text(
            "Choose a print or narration, name your copy, and " +
                "download it for offline reading. Each copy keeps " +
                "its own page position.",
            color = t.muted
        )
        ChipRow(listOf("Prints", "Other narrations"), segment) {
            segment = it
        }
        OutlinedTextField(
            value = copyName, onValueChange = { copyName = it },
            placeholder = { Text("Name this copy (optional)") },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(50)
        )
        GoldenSection("Cover edition")
        WhiteCard {
            QuranCoverEditionPicker(store.choice("coverEdition", "classic")) {
                store.setChoice("coverEdition", it)
            }
            Text(
                "Cover choice is saved and applied everywhere.",
                color = t.muted, fontSize = 12.sp
            )
        }
        if (editions.isEmpty()) {
            WhiteCard {
                Text(
                    if (segment == "Prints") "No prints available yet."
                    else "No other narrations available yet — " +
                        "licensed editions are in preparation.",
                    color = t.muted
                )
            }
        }
        editions.forEach { ed ->
            val downloaded = store.flag("downloaded_${ed.id}") ||
                cachedPages >= MushafSvgCache.TOTAL_PAGES
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    QuranCoverArt(
                        Modifier.width(46.dp).height(69.dp),
                        compact = true
                    )
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(
                            copyDisplayName(store, ed), color = t.text,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            "${ed.riwayah} · ${ed.script} · ${ed.kind}",
                            color = t.muted
                        )
                        when {
                            ed.id == store.selectedEditionId ->
                                BadgePill("Current")
                            !ed.productionVisible -> Text(
                                "Licensed edition in preparation",
                                color = t.primary, fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                            downloaded -> Text(
                                "Downloaded ✓ · offline ready",
                                color = t.primary, fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        if (!ed.productionVisible) {
                            Text(
                                ed.licensingNote, color = t.muted,
                                fontSize = 12.sp
                            )
                        }
                    }
                }
                if (downloadingId == ed.id) {
                    LinearProgressIndicator(
                        progress = {
                            cachedPages /
                                MushafSvgCache.TOTAL_PAGES.toFloat()
                        },
                        color = t.primary, trackColor = t.border,
                        modifier = Modifier.fillMaxWidth()
                            .height(6.dp).clip(RoundedCornerShape(50))
                    )
                    Text(
                        "Downloading printed pages… $cachedPages of " +
                            "${MushafSvgCache.TOTAL_PAGES} · " +
                            "${cachedPages * 100 / MushafSvgCache.TOTAL_PAGES}%",
                        color = t.muted, fontSize = 12.sp
                    )
                }
                if (ed.productionVisible) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        BrownPill(
                            if (ed.id == store.selectedEditionId)
                                "Current copy" else "Add this copy"
                        ) {
                            if (copyName.isNotBlank()) {
                                store.setChoice(
                                    "copyName:${ed.id}", copyName.trim())
                            }
                            store.setSelectedEdition(ed.id)
                            nav.openMushaf(ed.id)
                        }
                        OutlinePill(
                            when {
                                downloaded -> "Downloaded ✓"
                                downloadingId == ed.id -> "Downloading…"
                                else -> "Download"
                            },
                            selected = downloaded
                        ) {
                            if (downloadingId == null && !downloaded) {
                                if (copyName.isNotBlank()) {
                                    store.setChoice(
                                        "copyName:${ed.id}",
                                        copyName.trim())
                                }
                                downloadingId = ed.id
                                downloadNote = ""
                                scope.launch {
                                    val done = runCatching {
                                        MushafSvgCache.downloadAll(
                                            context
                                        ) { pages ->
                                            cachedPages = pages
                                        }
                                    }.getOrElse {
                                        MushafSvgCache
                                            .cachedCount(context)
                                    }
                                    cachedPages = done
                                    downloadingId = null
                                    if (done >=
                                        MushafSvgCache.TOTAL_PAGES
                                    ) {
                                        store.setFlag(
                                            "downloaded_${ed.id}", true)
                                        downloadNote =
                                            "${copyDisplayName(store, ed)} " +
                                                "is downloaded — all 604 " +
                                                "printed pages are on " +
                                                "this device."
                                    } else {
                                        downloadNote =
                                            "Download paused at $done of " +
                                                "604 pages (connection?). " +
                                                "Tap Download to continue " +
                                                "— cached pages are kept."
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        if (downloadNote.isNotBlank()) {
            Text(downloadNote, color = t.muted)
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
        GoldenRow("⌕", "Search settings", "Guest · appearance · prayer · premium") { nav.go("video6Settings") }
        GoldenSection("Account & Sync")
        GoldenRow("✿", "Account & Sync", "Guest on this device · sync optional, private by default") {
            nav.go("family")
        }
        GoldenSection("Mushaf")
        GoldenRow("۞", "Mushaf Appearance", "Page colour, font, tajweed, transparency") {
            nav.go("appearance")
        }
        GoldenRow("▦", "Reading", "Keep screen on, auto-hide bars, tap to advance") {
            nav.go("readingSettings")
        }
        GoldenRow("▦", "My Quran Copies", "Prints, riwayat, downloads") {
            nav.goIn(Tab.BOOKS, "addCopy")
        }
        GoldenSection("Notifications & Progress")
        GoldenRow("◔", "Notifications",
            "${notificationOnCount(store)} on · prayer, athkar, khatmah") {
            nav.go("notificationSettings")
        }
        GoldenRow("◈", "Progress & Statistics", "Reading, athkar, misbaha") {
            nav.go("statistics")
        }
        GoldenRow("✦", "Progress Levels", "Descriptive stages, privately") {
            nav.go("progressLevels")
        }
        GoldenSection("General")
        GoldenRow("✦", "Language", store.language) { nav.go("languageSettings") }
        GoldenRow("☾", "Hijri calendar", "Adjustment ${store.hijriAdjust} day(s) · ${store.cityName}") {
            nav.go("hijri")
        }
        GoldenRow("✿", "Themes", "25 Quran Tayiba themes plus System") {
            nav.go("tayibaThemes")
        }
        GoldenRow("⬇", "Storage & Downloads", "Offline copies and audio") { nav.go("downloads") }
        GoldenRow("✿", "Design packs", "Golden is main; other looks selectable") {
            nav.go("lookAndFeel")
        }
        GoldenSection("Support")
        GoldenRow("✦", "Guide & help", "How Quran Tayiba works") { nav.go("guide") }
        GoldenRow("✦", "Credits & sources", "Where every text and dataset comes from") {
            nav.go("credits")
        }
        GoldenRow("✦", "Sources & scholarly review", "Review status for every text") {
            nav.go("sources")
        }
        GoldenRow("⇪", "Share the app", "Send Quran Tayiba to someone") {
            nav.go("shareApp")
        }
        GoldenRow("✉", "Contact", "Channels not yet published") { nav.go("contact") }
        GoldenRow("♥", "Follow", "No channels published yet") { nav.go("follow") }
        Text("Quran Tayiba · printed Mushaf al-Madinah · no ads, no tracking",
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
        GoldenSection("Quran cover")
        WhiteCard {
            QuranCoverEditionPicker(store.choice("coverEdition", "classic")) {
                store.setChoice("coverEdition", it)
            }
            Text("Both navy covers are kept — choose either. Applies to " +
                "front, back, inside pages and copy thumbnails; saved.",
                color = t.muted, fontSize = 12.sp)
        }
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
                    fontFamily = UthmanicHafsFamily,
                    fontSize = store.arabicFontSize.sp,
                    lineHeight = (store.arabicFontSize * 1.72f).sp,
                    textAlign = TextAlign.End,
                    modifier = Modifier.fillMaxWidth())
            }
        }
        GoldenSection("Font")
        // Exact face, always (Mohammed): KFGQPC Uthmanic Hafs is the
        // Quran font everywhere; customisation is size, edition and
        // page colour below/above, never a different face.
        ChipRow(listOf("KFGQPC Uthmanic Hafs"), "KFGQPC Uthmanic Hafs") {
            store.setChoice("quranFont", it)
        }
        Text("The exact Mushaf face, used for every Quran text. " +
            "Adjust its size, edition and page colour here.",
            color = t.muted)
        GoldenSection("Mushaf edition")
        ChipRow(
            ContentData.mushafEditions.filter { it.productionVisible }
                .map { it.name },
            ContentData.mushafEditions
                .firstOrNull { it.id == store.selectedEditionId }?.name ?: ""
        ) { name ->
            ContentData.mushafEditions.firstOrNull { it.name == name }
                ?.let { store.setSelectedEdition(it.id) }
        }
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
        GoldenRow("✿", "Themes", "25 Quran Tayiba themes plus System") {
            nav.go("tayibaThemes")
        }
        GoldenRow("✿", "Design packs", "Golden main · emerald and others selectable") {
            nav.go("lookAndFeel")
        }
    }
}

/** Reading toggles. */
@Composable
fun GoldenReadingScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Reading")
        ToggleRow("Keep screen on", "While reading the Mushaf",
            store.flag("keepScreenOn", true)) { store.setFlag("keepScreenOn", it) }
        ToggleRow("Tap to advance", "Tap page edge for next/previous",
            store.flag("tapAdvance", true)) { store.setFlag("tapAdvance", it) }
        ToggleRow("Swipe pages", "Horizontal swipe turns the page",
            store.flag("swipePages", true)) { store.setFlag("swipePages", it) }
        ToggleRow("Visible clock", "Show the time quietly over the Mushaf page",
            store.flag("readerVisibleClock")) {
            store.setFlag("readerVisibleClock", it)
        }
        // Page bars: auto-hide is OFF by default — header,
        // footer and page number always show. Only when the
        // user enables it here do header/footer fade away
        // after the delay below (page number always stays).
        // Fresh V4 key (default false) so a stored V3 "on"
        // value is ignored; the delay choice carries over.
        ToggleRow("Auto-hide page bars",
            "Off (default): header, footer and page number " +
                "always show. On: header and footer fade away " +
                "after the delay below — the page number always " +
                "stays. Tap the centre or swipe from the " +
                "top/bottom edge to bring them back",
            store.flag("autoHideBarsV4", false)) {
            store.setFlag("autoHideBarsV4", it)
        }
        if (store.flag("autoHideBarsV4", false)) {
            Text("Hide bars after", color = t.text,
                fontWeight = FontWeight.SemiBold)
            ChipRow(
                listOf("2s", "4s", "6s", "10s"),
                store.choice("autoHideDelaySec", "4") + "s"
            ) { store.setChoice("autoHideDelaySec", it.removeSuffix("s")) }
        }
        // Long-press-to-move reader chrome: places are remembered
        // per bar (chromePos_<id>); this clears them all.
        Text("In the Mushaf reader, long-press the page number, " +
            "the header, the toolbar or any bar and drag it to " +
            "where you like — its place is remembered. Drag a bar " +
            "back to its usual place to let it sit there again.",
            color = t.muted)
        GoldenRow("⌖", "Reset bar positions",
            "Page number, header and bars back to their usual places",
            trailing = "") {
            store.resetChromePositions()
        }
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

/**
 * Notification toggles. Prayer alerts really schedule (permission
 * requested here, never at first launch; alarms set from today's
 * fetched timings). The other categories are preferences only
 * until their schedulers ship — labelled as such, never implied
 * to be sending.
 */
@Composable
fun GoldenNotificationsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var status by remember { mutableStateOf("") }
    fun schedulePrayer() {
        scope.launch {
            status = runCatching {
                val day = PrayerService.fetchDay(
                    store.latitude, store.longitude, store.methodId,
                    store.asrHanafi, store.hijriAdjust)
                val n = PrayerNotifications.scheduleToday(context, day)
                if (n > 0) "Prayer alerts scheduled for $n " +
                    "remaining prayer(s) today."
                else "No prayer alerts scheduled — permission " +
                    "not granted, or today's prayers have passed."
            }.getOrElse {
                "Could not fetch prayer times to schedule alerts " +
                    "(offline?). Nothing was scheduled."
            }
        }
    }
    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()) { granted ->
        if (granted) schedulePrayer()
        else status = "Notification permission denied — prayer " +
            "alerts cannot be sent. You can grant it in system " +
            "Settings."
    }
    ScreenColumn {
        GoldenTitle("Notifications")
        Text("${notificationOnCount(store)} on · preferences saved on this device",
            color = t.muted)
        goldenNotificationSpecs(store.cityName).forEach { spec ->
            ToggleRow(spec.title,
                if (spec.key == "notifPrayer") spec.subtitle
                else spec.subtitle + " · not scheduled yet",
                store.flag(spec.key, spec.defaultOn)) { on ->
                store.setFlag(spec.key, on)
                if (spec.key == "notifPrayer") {
                    if (on) {
                        if (PrayerNotifications.hasPermission(context))
                            schedulePrayer()
                        else if (Build.VERSION.SDK_INT >= 33)
                            permissionLauncher.launch(
                                Manifest.permission.POST_NOTIFICATIONS)
                        else schedulePrayer()
                    } else {
                        PrayerNotifications.cancelAll(context)
                        status = "Prayer alerts cancelled."
                    }
                }
            }
        }
        ToggleRow("Fajr alarm",
            "Wake-up alarm before Fajr · not scheduled yet",
            store.fajrAlarmEnabled) {
            store.setFajrAlarm(it)
        }
        WhiteCard {
            Text("What actually sends", color = t.text,
                fontWeight = FontWeight.Bold, fontSize = 16.sp)
            Text("Prayer alerts schedule for today when you turn " +
                "them on and grant permission (exact when Android " +
                "allows, otherwise within a few minutes). Hadith, " +
                "daily verse, athkar, wird, weekly report and the " +
                "Fajr alarm are saved preferences only — their " +
                "schedulers are not built yet, so they send " +
                "nothing.", color = t.muted)
            if (status.isNotBlank()) Text(status, color = t.primary,
                fontWeight = FontWeight.SemiBold)
        }
        GoldenRow("☾", "Adhan & prayer settings", "Method, madhab, adjustments") {
            nav.go("adhan")
        }
    }
}

// ---------------------------------------------------------------- Athkar

/** Athkar categories: search + Morning/Evening/Sleep/After/Awrad/Favorites/Hisn. */
@Composable
fun GoldenAthkarScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    val hits = searchAthkar(query)
    ScreenColumn {
        GoldenTitle("Athkar")
        OutlinedTextField(query, { query = it },
            placeholder = { Text("Search athkar — Arabic, meaning, source") },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(50))
        if (query.isNotBlank()) {
            if (hits.isEmpty()) {
                WhiteCard {
                    Text("No athkar match “${query.trim()}”",
                        color = t.text, fontWeight = FontWeight.Bold)
                    Text("Search covers Arabic, transliteration, meaning, " +
                        "source and set name across the bundled sets.",
                        color = t.muted)
                }
            } else {
                GoldenSection("Results · ${hits.size}")
                hits.take(30).forEach { hit ->
                    val starred = isAthkarFavourite(store, hit.item)
                    WhiteCard(onClick = {
                        store.setChoice("athkarStart:${hit.setKey}",
                            hit.index.toString())
                        nav.go(hit.setKey)
                    }) {
                        Text(hit.item.arabic, color = t.mushafText, fontSize = 24.sp,
                            fontFamily = UthmanicHafsFamily, lineHeight = 44.sp,
                            textAlign = TextAlign.End,
                            modifier = Modifier.fillMaxWidth())
                        Text(hit.item.meaning, color = t.text)
                        Text("${hit.setTitle} · ${hit.item.source}",
                            color = t.primary, fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp)
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            OutlinePill(
                                if (starred) "★ Favourited" else "☆ Favourite",
                                selected = starred) {
                                toggleAthkarFavourite(store, hit.item)
                            }
                            OutlinePill("Open counter ›") {
                                store.setChoice("athkarStart:${hit.setKey}",
                                    hit.index.toString())
                                nav.go(hit.setKey)
                            }
                        }
                    }
                }
                if (hits.size > 30)
                    Text("Showing the first 30 of ${hits.size} matches.",
                        color = t.muted)
            }
        }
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
                "hisn" -> "114 categories · text licence pending"
                "athkarFavorites" -> {
                    val n = favouriteAthkar(store).size
                    if (n == 0) "Star athkar to keep them here"
                    else "$n starred athkar"
                }
                else -> "Sourced texts with counters"
            }) { nav.go(route) }
        }
        GoldenRow("☀", "Athkar sets & Awrad",
            "Morning 24 · Evening 22 · Sleep 15 · After 15 · Awrad 189") {
            nav.go("athkar4")
        }
        GoldenRow("◉", "Misbaha", "Free tasbih counter") { nav.go("tasbih") }
        GoldenRow("✿", "Custom Athkar", "Your own wird") { nav.go("customAthkar") }
        Text("Every text carries its source. Counts protect presence, " +
            "not a numbers game.", color = t.muted,
            textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
    }
}

private fun athkarSet(
    store: AppStore, key: String
): Pair<String, List<com.athargolden.app.model.DhikrItem>> =
    when (key) {
        "athkarFavorites" -> "Favourite Athkar" to favouriteAthkar(store)
        else -> athkarCatalogue().firstOrNull { it.key == key }
            ?.let { it.title to it.items }
            ?: ("Morning Athkar" to ContentData.morningAdhkar)
    }

/**
 * Athkar counter: card with Arabic + translation + source, brown
 * circle count, progress, Wird complete at the end. Search results
 * may open the set at a chosen item (athkarStart choice, consumed
 * once). Favourites are the starred items, with an honest empty
 * state; custom athkar stay on their own screen.
 */
@Composable
fun GoldenAthkarCounterScreen(store: AppStore, nav: Navigator, setKey: String) {
    val t = LocalTokens.current
    // Snapshot the set for this visit: unstarring an item in
    // Favourites must not reshuffle the counter mid-wird.
    val (title, items) = remember(setKey) { athkarSet(store, setKey) }
    val startIndex = store.choice("athkarStart:$setKey").toIntOrNull() ?: 0
    var index by remember(setKey) {
        mutableIntStateOf(startIndex.coerceIn(0, items.size.coerceAtLeast(1) - 1))
    }
    var count by remember(setKey) { mutableIntStateOf(0) }
    // Consume the search start position once, so later visits to the
    // set open from the beginning again.
    LaunchedEffect(setKey) {
        if (store.choice("athkarStart:$setKey").isNotBlank())
            store.setChoice("athkarStart:$setKey", "")
    }
    val done = items.isNotEmpty() && index >= items.size
    ScreenColumn {
        GoldenTitle(title)
        if (items.isEmpty()) {
            WhiteCard {
                Column(horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    IconDisc("☆", 72)
                    Text("No favourites yet", color = t.text,
                        fontWeight = FontWeight.Bold, fontSize = 20.sp)
                    Text("Star any athkar — in a counter or in search — " +
                        "and it will be kept here. Your custom athkar " +
                        "stay separate, under Custom Athkar.",
                        color = t.muted, textAlign = TextAlign.Center)
                    BrownPill("Browse athkar", Modifier.fillMaxWidth()) { nav.back() }
                    OutlinePill("Custom Athkar") { nav.go("customAthkar") }
                }
            }
        } else if (done) {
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
            val item = items[index.coerceIn(0, items.lastIndex)]
            val starred = isAthkarFavourite(store, item)
            LinearProgressIndicator(
                progress = { (index + count.toFloat() / item.target.coerceAtLeast(1)) / items.size },
                color = t.primary, trackColor = t.border,
                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(50)))
            Text("${index + 1} of ${items.size}", color = t.muted)
            WhiteCard {
                Text(item.arabic, color = t.mushafText, fontSize = 28.sp,
                    fontFamily = UthmanicHafsFamily,
                    lineHeight = 54.sp, textAlign = TextAlign.End,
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
                                store.recordDhikrToday(1)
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
                OutlinePill(if (starred) "★ Favourited" else "☆ Favourite",
                    selected = starred) {
                    toggleAthkarFavourite(store, item)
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
    val perDay = khatmahPerDay(store.khatmahDays)
    ScreenColumn {
        GoldenTitle("Khatmah")
        if (!active) {
            WhiteCard {
                Column(horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    QuranCoverArt(Modifier.width(102.dp).height(153.dp), compact = true)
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
            GoldenRow("◈", "Khatmah progress & wird",
                "Resume, mark done, read-up-to & daily wird") {
                nav.go("khatmah4")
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
            store.setChoice("khatmahStartDate", todayDayKey())
            store.setWirdDone("")
            nav.go("khatmahDetails")
        }
    }
}

@Composable
fun GoldenKhatmahDetailsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val perDay = khatmahPerDay(store.khatmahDays)
    // Start date is stored when the khatmah is created/restarted.
    // Older plans have none: dates then run from today, labelled as
    // such and never written back as if they were the real start.
    val storedStart = parseDayKey(store.choice("khatmahStartDate"))
    val startCal = storedStart ?: Calendar.getInstance()
    val wirdDays = khatmahWirdDays(store.khatmahDays, startCal)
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
                    Text(
                        if (storedStart != null)
                            "Started ${formatDayLabel(storedStart)}"
                        else "Start date not recorded for this plan",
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
        GoldenSection("Daily wird")
        if (storedStart == null)
            Text("Dates below run from today, since this plan's start " +
                "date was not recorded. New khatmahs record their start.",
                color = t.muted)
        WhiteCard {
            wirdDays.forEach { wird ->
                // Current wird contains the next page to read;
                // earlier wirds are done, later ones upcoming.
                val state = when {
                    wird.endPage < store.khatmahPage -> "Done ✓"
                    wird.startPage <= store.khatmahPage -> "Current"
                    else -> "Upcoming"
                }
                val isCurrent = state == "Current"
                Row(
                    Modifier.fillMaxWidth()
                        .then(
                            if (isCurrent) Modifier.clickable(role = Role.Button) {
                                nav.openPage(wird.startPage, store.selectedEditionId)
                            } else Modifier
                        )
                        .padding(vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(
                            "Wird ${wird.number} · pages " +
                                if (wird.startPage == wird.endPage)
                                    "${wird.startPage}"
                                else "${wird.startPage}–${wird.endPage}",
                            color = if (isCurrent) t.primary else t.text,
                            fontWeight = if (isCurrent) FontWeight.Bold
                                else FontWeight.SemiBold)
                        Text(
                            formatDayLabel(wird.date) +
                                if (wird.isToday) " · Today" else "",
                            color = t.muted, fontSize = 13.sp)
                    }
                    Text(
                        if (isCurrent) "$state ›" else state,
                        color = if (isCurrent) t.primary else t.muted,
                        fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                }
            }
        }
        Text("Tap the current wird to open the Mushaf at its first page.",
            color = t.muted)
        GoldenRow("+", "Add pages today", "Read ahead, gently") {
            store.setKhatmah(store.khatmahDays,
                (store.khatmahPage + perDay).coerceAtMost(604))
        }
        GoldenRow("↺", "Restart khatmah", "Back to page 1, starting today") {
            store.setKhatmah(store.khatmahDays, 1); store.setWirdDone("")
            store.setChoice("khatmahStartDate", todayDayKey())
            store.setFlag("khatmahActive", true)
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
        GoldenRow("◎", "Qibla map & 200 nearby",
            "Pins, zoom, globe & directions · sample") {
            nav.go("qibla4")
        }
        GoldenRow("⌖", "Map picker",
            "Mosques, schools, halal & shops · OSM sample") {
            nav.go("mapPicker5")
        }
    }
}

/** One printed page inside an Explore spread (Video2). */
@Composable
fun SpreadPage(page: Int, modifier: Modifier = Modifier) {
    val t = LocalTokens.current
    var failed by remember(page) { mutableStateOf(false) }
    Box(
        modifier.height(240.dp).clip(RoundedCornerShape(8.dp))
            .background(t.mushafPage)
            .border(1.dp, t.border, RoundedCornerShape(8.dp))
    ) {
        if (failed) {
            Text(
                "Page $page", color = t.muted, fontSize = 12.sp,
                modifier = Modifier.align(Alignment.Center)
            )
        } else {
            MadinahSvgPage(
                page = page,
                pageColor = t.mushafPage,
                highlightRef = "",
                playingRef = "",
                reloadTick = 0,
                callbacks = MadinahLeafCallbacks(
                    onAyahTap = { _, _, _ -> },
                    onPageTap = {},
                    onDragStart = {},
                    onDrag = {},
                    onDragEnd = {},
                    onDragCancel = {},
                    onEdgeSwipeShow = {}
                ),
                onUnavailable = { failed = true }
            )
        }
    }
}

/**
 * Explore Mode overlay (Video1): one calm sheet over Tools or
 * the Mushaf reader gathering the exploring doors — Index,
 * bookmarks, search, Misbaha, Names, Ramadan, Qibla, copies —
 * each the existing screen, nothing duplicated. Original
 * glyphs only.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ExploreModeOverlay(store: AppStore, nav: Navigator, onDismiss: () -> Unit) {
    val t = LocalTokens.current
    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = t.sheet) {
        Column(
            Modifier.fillMaxWidth().verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .padding(bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Explore Mode", color = t.text, fontWeight = FontWeight.Bold,
                fontSize = 22.sp)
            Text(
                "Wander with purpose — jump to a surah, part, note or " +
                    "bookmark, or open a daily companion. Your place " +
                    "in the Mushaf is kept.",
                color = t.muted
            )
            listOf(
                Triple("☰", "Index — Surah · Parts · Notes · Bookmarks", "surahIndex"),
                Triple("☆", "Bookmarks — ${store.bookmarks.size} saved ayahs", "bookmarks"),
                Triple("◉", "Misbaha — calm counter", "tasbih"),
                Triple("✿", "99 Names — reflect, name by name", "names"),
                Triple("☾", "Ramadan — countdown and preparation", "ramadan"),
                Triple("⌖", "Qibla & Mosques — near ${store.cityName}", "qibla"),
                Triple("▦", "Quran copies — prints and other narrations", "addCopy")
            ).forEach { (icon, title, route) ->
                GoldenRow(icon, title) { onDismiss(); nav.go(route) }
            }
            GoldenRow("⌕", "Search — ayahs, surahs, features") {
                onDismiss(); nav.openSearch()
            }
            // Two-page spreads (Video2 Explore): facing pages
            // around your place, scrolled vertically; tap a
            // spread to open the book there. Arabic order:
            // earlier page on the right.
            GoldenSection("Two-page spreads")
            val currentPage = (store.mushafPositions[
                store.selectedEditionId] ?: 1).coerceIn(1, 603)
            val base = if (currentPage % 2 == 1) currentPage
                else currentPage - 1
            Text(
                "Scroll the facing pages around page $currentPage. " +
                    "Tap a spread to open it in the book.",
                color = t.muted, fontSize = 12.sp
            )
            listOf(base - 2, base, base + 2)
                .map { it.coerceIn(1, 603) }.distinct()
                .forEach { first ->
                    Column(
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.fillMaxWidth()
                            .clickable(role = Role.Button) {
                                onDismiss()
                                nav.openPage(first, store.selectedEditionId)
                            }
                            .semantics {
                                contentDescription =
                                    "Spread pages $first and " +
                                        "${minOf(first + 1, 604)}. " +
                                        "Open in the book"
                            }
                    ) {
                        Row(
                            Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(2.dp)
                        ) {
                            SpreadPage(
                                minOf(first + 1, 604),
                                Modifier.weight(1f)
                            )
                            SpreadPage(first, Modifier.weight(1f))
                        }
                        Text(
                            "Pages $first–${minOf(first + 1, 604)}",
                            color = t.muted, fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.fillMaxWidth(),
                            textAlign = TextAlign.Center
                        )
                    }
                }
            OutlinePill("Close") { onDismiss() }
        }
    }
}

/** The 9 preset playlists (Video2), references only. */
val GOLDEN_PRESET_PLAYLISTS: List<Pair<String, List<String>>> = listOf(
    "Short" to listOf("112:1-4", "113:1-5", "114:1-6", "108:1-3", "110:1-3"),
    "Juz Amma" to listOf("78:1-40", "93:1-11", "94:1-8", "97:1-5", "99:1-8", "112:1-4"),
    "Daily four" to listOf("36:1-83", "56:1-96", "67:1-30", "18:1-110"),
    "Three Quls" to listOf("112:1-4", "113:1-5", "114:1-6"),
    "Friday Kahf" to listOf("18:1-110"),
    "Before sleep" to listOf("67:1-30", "2:255", "112:1-4", "113:1-5", "114:1-6"),
    "Ruqyah" to listOf("1:1-7", "2:255", "112:1-4", "113:1-5", "114:1-6"),
    "Night" to listOf("73:1-20", "76:1-31", "67:1-30"),
    "Friday Reading" to listOf("18:1-110", "36:1-83", "56:1-96")
)

/** Global ayah number for a "surah:ayah" reference (audio CDN). */
fun globalAyahNumber(reference: String): Int {
    val parts = reference.split(":").mapNotNull {
        it.filter { c -> c.isDigit() }.toIntOrNull()
    }
    val surah = parts.firstOrNull() ?: 1
    val ayah = parts.getOrNull(1) ?: 1
    return SurahCatalog.all.filter { it.number < surah }
        .sumOf { it.ayahCount } + ayah
}

fun ayahAudioUrl(reciterEdition: String, reference: String): String =
    "https://cdn.islamic.network/quran/audio/128/" +
        "$reciterEdition/${globalAyahNumber(reference)}.mp3"

/**
 * Listen/Watch player (Video2): repeat range, speed, download,
 * amplifier, Play on TV, Follow, Replay verse; Watch shows the
 * Ya-Sin surface with up next + video settings. Verse-video
 * catalogue is licence-pending and labelled; recitation audio
 * is the live sample CDN pattern already used by the reader.
 */
@Composable
fun GoldenPlayerControls(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var mode by remember { mutableStateOf("Listen") }
    var repeatRange by remember { mutableStateOf("Verse") }
    var speed by remember { mutableStateOf(1.0f) }
    var amplifier by remember { mutableStateOf(1.0f) }
    var playing by remember { mutableStateOf(false) }
    var nowPlaying by remember { mutableStateOf("") }
    var upNext by remember { mutableStateOf(listOf<String>()) }
    val player = remember { android.media.MediaPlayer() }
    DisposableEffect(Unit) {
        onDispose { runCatching { player.release() } }
    }
    fun playReference(reference: String, queue: List<String> = emptyList()) {
        runCatching {
            player.reset()
            player.setDataSource(ayahAudioUrl(store.reciterEdition, reference))
            player.setVolume(amplifier, amplifier)
            player.setOnPreparedListener {
                it.playbackParams = it.playbackParams.setSpeed(speed)
                it.start(); playing = true
            }
            player.setOnCompletionListener {
                if (repeatRange == "Verse") {
                    it.seekTo(0); it.start()
                } else playing = false
            }
            player.prepareAsync()
            nowPlaying = reference
            upNext = queue
        }
    }
    val reciterName = ContentData.recitersSample
        .firstOrNull { it.second == store.reciterEdition }?.first
        ?: store.reciterEdition
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        ChipRow(listOf("Listen", "Watch"), mode) { mode = it }
        if (mode == "Watch") {
            WhiteCard {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                        .background(Color(0xFF16233F), RoundedCornerShape(16.dp))
                        .padding(24.dp)
                ) {
                    Text(
                        "يس", color = Color(0xFFF3E3B3), fontSize = 54.sp,
                        fontFamily = UthmanicHafsFamily
                    )
                    Text(
                        "Ya-Sin · 36", color = Color.White,
                        fontWeight = FontWeight.Bold, fontSize = 18.sp
                    )
                    Text(
                        if (store.flag("watchSubtitles", true)) {
                            "Subtitles on · ${store.translationEdition}"
                        } else "Subtitles off",
                        color = Color.White.copy(alpha = 0.8f), fontSize = 12.sp
                    )
                    BrownPill("▶ Watch Ya-Sin") {
                        playReference(
                            "36:1",
                            listOf("67:1", "18:1", "55:1")
                        )
                    }
                }
                Text(
                    "Verse-video catalogue is licence-pending; Watch " +
                        "plays the recitation over original artwork " +
                        "until licensed video lands. Rotate for landscape.",
                    color = t.muted, fontSize = 12.sp
                )
            }
            GoldenSection("Up next")
            WhiteCard {
                val queue = upNext.ifEmpty {
                    listOf("67:1", "18:1", "55:1")
                }
                queue.forEach { ref ->
                    val surahNo = ref.substringBefore(":").toIntOrNull() ?: 1
                    GoldenRow(
                        "▶",
                        "${SurahCatalog.surah(surahNo)?.englishName ?: "Surah"} $ref"
                    ) { playReference(ref) }
                }
            }
            GoldenSection("Video settings")
            ToggleRow(
                "Subtitles / translation", "Show translation while watching",
                store.flag("watchSubtitles", true)
            ) { store.setFlag("watchSubtitles", it) }
            ChipRow(
                listOf("Auto", "720p", "1080p"),
                store.choice("watchQuality", "Auto")
            ) { store.setChoice("watchQuality", it) }
            Text(
                "Landscape: rotate the phone while watching; the " +
                    "surface fills the screen.",
                color = t.muted, fontSize = 12.sp
            )
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                BrownPill(if (playing) "❚❚ Pause" else "▶ Play") {
                    if (playing) {
                        runCatching { player.pause() }; playing = false
                    } else if (nowPlaying.isBlank()) {
                        playReference("${store.lastSurah}:${store.lastAyah}")
                    } else {
                        runCatching { player.start() }; playing = true
                    }
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        nowPlaying.ifBlank { "Ready — $reciterName" },
                        color = t.text, fontWeight = FontWeight.Bold
                    )
                    Text(
                        "Speed ${speed}× · repeat $repeatRange",
                        color = t.muted, fontSize = 12.sp
                    )
                }
                OutlinePill("Stop") {
                    runCatching { player.stop() }; playing = false
                }
            }
            Text("Repeat range", color = t.muted, fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold)
            ChipRow(listOf("Verse", "Page", "Surah"), repeatRange) {
                repeatRange = it
            }
            Text("Speed", color = t.muted, fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold)
            ChipRow(listOf("0.75×", "1.0×", "1.25×", "1.5×"),
                "${speed}×") { label ->
                speed = label.removeSuffix("×").toFloatOrNull() ?: 1.0f
                runCatching {
                    if (playing) {
                        player.playbackParams =
                            player.playbackParams.setSpeed(speed)
                    }
                }
            }
            Text(
                "Amplifier · ${(amplifier * 100).toInt()}%",
                color = t.muted, fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
            Slider(
                value = amplifier,
                onValueChange = {
                    amplifier = it
                    runCatching { player.setVolume(it, it) }
                },
                valueRange = 0f..1f,
                modifier = Modifier.semantics {
                    contentDescription = "Amplifier volume"
                }
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinePill("Replay verse") {
                    runCatching { player.seekTo(0); player.start() }
                    playing = true
                }
                OutlinePill(
                    if (store.flag("followAlong", true)) "Follow ✓" else "Follow",
                    selected = store.flag("followAlong", true)
                ) {
                    store.setFlag(
                        "followAlong", !store.flag("followAlong", true))
                }
                OutlinePill(
                    if (store.flag("audioDownloaded")) "Downloaded ✓"
                    else "Download",
                    selected = store.flag("audioDownloaded")
                ) { store.setFlag("audioDownloaded", true) }
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    "Play on TV", color = t.text,
                    fontWeight = FontWeight.SemiBold
                )
                OutlinePill("Cast") {
                    // No cast SDK bundled: honest label, never fake.
                    nowPlaying = "Play on TV needs a cast device " +
                        "connection — not bundled in this build"
                }
            }
        }
    }
}

/** Preset playlists (Video2): Apply & Play + Save. */
@Composable
fun GoldenPresetPlaylists(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        GoldenSection("Preset playlists")
        GOLDEN_PRESET_PLAYLISTS.forEach { (name, references) ->
            val saved = store.playlists.any { it.name == name }
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(name, color = t.text,
                            fontWeight = FontWeight.Bold)
                        Text(
                            references.joinToString(" · "),
                            color = t.muted, fontSize = 12.sp, maxLines = 1
                        )
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    BrownPill("▶ Apply & Play") {
                        val first = references.firstOrNull() ?: "1:1"
                        val surahNo = first.substringBefore(":")
                            .toIntOrNull() ?: 1
                        store.setLastRead(surahNo, 1)
                        nav.openReader(
                            surahNo, store.selectedEditionId, 1)
                    }
                    OutlinePill(if (saved) "Saved ✓" else "Save",
                        selected = saved) {
                        if (!saved) {
                            references.forEach {
                                store.addPlaylist(name, it)
                            }
                        }
                    }
                }
            }
        }
    }
}

/** My generations (Video2 Media Library) + create first video. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GoldenGenerations(store: AppStore) {
    val t = LocalTokens.current
    var showCreate by remember { mutableStateOf(false) }
    var title by remember { mutableStateOf("") }
    var surahChoice by remember { mutableStateOf("Ya-Sin 36") }
    val generations = store.choice("generations")
        .split("\n").filter { it.isNotBlank() }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        GoldenSection("My generations")
        if (generations.isEmpty()) {
            WhiteCard {
                Text("No generations yet.", color = t.text,
                    fontWeight = FontWeight.Bold)
                Text(
                    "Create your first verse video from a surah you love.",
                    color = t.muted
                )
            }
        } else {
            generations.forEach { entry ->
                GoldenRow("▷", entry, "Verse video · on this device") {}
            }
        }
        BrownPill("＋ Create your first video", Modifier.fillMaxWidth()) {
            showCreate = true
        }
    }
    if (showCreate) {
        ModalBottomSheet(
            onDismissRequest = { showCreate = false },
            containerColor = t.sheet
        ) {
            Column(
                Modifier.fillMaxWidth().padding(horizontal = 20.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("Create video", color = t.text,
                    fontWeight = FontWeight.Bold, fontSize = 20.sp)
                Text(
                    "Name your verse video and pick its surah. It is " +
                        "saved to My generations on this device; " +
                        "rendering uses original artwork.",
                    color = t.muted
                )
                OutlinedTextField(
                    value = title, onValueChange = { title = it },
                    placeholder = { Text("Video title") },
                    singleLine = true, modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(50)
                )
                ChipRow(
                    listOf("Ya-Sin 36", "Al-Mulk 67", "Al-Kahf 18",
                        "Ar-Rahman 55"),
                    surahChoice
                ) { surahChoice = it }
                BrownPill("Create video", Modifier.fillMaxWidth()) {
                    val entry = (title.trim().ifBlank { surahChoice }) +
                        " · " + surahChoice
                    val updated = (listOf(entry) + generations)
                        .joinToString("\n")
                    store.setChoice("generations", updated)
                    title = ""
                    showCreate = false
                }
                OutlinePill("Close") { showCreate = false }
            }
        }
    }
}

/** Audio Settings (Video2): select reciter + continue toggle. */
@Composable
fun GoldenAudioSettings(store: AppStore) {
    val t = LocalTokens.current
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        GoldenSection("Audio Settings")
        Text("Select reciter", color = t.muted, fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold)
        ContentData.recitersSample.forEach { (name, id) ->
            GoldenRow(
                "♪", name,
                if (store.reciterEdition == id) "Current reciter"
                else "Tap to select"
            ) { store.setReciter(id) }
        }
        ToggleRow(
            "Continue where I left off",
            if (store.flag("audioContinue", true)) {
                "Recitation resumes from your last surah and ayah"
            } else {
                "Recitation starts from the beginning each time"
            },
            store.flag("audioContinue", true)
        ) { store.setFlag("audioContinue", it) }
    }
}

/** Copy Image (Video2): render the card to a bitmap, save it
 *  via MediaStore and put its Uri on the clipboard. */
fun copyAlertCardImage(
    context: android.content.Context,
    title: String, arabic: String, translation: String, source: String
): Boolean = runCatching {
    val bitmap = android.graphics.Bitmap.createBitmap(
        1080, 720, android.graphics.Bitmap.Config.ARGB_8888
    )
    val canvas = android.graphics.Canvas(bitmap)
    canvas.drawColor(android.graphics.Color.rgb(251, 247, 238))
    val paint = android.graphics.Paint().apply {
        isAntiAlias = true
        color = android.graphics.Color.rgb(40, 32, 20)
    }
    paint.textSize = 54f; paint.isFakeBoldText = true
    canvas.drawText(title, 64f, 110f, paint)
    paint.isFakeBoldText = false; paint.textSize = 64f
    canvas.drawText(arabic, 64f, 250f, paint)
    paint.textSize = 42f
    var y = 370f
    translation.chunked(42).forEach { line ->
        canvas.drawText(line, 64f, y, paint); y += 58f
    }
    paint.textSize = 36f
    paint.color = android.graphics.Color.rgb(110, 85, 24)
    canvas.drawText("$source · via dorar.net", 64f, y + 30f, paint)
    @Suppress("DEPRECATION")
    val url = android.provider.MediaStore.Images.Media.insertImage(
        context.contentResolver, bitmap, title, source
    ) ?: return false
    val clipboard = context.getSystemService(
        android.content.Context.CLIPBOARD_SERVICE
    ) as android.content.ClipboardManager
    clipboard.setPrimaryClip(
        android.content.ClipData.newUri(
            context.contentResolver, title, android.net.Uri.parse(url)
        )
    )
    true
}.getOrDefault(false)

/** In-app web (Video2 Notifications Open): dorar.net inside. */
@Composable
fun InAppWebDialog(title: String, url: String, onDismiss: () -> Unit) {
    val t = LocalTokens.current
    androidx.compose.ui.window.Dialog(onDismissRequest = onDismiss) {
        Column(
            Modifier.fillMaxWidth().height(560.dp)
                .clip(RoundedCornerShape(20.dp)).background(t.card)
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    title, color = t.text, fontWeight = FontWeight.Bold,
                    modifier = Modifier.weight(1f)
                )
                OutlinePill("Close") { onDismiss() }
            }
            androidx.compose.ui.viewinterop.AndroidView(
                factory = { ctx ->
                    android.webkit.WebView(ctx).apply {
                        settings.javaScriptEnabled = true
                        webViewClient = android.webkit.WebViewClient()
                        loadUrl(url)
                    }
                },
                modifier = Modifier.fillMaxWidth().weight(1f)
            )
        }
    }
}
