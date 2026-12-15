package com.athargolden.app.screens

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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LibraryBooks
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Mosque
import androidx.compose.material.icons.filled.NightsStay
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Payments
import androidx.compose.material.icons.filled.RadioButtonChecked
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.model.Ayah
import com.athargolden.app.model.PrayerDay
import com.athargolden.app.service.KhatmahPlanner
import com.athargolden.app.service.PrayerService
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.GoldenSection
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.ProgressRing
import com.athargolden.app.ui.QuranCoverArt
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.Tab
import com.athargolden.app.ui.WhiteCard
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Dashboard (Mohammed, 2026-12-15): the landing page on app open and
 * the first tab, aggregating every tab in the Golden design — light
 * grey ground, white rounded cards, bronze-brown primary, gold icon
 * discs, cream for scripture only. Spine: greeting + Gregorian/Hijri
 * date -> next prayer -> continue reading (cover thumbnail) -> daily
 * ayah + due azkar -> khatmah progress -> tiles for all tabs
 * (Books · Audio · Alerts · Tools · Quran) and the worship tools
 * (Prayer · Qibla · Athkar · Tasbih · Zakat · Names · Duas · Search ·
 * Settings); every tile navigates. Selecting Quran (tile or tab)
 * still lands on the closed Mushaf cover full screen — [onOpenQuranCover]
 * is AppRoot's cover reset, never a reader shortcut. All state is the
 * real store/services; loading and offline states are labelled, never
 * dressed up as live data.
 */
@Composable
fun DashboardScreen(store: AppStore, nav: Navigator, onOpenQuranCover: () -> Unit) {
    val t = LocalTokens.current
    var prayerDay by remember { mutableStateOf<PrayerDay?>(null) }
    var prayerError by remember { mutableStateOf(false) }
    var dailyRef by remember { mutableStateOf("") }
    var dailyAyah by remember { mutableStateOf<Ayah?>(null) }
    var dailyError by remember { mutableStateOf(false) }
    var reloadTick by remember { mutableIntStateOf(0) }
    var nowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }

    // Prayer/Hijri and the daily ayah load independently: one failing
    // offline never blanks the other (honest per-card states).
    LaunchedEffect(
        reloadTick, store.latitude, store.longitude, store.methodId,
        store.asrHanafi, store.hijriAdjust
    ) {
        prayerError = false
        runCatching {
            PrayerService.fetchDay(
                store.latitude, store.longitude, store.methodId,
                store.asrHanafi, store.hijriAdjust
            )
        }.onSuccess { prayerDay = it }
            .onFailure { prayerError = true }
    }
    LaunchedEffect(reloadTick, store.translationEdition) {
        dailyError = false
        runCatching { QuranService.fetchDailyAyah(store.translationEdition) }
            .onSuccess { (ref, ayah) -> dailyRef = ref; dailyAyah = ayah }
            .onFailure { dailyError = true }
    }
    // Keep the countdown honest while the dashboard stays open.
    LaunchedEffect(Unit) {
        while (true) {
            delay(30_000)
            nowMs = System.currentTimeMillis()
        }
    }

    val now = Date(nowMs)
    val hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
    val greeting = when (hour) {
        in 5..11 -> "Good morning"
        in 12..16 -> "Good afternoon"
        else -> "Good evening"
    }
    val gregorian = SimpleDateFormat("EEEE, d MMMM yyyy", Locale.getDefault()).format(now)
    val day = prayerDay
    val hijriLine = when {
        day != null -> listOf(day.hijriDay, day.hijriMonth, day.hijriYear)
            .filter { it.isNotBlank() }.joinToString(" ")
            .let { if (it.isBlank()) "" else "$it AH" }
            .ifBlank { day.gregorianReadable }
        prayerError -> "Hijri date unavailable offline"
        else -> "Loading Hijri date…"
    }
    val next = day?.nextPrayer(now)

    // Due azkar from the place's prayer boundaries; the Dubai-clock
    // fallback is only used (and labelled) until times load.
    val dueSet = day?.dueAzkarSetId(now) ?: PrayerDay.dueAzkarSetIdDubaiClock(now)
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
    val dueItems = when (dueSet) {
        "morning" -> ContentData.morningAdhkar
        "evening" -> ContentData.eveningAdhkar
        else -> ContentData.afterSalahAdhkar
    }
    val todayKey = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(now)
    val azkarDone = store.azkarDoneKey == "$todayKey-$dueSet"
    // Wird completion is written in two key shapes by existing screens
    // (yyyy-MM-dd and Dubai year-dayOfYear); honour both.
    val dubaiCal = Calendar.getInstance(TimeZone.getTimeZone("Asia/Dubai"))
    val wirdDone = store.wirdDoneDate == todayKey ||
        store.wirdDoneDate ==
        "${dubaiCal.get(Calendar.YEAR)}-${dubaiCal.get(Calendar.DAY_OF_YEAR)}"

    val surah = SurahCatalog.all.firstOrNull { it.number == store.lastSurah }
    val continuePage = (store.mushafPositions[store.selectedEditionId]
        ?: (surah?.startPage ?: 1)).coerceIn(1, 604)
    val editionName = ContentData.mushafEditions
        .firstOrNull { it.id == store.selectedEditionId }?.name
        ?: store.selectedEditionId
    val hasRead = store.recentHistory.isNotEmpty() || store.lastSurah != 1 ||
        store.lastAyah != 1 || continuePage != 1

    fun openTab(tab: Tab) {
        if (tab == Tab.QURAN) onOpenQuranCover()
        else {
            nav.popToRoot(tab)
            nav.selectTab(tab)
        }
    }
    fun openTool(key: String) = nav.goIn(Tab.TOOLS, key)

    ScreenColumn {
        // ---- Greeting + dates --------------------------------------
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(
                    "As-salāmu ʿalaykum", color = t.text,
                    fontSize = 28.sp, fontWeight = FontWeight.Bold
                )
                Text("$greeting · $gregorian", color = t.muted, fontSize = 15.sp)
                Text(
                    if (hijriLine.isBlank()) store.cityName
                    else "$hijriLine · ${store.cityName}",
                    color = t.primary, fontWeight = FontWeight.SemiBold,
                    fontSize = 15.sp
                )
            }
            Spacer(Modifier.width(12.dp))
            Box(
                Modifier.size(64.dp).clip(CircleShape).background(t.card)
                    .border(1.dp, t.gold.copy(alpha = 0.55f), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        SimpleDateFormat("d", Locale.getDefault()).format(now),
                        color = t.primary, fontSize = 22.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        SimpleDateFormat("MMM", Locale.getDefault()).format(now),
                        color = t.muted, fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }

        // ---- Next prayer -------------------------------------------
        WhiteCard(onClick = if (day != null) ({ openTool("prayerHome") }) else null) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                DashboardDisc(Icons.Filled.Mosque)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        "Next prayer · ${store.cityName}",
                        color = t.muted, fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    when {
                        day != null && next != null -> {
                            val fmt = SimpleDateFormat("HH:mm", Locale.getDefault())
                                .apply { timeZone = TimeZone.getTimeZone(day.timeZoneId) }
                            Text(
                                "${next.first} · ${fmt.format(next.second)}",
                                color = t.text, fontSize = 24.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                countdownLabel(next.second, nowMs),
                                color = t.primary, fontWeight = FontWeight.SemiBold
                            )
                        }
                        prayerError -> {
                            Text(
                                "Prayer times unavailable offline",
                                color = t.text, fontSize = 18.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                "Saved place and method are kept — nothing " +
                                    "here is shown as live until it loads.",
                                color = t.muted
                            )
                        }
                        else -> Text(
                            "Loading prayer times…", color = t.text,
                            fontSize = 18.sp, fontWeight = FontWeight.Bold
                        )
                    }
                }
                if (day != null) {
                    Text("›", color = t.muted, fontSize = 22.sp,
                        fontWeight = FontWeight.Bold)
                }
            }
            if (day != null) {
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha").forEach { name ->
                        val isNext = next?.first == name
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                name, fontSize = 12.sp,
                                color = if (isNext) t.primary else t.muted,
                                fontWeight = if (isNext) FontWeight.Bold
                                else FontWeight.Normal
                            )
                            Text(
                                day.timings[name]?.substringBefore(' ') ?: "—",
                                fontSize = 14.sp,
                                color = if (isNext) t.primary else t.text,
                                fontWeight = if (isNext) FontWeight.Bold
                                else FontWeight.SemiBold
                            )
                        }
                    }
                }
            } else if (prayerError) {
                OutlinePill("Retry") { reloadTick++ }
            }
        }

        // ---- Continue reading --------------------------------------
        GoldenSection(if (hasRead) "Continue reading" else "Begin reading")
        WhiteCard(onClick = { nav.openPage(continuePage, store.selectedEditionId) }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                QuranCoverArt(
                    Modifier.width(62.dp).height(93.dp), compact = true
                )
                Spacer(Modifier.width(14.dp))
                Column(Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            surah?.englishName ?: "Al-Faatiha", color = t.text,
                            fontSize = 19.sp, fontWeight = FontWeight.Bold
                        )
                        Text(
                            surah?.arabicName ?: "", color = t.primary,
                            fontSize = 20.sp, fontFamily = UthmanicHafsFamily,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Text(
                        "Ayah ${store.lastAyah} · page $continuePage of 604",
                        color = t.muted
                    )
                    Text(editionName, color = t.muted, fontSize = 13.sp)
                    Spacer(Modifier.height(4.dp))
                    LinearProgressIndicator(
                        progress = { continuePage / 604f },
                        color = t.primary, trackColor = t.border,
                        modifier = Modifier.fillMaxWidth().height(6.dp)
                            .clip(RoundedCornerShape(50))
                    )
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) {
                    BrownPill(
                        if (hasRead) "Continue · page $continuePage"
                        else "Start · Al-Fatihah",
                        Modifier.fillMaxWidth()
                    ) { nav.openPage(continuePage, store.selectedEditionId) }
                }
                OutlinePill("Mushaf cover") { onOpenQuranCover() }
            }
        }

        // ---- Daily ayah + due azkar --------------------------------
        GoldenSection("Today")
        val ayah = dailyAyah
        Box(
            Modifier.fillMaxWidth().shadow(2.dp, RoundedCornerShape(20.dp))
                .clip(RoundedCornerShape(20.dp)).background(t.mushafPage)
                .border(1.dp, t.gold.copy(alpha = 0.5f), RoundedCornerShape(20.dp))
                .then(
                    if (ayah != null) Modifier.clickable(role = Role.Button) {
                        val surahNo = dailyRef.substringBefore(':').toIntOrNull() ?: 1
                        val ayahNo = dailyRef.substringAfter(':').toIntOrNull() ?: 1
                        nav.openReader(surahNo, store.selectedEditionId, ayahNo)
                    } else Modifier
                )
                .padding(18.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    if (dailyRef.isBlank()) "Daily ayah" else "Daily ayah · $dailyRef",
                    color = t.goldText, fontSize = 13.sp,
                    fontWeight = FontWeight.Bold
                )
                when {
                    ayah != null -> {
                        Text(
                            ayah.arabic, color = t.mushafText, fontSize = 26.sp,
                            fontFamily = UthmanicHafsFamily, lineHeight = 46.sp,
                            textAlign = TextAlign.End,
                            modifier = Modifier.fillMaxWidth()
                        )
                        if (ayah.translation.isNotBlank()) {
                            Text(ayah.translation, color = t.mushafText)
                        }
                        Text(
                            "Tap to read in context · ${store.translationEdition} translation",
                            color = t.muted, fontSize = 12.sp
                        )
                    }
                    dailyError -> {
                        Text(
                            "Today's ayah is unavailable offline.",
                            color = t.mushafText, fontWeight = FontWeight.SemiBold
                        )
                        OutlinePill("Retry") { reloadTick++ }
                    }
                    else -> Text(
                        "Loading today's ayah…", color = t.muted
                    )
                }
            }
        }
        WhiteCard(onClick = { openTool(dueRoute) }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                DashboardDisc(
                    if (dueSet == "morning") Icons.Filled.WbSunny
                    else Icons.Filled.NightsStay
                )
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        dueTitle, color = t.text, fontSize = 17.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        when {
                            azkarDone -> "Complete today ✓ — may it be accepted"
                            day != null ->
                                "Due now · about ${store.azkarMinutes} min · " +
                                    "${dueItems.size} adhkar"
                            else ->
                                "About ${store.azkarMinutes} min · " +
                                    "${dueItems.size} adhkar"
                        },
                        color = t.muted
                    )
                    dueItems.firstOrNull()?.let { first ->
                        Text(
                            first.arabic, color = t.primary, fontSize = 18.sp,
                            fontFamily = UthmanicHafsFamily, maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            textAlign = TextAlign.End,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
                Text("›", color = t.muted, fontSize = 22.sp,
                    fontWeight = FontWeight.Bold)
            }
        }

        // ---- Khatmah progress --------------------------------------
        GoldenSection("Khatmah")
        WhiteCard(onClick = { openTool("khatmah") }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                ProgressRing(
                    store.khatmahPage / 604f,
                    "${store.khatmahPage * 100 / 604}%", size = 84
                )
                Spacer(Modifier.width(16.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        "Page ${store.khatmahPage} of 604", color = t.text,
                        fontSize = 18.sp, fontWeight = FontWeight.Bold
                    )
                    Text(
                        "${store.khatmahDays}-day plan · ≈ " +
                            "${"%.1f".format(KhatmahPlanner.pagesPerDay(store.khatmahDays))} " +
                            "pages a day",
                        color = t.muted
                    )
                    Text(
                        if (wirdDone) "Today's wird complete ✓"
                        else "Today's wird is ready when you are",
                        color = t.primary, fontWeight = FontWeight.SemiBold
                    )
                }
            }
            LinearProgressIndicator(
                progress = { store.khatmahPage / 604f },
                color = t.primary, trackColor = t.border,
                modifier = Modifier.fillMaxWidth().height(6.dp)
                    .clip(RoundedCornerShape(50))
            )
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) {
                    BrownPill(
                        "Continue wird · page ${store.khatmahPage}",
                        Modifier.fillMaxWidth()
                    ) { nav.openPage(store.khatmahPage, store.selectedEditionId) }
                }
                OutlinePill("Khatmah plan") { openTool("khatmah") }
            }
        }

        // ---- Hifz + khatmah daily progress (iMuslim360 mirror) ----
        GoldenSection("Memorisation")
        HifzKhatmahDailyCard(
            store = store, todayKey = todayKey, wirdDone = wirdDone,
            onHifz = { openTool("hifz") },
            onMemorise = { openTool("memorise") },
            onKhatmah = { openTool("khatmah") }
        )

        // ---- Tiles: all tabs ---------------------------------------
        GoldenSection("All tabs")
        DashboardTileGrid(
            listOf(
                DashboardTile(Icons.Filled.Home, "Dashboard", "You are here") {
                    nav.popToRoot(Tab.DASHBOARD)
                },
                DashboardTile(Icons.Filled.LibraryBooks, "Books", "My copies & library") {
                    openTab(Tab.BOOKS)
                },
                DashboardTile(
                    Icons.Filled.Headphones, "Audio",
                    ContentData.recitersSample
                        .firstOrNull { it.second == store.reciterEdition }?.first
                        ?: "Recitation"
                ) { openTab(Tab.AUDIO) },
                DashboardTile(
                    Icons.Filled.Notifications, "Alerts",
                    if (store.flag("alertDaily", true)) "Daily ayah on"
                    else "Daily ayah off"
                ) { openTab(Tab.ALERTS) },
                DashboardTile(Icons.Filled.GridView, "Tools", "Worship & more") {
                    openTab(Tab.TOOLS)
                },
                DashboardTile(
                    Icons.Filled.MenuBook, "Quran",
                    "Cover · page $continuePage"
                ) { openTab(Tab.QURAN) }
            )
        )

        // ---- Tiles: worship tools ----------------------------------
        GoldenSection("Worship & tools")
        DashboardTileGrid(
            listOf(
                DashboardTile(
                    Icons.Filled.Schedule, "Prayer",
                    next?.let { "Next ${it.first}" } ?: store.cityName
                ) { openTool("prayerHome") },
                DashboardTile(
                    Icons.Filled.Explore, "Qibla",
                    "Compass · ${store.cityName}"
                ) { openTool("qibla") },
                DashboardTile(
                    Icons.Filled.Notifications, "Adhan",
                    "${store.cityName}" +
                        if (store.fajrAlarmEnabled) " · Fajr alarm on"
                        else " · by city"
                ) { openTool("adhan") },
                DashboardTile(
                    Icons.Filled.WbSunny, "Morning azkar",
                    if (azkarDoneToday(store, todayKey, "morning"))
                        "Complete today ✓"
                    else "${ContentData.morningAdhkar.size} adhkar · counted"
                ) { openTool("adhkarMorning") },
                DashboardTile(
                    Icons.Filled.NightsStay, "Evening azkar",
                    if (azkarDoneToday(store, todayKey, "evening"))
                        "Complete today ✓"
                    else "${ContentData.eveningAdhkar.size} adhkar · counted"
                ) { openTool("adhkarEvening") },
                DashboardTile(
                    Icons.Filled.MenuBook, "Hifz",
                    dailyWorshipProgress(store, todayKey).let { p ->
                        when {
                            p.memoDue > 0 -> "${p.memoDue} review(s) due"
                            p.memoTotal > 0 -> "${p.memoTotal} passage(s) kept"
                            else -> "Memorise & review"
                        }
                    }
                ) { openTool("hifz") },
                DashboardTile(
                    Icons.Filled.AutoAwesome, "Athkar",
                    if (azkarDone) "$dueTitle ✓" else dueTitle
                ) { openTool("athkar") },
                DashboardTile(
                    Icons.Filled.RadioButtonChecked, "Tasbih",
                    if (store.tasbihCount > 0) "${store.tasbihCount} counted"
                    else "Dhikr counter"
                ) { openTool("tasbih") },
                DashboardTile(Icons.Filled.Payments, "Zakat", "Calculator") {
                    openTool("zakat")
                },
                DashboardTile(Icons.Filled.Star, "Names", "99 Names of Allah") {
                    openTool("names")
                },
                DashboardTile(Icons.Filled.Favorite, "Duas", "From the Quran") {
                    openTool("duas")
                },
                DashboardTile(Icons.Filled.Search, "Search", "Surah, page, tools") {
                    nav.openSearch()
                },
                DashboardTile(Icons.Filled.Settings, "Settings", store.language) {
                    openTool("settings")
                }
            )
        )

        Text(
            "Quran Tayiba · no ads in worship, no streak shame, " +
                "sacred content free forever.",
            color = t.muted, fontSize = 13.sp, textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth().padding(top = 8.dp)
        )
    }
}

private data class DashboardTile(
    val icon: ImageVector,
    val label: String,
    val subtitle: String,
    val onClick: () -> Unit
)

@Composable
private fun DashboardTileGrid(tiles: List<DashboardTile>) {
    val t = LocalTokens.current
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        tiles.chunked(3).forEach { rowTiles ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                rowTiles.forEach { tile ->
                    Box(
                        Modifier.weight(1f).heightIn(min = 112.dp)
                            .shadow(2.dp, RoundedCornerShape(20.dp))
                            .clip(RoundedCornerShape(20.dp)).background(t.card)
                            .border(1.dp, t.border, RoundedCornerShape(20.dp))
                            .clickable(role = Role.Button) { tile.onClick() }
                            .semantics {
                                contentDescription =
                                    "${tile.label}. ${tile.subtitle}"
                            }
                            .padding(horizontal = 8.dp, vertical = 14.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            DashboardDisc(tile.icon)
                            Text(
                                tile.label, color = t.text, fontSize = 15.sp,
                                fontWeight = FontWeight.Bold, maxLines = 1,
                                textAlign = TextAlign.Center
                            )
                            Text(
                                tile.subtitle, color = t.muted, fontSize = 11.sp,
                                maxLines = 2, textAlign = TextAlign.Center,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
                // Keep the last row's tiles the same width as the rest.
                repeat(3 - rowTiles.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

/** Gold/brown icon disc, matching IconDisc but with a real icon. */
@Composable
private fun DashboardDisc(icon: ImageVector) {
    val t = LocalTokens.current
    Box(
        Modifier.size(44.dp).clip(CircleShape)
            .background(t.primary.copy(alpha = 0.12f))
            .border(1.dp, t.gold.copy(alpha = 0.45f), CircleShape),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon, contentDescription = null,
            tint = t.primary, modifier = Modifier.size(22.dp)
        )
    }
}

private fun countdownLabel(target: Date, nowMs: Long): String {
    val diffMs = target.time - nowMs
    if (diffMs <= 0) return "now"
    val minutes = (diffMs / 60_000).toInt()
    val hours = minutes / 60
    val mins = minutes % 60
    return if (hours > 0) "in ${hours}h ${mins}m" else "in ${mins}m"
}
