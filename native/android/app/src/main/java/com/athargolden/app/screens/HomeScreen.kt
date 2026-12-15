package com.athargolden.app.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import com.athargolden.app.data.AppStore
import com.athargolden.app.model.Ayah
import com.athargolden.app.model.PrayerDay
import com.athargolden.app.service.KhatmahPlanner
import com.athargolden.app.service.PrayerService
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.ArabicText
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.ErrorState
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.LoadingState
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.TileRow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Home: ATHAR hero, live prayer/Hijri, daily ayah, wird, istighfar, hubs. */
@Composable
fun HomeScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var prayerDay by remember { mutableStateOf<PrayerDay?>(null) }
    var dailyRef by remember { mutableStateOf("") }
    var dailyAyah by remember { mutableStateOf<Ayah?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var reloadTick by remember { mutableStateOf(0) }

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

    ScreenColumn {
        HeroCard(
            title = "ATHAR Golden",
            subtitle = "Golden design main · every good feature, one calm app"
        ) {
            val day = prayerDay
            if (day != null) {
                val hijri = "${day.hijriDay} ${day.hijriMonth} ${day.hijriYear} AH"
                Text("$hijri · ${store.cityName}", color = t.gold,
                    style = MaterialTheme.typography.titleMedium)
                day.nextPrayer()?.let { (name, date) ->
                    val fmt = SimpleDateFormat("HH:mm", Locale.getDefault())
                    Text("Next: $name at ${fmt.format(date)}",
                        color = androidx.compose.ui.graphics.Color.White,
                        style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        when {
            error != null -> ErrorState(error!!) { reloadTick++ }
            prayerDay == null -> LoadingState("Loading prayer times and daily ayah…")
            else -> {
                SectionTitle("Today's prayers — ${store.cityName}")
                AtharCard {
                    PrayerDay.ORDERED.forEach { name ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(name, color = t.text, fontWeight = FontWeight.SemiBold)
                            Text(prayerDay!!.timings[name] ?: "—", color = t.muted)
                        }
                    }
                }
            }
        }

        dailyAyah?.let { ayah ->
            SectionTitle("Daily ayah · $dailyRef")
            AtharCard {
                ArabicText(ayah.arabic, 26f)
                if (ayah.translation.isNotBlank()) {
                    Text(ayah.translation, color = t.text, style = MaterialTheme.typography.bodyLarge)
                }
                Text("Source: AlQuran Cloud (Uthmani + ${store.translationEdition})",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    PrimaryButton("Read in context") {
                        val surah = dailyRef.substringBefore(':').toIntOrNull() ?: 1
                        nav.openReader(surah)
                    }
                    SecondaryButton("Ayah deck") { nav.go("ayahDeck") }
                }
            }
        }

        SectionTitle("Your journey")
        AtharCard {
            Text("Istighfar lifetime: ${store.istighfarLifetime}", color = t.text,
                style = MaterialTheme.typography.titleMedium)
            Text("A trace that grows with sincerity — counts stay private, never ranked.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("+1 Astaghfirullah") { store.addIstighfar() }
                SecondaryButton("Island journey") { nav.go("istighfar") }
            }
        }
        AtharCard {
            val perDay = KhatmahPlanner.pagesPerDay(store.khatmahDays)
            Text("Daily wird: page ${store.khatmahPage} of 604", color = t.text,
                style = MaterialTheme.typography.titleMedium)
            Text("Khatmah in ${store.khatmahDays} days ≈ ${"%.1f".format(perDay)} pages/day. " +
                "Missed a day? Mercy catch-up spreads the rest gently.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("Continue reading") { nav.openReader(store.lastSurah) }
                SecondaryButton("Khatmah planner") { nav.go("khatmah") }
            }
        }

        SectionTitle("Explore")
        TileRow("Mushaf Library", "Hafs · Warsh · King Fahd · Qaloon · Indo-Pak + 9 more") {
            nav.go("mushafLibrary")
        }
        TileRow("Ramadan mode", "Countdown, fast & Taraweeh trackers, last ten nights") {
            nav.go("ramadan")
        }
        TileRow("Calm Now", "Breathing, meditation, sleep") { nav.go("calm") }
        TileRow("Feature Index", "All 144 features by source app") { nav.selectTab(com.athargolden.app.ui.Tab.INDEX) }
        TileRow("Designs", "Golden main + 16 selectable packs") { nav.selectTab(com.athargolden.app.ui.Tab.DESIGNS) }

        Text(
            "Sincerity · Presence · Mercy — no ads in worship, no punitive streaks, " +
                "no premium-gating sacred content.",
            color = t.muted, style = MaterialTheme.typography.bodyMedium
        )
        Text("Updated ${SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date())}",
            color = t.muted, style = MaterialTheme.typography.bodyMedium)
    }
}
