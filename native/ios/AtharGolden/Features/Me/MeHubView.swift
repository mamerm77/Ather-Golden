import SwiftUI

/// Me hub — relationship before configuration (blueprint §4.6): progress →
/// family/majlis → Legacy → journal → giving/zakat → Look & Feel, then
/// grouped People / Library / App, quiet footer. Guest-first, no vanity
/// metrics. Design packs live here under Look & Feel — never a tab.
/// Gated/unlicensed surfaces (live Q&A, streams, dreams, root dataset)
/// are absent from production and labelled only in internal QA.
public struct MeHubView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Me") {
            // Band 1 — progress resume (descriptive, shame-free)
            ResumeCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionTitle("Your record",
                                 subtitle: "Private on this device · guest, no account")
                    HStack(spacing: 18) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("\(store.istighfarLifetime)")
                                .font(.system(size: 28, weight: .bold, design: .rounded))
                                .monospacedDigit().foregroundColor(t.goldTextColor)
                            Text("istighfar lifetime").font(GoldenType.caption)
                                .foregroundColor(t.mutedColor)
                        }
                        VStack(alignment: .leading, spacing: 2) {
                            Text("\(store.bookmarks.count)")
                                .font(.system(size: 28, weight: .bold, design: .rounded))
                                .monospacedDigit().foregroundColor(t.textColor)
                            Text("bookmarks").font(GoldenType.caption)
                                .foregroundColor(t.mutedColor)
                        }
                        VStack(alignment: .leading, spacing: 2) {
                            Text(store.wirdDoneToday ? "Done" : "\(store.wirdPagesPerDay) pp")
                                .font(.system(size: 28, weight: .bold, design: .rounded))
                                .foregroundColor(t.textColor)
                            Text("today's wird").font(GoldenType.caption)
                                .foregroundColor(t.mutedColor)
                        }
                    }
                    NavigationLink { EngagementView() } label: {
                        Label("Progress & calendar", systemImage: "chart.bar")
                    }
                    .agPrimaryButton()
                }
            }
            // Band 2 — core grid
            TileGrid {
                NavigationLink { FamilyCircleView() } label: {
                    HubTile(icon: "person.2", title: "Family & majlis",
                            subtitle: "Circles, gathering, dua")
                }
                NavigationLink { LegacyView() } label: {
                    HubTile(icon: "envelope", title: "Legacy letters",
                            subtitle: "Sealed, passphrase-masked")
                }
                NavigationLink { JournalView() } label: {
                    HubTile(icon: "note.text", title: "Journal",
                            subtitle: "Reflect, privately")
                }
                NavigationLink { GivingView() } label: {
                    HubTile(icon: "heart.circle", title: "Giving & zakat",
                            subtitle: "Calculator and ledger")
                }
                NavigationLink { LookAndFeelView() } label: {
                    HubTile(icon: "paintpalette", title: "Look & Feel",
                            subtitle: "Golden main · design packs")
                }
                NavigationLink { SettingsView() } label: {
                    HubTile(icon: "gearshape", title: "Settings",
                            subtitle: "Language, alerts, privacy")
                }
            }
            // Band 3 — grouped list
            VStack(alignment: .leading, spacing: 10) {
                GroupTitle("People")
                NavigationLink { DuaWallView() } label: {
                    GroupedRow(icon: "hands.sparkles", title: "Dua wall",
                               subtitle: "Pray for someone")
                }.buttonStyle(.plain)
                NavigationLink { LovedOnesView() } label: {
                    GroupedRow(icon: "heart", title: "Loved ones",
                               subtitle: "A dua file for each person")
                }.buttonStyle(.plain)
                NavigationLink { CompanionStudioView() } label: {
                    GroupedRow(icon: "leaf", title: "Companion studio",
                               subtitle: "\(store.companionName), your island companion")
                }.buttonStyle(.plain)

                GroupTitle("Library & learning").padding(.top, 8)
                NavigationLink { ELibraryView() } label: {
                    GroupedRow(icon: "books.vertical", title: "E-library",
                               subtitle: "Foundations curriculum")
                }.buttonStyle(.plain)
                NavigationLink { GuideView() } label: {
                    GroupedRow(icon: "bubble.left.and.bubble.right", title: "Guide",
                               subtitle: "Answers from reviewed sources")
                }.buttonStyle(.plain)
                NavigationLink { GreetingCardsView() } label: {
                    GroupedRow(icon: "envelope.open", title: "Greeting cards",
                               subtitle: "Eid and occasions, counts hidden")
                }.buttonStyle(.plain)

                GroupTitle("App").padding(.top, 8)
                NavigationLink { DownloadsView() } label: {
                    GroupedRow(icon: "arrow.down.circle", title: "Downloads & storage",
                               subtitle: "Offline Quran, audio and packs")
                }.buttonStyle(.plain)
                NavigationLink { AboutView() } label: {
                    GroupedRow(icon: "info.circle", title: "About & sources",
                               subtitle: "Content sources, review, feedback")
                }.buttonStyle(.plain)
            }
            QuietFooter()
        }
    }
}

/// Giving hub (Me canonical home for zakat + sadaqa, blueprint §4.6 step 6):
/// calculate with assumptions shown; ledger is private and encrypted at rest
/// by the platform. Sacred content is never supporter-locked.
public struct GivingView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Giving & zakat") {
            ResumeCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionTitle("Zakat", subtitle: "Calculate with every assumption shown")
                    NavigationLink { ZakatView() } label: {
                        Label("Open zakat calculator", systemImage: "banknote")
                    }
                    .agPrimaryButton()
                }
            }
            NavigationLink { SadaqaView() } label: {
                GroupedRow(icon: "heart.circle", title: "Sadaqa & giving ledger",
                           subtitle: "Your private record of giving")
            }.buttonStyle(.plain)
            SourceNote("Giving is handed to vetted charities only, with no dark patterns and no virtual currency.")
        }
    }
}

/// Family circle & majlis (blueprint §4.6 step 3): local circle first;
/// gathering by QR joins a moderated circle — never an unmoderated forum.
public struct FamilyCircleView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Family & majlis") {
            ResumeCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionTitle("Your circle",
                                 subtitle: "Family khatmah, shared duas, gentle reminders")
                    NavigationLink { MajlisView() } label: {
                        Label("Gather with majlis QR", systemImage: "qrcode")
                    }
                    .agPrimaryButton()
                }
            }
            NavigationLink { LovedOnesView() } label: {
                GroupedRow(icon: "heart", title: "Loved ones",
                           subtitle: "\(store.lovedOnes.count) dua files")
            }.buttonStyle(.plain)
            NavigationLink { DuaWallView() } label: {
                GroupedRow(icon: "hands.sparkles", title: "Dua wall",
                           subtitle: "Pray for someone in your circle")
            }.buttonStyle(.plain)
            SourceNote("Children's spaces are parent-gated with safeguarding controls; community circles are moderated only.")
        }
    }
}

/// Downloads & storage (Me T3 canonical: offline packs + offline-first).
public struct DownloadsView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Downloads & storage") {
            AGCard {
                VStack(alignment: .leading, spacing: 10) {
                    SectionTitle("Offline first",
                                 subtitle: "Core worship never needs a connection")
                    Label("Prayer times, adhkar, counters and your record: on device",
                          systemImage: "checkmark.circle")
                        .foregroundColor(t.textColor)
                    Label("Surah text caches after first read; audio per reciter",
                          systemImage: "arrow.down.circle")
                        .foregroundColor(t.textColor)
                    Label("Playlists: \(store.playlists.count) saved for offline listening",
                          systemImage: "music.note.list")
                        .foregroundColor(t.textColor)
                }
            }
            NavigationLink { PlaylistsView() } label: {
                GroupedRow(icon: "music.note.list", title: "Offline audio",
                           subtitle: "Playlists and repeat ranges")
            }.buttonStyle(.plain)
            NavigationLink { MushafLibraryView() } label: {
                GroupedRow(icon: "books.vertical", title: "Mushaf editions",
                           subtitle: "Downloaded editions and positions")
            }.buttonStyle(.plain)
            PlaceholderNote("Resumable content-pack downloads with sizes ship with the signed pack service; badges update here.")
        }
    }
}

/// About, sources and the internal QA door (blueprint §3.1): the Feature
/// Index lives here, behind an explicit internal flag — not a tab, not a
/// hub tile, not production-prominent.
public struct AboutView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "About & sources") {
            AGCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text("أثر").font(.system(size: 40, weight: .semibold))
                        .foregroundColor(t.goldTextColor)
                    Text("ATHAR Golden").font(GoldenType.cardTitle)
                        .foregroundColor(t.textColor)
                    Text("Native SwiftUI. Golden design main; original artwork "
                         + "throughout — no copied name, medallion, calligraphy, "
                         + "translations, tafsir or audio from any app.")
                        .font(GoldenType.secondary).foregroundColor(t.mutedColor)
                }
            }
            GroupTitle("Content & review")
            SourceNote("Quran text, translations and prayer times: AlQuran Cloud and Aladhan public editions. Hisn, hadith, Names and Rabbana sets ship only after scholarly review of verified texts; every annotation carries its source and review badge.")
            SourceNote("No ads, no tracking, no streak shame, no leaderboards, no virtual currency, and sacred content is never paywalled.")
            GroupTitle("Internal QA")
            AGCard {
                VStack(alignment: .leading, spacing: 12) {
                    Toggle("Internal QA mode", isOn: $store.qaModeEnabled)
                    Text("For development only: reveals placeholder labelling "
                         + "and the full feature registry. Off for production.")
                        .font(GoldenType.caption).foregroundColor(t.mutedColor)
                    if store.qaModeEnabled {
                        NavigationLink { InternalFeatureIndexView() } label: {
                            GroupedRow(icon: "wrench.and.screwdriver",
                                       title: "Feature registry (internal)",
                                       subtitle: "144 features · placement · status")
                        }.buttonStyle(.plain)
                    }
                }
            }
        }
    }
}

public struct JournalView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var title = ""
    @State private var body_ = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Journal") {
            TextField("Title — e.g. What Fajr taught me", text: $title).textFieldStyle(.roundedBorder)
            TextEditor(text: $body_).frame(height: 120)
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(t.borderColor, lineWidth: 1))
            Button("Save entry") {
                guard !body_.isEmpty else { return }
                store.journal.insert(JournalEntry(title: title.isEmpty ? "Reflection" : title, body: body_), at: 0)
                title = ""; body_ = ""
            }.agPrimaryButton()
            ForEach(store.journal) { entry in
                AGCard {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(entry.title).font(.headline).foregroundColor(t.textColor)
                        Text(entry.date, style: .date).font(.caption).foregroundColor(t.mutedColor)
                        Text(entry.body).foregroundColor(t.mutedColor)
                    }
                }
            }
            SourceNote("Your journal stays on this device only.")
        }
    }
}

/// Legacy letters: passphrase field is masked (SecureField) — fixing the
/// prototype's unmasked-passphrase P0. Letters stay sealed on-device.
public struct LegacyView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var passphrase = ""
    @State private var unlocked = false
    @State private var recipient = ""
    @State private var title = ""
    @State private var body_ = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Legacy letters") {
            if !unlocked {
                AGCard {
                    VStack(spacing: 12) {
                        Image(systemName: "lock.fill").font(.largeTitle).foregroundColor(t.goldColor)
                        Text("Letters for those you love, sealed until the time you choose.")
                            .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                        SecureField("Passphrase (masked)", text: $passphrase)
                            .textFieldStyle(.roundedBorder)
                            .autocorrectionDisabled()
                        Button("Unlock") { if passphrase.count >= 4 { unlocked = true } }
                            .agPrimaryButton()
                        Text("Demo gate: any 4+ character passphrase. Production uses Keychain + Face ID and encrypted storage.")
                            .font(.caption2).foregroundColor(t.mutedColor)
                    }
                }
            } else {
                TextField("Recipient", text: $recipient).textFieldStyle(.roundedBorder)
                TextField("Title", text: $title).textFieldStyle(.roundedBorder)
                TextEditor(text: $body_).frame(height: 120)
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(t.borderColor, lineWidth: 1))
                Button("Seal letter") {
                    guard !body_.isEmpty else { return }
                    store.legacyLetters.append(LegacyLetter(recipient: recipient, title: title, body: body_))
                    recipient = ""; title = ""; body_ = ""
                }.agPrimaryButton()
                ForEach(store.legacyLetters) { letter in
                    AGCard {
                        VStack(alignment: .leading, spacing: 4) {
                            Label("\(letter.title) — for \(letter.recipient)", systemImage: "envelope.fill")
                                .foregroundColor(t.textColor)
                            Text(letter.sealed ? "Sealed · delivery rules set by you" : letter.body)
                                .font(.caption).foregroundColor(t.mutedColor)
                        }
                    }
                }
                Button("Lock") { unlocked = false; passphrase = "" }
            }
        }
    }
}

public struct MajlisView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Majlis QR gather") {
            AGCard {
                VStack(spacing: 14) {
                    Image(systemName: "qrcode").font(.system(size: 110)).foregroundColor(t.textColor)
                    Text("Show this code in your majlis — guests join the shared khatmah / dua list without accounts.")
                        .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                    Button("Scan a majlis code") {}.buttonStyle(.borderedProminent)
                }
            }
            PlaceholderNote("QR generation/scanning (CoreImage/AVFoundation) + moderated group backend are the native follow-up; no unmoderated gathering.")
        }
    }
}

public struct DuaWallView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var draft = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Dua wall") {
            HStack {
                TextField("Pray for someone… (first name only)", text: $draft).textFieldStyle(.roundedBorder)
                Button("Post") {
                    guard !draft.isEmpty else { return }
                    store.duaWall.insert(draft, at: 0); draft = ""
                }.buttonStyle(.borderedProminent)
            }
            ForEach(store.duaWall, id: \.self) { dua in
                AGCard {
                    HStack {
                        Image(systemName: "hands.sparkles.fill").foregroundColor(t.goldColor)
                        Text(dua).foregroundColor(t.textColor)
                        Spacer()
                        Button("Ameen") {}.font(.caption.bold())
                    }
                }
            }
            SourceNote("Anything shared publicly is moderated first; this list is your private draft wall.")
        }
    }
}

public struct SadaqaView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    @State private var cause = ""
    @State private var amount = ""
    public init() {}
    private var total: Double { store.ledger.reduce(0) { $0 + $1.amount } }
    public var body: some View {
        ScreenScaffold(title: "Sadaqa hub") {
            AGCard {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Giving ledger").font(.headline).foregroundColor(t.textColor)
                    Text("Total recorded: \(total, specifier: "%.2f") AED")
                        .font(.title3.bold()).foregroundColor(t.primaryColor)
                    Text("Private record of your giving — hide counts on any share card.")
                        .font(.caption).foregroundColor(t.mutedColor)
                }
            }
            HStack {
                TextField("Cause", text: $cause).textFieldStyle(.roundedBorder)
                TextField("AED", text: $amount).keyboardType(.decimalPad)
                    .frame(width: 90).textFieldStyle(.roundedBorder)
                Button("Log") {
                    guard let value = Double(amount), !cause.isEmpty else { return }
                    store.ledger.insert(LedgerEntry(cause: cause, amount: value), at: 0)
                    cause = ""; amount = ""
                }.buttonStyle(.borderedProminent)
            }
            ForEach(store.ledger) { entry in
                AGCard {
                    HStack {
                        VStack(alignment: .leading) {
                            Text(entry.cause).foregroundColor(t.textColor)
                            Text(entry.date, style: .date).font(.caption).foregroundColor(t.mutedColor)
                        }
                        Spacer()
                        Text("\(entry.amount, specifier: "%.2f") \(entry.currency)").bold()
                            .foregroundColor(t.primaryColor)
                    }
                }
            }
            PlaceholderNote("Ethical donations: vetted charities, no dark patterns, no virtual currency. In-app giving ships with regulated payment partners only.")
        }
    }
}

public struct ImamLiveView: View {
    @Environment(\.agTokens) private var t
    @State private var question = ""
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Imam Live") {
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Label("Governed scholar Q&A", systemImage: "person.2.wave.2.fill")
                        .font(.headline).foregroundColor(t.textColor)
                    Text("Verified scholars, scheduled sessions, moderated questions, recorded answers with sources. Never AI-as-imam, never instant fatwa.")
                        .foregroundColor(t.mutedColor)
                }
            }
            ForEach(["Friday family Q&A — 19:00 GST", "Ramadan preparation — weekly", "New Muslim welcome — Sundays"], id: \.self) { session in
                AGCard { HStack { Image(systemName: "video.fill").foregroundColor(t.primaryColor)
                    Text(session).foregroundColor(t.textColor) } }
            }
            TextField("Submit a question for moderation", text: $question).textFieldStyle(.roundedBorder)
            Button("Submit for review") { question = "" }.agPrimaryButton()
            PlaceholderNote("Live streaming requires the governed backend + scholar verification; UI and governance rules ship now.")
        }
    }
}

public struct AcademyView: View {
    @Environment(\.agTokens) private var t
    private let pathways = ["Qaida → reading fluency", "Tajweed foundations", "Hifz pathway (juz by juz)",
                            "Arabic for Quran", "Seerah course", "Fiqh of prayer", "Family Circle", "Schools programme"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Academy") {
            TileGrid {
                ForEach(pathways, id: \.self) { path in
                    HubTile(icon: "graduationcap.fill", title: path, subtitle: "Learn pathway")
                }
            }
            SourceNote("Courses from qualified teachers; kids pathways are parent-gated and progress is tracked privately.")
        }
    }
}

public struct QuranTVView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "QuranTV") {
            AGCard {
                VStack(spacing: 14) {
                    Image(systemName: "tv.fill").font(.system(size: 64)).foregroundColor(t.primaryColor)
                    Text("Live from Makkah & Madinah, recitation channels, lessons.")
                        .multilineTextAlignment(.center).foregroundColor(t.mutedColor)
                    Button("Watch live") {}.buttonStyle(.borderedProminent).disabled(true)
                }
            }
            PlaceholderNote("Streams are licensed feeds only — placeholder until broadcast licences are signed. TV app (tvOS) shares this catalogue.")
        }
    }
}

public struct GreetingCardsView: View {
    @Environment(\.agTokens) private var t
    @State private var message = "Eid Mubarak — taqabbal Allahu minna wa minkum"
    private let occasions = ["Eid al-Fitr", "Eid al-Adha", "Ramadan Mubarak", "Jumu'ah Mubarak", "New baby", "Umrah return"]
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Greeting cards") {
            AGCard {
                VStack(spacing: 12) {
                    Image(systemName: "moon.stars.fill").font(.system(size: 48)).foregroundColor(t.goldColor)
                    Text(message).font(.title3.bold()).multilineTextAlignment(.center)
                        .foregroundColor(t.textColor)
                    ShareLink(item: message + " · ATHAR Golden") {
                        Label("Share card", systemImage: "square.and.arrow.up")
                    }
                }
            }
            TextField("Your message", text: $message).textFieldStyle(.roundedBorder)
            ForEach(occasions, id: \.self) { occasion in
                Button(occasion) { message = occasion + " — with duas for you and your family" }
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            PlaceholderNote("Original card artwork; gift booklet PDF + prayer timetable PDF export from the same renderer.")
        }
    }
}

public struct EngagementView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Engagement") {
            AGCard {
                VStack(alignment: .leading, spacing: 10) {
                    SectionTitle("Time with the Quran", subtitle: "Your record, not a competition")
                    ProgressRing(progress: store.wirdDoneToday ? 1 : 0.35,
                                 label: store.wirdDoneToday ? "Wird ✓" : "Wird")
                        .frame(maxWidth: .infinity)
                    Text("Istighfar lifetime: \(store.istighfarLifetime) · Bookmarks: \(store.bookmarks.count) · Fasts: \(store.fastingDays.count)")
                        .font(.caption).foregroundColor(t.mutedColor)
                    Toggle("Hide counts on share cards", isOn: $store.hideCountsOnShare)
                }
            }
            AGCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Sadqa Jaria gift pool").font(.headline).foregroundColor(t.textColor)
                    Text("Gift Quran engagement time as sadaqa jaria for a loved one — pooled, anonymous, no leaderboards.")
                        .foregroundColor(t.mutedColor)
                }
            }
            PlaceholderNote("Engagement-time rules (what counts, week definition, approx-Quran conversion) publish transparently before the pool opens.")
        }
    }
}
