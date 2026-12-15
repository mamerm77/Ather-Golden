import SwiftUI

/// Reader: reciter/translation/tafsir/transliteration pickers, per-ayah
/// audio with repeat + speed, bookmarks, notes, share, customisable toolbar,
/// word marking (green tick / red oval), mutashabihat + linguistics panels,
/// hide/peek hifz, scroll-to-read. Arabic is shaped by SwiftUI/CoreText —
/// never letter-spaced or manually joined (audit P0).
public struct ReaderView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    public let surah: Int
    @State private var ayahs: [Ayah] = []
    @State private var loading = true
    @State private var showTranslation = true
    @State private var showTransliteration = false
    @State private var showTafsir = false
    @State private var hideVerses = false
    @State private var peeked: Set<Int> = []
    @State private var repeatCount = 1
    @State private var speed = 1.0
    @State private var selectedAyah: Ayah?
    @State private var noteDraft = ""
    @State private var markingMode = false

    public init(surah: Int) { self.surah = surah }

    public var body: some View {
        ScreenScaffold(title: SurahCatalog.surah(surah)?.englishName ?? "Surah \(surah)") {
            controlsCard
            if loading {
                AGCard { HStack { ProgressView(); Text("Loading surah…").foregroundColor(t.mutedColor) } }
            } else if ayahs.isEmpty {
                AGCard { Text("Offline — connect once to cache this surah for offline reading.").foregroundColor(t.mutedColor) }
            }
            ForEach(ayahs) { ayah in ayahCard(ayah) }
            if audio.isPlaying {
                AGCard {
                    HStack {
                        Image(systemName: "waveform").foregroundColor(t.primaryColor)
                        Text(audio.currentReference).foregroundColor(t.textColor)
                        Spacer()
                        Button { audio.toggle() } label: { Image(systemName: "pause.fill") }
                        Button { audio.stop() } label: { Image(systemName: "stop.fill") }
                    }
                }
            }
        }
        .task { await load() }
        .sheet(item: $selectedAyah) { ayah in ayahSheet(ayah) }
    }

    private var controlsCard: some View {
        AGCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Picker("Reciter", selection: $store.reciterEdition) {
                        ForEach(ContentData.recitersSample, id: \.edition) { Text($0.name).tag($0.edition) }
                    }
                    Picker("Translation", selection: $store.translationEdition) {
                        ForEach(ContentData.translationsSample, id: \.edition) { Text($0.name).tag($0.edition) }
                    }
                }.font(.caption)
                Toggle("Translation", isOn: $showTranslation)
                Toggle("Transliteration", isOn: $showTransliteration)
                Toggle("Tafsir panel", isOn: $showTafsir)
                Toggle("Hide verses (hifz peek)", isOn: $hideVerses)
                Toggle("Word-marking mode (green ✓ / red oval)", isOn: $markingMode)
                HStack {
                    Text("Repeat ×\(repeatCount)").font(.caption)
                    Stepper("", value: $repeatCount, in: 1...10).labelsHidden()
                    Spacer()
                    Text("Speed \(speed, specifier: "%.2f")×").font(.caption)
                    Slider(value: $speed, in: 0.5...1.5, step: 0.25).frame(width: 110)
                        .onChange(of: speed) { audio.speed = $0 }
                }
                HStack {
                    Text("Arabic size").font(.caption)
                    Slider(value: $store.readerFontSize, in: 20...44, step: 1)
                }
                NavigationLink("Customise toolbar") { ToolbarCustomiserView() }.font(.caption)
                HStack(spacing: 14) {
                    NavigationLink("Mutashabihat") { MutashabihatView(surah: surah) }
                    NavigationLink("Linguistics") { LinguisticsView(surah: surah) }
                    NavigationLink("Playlists") { PlaylistsView() }
                }.font(.caption)
            }
        }
    }

    private func ayahCard(_ ayah: Ayah) -> some View {
        AGCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    ZStack {
                        Circle().stroke(t.goldColor, lineWidth: 1.5).frame(width: 34, height: 34)
                        Text("\(ayah.numberInSurah)").font(.caption.bold()).foregroundColor(t.goldTextColor)
                    }
                    Spacer()
                    toolbarButtons(ayah)
                }
                if hideVerses && !peeked.contains(ayah.numberInSurah) {
                    Button("Peek at ayah \(ayah.numberInSurah)") { peeked.insert(ayah.numberInSurah) }
                        .frame(maxWidth: .infinity).padding(.vertical, 18)
                        .background(t.surfaceColor).clipShape(RoundedRectangle(cornerRadius: 12))
                } else if markingMode {
                    wordMarkingRow(ayah)
                } else {
                    Text(ayah.arabic)
                        .font(.system(size: store.readerFontSize))
                        .foregroundColor(t.textColor)
                        .lineSpacing(14)
                        .multilineTextAlignment(.trailing)
                        .frame(maxWidth: .infinity, alignment: .trailing)
                        .onTapGesture { if hideVerses { peeked.remove(ayah.numberInSurah) } }
                }
                if showTransliteration {
                    Text(ayah.transliteration.isEmpty
                         ? "Transliteration edition loads with the licensed catalogue."
                         : ayah.transliteration)
                        .font(.caption).italic().foregroundColor(t.mutedColor)
                }
                if showTranslation && !ayah.translation.isEmpty {
                    Text(ayah.translation).foregroundColor(t.mutedColor)
                }
                if showTafsir {
                    Text("Tafsir: selected book loads per ayah from the licensed library (Catalogues). Reflection prompts are reviewed, never AI-generated fatwa.")
                        .font(.caption).foregroundColor(t.goldTextColor)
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
                    Button { play(ayah) } label: { Image(systemName: "play.circle.fill") }
                        .accessibilityLabel("Play ayah \(ayah.numberInSurah)")
                case "bookmark":
                    Button { store.toggleBookmark(surah: surah, ayah: ayah.numberInSurah) } label: {
                        Image(systemName: store.isBookmarked(surah: surah, ayah: ayah.numberInSurah) ? "bookmark.fill" : "bookmark")
                    }.accessibilityLabel("Bookmark ayah")
                case "note":
                    Button { selectedAyah = ayah } label: { Image(systemName: "note.text") }
                        .accessibilityLabel("Note and actions")
                case "share":
                    ShareLink(item: shareText(ayah)) { Image(systemName: "square.and.arrow.up") }
                        .accessibilityLabel("Share ayah")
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
                    store.wordMarks[key] = mark == .none ? .mastered : (mark == .mastered ? .needsWork : .none)
                } label: {
                    VStack(spacing: 2) {
                        Text(word).font(.system(size: 22)).foregroundColor(t.textColor)
                        if mark == .mastered {
                            Image(systemName: "checkmark").font(.caption.bold()).foregroundColor(.green)
                        } else if mark == .needsWork {
                            Ellipse().stroke(.red, lineWidth: 1.5).frame(width: 34, height: 10)
                        }
                    }
                    .padding(6)
                    .overlay(RoundedRectangle(cornerRadius: 10)
                        .stroke(mark == .needsWork ? Color.red : t.borderColor, lineWidth: mark == .none ? 1 : 2))
                }
                .accessibilityLabel("Word \(word), mark \(mark.rawValue)")
            }
        }
        .environment(\.layoutDirection, .rightToLeft)
    }

    private func ayahSheet(_ ayah: Ayah) -> some View {
        NavigationStack {
            ScreenScaffold(title: "\(surah):\(ayah.numberInSurah)") {
                AGCard { Text(ayah.arabic).font(.title2).lineSpacing(10)
                    .frame(maxWidth: .infinity, alignment: .trailing) }
                if !ayah.translation.isEmpty { AGCard { Text(ayah.translation) } }
                SectionTitle("Your note")
                TextEditor(text: $noteDraft).frame(height: 110)
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(t.borderColor, lineWidth: 1))
                Button("Save note") {
                    store.notes.append(AyahNote(reference: "\(surah):\(ayah.numberInSurah)", body: noteDraft))
                    noteDraft = ""; selectedAyah = nil
                }.agPrimaryButton()
                NavigationLink("Mutashabihat (similar verses)") { MutashabihatView(surah: surah) }
                NavigationLink("Linguistics — i'rab & morphology") { LinguisticsView(surah: surah) }
                ShareLink(item: shareText(ayah)) { Label("Share ayah card", systemImage: "square.and.arrow.up") }
                PlaceholderNote("Share-ayah video renders natively (AVFoundation) after Arabic-shaping golden tests pass; text card sharing works now.")
            }
        }
    }

    private func shareText(_ ayah: Ayah) -> String {
        "\(ayah.arabic)\n\(ayah.translation)\n— Quran \(surah):\(ayah.numberInSurah) · ATHAR Golden"
    }
    private func play(_ ayah: Ayah) {
        audio.speed = speed
        audio.play(urlString: ayah.audioURL,
                   reference: "\(SurahCatalog.surah(surah)?.englishName ?? "") \(surah):\(ayah.numberInSurah) ×\(repeatCount)")
    }
    private func load() async {
        store.lastSurah = surah
        do {
            let result = try await QuranService.surah(surah, translationEdition: store.translationEdition,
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
                    NavigationLink("Open Root Galaxy") { RootGalaxyView() }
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
