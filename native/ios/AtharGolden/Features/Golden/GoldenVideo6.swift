import SwiftUI

/// Video 6 settings completion: search/guest, schemes, dark modes,
/// reading, audio storage, notifications, language, about/premium,
/// prayer method/offsets, location. Sacred content never locked.
public struct GoldenVideo6SettingsView: View {
    @EnvironmentObject private var theme: ThemeManager
    @Environment(\.agTokens) private var t
    @State private var query = ""
    @AppStorage("ag.v6.scheme") private var scheme = "Beige"
    @AppStorage("ag.v6.iconColor") private var iconColor = "Beige"
    @AppStorage("ag.v6.darkMode") private var darkMode = "Off"
    @AppStorage("ag.v6.layout") private var layout = "Pages"
    @AppStorage("ag.v6.pageColor") private var pageColor = "Cream"
    @AppStorage("ag.v6.tajweed") private var tajweed = true
    @AppStorage("ag.v6.marks") private var marks = true
    @AppStorage("ag.v6.awake") private var awake = true
    @AppStorage("ag.v6.clock") private var clock = false
    @AppStorage("ag.v6.autoNext") private var autoNext = false
    @AppStorage("ag.v6.notifMaster") private var notifMaster = true
    @AppStorage("ag.v6.notifPrayer") private var notifPrayer = true
    @AppStorage("ag.v6.notifHadith") private var notifHadith = true
    @AppStorage("ag.v6.notifVerse") private var notifVerse = true
    @AppStorage("ag.v6.notifAthkar") private var notifAthkar = true
    @AppStorage("ag.v6.notifWird") private var notifWird = true
    @AppStorage("ag.v6.notifWeekly") private var notifWeekly = true
    @AppStorage("ag.v6.language") private var language = "English"
    @AppStorage("ag.v6.method") private var method = "UAE (18.2°/18.2°)"
    @AppStorage("ag.v6.asr") private var asr = "Standard"
    @AppStorage("ag.v6.city") private var city = "Dubai"
    @AppStorage("ag.v6.cacheMb") private var cacheMb = 128
    public init() {}
    private let schemes = ["Beige","Grey","Green","Turquoise","Red","Blue","Purple"]
    private let languages = ["العربية","English","Indonesia","हिन्दी","اردو","Türkçe","Shqip","Français","Deutsch","Azərbaycanca","বাংলা","کوردی","简体中文","Pulaar","Español","Русский","Português","Bahasa Melayu"]
    private let methods = ["UAE (18.2°/18.2°)","Muslim World League (18°/17°)","Umm al-Qura (18.5°/90 min)","Egyptian (19.5°/17.5°)","Karachi (18°/18°)","ISNA (15°/15°)","Custom angles"]
    private let cities = ["Dubai","Abu Dhabi","Sharjah","Makkah","Madinah","Riyadh","Cairo","London"]
    /// Scheme consumer: mapped onto launch design packs.
    private func applyScheme(_ s: String) {
        switch s {
        case "Grey": theme.packID = "deen-black"
        case "Green": theme.packID = "emerald-majeed"
        case "Turquoise": theme.packID = "athar-emerald"
        case "Blue", "Purple": theme.packID = "nihayet-night"
        default: theme.packID = "golden"
        }
    }
    /// Dark consumer via ThemeManager appearance.
    private func applyDark(_ s: String) {
        switch s {
        case "Always dark": theme.appearance = .dark
        case "Off": theme.appearance = .light
        default: theme.appearance = .system
        }
    }
    private func show(_ s:String)->Bool{ query.isEmpty || s.lowercased().contains(query.lowercased()) }
    public var body: some View {
        GScreen("Settings", subtitle: "Guest profile · sacred content free forever", showBack: true) {
            TextField("Search settings", text: $query).textFieldStyle(.roundedBorder)
            if show("Appearance colour dark icon font") { GCard { VStack(alignment:.leading,spacing:10){
                Text("Appearance").font(.headline)
                Picker("Colour scheme", selection:$scheme){ ForEach(schemes,id:\.self){Text($0).tag($0)} }
                    .onChange(of: scheme) { applyScheme($0) }
                Picker("App icon colour", selection:$iconColor){ ForEach(schemes,id:\.self){Text($0).tag($0)} }
                Picker("Dark mode", selection:$darkMode){ ForEach(["Off","Auto by device","Auto at sunset","Always dark"],id:\.self){Text($0).tag($0)} }
                    .onChange(of: darkMode) { applyDark($0) }
                Text("Colour scheme applies to the app design pack. Auto at sunset follows the device for now — prayer-based switching is not built yet. App icon colour is saved only; alternate icons are not built yet.")
                    .font(.caption).foregroundColor(t.mutedColor)
                Text("Font size is in Appearance; Mushaf type stays KFGQPC.").font(.caption).foregroundColor(t.mutedColor)
            } } }
            if show("Reading layout page tajweed marks clock") { GCard { VStack(alignment:.leading,spacing:10){
                Text("Reading").font(.headline)
                Picker("Layout", selection:$layout){ ForEach(["Pages","Vertical","Vertical with translation"],id:\.self){Text($0).tag($0)} }
                Picker("Page colour", selection:$pageColor){ ForEach(["Cream","White","Sand","Grey","Night"],id:\.self){Text($0).tag($0)} }
                Toggle("Tajweed colours", isOn:$tajweed); Toggle("Verse marks", isOn:$marks)
                Toggle("Keep screen awake", isOn:$awake); Toggle("Visible clock", isOn:$clock)
                Toggle("Auto next page", isOn:$autoNext)
                Text("Auto-hide bars stays opt-in, off by default; page number always visible.").font(.caption).foregroundColor(t.mutedColor)
            } } }
            if show("Audio offline storage cache download") { GCard { VStack(alignment:.leading,spacing:10){
                Text("Audio & storage").font(.headline)
                Text("Printed-page cache: \(TayibaMushafSVG.cachedPageCount) of 604 pages on this device. Offline packs show real sizes before download.").font(.subheadline)
                NavigationLink { DownloadsView() } label: {
                    Text("Download all recitation — licensed packs only")
                }
                Text("Deleting the page cache is in Downloads; nothing here fakes a size or a deletion.")
                    .font(.caption).foregroundColor(t.mutedColor)
            } } }
            if show("Notifications prayer hadith verse athkar wird weekly") { GCard { VStack(alignment:.leading,spacing:10){
                Text("Notifications").font(.headline)
                Text("Prayer alerts schedule from Prayer settings when notifications are on. The categories below are saved preferences only — not scheduled yet, they send nothing.")
                    .font(.caption).foregroundColor(t.mutedColor)
                Toggle("All notifications", isOn:$notifMaster)
                Group{ Toggle("Prayer",isOn:$notifPrayer); Toggle("Hadith",isOn:$notifHadith)
                Toggle("Daily verse",isOn:$notifVerse); Toggle("Athkar",isOn:$notifAthkar)
                Toggle("Wird",isOn:$notifWird); Toggle("Weekly report",isOn:$notifWeekly) }
                .disabled(!notifMaster)
            } } }
            if show("Language") { GCard { VStack(alignment:.leading,spacing:10){
                Text("Language (18)").font(.headline)
                Picker("Language", selection:$language){ ForEach(languages,id:\.self){Text($0).tag($0)} }
            } } }
            if show("Prayer location city method asr timezone hijri") { GCard { VStack(alignment:.leading,spacing:10){
                Text("Prayer & location").font(.headline)
                Picker("City", selection:$city){ ForEach(cities,id:\.self){Text($0).tag($0)} }
                Picker("Method", selection:$method){ ForEach(methods,id:\.self){Text($0).tag($0)} }
                Picker("Asr", selection:$asr){ ForEach(["Standard","Hanafi"],id:\.self){Text($0).tag($0)} }
                Text("Timezone follows city; Hijri adjustment and per-prayer sound/offset (±30 min) are stored per prayer in Prayer settings.").font(.caption).foregroundColor(t.mutedColor)
                NavigationLink { GoldenMapPicker5View() } label: { Text("Pick location on map") }
            } } }
            if show("About premium version contact share rate privacy terms") { GCard { VStack(alignment:.leading,spacing:10){
                Text("About & Premium").font(.headline)
                Text("Quran Tayiba version 1.0.0. Quran, athkar, prayer, hadith and duas are free forever — never locked behind Premium. Premium adds design packs, offline audio packs, advanced statistics and priority support.")
                ShareLink(item:"Quran Tayiba — sacred content free forever."){ Text("Share the app") }
                Text("Contact (WhatsApp/email), rate, privacy, terms, website and socials appear once published — nothing invented.").font(.caption).foregroundColor(t.mutedColor)
            } } }
        }
    }
}
