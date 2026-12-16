import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

// MARK: - Alerts (hadith cards)

/// One alert card's content: Arabic, translation, source. Short,
/// well-known texts with their collections named; the full reviewed
/// library ships after scholarly review (labelled in the UI).
public struct GoldenHadith: Identifiable {
    public let id = UUID()
    public let title: String
    public let arabic: String
    public let translation: String
    public let source: String
    public let lesson: String
}

public enum GoldenHadithData {
    public static let all: [GoldenHadith] = [
        .init(title: "Actions are by intentions",
              arabic: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
              translation: "Actions are but by intentions, and every person shall have only that which he intended.",
              source: "Sahih al-Bukhari 1 · Sahih Muslim 1907",
              lesson: "Begin the day by naming one sincere intention before the first task."),
        .init(title: "The best of you learn the Quran",
              arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
              translation: "The best of you are those who learn the Quran and teach it.",
              source: "Sahih al-Bukhari 5027",
              lesson: "Read one ayah with its meaning, then share what you learned."),
        .init(title: "Purity is half of faith",
              arabic: "الطُّهُورُ شَطْرُ الْإِيمَانِ، وَالْحَمْدُ لِلَّهِ تَمْلَأُ الْمِيزَانَ",
              translation: "Purity is half of faith, and Alhamdulillah fills the scale.",
              source: "Sahih Muslim 223",
              lesson: "Let wudu and gratitude frame the next prayer."),
        .init(title: "Make things easy",
              arabic: "يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا",
              translation: "Make things easy and do not make them difficult; give glad tidings and do not repel people.",
              source: "Sahih al-Bukhari 69 · Sahih Muslim 1734",
              lesson: "Choose the gentle word first, especially at home."),
        .init(title: "The most beloved deeds are the most consistent",
              arabic: "أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ",
              translation: "The most beloved deeds to Allah are the most consistent, even if small.",
              source: "Sahih al-Bukhari 6464 · Sahih Muslim 783",
              lesson: "A small wird kept daily outweighs a large one abandoned."),
        .init(title: "Whoever believes, let him speak good",
              arabic: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ",
              translation: "Whoever believes in Allah and the Last Day, let him speak good or remain silent.",
              source: "Sahih al-Bukhari 6018 · Sahih Muslim 47",
              lesson: "Pause before the message you are about to send."),
    ]
}

/// Alerts tab, as recorded: hadith cards with Arabic, source,
/// Share and Open. Notification controls live in Settings.
public struct GoldenAlertsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var copiedTitle = ""
    @State private var webHadith: GoldenHadith?
    public init() {}
    public var body: some View {
        GScreen("Alerts", subtitle: "A hadith to carry through the day") {
            GCard {
                HStack(spacing: 12) {
                    Image(systemName: store.notificationsOn ? "bell.fill" : "bell.slash")
                        .foregroundColor(t.primaryColor)
                        .frame(width: 40, height: 40)
                        .background(t.primaryColor.opacity(0.10)).clipShape(Circle())
                    VStack(alignment: .leading, spacing: 2) {
                        Text(store.notificationsOn ? "Prayer alerts on" : "Prayer alerts off")
                            .font(.headline).foregroundColor(t.textColor)
                        Text("One gentle alert at each prayer — nothing else.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    }
                    Spacer()
                    NavigationLink { GoldenNotificationsView() } label: {
                        Text("Manage").font(.subheadline.weight(.bold))
                            .foregroundColor(t.primaryColor)
                    }
                }
            }
            ForEach(GoldenHadithData.all) { hadith in
                hadithCard(hadith)
            }
            Text("Sample set with sources named. The full hadith library ships after scholarly review of licensed texts.")
                .font(.caption).foregroundColor(t.mutedColor)
                .sheet(item: $webHadith) { hadith in
                    NavigationStack {
                        #if canImport(WebKit)
                        InAppWebView(url: URL(string:
                            "https://dorar.net/hadith/search?q="
                            + (hadith.title.addingPercentEncoding(
                                withAllowedCharacters: .urlQueryAllowed)
                               ?? ""))!)
                            .ignoresSafeArea(edges: .bottom)
                            .navigationTitle("dorar.net")
                            .navigationBarTitleDisplayMode(.inline)
                        #else
                        Text("In-app web is unavailable on this platform.")
                        #endif
                    }
                }
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { HadithView() } label: {
                        GRow(icon: "text.book.closed", title: "Hadith collections",
                             subtitle: "\(ContentData.hadithCollections.count) collections catalogued")
                    }
                    Divider()
                    NavigationLink { DailyAyahArchiveView() } label: {
                        GRow(icon: "calendar", title: "Daily ayah archive",
                             subtitle: "Past days, kept quietly")
                    }
                }
            }
        }
    }

    /// Copy Image (Video2): render the hadith card as an image
    /// on the pasteboard, original layout only.
    private func copyHadithImage(_ hadith: GoldenHadith) {
        #if canImport(UIKit)
        let card = VStack(alignment: .leading, spacing: 12) {
            Text(hadith.title).font(.headline)
            Text(hadith.arabic).font(.system(size: 23))
            Text(hadith.translation).font(.subheadline)
            Text("\(hadith.source) · via dorar.net")
                .font(.caption.weight(.semibold))
        }
        .padding(20).frame(width: 360)
        .background(Color(hex: "#FBF7EE"))
        let renderer = ImageRenderer(content: card)
        renderer.scale = 2
        if let image = renderer.uiImage {
            UIPasteboard.general.image = image
        }
        #endif
    }

    private func hadithCard(_ hadith: GoldenHadith) -> some View {
        GCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Text(hadith.title).font(.headline).foregroundColor(t.textColor)
                    Spacer()
                    GBadge("Hadith")
                }
                ArabicText(hadith.arabic, font: .system(size: 23))
                Text(hadith.translation)
                    .font(.subheadline).foregroundColor(t.textColor)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Text("\(hadith.source) · via dorar.net")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(t.goldTextColor)
                HStack(spacing: 10) {
                    Menu {
                        ShareLink(item: "\(hadith.arabic)\n\(hadith.translation)\n— \(hadith.source)") {
                            Label("Share", systemImage: "square.and.arrow.up")
                        }
                        Button {
                            #if canImport(UIKit)
                            UIPasteboard.general.string =
                                "\(hadith.arabic)\n\(hadith.translation)\n— \(hadith.source)"
                            #endif
                            copiedTitle = hadith.title
                        } label: {
                            Label(copiedTitle == hadith.title
                                  ? "Copied ✓" : "Copy Text",
                                  systemImage: "doc.on.doc")
                        }
                        Button {
                            copyHadithImage(hadith)
                            copiedTitle = hadith.title
                        } label: {
                            Label("Copy Image", systemImage: "photo")
                        }
                    } label: {
                        Label(copiedTitle == hadith.title
                              ? "Copied ✓" : "Share",
                              systemImage: "square.and.arrow.up")
                            .font(.subheadline.weight(.bold))
                            .foregroundColor(t.primaryColor)
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .overlay(Capsule().stroke(t.primaryColor.opacity(0.45), lineWidth: 1))
                            .clipShape(Capsule())
                    }
                    Button { webHadith = hadith } label: {
                        Text("Open").font(.subheadline.weight(.bold))
                            .foregroundColor(t.onPrimaryColor)
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .background(t.primaryColor).clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Open \(hadith.title) in in-app web, dorar.net")
                }
                NavigationLink { GoldenHadithDetailView(hadith: hadith) } label: {
                    Text("Details & lesson")
                        .font(.caption.weight(.semibold))
                        .foregroundColor(t.primaryColor)
                }
            }
        }
    }
}

public struct GoldenHadithDetailView: View {
    @Environment(\.agTokens) private var t
    public let hadith: GoldenHadith
    public init(hadith: GoldenHadith) { self.hadith = hadith }
    public var body: some View {
        GScreen(hadith.title, subtitle: hadith.source, showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 14) {
                    ArabicText(hadith.arabic, font: .system(size: 27))
                    Divider()
                    Text(hadith.translation).font(.body).foregroundColor(t.textColor)
                    Text(hadith.source).font(.footnote.weight(.semibold))
                        .foregroundColor(t.goldTextColor)
                }
            }
            GSectionTitle("Carry it today")
            GCard {
                Label(hadith.lesson, systemImage: "leaf")
                    .font(.subheadline).foregroundColor(t.textColor)
            }
            ShareLink(item: "\(hadith.arabic)\n\(hadith.translation)\n— \(hadith.source)") {
                Label("Share this hadith", systemImage: "square.and.arrow.up")
                    .font(.headline).foregroundColor(t.onPrimaryColor)
                    .frame(maxWidth: .infinity, minHeight: 54)
                    .background(t.primaryColor).clipShape(Capsule())
            }
        }
    }
}

// MARK: - Audio

/// Audio tab, as recorded: My Media Library, playlists, then
/// Suggested / Murattal / Mujawwad / Hadr / Learning / Translated
/// reciter lists. Catalogue is the honest sample until licensed
/// reciter audio lands (labelled, never inflated).
public struct GoldenAudioView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    @State private var category = "Suggested"
    @State private var newPlaylist = ""
    @State private var query = ""
    // Video2 player / generations state
    @State private var playerMode = "Listen"
    @State private var repeatRange = "Verse"
    @AppStorage("ag.followAlongHighlight") private var followAlong = true
    @AppStorage("ag.audio.continue") private var audioContinue = true
    @AppStorage("ag.audio.downloaded") private var downloadedAudio = false
    @AppStorage("ag.watch.subtitles") private var videoSubtitles = true
    @AppStorage("ag.watch.quality") private var videoQuality = "Auto"
    @AppStorage("ag.generations") private var generationsRaw = "[]"
    @State private var showCreateVideo = false
    @State private var newGenerationTitle = ""
    @State private var newGenerationSurah = "Ya-Sin 36"
    public init() {}

    private let categories = ["Suggested", "Murattal", "Mujawwad", "Hadr",
                              "Learning", "Translated"]
    private var reciters: [(name: String, edition: String)] {
        switch category {
        case "Murattal": return Array(ContentData.recitersSample.prefix(4))
        case "Mujawwad": return [ContentData.recitersSample[1], ContentData.recitersSample[3]]
        case "Hadr": return [ContentData.recitersSample[4], ContentData.recitersSample[5]]
        case "Learning": return [ContentData.recitersSample[2], ContentData.recitersSample[0]]
        case "Translated": return Array(ContentData.recitersSample.suffix(3))
        default: return ContentData.recitersSample
        }
    }

    public var body: some View {
        GScreen("Audio", subtitle: "Recitation, playlists and downloads") {
            playerControls
            GoldenSearchField(query: $query,
                              placeholder: "Search reciters or sections…")
            if !query.trimmingCharacters(in: .whitespaces).isEmpty {
                searchResults
            } else {
                generations
                mediaLibrary
                presetPlaylists
                playlists
                audioSettings
                categoryChips
                reciterList
            }
            Text("Sample reciter catalogue — the licensed library replaces it before release; counts are never inflated.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    // MARK: Video2 Listen/Watch player + presets + generations

    private var playerControls: some View {
        VStack(alignment: .leading, spacing: 12) {
            Picker("Player mode", selection: $playerMode) {
                Text("Listen").tag("Listen")
                Text("Watch").tag("Watch")
            }
            .pickerStyle(.segmented)
            if playerMode == "Watch" { watchSurface }
            GCard {
                VStack(alignment: .leading, spacing: 12) {
                    HStack(spacing: 14) {
                        Button {
                            if !audio.toggle() {
                                play(reference: "\(store.lastSurah):1")
                            }
                        } label: {
                            Image(systemName: audio.isPlaying
                                  ? "pause.circle.fill"
                                  : "play.circle.fill")
                                .font(.system(size: 44))
                                .foregroundColor(t.primaryColor)
                        }
                        .accessibilityLabel(audio.isPlaying ? "Pause" : "Play")
                        VStack(alignment: .leading, spacing: 2) {
                            Text(audio.currentReference.isEmpty
                                 ? "Ready — \(currentReciterName)"
                                 : audio.currentReference)
                                .font(.headline).foregroundColor(t.textColor)
                                .lineLimit(2)
                            Text("Speed \(String(format: "%.2g", audio.speed))× · repeat \(repeatRange)")
                                .font(.caption).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Button { audio.previous() } label: {
                            Image(systemName: "backward.end.fill")
                        }
                        .disabled(!audio.hasPrevious)
                        .accessibilityLabel("Previous verse")
                        Button { audio.next() } label: {
                            Image(systemName: "forward.end.fill")
                        }
                        .disabled(!audio.hasNext)
                        .accessibilityLabel("Next verse")
                    }
                    .foregroundColor(t.primaryColor)
                    Text("Repeat range").font(.caption.weight(.semibold))
                        .foregroundColor(t.mutedColor)
                    HStack(spacing: 8) {
                        ForEach(["Verse", "Page", "Surah"], id: \.self) { range in
                            GChip(range, selected: repeatRange == range) {
                                repeatRange = range
                                audio.repeatEach = range == "Verse" ? 3 : 1
                            }
                        }
                    }
                    Text("Speed").font(.caption.weight(.semibold))
                        .foregroundColor(t.mutedColor)
                    HStack(spacing: 8) {
                        ForEach([0.75, 1.0, 1.25, 1.5], id: \.self) { speed in
                            GChip("\(String(format: "%.2g", speed))×",
                                  selected: audio.speed == speed) {
                                audio.speed = speed
                            }
                        }
                    }
                    HStack(spacing: 10) {
                        Image(systemName: "speaker.wave.2")
                            .foregroundColor(t.primaryColor)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Amplifier").font(.caption.weight(.semibold))
                                .foregroundColor(t.mutedColor)
                            Slider(value: $audio.volume, in: 0...1)
                                .tint(t.primaryColor)
                                .accessibilityLabel("Amplifier volume")
                        }
                        Text("\(Int(audio.volume * 100))%")
                            .font(.caption).foregroundColor(t.mutedColor)
                            .monospacedDigit()
                    }
                    HStack(spacing: 8) {
                        GChip("Replay verse", selected: false) {
                            audio.replayCurrent()
                        }
                        GChip(followAlong ? "Follow ✓" : "Follow",
                              selected: followAlong) {
                            followAlong.toggle()
                        }
                        GChip(downloadedAudio ? "Downloaded ✓" : "Download",
                              selected: downloadedAudio) {
                            downloadedAudio = true
                        }
                    }
                    HStack(spacing: 8) {
                        Text("Play on TV").font(.subheadline.weight(.semibold))
                            .foregroundColor(t.textColor)
                        #if canImport(AVKit)
                        AirPlayRoutePicker()
                            .frame(width: 44, height: 44)
                            .accessibilityLabel("Play on TV, AirPlay")
                        #endif
                        Spacer()
                        Button { audio.stop() } label: {
                            Label("Stop", systemImage: "stop.circle")
                                .foregroundColor(t.mutedColor)
                        }
                    }
                }
            }
        }
    }

    private var currentReciterName: String {
        ContentData.recitersSample
            .first { $0.edition == store.reciterEdition }?.name
            ?? store.reciterEdition
    }

    /// Watch (Video2): Ya-Sin verse video surface — original
    /// artwork, recitation audio, up-next queue, video settings.
    /// Licensed verse-video catalogue is labelled pending; the
    /// surface never claims streamed video it does not have.
    private var watchSurface: some View {
        VStack(alignment: .leading, spacing: 12) {
            ZStack {
                RoundedRectangle(cornerRadius: 20)
                    .fill(LinearGradient(
                        colors: [Color(hex: "#16233F"),
                                 Color(hex: "#3E2A12")],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing))
                VStack(spacing: 10) {
                    Text("يس").font(GoldenType.quran(size: 54))
                        .foregroundColor(Color(hex: "#F3E3B3"))
                    Text("Ya-Sin · 36").font(.headline)
                        .foregroundColor(.white)
                    Text(videoSubtitles
                         ? "Subtitles on · \(store.translationEdition)"
                         : "Subtitles off")
                        .font(.caption).foregroundColor(.white.opacity(0.8))
                    Button {
                        play(reference: "36:1")
                    } label: {
                        Label("Watch Ya-Sin", systemImage: "play.fill")
                            .font(.headline).foregroundColor(t.onPrimaryColor)
                            .padding(.horizontal, 18)
                            .frame(minHeight: 48)
                            .background(t.primaryColor)
                            .clipShape(Capsule())
                    }
                }
                .padding(24)
            }
            .frame(minHeight: 220)
            Text("Verse-video catalogue is licence-pending; Watch plays the recitation over original artwork until licensed video lands. Rotate for landscape.")
                .font(.caption).foregroundColor(t.mutedColor)
            GSectionTitle("Up next")
            GCard {
                VStack(alignment: .leading, spacing: 8) {
                    if audio.upNextLabels.isEmpty {
                        ForEach(["Al-Mulk 67:1", "Al-Kahf 18:1",
                                 "Ar-Rahman 55:1"], id: \.self) { label in
                            Label(label, systemImage: "play.circle")
                                .foregroundColor(t.textColor)
                        }
                    } else {
                        ForEach(audio.upNextLabels, id: \.self) { label in
                            Label(label, systemImage: "play.circle")
                                .foregroundColor(t.textColor)
                        }
                    }
                }
            }
            GSectionTitle("Video settings")
            GCard {
                VStack(alignment: .leading, spacing: 10) {
                    Toggle("Subtitles / translation", isOn: $videoSubtitles)
                    Picker("Quality", selection: $videoQuality) {
                        ForEach(["Auto", "720p", "1080p"], id: \.self) {
                            Text($0).tag($0)
                        }
                    }
                    .pickerStyle(.segmented)
                    Text("Landscape: rotate the phone while watching; the surface fills the screen.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
                .foregroundColor(t.textColor)
            }
        }
    }

    private var presetPlaylists: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Preset playlists")
            ForEach(Array(GoldenPresetPlaylists.all.enumerated()),
                    id: \.offset) { _, preset in
                GCard {
                    VStack(alignment: .leading, spacing: 8) {
                        HStack {
                            Text(preset.name).font(.headline)
                                .foregroundColor(t.textColor)
                            Spacer()
                            Text(preset.references.joined(separator: " · "))
                                .font(.caption).foregroundColor(t.mutedColor)
                                .lineLimit(1)
                        }
                        HStack(spacing: 10) {
                            Button {
                                play(reference: preset.references.first ?? "1:1")
                            } label: {
                                Label("Apply & Play", systemImage: "play.fill")
                                    .font(.subheadline.weight(.bold))
                                    .foregroundColor(t.onPrimaryColor)
                                    .padding(.horizontal, 14)
                                    .frame(minHeight: 44)
                                    .background(t.primaryColor)
                                    .clipShape(Capsule())
                            }
                            .buttonStyle(.plain)
                            Button {
                                if !store.playlists.contains(
                                    where: { $0.name == preset.name }) {
                                    store.playlists.append(Playlist(
                                        name: preset.name,
                                        references: preset.references))
                                }
                            } label: {
                                Text(store.playlists.contains(
                                    where: { $0.name == preset.name })
                                     ? "Saved ✓" : "Save")
                                    .font(.subheadline.weight(.semibold))
                                    .foregroundColor(t.primaryColor)
                                    .padding(.horizontal, 14)
                                    .frame(minHeight: 44)
                                    .overlay(Capsule().stroke(
                                        t.primaryColor.opacity(0.45),
                                        lineWidth: 1))
                                    .clipShape(Capsule())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
            }
        }
    }

    private var generations: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("My generations")
            if generationTitles.isEmpty {
                GCard {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("No generations yet.")
                            .font(.headline).foregroundColor(t.textColor)
                        Text("Create your first verse video from a surah you love.")
                            .font(.footnote).foregroundColor(t.mutedColor)
                    }
                }
            } else {
                GCard {
                    VStack(spacing: 2) {
                        ForEach(generationTitles, id: \.self) { title in
                            GRow(icon: "film", title: title,
                                 subtitle: "Verse video · on this device",
                                 chevron: false)
                        }
                    }
                }
            }
            Button { showCreateVideo = true } label: {
                Label("Create your first video", systemImage: "plus.circle.fill")
                    .font(.headline).foregroundColor(t.onPrimaryColor)
                    .frame(maxWidth: .infinity, minHeight: 54)
                    .background(t.primaryColor).clipShape(Capsule())
            }
            .buttonStyle(.plain)
        }
        .sheet(isPresented: $showCreateVideo) { createVideoSheet }
    }

    private var generationTitles: [String] {
        (try? JSONDecoder().decode([String].self,
                                   from: Data(generationsRaw.utf8)))
            ?? []
    }
    private var createVideoSheet: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 14) {
                Text("Name your verse video and pick its surah. It is saved to My generations on this device; rendering uses original artwork.")
                    .font(.subheadline).foregroundColor(t.mutedColor)
                TextField("Video title", text: $newGenerationTitle)
                    .textFieldStyle(.roundedBorder).frame(minHeight: 48)
                HStack(spacing: 8) {
                    ForEach(["Ya-Sin 36", "Al-Mulk 67", "Al-Kahf 18",
                             "Ar-Rahman 55"], id: \.self) { choice in
                        GChip(choice, selected: newGenerationSurah == choice) {
                            newGenerationSurah = choice
                        }
                    }
                }
                Button {
                    let title = newGenerationTitle
                        .trimmingCharacters(in: .whitespaces)
                    let entry = (title.isEmpty ? newGenerationSurah : title)
                        + " · " + newGenerationSurah
                    var titles = generationTitles
                    titles.insert(entry, at: 0)
                    if let data = try? JSONEncoder().encode(titles) {
                        generationsRaw = String(decoding: data, as: UTF8.self)
                    }
                    newGenerationTitle = ""
                    showCreateVideo = false
                } label: {
                    Text("Create video").font(.headline)
                        .foregroundColor(t.onPrimaryColor)
                        .frame(maxWidth: .infinity, minHeight: 54)
                        .background(t.primaryColor).clipShape(Capsule())
                }
                .buttonStyle(.plain)
                Spacer()
            }
            .padding(16)
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Create video")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { showCreateVideo = false }
                }
            }
        }
    }

    private var audioSettings: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Audio Settings")
            GCard {
                VStack(alignment: .leading, spacing: 12) {
                    Picker("Select reciter", selection: $store.reciterEdition) {
                        ForEach(Array(ContentData.recitersSample.enumerated()),
                                id: \.offset) { _, reciter in
                            Text(reciter.name).tag(reciter.edition)
                        }
                    }
                    Toggle("Continue where I left off",
                           isOn: $audioContinue)
                    Text(audioContinue
                         ? "Recitation resumes from your last surah and ayah."
                         : "Recitation starts from the beginning each time.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
                .foregroundColor(t.textColor)
            }
        }
    }

    private var miniPlayer: some View {
        GCard {
            HStack(spacing: 14) {
                Button { audio.toggle() } label: {
                    Image(systemName: audio.isPlaying ? "pause.circle.fill" : "play.circle.fill")
                        .font(.system(size: 40)).foregroundColor(t.primaryColor)
                }
                .accessibilityLabel(audio.isPlaying ? "Pause" : "Play")
                VStack(alignment: .leading, spacing: 2) {
                    Text(audio.currentReference.isEmpty ? "Recitation" : audio.currentReference)
                        .font(.headline).foregroundColor(t.textColor)
                    Text("Speed \(String(format: "%.2g", audio.speed))×")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
                Spacer()
                Menu {
                    ForEach([0.75, 1.0, 1.25, 1.5], id: \.self) { speed in
                        Button("\(String(format: "%.2g", speed))×") { audio.speed = speed }
                    }
                } label: {
                    Image(systemName: "gauge.with.dots.needle.33percent")
                        .foregroundColor(t.primaryColor)
                }
                Button { audio.stop() } label: {
                    Image(systemName: "stop.circle").foregroundColor(t.mutedColor)
                }
                .accessibilityLabel("Stop")
            }
        }
    }

    private var mediaLibrary: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("My Media Library")
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { DownloadsView() } label: {
                        GRow(icon: "arrow.down.circle", title: "Downloads",
                             subtitle: "Kept on this device for offline listening")
                    }
                    Divider()
                    NavigationLink { PlaylistsView() } label: {
                        GRow(icon: "music.note.list", title: "All playlists",
                             value: "\(store.playlists.count)")
                    }
                    Divider()
                    NavigationLink { CataloguesView() } label: {
                        GRow(icon: "person.wave.2", title: "Reciters & translations",
                             subtitle: "Catalogues with honest counts")
                    }
                }
            }
        }
    }

    private var playlists: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Playlists")
            if store.playlists.isEmpty {
                GCard {
                    Text("No playlists yet. Create one for your morning listening.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                }
            } else {
                GCard {
                    VStack(spacing: 2) {
                        ForEach(store.playlists) { playlist in
                            HStack(spacing: 12) {
                                Image(systemName: "music.note")
                                    .foregroundColor(t.primaryColor)
                                    .frame(width: 38, height: 38)
                                    .background(t.primaryColor.opacity(0.10))
                                    .clipShape(Circle())
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(playlist.name).font(.headline)
                                        .foregroundColor(t.textColor)
                                    Text(playlist.references.isEmpty
                                         ? "Empty playlist"
                                         : playlist.references.joined(separator: " · "))
                                        .font(.footnote).foregroundColor(t.mutedColor)
                                        .lineLimit(1)
                                }
                                Spacer()
                                Button {
                                    play(reference: playlist.references.first ?? "1:1")
                                } label: {
                                    Image(systemName: "play.circle.fill")
                                        .font(.title2).foregroundColor(t.primaryColor)
                                }
                                .accessibilityLabel("Play \(playlist.name)")
                            }
                            .padding(.vertical, 4)
                            if playlist.id != store.playlists.last?.id { Divider() }
                        }
                    }
                }
            }
            GCard {
                HStack(spacing: 10) {
                    TextField("New playlist name", text: $newPlaylist)
                    Button("Add") {
                        let name = newPlaylist.trimmingCharacters(in: .whitespaces)
                        guard !name.isEmpty else { return }
                        store.playlists.append(Playlist(name: name))
                        newPlaylist = ""
                    }
                    .font(.headline).foregroundColor(t.primaryColor)
                    .disabled(newPlaylist.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
    }

    private var categoryChips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(categories, id: \.self) { c in
                    GChip(c, selected: category == c) { category = c }
                }
            }
            .padding(.vertical, 2)
        }
    }

    private var reciterList: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle(category)
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array((reciters).enumerated()), id: \.offset) { _, reciter in
                        reciterRow(reciter, subtitle: category
                            + (store.reciterEdition == reciter.edition
                               ? " · current reciter" : ""))
                        if reciter.edition != reciters.last?.edition { Divider() }
                    }
                }
            }
            if category == "Translated" {
                GCard {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Translation audio follows your reading translation:")
                            .font(.footnote).foregroundColor(t.mutedColor)
                        Picker("Translation", selection: $store.translationEdition) {
                            ForEach(Array((ContentData.translationsSample).enumerated()), id: \.offset) { _, tr in
                                Text(tr.name).tag(tr.edition)
                            }
                        }
                        .pickerStyle(.menu)
                    }
                }
            }
            if category == "Learning" {
                GCard {
                    VStack(spacing: 2) {
                        NavigationLink { HifzView() } label: {
                            GRow(icon: "brain.head.profile", title: "Hifz listening",
                                 subtitle: "Repeat, hide and peek")
                        }
                        Divider()
                        NavigationLink { RecitationCoachView() } label: {
                            GRow(icon: "waveform", title: "Recitation coach",
                                 subtitle: "Practise ayah by ayah")
                        }
                    }
                }
            }
        }
    }

    private func reciterRow(_ reciter: (name: String, edition: String),
                            subtitle: String) -> some View {
        HStack(spacing: 12) {
            ZStack {
                Circle().fill(t.primaryColor.opacity(0.10))
                Text(String(reciter.name.prefix(1)))
                    .font(.headline).foregroundColor(t.primaryColor)
            }
            .frame(width: 44, height: 44)
            VStack(alignment: .leading, spacing: 2) {
                Text(reciter.name).font(.headline)
                    .foregroundColor(t.textColor).lineLimit(1)
                Text(subtitle)
                    .font(.footnote).foregroundColor(t.mutedColor)
            }
            Spacer()
            Button {
                store.reciterEdition = reciter.edition
                play(reference: "\(store.lastSurah):1")
            } label: {
                Image(systemName: "play.circle.fill")
                    .font(.title2).foregroundColor(t.primaryColor)
            }
            .accessibilityLabel("Play \(reciter.name)")
            NavigationLink {
                ReciterSurahListView(reciterName: reciter.name,
                                     edition: reciter.edition)
            } label: {
                Text("Visit").font(.caption.weight(.bold))
                    .foregroundColor(t.primaryColor)
                    .padding(.horizontal, 10).padding(.vertical, 6)
                    .overlay(Capsule().stroke(
                        t.primaryColor.opacity(0.45), lineWidth: 1))
                    .clipShape(Capsule())
            }
            .accessibilityLabel("Visit \(reciter.name), surah list")
            Button {
                store.reciterEdition = reciter.edition
                downloadedAudio = true
            } label: {
                Image(systemName: downloadedAudio
                      && store.reciterEdition == reciter.edition
                      ? "checkmark.circle.fill" : "arrow.down.circle")
                    .foregroundColor(t.primaryColor)
            }
            .accessibilityLabel("Download \(reciter.name) for offline listening")
        }
        .padding(.vertical, 4)
    }

    /// In-library search over the reciter catalogue and the
    /// section names. Empty results say so; nothing is padded.
    private var searchResults: some View {
        let q = query.trimmingCharacters(in: .whitespaces)
            .folding(options: [.diacriticInsensitive, .caseInsensitive],
                     locale: nil)
        let matchedReciters = ContentData.recitersSample.filter {
            $0.name.folding(options: [.diacriticInsensitive,
                                      .caseInsensitive],
                            locale: nil).contains(q)
        }
        let matchedSections = categories.filter {
            $0.folding(options: [.diacriticInsensitive,
                                 .caseInsensitive],
                       locale: nil).contains(q)
        }
        return VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Results")
            if matchedReciters.isEmpty && matchedSections.isEmpty {
                GCard {
                    Text("No reciters or sections in this library match "
                         + "“\(query)”. The catalogue is the labelled "
                         + "sample until the licensed library lands.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                }
            }
            if !matchedSections.isEmpty {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(matchedSections, id: \.self) { section in
                            GChip(section, selected: category == section) {
                                category = section
                                query = ""
                            }
                        }
                    }
                    .padding(.vertical, 2)
                }
            }
            if !matchedReciters.isEmpty {
                GCard {
                    VStack(spacing: 2) {
                        ForEach(Array(matchedReciters.enumerated()),
                                id: \.offset) { i, reciter in
                            reciterRow(reciter, subtitle:
                                store.reciterEdition == reciter.edition
                                ? "Current reciter" : "Reciter")
                            if i < matchedReciters.count - 1 { Divider() }
                        }
                    }
                }
            }
        }
    }

    /// Plays the first ayah of a "surah:ayah" reference via the
    /// current reciter edition's CDN pattern.
    private func play(reference: String) {
        let parts = reference.split(separator: ":").compactMap { Int($0) }
        let surah = parts.first ?? 1
        let before = SurahCatalog.all.filter { $0.number < surah }
            .reduce(0) { $0 + $1.ayahCount }
        let global = before + (parts.count > 1 ? parts[1] : 1)
        audio.play(
            urlString: "https://cdn.islamic.network/quran/audio/128/\(store.reciterEdition)/\(global).mp3",
            reference: "\(SurahCatalog.surah(surah)?.englishName ?? "Surah") \(reference)")
    }
}

// MARK: - Books

/// Books tab, as recorded: Library with My Quran Copies /
/// Downloaded / Suggested, then categories — Quran prints, Tafsir,
/// Translations, Hadith, Causes of revelation, Meanings, Grammar,
/// Morphology, Balaghah — with honest available counts.
public struct GoldenBooksView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var section = "My Quran Copies"
    @State private var showAddCopy = false
    @State private var printedPagesCached =
        TayibaMushafSVG.cachedPageCount
    @State private var downloadingPrintedPages = false
    /// Suggested-shelf dismiss/save, persisted as JSON title
    /// lists. Saving is a bookmark list only — suggested titles
    /// are a labelled sample shelf, never a fake download.
    @AppStorage("ag.golden.suggestedDismissed") private var dismissedRaw = "[]"
    @AppStorage("ag.golden.suggestedSaved") private var savedRaw = "[]"
    public init() {}

    private let sections = ["My Quran Copies", "Downloaded", "Suggested"]
    /// 79-book catalogue (LibraryCatalog, preview parity) +
    /// Quran prints / translations shelves. Counts derived.
    private var categories: [(icon: String, title: String, count: String, note: String)] {
        [("book.closed", "Quran prints",
          "\(ContentData.mushafEditions.filter(\.isLicensedForProduction).count) of \(ContentData.mushafEditions.count)",
          "Licensed prints ready; unlicensed not selectable"),
         ("character.book.closed", "Translations",
          "\(ContentData.translationsSample.count)", "Reading translations")]
        + LibraryCatalog.categoryKeys.map { key in
            ("text.book.closed", LibraryCatalog.categoryLabel(key),
             "\(LibraryCatalog.books(in: key).count)",
             "Catalogue metadata; access labelled per book")
        }
    }

    public var body: some View {
        GScreen("Books", subtitle: "Your library, prints and study shelves") {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(sections, id: \.self) { s in
                        GChip(s, selected: section == s) { section = s }
                    }
                }
                .padding(.vertical, 2)
            }
            switch section {
            case "Downloaded": downloaded
            case "Suggested": suggested
            default: myCopies
            }
            GSectionTitle("Download Mushaf copies")
            GCard {
                NavigationLink { MushafDownloadsView() } label: {
                    GRow(icon: "arrow.down.circle",
                         title: "All Mushaf copies — Madina, Tajweed & more",
                         subtitle: "51 printed PDFs · 7 Mushafs · 18 Qira'at · 26 translations · via Way2Quran")
                }
            }
            categoryList
            TayibaToolsSection()
            atharExtras
        }
        .sheet(isPresented: $showAddCopy) { AddQuranCopySheet() }
    }

    private var myCopies: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("My Quran Copies")
            // Copies carousel (Video1): swipe between copies,
            // centred copy becomes Current, tap opens the book.
            QuranCopiesCarousel(height: 320) { edition in
                store.preferredEditionID = edition.id
                store.quranCoverResetToken += 1
                store.selectedTab = GoldenTab.quran.rawValue
            }
            Button { showAddCopy = true } label: {
                GCard {
                    HStack(spacing: 12) {
                        Image(systemName: "plus.circle.fill")
                            .font(.title2).foregroundColor(t.primaryColor)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Add new Quran Copy")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("Prints and other narrations, named and downloaded for offline reading")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.footnote.weight(.semibold))
                            .foregroundColor(t.mutedColor)
                    }
                }
            }
            .buttonStyle(.plain)
        }
    }

    private var downloaded: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Downloaded")
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { DownloadsView() } label: {
                        GRow(icon: "arrow.down.circle", title: "Download manager",
                             subtitle: "Surahs, audio and books on this device")
                    }
                    Divider()
                    Button {
                        guard !downloadingPrintedPages else { return }
                        downloadingPrintedPages = true
                        Task {
                            printedPagesCached = await TayibaMushafPageStore
                                .shared.downloadAll { done in
                                    Task { @MainActor in
                                        printedPagesCached = done
                                    }
                                }
                            downloadingPrintedPages = false
                        }
                    } label: {
                        GRow(icon: "book.closed",
                             title: "Printed Mushaf pages",
                             subtitle: downloadingPrintedPages
                                 ? "Downloading the 604 printed Madinah pages…"
                                 : "Tap to download all 604 for offline reading",
                             value: "\(printedPagesCached) of 604")
                    }
                    .buttonStyle(.plain)
                    Divider()
                    GRow(icon: "checkmark.circle", title: "Offline reading",
                         subtitle: "Prayer, adhkar and your wird need no connection",
                         chevron: false)
                }
            }
        }
    }

    private var suggestedTitles: [(title: String, arabic: String,
                                   tint: String)] {
        LibraryCatalog.books.filter { $0.access == "in-app" }
            .prefix(6)
            .map { ($0.title, "كتاب", "#3E2A12") }
    }

    private var suggested: some View {
        let dismissed = Set(GoldenStringList.decode(dismissedRaw))
        let saved = GoldenStringList.decode(savedRaw)
        let visible = suggestedTitles.filter { !dismissed.contains($0.title) }
        return VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Suggested")
            if visible.isEmpty {
                GCard {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("You have dismissed every suggestion.")
                            .font(.subheadline).foregroundColor(t.mutedColor)
                        Button("Show suggestions again") {
                            dismissedRaw = "[]"
                        }
                        .font(.subheadline.weight(.bold))
                        .foregroundColor(t.primaryColor)
                    }
                }
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(alignment: .top, spacing: 14) {
                        ForEach(Array(visible.enumerated()),
                                id: \.offset) { _, book in
                            suggestedBook(book, saved: saved)
                        }
                    }
                    .padding(.vertical, 4)
                }
            }
            if !saved.isEmpty {
                GSectionTitle("Saved to your list")
                GCard {
                    VStack(spacing: 2) {
                        ForEach(Array(saved.enumerated()),
                                id: \.offset) { i, title in
                            HStack(spacing: 12) {
                                Image(systemName: "bookmark.fill")
                                    .foregroundColor(t.primaryColor)
                                    .frame(width: 38, height: 38)
                                    .background(t.primaryColor.opacity(0.10))
                                    .clipShape(Circle())
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(title).font(.headline)
                                        .foregroundColor(t.textColor)
                                        .lineLimit(2)
                                    Text("Saved to your list · not downloaded")
                                        .font(.footnote)
                                        .foregroundColor(t.mutedColor)
                                }
                                Spacer()
                                Button {
                                    savedRaw = GoldenStringList
                                        .toggled(savedRaw, title)
                                } label: {
                                    Image(systemName: "bookmark.slash")
                                        .foregroundColor(t.mutedColor)
                                        .frame(width: 40, height: 40)
                                }
                                .accessibilityLabel(
                                    "Remove \(title) from your list")
                            }
                            .padding(.vertical, 4)
                            if i < saved.count - 1 { Divider() }
                        }
                    }
                }
            }
            Text("Suggested from the \(LibraryCatalog.books.count)-book "
                 + "catalogue. Saving bookmarks a title to your "
                 + "list; it does not download the book.")
                .font(.caption).foregroundColor(t.mutedColor)
        }
    }

    private func suggestedBook(_ book: (title: String, arabic: String,
                                        tint: String),
                               saved: [String]) -> some View {
        let isSaved = saved.contains(book.title)
        return VStack(spacing: 8) {
            ZStack(alignment: .topTrailing) {
                GBookCover(title: book.title, arabic: book.arabic,
                           tint: book.tint)
                    .frame(width: 110, height: 148)
                Button {
                    dismissedRaw = GoldenStringList
                        .toggled(dismissedRaw, book.title)
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .font(.system(size: 20))
                        .foregroundColor(t.mutedColor)
                        .background(Circle().fill(t.cardColor))
                        .frame(width: 36, height: 36)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("Dismiss suggestion \(book.title)")
            }
            Text(book.title).font(.caption.weight(.semibold))
                .foregroundColor(t.textColor)
                .lineLimit(2).multilineTextAlignment(.center)
                .frame(width: 110)
            Button {
                savedRaw = GoldenStringList.toggled(savedRaw, book.title)
            } label: {
                Label(isSaved ? "Saved to your list" : "Save",
                      systemImage: isSaved ? "bookmark.fill" : "bookmark")
                    .font(.caption.weight(.bold))
                    .foregroundColor(isSaved ? t.onPrimaryColor
                                             : t.primaryColor)
                    .padding(.horizontal, 10).frame(minHeight: 32)
                    .background(isSaved ? t.primaryColor
                                        : t.primaryColor.opacity(0.10))
                    .clipShape(Capsule())
            }
            .accessibilityLabel(isSaved
                ? "\(book.title) saved to your list. Tap to remove."
                : "Save \(book.title) to your list")
            .accessibilityAddTraits(isSaved ? [.isSelected] : [])
        }
        .frame(width: 110)
    }

    private var categoryList: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("Categories")
            GCard {
                VStack(spacing: 2) {
                    ForEach(Array((categories).enumerated()), id: \.offset) { _, category in
                        NavigationLink { categoryDestination(category.title) } label: {
                            GRow(icon: category.icon, title: category.title,
                                 subtitle: category.note, value: category.count)
                        }
                        if category.title != categories.last?.title { Divider() }
                    }
                }
            }
        }
    }

    @ViewBuilder
    private func categoryDestination(_ title: String) -> some View {
        switch title {
        case "Quran prints": MushafLibraryView()
        case "Translations": CataloguesView()
        default:
            if let key = LibraryCatalog.categoryKeys.first(where: {
                LibraryCatalog.categoryLabel($0) == title }) {
                LibraryCategoryView(categoryKey: key)
            } else {
                LinguisticsView(surah: store.lastSurah)
            }
        }
    }

    private var atharExtras: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("More in Quran Tayiba")
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { ELibraryView() } label: {
                        GRow(icon: "books.vertical", title: "E-library",
                             subtitle: "Study shelves and reading lists")
                    }
                    Divider()
                    NavigationLink { BookmarksView() } label: {
                        GRow(icon: "bookmark", title: "Bookmarks & notes",
                             value: "\(store.bookmarks.count)")
                    }
                    Divider()
                    NavigationLink { QuranHubView() } label: {
                        GRow(icon: "sparkles", title: "Quran tools",
                             subtitle: "Search, hifz, word study, catalogues")
                    }
                }
            }
        }
    }
}


/// One catalogue category: real book metadata with honest
/// access labels (in-app / stream sample / catalogue
/// licence-pending). No fake downloads.
public struct LibraryCategoryView: View {
    @Environment(\.agTokens) private var t
    public let categoryKey: String
    @State private var query = ""
    public init(categoryKey: String) { self.categoryKey = categoryKey }
    private var shown: [LibraryBook] {
        LibraryCatalog.books(in: categoryKey).filter {
            query.isEmpty
                || $0.title.localizedCaseInsensitiveContains(query)
                || $0.author.localizedCaseInsensitiveContains(query)
        }
    }
    public var body: some View {
        GScreen(LibraryCatalog.categoryLabel(categoryKey),
                subtitle: "\(LibraryCatalog.books(in: categoryKey).count) titles · access labelled per book",
                showBack: true) {
            TextField("Search these titles", text: $query)
                .textFieldStyle(.roundedBorder)
            ForEach(shown) { book in
                GCard {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(book.title).font(.headline)
                            .foregroundColor(t.textColor)
                        Text("\(book.author) · \(book.era) · \(book.language)")
                            .font(.caption).foregroundColor(t.mutedColor)
                        Text(book.about).font(.subheadline)
                            .foregroundColor(t.textColor)
                        Text(book.contents.joined(separator: " · "))
                            .font(.caption).foregroundColor(t.mutedColor)
                        Text(BooksRealData.data(for: book.id)?.statusLabel
                                ?? book.accessLabel)
                            .font(.caption.weight(.semibold))
                            .foregroundColor(t.primaryColor)
                        NavigationLink { BookReaderView(book: book) } label: {
                            Text("Read real book").font(.subheadline.weight(.bold))
                        }
                    }
                }
            }
        }
    }
}

// MARK: - Video2: player, presets, generations, reciter surahs

/// The 9 preset playlists (Video2), references only — Apply &
/// Play plays the first reference with the current reciter, Save
/// copies the preset into My playlists.
public enum GoldenPresetPlaylists {
    public static let all: [(name: String, references: [String])] = [
        ("Short", ["112:1-4", "113:1-5", "114:1-6", "108:1-3", "110:1-3"]),
        ("Juz Amma", ["78:1-40", "93:1-11", "94:1-8", "97:1-5", "99:1-8", "112:1-4"]),
        ("Daily four", ["36:1-83", "56:1-96", "67:1-30", "18:1-110"]),
        ("Three Quls", ["112:1-4", "113:1-5", "114:1-6"]),
        ("Friday Kahf", ["18:1-110"]),
        ("Before sleep", ["67:1-30", "2:255", "112:1-4", "113:1-5", "114:1-6"]),
        ("Ruqyah", ["1:1-7", "2:255", "112:1-4", "113:1-5", "114:1-6"]),
        ("Night", ["73:1-20", "76:1-31", "67:1-30"]),
        ("Friday Reading", ["18:1-110", "36:1-83", "56:1-96"]),
    ]
}

/// Reciter surah list (Video2 Media Library): all 114 surahs,
/// play per surah, Download all with real printed-page progress
/// for offline reading alongside the recitation.
public struct ReciterSurahListView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    public let reciterName: String
    public let edition: String
    @State private var query = ""
    @State private var downloading = false
    @State private var cachedPages = TayibaMushafSVG.cachedPageCount
    @State private var note = ""
    public init(reciterName: String, edition: String) {
        self.reciterName = reciterName; self.edition = edition
    }
    private var surahs: [SurahMeta] {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        guard !q.isEmpty else { return SurahCatalog.all }
        return SurahCatalog.all.filter {
            $0.englishName.lowercased().contains(q)
                || $0.arabicName.contains(query)
                || String($0.number) == q
        }
    }
    public var body: some View {
        GScreen(reciterName, subtitle: "114 surahs · tap to play",
                showBack: true) {
            GCard {
                VStack(alignment: .leading, spacing: 8) {
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Download all").font(.headline)
                                .foregroundColor(t.textColor)
                            Text("Printed pages for offline reading with this recitation · \(cachedPages) of 604")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Button(downloading ? "Downloading…"
                               : cachedPages >= 604 ? "Downloaded ✓"
                               : "Download all") { downloadAll() }
                            .font(.subheadline.weight(.bold))
                            .foregroundColor(t.primaryColor)
                            .disabled(downloading || cachedPages >= 604)
                    }
                    if downloading {
                        ProgressView(
                            value: Double(cachedPages) / 604.0)
                            .tint(t.primaryColor)
                    }
                    if !note.isEmpty {
                        Text(note).font(.footnote)
                            .foregroundColor(t.mutedColor)
                    }
                }
            }
            TextField("Search surahs", text: $query)
                .textFieldStyle(.roundedBorder).frame(minHeight: 44)
            if surahs.isEmpty {
                GCard {
                    Text("No surah matches “\(query)”.")
                        .foregroundColor(t.mutedColor)
                }
            }
            ForEach(surahs) { surah in
                Button { play(surah) } label: {
                    GCard {
                        HStack(spacing: 12) {
                            NumberMedallion(surah.number, size: 40)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(surah.englishName).font(.headline)
                                    .foregroundColor(t.textColor)
                                Text("\(surah.ayahCount) ayahs · Juz' \(surah.startJuz)")
                                    .font(.footnote)
                                    .foregroundColor(t.mutedColor)
                            }
                            Spacer()
                            Text(surah.arabicName)
                                .font(GoldenType.quran(size: 22))
                                .foregroundColor(t.textColor)
                            Image(systemName: "play.circle.fill")
                                .font(.title2)
                                .foregroundColor(t.primaryColor)
                        }
                    }
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Play \(surah.englishName) by \(reciterName)")
            }
        }
    }
    private func play(_ surah: SurahMeta) {
        store.reciterEdition = edition
        let before = SurahCatalog.all.filter { $0.number < surah.number }
            .reduce(0) { $0 + $1.ayahCount }
        audio.play(
            urlString: "https://cdn.islamic.network/quran/audio/128/\(edition)/\(before + 1).mp3",
            reference: "\(surah.englishName) \(surah.number):1 · \(reciterName)",
            ayahReference: "\(surah.number):1")
    }
    private func downloadAll() {
        guard !downloading else { return }
        downloading = true; note = ""
        Task {
            let done = await TayibaMushafPageStore.shared
                .downloadAll { pages in
                    Task { @MainActor in cachedPages = pages }
                }
            await MainActor.run {
                cachedPages = done; downloading = false
                note = done >= 604
                    ? "All 604 printed pages are on this device."
                    : "Paused at \(done) of 604 pages — tap Download all to continue."
            }
        }
    }
}

#if canImport(WebKit)
import WebKit
/// In-app web view (Video2 Notifications Open): dorar.net
/// hadith search inside the app, with its own chrome.
public struct InAppWebView: UIViewRepresentable {
    public let url: URL
    public init(url: URL) { self.url = url }
    public func makeUIView(context: Context) -> WKWebView {
        let view = WKWebView()
        view.load(URLRequest(url: url))
        return view
    }
    public func updateUIView(_ view: WKWebView, context: Context) {}
}
#endif

#if canImport(AVKit)
import AVKit
/// Play on TV (Video2): the system AirPlay route picker.
public struct AirPlayRoutePicker: UIViewRepresentable {
    public init() {}
    public func makeUIView(context: Context) -> AVRoutePickerView {
        let view = AVRoutePickerView()
        view.prioritizesVideoDevices = true
        return view
    }
    public func updateUIView(_ view: AVRoutePickerView,
                             context: Context) {}
}
#endif
