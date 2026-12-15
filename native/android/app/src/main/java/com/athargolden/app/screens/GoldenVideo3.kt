package com.athargolden.app.screens

import android.content.Intent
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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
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
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.QaidaLesson
import com.athargolden.app.data.QaidaTile
import com.athargolden.app.data.TayibaData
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
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.ToggleRow
import com.athargolden.app.ui.WhiteCard
import java.time.LocalDate
import java.time.chrono.HijrahChronology
import java.time.chrono.HijrahDate
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

// Golden Quran video3 gaps (native mirror of iOS GoldenVideo3.swift):
// Misbaha beads/tap-anywhere/loops/trophy/daily goal, dhikr list +
// search + target editing + custom dhikr + after-prayer reminders,
// Misbaha settings, a clearly SIMULATED competition, progress levels
// + 75 badges + statistics, Tools explore, Islamic calendar, 99
// Names expand/share, Zakat simple/advanced, Ramadan make-up years,
// Qaida (17 lessons) and Quran Kids (10 worlds). Original Quran
// Tayiba work only. Competition rows are sample data, labelled as
// such — never real people. Zakat prices are manual/sample-labelled.
// State persists in AppStore's choice/flag maps (on-device only).

private fun v3Int(store: AppStore, key: String, fallback: Int = 0): Int =
    store.choice("v3:$key").toIntOrNull() ?: fallback

private fun v3SetInt(store: AppStore, key: String, value: Int) =
    store.setChoice("v3:$key", value.toString())

private fun v3Str(store: AppStore, key: String, fallback: String = ""): String =
    store.choice("v3:$key", fallback)

private fun shareText(context: android.content.Context, text: String,
                      title: String = "Share") {
    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_TEXT, text)
    }
    context.startActivity(Intent.createChooser(intent, title))
}

/** Original confetti shapes drawn on Canvas (Qaida/Kids completion). */
@Composable
private fun V3Confetti(modifier: Modifier = Modifier) {
    val t = LocalTokens.current
    var progress by remember { mutableFloatStateOf(0f) }
    LaunchedEffect(Unit) {
        val start = System.currentTimeMillis()
        while (progress < 1f) {
            progress = ((System.currentTimeMillis() - start) / 1800f)
                .coerceIn(0f, 1f)
            kotlinx.coroutines.delay(16)
        }
    }
    val colors = listOf(t.gold, t.primary, Color(0xFF2E7D5B),
        Color(0xFFB7791F))
    Canvas(modifier.fillMaxSize()) {
        for (i in 0 until 36) {
            val x = size.width * ((i * 37) % 100) / 100f
            val delay = (i % 9) * 0.07f
            val local = ((progress - delay) / (1f - delay))
                .coerceIn(0f, 1f)
            val y = -24f + local * (size.height + 48f)
            if (i % 3 == 0) {
                drawCircle(colors[i % 4], radius = 9f,
                    center = Offset(x, y))
            } else {
                drawRect(colors[i % 4], topLeft = Offset(x - 5f, y - 8f),
                    size = androidx.compose.ui.geometry.Size(10f, 16f))
            }
        }
    }
}

// ---------------------------------------------------------------- Misbaha

private data class V3Dhikr(
    val id: String, val arabic: String, val transliteration: String,
    val meaning: String, val defaultTarget: Int, val source: String,
    val isCustom: Boolean = false
)

private val v3BuiltInDhikr = listOf(
    V3Dhikr("istighfar", "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
        "Astaghfirullahal-'azim wa atubu ilayh",
        "I seek the forgiveness of Allah the Magnificent and repent to Him.",
        100, "Istighfar (Abu Dawud, Tirmidhi)"),
    V3Dhikr("subhanallah", "سُبْحَانَ اللَّهِ", "SubhanAllah",
        "Glory be to Allah.", 33, "After-salah adhkar (Muslim)"),
    V3Dhikr("alhamdulillah", "الْحَمْدُ لِلَّهِ", "Alhamdulillah",
        "All praise is for Allah.", 33, "After-salah adhkar (Muslim)"),
    V3Dhikr("allahuakbar", "اللَّهُ أَكْبَرُ", "Allahu akbar",
        "Allah is the Greatest.", 33, "After-salah adhkar (Muslim)"),
    V3Dhikr("tahlil", "لَا إِلَهَ إِلَّا اللَّهُ", "La ilaha illallah",
        "None worthy of worship but Allah.", 100, "Tahlil"),
    V3Dhikr("salawat", "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
        "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad",
        "O Allah, send blessings upon Muhammad and the family of Muhammad.",
        100, "Salawat"),
    V3Dhikr("hawqala", "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
        "La hawla wa la quwwata illa billah",
        "There is no might and no power except with Allah.",
        100, "Hawqala (Bukhari, Muslim)"),
    V3Dhikr("hasbunallah", "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
        "Hasbunallahu wa ni'mal-wakil",
        "Allah is sufficient for us, and He is the best Disposer of affairs.",
        100, "Quran 3:173")
)

/** Custom dhikr encoded "arabic|translit|target;…" in the choice map. */
private fun v3CustomDhikr(store: AppStore): List<V3Dhikr> =
    v3Str(store, "customDhikr").split(';').filter { it.isNotBlank() }
        .mapIndexed { i, entry ->
            val p = entry.split('|')
            V3Dhikr("custom-$i", p.getOrElse(0) { "" },
                p.getOrElse(1) { p.getOrElse(0) { "" } },
                p.getOrElse(1) { "" },
                (p.getOrNull(2)?.toIntOrNull() ?: 33).coerceAtLeast(1),
                "Your custom dhikr", isCustom = true)
        }

private fun v3Catalogue(store: AppStore): List<V3Dhikr> =
    v3BuiltInDhikr + v3CustomDhikr(store)

private fun v3Target(store: AppStore, dhikr: V3Dhikr): Int {
    val override = v3Int(store, "target:${dhikr.id}")
    return if (override > 0) override else dhikr.defaultTarget
}

private fun v3Count(store: AppStore, dhikr: V3Dhikr): Int =
    v3Int(store, "count:${dhikr.id}")

private fun v3TodayCount(store: AppStore): Int =
    v3Int(store, "today:${todayDayKey()}")

@Composable
fun GoldenMisbahaScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val haptics = LocalHapticFeedback.current
    var tick by remember { mutableIntStateOf(0) }
    var selectedId by remember {
        mutableStateOf(v3Str(store, "selectedDhikr", "istighfar"))
    }
    var query by remember { mutableStateOf("") }
    var showGoalComplete by remember { mutableStateOf(false) }
    var editingTarget by remember { mutableStateOf<V3Dhikr?>(null) }
    var targetDraft by remember { mutableIntStateOf(33) }
    var newArabic by remember { mutableStateOf("") }
    var newTranslit by remember { mutableStateOf("") }
    var newTarget by remember { mutableIntStateOf(33) }

    val catalogue = remember(tick, store.customAthkar.size) {
        v3Catalogue(store)
    }
    val selected = catalogue.firstOrNull { it.id == selectedId }
        ?: catalogue.first()
    val target = v3Target(store, selected)
    val count = v3Count(store, selected)
    val loops = if (target > 0) count / target else 0
    val inLoop = if (target > 0) count % target else 0
    val totalAll = catalogue.sumOf { v3Count(store, it) }
    val dailyGoal = v3Int(store, "dailyGoal", 300).coerceAtLeast(1)
    val todayCount = v3TodayCount(store)
    val goalMet = todayCount >= dailyGoal
    val tapAnywhere = store.flag("v3:tapAnywhere", true)
    val q = query.trim().lowercase()
    val filtered = if (q.isEmpty()) catalogue else catalogue.filter {
        it.transliteration.lowercase().contains(q) ||
            it.meaning.lowercase().contains(q) || it.arabic.contains(query)
    }

    fun tap() {
        v3SetInt(store, "count:${selected.id}", count + 1)
        v3SetInt(store, "today:${todayDayKey()}", todayCount + 1)
        if (selected.id == "istighfar") store.addIstighfar()
        else store.recordDhikrToday(1)
        store.setTasbih(store.tasbihCount + 1)
        if (store.flag("v3:vibration", true)) {
            haptics.performHapticFeedback(
                if (target > 0 && (count + 1) % target == 0)
                    HapticFeedbackType.LongPress
                else HapticFeedbackType.TextHandleMove)
        }
        tick++
        if (todayCount + 1 >= dailyGoal &&
            v3Str(store, "celebratedDay") != todayDayKey()) {
            store.setChoice("v3:celebratedDay", todayDayKey())
            showGoalComplete = true
        }
    }

    ScreenColumn {
        GoldenTitle("Misbaha")
        Text("Beads, loops and a gentle daily goal", color = t.muted)
        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            catalogue.forEach { dhikr ->
                OutlinePill(
                    dhikr.transliteration.substringBefore(' '),
                    selected = dhikr.id == selected.id
                ) {
                    selectedId = dhikr.id
                    store.setChoice("v3:selectedDhikr", dhikr.id)
                }
            }
        }
        WhiteCard(
            modifier = Modifier.semantics {
                contentDescription = "${selected.transliteration}, " +
                    "$inLoop of $target, $loops loops. Tap to count."
            },
            onClick = if (tapAnywhere) ({ tap() }) else null
        ) {
            Text(selected.arabic, color = t.text, fontSize = 30.sp,
                fontFamily = UthmanicHafsFamily, lineHeight = 48.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth())
            Text(selected.transliteration, color = t.primary,
                fontWeight = FontWeight.SemiBold,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth())
            Text(selected.meaning, color = t.muted, fontSize = 13.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth())
            // 33-bead ring, filled by loop progress.
            Box(Modifier.fillMaxWidth().height(224.dp),
                contentAlignment = Alignment.Center) {
                val beads = 33
                val filled = if (target > 0)
                    (inLoop.toFloat() / target * beads).roundToInt() else 0
                Canvas(Modifier.size(224.dp)
                    .clickable(role = Role.Button) {
                        if (!tapAnywhere) tap()
                    }
                    .semantics { contentDescription = "Beads, tap to count" }) {
                    val radius = size.minDimension / 2f - 14.dp.toPx()
                    for (i in 0 until beads) {
                        val angle = i.toFloat() / beads * 2f *
                            Math.PI.toFloat() - Math.PI.toFloat() / 2f
                        drawCircle(
                            color = if (i < filled) t.gold
                                else t.primary.copy(alpha = 0.16f),
                            radius = if (i == 0) 10.dp.toPx()
                                else 7.5.dp.toPx(),
                            center = Offset(
                                center.x + cos(angle) * radius,
                                center.y + sin(angle) * radius)
                        )
                    }
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("$inLoop", color = t.primary, fontSize = 52.sp,
                        fontWeight = FontWeight.Bold)
                    Text("of $target", color = t.muted)
                    if (loops > 0) Text(
                        "⟳ $loops ${if (loops == 1) "loop" else "loops"}",
                        color = t.goldText, fontWeight = FontWeight.Bold,
                        fontSize = 13.sp)
                }
            }
            Row(Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly) {
                listOf("$inLoop" to "of $target", "$loops" to "loops",
                    "$count" to "this dhikr", "$totalAll" to "total")
                    .forEach { (value, label) ->
                        Column(horizontalAlignment =
                            Alignment.CenterHorizontally) {
                            Text(value, color = t.text,
                                fontWeight = FontWeight.Bold)
                            Text(label, color = t.muted, fontSize = 11.sp)
                        }
                    }
            }
            Text(if (tapAnywhere) "Tap anywhere on this card to count"
                 else "Tap the beads to count",
                color = t.muted, fontSize = 12.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth())
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinePill("Undo", modifier = Modifier.weight(1f)) {
                    if (count > 0) {
                        v3SetInt(store, "count:${selected.id}", count - 1)
                        tick++
                    }
                }
                BrownPill("Count +", Modifier.weight(1f)) { tap() }
                OutlinePill("Reset", modifier = Modifier.weight(1f)) {
                    v3SetInt(store, "count:${selected.id}", 0)
                    tick++
                }
            }
            Text("Source: ${selected.source}", color = t.muted,
                fontSize = 11.sp)
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconDisc(if (goalMet) "♛" else "☆", tint = t.gold)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(if (goalMet) "Daily goal complete — MashaAllah"
                         else "Today's dhikr goal",
                        color = t.text, fontWeight = FontWeight.Bold)
                    LinearProgressIndicator(
                        progress = {
                            (todayCount.toFloat() / dailyGoal)
                                .coerceIn(0f, 1f)
                        },
                        color = t.primary, trackColor = t.border,
                        modifier = Modifier.fillMaxWidth().height(6.dp)
                            .clip(RoundedCornerShape(50)))
                    Text("$todayCount of $dailyGoal today · " +
                        "lifetime istighfar ${store.istighfarLifetime}",
                        color = t.muted, fontSize = 13.sp)
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    TextButton(onClick = {
                        v3SetInt(store, "dailyGoal", dailyGoal + 33)
                        tick++
                    }) { Text("+33") }
                    TextButton(onClick = {
                        v3SetInt(store, "dailyGoal",
                            (dailyGoal - 33).coerceAtLeast(33))
                        tick++
                    }) { Text("−33") }
                }
            }
        }
        GoldenSection("Dhikr", "${filtered.size} shown")
        OutlinedTextField(query, { query = it },
            label = { Text("Search dhikr or meaning") },
            modifier = Modifier.fillMaxWidth(), singleLine = true)
        filtered.forEach { dhikr ->
            WhiteCard(onClick = {
                selectedId = dhikr.id
                store.setChoice("v3:selectedDhikr", dhikr.id)
            }) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(dhikr.transliteration, color = t.text,
                            fontWeight = FontWeight.SemiBold)
                        Text("${v3Count(store, dhikr)} counted · target " +
                            "${v3Target(store, dhikr)}" +
                            if (dhikr.isCustom) " · custom" else "",
                            color = t.muted, fontSize = 13.sp)
                    }
                    if (dhikr.id == selected.id)
                        Text("✓", color = t.primary,
                            fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    TextButton(onClick = {
                        targetDraft = v3Target(store, dhikr)
                        editingTarget = dhikr
                    }) { Text("Edit target") }
                }
            }
        }
        if (filtered.isEmpty())
            Text("No dhikr matches “$query”.", color = t.muted)
        GoldenSection("Add your own dhikr")
        WhiteCard {
            OutlinedTextField(newArabic, { newArabic = it },
                label = { Text("Arabic text") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            OutlinedTextField(newTranslit, { newTranslit = it },
                label = { Text("Transliteration / meaning") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Target: $newTarget", color = t.text,
                    modifier = Modifier.weight(1f))
                TextButton(onClick = {
                    newTarget = (newTarget - 1).coerceAtLeast(1)
                }) { Text("−") }
                TextButton(onClick = { newTarget += 1 }) { Text("+") }
            }
            BrownPill("Add custom dhikr", Modifier.fillMaxWidth()) {
                val arabic = newArabic.trim()
                if (arabic.isNotEmpty()) {
                    val entry = "$arabic|${newTranslit.trim()
                        .ifBlank { arabic }}|$newTarget"
                    val existing = v3Str(store, "customDhikr")
                    store.setChoice("v3:customDhikr",
                        if (existing.isBlank()) entry
                        else "$existing;$entry")
                    store.addCustomAthkar(arabic)
                    selectedId = "custom-${v3CustomDhikr(store).size - 1}"
                    newArabic = ""; newTranslit = ""
                    tick++
                }
            }
        }
        GoldenSection("Remind me after prayers")
        listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha").forEach { prayer ->
            ToggleRow("After $prayer", "Gentle nudge to count after salah",
                store.flag("v3:remind:$prayer")) { on ->
                store.setFlag("v3:remind:$prayer", on)
                tick++
            }
        }
        Text("Reminder preferences are saved on this device and follow " +
            "your Alerts notification settings.", color = t.muted,
            fontSize = 12.sp)
        GoldenRow("⚙", "Misbaha settings",
            "General, counter, sound and your data") {
            nav.go("misbahaSettings")
        }
        GoldenRow("♛", "Dhikr competition",
            "Simulated sample boards — no real people") {
            nav.go("competition")
        }
    }

    if (showGoalComplete) {
        AlertDialog(
            onDismissRequest = { showGoalComplete = false },
            title = { Text("MashaAllah! ♛") },
            text = {
                Column {
                    Text("You reached today's dhikr goal of $dailyGoal. " +
                        "May Allah accept it and keep your heart in " +
                        "remembrance.")
                    Spacer(Modifier.height(12.dp))
                    V3Confetti(Modifier.fillMaxWidth().height(90.dp))
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    shareText(context,
                        "MashaAllah — I completed today's dhikr goal " +
                            "in Quran Tayiba. May Allah accept it " +
                            "from us all.", "Share the good news")
                }) { Text("Share") }
            },
            dismissButton = {
                TextButton(onClick = { showGoalComplete = false }) {
                    Text("Continue counting")
                }
            }
        )
    }
    editingTarget?.let { dhikr ->
        AlertDialog(
            onDismissRequest = { editingTarget = null },
            title = { Text("Edit target") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(dhikr.arabic, fontFamily = UthmanicHafsFamily,
                        fontSize = 24.sp, color = t.text)
                    Text(dhikr.transliteration, color = t.text,
                        fontWeight = FontWeight.Bold)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("Target per loop: $targetDraft",
                            color = t.text, modifier = Modifier.weight(1f))
                        TextButton(onClick = {
                            targetDraft = (targetDraft - 1).coerceAtLeast(1)
                        }) { Text("−") }
                        TextButton(onClick = { targetDraft += 1 }) {
                            Text("+")
                        }
                    }
                    ChipRow(listOf("33", "99", "100", "500", "1000"),
                        targetDraft.toString()) {
                        targetDraft = it.toInt()
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    v3SetInt(store, "target:${dhikr.id}", targetDraft)
                    editingTarget = null
                    tick++
                }) { Text("Save target") }
            },
            dismissButton = {
                TextButton(onClick = { editingTarget = null }) {
                    Text("Cancel")
                }
            }
        )
    }
}

@Composable
fun GoldenMisbahaSettingsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var tick by remember { mutableIntStateOf(0) }
    var confirmDelete by remember { mutableStateOf(false) }
    var deleted by remember { mutableStateOf(false) }
    var volume by remember {
        mutableFloatStateOf(
            store.choice("v3:soundVolume").toFloatOrNull() ?: 0.5f)
    }
    val dailyGoal = v3Int(store, "dailyGoal", 300).coerceAtLeast(1)

    fun toggle(key: String, default: Boolean): Pair<Boolean, (Boolean) -> Unit> =
        store.flag(key, default) to { on: Boolean ->
            store.setFlag(key, on); tick++
        }

    ScreenColumn {
        GoldenTitle("Misbaha settings")
        Text("General, counter, sound and your data", color = t.muted)
        GoldenSection("General")
        toggle("v3:tapAnywhere", true).let { (v, set) ->
            ToggleRow("Tap anywhere to count",
                "Whole counter card counts, not just the beads", v, set)
        }
        toggle("v3:vibration", true).let { (v, set) ->
            ToggleRow("Vibration on tap", "Stronger pulse at each loop",
                v, set)
        }
        toggle("v3:showTotal", true).let { (v, set) ->
            ToggleRow("Show total across dhikr", "", v, set)
        }
        toggle("v3:keepAwake", false).let { (v, set) ->
            ToggleRow("Keep screen awake while counting", "", v, set)
        }
        GoldenSection("Counter")
        toggle("v3:resetOnTarget", false).let { (v, set) ->
            ToggleRow("Restart loop display at target",
                "Loops and totals always keep counting", v, set)
        }
        toggle("v3:autoAdvance", false).let { (v, set) ->
            ToggleRow("Move to next dhikr at target", "", v, set)
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Daily goal: $dailyGoal", color = t.text,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.weight(1f))
                TextButton(onClick = {
                    v3SetInt(store, "dailyGoal",
                        (dailyGoal - 33).coerceAtLeast(33)); tick++
                }) { Text("−33") }
                TextButton(onClick = {
                    v3SetInt(store, "dailyGoal", dailyGoal + 33); tick++
                }) { Text("+33") }
            }
        }
        GoldenSection("Sound")
        toggle("v3:clickSound", false).let { (v, set) ->
            ToggleRow("Soft click on tap", "", v, set)
        }
        toggle("v3:completionChime", true).let { (v, set) ->
            ToggleRow("Chime when a loop completes", "", v, set)
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Volume", color = t.text)
                Slider(volume, { value ->
                    volume = value
                    store.setChoice("v3:soundVolume", value.toString())
                }, valueRange = 0f..1f, modifier = Modifier.weight(1f))
                Text("${(volume * 100).roundToInt()}%", color = t.muted)
            }
            Text("Sound preferences are saved on this device; vibration " +
                "works today, click/chime audio uses original " +
                "recordings when bundled.", color = t.muted,
                fontSize = 12.sp)
        }
        GoldenSection("Your data")
        WhiteCard {
            BrownPill("Export my Misbaha data", Modifier.fillMaxWidth()) {
                val rows = v3Catalogue(store).joinToString("\n") { dhikr ->
                    "${dhikr.transliteration}: ${v3Count(store, dhikr)} " +
                        "(target ${v3Target(store, dhikr)})"
                }
                shareText(context,
                    "Quran Tayiba — Misbaha export\n$rows\n" +
                        "Lifetime istighfar: ${store.istighfarLifetime}\n" +
                        "Daily goal: $dailyGoal",
                    "Export Misbaha data")
            }
            OutlinePill("Delete Misbaha data",
                modifier = Modifier.fillMaxWidth()) {
                confirmDelete = true
            }
            if (deleted) Text(
                "Misbaha counts, targets and reminders were deleted " +
                    "from this device.", color = t.muted, fontSize = 13.sp)
            Text("Export shares a plain-text summary. Delete clears " +
                "Misbaha counts, custom targets, goals and reminders " +
                "on this device only.", color = t.muted, fontSize = 12.sp)
        }
    }
    if (confirmDelete) {
        AlertDialog(
            onDismissRequest = { confirmDelete = false },
            title = { Text("Delete all Misbaha data?") },
            text = { Text("Counts, targets, goals and reminders on " +
                "this device will be cleared.") },
            confirmButton = {
                TextButton(onClick = {
                    v3Catalogue(store).forEach { dhikr ->
                        store.removeChoice("v3:count:${dhikr.id}")
                        store.removeChoice("v3:target:${dhikr.id}")
                    }
                    store.removeChoice("v3:customDhikr")
                    store.removeChoice("v3:dailyGoal")
                    store.removeChoice("v3:celebratedDay")
                    listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha")
                        .forEach { store.setFlag("v3:remind:$it", false) }
                    confirmDelete = false
                    deleted = true
                    tick++
                }) { Text("Delete") }
            },
            dismissButton = {
                TextButton(onClick = { confirmDelete = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}

private data class V3CompEntry(val name: String, val count: Int,
                               val isYou: Boolean)

private data class V3YearRow(val year: Int, val owed: Int,
                             val made: Int) {
    val remaining: Int get() = (owed - made).coerceAtLeast(0)
}

// ---------------------------------------------------------------- Competition

/**
 * Friendly dhikr competition boards. No server, no other real
 * participant: deterministic sample data, labelled SIMULATED, with
 * placeholder names — never invented real people. Your row is your
 * real on-device count.
 */
@Composable
fun GoldenCompetitionScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var scope by remember { mutableStateOf("Individuals") }
    var period by remember { mutableStateOf("Today") }
    var displayName by remember {
        mutableStateOf(v3Str(store, "displayName", "You"))
    }
    var editingName by remember { mutableStateOf(false) }
    var nameDraft by remember { mutableStateOf("") }

    val periodFactor = when (period) {
        "Week" -> 6; "Month" -> 24; "All time" -> 140; else -> 1
    }
    val yourCount = when (period) {
        "Week" -> (0 until 7).sumOf { store.dhikrOn(dayKeyOffset(it)) }
        "Month" -> (0 until 30).sumOf { store.dhikrOn(dayKeyOffset(it)) }
        "All time" -> v3Catalogue(store).sumOf { v3Count(store, it) }
        else -> v3TodayCount(store)
    }
    val base = when (scope) {
        "Cities" -> listOf(
            "Sample city — Dubai" to 48200,
            "Sample city — Abu Dhabi" to 41750,
            "Sample city — Sharjah" to 36900,
            "Sample city — Riyadh" to 33400,
            "Sample city — Cairo" to 29850,
            "Sample city — Kuala Lumpur" to 25100,
            "Sample city — Istanbul" to 21900,
            "Sample city — London" to 18450)
        "Countries" -> listOf(
            "Sample country — UAE" to 128400,
            "Sample country — Saudi Arabia" to 112900,
            "Sample country — Egypt" to 96750,
            "Sample country — Indonesia" to 84300,
            "Sample country — Malaysia" to 72150,
            "Sample country — Türkiye" to 64800,
            "Sample country — Pakistan" to 55900,
            "Sample country — United Kingdom" to 41250)
        else -> listOf(
            "Sample participant A" to 1250, "Sample participant B" to 1080,
            "Sample participant C" to 940, "Sample participant D" to 815,
            "Sample participant E" to 690, "Sample participant F" to 540,
            "Sample participant G" to 420, "Sample participant H" to 310)
    }
    val entries = (base.map { (name, count) ->
        V3CompEntry(name,
            if (scope == "Individuals")
                count * periodFactor / if (period == "Today") 4 else 1
            else count * periodFactor / 4,
            isYou = false)
    } + V3CompEntry(displayName.ifBlank { "You" }, yourCount, isYou = true))
        .sortedByDescending { it.count }
    val yourRank = entries.indexOfFirst { it.isYou } + 1

    ScreenColumn {
        GoldenTitle("Dhikr competition")
        Text("Encouragement, never showing off", color = t.muted)
        WhiteCard {
            Row {
                Text("⚠", color = t.goldText, fontSize = 18.sp)
                Spacer(Modifier.width(10.dp))
                Text("SIMULATED — sample boards for preview only. No " +
                    "real people, cities or countries are ranked here; " +
                    "only your own row is real, from this device.",
                    color = t.text, fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp)
            }
        }
        ChipRow(listOf("Individuals", "Cities", "Countries"), scope) {
            scope = it
        }
        ChipRow(listOf("Today", "Week", "Month", "All time"), period) {
            period = it
        }
        // Podium: 2nd, 1st, 3rd.
        WhiteCard {
            Row(Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.Bottom) {
                listOf(1 to 64, 0 to 92, 2 to 48).forEach { (index, height) ->
                    val entry = entries.getOrNull(index)
                    Column(Modifier.weight(1f),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        if (entry != null) {
                            Text(if (index == 0) "♛" else "✿",
                                color = if (index == 0) t.gold else t.primary,
                                fontSize = if (index == 0) 28.sp else 22.sp)
                            Text(entry.name, color = t.text,
                                fontWeight = FontWeight.Bold, fontSize = 12.sp,
                                textAlign = TextAlign.Center, maxLines = 2)
                            Text("${entry.count}", color = t.muted,
                                fontSize = 12.sp)
                            Box(Modifier.fillMaxWidth().height(height.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(
                                    if (index == 0)
                                        t.gold.copy(alpha = 0.35f)
                                    else t.primary.copy(alpha = 0.14f)),
                                contentAlignment = Alignment.Center) {
                                Text("${index + 1}", color = t.primary,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 22.sp)
                            }
                        }
                    }
                }
            }
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconDisc("☺")
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(displayName.ifBlank { "You" }, color = t.text,
                        fontWeight = FontWeight.Bold)
                    Text("Your rank #$yourRank of ${entries.size} · " +
                        "$yourCount counted (${period.lowercase()})",
                        color = t.muted, fontSize = 13.sp)
                }
                TextButton(onClick = {
                    nameDraft = displayName
                    editingName = true
                }) { Text("Edit name") }
            }
        }
        GoldenSection("$scope · $period")
        entries.forEachIndexed { i, entry ->
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("#${i + 1}",
                        color = if (i < 3) t.goldText else t.muted,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.width(44.dp))
                    Text(entry.name, color = t.text,
                        fontWeight = if (entry.isYou) FontWeight.Bold
                            else FontWeight.Normal,
                        modifier = Modifier.weight(1f))
                    if (entry.isYou) BadgePill("You")
                    Spacer(Modifier.width(8.dp))
                    Text("${entry.count}", color = t.primary,
                        fontWeight = FontWeight.SemiBold)
                }
            }
        }
        Text("Counts are a companion, never a score before Allah. If " +
            "competing ever distracts from sincerity, the Misbaha " +
            "alone is enough.", color = t.muted, fontSize = 12.sp)
    }
    if (editingName) {
        AlertDialog(
            onDismissRequest = { editingName = false },
            title = { Text("Edit name") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(nameDraft, { nameDraft = it },
                        label = { Text("Display name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth())
                    Text("Shown only on this device while boards are " +
                        "simulated.", color = t.muted, fontSize = 12.sp)
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    displayName = nameDraft.trim()
                    store.setChoice("v3:displayName", displayName)
                    editingName = false
                }) { Text("Save name") }
            },
            dismissButton = {
                TextButton(onClick = { editingName = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}

// ---------------------------------------------------------------- Progress

private data class V3BadgeCategory(
    val name: String, val unit: String, val icon: String,
    val steps: List<Int>
)

/** 5 categories x 15 tiers = 75 badges from real on-device records. */
private val v3BadgeCategories = listOf(
    V3BadgeCategory("Reading", "distinct pages", "▤",
        listOf(1, 5, 10, 20, 30, 50, 75, 100, 150, 200, 300, 400, 500,
            580, 604)),
    V3BadgeCategory("Dhikr", "counted adhkar", "◉",
        listOf(33, 100, 300, 500, 1000, 2500, 5000, 10000, 20000, 35000,
            50000, 75000, 100000, 150000, 250000)),
    V3BadgeCategory("Prayer", "prayers recorded", "◷",
        listOf(1, 5, 10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 750,
            1000, 1500)),
    V3BadgeCategory("Fasting", "fasts recorded", "☾",
        listOf(1, 2, 3, 5, 7, 10, 14, 20, 30, 40, 50, 60, 90, 120, 180)),
    V3BadgeCategory("Learning", "lessons completed", "✿",
        listOf(1, 2, 3, 5, 7, 10, 13, 17, 20, 24, 27, 30, 34, 38, 42))
)

@Composable
fun GoldenProgress3Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var badgeCategory by remember { mutableStateOf("All") }
    var tick by remember { mutableIntStateOf(0) }

    val distinctPages = store.readingLog.values.flatten().toSet().size
    val dhikrTotal = v3Catalogue(store).sumOf { v3Count(store, it) } +
        store.istighfarLifetime
    val prayersRecorded = store.prayedToday.size +
        v3Int(store, "prayersRecordedTotal")
    val lessonsCompleted = (0 until 17).count {
        store.flag("qaidaDone_$it")
    } + (1..10).count { store.flag("v3:kidsDone:$it") }
    fun valueFor(category: String): Int = when (category) {
        "Reading" -> distinctPages
        "Dhikr" -> dhikrTotal
        "Prayer" -> prayersRecorded
        "Fasting" -> store.fastingDays + store.ramadanFastDays.size
        else -> lessonsCompleted
    }
    val earnedCount = v3BadgeCategories.sumOf { category ->
        category.steps.count { valueFor(category.name) >= it }
    }
    val points = distinctPages + dhikrTotal / 10
    val levels = listOf("Beginning" to 0, "Growing" to 25,
        "Steady" to 100, "Rooted" to 300, "Flourishing" to 700,
        "Radiant" to 1500)
    val levelIndex = levels.indexOfLast { points >= it.second }
        .coerceAtLeast(0)
    val levelProgress = if (levelIndex + 1 < levels.size) {
        val from = levels[levelIndex].second
        val to = levels[levelIndex + 1].second
        ((points - from).toFloat() / (to - from).coerceAtLeast(1))
            .coerceIn(0f, 1f)
    } else 1f
    val todayKey = todayDayKey()
    val wirdDone = store.wirdDoneDate ==
        "${java.util.Calendar.getInstance().get(java.util.Calendar.YEAR)}-" +
            java.util.Calendar.getInstance()
                .get(java.util.Calendar.DAY_OF_YEAR)
    val topDhikr = v3Catalogue(store)
        .map { it to v3Count(store, it) }
        .filter { it.second > 0 }
        .sortedByDescending { it.second }

    ScreenColumn {
        GoldenTitle("Progress")
        Text("Levels, badges and quiet statistics", color = t.muted)
        WhiteCard {
            Text("❧ Level · ${levels[levelIndex].first}", color = t.primary,
                fontWeight = FontWeight.Bold, fontSize = 19.sp)
            LinearProgressIndicator(progress = { levelProgress },
                color = t.primary, trackColor = t.border,
                modifier = Modifier.fillMaxWidth().height(6.dp)
                    .clip(RoundedCornerShape(50)))
            Text("$points points from $distinctPages distinct pages " +
                "read and $dhikrTotal counted adhkar (a point per " +
                "page, a point per 10 adhkar). $earnedCount of 75 " +
                "badges earned.", color = t.muted, fontSize = 13.sp)
            Row(Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly) {
                levels.forEachIndexed { i, level ->
                    Column(horizontalAlignment =
                        Alignment.CenterHorizontally) {
                        Text(if (i <= levelIndex) "✓" else "○",
                            color = if (i <= levelIndex) t.primary
                                else t.muted, fontWeight = FontWeight.Bold)
                        Text(level.first, color = t.muted, fontSize = 10.sp,
                            maxLines = 1)
                    }
                }
            }
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("▤ Today's wird", color = t.text,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.weight(1f))
                Text(if (wirdDone) "Complete ✓"
                     else "Page ${store.khatmahPage} of 604",
                    color = t.primary, fontWeight = FontWeight.Bold)
            }
            LinearProgressIndicator(
                progress = { store.khatmahPage / 604f },
                color = t.primary, trackColor = t.border,
                modifier = Modifier.fillMaxWidth().height(6.dp)
                    .clip(RoundedCornerShape(50)))
            Text("${store.khatmahDays}-day khatmah plan · " +
                "${(store.khatmahPage * 100) / 604}% of the Mushaf",
                color = t.muted, fontSize = 13.sp)
            OutlinePill("Open Khatmah", modifier = Modifier.fillMaxWidth()) {
                nav.go("khatmah")
            }
        }
        GoldenSection("Statistics · last 7 days")
        WhiteCard {
            val labels = (6 downTo 0).map { offset ->
                val cal = java.util.Calendar.getInstance()
                cal.add(java.util.Calendar.DAY_OF_YEAR, -offset)
                listOf("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")[
                    cal.get(java.util.Calendar.DAY_OF_WEEK) - 1]
            }
            val values = (6 downTo 0).map { store.dhikrOn(dayKeyOffset(it)) }
            WeeklyBars(labels, values,
                "Counted adhkar/dhikr per day · " +
                    "${(0 until 7).sumOf {
                        store.readingLog[dayKeyOffset(it)]?.size ?: 0
                    }} pages read this week. Private, on-device only.")
        }
        GoldenSection("Top dhikr & recent reading")
        WhiteCard {
            if (topDhikr.isEmpty()) {
                Text("Count some dhikr in the Misbaha and your " +
                    "most-loved phrases appear here.", color = t.muted,
                    fontSize = 13.sp)
            } else {
                topDhikr.take(5).forEachIndexed { i, (dhikr, count) ->
                    Row {
                        Text("${i + 1}. ${dhikr.transliteration}",
                            color = t.text, maxLines = 1,
                            modifier = Modifier.weight(1f))
                        Text("$count", color = t.primary,
                            fontWeight = FontWeight.Bold)
                    }
                }
            }
            val recent = store.recentHistory.take(3)
            if (recent.isEmpty()) {
                Text("Recently read: nothing yet — open any surah " +
                    "and your place appears here.", color = t.muted,
                    fontSize = 13.sp)
            } else {
                recent.forEach { entry ->
                    val p = entry.split('|')
                    Text("▤ Surah ${p.getOrElse(0) { "?" }} · page " +
                        p.getOrElse(2) { "?" }, color = t.text)
                }
            }
        }
        GoldenSection("Badges", "$earnedCount of 75 earned")
        ChipRow(listOf("All") + v3BadgeCategories.map { it.name },
            badgeCategory) { badgeCategory = it }
        val shown = v3BadgeCategories.filter {
            badgeCategory == "All" || it.name == badgeCategory
        }
        shown.forEach { category ->
            val value = valueFor(category.name)
            category.steps.chunked(3).forEach { rowSteps ->
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    rowSteps.forEach { threshold ->
                        val tier = category.steps.indexOf(threshold) + 1
                        val earned = value >= threshold
                        Box(Modifier.weight(1f)) {
                            WhiteCard(
                                modifier = Modifier.alpha(
                                    if (earned) 1f else 0.72f)
                            ) {
                                Column(
                                    horizontalAlignment =
                                        Alignment.CenterHorizontally,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(if (earned) "✿" else "⚿",
                                        color = if (earned) t.gold
                                            else t.muted, fontSize = 22.sp)
                                    Text("${category.name} $tier",
                                        color = t.text,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 12.sp,
                                        textAlign = TextAlign.Center)
                                    Text("$threshold ${category.unit}",
                                        color = t.muted, fontSize = 11.sp,
                                        textAlign = TextAlign.Center)
                                    Text(if (earned) "Earned ✓"
                                         else "$value/$threshold",
                                        color = if (earned) t.primary
                                            else t.muted, fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold)
                                }
                            }
                        }
                    }
                    repeat(3 - rowSteps.size) {
                        Spacer(Modifier.weight(1f))
                    }
                }
            }
        }
        Text("Badges describe your own record on this device. They " +
            "never go down and are never shared unless you choose.",
            color = t.muted, fontSize = 12.sp)
        GoldenSection("My custom tasbehas")
        val customs = v3CustomDhikr(store)
        if (customs.isEmpty()) {
            WhiteCard {
                Text("None yet — add your own dhikr in the Misbaha " +
                    "and it appears here.", color = t.muted,
                    fontSize = 13.sp)
            }
        } else {
            customs.forEach { dhikr ->
                GoldenRow("◉", dhikr.transliteration,
                    "Target ${v3Target(store, dhikr)} · " +
                        "${v3Count(store, dhikr)} counted") {
                    nav.go("tasbih")
                }
            }
        }
        GoldenRow("＋", "Open Misbaha", "Count or add a custom tasbeha") {
            nav.go("tasbih")
        }
    }
}

// ---------------------------------------------------------------- Tools explore

@Composable
fun GoldenToolsExploreScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val tiles = listOf(
        Triple("◉", "Misbaha", "tasbih") to "Beads, loops, daily goal",
        Triple("♛", "Competition", "competition") to
            "Simulated sample boards",
        Triple("✿", "Progress & badges", "progress3") to
            "Levels, 75 badges, statistics",
        Triple("☾", "Islamic calendar", "hijri") to
            "Events, white days, Eid",
        Triple("✦", "99 Names", "names") to "Expand and share each Name",
        Triple("✋", "Zakat", "zakat") to "Simple & advanced, karat, nisab",
        Triple("☾", "Ramadan make-up", "ramadanMakeup") to
            "Owed and made-up fasts by year",
        Triple("ا", "Qaida", "qaida") to "17 lessons to reading Arabic",
        Triple("★", "Quran Kids", "kids") to "10 worlds, XP, parents area",
        Triple("⚙", "Misbaha settings", "misbahaSettings") to
            "General, counter, sound, data",
        Triple("☀", "Athkar", "athkar") to "Morning, evening, sleep & Hisn",
        Triple("▤", "Khatmah", "khatmah") to "Your wird, day by day",
        Triple("⌖", "Qibla & mosques", "qibla") to
            "Compass and nearby mosques",
        Triple("☾", "Ramadan", "ramadan") to "Countdown and preparation"
    )
    ScreenColumn {
        GoldenTitle("Explore tools")
        Text("Every companion in one place", color = t.muted)
        tiles.chunked(2).forEach { rowTiles ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                rowTiles.forEach { (tile, subtitle) ->
                    Box(Modifier.weight(1f)) {
                        WhiteCard(onClick = { nav.go(tile.third) }) {
                            IconDisc(tile.first)
                            Text(tile.second, color = t.text,
                                fontWeight = FontWeight.Bold)
                            Text(subtitle, color = t.muted, fontSize = 13.sp)
                        }
                    }
                }
                if (rowTiles.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

// ---------------------------------------------------------------- Calendar

private val v3HijriMonths = listOf(
    "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
    "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban",
    "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah"
)

private data class V3Event(val month: Int, val day: Int, val name: String,
                           val note: String)

private val v3Events = listOf(
    V3Event(1, 1, "Islamic New Year", "1 Muharram"),
    V3Event(1, 10, "Day of 'Ashura", "Fast recommended"),
    V3Event(7, 27, "Isra & Mi'raj", "27 Rajab — observance varies"),
    V3Event(8, 15, "Mid-Sha'ban", "15 Sha'ban — observance varies"),
    V3Event(9, 1, "Ramadan begins", "Fasting begins, by moon sighting"),
    V3Event(9, 21, "Last ten nights begin",
        "Laylat al-Qadr is sought in the odd nights"),
    V3Event(10, 1, "Eid al-Fitr", "1 Shawwal"),
    V3Event(12, 9, "Day of 'Arafah",
        "Fast recommended for non-pilgrims"),
    V3Event(12, 10, "Eid al-Adha", "10 Dhul-Hijjah")
)

@Composable
fun GoldenIslamicCalendarScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var monthOffset by remember { mutableIntStateOf(0) }
    var tick by remember { mutableIntStateOf(0) }

    val today = LocalDate.now()
    val todayHijri = HijrahDate.from(today)
    val shownHijri = remember(monthOffset) {
        val first = HijrahChronology.INSTANCE.date(
            todayHijri.get(java.time.temporal.ChronoField.YEAR),
            todayHijri.get(java.time.temporal.ChronoField.MONTH_OF_YEAR),
            1)
        first.plus(monthOffset.toLong(),
            java.time.temporal.ChronoUnit.MONTHS)
    }
    val shownYear = shownHijri.get(java.time.temporal.ChronoField.YEAR)
    val shownMonth =
        shownHijri.get(java.time.temporal.ChronoField.MONTH_OF_YEAR)
    val daysInMonth = shownHijri.lengthOfMonth()
    val firstGregorian = LocalDate.from(shownHijri)
    // DayOfWeek: Monday=1 … Sunday=7; grid starts Sunday.
    val blanks = firstGregorian.dayOfWeek.value % 7
    val gregorianFmt = DateTimeFormatter.ofPattern("EEE d MMM yyyy",
        Locale.ENGLISH)

    fun nextOccurrence(month: Int, day: Int): LocalDate? {
        for (offset in 0 until 400) {
            val date = today.plusDays(offset.toLong())
            val hijri = HijrahDate.from(date)
            if (hijri.get(java.time.temporal.ChronoField.MONTH_OF_YEAR)
                    == month &&
                hijri.get(java.time.temporal.ChronoField.DAY_OF_MONTH)
                    == day) return date
        }
        return null
    }
    fun nextWhiteDay(): LocalDate? {
        for (offset in 0 until 40) {
            val date = today.plusDays(offset.toLong())
            val day = HijrahDate.from(date)
                .get(java.time.temporal.ChronoField.DAY_OF_MONTH)
            if (day in 13..15) return date
        }
        return null
    }
    fun daysUntil(date: LocalDate?): Long? =
        date?.let { java.time.temporal.ChronoUnit.DAYS.between(today, it) }

    @Composable
    fun remindSwitch(key: String, label: String) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Switch(
                checked = store.flag(key),
                onCheckedChange = { on ->
                    store.setFlag(key, on); tick++
                },
                colors = SwitchDefaults.colors(
                    checkedThumbColor = Color.White,
                    checkedTrackColor = t.primary,
                    uncheckedTrackColor = t.border),
                modifier = Modifier.semantics {
                    contentDescription = label
                })
            Text("Remind", color = t.muted, fontSize = 11.sp)
        }
    }

    @Composable
    fun countdownCard(title: String, icon: String, date: LocalDate?,
                      remindKey: String) {
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconDisc(icon)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(title, color = t.text, fontWeight = FontWeight.Bold)
                    Text((date?.format(gregorianFmt) ?: "—") +
                        (daysUntil(date)?.let { " · in $it days" } ?: ""),
                        color = t.muted, fontSize = 13.sp)
                }
                remindSwitch(remindKey, "Remind me about $title")
            }
        }
    }

    ScreenColumn {
        GoldenTitle("Islamic calendar")
        Text("Hijri dates, blessed days and reminders", color = t.muted)
        WhiteCard {
            Text("${todayHijri.get(
                java.time.temporal.ChronoField.DAY_OF_MONTH)} " +
                "${v3HijriMonths[todayHijri.get(
                    java.time.temporal.ChronoField.MONTH_OF_YEAR) - 1]} " +
                "${todayHijri.get(
                    java.time.temporal.ChronoField.YEAR)} AH",
                color = t.text, fontWeight = FontWeight.Bold,
                fontSize = 19.sp)
            Text(today.format(gregorianFmt) +
                " · Umm al-Qura calendar; local moon sighting may " +
                "differ by a day.", color = t.muted, fontSize = 13.sp)
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = { monthOffset-- }) { Text("‹ Prev") }
            Text("${v3HijriMonths[shownMonth - 1]} $shownYear AH",
                color = t.text, fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center,
                modifier = Modifier.weight(1f))
            TextButton(onClick = { monthOffset++ }) { Text("Next ›") }
        }
        WhiteCard {
            Row(Modifier.fillMaxWidth()) {
                listOf("Su", "Mo", "Tu", "We", "Th", "Fr", "Sa")
                    .forEach { label ->
                        Text(label, color = t.muted, fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.weight(1f))
                    }
            }
            val cells: List<Int?> = List(blanks) { null } +
                (1..daysInMonth).toList()
            cells.chunked(7).forEach { rowCells ->
                Row(Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    rowCells.forEach { day ->
                        Box(Modifier.weight(1f).height(42.dp),
                            contentAlignment = Alignment.Center) {
                            if (day != null) {
                                val isToday = day == todayHijri.get(
                                    java.time.temporal.ChronoField
                                        .DAY_OF_MONTH) &&
                                    shownMonth == todayHijri.get(
                                        java.time.temporal.ChronoField
                                            .MONTH_OF_YEAR) &&
                                    shownYear == todayHijri.get(
                                        java.time.temporal.ChronoField.YEAR)
                                val isWhite = day in 13..15
                                val hasEvent = v3Events.any {
                                    it.month == shownMonth && it.day == day
                                }
                                Column(
                                    horizontalAlignment =
                                        Alignment.CenterHorizontally,
                                    modifier = Modifier.fillMaxSize()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(
                                            if (isToday) t.primary
                                            else Color.Transparent)
                                        .semantics {
                                            contentDescription =
                                                "$day ${v3HijriMonths[
                                                    shownMonth - 1]}" +
                                                if (isToday) ", today"
                                                else "" +
                                                if (isWhite)
                                                    ", white day" else "" +
                                                if (hasEvent)
                                                    ", Islamic event"
                                                else ""
                                        }
                                ) {
                                    Text("$day",
                                        color = if (isToday) t.onPrimary
                                            else t.text,
                                        fontWeight = if (isToday)
                                            FontWeight.Bold
                                            else FontWeight.Normal)
                                    Box(Modifier.size(5.dp)
                                        .clip(CircleShape)
                                        .background(when {
                                            hasEvent -> t.gold
                                            isWhite -> t.primary
                                                .copy(alpha = 0.5f)
                                            else -> Color.Transparent
                                        }))
                                }
                            }
                        }
                    }
                    repeat(7 - rowCells.size) {
                        Spacer(Modifier.weight(1f))
                    }
                }
            }
            Text("Gold dot: Islamic event · pale dot: white day " +
                "(13–15, fasting recommended).", color = t.muted,
                fontSize = 12.sp)
        }
        countdownCard("Ramadan", "☾", nextOccurrence(9, 1), "v3:cal:ramadan")
        countdownCard("Eid al-Fitr", "✦", nextOccurrence(10, 1),
            "v3:cal:eidFitr")
        countdownCard("Eid al-Adha", "✦", nextOccurrence(12, 10),
            "v3:cal:eidAdha")
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconDisc("☾", tint = t.gold)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text("White days (Ayyam al-Bid)", color = t.text,
                        fontWeight = FontWeight.Bold)
                    val next = nextWhiteDay()
                    Text("13–15 of each Hijri month. Next: " +
                        (next?.format(gregorianFmt) ?: "—") +
                        (daysUntil(next)?.let { " · in $it days" } ?: ""),
                        color = t.muted, fontSize = 13.sp)
                }
                remindSwitch("v3:cal:whiteDays",
                    "Remind me about white days")
            }
        }
        GoldenSection("Islamic events")
        v3Events.forEach { event ->
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(event.name, color = t.text,
                            fontWeight = FontWeight.SemiBold)
                        val date = nextOccurrence(event.month, event.day)
                        Text("${event.note} · " +
                            (date?.format(gregorianFmt) ?: "—") +
                            (daysUntil(date)?.let { " · in ${it}d" } ?: ""),
                            color = t.muted, fontSize = 12.sp)
                    }
                    remindSwitch(
                        "v3:cal:event:${event.month}-${event.day}",
                        "Remind me about ${event.name}")
                }
            }
        }
        Text("Reminder preferences are saved on this device and " +
            "follow your Alerts settings. Observance notes respect " +
            "differing scholarly views.", color = t.muted,
            fontSize = 12.sp)
    }
}

// ---------------------------------------------------------------- 99 Names

@Composable
fun GoldenNames99Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var query by remember { mutableStateOf("") }
    var expanded by remember { mutableIntStateOf(-1) }
    val q = query.trim().lowercase()
    val results = TayibaData.names.filter {
        q.isEmpty() || it.translit.lowercase().contains(q) ||
            it.meaning.lowercase().contains(q) ||
            it.arabic.contains(query) || it.n.toString() == q
    }
    ScreenColumn {
        GoldenTitle("99 Names of Allah")
        Text("Al-Asma ul-Husna — tap a Name to expand", color = t.muted)
        OutlinedTextField(query, { query = it },
            label = { Text("Search name, meaning or number") },
            modifier = Modifier.fillMaxWidth(), singleLine = true)
        Text("${results.size} of 99 · meaning summaries — cross-check " +
            "with Dorar (dorar.net) and scholarly sources before " +
            "release; Dorar is named here as the reference to verify " +
            "against, not copied.", color = t.muted, fontSize = 12.sp)
        TayibaData.names.firstOrNull { it.n == expanded }?.let { name ->
            WhiteCard {
                Column(horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("${name.n} of 99", color = t.goldText,
                        fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Text(name.arabic, color = t.text, fontSize = 42.sp,
                        fontFamily = UthmanicHafsFamily, lineHeight = 64.sp,
                        textAlign = TextAlign.Center)
                    Text(name.translit, color = t.primary,
                        fontWeight = FontWeight.Bold, fontSize = 19.sp)
                    Text(name.meaning, color = t.text,
                        textAlign = TextAlign.Center)
                    Text("Call upon Allah by this Name in your dua. " +
                        "Meaning summary — verify with Dorar / " +
                        "scholarly review before release.",
                        color = t.muted, fontSize = 13.sp,
                        textAlign = TextAlign.Center)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        BrownPill("Share", Modifier.weight(1f)) {
                            shareText(context,
                                "${name.arabic} — ${name.translit}: " +
                                    "${name.meaning} (from the 99 Names " +
                                    "of Allah)", "Share Name")
                        }
                        OutlinePill("Close", modifier = Modifier.weight(1f)) {
                            expanded = -1
                        }
                    }
                }
            }
        }
        results.chunked(3).forEach { rowNames ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                rowNames.forEach { name ->
                    Box(Modifier.weight(1f)) {
                        WhiteCard(
                            modifier = Modifier.border(
                                if (expanded == name.n) 2.dp else 1.dp,
                                if (expanded == name.n) t.gold else t.border,
                                RoundedCornerShape(20.dp)),
                            onClick = {
                                expanded = if (expanded == name.n) -1
                                    else name.n
                            }
                        ) {
                            Column(
                                horizontalAlignment =
                                    Alignment.CenterHorizontally,
                                modifier = Modifier.fillMaxWidth()
                                    .heightIn(min = 104.dp)
                                    .semantics {
                                        contentDescription =
                                            "${name.n}. ${name.translit}, " +
                                                "${name.meaning}. Tap to expand."
                                    },
                                verticalArrangement =
                                    Arrangement.spacedBy(3.dp)
                            ) {
                                Text("${name.n}", color = t.goldText,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 11.sp)
                                Text(name.arabic, color = t.text,
                                    fontSize = 21.sp,
                                    fontFamily = UthmanicHafsFamily,
                                    lineHeight = 34.sp,
                                    textAlign = TextAlign.Center,
                                    maxLines = 2)
                                Text(name.translit, color = t.text,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    textAlign = TextAlign.Center,
                                    maxLines = 2)
                                Text(name.meaning, color = t.muted,
                                    fontSize = 11.sp,
                                    textAlign = TextAlign.Center,
                                    maxLines = 2)
                            }
                        }
                    }
                }
                repeat(3 - rowNames.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

// ---------------------------------------------------------------- Zakat

@Composable
fun GoldenZakatScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var advanced by remember { mutableStateOf(false) }
    var cash by remember { mutableStateOf("") }
    var goldGrams by remember { mutableStateOf("") }
    var karat by remember { mutableIntStateOf(24) }
    var silverGrams by remember { mutableStateOf("") }
    var businessAssets by remember { mutableStateOf("") }
    var receivables by remember { mutableStateOf("") }
    var debts by remember { mutableStateOf("") }
    // Sample-labelled manual prices; user edits to today's price.
    var goldPrice by remember { mutableStateOf("260") }
    var silverPrice by remember { mutableStateOf("3.2") }
    var nisabBasis by remember { mutableStateOf("Gold") }

    fun value(text: String): Double =
        text.replace(',', '.').toDoubleOrNull() ?: 0.0
    val goldValue = value(goldGrams) * karat / 24.0 * value(goldPrice)
    val silverValue = value(silverGrams) * value(silverPrice)
    val wealth = value(cash) + goldValue + silverValue +
        (if (advanced) value(businessAssets) + value(receivables)
         else 0.0) - value(debts)
    val nisab = if (nisabBasis == "Gold") 85 * value(goldPrice)
        else 595 * value(silverPrice)
    val due = if (nisab > 0 && wealth >= nisab) wealth * 0.025 else 0.0
    fun money(amount: Double): String = "%.2f AED".format(amount)

    @Composable
    fun field(label: String, text: String, onChange: (String) -> Unit) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(label, color = t.muted, fontSize = 12.sp,
                modifier = Modifier.weight(1f))
            OutlinedTextField(text, onChange, placeholder = { Text("0") },
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Decimal),
                singleLine = true, modifier = Modifier.width(140.dp)
                    .semantics { contentDescription = label })
        }
    }
    @Composable
    fun summaryRow(label: String, amount: Double, bold: Boolean = false) {
        Row {
            Text(label, color = t.text,
                fontWeight = if (bold) FontWeight.Bold
                    else FontWeight.Normal,
                modifier = Modifier.weight(1f))
            Text(money(amount),
                color = if (bold) t.primary else t.muted,
                fontWeight = if (bold) FontWeight.Bold
                    else FontWeight.Normal)
        }
    }

    ScreenColumn {
        GoldenTitle("Zakat calculator")
        Text("Private and on-device — nothing is sent anywhere",
            color = t.muted)
        ChipRow(listOf("Simple", "Advanced"),
            if (advanced) "Advanced" else "Simple") {
            advanced = it == "Advanced"
        }
        WhiteCard {
            field("Cash & savings (AED)", cash) { cash = it }
            field("Gold owned (grams)", goldGrams) { goldGrams = it }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Gold karat", color = t.muted, fontSize = 12.sp,
                    modifier = Modifier.weight(1f))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(24, 22, 21, 18).forEach { k ->
                        OutlinePill("${k}k", selected = karat == k) {
                            karat = k
                        }
                    }
                }
            }
            field("Silver owned (grams)", silverGrams) { silverGrams = it }
            if (advanced) {
                field("Business assets / stock (AED)", businessAssets) {
                    businessAssets = it
                }
                field("Money owed to you (AED)", receivables) {
                    receivables = it
                }
            }
            field("Debts you owe (AED)", debts) { debts = it }
        }
        GoldenSection("Prices & nisab")
        WhiteCard {
            field("Gold price, 24k per gram (AED)", goldPrice) {
                goldPrice = it
            }
            field("Silver price per gram (AED)", silverPrice) {
                silverPrice = it
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Nisab basis", color = t.muted, fontSize = 12.sp,
                    modifier = Modifier.weight(1f))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("Gold", "Silver").forEach { basis ->
                        OutlinePill(basis, selected = nisabBasis == basis) {
                            nisabBasis = basis
                        }
                    }
                }
            }
            Text("Prices above are SAMPLE starting values — type " +
                "today's price before relying on the result. Nisab " +
                "is 85g of pure gold or 595g of silver; gold is " +
                "valued by karat (grams × karat/24).",
                color = t.goldText, fontSize = 12.sp)
        }
        GoldenSection("Summary")
        WhiteCard {
            summaryRow("Cash & savings", value(cash))
            summaryRow("Gold (${goldGrams.ifBlank { "0" }}g, ${karat}k)",
                goldValue)
            summaryRow("Silver", silverValue)
            if (advanced) {
                summaryRow("Business assets", value(businessAssets))
                summaryRow("Owed to you", value(receivables))
            }
            summaryRow("Less debts", -value(debts))
            summaryRow("Zakatable wealth", wealth, bold = true)
            summaryRow("Nisab (${nisabBasis.lowercase()})", nisab)
            if (due > 0) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Zakat due (2.5%)", color = t.text,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.weight(1f))
                    Text(money(due), color = t.primary,
                        fontWeight = FontWeight.Bold, fontSize = 19.sp)
                }
            } else {
                Text(if (nisab <= 0)
                        "Enter a metal price to calculate nisab."
                     else "Below nisab — no zakat due on this " +
                        "calculation. Sadaqah is always open.",
                    color = t.muted)
            }
        }
        Text("Confirm personal cases — hawl (a lunar year above " +
            "nisab), livestock, crops, pensions, jewellery " +
            "opinions — with a qualified scholar.", color = t.muted,
            fontSize = 12.sp)
    }
}

// ---------------------------------------------------------------- Ramadan make-up

@Composable
fun GoldenRamadanMakeupScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var tick by remember { mutableIntStateOf(0) }
    var showYears by remember { mutableStateOf(false) }
    var newYear by remember { mutableStateOf("") }

    fun rows(): List<V3YearRow> {
        val raw = v3Str(store, "makeupYears",
            "1447:0:0;1446:0:0;1445:0:0")
        return raw.split(';').mapNotNull { part ->
            val p = part.split(':')
            if (p.size != 3) null else {
                val year = p[0].toIntOrNull() ?: return@mapNotNull null
                V3YearRow(year, p[1].toIntOrNull() ?: 0,
                    p[2].toIntOrNull() ?: 0)
            }
        }.sortedByDescending { it.year }
    }
    fun save(list: List<V3YearRow>) {
        store.setChoice("v3:makeupYears",
            list.sortedByDescending { it.year }
                .joinToString(";") { "${it.year}:${it.owed}:${it.made}" })
        tick++
    }
    fun update(year: Int, owed: Int? = null, made: Int? = null) {
        save(rows().map {
            if (it.year != year) it else it.copy(
                owed = (owed ?: it.owed).coerceAtLeast(0),
                made = (made ?: it.made).coerceAtLeast(0))
        })
    }
    val allRows = rows()
    val totalRemaining = allRows.sumOf { it.remaining }
    val totalMade = allRows.sumOf { it.made }

    ScreenColumn {
        GoldenTitle("Ramadan make-up")
        Text("Qada fasts, year by year — gently, no shame", color = t.muted)
        WhiteCard {
            Text("☾ " + if (totalRemaining == 0)
                    "All recorded make-up fasts complete"
                 else "$totalRemaining fasts still to make up",
                color = t.primary, fontWeight = FontWeight.Bold)
            Text("$totalMade made up across ${allRows.size} Ramadans. " +
                "Excused days are never debt — this is simply your " +
                "own record, kept privately on this device.",
                color = t.muted, fontSize = 13.sp)
            BrownPill("All years", Modifier.fillMaxWidth()) {
                showYears = true
            }
        }
        allRows.forEach { row ->
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Ramadan ${row.year} AH", color = t.text,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.weight(1f))
                    BadgePill(if (row.remaining == 0 && row.owed > 0)
                        "Complete ✓" else "${row.remaining} remaining")
                }
                LinearProgressIndicator(
                    progress = {
                        if (row.owed > 0)
                            (row.made.toFloat() / row.owed)
                                .coerceIn(0f, 1f)
                        else 0f
                    },
                    color = t.primary, trackColor = t.border,
                    modifier = Modifier.fillMaxWidth().height(6.dp)
                        .clip(RoundedCornerShape(50)))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Days owed: ${row.owed}", color = t.text,
                        modifier = Modifier.weight(1f))
                    TextButton(onClick = {
                        update(row.year, owed = row.owed - 1)
                    }) { Text("−") }
                    TextButton(onClick = {
                        update(row.year, owed = row.owed + 1)
                    }) { Text("+") }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Days made up: ${row.made}", color = t.text,
                        modifier = Modifier.weight(1f))
                    TextButton(onClick = {
                        update(row.year, made = row.made - 1)
                    }) { Text("−") }
                    TextButton(onClick = {
                        update(row.year, made = row.made + 1)
                    }) { Text("+") }
                }
                if (row.remaining > 0) {
                    TextButton(onClick = {
                        update(row.year, made = row.made + 1)
                    }) { Text("I fasted one make-up day") }
                }
            }
        }
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(newYear, { newYear = it },
                    label = { Text("Add a Hijri year, e.g. 1444") },
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Number),
                    singleLine = true, modifier = Modifier.weight(1f))
                Spacer(Modifier.width(8.dp))
                TextButton(onClick = {
                    val year = newYear.toIntOrNull()
                    if (year != null && year in 1301..1599 &&
                        allRows.none { it.year == year }) {
                        save(allRows + V3YearRow(year, 0, 0))
                        newYear = ""
                    }
                }) { Text("Add year") }
            }
        }
    }
    if (showYears) {
        AlertDialog(
            onDismissRequest = { showYears = false },
            title = { Text("Make-up years") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("$totalRemaining fasts remaining · " +
                        "$totalMade made up", color = t.text,
                        fontWeight = FontWeight.Bold)
                    allRows.forEach { row ->
                        Row {
                            Column(Modifier.weight(1f)) {
                                Text("Ramadan ${row.year} AH",
                                    color = t.text,
                                    fontWeight = FontWeight.Bold)
                                Text("${row.made} of ${row.owed} made up",
                                    color = t.muted, fontSize = 12.sp)
                            }
                            Text(if (row.remaining == 0) "✓"
                                 else "${row.remaining} left",
                                color = t.primary,
                                fontWeight = FontWeight.Bold)
                        }
                    }
                    Text("Make up fasts before the next Ramadan where " +
                        "you are able; ask a scholar about fidya or " +
                        "long-term illness.", color = t.muted,
                        fontSize = 12.sp)
                }
            },
            confirmButton = {
                TextButton(onClick = { showYears = false }) {
                    Text("Done")
                }
            }
        )
    }
}

// ---------------------------------------------------------------- Qaida (17)

/** Existing 9 Tayiba Qaida lessons extended to 17, original text. */
private fun v3QaidaLessons(): List<QaidaLesson> {
    val sample = TayibaData.qaidaLetters.take(9)
    val f = "\u064E"; val k = "\u0650"; val d = "\u064F"; val suk = "\u0652"
    val extra = listOf(
        QaidaLesson("Madd — stretching sounds",
            "A madd letter stretches its vowel: alif after fatha, ya " +
                "after kasra, waw after damma. Hold for two counts.",
            sample.flatMap {
                listOf(QaidaTile(it.arabic + f + "ا", "aa"),
                    QaidaTile(it.arabic + k + "ي", "ii"),
                    QaidaTile(it.arabic + d + "و", "uu"))
            }, 3),
        QaidaLesson("Hamza and its seats",
            "Hamza is a catch in the throat. It sits on alif, waw, " +
                "ya — or alone on the line.",
            listOf("أَ", "إِ", "ؤُ", "ئِ", "ءَ", "رَأْس", "سُؤَال",
                "شَيْء", "قُرْآن").map { QaidaTile(it) }, 3),
        QaidaLesson("Lam shamsiyya & qamariyya",
            "With sun letters the lam of 'al-' melts into the next " +
                "letter; with moon letters it is pronounced clearly.",
            listOf("الشَّمْس" to "sun — lam silent",
                "الْقَمَر" to "moon — lam heard", "النُّور" to "sun",
                "الْكِتَاب" to "moon", "الرَّحْمَن" to "sun",
                "الْحَمْد" to "moon")
                .map { QaidaTile(it.first, it.second) }, 2),
        QaidaLesson("Waqf — where to stop",
            "Small signs guide stopping: a tiny meem means stop, " +
                "jeem means stopping is allowed, la means do not stop.",
            listOf("ۘ" to "stop", "ۚ" to "may stop",
                "ۙ" to "do not stop", "ۗ" to "better to stop",
                "ۖ" to "better to continue", "ۛ" to "stop at one")
                .map { QaidaTile(it.first, it.second) }, 3),
        QaidaLesson("Small letters in the Mushaf",
            "Tiny alif, waw and ya above or below a letter stretch " +
                "its sound, just like their full-size forms.",
            listOf("هَٰذَا", "ذَٰلِكَ", "الرَّحْمَٰن", "إِلَٰه",
                "مَٰلِك", "ٱلصِّرَٰط").map { QaidaTile(it) }, 3),
        QaidaLesson("Dagger alif & silent letters",
            "Some written letters are not pronounced, and the " +
                "dagger alif adds a long 'aa' where no full alif is " +
                "written.",
            listOf("ٱللَّه" to "Allah", "هَٰذَا" to "haadha",
                "أُولَٰئِكَ" to "ulaa'ika", "ٱقْرَأْ" to "iqra'")
                .map { QaidaTile(it.first, it.second) }, 2),
        QaidaLesson("Reading short surahs",
            "Read Al-Ikhlas word by word, slowly and aloud. " +
                "Accuracy first, speed later.",
            listOf("قُلْ", "هُوَ", "ٱللَّهُ", "أَحَدٌ", "ٱللَّهُ",
                "ٱلصَّمَدُ", "لَمْ", "يَلِدْ", "وَلَمْ", "يُولَدْ")
                .map { QaidaTile(it) }, 3),
        QaidaLesson("Review & fluency",
            "Bring it together: letters, vowels, madd and stopping " +
                "signs. Read each word, then Al-Fatihah in full.",
            (listOf("بِسْمِ", "ٱللَّهِ", "ٱلْحَمْدُ", "لِلَّهِ",
                "رَبِّ", "ٱلْعَٰلَمِينَ") +
                sample.map { it.arabic + f + suk })
                .map { QaidaTile(it) }, 3)
    )
    return TayibaData.qaidaLessons + extra
}

@Composable
fun GoldenQaida17Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val lessons = remember { v3QaidaLessons() }
    var lessonIndex by remember { mutableIntStateOf(-1) }
    var tick by remember { mutableIntStateOf(0) }
    var cardIndex by remember { mutableIntStateOf(0) }
    var cardFlipped by remember { mutableStateOf(false) }
    var quizPick by remember { mutableStateOf<String?>(null) }
    var justCompleted by remember { mutableStateOf(false) }
    val weeklyGoal = v3Int(store, "qaidaGoal", 3).coerceIn(1, 17)
    fun isDone(i: Int): Boolean = store.flag("qaidaDone_$i")
    fun isUnlocked(i: Int): Boolean = i == 0 || isDone(i - 1) || isDone(i)
    val doneCount = lessons.indices.count { isDone(it) }

    if (lessonIndex >= 0) {
        val lesson = lessons[lessonIndex]
        Box(Modifier.fillMaxSize()) {
            ScreenColumn {
                GoldenTitle("Lesson ${lessonIndex + 1} · ${lesson.title}")
                Text(lesson.intro, color = t.muted)
                lesson.tiles.chunked(lesson.columns).forEach { rowTiles ->
                    Row(horizontalArrangement =
                        Arrangement.spacedBy(10.dp)) {
                        rowTiles.forEach { tile ->
                            Box(Modifier.weight(1f)) {
                                WhiteCard {
                                    Text(tile.arabic, color = t.mushafText,
                                        fontFamily = UthmanicHafsFamily,
                                        fontSize = 32.sp, lineHeight = 50.sp,
                                        textAlign = TextAlign.Center,
                                        modifier = Modifier.fillMaxWidth())
                                    if (tile.caption.isNotBlank()) Text(
                                        tile.caption, color = t.muted,
                                        fontSize = 12.sp,
                                        textAlign = TextAlign.Center,
                                        modifier = Modifier.fillMaxWidth())
                                }
                            }
                        }
                        repeat(lesson.columns - rowTiles.size) {
                            Spacer(Modifier.weight(1f))
                        }
                    }
                }
                if (isDone(lessonIndex)) {
                    WhiteCard {
                        Column(
                            horizontalAlignment =
                                Alignment.CenterHorizontally,
                            modifier = Modifier.fillMaxWidth(),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text("✿", color = t.gold, fontSize = 34.sp)
                            Text("Lesson complete — MashaAllah!",
                                color = t.text, fontWeight = FontWeight.Bold)
                            Text(if (lessonIndex + 1 < lessons.size)
                                    "Lesson ${lessonIndex + 2} is now unlocked."
                                 else "That was the final lesson. Keep " +
                                    "reading every day.",
                                color = t.muted, fontSize = 13.sp)
                        }
                    }
                } else {
                    BrownPill("Mark lesson complete",
                        Modifier.fillMaxWidth()) {
                        store.setFlag("qaidaDone_$lessonIndex", true)
                        justCompleted = true
                        tick++
                    }
                }
                OutlinePill("Back to lessons",
                    modifier = Modifier.fillMaxWidth()) {
                    lessonIndex = -1
                    justCompleted = false
                }
            }
            if (justCompleted) V3Confetti()
        }
        return
    }

    val letters = TayibaData.qaidaLetters
    val letter = letters[cardIndex % letters.size]
    val quizOptions = listOf(letter,
        letters[(cardIndex + 5) % letters.size],
        letters[(cardIndex + 11) % letters.size])
        .sortedBy { it.name }

    ScreenColumn {
        GoldenTitle("Qaida")
        Text("17 lessons from letters to reading", color = t.muted)
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("◎ Your Qaida goal", color = t.text,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.weight(1f))
                Text("$doneCount/${lessons.size} lessons",
                    color = t.primary, fontWeight = FontWeight.Bold)
            }
            LinearProgressIndicator(
                progress = { doneCount.toFloat() / lessons.size },
                color = t.primary, trackColor = t.border,
                modifier = Modifier.fillMaxWidth().height(6.dp)
                    .clip(RoundedCornerShape(50)))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Goal: $weeklyGoal lessons a week", color = t.text,
                    modifier = Modifier.weight(1f))
                TextButton(onClick = {
                    v3SetInt(store, "qaidaGoal",
                        (weeklyGoal - 1).coerceAtLeast(1)); tick++
                }) { Text("−") }
                TextButton(onClick = {
                    v3SetInt(store, "qaidaGoal",
                        (weeklyGoal + 1).coerceAtMost(17)); tick++
                }) { Text("+") }
            }
            Text(if (doneCount >= lessons.size)
                    "All 17 lessons complete — MashaAllah! Keep " +
                        "reading a little every day."
                 else "Next: lesson ${doneCount + 1} — " +
                    lessons[doneCount.coerceAtMost(lessons.lastIndex)]
                        .title,
                color = t.muted, fontSize = 13.sp)
        }
        GoldenSection("Practice letter cards")
        WhiteCard {
            Column(horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.fillMaxWidth().heightIn(min = 150.dp)
                    .clickable(role = Role.Button) {
                        cardFlipped = !cardFlipped
                    }
                    .semantics {
                        contentDescription = if (cardFlipped)
                            "${letter.name}, ${letter.tip}"
                            else "Letter card, tap to reveal"
                    },
                    contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment =
                        Alignment.CenterHorizontally) {
                        Text(letter.arabic, color = t.text, fontSize = 72.sp,
                            fontFamily = UthmanicHafsFamily,
                            lineHeight = 100.sp)
                        if (cardFlipped) {
                            Text("${letter.name} · ${letter.translit}",
                                color = t.primary,
                                fontWeight = FontWeight.Bold)
                            Text(letter.tip, color = t.muted,
                                fontSize = 13.sp,
                                textAlign = TextAlign.Center)
                        } else {
                            Text("Tap the card to reveal its name",
                                color = t.muted, fontSize = 12.sp)
                        }
                    }
                }
                Text("Which letter is this?", color = t.text,
                    fontWeight = FontWeight.SemiBold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    quizOptions.forEach { option ->
                        OutlinePill(option.name,
                            selected = quizPick == option.name) {
                            quizPick = option.name
                            if (option.name == letter.name)
                                cardFlipped = true
                        }
                    }
                }
                quizPick?.let { pick ->
                    Text(if (pick == letter.name)
                            "Correct — ${letter.name}! ✓"
                         else "Not quite — try again, you can do it.",
                        color = if (pick == letter.name) t.primary
                            else t.goldText,
                        fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinePill("‹ Previous", modifier = Modifier.weight(1f)) {
                        cardIndex = (cardIndex + letters.size - 1) %
                            letters.size
                        cardFlipped = false; quizPick = null
                    }
                    BrownPill("Next letter ›", Modifier.weight(1f)) {
                        cardIndex = (cardIndex + 1) % letters.size
                        cardFlipped = false; quizPick = null
                    }
                }
            }
        }
        GoldenSection("Lessons", "$doneCount of ${lessons.size} done")
        lessons.forEachIndexed { i, lesson ->
            val unlocked = isUnlocked(i)
            WhiteCard(
                modifier = Modifier.alpha(if (unlocked) 1f else 0.55f)
                    .semantics {
                        contentDescription = "Lesson ${i + 1}, " +
                            lesson.title + when {
                                isDone(i) -> ", complete"
                                unlocked -> ""
                                else -> ", locked. Finish lesson $i first."
                            }
                    },
                onClick = if (unlocked) ({ lessonIndex = i }) else null
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(44.dp).clip(CircleShape)
                        .background(if (isDone(i)) t.primary
                            else t.primary.copy(alpha = 0.10f)),
                        contentAlignment = Alignment.Center) {
                        Text(when {
                                isDone(i) -> "✓"
                                !unlocked -> "⚿"
                                else -> "${i + 1}"
                            },
                            color = if (isDone(i)) t.onPrimary
                                else if (!unlocked) t.muted else t.primary,
                            fontWeight = FontWeight.Bold)
                    }
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Text(lesson.title, color = t.text,
                            fontWeight = FontWeight.Bold)
                        Text(if (unlocked) lesson.intro
                             else "Finish lesson $i to unlock",
                            color = t.muted, fontSize = 13.sp, maxLines = 2)
                    }
                    if (unlocked) Text("›", color = t.muted,
                        fontWeight = FontWeight.Bold, fontSize = 20.sp)
                }
            }
        }
        Text("Original lesson text in the spirit of a Noorani Qaida. " +
            "A teacher's correction is still the best way to perfect " +
            "pronunciation.", color = t.muted, fontSize = 12.sp)
    }
}

// ---------------------------------------------------------------- Quran Kids

private data class V3KidsWorld(
    val number: Int, val name: String, val focus: String,
    val arabic: String, val listenText: String, val question: String,
    val choices: List<String>, val answer: String, val color: Color
)

/** Original world names/themes; short-surah and letter content only. */
private val v3KidsWorlds = listOf(
    V3KidsWorld(1, "Letter Garden", "First letters ا ب ت", "ا ب ت",
        "Alif, ba, ta", "Which letter says “b”?",
        listOf("ا", "ب", "ت"), "ب", Color(0xFF2E7D5B)),
    V3KidsWorld(2, "Bismillah Bridge", "Saying Bismillah",
        "بِسْمِ ٱللَّهِ", "Bismillah",
        "What do we say before we begin?",
        listOf("Bismillah", "Goodbye", "Please"), "Bismillah",
        Color(0xFF8A5A12)),
    V3KidsWorld(3, "Al-Fatihah Meadow", "The Opening surah",
        "ٱلْحَمْدُ لِلَّهِ", "Alhamdu lillah",
        "Al-Fatihah is also called…",
        listOf("The Opening", "The Cave", "The Bee"), "The Opening",
        Color(0xFF33691E)),
    V3KidsWorld(4, "Al-Ikhlas Oasis", "Allah is One",
        "قُلْ هُوَ ٱللَّهُ أَحَدٌ", "Qul huwallahu ahad",
        "Al-Ikhlas teaches that Allah is…",
        listOf("One", "Many", "Far away"), "One", Color(0xFF00695C)),
    V3KidsWorld(5, "Al-Falaq Dawn", "Morning protection",
        "قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ", "Qul a'udhu bi rabbil falaq",
        "Al-Falaq means the…",
        listOf("Daybreak", "Night", "Rain"), "Daybreak",
        Color(0xFF6A1B9A)),
    V3KidsWorld(6, "An-Nas Village", "Seeking refuge",
        "قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ", "Qul a'udhu bi rabbin nas",
        "An-Nas means…", listOf("Mankind", "The Sun", "The River"),
        "Mankind", Color(0xFF283593)),
    V3KidsWorld(7, "Al-Kawthar River", "A river in Jannah",
        "إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ", "Inna a'taynakal kawthar",
        "Al-Kawthar is a river in…",
        listOf("Jannah", "The desert", "The sea"), "Jannah",
        Color(0xFF0277BD)),
    V3KidsWorld(8, "Al-Asr Orchard", "Using time well", "وَٱلْعَصْرِ",
        "Wal asr", "Al-Asr reminds us to use our…",
        listOf("Time", "Toys", "Shoes"), "Time", Color(0xFFAD1457)),
    V3KidsWorld(9, "Al-Fil Trail", "The elephant story",
        "أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ",
        "Alam tara kayfa fa'ala rabbuk",
        "Al-Fil tells about the…",
        listOf("Elephant", "Whale", "Horse"), "Elephant",
        Color(0xFF4E342E)),
    V3KidsWorld(10, "Quraysh Caravan", "Safe journeys",
        "لِإِيلَٰفِ قُرَيْشٍ", "Li ilafi Quraysh",
        "Quraysh travelled safely in…",
        listOf("Winter and summer", "Only night", "Only rain"),
        "Winter and summer", Color(0xFFB7791F))
)

@Composable
fun GoldenQuranKidsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var tick by remember { mutableIntStateOf(0) }
    var openWorld by remember { mutableIntStateOf(-1) }
    var showParents by remember { mutableStateOf(false) }
    var parentsUnlocked by remember { mutableStateOf(false) }
    var gateAnswer by remember { mutableStateOf("") }
    var gateWrong by remember { mutableStateOf(false) }

    fun isDone(world: V3KidsWorld): Boolean =
        store.flag("v3:kidsDone:${world.number}")
    fun isUnlocked(world: V3KidsWorld): Boolean =
        world.number == 1 ||
            store.flag("v3:kidsDone:${world.number - 1}") || isDone(world)
    val doneCount = v3KidsWorlds.count { isDone(it) }
    val xp = v3Int(store, "kidsXp")

    if (openWorld > 0) {
        val world = v3KidsWorlds.first { it.number == openWorld }
        GoldenKidsLesson(store, world) {
            openWorld = -1
            tick++
        }
        return
    }

    ScreenColumn {
        GoldenTitle("Quran Kids")
        Text("10 worlds of letters and short surahs", color = t.muted)
        WhiteCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconDisc("★", tint = t.gold)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text("$xp XP · $doneCount of 10 worlds", color = t.text,
                        fontWeight = FontWeight.Bold)
                    LinearProgressIndicator(
                        progress = { doneCount / 10f },
                        color = t.primary, trackColor = t.border,
                        modifier = Modifier.fillMaxWidth().height(6.dp)
                            .clip(RoundedCornerShape(50)))
                    Text("Finish a world to unlock the next. No ads, " +
                        "no chat, no external links.", color = t.muted,
                        fontSize = 13.sp)
                }
            }
        }
        v3KidsWorlds.forEach { world ->
            Row(Modifier.fillMaxWidth()) {
                if (world.number % 2 == 0) Spacer(Modifier.width(48.dp))
                Box(Modifier.weight(1f)) {
                    WhiteCard(
                        modifier = Modifier
                            .alpha(if (isUnlocked(world)) 1f else 0.55f)
                            .semantics {
                                contentDescription =
                                    "World ${world.number}, ${world.name}, " +
                                        world.focus + when {
                                            isDone(world) -> ", complete"
                                            isUnlocked(world) -> ""
                                            else -> ", locked"
                                        }
                            },
                        onClick = if (isUnlocked(world))
                            ({ openWorld = world.number }) else null
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(56.dp).clip(CircleShape)
                                .background(world.color),
                                contentAlignment = Alignment.Center) {
                                Text(when {
                                        isDone(world) -> "✓"
                                        !isUnlocked(world) -> "⚿"
                                        else -> "${world.number}"
                                    }, color = Color.White,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 18.sp)
                            }
                            Spacer(Modifier.width(14.dp))
                            Column(Modifier.weight(1f)) {
                                Text("World ${world.number} · ${world.name}",
                                    color = t.text,
                                    fontWeight = FontWeight.Bold)
                                Text(if (isUnlocked(world)) world.focus
                                     else "Finish world " +
                                        "${world.number - 1} to unlock",
                                    color = t.muted, fontSize = 13.sp)
                                Text(world.arabic, color = t.goldText,
                                    fontFamily = UthmanicHafsFamily,
                                    fontSize = 20.sp, lineHeight = 32.sp,
                                    maxLines = 1)
                            }
                            if (isUnlocked(world))
                                Text("▶", color = t.primary, fontSize = 20.sp)
                        }
                    }
                }
                if (world.number % 2 == 1) Spacer(Modifier.width(48.dp))
            }
        }
        OutlinePill("⚿ Parents area", modifier = Modifier.fillMaxWidth()) {
            gateAnswer = ""; gateWrong = false; parentsUnlocked = false
            showParents = true
        }
    }

    if (showParents) {
        AlertDialog(
            onDismissRequest = { showParents = false },
            title = { Text(if (parentsUnlocked) "Parents area"
                           else "Grown-ups only") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    if (parentsUnlocked) {
                        Text("XP earned: $xp", color = t.text)
                        Text("Worlds complete: $doneCount of 10",
                            color = t.text)
                        Text("Lessons are original short-surah and " +
                            "letter activities. Listen uses device " +
                            "speech until licensed recordings are " +
                            "bundled.", color = t.muted, fontSize = 13.sp)
                        TextButton(onClick = {
                            v3KidsWorlds.forEach {
                                store.setFlag("v3:kidsDone:${it.number}",
                                    false)
                            }
                            v3SetInt(store, "kidsXp", 0)
                            tick++
                        }) { Text("Reset Kids progress") }
                    } else {
                        Text("To open the parents area, answer: " +
                            "what is 7 + 5?", color = t.muted)
                        OutlinedTextField(gateAnswer,
                            { gateAnswer = it },
                            label = { Text("Answer") },
                            keyboardOptions = KeyboardOptions(
                                keyboardType = KeyboardType.Number),
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth())
                        if (gateWrong) Text(
                            "Not quite — please try again.",
                            color = t.goldText, fontSize = 13.sp)
                    }
                }
            },
            confirmButton = {
                if (!parentsUnlocked) {
                    TextButton(onClick = {
                        if (gateAnswer.trim().toIntOrNull() == 12) {
                            parentsUnlocked = true
                        } else gateWrong = true
                    }) { Text("Open parents area") }
                }
            },
            dismissButton = {
                TextButton(onClick = { showParents = false }) {
                    Text("Close")
                }
            }
        )
    }
}

@Composable
private fun GoldenKidsLesson(store: AppStore, world: V3KidsWorld,
                             onBack: () -> Unit) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var correctCount by remember {
        mutableIntStateOf(
            if (store.flag("v3:kidsDone:${world.number}")) 3 else 0)
    }
    var pick by remember { mutableStateOf<String?>(null) }
    var completed by remember {
        mutableStateOf(store.flag("v3:kidsDone:${world.number}"))
    }
    var tts by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(Unit) {
        var engineRef: TextToSpeech? = null
        val engine = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                engineRef?.language = Locale.ENGLISH
                engineRef?.setSpeechRate(0.8f)
            }
        }
        engineRef = engine
        tts = engine
        onDispose {
            engine.stop()
            engine.shutdown()
        }
    }

    Box(Modifier.fillMaxSize()) {
        ScreenColumn {
            GoldenTitle("World ${world.number} · ${world.name}")
            Text(world.focus, color = t.muted)
            WhiteCard {
                Column(horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(world.arabic, color = t.text, fontSize = 38.sp,
                        fontFamily = UthmanicHafsFamily, lineHeight = 60.sp,
                        textAlign = TextAlign.Center)
                    BrownPill("🔊 Listen", Modifier.fillMaxWidth()) {
                        tts?.speak(world.listenText,
                            TextToSpeech.QUEUE_FLUSH, null,
                            "kids-${world.number}")
                    }
                    Text("Listen, then choose the right answer. Get " +
                        "it right 3 times to finish the world " +
                        "(+10 XP each time).", color = t.muted,
                        fontSize = 13.sp, textAlign = TextAlign.Center)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically) {
                        repeat(3) { i ->
                            Text(if (i < correctCount) "★" else "☆",
                                color = t.gold, fontSize = 20.sp)
                        }
                        Text("$correctCount of 3", color = t.muted,
                            fontSize = 13.sp)
                    }
                }
            }
            GoldenSection(world.question)
            world.choices.forEach { choice ->
                WhiteCard(
                    modifier = Modifier.border(
                        if (pick == choice) 2.dp else 1.dp,
                        if (pick == choice) t.gold else t.border,
                        RoundedCornerShape(20.dp)),
                    onClick = {
                        if (!completed) {
                            pick = choice
                            if (choice == world.answer) {
                                correctCount++
                                v3SetInt(store, "kidsXp",
                                    v3Int(store, "kidsXp") + 10)
                                if (correctCount >= 3) {
                                    store.setFlag(
                                        "v3:kidsDone:${world.number}", true)
                                    completed = true
                                }
                            }
                        }
                    }
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(choice, color = t.text,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.weight(1f))
                        if (pick == choice) Text(
                            if (choice == world.answer) "✓" else "✗",
                            color = if (choice == world.answer) t.primary
                                else t.goldText,
                            fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    }
                }
            }
            pick?.let {
                if (!completed) Text(
                    if (it == world.answer)
                        "Well done! Listen again and choose once more."
                    else "Good try! Listen again — you can do it.",
                    color = t.primary, fontWeight = FontWeight.SemiBold)
            }
            if (completed) {
                WhiteCard {
                    Column(horizontalAlignment =
                        Alignment.CenterHorizontally,
                        modifier = Modifier.fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("♛", color = t.gold, fontSize = 40.sp)
                        Text("World complete — MashaAllah!", color = t.text,
                            fontWeight = FontWeight.Bold)
                        Text(if (world.number < 10)
                                "World ${world.number + 1} is unlocked."
                             else "You finished all 10 worlds!",
                            color = t.muted, fontSize = 13.sp)
                    }
                }
            }
            OutlinePill("Back to the path",
                modifier = Modifier.fillMaxWidth()) { onBack() }
        }
        if (completed) V3Confetti()
    }
}
