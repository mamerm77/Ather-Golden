package com.athargolden.app.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.athargolden.app.model.FeatureItem

/** Bottom tabs: ATHAR's Home/Quran/Dhikr/Prayer/Me + Designs + Feature Index. */
enum class Tab(val label: String, val symbol: String) {
    HOME("Home", "⌂"),
    QURAN("Quran", "۞"),
    DHIKR("Dhikr", "◉"),
    PRAYER("Prayer", "☾"),
    ME("Me", "✿"),
    DESIGNS("Designs", "❖"),
    INDEX("Features", "☰")
}

/**
 * Lightweight state navigation (no navigation-compose dependency, matching
 * the iOS tab + destination-string routing). Destination strings come from
 * the 144-feature catalogue; unknown/generic routes land on the honest
 * feature-detail screen.
 */
class Navigator {
    var tab by mutableStateOf(Tab.HOME); private set
    private val backStack = mutableStateListOf<Route>()
    val current: Route? get() = backStack.lastOrNull()

    sealed class Route {
        data class Destination(val key: String, val feature: FeatureItem? = null) : Route()
        data class Reader(val surah: Int, val editionId: String = "flowing") : Route()
        data class Mushaf(val editionId: String) : Route()
        data class FeatureDetail(val feature: FeatureItem) : Route()
    }

    fun selectTab(t: Tab) {
        tab = t
        backStack.clear()
    }

    fun go(key: String, feature: FeatureItem? = null) {
        backStack.add(Route.Destination(key, feature))
    }

    fun openReader(surah: Int, editionId: String = "flowing") {
        backStack.add(Route.Reader(surah, editionId))
    }

    fun openMushaf(editionId: String) {
        backStack.add(Route.Mushaf(editionId))
    }

    fun openFeature(feature: FeatureItem) {
        // Real screens where built; generic/placeholder routes keep the
        // catalogue entry so the detail screen can be honest about status.
        if (feature.destination == "generic") backStack.add(Route.FeatureDetail(feature))
        else backStack.add(Route.Destination(feature.destination, feature))
    }

    fun back(): Boolean {
        if (backStack.isEmpty()) return false
        backStack.removeAt(backStack.lastIndex)
        return true
    }
}
