package com.athargolden.app.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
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
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.data.TayibaData
import com.athargolden.app.model.ReaderMode
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.ChipRow
import com.athargolden.app.ui.GoldenRow
import com.athargolden.app.ui.GoldenSection
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.ProgressRing
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.WhiteCard
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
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
 * Quran Tayiba features merged into the Golden flow (Tools/Books):
 * 25 themes + System, memorise with spaced review, Qaida lessons,
 * the full 99 Names, duas from the Quran, Hijri calendar, nearby
 * mosques/halal (OpenStreetMap), and reading progress. Features
 * Tayiba shares with Golden (tasbeeh, zakat, search, bookmarks)
 * keep their Golden screens and are surfaced beside these in
 * Tools. Everything is on-device; no account, no tracking.
 */

// ---------------------------------------------------------------- Themes

/** Tayiba themes: System + 25, applied app-wide (MainActivity). */
@Composable
fun TayibaThemesScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val selected = store.choice("tayibaTheme", "")
    ScreenColumn {
        GoldenTitle("Themes")
        Text(
            "Golden is the main design. Quran Tayiba adds 25 themes " +
                "plus System — picking one repaints the app; the " +
                "printed Mushaf page itself never changes.",
            color = t.muted
        )
        GoldenRow(
            "✿", "Golden (main design)",
            if (selected.isEmpty()) "Current" else "Bronze-brown on light grey",
            trailing = if (selected.isEmpty()) "✓" else "›"
        ) { store.setChoice("tayibaTheme", "") }
        GoldenRow(
            "◐", "System",
            if (selected == "system") "Current · follows your phone"
            else "Follows your phone's light/dark setting",
            trailing = if (selected == "system") "✓" else "›"
        ) { store.setChoice("tayibaTheme", "system") }
        GoldenSection("Quran Tayiba themes")
        TayibaData.themes.chunked(2).forEach { pair ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                pair.forEach { theme ->
                    Box(Modifier.weight(1f)) {
                        WhiteCard(onClick = {
                            store.setChoice("tayibaTheme", theme.id)
                        }) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(
                                    Modifier.size(38.dp).clip(CircleShape)
                                        .background(Color(theme.bg))
                                        .border(
                                            if (selected == theme.id) 3.dp else 1.dp,
                                            if (selected == theme.id) t.primary
                                            else Color(theme.border), CircleShape
                                        )
                                        .semantics {
                                            contentDescription =
                                                "${theme.label} theme swatch"
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Box(
                                        Modifier.size(16.dp).clip(CircleShape)
                                            .background(Color(theme.accent))
                                    )
                                }
                                Column(Modifier.weight(1f)) {
                                    Text(
                                        theme.label, color = t.text,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                    Text(
                                        when {
                                            selected == theme.id -> "Current"
                                            theme.dark -> "Dark"
                                            else -> "Light"
                                        },
                                        color = t.muted, fontSize = 13.sp
                                    )
                                }
                                if (selected == theme.id) {
                                    Text("✓", color = t.primary,
                                        fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
                if (pair.size == 1) Spacer(Modifier.weight(1f))
            }
        }
        GoldenRow("✿", "Design packs", "Golden main · emerald and others selectable") {
            nav.go("lookAndFeel")
        }
    }
}

// ---------------------------------------------------------------- Memorise

/**
 * Tayiba memorise: passages with spaced review (learning 1 day,
 * revising 3, memorised 14; a slip returns to daily). Practise
 * opens the Mushaf at the passage in Memorise mode.
 */
@Composable
fun TayibaMemoriseScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var surah by remember { mutableIntStateOf(78) }
    var fromText by remember { mutableStateOf("1") }
    var toText by remember { mutableStateOf("10") }
    var error by remember { mutableStateOf("") }
    val meta = SurahCatalog.surah(surah)
    val maxAyah = meta?.ayahCount ?: 1
    val now = System.currentTimeMillis()
    val dueCount = store.memoPassages.count { entry ->
        val next = entry.split('|').getOrNull(4)?.toLongOrNull() ?: 0L
        next <= now
    }
    ScreenColumn {
        GoldenTitle("Memorise")
        Text(
            "Add the passages you are learning. Each review pushes " +
                "the next one further out (1, 3, then 14 days), and " +
                "a slip brings it back to daily.",
            color = t.muted
        )
        WhiteCard {
            Text("Add a passage", color = t.text,
                fontWeight = FontWeight.Bold, fontSize = 17.sp)
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinePill("‹") {
                    surah = if (surah <= 1) 114 else surah - 1
                    fromText = "1"
                    toText = minOf(10, SurahCatalog.surah(surah)?.ayahCount ?: 1)
                        .toString()
                }
                Column(Modifier.weight(1f),
                    horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        "$surah. ${meta?.englishName ?: ""}",
                        color = t.text, fontWeight = FontWeight.Bold
                    )
                    Text("$maxAyah ayahs", color = t.muted, fontSize = 13.sp)
                }
                OutlinePill("›") {
                    surah = if (surah >= 114) 1 else surah + 1
                    fromText = "1"
                    toText = minOf(10, SurahCatalog.surah(surah)?.ayahCount ?: 1)
                        .toString()
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = fromText,
                    onValueChange = { v ->
                        fromText = v.filter { it.isDigit() }.take(3)
                    },
                    label = { Text("From verse") }, singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = toText,
                    onValueChange = { v ->
                        toText = v.filter { it.isDigit() }.take(3)
                    },
                    label = { Text("To verse") }, singleLine = true,
                    modifier = Modifier.weight(1f)
                )
            }
            if (error.isNotBlank()) {
                Text(error, color = t.primary, fontWeight = FontWeight.SemiBold)
            }
            BrownPill("Add passage", Modifier.fillMaxWidth()) {
                val a = fromText.toIntOrNull(); val b = toText.toIntOrNull()
                if (a == null || b == null || a < 1 || b < a || b > maxAyah) {
                    error = "Choose verses between 1 and $maxAyah, " +
                        "with the first one not after the last."
                } else {
                    error = ""
                    store.addMemoPassage(surah, a, b)
                }
            }
        }
        GoldenSection(
            if (store.memoPassages.isEmpty()) "Your passages"
            else "Your passages · $dueCount to review"
        )
        if (store.memoPassages.isEmpty()) {
            WhiteCard {
                Text(
                    "Nothing here yet. Many people start with Juz' " +
                        "'Amma, the last juz', beginning at An-Naba (78).",
                    color = t.muted
                )
            }
        }
        store.memoPassages.sortedBy {
            it.split('|').getOrNull(4)?.toLongOrNull() ?: 0L
        }.forEach { entry ->
            val p = entry.split('|')
            if (p.size >= 5) {
                val sNo = p[0].toIntOrNull() ?: 1
                val a = p[1].toIntOrNull() ?: 1
                val b = p[2].toIntOrNull() ?: a
                val status = when (p[3]) {
                    "revising" -> "Revising"
                    "memorised" -> "Memorised"
                    else -> "Learning"
                }
                val next = p[4].toLongOrNull() ?: 0L
                val dueLabel = when {
                    next <= 0L -> "Not started"
                    next <= now -> {
                        val days = ((now - next) / 86_400_000L).toInt()
                        if (days <= 0) "Review today"
                        else "Review was due $days day${if (days == 1) "" else "s"} ago"
                    }
                    else -> {
                        val days = ((next - now) / 86_400_000L).toInt() + 1
                        "Next review in $days day${if (days == 1) "" else "s"}"
                    }
                }
                WhiteCard {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text(
                                "${SurahCatalog.surah(sNo)?.englishName ?: "Surah"} " +
                                    "$sNo:$a${if (b != a) "–$b" else ""}",
                                color = t.text, fontWeight = FontWeight.Bold,
                                fontSize = 16.sp
                            )
                            Text("$status · $dueLabel", color = t.muted)
                        }
                        OutlinePill("Remove") { store.removeMemoPassage(entry) }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinePill("Practise") {
                            nav.openReader(
                                sNo, store.selectedEditionId, a,
                                ReaderMode.MEMORISE
                            )
                        }
                        OutlinePill("I remembered it") {
                            store.reviewMemoPassage(entry, remembered = true)
                        }
                        OutlinePill("I slipped") {
                            store.reviewMemoPassage(entry, remembered = false)
                        }
                    }
                }
            }
        }
        Text("Saved on this device only.", color = t.muted, fontSize = 13.sp)
    }
}

// ---------------------------------------------------------------- Qaida

/** Tayiba Qaida: 9 lessons from the alphabet to Al-Fatiha. */
@Composable
fun TayibaQaidaScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var lessonIndex by remember { mutableIntStateOf(-1) }
    if (lessonIndex >= 0) {
        val lesson = TayibaData.qaidaLessons[lessonIndex]
        ScreenColumn {
            GoldenTitle(lesson.title)
            Text(lesson.intro, color = t.muted)
            lesson.tiles.chunked(lesson.columns).forEach { rowTiles ->
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    rowTiles.forEach { tile ->
                        Box(Modifier.weight(1f)) {
                            WhiteCard {
                                Text(
                                    tile.arabic, color = t.mushafText,
                                    fontFamily = UthmanicHafsFamily,
                                    fontSize = 34.sp, lineHeight = 52.sp,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.fillMaxWidth()
                                )
                                if (tile.caption.isNotBlank()) {
                                    Text(
                                        tile.caption, color = t.muted,
                                        fontSize = 12.sp,
                                        textAlign = TextAlign.Center,
                                        modifier = Modifier.fillMaxWidth()
                                    )
                                }
                            }
                        }
                    }
                    repeat(lesson.columns - rowTiles.size) {
                        Spacer(Modifier.weight(1f))
                    }
                }
            }
            if (lessonIndex == 0) {
                GoldenSection("Letter sounds")
                TayibaData.qaidaLetters.forEach { letter ->
                    WhiteCard {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                letter.arabic, color = t.mushafText,
                                fontFamily = UthmanicHafsFamily,
                                fontSize = 32.sp, lineHeight = 48.sp,
                                modifier = Modifier.width(52.dp),
                                textAlign = TextAlign.Center
                            )
                            Column(Modifier.weight(1f)) {
                                Text(
                                    "${letter.name} · ${letter.translit}",
                                    color = t.text, fontWeight = FontWeight.Bold
                                )
                                Text(letter.tip, color = t.muted)
                            }
                        }
                    }
                }
            }
            BrownPill(
                if (store.flag("qaidaDone_$lessonIndex")) "Lesson complete ✓"
                else "Mark lesson complete",
                Modifier.fillMaxWidth()
            ) { store.setFlag("qaidaDone_$lessonIndex", true) }
            if (lessonIndex < TayibaData.qaidaLessons.lastIndex) {
                OutlinePill("Next lesson", modifier = Modifier.fillMaxWidth()) {
                    lessonIndex++
                }
            } else {
                OutlinePill("Open Al-Fatiha in the Mushaf",
                    modifier = Modifier.fillMaxWidth()) {
                    nav.openReader(1, store.selectedEditionId, 1)
                }
            }
            OutlinePill("All lessons", modifier = Modifier.fillMaxWidth()) {
                lessonIndex = -1
            }
        }
        return
    }
    ScreenColumn {
        GoldenTitle("Learn to read Arabic")
        Text(
            "Qaida lessons from the alphabet to Al-Fatiha, in the " +
                "spirit of a Noorani Qaida. Original lesson text.",
            color = t.muted
        )
        TayibaData.qaidaLessons.forEachIndexed { i, lesson ->
            GoldenRow(
                "${i + 1}", lesson.title,
                if (store.flag("qaidaDone_$i")) "Complete ✓"
                else "${lesson.tiles.size} tiles",
                trailing = if (store.flag("qaidaDone_$i")) "✓" else "›"
            ) { lessonIndex = i }
        }
    }
}

// ---------------------------------------------------------------- Names

/** Tayiba 99 Names: the full list, searchable. */
@Composable
fun TayibaNamesScreen() {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    val q = query.trim().lowercase()
    val shown = TayibaData.names.filter {
        q.isEmpty() || it.translit.lowercase().contains(q) ||
            it.meaning.lowercase().contains(q) || it.arabic.contains(query.trim()) ||
            it.n.toString() == q
    }
    ScreenColumn {
        GoldenTitle("99 Names of Allah")
        Text(
            "Al-Asma ul-Husna, with meanings — call upon Him by them (7:180).",
            color = t.muted
        )
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            placeholder = { Text("Search name or meaning") },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(50)
        )
        shown.forEach { name ->
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        Modifier.size(40.dp).clip(CircleShape)
                            .background(t.primary.copy(alpha = 0.1f))
                            .border(1.dp, t.gold, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("${name.n}", color = t.primary,
                            fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    }
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(name.translit, color = t.text,
                            fontWeight = FontWeight.Bold, fontSize = 16.sp)
                        Text(name.meaning, color = t.muted)
                    }
                    Text(
                        name.arabic, color = t.goldText,
                        fontFamily = UthmanicHafsFamily,
                        fontSize = 26.sp, lineHeight = 42.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
        if (shown.isEmpty()) {
            Text("No name matches “$query”.", color = t.muted)
        }
    }
}

// ---------------------------------------------------------------- Duas

/**
 * Tayiba duas from the Quran (33, by topic). Text and translation
 * are fetched live per dua — references only are bundled.
 */
@Composable
fun TayibaDuasScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var topic by remember { mutableStateOf("All") }
    var expanded by remember { mutableStateOf("") }
    val texts = remember { mutableStateMapOf<String, Pair<String, String>>() }
    val errors = remember { mutableStateMapOf<String, Boolean>() }
    LaunchedEffect(expanded) {
        if (expanded.isNotBlank() && texts[expanded] == null) {
            val ref = expanded.substringBefore('-')
            runCatching { QuranService.fetchAyah(ref, store.translationEdition) }
                .onSuccess { texts[expanded] = it.arabic to it.translation }
                .onFailure { errors[expanded] = true }
        }
    }
    ScreenColumn {
        GoldenTitle("Duas from the Quran")
        Text(
            "Supplications from the Quran itself, with translation. " +
                "Tap a dua to read it; open it in the Mushaf to hear it.",
            color = t.muted
        )
        ChipRow(listOf("All") + TayibaData.duaTopics, topic) { topic = it }
        TayibaData.duas
            .filter { topic == "All" || it.topic == topic }
            .forEach { dua ->
                WhiteCard(onClick = {
                    expanded = if (expanded == dua.ref) "" else dua.ref
                }) {
                    Text(dua.topic.uppercase(), color = t.goldText,
                        fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Text(dua.title, color = t.text,
                        fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    Text(
                        "${SurahCatalog.surah(dua.surah)?.englishName ?: ""} ${dua.ref}",
                        color = t.muted
                    )
                    if (expanded == dua.ref) {
                        val loaded = texts[dua.ref]
                        when {
                            loaded != null -> {
                                Text(
                                    loaded.first, color = t.mushafText,
                                    fontFamily = UthmanicHafsFamily,
                                    fontSize = 26.sp, lineHeight = 48.sp,
                                    textAlign = TextAlign.End,
                                    modifier = Modifier.fillMaxWidth()
                                )
                                if (loaded.second.isNotBlank()) {
                                    Text(loaded.second, color = t.text)
                                }
                            }
                            errors[dua.ref] == true -> Text(
                                "Text unavailable offline — open it in the Mushaf.",
                                color = t.muted
                            )
                            else -> Text("Loading…", color = t.muted)
                        }
                        BrownPill("Open in Mushaf") {
                            nav.openReader(dua.surah, store.selectedEditionId, dua.ayah)
                        }
                    }
                }
            }
        GoldenRow("🤲", "40 Rabbana duas", "“Our Lord…” duas") { nav.go("rabbana") }
        GoldenRow("🤲", "Personal duas", "Your own words, on-device") {
            nav.go("personalDuas")
        }
    }
}

// ---------------------------------------------------------------- Hijri

/**
 * Tayiba Hijri calendar: today (Umalqura via android.icu
 * IslamicCalendar, plus the user's sighting adjustment), the
 * month at a glance, and upcoming key dates. Dates are labelled
 * calculated — local moon sighting may differ by a day.
 */
private fun umalquraCalendar(): android.icu.util.IslamicCalendar =
    android.icu.util.IslamicCalendar().apply {
        setCalculationType(
            android.icu.util.IslamicCalendar.CalculationType.ISLAMIC_UMALQURA)
    }

@Composable
fun TayibaHijriScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var monthOffset by remember { mutableIntStateOf(0) }
    val adjust = store.hijriAdjust
    // Base Islamic date for today + adjustment.
    val base = remember(adjust) {
        val cal = umalquraCalendar()
        cal.timeInMillis = System.currentTimeMillis()
        cal.add(android.icu.util.Calendar.DAY_OF_MONTH, adjust)
        Triple(
            cal.get(android.icu.util.Calendar.YEAR),
            cal.get(android.icu.util.Calendar.MONTH), // 0-based
            cal.get(android.icu.util.Calendar.DAY_OF_MONTH)
        )
    }
    val shownYear = base.first + Math.floorDiv(base.second + monthOffset, 12)
    val shownMonth = Math.floorMod(base.second + monthOffset, 12)
    val daysInMonth = remember(shownYear, shownMonth) {
        val cal = umalquraCalendar()
        cal.set(shownYear, shownMonth, 1)
        cal.getActualMaximum(android.icu.util.Calendar.DAY_OF_MONTH)
    }
    val firstWeekday = remember(shownYear, shownMonth) {
        val cal = umalquraCalendar()
        cal.set(shownYear, shownMonth, 1)
        // Gregorian weekday of that day: 1=Sunday .. 7=Saturday.
        Calendar.getInstance().apply { timeInMillis = cal.timeInMillis }
            .get(Calendar.DAY_OF_WEEK)
    }
    fun gregorianFor(hijriDay: Int): String {
        val cal = umalquraCalendar()
        cal.set(shownYear, shownMonth, hijriDay)
        return SimpleDateFormat("d MMM", Locale.ENGLISH)
            .format(java.util.Date(cal.timeInMillis))
    }
    val upcoming = remember(adjust) {
        val out = mutableListOf<Triple<String, String, String>>()
        val start = Calendar.getInstance()
        for (i in 0 until 400) {
            val day = (start.clone() as Calendar).apply {
                add(Calendar.DAY_OF_MONTH, i)
            }
            val cal = umalquraCalendar()
            cal.timeInMillis = day.timeInMillis
            cal.add(android.icu.util.Calendar.DAY_OF_MONTH, adjust)
            val m = cal.get(android.icu.util.Calendar.MONTH) + 1
            val d = cal.get(android.icu.util.Calendar.DAY_OF_MONTH)
            val y = cal.get(android.icu.util.Calendar.YEAR)
            TayibaData.hijriEvents.firstOrNull {
                it[0].toInt() == m && it[1].toInt() == d
            }?.let { event ->
                val greg = SimpleDateFormat("EEE d MMM yyyy", Locale.ENGLISH)
                    .format(day.time)
                out.add(Triple(event[2], "$d ${TayibaData.hijriMonths[m - 1]} $y AH",
                    greg + if (event[3].isNotBlank()) " · ${event[3]}" else ""))
            }
            if (out.size >= 8) break
        }
        out
    }
    ScreenColumn {
        GoldenTitle("Hijri calendar")
        WhiteCard {
            Text(
                "${base.third} ${TayibaData.hijriMonths[base.second]} ${base.first} AH",
                color = t.text, fontWeight = FontWeight.Bold, fontSize = 22.sp
            )
            Text(
                SimpleDateFormat("EEEE d MMMM yyyy", Locale.ENGLISH)
                    .format(java.util.Date()) +
                    " · calculated (Umalqura)" +
                    if (adjust != 0) " · adjustment ${if (adjust > 0) "+" else ""}$adjust day(s)" else "",
                color = t.muted
            )
            Text(
                "Local moon sighting may differ by a day.",
                color = t.muted, fontSize = 13.sp
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinePill("−1 day") { store.setHijriAdjust(adjust - 1) }
                OutlinePill("Reset") { store.setHijriAdjust(0) }
                OutlinePill("+1 day") { store.setHijriAdjust(adjust + 1) }
            }
        }
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinePill("‹") { monthOffset-- }
            Text(
                "${TayibaData.hijriMonths[shownMonth]} $shownYear AH",
                color = t.text, fontWeight = FontWeight.Bold, fontSize = 18.sp,
                textAlign = TextAlign.Center, modifier = Modifier.weight(1f)
            )
            OutlinePill("›") { monthOffset++ }
        }
        WhiteCard {
            Row(Modifier.fillMaxWidth()) {
                listOf("Su", "Mo", "Tu", "We", "Th", "Fr", "Sa").forEach { d ->
                    Text(d, color = t.muted, fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.weight(1f))
                }
            }
            val cells = (firstWeekday - 1) + daysInMonth
            val rows = (cells + 6) / 7
            for (row in 0 until rows) {
                Row(Modifier.fillMaxWidth()) {
                    for (col in 0 until 7) {
                        val dayNum = row * 7 + col - (firstWeekday - 1) + 1
                        Box(
                            Modifier.weight(1f).padding(2.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(
                                    if (dayNum == base.third && monthOffset == 0) {
                                        t.primary
                                    } else Color.Transparent
                                )
                                .padding(vertical = 6.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            if (dayNum in 1..daysInMonth) {
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    val isEvent = TayibaData.hijriEvents.any {
                                        it[0].toInt() == shownMonth + 1 &&
                                            it[1].toInt() == dayNum
                                    }
                                    Text(
                                        "$dayNum${if (isEvent) " ◆" else ""}",
                                        color = if (dayNum == base.third &&
                                            monthOffset == 0
                                        ) t.onPrimary else t.text,
                                        fontWeight = FontWeight.SemiBold,
                                        fontSize = 14.sp
                                    )
                                    Text(
                                        gregorianFor(dayNum),
                                        color = if (dayNum == base.third &&
                                            monthOffset == 0
                                        ) t.onPrimary else t.muted,
                                        fontSize = 10.sp
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
        GoldenSection("Key dates")
        upcoming.forEach { (name, hijri, greg) ->
            GoldenRow("☾", name, "$hijri · $greg") { nav.go("events") }
        }
        GoldenRow("☾", "Prayer times", "Today in ${store.cityName}") {
            nav.go("prayerHome")
        }
    }
}

// ---------------------------------------------------------------- Nearby

data class NearbyPlace(
    val name: String, val detail: String, val address: String,
    val lat: Double, val lng: Double, val km: Double
)

/**
 * Tayiba nearby: mosques and halal food from OpenStreetMap
 * (Overpass), around the saved place. Data © OpenStreetMap
 * contributors, ODbL. Nothing is invented: empty/error states
 * say so, and directions open in the user's maps app.
 */
private suspend fun fetchNearby(
    kind: String, lat: Double, lng: Double, radiusKm: Int
): List<NearbyPlace> = withContext(Dispatchers.IO) {
    val around = "(around:${radiusKm * 1000},$lat,$lng)"
    val query = if (kind == "mosque") {
        "[out:json][timeout:25];(nwr[\"amenity\"=\"place_of_worship\"]" +
            "[\"religion\"=\"muslim\"]$around;);out center 80;"
    } else {
        "[out:json][timeout:25];nwr[\"diet:halal\"~\"^(yes|only)$\"]" +
            "$around;out center 80;"
    }
    val endpoints = listOf(
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
        "https://overpass.private.coffee/api/interpreter"
    )
    var elements: org.json.JSONArray? = null
    var busy = false
    for (endpoint in endpoints) {
        runCatching {
            val conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 15_000
                readTimeout = 25_000
                doOutput = true
                setRequestProperty(
                    "Content-Type", "application/x-www-form-urlencoded")
                setRequestProperty("User-Agent", "Quran-Tayiba-Android/1.0")
            }
            try {
                val body = "data=" + URLEncoder.encode(query, "UTF-8")
                conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                val code = conn.responseCode
                if (code == 429 || code == 504) { busy = true; return@runCatching }
                if (code !in 200..299) return@runCatching
                val text = conn.inputStream.bufferedReader(Charsets.UTF_8)
                    .use { it.readText() }
                elements = JSONObject(text).optJSONArray("elements")
            } finally {
                conn.disconnect()
            }
        }
        if (elements != null) break
    }
    val arr = elements ?: throw IllegalStateException(
        if (busy) "OpenStreetMap is busy right now — try again shortly."
        else "Nearby places could not be loaded. Check your connection."
    )
    fun kmTo(pLat: Double, pLng: Double): Double {
        val dLat = Math.toRadians(pLat - lat)
        val dLng = Math.toRadians(pLng - lng)
        val a = sin(dLat / 2) * sin(dLat / 2) +
            cos(Math.toRadians(lat)) * cos(Math.toRadians(pLat)) *
            sin(dLng / 2) * sin(dLng / 2)
        return 6371.0 * 2 * atan2(sqrt(a), sqrt(1 - a))
    }
    val out = mutableListOf<NearbyPlace>()
    for (i in 0 until arr.length()) {
        val e = arr.getJSONObject(i)
        val center = e.optJSONObject("center")
        val pLat = if (center != null) center.optDouble("lat")
            else e.optDouble("lat", Double.NaN)
        val pLng = if (center != null) center.optDouble("lon")
            else e.optDouble("lon", Double.NaN)
        if (pLat.isNaN() || pLng.isNaN()) continue
        val tags = e.optJSONObject("tags") ?: JSONObject()
        val name = tags.optString("name").ifBlank {
            tags.optString("name:en").ifBlank {
                if (kind == "mosque") "Mosque (unnamed)" else "Halal place (unnamed)"
            }
        }
        val detail = if (kind == "mosque") {
            tags.optString("denomination")
                .takeIf { it.isNotBlank() && it != "sunni" } ?: ""
        } else {
            listOf(
                tags.optString("amenity").replace('_', ' '),
                tags.optString("cuisine").split(';').take(2).joinToString(", ")
            ).filter { it.isNotBlank() }.joinToString(" · ")
        }
        val address = listOf(
            tags.optString("addr:housenumber"),
            tags.optString("addr:street"), tags.optString("addr:city")
        ).filter { it.isNotBlank() }.joinToString(" ")
        out.add(NearbyPlace(name, detail, address, pLat, pLng, kmTo(pLat, pLng)))
    }
    out.distinctBy { "${it.name}|${it.lat}|${it.lng}" }
        .sortedBy { it.km }.take(50)
}

@Composable
fun TayibaNearbyScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var kind by remember { mutableStateOf("Mosques") }
    var radius by remember { mutableStateOf("5 km") }
    var places by remember { mutableStateOf<List<NearbyPlace>?>(null) }
    var error by remember { mutableStateOf("") }
    var reload by remember { mutableIntStateOf(0) }
    LaunchedEffect(kind, radius, reload, store.latitude, store.longitude) {
        places = null; error = ""
        runCatching {
            fetchNearby(
                if (kind == "Mosques") "mosque" else "halal",
                store.latitude, store.longitude,
                radius.substringBefore(' ').toIntOrNull() ?: 5
            )
        }.onSuccess { places = it }
            .onFailure { error = it.message ?: "Could not load nearby places." }
    }
    ScreenColumn {
        GoldenTitle("Mosques & halal food")
        Text(
            "Places near ${store.cityName} from OpenStreetMap, " +
                "with directions in your maps app.",
            color = t.muted
        )
        ChipRow(listOf("Mosques", "Halal food"), kind) { kind = it }
        ChipRow(listOf("2 km", "5 km", "10 km", "25 km"), radius) { radius = it }
        when {
            error.isNotBlank() -> WhiteCard {
                Text(error, color = t.text, fontWeight = FontWeight.SemiBold)
                BrownPill("Try again") { reload++ }
            }
            places == null -> Text(
                "Searching OpenStreetMap around ${store.cityName}…",
                color = t.muted
            )
            places!!.isEmpty() -> WhiteCard {
                Text(
                    "Nothing listed within $radius of ${store.cityName} " +
                        "on OpenStreetMap yet. Try a wider radius.",
                    color = t.muted
                )
            }
            else -> places!!.forEach { place ->
                GoldenRow(
                    if (kind == "Mosques") "⌖" else "✿",
                    place.name,
                    listOf(
                        "%.1f km".format(place.km), place.detail, place.address
                    ).filter { it.isNotBlank() }.joinToString(" · ")
                ) {
                    val uri = Uri.parse(
                        "geo:${place.lat},${place.lng}?q=" +
                            Uri.encode("${place.name} ${place.lat},${place.lng}")
                    )
                    runCatching {
                        context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                    }
                }
            }
        }
        Text(
            "Data © OpenStreetMap contributors (ODbL). Distances are " +
                "straight-line from your saved place, ${store.cityName}.",
            color = t.muted, fontSize = 13.sp
        )
        GoldenRow("⌖", "Qibla", "Direction of the Kaaba from ${store.cityName}") {
            nav.go("qibla")
        }
    }
}

// ---------------------------------------------------------------- Progress

/**
 * Tayiba reading progress: pages today / last 7 days, days in a
 * row (gentle — no streak shame), khatm plan, recently read and
 * bookmarks. The log is written by the Mushaf reader as leaves
 * settle; everything stays on-device.
 */
@Composable
fun TayibaProgressScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    fun dayKey(offsetDays: Int): String {
        val cal = Calendar.getInstance().apply {
            add(Calendar.DAY_OF_MONTH, -offsetDays)
        }
        return "%04d-%02d-%02d".format(
            cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1,
            cal.get(Calendar.DAY_OF_MONTH))
    }
    val todayPages = store.readingLog[dayKey(0)]?.size ?: 0
    val weekPages = (0 until 7).sumOf { store.readingLog[dayKey(it)]?.size ?: 0 }
    val monthPages = (0 until 30).sumOf { store.readingLog[dayKey(it)]?.size ?: 0 }
    var daysInRow = 0
    var offset = if (todayPages > 0) 0 else 1
    while ((store.readingLog[dayKey(offset)]?.size ?: 0) > 0) {
        daysInRow++; offset++
    }
    val readSet = store.readingLog.values.flatten().toSet()
    ScreenColumn {
        GoldenTitle("Your reading")
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            listOf(
                Triple("$daysInRow", "days in a row", "progress"),
                Triple("$weekPages", "pages · 7 days", "progress"),
                Triple("$todayPages", "pages today", "progress")
            ).forEach { (value, label, _) ->
                Box(Modifier.weight(1f)) {
                    WhiteCard {
                        Text(value, color = t.text,
                            fontWeight = FontWeight.Bold, fontSize = 28.sp)
                        Text(label, color = t.muted, fontSize = 13.sp)
                    }
                }
            }
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                ProgressRing(
                    store.khatmahPage / 604f,
                    "${store.khatmahPage * 100 / 604}%"
                )
                Spacer(Modifier.width(16.dp))
                Column(Modifier.weight(1f)) {
                    Text("Khatm plan", color = t.text,
                        fontWeight = FontWeight.Bold, fontSize = 17.sp)
                    Text(
                        "Page ${store.khatmahPage} of 604 · " +
                            "${store.khatmahDays}-day plan · " +
                            "${(604 + store.khatmahDays - 1) / store.khatmahDays} pages a day",
                        color = t.muted
                    )
                    Text(
                        "${readSet.size} distinct pages logged · " +
                            "$monthPages pages in 30 days",
                        color = t.muted
                    )
                    LinearProgressIndicator(
                        progress = { store.khatmahPage / 604f },
                        color = t.primary, trackColor = t.border,
                        modifier = Modifier.fillMaxWidth().height(6.dp)
                            .clip(RoundedCornerShape(50))
                    )
                }
            }
            BrownPill(
                "Continue · page ${store.khatmahPage}",
                Modifier.fillMaxWidth()
            ) { nav.openPage(store.khatmahPage, store.selectedEditionId) }
            OutlinePill("Khatmah plans", modifier = Modifier.fillMaxWidth()) {
                nav.go("khatmah")
            }
        }
        GoldenSection("Recently read")
        if (store.recentHistory.isEmpty()) {
            WhiteCard {
                Text(
                    "Nothing yet. Open the Mushaf and your place will appear here.",
                    color = t.muted
                )
            }
        }
        store.recentHistory.take(10).forEach { entry ->
            val p = entry.split('|')
            if (p.size >= 4) {
                val sNo = p[0].toIntOrNull() ?: 1
                val aNo = p[1].toIntOrNull() ?: 1
                val page = p[2].toIntOrNull() ?: 1
                val whenText = p[3].toLongOrNull()?.let {
                    SimpleDateFormat("d MMM, HH:mm", Locale.ENGLISH)
                        .format(java.util.Date(it))
                } ?: ""
                GoldenRow(
                    "۞",
                    "${SurahCatalog.surah(sNo)?.englishName ?: "Surah"} $sNo:$aNo",
                    "Page $page · $whenText"
                ) { nav.openReader(sNo, store.selectedEditionId, aNo) }
            }
        }
        GoldenRow("☆", "Bookmarks", "${store.bookmarks.size} saved ayahs") {
            nav.go("bookmarks")
        }
        GoldenRow("◈", "Statistics", "Athkar, misbaha and reading") {
            nav.go("statistics")
        }
        Text("Progress is kept on this device.", color = t.muted, fontSize = 13.sp)
    }
}
