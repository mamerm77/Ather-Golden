package com.athargolden.app.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.model.LedgerEntry
import com.athargolden.app.service.KhatmahPlanner
import com.athargolden.app.service.QuranService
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
import kotlinx.coroutines.delay

/** Long-tail feature screens: ATHAR 100% + merged apps, honest placeholders. */

@Composable
fun IstighfarScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val level = when {
        store.istighfarLifetime >= 100_000 -> "A garden of light"
        store.istighfarLifetime >= 10_000 -> "A flourishing island"
        store.istighfarLifetime >= 1_000 -> "Young trees taking root"
        store.istighfarLifetime >= 100 -> "First green shoots"
        else -> "A quiet shore, ready"
    }
    ScreenColumn {
        HeroCard("Istighfar Journey", "Your trace (athar), growing quietly")
        AtharCard {
            Text(level, color = t.goldText, style = MaterialTheme.typography.titleLarge)
            Text("Lifetime istighfar: ${store.istighfarLifetime}", color = t.text,
                style = MaterialTheme.typography.headlineMedium)
            Text("Companion ${store.companionName} walks with you. Counts are private, " +
                "never ranked, and share cards can hide numbers entirely.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            ArabicText("أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ", 26f)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("+1") { store.addIstighfar() }
                SecondaryButton("+33") { store.addIstighfar(33) }
                SecondaryButton("+100") { store.addIstighfar(100) }
            }
        }
        TileRow("Companion studio", "Name and style your companion") { nav.go("companion") }
        TileRow("Share card (hide counts)", "Sincerity-first sharing") { nav.go("shareCards") }
        PlaceholderNote("3D island rendering connects in the native build; journey state above is real and persisted.")
    }
}

@Composable
fun CompanionScreen(store: AppStore) {
    val t = LocalTokens.current
    var name by remember { mutableStateOf(store.companionName) }
    ScreenColumn {
        HeroCard("Companion Studio", "A gentle presence, never over your controls")
        AtharCard {
            Text("Companion: ${store.companionName}", color = t.text,
                style = MaterialTheme.typography.titleLarge)
            Text("Safe-zone rule carried from the ATHAR audit: the companion never " +
                "overlays buttons, counters or Mushaf text.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            OutlinedTextField(name, { name = it }, label = { Text("Companion name") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            PrimaryButton("Save name") { if (name.isNotBlank()) store.setCompanion(name.trim()) }
        }
    }
}

@Composable
fun KhatmahScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var days by remember { mutableFloatStateOf(store.khatmahDays.toFloat()) }
    ScreenColumn {
        HeroCard("Khatmah Planner", "Choose a duration; mercy catch-up included")
        AtharCard {
            Text("Finish in ${days.toInt()} days", color = t.text,
                style = MaterialTheme.typography.titleLarge)
            Slider(value = days, onValueChange = { days = it }, valueRange = 7f..365f)
            Text("≈ ${"%.1f".format(KhatmahPlanner.pagesPerDay(days.toInt()))} pages/day " +
                "(604-page Madani Mushaf). Friday Kahf reminder included.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            Text("Current page: ${store.khatmahPage}", color = t.text)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("Save plan") { store.setKhatmah(days.toInt(), store.khatmahPage) }
                SecondaryButton("Read wird") { nav.openReader(store.lastSurah) }
                SecondaryButton("Page +1") {
                    store.setKhatmah(store.khatmahDays, store.khatmahPage + 1)
                }
            }
        }
        PlaceholderNote("Group khatmah and share-wird cards connect with the governed backend; solo planner above is working.")
    }
}

@Composable
fun AyahDeckScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val refs = listOf("94:5", "94:6", "13:28", "2:152", "65:3", "40:60", "14:7", "3:139")
    var index by remember { mutableIntStateOf(0) }
    var arabic by remember { mutableStateOf("") }
    var translation by remember { mutableStateOf("") }
    var flipped by remember { mutableStateOf(false) }
    LaunchedEffect(index) {
        flipped = false
        runCatching {
            val ayah = QuranService.fetchAyah(refs[index], store.translationEdition)
            arabic = ayah.arabic; translation = ayah.translation
        }.onFailure { arabic = ""; translation = "Could not load — check connection." }
    }
    ScreenColumn {
        HeroCard("Ayah Deck", "Flip, reflect, return — card ${index + 1} of ${refs.size}")
        AtharCard {
            Text("Quran ${refs[index]}", color = t.goldText, fontWeight = FontWeight.Bold)
            if (!flipped) {
                if (arabic.isNotBlank()) ArabicText(arabic, 28f)
                else Text("Loading…", color = t.muted)
                PrimaryButton("Flip for meaning") { flipped = true }
            } else {
                Text(translation, color = t.text, style = MaterialTheme.typography.bodyLarge)
                SecondaryButton("Show Arabic") { flipped = false }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SecondaryButton("‹ Prev") { index = (index - 1 + refs.size) % refs.size }
                PrimaryButton("Next card ›") { index = (index + 1) % refs.size }
                SecondaryButton("Read surah") {
                    nav.openReader(refs[index].substringBefore(':').toIntOrNull() ?: 1)
                }
            }
        }
    }
}

@Composable
fun CalmScreen() {
    val t = LocalTokens.current
    var running by remember { mutableStateOf(false) }
    var phase by remember { mutableStateOf("Ready") }
    var cycles by remember { mutableIntStateOf(0) }
    LaunchedEffect(running) {
        while (running) {
            phase = "Breathe in…"; delay(4000)
            if (!running) break
            phase = "Hold…"; delay(4000)
            if (!running) break
            phase = "Breathe out…"; delay(6000)
            cycles++
        }
        if (!running) phase = "Ready"
    }
    ScreenColumn {
        HeroCard("Calm Now", "Breathing, meditation, sleep — presence before productivity")
        AtharCard {
            Text(phase, color = t.primary, fontSize = 30.sp, fontWeight = FontWeight.Bold)
            Text("Cycles completed: $cycles · 4–4–6 breathing", color = t.muted)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton(if (running) "Pause" else "Begin breathing") { running = !running }
                SecondaryButton("Reset") { running = false; cycles = 0 }
            }
        }
        listOf(
            "Morning stillness" to "Guided meditation (licensed audio connects)",
            "Sleep & night adhkar" to "Wind-down with Ayat al-Kursi and Mulk",
            "Anxiety & grief" to "Sourced duas with gentle pacing; never medical advice",
            "Ney/oud ambience" to "Licensed instrumental library connects"
        ).forEach { (title, sub) ->
            AtharCard {
                Text(title, color = t.text, style = MaterialTheme.typography.titleMedium)
                Text(sub, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun FajrAlarmScreen(store: AppStore) {
    val t = LocalTokens.current
    var challenge by remember { mutableStateOf("Solve: 7 + 5 = ?") }
    var answer by remember { mutableStateOf("") }
    var solved by remember { mutableStateOf(false) }
    ScreenColumn {
        HeroCard("Fajr Alarm", "Wake gently, prove awake, pray")
        AtharCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Fajr alarm enabled", color = t.text, modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.titleMedium)
                Switch(checked = store.fajrAlarmEnabled, onCheckedChange = { store.setFajrAlarm(it) })
            }
            Text("Alarm anchors to live Fajr time; exact-alarm scheduling is native " +
                "and permission-gated. Special Fajr adhan sounds join the muezzin library.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
        AtharCard {
            Text("Wake challenge preview", color = t.goldText, fontWeight = FontWeight.Bold)
            Text(challenge, color = t.text, style = MaterialTheme.typography.titleLarge)
            OutlinedTextField(answer, { answer = it }, label = { Text("Answer") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            PrimaryButton("Verify awake") { solved = answer.trim() == "12" }
            if (solved) Text("Awake verified. Fajr is waiting — may Allah bless your morning.",
                color = t.primary, fontWeight = FontWeight.Bold)
            SecondaryButton("New challenge") { challenge = "Type the word: Fajr"; answer = ""; solved = false }
        }
    }
}

@Composable
fun SadaqaScreen(store: AppStore) {
    val t = LocalTokens.current
    var cause by remember { mutableStateOf("") }
    var amount by remember { mutableStateOf("") }
    val total = store.ledger.sumOf { it.amount }
    ScreenColumn {
        HeroCard("Sadaqa Hub", "Give quietly; ledger stays private")
        AtharCard {
            Text("Recorded giving: AED ${"%,.2f".format(total)}", color = t.text,
                style = MaterialTheme.typography.titleLarge)
            Text("This is a private giving ledger (\"wallet\"), not stored money. " +
                "Partner donations connect only with vetted, governed charities; " +
                "no sacred content is ever paywalled.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            OutlinedTextField(cause, { cause = it }, label = { Text("Cause") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            OutlinedTextField(amount, { amount = it.filter { ch -> ch.isDigit() || ch == '.' } },
                label = { Text("Amount (AED)") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            PrimaryButton("Record in ledger") {
                val value = amount.toDoubleOrNull() ?: 0.0
                if (cause.isNotBlank() && value > 0) {
                    store.addLedger(LedgerEntry(System.currentTimeMillis(), cause.trim(), value))
                    cause = ""; amount = ""
                }
            }
        }
        store.ledger.forEach { entry ->
            AtharCard {
                Row(modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(entry.cause, color = t.text, style = MaterialTheme.typography.titleMedium)
                    Text("${entry.currency} ${"%,.2f".format(entry.amount)}", color = t.primary,
                        fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun AcademyScreen(nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Academy & Foundations", "Learn pathways from first letters to deep study")
        listOf(
            "Qaida Noorania" to "Arabic letters and sounds, kids & adults",
            "Foundations of Islam" to "Shahada, salah, wudu, fasting, zakat, Hajj basics",
            "Tajweed rules" to "18 rule families with colour reader",
            "Hifz pathway" to "Spaced review, word marking, teacher sharing",
            "Seerah & history" to "Routes, timelines, collections",
            "Arabic & linguistics" to "Word-by-word, i'rab, morphology, roots"
        ).forEach { (title, sub) ->
            AtharCard {
                Text(title, color = t.text, style = MaterialTheme.typography.titleMedium)
                Text(sub, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PrimaryButton("Kids & Qaida") { nav.go("kids") }
            SecondaryButton("E-library") { nav.go("eLibrary") }
        }
        PlaceholderNote("Curriculum content ships after scholarly review; structure and progress model are specified.")
    }
}

@Composable
fun HifzScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val mastered = store.wordMarks.values.count { it.name == "MASTERED" }
    val needsWork = store.wordMarks.values.count { it.name == "NEEDS_WORK" }
    ScreenColumn {
        HeroCard("Hifz & Recitation Coach", "Memorise with mercy, review with spacing")
        AtharCard {
            Text("Words mastered: $mastered · needs work: $needsWork", color = t.text,
                style = MaterialTheme.typography.titleLarge)
            Text("Mark words in the reader (green tick / red oval), hide verses to " +
                "peek, and review on a spaced schedule.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("Open reader") { nav.openReader(store.lastSurah, "hifz") }
                SecondaryButton("Ayah deck") { nav.go("ayahDeck") }
            }
        }
        PlaceholderNote(
            "AI mistake detection (Tarteel-class) is spike-gated: on-device speech " +
                "recognition only, voice never leaves the phone, teacher sharing opt-in. " +
                "Not claimed working until the spike passes."
        )
    }
}

@Composable
fun AiGuideScreen() {
    val t = LocalTokens.current
    var question by remember { mutableStateOf("") }
    var answer by remember { mutableStateOf("") }
    ScreenColumn {
        HeroCard("Athar Guide", "Guardrailed assistant — sourced, never an \"AI Imam\"")
        AtharCard {
            Text("Ask about features, prayer, or where to find sourced content. " +
                "Fatwa and personal rulings go to qualified scholars (Imam Live).",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            OutlinedTextField(question, { question = it }, label = { Text("Your question") },
                modifier = Modifier.fillMaxWidth())
            PrimaryButton("Ask") {
                answer = when {
                    question.contains("qibla", true) ->
                        "Qibla lives in Prayer → Qibla, with compass, satellite, globe, AR and blind modes."
                    question.contains("zakat", true) ->
                        "Zakat calculator is in Prayer → Zakat: 2.5% above nisab (87.48g gold)."
                    question.contains("mushaf", true) ->
                        "Mushaf Library holds Hafs, Warsh, King Fahd, flowing, tajweed, Qaloon, Indo-Pak and 7 more editions."
                    question.isBlank() -> "Type a question first."
                    else -> "Scripted guide preview: I can point you to sourced content " +
                        "in the Feature Index. Cloud AI answers connect with citations " +
                        "and scholarly guardrails before release."
                }
            }
            if (answer.isNotBlank()) Text(answer, color = t.text,
                style = MaterialTheme.typography.bodyLarge)
        }
    }
}

@Composable
fun MosquesScreen(store: AppStore) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Mosques & Halal", "Nearby prayer spaces and halal food")
        AtharCard {
            Text("Searching around ${store.cityName} (${store.latitude}, ${store.longitude})",
                color = t.text, style = MaterialTheme.typography.titleMedium)
            Text("Mosque guide models, prayer-space details and halal restaurants " +
                "connect with a governed places dataset (verified, no background " +
                "location tracking).",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
        PlaceholderNote("Places data is a backend integration; no invented mosque or restaurant listings are shown.")
    }
}

@Composable
fun ImamLiveScreen() {
    val t = LocalTokens.current
    var question by remember { mutableStateOf("") }
    var submitted by remember { mutableStateOf(false) }
    ScreenColumn {
        HeroCard("Imam Live", "Governed scholar Q&A — named, reviewed, accountable")
        AtharCard {
            Text("Questions go to named qualified scholars with moderation and " +
                "published answers. This is a governed backend service, severable " +
                "if not approved.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
            OutlinedTextField(question, { question = it }, label = { Text("Your question") },
                modifier = Modifier.fillMaxWidth(), minLines = 2)
            PrimaryButton("Submit for review") { submitted = question.isNotBlank() }
            if (submitted) Text("Queued locally for the governed service (not sent yet).",
                color = t.primary, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
fun SimpleInfoScreen(title: String, subtitle: String, body: List<String>, note: String? = null) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard(title, subtitle)
        body.forEach { paragraph ->
            AtharCard {
                Text(paragraph, color = t.text, style = MaterialTheme.typography.bodyLarge)
            }
        }
        if (note != null) PlaceholderNote(note)
    }
}

@Composable
fun PlaylistsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Playlists & Repeat Ranges", "Recitation your way: repeat, speed, ranges")
        if (store.playlists.isEmpty()) {
            AtharCard {
                Text("No playlists yet — tap + Playlist on any ayah in the reader.",
                    color = t.muted)
                PrimaryButton("Open reader") { nav.openReader(store.lastSurah) }
            }
        }
        store.playlists.forEach { playlist ->
            AtharCard {
                Text(playlist.name, color = t.text, style = MaterialTheme.typography.titleMedium)
                Text("${playlist.references.size} ayahs · repeat ×${playlist.repeatCount} · " +
                    "speed ${playlist.speed}×",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium)
                Text(playlist.references.joinToString(", "), color = t.goldText)
            }
        }
        PlaceholderNote("Offline surah audio packs download with licensed reciter files; streaming audio is live in the reader.")
    }
}

@Composable
fun DailyPlanScreen(nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Daily Plan & Blessed Times", "A gentle rhythm for the week")
        listOf(
            "Friday" to "Surah Al-Kahf (18), Jumu'ah card, salawat",
            "Tuesday night" to "Surah Al-Mulk (67) before sleep",
            "Daily" to "Morning/evening adhkar, wird page, istighfar",
            "Last third of night" to "Tahajjud and dua — Night/Tahajjud design pack",
            "Islamic events" to "Hijri calendar, Ramadan, Eid, Hajj season"
        ).forEach { (day, plan) ->
            AtharCard {
                Text(day, color = t.goldText, fontWeight = FontWeight.Bold)
                Text(plan, color = t.text, style = MaterialTheme.typography.bodyLarge)
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PrimaryButton("Read Al-Kahf") { nav.openReader(18) }
            SecondaryButton("Read Al-Mulk") { nav.openReader(67) }
        }
    }
}

@Composable
fun CataloguesScreen(store: AppStore) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Catalogues", "Reciters, translations, tafsirs — honest counts")
        SectionTitle("Reciters (sample manifest)")
        ContentData.recitersSample.forEach { (name, edition) ->
            AtharCard(onClick = { store.setReciter(edition) }) {
                Row(modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(name, color = t.text)
                    if (store.reciterEdition == edition) Text("✓", color = t.primary,
                        fontWeight = FontWeight.Bold)
                }
            }
        }
        SectionTitle("Translations (sample manifest)")
        ContentData.translationsSample.forEach { (name, edition) ->
            AtharCard(onClick = { store.setTranslation(edition) }) {
                Row(modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(name, color = t.text)
                    if (store.translationEdition == edition) Text("✓", color = t.primary,
                        fontWeight = FontWeight.Bold)
                }
            }
        }
        SectionTitle("Tafsirs (sample manifest)")
        ContentData.tafsirSample.forEach { name ->
            AtharCard(onClick = { store.setTafsir(name) }) {
                Row(modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(name, color = t.text)
                    if (store.tafsirName == name) Text("✓", color = t.primary,
                        fontWeight = FontWeight.Bold)
                }
            }
        }
        PlaceholderNote(
            "200 reciters / 60 translations / 70 tafsirs are licensed-catalogue " +
                "goals. Counts shown always come from the real manifest."
        )
    }
}

@Composable
fun ProgressScreen(store: AppStore) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Progress", "Your trace at a glance — private, unranked")
        AtharCard {
            Text("Istighfar lifetime: ${store.istighfarLifetime}", color = t.text,
                style = MaterialTheme.typography.titleMedium)
            Text("Khatmah page: ${store.khatmahPage}/604 · plan ${store.khatmahDays} days",
                color = t.text, style = MaterialTheme.typography.titleMedium)
            Text("Prayers today: ${store.prayedToday.size}/5", color = t.text,
                style = MaterialTheme.typography.titleMedium)
            Text("Ramadan fasts: ${store.ramadanFastDays.size}/30 · voluntary fasts: ${store.fastingDays}",
                color = t.text, style = MaterialTheme.typography.titleMedium)
            Text("Bookmarks: ${store.bookmarks.size} · journal entries: ${store.journal.size}",
                color = t.text, style = MaterialTheme.typography.titleMedium)
            Text("Reading engagement time and gift-pool mechanics are specified " +
                "ethically: time with Quran, never vanity points.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
    }
}

@Composable
fun OnboardingScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Welcome to ATHAR Golden", "Golden design main · all good features, one app")
        listOf(
            "1. Prayer & Qibla" to "Live times, Hijri, forbidden windows, every Qibla mode",
            "2. Quran & Mushafs" to "14 editions — Hafs, Warsh, Fahd, Qaloon, Indo-Pak…",
            "3. Dhikr & duas" to "Simplified azkar, Hisn, Rabbana, personal duas",
            "4. Your journey" to "Istighfar island, khatmah, tracker, journal, Legacy",
            "5. Make it yours" to "17 design packs, languages, simple mode"
        ).forEach { (title, sub) ->
            AtharCard {
                Text(title, color = t.text, style = MaterialTheme.typography.titleMedium)
                Text(sub, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        PrimaryButton("Begin") {
            store.setOnboarded(true)
            nav.selectTab(com.athargolden.app.ui.Tab.HOME)
        }
    }
}
