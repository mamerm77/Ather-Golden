package com.athargolden.app.screens

import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.data.FeaturePlacement
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.model.LedgerEntry
import com.athargolden.app.service.KhatmahPlanner
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.ArabicText
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.CompletionArch
import com.athargolden.app.ui.FrameStrength
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.ScriptureCard
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.SelectionChip
import com.athargolden.app.ui.SourceNote
import com.athargolden.app.ui.Tab
import com.athargolden.app.ui.TileRow
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * Contextual and long-tail screens, each a designed place with one
 * primary action. Gated/unlicensed features (dreams, live Q&A, QuranTV,
 * Hajj guide) are absent from production navigation entirely.
 */

// MARK: Search Everything (utility overlay, no tab)

@Composable
fun SearchEverythingScreen(store: AppStore, nav: Navigator, initialQuery: String = "") {
    val t = LocalTokens.current
    var query by remember { mutableStateOf(initialQuery) }
    val features = FeaturePlacement.searchProduction(query)
    val surahs = if (query.isBlank()) emptyList() else SurahCatalog.search(query)

    ScreenColumn {
        HeroCard("Search everything", "Features first — try “zakat”, “kahf”, “hisn”")
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            label = { Text("Search features, surahs, duas") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        if (query.isBlank()) {
            SectionTitle("Quick doors")
            TileRow("Zakat calculator", "Me · Giving") { nav.goIn(Tab.TOOLS, "zakat") }
            TileRow("Surah Al-Kahf", "Quran · 18") {
                nav.openReader(18, store.selectedEditionId)
            }
            TileRow("Morning adhkar", "Dhikr · due now") {
                nav.goIn(Tab.TOOLS, "adhkarMorning")
            }
            TileRow("Look & Feel", "Me · design packs") {
                nav.goIn(Tab.TOOLS, "lookAndFeel")
            }
        }
        if (features.isNotEmpty()) {
            SectionTitle("Features")
            features.forEach { placed ->
                TileRow(
                    placed.feature.name,
                    "${placed.home.label} · ${placed.tier.name}"
                ) { nav.openFeature(placed) }
            }
        }
        if (surahs.isNotEmpty()) {
            SectionTitle("Surahs")
            surahs.take(12).forEach { surah ->
                TileRow(
                    "${surah.number}. ${surah.englishName} · ${surah.arabicName}",
                    "${surah.ayahCount} ayahs · Juz ${surah.startJuz}"
                ) { nav.openReader(surah.number, store.selectedEditionId) }
            }
        }
        if (query.isNotBlank() && features.isEmpty() && surahs.isEmpty()) {
            AtharCard {
                Text(
                    "Nothing found for “$query”. Try a feature name, a surah, " +
                        "or a word like “mercy” in Quran → Index.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
            }
        }
    }
}

// MARK: Onboarding — 7 steps, no account wall, explainer before permission

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun OnboardingScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var step by remember { mutableIntStateOf(1) }
    var intention by remember { mutableStateOf("") }

    fun finish(beginIstighfar: Boolean) {
        store.setOnboarded(true)
        nav.back() // pop the replay route if present; no-op on first run
        // Landing page on app open (and after onboarding): Dashboard.
        nav.popToRoot(Tab.DASHBOARD)
        nav.selectTab(Tab.DASHBOARD)
        if (beginIstighfar) nav.go("istighfar")
    }

    ScreenColumn {
        Text(
            "Step $step of 7", color = t.muted,
            style = MaterialTheme.typography.bodySmall
        )
        when (step) {
            1 -> {
                HeroCard(
                    "Welcome to Quran Tayiba",
                    "Your day of worship, in order: prayer, azkar, wird, " +
                        "ayah, istighfar. No account needed."
                )
                ScriptureCard {
                    ArabicText("أثر", 40f, color = t.goldText)
                    Text(
                        "Golden design main · Dashboard landing, then " +
                            "Books, Audio, Alerts, Tools, Quran. Sacred " +
                            "content free forever.",
                        color = t.mushafText,
                        style = MaterialTheme.typography.bodyLarge
                    )
                }
                PrimaryButton("Begin", modifier = Modifier.fillMaxWidth()) { step = 2 }
            }
            2 -> {
                HeroCard("Language", "Arabic and RTL are first-class, not an afterthought")
                ContentData.languages.take(6).forEach { lang ->
                    TileRow(
                        lang + if (store.language == lang) "  ✓" else "",
                        if (lang.startsWith("English") ||
                            lang.contains("Arabic") || lang.contains("Urdu")
                        ) {
                            "Reviewed"
                        } else {
                            "Draft — labelled until reviewed"
                        }
                    ) { store.setLanguage(lang) }
                }
                PrimaryButton("Continue", modifier = Modifier.fillMaxWidth()) { step = 3 }
                SecondaryButton("Skip", modifier = Modifier.fillMaxWidth()) { step = 3 }
            }
            3 -> {
                HeroCard(
                    "Location & method",
                    "Prayer times need a place. A labelled city preset is " +
                        "always shown — never silent wrong times."
                )
                AtharCard {
                    Text(
                        "Current: ${store.cityName}", color = t.text,
                        style = MaterialTheme.typography.titleMedium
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
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            "Asr: Hanafi school", color = t.text,
                            modifier = Modifier.weight(1f)
                        )
                        Switch(
                            checked = store.asrHanafi,
                            onCheckedChange = { store.setAsrHanafi(it) }
                        )
                    }
                    Text(
                        "Precise GPS is requested only if you choose it in " +
                            "Settings; manual cities always work.",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium
                    )
                }
                PrimaryButton("Continue", modifier = Modifier.fillMaxWidth()) { step = 4 }
                SecondaryButton("Skip — keep ${store.cityName}", modifier = Modifier.fillMaxWidth()) {
                    step = 4
                }
            }
            4 -> {
                HeroCard(
                    "Notifications & adhan",
                    "One gentle call at each prayer, opening the exact task. " +
                        "No marketing, no shame."
                )
                AtharCard {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            "Fajr alarm", color = t.text,
                            modifier = Modifier.weight(1f),
                            style = MaterialTheme.typography.titleMedium
                        )
                        Switch(
                            checked = store.fajrAlarmEnabled,
                            onCheckedChange = { store.setFajrAlarm(it) }
                        )
                    }
                    Text(
                        "Permission is asked by Android only when you enable " +
                            "this. Declining keeps the countdown on Home.",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium
                    )
                }
                PrimaryButton("Continue", modifier = Modifier.fillMaxWidth()) { step = 5 }
                SecondaryButton("Skip", modifier = Modifier.fillMaxWidth()) { step = 5 }
            }
            5 -> {
                HeroCard(
                    "Privacy & offline",
                    "Guest first. Your counts, journal and letters stay on " +
                        "this device."
                )
                AtharCard {
                    Text(
                        "• No ads in worship, no tracking SDKs\n" +
                            "• Microphone off unless you start recitation practice\n" +
                            "• Prayer, azkar and counting work offline\n" +
                            "• Share cards hide counts by default",
                        color = t.text, style = MaterialTheme.typography.bodyLarge
                    )
                }
                PrimaryButton("Understood", modifier = Modifier.fillMaxWidth()) { step = 6 }
            }
            6 -> {
                HeroCard(
                    "Look, companion, edition",
                    "Golden main. Change any of this later in Me → Look & Feel."
                )
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelectionChip("Golden", selected = store.themePackId == "golden") {
                        store.setThemePack("golden"); store.setDarkMode(false)
                    }
                    SelectionChip("Light", selected = !store.darkMode) {
                        store.setDarkMode(false)
                    }
                    SelectionChip("Night", selected = store.darkMode) {
                        store.setDarkMode(true)
                    }
                }
                AtharCard {
                    Text(
                        "Companion: ${store.companionName}", color = t.text,
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        "A gentle presence in a safe zone — never over your " +
                            "controls, counter or Mushaf text.",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium
                    )
                }
                ContentData.mushafEditions.filter { it.productionVisible }
                    .forEach { edition ->
                        TileRow(
                            edition.name +
                                if (edition.id == store.selectedEditionId) "  ✓" else "",
                            edition.riwayah
                        ) { store.setSelectedEdition(edition.id) }
                    }
                PrimaryButton("Continue", modifier = Modifier.fillMaxWidth()) { step = 7 }
            }
            else -> {
                HeroCard(
                    "Your first morning",
                    "Fajr → morning azkar → wird → daily ayah → istighfar. " +
                        "Home keeps that order for you."
                )
                OutlinedTextField(
                    intention, { intention = it },
                    label = { Text("Today's intention (private)") },
                    modifier = Modifier.fillMaxWidth()
                )
                PrimaryButton(
                    "Begin istighfar", modifier = Modifier.fillMaxWidth()
                ) { finish(beginIstighfar = true) }
                SecondaryButton(
                    "Go to Home", modifier = Modifier.fillMaxWidth()
                ) { finish(beginIstighfar = false) }
            }
        }
        if (step > 1) {
            SecondaryButton("‹ Back", modifier = Modifier.fillMaxWidth()) { step-- }
        }
    }
}

// MARK: Istighfar, companion, khatmah, deck, calm, Fajr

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
        ScriptureCard {
            Text(level, color = t.goldText, style = MaterialTheme.typography.titleLarge)
            ArabicText("أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ", 28f)
            Text(
                "Lifetime istighfar: ${store.istighfarLifetime}",
                color = t.mushafText, style = MaterialTheme.typography.headlineMedium
            )
            Text(
                "Companion ${store.companionName} walks with you. Counts are " +
                    "private, never ranked, and share cards hide numbers " +
                    "by default.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            PrimaryButton("+1 Astaghfirullah", modifier = Modifier.fillMaxWidth()) {
                store.addIstighfar()
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SecondaryButton("+33") { store.addIstighfar(33) }
                SecondaryButton("+100") { store.addIstighfar(100) }
                SecondaryButton("Counter") { nav.goIn(Tab.TOOLS, "tasbih") }
            }
        }
        TileRow("Companion studio", "Name and style your companion") {
            nav.goIn(Tab.TOOLS, "companion")
        }
        TileRow("Share card (hide counts)", "Sincerity-first sharing") {
            nav.goIn(Tab.TOOLS, "shareStudio")
        }
    }
}

@Composable
fun CompanionScreen(store: AppStore) {
    val t = LocalTokens.current
    var name by remember { mutableStateOf(store.companionName) }
    ScreenColumn {
        HeroCard("Companion Studio", "A gentle presence, never over your controls")
        AtharCard {
            Text(
                "Companion: ${store.companionName}", color = t.text,
                style = MaterialTheme.typography.titleLarge
            )
            Text(
                "Safe-zone rule from the audit: the companion never " +
                    "overlays buttons, counters or Mushaf text, and hides " +
                    "in the reader, counter and prayer.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            OutlinedTextField(
                name, { name = it }, label = { Text("Companion name") },
                modifier = Modifier.fillMaxWidth(), singleLine = true
            )
            PrimaryButton("Save name") {
                if (name.isNotBlank()) store.setCompanion(name.trim())
            }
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
            Text(
                "Finish in ${days.toInt()} days", color = t.text,
                style = MaterialTheme.typography.titleLarge
            )
            Slider(value = days, onValueChange = { days = it }, valueRange = 7f..365f)
            Text(
                "≈ ${"%.1f".format(KhatmahPlanner.pagesPerDay(days.toInt()))} " +
                    "pages/day (604-page Madani Mushaf). Friday Kahf " +
                    "reminder included.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            Text("Current wird page: ${store.khatmahPage}", color = t.text)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("Save plan") {
                    store.setKhatmah(days.toInt(), store.khatmahPage)
                }
                SecondaryButton("Read wird") {
                    nav.openReader(
                        store.lastSurah, store.selectedEditionId, store.lastAyah
                    )
                }
                SecondaryButton("Page +1") {
                    store.setKhatmah(store.khatmahDays, store.khatmahPage + 1)
                    val today = SimpleDateFormat("yyyy-MM-dd", Locale.US)
                        .format(Date())
                    store.setWirdDone(today)
                }
            }
            Text(
                "Missed days spread gently over the rest — catch-up by " +
                    "choice, never debt.",
                color = t.muted, style = MaterialTheme.typography.bodySmall
            )
        }
        TileRow("Family khatmah", "Read together, privately") {
            nav.goIn(Tab.TOOLS, "family")
        }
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
        }.onFailure {
            arabic = ""; translation = "Could not load — check connection."
        }
    }
    ScreenColumn {
        HeroCard("Ayah Deck", "Flip, reflect, return — card ${index + 1} of ${refs.size}")
        ScriptureCard(frame = FrameStrength.FULL) {
            Text(
                "Quran ${refs[index]}", color = t.goldText,
                fontWeight = FontWeight.Bold
            )
            if (!flipped) {
                if (arabic.isNotBlank()) {
                    ArabicText(arabic, 28f)
                } else {
                    Text("Loading…", color = t.muted)
                }
                PrimaryButton("Flip for meaning") { flipped = true }
            } else {
                Text(
                    translation, color = t.mushafText,
                    style = MaterialTheme.typography.bodyLarge
                )
                SecondaryButton("Show Arabic") { flipped = false }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SecondaryButton("‹ Prev") {
                    index = (index - 1 + refs.size) % refs.size
                }
                PrimaryButton("Next card ›") { index = (index + 1) % refs.size }
                SecondaryButton("Read surah") {
                    nav.openReader(
                        refs[index].substringBefore(':').toIntOrNull() ?: 1,
                        store.selectedEditionId,
                        refs[index].substringAfter(':').toIntOrNull() ?: 1
                    )
                }
            }
        }
    }
}

@Composable
fun DailyArchiveScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val fmt = SimpleDateFormat("EEE d MMM", Locale.getDefault())
    ScreenColumn {
        HeroCard("Past Days", "The daily ayah archive, kept")
        (0..13).forEach { daysAgo ->
            val cal = Calendar.getInstance().apply {
                add(Calendar.DAY_OF_YEAR, -daysAgo)
            }
            val ref = QuranService.dailyRef(daysAgo)
            TileRow(
                "${if (daysAgo == 0) "Today" else fmt.format(cal.time)} · Quran $ref",
                "Open in the reader"
            ) {
                nav.openReader(
                    ref.substringBefore(':').toIntOrNull() ?: 1,
                    store.selectedEditionId,
                    ref.substringAfter(':').toIntOrNull() ?: 1
                )
            }
        }
        Text(
            "Editorial rotation of ${QuranService.dailyRefs.size} ayahs; " +
                "each opens at its exact reference.",
            color = t.muted, style = MaterialTheme.typography.bodySmall
        )
    }
}

@Composable
fun AyahHeartScreen(store: AppStore, nav: Navigator) {
    val feelings = listOf(
        "Anxious" to "13:28",
        "Grieving" to "2:156",
        "Grateful" to "14:7",
        "Overwhelmed" to "94:5",
        "Seeking forgiveness" to "39:53",
        "Needing patience" to "2:153"
    )
    ScreenColumn {
        HeroCard("Ayah for My Heart", "A verse for what you carry today")
        feelings.forEach { (feeling, ref) ->
            TileRow(feeling, "Quran $ref — read in context") {
                nav.openReader(
                    ref.substringBefore(':').toIntOrNull() ?: 1,
                    store.selectedEditionId,
                    ref.substringAfter(':').toIntOrNull() ?: 1
                )
            }
        }
        SourceNote(
            "Editorially chosen, sourced ayahs. This is companionship, " +
                "not medical or psychological treatment."
        )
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
        HeroCard("Calm", "Breathing, meditation, sleep — presence before productivity")
        AtharCard {
            Text(
                phase, color = t.primary, fontSize = 30.sp,
                fontWeight = FontWeight.Bold
            )
            Text("Cycles completed: $cycles · 4–4–6 breathing", color = t.muted)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton(if (running) "Pause" else "Begin breathing") {
                    running = !running
                }
                SecondaryButton("Reset") { running = false; cycles = 0 }
            }
        }
        listOf(
            "Morning stillness" to "Guided stillness with morning adhkar",
            "Sleep & night adhkar" to "Wind-down with Ayat al-Kursi and Al-Mulk",
            "Anxiety & grief" to "Sourced duas with gentle pacing; never medical advice"
        ).forEach { (title, sub) ->
            AtharCard {
                Text(
                    title, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(sub, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun FajrAlarmScreen(store: AppStore) {
    val t = LocalTokens.current
    var answer by remember { mutableStateOf("") }
    var solved by remember { mutableStateOf(false) }
    var challenge by remember { mutableStateOf("Solve: 7 + 5 = ?") }
    ScreenColumn {
        HeroCard("Fajr Alarm", "Wake gently, prove awake, pray")
        AtharCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "Fajr alarm enabled", color = t.text,
                    modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.titleMedium
                )
                Switch(
                    checked = store.fajrAlarmEnabled,
                    onCheckedChange = { store.setFajrAlarm(it) }
                )
            }
            Text(
                "Anchored to live Fajr time for ${store.cityName}; " +
                    "exact-alarm scheduling is native and permission-gated.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
        }
        AtharCard {
            Text(
                "Wake challenge preview", color = t.goldText,
                fontWeight = FontWeight.Bold
            )
            Text(
                challenge, color = t.text,
                style = MaterialTheme.typography.titleLarge
            )
            OutlinedTextField(
                answer, { answer = it }, label = { Text("Answer") },
                modifier = Modifier.fillMaxWidth(), singleLine = true
            )
            PrimaryButton("Verify awake") {
                solved = answer.trim() == "12" ||
                    answer.trim().equals("Fajr", ignoreCase = true)
            }
            if (solved) {
                CompletionArch("Awake verified. Fajr is waiting — may Allah bless your morning.")
            }
            SecondaryButton("New challenge") {
                challenge = "Type the word: Fajr"; answer = ""; solved = false
            }
        }
    }
}

// MARK: Giving, learn, hifz, guide

@Composable
fun GivingScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var cause by remember { mutableStateOf("") }
    var amount by remember { mutableStateOf("") }
    val total = store.ledger.sumOf { it.amount }
    ScreenColumn {
        HeroCard("Giving", "Zakat, sadaqa and a private ledger")
        TileRow("Zakat calculator", "2.5% above nisab, assumptions shown") {
            nav.go("zakat")
        }
        AtharCard {
            Text(
                "Recorded giving: AED ${"%,.2f".format(total)}", color = t.text,
                style = MaterialTheme.typography.titleLarge
            )
            Text(
                "A private ledger, not stored money. Partner donations " +
                    "connect only with vetted, governed charities; sacred " +
                    "content is never paywalled.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            OutlinedTextField(
                cause, { cause = it }, label = { Text("Cause") },
                modifier = Modifier.fillMaxWidth(), singleLine = true
            )
            OutlinedTextField(
                amount,
                { amount = it.filter { ch -> ch.isDigit() || ch == '.' } },
                label = { Text("Amount (AED)") },
                modifier = Modifier.fillMaxWidth(), singleLine = true
            )
            PrimaryButton("Record in ledger") {
                val value = amount.toDoubleOrNull() ?: 0.0
                if (cause.isNotBlank() && value > 0) {
                    store.addLedger(
                        LedgerEntry(System.currentTimeMillis(), cause.trim(), value)
                    )
                    cause = ""; amount = ""
                }
            }
        }
        store.ledger.forEach { entry ->
            AtharCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        entry.cause, color = t.text,
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        "${entry.currency} ${"%,.2f".format(entry.amount)}",
                        color = t.primary, fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}

@Composable
fun AcademyScreen(nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Learn", "Pathways from first letters to deep study")
        listOf(
            "Qaida Noorania" to "Arabic letters and sounds, kids & adults",
            "Foundations of Islam" to "Shahada, salah, wudu, fasting, zakat, Hajj basics",
            "Tajweed rules" to "Rule families with the colour reader",
            "Hifz pathway" to "Spaced review, word marking, teacher sharing",
            "Seerah & history" to "Routes, timelines, collections",
            "Arabic & linguistics" to "Word-by-word, i'rab, morphology, roots"
        ).forEach { (title, sub) ->
            AtharCard {
                Text(
                    title, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(sub, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PrimaryButton("Kids & Qaida") { nav.go("kids") }
            SecondaryButton("E-library") { nav.go("eLibrary") }
            SecondaryButton("Seerah") { nav.go("seerah") }
        }
        SourceNote(
            "Curriculum structure is in place; lesson content ships after " +
                "scholarly review, with sources per lesson."
        )
    }
}

@Composable
fun SeerahScreen(nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Seerah", "Routes, timeline and collections")
        listOf(
            "Makkah years" to "Birth, prophethood, patience under pressure",
            "The Hijrah" to "The journey to Madinah and the first community",
            "Madinah years" to "Mosque, charter, battles, mercy in victory",
            "Farewell sermon" to "The final address and its trusts"
        ).forEach { (title, sub) ->
            AtharCard {
                Text(
                    title, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(sub, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        TileRow("Hadith collections", "The Sunnah, authenticity-labelled") {
            nav.go("hadith")
        }
        SourceNote(
            "Original writing, scholarly reviewed before the illustrated " +
                "routes and collections ship. No copied artwork."
        )
    }
}

@Composable
fun KidsScreen(nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Kids & Qaida", "Stories, letters, gentle memorisation")
        listOf(
            "Qaida Noorania" to "Letters and sounds, step by step",
            "Prophet stories" to "Original words, safeguarding-reviewed",
            "Short surahs" to "Al-Fatiha to An-Nas, listen and repeat",
            "Daily duas" to "Waking, eating, leaving home — with sources"
        ).forEach { (title, sub) ->
            AtharCard {
                Text(
                    title, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(sub, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        PrimaryButton("Open Al-Fatiha in the reader") {
            nav.openReader(1, "large-print", 1)
        }
        SourceNote(
            "No ads, no chat, no external links in kids mode. Original " +
                "illustration only; safeguarding review gate applies."
        )
    }
}

@Composable
fun ELibraryScreen() {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("E-Library", "Books and long-form reading")
        listOf(
            "Foundations texts" to "Belief, prayer, fasting — reviewed primers",
            "Seerah volumes" to "Long-form biography with sources",
            "Dua & adhkar collections" to "Hisn and beyond, verified texts",
            "Family & character" to "Mercy, patience, gratitude in daily life"
        ).forEach { (title, sub) ->
            AtharCard {
                Text(
                    title, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(sub, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        SourceNote(
            "Books open with licensed files and offline reading. No " +
                "pirated texts, ever."
        )
    }
}

@Composable
fun RuqyahScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        HeroCard("Ruqyah Library", "Sourced ruqyah from Quran and Sunnah")
        TileRow("Al-Fatiha", "Quran 1 — the Opening") {
            nav.openReader(1, store.selectedEditionId, 1)
        }
        TileRow("Ayat al-Kursi", "Quran 2:255") {
            nav.openReader(2, store.selectedEditionId, 255)
        }
        TileRow("Al-Ikhlas · Al-Falaq · An-Nas", "Quran 112–114, the Mu'awwidhat") {
            nav.openReader(112, store.selectedEditionId, 1)
        }
        TileRow("Morning & evening adhkar", "Counted sets with sources") {
            nav.goIn(Tab.TOOLS, "adhkarMorning")
        }
        SourceNote(
            "Ruqyah is presented as worship with references, never as " +
                "medical treatment claims. The full verified set ships " +
                "after scholarly review."
        )
    }
}

@Composable
fun MomentsScreen(nav: Navigator) {
    val t = LocalTokens.current
    val moments = listOf(
        Triple(
            "Anxiety",
            "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
            "Allah is sufficient for us, and He is the best Disposer of affairs. (3:173)"
        ),
        Triple(
            "Gratitude",
            "الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ",
            "Praise be to Allah, by whose blessing good deeds are completed. (Ibn Majah)"
        ),
        Triple(
            "Travel",
            "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ",
            "Glory to Him who has subjected this to us. (43:13, Hisn al-Muslim)"
        ),
        Triple(
            "Illness",
            "اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ اشْفِ أَنْتَ الشَّافِي",
            "O Allah, Lord of mankind, remove the harm and heal; You are the Healer. (Bukhari, Muslim)"
        )
    )
    ScreenColumn {
        HeroCard("Duas for Moments", "The right dua, at the right moment")
        moments.forEach { (moment, arabic, meaning) ->
            ScriptureCard {
                Text(moment, color = t.goldText, fontWeight = FontWeight.Bold)
                ArabicText(arabic, 24f)
                Text(
                    meaning, color = t.mushafText,
                    style = MaterialTheme.typography.bodyLarge
                )
            }
        }
        TileRow("Hisn al-Muslim", "114 categories — text licence pending") {
            nav.goIn(Tab.TOOLS, "hisn")
        }
        TileRow("Personal duas", "Your own words, private") {
            nav.goIn(Tab.TOOLS, "personalDuas")
        }
    }
}

@Composable
fun HifzScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val mastered = store.wordMarks.values.count { it.name == "MASTERED" }
    val needsWork = store.wordMarks.values.count { it.name == "NEEDS_WORK" }
    ScreenColumn {
        HeroCard("Hifz", "Memorise with mercy, review with spacing")
        AtharCard {
            Text(
                "Words mastered: $mastered · needs work: $needsWork",
                color = t.text, style = MaterialTheme.typography.titleLarge
            )
            Text(
                "Mark words in Memorise mode (green = mastered, red = " +
                    "needs work), hide verses to peek, and return to the " +
                    "exact ayah every time.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PrimaryButton("Open Memorise mode") {
                    nav.openReader(
                        store.lastSurah, "hifz", store.lastAyah,
                        com.athargolden.app.model.ReaderMode.MEMORISE
                    )
                }
                SecondaryButton("Ayah deck") { nav.goIn(Tab.TOOLS, "ayahDeck") }
            }
        }
        SourceNote(
            "Recitation listening, when it ships, is on-device only with " +
                "explicit consent — your voice never leaves the phone, " +
                "and teacher sharing is opt-in."
        )
    }
}

@Composable
fun GuideScreen(nav: Navigator) {
    val t = LocalTokens.current
    var question by remember { mutableStateOf("") }
    var answer by remember { mutableStateOf("") }
    ScreenColumn {
        HeroCard("Guide", "Guardrailed help — sourced, never an “AI Imam”")
        AtharCard {
            Text(
                "Ask where things live, or how a feature works. Fatwa and " +
                    "personal rulings belong to qualified scholars.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            OutlinedTextField(
                question, { question = it }, label = { Text("Your question") },
                modifier = Modifier.fillMaxWidth()
            )
            PrimaryButton("Ask") {
                answer = when {
                    question.contains("qibla", true) ->
                        "Qibla lives in Prayer → Qibla, with compass, map, " +
                            "globe, AR and blind modes."
                    question.contains("zakat", true) ->
                        "Zakat is in Me → Giving → Zakat calculator: 2.5% " +
                            "above nisab (87.48g gold), assumptions shown."
                    question.contains("mushaf", true) ||
                        question.contains("edition", true) ->
                        "Editions live in Quran → Editions. Your exact ayah " +
                            "is preserved when you switch."
                    question.contains("design", true) ||
                        question.contains("theme", true) ||
                        question.contains("look", true) ->
                        "Design packs live in Me → Look & Feel. Golden is " +
                            "the main design."
                    question.contains("azkar", true) ||
                        question.contains("adhkar", true) ->
                        "Due azkar are on Home and in Dhikr, counted inline " +
                            "with exact resume."
                    question.isBlank() -> "Type a question first."
                    else -> "Try Search everything (Home, Quran or Me) — " +
                        "features are indexed by name and synonym, so " +
                        "“zakat” finds the calculator."
                }
            }
            if (answer.isNotBlank()) {
                Text(answer, color = t.text, style = MaterialTheme.typography.bodyLarge)
            }
            SecondaryButton("Search everything") { nav.openSearch(question) }
        }
    }
}

// MARK: Family, share, downloads, sources, playlists, plan, catalogues, progress

@Composable
fun FamilyScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var name by remember { mutableStateOf("") }
    var duaFor by remember { mutableStateOf("") }
    ScreenColumn {
        HeroCard("Family & Majlis", "Gather, read together, pray for one another")
        AtharCard {
            Text(
                "Family circle", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            if (store.lovedOnes.isEmpty()) {
                Text(
                    "Add the people you make dua for. Their files stay " +
                        "private on this device.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
            }
            store.lovedOnes.forEach { person ->
                Text("• $person", color = t.text)
            }
            OutlinedTextField(
                name, { name = it }, label = { Text("Name") },
                modifier = Modifier.fillMaxWidth(), singleLine = true
            )
            PrimaryButton("Add to circle") {
                store.addLovedOne(name); name = ""
            }
        }
        AtharCard {
            Text(
                "Shared wird", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Your khatmah is at page ${store.khatmahPage}/604 over " +
                    "${store.khatmahDays} days. Read the same portion " +
                    "together; counts stay private.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            SecondaryButton("Khatmah planner") { nav.goIn(Tab.QURAN, "khatmah") }
        }
        AtharCard {
            Text(
                "Pray for someone", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            OutlinedTextField(
                duaFor, { duaFor = it },
                label = { Text("A dua for someone (private)") },
                modifier = Modifier.fillMaxWidth(), minLines = 2
            )
            PrimaryButton("Save dua") {
                store.addPersonalDua(duaFor); duaFor = ""
            }
            Text(
                "Dua wall and majlis gathering join with the governed, " +
                    "moderated backend — private by default, no vanity counts.",
                color = t.muted, style = MaterialTheme.typography.bodySmall
            )
        }
    }
}

@Composable
fun ShareStudioScreen(store: AppStore) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var arabic by remember { mutableStateOf("") }
    var translation by remember { mutableStateOf("") }
    var ref by remember { mutableStateOf("") }
    LaunchedEffect(Unit) {
        runCatching {
            val (r, ayah) = QuranService.fetchDailyAyah(store.translationEdition)
            ref = r; arabic = ayah.arabic; translation = ayah.translation
        }.onFailure { translation = "Could not load today's ayah — check connection." }
    }
    ScreenColumn {
        HeroCard("Share Studio", "Beautiful, sincerity-first ayah cards")
        ScriptureCard(frame = FrameStrength.FULL) {
            Text(
                "Quran $ref", color = t.goldText, fontWeight = FontWeight.Bold
            )
            if (arabic.isNotBlank()) ArabicText(arabic, 28f)
            Text(
                translation, color = t.mushafText,
                style = MaterialTheme.typography.bodyLarge
            )
            Text(
                "Source: Uthmani text · ${store.translationEdition}",
                color = t.muted, style = MaterialTheme.typography.bodySmall
            )
        }
        AtharCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "Hide counts on share", color = t.text,
                    modifier = Modifier.weight(1f)
                )
                Switch(
                    checked = store.hideCountsOnShare,
                    onCheckedChange = { store.setHideCountsOnShare(it) }
                )
            }
            PrimaryButton("Share ayah", modifier = Modifier.fillMaxWidth()) {
                val text = buildString {
                    append(arabic)
                    append("\n\n")
                    append(translation)
                    append("\n— Quran $ref")
                    if (!store.hideCountsOnShare) append("\nShared from Quran Tayiba")
                }
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_TEXT, text)
                }
                context.startActivity(Intent.createChooser(intent, "Share ayah"))
            }
            Text(
                "Greeting cards and wird cards use the same framed " +
                    "templates, with shaping-verified Arabic and alt text.",
                color = t.muted, style = MaterialTheme.typography.bodySmall
            )
        }
    }
}

@Composable
fun DownloadsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Downloads & Storage", "Offline first for worship")
        AtharCard {
            Text(
                "On this device", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Bookmarks ${store.bookmarks.size} · playlists " +
                    "${store.playlists.size} · journal ${store.journal.size} · " +
                    "legacy letters ${store.legacyLetters.size}",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            Text(
                "Prayer settings, azkar sets, counters and positions are " +
                    "stored locally and work offline.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
        }
        AtharCard {
            val context = androidx.compose.ui.platform.LocalContext.current
            var cachedPages by androidx.compose.runtime.remember {
                androidx.compose.runtime.mutableIntStateOf(
                    MushafSvgCache.cachedCount(context))
            }
            Text(
                "Printed Mushaf pages", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                "$cachedPages of 604 Madinah pages cached on this " +
                    "device for offline reading. Pages download as " +
                    "you read (neighbours are prefetched); the full " +
                    "set is about 422 MB, so it is never bundled.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            if (cachedPages > 0) {
                SecondaryButton("Clear printed-page cache") {
                    MushafSvgCache.clear(context); cachedPages = 0
                }
            }
        }
        SectionTitle("Editions available")
        ContentData.mushafEditions.filter { it.productionVisible }.forEach { edition ->
            TileRow(edition.name, "${edition.riwayah} · ${edition.kind}") {
                nav.openMushaf(edition.id)
            }
        }
        AtharCard {
            Text(
                "Home-screen widget", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                "The Quran Tayiba widget opens prayer times and today's ayah. " +
                    "It shows no worship totals.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
        }
        SourceNote(
            "Audio packs and further editions download when their licensed " +
                "files are in place, with size shown before download and " +
                "resumable transfers."
        )
    }
}

@Composable
fun SourcesScreen() {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Sources & Review", "Where every text comes from")
        listOf(
            "Printed Mushaf" to "Mushaf al-Madinah pages: quran-ws/" +
                "quran-svg (KFQC Hafs), 604 SVG pages from cdn.quran.ws " +
                "v1.1.1, cached on-device as you read.",
            "Quran text" to "Uthmani text via AlQuran Cloud (KFGQPC " +
                "Uthmanic Hafs fallback page); other riwayah texts " +
                "join per edition, never substituted.",
            "Nearby places" to "OpenStreetMap via Overpass; data " +
                "\u00A9 OpenStreetMap contributors, ODbL.",
            "Prayer times" to "Aladhan calculation with your chosen " +
                "method, Asr school and Hijri adjustment; confirm with " +
                "your local masjid.",
            "Adhkar & duas" to "Hisn al-Muslim sets with references shown " +
                "per item; full corpus after scholarly review.",
            "Hadith" to "Nine collections, authenticity-labelled; weak " +
                "narrations flagged, never hidden silently.",
            "Design" to "Original Quran Tayiba language. No other app's " +
                "name, artwork, translations, tafsir or audio is copied.",
            "Privacy" to "Guest first, on-device records, no ads, no " +
                "tracking, sacred content free forever."
        ).forEach { (title, body) ->
            AtharCard {
                Text(
                    title, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(body, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun PlaylistsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Playlists & Repeat Ranges", "Recitation your way: repeat, speed, ranges")
        if (store.playlists.isEmpty()) {
            AtharCard {
                Text(
                    "No playlists yet — tap an ayah in the reader, then + Playlist.",
                    color = t.muted
                )
                PrimaryButton("Open reader") {
                    nav.openReader(
                        store.lastSurah, store.selectedEditionId, store.lastAyah
                    )
                }
            }
        }
        store.playlists.forEach { playlist ->
            AtharCard {
                Text(
                    playlist.name, color = t.text,
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    "${playlist.references.size} ayahs · repeat " +
                        "×${playlist.repeatCount} · speed ${playlist.speed}×",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                Text(playlist.references.joinToString(", "), color = t.goldText)
            }
        }
        TileRow("Bookmarks", "${store.bookmarks.size} saved ayahs") {
            nav.go("bookmarks")
        }
        SourceNote(
            "Streaming audio is live in the reader; offline surah packs " +
                "download with licensed reciter files."
        )
    }
}

@Composable
fun DailyPlanScreen(nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Daily Plan & Blessed Times", "A gentle rhythm for the week")
        listOf(
            "Friday" to "Surah Al-Kahf (18), Jumu'ah, salawat",
            "Nightly" to "Surah Al-Mulk (67) before sleep",
            "Daily" to "Morning/evening adhkar, wird page, istighfar",
            "Last third of night" to "Tahajjud and dua — Night appearance",
            "Sacred days" to "Hijri calendar, Ramadan, Eid, Hajj season"
        ).forEach { (day, plan) ->
            AtharCard {
                Text(day, color = t.goldText, fontWeight = FontWeight.Bold)
                Text(
                    plan, color = t.text,
                    style = MaterialTheme.typography.bodyLarge
                )
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PrimaryButton("Read Al-Kahf") { nav.openReader(18) }
            SecondaryButton("Read Al-Mulk") { nav.openReader(67) }
            SecondaryButton("Events") { nav.goIn(Tab.TOOLS, "events") }
        }
    }
}

@Composable
fun CataloguesScreen(store: AppStore) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Catalogues", "Reciters, translations, tafsirs — honest counts")
        SectionTitle("Reciters available today")
        ContentData.recitersSample.forEach { (name, edition) ->
            AtharCard(onClick = { store.setReciter(edition) }) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(name, color = t.text)
                    if (store.reciterEdition == edition) {
                        Text("✓", color = t.primary, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
        SectionTitle("Translations available today")
        ContentData.translationsSample.forEach { (name, edition) ->
            AtharCard(onClick = { store.setTranslation(edition) }) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(name, color = t.text)
                    if (store.translationEdition == edition) {
                        Text("✓", color = t.primary, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
        SectionTitle("Tafsirs")
        ContentData.tafsirSample.forEach { name ->
            AtharCard(onClick = { store.setTafsir(name) }) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(name, color = t.text)
                    if (store.tafsirName == name) {
                        Text("✓", color = t.primary, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
        SourceNote(
            "Counts always come from the real licensed manifest — never " +
                "from a target. Tafseer text opens in Study with source " +
                "and review badge per book."
        )
    }
}

@Composable
fun ProgressScreen(store: AppStore) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Progress", "Your trace at a glance — private, unranked")
        AtharCard {
            Text(
                "Istighfar lifetime: ${store.istighfarLifetime}", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Khatmah page: ${store.khatmahPage}/604 · plan ${store.khatmahDays} days",
                color = t.text, style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Prayers today: ${store.prayedToday.size}/5" +
                    if (store.excusedToday.isNotEmpty()) {
                        " · excused ${store.excusedToday.size}"
                    } else {
                        ""
                    },
                color = t.text, style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Ramadan fasts: ${store.ramadanFastDays.size}/30 · " +
                    "voluntary fasts: ${store.fastingDays}",
                color = t.text, style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Bookmarks: ${store.bookmarks.size} · journal entries: " +
                    "${store.journal.size} · words mastered: " +
                    store.wordMarks.values.count { it.name == "MASTERED" },
                color = t.text, style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Descriptive, never a numbers game: no streak shame, no " +
                    "leaderboards, no virtual currency. Missed days are " +
                    "neutral ink; excused days are honoured.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
        }
    }
}
