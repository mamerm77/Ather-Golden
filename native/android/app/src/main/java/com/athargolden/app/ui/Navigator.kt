package com.athargolden.app.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.athargolden.app.data.PlacedFeature
import com.athargolden.app.model.FeatureHome
import com.athargolden.app.model.ReaderMode

/**
 * Exactly five tabs, forever (blueprint 3.1): Home · Quran · Dhikr ·
 * Prayer · Me. Design packs live in Me -> Look & Feel; the feature
 * registry is internal QA only. Neither is a tab.
 */
enum class Tab(val label: String, val symbol: String) {
    HOME("Home", "⌂"),
    QURAN("Quran", "۞"),
    DHIKR("Dhikr", "◉"),
    PRAYER("Prayer", "☾"),
    ME("Me", "✿");

    companion object {
        fun forHome(home: FeatureHome): Tab? = when (home) {
            FeatureHome.HOME -> HOME
            FeatureHome.QURAN -> QURAN
            FeatureHome.DHIKR -> DHIKR
            FeatureHome.PRAYER -> PRAYER
            FeatureHome.ME -> ME
            FeatureHome.CONTEXTUAL -> null
        }
    }
}

/**
 * Typed state navigation with an independent, preserved stack per tab.
 * Depth rule: daily worship at most 2 taps from cold start, any feature
 * at most 3 pushes from its tab root; sheets and mode switches do not
 * add depth. A cross-tab door switches to the canonical tab and pushes
 * there; a modal task opened from Home (wird reader, due azkar,
 * istighfar) stays on the Home stack so completion returns Home.
 */
class Navigator {
    var tab by mutableStateOf(Tab.HOME)
        private set

    private val stacks = mutableStateMapOf<Tab, List<Route>>().apply {
        Tab.values().forEach { put(it, emptyList()) }
    }

    val current: Route? get() = stacks[tab]?.lastOrNull()
    val depth: Int get() = stacks[tab]?.size ?: 0

    sealed class Route {
        data class Destination(val key: String) : Route()
        data class Reader(
            val surah: Int,
            val ayah: Int = 1,
            val editionId: String = "hafs-madani",
            val mode: ReaderMode = ReaderMode.MUSHAF
        ) : Route()

        data class Mushaf(val editionId: String) : Route()
        data class Search(val query: String = "") : Route()

        /** Debug builds only; never reachable in production. */
        object InternalQa : Route()
        object Onboarding : Route()
    }

    private fun push(route: Route) {
        stacks[tab] = (stacks[tab] ?: emptyList()) + route
    }

    /** Switching tabs preserves each stack; re-tapping a tab pops to root. */
    fun selectTab(t: Tab) {
        if (t == tab) {
            stacks[t] = emptyList()
        } else {
            tab = t
        }
    }

    fun go(key: String) {
        push(Route.Destination(key))
    }

    /** Door into another tab's canonical home. */
    fun goIn(t: Tab, key: String) {
        tab = t
        push(Route.Destination(key))
    }

    fun openSearch(query: String = "") {
        push(Route.Search(query))
    }

    fun openReader(
        surah: Int,
        editionId: String = "hafs-madani",
        ayah: Int = 1,
        mode: ReaderMode = ReaderMode.MUSHAF,
        modalFromHome: Boolean = false
    ) {
        if (!modalFromHome) tab = Tab.QURAN
        push(Route.Reader(surah, ayah, editionId, mode))
    }

    fun openMushaf(editionId: String) {
        tab = Tab.QURAN
        push(Route.Mushaf(editionId))
    }

    /**
     * Opens a placed feature at its canonical home. Placeholder/gated
     * features are absent from production: this returns false and does
     * not navigate. Internal QA passes [internal] in debug builds only.
     */
    fun openFeature(placed: PlacedFeature, internal: Boolean = false): Boolean {
        if (!placed.productionVisible && !internal) return false
        val target = Tab.forHome(placed.home)
        if (target != null) tab = target
        when (placed.route) {
            "readerHome" -> push(Route.Reader(1, 1))
            "search" -> push(Route.Search())
            "onboarding" -> push(Route.Onboarding)
            else -> push(Route.Destination(placed.route))
        }
        return true
    }

    fun openInternalQa() {
        push(Route.InternalQa)
    }

    fun openOnboarding() {
        push(Route.Onboarding)
    }

    fun back(): Boolean {
        val stack = stacks[tab] ?: return false
        if (stack.isEmpty()) return false
        stacks[tab] = stack.dropLast(1)
        return true
    }

    fun popToRoot(t: Tab = tab) {
        stacks[t] = emptyList()
    }

    /**
     * Stable deep-link registry shared with widgets/notifications:
     * athar://quran/reader?surah=18&ayah=1 · athar://prayer ·
     * athar://dhikr/counter · athar://dhikr/adhkar?set=morning ·
     * athar://me/look-and-feel · athar://search?q=zakat
     * Lands on the exact task in its canonical tab, stack built beneath.
     */
    fun handleDeepLink(uri: String?): Boolean {
        if (uri.isNullOrBlank() || !uri.startsWith("athar://")) return false
        val rest = uri.removePrefix("athar://")
        val path = rest.substringBefore('?').trim('/')
        val params = rest.substringAfter('?', "")
            .split('&').filter { it.contains('=') }
            .associate { it.substringBefore('=') to it.substringAfter('=') }
        fun land(t: Tab, route: Route? = null) {
            tab = t
            stacks[t] = if (route == null) emptyList() else listOf(route)
        }
        when (path) {
            "home", "" -> land(Tab.HOME)
            "quran" -> land(Tab.QURAN)
            "quran/reader" -> land(
                Tab.QURAN,
                Route.Reader(
                    surah = params["surah"]?.toIntOrNull()?.coerceIn(1, 114) ?: 1,
                    ayah = params["ayah"]?.toIntOrNull()?.coerceAtLeast(1) ?: 1,
                    editionId = params["edition"] ?: "hafs-madani"
                )
            )
            "quran/mushaf" -> land(
                Tab.QURAN,
                Route.Mushaf(params["edition"] ?: "hafs-madani")
            )
            "dhikr" -> land(Tab.DHIKR)
            "dhikr/counter" -> land(Tab.DHIKR, Route.Destination("tasbih"))
            "dhikr/adhkar" -> land(
                Tab.DHIKR,
                Route.Destination(
                    when (params["set"]) {
                        "evening" -> "adhkarEvening"
                        "after-salah" -> "adhkarAfterSalah"
                        else -> "adhkarMorning"
                    }
                )
            )
            "prayer" -> land(Tab.PRAYER)
            "prayer/qibla" -> land(Tab.PRAYER, Route.Destination("qibla"))
            "me" -> land(Tab.ME)
            "me/look-and-feel" -> land(Tab.ME, Route.Destination("lookAndFeel"))
            "search" -> land(Tab.HOME, Route.Search(params["q"] ?: ""))
            else -> return false
        }
        return true
    }
}

/** Human title for the emerald header; route keys never leak to the user. */
fun routeTitle(route: Navigator.Route?, tab: Tab): String = when (route) {
    null -> tab.label
    is Navigator.Route.Reader -> "Reader"
    is Navigator.Route.Mushaf -> "Mushaf"
    is Navigator.Route.Search -> "Search"
    is Navigator.Route.InternalQa -> "Internal QA"
    is Navigator.Route.Onboarding -> "Welcome"
    is Navigator.Route.Destination -> when (route.key) {
        "lookAndFeel" -> "Look & Feel"
        "settings" -> "Settings"
        "mushafLibrary" -> "Mushaf Library"
        "adhkarMorning" -> "Morning Adhkar"
        "adhkarEvening" -> "Evening Adhkar"
        "adhkarAfterSalah" -> "After-Salah Azkar"
        "tasbih" -> "Tasbih"
        "istighfar" -> "Istighfar"
        "hisn" -> "Hisn al-Muslim"
        "hadith" -> "Hadith"
        "names" -> "99 Names"
        "rabbana" -> "40 Rabbana Duas"
        "personalDuas" -> "Personal Duas"
        "customAthkar" -> "Custom Athkar"
        "calm" -> "Calm"
        "qibla" -> "Qibla"
        "tracker" -> "Prayer Tracker"
        "ramadan" -> "Ramadan"
        "fajr" -> "Fajr Alarm"
        "adhan" -> "Adhan"
        "masjidMode" -> "Masjid Mode"
        "places" -> "Mosques & Halal"
        "events" -> "Islamic Events"
        "zakat" -> "Zakat"
        "giving" -> "Giving"
        "khatmah" -> "Khatmah & Wird"
        "ayahDeck" -> "Ayah Deck"
        "dailyAyah" -> "Daily Ayah"
        "dailyArchive" -> "Past Days"
        "ayahHeart" -> "Ayah for My Heart"
        "dailyPlan", "blessed" -> "Daily Plan"
        "academy" -> "Learn"
        "seerah" -> "Seerah"
        "kids" -> "Kids & Qaida"
        "eLibrary" -> "E-Library"
        "ruqyah" -> "Ruqyah"
        "guide" -> "Guide"
        "hifz" -> "Hifz"
        "study" -> "Study"
        "catalogues" -> "Catalogues"
        "playlists" -> "Playlists"
        "bookmarks" -> "Bookmarks"
        "journal" -> "Journal"
        "legacy" -> "Legacy Letters"
        "companion" -> "Companion"
        "family" -> "Family & Majlis"
        "progress" -> "Progress"
        "downloads" -> "Downloads & Storage"
        "shareStudio" -> "Share Studio"
        "moments" -> "Duas for Moments"
        "readerSettings" -> "Reader Settings"
        else -> tab.label
    }
}
