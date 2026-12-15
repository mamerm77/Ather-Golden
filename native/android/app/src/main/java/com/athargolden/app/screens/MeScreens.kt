package com.athargolden.app.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.model.LegacyLetter
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.ThemeCatalog
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.CoreGrid
import com.athargolden.app.ui.CoreTileItem
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.HubColumn
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.QuietFooter
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.SelectionChip
import com.athargolden.app.ui.SourceNote
import com.athargolden.app.ui.Tab
import com.athargolden.app.ui.TileRow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Me sequence (blueprint 4.6): relationship before configuration —
 * progress, family/majlis, Legacy, journal, giving/zakat, downloads,
 * Look & Feel (design packs live here, never in a tab), searchable
 * settings, supporter/sources. Guest-first, no vanity metrics.
 */
@Composable
fun MeHubScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    HubColumn(
        simpleMode = store.simpleMode,
        resume = {
            AtharCard(onClick = { nav.go("progress") }) {
                Text(
                    "Your trace, kept private on this device",
                    color = t.muted, style = MaterialTheme.typography.bodySmall
                )
                Text(
                    "Wird page ${store.khatmahPage}/604 · " +
                        "prayers today ${store.prayedToday.size}/5 · " +
                        "istighfar ${store.istighfarLifetime}",
                    color = t.text, style = MaterialTheme.typography.titleMedium
                )
                Text(
                    "Guest mode · no account wall · counts hidden on share " +
                        if (store.hideCountsOnShare) "by default." else "when you choose.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                PrimaryButton("View progress") { nav.go("progress") }
            }
        },
        core = {
            SectionTitle("People, record, giving")
            CoreGrid(
                listOf(
                    CoreTileItem("Progress", "Milestones, calendar, stats", "◈") {
                        nav.go("progress")
                    },
                    CoreTileItem("Family & majlis", "Circles, QR gather, dua", "♥") {
                        nav.go("family")
                    },
                    CoreTileItem("Legacy letters", "Sealed words for loved ones", "✉") {
                        nav.go("legacy")
                    },
                    CoreTileItem("Journal", "${store.journal.size} reflections", "✎") {
                        nav.go("journal")
                    },
                    CoreTileItem("Giving & zakat", "Calculator · private ledger", "◉") {
                        nav.go("giving")
                    },
                    CoreTileItem(
                        "Look & Feel",
                        ThemeCatalog.productionPack(store.themePackId).name +
                            if (store.darkMode) " · Night" else " · Light",
                        "❖"
                    ) { nav.go("lookAndFeel") }
                )
            )
        },
        grouped = {
            SectionTitle("Your library")
            TileRow("Downloads & storage", "Offline packs, audio, widgets") {
                nav.go("downloads")
            }
            TileRow("Bookmarks & playlists", "${store.bookmarks.size} bookmarks") {
                nav.goIn(Tab.QURAN, "bookmarks")
            }
            TileRow("Companion studio", "${store.companionName} · gentle presence") {
                nav.go("companion")
            }
            TileRow("Istighfar journey", "Lifetime ${store.istighfarLifetime}") {
                nav.goIn(Tab.TOOLS, "istighfar")
            }

            SectionTitle("App")
            TileRow("Settings", "Searchable: language, location, privacy") {
                nav.go("settings")
            }
            TileRow("Guide", "Sourced help, never an AI Imam") {
                nav.goIn(Tab.TOOLS, "guide")
            }
            TileRow("Share studio", "Ayah cards, counts hidden by default") {
                nav.go("shareStudio")
            }
            TileRow("Sources & review", "Where every text comes from") {
                nav.go("sources")
            }
        },
        footer = {
            QuietFooter(
                "Sacred content is free forever. No ads, no tracking, " +
                    "no premium-locking worship."
            ) { nav.openSearch() }
        }
    )
}

@Composable
fun JournalScreen(store: AppStore) {
    val t = LocalTokens.current
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    val fmt = SimpleDateFormat("d MMM yyyy HH:mm", Locale.getDefault())
    ScreenColumn {
        HeroCard("Journal", "Tonight's reflection — stays on-device")
        OutlinedTextField(
            title, { title = it }, label = { Text("Title") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        OutlinedTextField(
            body, { body = it }, label = { Text("Reflection") },
            modifier = Modifier.fillMaxWidth(), minLines = 3
        )
        PrimaryButton("Save entry") {
            if (title.isNotBlank() || body.isNotBlank()) {
                store.addJournal(title.ifBlank { "Reflection" }, body)
                title = ""; body = ""
            }
        }
        store.journal.forEach { entry ->
            AtharCard {
                Text(
                    entry.title, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    fmt.format(Date(entry.dateMillis)), color = t.goldText,
                    style = MaterialTheme.typography.bodySmall
                )
                Text(
                    entry.body, color = t.muted,
                    style = MaterialTheme.typography.bodyLarge
                )
            }
        }
    }
}

@Composable
fun LegacyScreen(store: AppStore) {
    val t = LocalTokens.current
    var recipient by remember { mutableStateOf("") }
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    var passphrase by remember { mutableStateOf("") }
    var showPassphrase by remember { mutableStateOf(false) }
    ScreenColumn {
        HeroCard("Legacy Letters", "Sealed words for the people you love")
        OutlinedTextField(
            recipient, { recipient = it }, label = { Text("Recipient") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        OutlinedTextField(
            title, { title = it }, label = { Text("Title") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        OutlinedTextField(
            body, { body = it }, label = { Text("Letter") },
            modifier = Modifier.fillMaxWidth(), minLines = 4
        )
        // Passphrase is masked by default (ATHAR P0 fix carried over).
        OutlinedTextField(
            passphrase, { passphrase = it },
            label = { Text("Vault passphrase (masked)") },
            modifier = Modifier.fillMaxWidth(), singleLine = true,
            visualTransformation = if (showPassphrase) {
                VisualTransformation.None
            } else {
                PasswordVisualTransformation()
            }
        )
        SecondaryButton(if (showPassphrase) "Hide passphrase" else "Show passphrase") {
            showPassphrase = !showPassphrase
        }
        PrimaryButton("Seal letter") {
            if (recipient.isNotBlank() && body.isNotBlank()) {
                store.addLegacy(
                    LegacyLetter(
                        recipient, title.ifBlank { "A letter for you" }, body
                    )
                )
                recipient = ""; title = ""; body = ""; passphrase = ""
            }
        }
        SourceNote(
            "Letters are stored on-device and sealed in the UI. Encrypted " +
                "vault delivery joins with the governed backend; export " +
                "stays under your control."
        )
        store.legacyLetters.forEach { letter ->
            AtharCard {
                Text(
                    "${letter.title} — for ${letter.recipient}", color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    if (letter.sealed) {
                        "Sealed · opens per your instructions"
                    } else {
                        letter.body
                    },
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
            }
        }
    }
}

/** Searchable settings, grouped; one change at a time. */
@Composable
fun SettingsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    var city by remember { mutableStateOf(store.cityName) }
    fun visible(vararg keys: String): Boolean =
        query.isBlank() || keys.any { it.contains(query, ignoreCase = true) }

    ScreenColumn {
        HeroCard("Settings", "Privacy-first: guest mode, on-device data, no tracking")
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            label = { Text("Search settings, e.g. language, fajr, privacy") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )

        if (visible("look feel appearance dark night simple theme design")) {
            SectionTitle("Appearance")
            AtharCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Night appearance", color = t.text, modifier = Modifier.weight(1f))
                    Switch(
                        checked = store.darkMode,
                        onCheckedChange = { store.setDarkMode(it) }
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "Simple mode (calmer hubs)", color = t.text,
                        modifier = Modifier.weight(1f)
                    )
                    Switch(
                        checked = store.simpleMode,
                        onCheckedChange = { store.setSimpleMode(it) }
                    )
                }
                TileRow(
                    "Look & Feel",
                    ThemeCatalog.productionPack(store.themePackId).name +
                        " · design packs"
                ) { nav.go("lookAndFeel") }
            }
        }

        if (visible("language arabic urdu english locale")) {
            SectionTitle("Language")
            AtharCard {
                ContentData.languages.forEach { lang ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { store.setLanguage(lang) }
                            .padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(lang, color = t.text)
                        if (store.language == lang) {
                            Text("✓", color = t.primary, fontWeight = FontWeight.Bold)
                        }
                    }
                }
                SourceNote(
                    "English, Arabic and Urdu lead; remaining locales are " +
                        "labelled drafts until reviewed. Arabic shaping and " +
                        "RTL are release blockers, never decoration."
                )
            }
        }

        if (visible("location city prayer method gps")) {
            SectionTitle("Location & prayer")
            AtharCard {
                Text(
                    "Current: ${store.cityName} (${store.latitude}, ${store.longitude})",
                    color = t.text
                )
                OutlinedTextField(
                    city, { city = it }, label = { Text("City name") },
                    modifier = Modifier.fillMaxWidth(), singleLine = true
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SecondaryButton("Dubai") {
                        store.setLocation(25.2048, 55.2708, "Dubai")
                    }
                    SecondaryButton("Makkah") {
                        store.setLocation(21.4225, 39.8262, "Makkah")
                    }
                    SecondaryButton("London") {
                        store.setLocation(51.5074, -0.1278, "London")
                    }
                }
                Text(
                    "GPS joins only with permission; a labelled city preset " +
                        "is always shown, never silent wrong times. Method " +
                        "and Asr school live in Prayer → Calculation.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
            }
        }

        if (visible("notification adhan fajr alarm reminder")) {
            SectionTitle("Notifications & adhan")
            AtharCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Fajr alarm", color = t.text, modifier = Modifier.weight(1f))
                    Switch(
                        checked = store.fajrAlarmEnabled,
                        onCheckedChange = { store.setFajrAlarm(it) }
                    )
                }
                TileRow("Adhan & muezzin library", "Voices and reminders") {
                    nav.goIn(Tab.TOOLS, "adhan")
                }
            }
        }

        if (visible("privacy share counts hide tracking ads")) {
            SectionTitle("Privacy & sharing")
            AtharCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "Hide counts on share cards", color = t.text,
                        modifier = Modifier.weight(1f)
                    )
                    Switch(
                        checked = store.hideCountsOnShare,
                        onCheckedChange = { store.setHideCountsOnShare(it) }
                    )
                }
                Text(
                    "No ads in worship. No tracking SDKs. Sacred content is " +
                        "never premium-gated. Error reports are opt-in and " +
                        "content-free.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
            }
        }

        if (visible("onboarding welcome setup replay")) {
            SectionTitle("Welcome")
            TileRow("Replay welcome", "Seven steps, no reset of your data") {
                nav.openOnboarding()
            }
        }
    }
}

/**
 * Look & Feel: Golden main plus the launch packs, previewed on Home /
 * reader / azkar fields. Layout, order, targets and Mushaf colours are
 * invariant across packs; the remaining pack definitions are retained
 * data and join only when polished to the same bar.
 */
@Composable
fun LookAndFeelScreen(store: AppStore) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard(
            "Look & Feel",
            "Golden is the main design — packs change appearance only"
        )
        AtharCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "Night appearance", color = t.text,
                    modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.titleMedium
                )
                Switch(
                    checked = store.darkMode,
                    onCheckedChange = { store.setDarkMode(it) }
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SelectionChip("Golden", selected = store.themePackId == "golden") {
                    store.setThemePack("golden")
                }
                SelectionChip("Light", selected = !store.darkMode) {
                    store.setDarkMode(false)
                }
                SelectionChip("Night", selected = store.darkMode) {
                    store.setDarkMode(true)
                }
            }
        }
        ThemeCatalog.launchPacks.forEach { pack ->
            val tokens = pack.tokens(store.darkMode)
            val selected = store.themePackId == pack.id
            AtharCard(onClick = { store.setThemePack(pack.id) }) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            pack.name + if (pack.isMain) "  ·  MAIN DESIGN" else "",
                            color = t.text,
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            pack.blurb, color = t.muted,
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                    if (selected) {
                        Text("✓", color = t.primary, fontWeight = FontWeight.Bold)
                    }
                }
                // Preview fields: emerald frame / sand daily / cream scripture.
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(
                        "Frame" to tokens.header,
                        "Daily" to tokens.page,
                        "Card" to tokens.card,
                        "Scripture" to tokens.mushafPage,
                        "Gold" to tokens.gold
                    ).forEach { (label, color) ->
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(color)
                                    .border(1.dp, t.border, RoundedCornerShape(8.dp))
                                    .padding(horizontal = 16.dp, vertical = 10.dp)
                            )
                            Text(
                                label, color = t.muted,
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                    }
                }
            }
        }
        SourceNote(
            "Five launch packs are executed completely. Further packs join " +
                "only when held to the same bar; Mushaf cream, tajweed " +
                "colours and Arabic shaping never change with fashion."
        )
    }
}
