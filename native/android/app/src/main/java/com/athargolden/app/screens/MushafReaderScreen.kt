package com.athargolden.app.screens

import android.content.Intent
import android.media.MediaPlayer
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.zIndex
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.data.SurahCatalog
import com.athargolden.app.model.Ayah
import com.athargolden.app.model.Bookmark
import com.athargolden.app.service.QuranService
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.ChipRow
import com.athargolden.app.ui.GoldenChrome
import com.athargolden.app.ui.GoldenRow
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.QuranCoverArt
import com.athargolden.app.ui.QuranCoverVariant
import com.athargolden.app.ui.SurahHeaderBand
import com.athargolden.app.ui.ToggleRow
import com.athargolden.app.ui.WhiteCard
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.acos
import kotlin.math.sin

// Exact Quran face: UthmanicHafsFamily (theme/Theme.kt) — KFGQPC
// Uthmanic Hafs V22, res/font/uthmanic_hafs.ttf. Every Quran/Arabic
// string in this reader uses it; there is no fallback face.

/**
 * Golden Mushaf reader, rebuilt to Mohammed's screen recording with
 * original assets only: cream leaf with reserved header/footer
 * bands (MushafGeometry — shown bars never overlap the ink, the
 * page box sits between the bands with 14dp side margins), top
 * pills in the top band — left bookmark + "Juz' n", play/grid
 * circles, right surah name — circled ayah markers, ornate surah
 * header band with centred Basmala wherever a surah begins, and
 * the always-visible page-number pill in the bottom band's outer
 * corner.
 *
 * Exact printed page (Quran Tayiba merge, 2026-12-15): each leaf
 * is the KFQC Hafs Madinah SVG (604 pages, cdn.quran.ws v1.1.1)
 * in a WebView — ayahPolygon tap bridge, on-device cache and
 * neighbour prefetch (MadinahSvgPage.kt). If a page cannot be
 * downloaded, the leaf falls back to the KFGQPC Uthmanic Hafs
 * text page below; scripture is never fabricated.
 *
 * Physical-book page change (Mohammed, 2026-12-15): no pager, no
 * vertical scroll. The Mushaf is a bound RTL book hinged on the
 * RIGHT spine — drag right and the sheet follows the finger around
 * the spine (rotateY, bend/shadow gradients, cast shadow on the
 * leaf beneath), drag left to turn back; release commits past a
 * distance threshold or on a fling, otherwise the sheet falls back.
 * Tap the left (fore-edge) zone for the next page, the right
 * (spine) zone for the previous, the centre for the toolbar; tap
 * an ayah in the centre for its menu, long-press any ayah anywhere.
 * The leaf sequence is the physical book: front cover → inside
 * title page → Al-Fatihah (page 1) → … → page 604 → end page →
 * back cover. Page-edge stacks thicken/thin with progress, a silk
 * ribbon hangs from the spine, and a gutter shadow falls from the
 * binding. Text is live AlQuran Cloud page API, cached on-device
 * and preloaded for neighbouring pages; nothing is fabricated
 * offline.
 */

private const val BASMALA = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"

/** Leaf indices of the physical book around the 604 Madani pages. */
private const val LEAF_COVER = -2
private const val LEAF_TITLE = -1
private const val LEAF_END = 604
private const val LEAF_BACK = 605

/** Warm dark "desk" the closed book rests on; cream stays scripture. */
private val DeskColor = Color(0xFF241B12)

/** Beige reader furniture (reference page 8): warm beige pills with
 *  a gold rule and dark-brown text, over the cream page. */
private val PillBeige = Color(0xFFF0E1C0)
private val PillBeigeBorder = Color(0xFFD9C08A)
private val PillInk = Color(0xFF6E5518)

/**
 * Turn progress for a finger drag of [dxPx]: the sheet's fore-edge
 * tracks the finger exactly, foreEdgeX = spineX − width·cos(π·p),
 * so p = acos(1 − dx/width)/π. A full-width drag brings the sheet
 * edge-on at the spine (p = 0.5); release then lets it fall.
 */
private fun dragProgress(dxPx: Float, widthPx: Float): Float {
    if (widthPx <= 0f) return 0f
    val ratio = (1f - dxPx / widthPx).coerceIn(-1f, 1f)
    return (acos(ratio) / PI).toFloat().coerceIn(0f, 1f)
}

private fun arabicIndic(n: Int): String =
    n.toString().map { c -> "٠١٢٣٤٥٦٧٨٩"[c - '0'] }.joinToString("")

/**
 * Reserved-band page geometry (Mohammed, 2026-12-15): the header
 * and footer live in cream bands that RESERVE layout — shown bars
 * never overlap Quran ink, and the printed page (pages 3-604)
 * fits in the box between the bands instead of running
 * full-screen underneath semi-transparent overlays.
 *
 * Bands (tightened again 2026-12-15 — Mohammed: upper/bottom
 * margins still too much after 96/152 -> 64/88): top 44dp,
 * bottom 56dp at the 844dp reference height, side margin still
 * 14dp, so the page box is near full height between compact
 * bars at the extreme edges. A band includes its system-bar
 * inset with a 14dp allowance (unchanged): if the
 * status/navigation inset exceeds 14dp the band grows by the
 * excess, so the header/footer clear the system bars and still
 * never reach the ink. Rows are merged/shrunk to fit, with a
 * 16dp edge offset (2dp clear of a system bar beyond the
 * allowance) and 2dp clear of the ink: the top is ONE 26dp row
 * (16 + 26 + 2 = 44) — header pills at the corners with the
 * khatmah/clock pill merged into the centre gap on the same
 * baseline; the bottom is footer 17 + gap 1 + one merged
 * toolbar/follow-along row 20 = 38 (16 + 38 + 2 = 56), the
 * always-visible page number alone in the footer's extreme
 * outer corner (odd right, even left) and hizb/exit/toolbar/
 * follow-along ordinary auto-hiding chrome. On short screens
 * the bands scale down first (top = min(44, max(36, H*44/844)),
 * bottom = min(56, max(46, H*56/844))) and the chrome inside
 * them scales with the space left after the 16dp offset and
 * 2dp ink clearance, so every default bar stays inside its
 * band, clear of the ink, at any height. Pages 1-2 are exempt:
 * exact aspect in large cream margins, unchanged. Long-press
 * drag (DraggableChrome.kt) still moves any bar to a remembered
 * place; only the defaults moved into the smaller bands.
 */
private data class MushafGeometry(
    val topBand: Dp,
    val bottomBand: Dp,
    val headerTop: Dp,
    val headerHeight: Dp,
    val footerBottom: Dp,
    val footerHeight: Dp,
    val toolbarBottom: Dp,
    val toolbarHeight: Dp,
    /** Pages 3-604 ink box: between the bands, centred. */
    val pageBoxWidth: Dp,
    val pageBoxHeight: Dp,
    val topFontScale: Float,
    val bottomFontScale: Float
)

private fun mushafGeometry(
    widthDp: Float, heightDp: Float,
    statusInsetDp: Float, navInsetDp: Float
): MushafGeometry {
    val topBase = (heightDp * 44f / 844f).coerceIn(36f, 44f)
    val bottomBase = (heightDp * 56f / 844f).coerceIn(46f, 56f)
    val topBand = topBase + (statusInsetDp - 14f).coerceAtLeast(0f)
    val bottomBand = bottomBase + (navInsetDp - 14f).coerceAtLeast(0f)
    // Merged chrome stacks (see MushafGeometry doc): one 26dp
    // header/khatmah/clock row on top; footer 17 + gap 1 +
    // merged toolbar/follow-along 20 = 38 at the bottom, each
    // starting 2dp clear of its system bar (16dp from the edge
    // when the inset is within the 14dp allowance) and ending
    // 2dp clear of the ink. Each stack scales only when its
    // band cannot hold it at full size; band growth by the
    // inset excess preserves the available stack height exactly.
    val topScale = ((topBase - 18f) / 26f).coerceIn(0.4f, 1f)
    val bottomScale = ((bottomBase - 18f) / 38f).coerceIn(0.4f, 1f)
    val headerTop = maxOf(16f, statusInsetDp + 2f)
    val headerHeight = 26f * topScale
    val footerBottom = maxOf(16f, navInsetDp + 2f)
    val footerHeight = 17f * bottomScale
    val toolbarHeight = 20f * bottomScale
    val boxHeight = (heightDp - topBand - bottomBand).coerceAtLeast(1f)
    // Printed ink aspect 341/548 = 0.622; width capped so the
    // horizontal stretch never exceeds 1.12x (words do not
    // stretch on tall phones), and never closer than the 14dp
    // side margin to either edge.
    val boxWidth = minOf(widthDp - 28f, boxHeight * 0.622f * 1.12f)
        .coerceAtLeast(1f)
    return MushafGeometry(
        topBand = topBand.dp,
        bottomBand = bottomBand.dp,
        headerTop = headerTop.dp,
        headerHeight = headerHeight.dp,
        footerBottom = footerBottom.dp,
        footerHeight = footerHeight.dp,
        toolbarBottom = (footerBottom + footerHeight +
            1f * bottomScale).dp,
        toolbarHeight = toolbarHeight.dp,
        pageBoxWidth = boxWidth.dp,
        pageBoxHeight = boxHeight.dp,
        // Type shrinks with the merged rows (0.88/0.82 at full
        // band size) so labels stay inside the compact pills,
        // floored on very short screens for legibility.
        topFontScale = (0.88f * topScale).coerceIn(0.58f, 0.88f),
        bottomFontScale = (0.82f * bottomScale)
            .coerceIn(0.58f, 0.82f)
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GoldenMushafScreen(
    store: AppStore,
    nav: Navigator,
    startPage: Int,
    editionId: String,
    startSurah: Int = 0,
    startAyah: Int = 1,
    /** Quran-tab root only: leaf hoisted in AppRoot so leaving for
     *  Contents/Settings and coming back resumes the same leaf, and
     *  re-selecting the Quran tab can reset it to the closed cover. */
    leafState: MutableState<Int>? = null,
    /** Quran-tab root only: way back to the tab shell (the root has
     *  no route to pop). Null = ordinary nav.back(). */
    onExit: (() -> Unit)? = null,
    /** Saved reading page offered as Continue on the closed cover. */
    continuePage: Int = startPage
) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    // Physical book: "Start from Al-Fatihah" (surah 1, ayah 1) opens
    // the closed book at the front cover; continue/resume/deep-link
    // entries land directly on their page, ribbon in place, and can
    // still turn back through title page to the cover.
    var leaf by (leafState ?: remember {
        mutableIntStateOf(
            if (startPage <= 1 && startSurah == 1 && startAyah <= 1) {
                LEAF_COVER
            } else {
                (startPage - 1).coerceIn(0, 603)
            }
        )
    })
    // Active turn: progress 0..1, direction +1 next (drag right) /
    // -1 previous (drag left), 0 idle. turnTarget is the leaf the
    // turn lands on (adjacent leaf, or a jump target for Juz'/go-to).
    val turn = remember { Animatable(0f) }
    var turnDir by remember { mutableIntStateOf(0) }
    var turnTarget by remember { mutableStateOf<Int?>(null) }
    var settling by remember { mutableStateOf(false) }
    var dragJob by remember { mutableStateOf<Job?>(null) }

    fun beginTurn(dir: Int, target: Int? = null): Boolean {
        if (turnDir != 0 || settling) return false
        val tgt = target ?: (leaf + dir)
        if (tgt !in LEAF_COVER..LEAF_BACK || tgt == leaf) return false
        turnDir = dir
        turnTarget = tgt
        return true
    }

    /** Animate the sheet home: commit onto the target leaf, or fall
     *  back. [velocity] is progress/sec toward the destination, so a
     *  fling settles faster than a slow drag released past threshold. */
    suspend fun settleTurn(commit: Boolean, velocity: Float = 0f) {
        if (turnDir == 0) return
        settling = true
        val to = if (commit) 1f else 0f
        val dist = abs(to - turn.value)
        if (dist > 0.001f) {
            val baseMs = 460f * dist
            val velMs = if (velocity > 0.1f) dist / velocity * 1000f else baseMs
            val ms = minOf(baseMs, velMs).coerceIn(90f, 460f).toInt()
            turn.animateTo(to, tween(ms, easing = FastOutSlowInEasing))
        }
        if (commit) leaf = turnTarget ?: (leaf + turnDir)
        turnDir = 0
        turnTarget = null
        settling = false
        turn.snapTo(0f)
    }

    fun turnPage(dir: Int) {
        if (beginTurn(dir)) scope.launch { settleTurn(commit = true) }
    }

    /** Juz'/go-to/deep-link jump: one physical turn landing on the
     *  marked leaf underneath, never a pager scroll. */
    fun jumpToLeaf(target: Int) {
        if (target == leaf || turnDir != 0) return
        val dir = if (target > leaf) 1 else -1
        if (beginTurn(dir, target)) scope.launch { settleTurn(commit = true) }
    }

    /** Edge tap zones: left fore-edge = next, right spine = previous,
     *  centre = toolbar. Fraction is of the page width. */
    fun handlePageTap(fraction: Float, toggleChrome: () -> Unit) {
        when {
            // Closed cover: a tap anywhere opens the book (the flip
            // animation below), not only the fore-edge zone.
            leaf == LEAF_COVER -> turnPage(1)
            leaf == LEAF_BACK -> turnPage(-1)
            fraction < 0.16f -> turnPage(1)
            fraction > 0.84f -> turnPage(-1)
            else -> toggleChrome()
        }
    }
    // Header/footer bars (Mohammed, 2026-12-15): they live in
    // reserved cream bands above/below the page box (see
    // MushafGeometry) and never overlap Quran ink when shown.
    // Auto-hide is OFF by default: everything — header,
    // footer and page pill — is always visible, including on
    // entry. It activates only when the user enables it in
    // Settings -> Reading; then the bars (top pills, khatmah,
    // clock, toolbar, exit/tabs, follow-along) are HIDDEN on
    // entry, centre tap/click (or top/bottom edge swipe) shows
    // them, and they auto-hide after the Reading-settings
    // delay (default 4s). Page turns stay hidden and do not
    // reset the countdown, interacting with the visible bars
    // resets it, and sheets pause it. EXCEPTION: the foot
    // page-number pill is exempt from auto-hide and is ALWAYS
    // visible on scripture leaves (see its overlay below — it
    // does not key off barsVisible).
    // Fresh V4 key (default false): a stored V3 "on" value
    // must not carry over, so auto-hide stays off for everyone
    // until explicitly enabled. The delay choice key is
    // unchanged, so a previously chosen delay carries over.
    val autoHideBars = store.flag("autoHideBarsV4", false)
    val autoHideDelaySec = store.choice("autoHideDelaySec", "4")
        .toIntOrNull()?.takeIf { it in listOf(2, 4, 6, 10) } ?: 4
    val barsVisibleState = remember { mutableStateOf(!autoHideBars) }
    var barsVisible by barsVisibleState
    val barsTickState = remember { mutableIntStateOf(0) }
    var barsTick by barsTickState
    fun showBars() {
        barsVisibleState.value = true
        barsTickState.intValue++
    }
    fun toggleBars() {
        // Auto-hide off: centre tap never hides anything.
        if (!autoHideBars) {
            barsVisibleState.value = true
        } else if (barsVisibleState.value) {
            barsVisibleState.value = false
        } else {
            showBars()
        }
    }
    fun resetBarsTimer() { barsTickState.intValue++ }
    // Long-press-to-move chrome (DraggableChrome.kt): while any
    // header/footer group is being dragged the auto-hide countdown
    // pauses; release restarts a full delay. Dragging the always-
    // visible page pill while the bars are hidden does not show
    // them — it only resets a countdown that is not running.
    var chromeDragCount by remember { mutableIntStateOf(0) }
    val chromeDragging = chromeDragCount > 0
    val onChromeDragging: (Boolean) -> Unit = { dragging ->
        chromeDragCount =
            (chromeDragCount + if (dragging) 1 else -1).coerceAtLeast(0)
        if (!dragging) resetBarsTimer()
    }
    // Visible clock (Reading settings): device time, refreshed on
    // each minute boundary, only while the toggle is on.
    val visibleClock = store.flag("readerVisibleClock")
    var clockText by remember { mutableStateOf("") }
    LaunchedEffect(visibleClock) {
        if (!visibleClock) return@LaunchedEffect
        while (true) {
            val now = java.util.Calendar.getInstance()
            clockText = "%02d:%02d".format(
                now.get(java.util.Calendar.HOUR_OF_DAY),
                now.get(java.util.Calendar.MINUTE))
            delay(60_000L - (System.currentTimeMillis() % 60_000L) + 50L)
        }
    }
    val cache = remember { mutableStateMapOf<Int, QuranService.MushafPageData>() }
    val errors = remember { mutableStateMapOf<Int, String>() }
    var reloadTick by remember { mutableIntStateOf(0) }
    // Pages whose printed SVG could not be loaded: KFGQPC fallback.
    val svgFailed = remember { mutableStateMapOf<Int, Boolean>() }
    var readerWidthPx by remember { mutableIntStateOf(0) }
    // Full reader size: the bounds draggable chrome is clamped in.
    var readerSize by remember { mutableStateOf(IntSize.Zero) }
    val dragTotalDx = remember { mutableFloatStateOf(0f) }
    var selectedAyah by remember { mutableStateOf<Ayah?>(null) }
    var showJuz by remember { mutableStateOf(false) }
    var showGoToPage by remember { mutableStateOf(false) }
    var showExploreMode by remember { mutableStateOf(false) }
    var showViewMenu by remember { mutableStateOf(false) }
    var zoomPercent by remember { mutableStateOf(100f) }
    // Bookmark toast (Video1): transient confirmation capsule
    // over the page foot, auto-dismissed; never blocks turns.
    var bookmarkToast by remember { mutableStateOf<String?>(null) }
    var bookmarkToastTick by remember { mutableIntStateOf(0) }
    fun toggleBookmarkWithToast(surah: Int, ayah: Int) {
        val wasBookmarked = store.isBookmarked(surah, ayah)
        store.toggleBookmark(Bookmark(surah, ayah, editionId))
        val name = SurahCatalog.surah(surah)?.englishName ?: "Surah"
        bookmarkToast = if (wasBookmarked) {
            "Bookmark removed · $name $surah:$ayah"
        } else {
            "Bookmark added · $name $surah:$ayah"
        }
        bookmarkToastTick++
    }
    LaunchedEffect(bookmarkToastTick) {
        if (bookmarkToast != null) {
            delay(2_200L)
            bookmarkToast = null
        }
    }
    // Auto-hide countdown: starts when the bars appear, restarts
    // only on visible-bar interaction (barsTick) — page turns
    // neither show the bars nor reset it — pauses while the
    // ayah/Juz'/go-to sheet is open (dismissing restarts a full
    // delay), and forces the bars on when the setting is off.
    LaunchedEffect(
        autoHideBars, autoHideDelaySec, barsVisible, barsTick,
        selectedAyah, showJuz, showGoToPage, chromeDragging
    ) {
        if (!autoHideBars) {
            barsVisibleState.value = true
            return@LaunchedEffect
        }
        if (!barsVisible) {
            return@LaunchedEffect
        }
        if (chromeDragging) {
            // A bar is being moved: pause the countdown (release
            // relaunches this effect with a full delay).
            return@LaunchedEffect
        }
        if (selectedAyah != null || showJuz || showGoToPage) {
            return@LaunchedEffect
        }
        delay(autoHideDelaySec * 1000L)
        barsVisibleState.value = false
    }
    var highlightRef by remember {
        mutableStateOf(if (startSurah > 0) "$startSurah:$startAyah" else "")
    }
    val onScripture = leaf in 0..603
    val page = (leaf + 1).coerceIn(1, 604)
    val data = if (onScripture) cache[page] else null
    val player = remember { MediaPlayer() }
    var playingRef by remember { mutableStateOf("") }
    // Follow-along queue: ayah refs from the starting ayah to the end
    // of its page. On completion the highlight advances ayah by ayah
    // (repeat-current wins when on); at the page end the book turns
    // itself and recitation continues on the next leaf.
    var playQueue by remember { mutableStateOf<List<String>>(emptyList()) }
    var pendingPagePlay by remember { mutableStateOf(false) }
    DisposableEffect(Unit) { onDispose { runCatching { player.release() } } }

    fun stopPlayback() {
        runCatching { player.pause() }
        playingRef = ""
        playQueue = emptyList()
        pendingPagePlay = false
    }

    fun playQueued(ref: String, queue: List<String>) {
        playQueue = queue
        scope.launch {
            runCatching {
                val url = QuranService.fetchAyahAudio(ref, store.reciterEdition)
                if (url.isNotBlank()) {
                    player.reset()
                    player.setDataSource(url)
                    player.setOnPreparedListener {
                        it.start()
                        playingRef = ref
                        if (store.followAlongHighlight()) highlightRef = ref
                    }
                    player.setOnCompletionListener {
                        when {
                            store.repeatAyah() -> playQueued(ref, queue)
                            store.followAlongHighlight() && queue.size > 1 ->
                                playQueued(queue[1], queue.drop(1))
                            store.followAlongHighlight() &&
                                leaf in 0..602 -> {
                                // Last ayah of the page: turn the
                                // leaf; the effect below resumes
                                // recitation at its first ayah.
                                playingRef = ""
                                playQueue = emptyList()
                                pendingPagePlay = true
                                turnPage(1)
                            }
                            else -> {
                                playingRef = ""
                                playQueue = emptyList()
                            }
                        }
                    }
                    player.prepareAsync()
                } else {
                    playingRef = ""
                    playQueue = emptyList()
                }
            }.onFailure {
                playingRef = ""
                playQueue = emptyList()
            }
        }
    }

    /** Play [ref], following along through the rest of its page. */
    fun playRef(ref: String) {
        if (playingRef == ref) {
            stopPlayback()
            return
        }
        val pageRefs = data?.ayahs
            ?.filter { it.surahNumber > 0 }
            ?.map { "${it.surahNumber}:${it.numberInSurah}" }
            ?: emptyList()
        val queue = pageRefs.dropWhile { it != ref }
            .ifEmpty { listOf(ref) }
        playQueued(ref, queue)
    }

    // Follow-along across the page turn: once the new leaf's ayahs
    // are known, resume at its first ayah.
    LaunchedEffect(pendingPagePlay, leaf, data?.ayahs?.firstOrNull()) {
        if (!pendingPagePlay || !onScripture) return@LaunchedEffect
        val first = data?.ayahs?.firstOrNull { it.surahNumber > 0 }
            ?: return@LaunchedEffect
        pendingPagePlay = false
        playRef("${first.surahNumber}:${first.numberInSurah}")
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
                .onSuccess { jumpToLeaf((it - 1).coerceIn(0, 603)) }
        }
    }

    // Settled leaf: persist position + last-read (scripture only —
    // closing the book never overwrites the reading place), load,
    // preload neighbours so the leaf under a turning sheet is ready.
    LaunchedEffect(leaf, reloadTick) {
        when {
            leaf in 0..603 -> {
                val p = leaf + 1
                store.setMushafPosition(editionId, p)
                loadPage(p, refresh = true)
                cache[p]?.ayahs?.firstOrNull()?.let { first ->
                    if (first.surahNumber > 0) {
                        store.setLastRead(first.surahNumber, first.numberInSurah)
                        store.logReadingPage(p, first.surahNumber, first.numberInSurah)
                    }
                }
                scope.launch {
                    listOf(p + 1, p - 1, p + 2, p - 2)
                        .forEach { loadPage(it, refresh = false) }
                }
                // Prefetch printed SVG neighbours so the leaf under a
                // turning sheet is already exact, then offline.
                scope.launch {
                    MushafSvgCache.prefetch(
                        context, listOf(p + 1, p - 1, p + 2, p - 2))
                }
            }
            leaf == LEAF_COVER || leaf == LEAF_TITLE -> {
                scope.launch { loadPage(1, refresh = false) }
                scope.launch { MushafSvgCache.prefetch(context, listOf(1, 2)) }
            }
            else -> {
                scope.launch { loadPage(604, refresh = false) }
                scope.launch { MushafSvgCache.prefetch(context, listOf(604, 603)) }
            }
        }
    }

    // A jump target (Juz'/go-to) must be loaded before it is revealed
    // under the turning sheet.
    LaunchedEffect(turnTarget) {
        val target = turnTarget
        if (target != null && target in 0..603) {
            loadPage(target + 1, refresh = false)
            MushafSvgCache.prefetch(context, listOf(target + 1))
        }
    }

    // Finger-following turn, shared by the Compose drag detector
    // (text/cover leaves) and the SVG leaf's WebView touch bridge.
    fun flipDragStart() { dragTotalDx.floatValue = 0f }
    fun flipDrag(totalDx: Float) {
        if (selectedAyah != null) return
        dragTotalDx.floatValue = totalDx
        if (turnDir != 0 && totalDx * turnDir < -18f) {
            val opposite = -turnDir
            turnDir = 0
            turnTarget = null
            beginTurn(opposite)
        }
        if (turnDir == 0 && abs(totalDx) > 6f) {
            val dir = if (totalDx > 0) 1 else -1
            if (!beginTurn(dir)) {
                dragTotalDx.floatValue = totalDx.coerceIn(-24f, 24f)
            }
        }
        if (turnDir != 0 && readerWidthPx > 0) {
            val signed = (dragTotalDx.floatValue * turnDir).coerceAtLeast(0f)
            val prog = dragProgress(signed, readerWidthPx.toFloat())
            dragJob?.cancel()
            dragJob = scope.launch { turn.snapTo(prog) }
        }
    }
    fun flipDragEnd(velocityXPxPerSec: Float) {
        if (turnDir == 0) return
        val dirVelocity = velocityXPxPerSec * turnDir
        val progress = turn.value
        val fling = readerWidthPx > 0 &&
            dirVelocity > 380f * (readerWidthPx / 400f).coerceAtLeast(1f) &&
            progress > 0.03f
        val commit = progress > 0.22f || fling
        val denom = (PI * readerWidthPx.coerceAtLeast(1) *
            sin(PI * progress.coerceIn(0.02f, 0.98f))).toFloat()
        val pVel = (dirVelocity / denom).coerceIn(-6f, 6f)
        scope.launch {
            settleTurn(
                commit,
                if (commit) pVel.coerceAtLeast(0f)
                else (-pVel).coerceAtLeast(0f)
            )
        }
    }
    fun flipDragCancel() {
        if (turnDir != 0) scope.launch { settleTurn(commit = false) }
    }

    // Long-press-to-move chrome groups (DraggableChrome.kt): each
    // remembers its last place in the store (chromePos_<id>); with
    // nothing remembered the offset is zero and every bar sits at
    // its default place inside the reserved cream bands (see
    // MushafGeometry). Khatmah+clock share the header row's
    // centre pill and toolbar+follow-along share one merged
    // row, so dragging either moves both together.
    val headerChrome = rememberDraggableChrome(
        "header", store, readerSize, onChromeDragging)
    val khatmahChrome = rememberDraggableChrome(
        "khatmah", store, readerSize, onChromeDragging)
    val hizbChrome = rememberDraggableChrome(
        "hizb", store, readerSize, onChromeDragging)
    val exitChrome = rememberDraggableChrome(
        "exit", store, readerSize, onChromeDragging)
    val toolbarChrome = rememberDraggableChrome(
        "toolbar", store, readerSize, onChromeDragging)
    val pageNumberChrome = rememberDraggableChrome(
        "pageNumber", store, readerSize, onChromeDragging)

    val density = LocalDensity.current
    val statusInsetDp = with(density) {
        WindowInsets.statusBars.getTop(this).toDp().value
    }
    val navInsetDp = with(density) {
        WindowInsets.navigationBars.getBottom(this).toDp().value
    }
    BoxWithConstraints(
        Modifier.fillMaxSize().background(DeskColor)
            .onSizeChanged { readerWidthPx = it.width; readerSize = it }
            // Observe-only touch watcher (Initial pass, consumes
            // nothing): an inward swipe starting at the top/bottom
            // edge brings the bars back. Ordinary page touch and
            // page turns neither show the bars nor reset their
            // countdown. Flip, pinch/pan zoom and ayah taps see
            // the same events as before; the SVG leaf reports the
            // edge swipe via its WebView bridge in case interop
            // swallows these.
            .pointerInput(Unit) {
                awaitPointerEventScope {
                    var downPos: Offset? = null
                    var edgeShown = false
                    while (true) {
                        val event = awaitPointerEvent(PointerEventPass.Initial)
                        val change = event.changes.firstOrNull() ?: continue
                        when {
                            change.pressed && !change.previousPressed -> {
                                downPos = change.position
                                edgeShown = false
                            }
                            change.pressed -> {
                                val start = downPos
                                if (start != null && !edgeShown) {
                                    val dx = change.position.x - start.x
                                    val dy = change.position.y - start.y
                                    val edgePx = 28.dp.toPx()
                                    val swipePx = 32.dp.toPx()
                                    val fromTop = start.y <= edgePx && dy >= swipePx
                                    val fromBottom =
                                        start.y >= size.height - edgePx &&
                                            dy <= -swipePx
                                    if ((fromTop || fromBottom) &&
                                        abs(dy) > abs(dx)
                                    ) {
                                        edgeShown = true
                                        showBars()
                                    }
                                }
                            }
                            else -> downPos = null
                        }
                    }
                }
            }
            // The physical turn: horizontal drag only — a vertical
            // drag does nothing, there is no scroll in a bound book.
            // Drag right = next leaf, drag left = previous. The sheet
            // follows the finger (dragProgress); release commits on
            // distance (>0.22, fore-edge past ~23% of the width) or a
            // fling, otherwise it falls back. Reversing across the
            // start point hands the turn to the opposite direction.
            .pointerInput(leaf, selectedAyah) {
                if (selectedAyah != null) return@pointerInput
                var totalDx = 0f
                var tracker = VelocityTracker()
                var active = false
                detectHorizontalDragGestures(
                    onDragStart = {
                        totalDx = 0f
                        tracker = VelocityTracker()
                        active = turnDir == 0 && !settling
                        if (active) flipDragStart()
                    },
                    onDragEnd = {
                        if (active) {
                            flipDragEnd(tracker.calculateVelocity().x)
                        }
                        active = false
                    },
                    onDragCancel = {
                        if (active) flipDragCancel()
                        active = false
                    },
                    onHorizontalDrag = { change, dragAmount ->
                        if (!active) return@detectHorizontalDragGestures
                        change.consume()
                        tracker.addPosition(change.uptimeMillis, change.position)
                        totalDx += dragAmount
                        flipDrag(totalDx)
                    }
                )
            }
    ) {
        // Reserved bands for this exact window (rotation, split
        // screen and system-bar insets all re-derive the geometry;
        // the page box and every chrome default follow it).
        val geometry = mushafGeometry(
            widthDp = maxWidth.value,
            heightDp = maxHeight.value,
            statusInsetDp = statusInsetDp,
            navInsetDp = navInsetDp
        )
        val progress = turn.value.coerceIn(0f, 1f)
        val target = turnTarget ?: (leaf + turnDir)
        // Next: current sheet lifts off the target beneath. Previous:
        // the earlier sheet swings in over the current leaf. The
        // sheet's back face is never seen — past edge-on it is behind
        // the right spine, off the page.
        val underneathLeaf = if (turnDir > 0) target else leaf
        val sheetLeaf = if (turnDir > 0) leaf else target
        val bend = sin(PI * progress).toFloat() // 0 flat, 1 edge-on

        @Composable
        fun leafContent(which: Int) {
            LeafContent(
                store = store,
                geometry = geometry,
                leaf = which,
                cache = cache,
                errors = errors,
                highlightRef = highlightRef,
                editionId = editionId,
                onPageTap = { fraction ->
                    handlePageTap(fraction) { toggleBars() }
                },
                onAyahTap = { ayah, longPress ->
                    if (!barsVisibleState.value && !longPress) {
                        // Centre tap with bars hidden reveals them
                        // (the centre is mostly ayah text, so this
                        // is the reliable show gesture); with bars
                        // visible the same tap opens the ayah sheet.
                        showBars()
                    } else if (turnDir == 0) {
                        highlightRef =
                            "${ayah.surahNumber}:${ayah.numberInSurah}"
                        selectedAyah = ayah
                    }
                },
                onRetry = { p ->
                    errors.remove(p); svgFailed.remove(p); reloadTick++
                },
                svgFailed = svgFailed,
                reloadTick = reloadTick,
                playingRef = playingRef,
                onSvgUnavailable = { p -> svgFailed[p] = true },
                onSvgAyahTap = { p, surah, ayahNo, fraction ->
                    if (fraction < 0.16f || fraction > 0.84f) {
                        handlePageTap(fraction) { toggleBars() }
                    } else if (!barsVisibleState.value) {
                        showBars()
                    } else if (turnDir == 0) {
                        highlightRef = "$surah:$ayahNo"
                        val known = cache[p]?.ayahs?.firstOrNull {
                            it.surahNumber == surah && it.numberInSurah == ayahNo
                        }
                        selectedAyah = known ?: Ayah(
                            globalNumber = 0, numberInSurah = ayahNo,
                            arabic = "", surahNumber = surah,
                            surahEnglish = SurahCatalog.surah(surah)
                                ?.englishName ?: "",
                            surahArabic = SurahCatalog.surah(surah)
                                ?.arabicName ?: "",
                            juz = cache[p]?.juz ?: 0, page = p
                        )
                    }
                },
                leafCallbacks = MadinahLeafCallbacks(
                    onAyahTap = { _, _, _ -> },
                    onPageTap = { fraction ->
                        handlePageTap(fraction) { toggleBars() }
                    },
                    onDragStart = { flipDragStart() },
                    onDrag = { dx -> flipDrag(dx) },
                    onDragEnd = { vx -> flipDragEnd(vx) },
                    onDragCancel = { flipDragCancel() },
                    onEdgeSwipeShow = { showBars() }
                ),
                onRestart = { jumpToLeaf(0) },
                onContents = { nav.go("surahIndex") },
                onCloseBook = { jumpToLeaf(LEAF_BACK) }
            )
        }

        leafContent(underneathLeaf)

        if (turnDir != 0) {
            // Shadow the lifting sheet casts on the leaf beneath,
            // deepening toward the spine as it rises.
            Box(
                Modifier.fillMaxSize().background(
                    Brush.horizontalGradient(
                        0.45f to Color.Transparent,
                        1f to Color.Black.copy(alpha = 0.26f * bend)
                    )
                )
            )
            Box(
                Modifier.fillMaxSize().graphicsLayer {
                    transformOrigin = TransformOrigin(1f, 0.5f) // right spine
                    rotationY = if (turnDir > 0) {
                        180f * progress
                    } else {
                        180f * (1f - progress)
                    }
                    rotationZ = -0.6f * bend
                    cameraDistance = 28f * density.density
                }
            ) {
                leafContent(sheetLeaf)
                // Bend shading: fore-edge catches light, the curve
                // darkens into the gutter at the spine.
                Box(
                    Modifier.fillMaxSize().background(
                        Brush.horizontalGradient(
                            0f to Color.White.copy(alpha = 0.10f * bend),
                            0.4f to Color.Transparent,
                            0.82f to Color.Black.copy(alpha = 0.16f * bend),
                            1f to Color.Black.copy(alpha = 0.40f * bend)
                        )
                    )
                )
            }
        }

        // Page-edge stacks, gutter and ribbon ride above the sheets:
        // thickness follows reading progress through the whole book.
        val stackPos = if (turnDir != 0) {
            leaf + (target - leaf) * progress
        } else {
            leaf.toFloat()
        }
        // No paper-edge strip over the settled closed covers: the
        // cover is edge to edge. Stacks fade in as the book opens.
        if (stackPos > LEAF_COVER + 0.02f && stackPos < LEAF_BACK - 0.02f) {
            PageEdgeStacks(stackPos)
        }
        if (stackPos > LEAF_TITLE - 0.5f && stackPos < LEAF_END + 0.5f) {
            GutterShadow()
            RibbonMarker()
        }

        // Bars in the reserved bands: Appearance transparency
        // still applies to the pills themselves, capped so even
        // "Solid" lets the cream band show through slightly.
        val barAlpha = when (store.choice("chromeTransparency", "Solid")) {
            "Soft" -> 0.80f
            "Glass" -> 0.60f
            else -> 0.92f
        }
        val pillBg = PillBeige.copy(alpha = barAlpha)
        val pillBorder = PillBeigeBorder.copy(alpha = barAlpha)

        // No edge turn tabs: side chrome would sit over the ink
        // (the side margin is only 14dp). The fore-edge/spine tap
        // zones and the finger-following drag turn the leaf with
        // the bars shown or hidden, exactly as before.

        // ---- Top info bar (auto-hiding, default inside the
        // reserved top band): left bookmark + "Juz' N" pill, then
        // the overlapping play / contents-grid circles tucked
        // into the surah-name pill on the right, khatmah/clock
        // merged into the centre gap on the same baseline (next
        // overlay). One 26dp row at full band size, scaled down
        // on short screens.
        AnimatedVisibility(
            visible = onScripture && barsVisible,
            enter = fadeIn() + slideInVertically { -it },
            exit = fadeOut() + slideOutVertically { -it },
            // Default place in the top band (clear of the status
            // bar, above the ink) as wrapper padding, then the
            // long-press drag offset. The row spans the width
            // between the 14dp side margins, so it mainly travels
            // vertically when dragged.
            modifier = Modifier.align(Alignment.TopCenter)
                .padding(
                    start = 14.dp, end = 14.dp,
                    top = geometry.headerTop)
                .then(headerChrome.chromeModifier())
        ) {
            val first = data?.ayahs?.firstOrNull()
            val firstRef = if (first != null && first.surahNumber > 0) {
                "${first.surahNumber}:${first.numberInSurah}"
            } else ""
            val marked = first != null && first.surahNumber > 0 &&
                store.isBookmarked(first.surahNumber, first.numberInSurah)
            Row(
                Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    Modifier.height(geometry.headerHeight)
                        .shadow(3.dp, RoundedCornerShape(50))
                        .clip(RoundedCornerShape(50)).background(pillBg)
                        .border(1.dp, pillBorder, RoundedCornerShape(50)),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        Modifier.fillMaxHeight().clickable(role = Role.Button) {
                            resetBarsTimer()
                            if (first != null && first.surahNumber > 0) {
                                toggleBookmarkWithToast(
                                    first.surahNumber,
                                    first.numberInSurah
                                )
                            }
                        }
                            .semantics {
                                contentDescription =
                                    if (marked) "Remove page bookmark"
                                    else "Bookmark this page"
                            }
                            .padding(start = 10.dp, end = 4.dp),
                        contentAlignment = Alignment.Center
                    ) { BookmarkGlyph(filled = marked, color = PillInk) }
                    // Bookmark and Juz' are distinct buttons:
                    // 8dp clear between their targets.
                    Spacer(Modifier.width(GoldenChrome.innerGap.dp))
                    Box(
                        Modifier.fillMaxHeight()
                            .clickable(role = Role.Button) {
                                resetBarsTimer(); showJuz = true
                            }
                            .semantics { contentDescription = "Choose Juz'" }
                            .padding(start = 4.dp, end = 10.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            "Juz' ${data?.juz ?: "–"}",
                            color = PillInk, fontWeight = FontWeight.Bold,
                            fontSize = (12f * geometry.topFontScale).sp,
                            maxLines = 1
                        )
                    }
                }
                Spacer(Modifier.weight(1f))
                // Play, grid and surah are distinct buttons:
                // 8dp apart, no overlap (they used to overlap
                // by 10-12dp — Mohammed: buttons too near,
                // 2026-12-16). Height stays the 26dp band row.
                Box(
                    Modifier.zIndex(2f)
                        .size(geometry.headerHeight)
                        .shadow(3.dp, RoundedCornerShape(50))
                        .clip(RoundedCornerShape(50)).background(pillBg)
                        .border(1.dp, pillBorder, RoundedCornerShape(50))
                        .clickable(role = Role.Button) {
                            resetBarsTimer()
                            if (firstRef.isNotEmpty()) playRef(firstRef)
                        }
                        .semantics {
                            contentDescription =
                                if (playingRef == firstRef && firstRef.isNotEmpty())
                                    "Pause recitation" else "Play page recitation"
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        if (playingRef == firstRef && firstRef.isNotEmpty())
                            "❚❚" else "▶",
                        color = PillInk, fontWeight = FontWeight.Bold,
                        fontSize = (15f * geometry.topFontScale).sp
                    )
                }
                Spacer(Modifier.width(GoldenChrome.innerGap.dp))
                Box(
                    Modifier.zIndex(1f)
                        .size(geometry.headerHeight)
                        .shadow(3.dp, RoundedCornerShape(50))
                        .clip(RoundedCornerShape(50)).background(pillBg)
                        .border(1.dp, pillBorder, RoundedCornerShape(50))
                        .clickable(role = Role.Button) { nav.go("surahIndex") }
                        .semantics { contentDescription = "Contents — surah index" },
                    contentAlignment = Alignment.Center
                ) { GridGlyph(color = PillInk) }
                Spacer(Modifier.width(GoldenChrome.innerGap.dp))
                Row(
                    // Narrower cap so the widened cluster fits
                    // a 320dp phone; long names ellipsise.
                    Modifier.height(geometry.headerHeight).widthIn(max = 76.dp)
                        .shadow(3.dp, RoundedCornerShape(50))
                        .clip(RoundedCornerShape(50)).background(pillBg)
                        .border(1.dp, pillBorder, RoundedCornerShape(50))
                        .clickable(role = Role.Button) { nav.go("surahIndex") }
                        .semantics {
                            contentDescription =
                                "Surah ${data?.surahEnglish ?: ""} — contents"
                        }
                        .padding(horizontal = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("‹", color = PillInk,
                        fontSize = (13f * geometry.topFontScale).sp)
                    Spacer(Modifier.width(5.dp))
                    Text(
                        data?.surahEnglish?.ifBlank { "Quran" } ?: "Quran",
                        color = PillInk, fontWeight = FontWeight.Bold,
                        fontSize = (12f * geometry.topFontScale).sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }

        // ---- Khatmah + visible clock: merged into the header
        // row's centre gap on the SAME baseline (one 26dp row in
        // the 44dp top band), still its own auto-hiding,
        // long-press-draggable overlay so its remembered place
        // and the header's stay independent. Side padding clears
        // the corner clusters at their widest (left bookmark/Juz'
        // pill ~86dp + 14dp margin + 8dp gap = 108dp; right
        // play/grid/surah cluster ~144dp + 14dp + 8dp =
        // 166dp), so at defaults it never overlaps the header
        // pills or the ink; on narrow screens the wird label
        // ellipsises first. Neither part is clickable and the
        // long-press drag observer consumes nothing until it
        // lifts, so page turns, taps and pinch zoom pass straight
        // through; a long press on the pill moves khatmah and
        // clock together (one remembered place). The khatmah
        // pill shows only while a khatmah is active (same flag/
        // default as the Khatmah screen); the clock only while
        // its Reading-settings toggle is on, inside the khatmah
        // pill when both show. While the printed page is
        // unavailable the pill yields its place to the fallback
        // retry pill (LeafContent, same centre gap), so the two
        // never stack over each other or the ink.
        val khatmahActive = store.flag("khatmahActive", true)
        val showClock = visibleClock && clockText.isNotBlank()
        AnimatedVisibility(
            visible = onScripture && barsVisible &&
                (khatmahActive || showClock) &&
                svgFailed[page] != true,
            enter = fadeIn() + slideInVertically { -it },
            exit = fadeOut() + slideOutVertically { -it },
            modifier = Modifier.align(Alignment.TopCenter)
                .padding(
                    start = 108.dp, end = 166.dp,
                    top = geometry.headerTop)
                .then(khatmahChrome.chromeModifier())
        ) {
            Row(
                Modifier.fillMaxWidth()
                    .height(geometry.headerHeight),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                if (khatmahActive) {
                    val perDay = khatmahPerDay(store.khatmahDays)
                    val wirdStart =
                        ((store.khatmahPage - 1) / perDay) * perDay + 1
                    val wirdEnd =
                        (wirdStart + perDay - 1).coerceAtMost(604)
                    val khatmahFraction =
                        ((store.khatmahPage - 1).toFloat() / 604f)
                            .coerceIn(0f, 1f)
                    Column(
                        Modifier.weight(1f).fillMaxHeight()
                            .shadow(3.dp, RoundedCornerShape(50))
                            .clip(RoundedCornerShape(50))
                            .background(pillBg)
                            .border(1.dp, pillBorder, RoundedCornerShape(50))
                            .semantics {
                                contentDescription = "Khatmah " +
                                    "${(khatmahFraction * 100).toInt()} " +
                                    "percent, current wird pages " +
                                    "$wirdStart to $wirdEnd" +
                                    (if (showClock) ", time $clockText"
                                    else "")
                            }
                            .padding(horizontal = 9.dp, vertical = 3.dp),
                        verticalArrangement =
                            Arrangement.spacedBy(2.dp, Alignment.CenterVertically)
                    ) {
                        Row(
                            Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement =
                                Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                "${(khatmahFraction * 100).toInt()}%",
                                color = PillInk,
                                fontWeight = FontWeight.Bold,
                                fontSize =
                                    (11f * geometry.topFontScale).sp,
                                maxLines = 1)
                            Text(
                                if (wirdStart == wirdEnd) "Wird $wirdStart"
                                else "Wird $wirdStart–$wirdEnd",
                                color = PillInk,
                                fontWeight = FontWeight.SemiBold,
                                fontSize =
                                    (11f * geometry.topFontScale).sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                textAlign = TextAlign.End,
                                modifier = Modifier.weight(1f))
                            if (showClock) {
                                Text(clockText, color = PillInk,
                                    fontWeight = FontWeight.Bold,
                                    fontSize =
                                        (11f * geometry.topFontScale).sp,
                                    maxLines = 1)
                            }
                        }
                        LinearProgressIndicator(
                            progress = { khatmahFraction },
                            color = Color(0xFF8A5A12),
                            trackColor =
                                PillBeigeBorder.copy(alpha = 0.55f),
                            modifier = Modifier.fillMaxWidth()
                                .height(3.dp)
                                .clip(RoundedCornerShape(50)))
                    }
                } else if (showClock) {
                    Box(
                        Modifier.fillMaxHeight()
                            .shadow(3.dp, RoundedCornerShape(50))
                            .clip(RoundedCornerShape(50))
                            .background(pillBg)
                            .border(1.dp, pillBorder, RoundedCornerShape(50))
                            .semantics {
                                contentDescription = "Time $clockText"
                            }
                            .padding(horizontal = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(clockText, color = PillInk,
                            fontWeight = FontWeight.Bold,
                            fontSize =
                                (12f * geometry.topFontScale).sp,
                            maxLines = 1)
                    }
                }
            }
        }

        // ---- Foot page pill: diamond · bordered page number ·
        // diamond, 17dp beige at full band size, on the outer
        // corner of the spread inside the reserved bottom band
        // — bottom-right on odd pages, bottom-left on even,
        // extreme corner (8dp side inset, clear of the nav bar
        // and below the ink). Page
        // number ONLY; hizb is a separate auto-hiding pill
        // on the opposite corner (below).
        // ALWAYS VISIBLE (Mohammed clarification): deliberately
        // NOT keyed off barsVisible, unlike every other header/
        // footer overlay, so auto-hide never takes the page
        // number away. It only leaves with the scripture leaves
        // themselves (cover/title/end/back), and stays tappable
        // (go-to-page) while the rest of the bars are hidden.
        // Long-press drag moves it anywhere; the remembered place
        // then wins over the odd/even outer corner until it is
        // dragged back home or reset in Settings → Reading.
        val evenPage = page % 2 == 0
        AnimatedVisibility(
            visible = onScripture,
            enter = fadeIn() + slideInVertically { it },
            exit = fadeOut() + slideOutVertically { it },
            modifier = Modifier.align(
                if (evenPage) Alignment.BottomStart
                else Alignment.BottomEnd
            )
                .padding(
                    start = 8.dp, end = 8.dp,
                    bottom = geometry.footerBottom)
                .then(pageNumberChrome.chromeModifier())
        ) {
            Row(
                Modifier.height(geometry.footerHeight)
                    .shadow(3.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50)).background(pillBg)
                    .border(1.dp, pillBorder, RoundedCornerShape(50))
                    .clickable(role = Role.Button) {
                        resetBarsTimer(); showGoToPage = true
                    }
                    .semantics {
contentDescription = "Page $page of 604. Go to page"
                    }
                    .padding(horizontal = 7.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text("◇", color = Color(0xFFC29A3B),
                    fontSize = (10f * geometry.bottomFontScale).sp)
                Box(
                    Modifier.border(
                        1.2.dp, Color(0xFFC29A3B), RoundedCornerShape(8.dp)
                    ).padding(horizontal = 6.dp, vertical = 0.dp)
                ) {
                    Text(
                        "$page", color = PillInk,
                        fontWeight = FontWeight.Bold,
                        fontSize =
                            (13.5f * geometry.bottomFontScale).sp
                    )
                }
                Text("◇", color = Color(0xFFC29A3B),
                    fontSize = (10f * geometry.bottomFontScale).sp)
            }
        }

        // ---- Hizb pill: separate from the fixed page number,
        // opposite bottom corner of the bottom band, ordinary
        // auto-hiding chrome.
        AnimatedVisibility(
            visible = onScripture && barsVisible && data != null,
            enter = fadeIn() + slideInVertically { it },
            exit = fadeOut() + slideOutVertically { it },
            modifier = Modifier.align(
                if (evenPage) Alignment.BottomEnd
                else Alignment.BottomStart
            )
                .padding(
                    start = 8.dp, end = 8.dp,
                    bottom = geometry.footerBottom)
                .then(hizbChrome.chromeModifier())
        ) {
            Box(
                Modifier.height(geometry.footerHeight)
                    .shadow(3.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50)).background(pillBg)
                    .border(1.dp, pillBorder, RoundedCornerShape(50))
                    .semantics {
                        contentDescription = data?.let {
                            "Quarter ${it.quarterInHizb} of hizb ${it.hizb}"
                        } ?: ""
                    }
                    .padding(horizontal = 7.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    data?.let {
                        "Quarter ${it.quarterInHizb} of Hizb ${it.hizb}"
                    } ?: "",
                    color = PillInk, fontWeight = FontWeight.Bold,
                    fontSize = (12.5f * geometry.bottomFontScale).sp,
                    maxLines = 1
                )
            }
        }

        // ---- Exit pill on every open leaf (title, scripture,
        // end): centre of the footer's row in the bottom band,
        // part of the auto-hiding footer; centre tap or an
        // edge swipe always brings it back. The closed covers
        // carry their own always-visible "‹ Tabs" pill below.
        AnimatedVisibility(
            visible = leaf != LEAF_COVER && leaf != LEAF_BACK && barsVisible,
            enter = fadeIn() + slideInVertically { it },
            exit = fadeOut() + slideOutVertically { it },
            modifier = Modifier.align(Alignment.BottomCenter)
                .padding(bottom = geometry.footerBottom)
                .then(exitChrome.chromeModifier())
        ) {
            Box(
                Modifier.height(geometry.footerHeight)
                    .shadow(3.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50)).background(pillBg)
                    .border(1.dp, pillBorder, RoundedCornerShape(50))
                    .clickable(role = Role.Button) {
                        if (onExit != null) onExit() else nav.back()
                    }
                    .semantics {
                        contentDescription =
                            if (onExit != null) "Close the book, back to the tabs"
                            else "Close the book, back"
                    }
                    .padding(horizontal = 9.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    if (onExit != null) "‹ Tabs" else "‹ Back",
                    color = PillInk, fontWeight = FontWeight.Bold,
                    fontSize = (12f * geometry.bottomFontScale).sp,
                    maxLines = 1
                )
            }
        }

        // ---- Closed-cover furniture: no tab bar, no header, no
        // toolbar over the full-screen cover — only a discreet exit
        // back to the tabs and, when a place is saved, Continue.
        // System Back exits too (AppRoot). Tap/drag opens the book.
        if (leaf == LEAF_COVER || leaf == LEAF_BACK) {
            Box(
                Modifier.align(Alignment.BottomStart)
                    .navigationBarsPadding()
                    .padding(start = 16.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(50))
                    .background(Color.Black.copy(alpha = 0.42f))
                    .border(
                        1.dp, Color(0xFFC9A227).copy(alpha = 0.65f),
                        RoundedCornerShape(50)
                    )
                    .clickable(role = Role.Button) {
                        if (onExit != null) onExit() else nav.back()
                    }
                    .semantics { contentDescription = "Back to tabs" }
                    .heightIn(min = GoldenChrome.target.dp)
                    .padding(horizontal = 16.dp, vertical = 9.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    "‹ Tabs", color = Color(0xFFF3E3B3),
                    fontWeight = FontWeight.SemiBold, fontSize = 12.sp
                )
            }
            if (leaf == LEAF_COVER && continuePage > 1) {
                Box(
                    Modifier.align(Alignment.BottomEnd)
                        .navigationBarsPadding()
                        .padding(end = 16.dp, bottom = 4.dp)
                        .clip(RoundedCornerShape(50))
                        .background(Color.Black.copy(alpha = 0.42f))
                        .border(
                            1.dp, Color(0xFFC9A227).copy(alpha = 0.65f),
                            RoundedCornerShape(50)
                        )
                        .clickable(role = Role.Button) {
                            jumpToLeaf((continuePage - 1).coerceIn(0, 603))
                        }
                        .semantics {
                            contentDescription =
                                "Continue reading, page $continuePage"
                        }
                        .heightIn(min = GoldenChrome.target.dp)
                        .padding(horizontal = 16.dp, vertical = 9.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        "Continue · Page $continuePage",
                        color = Color(0xFFF3E3B3),
                        fontWeight = FontWeight.SemiBold, fontSize = 12.sp
                    )
                }
            }
        }

        // ---- Tap toolbar + follow-along: ONE merged scrollable
        // row in the bottom band, above the footer row (20dp at
        // full band size). Long-press drag moves the whole row;
        // the follow-along pills ride in it on scripture leaves.
        AnimatedVisibility(
            visible = barsVisible && leaf != LEAF_COVER && leaf != LEAF_BACK,
            enter = fadeIn() + slideInVertically { it },
            exit = fadeOut() + slideOutVertically { it },
            modifier = Modifier.align(Alignment.BottomCenter)
                .padding(
                    start = 14.dp, end = 14.dp,
                    bottom = geometry.toolbarBottom)
                .then(toolbarChrome.chromeModifier(part = "toolbar"))
        ) {
            Row(
                Modifier.height(geometry.toolbarHeight)
                    .horizontalScroll(rememberScrollState())
                    .shadow(4.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50))
                    .background(t.card.copy(alpha = barAlpha))
                    .border(
                        1.dp, t.border.copy(alpha = barAlpha),
                        RoundedCornerShape(50)
                    )
                    .padding(horizontal = 8.dp, vertical = 0.dp),
                verticalAlignment = Alignment.CenterVertically,
                // 8dp between distinct toolbar/follow buttons
                // (was 0 — targets touched); the row already
                // scrolls sideways, so overflow never crowds.
                horizontalArrangement = Arrangement.spacedBy(
                    GoldenChrome.innerGap.dp)
            ) {
                val first = data?.ayahs?.firstOrNull()
                val firstRef = if (first != null && first.surahNumber > 0) {
                    "${first.surahNumber}:${first.numberInSurah}"
                } else ""
                ToolbarItem(geometry.bottomFontScale, "‹", "Back") {
                    if (onExit != null) onExit() else nav.back()
                }
                ToolbarItem(geometry.bottomFontScale, "☰", "Contents") { nav.go("surahIndex") }
                ToolbarItem(
                    geometry.bottomFontScale,
                    if (playingRef == firstRef && firstRef.isNotEmpty()) "❚❚" else "▶",
                    "Listen"
                ) {
                    resetBarsTimer()
                    if (firstRef.isNotEmpty()) playRef(firstRef)
                }
                ToolbarItem(geometry.bottomFontScale, "☆", "Bookmarks") { nav.go("bookmarks") }
                ToolbarItem(geometry.bottomFontScale, "⌕", "Search") { nav.openSearch() }
                // One-touch font zoom (iMuslim360 mirror): each tap
                // steps the Arabic size; the printed SVG leaf is
                // sized by the band geometry (pinch zooms it).
                ToolbarItem(geometry.bottomFontScale, "A−", "Font −") {
                    resetBarsTimer()
                    store.setArabicFontSize(
                        store.arabicFontSize - READER_FONT_STEP_SP)
                }
                ToolbarItem(geometry.bottomFontScale, "A+", "Font +") {
                    resetBarsTimer()
                    store.setArabicFontSize(
                        store.arabicFontSize + READER_FONT_STEP_SP)
                }
                ToolbarItem(geometry.bottomFontScale, "⚙", "Settings") { nav.go("settings") }
                ToolbarItem(geometry.bottomFontScale, "◎", "Explore Mode") {
                    resetBarsTimer(); showExploreMode = true
                }
                ToolbarItem(geometry.bottomFontScale, "▦", "View menu") {
                    resetBarsTimer(); showViewMenu = true
                }
                if (onScripture) {
                    // Follow-along recitation controls, merged
                    // into this same row (20dp at full band size;
                    // the explanatory text of the shared
                    // FollowAlongBar lives on the study screens,
                    // not over the Mushaf). Prev/play/next ayah,
                    // highlight-follow and repeat-ayah toggles;
                    // playback advances ayah by ayah and turns
                    // the leaf at the page end while follow is on.
                    Box(
                        Modifier.width(1.dp).height(12.dp)
                            .background(t.border.copy(alpha = barAlpha))
                    )
                    val pageRefs = data?.ayahs
                        ?.filter { it.surahNumber > 0 }
                        ?.map { "${it.surahNumber}:${it.numberInSurah}" }
                        ?: emptyList()
                    val anchorRef = playingRef.ifBlank { highlightRef }
                    val anchorIndex = pageRefs.indexOf(anchorRef)
                FollowPill(
                    "‹ Prev", selected = false,
                    fontScale = geometry.bottomFontScale,
                    description = "Previous ayah"
                ) {
                    resetBarsTimer()
                    val target = pageRefs.getOrNull(anchorIndex - 1)
                        ?: pageRefs.firstOrNull()
                    if (target != null) {
                        highlightRef = target
                        playRef(target)
                    }
                }
                FollowPill(
                    if (playingRef.isNotBlank()) {
                        "❚❚ $playingRef"
                    } else {
                        "▶ Follow"
                    },
                    selected = playingRef.isNotBlank(),
                    fontScale = geometry.bottomFontScale,
                    description = if (playingRef.isNotBlank()) {
                        "Pause recitation"
                    } else {
                        "Play follow-along recitation"
                    }
                ) {
                    resetBarsTimer()
                    when {
                        playingRef.isNotBlank() -> stopPlayback()
                        anchorRef.isNotBlank() -> playRef(anchorRef)
                        pageRefs.isNotEmpty() ->
                            playRef(pageRefs.first())
                    }
                }
                FollowPill(
                    "Next ›", selected = false,
                    fontScale = geometry.bottomFontScale,
                    description = "Next ayah"
                ) {
                    resetBarsTimer()
                    val target = pageRefs.getOrNull(anchorIndex + 1)
                    if (target != null) {
                        highlightRef = target
                        playRef(target)
                    } else if (leaf in 0..602) {
                        pendingPagePlay = true
                        turnPage(1)
                    }
                }
                val followOn = store.followAlongHighlight()
                FollowPill(
                    "Highlight", selected = followOn,
                    fontScale = geometry.bottomFontScale,
                    description = if (followOn) {
                        "Highlight following, on"
                    } else {
                        "Highlight following, off"
                    }
                ) {
                    resetBarsTimer()
                    store.setFollowAlongHighlight(!followOn)
                    if (!followOn && playingRef.isNotBlank()) {
                        highlightRef = playingRef
                    }
                }
                val repeatOn = store.repeatAyah()
                FollowPill(
                    "Repeat", selected = repeatOn,
                    fontScale = geometry.bottomFontScale,
                    description = if (repeatOn) {
                        "Repeat ayah, on"
                    } else {
                        "Repeat ayah, off"
                    }
                ) {
                    resetBarsTimer()
                    store.setRepeatAyah(!repeatOn)
                }
                }
            }
        }

        // Bookmark toast capsule above the toolbar band.
        AnimatedVisibility(
            visible = bookmarkToast != null,
            enter = fadeIn() + slideInVertically { it },
            exit = fadeOut() + slideOutVertically { it },
            modifier = Modifier.align(Alignment.BottomCenter)
                .padding(bottom = 92.dp)
        ) {
            Box(
                Modifier.shadow(6.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50))
                    .background(PillBeige.copy(alpha = 0.95f))
                    .border(1.dp, PillBeigeBorder, RoundedCornerShape(50))
                    .semantics {
                        contentDescription = bookmarkToast ?: ""
                    }
                    .padding(horizontal = 16.dp, vertical = 10.dp)
            ) {
                Text(
                    "🔖 ${bookmarkToast ?: ""}",
                    color = PillInk, fontWeight = FontWeight.SemiBold,
                    fontSize = 14.sp, maxLines = 1
                )
            }
        }
    }

    if (showExploreMode) {
        ExploreModeOverlay(store, nav) { showExploreMode = false }
    }
    if (showViewMenu) {
        // Reader view menu (Video2): Bookmarks · Pages ·
        // Vertical page scrolling · Vertical with translation,
        // plus zoom slider with % readout and tajweed zoom.
        ModalBottomSheet(
            onDismissRequest = { showViewMenu = false },
            containerColor = t.sheet
        ) {
            Column(
                Modifier.fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 20.dp, vertical = 8.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("View", color = t.text, fontWeight = FontWeight.Bold,
                    fontSize = 22.sp)
                GoldenRow("☆", "Bookmarks",
                    "${store.bookmarks.size} saved pages and ayahs") {
                    showViewMenu = false; nav.go("bookmarks")
                }
                GoldenRow("☰", "Pages",
                    "Surah and parts index, page $page of 604") {
                    showViewMenu = false; nav.go("surahIndex")
                }
                GoldenRow("↕", "Vertical page scrolling",
                    "Continuous vertical reading from this surah") {
                    showViewMenu = false; nav.go("studyReader")
                }
                GoldenRow("▤", "Vertical with translation",
                    "Vertical reading with ${store.translationEdition} " +
                        "under each ayah") {
                    store.setFlag("showTranslation", true)
                    showViewMenu = false; nav.go("studyReader")
                }
                GoldenTitle("Zoom")
                WhiteCard {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("Page zoom", color = t.text,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.weight(1f))
                        Text(
                            "${zoomPercent.toInt()}%", color = t.primary,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Slider(
                        value = zoomPercent,
                        onValueChange = { percent ->
                            zoomPercent = percent
                            store.setArabicFontSize(
                                (28f * percent / 100f).coerceIn(18f, 44f))
                            resetBarsTimer()
                        },
                        valueRange = 100f..210f, steps = 21,
                        modifier = Modifier.semantics {
                            contentDescription =
                                "Zoom slider, ${zoomPercent.toInt()} percent"
                        }
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(100f, 150f, 210f).forEach { preset ->
                            OutlinePill(
                                "${preset.toInt()}%",
                                selected = zoomPercent == preset
                            ) {
                                zoomPercent = preset
                                store.setArabicFontSize(
                                    (28f * preset / 100f)
                                        .coerceIn(18f, 44f))
                            }
                        }
                    }
                }
                ToggleRow(
                    "Tajweed zoom",
                    when {
                        !store.flag("tajweedZoom") -> "Tajweed zoom off"
                        zoomPercent > 100f ->
                            "Tajweed colours at ${zoomPercent.toInt()}% " +
                                "— reviewer-confirmed tajweed markup " +
                                "is licence-pending, so the printed " +
                                "page is shown uncoloured rather " +
                                "than guessed"
                        else -> "Zoom past 100% to inspect tajweed detail"
                    },
                    store.flag("tajweedZoom")
                ) { store.setFlag("tajweedZoom", it) }
                OutlinePill("Close") { showViewMenu = false }
            }
        }
    }
    if (showJuz) {
        JuzSheet(
            currentJuz = data?.juz ?: 1,
            onDismiss = { showJuz = false },
            onPick = { juz ->
                showJuz = false
                jumpToLeaf(JUZ_START_PAGES[juz - 1] - 1)
            }
        )
    }
    if (showGoToPage) {
        GoToPageSheet(
            currentPage = page,
            onDismiss = { showGoToPage = false },
            onGo = { pageTarget ->
                showGoToPage = false
                jumpToLeaf(pageTarget - 1)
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
            },
            onBookmarkToggle = { surah, ayahNumber ->
                toggleBookmarkWithToast(surah, ayahNumber)
            }
        )
    }
}

/**
 * Page colour from Settings -> Appearance (customisation kept):
 * Cream/White/Sand/Grey/Night actually repaint the Mushaf page,
 * title and end leaves. Night also flips dark mode in Appearance,
 * so the ink token follows.
 */
@Composable
private fun mushafPageColor(store: AppStore): Color {
    val t = LocalTokens.current
    return when (store.choice("pageColor", "Cream")) {
        "White" -> Color.White
        "Sand" -> Color(0xFFF3EAD3)
        "Grey" -> Color(0xFFF2F2F4)
        "Night" -> Color(0xFF141A12)
        else -> t.mushafPage // Cream (theme pack's scripture cream)
    }
}

/**
 * Text fallback page, sized by the caller to the page box between
 * the reserved bands: the 15-line Madani block filling that box
 * in KFGQPC Uthmanic Hafs, justified RTL, header band + Basmala
 * at every surah start on the page. Appearance font size scales
 * the block (28 = reference size); auto-fit only shrinks if a
 * page would overflow its box.
 */
@Composable
private fun MushafPageContent(
    store: AppStore,
    page: Int,
    data: QuranService.MushafPageData?,
    error: String?,
    highlightRef: String,
    onPageTap: (Float) -> Unit,
    onAyahTap: (Ayah, Boolean) -> Unit,
    onRetry: () -> Unit
) {
    val t = LocalTokens.current
    BoxWithConstraints(
        Modifier.fillMaxSize().background(mushafPageColor(store))
            .pointerInput(page) {
                // Tap zones by page-width fraction: left fore-edge
                // next, right spine previous, centre toolbar.
                detectTapGestures(onTap = { offset ->
                    onPageTap(offset.x / size.width.coerceAtLeast(1))
                })
            }
            // No inset of its own: the caller already placed this
            // box between the bands with the 14dp side margin, so
            // the text block fills the ink box exactly.
    ) {
        // 15 lines filling the text area at reference size: line
        // height 1.72x keeps the KFGQPC glyphs very large (thin
        // strokes, long kashida joins) without clipping tashkeel.
        // Appearance A-/A+ scales around the 28sp reference.
        val sizeScale = (store.arabicFontSize / 28f).coerceIn(0.82f, 1.22f)
        // Dynamic fit for any size/orientation: the 15-line block
        // is sized from the actual leaf height (landscape/small
        // windows get a smaller face instead of clipping), and
        // fitScale re-derives whenever the leaf area changes
        // (rotation/resize) instead of keeping a stale shrink.
        val baseFont = ((maxHeight.value / 15f / 1.72f) * sizeScale)
            .coerceIn(15f, 40f)
        var areaHeightPx by remember(page) { mutableIntStateOf(0) }
        var fitScale by remember(page, data?.ayahs?.size, areaHeightPx) {
            mutableFloatStateOf(1f)
        }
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
                                    fitScale > 0.55f
                                ) {
                                    fitScale = (fitScale - 0.05f).coerceAtLeast(0.55f)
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
                                            onTap = { onAyahTap(head, false) }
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
                                    onPageTap = onPageTap
                                )
                            }
                        }
                        if (opening) OrnamentDivider()
                    }
                }
                error != null -> Column(
                    Modifier.fillMaxSize().padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement =
                        Arrangement.spacedBy(12.dp, Alignment.CenterVertically)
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
                    modifier = Modifier.align(Alignment.Center)
                        .padding(24.dp)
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
 * sits inside the ayah's tap annotation. Long-press any ayah for
 * its menu; a centre tap on an ayah opens it too, while taps in
 * the edge zones turn the leaf like a physical book.
 */
@Composable
private fun AyahTextBlock(
    ayahs: List<Ayah>,
    fontSize: Float,
    highlightRef: String,
    alignment: TextAlign = TextAlign.Justify,
    onAyahTap: (Ayah, Boolean) -> Unit,
    onPageTap: (Float) -> Unit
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
            lineHeight = (fontSize * 1.72f).sp,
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
                    // Edge zones turn the leaf even over text; the
                    // centre belongs to the ayah / toolbar.
                    val fraction = offset.x / size.width.coerceAtLeast(1)
                    if (fraction < 0.16f || fraction > 0.84f) {
                        onPageTap(fraction)
                    } else {
                        val ayah = ayahAt(offset)
                        if (ayah != null) onAyahTap(ayah, false)
                        else onPageTap(fraction)
                    }
                },
                onLongPress = { offset -> ayahAt(offset)?.let { onAyahTap(it, true) } }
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

// ------------------------------------------------------- physical leaves

/** One leaf of the bound book: cover, title, scripture, end, back. */
@Composable
private fun LeafContent(
    store: AppStore,
    geometry: MushafGeometry,
    leaf: Int,
    cache: Map<Int, QuranService.MushafPageData>,
    errors: Map<Int, String>,
    highlightRef: String,
    editionId: String,
    onPageTap: (Float) -> Unit,
    onAyahTap: (Ayah, Boolean) -> Unit,
    onRetry: (Int) -> Unit,
    svgFailed: Map<Int, Boolean>,
    reloadTick: Int,
    playingRef: String,
    onSvgUnavailable: (Int) -> Unit,
    onSvgAyahTap: (page: Int, surah: Int, ayah: Int, fraction: Float) -> Unit,
    leafCallbacks: MadinahLeafCallbacks,
    onRestart: () -> Unit,
    onContents: () -> Unit,
    onCloseBook: () -> Unit
) {
    when (leaf) {
        LEAF_COVER -> CoverLeaf(onPageTap)
        LEAF_TITLE -> TitleLeaf(store, editionId, onPageTap)
        LEAF_END -> EndLeaf(store, onPageTap, onRestart, onContents, onCloseBook)
        LEAF_BACK -> BackCoverLeaf(onPageTap)
        else -> {
            val p = (leaf + 1).coerceIn(1, 604)
            // Cream leaf full-screen; the ink sits between the
            // reserved bands (pages 3-604) or, for the opening
            // spread, in its unchanged large-margin exact-aspect
            // layout (pages 1-2). Header/footer defaults live in
            // the bands, so shown bars never overlap the ink.
            @Composable
            fun printedLeaf() {
                MadinahSvgPage(
                    page = p,
                    pageColor = mushafPageColor(store),
                    highlightRef = highlightRef,
                    playingRef = playingRef,
                    reloadTick = reloadTick,
                    callbacks = MadinahLeafCallbacks(
                        onAyahTap = { surah, ayahNo, fraction ->
                            onSvgAyahTap(
                                p, surah, ayahNo, fraction)
                        },
                        onPageTap = leafCallbacks.onPageTap,
                        onDragStart = leafCallbacks.onDragStart,
                        onDrag = leafCallbacks.onDrag,
                        onDragEnd = leafCallbacks.onDragEnd,
                        onDragCancel =
                            leafCallbacks.onDragCancel,
                        onEdgeSwipeShow =
                            leafCallbacks.onEdgeSwipeShow
                    ),
                    onUnavailable = onSvgUnavailable
                )
            }
            Box(
                Modifier.fillMaxSize()
                    .background(mushafPageColor(store))
            ) {
                if (svgFailed[p] != true) {
                    if (p <= 2) {
                        // Opening spread unchanged: full leaf with
                        // the 14dp side inset; the SVG fit inside
                        // keeps exact aspect in large cream
                        // margins (MadinahSvgPage.kt).
                        Box(
                            Modifier.fillMaxSize()
                                .padding(horizontal = 14.dp)
                        ) {
                            printedLeaf()
                        }
                    } else {
                        // Printed page in the box between the
                        // bands: width capped at 1.12x stretch,
                        // at least 14dp from either edge, centred.
                        // The WebView is exactly this box, so the
                        // SVG 'none' fit fills it and nothing else.
                        Box(
                            Modifier.align(Alignment.TopCenter)
                                .padding(top = geometry.topBand)
                                .width(geometry.pageBoxWidth)
                                .height(geometry.pageBoxHeight)
                        ) {
                            printedLeaf()
                        }
                    }
                } else {
                    // Fallback: KFGQPC Uthmanic Hafs text page
                    // (exact face) fitted between the bands at
                    // the same page-box width, so the header and
                    // footer clear it exactly as they clear the
                    // printed page.
                    Box(
                        Modifier.align(Alignment.TopCenter)
                            .padding(top = geometry.topBand)
                            .width(geometry.pageBoxWidth)
                            .height(geometry.pageBoxHeight)
                    ) {
                        MushafPageContent(
                            store = store,
                            page = p,
                            data = cache[p],
                            error = errors[p],
                            highlightRef = highlightRef,
                            onPageTap = onPageTap,
                            onAyahTap = onAyahTap,
                            onRetry = { onRetry(p) }
                        )
                    }
                    // Retry pill takes the khatmah pill's place
                    // in the header row's centre gap (that pill
                    // hides while the fallback shows), never over
                    // the header clusters or the ink.
                    Box(
                        Modifier.align(Alignment.TopCenter)
                            .padding(
                                start = 87.dp, end = 148.dp,
                                top = geometry.headerTop)
                            .height(geometry.headerHeight)
                            .clip(RoundedCornerShape(50))
                            .background(PillBeige)
                            .border(
                                1.dp, PillBeigeBorder,
                                RoundedCornerShape(50))
                            .clickable(role = Role.Button) {
                                onRetry(p)
                            }
                            .semantics {
                                contentDescription =
                                    "Printed page unavailable. " +
                                        "Retry download."
                            }
                            .padding(horizontal = 10.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            "Page unavailable · Retry",
                            color = PillInk,
                            fontWeight = FontWeight.SemiBold,
                            fontSize =
                                (12f * geometry.topFontScale).sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }
    }
}

/** Tap-zone detector shared by the non-scripture leaves. */
private fun Modifier.leafTapZones(onPageTap: (Float) -> Unit): Modifier =
    pointerInput(Unit) {
        detectTapGestures(onTap = { offset ->
            onPageTap(offset.x / size.width.coerceAtLeast(1))
        })
    }

/**
 * Closed front cover, FULL SCREEN edge to edge (Mohammed,
 * 2026-12-15): selecting Quran shows this navy/gold cover filling
 * the whole display — no desk, no card inset, no tab bar or header
 * over it. Tap anywhere (or drag right) and the cover leaf flips
 * open around the right spine into the title page / Al-Fatihah.
 */
@Composable
private fun CoverLeaf(onPageTap: (Float) -> Unit) {
    Box(
        Modifier.fillMaxSize()
            .leafTapZones(onPageTap)
            .semantics {
                contentDescription =
                    "Quran front cover. Tap or drag right to open."
            }
    ) {
        QuranCoverArt(Modifier.fillMaxSize(), fullScreen = true)
        Box(
            Modifier.align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(bottom = 64.dp)
                .clip(RoundedCornerShape(50))
                .background(Color.Black.copy(alpha = 0.42f))
                .padding(horizontal = 16.dp, vertical = 8.dp)
        ) {
            Text(
                "Tap to open the Mushaf",
                color = Color(0xFFF3E3B3), fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

/** Inside title page between cover and Al-Fatihah. */
@Composable
private fun TitleLeaf(
    store: AppStore, editionId: String, onPageTap: (Float) -> Unit
) {
    val t = LocalTokens.current
    val edition = ContentData.mushafEditions.firstOrNull { it.id == editionId }
    Box(
        Modifier.fillMaxSize().background(mushafPageColor(store))
            .leafTapZones(onPageTap)
            .semantics { contentDescription = "Title page" }
    ) {
        // Inside of the board: endpaper derived from the cover
        // photograph (desaturated, cream-washed), full bleed.
        QuranCoverArt(
            Modifier.fillMaxSize(), fullScreen = true,
            variant = QuranCoverVariant.Endpaper
        )
        Column(
            Modifier.fillMaxSize()
                .padding(start = 18.dp, end = 18.dp, top = 66.dp, bottom = 54.dp)
                .border(2.dp, t.gold, RoundedCornerShape(8.dp)).padding(4.dp)
                .border(0.75.dp, t.goldText.copy(alpha = 0.6f),
                    RoundedCornerShape(6.dp))
                .padding(4.dp)
                .border(1.dp, t.gold.copy(alpha = 0.85f),
                    RoundedCornerShape(4.dp))
                .padding(horizontal = 24.dp, vertical = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Canvas(Modifier.size(96.dp)) {
                val c = center
                val r = size.minDimension / 2f
                drawCircle(t.gold, r, c, style = Stroke(2.5f))
                drawCircle(t.gold, r * 0.82f, c, style = Stroke(1.2f))
                val diamond = Path().apply {
                    moveTo(c.x, c.y - r * 0.58f)
                    lineTo(c.x + r * 0.58f, c.y)
                    lineTo(c.x, c.y + r * 0.58f)
                    lineTo(c.x - r * 0.58f, c.y)
                    close()
                }
                drawPath(diamond, t.goldText, style = Stroke(1.8f))
                drawCircle(t.goldText, r * 0.10f, c)
            }
            Spacer(Modifier.height(22.dp))
            Text(
                "القرآن الكريم", color = t.mushafText, fontSize = 42.sp,
                lineHeight = 64.sp, fontFamily = UthmanicHafsFamily,
                fontWeight = FontWeight.Bold, textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(10.dp))
            OrnamentDivider()
            Spacer(Modifier.height(14.dp))
            Text(
                "QURAN TAYIBA", color = t.goldText, fontSize = 15.sp,
                fontWeight = FontWeight.Bold, letterSpacing = 4.sp,
                textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(8.dp))
            Text(
                edition?.name ?: "Hafs — Madani Mushaf",
                color = t.muted, fontSize = 12.sp, textAlign = TextAlign.Center
            )
            Text(
                listOfNotNull(
                    edition?.riwayah, edition?.script,
                    edition?.pages?.takeIf { it > 0 }?.let { "$it pages" }
                ).joinToString(" · "),
                color = t.muted, fontSize = 12.sp, textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(30.dp))
            Text(
                "Drag right for the next page · drag left to go back\n" +
                    "Tap the left edge to turn · long-press an ayah for its menu",
                color = t.muted, fontSize = 12.5.sp, lineHeight = 19.sp,
                textAlign = TextAlign.Center
            )
        }
    }
}

/** End page after page 604, before the back cover. */
@Composable
private fun EndLeaf(
    store: AppStore,
    onPageTap: (Float) -> Unit,
    onRestart: () -> Unit,
    onContents: () -> Unit,
    onCloseBook: () -> Unit
) {
    val t = LocalTokens.current
    Box(
        Modifier.fillMaxSize().background(mushafPageColor(store))
            .leafTapZones(onPageTap)
            .semantics { contentDescription = "End of the Mushaf" }
    ) {
        // Closing endpaper, derived from the cover like the title.
        QuranCoverArt(
            Modifier.fillMaxSize(), fullScreen = true,
            variant = QuranCoverVariant.Endpaper
        )
        Column(
            Modifier.fillMaxSize()
                .padding(start = 18.dp, end = 18.dp, top = 66.dp, bottom = 54.dp)
                .border(2.dp, t.gold, RoundedCornerShape(8.dp)).padding(4.dp)
                .border(0.75.dp, t.goldText.copy(alpha = 0.6f),
                    RoundedCornerShape(6.dp))
                .padding(4.dp)
                .border(1.dp, t.gold.copy(alpha = 0.85f),
                    RoundedCornerShape(4.dp))
                .padding(horizontal = 28.dp, vertical = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            OrnamentDivider()
            Spacer(Modifier.height(20.dp))
            Text(
                "تمّت بحمد الله", color = t.mushafText, fontSize = 36.sp,
                lineHeight = 58.sp, fontFamily = UthmanicHafsFamily,
                fontWeight = FontWeight.Bold, textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(8.dp))
            Text(
                "End of the Mushaf", color = t.goldText, fontSize = 13.5.sp,
                fontWeight = FontWeight.Bold, letterSpacing = 2.sp,
                textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(12.dp))
            Text(
                "You have reached the last page of this copy. " +
                    "Drag right once more to close the book, or begin again.",
                color = t.muted, fontSize = 12.sp, lineHeight = 21.sp,
                textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(26.dp))
            BrownPill("Return to Al-Fatihah", Modifier.fillMaxWidth()) {
                onRestart()
            }
            Spacer(Modifier.height(10.dp))
            OutlinePill(
                "Contents — 114 surahs", modifier = Modifier.fillMaxWidth()
            ) { onContents() }
            Spacer(Modifier.height(10.dp))
            OutlinePill(
                "Close the book", modifier = Modifier.fillMaxWidth()
            ) { onCloseBook() }
            Spacer(Modifier.height(20.dp))
            OrnamentDivider()
        }
    }
}

/**
 * Back cover, full screen like the front: the same cover photograph
 * mirrored and darkened (QuranCoverVariant.Back) so the closed book
 * ends on a real back board. Tap/drag left to reopen at the end page.
 */
@Composable
private fun BackCoverLeaf(onPageTap: (Float) -> Unit) {
    Box(
        Modifier.fillMaxSize()
            .leafTapZones(onPageTap)
            .semantics {
                contentDescription =
                    "Quran back cover. Tap or drag left to reopen."
            }
    ) {
        QuranCoverArt(
            Modifier.fillMaxSize(), fullScreen = true,
            variant = QuranCoverVariant.Back
        )
        Column(
            Modifier.align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(bottom = 64.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                "QURAN TAYIBA", color = Color(0xFFF3E3B3),
                fontSize = 13.sp, fontWeight = FontWeight.Bold,
                letterSpacing = 3.sp, textAlign = TextAlign.Center
            )
            Box(
                Modifier.clip(RoundedCornerShape(50))
                    .background(Color.Black.copy(alpha = 0.42f))
                    .padding(horizontal = 16.dp, vertical = 8.dp)
            ) {
                Text(
                    "Tap to reopen",
                    color = Color(0xFFF3E3B3), fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}

// ------------------------------------------------- book furniture overlays

/**
 * Page-edge stacks at both fore-edges: the unread block on the left
 * thins as reading progresses, the turned block on the right (behind
 * the spine) thickens. [stackPos] is the fractional leaf position,
 * so thickness moves smoothly through a turn. Drawn inside the page
 * margins — the scripture layout never reflows.
 */
@Composable
private fun PageEdgeStacks(stackPos: Float) {
    val span = (LEAF_BACK - LEAF_COVER).toFloat()
    val read = ((stackPos - LEAF_COVER) / span).coerceIn(0f, 1f)
    val maxDp = 13f
    Box(Modifier.fillMaxSize()) {
        EdgeStack(
            thicknessDp = maxDp * (1f - read), fromLeft = true,
            modifier = Modifier.align(Alignment.CenterStart)
        )
        EdgeStack(
            thicknessDp = maxDp * read, fromLeft = false,
            modifier = Modifier.align(Alignment.CenterEnd)
        )
    }
}

@Composable
private fun EdgeStack(
    thicknessDp: Float,
    fromLeft: Boolean,
    modifier: Modifier = Modifier
) {
    if (thicknessDp < 0.8f) return
    Canvas(modifier.width(thicknessDp.dp).fillMaxHeight()) {
        // Paper block base, shaded toward the outer fore-edge.
        drawRect(Color(0xFFE9DCC0))
        val step = 1.7.dp.toPx()
        var x = step
        var i = 0
        while (x < size.width) {
            drawLine(
                color = if (i % 2 == 0) {
                    Color(0xFFC9B78F).copy(alpha = 0.75f)
                } else {
                    Color(0xFFF6EDD6).copy(alpha = 0.9f)
                },
                start = Offset(x, 0f), end = Offset(x, size.height),
                strokeWidth = 1f
            )
            x += step
            i++
        }
        // Dark fore-edge line where the block meets the air.
        val edgeX = if (fromLeft) 0.75f else size.width - 0.75f
        drawLine(
            color = Color(0xFF8A744C).copy(alpha = 0.8f),
            start = Offset(edgeX, 0f), end = Offset(edgeX, size.height),
            strokeWidth = 1.5f
        )
    }
}

/** Gutter shadow falling from the right binding onto the leaf. */
@Composable
private fun GutterShadow() {
    Box(Modifier.fillMaxSize()) {
        Box(
            Modifier.align(Alignment.CenterEnd).width(14.dp).fillMaxHeight()
                .background(
                    Brush.horizontalGradient(
                        0f to Color.Transparent,
                        0.72f to Color.Black.copy(alpha = 0.07f),
                        1f to Color.Black.copy(alpha = 0.20f)
                    )
                )
        )
        // Fore-edge light line on the left.
        Box(
            Modifier.align(Alignment.CenterStart).width(10.dp).fillMaxHeight()
                .background(
                    Brush.horizontalGradient(
                        listOf(
                            Color.Black.copy(alpha = 0.10f),
                            Color.Transparent
                        )
                    )
                )
        )
    }
}

/** Silk ribbon marker hanging from the top of the spine. */
@Composable
private fun RibbonMarker() {
    Box(Modifier.fillMaxSize()) {
        Canvas(
            // In the spine margin, beside the text — never over ayahs.
            Modifier.align(Alignment.TopEnd)
                .padding(end = 2.dp)
                .width(10.dp).fillMaxHeight(0.36f)
        ) {
            val w = size.width
            val h = size.height
            val ribbon = Path().apply {
                moveTo(0f, 0f)
                lineTo(w, 0f)
                lineTo(w, h)
                lineTo(w / 2f, h - w * 0.72f) // swallow-tail notch
                lineTo(0f, h)
                close()
            }
            drawPath(ribbon, Color(0xFF7A1F2B))
            // Gold selvedge lines and a centre sheen.
            drawLine(
                Color(0xFFC9A227).copy(alpha = 0.85f),
                Offset(1.6f, 0f), Offset(1.6f, h - w * 0.36f), 1.4f
            )
            drawLine(
                Color(0xFFC9A227).copy(alpha = 0.85f),
                Offset(w - 1.6f, 0f), Offset(w - 1.6f, h - w * 0.36f), 1.4f
            )
            drawLine(
                Color.White.copy(alpha = 0.16f),
                Offset(w * 0.38f, 0f), Offset(w * 0.38f, h - w * 0.55f),
                w * 0.22f
            )
        }
    }
}

// ------------------------------------------------------------------ glyphs

/** Original bookmark ribbon glyph (filled when the page is marked). */
@Composable
private fun BookmarkGlyph(filled: Boolean, color: Color) {
    Canvas(Modifier.size(width = 12.dp, height = 15.dp)) {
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
    Canvas(Modifier.size(14.dp)) {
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
private fun ToolbarItem(
    fontScale: Float, symbol: String, label: String,
    onClick: () -> Unit
) {
    val t = LocalTokens.current
    Column(
        // Band-capped height (20dp row); width at least 36dp
        // so no toolbar target is a sliver (labels wider
        // than that keep their natural width).
        Modifier.fillMaxHeight().widthIn(min = 36.dp)
            .clip(RoundedCornerShape(50))
            .clickable(role = Role.Button) { onClick() }
            .semantics { contentDescription = label }
            .padding(horizontal = 6.dp, vertical = 0.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(symbol, color = t.primary,
            fontSize = (13f * fontScale).sp,
            lineHeight = (13.5f * fontScale).sp,
            fontWeight = FontWeight.Bold)
        Text(label, color = t.muted,
            fontSize = (8f * fontScale).sp,
            lineHeight = (9f * fontScale).sp,
            fontWeight = FontWeight.SemiBold)
    }
}

/** One compact pill in the reader's follow-along row. */
@Composable
private fun FollowPill(
    label: String,
    selected: Boolean,
    fontScale: Float,
    description: String,
    onClick: () -> Unit
) {
    val t = LocalTokens.current
    Box(
        Modifier.fillMaxHeight().clip(RoundedCornerShape(50))
            .background(
                if (selected) t.primary.copy(alpha = 0.16f)
                else Color.Transparent
            )
            .border(
                1.dp,
                if (selected) t.primary else t.border,
                RoundedCornerShape(50)
            )
            .clickable(role = Role.Button) { onClick() }
            .semantics { contentDescription = description }
            .padding(horizontal = 10.dp, vertical = 0.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            label,
            color = if (selected) t.primary else t.muted,
            fontWeight = FontWeight.SemiBold,
            fontSize = (11.5f * fontScale).sp,
            maxLines = 1
        )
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
    onShare: () -> Unit,
    onBookmarkToggle: ((Int, Int) -> Unit)? = null
) {
    val t = LocalTokens.current
    val clipboard = LocalClipboardManager.current
    val ref = "${ayah.surahNumber}:${ayah.numberInSurah}"
    var translation by remember(ref) { mutableStateOf("") }
    // SVG-tap entries may arrive before the text page loads; the
    // sheet then fills the Arabic from the same live fetch.
    var fetchedArabic by remember(ref) { mutableStateOf("") }
    var translationError by remember(ref) { mutableStateOf(false) }
    LaunchedEffect(ref, store.translationEdition) {
        runCatching { QuranService.fetchAyah(ref, store.translationEdition) }
            .onSuccess { translation = it.translation; fetchedArabic = it.arabic }
            .onFailure { translationError = true }
    }
    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = t.sheet) {
        Column(
            Modifier.fillMaxWidth()
                .verticalScroll(rememberScrollState())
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
                Text(ayah.surahArabic, color = t.goldText, fontSize = 26.sp,
                    fontFamily = UthmanicHafsFamily,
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
                        ayah.arabic.ifBlank { fetchedArabic },
                        color = t.mushafText, fontSize = 27.sp,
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
                    if (onBookmarkToggle != null) {
                        onBookmarkToggle(ayah.surahNumber, ayah.numberInSurah)
                    } else {
                        store.toggleBookmark(
                            Bookmark(
                                ayah.surahNumber, ayah.numberInSurah,
                                editionId
                            )
                        )
                    }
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
            // Tafsir + i'rab on the same ayah page (iMuslim360
            // mirror), labelled licensed-pending until sourced.
            AyahStudySections(store = store, ref = ref, onOpenStudy = onStudy)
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
 * Contents / Index (Video1): four tabs — Surah · Parts · Notes ·
 * Bookmarks — each with sort chips and an honest empty state
 * (never fake rows). Search filters the open tab. Tapping a
 * surah/part opens the Mushaf at its page; notes/bookmarks open
 * the reader at the saved ayah. Notes are bookmark notes (the
 * on-device note model); empty until the reader saves one.
 */
@Composable
fun GoldenSurahIndexScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var tab by remember { mutableStateOf("Surah") }
    var query by remember { mutableStateOf("") }
    var sort by remember { mutableStateOf("1–114") }
    val q = query.trim().lowercase()
    val sortOptions = when (tab) {
        "Surah" -> listOf("1–114", "Name A–Z", "Most ayahs")
        "Parts" -> listOf("1–30", "30–1")
        else -> listOf("Recent", "Reference")
    }
    val surahs = SurahCatalog.all.filter {
        q.isEmpty() || it.englishName.lowercase().contains(q) ||
            it.arabicName.contains(query.trim()) ||
            it.number.toString() == q || "juz ${it.startJuz}" == q
    }.let { rows ->
        when (sort) {
            "Name A–Z" -> rows.sortedBy { it.englishName }
            "Most ayahs" -> rows.sortedByDescending { it.ayahCount }
            else -> rows.sortedBy { it.number }
        }
    }
    val parts = (1..30).filter {
        q.isEmpty() || it.toString() == q || "juz $it" == q ||
            "part $it" == q
    }.let { if (sort == "30–1") it.reversed() else it }
    val noteBookmarks = store.bookmarks.filter { b ->
        b.note.isNotBlank() && (q.isEmpty() ||
            b.note.lowercase().contains(q) ||
            "${b.surah}:${b.ayah}".contains(q))
    }.let { rows ->
        if (sort == "Reference") {
            rows.sortedWith(compareBy({ it.surah }, { it.ayah }))
        } else rows.reversed()
    }
    val bookmarkRows = store.bookmarks.filter { b ->
        q.isEmpty() || "${b.surah}:${b.ayah}".contains(q) ||
            (SurahCatalog.surah(b.surah)?.englishName
                ?.lowercase()?.contains(q) == true)
    }.let { rows ->
        if (sort == "Reference") {
            rows.sortedWith(compareBy({ it.surah }, { it.ayah }))
        } else rows.reversed()
    }
    Column(
        Modifier.fillMaxSize().padding(horizontal = 16.dp)
            .padding(bottom = 92.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        GoldenTitle("Index")
        ChipRow(listOf("Surah", "Parts", "Notes", "Bookmarks"), tab) {
            tab = it
            sort = when (it) {
                "Surah" -> "1–114"; "Parts" -> "1–30"; else -> "Recent"
            }
        }
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            placeholder = { Text("Search this tab — try “kahf”") },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(50)
        )
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text("Sort", color = t.muted, fontSize = 13.sp)
            Box(Modifier.weight(1f)) {
                ChipRow(sortOptions, sort) { sort = it }
            }
        }
        LazyColumn(
            Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            when (tab) {
                "Surah" -> {
                    item {
                        Text(
                            "${surahs.size} of 114 surahs",
                            color = t.muted, fontSize = 13.sp
                        )
                    }
                    if (surahs.isEmpty()) item {
                        IndexEmpty(
                            "No surah matches “$query”",
                            "Try a name like “kahf”, an Arabic name, " +
                                "or a number 1–114.",
                            showClear = q.isNotEmpty()
                        ) { query = "" }
                    }
                    items(surahs, key = { it.number }) { surah ->
                        IndexRow(
                            number = surah.number,
                            title = surah.englishName,
                            detail = "${surah.ayahCount} ayahs · " +
                                "Juz' ${surah.startJuz} · Page " +
                                "${surah.startPage.coerceAtMost(604)}",
                            arabic = surah.arabicName
                        ) {
                            nav.openReader(
                                surah.number, store.selectedEditionId, 1)
                        }
                    }
                }
                "Parts" -> {
                    item {
                        Text(
                            "${parts.size} of 30 parts (ajza')",
                            color = t.muted, fontSize = 13.sp
                        )
                    }
                    if (parts.isEmpty()) item {
                        IndexEmpty(
                            "No part matches “$query”",
                            "Parts are numbered 1–30 — try “juz 18”.",
                            showClear = q.isNotEmpty()
                        ) { query = "" }
                    }
                    items(parts, key = { it }) { juz ->
                        val page = JUZ_START_PAGES[juz - 1]
                        val start = SurahCatalog.all
                            .lastOrNull { it.startPage <= page }
                        IndexRow(
                            number = juz,
                            title = "Juz' $juz",
                            detail = "Page $page" + (start?.let {
                                " · begins in ${it.englishName}"
                            } ?: ""),
                            arabic = start?.arabicName ?: ""
                        ) {
                            nav.openPage(page, store.selectedEditionId)
                        }
                    }
                }
                "Notes" -> {
                    item {
                        Text(
                            "${noteBookmarks.size} notes on this device",
                            color = t.muted, fontSize = 13.sp
                        )
                    }
                    if (noteBookmarks.isEmpty()) item {
                        IndexEmpty(
                            if (q.isEmpty()) "No notes yet"
                            else "No note matches “$query”",
                            if (q.isEmpty()) {
                                "Notes you save on a bookmarked ayah " +
                                    "in the reader appear here."
                            } else {
                                "Try a word from the note, or its " +
                                    "reference like 2:255."
                            },
                            showClear = q.isNotEmpty()
                        ) { query = "" }
                    }
                    items(
                        noteBookmarks,
                        key = { "n${it.surah}:${it.ayah}" }
                    ) { b ->
                        val surah = SurahCatalog.surah(b.surah)
                        IndexRow(
                            number = b.surah,
                            title = b.note,
                            detail = "${surah?.englishName ?: "Surah"} " +
                                "${b.surah}:${b.ayah}",
                            arabic = surah?.arabicName ?: ""
                        ) {
                            nav.openReader(b.surah, b.editionId, b.ayah)
                        }
                    }
                }
                else -> {
                    item {
                        Text(
                            "${bookmarkRows.size} bookmarks on this device",
                            color = t.muted, fontSize = 13.sp
                        )
                    }
                    if (bookmarkRows.isEmpty()) item {
                        IndexEmpty(
                            if (q.isEmpty()) "No bookmarks yet"
                            else "No bookmark matches “$query”",
                            if (q.isEmpty()) {
                                "Tap the bookmark pill in the Mushaf " +
                                    "reader and the page is saved here."
                            } else {
                                "Try a surah name or a reference " +
                                    "like 18:1."
                            },
                            showClear = q.isNotEmpty()
                        ) { query = "" }
                    }
                    items(
                        bookmarkRows,
                        key = { "b${it.surah}:${it.ayah}" }
                    ) { b ->
                        val surah = SurahCatalog.surah(b.surah)
                        IndexRow(
                            number = b.surah,
                            title = "${surah?.englishName ?: "Surah"} " +
                                "${b.surah}:${b.ayah}",
                            detail = b.note.ifBlank { "Page bookmark" },
                            arabic = surah?.arabicName ?: ""
                        ) {
                            nav.openReader(b.surah, b.editionId, b.ayah)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun IndexEmpty(
    title: String, detail: String, showClear: Boolean,
    onClear: () -> Unit
) {
    val t = LocalTokens.current
    WhiteCard {
        Text(title, color = t.text, fontWeight = FontWeight.Bold)
        Text(detail, color = t.muted)
        if (showClear) OutlinePill("Clear search") { onClear() }
    }
}

@Composable
private fun IndexRow(
    number: Int, title: String, detail: String, arabic: String,
    onClick: () -> Unit
) {
    val t = LocalTokens.current
    WhiteCard(onClick = onClick) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(44.dp).clip(CircleShape)
                    .background(t.primary.copy(alpha = 0.1f))
                    .border(1.5.dp, t.gold, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    "$number", color = t.primary,
                    fontWeight = FontWeight.Bold, fontSize = 14.sp
                )
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(
                    title, color = t.text, fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
                Text(detail, color = t.muted, fontSize = 13.sp)
            }
            if (arabic.isNotBlank()) {
                Text(
                    arabic, color = t.primary,
                    fontFamily = UthmanicHafsFamily,
                    fontSize = 25.sp, fontWeight = FontWeight.Bold
                )
            }
        }
    }
}
