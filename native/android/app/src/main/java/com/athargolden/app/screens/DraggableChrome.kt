package com.athargolden.app.screens

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.zIndex
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedback
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.PointerInputScope
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import com.athargolden.app.data.AppStore
import java.util.Locale
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlinx.coroutines.withTimeoutOrNull

/**
 * Long-press-to-move reader chrome (Mohammed, 2026-12-15): the page
 * number and every header/footer bar in the Mushaf reader can be
 * long-pressed and dragged to a place of the reader's choosing, and
 * the last place is remembered across sessions.
 *
 * How it works:
 *  - Each chrome group gets a [DraggableChromeState] via
 *    [rememberDraggableChrome] and applies
 *    [DraggableChromeState.chromeModifier] AFTER its usual
 *    alignment + default-position padding in the modifier chain, so
 *    the measured size/position is the visible pill/bar itself, not
 *    its positioning padding. With no remembered place the offset is
 *    zero and the default layout is pixel-identical to before.
 *  - The remembered place is the drag OFFSET from the default
 *    position, normalised by the container size and persisted via
 *    AppStore choices as `chromePos_<id>` = "x,y" (fractions, US
 *    locale so the comma separator is unambiguous). Offset-from-
 *    default keeps default behaviours that move on their own — the
 *    page-number pill still flips corner with page parity until the
 *    reader moves it, after which the remembered place wins.
 *  - A group may have several parts sharing one state/offset (the
 *    khatmah bar + visible clock, the toolbar + follow-along bar):
 *    dragging either part moves both, and clamping/snapping use the
 *    union bounds of the parts currently on screen.
 *  - Gesture: an Initial-pass observer that consumes NOTHING until
 *    the long press fires, so normal taps on the chrome's own
 *    buttons, page-edge taps, the book-flip drag, pinch zoom and
 *    ayah taps all behave exactly as before (a finger that moves
 *    past touch slop, lifts, or is joined by a second finger before
 *    the long press abandons the gesture untouched). Once the long
 *    press fires it consumes every change in the Initial pass, so
 *    the flip drag / zoom / ayah tap / button click underneath
 *    never fire, and the release click is suppressed. Initial pass
 *    (rather than detectDragGesturesAfterLongPress in the Main
 *    pass) is what lets a long press starting on a clickable child
 *    pill still lift the whole group.
 *  - While dragging the group lifts (1.04 scale, shadow, gold
 *    border, raised z-index) with a LongPress haptic, and the
 *    reader pauses its auto-hide countdown via [onDraggingChanged].
 *  - Release clamps the group fully inside the container with a
 *    4dp margin and snaps within ~14dp to the container edges, the
 *    centre, or the group's own default row/column. Snapping back
 *    exactly onto the default place clears the remembered place, so
 *    default behaviour (e.g. page-parity corner) resumes.
 */

/** Chrome group ids, persisted as `chromePos_<id>`. */
val CHROME_POS_IDS = listOf(
    "header", "khatmah", "hizb", "exit", "toolbar", "pageNumber"
)

fun chromePosKey(id: String): String = "chromePos_$id"

/** Forget every remembered chrome place (Settings → Reading). */
fun AppStore.resetChromePositions() {
    CHROME_POS_IDS.forEach { removeChoice(chromePosKey(it)) }
}

private val ChromeDragGold = Color(0xFFC9A227)

/** Parse a persisted "x,y" offset fraction; null = default place. */
private fun parseChromePos(raw: String): Offset? {
    if (raw.isBlank()) return null
    val parts = raw.split(',')
    if (parts.size != 2) return null
    val x = parts[0].trim().toFloatOrNull() ?: return null
    val y = parts[1].trim().toFloatOrNull() ?: return null
    if (!x.isFinite() || !y.isFinite()) return null
    return Offset(x, y)
}

private data class ChromePart(val size: IntSize, val topLeft: Offset)

class DraggableChromeState internal constructor(val id: String) {
    /** Current drag offset from the default position, in px. */
    var offset by mutableStateOf(Offset.Zero)
        internal set

    /** True between long-press lift and release. */
    var dragging by mutableStateOf(false)
        private set

    // Wired up by rememberDraggableChrome on every composition.
    internal var store: AppStore? = null
    internal var haptic: HapticFeedback? = null
    internal var containerSize: IntSize = IntSize.Zero
    internal var onDraggingChanged: (Boolean) -> Unit = {}

    // Measured parts (plain vars: written during layout, read at
    // drag start; they must not drive recomposition).
    private val parts = mutableMapOf<String, ChromePart>()

    // Drag-session snapshot, captured at long-press lift.
    private var dragStartOffset = Offset.Zero
    private var dragStartUnionTopLeft = Offset.Zero
    private var dragUnionSize = IntSize.Zero
    private var marginPx = 0f
    private var snapPx = 0f

    internal fun measurePart(part: String, size: IntSize, topLeft: Offset?) {
        if (size.width <= 0 || size.height <= 0) {
            parts.remove(part)
            return
        }
        val previous = parts[part]
        parts[part] = ChromePart(size, topLeft ?: previous?.topLeft ?: Offset.Zero)
    }

    internal fun partTopLeft(part: String): Offset? = parts[part]?.topLeft

    /** Union bounds of the parts currently on screen, or null. */
    private fun unionBounds(): Pair<Offset, IntSize>? {
        val visible = parts.values.filter { it.size.width > 0 && it.size.height > 0 }
        if (visible.isEmpty()) return null
        val left = visible.minOf { it.topLeft.x }
        val top = visible.minOf { it.topLeft.y }
        val right = visible.maxOf { it.topLeft.x + it.size.width }
        val bottom = visible.maxOf { it.topLeft.y + it.size.height }
        return Offset(left, top) to IntSize(
            (right - left).roundToInt(), (bottom - top).roundToInt()
        )
    }

    /** Long press fired: lift the group. False = cannot drag now. */
    internal fun beginDrag(marginPx: Float, snapPx: Float): Boolean {
        if (dragging) return false
        if (containerSize.width <= 0 || containerSize.height <= 0) return false
        val (unionTopLeft, unionSize) = unionBounds() ?: return false
        this.marginPx = marginPx
        this.snapPx = snapPx
        dragStartOffset = offset
        dragStartUnionTopLeft = unionTopLeft
        dragUnionSize = unionSize
        dragging = true
        haptic?.performHapticFeedback(HapticFeedbackType.LongPress)
        onDraggingChanged(true)
        return true
    }

    /** Finger has moved [totalDrag] px (container coords) since lift. */
    internal fun dragBy(totalDrag: Offset) {
        if (!dragging) return
        val clamped = clampTopLeft(dragStartUnionTopLeft + totalDrag)
        offset = dragStartOffset + (clamped - dragStartUnionTopLeft)
    }

    /**
     * Release (or cancel): snap, clamp, persist the remembered
     * place. A lift-and-release without really moving changes
     * nothing, so an accidental long press never nudges the bar.
     */
    internal fun endDrag(movedPx: Float) {
        if (!dragging) return
        dragging = false
        try {
            if (movedPx < marginPx) {
                offset = dragStartOffset
                return
            }
            val unionTopLeft =
                dragStartUnionTopLeft + (offset - dragStartOffset)
            val defaultTopLeft = dragStartUnionTopLeft - dragStartOffset
            val snapped = clampTopLeft(
                Offset(
                    snapAxis(
                        unionTopLeft.x,
                        listOf(
                            marginPx,
                            (containerSize.width - dragUnionSize.width) / 2f,
                            containerSize.width - dragUnionSize.width - marginPx,
                            defaultTopLeft.x
                        )
                    ),
                    snapAxis(
                        unionTopLeft.y,
                        listOf(
                            marginPx,
                            (containerSize.height - dragUnionSize.height) / 2f,
                            containerSize.height - dragUnionSize.height - marginPx,
                            defaultTopLeft.y
                        )
                    )
                )
            )
            offset = dragStartOffset + (snapped - dragStartUnionTopLeft)
            val backAtDefault =
                abs(snapped.x - defaultTopLeft.x) < 0.5f &&
                    abs(snapped.y - defaultTopLeft.y) < 0.5f
            val store = store ?: return
            if (backAtDefault) {
                // Home again: forget the custom place so default
                // behaviour (page-parity corner etc.) resumes.
                store.removeChoice(chromePosKey(id))
            } else if (containerSize.width > 0 && containerSize.height > 0) {
                store.setChoice(
                    chromePosKey(id),
                    String.format(
                        Locale.US, "%.4f,%.4f",
                        offset.x / containerSize.width,
                        offset.y / containerSize.height
                    )
                )
            }
        } finally {
            onDraggingChanged(false)
        }
    }

    /** Keep the whole group inside the container, 4dp margin. */
    private fun clampTopLeft(topLeft: Offset): Offset {
        val maxX = (containerSize.width - dragUnionSize.width - marginPx)
            .coerceAtLeast(marginPx)
        val maxY = (containerSize.height - dragUnionSize.height - marginPx)
            .coerceAtLeast(marginPx)
        return Offset(
            topLeft.x.coerceIn(marginPx, maxX),
            topLeft.y.coerceIn(marginPx, maxY)
        )
    }

    private fun snapAxis(value: Float, targets: List<Float>): Float {
        val target = targets.minByOrNull { abs(it - value) } ?: return value
        return if (abs(target - value) <= snapPx) target else value
    }
}

/**
 * Create/remember the drag state for chrome group [id], restoring
 * its remembered place from the store. [containerSize] is the
 * reader root size (the bounds the group is clamped inside);
 * [onDraggingChanged] lets the reader pause auto-hide while a
 * group is being moved.
 */
@Composable
fun rememberDraggableChrome(
    id: String,
    store: AppStore,
    containerSize: IntSize,
    onDraggingChanged: (Boolean) -> Unit
): DraggableChromeState {
    val configuration = LocalConfiguration.current
    val density = LocalDensity.current
    val state = remember(id) {
        DraggableChromeState(id).apply {
            // Seed from the screen size so a remembered place is
            // already applied on the first frame (the reader is
            // full-screen); the effect below refines it to the
            // exact container size once measured.
            parseChromePos(store.choice(chromePosKey(id)))?.let { fraction ->
                offset = Offset(
                    fraction.x * configuration.screenWidthDp * density.density,
                    fraction.y * configuration.screenHeightDp * density.density
                )
            }
        }
    }
    state.store = store
    state.haptic = LocalHapticFeedback.current
    state.containerSize = containerSize
    state.onDraggingChanged = onDraggingChanged
    // Reading the choice subscribes to the store's snapshot map, so
    // a Settings reset (or our own persist on release) re-applies
    // here even while the reader stays composed underneath.
    val saved = store.choice(chromePosKey(id))
    LaunchedEffect(saved, containerSize) {
        if (!state.dragging &&
            containerSize.width > 0 && containerSize.height > 0
        ) {
            state.offset = parseChromePos(saved)?.let { fraction ->
                Offset(
                    fraction.x * containerSize.width,
                    fraction.y * containerSize.height
                )
            } ?: Offset.Zero
        }
    }
    return state
}

/**
 * Apply to a chrome element AFTER its alignment and default-
 * position padding: `Modifier.align(...).padding(default)
 * .then(state.chromeModifier())`. [part] distinguishes the parts
 * of a shared group (defaults to the group id); [shape] is the
 * element's own outline, used for the lift shadow/gold border.
 */
fun DraggableChromeState.chromeModifier(
    part: String = id,
    shape: Shape = RoundedCornerShape(50)
): Modifier {
    val state = this
    return Modifier
        .zIndex(if (state.dragging) 20f else 0f)
        .offset {
            IntOffset(state.offset.x.roundToInt(), state.offset.y.roundToInt())
        }
        .onSizeChanged { size -> state.measurePart(part, size, null) }
        .onGloballyPositioned { coordinates ->
            state.measurePart(part, coordinates.size, coordinates.positionInParent())
        }
        .graphicsLayer {
            val scale = if (state.dragging) 1.04f else 1f
            scaleX = scale
            scaleY = scale
            shadowElevation = if (state.dragging) 14.dp.toPx() else 0f
            this.shape = shape
            clip = false
        }
        .then(
            if (state.dragging) Modifier.border(2.dp, ChromeDragGold, shape)
            else Modifier
        )
        .pointerInput(state.id, part) {
            detectChromeLongPressDrag(state, part)
        }
}

/**
 * Long-press-then-drag observer. Consumes nothing until the long
 * press fires (see file doc), then consumes every change so the
 * book flip, pinch zoom, ayah tap and the chrome's own buttons
 * stay quiet until release, whose click is likewise suppressed.
 */
private suspend fun PointerInputScope.detectChromeLongPressDrag(
    state: DraggableChromeState,
    part: String
) {
    val touchSlop = viewConfiguration.touchSlop
    val longPressMillis = viewConfiguration.longPressTimeoutMillis
    val marginPx = 4.dp.toPx()
    val snapPx = 14.dp.toPx()
    awaitPointerEventScope {
        while (true) {
            val downEvent = awaitPointerEvent(PointerEventPass.Initial)
            val down = downEvent.changes.firstOrNull {
                it.pressed && !it.previousPressed
            } ?: continue
            // A second finger already down means pinch/zoom, not a
            // chrome move: leave the gesture entirely alone.
            if (downEvent.changes.any { it.id != down.id && it.pressed }) {
                continue
            }
            val pointerId = down.id
            // Finger position in container coordinates. Local
            // positions alone would feed back once the element
            // starts following the finger (its layout origin moves
            // with the offset), so anchor them to the part's
            // measured top-left in the container.
            fun containerPos(local: Offset): Offset =
                (state.partTopLeft(part) ?: Offset.Zero) + local
            val downPos = containerPos(down.position)
            var lastPos = downPos

            // Phase 1: wait out the long press, consuming nothing.
            // Lift, cancel, movement past touch slop (flip/zoom
            // starting) or a second finger all abandon the move
            // with the original gesture untouched.
            val abandoned = withTimeoutOrNull(longPressMillis) {
                var abandon = false
                while (!abandon) {
                    val event = awaitPointerEvent(PointerEventPass.Initial)
                    val change = event.changes.firstOrNull { it.id == pointerId }
                    when {
                        change == null -> abandon = true
                        event.changes.any {
                            it.id != pointerId && it.pressed && !it.previousPressed
                        } -> abandon = true
                        !change.pressed -> abandon = true
                        else -> {
                            lastPos = containerPos(change.position)
                            if ((lastPos - downPos).getDistance() > touchSlop) {
                                abandon = true
                            }
                        }
                    }
                }
                abandon
            }
            if (abandoned != null) continue
            if (!state.beginDrag(marginPx, snapPx)) continue

            // Phase 2: dragging. Consume everything in the Initial
            // pass so no flip/zoom/ayah/button gesture can start
            // or complete underneath, including the release click.
            var totalDrag = Offset.Zero
            try {
                while (true) {
                    val event = awaitPointerEvent(PointerEventPass.Initial)
                    event.changes.forEach { it.consume() }
                    val change = event.changes.firstOrNull { it.id == pointerId }
                        ?: break
                    if (!change.pressed) break
                    val pos = containerPos(change.position)
                    val delta = pos - lastPos
                    lastPos = pos
                    if (delta != Offset.Zero) {
                        totalDrag += delta
                        state.dragBy(totalDrag)
                    }
                }
            } finally {
                state.endDrag(totalDrag.getDistance())
            }
        }
    }
}
