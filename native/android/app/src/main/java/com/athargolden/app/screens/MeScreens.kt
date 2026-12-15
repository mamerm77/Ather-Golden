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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.model.LegacyLetter
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.ThemeCatalog
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PlaceholderNote
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.TileRow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Me hub: journal, Legacy, companion, family, settings, guide. */
@Composable
fun MeHubScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        HeroCard("Me", "Your trace, kept private on this device")
        TileRow("Journal", "${store.journal.size} entries") { nav.go("journal") }
        TileRow("Legacy letters", "Sealed letters for loved ones") { nav.go("legacy") }
        TileRow("Companion studio", "${store.companionName} · island journey") { nav.go("companion") }
        TileRow("Istighfar journey", "Lifetime ${store.istighfarLifetime}") { nav.go("istighfar") }
        TileRow("Progress calendar", "Reading & worship at a glance") { nav.go("progress") }
        TileRow("Family Circle & Schools", "Shared khatmah, majlis") { nav.go("family") }
        TileRow("Sadaqa hub & giving ledger", "Private ledger, ethical partners") { nav.go("sadaqa") }
        TileRow("Bookmarks & playlists", "${store.bookmarks.size} bookmarks") { nav.go("bookmarks") }
        TileRow("Guide", "Guardrailed assistant, sourced answers") { nav.go("aiGuide") }
        TileRow("Settings", "Language, location, notifications, privacy") { nav.go("settings") }
        TileRow("Designs", "Golden main + 16 packs") { nav.selectTab(com.athargolden.app.ui.Tab.DESIGNS) }
    }
}

@Composable
fun JournalScreen(store: AppStore) {
    val t = LocalTokens.current
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    val fmt = SimpleDateFormat("d MMM yyyy HH:mm", Locale.getDefault())
    ScreenColumn {
        HeroCard("Journal", "Reflections stay on-device")
        OutlinedTextField(title, { title = it }, label = { Text("Title") },
            modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(body, { body = it }, label = { Text("Reflection") },
            modifier = Modifier.fillMaxWidth(), minLines = 3)
        PrimaryButton("Save entry") {
            if (title.isNotBlank() || body.isNotBlank()) {
                store.addJournal(title.ifBlank { "Reflection" }, body); title = ""; body = ""
            }
        }
        store.journal.forEach { entry ->
            AtharCard {
                Text(entry.title, color = t.text, style = MaterialTheme.typography.titleMedium)
                Text(fmt.format(Date(entry.dateMillis)), color = t.goldText,
                    style = MaterialTheme.typography.bodyMedium)
                Text(entry.body, color = t.muted, style = MaterialTheme.typography.bodyLarge)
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
    ScreenColumn {
        HeroCard("Legacy Letters", "Sealed words for the people you love")
        PlaceholderNote(
            "Letters are stored on-device and sealed in UI. Passphrase masking and " +
                "encrypted vault delivery are release gates (ATHAR P0 fix carried over)."
        )
        OutlinedTextField(recipient, { recipient = it }, label = { Text("Recipient") },
            modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(title, { title = it }, label = { Text("Title") },
            modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(body, { body = it }, label = { Text("Letter") },
            modifier = Modifier.fillMaxWidth(), minLines = 4)
        PrimaryButton("Seal letter") {
            if (recipient.isNotBlank() && body.isNotBlank()) {
                store.addLegacy(LegacyLetter(recipient, title.ifBlank { "A letter for you" }, body))
                recipient = ""; title = ""; body = ""
            }
        }
        store.legacyLetters.forEach { letter ->
            AtharCard {
                Text("${letter.title} — for ${letter.recipient}", color = t.text,
                    style = MaterialTheme.typography.titleMedium)
                Text(if (letter.sealed) "Sealed · opens per your instructions"
                     else letter.body,
                    color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun SettingsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var city by remember { mutableStateOf(store.cityName) }
    ScreenColumn {
        HeroCard("Settings", "Privacy-first: guest mode, on-device data, no tracking")
        SectionTitle("Appearance")
        AtharCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Dark mode", color = t.text, modifier = Modifier.weight(1f))
                Switch(checked = store.darkMode, onCheckedChange = { store.setDarkMode(it) })
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Simple mode", color = t.text, modifier = Modifier.weight(1f))
                Switch(checked = store.simpleMode, onCheckedChange = { store.setSimpleMode(it) })
            }
            SecondaryButton("Design packs") { nav.selectTab(com.athargolden.app.ui.Tab.DESIGNS) }
        }
        SectionTitle("Language (33-language framework)")
        AtharCard {
            ContentData.languages.forEach { lang ->
                Row(
                    modifier = Modifier.fillMaxWidth().clickable { store.setLanguage(lang) }
                        .padding(vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(lang, color = t.text)
                    if (store.language == lang) Text("✓", color = t.primary, fontWeight = FontWeight.Bold)
                }
            }
            Text("Remaining locales are translation drafts, labelled as such until reviewed.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
        SectionTitle("Location")
        AtharCard {
            Text("Current: ${store.cityName} (${store.latitude}, ${store.longitude})", color = t.text)
            OutlinedTextField(city, { city = it }, label = { Text("City name") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SecondaryButton("Dubai") { store.setLocation(25.2048, 55.2708, "Dubai") }
                SecondaryButton("Makkah") { store.setLocation(21.4225, 39.8262, "Makkah") }
                SecondaryButton("London") { store.setLocation(51.5074, -0.1278, "London") }
            }
            Text("GPS location joins with permission on device; manual cities always work.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
        SectionTitle("Notifications & privacy")
        AtharCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Fajr alarm", color = t.text, modifier = Modifier.weight(1f))
                Switch(checked = store.fajrAlarmEnabled, onCheckedChange = { store.setFajrAlarm(it) })
            }
            Text("No ads in worship. No tracking SDKs. Sacred content is never " +
                "premium-gated. Error reports are opt-in and content-free.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
    }
}

/** Designs: Golden main + 16 selectable packs, whole app re-skins. */
@Composable
fun DesignsScreen(store: AppStore) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Designs", "Golden is the main design — every other app's design is selectable")
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Dark mode", color = t.text, modifier = Modifier.weight(1f),
                style = MaterialTheme.typography.titleMedium)
            Switch(checked = store.darkMode, onCheckedChange = { store.setDarkMode(it) })
        }
        ThemeCatalog.all.forEach { pack ->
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
                            color = t.text, style = MaterialTheme.typography.titleMedium
                        )
                        Text(pack.source, color = t.goldText,
                            style = MaterialTheme.typography.bodyMedium)
                        Text(pack.blurb, color = t.muted,
                            style = MaterialTheme.typography.bodyMedium)
                    }
                    if (selected) Text("✓", color = t.primary, fontWeight = FontWeight.Bold)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(tokens.header, tokens.primary, tokens.accent, tokens.gold, tokens.page)
                        .forEach { color ->
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(color)
                                    .border(1.dp, t.border, RoundedCornerShape(8.dp))
                                    .padding(horizontal = 16.dp, vertical = 10.dp)
                            )
                        }
                }
            }
        }
        PlaceholderNote(
            "Packs are token-only and contrast-gated; Mushaf page colours stay " +
                "invariant so recitation comfort never changes with fashion."
        )
    }
}
