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

    func testLibraryCatalogueParity() {
        XCTAssertEqual(LibraryCatalog.books.count, 79)
        XCTAssertEqual(LibraryCatalog.books.filter { $0.access == "in-app" }.count, 45)
        XCTAssertEqual(LibraryCatalog.books.filter { $0.access == "stream" }.count, 3)
        XCTAssertEqual(LibraryCatalog.books.filter { $0.access == "catalogue" }.count, 31)
        XCTAssertEqual(LibraryCatalog.rabbana.count, 40)
        XCTAssertEqual(Set(LibraryCatalog.rabbana.map(\.ref)).count, 40)
        XCTAssertEqual(LibraryCatalog.hisnCategories.count, 114)
        // Warsh/Qaloon never production-selectable; store guard
        // rejects them even if a picker offered them.
        let store = AppStore()
        let before = store.preferredEditionID
        store.preferredEditionID = "warsh"
        XCTAssertEqual(store.preferredEditionID, before)
        store.preferredEditionID = "qaloon"
        XCTAssertEqual(store.preferredEditionID, before)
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

    /// Slim reserved header/footer cream bands (2026-12-15,
    /// cut drastically the same day: upper/bottom margins
    /// still too much after 96/152 -> 64/88): 44/56 at the
    /// 844pt reference height, bands include the safe-area
    /// inset and grow past 14pt of it, pages 3-604 sit near
    /// full height between them with the unchanged 14pt side
    /// margins, and the compact default bar rows fit inside
    /// the bands on tall and short screens alike — header
    /// alone on top (khatmah/clock compresses to share it
    /// when that optional row is on), toolbar with the
    /// follow-along pill merged beside it above the foot
    /// row below. Pages 1-2 never read this geometry (full
    /// leaf, exact aspect, unzoomed), so they are unchanged.
    func testMushafReaderGeometryBands() {
        // Reference height with exactly 14pt insets: the
        // bands are the headline 44/56, no growth.
        let reference = MushafReaderGeometry(
            safeSize: CGSize(width: 390, height: 844 - 14 - 14),
            safeInsets: EdgeInsets(top: 14, leading: 0,
                                   bottom: 14, trailing: 0))
        XCTAssertEqual(reference.topBand, 44, accuracy: 0.01)
        XCTAssertEqual(reference.bottomBand, 56, accuracy: 0.01)
        XCTAssertEqual(reference.usableTop, 30, accuracy: 0.01)
        XCTAssertEqual(reference.usableBottom, 42, accuracy: 0.01)

        // iPhone 14 Plus: 428x926, safe 59/34 — growth past
        // the 14pt inset adds 45 top / 20 bottom; the page
        // box runs near full height between the slim bands.
        let plus = MushafReaderGeometry(
            safeSize: CGSize(width: 428, height: 926 - 59 - 34),
            safeInsets: EdgeInsets(top: 59, leading: 0,
                                   bottom: 34, trailing: 0))
        XCTAssertEqual(plus.topBand, 89, accuracy: 0.01)
        XCTAssertEqual(plus.bottomBand, 76, accuracy: 0.01)
        XCTAssertEqual(plus.usableTop, 30, accuracy: 0.01)
        XCTAssertEqual(plus.usableBottom, 42, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.minY, 89, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.width, 400, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.height, 761, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.minX, 14, accuracy: 0.01)
        XCTAssertEqual(plus.pageBox.maxY, 926 - 76, accuracy: 0.01)

        // iPhone 14: 390x844, safe 59/34.
        let fourteen = MushafReaderGeometry(
            safeSize: CGSize(width: 390, height: 844 - 59 - 34),
            safeInsets: EdgeInsets(top: 59, leading: 0,
                                   bottom: 34, trailing: 0))
        XCTAssertEqual(fourteen.topBand, 89, accuracy: 0.01)
        XCTAssertEqual(fourteen.bottomBand, 76, accuracy: 0.01)
        XCTAssertEqual(fourteen.pageBox.width, 362, accuracy: 0.01)
        XCTAssertEqual(fourteen.pageBox.height, 679, accuracy: 0.01)
        XCTAssertEqual(fourteen.pageBox.minX, 14, accuracy: 0.01)

        // iPhone SE: 375x667, safe 20/0 — bands scale down
        // from the reference before the growth, side margin
        // still exactly 14.
        let se = MushafReaderGeometry(
            safeSize: CGSize(width: 375, height: 667 - 20),
            safeInsets: EdgeInsets(top: 20, leading: 0,
                                   bottom: 0, trailing: 0))
        XCTAssertEqual(se.topBand, 667 * 44 / 844 + 6,
                       accuracy: 0.01)
        XCTAssertEqual(se.bottomBand, 667 * 56 / 844,
                       accuracy: 0.01)
        XCTAssertEqual(se.pageBox.width, 347, accuracy: 0.01)
        XCTAssertEqual(se.pageBox.height, 581.97, accuracy: 0.01)
        XCTAssertEqual(se.pageBox.minX, 14, accuracy: 0.01)

        // Compact default rows on a tall phone: header 28
        // alone fills the 30 usable top (1pt pad + 1pt
        // clear); with the optional khatmah/clock row the
        // pair compresses into the same band (21+1+12 scaled
        // to the 28 budget). Below, toolbar 21 + gap 1 +
        // foot 18 fills the 42 usable bottom, and the
        // follow-along pill merges beside the toolbar at the
        // same 21 height instead of stacking a third row.
        let plusTop = plus.topChrome(hasKhatmahRow: false)
        XCTAssertEqual(plusTop.header, 28, accuracy: 0.01)
        XCTAssertEqual(plusTop.gap, 0, accuracy: 0.01)
        XCTAssertEqual(plusTop.row, 0, accuracy: 0.01)
        let plusTopRow = plus.topChrome(hasKhatmahRow: true)
        XCTAssertEqual(plusTopRow.header, 21 * 28 / 34,
                       accuracy: 0.01)
        XCTAssertEqual(plusTopRow.gap, 28 / 34, accuracy: 0.01)
        XCTAssertEqual(plusTopRow.row, 12 * 28 / 34,
                       accuracy: 0.01)
        let plusBottom = plus.bottomChrome(hasFollowAlong: false)
        XCTAssertEqual(plusBottom.follow, 0, accuracy: 0.01)
        XCTAssertEqual(plusBottom.toolbar, 21, accuracy: 0.01)
        XCTAssertEqual(plusBottom.foot, 18, accuracy: 0.01)
        XCTAssertEqual(plusBottom.gap, 1, accuracy: 0.01)
        let plusFollow = plus.bottomChrome(hasFollowAlong: true)
        XCTAssertEqual(plusFollow.follow, plusFollow.toolbar,
                       accuracy: 0.01)
        XCTAssertEqual(plusFollow.foot, 18, accuracy: 0.01)

        for geometry in [plus, fourteen, se] {
            // Side margin never under 14 (exactly 14 while
            // the width cap is the side margins, as on all
            // three screens) and horizontal stretch never
            // past the 12% width cap; the taller box's
            // vertical stretch is Mohammed's Option C
            // full-height choice.
            let ratio = geometry.pageBox.width
                / geometry.pageBox.height
            XCTAssertLessThanOrEqual(ratio / 0.622, 1.12 + 0.001)
            XCTAssertGreaterThanOrEqual(geometry.pageBox.minX, 14)
            // The page box sits strictly between the bands.
            XCTAssertEqual(geometry.pageBox.minY,
                           geometry.topBand, accuracy: 0.01)
            XCTAssertEqual(geometry.pageBox.maxY,
                           geometry.fullSize.height
                               - geometry.bottomBand,
                           accuracy: 0.01)
            // Default rows fit their bands (never overlap the
            // contents), with or without the optional rows:
            // header (+ compressed khatmah/clock) above the
            // box; merged follow/toolbar row + footer below
            // it. 1pt edge pad + 1pt clear of the box.
            for hasRow in [true, false] {
                let top = geometry.topChrome(
                    hasKhatmahRow: hasRow)
                XCTAssertLessThanOrEqual(
                    1 + top.header + top.gap + top.row + 1,
                    geometry.usableTop + 0.01)
                let bottom = geometry.bottomChrome(
                    hasFollowAlong: hasRow)
                XCTAssertLessThanOrEqual(
                    1 + max(bottom.follow, bottom.toolbar)
                        + bottom.gap + bottom.foot + 1,
                    geometry.usableBottom + 0.01)
            }
        }
    }
}
