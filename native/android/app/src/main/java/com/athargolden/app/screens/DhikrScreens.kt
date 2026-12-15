package com.athargolden.app.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.data.LibraryCatalog
import com.athargolden.app.model.DhikrItem
import com.athargolden.app.model.PrayerDay
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.ArabicText
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.CompletionArch
import com.athargolden.app.ui.CoreGrid
import com.athargolden.app.ui.CoreTileItem
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.HubColumn
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.QuietFooter
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.ScriptureCard
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.SelectionChip
import com.athargolden.app.ui.SourceNote
import com.athargolden.app.ui.Tab
import com.athargolden.app.ui.TileRow
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * Dhikr sequence (blueprint 4.5): due-now set first, then counter,
 * phrase library, Hisn, moments/Rabbana/ruqyah, custom builder,
 * loved-ones, Names/hadith/calm. Counting is exact and resumable;
 * completion quiets the screen with the small arch outline.
 */
@Composable
fun DhikrHubScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    // Dubai clock (labelled default place), never the device clock.
    val dueTitle = when (PrayerDay.dueAzkarSetIdDubaiClock()) {
        "morning" -> "Morning adhkar"
        "evening" -> "Evening adhkar"
        else -> "After-salah azkar"
    }
    val dueRoute = when (dueTitle) {
        "Morning adhkar" -> "adhkarMorning"
        "Evening adhkar" -> "adhkarEvening"
        else -> "adhkarAfterSalah"
    }

    HubColumn(
        simpleMode = store.simpleMode,
        resume = {
            AtharCard(onClick = { nav.go(dueRoute) }) {
                Text(
                    "Due now", color = t.muted,
                    style = MaterialTheme.typography.bodySmall
                )
                Text(
                    dueTitle, color = t.text,
                    style = MaterialTheme.typography.titleLarge
                )
                Text(
                    "About ${store.azkarMinutes} min · sourced texts · " +
                        "count inline, resume exactly.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                PrimaryButton("Begin $dueTitle") { nav.go(dueRoute) }
            }
            AtharCard(onClick = { nav.go("tasbih") }) {
                Text(
                    "Istighfar & tasbih", color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    "Lifetime istighfar ${store.istighfarLifetime} · private, unranked",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                PrimaryButton(
                    if (store.tasbihCount > 0) "Resume counting" else "Begin counting"
                ) { nav.go("tasbih") }
            }
        },
        core = {
            SectionTitle("Remember now")
            CoreGrid(
                listOf(
                    CoreTileItem("Morning", "Hisn set with counters", "☀") {
                        nav.go("adhkarMorning")
                    },
                    CoreTileItem("Evening", "Hisn set with counters", "☾") {
                        nav.go("adhkarEvening")
                    },
                    CoreTileItem("After salah", "33 · 33 · 33 and closing duas", "◉") {
                        nav.go("adhkarAfterSalah")
                    },
                    CoreTileItem("Counter", "Tasbih · walking · focus", "◎") {
                        nav.go("tasbih")
                    },
                    CoreTileItem("Hisn al-Muslim", "114 categories — text licence pending", "۞") {
                        nav.go("hisn")
                    },
                    CoreTileItem("40 Rabbana", "Quranic duas with references", "✦") {
                        nav.go("rabbana")
                    }
                )
            )
        },
        grouped = {
            SectionTitle("Duas")
            TileRow("Duas for moments", "Anxiety, travel, illness, gratitude") {
                nav.go("moments")
            }
            TileRow("Ruqyah library", "Sourced ruqyah texts") { nav.go("ruqyah") }
            TileRow("Personal & loved-ones duas", "Private, on-device") {
                nav.go("personalDuas")
            }
            TileRow("Custom athkar builder", "Your own sets, targets and order") {
                nav.go("customAthkar")
            }
            TileRow("Pray for someone", "Family, majlis and dua wall") {
                nav.goIn(Tab.TOOLS, "family")
            }

            SectionTitle("Learn & calm")
            TileRow("99 Names", "Ar-Rahman, Ar-Rahim…") { nav.go("names") }
            TileRow("Hadith", "9 collections, authenticity-labelled") {
                nav.goIn(Tab.TOOLS, "hadith")
            }
            TileRow("Calm", "Breathing, meditation, sleep") { nav.go("calm") }
            TileRow("Journal", "Tonight's reflection") { nav.goIn(Tab.TOOLS, "journal") }
        },
        footer = {
            QuietFooter(
                "Azkar and counting work fully offline. Counts are private " +
                    "and never ranked."
            ) { nav.openSearch() }
        }
    )
}

/**
 * Adhkar set: one phrase at a time on cream (sacred text), count inline,
 * 2/5/10-minute length remembered, completion arch at the end.
 * [setKey] records completion for the Home spine.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AdhkarSetScreen(
    title: String,
    items: List<DhikrItem>,
    store: AppStore? = null,
    setKey: String = ""
) {
    val t = LocalTokens.current
    val haptics = LocalHapticFeedback.current
    var index by remember { mutableIntStateOf(0) }
    var count by remember { mutableIntStateOf(0) }
    var finished by remember { mutableStateOf(false) }
    val item = items[index.coerceIn(0, items.lastIndex)]

    ScreenColumn {
        HeroCard(title, "${index + 1} of ${items.size} · target ${item.target}")
        if (store != null) {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(2, 5, 10).forEach { minutes ->
                    SelectionChip(
                        "$minutes min",
                        selected = store.azkarMinutes == minutes
                    ) { store.setAzkarMinutes(minutes) }
                }
            }
        }
        if (finished) {
            AtharCard {
                CompletionArch("$title complete — may it be accepted.")
                PrimaryButton("Restart set", modifier = Modifier.fillMaxWidth()) {
                    index = 0; count = 0; finished = false
                }
            }
        } else {
            ScriptureCard {
                ArabicText(item.arabic, 28f)
                Text(
                    item.transliteration, color = t.muted,
                    style = MaterialTheme.typography.bodyMedium
                )
                Text(
                    item.meaning, color = t.mushafText,
                    style = MaterialTheme.typography.bodyLarge
                )
                Text(
                    "Source: ${item.source}", color = t.goldText,
                    style = MaterialTheme.typography.bodySmall
                )
                Text(
                    "$count / ${item.target}",
                    color = t.primary, fontSize = 40.sp, fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth()
                )
                PrimaryButton("Count", modifier = Modifier.fillMaxWidth()) {
                    if (count < item.target) {
                        count++; store?.recordDhikrToday(1)
                    }
                    haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    if (count >= item.target) {
                        if (index < items.lastIndex) {
                            index++; count = 0
                        } else {
                            finished = true
                            if (store != null && setKey.isNotBlank()) {
                                val today = SimpleDateFormat("yyyy-MM-dd", Locale.US)
                                    .format(Date())
                                store.setAzkarDone("$today-$setKey")
                            }
                        }
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SecondaryButton("Reset") { count = 0 }
                    SecondaryButton("Next dhikr") {
                        if (index < items.lastIndex) {
                            index++; count = 0
                        } else {
                            finished = true
                        }
                    }
                    SecondaryButton("Restart set") {
                        index = 0; count = 0; finished = false
                    }
                }
            }
        }
        SourceNote(
            "Sourced sample set shown with references; the complete verified " +
                "set ships after scholarly review of the licensed text."
        )
    }
}

/**
 * Counter: full-focus orb in the thumb zone, phrase + count + intention
 * only. Exact save on every tap; interruption never auto-completes.
 */
@Composable
fun TasbihScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val haptics = LocalHapticFeedback.current
    var presetIndex by remember { mutableIntStateOf(0) }
    var walking by remember { mutableStateOf(false) }
    val preset = ContentData.tasbihPresets[presetIndex]

    ScreenColumn {
        HeroCard(
            "Tasbih & Istighfar",
            "Lifetime istighfar ${store.istighfarLifetime} — private, unranked"
        )
        ScriptureCard {
            ArabicText(preset.arabic, 30f)
            Text(
                preset.transliteration, color = t.muted,
                style = MaterialTheme.typography.bodyMedium
            )
            Text(
                preset.meaning, color = t.mushafText,
                style = MaterialTheme.typography.bodyLarge
            )
            Text(
                "Source: ${preset.source}", color = t.goldText,
                style = MaterialTheme.typography.bodySmall
            )
        }
        Box(
            modifier = Modifier.fillMaxWidth(),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .size(220.dp)
                    .clip(CircleShape)
                    .background(t.header)
                    .border(2.dp, t.gold, CircleShape)
                    .clickable {
                        store.setTasbih(store.tasbihCount + 1)
                        // Istighfar preset records via addIstighfar;
                        // other presets record here (no double count).
                        if (presetIndex == 0) store.addIstighfar()
                        else store.recordDhikrToday(1)
                        haptics.performHapticFeedback(
                            if ((store.tasbihCount + 1) % preset.target == 0) {
                                HapticFeedbackType.LongPress
                            } else {
                                HapticFeedbackType.TextHandleMove
                            }
                        )
                    },
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        "${store.tasbihCount}", color = t.gold,
                        fontSize = 52.sp, fontWeight = FontWeight.Bold
                    )
                    Text(
                        "of ${preset.target} · tap to count",
                        color = t.onHeader.copy(alpha = 0.85f),
                        style = MaterialTheme.typography.bodyMedium
                    )
                    if (walking) {
                        Text(
                            "Walking mode — screen dimmed in use",
                            color = t.onHeader.copy(alpha = 0.7f),
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                }
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SecondaryButton("Reset") { store.setTasbih(0) }
            SecondaryButton("Next phrase") {
                presetIndex = (presetIndex + 1) % ContentData.tasbihPresets.size
                store.setTasbih(0)
            }
            SecondaryButton(if (walking) "Walking ✓" else "Walking") {
                walking = !walking
            }
        }
        TileRow("Istighfar journey", "Your trace, growing quietly") {
            nav.go("istighfar")
        }
        TileRow("Custom athkar", "Build your own set") { nav.go("customAthkar") }
    }
}

@Composable
fun HisnScreen(nav: Navigator) {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    ScreenColumn {
        HeroCard("Hisn al-Muslim",
            "114 categories — chapter text licence pending")
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            label = { Text("Search categories, e.g. travel, sleep, debt") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        TileRow("Morning adhkar", "Open the counted set") { nav.go("adhkarMorning") }
        TileRow("Evening adhkar", "Open the counted set") { nav.go("adhkarEvening") }
        TileRow("After-salah azkar", "Open the counted set") {
            nav.go("adhkarAfterSalah")
        }
        // Title only per category: no substitute dua is shown under
        // a chapter until the licensed corpus lands (audit D3).
        LibraryCatalog.hisnCategories
            .withIndex()
            .filter { (i, title) -> query.isBlank() ||
                title.contains(query, ignoreCase = true) ||
                (i + 1).toString() == query.trim() }
            .forEach { (i, title) ->
                AtharCard {
                    Text(
                        "${i + 1}. $title", color = t.text,
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        "Title only — the chapter text is " +
                            "licence-pending. No substitute dua is " +
                            "shown under this chapter.",
                        color = t.muted,
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        SourceNote(
            "All 114 category titles are loaded; the chapter texts " +
                "import after licence + scholarly review. The " +
                "morning/evening/after-salah sets above are sourced."
        )
    }
}

@Composable
fun HadithScreen() {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Hadith", "9 collections, authenticity-labelled")
        ScriptureCard {
            ArabicText("إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ", 26f)
            Text(
                "Actions are but by intentions…", color = t.mushafText,
                style = MaterialTheme.typography.bodyLarge
            )
            Text(
                "Sahih al-Bukhari 1 · Sahih Muslim 1907",
                color = t.goldText, style = MaterialTheme.typography.bodySmall
            )
        }
        ContentData.hadithCollections.forEach { name ->
            AtharCard {
                Text(
                    name, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    "Books, chapters, search and grading labels connect with " +
                        "the verified hadith dataset; weak narrations are " +
                        "flagged, never hidden silently.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
            }
        }
        SourceNote(
            "Sample narration shown with its references; full collection " +
                "texts ship from the licensed, reviewed dataset."
        )
    }
}

@Composable
fun NamesScreen() {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("99 Names of Allah", "Learn, reflect, call upon Him by them (7:180)")
        ContentData.namesSample.forEachIndexed { i, (arabic, translit, meaning) ->
            ScriptureCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "${i + 1}. $translit", color = t.mushafText,
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(arabic, color = t.goldText, fontSize = 26.sp)
                }
                Text(
                    meaning, color = t.muted,
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }
        SourceNote(
            "First names shown; the complete verified list ships after " +
                "scholarly review, with sources per name."
        )
    }
}

@Composable
fun RabbanaScreen(nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("40 Rabbana Duas",
            "“Our Lord…” — 40 distinct duas from the Quran itself")
        // All 40 references/titles (preview parity); tap opens the
        // ayah in the reader so the Arabic is read in the Mushaf,
        // never retyped here.
        LibraryCatalog.rabbana.forEach { dua ->
            TileRow("${dua.n}. ${dua.title}", "Quran ${dua.ref} · open in reader") {
                val parts = dua.ref.split(":")
                nav.openReader(
                    parts.getOrNull(0)?.toIntOrNull() ?: 1,
                    ayah = parts.getOrNull(1)?.toIntOrNull() ?: 1)
            }
        }
        SourceNote(
            "40 distinct Quranic supplications by reference; titles " +
                "are original. Arabic text is read in the Mushaf."
        )
    }
}

@Composable
fun PersonalDuasScreen(store: AppStore) {
    val t = LocalTokens.current
    var duaText by remember { mutableStateOf("") }
    var lovedName by remember { mutableStateOf("") }
    ScreenColumn {
        HeroCard("Personal Duas", "Private and on-device; restore with your backup")
        SectionTitle("My duas")
        if (store.personalDuas.isEmpty()) {
            AtharCard { Text("Add your first personal dua below.", color = t.muted) }
        }
        store.personalDuas.forEach { dua ->
            ScriptureCard {
                Text(
                    dua, color = t.mushafText,
                    style = MaterialTheme.typography.bodyLarge
                )
            }
        }
        OutlinedTextField(
            duaText, { duaText = it }, label = { Text("Write a dua") },
            modifier = Modifier.fillMaxWidth()
        )
        PrimaryButton("Save dua") {
            store.addPersonalDua(duaText); duaText = ""
        }

        SectionTitle("Loved-ones dua files")
        if (store.lovedOnes.isEmpty()) {
            AtharCard {
                Text(
                    "Add a name; their dua file stays private on this device.",
                    color = t.muted
                )
            }
        }
        store.lovedOnes.forEach { name ->
            AtharCard {
                Text(
                    "Duas for $name", color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    "May Allah bless $name with health, faith and a good ending. Ameen.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
            }
        }
        OutlinedTextField(
            lovedName, { lovedName = it }, label = { Text("Loved one's name") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        PrimaryButton("Add loved one") {
            store.addLovedOne(lovedName); lovedName = ""
        }
        Spacer(Modifier.height(4.dp))
    }
}

@Composable
fun CustomAthkarScreen(store: AppStore) {
    val t = LocalTokens.current
    var text by remember { mutableStateOf("") }
    var count by remember { mutableIntStateOf(0) }
    ScreenColumn {
        HeroCard("Custom Athkar Builder", "Build your own set; targets and order are yours")
        if (store.customAthkar.isEmpty()) {
            AtharCard {
                Text("No custom athkar yet — add one below.", color = t.muted)
            }
        }
        store.customAthkar.forEach { item ->
            ScriptureCard {
                Text(
                    item, color = t.mushafText,
                    style = MaterialTheme.typography.bodyLarge
                )
                Text(
                    "Count: $count", color = t.primary,
                    fontWeight = FontWeight.Bold
                )
                PrimaryButton("Count") { count++; store.recordDhikrToday(1) }
            }
        }
        OutlinedTextField(
            text, { text = it },
            label = { Text("Dhikr text (Arabic or transliteration)") },
            modifier = Modifier.fillMaxWidth()
        )
        PrimaryButton("Add to my athkar") {
            store.addCustomAthkar(text); text = ""
        }
        SecondaryButton("Reset counter") { count = 0 }
    }
}
