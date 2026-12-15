import SwiftUI

/// Unified reader (blueprint §4.3): one reader, many modes — Mushaf /
/// Flowing / Memorise — preserving the exact ayah across modes and
/// editions. Cream scripture field inside a full gold frame (L1 sacred),
/// shallow arch surah heading, labelled toolbar, opaque ayah panel sheet.
/// Arabic is shaped by CoreText as one string — never letter-spaced or
/// manually joined (audit P0). Fullscreen exit is always visible; there
/// is no Mushaf trap.
public struct ReaderView: View {
    public enum Mode: String, CaseIterable, Identifiable {
        case mushaf = "Mushaf", flowing = "Flowing", memorise = "Memorise"
        public var id: String { rawValue }
    }

    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let surah: Int
    @State private var ayahs: [Ayah] = []
    @State private var loading = true
    @State private var mode: Mode = .flowing
    @State private var showTranslation = true
    @State private var showTransliteration = false
    @State private var peeked: Set<Int> = []
    @State private var repeatCount = 1
    @State private var speed = 1.0
    @State private var selectedAyah: Ayah?
    @State private var noteDraft = ""
    @State private var markingMode = false
    @State private var showSettings = false
    @State private var fullscreen = false

    public init(surah: Int) { self.surah = surah }

    private var meta: SurahMeta? { SurahCatalog.surah(surah) }

    public var body: some View {
        ScreenScaffold(title: meta?.englishName ?? "Surah \(surah)", scripture: true) {
            surahHeading
            modeSwitch
            if loading {
                AGCard { HStack { ProgressView(); Text("Loading surah…").foregroundColor(t.mutedColor) } }
            } else if ayahs.isEmpty {
                VStack(spacing: 8) {
                    CompletionArch()
                    Text("Offline — connect once to cache this surah for offline reading.")
                        .foregroundColor(t.mutedColor).multilineTextAlignment(.center)
                }
            } else {
                page
            }
            if audio.isPlaying { miniPlayer }
        }
        .toolbar { readerToolbar }
        .navigationBarHidden(fullscreen)
        .overlay(alignment: .topTrailing) {
            if fullscreen {
                Button { fullscreen = false } label: {
                    Label("Exit fullscreen", systemImage: "xmark.circle.fill")
                        .font(.headline).padding(10)
                        .background(t.sheetColor).clipShape(Capsule())
                }
                .padding()
            }
        }
        .task { await load() }
        .sheet(item: $selectedAyah) { ayah in ayahPanel(ayah) }
        .sheet(isPresented: $showSettings) { readerSettings }
    }

    // MARK: Heading & chrome

    /// Shallow arch band (arch place 2): shaped Arabic surah name first,
    /// transliteration and facts below. L1 sacred ornament.
    private var surahHeading: some View {
        VStack(spacing: 6) {
            Text(meta?.arabicName ?? "")
                .font(GoldenType.surahNameArabic).foregroundColor(t.onPrimaryColor)
                .padding(.top, 20)
            Text("\(meta?.englishName ?? "") · Surah \(surah) · \(meta?.ayahCount ?? 0) ayahs · \(meta?.revelation ?? "")")
                .font(GoldenType.caption).foregroundColor(t.goldColor)
                .padding(.bottom, 14)
        }
        .frame(maxWidth: .infinity)
        .background(t.frameGradient)
        .clipShape(ArchBandShape())
        .overlay(ArchBandShape().stroke(t.goldColor.opacity(0.7), lineWidth: 1))
    }

    private var modeSwitch: some View {
        Picker("Reader mode", selection: $mode) {
            ForEach(Mode.allCases) { Text($0.rawValue).tag($0) }
        }
        .pickerStyle(.segmented)
        .accessibilityLabel("Reader mode: Mushaf, Flowing or Memorise. Your ayah is kept.")
    }

    /// Labelled toolbar (blueprint §2.7): Contents, Audio, Bookmark,
    /// Settings, Fullscreen. Exit is the standard back + fullscreen close.
    @ToolbarContentBuilder private var readerToolbar: some ToolbarContent {
        ToolbarItemGroup(placement: .navigationBarTrailing) {
            NavigationLink { SurahIndexView() } label: {
                Label("Contents", systemImage: "list.bullet")
            }
            Button { playSurah() } label: {
                Label("Audio", systemImage: "play.circle")
            }
            Button { showSettings = true } label: {
                Label("Reader settings", systemImage: "textformat.size")
            }
            Button { fullscreen = true } label: {
                Label("Fullscreen", systemImage: "arrow.up.left.and.arrow.down.right")
            }
        }
    }

    private var miniPlayer: some View {
        AGCard {
            HStack {
                Image(systemName: "waveform").foregroundColor(t.primaryColor)
                Text(audio.currentReference).foregroundColor(t.textColor)
                    .lineLimit(1)
                Spacer()
                Button { audio.toggle() } label: {
                    Image(systemName: "pause.fill")
                }.accessibilityLabel("Pause")
                Button { audio.stop() } label: {
                    Image(systemName: "stop.fill")
                }.accessibilityLabel("Stop")
            }
        }
    }

    // MARK: Page (cream field, full gold frame in Mushaf mode)

    @ViewBuilder private var page: some View {
        switch mode {
        case .mushaf:
            ScriptureCard(frame: .full) {
                VStack(alignment: .leading, spacing: 18) {
                    if surah != 9 {
                        ArabicText("بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم",
                                   font: GoldenType.quran(size: 26), alignment: .center)
                    }
                    ForEach(ayahs) { ayah in mushafAyah(ayah) }
                }
            }
        case .flowing, .memorise:
            ForEach(ayahs) { ayah in ayahCard(ayah) }
        }
    }

    private func mushafAyah(_ ayah: Ayah) -> some View {
        HStack(alignment: .top, spacing: 12) {
            NumberMedallion(ayah.numberInSurah, size: 36)
            ArabicText(ayah.arabic, font: GoldenType.quran(size: store.readerFontSize))
        }
        .contentShape(Rectangle())
        .onTapGesture { selectedAyah = ayah }
        .accessibilityLabel("Ayah \(ayah.numberInSurah). Tap for meaning and study.")
    }

    private func ayahCard(_ ayah: Ayah) -> some View {
        ScriptureCard(frame: .half) {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    NumberMedallion(ayah.numberInSurah, size: 36)
                    Text("\(surah):\(ayah.numberInSurah)")
                        .font(GoldenType.caption).foregroundColor(t.mutedColor)
                    Spacer()
                    toolbarButtons(ayah)
                }
                if mode == .memorise && !peeked.contains(ayah.numberInSurah) {
                    Button("Peek at ayah \(ayah.numberInSurah)") {
                        peeked.insert(ayah.numberInSurah)
                    }
                    .frame(maxWidth: .infinity, minHeight: 64)
                    .background(t.surfaceColor)
                    .clipShape(RoundedRectangle(cornerRadius: GoldenRadius.input))
                } else if markingMode {
                    wordMarkingRow(ayah)
                } else {
                    ArabicText(ayah.arabic,
                               font: GoldenType.quran(size: store.readerFontSize))
                        .onTapGesture {
                            if mode == .memorise { peeked.remove(ayah.numberInSurah) }
                            else { selectedAyah = ayah }
                        }
                }
                if showTransliteration && !ayah.transliteration.isEmpty {
                    Text(ayah.transliteration)
                        .font(GoldenType.secondary).italic().foregroundColor(t.mutedColor)
                }
                if showTranslation && !ayah.translation.isEmpty {
                    Text(ayah.translation).foregroundColor(t.mushafTextColor)
                }
            }
        }
    }

    /// Customisable toolbar: order/visibility persisted in AppStore.
    private func toolbarButtons(_ ayah: Ayah) -> some View {
        HStack(spacing: 16) {
            ForEach(store.toolbarTools, id: \.self) { tool in
                switch tool {
                case "play":
                    Button { play(ayah) } label: { Image(systemName: "play.circle") }
                        .accessibilityLabel("Play ayah \(ayah.numberInSurah)")
                case "bookmark":
                    Button { store.toggleBookmark(surah: surah, ayah: ayah.numberInSurah) } label: {
                        Image(systemName: store.isBookmarked(surah: surah, ayah: ayah.numberInSurah)
                              ? "bookmark.fill" : "bookmark")
                    }.accessibilityLabel("Bookmark ayah")
                case "note":
                    Button { selectedAyah = ayah } label: { Image(systemName: "note.text") }
                        .accessibilityLabel("Ayah panel: meaning, study, note")
                case "share":
                    ShareLink(item: shareText(ayah)) {
                        Image(systemName: "square.and.arrow.up")
                    }.accessibilityLabel("Share ayah")
                case "mark":
                    Button { markingMode.toggle() } label: { Image(systemName: "pencil.circle") }
                        .accessibilityLabel("Toggle word marking")
                default:
                    EmptyView()
                }
            }
        }.foregroundColor(t.primaryColor)
    }

    private func wordMarkingRow(_ ayah: Ayah) -> some View {
        // RTL word flow: tap cycles none → mastered (green ✓) → needs work (red oval).
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 74), spacing: 8)], spacing: 8) {
            ForEach(Array(ayah.words.enumerated()), id: \.offset) { idx, word in
                let key = "\(surah):\(ayah.numberInSurah):\(idx)"
                let mark = store.wordMarks[key] ?? .none
                Button {
                    store.wordMarks[key] = mark == .none ? .mastered
                        : (mark == .mastered ? .needsWork : .none)
                } label: {
                    VStack(spacing: 2) {
                        Text(word).font(GoldenType.quran(size: 24)).foregroundColor(t.mushafTextColor)
                        if mark == .mastered {
                            Image(systemName: "checkmark")
                                .font(.caption.bold()).foregroundColor(.green)
                        } else if mark == .needsWork {
                            Ellipse().stroke(.red, lineWidth: 1.5)
                                .frame(width: 34, height: 10)
                        }
                    }
                    .padding(6)
                    .overlay(RoundedRectangle(cornerRadius: 10)
                        .stroke(mark == .needsWork ? Color.red : t.mushafBorderColor,
                                lineWidth: mark == .none ? 1 : 2))
                }
                .accessibilityLabel("Word \(word), mark \(mark.rawValue)")
            }
        }
        .environment(\.layoutDirection, .rightToLeft)
    }

    // MARK: Ayah panel (opaque sheet, §4.3 step 6) & study doors

    private func ayahPanel(_ ayah: Ayah) -> some View {
        NavigationStack {
            ScreenScaffold(title: "\(meta?.englishName ?? "Surah") \(surah):\(ayah.numberInSurah)",
                           scripture: true) {
                ScriptureCard(frame: .half) {
                    VStack(alignment: .leading, spacing: 12) {
                        ArabicText(ayah.arabic,
                                   font: GoldenType.quran(size: 28))
                        if !ayah.translation.isEmpty {
                            Text(ayah.translation).foregroundColor(t.mushafTextColor)
                        }
                        SourceNote("Translation: \(store.translationEdition) · tap Study for sourced tafseer with review badges.")
                    }
                }
                HStack(spacing: 12) {
                    Button {
                        store.toggleBookmark(surah: surah, ayah: ayah.numberInSurah)
                    } label: {
                        Label(store.isBookmarked(surah: surah, ayah: ayah.numberInSurah)
                              ? "Bookmarked" : "Bookmark", systemImage: "bookmark")
                    }.agSecondaryButton()
                    ShareLink(item: shareText(ayah)) {
                        Label("Share", systemImage: "square.and.arrow.up")
                    }.agSecondaryButton()
                }
                GroupTitle("Study")
                NavigationLink { MutashabihatView(surah: surah) } label: {
                    GroupedRow(icon: "arrow.left.arrow.right",
                               title: "Mutashabihat",
                               subtitle: "Similar verses, side by side")
                }.buttonStyle(.plain)
                NavigationLink { LinguisticsView(surah: surah) } label: {
                    GroupedRow(icon: "text.word.spacing",
                               title: "Word by word & linguistics",
                               subtitle: "Root, form and grammar")
                }.buttonStyle(.plain)
                NavigationLink { CataloguesView() } label: {
                    GroupedRow(icon: "text.book.closed",
                               title: "Tafseer books",
                               subtitle: "Choose the book shown per ayah")
                }.buttonStyle(.plain)
                GroupTitle("Your note")
                TextEditor(text: $noteDraft).frame(height: 110)
                    .overlay(RoundedRectangle(cornerRadius: GoldenRadius.input)
                        .stroke(t.borderColor, lineWidth: 1))
                Button("Save note") {
                    store.notes.append(AyahNote(
                        reference: "\(surah):\(ayah.numberInSurah)", body: noteDraft))
                    noteDraft = ""; selectedAyah = nil
                }.agPrimaryButton()
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Done") { selectedAyah = nil }
                }
            }
        }
    }

    // MARK: Reader settings sheet (controls live here, not over the text)

    private var readerSettings: some View {
        NavigationStack {
            ScreenScaffold(title: "Reader settings") {
                GroupTitle("Edition")
                Picker("Mushaf edition", selection: $store.preferredEditionID) {
                    ForEach(ContentData.mushafEditions.filter(\.isLicensedForProduction)) {
                        Text($0.name).tag($0.id)
                    }
                }.pickerStyle(.menu)
                GroupTitle("Text")
                Toggle("Translation", isOn: $showTranslation)
                Toggle("Transliteration", isOn: $showTransliteration)
                Toggle("Word-marking mode (green ✓ / red oval)", isOn: $markingMode)
                HStack {
                    Text("Arabic size").font(GoldenType.secondary)
                    Slider(value: $store.readerFontSize, in: 22...40, step: 1)
                    Text("\(Int(store.readerFontSize))").monospacedDigit()
                }
                GroupTitle("Audio")
                Picker("Reciter", selection: $store.reciterEdition) {
                    ForEach(ContentData.recitersSample, id: \.edition) {
                        Text($0.name).tag($0.edition)
                    }
                }.pickerStyle(.menu)
                Picker("Translation edition", selection: $store.translationEdition) {
                    ForEach(ContentData.translationsSample, id: \.edition) {
                        Text($0.name).tag($0.edition)
                    }
                }.pickerStyle(.menu)
                Stepper("Repeat ×\(repeatCount)", value: $repeatCount, in: 1...10)
                HStack {
                    Text("Speed \(speed, specifier: "%.2f")×").font(GoldenType.secondary)
                    Slider(value: $speed, in: 0.5...1.5, step: 0.25)
                        .onChange(of: speed) { audio.speed = $0 }
                }
                NavigationLink { ToolbarCustomiserView() } label: {
                    GroupedRow(icon: "slider.horizontal.3",
                               title: "Customise toolbar",
                               subtitle: "Order and visibility persist")
                }.buttonStyle(.plain)
                NavigationLink { PlaylistsView() } label: {
                    GroupedRow(icon: "music.note.list", title: "Playlists",
                               subtitle: "Repeat ranges and offline audio")
                }.buttonStyle(.plain)
            }
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { showSettings = false }
                }
            }
        }
    }

    // MARK: Actions

    private func shareText(_ ayah: Ayah) -> String {
        // Share cards hide counts by default (blueprint §6); text + source only.
        "\(ayah.arabic)\n\(ayah.translation)\n— Quran \(surah):\(ayah.numberInSurah) · Quran Tayiba"
    }
    private func play(_ ayah: Ayah) {
        audio.speed = speed
        audio.play(urlString: ayah.audioURL,
                   reference: "\(meta?.englishName ?? "") \(surah):\(ayah.numberInSurah) ×\(repeatCount)")
    }
    private func playSurah() {
        if let first = ayahs.first { play(first) }
    }
    private func load() async {
        store.lastSurah = surah
        do {
            let result = try await QuranService.surah(
                surah, translationEdition: store.translationEdition,
                reciterEdition: store.reciterEdition)
            await MainActor.run { ayahs = result; loading = false }
        } catch {
            await MainActor.run { loading = false }
        }
    }
}

public struct ToolbarCustomiserView: View {
    @EnvironmentObject private var store: AppStore
    private let allTools = ["play", "bookmark", "note", "share", "mark"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Customise toolbar") {
            ForEach(allTools, id: \.self) { tool in
                Toggle(tool.capitalized, isOn: Binding(
                    get: { store.toolbarTools.contains(tool) },
                    set: { on in
                        if on { if !store.toolbarTools.contains(tool) { store.toolbarTools.append(tool) } }
                        else { store.toolbarTools.removeAll { $0 == tool } }
                    }))
            }
            PlaceholderNote("Toolbar order follows your toggle order and persists. Touch Cloth / large-target mode is in Settings → Accessibility.")
        }
    }
}

public struct MutashabihatView: View {
    @Environment(\.agTokens) private var t
    public let surah: Int
    public init(surah: Int) { self.surah = surah }
    public var body: some View {
        ScreenScaffold(title: "Mutashabihat") {
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Similar verses drill").font(.headline).foregroundColor(t.textColor)
                    Text("Verses in surah \(surah) that resemble verses elsewhere — the classic hifz confusion points — grouped for side-by-side comparison and drills.")
                        .foregroundColor(t.mutedColor)
                }
            }
            PlaceholderNote("Mutashabihat dataset ships from a verified, sourced collection with scholarly review; no generated similarity claims.")
        }
    }
}

public struct LinguisticsView: View {
    @Environment(\.agTokens) private var t
    public let surah: Int
    public init(surah: Int) { self.surah = surah }
    public var body: some View {
        ScreenScaffold(title: "Linguistics") {
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Word by word · i'rab · morphology · root").font(.headline).foregroundColor(t.textColor)
                    Text("Tap any word in marking mode to see its root, form and grammatical role here. Root Galaxy visualises the same root network.")
                        .foregroundColor(t.mutedColor)
                }
            }
            PlaceholderNote("Morphology/i'rab dataset licence required (Golden Quran pattern); panel UI is ready and labelled.")
        }
    }
}

public struct VisualQuranView: View {
    @Environment(\.agTokens) private var t
    private let themes = ["Mercy", "Patience", "Gratitude", "Family", "Charity", "Afterlife", "Prophets", "Nature signs"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Visual Quran") {
            TileGrid {
                ForEach(themes, id: \.self) { theme in
                    NavigationLink { QuranSearchView() } label: {
                        HubTile(icon: "sparkles", title: theme, subtitle: "Topic colour-coded ayahs")
                    }
                }
            }
            PlaceholderNote("Topic colour-coding is opt-in, sourced and reviewer-confirmed; original artwork only, no copied illustrations.")
        }
    }
}

public struct PlaylistsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var newName = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Playlists") {
            ForEach(store.playlists) { playlist in
                AGCard {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(playlist.name).font(.headline).foregroundColor(t.textColor)
                        Text(playlist.references.joined(separator: " · ")).font(.caption).foregroundColor(t.mutedColor)
                        Text("Repeat ×\(playlist.repeatCount) · \(playlist.speed, specifier: "%.2f")× · offline download per reciter")
                            .font(.caption2).foregroundColor(t.mutedColor)
                    }
                }
            }
            HStack {
                TextField("New playlist name", text: $newName).textFieldStyle(.roundedBorder)
                Button("Add") {
                    guard !newName.isEmpty else { return }
                    store.playlists.append(Playlist(name: newName)); newName = ""
                }.buttonStyle(.borderedProminent)
            }
            PlaceholderNote("Surah audio offline packs download per reciter with storage management; background audio is enabled in Info.plist.")
        }
    }
}
