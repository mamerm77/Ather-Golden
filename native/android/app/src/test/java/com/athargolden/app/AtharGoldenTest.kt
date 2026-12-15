package com.athargolden.app

import com.athargolden.app.data.ContentData
import com.athargolden.app.data.FeatureCatalog
import com.athargolden.app.data.SurahCatalog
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
