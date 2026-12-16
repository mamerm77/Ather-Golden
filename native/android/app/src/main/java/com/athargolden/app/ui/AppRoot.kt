package com.athargolden.app.ui

import android.content.Intent
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LibraryBooks
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.BuildConfig
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.screens.AcademyScreen
import com.athargolden.app.screens.MushafDownloadsScreen
import com.athargolden.app.screens.AdhanScreen
import com.athargolden.app.screens.AdhkarSetScreen
import com.athargolden.app.screens.AyahDeckScreen
import com.athargolden.app.screens.AyahHeartScreen
import com.athargolden.app.screens.BookmarksScreen
import com.athargolden.app.screens.CalmScreen
import com.athargolden.app.screens.CataloguesScreen
import com.athargolden.app.screens.CompanionScreen
import com.athargolden.app.screens.CustomAthkarScreen
import com.athargolden.app.screens.DashboardScreen
import com.athargolden.app.screens.DailyArchiveScreen
import com.athargolden.app.screens.DailyPlanScreen
import com.athargolden.app.screens.DownloadsScreen
import com.athargolden.app.screens.ELibraryScreen
import com.athargolden.app.screens.EventsScreen
import com.athargolden.app.screens.FajrAlarmScreen
import com.athargolden.app.screens.FamilyScreen
import com.athargolden.app.screens.GivingScreen
import com.athargolden.app.screens.GoldenAddCopyScreen
import com.athargolden.app.screens.GoldenAlertsScreen
import com.athargolden.app.screens.GoldenAppearanceScreen
import com.athargolden.app.screens.GoldenAthkarCounterScreen
import com.athargolden.app.screens.GoldenAthkarScreen
import com.athargolden.app.screens.GoldenAudioListScreen
import com.athargolden.app.screens.GoldenAudioScreen
import com.athargolden.app.screens.GoldenBookCategoryScreen
import com.athargolden.app.screens.BookReaderScreen
import com.athargolden.app.screens.GoldenBooksScreen
import com.athargolden.app.screens.GoldenContactScreen
import com.athargolden.app.screens.GoldenCreditsScreen
import com.athargolden.app.screens.GoldenFollowScreen
import com.athargolden.app.screens.GoldenProgressLevelsScreen
import com.athargolden.app.screens.GoldenShareAppScreen
import com.athargolden.app.screens.GoldenKhatmahCreateScreen
import com.athargolden.app.screens.GoldenKhatmahDetailsScreen
import com.athargolden.app.screens.GoldenKhatmahScreen
import com.athargolden.app.screens.GoldenLanguageScreen
import com.athargolden.app.screens.GoldenMushafScreen
import com.athargolden.app.screens.GoldenNotificationsScreen
import com.athargolden.app.screens.GoldenQiblaScreen
import com.athargolden.app.screens.GoldenQuranScreen
import com.athargolden.app.screens.GoldenReadingScreen
import com.athargolden.app.screens.GoldenSearchScreen
import com.athargolden.app.screens.GoldenSettingsScreen
import com.athargolden.app.screens.GoldenSurahIndexScreen
import com.athargolden.app.screens.GoldenStatisticsScreen
import com.athargolden.app.screens.GoldenToolsScreen
import com.athargolden.app.screens.GuideScreen
import com.athargolden.app.screens.HadithScreen
import com.athargolden.app.screens.HifzScreen
import com.athargolden.app.screens.HisnScreen
import com.athargolden.app.screens.HomeScreen
import com.athargolden.app.screens.InternalQaScreen
import com.athargolden.app.screens.IstighfarScreen
import com.athargolden.app.screens.JournalScreen
import com.athargolden.app.screens.KidsScreen
import com.athargolden.app.screens.LegacyScreen
import com.athargolden.app.screens.LookAndFeelScreen
import com.athargolden.app.screens.MasjidModeScreen
import com.athargolden.app.screens.MomentsScreen
import com.athargolden.app.screens.MushafLibraryScreen
import com.athargolden.app.screens.NamesScreen
import com.athargolden.app.screens.OnboardingScreen
import com.athargolden.app.screens.PersonalDuasScreen
import com.athargolden.app.screens.PlacesScreen
import com.athargolden.app.screens.PlaylistsScreen
import com.athargolden.app.screens.PrayerHubScreen
import com.athargolden.app.screens.ProgressScreen
import com.athargolden.app.screens.RabbanaScreen
import com.athargolden.app.screens.RamadanScreen
import com.athargolden.app.screens.ReaderScreen
import com.athargolden.app.screens.MoreToolsScreen
import com.athargolden.app.screens.RuqyahScreen
import com.athargolden.app.screens.SeerahScreen
import com.athargolden.app.screens.ShareStudioScreen
import com.athargolden.app.screens.SourcesScreen
import com.athargolden.app.screens.StudyScreen
import com.athargolden.app.screens.SurahIndexScreen
import com.athargolden.app.screens.TasbihScreen
import com.athargolden.app.screens.TayibaDuasScreen
import com.athargolden.app.screens.TayibaHijriScreen
import com.athargolden.app.screens.TayibaMemoriseScreen
import com.athargolden.app.screens.TayibaNamesScreen
import com.athargolden.app.screens.TayibaNearbyScreen
import com.athargolden.app.screens.TayibaProgressScreen
import com.athargolden.app.screens.TayibaQaidaScreen
import com.athargolden.app.screens.TayibaThemesScreen
import com.athargolden.app.screens.TrackerScreen
import com.athargolden.app.screens.ZakatScreen
import com.athargolden.app.screens.GoldenCompetitionScreen
import com.athargolden.app.screens.GoldenIslamicCalendarScreen
import com.athargolden.app.screens.GoldenMisbahaScreen
import com.athargolden.app.screens.GoldenMisbahaSettingsScreen
import com.athargolden.app.screens.GoldenNames99Screen
import com.athargolden.app.screens.GoldenProgress3Screen
import com.athargolden.app.screens.GoldenQaida17Screen
import com.athargolden.app.screens.GoldenQuranKidsScreen
import com.athargolden.app.screens.GoldenRamadanMakeupScreen
import com.athargolden.app.screens.GoldenToolsExploreScreen
import com.athargolden.app.screens.GoldenZakatScreen
import com.athargolden.app.screens.GoldenVideo6SettingsScreen
import com.athargolden.app.screens.GoldenVideo4Screen
import com.athargolden.app.screens.GoldenAthkar4Screen
import com.athargolden.app.screens.GoldenAthkarReader4Screen
import com.athargolden.app.screens.GoldenAwrad4Screen
import com.athargolden.app.screens.GoldenKhatmah4Screen
import com.athargolden.app.screens.GoldenQibla4Screen
import com.athargolden.app.screens.GoldenStatistics4Screen
import com.athargolden.app.screens.GoldenMisbahaCompletion4Screen
import com.athargolden.app.screens.GoldenMapPicker5Screen
import com.athargolden.app.screens.GoldenPlaceDetail5Screen
import com.athargolden.app.data.ContentData
import com.athargolden.app.theme.LocalTokens

/**
 * Golden shell (screen recording): light grey ground, top-left white
 * gear+search pill, top-right share/swap pill, bottom floating white
 * pill tab bar — Dashboard (the landing page on app open) · Books ·
 * Audio · Alerts · Tools · Quran (rightmost).
 * Selecting Quran is immersive: the closed
 * Mushaf cover fills the whole screen edge to edge, with no tab bar
 * and no header over it; tap flips it open into the book. The way
 * back to the tabs is the cover's "‹ Tabs" pill, the reader toolbar
 * Back, or system Back — the user is never stranded on the cover.
 */
@Composable
fun AppRoot(store: AppStore, deepLink: String? = null) {
    val nav = remember { Navigator() }
    val t = LocalTokens.current
    val context = LocalContext.current

    // Quran-tab book leaf, hoisted: -2 = closed front cover (see
    // LEAF_COVER in MushafReaderScreen). Cold start and every fresh
    // selection of the Quran tab show the full-screen cover;
    // Contents/Settings detours resume the same leaf on return.
    val quranLeafState = rememberSaveable { mutableIntStateOf(-2) }

    LaunchedEffect(deepLink) {
        if (store.onboarded) {
            // athar://quran lands on the closed full-screen cover.
            if (deepLink == "athar://quran" || deepLink == "athar://quran/" ||
                deepLink == "tayiba://quran" || deepLink == "tayiba://quran/"
            ) {
                quranLeafState.intValue = -2
            }
            nav.handleDeepLink(deepLink)
        }
    }
    BackHandler(enabled = nav.current != null) { nav.back() }
    // System Back on the Quran cover/book root returns to the
    // Dashboard landing page.
    BackHandler(enabled = nav.current == null && nav.tab == Tab.QURAN) {
        nav.selectTab(Tab.DASHBOARD)
    }

    if (!store.onboarded && nav.current !is Navigator.Route.Onboarding) {
        Column(
            Modifier.fillMaxSize().background(t.page)
                .statusBarsPadding().navigationBarsPadding()
        ) {
            OnboardingScreen(store, nav)
        }
        return
    }

    val route = nav.current
    // Quran tab root is the full-screen cover/book: immersive, so
    // neither the header row nor the floating tab bar is drawn.
    val immersive = route is Navigator.Route.Reader ||
        route is Navigator.Route.Mushaf || route is Navigator.Route.Page ||
        (route == null && nav.tab == Tab.QURAN)

    Box(Modifier.fillMaxSize().background(t.page)) {
        Column(Modifier.fillMaxSize()) {
            if (!immersive) {
                Row(
                    Modifier.fillMaxWidth().statusBarsPadding()
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (route != null) {
                        // Back chevron points to the start
                        // edge: left in LTR, right in RTL.
                        val rtl = LocalLayoutDirection.current ==
                            LayoutDirection.Rtl
                        ChromePill(if (rtl) "Back ›" else "‹ Back",
                            "Back") { nav.back() }
                        Spacer(Modifier.width(12.dp))
                        // Title truncates on narrow screens
                        // rather than squeezing the 44dp
                        // header buttons together.
                        Text(routeTitle(route, nav.tab), color = t.text,
                            fontWeight = FontWeight.Bold, fontSize = 19.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f))
                    } else {
                        // Gear + search pill (left).
                        // Grouped pill, distinct buttons:
                        // 44dp targets, 8dp clear either side
                        // of the divider (was ~36dp tall
                        // targets 1dp apart).
                        Row(
                            Modifier.shadow(3.dp, RoundedCornerShape(50))
                                .clip(RoundedCornerShape(50)).background(t.card)
                                .border(1.dp, t.border, RoundedCornerShape(50))
                                .padding(horizontal = 4.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(
                                GoldenChrome.innerGap.dp)
                        ) {
                            TopIcon("⚙", "Settings") { nav.go("settings") }
                            Box(Modifier.width(1.dp).heightIn(min = 22.dp)
                                .background(t.border))
                            TopIcon("⌕", "Search") { nav.openSearch() }
                        }
                        Spacer(Modifier.weight(1f))
                    }
                    // Share / swap pill (right).
                    Spacer(Modifier.width(GoldenChrome.groupGap.dp))
                    Row(
                        Modifier.shadow(3.dp, RoundedCornerShape(50))
                            .clip(RoundedCornerShape(50)).background(t.card)
                            .border(1.dp, t.border, RoundedCornerShape(50))
                            .padding(horizontal = 4.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(
                            GoldenChrome.innerGap.dp)
                    ) {
                        TopIcon("⇪", "Share") {
                            val intent = Intent(Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(Intent.EXTRA_TEXT,
                                    "Quran Tayiba — the printed Mushaf, athkar, prayer and khatmah.")
                            }
                            context.startActivity(Intent.createChooser(intent, "Share"))
                        }
                        Box(Modifier.width(1.dp).heightIn(min = 22.dp)
                            .background(t.border))
                        TopIcon("⇄", "Swap Quran copy") {
                            nav.goIn(Tab.BOOKS, "addCopy")
                        }
                    }
                }
            }

            Box(Modifier.weight(1f)) {
                when (route) {
                    null -> TabRoot(store, nav, quranLeafState)
                    is Navigator.Route.Reader -> GoldenMushafScreen(
                        store, nav,
                        startPage = (SurahCatalog.all
                            .firstOrNull { it.number == route.surah }
                            ?.startPage ?: 1).coerceIn(1, 604),
                        editionId = route.editionId,
                        startSurah = route.surah,
                        startAyah = route.ayah
                    )
                    is Navigator.Route.Mushaf -> GoldenMushafScreen(
                        store, nav,
                        startPage = store.mushafPositions[route.editionId] ?: 1,
                        editionId = route.editionId
                    )
                    is Navigator.Route.Page -> GoldenMushafScreen(
                        store, nav, startPage = route.page, editionId = route.editionId
                    )
                    is Navigator.Route.Search ->
                        GoldenSearchScreen(store, nav, route.query)
                    is Navigator.Route.InternalQa ->
                        if (BuildConfig.DEBUG) InternalQaScreen(store, nav)
                        else TabRoot(store, nav, quranLeafState)
                    is Navigator.Route.Onboarding -> OnboardingScreen(store, nav)
                    is Navigator.Route.Destination ->
                        DestinationScreen(store, nav, route.key, quranLeafState)
                }
            }
        }

        if (!immersive) {
            // Bottom floating pill tab bar; Quran rightmost.
            Row(
                Modifier.align(Alignment.BottomCenter)
                    .navigationBarsPadding()
                    .padding(start = 10.dp, end = 10.dp, bottom = 14.dp)
                    .fillMaxWidth()
                    .shadow(8.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50)).background(t.card)
                    .border(1.dp, t.border, RoundedCornerShape(50))
                    .padding(horizontal = 4.dp, vertical = 6.dp),
                // Segmented bar: 4dp between tab targets (8dp
                // would push each of six tabs under 44dp wide
                // on a 320dp phone: (320-20-8-5x4)/6 = 45.3dp).
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Tab.values().forEach { tab ->
                    val selected = nav.tab == tab
                    Column(
                        Modifier.weight(1f).clip(RoundedCornerShape(50))
                            .background(
                                if (selected) androidx.compose.ui.graphics.Color(0xFFFBF3DC)
                                else t.card
                            )
                            .clickable(role = Role.Tab) {
                                // Selecting Quran always lands on the
                                // closed full-screen cover.
                                if (tab == Tab.QURAN) {
                                    quranLeafState.intValue = -2
                                    nav.popToRoot(Tab.QURAN)
                                }
                                nav.selectTab(tab)
                            }
                            .semantics {
                                contentDescription =
                                    if (selected) "${tab.label}, selected"
                                    else tab.label
                            }
                            .heightIn(min = 54.dp)
                            .padding(vertical = 6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        // Real icon + label on every tab, always both
                        // visible (never icon-only, never label-only).
                        Icon(
                            imageVector = when (tab) {
                                Tab.DASHBOARD -> Icons.Filled.Home
                                Tab.BOOKS -> Icons.Filled.LibraryBooks
                                Tab.AUDIO -> Icons.Filled.Headphones
                                Tab.ALERTS -> Icons.Filled.Notifications
                                Tab.TOOLS -> Icons.Filled.GridView
                                Tab.QURAN -> Icons.Filled.MenuBook
                            },
                            contentDescription = null,
                            tint = if (selected) t.primary else t.muted,
                            modifier = Modifier.size(20.dp)
                        )
                        Text(tab.label, fontSize = 10.sp, maxLines = 1,
                            softWrap = false,
                            overflow = TextOverflow.Ellipsis,
                            color = if (selected) t.primary else t.muted,
                            fontWeight = if (selected) FontWeight.Bold
                            else FontWeight.Normal)
                    }
                }
            }
            if (BuildConfig.DEBUG && nav.tab == Tab.TOOLS && route == null) {
                Text(
                    "Internal QA (debug)", color = t.muted, fontSize = 12.sp,
                    modifier = Modifier.align(Alignment.BottomEnd)
                        .padding(end = 22.dp, bottom = 92.dp)
                        .clickable(role = Role.Button) { nav.openInternalQa() }
                        .padding(8.dp)
                )
            }
        }
    }
}

@Composable
private fun TopIcon(symbol: String, description: String, onClick: () -> Unit) {
    val t = LocalTokens.current
    // Full 44x44dp target (was ~44 wide x ~36 tall from
    // glyph + padding); glyph size unchanged.
    Box(
        Modifier.sizeIn(minWidth = GoldenChrome.target.dp,
                minHeight = GoldenChrome.target.dp)
            .clip(RoundedCornerShape(50))
            .clickable(role = Role.Button) { onClick() }
            .semantics { contentDescription = description },
        contentAlignment = Alignment.Center
    ) {
        Text(symbol, color = t.primary, fontSize = 20.sp,
            fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun TabRoot(
    store: AppStore, nav: Navigator, quranLeafState: MutableState<Int>
) {
    when (nav.tab) {
        Tab.DASHBOARD -> DashboardScreen(store, nav) {
            // Quran tile: same as selecting the Quran tab — the
            // closed cover full screen, never a reader shortcut.
            quranLeafState.value = -2
            nav.popToRoot(Tab.QURAN)
            nav.selectTab(Tab.QURAN)
        }
        Tab.BOOKS -> GoldenBooksScreen(store, nav)
        Tab.AUDIO -> GoldenAudioScreen(store, nav)
        Tab.ALERTS -> GoldenAlertsScreen(store, nav)
        Tab.TOOLS -> GoldenToolsScreen(store, nav)
        Tab.QURAN -> GoldenQuranScreen(store, nav, quranLeafState) {
            // Cover's "‹ Tabs" pill returns to the Dashboard landing.
            nav.selectTab(Tab.DASHBOARD)
        }
    }
}

/**
 * Destination router. Golden routes first; every ATHAR extra keeps its
 * designed screen, reached from Tools/Books/search. Placeholder/gated
 * features have no production route and fall back to the tab root.
 */
@Composable
private fun DestinationScreen(
    store: AppStore, nav: Navigator, key: String,
    quranLeafState: MutableState<Int>
) {
    when (key) {
        // ATHAR daily home, reached from the Home door atop Tools
        // (and the athar://home deep link). Its own doors are kept.
        "home" -> HomeScreen(store, nav)
        // Golden settings & flow
        "settings" -> GoldenSettingsScreen(store, nav)
        "appearance" -> GoldenAppearanceScreen(store, nav)
        "readingSettings" -> GoldenReadingScreen(store, nav)
        "notificationSettings" -> GoldenNotificationsScreen(store, nav)
        "languageSettings" -> GoldenLanguageScreen(store, nav)
        "athkar" -> GoldenAthkarScreen(store, nav)
        "athkarMorning", "athkarEvening", "athkarSleep",
        "athkarAfter", "athkarAwrad", "athkarFavorites" ->
            GoldenAthkarCounterScreen(store, nav, key)
        "khatmah" -> GoldenKhatmahScreen(store, nav)
        "khatmahCreate" -> GoldenKhatmahCreateScreen(store, nav)
        "khatmahDetails" -> GoldenKhatmahDetailsScreen(store, nav)
        "qibla" -> GoldenQiblaScreen(store, nav)
        "addCopy" -> GoldenAddCopyScreen(store, nav)
        "mushafDownloads" -> MushafDownloadsScreen(store, nav)
        "bookCategory" -> GoldenBookCategoryScreen(store, nav)
        "bookReader" -> BookReaderScreen(store, nav)
        "audioList" -> GoldenAudioListScreen(store, nav)
        "statistics" -> GoldenStatisticsScreen(store, nav)
        "progressLevels" -> GoldenProgressLevelsScreen(store, nav)
        // Video4 gaps
        "video4" -> GoldenVideo4Screen(store, nav)
        "athkar4" -> GoldenAthkar4Screen(store, nav)
        "athkarReader4" -> GoldenAthkarReader4Screen(store, nav)
        "awrad4" -> GoldenAwrad4Screen(store, nav)
        "khatmah4" -> GoldenKhatmah4Screen(store, nav)
        "qibla4" -> GoldenQibla4Screen(store, nav)
        "statistics4" -> GoldenStatistics4Screen(store, nav)
        "misbahaComplete4" -> GoldenMisbahaCompletion4Screen(store, nav)
        // Video5 map picker
        "mapPicker5" -> GoldenMapPicker5Screen(store, nav)
        "video6Settings" -> GoldenVideo6SettingsScreen(store, nav)
        "placeDetail5" -> GoldenPlaceDetail5Screen(store, nav)
        // Video3 gaps
        "misbahaSettings" -> GoldenMisbahaSettingsScreen(store, nav)
        "competition" -> GoldenCompetitionScreen(store, nav)
        "progress3" -> GoldenProgress3Screen(store, nav)
        "toolsExplore" -> GoldenToolsExploreScreen(store, nav)
        "ramadanMakeup" -> GoldenRamadanMakeupScreen(store, nav)
        "credits" -> GoldenCreditsScreen(store, nav)
        "shareApp" -> GoldenShareAppScreen(store, nav)
        "contact" -> GoldenContactScreen(store, nav)
        "follow" -> GoldenFollowScreen(store, nav)
        "moreTools" -> MoreToolsScreen(store, nav)
        // Quran Tayiba merge (Tools/Books)
        "tayibaThemes" -> TayibaThemesScreen(store, nav)
        "memorise" -> TayibaMemoriseScreen(store, nav)
        "qaida" -> GoldenQaida17Screen(store, nav)
        "duas" -> TayibaDuasScreen(store, nav)
        "hijri" -> GoldenIslamicCalendarScreen(store, nav)
        "nearby" -> TayibaNearbyScreen(store, nav)
        "studyReader", "readerSettings" -> ReaderScreen(
            store, nav, store.lastSurah, store.selectedEditionId, store.lastAyah
        )

        // ATHAR extras (Tools / Books)
        "dailyPlan", "blessed" -> DailyPlanScreen(nav)
        "dailyAyah", "dailyArchive" -> DailyArchiveScreen(store, nav)
        "ayahHeart" -> AyahHeartScreen(store, nav)
        "ayahDeck" -> AyahDeckScreen(store, nav)
        "guide" -> GuideScreen(nav)
        "hadith" -> HadithScreen()
        "seerah" -> SeerahScreen(nav)
        "kids" -> GoldenQuranKidsScreen(store, nav)
        "academy" -> AcademyScreen(nav)
        "eLibrary" -> ELibraryScreen()
        "events" -> GoldenIslamicCalendarScreen(store, nav)
        "zakat" -> GoldenZakatScreen(store, nav)
        "giving" -> GivingScreen(store, nav)
        "surahIndex" -> GoldenSurahIndexScreen(store, nav)
        "mushafLibrary" -> MushafLibraryScreen(store, nav)
        "bookmarks" -> BookmarksScreen(store, nav)
        "hifz" -> HifzScreen(store, nav)
        "study" -> StudyScreen(store, nav)
        "catalogues" -> CataloguesScreen(store)
        "playlists" -> PlaylistsScreen(store, nav)
        "adhkarMorning" -> AdhkarSetScreen(
            "Morning Adhkar", ContentData.morningAdhkar, store, "morning")
        "adhkarEvening" -> AdhkarSetScreen(
            "Evening Adhkar", ContentData.eveningAdhkar, store, "evening")
        "adhkarAfterSalah" -> AdhkarSetScreen(
            "After-Salah Azkar", ContentData.afterSalahAdhkar, store, "after-salah")
        "tasbih" -> GoldenMisbahaScreen(store, nav)
        "istighfar" -> IstighfarScreen(store, nav)
        "hisn" -> HisnScreen(nav)
        "names" -> GoldenNames99Screen(store, nav)
        "rabbana" -> RabbanaScreen(nav)
        "moments" -> MomentsScreen(nav)
        "ruqyah" -> RuqyahScreen(store, nav)
        "personalDuas" -> PersonalDuasScreen(store)
        "customAthkar" -> CustomAthkarScreen(store)
        "calm" -> CalmScreen()
        "prayerHome" -> PrayerHubScreen(store, nav)
        "tracker" -> TrackerScreen(store)
        "ramadan" -> RamadanScreen(store, nav)
        "fajr" -> FajrAlarmScreen(store)
        "adhan" -> AdhanScreen(store, nav)
        "masjidMode" -> MasjidModeScreen(store)
        "places" -> PlacesScreen(store)
        "progress" -> TayibaProgressScreen(store, nav)
        "family" -> FamilyScreen(store, nav)
        "legacy" -> LegacyScreen(store)
        "journal" -> JournalScreen(store)
        "companion" -> CompanionScreen(store)
        "downloads" -> DownloadsScreen(store, nav)
        "lookAndFeel" -> LookAndFeelScreen(store)
        "shareStudio" -> ShareStudioScreen(store)
        "sources" -> SourcesScreen()
        else -> TabRoot(store, nav, quranLeafState)
    }
}
