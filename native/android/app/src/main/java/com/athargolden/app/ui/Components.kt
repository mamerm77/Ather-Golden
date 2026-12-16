package com.athargolden.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.theme.AtharRadii
import com.athargolden.app.theme.AtharSpacing
import com.athargolden.app.theme.AtharType
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.OrnamentLevel

/**
 * Golden components (screen recording): white rounded cards on light
 * grey, black bold titles, bronze-brown primary, gold/brown icons.
 * Cream is scripture only; the arch/ornate band is rationed to the
 * Mushaf surah heading, Qibla and completion states.
 */

// MARK: Mihrab arch geometry (original vector shape, RTL-safe: symmetric)

val MihrabArchShape = GenericShape { size, _ ->
    val w = size.width
    val h = size.height
    val archDepth = minOf(w * 0.42f, h * 0.55f)
    val corner = 20f
    moveTo(0f, h - corner)
    quadraticBezierTo(0f, h, corner, h)
    lineTo(w - corner, h)
    quadraticBezierTo(w, h, w, h - corner)
    lineTo(w, archDepth)
    // Two curves meeting at a centred apex: the mihrab point.
    quadraticBezierTo(w, archDepth * 0.18f, w / 2f, 0f)
    quadraticBezierTo(0f, archDepth * 0.18f, 0f, archDepth)
    close()
}

val ArchBandShape = GenericShape { size, _ ->
    val w = size.width
    val h = size.height
    val lift = minOf(28f, h * 0.45f)
    val corner = 20f
    moveTo(0f, h - corner)
    quadraticBezierTo(0f, h, corner, h)
    lineTo(w - corner, h)
    quadraticBezierTo(w, h, w, h - corner)
    lineTo(w, lift)
    quadraticBezierTo(w / 2f, 0f, 0f, lift)
    close()
}

/** L1/L2: tall arch-topped emerald panel. Prayer hero and Qibla only. */
@Composable
fun PrayerArchPanel(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val t = LocalTokens.current
    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(MihrabArchShape)
            .background(t.card)
            .border(1.dp, t.border, RoundedCornerShape(AtharRadii.card.dp))
            .border(1.dp, t.gold.copy(alpha = 0.55f), MihrabArchShape)
            .padding(start = 28.dp, end = 28.dp, top = 56.dp, bottom = 24.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) { content() }
    }
}

/** Shallow arch band: reader surah heading and the daily-ayah card only. */
@Composable
fun ArchBand(
    modifier: Modifier = Modifier,
    scripture: Boolean = false,
    content: @Composable () -> Unit
) {
    val t = LocalTokens.current
    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(ArchBandShape)
            .background(if (scripture) t.mushafPage else t.card)
            .border(1.dp, t.gold.copy(alpha = 0.6f), ArchBandShape)
            .padding(horizontal = 20.dp, vertical = 18.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) { content() }
    }
}

/** Small gold-hairline arch outline: completion and empty states only. */
@Composable
fun CompletionArch(label: String) {
    val t = LocalTokens.current
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Box(
            modifier = Modifier
                .size(width = 64.dp, height = 84.dp)
                .border(1.5.dp, t.gold, MihrabArchShape),
            contentAlignment = Alignment.Center
        ) {
            Text("✓", color = t.goldText, fontSize = 26.sp, fontWeight = FontWeight.Bold)
        }
        Text(
            label, color = t.muted, style = MaterialTheme.typography.bodyMedium,
            textAlign = TextAlign.Center
        )
    }
}

// MARK: Gold frame (the Mushaf announces itself)

enum class FrameStrength { FULL, HALF, NONE }

/**
 * Full: outer 1dp rule, 4dp cream gap, inner 2.5dp rule, corner diamonds.
 * Half: single 1dp rule. None: plain. Reader/share = full; ayah blocks
 * and deck cards = half; hubs/lists/settings = none.
 */
@Composable
fun GoldFrame(
    strength: FrameStrength,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val t = LocalTokens.current
    when (strength) {
        FrameStrength.NONE -> Box(modifier = modifier) { content() }
        FrameStrength.HALF -> Box(
            modifier = modifier
                .clip(RoundedCornerShape(AtharRadii.card.dp))
                .background(t.mushafPage)
                .border(1.dp, t.gold, RoundedCornerShape(AtharRadii.card.dp))
                .padding(18.dp)
        ) { content() }
        FrameStrength.FULL -> Box(
            modifier = modifier
                .clip(RoundedCornerShape(AtharRadii.card.dp))
                .background(t.mushafPage)
                .border(1.dp, t.gold, RoundedCornerShape(AtharRadii.card.dp))
                .padding(4.dp)
        ) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape((AtharRadii.card - 4).dp))
                    .border(2.5.dp, t.gold, RoundedCornerShape((AtharRadii.card - 4).dp))
                    .padding(16.dp)
            ) { content() }
            listOf(
                Alignment.TopStart, Alignment.TopEnd,
                Alignment.BottomStart, Alignment.BottomEnd
            ).forEach { corner ->
                Text(
                    "◆", color = t.gold, fontSize = 11.sp,
                    modifier = Modifier.align(corner).padding(5.dp)
                )
            }
        }
    }
}

/** Scripture surface: cream is reserved for this. L1/L2 only. */
@Composable
fun ScriptureCard(
    modifier: Modifier = Modifier,
    frame: FrameStrength = FrameStrength.HALF,
    onClick: (() -> Unit)? = null,
    content: @Composable () -> Unit
) {
    val clickModifier = if (onClick != null) {
        modifier.clickable(role = Role.Button) { onClick() }
    } else {
        modifier
    }
    GoldFrame(strength = frame, modifier = clickModifier.fillMaxWidth()) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { content() }
    }
}

// MARK: Page scaffolds

@Composable
fun ScreenColumn(content: @Composable () -> Unit) {
    val t = LocalTokens.current
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(t.page)
            .verticalScroll(rememberScrollState())
            .padding(
                horizontal = 16.dp,
                vertical = 16.dp
            )
            .padding(bottom = 112.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) { content() }
}

/**
 * The four-band hub, learned once (blueprint 3.2):
 * 1 resume/due-now, 2 core grid, 3 grouped list, 4 quiet footer.
 * Simple mode collapses band 3 (tier collapse, not a separate app).
 */
@Composable
fun HubColumn(
    simpleMode: Boolean = false,
    resume: @Composable () -> Unit,
    core: @Composable () -> Unit,
    grouped: @Composable () -> Unit,
    footer: @Composable () -> Unit
) {
    ScreenColumn {
        resume()
        core()
        if (!simpleMode) grouped()
        footer()
    }
}

/** Quiet footer: downloads/offline state plus the Search Everything door. */
@Composable
fun QuietFooter(offlineLine: String, onSearch: () -> Unit) {
    val t = LocalTokens.current
    Spacer(Modifier.height(4.dp))
    TileRow("Search everything", "Features, surahs, duas — try “zakat” or “kahf”") { onSearch() }
    Text(
        offlineLine, color = t.muted,
        style = MaterialTheme.typography.bodySmall,
        textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth()
    )
}

/** Screen title card: white, black bold title (Golden flow). */
@Composable
fun HeroCard(title: String, subtitle: String, content: @Composable () -> Unit = {}) {
    val t = LocalTokens.current
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(AtharRadii.card.dp))
            .background(t.card)
            .border(1.dp, t.border, RoundedCornerShape(AtharRadii.card.dp))
            .padding(horizontal = 20.dp, vertical = 18.dp)
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, color = t.text, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            if (subtitle.isNotBlank()) {
                Text(
                    subtitle, color = t.muted,
                    style = MaterialTheme.typography.bodyMedium
                )
            }
            content()
        }
    }
}

@Composable
fun SectionTitle(text: String) {
    val t = LocalTokens.current
    Row(
        modifier = Modifier.fillMaxWidth().padding(top = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .width(22.dp).height(1.dp)
                .background(t.gold)
        )
        Spacer(Modifier.width(10.dp))
        Text(
            text, color = t.text, style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )
    }
}

// MARK: Cards, tiles, rows (L3: hairline + selected indicator only)

@Composable
fun AtharCard(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    content: @Composable () -> Unit
) {
    val t = LocalTokens.current
    val cardModifier = if (onClick != null) {
        modifier.clickable(role = Role.Button) { onClick() }
    } else {
        modifier
    }
    Card(
        modifier = cardModifier.fillMaxWidth(),
        shape = RoundedCornerShape(AtharRadii.card.dp),
        colors = CardDefaults.cardColors(containerColor = t.card),
        border = androidx.compose.foundation.BorderStroke(1.dp, t.border)
    ) {
        Column(
            modifier = Modifier.padding(AtharSpacing.cardPadding.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) { content() }
    }
}

data class CoreTileItem(
    val title: String,
    val subtitle: String,
    val symbol: String,
    val onClick: () -> Unit
)

/** Band 2: fixed core grid, 6–8 labelled tiles, each at least 96dp tall. */
@Composable
fun CoreGrid(items: List<CoreTileItem>) {
    Column(verticalArrangement = Arrangement.spacedBy(AtharSpacing.tileGap.dp)) {
        items.chunked(2).forEach { rowItems ->
            Row(horizontalArrangement = Arrangement.spacedBy(AtharSpacing.tileGap.dp)) {
                rowItems.forEach { item ->
                    CoreTile(item, modifier = Modifier.weight(1f))
                }
                if (rowItems.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun CoreTile(item: CoreTileItem, modifier: Modifier = Modifier) {
    val t = LocalTokens.current
    Card(
        modifier = modifier
            .heightIn(min = 96.dp)
            .clickable(role = Role.Button) { item.onClick() }
            .semantics { contentDescription = "${item.title}. ${item.subtitle}" },
        shape = RoundedCornerShape(AtharRadii.tile.dp),
        colors = CardDefaults.cardColors(containerColor = t.card),
        border = androidx.compose.foundation.BorderStroke(1.dp, t.border)
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Text(item.symbol, color = t.primary, fontSize = 22.sp)
            Text(
                item.title, color = t.text,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                item.subtitle, color = t.muted,
                style = MaterialTheme.typography.bodySmall
            )
        }
    }
}

/** Band 3 grouped row / general door. Whole row tappable, 48dp+ target. */
@Composable
fun TileRow(title: String, subtitle: String, badge: String = "", onClick: () -> Unit) {
    val t = LocalTokens.current
    AtharCard(onClick = onClick) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.heightIn(min = 48.dp)
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(title, color = t.text, style = MaterialTheme.typography.titleMedium)
                if (subtitle.isNotBlank()) {
                    Text(subtitle, color = t.muted, style = MaterialTheme.typography.bodyMedium)
                }
            }
            if (badge.isNotBlank()) {
                StatusBadge(badge)
                Spacer(Modifier.width(8.dp))
            }
            Text("›", color = t.goldText, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        }
    }
}

/** Gold-ringed number medallion: the one flourish on a surah row. */
@Composable
fun Medallion(number: Int) {
    val t = LocalTokens.current
    Box(
        modifier = Modifier
            .size(44.dp)
            .clip(CircleShape)
            .background(t.card)
            .border(1.5.dp, t.gold, CircleShape),
        contentAlignment = Alignment.Center
    ) {
        Text(
            number.toString(), color = t.goldText,
            fontWeight = FontWeight.Bold, fontSize = 15.sp
        )
    }
}

/** Internal QA only: status is never shown as production chrome. */
@Composable
fun StatusBadge(status: String) {
    val t = LocalTokens.current
    val (label, bg) = when (status) {
        "working" -> "Working" to t.primary
        "ui" -> "Screen" to t.accent
        else -> "Planned" to t.muted
    }
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(50))
            .background(bg.copy(alpha = 0.16f))
            .border(1.dp, bg, RoundedCornerShape(50))
            .padding(horizontal = 8.dp, vertical = 2.dp)
    ) {
        Text(label, color = t.text, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
    }
}

/**
 * Source/status note for built screens whose full licensed corpus is
 * still being reviewed. Unbuilt features do not get a note — they are
 * absent from production entirely.
 */
@Composable
fun SourceNote(text: String) {
    val t = LocalTokens.current
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(AtharRadii.input.dp))
            .background(t.surface)
            .border(1.dp, t.border, RoundedCornerShape(AtharRadii.input.dp))
            .padding(12.dp)
    ) {
        Text(text, color = t.muted, style = MaterialTheme.typography.bodySmall)
    }
}

// MARK: Arabic-first text

/**
 * Arabic is always one shaped live-text string, right-aligned, generous
 * line height for tashkeel. Never letter-spaced, never split per letter.
 */
@Composable
fun ArabicText(text: String, fontSize: Float = 26f, color: Color? = null) {
    val t = LocalTokens.current
    Text(
        text = text,
        color = color ?: t.mushafText,
        style = AtharType.devotional(fontSize),
        textAlign = TextAlign.End,
        modifier = Modifier.fillMaxWidth()
    )
}

@Composable
fun QuranText(text: String, fontSize: Float = 32f, color: Color? = null) {
    val t = LocalTokens.current
    Text(
        text = text,
        color = color ?: t.mushafText,
        style = AtharType.quran(fontSize),
        textAlign = TextAlign.End,
        modifier = Modifier.fillMaxWidth()
    )
}

// MARK: Actions — one primary action per screen

@Composable
fun PrimaryButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val t = LocalTokens.current
    Button(
        onClick = onClick,
        modifier = modifier.heightIn(min = 56.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = t.primary, contentColor = t.onPrimary
        ),
        shape = RoundedCornerShape(50)
    ) { Text(text, fontWeight = FontWeight.Bold) }
}

@Composable
fun SecondaryButton(
    text: String,
    modifier: Modifier = Modifier,
    onDark: Boolean = false,
    onClick: () -> Unit
) {
    val t = LocalTokens.current
    OutlinedButton(
        onClick = onClick,
        modifier = modifier.heightIn(min = 48.dp),
        shape = RoundedCornerShape(50),
        border = androidx.compose.foundation.BorderStroke(1.dp, t.gold.copy(alpha = 0.7f))
    ) {
        Text(
            text, color = if (onDark) t.onHeader else t.primary,
            fontWeight = FontWeight.SemiBold
        )
    }
}

/** Selected chip: bronze-brown fill + check, never colour alone. */
@Composable
fun SelectionChip(label: String, selected: Boolean, onClick: () -> Unit) {
    val t = LocalTokens.current
    Box(
        modifier = Modifier
            .heightIn(min = GoldenChrome.target.dp)
            .widthIn(min = GoldenChrome.target.dp)
            .clip(RoundedCornerShape(50))
            .background(if (selected) t.primary else t.card)
            .border(1.dp, if (selected) t.primary else t.border, RoundedCornerShape(50))
            .clickable(role = Role.Button) { onClick() }
            .semantics { role = Role.Button }
            .padding(horizontal = 14.dp, vertical = 9.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            if (selected) "✓ $label" else label,
            color = if (selected) t.onPrimary else t.text,
            style = MaterialTheme.typography.labelLarge
        )
    }
}

// MARK: States

@Composable
fun EmptyState(title: String, body: String) {
    val t = LocalTokens.current
    AtharCard {
        CompletionArch(title)
        Text(
            body, color = t.muted, style = MaterialTheme.typography.bodyMedium,
            textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
fun ErrorState(message: String, onRetry: () -> Unit) {
    val t = LocalTokens.current
    AtharCard {
        Text(
            "Could not load live data", color = t.text,
            style = MaterialTheme.typography.titleMedium
        )
        Text(message, color = t.muted, style = MaterialTheme.typography.bodyMedium)
        Text(
            "Check connection; nothing sacred is ever fabricated offline. " +
                "Saved prayer, azkar and counting keep working.",
            color = t.muted, style = MaterialTheme.typography.bodyMedium
        )
        Spacer(Modifier.height(4.dp))
        PrimaryButton("Retry", onClick = onRetry)
    }
}

@Composable
fun LoadingState(label: String = "Loading…") {
    val t = LocalTokens.current
    AtharCard {
        Row(verticalAlignment = Alignment.CenterVertically) {
            CircularProgressIndicator(color = t.primary)
            Spacer(Modifier.width(12.dp))
            Text(label, color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
    }
}

/** Declared ornament level for a screen; kept for QA/lint parity. */
fun ornamentFor(isReaderOrCompletion: Boolean, isDevotional: Boolean): OrnamentLevel =
    when {
        isReaderOrCompletion -> OrnamentLevel.L1_SACRED
        isDevotional -> OrnamentLevel.L2_DEVOTIONAL
        else -> OrnamentLevel.L3_FUNCTIONAL
    }
