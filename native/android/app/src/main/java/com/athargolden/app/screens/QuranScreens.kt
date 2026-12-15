package com.athargolden.app.screens

import android.media.MediaPlayer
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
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
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.model.Ayah
import com.athargolden.app.model.Bookmark
import com.athargolden.app.model.WordMark
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.ArabicText
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.ErrorState
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.LoadingState
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PlaceholderNote
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.TileRow

/** Quran hub: search, 114 surahs, Mushaf library, study tools. */
@Composable
fun QuranHubScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    var searchHits by remember { mutableStateOf<List<QuranService.SearchHit>>(emptyList()) }
    var searching by remember { mutableStateOf(false) }
    var searchError by remember { mutableStateOf<String?>(null) }

    ScreenColumn {
        HeroCard("Quran", "114 surahs · 14 Mushaf editions · Golden study desk")
        TileRow("Mushaf Library", "Hafs · Warsh · Fahd · flowing · tajweed · Qaloon · Indo-Pak…") {
            nav.go("mushafLibrary")
        }
        TileRow("Continue: Surah ${store.lastSurah}", "Last read ayah ${store.lastAyah}") {
            nav.openReader(store.lastSurah)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SecondaryButton("Ayah deck") { nav.go("ayahDeck") }
            SecondaryButton("Hifz & coach") { nav.go("hifz") }
            SecondaryButton("Academy") { nav.go("academy") }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SecondaryButton("Root Galaxy") { nav.go("rootGalaxy") }
            SecondaryButton("QuranTV") { nav.go("quranTv") }
            SecondaryButton("Playlists") { nav.go("playlists") }
        }

        SectionTitle("Search the Quran (English translation)")
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            label = { Text("e.g. mercy, patience") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        PrimaryButton(if (searching) "Searching…" else "Search") {
            if (query.isNotBlank()) searching = true
        }
        LaunchedEffect(searching) {
            if (searching) {
                runCatching { searchHits = QuranService.search(query) }
                    .onFailure { searchError = it.message }
                searching = false
            }
        }
        searchError?.let { ErrorState(it) { searchError = null } }
        searchHits.take(20).forEach { hit ->
            AtharCard(onClick = {
                hit.reference.substringBefore(':').toIntOrNull()?.let { nav.openReader(it) }
            }) {
                Text("${hit.surahName} ${hit.reference}", color = t.goldText,
                    fontWeight = FontWeight.Bold)
                Text(hit.text, color = t.text, style = MaterialTheme.typography.bodyMedium)
            }
        }

        SectionTitle("Surahs")
        val surahs = SurahCatalog.search(query)
        surahs.forEach { surah ->
            TileRow(
                "${surah.number}. ${surah.englishName}",
                "${surah.ayahCount} ayahs · Juz ${surah.startJuz} · Page ${surah.startPage}"
            ) { nav.openReader(surah.number) }
        }
    }
}

/** Mushaf library: all 14 editions, each with its own saved position. */
@Composable
fun MushafLibraryScreen(store: AppStore, nav: Navigator) {
    ScreenColumn {
        HeroCard("Mushaf Library", "Every ATHAR Mushaf + Qaloon, Indo-Pak and study editions")
        PlaceholderNote(
            "Scanned page images and Warsh/Qaloon page text connect with licensed " +
                "sources in the release build; Hafs text is live via AlQuran Cloud. " +
                "Warsh/Qaloon are never substituted with Hafs text."
        )
        ContentData.mushafEditions.forEach { edition ->
            TileRow(
                edition.name,
                "${edition.riwayah} · ${edition.script} · ${edition.kind}" +
                    if (edition.pages > 0) " · saved page ${store.mushafPositions[edition.id] ?: 1}/604" else ""
            ) { nav.openMushaf(edition.id) }
        }
    }
}

/** Single Mushaf edition: page navigation, position persistence, reader entry. */
@Composable
fun MushafScreen(store: AppStore, nav: Navigator, editionId: String) {
    val t = LocalTokens.current
    val edition = ContentData.mushafEditions.firstOrNull { it.id == editionId }
        ?: ContentData.mushafEditions.first()
    var page by remember(editionId) { mutableStateOf(store.mushafPositions[editionId] ?: 1) }
    val surahHere = SurahCatalog.all.lastOrNull { it.startPage <= page } ?: SurahCatalog.all.first()

    ScreenColumn {
        HeroCard(edition.name, "${edition.riwayah} · ${edition.script}")
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(18.dp))
                .background(t.mushafPage)
                .border(2.dp, t.gold, RoundedCornerShape(18.dp))
                .padding(20.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Page $page of 604 · near Surah ${surahHere.number} ${surahHere.englishName}",
                    color = t.goldText, fontWeight = FontWeight.Bold)
                if (edition.id in listOf("flowing", "tajweed", "hafs-madani", "night", "large-print", "hifz")) {
                    ArabicText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", 30f)
                    Text(
                        "Live Uthmani text opens in the reader below; licensed scanned " +
                            "page image for this edition connects before release.",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium
                    )
                } else {
                    Text(
                        "Licensed ${edition.name} page images/text required — honest " +
                            "placeholder. No other riwayah is substituted.",
                        color = t.mushafText, style = MaterialTheme.typography.bodyLarge
                    )
                }
            }
        }
        PlaceholderNote(edition.licensingNote)
        Text("Page", color = t.text, fontWeight = FontWeight.SemiBold)
        Slider(
            value = page.toFloat(),
            onValueChange = { page = it.toInt().coerceIn(1, 604) },
            onValueChangeFinished = { store.setMushafPosition(editionId, page) },
            valueRange = 1f..604f
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SecondaryButton("‹ Prev") {
                page = (page - 1).coerceAtLeast(1); store.setMushafPosition(editionId, page)
            }
            SecondaryButton("Next ›") {
                page = (page + 1).coerceAtMost(604); store.setMushafPosition(editionId, page)
            }
            PrimaryButton("Open reader") { nav.openReader(surahHere.number, editionId) }
        }
        TileRow("Bookmarks", "${store.bookmarks.size} saved") { nav.go("bookmarks") }
    }
}

@Composable
fun BookmarksScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        HeroCard("Bookmarks", "Saved ayahs with notes, on-device")
        if (store.bookmarks.isEmpty()) {
            AtharCard {
                Text("No bookmarks yet. Tap Bookmark on any ayah in the reader.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        store.bookmarks.forEach { b ->
            val surah = SurahCatalog.surah(b.surah)
            TileRow("${surah?.englishName ?: "Surah"} ${b.surah}:${b.ayah}",
                "Edition ${b.editionId}" + if (b.note.isNotBlank()) " · ${b.note}" else "") {
                nav.openReader(b.surah, b.editionId)
            }
        }
    }
}

/**
 * Reader: Uthmani Arabic, translation, per-ayah audio, reciter/translation/
 * tafsir pickers, customisable toolbar, word marking (green tick / red oval),
 * hide-verses hifz mode, bookmarks, playlist add, font size.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ReaderScreen(store: AppStore, nav: Navigator, surahNumber: Int, editionId: String) {
    val t = LocalTokens.current
    val surah = SurahCatalog.surah(surahNumber) ?: SurahCatalog.all.first()
    var ayahs by remember { mutableStateOf<List<Ayah>>(emptyList()) }
    var error by remember { mutableStateOf<String?>(null) }
    var reloadTick by remember { mutableStateOf(0) }
    var showToolbar by remember { mutableStateOf(true) }
    val player = remember { MediaPlayer() }
    DisposableEffect(Unit) { onDispose { runCatching { player.release() } } }

    LaunchedEffect(surahNumber, store.translationEdition, store.reciterEdition, reloadTick) {
        error = null
        runCatching {
            ayahs = QuranService.fetchSurah(surahNumber, store.translationEdition, store.reciterEdition)
            store.setLastRead(surahNumber, ayahs.firstOrNull()?.numberInSurah ?: 1)
        }.onFailure { error = it.message ?: "Network error" }
    }

    ScreenColumn {
        HeroCard(
            "${surah.number}. ${surah.englishName}",
            "${surah.ayahCount} ayahs · Juz ${surah.startJuz} · edition $editionId"
        )
        if (editionId == "tajweed") {
            PlaceholderNote(
                "Tajweed colours (madd/ghunna/qalqalah/idgham/ikhfa) apply from " +
                    "reviewer-confirmed markup in the licensed build; text below is live Uthmani."
            )
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Toolbar", color = t.text, modifier = Modifier.weight(1f))
            Switch(checked = showToolbar, onCheckedChange = { showToolbar = it })
        }
        if (showToolbar) {
            PickerRow(
                label = "Reciter",
                options = ContentData.recitersSample,
                selectedEdition = store.reciterEdition
            ) { store.setReciter(it) }
            PickerRow(
                label = "Translation",
                options = ContentData.translationsSample,
                selectedEdition = store.translationEdition
            ) { store.setTranslation(it) }
            PickerRow(
                label = "Tafsir",
                options = ContentData.tafsirSample.map { it to it },
                selectedEdition = store.tafsirName
            ) { store.setTafsir(it) }
            Text("Arabic size ${store.arabicFontSize.toInt()}sp", color = t.muted)
            Slider(
                value = store.arabicFontSize,
                onValueChange = { store.setArabicFontSize(it) },
                valueRange = 18f..44f
            )
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Hide verses (hifz peek)", color = t.text, modifier = Modifier.weight(1f))
                Switch(checked = store.hideVerses, onCheckedChange = { store.setHideVerses(it) })
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Transliteration", color = t.text, modifier = Modifier.weight(1f))
                Switch(
                    checked = store.showTransliteration,
                    onCheckedChange = { store.setShowTransliteration(it) }
                )
            }
            PlaceholderNote(
                "Catalogue honesty: picker shows the sample manifest; 200 reciters / " +
                    "60 translations / 70 tafsirs are licensed-catalogue goals, not claimed live."
            )
        }

        when {
            error != null -> ErrorState(error!!) { reloadTick++ }
            ayahs.isEmpty() -> LoadingState("Loading Surah ${surah.englishName}…")
            else -> ayahs.forEach { ayah ->
                AtharCard {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("${surah.number}:${ayah.numberInSurah}", color = t.goldText,
                            fontWeight = FontWeight.Bold)
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            SecondaryButton("▶ Audio") {
                                if (ayah.audioUrl.isNotBlank()) {
                                    runCatching {
                                        player.reset()
                                        player.setDataSource(ayah.audioUrl)
                                        player.prepareAsync()
                                        player.setOnPreparedListener { it.start() }
                                    }
                                }
                            }
                            SecondaryButton(
                                if (store.isBookmarked(surah.number, ayah.numberInSurah))
                                    "★ Saved" else "☆ Bookmark"
                            ) {
                                store.toggleBookmark(
                                    Bookmark(surah.number, ayah.numberInSurah, editionId)
                                )
                            }
                            SecondaryButton("+ Playlist") {
                                store.addPlaylist("My playlist", "${surah.number}:${ayah.numberInSurah}")
                            }
                        }
                    }
                    if (store.hideVerses) {
                        Text("Verse hidden — recite, then tap to peek.",
                            color = t.muted, style = MaterialTheme.typography.bodyMedium)
                        var peek by remember(ayah.globalNumber) { mutableStateOf(false) }
                        if (peek) ArabicText(ayah.arabic, store.arabicFontSize)
                        SecondaryButton(if (peek) "Hide" else "Peek") { peek = !peek }
                    } else {
                        // Word-by-word marking: tap cycles mastered (green) / needs work (red)
                        FlowRow(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End
                        ) {
                            ayah.words.forEachIndexed { index, word ->
                                val key = "${surah.number}:${ayah.numberInSurah}:$index"
                                val mark = store.wordMarks[key] ?: WordMark.NONE
                                val bg = when (mark) {
                                    WordMark.MASTERED -> Color(0xFF0E7A4A).copy(alpha = 0.22f)
                                    WordMark.NEEDS_WORK -> Color(0xFFC0392B).copy(alpha = 0.22f)
                                    WordMark.NONE -> Color.Transparent
                                }
                                Box(
                                    modifier = Modifier
                                        .padding(2.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(bg)
                                        .clickable { store.cycleWordMark(key) }
                                        .padding(horizontal = 4.dp, vertical = 2.dp)
                                ) {
                                    Text(word, color = t.mushafText,
                                        fontSize = store.arabicFontSize.sp)
                                }
                            }
                        }
                        Text("Tap a word: green = mastered, red = needs work (your convention).",
                            color = t.muted, style = MaterialTheme.typography.bodyMedium)
                    }
                    if (ayah.translation.isNotBlank()) {
                        Text(ayah.translation, color = t.text,
                            style = MaterialTheme.typography.bodyLarge)
                    }
                    if (store.showTransliteration) {
                        Text(
                            "Transliteration connects from the licensed word-by-word " +
                                "dataset; not machine-generated here.",
                            color = t.muted, style = MaterialTheme.typography.bodyMedium
                        )
                    }
                    Text("Tafsir: ${store.tafsirName} — licensed text connects in release build.",
                        color = t.muted, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
        Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (surah.number > 1) SecondaryButton("‹ Prev surah") { nav.openReader(surah.number - 1, editionId) }
            if (surah.number < 114) PrimaryButton("Next surah ›") { nav.openReader(surah.number + 1, editionId) }
        }
    }
}

@Composable
private fun PickerRow(
    label: String,
    options: List<Pair<String, String>>,
    selectedEdition: String,
    onPick: (String) -> Unit
) {
    val t = LocalTokens.current
    var expanded by remember { mutableStateOf(false) }
    val selectedName = options.firstOrNull { it.second == selectedEdition }?.first ?: selectedEdition
    Box {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(t.surface)
                .border(1.dp, t.border, RoundedCornerShape(12.dp))
                .clickable { expanded = true }
                .padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(label, color = t.muted, fontWeight = FontWeight.SemiBold)
            Text("$selectedName ▾", color = t.text)
        }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            options.forEach { (name, edition) ->
                DropdownMenuItem(
                    text = { Text(name) },
                    onClick = { onPick(edition); expanded = false }
                )
            }
        }
    }
}
