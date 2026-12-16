package com.athargolden.app.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.R
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * Header/toolbar chrome tokens (Mohammed, 2026-12-16: header
 * buttons too near / not organised), mirroring iOS
 * GoldenSpec.header*. Every non-reader header button is a
 * >=44dp target; distinct buttons sit 8dp apart inside a
 * grouped pill and 10dp apart between groups. The Mushaf
 * reader pills are the one exception: their height is capped
 * by the reserved 44/56 bands (never overlap the ink), so
 * there the 8dp gap and full-row-height / widened targets
 * apply instead of the 44dp height.
 */
object GoldenChrome {
    const val target = 44
    const val innerGap = 8
    const val groupGap = 10
}

/**
 * Golden-flow building blocks (screen recording): white rounded cards
 * on #F2F2F4, black bold titles, bronze-brown pills, gold/brown icon
 * discs. All artwork is original vector geometry drawn in code — no
 * copied cover, ornament, calligraphy or branding.
 */

@Composable
fun GoldenTitle(text: String, modifier: Modifier = Modifier) {
    val t = LocalTokens.current
    Text(text, color = t.text, fontSize = 30.sp, fontWeight = FontWeight.Bold,
        modifier = modifier.padding(top = 6.dp))
}

@Composable
fun GoldenSection(text: String, action: String = "", onAction: () -> Unit = {}) {
    val t = LocalTokens.current
    Row(Modifier.fillMaxWidth().padding(top = 14.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(text, color = t.text, fontSize = 20.sp, fontWeight = FontWeight.Bold,
            modifier = Modifier.weight(1f))
        if (action.isNotBlank()) Text(action, color = t.primary, fontWeight = FontWeight.SemiBold,
            textAlign = TextAlign.Center,
            modifier = Modifier
                .sizeIn(minWidth = GoldenChrome.target.dp,
                        minHeight = GoldenChrome.target.dp)
                .clip(RoundedCornerShape(50))
                .clickable(role = Role.Button) { onAction() }
                .padding(horizontal = 12.dp, vertical = 10.dp))
    }
}

@Composable
fun WhiteCard(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    content: @Composable () -> Unit
) {
    val t = LocalTokens.current
    var m = modifier.fillMaxWidth().shadow(2.dp, RoundedCornerShape(20.dp))
        .clip(RoundedCornerShape(20.dp)).background(t.card)
        .border(1.dp, t.border, RoundedCornerShape(20.dp))
    if (onClick != null) m = m.clickable(role = Role.Button) { onClick() }
    Box(m.padding(18.dp)) {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) { content() }
    }
}

/** Gold/brown icon disc used across Tools/Books/Settings rows. */
@Composable
fun IconDisc(symbol: String, size: Int = 44, tint: Color? = null) {
    val t = LocalTokens.current
    Box(
        Modifier.size(size.dp).clip(CircleShape)
            .background((tint ?: t.primary).copy(alpha = 0.12f))
            .border(1.dp, (tint ?: t.gold).copy(alpha = 0.45f), CircleShape),
        contentAlignment = Alignment.Center
    ) {
        Text(symbol, color = tint ?: t.primary, fontSize = (size * 0.45f).sp,
            fontWeight = FontWeight.Bold)
    }
}

@Composable
fun GoldenRow(
    symbol: String, title: String, subtitle: String = "",
    trailing: String = "›", onClick: () -> Unit
) {
    val t = LocalTokens.current
    WhiteCard(onClick = onClick) {
        Row(verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.heightIn(min = 48.dp)) {
            IconDisc(symbol)
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(title, color = t.text, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                if (subtitle.isNotBlank())
                    Text(subtitle, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
            if (trailing.isNotBlank())
                Text(trailing, color = t.muted, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        }
    }
}

/** Brown filled pill — the one primary action per Golden screen. */
@Composable
fun BrownPill(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val t = LocalTokens.current
    Box(
        modifier.heightIn(min = 54.dp).clip(RoundedCornerShape(50))
            .background(t.primary).clickable(role = Role.Button) { onClick() }
            .padding(horizontal = 22.dp, vertical = 14.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(text, color = t.onPrimary, fontWeight = FontWeight.Bold,
            fontSize = 16.sp, textAlign = TextAlign.Center)
    }
}

@Composable
fun OutlinePill(
    text: String, selected: Boolean = false,
    modifier: Modifier = Modifier, onClick: () -> Unit
) {
    val t = LocalTokens.current
    Box(
        modifier.heightIn(min = GoldenChrome.target.dp)
            .widthIn(min = GoldenChrome.target.dp)
            .clip(RoundedCornerShape(50))
            .background(if (selected) t.primary else t.card)
            .border(1.dp, if (selected) t.primary else t.border, RoundedCornerShape(50))
            .clickable(role = Role.Button) { onClick() }
            .padding(horizontal = 16.dp, vertical = 9.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(text, color = if (selected) t.onPrimary else t.text,
            fontWeight = FontWeight.SemiBold, fontSize = 14.sp,
            textAlign = TextAlign.Center)
    }
}

@Composable
fun ChipRow(labels: List<String>, selected: String, onSelect: (String) -> Unit) {
    Row(
        Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
        horizontalArrangement =
            Arrangement.spacedBy(GoldenChrome.innerGap.dp)
    ) { labels.forEach { OutlinePill(it, it == selected) { onSelect(it) } } }
}

/** Small white floating pill (Mushaf chrome, top bar). */
@Composable
fun ChromePill(label: String, description: String = label, onClick: () -> Unit) {
    val t = LocalTokens.current
    Box(
        Modifier.heightIn(min = GoldenChrome.target.dp)
            .widthIn(min = GoldenChrome.target.dp)
            .shadow(3.dp, RoundedCornerShape(50)).clip(RoundedCornerShape(50))
            .background(t.card).border(1.dp, t.border, RoundedCornerShape(50))
            .clickable(role = Role.Button) { onClick() }
            .semantics { contentDescription = description }
            .padding(horizontal = 14.dp, vertical = 8.dp),
        contentAlignment = Alignment.Center
    ) { Text(label, color = t.text, fontWeight = FontWeight.SemiBold, fontSize = 14.sp) }
}

@Composable
fun ToggleRow(title: String, subtitle: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    val t = LocalTokens.current
    WhiteCard {
        Row(verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.heightIn(min = 48.dp)) {
            Column(Modifier.weight(1f)) {
                Text(title, color = t.text, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                if (subtitle.isNotBlank())
                    Text(subtitle, color = t.muted, style = MaterialTheme.typography.bodyMedium)
            }
            Switch(
                checked = checked, onCheckedChange = onChange,
                colors = SwitchDefaults.colors(
                    checkedThumbColor = Color.White, checkedTrackColor = t.primary,
                    uncheckedTrackColor = t.border
                )
            )
        }
    }
}

@Composable
fun BadgePill(text: String) {
    val t = LocalTokens.current
    Box(
        Modifier.clip(RoundedCornerShape(50)).background(t.primary)
            .padding(horizontal = 10.dp, vertical = 3.dp)
    ) { Text(text, color = t.onPrimary, fontSize = 11.sp, fontWeight = FontWeight.Bold) }
}

/** Original geometric star lattice, drawn — never a copied ornament. */
@Composable
fun StarLattice(modifier: Modifier = Modifier, color: Color, alpha: Float = 0.5f) {
    Canvas(modifier) {
        val step = size.minDimension / 4f
        var row = 0
        var y = step / 2f
        while (y < size.height) {
            var x = if (row % 2 == 0) step / 2f else step
            while (x < size.width) {
                drawStar(Offset(x, y), step * 0.32f, color.copy(alpha = alpha))
                x += step
            }
            y += step * 0.86f; row++
        }
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawStar(
    center: Offset, radius: Float, color: Color
) {
    val path = Path()
    for (i in 0 until 16) {
        val r = if (i % 2 == 0) radius else radius * 0.45f
        val a = (i * PI / 8).toFloat()
        val x = center.x + r * cos(a); val y = center.y + r * sin(a)
        if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
    }
    path.close()
    drawPath(path, color, style = Stroke(width = 1.6f))
    drawCircle(color, radius * 0.16f, center)
}

/** Which face of the bound book [QuranCoverArt] renders. */
enum class QuranCoverVariant { Front, Back, Endpaper }

/** Both covers Mohammed approved (2026-12-15) — keep both, reader
 *  picks; persisted in goldenChoices, applies front/back/inside/thumbs. */
enum class QuranCoverEdition(val id: String, val label: String, val detail: String) {
    Classic("classic", "Navy Classic", "Original navy leather, gold medallion"),
    Tall("tall", "Navy Tall Full Frame", "Complete gilt frame, tall phones");
    companion object {
        fun fromId(id: String?) = entries.firstOrNull { it.id == id } ?: Classic
    }
}

/**
 * Photorealistic Quran Tayiba cover (Mohammed, 2026-12-15): the
 * generated navy-leather / gold-embossed artwork, integrated as a
 * binary resource — res/drawable-nodpi/cover.jpg (1152x2048 JPEG,
 * ~1.3 MB, copied from react-native/assets/cover.jpg; nodpi so it
 * is never density-scaled). The same photograph serves every face:
 * [QuranCoverVariant.Front] as-is, [QuranCoverVariant.Back] mirrored
 * and darkened (a real back board, not a second print of the front),
 * and [QuranCoverVariant.Endpaper] desaturated under a cream wash so
 * the inside title/end pages read as printed endpapers derived from
 * the cover. "Alive" overlays sit above the photo: a diagonal sheen,
 * the spine shadow down the bound (right, RTL) edge with its hinge
 * highlight, cream page edges at the fore-edge and foot, and top/foot
 * falloff — plus a drop shadow whenever the cover is a thumbnail.
 */
@Composable
fun QuranCoverArt(
    modifier: Modifier = Modifier, compact: Boolean = false,
    fullScreen: Boolean = false,
    variant: QuranCoverVariant = QuranCoverVariant.Front,
    edition: QuranCoverEdition? = null
) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val coverEdition = edition ?: QuranCoverEdition.fromId(
        context.getSharedPreferences("athar_golden", android.content.Context.MODE_PRIVATE)
            .getStringSet("goldenChoices", emptySet())
            ?.firstOrNull { it.startsWith("coverEdition=") }
            ?.substringAfter("="))
    // Full-screen cover (Quran tab): square corners, edge to edge —
    // the closed Mushaf IS the screen, not a card on a ground.
    val corner = when {
        fullScreen -> 0.dp
        compact -> 10.dp
        else -> 16.dp
    }
    val shape = RoundedCornerShape(corner)
    var box = modifier
    // Thumbnails lift off the card like a real bound copy; the
    // full-screen leaf casts no shadow (it fills the display).
    if (!fullScreen) box = box.shadow(
        elevation = if (compact) 6.dp else 12.dp, shape = shape, clip = false
    )
    Box(
        box.clip(shape)
            // Navy ground behind the photo while it decodes.
            .background(Brush.verticalGradient(
                listOf(Color(0xFF1B3263), Color(0xFF0E1E42))))
            .then(
                if (fullScreen) Modifier
                else Modifier.border(0.75.dp, t.gold.copy(alpha = 0.55f), shape)
            )
    ) {
        Image(
            painter = painterResource(if (coverEdition == QuranCoverEdition.Tall) R.drawable.cover_tall else R.drawable.cover),
            // Decorative: the leaf/thumbnail parents carry the
            // accessibility description ("Quran front cover…").
            contentDescription = null,
            contentScale = ContentScale.Crop,
            colorFilter = when (variant) {
                QuranCoverVariant.Endpaper -> ColorFilter.colorMatrix(
                    ColorMatrix().apply { setToSaturation(0.22f) }
                )
                else -> null
            },
            modifier = Modifier.fillMaxSize().graphicsLayer {
                // Back board: mirror so the embossing does not read
                // as a duplicate front; endpaper: push in slightly
                // so the printed frame bleeds past the page trim.
                scaleX = if (variant == QuranCoverVariant.Back) -1f else 1f
                if (variant == QuranCoverVariant.Endpaper) {
                    scaleX = 1.18f; scaleY = 1.18f; alpha = 0.55f
                }
            }
        )
        if (variant == QuranCoverVariant.Endpaper) {
            // Cream wash: ink-soft endpaper the title text sits on.
            Box(Modifier.fillMaxSize()
                .background(Color(0xFFF7EFD8).copy(alpha = 0.74f)))
        }
        if (variant == QuranCoverVariant.Back) {
            // Back boards catch less light than the front.
            Box(Modifier.fillMaxSize()
                .background(Color(0xFF050D20).copy(alpha = 0.28f)))
        }
        // Diagonal sheen across the leather, as if light rakes the
        // embossing when the book is tilted.
        Box(
            Modifier.fillMaxSize().background(
                Brush.linearGradient(
                    0.00f to Color.Transparent,
                    0.32f to Color.White.copy(alpha = 0.05f),
                    0.48f to Color.White.copy(alpha = 0.16f),
                    0.62f to Color.Transparent,
                    0.85f to Color.Black.copy(alpha = 0.10f),
                    1.00f to Color.Transparent,
                    start = Offset.Zero,
                    end = Offset(900f, 1400f)
                )
            )
        )
        // Top/foot falloff so the board curves away at the trim.
        Box(
            Modifier.fillMaxSize().background(
                Brush.verticalGradient(
                    0.00f to Color.Black.copy(alpha = 0.22f),
                    0.12f to Color.Transparent,
                    0.88f to Color.Transparent,
                    1.00f to Color.Black.copy(alpha = 0.26f)
                )
            )
        )
        // Page edges: the cream text block peeking past the board at
        // the fore-edge (left) and foot, with fine leaf lines.
        val edge = if (compact) 3.dp else 5.dp
        Box(
            Modifier.align(Alignment.CenterStart).width(edge)
                .fillMaxHeight()
                .background(
                    Brush.horizontalGradient(
                        listOf(
                            Color(0xFFEFE3C2), Color(0xFFD9C89E),
                            Color(0xFFF4EAD0), Color(0xFFCBB98C)
                        )
                    )
                )
        )
        Box(
            Modifier.align(Alignment.BottomStart).fillMaxWidth()
                .height(edge)
                .background(
                    Brush.verticalGradient(
                        listOf(
                            Color(0xFFF4EAD0), Color(0xFFD9C89E),
                            Color(0xFFBFA87A)
                        )
                    )
                )
        )
        // Spine shadow down the bound edge (right, RTL binding),
        // with the pale hinge highlight where board meets spine.
        val spine = when {
            fullScreen -> 30.dp
            compact -> 9.dp
            else -> 16.dp
        }
        Box(
            Modifier.align(Alignment.CenterEnd).width(spine)
                .fillMaxHeight()
                .background(
                    Brush.horizontalGradient(
                        listOf(
                            Color.Transparent,
                            Color(0xFF040B1C).copy(alpha = 0.38f),
                            Color(0xFF040B1C).copy(alpha = 0.62f)
                        )
                    )
                )
        )
        Box(
            Modifier.align(Alignment.CenterEnd)
                .padding(end = spine).width(1.5.dp).fillMaxHeight()
                .background(Color.White.copy(alpha = 0.14f))
        )
    }
}

/** Small original book cover for Books/Search shelves. */
@Composable
fun BookCoverArt(title: String, hue: Color, modifier: Modifier = Modifier) {
    Box(
        modifier.clip(RoundedCornerShape(12.dp))
            .background(Brush.verticalGradient(listOf(hue, hue.copy(alpha = 0.72f))))
            .border(1.dp, Color(0xFFC9A227).copy(alpha = 0.7f), RoundedCornerShape(12.dp))
            .padding(10.dp)
    ) {
        StarLattice(Modifier.fillMaxSize(), Color(0xFFC9A227), alpha = 0.3f)
        Text(title, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp,
            modifier = Modifier.align(Alignment.Center), textAlign = TextAlign.Center)
    }
}

/**
 * Ornate surah header band (original geometry, QA 2026-12-15: not a
 * flat pale rectangle): layered gold gradient with a faint star
 * lattice, triple gold rule, circular star-medallion finials at both
 * ends, corner studs, and a diamond rule under the centred Arabic
 * surah name over a small-caps English line. Detail carries ayah
 * count only — Juz' already lives in the reader's top pill.
 */
@Composable
fun SurahHeaderBand(arabicName: String, englishName: String, detail: String = "") {
    val t = LocalTokens.current
    Box(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp))
            .background(
                Brush.horizontalGradient(
                    listOf(
                        Color(0xFFE9CF8F), Color(0xFFF9F0D2),
                        Color(0xFFF3E3B3), Color(0xFFF9F0D2),
                        Color(0xFFE9CF8F)
                    )
                )
            )
            .border(2.dp, t.gold, RoundedCornerShape(12.dp))
            .padding(3.dp)
            .border(0.75.dp, t.goldText.copy(alpha = 0.65f), RoundedCornerShape(9.dp))
            .padding(3.dp)
            .border(1.dp, t.gold.copy(alpha = 0.85f), RoundedCornerShape(7.dp))
    ) {
        StarLattice(Modifier.matchParentSize(), t.goldText, alpha = 0.16f)
        // Corner studs inside the triple rule.
        listOf(
            Alignment.TopStart, Alignment.TopEnd,
            Alignment.BottomStart, Alignment.BottomEnd
        ).forEach { corner ->
            Text(
                "◆", color = t.goldText, fontSize = 8.sp,
                modifier = Modifier.align(corner).padding(horizontal = 7.dp, vertical = 4.dp)
            )
        }
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BandMedallion()
            Column(
                Modifier.weight(1f).padding(horizontal = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(arabicName, color = t.mushafText, fontSize = 27.sp,
                    fontFamily = UthmanicHafsFamily,
                    lineHeight = 37.sp, fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center)
                Text("◆  ◆  ◆", color = t.goldText, fontSize = 7.sp,
                    textAlign = TextAlign.Center)
                val sub = listOf(englishName, detail).filter { it.isNotBlank() }
                    .joinToString(" · ")
                if (sub.isNotBlank())
                    Text(sub.uppercase(), color = t.goldText, fontSize = 11.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.5.sp,
                        textAlign = TextAlign.Center)
            }
            BandMedallion()
        }
    }
}

/** Circular star medallion finial closing each end of the surah band. */
@Composable
private fun BandMedallion() {
    val t = LocalTokens.current
    Canvas(Modifier.size(34.dp)) {
        val c = center
        val r = size.minDimension / 2f
        drawCircle(t.gold.copy(alpha = 0.22f), r, c)
        drawCircle(t.goldText, r, c, style = Stroke(1.8f))
        drawCircle(t.gold, r * 0.78f, c, style = Stroke(1f))
        drawStar(c, r * 0.58f, t.goldText)
    }
}

/** Progress ring for Khatmah/statistics (brown arc on grey track). */
@Composable
fun ProgressRing(fraction: Float, centerLabel: String, size: Int = 128) {
    val t = LocalTokens.current
    Box(Modifier.size(size.dp), contentAlignment = Alignment.Center) {
        Canvas(Modifier.fillMaxSize()) {
            val stroke = size.dp.toPx() * 0.09f
            drawArc(t.border, -90f, 360f, false,
                style = Stroke(stroke))
            drawArc(t.primary, -90f, 360f * fraction.coerceIn(0f, 1f), false,
                style = Stroke(stroke))
        }
        Text(centerLabel, color = t.text, fontWeight = FontWeight.Bold,
            fontSize = (size * 0.17f).sp, textAlign = TextAlign.Center)
    }
}


/** Cover edition picker — Appearance + Add Copy. [current]/[onPick]
 *  wired to AppStore.choice("coverEdition") by the caller. */
@Composable
fun QuranCoverEditionPicker(current: String, onPick: (String) -> Unit) {
    val t = LocalTokens.current
    Row(horizontalArrangement = Arrangement.spacedBy(16.dp),
        modifier = Modifier.fillMaxWidth()) {
        QuranCoverEdition.entries.forEach { edition ->
            val selected = current == edition.id
            Column(horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.weight(1f)
                    .clickable(role = Role.Button) { onPick(edition.id) }
                    .semantics { contentDescription = "Use ${edition.label} cover" }) {
                Box(Modifier.border(if (selected) 3.dp else 1.dp,
                    if (selected) t.primary else t.border,
                    RoundedCornerShape(14.dp)).padding(3.dp)) {
                    QuranCoverArt(Modifier.width(104.dp).height(150.dp),
                        compact = true, edition = edition)
                }
                Text(edition.label + if (selected) " ●" else "",
                    color = t.text, fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center, fontSize = 13.sp)
                Text(edition.detail, color = t.muted, fontSize = 11.sp,
                    textAlign = TextAlign.Center)
            }
        }
    }
}
