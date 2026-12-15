package com.athargolden.app.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * Golden-flow building blocks (screen recording): white rounded cards
 * on #F2F2F4, black bold titles, bronze-brown pills, gold/brown icon
 * discs. All artwork is original vector geometry drawn in code — no
 * copied cover, ornament, calligraphy or branding.
 */

@Composable
fun GoldenTitle(text: String, modifier: Modifier = Modifier) {
    val t = LocalTokens.current
    Text(text, color = t.text, fontSize = 26.sp, fontWeight = FontWeight.Bold,
        modifier = modifier.padding(top = 6.dp))
}

@Composable
fun GoldenSection(text: String, action: String = "", onAction: () -> Unit = {}) {
    val t = LocalTokens.current
    Row(Modifier.fillMaxWidth().padding(top = 14.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(text, color = t.text, fontSize = 19.sp, fontWeight = FontWeight.Bold,
            modifier = Modifier.weight(1f))
        if (action.isNotBlank()) Text(action, color = t.primary, fontWeight = FontWeight.SemiBold,
            modifier = Modifier.clickable(role = Role.Button) { onAction() }.padding(6.dp))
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
    Box(m.padding(16.dp)) {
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
        modifier.clip(RoundedCornerShape(50))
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
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) { labels.forEach { OutlinePill(it, it == selected) { onSelect(it) } } }
}

/** Small white floating pill (Mushaf chrome, top bar). */
@Composable
fun ChromePill(label: String, description: String = label, onClick: () -> Unit) {
    val t = LocalTokens.current
    Box(
        Modifier.shadow(3.dp, RoundedCornerShape(50)).clip(RoundedCornerShape(50))
            .background(t.card).border(1.dp, t.border, RoundedCornerShape(50))
            .clickable(role = Role.Button) { onClick() }
            .semantics { contentDescription = description }
            .padding(horizontal = 14.dp, vertical = 8.dp)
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

/**
 * Original navy/gold Quran cover: deep navy field, gold lattice,
 * double rule frame, central medallion and arch. Own artwork and
 * Quran Tayiba branding only.
 */
@Composable
fun QuranCoverArt(
    modifier: Modifier = Modifier, compact: Boolean = false,
    fullScreen: Boolean = false
) {
    val t = LocalTokens.current
    // Full-screen cover (Quran tab): square corners, edge to edge —
    // the closed Mushaf IS the screen, not a card on a ground.
    val corner = when {
        fullScreen -> 0.dp
        compact -> 14.dp
        else -> 22.dp
    }
    Box(
        modifier.clip(RoundedCornerShape(corner))
            .background(Brush.verticalGradient(listOf(Color(0xFF1B3263), Color(0xFF0E1E42))))
            .border(1.5.dp, t.gold, RoundedCornerShape(corner))
    ) {
        StarLattice(Modifier.fillMaxSize(), t.gold, alpha = 0.35f)
        // Spine shadow down the bound edge (right, RTL binding).
        Box(
            Modifier.align(Alignment.CenterEnd)
                .width(if (compact) 10.dp else 22.dp).height(1200.dp)
                .background(
                    Brush.horizontalGradient(
                        listOf(Color.Transparent, Color(0xFF08142E).copy(alpha = 0.55f))
                    )
                )
        )
        Box(
            Modifier.fillMaxSize().padding(if (compact) 8.dp else 14.dp)
                .border(1.dp, t.gold.copy(alpha = 0.8f), RoundedCornerShape(12.dp))
                .padding(4.dp)
                .border(0.75.dp, t.gold.copy(alpha = 0.5f), RoundedCornerShape(9.dp))
        )
        Column(
            Modifier.fillMaxSize().padding(if (compact) 10.dp else 22.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Canvas(Modifier.size(when {
                fullScreen -> 132.dp
                compact -> 54.dp
                else -> 104.dp
            })) {
                val c = center; val r = size.minDimension / 2f
                drawCircle(Color(0xFFC9A227), r, c, style = Stroke(2.5f))
                drawCircle(Color(0xFFC9A227), r * 0.82f, c, style = Stroke(1.2f))
                drawStar(c, r * 0.62f, Color(0xFFC9A227))
            }
            Spacer(Modifier.height(if (compact) 6.dp else 14.dp))
            Text("القرآن الكريم", color = Color(0xFFF3E3B3),
                fontFamily = UthmanicHafsFamily,
                fontSize = when {
                    fullScreen -> 40.sp
                    compact -> 17.sp
                    else -> 30.sp
                },
                lineHeight = if (fullScreen) 62.sp else 44.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center)
            if (!compact) {
                Spacer(Modifier.height(6.dp))
                Text("QURAN TAYIBA", color = Color(0xFFC9A227), fontSize = 13.sp,
                    fontWeight = FontWeight.Bold, letterSpacing = 3.sp)
            }
        }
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
