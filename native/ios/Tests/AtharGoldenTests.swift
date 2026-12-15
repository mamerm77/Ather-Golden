import XCTest
@testable import AtharGolden

final class AtharGoldenTests: XCTestCase {
    func testCatalogueCounts() {
        XCTAssertEqual(FeatureCatalog.all.count, 144)
        XCTAssertEqual(SurahCatalog.all.count, 114)
        XCTAssertEqual(ThemeCatalog.all.count, 17) // Golden main + 16 packs
        XCTAssertEqual(ContentData.mushafEditions.count, 14)
        XCTAssertTrue(ThemeCatalog.all[0].isMain)
        XCTAssertEqual(ThemeCatalog.all[0].id, "golden")
    }

    /// Blueprint §6: one canonical home per feature, counts reconcile.
    func testFeaturePlacementMatrix() {
        XCTAssertEqual(FeatureRegistry.count(placement: .home), 33)
        XCTAssertEqual(FeatureRegistry.count(placement: .quran), 35)
        XCTAssertEqual(FeatureRegistry.count(placement: .dhikr), 16)
        XCTAssertEqual(FeatureRegistry.count(placement: .prayer), 18)
        XCTAssertEqual(FeatureRegistry.count(placement: .me), 18)
        XCTAssertEqual(FeatureRegistry.count(placement: .contextual), 24)
        XCTAssertEqual(FeatureRegistry.count(tier: "T1"), 18)
        XCTAssertEqual(FeatureRegistry.count(tier: "T2"), 69)
        XCTAssertEqual(FeatureRegistry.count(tier: "T3"), 57)
        for feature in FeatureCatalog.all {
            XCTAssertLessThanOrEqual(feature.registry.maxTapsFromTabRoot, 3,
                                     "\(feature.name) breaks the depth rule")
        }
    }

    /// Blueprint §0.6: placeholders/gated features absent from production.
    func testPlaceholdersAbsentFromProduction() {
        let production = FeatureRegistry.productionFeatures
        XCTAssertFalse(production.contains { $0.name == "Dreams (gated)" })
        XCTAssertFalse(production.contains { $0.name == "Imam Live scholar Q&A" })
        XCTAssertFalse(production.contains { $0.name == "QuranTV / Live" })
        XCTAssertFalse(production.contains { $0.name == "Root Galaxy" })
        // Search Everything returns production features only by default.
        XCTAssertTrue(FeatureRegistry.searchProduction("zakat")
            .contains { $0.name == "Zakat calculator" })
        XCTAssertTrue(FeatureRegistry.searchProduction("designs")
            .contains { $0.destination == "designs" })
        XCTAssertTrue(FeatureRegistry.searchProduction("dreams").isEmpty)
    }

    /// Recording palette (2026-12-15): light grey ground, white
    /// cards, brown/bronze primary, cream reserved for the Mushaf
    /// page, navy/gold cover frame; five launch packs, Golden main.
    func testGoldenThreeFieldTokens() {
        let golden = ThemeCatalog.pack(id: "golden").light
        XCTAssertEqual(golden.page, "#F2F2F4")        // light grey ground
        XCTAssertEqual(golden.card, "#FFFFFF")        // white rounded cards
        XCTAssertEqual(golden.primary, "#8A5A12")     // brown / bronze
        XCTAssertEqual(golden.text, "#111111")        // black bold titles
        XCTAssertEqual(golden.mushafPage, "#FBF3DC")  // cream, scripture only
        XCTAssertEqual(golden.frameDeep, "#0D1A38")   // navy cover
        XCTAssertEqual(golden.frame, "#14264C")
        XCTAssertEqual(golden.gold, "#C9A227")
        XCTAssertEqual(golden.goldText, "#8A5A12")
        XCTAssertNotEqual(golden.page, golden.mushafPage)
        for pack in ThemeCatalog.all {
            XCTAssertNotEqual(pack.light.page, "#FBF3DC",
                              "\(pack.name) uses Mushaf cream as page ground")
        }
        XCTAssertEqual(ThemeCatalog.launchPacks.count, 5)
        XCTAssertEqual(ThemeCatalog.launchPacks.first?.id, "golden")
    }

    /// Blueprint §4.3: 14 editions retained; unlicensed absent in production.
    func testMushafEditions() {
        XCTAssertEqual(ContentData.mushafEditions.count, 14)
        let production = ContentData.mushafEditions.filter(\.isLicensedForProduction)
        XCTAssertFalse(production.contains { $0.id == "warsh" })
        XCTAssertFalse(production.contains { $0.id == "qaloon" })
        XCTAssertTrue(production.contains { $0.id == "flowing" })
    }

    func testOnboardingSevenSteps() {
        XCTAssertEqual(OnboardingView.stepCount, 7)
    }

    func testArabicSurahNames() {
        XCTAssertEqual(SurahCatalog.surah(1)?.arabicName, "الفاتحة")
        XCTAssertEqual(SurahCatalog.surah(18)?.arabicName, "الكهف")
        XCTAssertEqual(SurahCatalog.surah(114)?.arabicName, "الناس")
    }

    func testQiblaDubai() {
        let bearing = QiblaMath.bearing(latitude: 25.2048, longitude: 55.2708)
        XCTAssertEqual(bearing, 258.2, accuracy: 1.5)
    }
    func testNextPrayer() {
        let day = PrayerDay(timings: ["Fajr": "05:30", "Sunrise": "06:50", "Dhuhr": "12:30",
                                      "Asr": "15:45", "Maghrib": "18:04", "Isha": "19:30"])
        XCTAssertNotNil(day.nextPrayer())
        XCTAssertEqual(day.forbiddenWindows.count, 3)
    }
    /// Dashboard landing first, then the recording's tab order:
    /// Books · Audio · Alerts · Tools · Quran (rightmost).
    func testGoldenTabOrder() {
        XCTAssertEqual(GoldenTab.allCases.map(\.title),
                       ["Dashboard", "Books", "Audio", "Alerts", "Tools", "Quran"])
        XCTAssertEqual(GoldenTab.quran.rawValue, 5)
        XCTAssertEqual(AppStore().selectedTab, GoldenTab.dashboard.rawValue)
    }
    func testFeatureSearch() {
        XCTAssertFalse(FeatureCatalog.search("zakat").isEmpty)
        XCTAssertFalse(FeatureCatalog.search("", app: "ATHAR").isEmpty)
    }

    /// Reserved header/footer cream bands (2026-12-15): bands
    /// include the safe-area inset and grow past 14pt of it,
    /// pages 3-604 sit between them with 14pt side margins
    /// and at most 12% horizontal stretch, and the default
    /// bar rows fit inside the bands on tall and short
    /// screens alike.
    func testMushafReaderGeometryBands() {
        // iPhone 14 Plus: 428x926, safe 59/34.
        let plus = MushafReaderGeometry(
            safeSize: CGSize(width: 428, height: 926 - 59 - 34),
            safeInsets: EdgeInsets(top: 59, leading: 0,
                                   bottom: 34, trailing: 0))
        XCTAssertEqual(plus.topBand, 141, accuracy: 0.01)
        XCTAssertEqual(plus.bottomBand, 172, accuracy: 0.01)
        XCTAssertEqual(plus.usableTop, 82, accuracy: 0.01)
        XCTAssertEqual(plus.usableBottom, 138, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.minY, 141, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.width, 400, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.height, 613, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.minX, 14, accuracy: 0.01)

        // iPhone SE: 375x667, safe 20/0 — bands scale down,
        // width capped by the 12% stretch limit, centred.
        let se = MushafReaderGeometry(
            safeSize: CGSize(width: 375, height: 667 - 20),
            safeInsets: EdgeInsets(top: 20, leading: 0,
                                   bottom: 0, trailing: 0))
        XCTAssertEqual(se.topBand, 667 * 96 / 844 + 6,
                       accuracy: 0.01)
        XCTAssertEqual(se.bottomBand, 667 * 152 / 844,
                       accuracy: 0.01)
        XCTAssertEqual(se.pageBox.width,
                       se.pageBox.height * 0.622 * 1.12,
                       accuracy: 0.01)
        XCTAssertGreaterThan(se.pageBox.minX, 14)

        for geometry in [plus, se] {
            // Stretch cap and side margin on every screen.
            XCTAssertLessThanOrEqual(
                geometry.pageBox.width / geometry.pageBox.height,
                0.622 * 1.12 + 0.001)
            XCTAssertGreaterThanOrEqual(geometry.pageBox.minX, 14)
            // Default rows fit their bands: header + compact
            // khatmah/clock row above the box, follow-along +
            // toolbar + footer below it.
            let top = geometry.topChrome(hasKhatmahRow: true)
            XCTAssertLessThanOrEqual(
                2 + top.header + top.gap + top.row + 4,
                geometry.usableTop + 0.01)
            let bottom = geometry.bottomChrome(
                hasFollowAlong: true)
            XCTAssertLessThanOrEqual(
                bottom.follow + bottom.gap + bottom.toolbar
                    + bottom.gap + bottom.foot + 4 + 4,
                geometry.usableBottom + 0.01)
        }
    }
}
