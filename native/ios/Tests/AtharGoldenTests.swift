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
    func testFeatureSearch() {
        XCTAssertFalse(FeatureCatalog.search("zakat").isEmpty)
        XCTAssertFalse(FeatureCatalog.search("", app: "ATHAR").isEmpty)
    }
}
