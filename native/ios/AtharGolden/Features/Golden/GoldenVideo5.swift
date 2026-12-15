import SwiftUI
import MapKit
import CoreLocation
#if canImport(UIKit)
import UIKit
#endif

// MARK: - Golden Quran video5 map picker (native mirror)
//
// Place picker over an original drawn map: pins, a
// search-this-area count, categories (Mosques / Schools /
// Halal / Shops), a list sorted Closest / Rating / Name,
// place cards, and a detail screen with phone, Directions
// and Share.
//
// Data honesty: places are deterministic SAMPLE data in the
// shape of an OpenStreetMap extract and are labelled
// "OSM sample" everywhere they appear — names, ratings,
// hours, addresses and phone numbers are sample values, not
// real places. Distances and bearings from the chosen centre
// are real great-circle maths. The licensed OSM feed replaces
// the sample set without changing this screen's behaviour.

public struct V5Place: Identifiable {
    public let id: String
    public let category: String
    public let name: String
    public let address: String
    public let phone: String
    public let rating: Double
    public let hours: String
    public let coordinate: CLLocationCoordinate2D
    public let distanceKm: Double
    public let bearing: Double
}

public enum V5Places {
    public static let categories = ["All", "Mosques", "Schools",
                                    "Halal", "Shops"]
    public static let sorts = ["Closest", "Rating", "Name"]

    private static func seed(for category: String) -> Double {
        switch category {
        case "Schools": return 1.7
        case "Halal": return 3.1
        case "Shops": return 4.6
        default: return 0.4
        }
    }
    private static func baseName(for category: String) -> String {
        switch category {
        case "Schools": return "Sample Islamic School"
        case "Halal": return "Sample Halal Kitchen"
        case "Shops": return "Sample Book & Gift Shop"
        default: return "Sample Mosque"
        }
    }
    public static func icon(for category: String) -> String {
        switch category {
        case "Schools": return "graduationcap"
        case "Halal": return "fork.knife"
        case "Shops": return "bag"
        default: return "building.columns"
        }
    }
    /// 48 deterministic sample places per category (192 total)
    /// in a golden-angle spiral around the centre.
    public static func samplePlaces(
        centre: CLLocationCoordinate2D,
        centreName: String) -> [V5Place] {
        var out: [V5Place] = []
        for category in categories.dropFirst() {
            for i in 0..<48 {
                let angle = Double(i) * 2.399963
                    + seed(for: category)
                let radius = 0.003
                    + 0.085 * sqrt(Double(i) / 48.0)
                let coord = CLLocationCoordinate2D(
                    latitude: centre.latitude
                        + radius * cos(angle),
                    longitude: centre.longitude
                        + radius * sin(angle)
                        / max(0.2, cos(centre.latitude
                                       * .pi / 180)))
                let rating = min(
                    5.0, 3.8 + Double((i * 37 + category.count * 11)
                                      % 13) / 10.0)
                out.append(V5Place(
                    id: "\(category)-\(i + 1)",
                    category: category,
                    name: "\(baseName(for: category)) \(i + 1)",
                    address: "Sample Street \(i + 1), "
                        + "\(centreName) (OSM sample)",
                    phone: String(
                        format: "+971 4 000 00%02d (sample)",
                        i % 100),
                    rating: rating,
                    hours: ["Open · closes 10 PM",
                            "Open · closes 11 PM",
                            "Open 24 hours",
                            "Opens 8 AM"][i % 4] + " (sample)",
                    coordinate: coord,
                    distanceKm: V4Qibla.haversineKm(centre, coord),
                    bearing: V4Qibla.bearingDegrees(
                        from: centre, to: coord)))
            }
        }
        return out
    }
}

// MARK: - Map picker

public struct GoldenMapPicker5View: View {
    @EnvironmentObject private var location: LocationService
    @Environment(\.agTokens) private var t
    @State private var category = "All"
    @State private var sort = "Closest"
    @State private var query = ""
    @State private var radiusKm = 5.0
    @State private var zoom = 1.0
    @State private var pickedName = "Dubai (preset)"
    @State private var centre = CLLocationCoordinate2D(
        latitude: 25.2048, longitude: 55.2708)
    @State private var selectedID: String? = nil
    @State private var searchedAreaCount: Int? = nil
    @State private var shown = 20
    public init() {}

    private let presets: [(name: String, lat: Double, lon: Double)] = [
        ("Dubai", 25.2048, 55.2708), ("Abu Dhabi", 24.4539, 54.3773),
        ("Sharjah", 25.3463, 55.4209), ("Makkah", 21.4225, 39.8262),
        ("Madinah", 24.4672, 39.6111), ("London", 51.5074, -0.1278),
        ("Kuala Lumpur", 3.1390, 101.6869),
    ]

    private var allPlaces: [V5Place] {
        V5Places.samplePlaces(centre: centre,
                              centreName: pickedName)
    }
    private var inArea: [V5Place] {
        allPlaces.filter { $0.distanceKm <= radiusKm }
    }
    private var filtered: [V5Place] {
        let q = query.trimmingCharacters(in: .whitespaces)
            .lowercased()
        var list = inArea.filter {
            (category == "All" || $0.category == category)
                && (q.isEmpty
                    || $0.name.lowercased().contains(q)
                    || $0.category.lowercased().contains(q)
                    || $0.address.lowercased().contains(q))
        }
        switch sort {
        case "Rating":
            list.sort {
                $0.rating != $1.rating
                    ? $0.rating > $1.rating
                    : $0.distanceKm < $1.distanceKm
            }
        case "Name":
            list.sort { $0.name < $1.name }
        default:
            list.sort { $0.distanceKm < $1.distanceKm }
        }
        return list
    }
    private var selected: V5Place? {
        filtered.first { $0.id == selectedID } ?? filtered.first
    }
    private func count(for category: String) -> Int {
        category == "All" ? inArea.count
            : inArea.filter { $0.category == category }.count
    }

    public var body: some View {
        GScreen("Map picker",
                subtitle: "Mosques, schools, halal & shops · "
                    + "OSM sample",
                showBack: true) {
            GoldenSearchField(
                query: $query,
                placeholder: "Search places in this area…")
            categoryChips
            mapCard
            searchAreaBar
            sortChips
            if let selected { placeCard(selected, featured: true) }
            placeList
            locationPicker
            Text("OSM sample: pins, names, ratings, hours, "
                 + "addresses and phone numbers are deterministic "
                 + "sample data in OpenStreetMap shape, labelled "
                 + "sample, until the licensed OSM feed is "
                 + "connected. Distances are real maths from "
                 + "\(pickedName); your location stays on device.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
        .onAppear { location.request() }
        .onChange(of: location.coordinate?.latitude) { _ in
            if let coordinate = location.coordinate {
                centre = coordinate
                pickedName = "your location"
                searchedAreaCount = nil
            }
        }
        .onChange(of: category) { _ in shown = 20 }
        .onChange(of: query) { _ in shown = 20 }
    }

    private var categoryChips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(V5Places.categories, id: \.self) { value in
                    GChip("\(value) · \(count(for: value))",
                          selected: category == value) {
                        category = value
                        selectedID = nil
                    }
                }
            }
            .padding(.vertical, 2)
        }
    }

    private var mapCard: some View {
        ZStack(alignment: .bottomLeading) {
            Canvas { context, size in
                drawMap(context: context, size: size)
            }
            .frame(height: 320)
            .clipShape(RoundedRectangle(cornerRadius: 20))
            .overlay(RoundedRectangle(cornerRadius: 20)
                .stroke(t.borderColor, lineWidth: 1))
            HStack(spacing: 8) {
                Text("\(filtered.count) in this area · OSM sample")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(t.textColor)
                    .padding(.horizontal, 10).padding(.vertical, 6)
                    .background(t.cardColor.opacity(0.92))
                    .clipShape(Capsule())
                Spacer()
                GChip("−", selected: false) {
                    zoom = max(0.5, zoom - 0.25)
                }
                .accessibilityLabel("Zoom out")
                Text("\(Int((zoom * 100).rounded()))%")
                    .font(.footnote.weight(.bold))
                    .foregroundColor(t.primaryColor)
                    .monospacedDigit()
                    .padding(.horizontal, 8).padding(.vertical, 6)
                    .background(t.cardColor.opacity(0.92))
                    .clipShape(Capsule())
                GChip("+", selected: false) {
                    zoom = min(3, zoom + 0.25)
                }
                .accessibilityLabel("Zoom in")
            }
            .padding(10)
        }
        .accessibilityLabel(
            "Map with \(filtered.count) sample place pins around "
            + "\(pickedName), category \(category).")
    }

    private func pinColor(_ category: String) -> Color {
        switch category {
        case "Schools": return Color(hex: "#1D5FA8")
        case "Halal": return Color(hex: "#2E7D5B")
        case "Shops": return Color(hex: "#7A4E9E")
        default: return t.primaryColor
        }
    }

    private func drawMap(context: GraphicsContext, size: CGSize) {
        let rect = CGRect(origin: .zero, size: size)
        context.fill(Path(rect),
                     with: .color(Color(hex: "#E9E4D8")))
        // Original drawn street grid + blocks.
        let step = 52 * zoom
        var x = step
        while x < size.width {
            var line = Path()
            line.move(to: CGPoint(x: x, y: 0))
            line.addLine(to: CGPoint(x: x, y: size.height))
            context.stroke(line,
                           with: .color(.white.opacity(0.8)),
                           lineWidth: 10)
            x += step
        }
        var y = step
        while y < size.height {
            var line = Path()
            line.move(to: CGPoint(x: 0, y: y))
            line.addLine(to: CGPoint(x: size.width, y: y))
            context.stroke(line,
                           with: .color(.white.opacity(0.8)),
                           lineWidth: 10)
            y += step
        }
        // Search-area radius ring.
        let me = CGPoint(x: size.width / 2, y: size.height / 2)
        let ringRadius = CGFloat(radiusKm) * 26 * zoom
        context.stroke(
            Path(ellipseIn: CGRect(
                x: me.x - ringRadius, y: me.y - ringRadius,
                width: ringRadius * 2, height: ringRadius * 2)),
            with: .color(t.goldColor.opacity(0.8)),
            style: StrokeStyle(lineWidth: 2, dash: [7, 6]))
        // Pins for the filtered set (nearest 60 drawn).
        for place in filtered.prefix(60) {
            let dx = (place.coordinate.longitude
                      - centre.longitude) * 2400 * zoom
            let dy = (centre.latitude
                      - place.coordinate.latitude) * 2400 * zoom
            let p = CGPoint(x: me.x + CGFloat(dx),
                            y: me.y + CGFloat(dy))
            guard rect.insetBy(dx: -20, dy: -20).contains(p)
            else { continue }
            let isSelected = place.id == selected?.id
            let r: CGFloat = isSelected ? 13 : 9
            // Pin: circle head + point.
            var pin = Path()
            pin.move(to: CGPoint(x: p.x, y: p.y + r + 7))
            pin.addLine(to: CGPoint(x: p.x - r * 0.72,
                                    y: p.y + r * 0.35))
            pin.addLine(to: CGPoint(x: p.x + r * 0.72,
                                    y: p.y + r * 0.35))
            pin.closeSubpath()
            context.fill(pin,
                         with: .color(pinColor(place.category)))
            context.fill(Path(ellipseIn: CGRect(
                x: p.x - r, y: p.y - r, width: r * 2,
                height: r * 2)),
                         with: .color(pinColor(place.category)))
            context.fill(Path(ellipseIn: CGRect(
                x: p.x - 3.5, y: p.y - 3.5, width: 7, height: 7)),
                         with: .color(.white))
            if isSelected {
                context.stroke(Path(ellipseIn: CGRect(
                    x: p.x - r - 4, y: p.y - r - 4,
                    width: (r + 4) * 2, height: (r + 4) * 2)),
                               with: .color(t.goldColor),
                               lineWidth: 2.5)
            }
        }
        context.fill(Path(ellipseIn: CGRect(
            x: me.x - 9, y: me.y - 9, width: 18, height: 18)),
                     with: .color(Color(hex: "#1D5FA8")))
        context.stroke(Path(ellipseIn: CGRect(
            x: me.x - 9, y: me.y - 9, width: 18, height: 18)),
                       with: .color(.white), lineWidth: 3.5)
    }

    private var searchAreaBar: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                ForEach([1.0, 3.0, 5.0, 10.0], id: \.self) { value in
                    GChip("\(Int(value)) km",
                          selected: radiusKm == value) {
                        radiusKm = value
                        searchedAreaCount = nil
                        shown = 20
                    }
                }
            }
            GBrownPill("Search this area", icon: "magnifyingglass") {
                searchedAreaCount = filtered.count
                selectedID = filtered.first?.id
            }
            Text(searchedAreaCount.map {
                    "\($0) places found in this area "
                    + "(\(Int(radiusKm)) km of \(pickedName), "
                    + "\(category.lowercased())) · OSM sample"
                 } ?? "\(filtered.count) places within "
                    + "\(Int(radiusKm)) km of \(pickedName) · "
                    + "tap Search this area to recount · OSM sample")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private var sortChips: some View {
        HStack(spacing: 8) {
            Text("Sort").font(.subheadline.weight(.semibold))
                .foregroundColor(t.mutedColor)
            ForEach(V5Places.sorts, id: \.self) { value in
                GChip(value, selected: sort == value) {
                    sort = value
                    shown = 20
                }
            }
            Spacer()
            Text("\(filtered.count) places")
                .font(.footnote.weight(.semibold))
                .foregroundColor(t.primaryColor)
        }
    }

    private func placeCard(_ place: V5Place,
                           featured: Bool) -> some View {
        GCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 12) {
                    Image(systemName: V5Places.icon(
                        for: place.category))
                        .foregroundColor(pinColor(place.category))
                        .frame(width: 44, height: 44)
                        .background(pinColor(place.category)
                            .opacity(0.12))
                        .clipShape(Circle())
                    VStack(alignment: .leading, spacing: 2) {
                        Text(place.name).font(.headline)
                            .foregroundColor(t.textColor)
                        Text("\(place.category) · "
                             + String(format: "%.1f km · %d°",
                                      place.distanceKm,
                                      Int(place.bearing.rounded()))
                             + " · ★ "
                             + String(format: "%.1f", place.rating)
                             + " (sample)")
                            .font(.footnote)
                            .foregroundColor(t.mutedColor)
                        Text(place.address)
                            .font(.footnote)
                            .foregroundColor(t.mutedColor)
                        Text(place.hours)
                            .font(.footnote.weight(.semibold))
                            .foregroundColor(t.primaryColor)
                    }
                    Spacer()
                    GBadge("OSM sample")
                }
                if featured {
                    HStack(spacing: 10) {
                        NavigationLink {
                            GoldenPlaceDetail5View(
                                place: place,
                                centreName: pickedName)
                        } label: {
                            Text("Details")
                                .font(.system(size: 16,
                                              weight: .bold))
                                .foregroundColor(t.onPrimaryColor)
                                .frame(maxWidth: .infinity,
                                       minHeight: 54)
                                .background(t.primaryColor)
                                .clipShape(Capsule())
                        }
                        GBrownPill("Directions",
                                   icon: "arrow.triangle.turn.up.right.diamond") {
                            openDirections(to: place)
                        }
                    }
                }
            }
        }
    }

    private var placeList: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Places",
                          trailing: "\(sort) · OSM sample")
            if filtered.isEmpty {
                GCard {
                    Text("No sample places match in this area. "
                         + "Widen the radius or clear the search.")
                        .font(.subheadline)
                        .foregroundColor(t.mutedColor)
                }
            } else {
                ForEach(Array(filtered.prefix(shown))) { place in
                    Button { selectedID = place.id } label: {
                        placeCard(place, featured: false)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(
                        "\(place.name), \(place.category), "
                        + String(format: "%.1f kilometres",
                                 place.distanceKm)
                        + ", sample. Tap to select.")
                    NavigationLink {
                        GoldenPlaceDetail5View(
                            place: place, centreName: pickedName)
                    } label: {
                        Text("Open \(place.name) details ›")
                            .font(.footnote.weight(.bold))
                            .foregroundColor(t.primaryColor)
                            .frame(maxWidth: .infinity,
                                   alignment: .leading)
                    }
                }
                if shown < filtered.count {
                    GWhitePill("Show more (\(filtered.count - shown) "
                               + "more sample places)",
                               icon: "chevron.down") {
                        shown = min(filtered.count, shown + 40)
                    }
                }
            }
        }
    }

    private var locationPicker: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Search centre")
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    GChip("Use my location",
                          selected: pickedName == "your location") {
                        location.request()
                    }
                    ForEach(Array(presets.enumerated()),
                            id: \.offset) { _, preset in
                        GChip(preset.name,
                              selected: pickedName == preset.name) {
                            centre = CLLocationCoordinate2D(
                                latitude: preset.lat,
                                longitude: preset.lon)
                            pickedName = preset.name
                            selectedID = nil
                            searchedAreaCount = nil
                            shown = 20
                        }
                    }
                }
                .padding(.vertical, 2)
            }
            Text("Precise location stays on this device. A preset "
                 + "is always labelled, never silently wrong.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func openDirections(to place: V5Place) {
        let placemark = MKPlacemark(coordinate: place.coordinate)
        let item = MKMapItem(placemark: placemark)
        item.name = place.name + " (OSM sample)"
        item.openInMaps(launchOptions: [
            MKLaunchOptionsDirectionsModeKey:
                MKLaunchOptionsDirectionsModeWalking,
        ])
    }
}

// MARK: - Place detail (phone / Directions / Share)

public struct GoldenPlaceDetail5View: View {
    @Environment(\.agTokens) private var t
    public let place: V5Place
    public let centreName: String
    @State private var copied = false
    @State private var tick = 0
    public init(place: V5Place, centreName: String) {
        self.place = place
        self.centreName = centreName
    }
    private var savedKey: String { "place.saved." + place.id }
    private var saved: Bool {
        _ = tick
        return V4Store.bool(savedKey)
    }
    public var body: some View {
        GScreen(place.name,
                subtitle: "\(place.category) · OSM sample",
                showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 12) {
                    HStack(spacing: 12) {
                        Image(systemName: V5Places.icon(
                            for: place.category))
                            .font(.title3)
                            .foregroundColor(t.primaryColor)
                            .frame(width: 52, height: 52)
                            .background(t.primaryColor.opacity(0.10))
                            .clipShape(Circle())
                        VStack(alignment: .leading, spacing: 3) {
                            Text(place.name).font(.headline)
                                .foregroundColor(t.textColor)
                            Text("★ "
                                 + String(format: "%.1f",
                                          place.rating)
                                 + " (sample rating) · "
                                 + place.hours)
                                .font(.footnote)
                                .foregroundColor(t.mutedColor)
                            Text(String(
                                format: "%.1f km · %d° from %@",
                                place.distanceKm,
                                Int(place.bearing.rounded()),
                                centreName))
                                .font(.footnote.weight(.semibold))
                                .foregroundColor(t.primaryColor)
                        }
                        Spacer()
                        GBadge("OSM sample")
                    }
                    Divider()
                    detailRow(icon: "mappin.and.ellipse",
                              title: "Address",
                              value: place.address)
                    Divider()
                    detailRow(icon: "phone", title: "Phone",
                              value: place.phone)
                    Divider()
                    detailRow(
                        icon: "location.north.line",
                        title: "Coordinates (sample pin)",
                        value: String(
                            format: "%.5f, %.5f",
                            place.coordinate.latitude,
                            place.coordinate.longitude))
                }
            }
            HStack(spacing: 10) {
                GWhitePill(copied ? "Copied" : "Copy phone",
                           icon: "phone") {
                    #if canImport(UIKit)
                    UIPasteboard.general.string = place.phone
                    #endif
                    copied = true
                }
                GWhitePill(saved ? "Saved" : "Save place",
                           icon: saved ? "bookmark.fill"
                                       : "bookmark") {
                    V4Store.setBool(savedKey, !saved)
                    tick += 1
                }
            }
            GBrownPill("Directions",
                       icon: "arrow.triangle.turn.up.right.diamond") {
                openDirections()
            }
            ShareLink(item: "\(place.name) (\(place.category), "
                      + "OSM sample) — \(place.address) · "
                      + String(format: "%.1f km from %@",
                               place.distanceKm, centreName)
                      + " · \(place.phone) · via Quran Tayiba.") {
                Label("Share place",
                      systemImage: "square.and.arrow.up")
                    .font(.headline)
                    .foregroundColor(t.primaryColor)
                    .frame(maxWidth: .infinity, minHeight: 54)
                    .background(t.cardColor)
                    .overlay(Capsule().stroke(
                        t.primaryColor.opacity(0.45), lineWidth: 1))
                    .clipShape(Capsule())
            }
            Text("OSM sample place: name, rating, hours, address "
                 + "and phone are sample values, so the phone is "
                 + "copied rather than dialled. Directions open "
                 + "the sample pin in Maps. The licensed "
                 + "OpenStreetMap feed replaces this set with "
                 + "real places, labelled with their source.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }
    private func detailRow(icon: String, title: String,
                           value: String) -> some View {
        HStack(spacing: 12) {
            Image(systemName: icon)
                .foregroundColor(t.primaryColor)
                .frame(width: 38, height: 38)
                .background(t.primaryColor.opacity(0.10))
                .clipShape(Circle())
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.caption.weight(.semibold))
                    .foregroundColor(t.mutedColor)
                Text(value).font(.subheadline)
                    .foregroundColor(t.textColor)
            }
            Spacer()
        }
    }
    private func openDirections() {
        let placemark = MKPlacemark(coordinate: place.coordinate)
        let item = MKMapItem(placemark: placemark)
        item.name = place.name + " (OSM sample)"
        item.openInMaps(launchOptions: [
            MKLaunchOptionsDirectionsModeKey:
                MKLaunchOptionsDirectionsModeWalking,
        ])
    }
}
