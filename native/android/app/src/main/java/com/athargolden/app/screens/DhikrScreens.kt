package com.athargolden.app.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.model.DhikrItem
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.ArabicText
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PlaceholderNote
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.TileRow

/** Dhikr hub: adhkar sets, Hisn, hadith, 99 Names, calm, seerah, kids, car. */
@Composable
fun DhikrHubScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        HeroCard("Dhikr", "Simplified listing and counting, sourced texts")
        TileRow("Morning adhkar", "Hisn al-Muslim set with counters") { nav.go("adhkarMorning") }
        TileRow("Evening adhkar", "Hisn al-Muslim set with counters") { nav.go("adhkarEvening") }
        TileRow("After-salah azkar", "33×33×33 and closing duas") { nav.go("adhkarAfterSalah") }
        TileRow("Tasbih & istighfar", "Lifetime ${store.istighfarLifetime} · walking mode") { nav.go("tasbih") }
        TileRow("Hisn al-Muslim", "132 chapters, grouped") { nav.go("hisn") }
        TileRow("Hadith", "9 collections") { nav.go("hadith") }
        TileRow("99 Names", "Ar-Rahman, Ar-Rahim…") { nav.go("names") }
        TileRow("40 Rabbana duas", "Quranic duas with references") { nav.go("rabbana") }
        TileRow("Personal & loved-ones duas", "Private, on-device") { nav.go("personalDuas") }
        TileRow("Custom athkar builder", "Your own sets") { nav.go("customAthkar") }
        TileRow("Ruqyah library", "Sourced ruqyah texts") { nav.go("ruqyah") }
        TileRow("Calm Now", "Breathing, meditation, sleep") { nav.go("calm") }
        TileRow("Seerah", "Routes and collections") { nav.go("seerah") }
        TileRow("Kids stories & Qaida", "Stories, Noorania basics") { nav.go("kids") }
        TileRow("Car mode", "Hands-free listening") { nav.go("car") }
    }
}

@Composable
fun AdhkarSetScreen(title: String, items: List<DhikrItem>) {
    val t = LocalTokens.current
    var index by remember { mutableIntStateOf(0) }
    var count by remember { mutableIntStateOf(0) }
    val item = items[index.coerceIn(0, items.lastIndex)]

    ScreenColumn {
        HeroCard(title, "${index + 1} of ${items.size} · target ${item.target}")
        AtharCard {
            ArabicText(item.arabic, 28f)
            Text(item.transliteration, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            Text(item.meaning, color = t.text, style = MaterialTheme.typography.bodyLarge)
            Text("Source: ${item.source}", color = t.goldText,
                style = MaterialTheme.typography.bodyMedium)
            Text(
                "$count / ${item.target}",
                color = t.primary, fontSize = 34.sp, fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth()
            )
            PrimaryButton("Count", modifier = Modifier.fillMaxWidth()) {
                if (count < item.target) count++
                if (count >= item.target && index < items.lastIndex) {
                    index++; count = 0
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SecondaryButton("Reset") { count = 0 }
                SecondaryButton("Next dhikr") {
                    if (index < items.lastIndex) { index++; count = 0 }
                }
                SecondaryButton("Restart set") { index = 0; count = 0 }
            }
        }
        PlaceholderNote(
            "Sample set shown; the complete verified set ships after scholarly " +
                "review of the licensed text."
        )
    }
}

@Composable
fun TasbihScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var presetIndex by remember { mutableIntStateOf(0) }
    val preset = ContentData.tasbihPresets[presetIndex]
    ScreenColumn {
        HeroCard("Tasbih & Istighfar", "Lifetime istighfar ${store.istighfarLifetime} — private, unranked")
        AtharCard {
            ArabicText(preset.arabic, 28f)
            Text(preset.transliteration, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            Text(preset.meaning, color = t.text, style = MaterialTheme.typography.bodyLarge)
            Text("Source: ${preset.source}", color = t.goldText,
                style = MaterialTheme.typography.bodyMedium)
            Text(
                "${store.tasbihCount} / ${preset.target}",
                color = t.primary, fontSize = 40.sp, fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth()
            )
            PrimaryButton("Tap to count", modifier = Modifier.fillMaxWidth()) {
                store.setTasbih(store.tasbihCount + 1)
                if (presetIndex == 0) store.addIstighfar()
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SecondaryButton("Reset") { store.setTasbih(0) }
                SecondaryButton("Next preset") {
                    presetIndex = (presetIndex + 1) % ContentData.tasbihPresets.size
                    store.setTasbih(0)
                }
                SecondaryButton("Walking tasbih") { nav.go("walking") }
            }
        }
        TileRow("Istighfar island journey", "Companion ${store.companionName} grows with your trace") {
            nav.go("istighfar")
        }
    }
}

@Composable
fun HisnScreen() {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Hisn al-Muslim", "132 chapters — Fortress of the Muslim")
        PlaceholderNote(
            "Chapter groups below; full 132-chapter verified text imports after " +
                "scholarly review. Morning/evening/after-salah sample sets are live in Dhikr."
        )
        ContentData.hisnChapterGroups.forEachIndexed { i, group ->
            AtharCard {
                Text("${i + 1}. $group", color = t.text, style = MaterialTheme.typography.titleMedium)
                Text("Sourced duas with references; count context preserved per chapter.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun HadithScreen() {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Hadith", "9 collections, authenticity-labelled")
        AtharCard {
            ArabicText("إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ", 26f)
            Text("Actions are but by intentions…", color = t.text,
                style = MaterialTheme.typography.bodyLarge)
            Text("Sahih al-Bukhari 1 · Sahih Muslim 1907 — sample; full texts licensed/reviewed.",
                color = t.goldText, style = MaterialTheme.typography.bodyMedium)
        }
        ContentData.hadithCollections.forEach { name ->
            AtharCard {
                Text(name, color = t.text, style = MaterialTheme.typography.titleMedium)
                Text("Books, chapters, search and grading labels connect with the " +
                    "verified hadith dataset; weak narrations are flagged, never hidden silently.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun NamesScreen() {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("99 Names of Allah", "Learn, reflect, call upon Him by them (7:180)")
        PlaceholderNote("Sample of 12 shown; complete verified list after scholarly review.")
        ContentData.namesSample.forEachIndexed { i, (arabic, translit, meaning) ->
            AtharCard {
                Row(modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("${i + 1}. $translit", color = t.text,
                        style = MaterialTheme.typography.titleMedium)
                    Text(arabic, color = t.goldText, fontSize = 24.sp)
                }
                Text(meaning, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun RabbanaScreen() {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("40 Rabbana Duas", "“Our Lord…” — duas from the Quran itself")
        PlaceholderNote("Sample with references shown; full 40 after scholarly review.")
        ContentData.rabbanaSample.forEach { dua ->
            AtharCard {
                Text(dua.title, color = t.goldText, fontWeight = FontWeight.Bold)
                ArabicText(dua.arabic, 24f)
                Text(dua.translation, color = t.text, style = MaterialTheme.typography.bodyLarge)
                Text(dua.source, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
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
            AtharCard { Text(dua, color = t.text, style = MaterialTheme.typography.bodyLarge) }
        }
        OutlinedTextField(duaText, { duaText = it }, label = { Text("Write a dua") },
            modifier = Modifier.fillMaxWidth())
        PrimaryButton("Save dua") { store.addPersonalDua(duaText); duaText = "" }

        SectionTitle("Loved-ones dua files")
        if (store.lovedOnes.isEmpty()) {
            AtharCard { Text("Add a name; their dua file stays private on this device.", color = t.muted) }
        }
        store.lovedOnes.forEach { name ->
            AtharCard {
                Text("Duas for $name", color = t.text, style = MaterialTheme.typography.titleMedium)
                Text("May Allah bless $name with health, faith and a good ending. Ameen.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        OutlinedTextField(lovedName, { lovedName = it }, label = { Text("Loved one's name") },
            modifier = Modifier.fillMaxWidth(), singleLine = true)
        PrimaryButton("Add loved one") { store.addLovedOne(lovedName); lovedName = "" }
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
            AtharCard { Text("No custom athkar yet — add one below.", color = t.muted) }
        }
        store.customAthkar.forEach { item ->
            AtharCard {
                Text(item, color = t.text, style = MaterialTheme.typography.bodyLarge)
                Text("Count: $count", color = t.primary, fontWeight = FontWeight.Bold)
                PrimaryButton("Count") { count++ }
            }
        }
        OutlinedTextField(text, { text = it }, label = { Text("Dhikr text (Arabic or transliteration)") },
            modifier = Modifier.fillMaxWidth())
        PrimaryButton("Add to my athkar") { store.addCustomAthkar(text); text = "" }
        SecondaryButton("Reset counter") { count = 0 }
    }
}
