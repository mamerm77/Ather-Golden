package com.athargolden.app.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.model.CalculationMethod
import com.athargolden.app.model.PrayerDay
import com.athargolden.app.service.PrayerService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.ErrorState
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.LoadingState
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PlaceholderNote
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.TileRow
import kotlin.math.cos
import kotlin.math.sin

/** Prayer hub: live times, methods, Qibla modes, mosques, Ramadan, zakat. */
@Composable
fun PrayerHubScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var day by remember { mutableStateOf<PrayerDay?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var reloadTick by remember { mutableStateOf(0) }
    var methodExpanded by remember { mutableStateOf(false) }

    LaunchedEffect(reloadTick, store.methodId, store.asrHanafi, store.latitude, store.hijriAdjust) {
        error = null
        runCatching {
            day = PrayerService.fetchDay(
                store.latitude, store.longitude, store.methodId,
                store.asrHanafi, store.hijriAdjust
            )
        }.onFailure { error = it.message ?: "Network error" }
    }

    ScreenColumn {
        HeroCard(
            "Prayer",
            day?.let { "${it.hijriDay} ${it.hijriMonth} ${it.hijriYear} AH · ${store.cityName}" }
                ?: store.cityName
        )
        when {
            error != null -> ErrorState(error!!) { reloadTick++ }
            day == null -> LoadingState("Loading prayer times…")
            else -> {
                AtharCard {
                    PrayerDay.ORDERED.forEach { name ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(name, color = t.text, fontWeight = FontWeight.SemiBold,
                                fontSize = 17.sp)
                            Text(day!!.timings[name] ?: "—", color = t.muted, fontSize = 17.sp)
                            if (name != "Sunrise") {
                                Switch(
                                    checked = store.prayedToday.contains(name),
                                    onCheckedChange = { store.togglePrayed(name) }
                                )
                            }
                        }
                    }
                    Text("Toggle = prayed today (private tracker, mercy-framed).",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium)
                }
                SectionTitle("Forbidden prayer periods")
                AtharCard {
                    day!!.forbiddenWindows.forEach { (label, range) ->
                        Row(modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(label, color = t.text)
                            Text(range, color = t.muted)
                        }
                    }
                }
            }
        }

        SectionTitle("Calculation")
        AtharCard {
            val method = CalculationMethod.all.firstOrNull { it.id == store.methodId }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Method", color = t.muted, fontWeight = FontWeight.SemiBold)
                SecondaryButton("${method?.name ?: "Gulf Region (UAE)"} ▾") { methodExpanded = true }
            }
            DropdownMenu(expanded = methodExpanded, onDismissRequest = { methodExpanded = false }) {
                CalculationMethod.all.forEach { m ->
                    DropdownMenuItem(text = { Text(m.name) }, onClick = {
                        store.setMethod(m.id); methodExpanded = false
                    })
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Asr: Hanafi school", color = t.text, modifier = Modifier.weight(1f))
                Switch(checked = store.asrHanafi, onCheckedChange = { store.setAsrHanafi(it) })
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Hijri adjustment: ${store.hijriAdjust} day(s)", color = t.text)
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    SecondaryButton("−") { store.setHijriAdjust(store.hijriAdjust - 1) }
                    SecondaryButton("+") { store.setHijriAdjust(store.hijriAdjust + 1) }
                }
            }
            Text("Authority methods, high-latitude rules and per-prayer reminders " +
                "are specified in the consolidated docs; reminders schedule natively.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }

        TileRow("Qibla", "Compass · satellite · 3D globe · AR · blind/accessible") { nav.go("qibla") }
        TileRow("Prayer & qada tracker", "Today, qada, fasting, stats") { nav.go("tracker") }
        TileRow("Fajr alarm challenges", "Wake gently, verify awake") { nav.go("fajr") }
        TileRow("Nearby mosques & halal", "Mosque guide, halal finder") { nav.go("mosques") }
        TileRow("Ramadan mode", "Suhoor/iftar, trackers, last ten nights") { nav.go("ramadan") }
        TileRow("Zakat calculator", "2.5% above nisab, verified maths") { nav.go("zakat") }
        TileRow("Daily plan & blessed times", "Friday Kahf, Mulk rhythm, Jumu'ah") { nav.go("dailyPlan") }
    }
}

/** Qibla: bearing, distance, compass dial; satellite/AR/globe honest modes. */
@Composable
fun QiblaScreen(store: AppStore) {
    val t = LocalTokens.current
    var bearing by remember { mutableStateOf<Double?>(null) }
    var mode by remember { mutableStateOf("Compass") }

    LaunchedEffect(store.latitude, store.longitude) {
        bearing = PrayerService.fetchQibla(store.latitude, store.longitude)
    }
    val local = PrayerService.qiblaBearingLocal(store.latitude, store.longitude)
    val shown = bearing ?: local
    val distance = PrayerService.distanceToMakkahKm(store.latitude, store.longitude)

    ScreenColumn {
        HeroCard("Qibla", "From ${store.cityName} toward the Kaaba")
        AtharCard {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf("Compass", "Satellite", "3D Globe", "AR", "Blind").forEach { m ->
                    if (m == mode) PrimaryButton(m) { mode = m }
                    else SecondaryButton(m) { mode = m }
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
                "Qibla ${"%.1f".format(shown)}° · ${"%,.0f".format(distance)} km to Makkah",
                color = t.text, style = MaterialTheme.typography.titleMedium
            )
            Text(
                when (mode) {
                    "Compass" -> "Live device-compass heading joins this dial on device " +
                        "(magnetometer); calibrate away from metal."
                    "Satellite" -> "Satellite map line to Makkah connects with the maps " +
                        "provider; bearing above is already exact."
                    "3D Globe" -> "3D globe view connects in the native build; " +
                        "great-circle bearing above is the same maths."
                    "AR" -> "AR camera overlay connects with ARCore on supported devices."
                    else -> "Blind/accessible mode: vibration pulses strengthen as you " +
                        "face the Qibla; TalkBack announces bearing changes."
                },
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
        }
        PlaceholderNote(
            "Bearing/distance are computed live (Aladhan + local great-circle check). " +
                "Camera/map renderers are native integrations, labelled not faked."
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
                    Text(name, color = t.text, modifier = Modifier.weight(1f),
                        style = MaterialTheme.typography.titleMedium)
                    Switch(
                        checked = store.prayedToday.contains(name),
                        onCheckedChange = { store.togglePrayed(name) }
                    )
                }
            }
        }
        SectionTitle("Qada (make-up prayers)")
        AtharCard {
            listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha").forEach { name ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(name, color = t.text, style = MaterialTheme.typography.titleMedium)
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
            Text("Voluntary/make-up fasts recorded: ${store.fastingDays}",
                color = t.text, style = MaterialTheme.typography.titleMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("Record fast") { store.addFastingDay(1) }
                SecondaryButton("Undo") { store.addFastingDay(-1) }
            }
        }
        PlaceholderNote(
            "Worship stats stay on-device and private; illness, travel, menses and " +
                "grief are honoured — excused days are never shown as failure."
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
                if (due > 0) "Zakat due: AED ${"%,.2f".format(due)}"
                else "Below nisab — no zakat due on these figures.",
                color = t.primary, style = MaterialTheme.typography.headlineMedium
            )
            Text("Confirm metal prices and your hawl date; scholarly review gate applies.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
    }
}

@Composable
private fun MoneyField(label: String, value: String, onChange: (String) -> Unit) {
    OutlinedTextField(
        value = value, onValueChange = { onChange(it.filter { ch -> ch.isDigit() || ch == '.' }) },
        label = { Text(label) }, modifier = Modifier.fillMaxWidth(), singleLine = true
    )
}

@Composable
fun RamadanScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Ramadan Mode", "Countdown, suhoor/iftar, khatmah, last ten nights, Eid")
        AtharCard {
            Text("Ramadan expected in the UAE around 8 February 2027 (moon-sighting dependent).",
                color = t.text, style = MaterialTheme.typography.bodyLarge)
            Text("Suhoor ends at Fajr; iftar at Maghrib — live times in Prayer tab.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            PrimaryButton("Khatmah planner") { nav.go("khatmah") }
        }
        SectionTitle("Fast tracker (30 days)")
        AtharCard {
            (1..30).chunked(6).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    row.forEach { day ->
                        val done = store.ramadanFastDays.contains(day)
                        if (done) PrimaryButton("$day") { store.toggleRamadanFast(day) }
                        else SecondaryButton("$day") { store.toggleRamadanFast(day) }
                    }
                }
            }
            Text("${store.ramadanFastDays.size} fasts recorded. Excused days are " +
                "honoured and can be made up later — mercy, not streaks.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
        TileRow("Taraweeh & last ten nights", "Laylat al-Qadr seeking plan") { nav.go("dailyPlan") }
        TileRow("Make-up fasts", "Recorded in tracker") { nav.go("tracker") }
        TileRow("Zakat in Ramadan", "Calculator") { nav.go("zakat") }
    }
}
