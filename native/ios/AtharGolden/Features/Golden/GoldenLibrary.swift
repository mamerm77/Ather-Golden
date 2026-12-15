import SwiftUI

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
                Text(hadith.source).font(.caption.weight(.semibold))
                    .foregroundColor(t.goldTextColor)
                HStack(spacing: 10) {
                    ShareLink(item: "\(hadith.arabic)\n\(hadith.translation)\n— \(hadith.source)") {
                        Label("Share", systemImage: "square.and.arrow.up")
                            .font(.subheadline.weight(.bold))
                            .foregroundColor(t.primaryColor)
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .overlay(Capsule().stroke(t.primaryColor.opacity(0.45), lineWidth: 1))
                            .clipShape(Capsule())
                    }
                    NavigationLink { GoldenHadithDetailView(hadith: hadith) } label: {
                        Text("Open").font(.subheadline.weight(.bold))
                            .foregroundColor(t.onPrimaryColor)
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .background(t.primaryColor).clipShape(Capsule())
                    }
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
            if audio.isPlaying || !audio.currentReference.isEmpty { miniPlayer }
            GoldenSearchField(query: $query,
                              placeholder: "Search reciters or sections…")
            if !query.trimmingCharacters(in: .whitespaces).isEmpty {
                searchResults
            } else {
                mediaLibrary
                playlists
                categoryChips
                reciterList
            }
            Text("Sample reciter catalogue — the licensed library replaces it before release; counts are never inflated.")
                .font(.caption).foregroundColor(t.mutedColor)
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
    private var categories: [(icon: String, title: String, count: String, note: String)] {
        [
            ("book.closed", "Quran prints",
             "\(ContentData.mushafEditions.filter(\.isLicensedForProduction).count) of \(ContentData.mushafEditions.count)",
             "Licensed prints ready; others in preparation"),
            ("text.book.closed", "Tafsir", "\(ContentData.tafsirSample.count)",
             "Sample shelf until licensed library lands"),
            ("character.book.closed", "Translations",
             "\(ContentData.translationsSample.count)", "Reading translations"),
            ("scroll", "Hadith", "\(ContentData.hadithCollections.count)",
             "Collections catalogued, review pending"),
            ("clock.arrow.circlepath", "Causes of revelation", "—",
             "Asbab al-nuzul, in preparation"),
            ("textformat.abc", "Meanings", "—", "Word meanings, in preparation"),
            ("textformat", "Grammar", "—", "I'rab, in preparation"),
            ("puzzlepiece", "Morphology", "—", "Sarf, in preparation"),
            ("sparkles", "Balaghah", "—", "Rhetoric, in preparation"),
        ]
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
            categoryList
            TayibaToolsSection()
            atharExtras
        }
        .sheet(isPresented: $showAddCopy) { AddQuranCopySheet() }
    }

    private var myCopies: some View {
        VStack(alignment: .leading, spacing: 12) {
            GSectionTitle("My Quran Copies")
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())],
                      spacing: 14) {
                ForEach(ContentData.mushafEditions.filter(\.isLicensedForProduction)) { edition in
                    Button {
                        store.preferredEditionID = edition.id
                        store.quranCoverResetToken += 1
                        store.selectedTab = GoldenTab.quran.rawValue
                    } label: {
                        VStack(spacing: 8) {
                            ZStack(alignment: .topTrailing) {
                                OrnateQuranCover(title: edition.riwayah, compact: true)
                                    .frame(height: 168)
                                if store.preferredEditionID == edition.id {
                                    GBadge("Current").padding(8)
                                }
                            }
                            Text(edition.name).font(.subheadline.weight(.semibold))
                                .foregroundColor(t.textColor).lineLimit(2)
                                .multilineTextAlignment(.center)
                            Text(edition.script).font(.caption)
                                .foregroundColor(t.mutedColor).lineLimit(1)
                        }
                    }
                    .buttonStyle(.plain)
                }
                Button { showAddCopy = true } label: {
                    VStack(spacing: 8) {
                        ZStack {
                            RoundedRectangle(cornerRadius: 16)
                                .stroke(t.primaryColor.opacity(0.5),
                                        style: StrokeStyle(lineWidth: 1.5, dash: [6, 5]))
                            VStack(spacing: 8) {
                                Image(systemName: "plus.circle.fill")
                                    .font(.largeTitle).foregroundColor(t.primaryColor)
                                Text("Add new\nQuran Copy")
                                    .font(.subheadline.weight(.bold))
                                    .foregroundColor(t.primaryColor)
                                    .multilineTextAlignment(.center)
                            }
                        }
                        .frame(height: 168)
                        Text("More prints").font(.subheadline.weight(.semibold))
                            .foregroundColor(t.textColor)
                        Text("Warsh, Qaloon & more as licensed")
                            .font(.caption).foregroundColor(t.mutedColor).lineLimit(1)
                    }
                }
                .buttonStyle(.plain)
            }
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
        ContentData.tafsirSample.map { ($0, "تفسير", "#3E2A12") }
        + ContentData.translationsSample.prefix(4)
            .map { ($0.name, "ترجمة", "#23403A") }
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
            Text("Suggested shelf is a labelled sample until the "
                 + "licensed library is imported. Saving bookmarks a "
                 + "title to your list; it does not download the book.")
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
        case "Hadith": HadithView()
        case "Tafsir", "Translations": CataloguesView()
        default: LinguisticsView(surah: store.lastSurah)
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
