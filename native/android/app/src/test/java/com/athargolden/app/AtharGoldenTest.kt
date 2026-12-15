package com.athargolden.app

import com.athargolden.app.data.ContentData
import com.athargolden.app.data.FeatureCatalog
import com.athargolden.app.data.FeaturePlacement
import com.athargolden.app.data.LibraryCatalog
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.data.TayibaData
import com.athargolden.app.screens.MushafSvgCache
import com.athargolden.app.model.FeatureHome
import com.athargolden.app.model.FeatureTier
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.Tab
import com.athargolden.app.service.KhatmahPlanner
import com.athargolden.app.service.PrayerService
import com.athargolden.app.service.ZakatCalculator
import com.athargolden.app.theme.ThemeCatalog
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Coverage and maths tests mirroring iOS AtharGoldenTests. */
class AtharGoldenTest {

    @Test
    fun featureCatalogueIsComplete() {
        assertEquals(144, FeatureCatalog.all.size)
        assertEquals(42, FeatureCatalog.all.count { it.sourceApp == "ATHAR" })
        assertEquals(16, FeatureCatalog.sourceApps.size)
    }

    @Test
    fun surahCatalogueIsComplete() {
        assertEquals(114, SurahCatalog.all.size)
        assertEquals(7, SurahCatalog.surah(1)?.ayahCount)
        assertEquals(286, SurahCatalog.surah(2)?.ayahCount)
    }

    @Test
    fun mushafLibraryAndThemes() {
        assertEquals(14, ContentData.mushafEditions.size)
        assertTrue(ContentData.mushafEditions.any { it.id == "warsh" })
        assertTrue(ContentData.mushafEditions.any { it.id == "qaloon" })
        assertTrue(ContentData.mushafEditions.any { it.id == "indo-pak" })
        assertEquals(17, ThemeCatalog.all.size)
        assertTrue(ThemeCatalog.all.first().isMain)
        assertEquals("golden", ThemeCatalog.all.first().id)
    }

    @Test
    fun blueprintPlacementReconciles() {
        assertEquals(144, FeaturePlacement.all.size)
        assertEquals(33, FeaturePlacement.countIn(FeatureHome.HOME))
        assertEquals(35, FeaturePlacement.countIn(FeatureHome.QURAN))
        assertEquals(16, FeaturePlacement.countIn(FeatureHome.DHIKR))
        assertEquals(18, FeaturePlacement.countIn(FeatureHome.PRAYER))
        assertEquals(18, FeaturePlacement.countIn(FeatureHome.ME))
        assertEquals(24, FeaturePlacement.countIn(FeatureHome.CONTEXTUAL))
        // Tier matrix from blueprint section 6.
        fun tier(home: FeatureHome, tier: FeatureTier) =
            FeaturePlacement.all.count { it.home == home && it.tier == tier }
        assertEquals(6, tier(FeatureHome.HOME, FeatureTier.T1))
        assertEquals(19, tier(FeatureHome.HOME, FeatureTier.T2))
        assertEquals(8, tier(FeatureHome.HOME, FeatureTier.T3))
        assertEquals(5, tier(FeatureHome.QURAN, FeatureTier.T1))
        assertEquals(16, tier(FeatureHome.QURAN, FeatureTier.T2))
        assertEquals(14, tier(FeatureHome.QURAN, FeatureTier.T3))
        assertEquals(3, tier(FeatureHome.DHIKR, FeatureTier.T1))
        assertEquals(2, tier(FeatureHome.PRAYER, FeatureTier.T1))
        assertEquals(0, tier(FeatureHome.ME, FeatureTier.T1))
        assertEquals(18, tier(FeatureHome.CONTEXTUAL, FeatureTier.T3))
        // Every feature placed exactly once, no generic destinations.
        assertEquals(144, FeaturePlacement.all.map { it.feature.name }.distinct().size)
        assertTrue(FeatureCatalog.all.none { it.destination == "generic" })
    }

    @Test
    fun placeholdersAbsentFromProduction() {
        assertTrue(
            FeaturePlacement.all
                .filter { it.feature.status == "placeholder" }
                .none { it.productionVisible }
        )
        assertTrue(FeaturePlacement.searchProduction("dreams").isEmpty())
        assertTrue(
            FeaturePlacement.searchProduction("zakat")
                .any { it.feature.name == "Zakat calculator" }
        )
        // 14 editions in catalogue data; only licensed/live in production.
        assertEquals(14, ContentData.mushafEditions.size)
        assertTrue(
            ContentData.mushafEditions.filter { it.productionVisible }
                .none { it.id in listOf("warsh", "qaloon", "indo-pak") }
        )
    }

    @Test
    fun dashboardPlusFiveGoldenTabsAndLaunchPacks() {
        assertEquals(
            listOf("Dashboard", "Books", "Audio", "Alerts", "Tools", "Quran"),
            Tab.values().map { it.label }
        )
        assertEquals(17, ThemeCatalog.all.size)
        assertEquals(5, ThemeCatalog.launchPacks.size)
        assertEquals("golden", ThemeCatalog.launchPacks.first().id)
        assertEquals(
            "golden",
            ThemeCatalog.productionPack("athkar-blue").id
        )
        // Golden flow: grey ground, cream scripture only.
        val golden = ThemeCatalog.all.first().light
        assertEquals(0xFFF2F2F4, golden.page.value.toLong() and 0xFFFFFFFF)
        assertEquals(0xFFFBF3DC, golden.mushafPage.value.toLong() and 0xFFFFFFFF)
    }

    @Test
    fun deepLinksLandOnCanonicalTask() {
        val nav = Navigator()
        // Landing page on app open is the Dashboard.
        assertEquals(Tab.DASHBOARD, nav.tab)
        assertTrue(nav.handleDeepLink("athar://home"))
        assertEquals(Tab.DASHBOARD, nav.tab)
        assertEquals(null, nav.current)
        assertTrue(nav.handleDeepLink("tayiba://dashboard"))
        assertEquals(Tab.DASHBOARD, nav.tab)
        // Quran deep link still lands on the Quran tab (full cover).
        assertTrue(nav.handleDeepLink("athar://quran"))
        assertEquals(Tab.QURAN, nav.tab)
        assertEquals(null, nav.current)
        assertTrue(nav.handleDeepLink("athar://quran/reader?surah=18&ayah=1"))
        assertEquals(Tab.QURAN, nav.tab)
        val route = nav.current as Navigator.Route.Reader
        assertEquals(18, route.surah)
        assertEquals(1, route.ayah)
        assertTrue(nav.handleDeepLink("athar://me/look-and-feel"))
        assertEquals(Tab.TOOLS, nav.tab)
        assertTrue(!nav.handleDeepLink("https://example.com"))
    }

    @Test
    fun tayibaMushafSvgPages() {
        assertEquals(604, MushafSvgCache.TOTAL_PAGES)
        assertEquals(
            "https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/001.svg",
            MushafSvgCache.url(1))
        assertEquals(
            "https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/042.svg",
            MushafSvgCache.url(42))
        assertEquals(
            "https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/604.svg",
            MushafSvgCache.url(604))
        val dirty = "<svg><script>alert(1)</script>" +
            "<path class=\"ayahPolygon\" surah=\"2\" ayah=\"255\" " +
            "onclick=\"x()\"/></svg>"
        val clean = MushafSvgCache.sanitize(dirty)
        assertTrue(clean.contains("ayahPolygon"))
        assertTrue(!clean.contains("script"))
        assertTrue(!clean.contains("onclick"))
    }

    @Test
    fun tayibaContentMerged() {
        assertEquals(25, TayibaData.themes.size)
        assertEquals(99, TayibaData.names.size)
        assertEquals(33, TayibaData.duas.size)
        assertEquals(28, TayibaData.qaidaLetters.size)
        assertEquals(9, TayibaData.qaidaLessons.size)
        assertEquals(12, TayibaData.hijriMonths.size)
        assertTrue(TayibaData.theme("sage") != null)
        val nav = Navigator()
        assertTrue(nav.handleDeepLink("tayiba://tools/hijri"))
        assertEquals(Tab.TOOLS, nav.tab)
        assertTrue(nav.handleDeepLink("tayiba://quran/reader?surah=36&ayah=1"))
        assertEquals(Tab.QURAN, nav.tab)
    }

    @Test
    fun libraryCatalogueParity() {
        // 79-book metadata catalogue (preview parity), honest access.
        assertEquals(79, LibraryCatalog.books.size)
        assertEquals(45, LibraryCatalog.books.count { it.access == "in-app" })
        assertEquals(3, LibraryCatalog.books.count { it.access == "stream" })
        assertEquals(31, LibraryCatalog.books.count { it.access == "catalogue" })
        assertEquals(79, LibraryCatalog.categoryKeys
            .sumOf { LibraryCatalog.booksIn(it).size })
        // 40 distinct Rabbana references, 114 Hisn titles.
        assertEquals(40, LibraryCatalog.rabbana.size)
        assertEquals(40, LibraryCatalog.rabbana.map { it.ref }.distinct().size)
        assertEquals(114, LibraryCatalog.hisnCategories.size)
        // Warsh/Qaloon never production-selectable.
        assertTrue(ContentData.mushafEditions
            .filter { it.id in listOf("warsh", "qaloon") }
            .none { it.productionVisible })
    }

    @Test
    fun zakatMaths() {
        // 100,000 AED cash, gold 300/g -> nisab 26,244 -> due 2,500
        val due = ZakatCalculator.zakatDue(
            cash = 100_000.0, goldGrams = 0.0, silverGrams = 0.0, tradeGoods = 0.0,
            receivables = 0.0, debts = 0.0, goldPricePerGram = 300.0, silverPricePerGram = 3.5
        )
        assertEquals(2_500.0, due, 0.01)
        val below = ZakatCalculator.zakatDue(
            cash = 1_000.0, goldGrams = 0.0, silverGrams = 0.0, tradeGoods = 0.0,
            receivables = 0.0, debts = 0.0, goldPricePerGram = 300.0, silverPricePerGram = 3.5
        )
        assertEquals(0.0, below, 0.01)
    }

    @Test
    fun khatmahAndQiblaMaths() {
        assertEquals(604.0 / 30.0, KhatmahPlanner.pagesPerDay(30), 0.001)
        // Dubai Qibla ≈ 258.2°
        val bearing = PrayerService.qiblaBearingLocal(25.2048, 55.2708)
        assertTrue("Dubai bearing $bearing", bearing in 255.0..261.0)
        val distance = PrayerService.distanceToMakkahKm(25.2048, 55.2708)
        assertTrue("Dubai distance $distance", distance in 1550.0..1750.0)
    }
}
