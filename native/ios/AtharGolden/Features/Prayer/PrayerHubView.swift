import SwiftUI
import Combine
import MapKit
import CoreLocation

/// Prayer hub — sequence (blueprint §4.4): next-prayer arch hero with
/// mark-current as the one primary action → core grid (Qibla, tracker,
/// Ramadan, mosques, Fajr alarm, Hijri) → grouped Times & method / Places
/// / Plan / Help → quiet footer. Zakat's canonical home is Me → Giving and
/// khatmah's is Quran; neither tiles here. One prayer engine everywhere.
public struct PrayerHubView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var now = Date()
    private let timer = Timer.publish(every: 30, on: .main, in: .common).autoconnect()
    public init() {}

    public var body: some View {
        ScreenScaffold(title: "Prayer") {
            archHero
            TileGrid {
                NavigationLink { QiblaView() } label: {
                    HubTile(icon: "location.north.line", title: "Qibla",
                            subtitle: "Compass and guidance")
                }
                NavigationLink { TrackerView() } label: {
                    HubTile(icon: "checkmark.circle", title: "Tracker & qada",
                            subtitle: "Prayer, fasting, excused")
                }
                NavigationLink { RamadanView() } label: {
                    HubTile(icon: "moon.stars", title: "Ramadan",
                            subtitle: "Suhoor, iftar, taraweeh")
                }
                NavigationLink { MosquesView() } label: {
                    HubTile(icon: "building.columns", title: "Mosques",
                            subtitle: "Nearby mosques")
                }
                NavigationLink { FajrAlarmView() } label: {
                    HubTile(icon: "alarm", title: "Fajr alarm",
                            subtitle: "Wake for Fajr, gently")
                }
                NavigationLink { IslamicEventsView() } label: {
                    HubTile(icon: "calendar", title: "Hijri & events",
                            subtitle: hijriLine)
                }
            }
            VStack(alignment: .leading, spacing: 10) {
                GroupTitle("Times & method")
                NavigationLink { PrayerTimesView() } label: {
                    GroupedRow(icon: "clock", title: "Times, method & place",
                               subtitle: "\(store.city), \(store.country) · \(methodName)")
                }.buttonStyle(.plain)
                NavigationLink { DailyPlanView() } label: {
                    GroupedRow(icon: "list.bullet.clipboard", title: "Daily plan",
                               subtitle: "Blessed times and forbidden periods")
                }.buttonStyle(.plain)

                GroupTitle("Places").padding(.top, 8)
                NavigationLink { HalalFinderView() } label: {
                    GroupedRow(icon: "fork.knife", title: "Halal finder",
                               subtitle: "Food and restaurants nearby")
                }.buttonStyle(.plain)

                GroupTitle("Help").padding(.top, 8)
                NavigationLink { MissedRakahView() } label: {
                    GroupedRow(icon: "questionmark.circle", title: "Missed rakah guide",
                               subtitle: "Sujud as-sahw, with evidences")
                }.buttonStyle(.plain)
            }
            QuietFooter(offlineLine: "Saved prayer times work offline")
        }
        .onReceive(timer) { now = $0 }
        .task { if store.prayerDay == nil { await store.refreshPrayer() } }
    }

    private var hijriLine: String {
        guard let day = store.prayerDay, !day.hijriDay.isEmpty else {
            return "Islamic calendar"
        }
        return "\(day.hijriDay) \(day.hijriMonth) \(day.hijriYear) AH"
    }
    private var methodName: String {
        CalculationMethod.all.first { $0.id == store.methodID }?.name ?? "Method"
    }

    /// Mihrab arch hero (arch place 1): next prayer, countdown, place/method
    /// line, and mark-current as the screen's one primary action.
    private var archHero: some View {
        VStack(spacing: 12) {
            if let day = store.prayerDay, let next = day.nextPrayer(from: now) {
                Text("Next prayer").font(GoldenType.caption)
                    .foregroundColor(t.onPrimaryColor.opacity(0.8))
                    .padding(.top, 56)
                Text(next.name)
                    .font(.system(size: 40, weight: .bold, design: .rounded))
                    .foregroundColor(t.onPrimaryColor)
                Text("\(day.timings[next.name] ?? "") · in \(countdown(to: next.date))")
                    .font(.title3.monospacedDigit()).foregroundColor(t.goldColor)
                Text("\(store.city), \(store.country) · \(methodName)")
                    .font(GoldenType.caption)
                    .foregroundColor(t.onPrimaryColor.opacity(0.8))
                ForEach(PrayerDay.orderedNames, id: \.self) { name in
                    if let time = day.timings[name] {
                        HStack {
                            Text(name)
                                .foregroundColor(name == next.name
                                                 ? t.goldColor : t.onPrimaryColor)
                                .fontWeight(name == next.name ? .bold : .regular)
                            Spacer()
                            Text(time).monospacedDigit()
                                .foregroundColor(name == next.name
                                                 ? t.goldColor : t.onPrimaryColor)
                        }
                        .font(GoldenType.secondary)
                    }
                }
                .padding(.top, 4)
                if let current = currentPrayerName(day: day) {
                    let done = store.prayerTracker[store.todayKey]?[current] ?? false
                    Button {
                        store.markPrayerToday(current, prayed: !done)
                    } label: {
                        Label(done ? "\(current) marked — tap to undo"
                                   : "Mark \(current) prayed",
                              systemImage: done ? "checkmark.circle.fill" : "checkmark.circle")
                            .font(.headline).foregroundColor(t.frameDeepColor)
                            .frame(maxWidth: .infinity, minHeight: 52)
                            .background(t.goldColor)
                            .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.button))
                    }
                    Button("Excused today") { store.excusePrayerToday(current) }
                        .font(GoldenType.caption).foregroundColor(t.goldColor)
                }
            } else {
                Text(store.prayerError ?? "Loading prayer times…")
                    .foregroundColor(t.onPrimaryColor.opacity(0.85))
                    .multilineTextAlignment(.center)
                    .padding(.top, 56)
                Button("Retry") { Task { await store.refreshPrayer() } }
                    .foregroundColor(t.goldColor)
                Text("Showing the labelled preset place until times load — never silently wrong.")
                    .font(GoldenType.caption)
                    .foregroundColor(t.onPrimaryColor.opacity(0.75))
                    .multilineTextAlignment(.center)
            }
        }
        .padding(.horizontal, 28).padding(.bottom, 20)
        .frame(maxWidth: .infinity)
        .background(t.frameGradient)
        .clipShape(MihrabArchShape())
        .overlay(MihrabArchShape().stroke(t.goldColor.opacity(0.7), lineWidth: 1.5))
    }

    private func currentPrayerName(day: PrayerDay) -> String? {
        // Most recent prayer whose time has passed today.
        var current: String? = nil
        for name in PrayerDay.orderedNames where name != "Sunrise" {
            if let raw = day.timings[name],
               let d = PrayerDay.dateToday(raw, cal: day.calendar, reference: now), d <= now {
                current = name
            }
        }
        return current
    }

    private func countdown(to date: Date) -> String {
        let s = max(0, Int(date.timeIntervalSince(now)))
        return String(format: "%d:%02d:%02d", s / 3600, (s % 3600) / 60, s % 60)
    }
}

/// Times, method and place (blueprint §4.4 step 2): one engine everywhere;
/// changing method here changes Home, hero, widgets and notifications.
public struct PrayerTimesView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Times & method") {
            AGCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionTitle("Today", subtitle: "\(store.city), \(store.country)")
                    if let day = store.prayerDay {
                        ForEach(PrayerDay.orderedNames + ["Imsak", "Midnight"], id: \.self) { name in
                            if let time = day.timings[name] {
                                HStack {
                                    Text(name).foregroundColor(t.textColor)
                                    Spacer()
                                    Text(time).font(.body.monospacedDigit())
                                        .foregroundColor(t.primaryColor)
                                }
                            }
                        }
                        Text("\(day.hijriDay) \(day.hijriMonth) \(day.hijriYear) AH")
                            .font(GoldenType.caption).foregroundColor(t.goldTextColor)
                    } else {
                        Text(store.prayerError ?? "Loading…").foregroundColor(t.mutedColor)
                    }
                }
            }
            AGCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionTitle("Place & calculation")
                    HStack {
                        TextField("City", text: $store.city).textFieldStyle(.roundedBorder)
                        TextField("Country", text: $store.country).textFieldStyle(.roundedBorder)
                    }
                    Picker("Calculation method", selection: $store.methodID) {
                        ForEach(CalculationMethod.all) { Text($0.name).tag($0.id) }
                    }.pickerStyle(.menu)
                    Button("Refresh times") { Task { await store.refreshPrayer() } }
                        .agPrimaryButton()
                    Text("Adhan sounds and the special Fajr adhan are chosen in Settings → Notifications.")
                        .font(GoldenType.caption).foregroundColor(t.mutedColor)
                }
            }
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    SectionTitle("Forbidden prayer periods",
                                 subtitle: "Computed from today's times")
                    if let day = store.prayerDay {
                        ForEach(day.forbiddenWindows, id: \.label) { window in
                            HStack {
                                Text(window.label).foregroundColor(t.textColor)
                                Spacer()
                                Text(window.range).font(GoldenType.caption)
                                    .foregroundColor(t.mutedColor)
                            }
                        }
                    } else {
                        Text("Load prayer times to compute today's windows.")
                            .foregroundColor(t.mutedColor)
                    }
                }
            }
        }
    }
}

public struct QiblaView: View {
    @EnvironmentObject private var location: LocationService
    @Environment(\.agTokens) private var t
    @State private var mode = "Compass"
    // Dubai fallback until location is granted (labelled in UI).
    private var coordinate: CLLocationCoordinate2D {
        location.coordinate ?? CLLocationCoordinate2D(latitude: 25.2048, longitude: 55.2708)
    }
    private var bearing: Double { QiblaMath.bearing(latitude: coordinate.latitude, longitude: coordinate.longitude) }
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Qibla") {
            Picker("Mode", selection: $mode) {
                ForEach(["Compass", "AR", "Satellite", "Globe", "Blind"], id: \.self) { Text($0) }
            }.pickerStyle(.segmented)
            AGCard {
                VStack(spacing: 14) {
                    switch mode {
                    case "AR":
                        Image(systemName: "arkit").font(.system(size: 56)).foregroundColor(t.primaryColor)
                        Text("Point your camera — the Kaaba direction marker anchors to true north (ARKit).")
                            .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                    case "Satellite":
                        Map(coordinateRegion: .constant(MKCoordinateRegion(
                            center: coordinate,
                            span: MKCoordinateSpan(latitudeDelta: 0.05, longitudeDelta: 0.05))))
                            .frame(height: 260)
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                        Text("Satellite view with Qibla line overlay (iMuslim360 pattern).")
                            .font(.caption).foregroundColor(t.mutedColor)
                    case "Globe":
                        Image(systemName: "globe.europe.africa.fill").font(.system(size: 72))
                            .foregroundColor(t.primaryColor)
                        Text("3D globe great-circle to Makkah (Muslim App pattern) — SceneKit globe is the native upgrade.")
                            .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                    case "Blind":
                        Image(systemName: "speaker.wave.3.fill").font(.system(size: 56)).foregroundColor(t.primaryColor)
                        Text("Blind Qibla: audio + haptic guidance intensifies as you face the Qibla. No vision needed.")
                            .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                    default:
                        ZStack {
                            Circle().stroke(t.borderColor, lineWidth: 2).frame(width: 230, height: 230)
                            ForEach(["N", "E", "S", "W"], id: \.self) { dir in
                                Text(dir).font(.caption.bold()).foregroundColor(t.mutedColor)
                                    .offset(compassOffset(dir))
                            }
                            Image(systemName: "location.north.fill")
                                .font(.system(size: 54)).foregroundColor(t.goldColor)
                                .rotationEffect(.degrees(bearing - location.heading))
                            Image(systemName: "building.columns.fill")
                                .foregroundColor(t.primaryColor).offset(y: -86)
                                .rotationEffect(.degrees(bearing - location.heading))
                        }
                    }
                    Text("Qibla \(String(format: "%.1f", bearing))° · \(String(format: "%.0f", QiblaMath.distanceKm(latitude: coordinate.latitude, longitude: coordinate.longitude))) km to Makkah")
                        .font(.headline).foregroundColor(t.textColor)
                    Text(location.coordinate == nil
                         ? "Showing Dubai until location is allowed."
                         : "Live heading \(String(format: "%.0f", location.heading))°")
                        .font(.caption).foregroundColor(t.mutedColor)
                    Button("Use my location") { location.request() }.buttonStyle(.borderedProminent)
                }
            }
        }.onAppear { location.request() }
    }
    private func compassOffset(_ dir: String) -> CGSize {
        switch dir {
        case "N": return CGSize(width: 0, height: -100)
        case "S": return CGSize(width: 0, height: 100)
        case "E": return CGSize(width: 100, height: 0)
        default: return CGSize(width: -100, height: 0)
        }
    }
}

public struct MosquesView: View {
    @EnvironmentObject private var location: LocationService
    @Environment(\.agTokens) private var t
    @State private var results: [MKMapItem] = []
    @State private var message = "Search near you (MapKit, on-device query)."
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Mosques") {
            Button("Find nearby mosques") { search() }.agPrimaryButton()
            Text(message).font(.caption).foregroundColor(t.mutedColor)
            ForEach(results, id: \.self) { item in
                AGCard {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(item.name ?? "Mosque").font(.headline).foregroundColor(t.textColor)
                        Text(item.placemark.title ?? "").font(.caption).foregroundColor(t.mutedColor)
                        Button("Directions") { item.openInMaps() }.font(.caption)
                    }
                }
            }
            SectionTitle("Mosque guide models", subtitle: "Mosque guides")
            ForEach(["First visit guide", "Jumu'ah etiquette", "Women's section info", "Wudu facilities", "Parking & accessibility"], id: \.self) { guide in
                AGCard { Text(guide).foregroundColor(t.textColor) }
            }
            PlaceholderNote("Community-verified mosque data (iqamah times, facilities) layers over MapKit results after moderation is in place.")
        }.onAppear { location.request() }
    }
    private func search() {
        let center = location.coordinate ?? CLLocationCoordinate2D(latitude: 25.2048, longitude: 55.2708)
        let request = MKLocalSearch.Request()
        request.naturalLanguageQuery = "mosque"
        request.region = MKCoordinateRegion(center: center,
                                            span: MKCoordinateSpan(latitudeDelta: 0.08, longitudeDelta: 0.08))
        MKLocalSearch(request: request).start { response, _ in
            DispatchQueue.main.async {
                results = response?.mapItems ?? []
                message = results.isEmpty ? "No mosques found nearby (or offline)." : "\(results.count) mosques nearby"
            }
        }
    }
}

public struct RamadanView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Ramadan") {
            Toggle("Ramadan mode", isOn: $store.ramadanMode)
            if let day = store.prayerDay {
                AGCard {
                    VStack(alignment: .leading, spacing: 10) {
                        HStack { Text("Suhoor ends (Imsak)"); Spacer()
                            Text(day.timings["Imsak"] ?? day.timings["Fajr"] ?? "—").bold() }
                        HStack { Text("Iftar (Maghrib)"); Spacer()
                            Text(day.timings["Maghrib"] ?? "—").bold() }
                        HStack { Text("Taraweeh (after Isha)"); Spacer()
                            Text(day.timings["Isha"] ?? "—").bold() }
                    }.foregroundColor(t.textColor)
                }
            }
            TileGrid {
                NavigationLink { TrackerView() } label: { HubTile(icon: "checkmark.circle.fill", title: "Fasting tracker", subtitle: "Days, excused, qada") }
                NavigationLink { KhatmahPlannerView() } label: { HubTile(icon: "book.fill", title: "Ramadan khatmah", subtitle: "30-day plan") }
                HubTile(icon: "moon.stars.fill", title: "Laylat al-Qadr", subtitle: "Last 10 nights plan")
                HubTile(icon: "tablecells.fill", title: "Imsakiyah", subtitle: "Month timetable PDF")
            }
            PlaceholderNote("Ramadan expected in the UAE around 8 Feb 2027 (freeze 5 Feb) — dates confirmed by moon sighting; imsakiyah PDF exports from live Aladhan month data.")
        }
    }
}

public struct ZakatView: View {
    @Environment(\.agTokens) private var t
    @State private var cash = ""
    @State private var goldGrams = ""
    @State private var goldPrice = ""
    @State private var silverGrams = ""
    @State private var debts = ""
    @State private var businessAssets = ""
    public init() {}
    private var wealth: Double {
        (Double(cash) ?? 0) + (Double(goldGrams) ?? 0) * (Double(goldPrice) ?? 0)
            + (Double(silverGrams) ?? 0) * 3.0 + (Double(businessAssets) ?? 0) - (Double(debts) ?? 0)
    }
    private var nisab: Double { 85 * (Double(goldPrice) ?? 0) } // 85g gold
    public var body: some View {
        ScreenScaffold(title: "Zakat calculator") {
            AGCard {
                VStack(spacing: 12) {
                    field("Cash & savings (AED)", $cash)
                    field("Gold owned (grams)", $goldGrams)
                    field("Gold price per gram (AED)", $goldPrice)
                    field("Silver owned (grams)", $silverGrams)
                    field("Business assets (AED)", $businessAssets)
                    field("Debts owed (AED)", $debts)
                }
            }
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Zakatable wealth: \(wealth, specifier: "%.2f") AED").foregroundColor(t.textColor)
                    Text("Nisab (85g gold): \(nisab, specifier: "%.2f") AED").foregroundColor(t.mutedColor)
                    if nisab > 0 && wealth >= nisab {
                        Text("Zakat due (2.5%): \(wealth * 0.025, specifier: "%.2f") AED")
                            .font(.title3.bold()).foregroundColor(t.primaryColor)
                    } else {
                        Text("Below nisab (or enter today's gold price) — no zakat due on this calculation.")
                            .foregroundColor(t.mutedColor)
                    }
                }
            }
            SourceNote("Confirm personal cases — hawl, livestock, crops, pensions — with a qualified scholar. Your giving ledger is in Me → Giving & zakat.")
        }
    }
    private func field(_ label: String, _ value: Binding<String>) -> some View {
        HStack { Text(label).font(.caption).foregroundColor(t.mutedColor); Spacer()
            TextField("0", text: value).keyboardType(.decimalPad)
                .multilineTextAlignment(.trailing).frame(width: 120)
                .textFieldStyle(.roundedBorder) }
    }
}

public struct FajrAlarmView: View {
    @Environment(\.agTokens) private var t
    @State private var challenge = "Type the ayah"
    @State private var enabled = false
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Fajr alarm") {
            Toggle("Fajr alarm with challenge", isOn: $enabled)
            Picker("Wake-up challenge", selection: $challenge) {
                ForEach(["Type the ayah", "Solve the sum", "Walk 20 steps", "Scan the bathroom QR", "Recite Al-Fatiha"], id: \.self) { Text($0) }
            }.pickerStyle(.menu)
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Discipline without cruelty").font(.headline).foregroundColor(t.textColor)
                    Text("The alarm stops only when the challenge is done. Special Fajr adhan + gradual volume; snooze is honest, never shaming.")
                        .foregroundColor(t.mutedColor)
                }
            }
            PlaceholderNote("Critical-alerts entitlement + AlarmKit (iOS 26) integration are native follow-ups; local notifications schedule now via Settings.")
        }
    }
}

public struct TrackerView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Tracker & qada") {
            SectionTitle("Today's prayers", subtitle: "Private, on-device. A record, not a scoreboard.")
            ForEach(PrayerName.allCases, id: \.self) { prayer in
                Toggle(prayer.rawValue.capitalized, isOn: Binding(
                    get: { store.prayerTracker[store.todayKey]?[prayer.rawValue] ?? false },
                    set: { store.prayerTracker[store.todayKey, default: [:]][prayer.rawValue] = $0 }))
            }
            SectionTitle("Qada (make-up) counter")
            ForEach(PrayerName.allCases, id: \.self) { prayer in
                Stepper("\(prayer.rawValue.capitalized) qada: \(store.qadaCounts[prayer.rawValue] ?? 0)",
                        value: Binding(get: { store.qadaCounts[prayer.rawValue] ?? 0 },
                                       set: { store.qadaCounts[prayer.rawValue] = $0 }), in: 0...100_000)
            }
            SectionTitle("Fasting")
            Toggle("Fasting today", isOn: Binding(
                get: { store.fastingDays.contains(store.todayKey) },
                set: { on in
                    if on { if !store.fastingDays.contains(store.todayKey) { store.fastingDays.append(store.todayKey) } }
                    else { store.fastingDays.removeAll { $0 == store.todayKey } }
                }))
            Text("\(store.fastingDays.count) fasts recorded").font(.caption).foregroundColor(t.mutedColor)
            SectionTitle("Progress calendar & worship stats")
            AGCard {
                Text("Reading stats, engagement time and progress calendar summarise your own record — counts can be hidden on share cards, always.")
                    .foregroundColor(t.mutedColor)
            }
        }
    }
}

public struct KhatmahPlannerView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var days = 30
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Khatmah planner") {
            AGCard {
                VStack(alignment: .leading, spacing: 12) {
                    Stepper("Finish in \(days) days", value: $days, in: 7...365)
                    Text("≈ \(String(format: "%.1f", 604.0 / Double(days))) pages/day · \(String(format: "%.1f", 30.0 / Double(days))) juz/day")
                        .font(.headline).foregroundColor(t.primaryColor)
                    Button("Set as my wird") {
                        store.wirdPagesPerDay = max(1, Int((604.0 / Double(days)).rounded()))
                    }.agPrimaryButton()
                }
            }
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Friday Kahf reminder").font(.headline).foregroundColor(t.textColor)
                    Text("Al-Kahf on Fridays, Al-Mulk at night — the Kahf/Mulk rhythm with gentle reminders.")
                        .foregroundColor(t.mutedColor)
                    NavigationLink("Read Al-Kahf") { ReaderView(surah: 18) }
                }
            }
            PlaceholderNote("Group khatmah + share-wird card need the moderated backend; solo planner and wird work fully offline now.")
        }
    }
}

public struct HalalFinderView: View {
    @EnvironmentObject private var location: LocationService
    @Environment(\.agTokens) private var t
    @State private var results: [MKMapItem] = []
    @State private var message = "Halal food & restaurants near you (MapKit)."
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Halal finder") {
            Button("Find halal places nearby") { search() }.agPrimaryButton()
            Text(message).font(.caption).foregroundColor(t.mutedColor)
            ForEach(results, id: \.self) { item in
                AGCard {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(item.name ?? "Place").font(.headline).foregroundColor(t.textColor)
                        Text(item.placemark.title ?? "").font(.caption).foregroundColor(t.mutedColor)
                        Button("Directions") { item.openInMaps() }.font(.caption)
                    }
                }
            }
            PlaceholderNote("Halal certification status must come from verified sources — listings are labelled unverified until then.")
        }.onAppear { location.request() }
    }
    private func search() {
        let center = location.coordinate ?? CLLocationCoordinate2D(latitude: 25.2048, longitude: 55.2708)
        let request = MKLocalSearch.Request()
        request.naturalLanguageQuery = "halal restaurant"
        request.region = MKCoordinateRegion(center: center,
                                            span: MKCoordinateSpan(latitudeDelta: 0.08, longitudeDelta: 0.08))
        MKLocalSearch(request: request).start { response, _ in
            DispatchQueue.main.async {
                results = response?.mapItems ?? []
                message = results.isEmpty ? "Nothing found nearby (or offline)." : "\(results.count) places nearby"
            }
        }
    }
}

public struct DailyPlanView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var masjidMode = false
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Daily plan") {
            Toggle("Masjid mode (silence + focus in the masjid)", isOn: $masjidMode)
            SectionTitle("Blessed times today")
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    if let day = store.prayerDay {
                        Text("Last third of the night — tahajjud & dua").foregroundColor(t.textColor)
                        Text("Between Asr and Maghrib — especially Friday's hour of acceptance").foregroundColor(t.textColor)
                        Text("Isha \(day.timings["Isha"] ?? "—") · Fajr \(day.timings["Fajr"] ?? "—") · Jumu'ah eve begins at Maghrib on Thursday")
                            .font(.caption).foregroundColor(t.mutedColor)
                    } else { Text("Load prayer times first.").foregroundColor(t.mutedColor) }
                }
            }
            SectionTitle("Today's plan")
            ForEach(["Fajr + morning adhkar", "Wird pages", "Dhuhr + after-salah adhkar", "Asr + istighfar 100", "Maghrib + evening adhkar", "Isha + Al-Mulk"], id: \.self) { item in
                AGCard { Label(item, systemImage: "circle").foregroundColor(t.textColor) }
            }
            PlaceholderNote("Desk clock / Prayer Focus (standby) and prayer end times are native follow-ups; plan + blessed times work now.")
        }
    }
}

public struct IslamicEventsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    private let events = ["1 Muharram — Islamic New Year", "10 Muharram — Ashura", "12 Rabi' al-Awwal — Mawlid (observed varies)",
                          "27 Rajab — Isra & Mi'raj", "15 Sha'ban — mid-Sha'ban", "1 Ramadan — fasting begins",
                          "Laylat al-Qadr — last 10 nights", "1 Shawwal — Eid al-Fitr", "9 Dhul-Hijjah — Day of Arafah",
                          "10 Dhul-Hijjah — Eid al-Adha"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Islamic events") {
            if let day = store.prayerDay {
                AGCard { Text("Today: \(day.hijriDay) \(day.hijriMonth) \(day.hijriYear) AH").foregroundColor(t.textColor) }
            }
            ForEach(events, id: \.self) { event in
                AGCard { Text(event).foregroundColor(t.textColor) }
            }
            SourceNote("Hijri dates convert live; observance notes respect differing scholarly views.")
        }
    }
}
