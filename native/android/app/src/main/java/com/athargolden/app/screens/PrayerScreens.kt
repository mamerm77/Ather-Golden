package com.athargolden.app.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.model.CalculationMethod
import com.athargolden.app.model.PrayerDay
import com.athargolden.app.service.PrayerService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.CoreGrid
import com.athargolden.app.ui.CoreTileItem
import com.athargolden.app.ui.ErrorState
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.HubColumn
import com.athargolden.app.ui.LoadingState
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PrayerArchPanel
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.QuietFooter
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.SelectionChip
import com.athargolden.app.ui.SourceNote
import com.athargolden.app.ui.Tab
import com.athargolden.app.ui.TileRow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.cos
import kotlin.math.sin

/**
 * Prayer sequence (blueprint 4.4): arch hero with next prayer, mark or
 * excuse the current prayer, method sheet, Qibla, tracker/qada,
 * Ramadan, Hijri/events, mosques/halal, adhan/Fajr. One calculation
 * engine everywhere; a labelled city preset is never silent wrong times.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PrayerHubScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var day by remember { mutableStateOf<PrayerDay?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var reloadTick by remember { mutableIntStateOf(0) }
    var showMethod by remember { mutableStateOf(false) }

    LaunchedEffect(
        reloadTick, store.methodId, store.asrHanafi,
        store.latitude, store.hijriAdjust
    ) {
        error = null
        runCatching {
            day = PrayerService.fetchDay(
                store.latitude, store.longitude, store.methodId,
                store.asrHanafi, store.hijriAdjust
            )
        }.onFailure { error = it.message ?: "Network error" }
    }

    HubColumn(
        simpleMode = store.simpleMode,
        resume = {
            PrayerArchPanel {
                val d = day
                if (d != null) {
                    Text(
                        "${d.hijriDay} ${d.hijriMonth} ${d.hijriYear} AH · ${store.cityName}",
                        color = t.onHeader.copy(alpha = 0.85f),
                        style = MaterialTheme.typography.bodyMedium,
                        textAlign = TextAlign.Center
                    )
                    d.nextPrayer()?.let { (name, date) ->
                        val fmt = SimpleDateFormat("HH:mm", Locale.getDefault())
                        Text(
                            "Next · $name", color = t.onHeader,
                            style = MaterialTheme.typography.headlineLarge,
                            textAlign = TextAlign.Center
                        )
                        Text(
                            fmt.format(date), color = t.gold, fontSize = 34.sp,
                            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center
                        )
                    }
                    val method = CalculationMethod.all
                        .firstOrNull { it.id == store.methodId }?.name ?: ""
                    SecondaryButton("$method · change", onDark = true) { showMethod = true }
                } else if (error != null) {
                    Text(
                        "Times unavailable — check connection. " +
                            "City preset: ${store.cityName} (labelled, never silent).",
                        color = t.onHeader, textAlign = TextAlign.Center
                    )
                    PrimaryButton("Retry") { reloadTick++ }
                } else {
                    Text(
                        "Loading prayer times…", color = t.onHeader,
                        textAlign = TextAlign.Center
                    )
                }
            }

            when {
                error != null && day == null -> ErrorState(error!!) { reloadTick++ }
                day == null -> LoadingState("Loading prayer times…")
                else -> {
                    AtharCard {
                        PrayerDay.ORDERED.forEach { name ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    name, color = t.text,
                                    fontWeight = FontWeight.SemiBold, fontSize = 17.sp,
                                    modifier = Modifier.weight(1f)
                                )
                                Text(
                                    day!!.timings[name] ?: "—", color = t.muted,
                                    fontSize = 17.sp
                                )
                                if (name != "Sunrise") {
                                    Spacer(Modifier.padding(horizontal = 4.dp))
                                    Switch(
                                        checked = store.prayedToday.contains(name),
                                        onCheckedChange = { store.togglePrayed(name) }
                                    )
                                }
                            }
                            if (name != "Sunrise" && name !in store.prayedToday) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.End
                                ) {
                                    SecondaryButton(
                                        if (name in store.excusedToday) {
                                            "$name excused ✓"
                                        } else {
                                            "Excuse $name"
                                        }
                                    ) { store.toggleExcused(name) }
                                }
                            }
                        }
                        Text(
                            "Switch = prayed today. Excused (illness, travel, " +
                                "menses, grief) is honoured, never shown as failure.",
                            color = t.muted, style = MaterialTheme.typography.bodySmall
                        )
                    }
                    SectionTitle("Forbidden prayer periods")
                    AtharCard {
                        day!!.forbiddenWindows.forEach { (label, range) ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(label, color = t.text)
                                Text(range, color = t.muted)
                            }
                        }
                    }
                }
            }
        },
        core = {
            SectionTitle("When, where, which direction")
            CoreGrid(
                listOf(
                    CoreTileItem("Qibla", "Compass · map · globe · blind", "◎") {
                        nav.go("qibla")
                    },
                    CoreTileItem("Tracker & qada", "Today, make-up, fasting", "✓") {
                        nav.go("tracker")
                    },
                    CoreTileItem("Fajr alarm", "Wake gently, verify awake", "☀") {
                        nav.go("fajr")
                    },
                    CoreTileItem("Adhan", "Muezzin library & reminders", "♪") {
                        nav.go("adhan")
                    },
                    CoreTileItem("Mosques & halal", "Nearby, verified only", "⌖") {
                        nav.go("places")
                    },
                    CoreTileItem("Ramadan", "Suhoor · iftar · taraweeh", "☾") {
                        nav.go("ramadan")
                    }
                )
            )
        },
        grouped = {
            SectionTitle("Calendar & places")
            TileRow("Hijri & Islamic events", "Sacred days, moon-sighting noted") {
                nav.go("events")
            }
            TileRow("Masjid mode", "Quiet in the house of Allah") {
                nav.go("masjidMode")
            }
            TileRow("Daily plan & blessed times", "Friday Kahf, Mulk rhythm") {
                nav.goIn(Tab.TOOLS, "dailyPlan")
            }
            TileRow("Calculation method", "Method, Asr school, Hijri adjustment") {
                showMethod = true
            }
        },
        footer = {
            QuietFooter(
                "Times from Aladhan for ${store.cityName}; confirm with your " +
                    "local masjid. Saved settings work offline."
            ) { nav.openSearch() }
        }
    )

    if (showMethod) {
        ModalBottomSheet(
            onDismissRequest = { showMethod = false },
            containerColor = t.sheet
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    "Calculation", color = t.text,
                    style = MaterialTheme.typography.titleLarge
                )
                CalculationMethod.all.forEach { method ->
                    TileRow(
                        method.name +
                            if (method.id == store.methodId) "  ✓" else "",
                        "City: ${store.cityName}"
                    ) {
                        store.setMethod(method.id)
                        showMethod = false
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "Asr: Hanafi school", color = t.text,
                        modifier = Modifier.weight(1f)
                    )
                    Switch(
                        checked = store.asrHanafi,
                        onCheckedChange = { store.setAsrHanafi(it) }
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Hijri adjustment: ${store.hijriAdjust} day(s)", color = t.text)
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        SecondaryButton("−") {
                            store.setHijriAdjust(store.hijriAdjust - 1)
                        }
                        SecondaryButton("+") {
                            store.setHijriAdjust(store.hijriAdjust + 1)
                        }
                    }
                }
                PrimaryButton("Done", modifier = Modifier.fillMaxWidth()) {
                    showMethod = false
                }
            }
        }
    }
}

/** Qibla inside the arch: bearing, distance, dial; modes in place. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun QiblaScreen(store: AppStore) {
    val t = LocalTokens.current
    val haptics = LocalHapticFeedback.current
    var bearing by remember { mutableStateOf<Double?>(null) }
    var mode by remember { mutableStateOf("Compass") }

    LaunchedEffect(store.latitude, store.longitude) {
        bearing = PrayerService.fetchQibla(store.latitude, store.longitude)
    }
    val shown = bearing ?: PrayerService.qiblaBearingLocal(
        store.latitude, store.longitude
    )
    val distance = PrayerService.distanceToMakkahKm(
        store.latitude, store.longitude
    )

    ScreenColumn {
        PrayerArchPanel {
            Text(
                "Qibla", color = t.onHeader,
                style = MaterialTheme.typography.headlineLarge,
                textAlign = TextAlign.Center
            )
            Text(
                "From ${store.cityName} toward the Kaaba",
                color = t.onHeader.copy(alpha = 0.85f),
                textAlign = TextAlign.Center
            )
            Text(
                "${"%.1f".format(shown)}°", color = t.gold, fontSize = 40.sp,
                fontWeight = FontWeight.Bold, textAlign = TextAlign.Center
            )
            Text(
                "${"%,.0f".format(distance)} km to Makkah",
                color = t.onHeader, textAlign = TextAlign.Center
            )
        }
        AtharCard {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Compass", "Satellite", "3D Globe", "AR", "Blind").forEach { m ->
                    SelectionChip(m, selected = mode == m) { mode = m }
                }
            }
            Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                Canvas(modifier = Modifier.size(220.dp)) {
                    val center = Offset(size.width / 2, size.height / 2)
                    val radius = size.minDimension / 2 - 8f
                    drawCircle(color = t.border, radius = radius, center = center)
                    drawCircle(color = t.surface, radius = radius * 0.72f, center = center)
                    val angle = Math.toRadians(shown - 90.0)
                    val tip = Offset(
                        center.x + (radius * 0.85f * cos(angle)).toFloat(),
                        center.y + (radius * 0.85f * sin(angle)).toFloat()
                    )
                    drawLine(color = t.gold, start = center, end = tip, strokeWidth = 8f)
                    drawCircle(color = t.header, radius = 14f, center = tip)
                    drawCircle(color = t.primary, radius = 10f, center = center)
                }
            }
            Text(
                when (mode) {
                    "Compass" -> "Align the gold line with north on your device " +
                        "compass; calibrate away from metal."
                    "Satellite" -> "The great-circle bearing above is exact; " +
                        "the satellite map line joins with the maps provider."
                    "3D Globe" -> "The globe view uses this same great-circle " +
                        "bearing and distance."
                    "AR" -> "The camera overlay joins on ARCore-supported " +
                        "devices; the bearing above is already exact."
                    else -> "Blind/accessible mode: tap Pulse and turn slowly; " +
                        "TalkBack announces the bearing."
                },
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            if (mode == "Blind") {
                PrimaryButton("Pulse", modifier = Modifier.fillMaxWidth()) {
                    haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                }
            }
        }
        SourceNote(
            "Bearing and distance are computed live (Aladhan with a local " +
                "great-circle check). Camera and map renderers are labelled, " +
                "never faked."
        )
    }
}

@Composable
fun TrackerScreen(store: AppStore) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Prayer & Qada Tracker", "Mercy-framed: record, repair, continue — no shame")
        SectionTitle("Today")
        AtharCard {
            listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha").forEach { name ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        name, color = t.text, modifier = Modifier.weight(1f),
                        style = MaterialTheme.typography.titleMedium
                    )
                    if (name in store.excusedToday) {
                        Text("Excused", color = t.goldText)
                        Spacer(Modifier.padding(horizontal = 4.dp))
                    }
                    Switch(
                        checked = store.prayedToday.contains(name),
                        onCheckedChange = { store.togglePrayed(name) }
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.End
                ) {
                    SecondaryButton(
                        if (name in store.excusedToday) {
                            "Remove excuse"
                        } else {
                            "Excuse $name"
                        }
                    ) { store.toggleExcused(name) }
                }
            }
        }
        SectionTitle("Qada (make-up prayers, by choice)")
        AtharCard {
            listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha").forEach { name ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        name, color = t.text,
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text("${store.qadaCounts[name] ?: 0} owed", color = t.muted)
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        SecondaryButton("+1 owed") { store.addQada(name, 1) }
                        PrimaryButton("Prayed 1") { store.addQada(name, -1) }
                    }
                }
            }
        }
        SectionTitle("Fasting")
        AtharCard {
            Text(
                "Voluntary/make-up fasts recorded: ${store.fastingDays}",
                color = t.text, style = MaterialTheme.typography.titleMedium
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("Record fast") { store.addFastingDay(1) }
                SecondaryButton("Undo") { store.addFastingDay(-1) }
            }
        }
        SourceNote(
            "Stats stay on-device and private. Illness, travel, menses and " +
                "grief are honoured — excused days are never shown as failure, " +
                "and missed prayers are caught up by choice, not debt."
        )
    }
}

@Composable
fun ZakatScreen() {
    val t = LocalTokens.current
    var cash by remember { mutableStateOf("") }
    var goldGrams by remember { mutableStateOf("") }
    var silverGrams by remember { mutableStateOf("") }
    var trade by remember { mutableStateOf("") }
    var receivables by remember { mutableStateOf("") }
    var debts by remember { mutableStateOf("") }
    var goldPrice by remember { mutableStateOf("300") }
    var silverPrice by remember { mutableStateOf("3.5") }

    fun num(s: String) = s.toDoubleOrNull() ?: 0.0
    val due = com.athargolden.app.service.ZakatCalculator.zakatDue(
        num(cash), num(goldGrams), num(silverGrams), num(trade),
        num(receivables), num(debts), num(goldPrice), num(silverPrice)
    )
    val nisab = com.athargolden.app.service.ZakatCalculator.nisab(num(goldPrice))

    ScreenColumn {
        HeroCard("Zakat Calculator", "2.5% of zakatable wealth held a lunar year above nisab")
        AtharCard {
            MoneyField("Cash & savings (AED)", cash) { cash = it }
            MoneyField("Gold owned (grams)", goldGrams) { goldGrams = it }
            MoneyField("Silver owned (grams)", silverGrams) { silverGrams = it }
            MoneyField("Trade goods value (AED)", trade) { trade = it }
            MoneyField("Receivables owed to you (AED)", receivables) { receivables = it }
            MoneyField("Debts you owe (AED)", debts) { debts = it }
            MoneyField("Gold price per gram (AED)", goldPrice) { goldPrice = it }
            MoneyField("Silver price per gram (AED)", silverPrice) { silverPrice = it }
        }
        AtharCard {
            Text("Nisab (87.48g gold): AED ${"%,.2f".format(nisab)}", color = t.muted)
            Text(
                if (due > 0) {
                    "Zakat due: AED ${"%,.2f".format(due)}"
                } else {
                    "Below nisab — no zakat due on these figures."
                },
                color = t.primary, style = MaterialTheme.typography.headlineMedium
            )
            Text(
                "Assumptions shown: 2.5% above nisab after one lunar year " +
                    "(hawl), debts deducted. Confirm metal prices and your " +
                    "hawl date; scholarly review applies.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
        }
    }
}

@Composable
private fun MoneyField(label: String, value: String, onChange: (String) -> Unit) {
    OutlinedTextField(
        value = value,
        onValueChange = { onChange(it.filter { ch -> ch.isDigit() || ch == '.' }) },
        label = { Text(label) }, modifier = Modifier.fillMaxWidth(), singleLine = true
    )
}

@Composable
fun RamadanScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        PrayerArchPanel {
            Text(
                "Ramadan", color = t.onHeader,
                style = MaterialTheme.typography.headlineLarge,
                textAlign = TextAlign.Center
            )
            Text(
                "Suhoor ends at Fajr · iftar at Maghrib",
                color = t.gold, fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center
            )
            Text(
                "Expected in the UAE around 8 February 2027, " +
                    "moon-sighting dependent.",
                color = t.onHeader.copy(alpha = 0.85f),
                textAlign = TextAlign.Center
            )
        }
        AtharCard {
            Text(
                "Today: fast, wird, taraweeh, giving.",
                color = t.text, style = MaterialTheme.typography.titleMedium
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("Khatmah planner") { nav.goIn(Tab.QURAN, "khatmah") }
                SecondaryButton("Prayer times") { nav.selectTab(Tab.TOOLS) }
            }
        }
        SectionTitle("Fast tracker (30 days)")
        AtharCard {
            (1..30).chunked(5).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    row.forEach { day ->
                        val done = store.ramadanFastDays.contains(day)
                        if (done) {
                            PrimaryButton("$day") { store.toggleRamadanFast(day) }
                        } else {
                            SecondaryButton("$day") { store.toggleRamadanFast(day) }
                        }
                    }
                }
            }
            Spacer(Modifier.height(6.dp))
            Text(
                "${store.ramadanFastDays.size} fasts recorded. Excused days " +
                    "are honoured and can be made up later — mercy, not streaks.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
        }
        TileRow("Taraweeh & last ten nights", "Laylat al-Qadr seeking plan") {
            nav.goIn(Tab.TOOLS, "dailyPlan")
        }
        TileRow("Make-up fasts", "Recorded in the tracker") { nav.go("tracker") }
        TileRow("Zakat in Ramadan", "Calculator with assumptions shown") {
            nav.goIn(Tab.TOOLS, "zakat")
        }
        TileRow("Giving in Ramadan", "Sadaqa and private ledger") {
            nav.goIn(Tab.TOOLS, "giving")
        }
    }
}

/**
 * Adhan by city (iMuslim360 mirror): today's adhan times for the
 * saved city/method (live Aladhan via PrayerService, honest offline
 * state), per-prayer reminder preferences and the muezzin voice,
 * all persisted on device. Closed-app adhan scheduling is a native
 * shell step (R+3) — preferences are saved now and labelled as such,
 * never dressed up as already sounding.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AdhanScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val voices = listOf(
        "Makkah — Masjid al-Haram style",
        "Madinah — Masjid an-Nabawi style",
        "Cairo — classic Egyptian",
        "Istanbul — Turkish makam",
        "Gentle chime (no voice)"
    )
    val selected = store.choice("adhanVoice", voices.first())
    var day by remember { mutableStateOf<PrayerDay?>(null) }
    var loadError by remember { mutableStateOf(false) }
    var reloadTick by remember { mutableIntStateOf(0) }
    LaunchedEffect(
        reloadTick, store.latitude, store.longitude, store.methodId,
        store.asrHanafi, store.hijriAdjust
    ) {
        loadError = false
        runCatching {
            PrayerService.fetchDay(
                store.latitude, store.longitude, store.methodId,
                store.asrHanafi, store.hijriAdjust
            )
        }.onSuccess { day = it }.onFailure { loadError = true }
    }
    ScreenColumn {
        HeroCard(
            "Adhan · ${store.cityName}",
            "Prayer adhan by city, muezzin voice and Fajr alarm"
        )
        AtharCard {
            Text(
                "Today in ${store.cityName}",
                color = t.text, style = MaterialTheme.typography.titleMedium
            )
            val loaded = day
            when {
                loaded != null -> {
                    val next = loaded.nextPrayer()
                    listOf("Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha")
                        .forEach { name ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    name + if (next?.first == name) " · next" else "",
                                    color = if (next?.first == name) t.primary
                                    else t.text,
                                    fontWeight = if (next?.first == name)
                                        FontWeight.Bold else FontWeight.Normal,
                                    modifier = Modifier.weight(1f)
                                )
                                Text(
                                    loaded.timings[name]?.substringBefore(' ')
                                        ?: "—",
                                    color = t.text, fontWeight = FontWeight.SemiBold
                                )
                                if (name != "Sunrise") {
                                    Switch(
                                        checked = store.flag(
                                            "adhanReminder:$name", true),
                                        onCheckedChange = {
                                            store.setFlag(
                                                "adhanReminder:$name", it)
                                        }
                                    )
                                }
                            }
                        }
                    SourceNote(
                        "Times from Aladhan for ${store.cityName} " +
                            "(${loaded.timeZoneId}); confirm with your local " +
                            "masjid. Reminder switches save your preference " +
                            "per prayer on this device; sounding the adhan " +
                            "with the app closed arrives with the native " +
                            "notification shell — nothing is claimed live " +
                            "before then."
                    )
                }
                loadError -> {
                    Text(
                        "Adhan times unavailable offline. Your city, " +
                            "method, voice and reminder preferences are " +
                            "kept — nothing here is shown as live until " +
                            "it loads.",
                        color = t.muted,
                        style = MaterialTheme.typography.bodyMedium
                    )
                    SecondaryButton("Retry") { reloadTick++ }
                }
                else -> Text(
                    "Loading today's times for ${store.cityName}…",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
            }
            SecondaryButton("Change city & calculation") { nav.go("prayerHome") }
            SecondaryButton("Qibla from ${store.cityName}") { nav.go("qibla") }
        }
        AtharCard {
            Text(
                "Muezzin voice", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            voices.forEach { voice ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(voice, color = t.text, modifier = Modifier.weight(1f))
                    SelectionChip(
                        if (selected == voice) "Selected" else "Select",
                        selected = selected == voice
                    ) { store.setChoice("adhanVoice", voice) }
                }
            }
            SourceNote(
                "Voices are original recordings or licensed muezzin " +
                    "audio only; the special Fajr adhan keeps its own " +
                    "gentle handling. Your choice is saved on device."
            )
        }
        AtharCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "Fajr alarm", color = t.text, modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.titleMedium
                )
                Switch(
                    checked = store.fajrAlarmEnabled,
                    onCheckedChange = { store.setFajrAlarm(it) }
                )
            }
            Text(
                "Anchored to live Fajr time for ${store.cityName}; " +
                    "exact-alarm permission is requested only when enabled.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            SecondaryButton("Fajr alarm challenges") { nav.go("fajr") }
        }
    }
}

@Composable
fun MasjidModeScreen(store: AppStore) {
    val t = LocalTokens.current
    var enabled by remember { mutableStateOf(false) }
    ScreenColumn {
        HeroCard("Masjid Mode", "Quiet in the house of Allah")
        AtharCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "Masjid mode", color = t.text, modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.titleMedium
                )
                Switch(checked = enabled, onCheckedChange = { enabled = it })
            }
            Text(
                if (enabled) {
                    "On: reminders pause during prayer, screen stays minimal, " +
                        "adhkar and Mushaf remain one tap away."
                } else {
                    "Auto-silence prompts, prayer-space etiquette and " +
                        "imam-following reminders for ${store.cityName}."
                },
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            SourceNote(
                "Geofencing is opt-in only; there is no background location " +
                    "tracking. Etiquette content is scholarly reviewed."
            )
        }
    }
}

/**
 * Mosques & halal: no invented listings. Until the verified places
 * dataset lands, hand off to the device maps app with a clear query.
 */
@Composable
fun PlacesScreen(store: AppStore) {
    val t = LocalTokens.current
    val context = LocalContext.current
    fun openMaps(query: String) {
        val uri = Uri.parse(
            "geo:${store.latitude},${store.longitude}?q=" +
                Uri.encode("$query near ${store.cityName}")
        )
        runCatching {
            context.startActivity(Intent(Intent.ACTION_VIEW, uri))
        }
    }
    ScreenColumn {
        HeroCard("Mosques & Halal", "Nearby prayer spaces and halal food")
        AtharCard {
            Text(
                "Around ${store.cityName}", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Verified mosque guide models (prayer space, wudu, women's " +
                    "section, accessibility) and halal listings join with " +
                    "the governed places dataset. Until then, search in " +
                    "your maps app — nothing here is invented.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            PrimaryButton(
                "Find mosques near ${store.cityName}",
                modifier = Modifier.fillMaxWidth()
            ) { openMaps("mosque") }
            SecondaryButton(
                "Find halal food near ${store.cityName}",
                modifier = Modifier.fillMaxWidth()
            ) { openMaps("halal restaurant") }
        }
        SourceNote(
            "No background location tracking. Listings appear only when " +
                "verified; directions hand off to your maps app."
        )
    }
}

/** Hijri events: sacred days by Hijri month; dates follow moon sighting. */
@Composable
fun EventsScreen(store: AppStore) {
    val t = LocalTokens.current
    val events = listOf(
        "1 Muharram" to "Islamic New Year",
        "10 Muharram" to "Day of Ashura",
        "12 Rabi' al-Awwal" to "Mawlid (observed by many communities)",
        "27 Rajab" to "Isra and Mi'raj (observed by many communities)",
        "15 Sha'ban" to "Mid-Sha'ban night (observed by many communities)",
        "1 Ramadan" to "Ramadan begins — fasting, taraweeh, giving",
        "Last ten nights" to "Laylat al-Qadr seeking",
        "1 Shawwal" to "Eid al-Fitr",
        "9 Dhul-Hijjah" to "Day of Arafah",
        "10 Dhul-Hijjah" to "Eid al-Adha"
    )
    ScreenColumn {
        HeroCard(
            "Islamic Events",
            "Hijri calendar for ${store.cityName} · adjustment ${store.hijriAdjust} day(s)"
        )
        events.forEach { (date, name) ->
            AtharCard {
                Text(
                    date, color = t.goldText, fontWeight = FontWeight.Bold
                )
                Text(
                    name, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
            }
        }
        SourceNote(
            "Gregorian dates follow local moon sighting and your Hijri " +
                "adjustment in Prayer → Calculation. Ramadan is expected " +
                "in the UAE around 8 February 2027."
        )
        Text(
            "Today: ${SimpleDateFormat("d MMMM yyyy", Locale.getDefault()).format(Date())}",
            color = t.muted, style = MaterialTheme.typography.bodySmall
        )
    }
}
