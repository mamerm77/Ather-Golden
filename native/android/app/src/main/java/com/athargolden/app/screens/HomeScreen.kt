package com.athargolden.app.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.model.Ayah
import com.athargolden.app.model.CalculationMethod
import com.athargolden.app.model.PrayerDay
import com.athargolden.app.service.KhatmahPlanner
import com.athargolden.app.service.PrayerService
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.ArchBand
import com.athargolden.app.ui.ArabicText
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.CompletionArch
import com.athargolden.app.ui.CoreGrid
import com.athargolden.app.ui.CoreTileItem
import com.athargolden.app.ui.ErrorState
import com.athargolden.app.ui.HubColumn
import com.athargolden.app.ui.LoadingState
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PrayerArchPanel
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.QuietFooter
import com.athargolden.app.ui.ScriptureCard
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.Tab
import com.athargolden.app.ui.TileRow
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * Home is the day, not a directory (blueprint 4.2). Fixed spine:
 * prayer hero (arch) -> due azkar -> wird -> daily ayah (cream) ->
 * tracker strip -> istighfar Begin/Resume -> Continue doors.
 * Completed steps collapse to quiet doors; the next due thing rises.
 * Then the shared four bands: core grid, grouped list, quiet footer.
 */
@Composable
fun HomeScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var prayerDay by remember { mutableStateOf<PrayerDay?>(null) }
    var dailyRef by remember { mutableStateOf("") }
    var dailyAyah by remember { mutableStateOf<Ayah?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var reloadTick by remember { mutableIntStateOf(0) }

    LaunchedEffect(reloadTick, store.methodId, store.asrHanafi, store.latitude) {
        error = null
        runCatching {
            prayerDay = PrayerService.fetchDay(
                store.latitude, store.longitude, store.methodId,
                store.asrHanafi, store.hijriAdjust
            )
            val (ref, ayah) = QuranService.fetchDailyAyah(store.translationEdition)
            dailyRef = ref; dailyAyah = ayah
        }.onFailure { error = it.message ?: "Network error" }
    }

    // Due set from Dubai prayer boundaries/timezone, not device clock.
    val dueSetFromDay = prayerDay?.dueAzkarSetId()
        ?: PrayerDay.dueAzkarSetIdDubaiClock()
    val isFriday = (prayerDay?.calendar() ?: Calendar.getInstance(java.util.TimeZone.getTimeZone("Asia/Dubai"))).get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
    val dueSet = dueSetFromDay
    val dueTitle = when (dueSet) {
        "morning" -> "Morning adhkar"
        "evening" -> "Evening adhkar"
        else -> "After-salah azkar"
    }
    val dueRoute = when (dueSet) {
        "morning" -> "adhkarMorning"
        "evening" -> "adhkarEvening"
        else -> "adhkarAfterSalah"
    }
    val todayKey = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
    val azkarDone = store.azkarDoneKey == "$todayKey-$dueSet"
    val wirdDone = store.wirdDoneDate == todayKey
    val inRamadan = prayerDay?.hijriMonth?.contains("Ramadan", ignoreCase = true) == true

    HubColumn(
        simpleMode = store.simpleMode,
        resume = {
            // 1 · Prayer hero — the mihrab arch means prayer.
            val day = prayerDay
            PrayerArchPanel {
                Text(
                    "أثر", color = t.gold, fontSize = 30.sp,
                    fontWeight = FontWeight.Bold, textAlign = TextAlign.Center
                )
                if (day != null) {
                    Text(
                        "${day.hijriDay} ${day.hijriMonth} ${day.hijriYear} AH · ${store.cityName}",
                        color = t.onHeader.copy(alpha = 0.85f),
                        style = MaterialTheme.typography.bodyMedium,
                        textAlign = TextAlign.Center
                    )
                    day.nextPrayer()?.let { (name, date) ->
                        val fmt = SimpleDateFormat("HH:mm", Locale.getDefault())
                        Text(
                            name, color = t.onHeader,
                            style = MaterialTheme.typography.headlineLarge,
                            textAlign = TextAlign.Center
                        )
                        Text(
                            "${fmt.format(date)} · ${countdownLabel(date)}",
                            color = t.gold, fontSize = 22.sp,
                            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center
                        )
                    }
                    val method = CalculationMethod.all
                        .firstOrNull { it.id == store.methodId }?.name ?: ""
                    Text(
                        "$method · ${if (store.asrHanafi) "Hanafi Asr" else "Standard Asr"}",
                        color = t.onHeader.copy(alpha = 0.75f),
                        style = MaterialTheme.typography.bodySmall,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(6.dp))
                    val last = lastPrayerName(day)
                    if (last != null && last !in store.prayedToday &&
                        last !in store.excusedToday
                    ) {
                        PrimaryButton("Mark $last prayed") { store.markPrayed(last) }
                        SecondaryButton("Prayer times", onDark = true) { nav.selectTab(Tab.TOOLS) }
                    } else {
                        PrimaryButton("Prayer times") { nav.selectTab(Tab.TOOLS) }
                    }
                } else if (error != null) {
                    Text(
                        "Prayer times unavailable offline — saved settings kept.",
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
            if (error != null && prayerDay == null) {
                ErrorState(error!!) { reloadTick++ }
            }

            if (inRamadan) {
                AtharCard(onClick = { nav.goIn(Tab.TOOLS, "ramadan") }) {
                    Text(
                        "Ramadan", color = t.text,
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        "Suhoor ends at Fajr · iftar at Maghrib · taraweeh and giving tonight.",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
            if (isFriday) {
                TileRow("Friday — Surah Al-Kahf", "Jumu'ah card · salawat · Kahf before Maghrib") {
                    nav.openReader(18, store.selectedEditionId, modalFromHome = true)
                }
            }

            // 2 · Due azkar door (time-labelled, remembered length).
            if (azkarDone) {
                AtharCard(onClick = { nav.go(dueRoute) }) {
                    CompletionArch("$dueTitle complete — may it be accepted.")
                }
            } else {
                AtharCard(onClick = { nav.go(dueRoute) }) {
                    Text(
                        dueTitle, color = t.text,
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        "Due now · about ${store.azkarMinutes} min · counted inline, " +
                            "exact resume if interrupted.",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium
                    )
                    PrimaryButton("Begin $dueTitle") { nav.go(dueRoute) }
                }
            }

            // 3 · Wird card (sand, gold progress rule, one Resume).
            AtharCard {
                Text(
                    "Today's wird · page ${store.khatmahPage} of 604",
                    color = t.text, style = MaterialTheme.typography.titleMedium
                )
                val progress = (store.khatmahPage / 604f).coerceIn(0f, 1f)
                Box(
                    modifier = Modifier
                        .fillMaxWidth().height(3.dp)
                        .clip(CircleShape).background(t.border)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(progress).height(3.dp)
                            .background(t.gold)
                    )
                }
                Text(
                    if (wirdDone) {
                        "Today's portion read. Tomorrow's portion is ready when you are."
                    } else {
                        "Khatmah in ${store.khatmahDays} days ≈ " +
                            "${"%.1f".format(KhatmahPlanner.pagesPerDay(store.khatmahDays))} " +
                            "pages/day. Missed a day? Catch up by choice — no debt, no red."
                    },
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    PrimaryButton(if (wirdDone) "Read more" else "Resume wird") {
                        nav.openReader(
                            store.lastSurah, store.selectedEditionId,
                            store.lastAyah, modalFromHome = true
                        )
                    }
                    SecondaryButton("Khatmah plan") { nav.goIn(Tab.QURAN, "khatmah") }
                }
            }

            // 4 · Daily ayah — cream scripture, shallow arch band.
            val ayah = dailyAyah
            if (ayah != null) {
                ArchBand(scripture = true) {
                    Text(
                        "Daily ayah · $dailyRef", color = t.goldText,
                        style = MaterialTheme.typography.labelLarge,
                        textAlign = TextAlign.Center
                    )
                }
                ScriptureCard {
                    ArabicText(ayah.arabic, 28f)
                    if (ayah.translation.isNotBlank()) {
                        Text(
                            ayah.translation, color = t.mushafText,
                            style = MaterialTheme.typography.bodyLarge
                        )
                    }
                    Text(
                        "Uthmani text · ${store.translationEdition} translation",
                        color = t.muted, style = MaterialTheme.typography.bodySmall
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        PrimaryButton("Read in context") {
                            val surah = dailyRef.substringBefore(':').toIntOrNull() ?: 1
                            val ayahNo = dailyRef.substringAfter(':').toIntOrNull() ?: 1
                            nav.openReader(
                                surah, store.selectedEditionId, ayahNo,
                                modalFromHome = true
                            )
                        }
                        SecondaryButton("Ayah deck") { nav.go("ayahDeck") }
                    }
                }
            } else if (error == null) {
                LoadingState("Loading today's ayah…")
            }

            // 5 · Tracker strip — neutral ink, excused honoured.
            AtharCard(onClick = { nav.goIn(Tab.TOOLS, "tracker") }) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha").forEach { name ->
                        val done = name in store.prayedToday
                        val excused = name in store.excusedToday
                        Box(
                            modifier = Modifier
                                .size(40.dp).clip(CircleShape)
                                .background(if (done) t.primary else t.surface)
                                .border(
                                    1.dp,
                                    if (done || excused) t.gold else t.border,
                                    CircleShape
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                when {
                                    done -> "✓"
                                    excused -> "–"
                                    else -> name.take(1)
                                },
                                color = if (done) Color.White else t.muted,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
                Text(
                    "Today's prayers — private, mercy-framed, never ranked.",
                    color = t.muted, style = MaterialTheme.typography.bodySmall
                )
            }

            // 6 · Istighfar Begin/Resume — one tap to counting.
            AtharCard {
                Text(
                    "Istighfar", color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
                    color = t.goldText, fontSize = 20.sp, textAlign = TextAlign.End,
                    modifier = Modifier.fillMaxWidth()
                )
                Text(
                    "Lifetime ${store.istighfarLifetime} · private, unranked, " +
                        "counts hidden on share by default.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                PrimaryButton(
                    if (store.istighfarLifetime > 0) "Resume istighfar" else "Begin istighfar"
                ) { nav.go("istighfar") }
            }
        },
        core = {
            SectionTitle("Today, learn, give")
            CoreGrid(
                listOf(
                    CoreTileItem("Daily plan", "Blessed times & rhythm", "☀") {
                        nav.go("dailyPlan")
                    },
                    CoreTileItem("Ayah deck", "Flip, reflect, return", "۞") {
                        nav.go("ayahDeck")
                    },
                    CoreTileItem("Learn", "Hadith, seerah, academy", "✦") {
                        nav.go("academy")
                    },
                    CoreTileItem("Guide", "Sourced, guardrailed help", "؟") {
                        nav.go("guide")
                    },
                    CoreTileItem("Zakat", "Calculator, assumptions shown", "◈") {
                        nav.goIn(Tab.TOOLS, "zakat")
                    },
                    CoreTileItem("Giving", "Sadaqa & private ledger", "♥") {
                        nav.goIn(Tab.TOOLS, "giving")
                    }
                )
            )
        },
        grouped = {
            SectionTitle("Rhythm")
            TileRow("Kahf Friday · Mulk nightly", "Weekly rhythm, gentle reminders") {
                nav.go("dailyPlan")
            }
            TileRow("Blessed times", "Last third, Friday hour, sacred days") {
                nav.go("blessed")
            }
            TileRow("Past days", "Daily ayah archive") { nav.go("dailyArchive") }
            TileRow("Ayah for my heart", "A verse for what you carry") {
                nav.go("ayahHeart")
            }

            SectionTitle("Learn")
            TileRow("Hadith", "9 collections, authenticity-labelled") { nav.go("hadith") }
            TileRow("Seerah", "Routes, timeline, collections") { nav.go("seerah") }
            TileRow("Kids stories & Qaida", "Stories, letters, gentle memorisation") {
                nav.go("kids")
            }
            TileRow("Academy & foundations", "Pathways from first letters") {
                nav.go("academy")
            }
            TileRow("E-library", "Reviewed long-form reading") { nav.go("eLibrary") }

            SectionTitle("Give & explore")
            TileRow("Zakat calculator", "2.5% above nisab") { nav.goIn(Tab.TOOLS, "zakat") }
            TileRow("Sadaqa & giving ledger", "Give quietly, record privately") {
                nav.goIn(Tab.TOOLS, "giving")
            }
            TileRow("Mosques & halal", "Nearby prayer spaces and halal food") {
                nav.goIn(Tab.TOOLS, "places")
            }
            TileRow("Islamic events", "Hijri calendar and sacred days") {
                nav.go("events")
            }
            TileRow("Family circle", "Shared khatmah, majlis, dua for one another") {
                nav.goIn(Tab.TOOLS, "family")
            }
        },
        footer = {
            QuietFooter(
                "Sincerity · Presence · Mercy — no ads in worship, no streak shame, " +
                    "sacred content free forever. Works offline for prayer, azkar and counting."
            ) { nav.openSearch() }
        }
    )
}

private fun countdownLabel(target: Date): String {
    val diffMs = target.time - System.currentTimeMillis()
    if (diffMs <= 0) return "now"
    val minutes = (diffMs / 60_000).toInt()
    val hours = minutes / 60
    val mins = minutes % 60
    return if (hours > 0) "in ${hours}h ${mins}m" else "in ${mins}m"
}

private fun lastPrayerName(day: PrayerDay): String? {
    val now = Date()
    return listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha")
        .lastOrNull { name ->
            val at = day.timings[name]?.let { PrayerDay.dateToday(it) }
            at != null && at.before(now)
        }
}
