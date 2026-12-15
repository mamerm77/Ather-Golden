package com.athargolden.app.screens

import android.content.Intent
import android.media.MediaPlayer
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.R
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.model.Ayah
import com.athargolden.app.model.Bookmark
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.SurahHeaderBand
import com.athargolden.app.ui.WhiteCard
import kotlinx.coroutines.launch

/** KFGQPC Uthmanic Hafs V22 bundled res/font/uthmanic_hafs.ttf.
 * Verify KFGQPC EULA before release. */
val UthmanicHafsFamily = FontFamily(Font(R.font.uthmanic_hafs))


/**
 * Golden Mushaf reader, rebuilt to Mohammed's screen recording with
 * original assets only: full-bleed cream page (no tab bar, no card
 * inset), floating top pills — left bookmark + "Juz' n", centre grid
 * icon, right surah name — 15-line justified Uthmani text at ~18dp
 * margins and ~27sp, circled ayah markers, ornate surah header band
 * with centred Basmala wherever a surah begins, bottom-right
 * "Quarter of Hizb · Page" pill, RTL page turn (reverseLayout pager:
 * the next page is swiped in from the left, as in a bound Arabic
 * Mushaf). Tap the page for the toolbar; tap an ayah for its menu
 * sheet. Text is live AlQuran Cloud page API, cached on-device and
 * preloaded for neighbouring pages; nothing is fabricated offline.
 */

private const val BASMALA = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"

private fun arabicIndic(n: Int): String =
    n.toString().map { c -> "٠١٢٣٤٥٦٧٨٩"[c - '0'] }.joinToString("")

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GoldenMushafScreen(
    store: AppStore,
    nav: Navigator,
    startPage: Int,
    editionId: String,
    startSurah: Int = 0,
    startAyah: Int = 1
) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val pager = rememberPagerState(
        initialPage = (startPage - 1).coerceIn(0, 603)
    ) { 604 }
    val scope = rememberCoroutineScope()
    var chrome by remember { mutableStateOf(true) }
    val cache = remember { mutableStateMapOf<Int, QuranService.MushafPageData>() }
    val errors = remember { mutableStateMapOf<Int, String>() }
    var reloadTick by remember { mutableIntStateOf(0) }
    var selectedAyah by remember { mutableStateOf<Ayah?>(null) }
    var showJuz by remember { mutableStateOf(false) }
    var showGoToPage by remember { mutableStateOf(false) }
    var highlightRef by remember {
        mutableStateOf(if (startSurah > 0) "$startSurah:$startAyah" else "")
    }
    val page = pager.currentPage + 1
    val data = cache[page]
    val player = remember { MediaPlayer() }
    var playingRef by remember { mutableStateOf("") }
    DisposableEffect(Unit) { onDispose { runCatching { player.release() } } }

    fun playRef(ref: String) {
        if (playingRef == ref) {
            runCatching { player.pause() }
            playingRef = ""
            return
        }
        scope.launch {
            runCatching {
                val url = QuranService.fetchAyahAudio(ref, store.reciterEdition)
                if (url.isNotBlank()) {
                    player.reset()
                    player.setDataSource(url)
                    player.setOnPreparedListener { it.start(); playingRef = ref }
                    player.setOnCompletionListener { playingRef = "" }
                    player.prepareAsync()
                }
            }
        }
    }

    val inFlight = remember { mutableSetOf<Int>() }

    /** Cache-first (persisted), then network refresh; neighbours preload. */
    suspend fun loadPage(p: Int, refresh: Boolean) {
        if (p !in 1..604 || p in inFlight) return
        if (cache[p] == null) {
            store.cachedMushafPageJson(p)
                ?.let { QuranService.MushafPageData.fromJson(it) }
                ?.let { cache[p] = it }
        }
        if (cache[p] != null && !refresh) return
        inFlight.add(p)
        try {
            runCatching { QuranService.fetchPage(p) }
                .onSuccess {
                    cache[p] = it
                    errors.remove(p)
                    store.cacheMushafPageJson(p, it.toJson())
                }
                .onFailure {
                    if (cache[p] == null) {
                        errors[p] = it.message ?: "Network error"
                    }
                }
        } finally {
            inFlight.remove(p)
        }
    }

    // Deep link / index entry at an exact ayah: resolve its Madani page.
    LaunchedEffect(startSurah, startAyah) {
        if (startSurah > 0 && startAyah > 1) {
            runCatching { QuranService.fetchAyahPage("$startSurah:$startAyah") }
                .onSuccess { pager.scrollToPage(it - 1) }
        }
    }

    // Settled page: persist position + last-read, load, preload ±1, ±2.
    LaunchedEffect(pager, reloadTick) {
        snapshotFlow { pager.settledPage }.collect { settled ->
            val p = settled + 1
            store.setMushafPosition(editionId, p)
            loadPage(p, refresh = true)
            cache[p]?.ayahs?.firstOrNull()?.let { first ->
                if (first.surahNumber > 0) {
                    store.setLastRead(first.surahNumber, first.numberInSurah)
                }
            }
            // Preload neighbours off the settled-page path so rapid
            // page turns still persist position immediately.
            scope.launch {
                listOf(p + 1, p - 1, p + 2, p - 2)
                    .forEach { loadPage(it, refresh = false) }
            }
        }
    }

    Box(Modifier.fillMaxSize().background(t.mushafPage)) {
        HorizontalPager(
            state = pager,
            reverseLayout = true, // RTL: next page turns in from the left
            beyondViewportPageCount = 1,
            modifier = Modifier.fillMaxSize()
        ) { index ->
            val p = index + 1
            MushafPageContent(
                page = p,
                data = cache[p],
                error = errors[p],
                highlightRef = highlightRef,
                onToggleChrome = { chrome = !chrome },
                onAyahTap = { ayah ->
                    highlightRef = "${ayah.surahNumber}:${ayah.numberInSurah}"
                    selectedAyah = ayah
                },
                onRetry = { errors.remove(p); reloadTick++ }
            )
        }

        // ---- Top pills: left bookmark+Juz' · centre grid · right surah
        AnimatedVisibility(
            visible = chrome,
            enter = fadeIn() + slideInVertically { -it },
            exit = fadeOut() + slideOutVertically { -it },
            modifier = Modifier.align(Alignment.TopCenter)
        ) {
            Box(
                Modifier.fillMaxWidth().statusBarsPadding()
                    .padding(horizontal = 12.dp, vertical = 10.dp)
            ) {
                val first = data?.ayahs?.firstOrNull()
                val marked = first != null && first.surahNumber > 0 &&
                    store.isBookmarked(first.surahNumber, first.numberInSurah)
                Row(
                    Modifier.align(Alignment.CenterStart)
                        .shadow(3.dp, RoundedCornerShape(50))
                        .clip(RoundedCornerShape(50)).background(t.card)
                        .border(1.dp, t.border, RoundedCornerShape(50)),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        Modifier.clickable(role = Role.Button) {
                            if (first != null && first.surahNumber > 0) {
                                store.toggleBookmark(
                                    Bookmark(
                                        first.surahNumber,
                                        first.numberInSurah, editionId
                                    )
                                )
                            }
                        }
                            .semantics {
                                contentDescription =
                                    if (marked) "Remove page bookmark"
                                    else "Bookmark this page"
                            }
                            .padding(horizontal = 13.dp, vertical = 9.dp)
                    ) { BookmarkGlyph(filled = marked, color = t.primary) }
                    Box(Modifier.width(1.dp).height(22.dp).background(t.border))
                    Text(
                        "Juz' ${data?.juz ?: "–"}",
                        color = t.text, fontWeight = FontWeight.SemiBold,
                        fontSize = 14.sp,
                        modifier = Modifier.clickable(role = Role.Button) {
                            showJuz = true
                        }
                            .semantics { contentDescription = "Choose Juz'" }
                            .padding(horizontal = 13.dp, vertical = 9.dp)
                    )
                }
                Box(
                    Modifier.align(Alignment.Center)
                        .shadow(3.dp, RoundedCornerShape(50))
                        .clip(RoundedCornerShape(50)).background(t.card)
                        .border(1.dp, t.border, RoundedCornerShape(50))
                        .clickable(role = Role.Button) { nav.go("surahIndex") }
                        .semantics { contentDescription = "Contents — surah index" }
                        .padding(horizontal = 16.dp, vertical = 10.dp)
                ) { GridGlyph(color = t.primary) }
                Box(
                    Modifier.align(Alignment.CenterEnd)
                        .widthIn(max = 150.dp)
                        .shadow(3.dp, RoundedCornerShape(50))
                        .clip(RoundedCornerShape(50)).background(t.card)
                        .border(1.dp, t.border, RoundedCornerShape(50))
                        .clickable(role = Role.Button) { nav.go("surahIndex") }
                        .semantics {
                            contentDescription =
                                "Surah ${data?.surahEnglish ?: ""} — contents"
                        }
                        .padding(horizontal = 15.dp, vertical = 7.dp)
                ) {
                    Text(
                        data?.surahArabic?.ifBlank { "القرآن" } ?: "القرآن",
                        color = t.text, fontWeight = FontWeight.Bold,
                        fontSize = 17.sp, maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }

        // ---- Bottom-right Quarter of Hizb / page pill (always present)
        Box(
            Modifier.align(Alignment.BottomEnd)
                .padding(end = 12.dp, bottom = 16.dp)
                .shadow(3.dp, RoundedCornerShape(50))
                .clip(RoundedCornerShape(50)).background(t.card)
                .border(1.dp, t.border, RoundedCornerShape(50))
                .clickable(role = Role.Button) { showGoToPage = true }
                .semantics { contentDescription = "Go to page" }
                .padding(horizontal = 14.dp, vertical = 8.dp)
        ) {
            Text(
                if (data != null) {
                    "Quarter ${data.quarterInHizb} of Hizb ${data.hizb} · Page $page"
                } else {
                    "Page $page"
                },
                color = t.text, fontWeight = FontWeight.SemiBold, fontSize = 13.sp
            )
        }

        // ---- Tap toolbar (above the page pill)
        AnimatedVisibility(
            visible = chrome,
            enter = fadeIn() + slideInVertically { it },
            exit = fadeOut() + slideOutVertically { it },
            modifier = Modifier.align(Alignment.BottomCenter)
                .padding(bottom = 62.dp)
        ) {
            Row(
                Modifier.shadow(4.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50)).background(t.card)
                    .border(1.dp, t.border, RoundedCornerShape(50))
                    .padding(horizontal = 8.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                val first = data?.ayahs?.firstOrNull()
                val firstRef = if (first != null && first.surahNumber > 0) {
                    "${first.surahNumber}:${first.numberInSurah}"
                } else ""
                ToolbarItem("‹", "Back") { nav.back() }
                ToolbarItem("☰", "Contents") { nav.go("surahIndex") }
                ToolbarItem(
                    if (playingRef == firstRef && firstRef.isNotEmpty()) "❚❚" else "▶",
                    "Listen"
                ) { if (firstRef.isNotEmpty()) playRef(firstRef) }
                ToolbarItem("☆", "Bookmarks") { nav.go("bookmarks") }
                ToolbarItem("⌕", "Search") { nav.openSearch() }
                ToolbarItem("⚙", "Settings") { nav.go("readingSettings") }
            }
        }
    }

    if (showJuz) {
        JuzSheet(
            currentJuz = data?.juz ?: 1,
            onDismiss = { showJuz = false },
            onPick = { juz ->
                showJuz = false
                scope.launch {
                    pager.animateScrollToPage(JUZ_START_PAGES[juz - 1] - 1)
                }
            }
        )
    }
    if (showGoToPage) {
        GoToPageSheet(
            currentPage = page,
            onDismiss = { showGoToPage = false },
            onGo = { target ->
                showGoToPage = false
                scope.launch { pager.animateScrollToPage(target - 1) }
            },
            onContents = { showGoToPage = false; nav.go("surahIndex") }
        )
    }
    selectedAyah?.let { ayah ->
        AyahMenuSheet(
            store = store,
            ayah = ayah,
            editionId = editionId,
            isPlaying = playingRef == "${ayah.surahNumber}:${ayah.numberInSurah}",
            onListen = { playRef("${ayah.surahNumber}:${ayah.numberInSurah}") },
            onDismiss = { selectedAyah = null },
            onStudy = {
                selectedAyah = null
                nav.go("studyReader")
            },
            onShare = {
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(
                        Intent.EXTRA_TEXT,
                        "${ayah.arabic}\n— Quran ${ayah.surahNumber}:${ayah.numberInSurah}"
                    )
                }
                context.startActivity(Intent.createChooser(intent, "Share ayah"))
            }
        )
    }
}

/**
 * One full-bleed cream page: ~18dp side margins, text block sized to
 * the 15-line Madani grid (~27sp on a phone, auto-fit down only when
 * the platform Naskh fallback would overflow the page), justified
 * RTL, header band + Basmala at every surah start on the page.
 */
@Composable
private fun MushafPageContent(
    page: Int,
    data: QuranService.MushafPageData?,
    error: String?,
    highlightRef: String,
    onToggleChrome: () -> Unit,
    onAyahTap: (Ayah) -> Unit,
    onRetry: () -> Unit
) {
    val t = LocalTokens.current
    BoxWithConstraints(
        Modifier.fillMaxSize().background(t.mushafPage)
            .pointerInput(page) {
                detectTapGestures(onTap = { onToggleChrome() })
            }
            .padding(start = 18.dp, end = 18.dp, top = 66.dp, bottom = 54.dp)
    ) {
        // 15 lines across the text area; ~27sp where the height allows.
        val baseFont = (maxHeight.value / 15f / 1.92f).coerceIn(24f, 36f)
        var fitScale by remember(page, data?.ayahs?.size) { mutableFloatStateOf(1f) }
        var areaHeightPx by remember(page) { mutableIntStateOf(0) }
        Box(Modifier.fillMaxSize().onSizeChanged { areaHeightPx = it.height }) {
            when {
                data != null -> {
                    val opening = page == 1
                    Column(
                        // Opening page (QA 2026-12-15): Al-Fatihah
                        // centred vertically inside an original
                        // triple gold frame with diamond dividers, as
                        // the printed Mushaf opens — never 4 lines
                        // stranded at the top of a blank page.
                        if (opening) {
                            Modifier.fillMaxSize()
                                .border(2.dp, t.gold, RoundedCornerShape(8.dp))
                                .padding(4.dp)
                                .border(
                                    0.75.dp, t.goldText.copy(alpha = 0.6f),
                                    RoundedCornerShape(6.dp)
                                )
                                .padding(4.dp)
                                .border(
                                    1.dp, t.gold.copy(alpha = 0.85f),
                                    RoundedCornerShape(4.dp)
                                )
                                .padding(horizontal = 18.dp, vertical = 16.dp)
                        } else {
                            Modifier.fillMaxWidth().onSizeChanged { size ->
                                if (areaHeightPx > 0 && size.height > areaHeightPx &&
                                    fitScale > 0.7f
                                ) {
                                    fitScale = (fitScale - 0.05f).coerceAtLeast(0.7f)
                                }
                            }
                        },
                        verticalArrangement = if (opening) {
                            Arrangement.spacedBy(16.dp, Alignment.CenterVertically)
                        } else {
                            Arrangement.spacedBy(10.dp)
                        },
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        val fontSize = if (opening) {
                            baseFont * 1.06f
                        } else {
                            baseFont * fitScale
                        }
                        // Group consecutive ayahs by surah (a page can
                        // hold the end of one surah and the start of
                        // the next).
                        val groups = mutableListOf<MutableList<Ayah>>()
                        data.ayahs.forEach { ayah ->
                            val last = groups.lastOrNull()
                            if (last == null ||
                                last.first().surahNumber != ayah.surahNumber
                            ) {
                                groups.add(mutableListOf(ayah))
                            } else {
                                last.add(ayah)
                            }
                        }
                        if (opening) OrnamentDivider()
                        groups.forEach { group ->
                            val head = group.first()
                            var body: List<Ayah> = group
                            if (head.numberInSurah == 1) {
                                val meta = SurahCatalog.surah(head.surahNumber)
                                SurahHeaderBand(
                                    arabicName = head.surahArabic,
                                    englishName = head.surahEnglish,
                                    detail = meta?.let {
                                        "${it.ayahCount} ayahs"
                                    } ?: ""
                                )
                                // Basmala always on its own centred
                                // line under the band (QA 2026-12-15).
                                // Al-Fatihah: it IS ayah 1, so its own
                                // text is lifted out of the ayah run
                                // with its marker — never duplicated,
                                // never flowed inline into ayah 2.
                                // Other surahs: the prefix was already
                                // stripped from ayah 1 in Services.kt.
                                // At-Tawbah (9) has no Basmala.
                                when {
                                    head.surahNumber == 1 -> {
                                        BasmalaLine(
                                            text = head.arabic.ifBlank { BASMALA },
                                            fontSize = fontSize,
                                            marker = head.numberInSurah,
                                            highlighted =
                                                highlightRef == "1:1",
                                            onTap = { onAyahTap(head) }
                                        )
                                        body = group.drop(1)
                                    }
                                    head.surahNumber != 9 -> BasmalaLine(
                                        text = BASMALA,
                                        fontSize = fontSize,
                                        marker = null,
                                        highlighted = false,
                                        onTap = null
                                    )
                                }
                            }
                            if (body.isNotEmpty()) {
                                AyahTextBlock(
                                    ayahs = body,
                                    fontSize = fontSize,
                                    highlightRef = highlightRef,
                                    // Opening page lines are centred
                                    // (last line too); body pages keep
                                    // the justified 15-line block.
                                    alignment = if (opening) {
                                        TextAlign.Center
                                    } else {
                                        TextAlign.Justify
                                    },
                                    onAyahTap = onAyahTap,
                                    onEmptyTap = onToggleChrome
                                )
                            }
                        }
                        if (opening) OrnamentDivider()
                    }
                }
                error != null -> Column(
                    Modifier.fillMaxWidth().padding(top = 80.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        "Could not load page $page", color = t.mushafText,
                        fontWeight = FontWeight.Bold, fontSize = 18.sp
                    )
                    Text(
                        "Check your connection — scripture is never " +
                            "fabricated offline. Visited pages stay " +
                            "readable from the on-device cache.",
                        color = t.muted, textAlign = TextAlign.Center
                    )
                    BrownPill("Retry") { onRetry() }
                }
                else -> Text(
                    "Loading page $page…", color = t.muted,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth().padding(top = 80.dp)
                )
            }
        }
    }
}

/**
 * RTL ayah run with true circled ayah markers (QA 2026-12-15: inline
 * medallions with a gold ring, pale gold fill and legible dark
 * Arabic-Indic numerals — not elongated pale cartouches). Body pages
 * are justified; the Al-Fatihah opening page is centred. The marker
 * sits inside the ayah's tap annotation. Tap/long-press an ayah.
 */
@Composable
private fun AyahTextBlock(
    ayahs: List<Ayah>,
    fontSize: Float,
    highlightRef: String,
    alignment: TextAlign = TextAlign.Justify,
    onAyahTap: (Ayah) -> Unit,
    onEmptyTap: () -> Unit
) {
    val t = LocalTokens.current
    val markers = remember(ayahs, fontSize) {
        ayahs.associate { ayah ->
            val digits = arabicIndic(ayah.numberInSurah).length
            "${ayah.surahNumber}:${ayah.numberInSurah}" to InlineTextContent(
                Placeholder(
                    // Round for 1–2 digits; widens only for 3-digit
                    // ayah numbers so the numeral stays legible.
                    width = (fontSize * (0.94f + 0.34f * (digits - 1))).sp,
                    height = (fontSize * 0.94f).sp,
                    placeholderVerticalAlign = PlaceholderVerticalAlign.TextCenter
                )
            ) { AyahMarker(ayah.numberInSurah, fontSize) }
        }
    }
    val annotated = remember(ayahs, highlightRef, fontSize) {
        buildAnnotatedString {
            ayahs.forEach { ayah ->
                val ref = "${ayah.surahNumber}:${ayah.numberInSurah}"
                pushStringAnnotation("AYAH", ref)
                if (ref == highlightRef) {
                    withStyle(
                        SpanStyle(background = t.gold.copy(alpha = 0.28f))
                    ) { append(ayah.arabic) }
                } else {
                    append(ayah.arabic)
                }
                append(" ")
                appendInlineContent(ref, "۝${arabicIndic(ayah.numberInSurah)}")
                append(" ")
                pop()
                if (ayah.sajda) {
                    withStyle(
                        SpanStyle(
                            color = t.goldText,
                            fontSize = (fontSize * 0.82f).sp
                        )
                    ) { append("۩ ") }
                }
            }
        }
    }
    var layout by remember(annotated) { mutableStateOf<TextLayoutResult?>(null) }
    Text(
        text = annotated,
        color = t.mushafText,
        style = TextStyle(
            fontFamily = UthmanicHafsFamily,
            fontSize = fontSize.sp,
            lineHeight = (fontSize * 1.92f).sp,
            textAlign = alignment,
            textDirection = TextDirection.Rtl
        ),
        inlineContent = markers,
        onTextLayout = { layout = it },
        modifier = Modifier.fillMaxWidth().pointerInput(annotated) {
            fun ayahAt(offset: Offset): Ayah? {
                val result = layout ?: return null
                val pos = result.getOffsetForPosition(offset)
                val ref = annotated
                    .getStringAnnotations("AYAH", pos, pos)
                    .firstOrNull()?.item ?: return null
                return ayahs.firstOrNull {
                    "${it.surahNumber}:${it.numberInSurah}" == ref
                }
            }
            detectTapGestures(
                onTap = { offset ->
                    val ayah = ayahAt(offset)
                    if (ayah != null) onAyahTap(ayah) else onEmptyTap()
                },
                onLongPress = { offset -> ayahAt(offset)?.let(onAyahTap) }
            )
        }
    )
}

/**
 * Circled ayah-end marker: gold ring, pale gold fill, dark legible
 * Arabic-Indic numeral in the KFGQPC face. Fills its inline
 * placeholder in the ayah run; sized explicitly on the Basmala line.
 */
@Composable
private fun AyahMarker(
    numberInSurah: Int,
    fontSize: Float,
    modifier: Modifier = Modifier.fillMaxSize()
) {
    val t = LocalTokens.current
    val digits = arabicIndic(numberInSurah).length
    Box(
        modifier.clip(CircleShape)
            .background(t.gold.copy(alpha = 0.20f))
            .border(1.4.dp, t.goldText, CircleShape),
        contentAlignment = Alignment.Center
    ) {
        Text(
            arabicIndic(numberInSurah),
            color = t.mushafText, fontWeight = FontWeight.Bold,
            fontFamily = UthmanicHafsFamily,
            fontSize = (fontSize * if (digits >= 3) 0.44f else 0.54f).sp,
            lineHeight = (fontSize * 0.94f).sp,
            textAlign = TextAlign.Center, maxLines = 1
        )
    }
}

/**
 * The Basmala on its own centred line under the surah band, in the
 * KFGQPC face. For Al-Fatihah [marker] is 1 and the line is tappable
 * as ayah 1 (the marker sits at the RTL end of the line, on the
 * left); for other surahs there is no marker, as printed.
 */
@Composable
private fun BasmalaLine(
    text: String,
    fontSize: Float,
    marker: Int?,
    highlighted: Boolean,
    onTap: (() -> Unit)?
) {
    val t = LocalTokens.current
    var rowModifier = Modifier.fillMaxWidth()
    if (onTap != null) {
        rowModifier = rowModifier
            .clickable(role = Role.Button) { onTap() }
            .semantics { contentDescription = "Ayah ${marker ?: 1}" }
    }
    Row(
        rowModifier.padding(vertical = 2.dp),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (marker != null) {
            AyahMarker(
                marker, fontSize,
                Modifier.size((fontSize * 0.94f).dp)
            )
            Spacer(Modifier.width(10.dp))
        }
        Text(
            text, color = t.mushafText,
            fontSize = (fontSize * 0.98f).sp,
            lineHeight = (fontSize * 1.7f).sp,
            fontFamily = UthmanicHafsFamily,
            textAlign = TextAlign.Center,
            modifier = if (highlighted) {
                Modifier.background(t.gold.copy(alpha = 0.28f))
            } else {
                Modifier
            }
        )
    }
}

/** Diamond-and-rule divider closing the Al-Fatihah opening frame. */
@Composable
private fun OrnamentDivider() {
    val t = LocalTokens.current
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 24.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(Modifier.weight(1f).height(1.dp).background(t.gold.copy(alpha = 0.7f)))
        Text("◆ ◆ ◆", color = t.goldText, fontSize = 9.sp)
        Box(Modifier.weight(1f).height(1.dp).background(t.gold.copy(alpha = 0.7f)))
    }
}

// ------------------------------------------------------------------ glyphs

/** Original bookmark ribbon glyph (filled when the page is marked). */
@Composable
private fun BookmarkGlyph(filled: Boolean, color: Color) {
    Canvas(Modifier.size(width = 15.dp, height = 19.dp)) {
        val w = size.width
        val h = size.height
        val path = Path().apply {
            moveTo(1.5f, 1.5f)
            lineTo(w - 1.5f, 1.5f)
            lineTo(w - 1.5f, h - 1.5f)
            lineTo(w / 2f, h * 0.68f)
            lineTo(1.5f, h - 1.5f)
            close()
        }
        if (filled) drawPath(path, color)
        else drawPath(path, color, style = Stroke(width = 2.2f))
    }
}

/** Original 2×2 contents-grid glyph for the centre pill. */
@Composable
private fun GridGlyph(color: Color) {
    Canvas(Modifier.size(18.dp)) {
        val cell = size.minDimension * 0.42f
        val gap = size.minDimension * 0.16f
        for (row in 0..1) for (col in 0..1) {
            drawRoundRect(
                color = color,
                topLeft = Offset(col * (cell + gap), row * (cell + gap)),
                size = Size(cell, cell),
                cornerRadius = CornerRadius(cell * 0.28f, cell * 0.28f)
            )
        }
    }
}

@Composable
private fun ToolbarItem(symbol: String, label: String, onClick: () -> Unit) {
    val t = LocalTokens.current
    Column(
        Modifier.clip(RoundedCornerShape(50))
            .clickable(role = Role.Button) { onClick() }
            .semantics { contentDescription = label }
            .padding(horizontal = 11.dp, vertical = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(symbol, color = t.primary, fontSize = 18.sp,
            fontWeight = FontWeight.Bold)
        Text(label, color = t.muted, fontSize = 10.sp,
            fontWeight = FontWeight.SemiBold)
    }
}

// ------------------------------------------------------------------ sheets

/** Ayah menu sheet: text, live translation, listen/bookmark/copy/share. */
@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
private fun AyahMenuSheet(
    store: AppStore,
    ayah: Ayah,
    editionId: String,
    isPlaying: Boolean,
    onListen: () -> Unit,
    onDismiss: () -> Unit,
    onStudy: () -> Unit,
    onShare: () -> Unit
) {
    val t = LocalTokens.current
    val clipboard = LocalClipboardManager.current
    val ref = "${ayah.surahNumber}:${ayah.numberInSurah}"
    var translation by remember(ref) { mutableStateOf("") }
    var translationError by remember(ref) { mutableStateOf(false) }
    LaunchedEffect(ref, store.translationEdition) {
        runCatching { QuranService.fetchAyah(ref, store.translationEdition) }
            .onSuccess { translation = it.translation }
            .onFailure { translationError = true }
    }
    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = t.sheet) {
        Column(
            Modifier.fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .padding(bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "${ayah.surahEnglish} $ref",
                        color = t.text, style = MaterialTheme.typography.titleLarge
                    )
                    Text(
                        "Juz' ${ayah.juz} · Page ${ayah.page}" +
                            if (ayah.sajda) " · Sajdah" else "",
                        color = t.muted, style = MaterialTheme.typography.bodySmall
                    )
                }
                Text(ayah.surahArabic, color = t.goldText, fontSize = 24.sp,
                    fontWeight = FontWeight.Bold)
            }
            Box(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp))
                    .background(t.mushafPage)
                    .border(1.dp, t.gold.copy(alpha = 0.6f), RoundedCornerShape(16.dp))
                    .padding(16.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        ayah.arabic, color = t.mushafText, fontSize = 27.sp,
                        lineHeight = 50.sp, fontFamily = UthmanicHafsFamily,
                        textAlign = TextAlign.End,
                        modifier = Modifier.fillMaxWidth()
                    )
                    when {
                        translation.isNotBlank() -> Text(
                            translation, color = t.mushafText,
                            style = MaterialTheme.typography.bodyLarge
                        )
                        translationError -> Text(
                            "Translation unavailable offline.",
                            color = t.muted,
                            style = MaterialTheme.typography.bodyMedium
                        )
                        else -> Text(
                            "Loading translation…", color = t.muted,
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                }
            }
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                BrownPill(if (isPlaying) "❚❚ Pause" else "▶ Listen") { onListen() }
                OutlinePill(
                    if (store.isBookmarked(ayah.surahNumber, ayah.numberInSurah)) {
                        "★ Bookmarked"
                    } else {
                        "☆ Bookmark"
                    }
                ) {
                    store.toggleBookmark(
                        Bookmark(ayah.surahNumber, ayah.numberInSurah, editionId)
                    )
                }
                OutlinePill("Copy") {
                    clipboard.setText(
                        AnnotatedString("${ayah.arabic}\n— Quran $ref")
                    )
                }
                OutlinePill("Share") { onShare() }
                OutlinePill("Study") { onStudy() }
                OutlinePill("Add to playlist") {
                    store.addPlaylist("My playlist", ref)
                }
            }
            OutlinePill("Close") { onDismiss() }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun JuzSheet(
    currentJuz: Int,
    onDismiss: () -> Unit,
    onPick: (Int) -> Unit
) {
    val t = LocalTokens.current
    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = t.sheet) {
        Column(
            Modifier.fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .padding(bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Juz'", color = t.text, style = MaterialTheme.typography.titleLarge)
            for (rowStart in 1..30 step 5) {
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    for (juz in rowStart until rowStart + 5) {
                        Box(
                            Modifier.weight(1f)
                                .clip(RoundedCornerShape(50))
                                .background(
                                    if (juz == currentJuz) t.primary else t.card
                                )
                                .border(
                                    1.dp,
                                    if (juz == currentJuz) t.primary else t.border,
                                    RoundedCornerShape(50)
                                )
                                .clickable(role = Role.Button) { onPick(juz) }
                                .semantics {
                                    contentDescription =
                                        "Juz' $juz, page ${JUZ_START_PAGES[juz - 1]}"
                                }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                "$juz",
                                color = if (juz == currentJuz) t.onPrimary
                                else t.text,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
            Text(
                "Opens the first page of the juz' in this copy.",
                color = t.muted, style = MaterialTheme.typography.bodySmall
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun GoToPageSheet(
    currentPage: Int,
    onDismiss: () -> Unit,
    onGo: (Int) -> Unit,
    onContents: () -> Unit
) {
    val t = LocalTokens.current
    var target by remember(currentPage) { mutableIntStateOf(currentPage) }
    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = t.sheet) {
        Column(
            Modifier.fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .padding(bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Go to page", color = t.text,
                style = MaterialTheme.typography.titleLarge)
            OutlinedTextField(
                value = target.toString(),
                onValueChange = { v ->
                    v.filter { it.isDigit() }.toIntOrNull()
                        ?.let { target = it.coerceIn(1, 604) }
                },
                label = { Text("Madani Mushaf page, 1–604") },
                singleLine = true, modifier = Modifier.fillMaxWidth()
            )
            Slider(
                value = target.toFloat(),
                onValueChange = { target = it.toInt().coerceIn(1, 604) },
                valueRange = 1f..604f
            )
            BrownPill("Open page $target", Modifier.fillMaxWidth()) {
                onGo(target)
            }
            OutlinePill("Contents — 114 surahs") { onContents() }
        }
    }
}

// ------------------------------------------------------------- surah index

/**
 * Contents: all 114 surahs with search and a juz' quick row; tapping
 * a surah opens the Mushaf at its first page (exact ayah preserved
 * for search/deep-link entries via the reader's page resolution).
 */
@Composable
fun GoldenSurahIndexScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    val q = query.trim().lowercase()
    val surahs = SurahCatalog.all.filter {
        q.isEmpty() || it.englishName.lowercase().contains(q) ||
            it.arabicName.contains(query.trim()) ||
            it.number.toString() == q
    }
    Column(
        Modifier.fillMaxSize().padding(horizontal = 16.dp)
            .padding(bottom = 92.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        GoldenTitle("Contents")
        Text(
            "114 surahs · tap to open the Mushaf",
            color = t.muted, style = MaterialTheme.typography.bodyMedium
        )
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            placeholder = { Text("Search surah name or number") },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(50)
        )
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items((1..30).toList()) { juz ->
                Box(
                    Modifier.clip(RoundedCornerShape(50)).background(t.card)
                        .border(1.dp, t.border, RoundedCornerShape(50))
                        .clickable(role = Role.Button) {
                            nav.openPage(
                                JUZ_START_PAGES[juz - 1],
                                store.selectedEditionId
                            )
                        }
                        .semantics { contentDescription = "Juz' $juz" }
                        .padding(horizontal = 13.dp, vertical = 8.dp)
                ) {
                    Text("Juz' $juz", color = t.primary,
                        fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                }
            }
        }
        LazyColumn(
            Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(surahs, key = { it.number }) { surah ->
                WhiteCard(onClick = {
                    nav.openReader(surah.number, store.selectedEditionId, 1)
                }) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            Modifier.size(44.dp).clip(CircleShape)
                                .background(t.primary.copy(alpha = 0.1f))
                                .border(1.5.dp, t.gold, CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                "${surah.number}", color = t.primary,
                                fontWeight = FontWeight.Bold, fontSize = 14.sp
                            )
                        }
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Text(
                                surah.englishName, color = t.text,
                                fontWeight = FontWeight.Bold, fontSize = 16.sp
                            )
                            Text(
                                "${surah.ayahCount} ayahs · Juz' ${surah.startJuz}" +
                                    " · Page ${surah.startPage.coerceAtMost(604)}",
                                color = t.muted, fontSize = 13.sp
                            )
                        }
                        Text(
                            surah.arabicName, color = t.primary,
                            fontSize = 23.sp, fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
            if (surahs.isEmpty()) {
                item {
                    Text(
                        "No surah matches “$query”. Try “kahf” or “18”.",
                        color = t.muted,
                        modifier = Modifier.padding(vertical = 16.dp)
                    )
                }
            }
        }
    }
}
