import SwiftUI

/// Me hub: journal, Legacy letters (masked passphrase), majlis QR, dua wall,
/// sadaqa hub + ledger, Imam Live (governed), Academy/Learn, QuranTV,
/// greeting cards, engagement, settings, Guide/AI, hifz, Root Galaxy,
/// dreams (gated), e-library, Foundations, designs, feature index.
public struct MeHubView: View {
    @Environment(\.agTokens) private var t
    public init() {}
    public var body: some View {
        ScreenScaffold(title: "Me") {
            TileGrid {
                NavigationLink { JournalView() } label: { HubTile(icon: "note.text", title: "Journal", subtitle: "Reflect, privately") }
                NavigationLink { LegacyView() } label: { HubTile(icon: "envelope.fill", title: "Legacy letters", subtitle: "Sealed, passphrase-masked") }
                NavigationLink { MajlisView() } label: { HubTile(icon: "qrcode", title: "Majlis QR", subtitle: "Gather & share") }
                NavigationLink { DuaWallView() } label: { HubTile(icon: "hands.sparkles.fill", title: "Dua wall", subtitle: "Pray for someone") }
                NavigationLink { SadaqaView() } label: { HubTile(icon: "heart.circle.fill", title: "Sadaqa hub", subtitle: "Giving ledger") }
                NavigationLink { ImamLiveView() } label: { HubTile(icon: "person.2.wave.2.fill", title: "Imam Live", subtitle: "Governed scholar Q&A") }
                NavigationLink { AcademyView() } label: { HubTile(icon: "graduationcap.fill", title: "Academy", subtitle: "Learn pathways") }
                NavigationLink { QuranTVView() } label: { HubTile(icon: "tv.fill", title: "QuranTV", subtitle: "Live, licensed streams") }
                NavigationLink { GreetingCardsView() } label: { HubTile(icon: "envelope.open.fill", title: "Greeting cards", subtitle: "Eid & occasions") }
                NavigationLink { EngagementView() } label: { HubTile(icon: "chart.bar.fill", title: "Engagement", subtitle: "Time with Quran, gift pool") }
                NavigationLink { GuideView() } label: { HubTile(icon: "bubble.left.and.bubble.right.fill", title: "Guide", subtitle: "Scripted + guardrailed AI") }
                NavigationLink { HifzView() } label: { HubTile(icon: "brain.head.profile", title: "Hifz", subtitle: "AI listening, spaced review") }
                NavigationLink { RootGalaxyView() } label: { HubTile(icon: "sparkle.magnifyingglass", title: "Root Galaxy", subtitle: "Arabic root network") }
                NavigationLink { DreamsView() } label: { HubTile(icon: "moon.zzz.fill", title: "Dreams", subtitle: "Gated, with caution") }
                NavigationLink { ELibraryView() } label: { HubTile(icon: "books.vertical.fill", title: "E-library", subtitle: "Foundations curriculum") }
                NavigationLink { DesignsView() } label: { HubTile(icon: "paintpalette.fill", title: "Designs", subtitle: "Golden + 16 packs") }
                NavigationLink { FeatureIndexView() } label: { HubTile(icon: "square.grid.2x2.fill", title: "All features", subtitle: "144 by source app") }
                NavigationLink { SettingsView() } label: { HubTile(icon: "gearshape.fill", title: "Settings", subtitle: "Language, fonts, alerts") }
            }
            PlaceholderNote("Family Circle & Schools live under Academy with safeguarding and parental controls; community circles are moderated-only, never unmoderated forums.")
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
            PlaceholderNote("Journal is on-device only. Tadabbur prompts attach to ayahs you read.")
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
            PlaceholderNote("Public wall is moderated before anything appears; this device list is your private draft wall.")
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
            PlaceholderNote("Courses from qualified teachers with safeguarding; kids pathways are parent-gated. Learn pathways track progress privately.")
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
