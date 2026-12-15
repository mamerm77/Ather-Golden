package com.athargolden.app.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.athargolden.app.data.PlacedFeature
import com.athargolden.app.model.FeatureHome
import com.athargolden.app.model.ReaderMode

/**
 * Golden tab bar: Dashboard (Mohammed, 2026-12-15 — the landing page
 * on app open, aggregating every tab) first, then the five Golden
 * tabs from his screen recording — Books · Audio · Alerts · Tools ·
 * Quran, Quran rightmost; selecting Quran still shows the closed
 * Mushaf cover full screen. Extras live inside Tools/Books so the
 * Golden flow is never broken. Settings = gear pill, search =
 * magnifier pill.
 */
enum class Tab(val label: String) {
    // Icons are real Material icons, mapped in AppRoot's tab bar;
    // every tab always shows icon + label together.
    DASHBOARD("Dashboard"),
    BOOKS("Books"), AUDIO("Audio"), ALERTS("Alerts"),
    TOOLS("Tools"), QURAN("Quran");

    companion object {
        fun forHome(home: FeatureHome): Tab? = when (home) {
            FeatureHome.QURAN -> QURAN
            FeatureHome.HOME -> DASHBOARD
            FeatureHome.DHIKR,
            FeatureHome.PRAYER, FeatureHome.ME -> TOOLS
            FeatureHome.CONTEXTUAL -> null
        }
    }
}

/** Typed navigation, independent preserved stack per tab. */
class Navigator {
    var tab by mutableStateOf(Tab.DASHBOARD)
        private set
    private val stacks = mutableStateMapOf<Tab, List<Route>>().apply {
        Tab.values().forEach { put(it, emptyList()) }
    }
    val current: Route? get() = stacks[tab]?.lastOrNull()
    val depth: Int get() = stacks[tab]?.size ?: 0

    sealed class Route {
        data class Destination(val key: String) : Route()
        data class Reader(
            val surah: Int, val ayah: Int = 1,
            val editionId: String = "hafs-madani",
            val mode: ReaderMode = ReaderMode.MUSHAF
        ) : Route()
        data class Mushaf(val editionId: String) : Route()
        data class Page(val page: Int, val editionId: String = "hafs-madani") : Route()
        data class Search(val query: String = "") : Route()
        object InternalQa : Route()
        object Onboarding : Route()
    }

    private fun push(route: Route) { stacks[tab] = (stacks[tab] ?: emptyList()) + route }
    fun selectTab(t: Tab) { if (t == tab) stacks[t] = emptyList() else tab = t }
    fun go(key: String) = push(Route.Destination(key))
    fun goIn(t: Tab, key: String) { tab = t; push(Route.Destination(key)) }
    fun openSearch(query: String = "") = push(Route.Search(query))

    fun openReader(
        surah: Int, editionId: String = "hafs-madani", ayah: Int = 1,
        mode: ReaderMode = ReaderMode.MUSHAF, modalFromHome: Boolean = false
    ) {
        if (!modalFromHome) tab = Tab.QURAN
        push(Route.Reader(surah, ayah, editionId, mode))
    }

    fun openMushaf(editionId: String) { tab = Tab.QURAN; push(Route.Mushaf(editionId)) }
    fun openPage(page: Int, editionId: String = "hafs-madani") {
        tab = Tab.QURAN; push(Route.Page(page.coerceIn(1, 604), editionId))
    }

    /** Placeholder/gated features are absent from production. */
    fun openFeature(placed: PlacedFeature, internal: Boolean = false): Boolean {
        if (!placed.productionVisible && !internal) return false
        Tab.forHome(placed.home)?.let { tab = it }
        when (placed.route) {
            "readerHome" -> push(Route.Reader(1, 1))
            "search" -> push(Route.Search())
            "onboarding" -> push(Route.Onboarding)
            else -> push(Route.Destination(placed.route))
        }
        return true
    }

    fun openInternalQa() = push(Route.InternalQa)
    fun openOnboarding() = push(Route.Onboarding)
    fun back(): Boolean {
        val stack = stacks[tab] ?: return false
        if (stack.isEmpty()) return false
        stacks[tab] = stack.dropLast(1); return true
    }
    fun popToRoot(t: Tab = tab) { stacks[t] = emptyList() }

    /** Deep links; legacy home/dhikr/prayer/me land inside Tools. */
    fun handleDeepLink(uri: String?): Boolean {
        if (uri.isNullOrBlank() ||
            !(uri.startsWith("athar://") || uri.startsWith("tayiba://"))
        ) return false
        val rest = uri.removePrefix("athar://").removePrefix("tayiba://")
        val path = rest.substringBefore('?').trim('/')
        val params = rest.substringAfter('?', "").split('&')
            .filter { it.contains('=') }
            .associate { it.substringBefore('=') to it.substringAfter('=') }
        fun land(t: Tab, route: Route? = null) {
            tab = t; stacks[t] = if (route == null) emptyList() else listOf(route)
        }
        when (path) {
            // Bare athar:// / tayiba:// and home/dashboard land on
            // the Dashboard, the app-open landing page. The ATHAR
            // daily Home screen stays reachable from Tools.
            "dashboard", "home", "" -> land(Tab.DASHBOARD)
            "quran" -> land(Tab.QURAN)
            "quran/reader" -> land(Tab.QURAN, Route.Reader(
                surah = params["surah"]?.toIntOrNull()?.coerceIn(1, 114) ?: 1,
                ayah = params["ayah"]?.toIntOrNull()?.coerceAtLeast(1) ?: 1,
                editionId = params["edition"] ?: "hafs-madani"))
            "quran/mushaf" -> land(Tab.QURAN, Route.Mushaf(params["edition"] ?: "hafs-madani"))
            "quran/page" -> land(Tab.QURAN,
                Route.Page(params["page"]?.toIntOrNull()?.coerceIn(1, 604) ?: 1))
            "books" -> land(Tab.BOOKS)
            "audio" -> land(Tab.AUDIO)
            "alerts" -> land(Tab.ALERTS)
            "tools" -> land(Tab.TOOLS)
            "dhikr" -> land(Tab.TOOLS, Route.Destination("athkar"))
            "dhikr/counter" -> land(Tab.TOOLS, Route.Destination("tasbih"))
            "dhikr/adhkar" -> land(Tab.TOOLS, Route.Destination(when (params["set"]) {
                "evening" -> "adhkarEvening"; "after-salah" -> "adhkarAfterSalah"
                else -> "adhkarMorning" }))
            "prayer" -> land(Tab.TOOLS, Route.Destination("prayerHome"))
            "prayer/qibla" -> land(Tab.TOOLS, Route.Destination("qibla"))
            "me", "settings" -> land(Tab.TOOLS, Route.Destination("settings"))
            "me/look-and-feel" -> land(Tab.TOOLS, Route.Destination("appearance"))
            "search" -> land(Tab.QURAN, Route.Search(params["q"] ?: ""))
            // Quran Tayiba tools
            "tools/themes", "themes" ->
                land(Tab.TOOLS, Route.Destination("tayibaThemes"))
            "tools/memorise", "memorise" ->
                land(Tab.TOOLS, Route.Destination("memorise"))
            "learn/qaida", "qaida" ->
                land(Tab.TOOLS, Route.Destination("qaida"))
            "tools/names" -> land(Tab.TOOLS, Route.Destination("names"))
            "tools/duas" -> land(Tab.TOOLS, Route.Destination("duas"))
            "tools/tasbeeh" -> land(Tab.TOOLS, Route.Destination("tasbih"))
            "tools/zakat" -> land(Tab.TOOLS, Route.Destination("zakat"))
            "tools/hijri" -> land(Tab.TOOLS, Route.Destination("hijri"))
            "tools/nearby" -> land(Tab.TOOLS, Route.Destination("nearby"))
            "bookmarks" -> land(Tab.QURAN, Route.Destination("bookmarks"))
            "progress" -> land(Tab.TOOLS, Route.Destination("progress"))
            else -> return false
        }
        return true
    }
}

private val TITLES = mapOf(
    "home" to "Home", "dashboard" to "Dashboard",
    "settings" to "Settings", "appearance" to "Mushaf Appearance",
    "lookAndFeel" to "Mushaf Appearance", "readingSettings" to "Reading",
    "notificationSettings" to "Notifications", "athkar" to "Athkar",
    "athkarMorning" to "Morning Athkar", "adhkarMorning" to "Morning Athkar",
    "athkarEvening" to "Evening Athkar", "adhkarEvening" to "Evening Athkar",
    "athkarSleep" to "Sleep Athkar", "athkarAfter" to "After-Salah Athkar",
    "adhkarAfterSalah" to "After-Salah Athkar", "athkarAwrad" to "Awrad",
    "athkarFavorites" to "Favourite Athkar", "hisn" to "Hisn al-Muslim",
    "khatmah" to "Khatmah", "khatmahCreate" to "New Khatmah",
    "khatmahDetails" to "Khatmah Details", "qibla" to "Qibla & Mosques",
    "addCopy" to "Add Quran Copy", "bookCategory" to "Library",
    "audioList" to "Audio", "statistics" to "Statistics",
    "progressLevels" to "Progress Levels",
    "misbahaSettings" to "Misbaha Settings",
    "competition" to "Dhikr Competition", "progress3" to "Progress",
    "toolsExplore" to "Explore Tools",
    "ramadanMakeup" to "Ramadan Make-up", "credits" to "Credits & Sources",
    "shareApp" to "Share the App", "contact" to "Contact",
    "follow" to "Follow", "sources" to "Sources & Review",
    "languageSettings" to "Language",
    "prayerHome" to "Prayer Times", "mushafLibrary" to "My Quran Copies",
    "surahIndex" to "Contents", "bookmarks" to "Bookmarks",
    "tasbih" to "Misbaha", "istighfar" to "Istighfar", "hadith" to "Hadith",
    "names" to "99 Names", "rabbana" to "40 Rabbana Duas",
    "personalDuas" to "Personal Duas", "customAthkar" to "Custom Athkar",
    "calm" to "Calm", "tracker" to "Prayer Tracker", "ramadan" to "Ramadan",
    "fajr" to "Fajr Alarm", "adhan" to "Adhan", "masjidMode" to "Masjid Mode",
    "places" to "Mosques & Halal", "events" to "Islamic Events",
    "zakat" to "Zakat", "giving" to "Giving", "ayahDeck" to "Ayah Deck",
    "dailyAyah" to "Daily Ayah", "dailyArchive" to "Past Days",
    "ayahHeart" to "Ayah for My Heart", "dailyPlan" to "Daily Plan",
    "blessed" to "Daily Plan", "academy" to "Learn", "seerah" to "Seerah",
    "kids" to "Kids & Qaida", "eLibrary" to "E-Library", "ruqyah" to "Ruqyah",
    "guide" to "Guide", "hifz" to "Hifz", "study" to "Study",
    "catalogues" to "Catalogues", "playlists" to "Playlists",
    "journal" to "Journal", "legacy" to "Legacy Letters",
    "companion" to "Companion", "family" to "Family & Majlis",
    "progress" to "Progress", "downloads" to "Downloads & Storage",
    "shareStudio" to "Share Studio", "moments" to "Duas for Moments",
    "readerSettings" to "Study Reader", "studyReader" to "Study Reader",
    "moreTools" to "More tools",
    "video4" to "Explore", "athkar4" to "Athkar",
    "athkarReader4" to "Athkar", "awrad4" to "Awrad",
    "khatmah4" to "Khatmah Details", "qibla4" to "Qibla & Mosques",
    "statistics4" to "Statistics",
    "misbahaComplete4" to "Completion Share",
    "mapPicker5" to "Map Picker", "placeDetail5" to "Place",
    "tayibaThemes" to "Themes", "memorise" to "Memorise",
    "qaida" to "Learn to read Arabic", "duas" to "Duas from the Quran",
    "hijri" to "Hijri calendar", "nearby" to "Mosques & halal food"
)

/** Human title for the top bar; route keys never leak to the user. */
fun routeTitle(route: Navigator.Route?, tab: Tab): String = when (route) {
    null -> tab.label
    is Navigator.Route.Reader -> "Quran"
    is Navigator.Route.Mushaf -> "Quran"
    is Navigator.Route.Page -> "Page ${route.page}"
    is Navigator.Route.Search -> "Search"
    is Navigator.Route.InternalQa -> "Internal QA"
    is Navigator.Route.Onboarding -> "Welcome"
    is Navigator.Route.Destination -> TITLES[route.key] ?: tab.label
}
