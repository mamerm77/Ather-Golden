package com.athargolden.app.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.screens.AcademyScreen
import com.athargolden.app.screens.AdhkarSetScreen
import com.athargolden.app.screens.AiGuideScreen
import com.athargolden.app.screens.AyahDeckScreen
import com.athargolden.app.screens.BookmarksScreen
import com.athargolden.app.screens.CalmScreen
import com.athargolden.app.screens.CataloguesScreen
import com.athargolden.app.screens.CompanionScreen
import com.athargolden.app.screens.CustomAthkarScreen
import com.athargolden.app.screens.DailyPlanScreen
import com.athargolden.app.screens.DesignsScreen
import com.athargolden.app.screens.DhikrHubScreen
import com.athargolden.app.screens.FajrAlarmScreen
import com.athargolden.app.screens.FeatureDetailScreen
import com.athargolden.app.screens.FeatureIndexScreen
import com.athargolden.app.screens.HadithScreen
import com.athargolden.app.screens.HifzScreen
import com.athargolden.app.screens.HisnScreen
import com.athargolden.app.screens.HomeScreen
import com.athargolden.app.screens.ImamLiveScreen
import com.athargolden.app.screens.IstighfarScreen
import com.athargolden.app.screens.JournalScreen
import com.athargolden.app.screens.KhatmahScreen
import com.athargolden.app.screens.LegacyScreen
import com.athargolden.app.screens.MeHubScreen
import com.athargolden.app.screens.MosquesScreen
import com.athargolden.app.screens.MushafLibraryScreen
import com.athargolden.app.screens.MushafScreen
import com.athargolden.app.screens.NamesScreen
import com.athargolden.app.screens.OnboardingScreen
import com.athargolden.app.screens.PersonalDuasScreen
import com.athargolden.app.screens.PlaylistsScreen
import com.athargolden.app.screens.PrayerHubScreen
import com.athargolden.app.screens.ProgressScreen
import com.athargolden.app.screens.QiblaScreen
import com.athargolden.app.screens.QuranHubScreen
import com.athargolden.app.screens.RabbanaScreen
import com.athargolden.app.screens.RamadanScreen
import com.athargolden.app.screens.ReaderScreen
import com.athargolden.app.screens.SadaqaScreen
import com.athargolden.app.screens.SettingsScreen
import com.athargolden.app.screens.SimpleInfoScreen
import com.athargolden.app.screens.TasbihScreen
import com.athargolden.app.screens.TrackerScreen
import com.athargolden.app.screens.ZakatScreen
import com.athargolden.app.data.ContentData
import com.athargolden.app.theme.LocalTokens

/** Root scaffold: header, routed content, bottom navigation. */
@Composable
fun AppRoot(store: AppStore) {
    val nav = remember { Navigator() }
    val t = LocalTokens.current
    BackHandler(enabled = nav.current != null) { nav.back() }

    Column(modifier = Modifier.fillMaxSize().background(t.page)) {
        // Header (Golden emerald by default; re-skins with pack)
        Box(
            modifier = Modifier.fillMaxWidth().background(t.header)
                .padding(horizontal = 16.dp, vertical = 12.dp)
        ) {
            Column {
                Text("ATHAR Golden", color = t.gold, fontSize = 20.sp,
                    fontWeight = FontWeight.Bold)
                Text(
                    if (nav.current != null) "‹ Back" else nav.tab.label,
                    color = Color.White.copy(alpha = 0.9f), fontSize = 13.sp,
                    modifier = Modifier.padding(top = 2.dp)
                )
            }
            if (nav.current != null) {
                Text(
                    "‹", color = t.gold, fontSize = 26.sp, fontWeight = FontWeight.Bold,
                    modifier = Modifier.align(Alignment.CenterEnd)
                )
            }
        }
        if (nav.current != null) {
            // Whole header acts as back affordance via overlay button row
            Box(modifier = Modifier.fillMaxWidth().background(t.header)) {
                SecondaryButton("‹ Back", modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp)) {
                    nav.back()
                }
            }
        }

        Box(modifier = Modifier.weight(1f)) {
            when (val route = nav.current) {
                null -> when (nav.tab) {
                    Tab.HOME -> HomeScreen(store, nav)
                    Tab.QURAN -> QuranHubScreen(store, nav)
                    Tab.DHIKR -> DhikrHubScreen(store, nav)
                    Tab.PRAYER -> PrayerHubScreen(store, nav)
                    Tab.ME -> MeHubScreen(store, nav)
                    Tab.DESIGNS -> DesignsScreen(store)
                    Tab.INDEX -> FeatureIndexScreen(nav)
                }
                is Navigator.Route.Reader -> ReaderScreen(store, nav, route.surah, route.editionId)
                is Navigator.Route.Mushaf -> MushafScreen(store, nav, route.editionId)
                is Navigator.Route.FeatureDetail -> FeatureDetailScreen(store, route.feature)
                is Navigator.Route.Destination -> DestinationScreen(store, nav, route.key, route.feature)
            }
        }

        NavigationBar(containerColor = t.header) {
            Tab.values().forEach { tab ->
                NavigationBarItem(
                    selected = nav.tab == tab && nav.current == null,
                    onClick = { nav.selectTab(tab) },
                    icon = { Text(tab.symbol, fontSize = 18.sp) },
                    label = { Text(tab.label, fontSize = 11.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = t.gold,
                        selectedTextColor = t.gold,
                        unselectedIconColor = Color.White.copy(alpha = 0.75f),
                        unselectedTextColor = Color.White.copy(alpha = 0.75f),
                        indicatorColor = t.primary
                    )
                )
            }
        }
    }
}

/** Routes every catalogue destination key to a real screen. */
@Composable
private fun DestinationScreen(
    store: AppStore, nav: Navigator, key: String,
    feature: com.athargolden.app.model.FeatureItem?
) {
    when (key) {
        "istighfar", "island" -> IstighfarScreen(store, nav)
        "companion" -> CompanionScreen(store)
        "legacy" -> LegacyScreen(store)
        "journal" -> JournalScreen(store)
        "settings" -> SettingsScreen(store, nav)
        "designs" -> DesignsScreen(store)
        "onboarding" -> OnboardingScreen(store, nav)
        "progress" -> ProgressScreen(store)
        "mushafLibrary" -> MushafLibraryScreen(store, nav)
        "mushaf" -> MushafLibraryScreen(store, nav)
        "reader", "quran", "search" -> QuranHubScreen(store, nav)
        "dailyAyah", "ayahDeck" -> AyahDeckScreen(store, nav)
        "bookmarks", "playlists" -> PlaylistsScreen(store, nav)
        "catalogues" -> CataloguesScreen(store)
        "dhikr", "adhkarMorning" -> AdhkarSetScreen("Morning Adhkar", ContentData.morningAdhkar)
        "adhkarEvening" -> AdhkarSetScreen("Evening Adhkar", ContentData.eveningAdhkar)
        "adhkarAfterSalah" -> AdhkarSetScreen("After-Salah Azkar", ContentData.afterSalahAdhkar)
        "tasbih", "walking" -> TasbihScreen(store, nav)
        "hisn" -> HisnScreen()
        "hadith" -> HadithScreen()
        "names" -> NamesScreen()
        "rabbana" -> RabbanaScreen()
        "personalDuas", "lovedOnes" -> PersonalDuasScreen(store)
        "customAthkar" -> CustomAthkarScreen(store)
        "calm" -> CalmScreen()
        "prayer", "forbidden" -> PrayerHubScreen(store, nav)
        "qibla" -> QiblaScreen(store)
        "tracker" -> TrackerScreen(store)
        "zakat" -> ZakatScreen()
        "ramadan" -> RamadanScreen(store, nav)
        "fajr" -> FajrAlarmScreen(store)
        "khatmah" -> KhatmahScreen(store, nav)
        "dailyPlan", "blessed" -> DailyPlanScreen(nav)
        "sadaqa" -> SadaqaScreen(store)
        "academy", "foundations" -> AcademyScreen(nav)
        "hifz", "coach", "voiceSearch" -> HifzScreen(store, nav)
        "aiGuide" -> AiGuideScreen()
        "mosques", "halal" -> MosquesScreen(store)
        "imamLive" -> ImamLiveScreen()
        "dreams" -> SimpleInfoScreen(
            "Dreams (gated)", "Interpretation only with named scholarly ownership",
            listOf(
                "Dream interpretation is gated: it ships only if a named scholarly " +
                    "reviewer owns the corpus, otherwise it stays excluded.",
                "No automated or AI dream rulings are offered."
            ),
            "Excludable by decision (−12 points in the programme); honest placeholder."
        )
        "eLibrary" -> SimpleInfoScreen(
            "E-Library", "Books and long-form reading",
            listOf(
                "Foundations texts, seerah volumes and reviewed works connect with " +
                    "licensed e-book files and offline reading."
            ),
            "Licensed book files required; no pirated texts."
        )
        "seerah" -> SimpleInfoScreen(
            "Seerah", "Routes, timeline and collections",
            listOf(
                "Makkah and Madinah routes, key events timeline, and sourced " +
                    "collections — original writing, scholarly reviewed.",
                "Hajj/Umrah guide joins this section with step-by-step rites."
            ),
            "Full illustrated content after scholarly review."
        )
        "kids" -> SimpleInfoScreen(
            "Kids Stories & Qaida", "Stories, letters, gentle memorisation",
            listOf(
                "Prophet stories in original words, Qaida Noorania letters, " +
                    "colour-banded Kids Mushaf, safeguarding-reviewed.",
                "No ads, no chat, no external links in kids mode."
            ),
            "Original illustration only; safeguarding review gate."
        )
        "ruqyah" -> SimpleInfoScreen(
            "Ruqyah Library", "Sourced ruqyah from Quran and Sunnah",
            listOf(
                "Al-Fatiha, Ayat al-Kursi, Al-Ikhlas, Al-Falaq, An-Nas and sourced " +
                    "duas with references.",
                "Ruqyah is presented as worship, never as medical treatment claims."
            ),
            "Full verified set after scholarly review."
        )
        "car" -> SimpleInfoScreen(
            "Car Mode", "Hands-free listening",
            listOf(
                "Large controls, voice-first, auto-advance recitation and adhkar. " +
                    "Screen stays minimal while driving."
            ),
            "Android Auto / driving-mode integration is a native target."
        )
        "duaWall", "family", "majlis" -> SimpleInfoScreen(
            "Family, Majlis & Dua Wall", "Gather, pray for one another",
            listOf(
                "Family Circle shared khatmah, majlis QR gather, dua wall and " +
                    "\"pray for someone\" — moderated, private by default, no vanity counts."
            ),
            "Governed backend required; no public unmoderated wall."
        )
        "greetingCards", "shareCards" -> SimpleInfoScreen(
            "Greeting & Share Cards", "Beautiful, sincerity-first",
            listOf(
                "Eid/Ramadan greeting cards, wird cards and ayah share images/videos " +
                    "with original artwork. Counts can always be hidden."
            ),
            "Gift booklet and timetable PDFs generate from the same templates."
        )
        "linguistics", "mutashabihat", "rootGalaxy", "visualQuran" -> SimpleInfoScreen(
            "Study Desk", "Linguistics, mutashabihat, roots, visual Quran",
            listOf(
                "Word-by-word gloss, i'rab/morphology, similar-verse (mutashabihat) " +
                    "explorer, Root Galaxy (1,642 roots) and Visual Quran topic maps.",
                "Topic colour-coding follows the Golden study-desk pattern."
            ),
            "Morphology/root datasets are licensed; visualisations are original."
        )
        "qurantv", "quranTv" -> SimpleInfoScreen(
            "QuranTV / Live", "Live recitation and lessons",
            listOf(
                "Live streams and scheduled lessons connect with licensed broadcast " +
                    "partners; TV app target shares this catalogue."
            ),
            "Stream licences required; no restreaming without rights."
        )
        "missedRakah" -> SimpleInfoScreen(
            "Missed Rakah Guide", "Making up rak'ahs calmly",
            listOf(
                "Step-by-step guidance for latecomers: what counts, what to complete " +
                    "after the imam's salam, with sourced evidence and school notes."
            ),
            "Scholarly review gate before release."
        )
        "masjidMode" -> SimpleInfoScreen(
            "Masjid Mode", "Quiet in the house of Allah",
            listOf(
                "Auto-silence prompts, prayer-space etiquette, imam-following " +
                    "reminders and offline-first content."
            ),
            "Geofencing is opt-in only; no background location tracking."
        )
        "engagement" -> SimpleInfoScreen(
            "Engagement & Gift Pool", "Time with Quran, ethically",
            listOf(
                "Engagement time measures presence, not taps. Sadqa Jaria gift pool " +
                    "is specified without virtual currency or gambling mechanics."
            ),
            "Rules require scholarly and legal review before any launch."
        )
        "widgets", "watch" -> SimpleInfoScreen(
            "Widgets & Wearables", "Prayer and daily ayah at a glance",
            listOf(
                "Android home-screen widget ships in this project (prayer/daily ayah). " +
                    "Wear OS companion, widget designer, favourite-ayah rotation and " +
                    "Hijri icon connect as native targets."
            ),
            "Wear OS is a separate module; not faked in the phone app."
        )
        else -> if (feature != null) FeatureDetailScreen(store, feature)
            else SimpleInfoScreen(
                "Feature", key,
                listOf("This destination is specified in the consolidated documents."),
                "Honest placeholder — see Feature Index for status."
            )
    }
}
