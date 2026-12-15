package com.athargolden.app.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.BuildConfig
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.screens.AcademyScreen
import com.athargolden.app.screens.AdhanScreen
import com.athargolden.app.screens.AdhkarSetScreen
import com.athargolden.app.screens.AyahDeckScreen
import com.athargolden.app.screens.AyahHeartScreen
import com.athargolden.app.screens.BookmarksScreen
import com.athargolden.app.screens.CalmScreen
import com.athargolden.app.screens.CataloguesScreen
import com.athargolden.app.screens.CompanionScreen
import com.athargolden.app.screens.CustomAthkarScreen
import com.athargolden.app.screens.DailyArchiveScreen
import com.athargolden.app.screens.DailyPlanScreen
import com.athargolden.app.screens.DhikrHubScreen
import com.athargolden.app.screens.DownloadsScreen
import com.athargolden.app.screens.ELibraryScreen
import com.athargolden.app.screens.EventsScreen
import com.athargolden.app.screens.FajrAlarmScreen
import com.athargolden.app.screens.FamilyScreen
import com.athargolden.app.screens.GivingScreen
import com.athargolden.app.screens.GuideScreen
import com.athargolden.app.screens.HadithScreen
import com.athargolden.app.screens.HifzScreen
import com.athargolden.app.screens.HisnScreen
import com.athargolden.app.screens.HomeScreen
import com.athargolden.app.screens.InternalQaScreen
import com.athargolden.app.screens.IstighfarScreen
import com.athargolden.app.screens.JournalScreen
import com.athargolden.app.screens.KhatmahScreen
import com.athargolden.app.screens.KidsScreen
import com.athargolden.app.screens.LegacyScreen
import com.athargolden.app.screens.LookAndFeelScreen
import com.athargolden.app.screens.MasjidModeScreen
import com.athargolden.app.screens.MeHubScreen
import com.athargolden.app.screens.MomentsScreen
import com.athargolden.app.screens.MushafLibraryScreen
import com.athargolden.app.screens.MushafScreen
import com.athargolden.app.screens.NamesScreen
import com.athargolden.app.screens.OnboardingScreen
import com.athargolden.app.screens.PersonalDuasScreen
import com.athargolden.app.screens.PlacesScreen
import com.athargolden.app.screens.PlaylistsScreen
import com.athargolden.app.screens.PrayerHubScreen
import com.athargolden.app.screens.ProgressScreen
import com.athargolden.app.screens.QiblaScreen
import com.athargolden.app.screens.QuranHubScreen
import com.athargolden.app.screens.RabbanaScreen
import com.athargolden.app.screens.RamadanScreen
import com.athargolden.app.screens.ReaderScreen
import com.athargolden.app.screens.RuqyahScreen
import com.athargolden.app.screens.SearchEverythingScreen
import com.athargolden.app.screens.SeerahScreen
import com.athargolden.app.screens.SettingsScreen
import com.athargolden.app.screens.ShareStudioScreen
import com.athargolden.app.screens.SourcesScreen
import com.athargolden.app.screens.StudyScreen
import com.athargolden.app.screens.SurahIndexScreen
import com.athargolden.app.screens.TasbihScreen
import com.athargolden.app.screens.TrackerScreen
import com.athargolden.app.screens.ZakatScreen
import com.athargolden.app.theme.LocalTokens

/**
 * Root shell: emerald header, routed content, exactly five tabs.
 * First launch runs the 7-step onboarding with no tab bar and no
 * account wall. Design packs live in Me → Look & Feel; the feature
 * registry is reachable only in debug builds (long-press Me tab).
 */
@Composable
fun AppRoot(store: AppStore, deepLink: String? = null) {
    val nav = remember { Navigator() }
    val t = LocalTokens.current

    LaunchedEffect(deepLink) {
        if (store.onboarded) nav.handleDeepLink(deepLink)
    }
    BackHandler(enabled = nav.current != null) { nav.back() }

    if (!store.onboarded && nav.current !is Navigator.Route.Onboarding) {
        Column(modifier = Modifier.fillMaxSize().background(t.page)) {
            OnboardingScreen(store, nav)
        }
        return
    }

    Column(modifier = Modifier.fillMaxSize().background(t.page)) {
        // Emerald header: gold أثر on Home only; labelled back/search.
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(t.header)
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (nav.current != null) {
                Text(
                    "‹ Back", color = t.onHeader, fontWeight = FontWeight.SemiBold,
                    fontSize = 16.sp,
                    modifier = Modifier
                        .clickable(role = Role.Button) { nav.back() }
                        .padding(end = 14.dp, top = 6.dp, bottom = 6.dp)
                        .semantics { contentDescription = "Back" }
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                if (nav.tab == Tab.HOME && nav.current == null) {
                    Text(
                        "أثر  ATHAR Golden", color = t.gold,
                        fontSize = 20.sp, fontWeight = FontWeight.Bold
                    )
                } else {
                    Text(
                        routeTitle(nav.current, nav.tab), color = t.onHeader,
                        fontSize = 20.sp, fontWeight = FontWeight.Bold
                    )
                }
                Text(
                    contextLine(store, nav),
                    color = t.onHeader.copy(alpha = 0.82f), fontSize = 13.sp
                )
            }
            Text(
                "⌕", color = t.onHeader, fontSize = 26.sp,
                modifier = Modifier
                    .clickable(role = Role.Button) { nav.openSearch() }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
                    .semantics { contentDescription = "Search everything" }
            )
        }

        Box(modifier = Modifier.weight(1f)) {
            when (val route = nav.current) {
                null -> TabRoot(store, nav)
                is Navigator.Route.Reader -> ReaderScreen(
                    store, nav, route.surah, route.editionId,
                    route.ayah, route.mode
                )
                is Navigator.Route.Mushaf -> MushafScreen(store, nav, route.editionId)
                is Navigator.Route.Search ->
                    SearchEverythingScreen(store, nav, route.query)
                is Navigator.Route.InternalQa ->
                    if (BuildConfig.DEBUG) {
                        InternalQaScreen(store, nav)
                    } else {
                        TabRoot(store, nav)
                    }
                is Navigator.Route.Onboarding -> OnboardingScreen(store, nav)
                is Navigator.Route.Destination ->
                    DestinationScreen(store, nav, route.key)
            }
        }

        // Opaque tab bar, hairline top, gold dot under the selected tab.
        NavigationBar(
            containerColor = t.card,
            modifier = Modifier.border(0.5.dp, t.border)
        ) {
            Tab.values().forEach { tab ->
                val selected = nav.tab == tab
                NavigationBarItem(
                    selected = selected,
                    onClick = { nav.selectTab(tab) },
                    icon = {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(tab.symbol, fontSize = 19.sp)
                            Box(
                                modifier = Modifier
                                    .size(5.dp)
                                    .clip(CircleShape)
                                    .background(
                                        if (selected) t.gold else Color.Transparent
                                    )
                            )
                        }
                    },
                    label = {
                        Text(
                            tab.label, fontSize = 11.5.sp,
                            fontWeight = if (selected) {
                                FontWeight.Bold
                            } else {
                                FontWeight.Normal
                            }
                        )
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = t.primary,
                        selectedTextColor = t.primary,
                        unselectedIconColor = t.muted,
                        unselectedTextColor = t.muted,
                        indicatorColor = t.surface
                    )
                )
            }
        }

        // Debug-only door to the internal QA registry; absent in production.
    if (BuildConfig.DEBUG && nav.tab == Tab.ME && nav.current == null) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(t.page)
                .padding(horizontal = 20.dp, vertical = 4.dp),
            contentAlignment = Alignment.CenterEnd
        ) {
            Text(
                "Internal QA (debug)", color = t.muted, fontSize = 12.sp,
                modifier = Modifier
                    .clickable(role = Role.Button) { nav.openInternalQa() }
                    .padding(8.dp)
            )
        }
    }
    }
}

@Composable
private fun TabRoot(store: AppStore, nav: Navigator) {
    when (nav.tab) {
        Tab.HOME -> HomeScreen(store, nav)
        Tab.QURAN -> QuranHubScreen(store, nav)
        Tab.DHIKR -> DhikrHubScreen(store, nav)
        Tab.PRAYER -> PrayerHubScreen(store, nav)
        Tab.ME -> MeHubScreen(store, nav)
    }
}

private fun contextLine(store: AppStore, nav: Navigator): String =
    when (nav.tab) {
        Tab.HOME -> "${store.cityName} · your day in order"
        Tab.QURAN -> {
            val edition = ContentData.mushafEditions
                .firstOrNull { it.id == store.selectedEditionId }
            "${edition?.name ?: "Hafs"} · ${store.lastSurah}:${store.lastAyah}"
        }
        Tab.DHIKR -> "Remember now · sourced texts"
        Tab.PRAYER -> "${store.cityName} · method ${store.methodId}"
        Tab.ME -> "Private on this device · guest"
    }

/**
 * Canonical destination router. Every key is a designed screen;
 * placeholder/gated features have no production route and fall back
 * to the current tab root rather than a generic detail screen.
 */
@Composable
private fun DestinationScreen(store: AppStore, nav: Navigator, key: String) {
    when (key) {
        // Home / learn / give / explore
        "dailyPlan", "blessed" -> DailyPlanScreen(nav)
        "dailyAyah", "dailyArchive" -> DailyArchiveScreen(store, nav)
        "ayahHeart" -> AyahHeartScreen(store, nav)
        "ayahDeck" -> AyahDeckScreen(store, nav)
        "guide" -> GuideScreen(nav)
        "hadith" -> HadithScreen()
        "seerah" -> SeerahScreen(nav)
        "kids" -> KidsScreen(nav)
        "academy" -> AcademyScreen(nav)
        "eLibrary" -> ELibraryScreen()
        "events" -> EventsScreen(store)
        "zakat" -> ZakatScreen()
        "giving" -> GivingScreen(store, nav)

        // Quran
        "surahIndex" -> SurahIndexScreen(store, nav)
        "mushafLibrary" -> MushafLibraryScreen(store, nav)
        "bookmarks" -> BookmarksScreen(store, nav)
        "khatmah" -> KhatmahScreen(store, nav)
        "hifz" -> HifzScreen(store, nav)
        "study" -> StudyScreen(store, nav)
        "catalogues" -> CataloguesScreen(store)
        "playlists" -> PlaylistsScreen(store, nav)
        "readerSettings" -> ReaderScreen(
            store, nav, store.lastSurah, store.selectedEditionId, store.lastAyah
        )

        // Dhikr
        "adhkarMorning" -> AdhkarSetScreen(
            "Morning Adhkar", ContentData.morningAdhkar, store, "morning"
        )
        "adhkarEvening" -> AdhkarSetScreen(
            "Evening Adhkar", ContentData.eveningAdhkar, store, "evening"
        )
        "adhkarAfterSalah" -> AdhkarSetScreen(
            "After-Salah Azkar", ContentData.afterSalahAdhkar, store, "after-salah"
        )
        "tasbih" -> TasbihScreen(store, nav)
        "istighfar" -> IstighfarScreen(store, nav)
        "hisn" -> HisnScreen(nav)
        "names" -> NamesScreen()
        "rabbana" -> RabbanaScreen()
        "moments" -> MomentsScreen(nav)
        "ruqyah" -> RuqyahScreen(store, nav)
        "personalDuas" -> PersonalDuasScreen(store)
        "customAthkar" -> CustomAthkarScreen(store)
        "calm" -> CalmScreen()

        // Prayer
        "prayerHome" -> PrayerHubScreen(store, nav)
        "qibla" -> QiblaScreen(store)
        "tracker" -> TrackerScreen(store)
        "ramadan" -> RamadanScreen(store, nav)
        "fajr" -> FajrAlarmScreen(store)
        "adhan" -> AdhanScreen(store, nav)
        "masjidMode" -> MasjidModeScreen(store)
        "places" -> PlacesScreen(store)

        // Me
        "progress" -> ProgressScreen(store)
        "family" -> FamilyScreen(store, nav)
        "legacy" -> LegacyScreen(store)
        "journal" -> JournalScreen(store)
        "companion" -> CompanionScreen(store)
        "downloads" -> DownloadsScreen(store, nav)
        "lookAndFeel" -> LookAndFeelScreen(store)
        "settings" -> SettingsScreen(store, nav)
        "shareStudio" -> ShareStudioScreen(store)
        "sources" -> SourcesScreen()

        // Absent from production (gated/unlicensed): no teaser screen.
        else -> TabRoot(store, nav)
    }
}
