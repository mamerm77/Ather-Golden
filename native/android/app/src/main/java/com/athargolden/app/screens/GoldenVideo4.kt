package com.athargolden.app.screens

import android.content.Intent
import android.net.Uri
import android.speech.tts.TextToSpeech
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
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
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
import com.athargolden.app.model.DhikrItem
import com.athargolden.app.service.PrayerService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
import com.athargolden.app.ui.BadgePill
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.ChipRow
import com.athargolden.app.ui.GoldenRow
import com.athargolden.app.ui.GoldenSection
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.IconDisc
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.ProgressRing
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.ToggleRow
import com.athargolden.app.ui.WhiteCard
import java.util.Calendar
import java.util.Locale
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

// Golden Quran video4 gaps (native mirror of iOS GoldenVideo4.swift):
// Athkar recorded counts (Morning 24, Evening 22, Sleep 15, After
// Prayer 15, Awrad 189, Favorites), Hisn category list, reader
// counter/progress/share/play-verses, Awrad cover 7 sections,
// reminder sheet, Wird complete; Khatmah details % / Resume /
// Mark done / read-up-to picker / Restart confirm / Daily Wird;
// Qibla map-style pins, 200 nearby sample, zoom, globe, bearing,
// distance, mosque card + directions; Statistics Reading/Athkar/
// Misbaha periods, More Insights (shine/consistency/trend/
// preferred/last14/weekly report/Smart Reminder/local privacy);
// Explore entries; generic Misbaha completion share. Original
// Quran Tayiba work. Full athkar/Awrad/Hisn texts ship after
// scholarly review, so the reader carries sourced samples and
// says so. Nearby mosques are SAMPLE pins, labelled as such.

private fun v4ShareText(context: android.content.Context, text: String,
                        title: String = "Share") {
    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_TEXT, text)
    }
    context.startActivity(Intent.createChooser(intent, title))
}

// ---------------------------------------------------------------- Athkar data

data class V4AthkarCategory(
    val id: String, val title: String, val arabic: String,
    val icon: String, val fullCount: Int,
    val items: List<DhikrItem>, val note: String
)

val v4AthkarCategories: List<V4AthkarCategory> = listOf(
    V4AthkarCategory("morning", "Morning", "الصباح", "☀", 24,
        ContentData.morningAdhkar, "After Fajr until sunrise"),
    V4AthkarCategory("evening", "Evening", "المساء", "☾", 22,
        ContentData.eveningAdhkar, "After Asr until Maghrib"),
    V4AthkarCategory("sleep", "Sleep", "النوم", "☾", 15,
        sleepAthkar, "Before sleeping"),
    V4AthkarCategory("after", "After Prayer", "بعد الصلاة", "✓", 15,
        ContentData.afterSalahAdhkar, "After every salah"),
    V4AthkarCategory("awrad", "Awrad", "الأوراد", "۞", 189,
        ContentData.tasbihPresets, "Daily litanies in 7 sections")
)

/** The Awrad's 7 sections; counts sum to the recorded 189. */
val v4AwradSections: List<List<Any>> = listOf(
    listOf("Opening", "الافتتاح", 12, "Begin with praise and intention"),
    listOf("Morning litanies", "أوراد الصباح", 34,
        "The day's first remembrance"),
    listOf("Quranic duas", "أدعية قرآنية", 28,
        "Supplications from the Quran"),
    listOf("Salawat", "الصلوات", 25,
        "Blessings upon the Prophet ﷺ"),
    listOf("Istighfar", "الاستغفار", 30, "Seeking forgiveness"),
    listOf("Names reflection", "أسماء الله", 27,
        "Reflecting on the Names"),
    listOf("Closing", "الختام", 33, "Seal the wird with gratitude")
)

/** Hisn category list, sample-labelled. */
val v4HisnCategories: List<Pair<String, String>> = listOf(
    "Morning & evening" to "Sample · sourced sets above",
    "Sleep & waking" to "Sample · sourced sets above",
    "Prayer & mosque" to "Sample list · text after review",
    "Home & family" to "Sample list · text after review",
    "Travel" to "Sample list · text after review",
    "Food & drink" to "Sample list · text after review",
    "Illness & ruqyah" to "Sample list · text after review",
    "Distress & debt" to "Sample list · text after review",
    "Weather & nature" to "Sample list · text after review",
    "Death & condolence" to "Sample list · text after review"
)

fun v4Category(store: AppStore, id: String): V4AthkarCategory =
    when {
        id == "favorites" -> {
            val favs = favouriteAthkar(store)
            V4AthkarCategory("favorites", "Favorites", "المفضلة",
                "★", favs.size, favs, "Starred by you")
        }
        id.startsWith("awrad-") -> {
            val i = id.removePrefix("awrad-").toIntOrNull() ?: 0
            val s = v4AwradSections.getOrElse(i) { v4AwradSections[0] }
            V4AthkarCategory(id, s[0] as String, s[1] as String,
                "۞", s[2] as Int, ContentData.tasbihPresets,
                s[3] as String)
        }
        else -> v4AthkarCategories.firstOrNull { it.id == id }
            ?: v4AthkarCategories[0]
    }

// ---------------------------------------------------------------- Explore hub

@Composable
fun GoldenVideo4Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val tiles = listOf(
        Triple("☀", "Athkar", "athkar4") to
            "24 · 22 · 15 · 15 · Awrad 189",
        Triple("۞", "Khatmah details", "khatmah4") to
            "Progress, resume and daily wird",
        Triple("⌖", "Qibla & mosques", "qibla4") to
            "Map pins, globe and directions",
        Triple("◈", "Statistics", "statistics4") to
            "Reading, athkar, misbaha & insights",
        Triple("⌖", "Map picker", "mapPicker5") to
            "Mosques, schools, halal & shops",
        Triple("◉", "Misbaha", "tasbih") to
            "Beads, loops, daily goal",
        Triple("♛", "Completion share", "misbahaComplete4") to
            "Generic, no counts shared",
        Triple("☾", "Islamic calendar", "hijri") to
            "Events, white days, Eid",
        Triple("✿", "99 Names", "names") to
            "Expand and share each Name",
        Triple("▦", "Explore all tools", "toolsExplore") to
            "Competition, badges, Qaida, Kids",
        Triple("☾", "Ramadan", "ramadan") to
            "Countdown and preparation"
    )
    ScreenColumn {
        GoldenTitle("Explore")
        Text("Athkar, khatmah, Qibla and quiet insights",
            color = t.muted)
        tiles.chunked(2).forEach { rowTiles ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                rowTiles.forEach { (tile, subtitle) ->
                    Box(Modifier.weight(1f)) {
                        WhiteCard(onClick = { nav.go(tile.third) }) {
                            IconDisc(tile.first)
                            Text(tile.second, color = t.text,
                                fontWeight = FontWeight.Bold)
                            Text(subtitle, color = t.muted,
                                fontSize = 13.sp)
                        }
                    }
                }
                if (rowTiles.size == 1) Spacer(Modifier.weight(1f))
            }
        }
        Text("Original Quran Tayiba companions. Sample content " +
            "is labelled where the reviewed import is still to " +
            "land; your records stay on this device.",
            color = t.muted, fontSize = 13.sp)
    }
}

// ---------------------------------------------------------------- Athkar hub

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GoldenAthkar4Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var showReminder by remember { mutableStateOf(false) }
    val favourites = favouriteAthkar(store)
    ScreenColumn {
        GoldenTitle("Athkar")
        Text("Morning 24 · Evening 22 · Sleep 15 · After " +
            "Prayer 15 · Awrad 189", color = t.muted)
        val cards = v4AthkarCategories + V4AthkarCategory(
            "favorites", "Favorites", "المفضلة", "★",
            favourites.size, favourites, "Your starred remembrance")
        cards.chunked(2).forEach { rowCards ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                rowCards.forEach { category ->
                    Box(Modifier.weight(1f)) {
                        WhiteCard(onClick = {
                            if (category.id == "awrad") {
                                nav.go("awrad4")
                            } else {
                                store.setChoice(
                                    "v4:athkarCategory", category.id)
                                nav.go("athkarReader4")
                            }
                        }) {
                            Row(verticalAlignment =
                                Alignment.CenterVertically) {
                                IconDisc(category.icon, 42)
                                Spacer(Modifier.weight(1f))
                                Text(category.arabic,
                                    color = t.goldText,
                                    fontWeight = FontWeight.SemiBold,
                                    fontSize = 18.sp)
                            }
                            Text(category.title, color = t.text,
                                fontWeight = FontWeight.Bold,
                                fontSize = 17.sp)
                            Text(
                                if (category.id == "favorites" &&
                                    favourites.isEmpty())
                                    "Star a dhikr to save it here"
                                else "${category.fullCount} adhkar",
                                color = t.primary,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 13.sp)
                            Text(category.note, color = t.muted,
                                fontSize = 13.sp)
                        }
                    }
                }
                if (rowCards.size == 1) Spacer(Modifier.weight(1f))
            }
        }
        // Awrad cover card (original navy/gold, drawn in code).
        Box(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp))
                .background(Color(0xFF14264C))
                .border(1.5.dp, t.gold, RoundedCornerShape(20.dp))
                .clickable(role = Role.Button) { nav.go("awrad4") }
                .padding(vertical = 26.dp)
                .semantics {
                    contentDescription =
                        "Awrad cover, 189 adhkar in 7 sections"
                },
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("✦", color = t.gold, fontSize = 28.sp)
                Text("الأوراد", color = Color(0xFFE8C766),
                    fontSize = 34.sp, fontWeight = FontWeight.Bold,
                    fontFamily = UthmanicHafsFamily)
                Text("Awrad · 189 adhkar · 7 sections",
                    color = Color.White.copy(alpha = 0.9f),
                    fontWeight = FontWeight.SemiBold)
                Text("Open the cover to begin",
                    color = Color.White.copy(alpha = 0.7f),
                    fontSize = 12.sp)
            }
        }
        GoldenSection("Hisn al-Muslim", "Sample list")
        v4HisnCategories.forEach { (title, sample) ->
            GoldenRow("▦", title, sample) { nav.go("hisn") }
        }
        Text("Hisn category list (sample): the 132 chapters " +
            "ship after scholarly review of the verified text; " +
            "the sets above are sourced samples.",
            color = t.muted, fontSize = 13.sp)
        GoldenRow("🔔", "Athkar reminders",
            "Morning, evening, sleep & Awrad") {
            showReminder = true
        }
        GoldenRow("+", "My own athkar",
            if (store.customAthkar.isEmpty())
                "Add personal adhkar and duas"
            else "${store.customAthkar.size} saved · add more") {
            nav.go("customAthkar")
        }
        GoldenRow("⌕", "Search all athkar",
            "Arabic, meaning, source or set") { nav.go("athkar") }
        Text("Counts are the full recorded sets. The reader " +
            "carries the sourced sample texts today; the " +
            "remaining texts ship after scholarly review — " +
            "never padded.", color = t.muted, fontSize = 13.sp)
    }
    if (showReminder) {
        ModalBottomSheet(onDismissRequest = { showReminder = false },
            containerColor = t.sheet) {
            GoldenAthkarReminderSheet(store) { showReminder = false }
        }
    }
}

@Composable
fun GoldenAthkarReminderSheet(store: AppStore, onDone: () -> Unit) {
    val t = LocalTokens.current
    var tick by remember { mutableIntStateOf(0) }
    val rows = listOf(
        Triple("morning", "Morning athkar", "After Fajr"),
        Triple("evening", "Evening athkar", "After Asr"),
        Triple("sleep", "Sleep athkar", "Before bed"),
        Triple("after", "After-prayer athkar", "After each salah"),
        Triple("awrad", "Awrad", "Your chosen hour")
    )
    Column(
        Modifier.fillMaxWidth()
            .padding(horizontal = 20.dp, vertical = 8.dp)
            .padding(bottom = 26.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        GoldenSection("Athkar reminders")
        rows.forEach { (key, title, time) ->
            ToggleRow(title, time,
                store.flag("v4:remind:$key")) { on ->
                store.setFlag("v4:remind:$key", on); tick++
            }
        }
        GoldenSection("Awrad hour")
        ChipRow(listOf("05:30", "06:00", "07:00", "17:30",
                "19:00", "21:30"),
            store.choice("v4:remind:awradTime", "06:00")) { time ->
            store.setChoice("v4:remind:awradTime", time); tick++
        }
        Text("Reminder choices are saved on this device and " +
            "follow your Alerts notification settings. Nothing " +
            "about your athkar leaves the phone.",
            color = t.muted, fontSize = 13.sp)
        BrownPill("Done", Modifier.fillMaxWidth()) { onDone() }
    }
}

// ---------------------------------------------------------------- Athkar reader

@Composable
fun GoldenAthkarReader4Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val category = remember {
        v4Category(store,
            store.choice("v4:athkarCategory", "morning"))
    }
    val items = category.items
    var index by remember(category.id) { mutableIntStateOf(0) }
    var count by remember(category.id) { mutableIntStateOf(0) }
    var playing by remember { mutableStateOf(false) }
    var tts by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(Unit) {
        var engineRef: TextToSpeech? = null
        val engine = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                engineRef?.language = Locale("ar", "SA")
                engineRef?.setSpeechRate(0.8f)
            }
        }
        engineRef = engine
        tts = engine
        onDispose { engine.stop(); engine.shutdown() }
    }
    fun stopSpeaking() { tts?.stop(); playing = false }
    fun speak(item: DhikrItem, flush: Boolean = true) {
        tts?.speak(item.arabic,
            if (flush) TextToSpeech.QUEUE_FLUSH
            else TextToSpeech.QUEUE_ADD,
            null, "athkar4-${item.hashCode()}")
        playing = true
    }
    val finished = items.isNotEmpty() && index >= items.size
    ScreenColumn {
        GoldenTitle(category.title)
        Text(
            if (items.isEmpty()) category.note
            else "${minOf(index + 1, items.size)} of " +
                "${items.size} sample · ${category.fullCount} " +
                "in full set",
            color = t.muted)
        if (items.isEmpty()) {
            WhiteCard {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    IconDisc("☆", 72)
                    Text(
                        if (category.id == "favorites")
                            "Star a dhikr in any set and it will " +
                                "be saved here in Favorites."
                        else "Nothing here yet.",
                        color = t.muted, textAlign = TextAlign.Center)
                    BrownPill("Browse athkar",
                        Modifier.fillMaxWidth()) { nav.back() }
                }
            }
        } else if (finished) {
            WhiteCard {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    IconDisc("✓", 72)
                    Text("Wird complete", color = t.text,
                        fontWeight = FontWeight.Bold, fontSize = 22.sp)
                    Text("May Allah accept it. Your " +
                        "${category.title.lowercase()} athkar are " +
                        "done — quietly, without a score.",
                        color = t.muted, textAlign = TextAlign.Center)
                    BrownPill("Share", Modifier.fillMaxWidth()) {
                        v4ShareText(context,
                            "Alhamdulillah — I completed my " +
                                "${category.title.lowercase()} " +
                                "athkar in Quran Tayiba. May " +
                                "Allah accept it from us all.")
                    }
                    OutlinePill("Read again") { index = 0; count = 0 }
                    OutlinePill("Continue to your khatmah wird") {
                        nav.go("khatmah4")
                    }
                }
            }
        } else {
            val item = items[index.coerceIn(0, items.lastIndex)]
            val starred = isAthkarFavourite(store, item)
            val progress = ((index +
                count.toFloat() / item.target.coerceAtLeast(1)) /
                items.size).coerceIn(0f, 1f)
            LinearProgressIndicator(
                progress = { progress },
                color = t.primary, trackColor = t.border,
                modifier = Modifier.fillMaxWidth().height(8.dp)
                    .clip(RoundedCornerShape(50)))
            Row(Modifier.fillMaxWidth()) {
                Text("$index of ${items.size} completed",
                    color = t.muted, fontSize = 13.sp)
                Spacer(Modifier.weight(1f))
                Text("${(progress * 100).roundToInt()}%",
                    color = t.primary, fontWeight = FontWeight.Bold,
                    fontSize = 13.sp)
            }
            WhiteCard {
                Text(item.arabic, color = t.mushafText,
                    fontSize = 28.sp, fontFamily = UthmanicHafsFamily,
                    lineHeight = 54.sp, textAlign = TextAlign.End,
                    modifier = Modifier.fillMaxWidth())
                if (item.transliteration.isNotBlank())
                    Text(item.transliteration, color = t.muted)
                Text(item.meaning, color = t.text, fontSize = 16.sp)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(item.source, color = t.goldText,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 13.sp,
                        modifier = Modifier.weight(1f))
                    OutlinePill(
                        if (starred) "★ Favourited" else "☆ Favourite",
                        selected = starred) {
                        toggleAthkarFavourite(store, item)
                    }
                    Spacer(Modifier.width(8.dp))
                    OutlinePill("Share") {
                        v4ShareText(context,
                            "${item.arabic}\n${item.meaning}\n" +
                                "— ${item.source}")
                    }
                }
            }
            Box(Modifier.fillMaxWidth(),
                contentAlignment = Alignment.Center) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        Modifier.size(180.dp).clip(CircleShape)
                            .background(t.primary)
                            .border(2.dp, t.gold, CircleShape)
                            .clickable(role = Role.Button) {
                                count++
                                store.recordDhikrToday(1)
                                if (count >= item.target) {
                                    index++; count = 0
                                }
                            }
                            .semantics {
                                contentDescription =
                                    "Count, $count of " +
                                        "${item.target}. Tap to count."
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            horizontalAlignment =
                                Alignment.CenterHorizontally
                        ) {
                            Text("$count", color = t.onPrimary,
                                fontSize = 48.sp,
                                fontWeight = FontWeight.Bold)
                            Text("of ${item.target}",
                                color = t.onPrimary, fontSize = 15.sp)
                        }
                    }
                    Text("Tap the circle to count",
                        color = t.muted, fontSize = 13.sp)
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) {
                    OutlinePill(
                        if (playing) "■ Stop" else "▶ Play verses",
                        Modifier.fillMaxWidth()) {
                        if (playing) stopSpeaking() else {
                            items.drop(index).forEachIndexed { i, it ->
                                speak(it, flush = i == 0)
                            }
                        }
                    }
                }
                Box(Modifier.weight(1f)) {
                    OutlinePill("🔊 Play this one",
                        Modifier.fillMaxWidth()) { speak(item) }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) {
                    OutlinePill("‹ Previous",
                        Modifier.fillMaxWidth()) {
                        stopSpeaking()
                        if (index > 0) { index--; count = 0 }
                    }
                }
                Box(Modifier.weight(1f)) {
                    OutlinePill("Skip ›", Modifier.fillMaxWidth()) {
                        stopSpeaking(); index++; count = 0
                    }
                }
            }
            Text("Play verses reads the sample set aloud with " +
                "the device voice, from here to the end. It is " +
                "a reading aid, not a recitation recording.",
                color = t.muted, fontSize = 13.sp)
        }
        if (category.fullCount > items.size) {
            Text("Sourced sample on device: ${items.size} of " +
                "${category.fullCount}. The remaining texts " +
                "ship after scholarly review of the verified " +
                "import — this reader never invents a dhikr.",
                color = t.muted, fontSize = 13.sp)
        }
    }
}

// ---------------------------------------------------------------- Awrad cover

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GoldenAwrad4Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var showReminder by remember { mutableStateOf(false) }
    ScreenColumn {
        GoldenTitle("Awrad")
        Text("189 adhkar · 7 sections", color = t.muted)
        Box(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp))
                .background(Color(0xFF14264C))
                .border(1.5.dp, t.gold, RoundedCornerShape(24.dp))
                .padding(vertical = 44.dp)
                .semantics {
                    contentDescription = "Awrad cover. Daily " +
                        "litanies, 189 adhkar, 7 sections."
                },
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("✦", color = t.gold, fontSize = 36.sp)
                Text("الأوراد", color = Color(0xFFE8C766),
                    fontSize = 52.sp, fontWeight = FontWeight.Bold,
                    fontFamily = UthmanicHafsFamily)
                Text("A W R A D",
                    color = Color.White.copy(alpha = 0.85f),
                    fontWeight = FontWeight.Bold, fontSize = 15.sp)
                Text("Daily litanies · 189 adhkar · 7 sections",
                    color = Color.White.copy(alpha = 0.75f))
            }
        }
        GoldenSection("Sections", "${v4AwradSections.size}")
        v4AwradSections.forEachIndexed { i, section ->
            GoldenRow("۞", "${i + 1}. ${section[0]}",
                "${section[3]}", trailing = "${section[2]}") {
                store.setChoice("v4:athkarCategory", "awrad-$i")
                nav.go("athkarReader4")
            }
        }
        BrownPill("▶ Begin the Awrad", Modifier.fillMaxWidth()) {
            store.setChoice("v4:athkarCategory", "awrad")
            nav.go("athkarReader4")
        }
        GoldenRow("🔔", "Awrad reminder",
            "Choose your hour, kept on device") {
            showReminder = true
        }
        Text("Section counts sum to 189 (12 + 34 + 28 + 25 + " +
            "30 + 27 + 33). The reader carries the sourced " +
            "sample litanies today; the full Awrad text ships " +
            "after scholarly review.",
            color = t.muted, fontSize = 13.sp)
    }
    if (showReminder) {
        ModalBottomSheet(onDismissRequest = { showReminder = false },
            containerColor = t.sheet) {
            GoldenAthkarReminderSheet(store) { showReminder = false }
        }
    }
}

// ---------------------------------------------------------------- Khatmah details

@Composable
fun GoldenKhatmah4Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val active = store.flag("khatmahActive", true)
    val perDay = khatmahPerDay(store.khatmahDays)
    val readPages = (store.khatmahPage - 1).coerceIn(0, 604)
    val percent = (readPages * 100f / 604f).roundToInt()
    val wirdEnd = minOf(604, store.khatmahPage + perDay - 1)
    var readUpTo by remember(store.khatmahPage) {
        mutableIntStateOf(readPages)
    }
    var confirmRestart by remember { mutableStateOf(false) }
    fun todayWirdKey(): String {
        val c = Calendar.getInstance(
            java.util.TimeZone.getTimeZone("Asia/Dubai"))
        return "${c.get(Calendar.YEAR)}-${c.get(Calendar.DAY_OF_YEAR)}"
    }
    ScreenColumn {
        GoldenTitle("Khatmah details")
        if (!active) {
            WhiteCard {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    IconDisc("۞", 72)
                    Text("No khatmah yet", color = t.text,
                        fontWeight = FontWeight.Bold, fontSize = 20.sp)
                    Text("Choose a duration and Quran Tayiba " +
                        "will portion the 604 pages into a calm " +
                        "daily wird.",
                        color = t.muted, textAlign = TextAlign.Center)
                    BrownPill("Add khatmah",
                        Modifier.fillMaxWidth()) {
                        nav.go("khatmahCreate")
                    }
                }
            }
        } else {
            val storedStart = parseDayKey(
                store.choice("khatmahStartDate"))
            val startCal = storedStart ?: Calendar.getInstance()
            val wirdDays = khatmahWirdDays(store.khatmahDays, startCal)
                .filter { it.startPage <= 604 }
                .distinctBy { it.startPage }
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    ProgressRing(readPages / 604f, "$percent%")
                    Spacer(Modifier.width(16.dp))
                    Column(verticalArrangement =
                        Arrangement.spacedBy(4.dp)) {
                        Text("${store.khatmahDays}-day khatmah",
                            color = t.text,
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp)
                        Text("Page ${store.khatmahPage} of 604 · " +
                            "$readPages pages read", color = t.muted)
                        Text("Today's wird: pages " +
                            "${store.khatmahPage}–$wirdEnd " +
                            "($perDay pages)",
                            color = t.primary,
                            fontWeight = FontWeight.SemiBold)
                        if (store.flag("khatmahContinuous"))
                            BadgePill("Continuous")
                    }
                }
                LinearProgressIndicator(
                    progress = { readPages / 604f },
                    color = t.primary, trackColor = t.border,
                    modifier = Modifier.fillMaxWidth().height(8.dp)
                        .clip(RoundedCornerShape(50)))
            }
            BrownPill("Resume · page ${store.khatmahPage}",
                Modifier.fillMaxWidth()) {
                nav.openPage(store.khatmahPage,
                    store.selectedEditionId)
            }
            GoldenRow("✓", "Mark today's wird done",
                "Advance $perDay pages to page " +
                    "${minOf(604, wirdEnd + 1)}") {
                store.setWirdDone(todayWirdKey())
                if (wirdEnd >= 604 &&
                    store.flag("khatmahContinuous")) {
                    store.setKhatmah(store.khatmahDays, 1)
                    store.setChoice("khatmahStartDate",
                        todayDayKey())
                } else {
                    store.setKhatmah(store.khatmahDays,
                        minOf(604, wirdEnd + 1))
                }
            }
            WhiteCard {
                Text("I have read up to", color = t.text,
                    fontWeight = FontWeight.Bold, fontSize = 16.sp)
                Text("Set your place by page · page $readUpTo",
                    color = t.muted, fontSize = 13.sp)
                Slider(
                    value = readUpTo.toFloat(),
                    onValueChange = { readUpTo = it.roundToInt() },
                    valueRange = 0f..604f, steps = 603)
                ChipRow(listOf("0", "100", "200", "302", "400",
                        "500", "604"),
                    readUpTo.toString()) { value ->
                    readUpTo = value.toIntOrNull() ?: 0
                }
                Row(horizontalArrangement =
                    Arrangement.spacedBy(10.dp)) {
                    OutlinePill("− Page") {
                        readUpTo = (readUpTo - 1).coerceAtLeast(0)
                    }
                    OutlinePill("+ Page") {
                        readUpTo = (readUpTo + 1).coerceAtMost(604)
                    }
                }
                BrownPill(
                    "Save place · resume at page " +
                        "${minOf(604, readUpTo + 1)}",
                    Modifier.fillMaxWidth()) {
                    if (readUpTo >= 604 &&
                        store.flag("khatmahContinuous")) {
                        store.setKhatmah(store.khatmahDays, 1)
                        store.setChoice("khatmahStartDate",
                            todayDayKey())
                    } else {
                        store.setKhatmah(store.khatmahDays,
                            (readUpTo + 1).coerceIn(1, 604))
                    }
                    store.setFlag("khatmahActive", true)
                }
            }
            ToggleRow("Daily reminder", "Once, at a calm time",
                store.flag("notifKhatmah", true)) {
                store.setFlag("notifKhatmah", it)
            }
            GoldenRow("↺", "Restart khatmah",
                "Begin again from Al-Fatihah") {
                confirmRestart = true
            }
            GoldenSection("Daily Wird", "$perDay pages a day")
            if (storedStart == null)
                Text("Dates below run from today, since this " +
                    "plan's start date was not recorded. New " +
                    "khatmahs record their start.",
                    color = t.muted, fontSize = 13.sp)
            WhiteCard {
                wirdDays.forEach { wird ->
                    val state = when {
                        wird.endPage < store.khatmahPage -> "Done"
                        wird.startPage <= store.khatmahPage ->
                            "Current"
                        else -> "Upcoming"
                    }
                    val isCurrent = state == "Current"
                    Row(
                        Modifier.fillMaxWidth()
                            .then(
                                if (isCurrent)
                                    Modifier.clickable(
                                        role = Role.Button) {
                                        nav.openPage(wird.startPage,
                                            store.selectedEditionId)
                                    }
                                else Modifier)
                            .padding(vertical = 7.dp)
                            .alpha(if (state == "Done") 0.65f
                                   else 1f),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        IconDisc(
                            when (state) {
                                "Done" -> "✓"
                                "Current" -> "۞"
                                else -> "○"
                            }, 38)
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Text(
                                "Wird ${wird.number} · " +
                                    formatDayLabel(wird.date) +
                                    if (wird.isToday) " · Today"
                                    else "",
                                color = t.text,
                                fontWeight = FontWeight.SemiBold)
                            Text("Pages ${wird.startPage}–" +
                                "${wird.endPage} · $state",
                                color = t.muted, fontSize = 13.sp)
                        }
                        if (isCurrent)
                            Text("›", color = t.muted,
                                fontWeight = FontWeight.Bold)
                    }
                }
            }
            Text("Tap the current wird to resume in the Mushaf. " +
                "Dates run from the day this khatmah started.",
                color = t.muted, fontSize = 13.sp)
        }
    }
    if (confirmRestart) {
        AlertDialog(
            onDismissRequest = { confirmRestart = false },
            title = { Text("Restart this khatmah?") },
            text = {
                Text("Your place returns to Al-Fatihah and the " +
                    "plan starts again today. Reading history " +
                    "is kept.")
            },
            confirmButton = {
                TextButton(onClick = {
                    store.setKhatmah(store.khatmahDays, 1)
                    store.setWirdDone("")
                    store.setChoice("khatmahStartDate",
                        todayDayKey())
                    store.setFlag("khatmahActive", true)
                    confirmRestart = false
                }) { Text("Restart from page 1") }
            },
            dismissButton = {
                TextButton(onClick = { confirmRestart = false }) {
                    Text("Cancel")
                }
            })
    }
}

// ---------------------------------------------------------------- Qibla map-style

data class V4Mosque(
    val id: Int, val name: String,
    val lat: Double, val lng: Double,
    val distanceKm: Double, val bearing: Double
)

fun v4HaversineKm(lat1: Double, lng1: Double,
                  lat2: Double, lng2: Double): Double {
    val r = 6371.0
    val dLat = Math.toRadians(lat2 - lat1)
    val dLng = Math.toRadians(lng2 - lng1)
    val a = sin(dLat / 2) * sin(dLat / 2) +
        cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) *
        sin(dLng / 2) * sin(dLng / 2)
    return r * 2 * atan2(sqrt(a), sqrt(1 - a))
}

fun v4BearingDegrees(lat1: Double, lng1: Double,
                     lat2: Double, lng2: Double): Double {
    val phi1 = Math.toRadians(lat1)
    val phi2 = Math.toRadians(lat2)
    val dLambda = Math.toRadians(lng2 - lng1)
    val y = sin(dLambda) * cos(phi2)
    val x = cos(phi1) * sin(phi2) -
        sin(phi1) * cos(phi2) * cos(dLambda)
    return (Math.toDegrees(atan2(y, x)) + 360.0) % 360.0
}

/** 200 deterministic SAMPLE mosques, closest first. */
fun v4SampleMosques(lat: Double, lng: Double): List<V4Mosque> =
    (0 until 200).map { i ->
        val angle = i * 2.399963
        val radius = 0.004 + 0.055 * sqrt(i / 200.0)
        val mLat = lat + radius * cos(angle)
        val mLng = lng + radius * sin(angle) /
            maxOf(0.2, cos(Math.toRadians(lat)))
        V4Mosque(i, "Sample Mosque ${i + 1}", mLat, mLng,
            v4HaversineKm(lat, lng, mLat, mLng),
            v4BearingDegrees(lat, lng, mLat, mLng))
    }.sortedBy { it.distanceKm }

@Composable
fun GoldenQibla4Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var mode by remember { mutableStateOf("Map") }
    var zoom by remember { mutableFloatStateOf(1f) }
    var pickedName by remember { mutableStateOf(store.cityName) }
    var centreLat by remember { mutableStateOf(store.latitude) }
    var centreLng by remember { mutableStateOf(store.longitude) }
    var selectedId by remember { mutableStateOf<Int?>(null) }
    var shown by remember { mutableIntStateOf(20) }
    val mosques = remember(centreLat, centreLng) {
        v4SampleMosques(centreLat, centreLng)
    }
    val selected = mosques.firstOrNull { it.id == selectedId }
        ?: mosques.firstOrNull()
    val bearing = PrayerService.qiblaBearingLocal(centreLat, centreLng)
    val distance = PrayerService.distanceToMakkahKm(
        centreLat, centreLng)
    ScreenColumn {
        GoldenTitle("Qibla & mosques")
        Text("From $pickedName · 200 nearby (sample)",
            color = t.muted)
        ChipRow(listOf("Map", "Satellite", "Globe"), mode) {
            mode = it
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically) {
            OutlinePill("− Zoom out") {
                zoom = (zoom - 0.25f).coerceAtLeast(0.5f)
            }
            Text("${(zoom * 100).roundToInt()}%",
                color = t.primary, fontWeight = FontWeight.Bold)
            OutlinePill("+ Zoom in") {
                zoom = (zoom + 0.25f).coerceAtMost(3f)
            }
        }
        WhiteCard {
            Canvas(
                Modifier.fillMaxWidth().height(320.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .semantics {
                        contentDescription = "$mode view with " +
                            "mosque pins around $pickedName. " +
                            "Qibla bearing " +
                            "${bearing.roundToInt()} degrees."
                    }
            ) {
                if (mode == "Globe") {
                    drawRect(Color(0xFF0D1A38))
                    val c = center
                    val r = size.minDimension * 0.42f * zoom
                    drawCircle(Color(0xFF1D5FA8).copy(alpha = 0.85f),
                        r, c)
                    drawCircle(t.gold, r, c, style = Stroke(2f))
                    for (i in -2..2) {
                        val f = i / 3f
                        drawOval(
                            Color.White.copy(alpha = 0.35f),
                            topLeft = Offset(
                                c.x - r * kotlin.math.abs(1 - kotlin.math.abs(f)),
                                c.y - r),
                            size = androidx.compose.ui.geometry.Size(
                                r * 2 * kotlin.math.abs(1 - kotlin.math.abs(f)),
                                r * 2),
                            style = Stroke(1f))
                        drawLine(Color.White.copy(alpha = 0.35f),
                            Offset(c.x - r, c.y + r * f),
                            Offset(c.x + r, c.y + r * f), 1f)
                    }
                    val a = Math.toRadians(bearing)
                    val kaaba = Offset(
                        c.x + (r * 0.78f * sin(a)).toFloat(),
                        c.y - (r * 0.78f * cos(a)).toFloat())
                    val arc = Path().apply {
                        moveTo(c.x, c.y)
                        quadraticBezierTo(
                            (c.x + kaaba.x) / 2,
                            minOf(c.y, kaaba.y) - r * 0.35f,
                            kaaba.x, kaaba.y)
                    }
                    drawPath(arc, t.gold, style = Stroke(3f))
                    drawCircle(Color(0xFF14264A), 18f, kaaba)
                    drawCircle(t.gold, 18f, kaaba,
                        style = Stroke(2f))
                    drawCircle(Color.White, 14f, c)
                } else {
                    drawRect(
                        if (mode == "Satellite") Color(0xFF2E4A38)
                        else Color(0xFFE9E4D8))
                    val step = 112f * zoom
                    var x = step
                    while (x < size.width) {
                        drawLine(Color.White.copy(alpha = 0.75f),
                            Offset(x, 0f), Offset(x, size.height),
                            20f)
                        x += step
                    }
                    var y = step
                    while (y < size.height) {
                        drawLine(Color.White.copy(alpha = 0.75f),
                            Offset(0f, y), Offset(size.width, y),
                            20f)
                        y += step
                    }
                    val me = center
                    val a = Math.toRadians(bearing)
                    drawLine(t.primary, me,
                        Offset(me.x + (380 * sin(a)).toFloat(),
                            me.y - (380 * cos(a)).toFloat()), 6f)
                    mosques.take(36).forEach { mosque ->
                        val dx = (mosque.lng - centreLng) *
                            5200 * zoom
                        val dy = (centreLat - mosque.lat) *
                            5200 * zoom
                        val p = Offset(me.x + dx.toFloat(),
                            me.y + dy.toFloat())
                        if (p.x < -20 || p.x > size.width + 20 ||
                            p.y < -20 || p.y > size.height + 20)
                            return@forEach
                        val isSelected = mosque.id == selected?.id
                        val r = if (isSelected) 26f else 18f
                        drawCircle(t.primary, r, p)
                        drawCircle(Color.White, 7f, p)
                        if (isSelected) drawCircle(t.gold, r + 8f,
                            p, style = Stroke(4f))
                    }
                    drawCircle(Color(0xFF1D5FA8), 18f, me)
                    drawCircle(Color.White, 18f, me,
                        style = Stroke(6f))
                }
            }
            Text(
                if (mode == "Globe")
                    "Globe · gold arc to the Kaaba"
                else "$mode style · sample pins in brown",
                color = t.muted, fontSize = 13.sp)
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Canvas(Modifier.size(140.dp)) {
                    val c = center
                    val r = size.minDimension / 2f
                    drawCircle(t.border, r, c, style = Stroke(3f))
                    for (deg in 0 until 360 step 30) {
                        val a = Math.toRadians(deg.toDouble())
                        drawLine(t.muted.copy(alpha = 0.6f),
                            Offset(c.x + (r * 0.86f * sin(a)).toFloat(),
                                c.y - (r * 0.86f * cos(a)).toFloat()),
                            Offset(c.x + (r * 0.96f * sin(a)).toFloat(),
                                c.y - (r * 0.96f * cos(a)).toFloat()),
                            3f)
                    }
                    val a = Math.toRadians(bearing)
                    val tip = Offset(
                        c.x + (r * 0.72f * sin(a)).toFloat(),
                        c.y - (r * 0.72f * cos(a)).toFloat())
                    drawLine(t.primary, c, tip, 8f)
                    drawCircle(Color(0xFF14264A), r * 0.13f, tip)
                    drawCircle(t.gold, r * 0.13f, tip,
                        style = Stroke(3f))
                    drawCircle(t.gold, 10f, c)
                }
                Spacer(Modifier.width(16.dp))
                Column(verticalArrangement =
                    Arrangement.spacedBy(4.dp)) {
                    Text("Qibla direction", color = t.text,
                        fontWeight = FontWeight.Bold)
                    Text("${bearing.roundToInt()}° from north",
                        color = t.primary,
                        fontWeight = FontWeight.Bold, fontSize = 26.sp)
                    Text("${distance.roundToInt()} km to the Kaaba",
                        color = t.muted)
                    Text("N at the top; needle by great-circle " +
                        "bearing from $pickedName.",
                        color = t.muted, fontSize = 12.sp)
                }
            }
        }
        GoldenSection("Location")
        listOf(
            Triple("Dubai", 25.2048, 55.2708),
            Triple("Abu Dhabi", 24.4539, 54.3773),
            Triple("Sharjah", 25.3463, 55.4209),
            Triple("Makkah", 21.4225, 39.8262),
            Triple("Madinah", 24.4672, 39.6111),
            Triple("London", 51.5074, -0.1278),
            Triple("Kuala Lumpur", 3.1390, 101.6869)
        ).forEach { (city, lat, lng) ->
            GoldenRow("⌖", city,
                if (pickedName == city) "Current centre"
                else "Set as centre",
                trailing = if (pickedName == city) "✓" else "›") {
                centreLat = lat; centreLng = lng
                pickedName = city
                selectedId = null; shown = 20
                store.setLocation(lat, lng, city)
            }
        }
        Text("Precise location stays on this device. A preset " +
            "is always labelled, never silently wrong.",
            color = t.muted, fontSize = 13.sp)
        if (selected != null) {
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconDisc("۞", 44)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(selected.name, color = t.text,
                            fontWeight = FontWeight.Bold)
                        Text("%.1f km · %d° from %s · sample pin"
                            .format(selected.distanceKm,
                                selected.bearing.roundToInt(),
                                pickedName),
                            color = t.muted, fontSize = 13.sp)
                    }
                    BadgePill("Sample")
                }
                Row(horizontalArrangement =
                    Arrangement.spacedBy(10.dp)) {
                    Box(Modifier.weight(1f)) {
                        BrownPill("Directions",
                            Modifier.fillMaxWidth()) {
                            val uri = Uri.parse(
                                "geo:${selected.lat}," +
                                    "${selected.lng}?q=" +
                                    "${selected.lat}," +
                                    "${selected.lng}(" +
                                    Uri.encode(selected.name +
                                        " (sample)") + ")")
                            runCatching {
                                context.startActivity(
                                    Intent(Intent.ACTION_VIEW, uri))
                            }
                        }
                    }
                    Box(Modifier.weight(1f)) {
                        OutlinePill("Share",
                            Modifier.fillMaxWidth()) {
                            v4ShareText(context,
                                "${selected.name} (sample pin) — " +
                                    "%.1f km from %s in Quran Tayiba."
                                        .format(selected.distanceKm,
                                            pickedName))
                        }
                    }
                }
            }
        }
        GoldenSection("Nearby mosques", "200 nearby · sample")
        mosques.take(shown).forEach { mosque ->
            GoldenRow("۞", mosque.name,
                "%.1f km · %d° · sample".format(mosque.distanceKm,
                    mosque.bearing.roundToInt()),
                trailing = if (mosque.id == selected?.id)
                    "Selected" else "›") {
                selectedId = mosque.id
            }
        }
        if (shown < mosques.size) {
            OutlinePill("Show more (${mosques.size - shown} " +
                "more sample mosques)") {
                shown = minOf(mosques.size, shown + 40)
            }
        }
        GoldenRow("⌖", "Compass & live map",
            "Heading needle and satellite map") { nav.go("qibla") }
        Text("Nearby mosques are 200 deterministic sample pins " +
            "around the chosen place, labelled sample, until " +
            "the licensed places feed is connected. Bearing " +
            "and distance to the Kaaba are real great-circle " +
            "maths, offline.", color = t.muted, fontSize = 13.sp)
    }
}

// ---------------------------------------------------------------- Statistics

private data class V4DayValue(
    val key: String, val label: String,
    val reading: Int, val athkar: Int, val misbaha: Int
) {
    fun value(tab: String): Int = when (tab) {
        "Athkar" -> athkar
        "Misbaha" -> misbaha
        else -> reading
    }
    val total: Int get() = reading + athkar + misbaha
}

private fun v4Days14(store: AppStore): List<V4DayValue> =
    (13 downTo 0).map { offset ->
        val key = dayKeyOffset(offset)
        val cal = parseDayKey(key)
        V4DayValue(
            key = key,
            label = cal?.let { weekdayShortLabel(it) } ?: "",
            reading = store.readingLog[key]?.size ?: 0,
            // Athkar counted that day (recordDhikrToday log);
            // Misbaha taps that day (video3 daily counter).
            athkar = store.dhikrOn(key),
            misbaha = store.choice("v3:today:$key")
                .toIntOrNull() ?: 0)
    }

private fun v4PeriodTotal(store: AppStore, tab: String,
                          period: String): Int {
    if (period == "All") {
        return when (tab) {
            "Reading" -> store.readingLog.values.flatten()
                .toSet().size
            "Athkar" -> store.istighfarLifetime
            else -> store.tasbihCount
        }
    }
    val days = when (period) {
        "Today" -> 1
        "Month" -> 30
        else -> 7
    }
    var total = 0
    for (offset in 0 until days) {
        val key = dayKeyOffset(offset)
        total += when (tab) {
            "Reading" -> store.readingLog[key]?.size ?: 0
            "Athkar" -> store.dhikrOn(key)
            else -> store.choice("v3:today:$key")
                .toIntOrNull() ?: 0
        }
    }
    return total
}

@Composable
fun GoldenStatistics4Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var tab by remember { mutableStateOf("Reading") }
    var period by remember { mutableStateOf("Week") }
    var tick by remember { mutableIntStateOf(0) }
    val days = remember(tick) { v4Days14(store) }
    val total = v4PeriodTotal(store, tab, period)
    val periodDays = when (period) {
        "Today" -> 1; "Month" -> 30; "All" -> 0; else -> 7
    }
    ScreenColumn {
        GoldenTitle("Statistics")
        Text("Private, on-device only", color = t.muted)
        ChipRow(listOf("Reading", "Athkar", "Misbaha"), tab) {
            tab = it
        }
        ChipRow(listOf("Today", "Week", "Month", "All"), period) {
            period = it
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.Bottom) {
                Text("$total", color = t.primary,
                    fontWeight = FontWeight.Bold, fontSize = 40.sp)
                Spacer(Modifier.width(8.dp))
                Text(
                    (if (tab == "Reading") "pages" else "counted") +
                        " · ${tab.lowercase()} · " +
                        period.lowercase(),
                    color = t.muted)
                Spacer(Modifier.weight(1f))
                if (periodDays > 0)
                    Text("avg %.1f/day".format(
                        total.toDouble() / periodDays),
                        color = t.goldText,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 13.sp)
            }
            val peak = maxOf(1, listOf("Reading", "Athkar",
                "Misbaha").maxOf { v4PeriodTotal(store, it, period) })
            listOf("Reading", "Athkar", "Misbaha").forEach { name ->
                val value = v4PeriodTotal(store, name, period)
                Row(Modifier.fillMaxWidth()) {
                    Text(name, color = t.text,
                        fontWeight = if (name == tab)
                            FontWeight.Bold else FontWeight.Normal)
                    Spacer(Modifier.weight(1f))
                    Text("$value", color = t.primary,
                        fontWeight = FontWeight.Bold)
                }
                LinearProgressIndicator(
                    progress = { value.toFloat() / peak },
                    color = t.primary, trackColor = t.border,
                    modifier = Modifier.fillMaxWidth().height(6.dp)
                        .clip(RoundedCornerShape(50)))
            }
            if (total == 0)
                Text("Nothing recorded for ${tab.lowercase()} " +
                    "in this period yet. What you read and " +
                    "count will appear here, quietly.",
                    color = t.muted, fontSize = 13.sp)
        }
        GoldenSection("Last 14 days", tab)
        WhiteCard {
            val values = days.map { it.value(tab) }
            val peak = maxOf(1, values.maxOrNull() ?: 1)
            Row(
                Modifier.fillMaxWidth().height(118.dp),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.Bottom
            ) {
                days.forEachIndexed { i, day ->
                    Column(
                        Modifier.weight(1f),
                        horizontalAlignment =
                            Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Bottom
                    ) {
                        Text("${values[i]}", color = t.muted,
                            fontSize = 11.sp)
                        Spacer(Modifier.height(4.dp))
                        Box(
                            Modifier.fillMaxWidth()
                                .height((6 + 62f * values[i] / peak).dp)
                                .clip(RoundedCornerShape(
                                    topStart = 5.dp, topEnd = 5.dp))
                                .background(
                                    if (values[i] > 0) t.primary
                                    else t.border)
                                .semantics {
                                    contentDescription =
                                        "$tab, ${day.key}: " +
                                            "${values[i]}"
                                }
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(day.label.take(1), color = t.muted,
                            fontSize = 11.sp)
                    }
                }
            }
        }
        // More Insights
        val activeDays = days.count { it.total > 0 }
        val consistency = (activeDays * 100f / 14f).roundToInt()
        val shine = days.maxByOrNull { it.total }
        val last7 = days.takeLast(7).sumOf { it.total }
        val prior7 = days.take(7).sumOf { it.total }
        val trend = when {
            prior7 == 0 ->
                if (last7 > 0) "A new beginning this week"
                else "A quiet fortnight"
            else -> {
                val pct = ((last7 - prior7) * 100f / prior7)
                    .roundToInt()
                when {
                    pct > 0 -> "Up $pct% on the week before"
                    pct < 0 -> "Down ${-pct}% — gently, no shame"
                    else -> "Steady with the week before"
                }
            }
        }
        val totals = listOf(
            "Reading" to days.sumOf { it.reading },
            "Athkar" to days.sumOf { it.athkar },
            "Misbaha" to days.sumOf { it.misbaha })
        val preferred = totals.maxByOrNull { it.second }
        GoldenSection("More Insights")
        Box(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp))
                .background(Color(0xFFB7791F))
                .padding(18.dp)
        ) {
            Column(verticalArrangement =
                Arrangement.spacedBy(6.dp)) {
                Text("☀ Your shine", color = Color.White,
                    fontWeight = FontWeight.Bold, fontSize = 17.sp)
                if (shine != null && shine.total > 0) {
                    Text(shine.key, color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 20.sp)
                    Text("${shine.reading} pages · " +
                        "${shine.athkar} athkar · " +
                        "${shine.misbaha} misbaha — your " +
                        "brightest of the last 14 days.",
                        color = Color.White.copy(alpha = 0.92f))
                } else {
                    Text("Your shine is still to come",
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 20.sp)
                    Text("One page or one dhikr today lights " +
                        "the first day. No streak to protect.",
                        color = Color.White.copy(alpha = 0.92f))
                }
            }
        }
        GoldenRow("▦", "Consistency",
            "$activeDays of 14 days with reading or remembrance",
            trailing = "$consistency%") {}
        GoldenRow("◈", "Trend", trend,
            trailing = "$last7 this week") {}
        GoldenRow("♥", "Preferred practice",
            if ((preferred?.second ?: 0) > 0)
                "${preferred?.first} leads your last 14 days"
            else "Read or count and your preferred practice " +
                "appears here",
            trailing = if ((preferred?.second ?: 0) > 0)
                "${preferred?.second}" else "") {}
        // Weekly report
        val week = days.takeLast(7)
        val report = "Quran Tayiba — my week\n" +
            "Reading: ${week.sumOf { it.reading }} pages\n" +
            "Athkar: ${week.sumOf { it.athkar }} counted\n" +
            "Misbaha: ${week.sumOf { it.misbaha }} counted\n" +
            "Active days: ${week.count { it.total > 0 }} of 7\n" +
            "May Allah accept it from us all."
        GoldenSection("Weekly report")
        WhiteCard {
            Text(report, color = t.text)
            OutlinePill("Share weekly report") {
                v4ShareText(context, report, "Weekly report")
            }
            Text("Sharing is always your choice, and the " +
                "report contains only these totals.",
                color = t.muted, fontSize = 13.sp)
        }
        // Smart Reminder
        val suggestion = when {
            activeDays >= 10 ->
                "You are steady — a short after-Fajr nudge " +
                    "keeps the rhythm without noise."
            activeDays >= 4 ->
                "After Maghrib suits a growing rhythm: athkar " +
                    "then a page of wird."
            else ->
                "Start tiny: one reminder after Fajr, one " +
                    "dhikr, one page. Presence over numbers."
        }
        GoldenSection("Smart Reminder")
        WhiteCard {
            Text(suggestion, color = t.text)
            ToggleRow("Smart Reminder",
                "One gentle nudge, chosen from your local rhythm",
                store.flag("v4:smartReminder")) { on ->
                store.setFlag("v4:smartReminder", on); tick++
            }
            ChipRow(listOf("After Fajr", "After Dhuhr",
                    "After Asr", "After Maghrib", "After Isha"),
                store.choice("v4:smartReminderTime",
                    "After Fajr")) { value ->
                store.setChoice("v4:smartReminderTime", value)
                tick++
            }
            Text("The suggestion is worked out on this device " +
                "from your last 14 days. Your records never " +
                "leave the phone, and the reminder follows " +
                "your Alerts settings.",
                color = t.muted, fontSize = 13.sp)
        }
        Text("Local privacy: statistics are computed from " +
            "records on this device only. Nothing is uploaded, " +
            "compared or ranked, and counts are a companion — " +
            "never a score.", color = t.muted, fontSize = 13.sp)
    }
}

// ---------------------------------------------------------------- Misbaha completion share

const val v4GenericCompletionShare: String =
    "Alhamdulillah — I completed my dhikr in Quran Tayiba. " +
        "May Allah accept it from us all and keep our hearts " +
        "in His remembrance."

@Composable
fun GoldenMisbahaCompletion4Screen(store: AppStore,
                                   nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val dailyGoal = (store.choice("v3:dailyGoal")
        .toIntOrNull() ?: 300).coerceAtLeast(1)
    val todayCount = store.choice("v3:today:${todayDayKey()}")
        .toIntOrNull() ?: 0
    val goalMet = todayCount >= dailyGoal
    ScreenColumn {
        GoldenTitle("Completion share")
        Text("Generic — no counts ever shared", color = t.muted)
        WhiteCard {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                IconDisc(if (goalMet) "♛" else "◉", 72)
                Text(
                    if (goalMet)
                        "Daily goal complete — MashaAllah"
                    else "Your dhikr, kept private",
                    color = t.text, fontWeight = FontWeight.Bold,
                    fontSize = 20.sp, textAlign = TextAlign.Center)
                Text("$todayCount of $dailyGoal today · " +
                    "lifetime istighfar ${store.istighfarLifetime}. " +
                    "These numbers stay on this screen.",
                    color = t.muted, textAlign = TextAlign.Center)
                LinearProgressIndicator(
                    progress = {
                        (todayCount.toFloat() / dailyGoal)
                            .coerceIn(0f, 1f)
                    },
                    color = t.primary, trackColor = t.border,
                    modifier = Modifier.fillMaxWidth().height(8.dp)
                        .clip(RoundedCornerShape(50)))
                BrownPill("Share completion (generic)",
                    Modifier.fillMaxWidth()) {
                    v4ShareText(context, v4GenericCompletionShare)
                }
                Text("The shared message is generic: it carries " +
                    "no count, goal, name or score — only " +
                    "gratitude, so sincerity stays protected.",
                    color = t.muted, fontSize = 13.sp,
                    textAlign = TextAlign.Center)
                OutlinePill("Open Misbaha") { nav.go("tasbih") }
            }
        }
    }
}
