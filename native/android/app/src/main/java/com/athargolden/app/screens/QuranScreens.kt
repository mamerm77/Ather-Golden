package com.athargolden.app.screens

import android.content.Intent
import android.media.MediaPlayer
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.model.Ayah
import com.athargolden.app.model.Bookmark
import com.athargolden.app.model.ReaderMode
import com.athargolden.app.model.WordMark
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
import com.athargolden.app.ui.ArchBand
import com.athargolden.app.ui.ArabicText
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.CoreGrid
import com.athargolden.app.ui.CoreTileItem
import com.athargolden.app.ui.ErrorState
import com.athargolden.app.ui.FrameStrength
import com.athargolden.app.ui.GoldFrame
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.HubColumn
import com.athargolden.app.ui.LoadingState
import com.athargolden.app.ui.Medallion
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.QuranText
import com.athargolden.app.ui.QuietFooter
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.ScriptureCard
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.SelectionChip
import com.athargolden.app.ui.SourceNote
import com.athargolden.app.ui.Tab
import com.athargolden.app.ui.TileRow

/**
 * Quran sequence (blueprint 4.3): hub -> index -> edition sheet ->
 * one unified reader (modes preserve the exact ayah) -> ayah panel
 * sheet -> study. Library catalogue data holds 14 editions; only
 * licensed/live-text editions appear in production.
 */
@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun QuranHubScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var showEditions by remember { mutableStateOf(false) }
    val lastSurah = SurahCatalog.surah(store.lastSurah)
    val edition = ContentData.mushafEditions
        .firstOrNull { it.id == store.selectedEditionId }

    HubColumn(
        simpleMode = store.simpleMode,
        resume = {
            AtharCard {
                Text(
                    "Continue reading", color = t.muted,
                    style = MaterialTheme.typography.bodySmall
                )
                Text(
                    "${lastSurah?.englishName ?: "Al-Faatiha"} ${store.lastSurah}:${store.lastAyah}",
                    color = t.text, style = MaterialTheme.typography.titleLarge
                )
                if (lastSurah != null) {
                    ArabicText(lastSurah.arabicName, 26f, color = t.goldText)
                }
                Text(
                    "Edition: ${edition?.name ?: "Hafs"} · wird page ${store.khatmahPage}/604",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                PrimaryButton("Resume ${store.lastSurah}:${store.lastAyah}") {
                    nav.openReader(
                        store.lastSurah, store.selectedEditionId, store.lastAyah,
                        runCatching { ReaderMode.valueOf(store.readerMode) }
                            .getOrDefault(ReaderMode.MUSHAF)
                    )
                }
            }
        },
        core = {
            SectionTitle("Read, listen, study, memorise")
            CoreGrid(
                listOf(
                    CoreTileItem("Index", "114 surahs · juz · page", "☰") {
                        nav.go("surahIndex")
                    },
                    CoreTileItem("Editions", edition?.name ?: "Mushaf library", "۞") {
                        showEditions = true
                    },
                    CoreTileItem("Khatmah & wird", "Page ${store.khatmahPage} of 604", "◈") {
                        nav.go("khatmah")
                    },
                    CoreTileItem("Hifz", "Word marking · hide & peek", "✦") {
                        nav.go("hifz")
                    },
                    CoreTileItem("Audio & playlists", "Reciters · repeat ranges", "▶") {
                        nav.go("playlists")
                    },
                    CoreTileItem("Study", "Tafseer · translation · words", "✎") {
                        nav.go("study")
                    }
                )
            )
        },
        grouped = {
            SectionTitle("Read")
            TileRow(
                "Mushaf library",
                ContentData.mushafEditions.filter { it.productionVisible }
                    .joinToString(" · ") { it.name }
            ) { nav.go("mushafLibrary") }
            TileRow("Bookmarks", "${store.bookmarks.size} saved ayahs") {
                nav.go("bookmarks")
            }
            TileRow("Ayah deck", "Flip, reflect, return") { nav.goIn(Tab.TOOLS, "ayahDeck") }
            TileRow("Daily ayah archive", "Past days, kept") {
                nav.goIn(Tab.TOOLS, "dailyArchive")
            }

            SectionTitle("Study & memorise")
            TileRow("Tafseer & translation", store.tafsirName) { nav.go("study") }
            TileRow(
                "Tajweed reader",
                "Colour rules from reviewer-confirmed markup"
            ) { nav.openReader(store.lastSurah, "tajweed", store.lastAyah) }
            TileRow("Catalogues", "Reciters, translations, tafsirs — honest counts") {
                nav.go("catalogues")
            }
            TileRow("Hifz & word marking", "Mastered / needs-work, your convention") {
                nav.go("hifz")
            }

            SectionTitle("Learn")
            TileRow("Academy & Qaida", "Letters, pathways, foundations") {
                nav.goIn(Tab.TOOLS, "academy")
            }
            TileRow("Kids Mushaf & stories", "Gentle, safeguarding-reviewed") {
                nav.goIn(Tab.TOOLS, "kids")
            }
        },
        footer = {
            QuietFooter(
                "Uthmani text and audio stream from licensed providers; " +
                    "bookmarks, positions and marks stay on this device."
            ) { nav.openSearch() }
        }
    )

    if (showEditions) {
        EditionSheet(
            store = store,
            onDismiss = { showEditions = false },
            onPick = { editionId ->
                store.setSelectedEdition(editionId)
                showEditions = false
            }
        )
    }
}

/** Index: search by name, number, juz or page; gold medallion rows. */
@Composable
fun SurahIndexScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    var searchHits by remember { mutableStateOf<List<QuranService.SearchHit>>(emptyList()) }
    var searching by remember { mutableStateOf(false) }
    var searchError by remember { mutableStateOf<String?>(null) }

    ScreenColumn {
        HeroCard("Index", "114 surahs — tap to open the reader at that surah")
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            label = { Text("Surah name, number, or a word like “mercy”") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        val surahs = SurahCatalog.search(query)
        if (query.isNotBlank() && surahs.isEmpty()) {
            PrimaryButton(if (searching) "Searching…" else "Search translation for “$query”") {
                searching = true
            }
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
                val surah = hit.reference.substringBefore(':').toIntOrNull()
                val ayah = hit.reference.substringAfter(':').toIntOrNull() ?: 1
                if (surah != null) nav.openReader(surah, store.selectedEditionId, ayah)
            }) {
                Text(
                    "${hit.surahName} ${hit.reference}", color = t.goldText,
                    fontWeight = FontWeight.Bold
                )
                Text(hit.text, color = t.text, style = MaterialTheme.typography.bodyMedium)
            }
        }
        surahs.forEach { surah ->
            AtharCard(onClick = {
                nav.openReader(surah.number, store.selectedEditionId, 1)
            }) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Medallion(surah.number)
                    Spacer(Modifier.padding(horizontal = 6.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            surah.englishName, color = t.text,
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            "${surah.ayahCount} ayahs · Juz ${surah.startJuz} · Page ${surah.startPage}",
                            color = t.muted, style = MaterialTheme.typography.bodySmall
                        )
                    }
                    Text(
                        surah.arabicName, color = t.goldText, fontSize = 26.sp,
                        fontFamily = UthmanicHafsFamily,
                        textAlign = TextAlign.End
                    )
                }
            }
        }
        if (surahs.isEmpty() && searchHits.isEmpty()) {
            SourceNote("No surah matches “$query”. Try “kahf”, “18”, or search the translation.")
        }
    }
}

/**
 * Mushaf library. Production shows licensed/live-text editions only;
 * [showAllEditions] is for the debug internal QA index, where the full
 * 14-edition catalogue and its licensing state stay auditable.
 */
@Composable
fun MushafLibraryScreen(
    store: AppStore,
    nav: Navigator,
    showAllEditions: Boolean = false
) {
    val editions = if (showAllEditions) {
        ContentData.mushafEditions
    } else {
        ContentData.mushafEditions.filter { it.productionVisible }
    }
    ScreenColumn {
        HeroCard(
            "Mushaf Library",
            if (showAllEditions) {
                "Internal QA: all ${ContentData.mushafEditions.size} catalogue editions"
            } else {
                "Choose an edition — your place is kept across editions"
            }
        )
        editions.forEach { edition ->
            TileRow(
                edition.name + if (edition.id == store.selectedEditionId) "  ✓" else "",
                "${edition.riwayah} · ${edition.script} · ${edition.kind}" +
                    if (edition.pages > 0) {
                        " · saved page ${store.mushafPositions[edition.id] ?: 1}/604"
                    } else {
                        ""
                    } +
                    if (showAllEditions && !edition.productionVisible) {
                        " · licensed source pending (not in production)"
                    } else {
                        ""
                    }
            ) {
                if (edition.productionVisible || showAllEditions) {
                    store.setSelectedEdition(edition.id)
                    nav.openMushaf(edition.id)
                }
            }
        }
        if (!showAllEditions) {
            SourceNote(
                "Further riwayah editions join this library when their licensed " +
                    "text and page images are in place. Another riwayah is never " +
                    "substituted in the meantime."
            )
        }
    }
}

/** Edition sheet: select without losing surah:ayah position. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EditionSheet(
    store: AppStore,
    onDismiss: () -> Unit,
    onPick: (String) -> Unit
) {
    val t = LocalTokens.current
    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = t.sheet) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 12.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                "Edition", color = t.text,
                style = MaterialTheme.typography.titleLarge
            )
            Text(
                "Your exact ayah is preserved when you switch edition.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            ContentData.mushafEditions.filter { it.productionVisible }.forEach { edition ->
                TileRow(
                    edition.name +
                        if (edition.id == store.selectedEditionId) "  ✓" else "",
                    "${edition.riwayah} · ${edition.script}"
                ) { onPick(edition.id) }
            }
            SecondaryButton("Close", modifier = Modifier.fillMaxWidth()) { onDismiss() }
        }
    }
}

/** Single edition: framed page, position persistence, reader entry. */
@Composable
fun MushafScreen(store: AppStore, nav: Navigator, editionId: String) {
    val t = LocalTokens.current
    val edition = ContentData.mushafEditions.firstOrNull { it.id == editionId }
        ?: ContentData.mushafEditions.first { it.productionVisible }
    var page by remember(editionId) {
        mutableIntStateOf(store.mushafPositions[editionId] ?: 1)
    }
    val surahHere = SurahCatalog.all.lastOrNull { it.startPage <= page }
        ?: SurahCatalog.all.first()

    ScreenColumn {
        HeroCard(edition.name, "${edition.riwayah} · ${edition.script}")
        GoldFrame(strength = FrameStrength.FULL, modifier = Modifier.fillMaxWidth()) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    "Page $page of 604 · near ${surahHere.englishName} (${surahHere.number})",
                    color = t.goldText, fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth()
                )
                ArabicText(surahHere.arabicName, 34f, color = t.goldText)
                ArabicText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", 30f)
                Text(
                    "Live Uthmani text opens in the reader; the framed page " +
                        "keeps your place in this edition.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium,
                    textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth()
                )
            }
        }
        Text("Page", color = t.text, fontWeight = FontWeight.SemiBold)
        Slider(
            value = page.toFloat(),
            onValueChange = { page = it.toInt().coerceIn(1, 604) },
            onValueChangeFinished = { store.setMushafPosition(editionId, page) },
            valueRange = 1f..604f
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SecondaryButton("‹ Prev") {
                page = (page - 1).coerceAtLeast(1)
                store.setMushafPosition(editionId, page)
            }
            SecondaryButton("Next ›") {
                page = (page + 1).coerceAtMost(604)
                store.setMushafPosition(editionId, page)
            }
            PrimaryButton("Open reader") {
                nav.openReader(surahHere.number, editionId, 1)
            }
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
                Text(
                    "No bookmarks yet. Tap an ayah in the reader, then Bookmark.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                PrimaryButton("Open reader") {
                    nav.openReader(store.lastSurah, store.selectedEditionId, store.lastAyah)
                }
            }
        }
        store.bookmarks.forEach { b ->
            val surah = SurahCatalog.surah(b.surah)
            TileRow(
                "${surah?.englishName ?: "Surah"} ${b.surah}:${b.ayah}",
                "Edition ${b.editionId}" +
                    if (b.note.isNotBlank()) " · ${b.note}" else ""
            ) { nav.openReader(b.surah, b.editionId, b.ayah) }
        }
    }
}

/**
 * Study desk: tafseer/translation choice, word-marking summary, doors
 * into the reader at the exact ayah. Sourced annotation only; licensed
 * tafseer text connects per book with its review badge.
 */
@Composable
fun StudyScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val mastered = store.wordMarks.values.count { it == WordMark.MASTERED }
    val needsWork = store.wordMarks.values.count { it == WordMark.NEEDS_WORK }
    ScreenColumn {
        HeroCard("Study", "Meaning, tafseer and words — sourced, never invented")
        AtharCard {
            Text(
                "Tafseer: ${store.tafsirName}", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Translation: ${store.translationEdition} · Reciter: ${store.reciterEdition}",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            SourceNote(
                "Tafseer books open in the ayah panel with source and review " +
                    "badge per annotation once their licensed text is in place. " +
                    "Until then the panel shows translation and your marks only."
            )
            PrimaryButton("Study ${store.lastSurah}:${store.lastAyah} in reader") {
                nav.openReader(
                    store.lastSurah, store.selectedEditionId, store.lastAyah,
                    ReaderMode.TADABBUR
                )
            }
        }
        AtharCard {
            Text(
                "Word marking", color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                "Mastered $mastered · needs work $needsWork. Tap words in " +
                    "Memorise mode; meanings follow your teacher's convention.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
            SecondaryButton("Open Memorise mode") {
                nav.openReader(
                    store.lastSurah, store.selectedEditionId, store.lastAyah,
                    ReaderMode.MEMORISE
                )
            }
        }
        TileRow("Catalogues", "Reciters, translations, tafsirs") { nav.go("catalogues") }
        TileRow("Hifz", "Review queue and hide & peek") { nav.go("hifz") }
    }
}

/**
 * One unified reader. Modes (Mushaf / Flowing / Scroll / Deck /
 * Tadabbur / Memorise) preserve the exact ayah; tapping an ayah opens
 * the opaque ayah panel sheet. Cream + full gold frame in Mushaf mode,
 * half frame for flowing scripture, arch band for the surah heading.
 */
@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun ReaderScreen(
    store: AppStore,
    nav: Navigator,
    surahNumber: Int,
    editionId: String,
    startAyah: Int = 1,
    startMode: ReaderMode = ReaderMode.MUSHAF
) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val surah = SurahCatalog.surah(surahNumber) ?: SurahCatalog.all.first()
    val edition = ContentData.mushafEditions.firstOrNull { it.id == editionId }
    var ayahs by remember { mutableStateOf<List<Ayah>>(emptyList()) }
    var error by remember { mutableStateOf<String?>(null) }
    var reloadTick by remember { mutableIntStateOf(0) }
    var mode by remember(surahNumber) { mutableStateOf(startMode) }
    var selectedAyah by remember(surahNumber) { mutableStateOf<Ayah?>(null) }
    var deckIndex by remember(surahNumber) {
        mutableIntStateOf((startAyah - 1).coerceAtLeast(0))
    }
    var showEditions by remember { mutableStateOf(false) }
    var showSettings by remember { mutableStateOf(false) }
    var showTranslation by remember {
        mutableStateOf(store.flag("showTranslation", true)) }
    var showAudioButtons by remember { mutableStateOf(true) }
    val player = remember { MediaPlayer() }
    DisposableEffect(Unit) { onDispose { runCatching { player.release() } } }

    LaunchedEffect(surahNumber, store.translationEdition, store.reciterEdition, reloadTick) {
        error = null
        runCatching {
            ayahs = QuranService.fetchSurah(
                surahNumber, store.translationEdition, store.reciterEdition
            )
            store.setLastRead(surahNumber, startAyah.coerceIn(1, surah.ayahCount))
        }.onFailure { error = it.message ?: "Network error" }
    }

    // Follow-along recitation (iMuslim360 mirror): the sounding
    // ayah is highlighted in every mode and, while follow is on,
    // playback advances ayah by ayah through the surah; repeat
    // keeps the current ayah. Tapping the sounding ayah pauses.
    var playingRef by remember(surahNumber) { mutableStateOf("") }
    fun stopPlayback() {
        runCatching { player.pause() }
        playingRef = ""
    }
    fun play(ayah: Ayah) {
        val ref = "${surah.number}:${ayah.numberInSurah}"
        if (playingRef == ref) { stopPlayback(); return }
        if (ayah.audioUrl.isBlank()) return
        runCatching {
            player.reset()
            player.setDataSource(ayah.audioUrl)
            player.setOnPreparedListener {
                it.start(); playingRef = ref
                store.setLastRead(surah.number, ayah.numberInSurah)
            }
            player.setOnCompletionListener {
                when {
                    store.repeatAyah() -> { playingRef = ""; play(ayah) }
                    store.followAlongHighlight() -> {
                        val next = ayahs.firstOrNull {
                            it.numberInSurah == ayah.numberInSurah + 1
                        }
                        if (next != null) { playingRef = ""; play(next) }
                        else playingRef = ""
                    }
                    else -> playingRef = ""
                }
            }
            player.prepareAsync()
        }.onFailure { playingRef = "" }
    }

    ScreenColumn {
        // Surah heading: shallow arch band (one of the three arch places).
        ArchBand(scripture = false) {
            ArabicText(surah.arabicName, 34f, color = t.gold)
            Text(
                "${surah.number}. ${surah.englishName} · ${surah.ayahCount} ayahs · " +
                    "Juz ${surah.startJuz}",
                color = t.onHeader, style = MaterialTheme.typography.bodyMedium,
                textAlign = TextAlign.Center
            )
            Text(
                "Edition: ${edition?.name ?: editionId} · ${edition?.riwayah ?: ""}",
                color = t.onHeader.copy(alpha = 0.8f),
                style = MaterialTheme.typography.bodySmall,
                textAlign = TextAlign.Center
            )
        }

        // Labelled toolbar: Contents, Edition, Audio, Bookmark, Settings.
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            SecondaryButton("Contents") { nav.go("surahIndex") }
            SecondaryButton("Edition") { showEditions = true }
            SecondaryButton("Audio") { ayahs.firstOrNull()?.let { play(it) } }
            SecondaryButton("Bookmarks") { nav.go("bookmarks") }
            SecondaryButton("Settings") { showSettings = true }
        }
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            ReaderMode.values().forEach { m ->
                SelectionChip(m.label, selected = mode == m) {
                    mode = m
                    store.setReaderMode(m.name)
                }
            }
        }
        // One-touch font zoom + follow-along controls, always one
        // tap away in the reader (not buried in Settings).
        FontZoomRow(store, showCaption = true)
        FollowAlongBar(
            playingRef = playingRef,
            followAlong = store.followAlongHighlight(),
            repeatAyah = store.repeatAyah(),
            onPrevious = {
                val cur = ayahs.firstOrNull {
                    "${surah.number}:${it.numberInSurah}" == playingRef
                } ?: ayahs.firstOrNull { it.numberInSurah == store.lastAyah }
                val prev = cur?.let { c ->
                    ayahs.lastOrNull { it.numberInSurah < c.numberInSurah }
                } ?: ayahs.firstOrNull()
                prev?.let { playingRef = ""; play(it) }
            },
            onTogglePlay = {
                if (playingRef.isNotBlank()) stopPlayback()
                else (ayahs.firstOrNull { it.numberInSurah == store.lastAyah }
                    ?: ayahs.firstOrNull())?.let { play(it) }
            },
            onNext = {
                val cur = ayahs.firstOrNull {
                    "${surah.number}:${it.numberInSurah}" == playingRef
                } ?: ayahs.firstOrNull { it.numberInSurah == store.lastAyah }
                val next = cur?.let { c ->
                    ayahs.firstOrNull { it.numberInSurah > c.numberInSurah }
                }
                next?.let { playingRef = ""; play(it) }
            },
            onToggleFollow = { store.setFollowAlongHighlight(it) },
            onToggleRepeat = { store.setRepeatAyah(it) }
        )
        if (editionId == "tajweed") {
            SourceNote(
                "Tajweed colours (madd, ghunnah, qalqalah, idgham, ikhfa) apply " +
                    "from reviewer-confirmed markup; the Uthmani text below is live."
            )
        }

        when {
            error != null -> ErrorState(error!!) { reloadTick++ }
            ayahs.isEmpty() -> LoadingState("Loading Surah ${surah.englishName}…")
            mode == ReaderMode.DECK -> {
                val ayah = ayahs[deckIndex.coerceIn(0, ayahs.lastIndex)]
                ScriptureCard(frame = FrameStrength.FULL) {
                    Text(
                        "${surah.number}:${ayah.numberInSurah} · card " +
                            "${deckIndex + 1} of ${ayahs.size}",
                        color = t.goldText, fontWeight = FontWeight.Bold
                    )
                    QuranText(ayah.arabic, store.arabicFontSize)
                    if (showTranslation && ayah.translation.isNotBlank()) {
                        Text(
                            ayah.translation, color = t.mushafText,
                            style = MaterialTheme.typography.bodyLarge
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        SecondaryButton("‹ Prev") {
                            deckIndex = (deckIndex - 1).coerceAtLeast(0)
                        }
                        PrimaryButton("Next ayah ›") {
                            deckIndex = (deckIndex + 1).coerceAtMost(ayahs.lastIndex)
                            store.setLastRead(surah.number, ayah.numberInSurah)
                        }
                        SecondaryButton("Study") { selectedAyah = ayah }
                    }
                }
            }
            mode == ReaderMode.MUSHAF -> {
                GoldFrame(strength = FrameStrength.FULL, modifier = Modifier.fillMaxWidth()) {
                    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                        ayahs.forEach { ayah ->
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(
                                        if (playingRef ==
                                            "${surah.number}:${ayah.numberInSurah}"
                                        ) t.gold.copy(alpha = 0.18f)
                                        else Color.Transparent
                                    )
                                    .clickable { selectedAyah = ayah }
                                    .padding(vertical = 4.dp, horizontal = 6.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                QuranText(ayah.arabic, store.arabicFontSize)
                                if (playingRef ==
                                    "${surah.number}:${ayah.numberInSurah}"
                                ) {
                                    Text(
                                        "▶ Reciting — follow-along highlight",
                                        color = t.primary,
                                        fontWeight = FontWeight.Bold,
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                }
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(34.dp).clip(CircleShape)
                                            .border(1.5.dp, t.gold, CircleShape),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            ayah.numberInSurah.toString(),
                                            color = t.goldText,
                                            fontWeight = FontWeight.Bold, fontSize = 13.sp
                                        )
                                    }
                                    Text(
                                        "${surah.number}:${ayah.numberInSurah} · tap for study",
                                        color = t.muted,
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                }
                                if (showTranslation && ayah.translation.isNotBlank()) {
                                    Text(
                                        ayah.translation, color = t.mushafText,
                                        style = MaterialTheme.typography.bodyMedium
                                    )
                                }
                            }
                        }
                    }
                }
            }
            else -> {
                ayahs.forEach { ayah ->
                    ScriptureCard(
                        frame = if (mode == ReaderMode.FLOWING) {
                            FrameStrength.HALF
                        } else {
                            FrameStrength.NONE
                        },
                        onClick = { selectedAyah = ayah }
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                "${surah.number}:${ayah.numberInSurah}" +
                                    if (playingRef ==
                                        "${surah.number}:${ayah.numberInSurah}"
                                    ) " · ▶ reciting" else "",
                                color = t.goldText, fontWeight = FontWeight.Bold
                            )
                            if (showAudioButtons) {
                                SecondaryButton("▶ Audio") { play(ayah) }
                            }
                        }
                        when (mode) {
                            ReaderMode.MEMORISE -> MemoriseAyah(store, surah.number, ayah)
                            ReaderMode.TADABBUR -> {
                                QuranText(ayah.arabic, store.arabicFontSize)
                                if (showTranslation && ayah.translation.isNotBlank()) {
                                    Text(
                                        ayah.translation, color = t.mushafText,
                                        style = MaterialTheme.typography.bodyLarge
                                    )
                                }
                                Text(
                                    "Tadabbur: what is Allah teaching me here, " +
                                        "and what will I do differently today?",
                                    color = t.muted,
                                    style = MaterialTheme.typography.bodyMedium
                                )
                                SecondaryButton("Write in journal") {
                                    nav.goIn(Tab.TOOLS, "journal")
                                }
                            }
                            else -> {
                                QuranText(ayah.arabic, store.arabicFontSize)
                                if (showTranslation && ayah.translation.isNotBlank()) {
                                    Text(
                                        ayah.translation, color = t.mushafText,
                                        style = MaterialTheme.typography.bodyLarge
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (surah.number > 1) {
                SecondaryButton("‹ Prev surah") {
                    nav.openReader(surah.number - 1, editionId, 1, mode)
                }
            }
            if (surah.number < 114) {
                PrimaryButton("Next surah ›") {
                    nav.openReader(surah.number + 1, editionId, 1, mode)
                }
            }
        }
    }

    if (showEditions) {
        EditionSheet(
            store = store,
            onDismiss = { showEditions = false },
            onPick = { picked ->
                store.setSelectedEdition(picked)
                showEditions = false
                nav.openReader(surah.number, picked, store.lastAyah, mode)
            }
        )
    }

    if (showSettings) {
        ModalBottomSheet(
            onDismissRequest = { showSettings = false },
            containerColor = t.sheet
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    "Reader settings", color = t.text,
                    style = MaterialTheme.typography.titleLarge
                )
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
                    label = "Tafseer",
                    options = ContentData.tafsirSample.map { it to it },
                    selectedEdition = store.tafsirName
                ) { store.setTafsir(it) }
                Text("Arabic size ${store.arabicFontSize.toInt()}sp", color = t.muted)
                Slider(
                    value = store.arabicFontSize,
                    onValueChange = { store.setArabicFontSize(it) },
                    valueRange = 22f..40f
                )
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "Show translation", color = t.text,
                        modifier = Modifier.weight(1f)
                    )
                    Switch(
                        checked = showTranslation,
                        onCheckedChange = { showTranslation = it }
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "Show audio buttons (toolbar)", color = t.text,
                        modifier = Modifier.weight(1f)
                    )
                    Switch(
                        checked = showAudioButtons,
                        onCheckedChange = { showAudioButtons = it }
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "Hide verses (Memorise peek)", color = t.text,
                        modifier = Modifier.weight(1f)
                    )
                    Switch(
                        checked = store.hideVerses,
                        onCheckedChange = { store.setHideVerses(it) }
                    )
                }
                SourceNote(
                    "Catalogue counts always come from the licensed manifest; " +
                        "the pickers show the editions available today."
                )
                PrimaryButton("Done", modifier = Modifier.fillMaxWidth()) {
                    showSettings = false
                }
            }
        }
    }

    // Ayah panel: opaque sheet, exact return to the same ayah.
    selectedAyah?.let { ayah ->
        ModalBottomSheet(
            onDismissRequest = { selectedAyah = null },
            containerColor = t.sheet
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 20.dp, vertical = 12.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    "${surah.englishName} ${surah.number}:${ayah.numberInSurah}",
                    color = t.text, style = MaterialTheme.typography.titleLarge
                )
                ScriptureCard {
                    QuranText(ayah.arabic, 28f)
                    if (ayah.translation.isNotBlank()) {
                        Text(
                            ayah.translation, color = t.mushafText,
                            style = MaterialTheme.typography.bodyLarge
                        )
                    }
                    Text(
                        "Translation: ${store.translationEdition} · " +
                            "Tafseer: ${store.tafsirName} (licensed text with " +
                            "source + review badge in Study)",
                        color = t.muted, style = MaterialTheme.typography.bodySmall
                    )
                }
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    PrimaryButton("▶ Listen") { play(ayah) }
                    SecondaryButton(
                        if (store.isBookmarked(surah.number, ayah.numberInSurah)) {
                            "★ Saved"
                        } else {
                            "☆ Bookmark"
                        }
                    ) {
                        store.toggleBookmark(
                            Bookmark(surah.number, ayah.numberInSurah, editionId)
                        )
                    }
                    SecondaryButton("+ Playlist") {
                        store.addPlaylist(
                            "My playlist", "${surah.number}:${ayah.numberInSurah}"
                        )
                    }
                    SecondaryButton("Share") {
                        val shareText = buildString {
                            append(ayah.arabic)
                            append("\n\n")
                            append(ayah.translation)
                            append("\n— Quran ${surah.number}:${ayah.numberInSurah}")
                            if (!store.hideCountsOnShare) {
                                append("\nShared from Quran Tayiba")
                            }
                        }
                        val intent = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, shareText)
                        }
                        context.startActivity(
                            Intent.createChooser(intent, "Share ayah")
                        )
                    }
                    SecondaryButton("Study desk") {
                        selectedAyah = null
                        nav.go("study")
                    }
                }
                // Tafsir + i'rab on the same ayah page (iMuslim360
                // mirror), labelled licensed-pending until sourced.
                AyahStudySections(
                    store = store,
                    ref = "${surah.number}:${ayah.numberInSurah}",
                    onOpenStudy = {
                        selectedAyah = null
                        nav.go("study")
                    }
                )
                SecondaryButton("Close", modifier = Modifier.fillMaxWidth()) {
                    selectedAyah = null
                }
            }
        }
    }
}

/** Memorise mode: hide & peek plus tap-to-mark words. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun MemoriseAyah(store: AppStore, surahNumber: Int, ayah: Ayah) {
    val t = LocalTokens.current
    var peek by remember(ayah.globalNumber) { mutableStateOf(false) }
    if (store.hideVerses && !peek) {
        Text(
            "Verse hidden — recite, then peek.",
            color = t.muted, style = MaterialTheme.typography.bodyMedium
        )
        SecondaryButton("Peek") { peek = true }
        return
    }
    FlowRow(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.End
    ) {
        ayah.words.forEachIndexed { index, word ->
            val key = "$surahNumber:${ayah.numberInSurah}:$index"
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
                    fontFamily = UthmanicHafsFamily,
                    fontSize = store.arabicFontSize.sp,
                    lineHeight = (store.arabicFontSize * 1.72f).sp)
            }
        }
    }
    Text(
        "Tap a word: green = mastered, red = needs work (your convention).",
        color = t.muted, style = MaterialTheme.typography.bodySmall
    )
    if (store.hideVerses) {
        SecondaryButton("Hide again") { peek = false }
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
    val selectedName = options.firstOrNull { it.second == selectedEdition }?.first
        ?: selectedEdition
    Box {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(t.surface)
                .border(1.dp, t.border, RoundedCornerShape(14.dp))
                .clickable { expanded = true }
                .padding(14.dp),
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
