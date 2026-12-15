import SwiftUI

/// Quran tab (rightmost), as recorded: the current copy's ornate
/// navy/gold cover with a "Current" badge, a brown "Continue
/// reading" pill, "Start Al-Fatihah", and "Add new Quran Copy".
/// Tapping the cover / Continue opens the cream Mushaf page.
public struct GoldenQuranHomeView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var showAddCopy = false
    public init() {}

    private var lastMeta: SurahMeta? { SurahCatalog.surah(store.lastSurah) }
    private var edition: MushafEdition {
        ContentData.mushafEditions.first { $0.id == store.preferredEditionID }
            ?? ContentData.mushafEditions[3]
    }

    public var body: some View {
        GScreen("Quran", subtitle: edition.name) {
            ZStack(alignment: .topTrailing) {
                NavigationLink { GoldenMushafView(surah: store.lastSurah) } label: {
                    OrnateQuranCover()
                        .frame(height: 430)
                        .frame(maxWidth: .infinity)
                }
                .accessibilityLabel("Open current Quran copy, continue at \(lastMeta?.englishName ?? "Al-Faatiha")")
                GBadge("Current").padding(14)
            }

            if let meta = lastMeta {
                GCard {
                    HStack(spacing: 12) {
                        NumberMedallion(meta.number, size: 44)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Last read · \(meta.englishName)")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("\(meta.arabicName) · Juz' \(meta.startJuz) · page \(meta.startPage)")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Text("\(Int(store.wirdProgress * 100))%")
                            .font(.headline).foregroundColor(t.primaryColor)
                            .monospacedDigit()
                    }
                    // Real wird progress (audit fix): computed from the
                    // last-read surah, never a hard-coded fraction.
                    GoldProgressRule(progress: store.wirdProgress)
                        .padding(.top, 10)
                }
            }

            NavigationLink { GoldenMushafView(surah: store.lastSurah) } label: {
                HStack(spacing: 8) {
                    Image(systemName: "book.pages")
                    Text("Continue reading").font(.system(size: 16, weight: .bold))
                }
                .foregroundColor(t.onPrimaryColor)
                .frame(maxWidth: .infinity, minHeight: 54)
                .background(t.primaryColor).clipShape(Capsule())
                .shadow(color: t.primaryColor.opacity(0.35), radius: 10, y: 4)
            }

            NavigationLink { GoldenMushafView(surah: 1) } label: {
                HStack(spacing: 8) {
                    Image(systemName: "play.circle")
                    Text("Start Al-Fatihah").font(.system(size: 16, weight: .semibold))
                }
                .foregroundColor(t.primaryColor)
                .frame(maxWidth: .infinity, minHeight: 54)
                .background(t.cardColor)
                .overlay(Capsule().stroke(t.primaryColor.opacity(0.45), lineWidth: 1))
                .clipShape(Capsule())
            }

            Button { showAddCopy = true } label: {
                GCard {
                    HStack(spacing: 12) {
                        Image(systemName: "plus.circle.fill")
                            .font(.title2).foregroundColor(t.primaryColor)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Add new Quran Copy")
                                .font(.headline).foregroundColor(t.textColor)
                            Text("Madani, tajweed, large print, night and more prints")
                                .font(.footnote).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.footnote.weight(.semibold)).foregroundColor(t.mutedColor)
                    }
                }
            }
            .buttonStyle(.plain)

            // ATHAR depth stays one tap away without breaking the flow.
            GCard {
                VStack(spacing: 2) {
                    NavigationLink { SurahIndexView() } label: {
                        GRow(icon: "list.bullet", title: "Surah index",
                             subtitle: "All 114 surahs, Arabic first")
                    }
                    Divider()
                    NavigationLink { BookmarksView() } label: {
                        GRow(icon: "bookmark", title: "Bookmarks & notes",
                             value: "\(store.bookmarks.count)")
                    }
                    Divider()
                    NavigationLink { QuranHubView() } label: {
                        GRow(icon: "sparkles", title: "More Quran tools",
                             subtitle: "Hifz, word study, catalogues, search")
                    }
                }
            }
        }
        .sheet(isPresented: $showAddCopy) { AddQuranCopySheet() }
    }
}

/// "Add new Quran Copy": choose a print; unlicensed riwayah prints
/// stay honestly labelled and absent from production reading
/// (audit/licensing rule retained — never substitute Hafs text).
public struct AddQuranCopySheet: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public init() {}
    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Choose a print to add to My Quran Copies. Your place is saved per copy.")
                        .font(.subheadline).foregroundColor(t.mutedColor)
                    ForEach(ContentData.mushafEditions) { edition in
                        Button {
                            guard edition.isLicensedForProduction else { return }
                            store.preferredEditionID = edition.id
                            dismiss()
                        } label: {
                            GCard {
                                HStack(spacing: 14) {
                                    OrnateQuranCover(title: edition.riwayah, compact: true)
                                        .frame(width: 58, height: 78)
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(edition.name).font(.headline)
                                            .foregroundColor(t.textColor)
                                        Text("\(edition.script) · \(edition.kind)")
                                            .font(.footnote).foregroundColor(t.mutedColor)
                                        if store.preferredEditionID == edition.id {
                                            GBadge("Current")
                                        } else if !edition.isLicensedForProduction {
                                            Text("Licensed edition in preparation")
                                                .font(.caption.weight(.semibold))
                                                .foregroundColor(t.goldTextColor)
                                        }
                                    }
                                    Spacer()
                                    if edition.isLicensedForProduction {
                                        Image(systemName: "plus.circle")
                                            .foregroundColor(t.primaryColor)
                                    }
                                }
                            }
                        }
                        .buttonStyle(.plain)
                        .disabled(!edition.isLicensedForProduction)
                        .opacity(edition.isLicensedForProduction ? 1 : 0.65)
                    }
                }
                .padding(16)
                .padding(.bottom, 32)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Add new Quran Copy")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }
}

/// The Mushaf page, as recorded: cream page, top pills (bookmark ·
/// Juz' · grid · surah name), ornate surah header band, swipe to
/// turn pages, bottom pill with page / hizb. Tap the page to hide
/// chrome. Text is the live Uthmani layer; licensed page images
/// replace the flowing text when their licence lands (labelled in
/// Books, never silently substituted).
public struct GoldenMushafView: View {
    @EnvironmentObject private var store: AppStore
    @EnvironmentObject private var audio: AudioPlayer
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let startSurah: Int
    @State private var page: Int
    @State private var ayahs: [Ayah] = []
    @State private var loading = true
    @State private var loadFailed = false
    @State private var chrome = true
    @State private var showIndex = false
    @State private var showTranslation = false
    @AppStorage("ag.golden.tajweed") private var tajweed = false
    @AppStorage("ag.golden.topicMarkers") private var topicMarkers = true

    public init(surah: Int) {
        startSurah = surah
        _page = State(initialValue: SurahCatalog.surah(surah)?.startPage ?? 1)
    }

    private var surahNumber: Int {
        SurahCatalog.all.last { $0.startPage <= page }?.number ?? 1
    }
    private var meta: SurahMeta? { SurahCatalog.surah(surahNumber) }
    private var juz: Int { min(30, (page - 1) / 20 + 1) }
    private var hizb: Int { min(60, (page - 1) / 10 + 1) }
    private var bookmarked: Bool { store.isBookmarked(surah: surahNumber, ayah: 1) }

    public var body: some View {
        ZStack {
            t.mushafPageColor.ignoresSafeArea()
            VStack(spacing: 12) {
                if chrome { topPills }
                pageBody
                if chrome { bottomPill }
            }
            .padding(.horizontal, 16)
            .padding(.top, 8)
            .padding(.bottom, GoldenSpec.tabBarClearance)
        }
        .navigationBarHidden(true)
        .gesture(pageSwipe)
        .task(id: surahNumber) { await load() }
        .onAppear { store.lastSurah = surahNumber }
        .sheet(isPresented: $showIndex) {
            SurahGridSheet { picked in
                page = picked.startPage
                store.lastSurah = picked.number
                showIndex = false
            }
        }
    }

    // MARK: Chrome pills (recording order: bookmark, Juz', grid, name)

    private var topPills: some View {
        HStack(spacing: 8) {
            Button { dismiss() } label: {
                pillIcon("chevron.left")
            }
            .accessibilityLabel("Back")
            Button { store.toggleBookmark(surah: surahNumber, ayah: 1,
                                           editionID: store.preferredEditionID) } label: {
                pillIcon(bookmarked ? "bookmark.fill" : "bookmark")
            }
            .accessibilityLabel(bookmarked ? "Remove bookmark" : "Bookmark this page")
            pillText("Juz' \(juz)")
            Button { showIndex = true } label: { pillIcon("square.grid.3x3") }
                .accessibilityLabel("Surah index")
            Spacer()
            Button { showIndex = true } label: {
                HStack(spacing: 6) {
                    Text(meta?.arabicName ?? "")
                        .font(.system(size: 16, weight: .semibold))
                    Text(meta?.englishName ?? "")
                        .font(.footnote.weight(.semibold))
                }
                .foregroundColor(t.textColor)
                .padding(.horizontal, 14).frame(height: 40)
                .background(t.cardColor).clipShape(Capsule())
                .shadow(color: .black.opacity(0.08), radius: 6, y: 2)
            }
            .accessibilityLabel("Choose surah")
        }
    }

    private func pillIcon(_ name: String) -> some View {
        Image(systemName: name)
            .font(.system(size: 15, weight: .semibold))
            .foregroundColor(t.primaryColor)
            .frame(width: 40, height: 40)
            .background(t.cardColor).clipShape(Capsule())
            .shadow(color: .black.opacity(0.08), radius: 6, y: 2)
    }
    private func pillText(_ text: String) -> some View {
        Text(text).font(.footnote.weight(.bold)).foregroundColor(t.primaryColor)
            .padding(.horizontal, 12).frame(height: 40)
            .background(t.cardColor).clipShape(Capsule())
            .shadow(color: .black.opacity(0.08), radius: 6, y: 2)
    }

    private var bottomPill: some View {
        HStack(spacing: 14) {
            Button { turnPage(-1) } label: {
                Image(systemName: "chevron.left").font(.headline)
            }
            .disabled(page <= 1)
            .accessibilityLabel("Previous page")
            VStack(spacing: 1) {
                Text("Page \(page)").font(.subheadline.weight(.bold))
                    .foregroundColor(t.textColor).monospacedDigit()
                Text("Hizb \(hizb) · Juz' \(juz)").font(.caption)
                    .foregroundColor(t.mutedColor)
            }
            Button { turnPage(1) } label: {
                Image(systemName: "chevron.right").font(.headline)
            }
            .disabled(page >= 604)
            .accessibilityLabel("Next page")
            Rectangle().fill(t.borderColor).frame(width: 1, height: 24)
            Button { showTranslation.toggle() } label: {
                Image(systemName: showTranslation ? "text.book.closed.fill" : "text.book.closed")
            }
            .accessibilityLabel("Toggle translation")
            Button { playSurah() } label: {
                Image(systemName: audio.isPlaying ? "pause.fill" : "play.fill")
            }
            .accessibilityLabel(audio.isPlaying ? "Pause recitation" : "Play recitation")
            NavigationLink { ReaderView(surah: surahNumber) } label: {
                Image(systemName: "ellipsis.circle")
            }
            .accessibilityLabel("Reader tools: flowing, memorise, notes")
        }
        .foregroundColor(t.primaryColor)
        .padding(.horizontal, 18).frame(height: 56)
        .background(t.cardColor).clipShape(Capsule())
        .shadow(color: .black.opacity(0.12), radius: 14, y: 5)
    }

    // MARK: Cream page

    private var pageBody: some View {
        ScrollView {
            VStack(spacing: 16) {
                if let meta {
                    SurahHeaderBand(
                        arabicName: meta.arabicName,
                        facts: "\(meta.revelation) · \(meta.ayahCount) ayahs · Surah \(meta.number)")
                }
                if topicMarkers {
                    HStack(spacing: 6) {
                        Image(systemName: "circle.fill").font(.system(size: 6))
                            .foregroundColor(t.goldColor)
                        Text("Juz' \(juz) · Hizb \(hizb)")
                            .font(.caption.weight(.semibold)).foregroundColor(t.goldTextColor)
                        Spacer()
                        if tajweed {
                            Text("Tajweed colours on")
                                .font(.caption).foregroundColor(t.mutedColor)
                        }
                    }
                }
                if loading {
                    VStack(spacing: 10) {
                        ProgressView()
                        Text("Loading page…").font(.footnote).foregroundColor(t.mutedColor)
                    }
                    .padding(.vertical, 60)
                } else if loadFailed || ayahs.isEmpty {
                    VStack(spacing: 10) {
                        CompletionArch()
                        Text("This page needs a connection once, then it is kept for offline reading.")
                            .font(.subheadline).foregroundColor(t.mutedColor)
                            .multilineTextAlignment(.center)
                        Button("Try again") { Task { await load() } }
                            .font(.headline).foregroundColor(t.primaryColor)
                    }
                    .padding(.vertical, 40)
                } else {
                    // One shaped Arabic string with ayah markers —
                    // never per-letter spans (audit P0: shaping).
                    Text(ayahs.map { "\($0.arabic) ۝\($0.numberInSurah)" }
                            .joined(separator: " "))
                        .font(.system(size: store.readerFontSize))
                        .foregroundColor(t.mushafTextColor)
                        .lineSpacing(store.readerFontSize * 0.85)
                        .multilineTextAlignment(.trailing)
                        .frame(maxWidth: .infinity, alignment: .trailing)
                        .environment(\.layoutDirection, .rightToLeft)
                    if showTranslation {
                        Divider()
                        VStack(alignment: .leading, spacing: 10) {
                            ForEach(ayahs) { ayah in
                                HStack(alignment: .top, spacing: 8) {
                                    Text("\(ayah.numberInSurah)")
                                        .font(.caption.weight(.bold))
                                        .foregroundColor(t.primaryColor)
                                        .frame(width: 26, height: 26)
                                        .background(t.primaryColor.opacity(0.10))
                                        .clipShape(Circle())
                                    Text(ayah.translation)
                                        .font(.subheadline).foregroundColor(t.textColor)
                                }
                            }
                        }
                    }
                }
                Text("— \(page) —").font(.caption).foregroundColor(t.mutedColor)
                    .monospacedDigit()
            }
            .padding(20)
        }
        .background(t.mushafPageColor)
        .overlay(RoundedRectangle(cornerRadius: 18)
            .stroke(t.goldColor.opacity(0.55), lineWidth: 1).padding(6))
        .overlay(RoundedRectangle(cornerRadius: 22)
            .stroke(t.goldColor.opacity(0.35), lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: 22))
        .onTapGesture { withAnimation { chrome.toggle() } }
    }

    private var pageSwipe: some Gesture {
        DragGesture(minimumDistance: 60)
            .onEnded { value in
                // Mushaf order: swipe right turns to the next page.
                if value.translation.width > 60 { turnPage(1) }
                else if value.translation.width < -60 { turnPage(-1) }
            }
    }

    private func turnPage(_ delta: Int) {
        let next = min(max(1, page + delta), 604)
        guard next != page else { return }
        withAnimation(.easeInOut(duration: 0.2)) { page = next }
        store.lastSurah = surahNumber
        store.editionPositions[store.preferredEditionID] = page
    }

    private func playSurah() {
        if audio.isPlaying { audio.toggle(); return }
        if let first = ayahs.first, !first.audioURL.isEmpty {
            audio.play(urlString: first.audioURL,
                       reference: "\(meta?.englishName ?? "Surah") \(surahNumber):1")
        }
    }

    private func load() async {
        loading = true; loadFailed = false
        do {
            let loaded = try await QuranService.surah(
                surahNumber, translationEdition: store.translationEdition,
                reciterEdition: store.reciterEdition)
            await MainActor.run { ayahs = loaded; loading = false }
        } catch {
            await MainActor.run { ayahs = []; loading = false; loadFailed = true }
        }
    }
}

/// Grid of surahs (the recording's grid pill): Arabic name first.
public struct SurahGridSheet: View {
    @Environment(\.agTokens) private var t
    @Environment(\.dismiss) private var dismiss
    public let onPick: (SurahMeta) -> Void
    public init(onPick: @escaping (SurahMeta) -> Void) { self.onPick = onPick }
    private let columns = [GridItem(.flexible()), GridItem(.flexible()),
                           GridItem(.flexible())]
    public var body: some View {
        NavigationStack {
            ScrollView {
                LazyVGrid(columns: columns, spacing: 12) {
                    ForEach(SurahCatalog.all) { surah in
                        Button { onPick(surah) } label: {
                            VStack(spacing: 4) {
                                Text(surah.arabicName)
                                    .font(.system(size: 19, weight: .semibold))
                                    .foregroundColor(t.textColor)
                                    .lineLimit(1).minimumScaleFactor(0.7)
                                Text("\(surah.number) · \(surah.englishName)")
                                    .font(.caption).foregroundColor(t.mutedColor)
                                    .lineLimit(1)
                                Text("Juz' \(surah.startJuz) · p.\(surah.startPage)")
                                    .font(.caption2).foregroundColor(t.primaryColor)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 14).padding(.horizontal, 6)
                            .background(t.cardColor)
                            .overlay(RoundedRectangle(cornerRadius: 16)
                                .stroke(t.borderColor, lineWidth: 1))
                            .clipShape(RoundedRectangle(cornerRadius: 16))
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(16)
            }
            .background(t.pageColor.ignoresSafeArea())
            .navigationTitle("Surahs")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }
}
