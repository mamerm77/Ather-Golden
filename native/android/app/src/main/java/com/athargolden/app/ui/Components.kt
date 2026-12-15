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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.theme.LocalTokens

/** Shared Compose components mirroring iOS `Core/Theme/Components.swift`.
 *  Semantic tokens only — re-skins instantly with the design pack. */

@Composable
fun ScreenColumn(content: @Composable () -> Unit) {
    val t = LocalTokens.current
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(t.page)
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) { content() }
}

@Composable
fun HeroCard(title: String, subtitle: String, content: @Composable () -> Unit = {}) {
    val t = LocalTokens.current
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(t.header)
            .border(1.dp, t.gold, RoundedCornerShape(20.dp))
            .padding(18.dp)
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(title, color = t.gold, style = MaterialTheme.typography.headlineMedium)
            if (subtitle.isNotBlank()) {
                Text(subtitle, color = Color.White.copy(alpha = 0.92f),
                    style = MaterialTheme.typography.bodyMedium)
            }
            content()
        }
    }
}

@Composable
fun SectionTitle(text: String) {
    val t = LocalTokens.current
    Text(text, color = t.goldText, style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.Bold)
}

@Composable
fun AtharCard(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    content: @Composable () -> Unit
) {
    val t = LocalTokens.current
    val cardModifier = if (onClick != null) modifier.clickable { onClick() } else modifier
    Card(
        modifier = cardModifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = t.card),
        border = androidx.compose.foundation.BorderStroke(1.dp, t.border)
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) { content() }
    }
}

@Composable
fun TileRow(title: String, subtitle: String, badge: String = "", onClick: () -> Unit) {
    val t = LocalTokens.current
    AtharCard(onClick = onClick) {
        Row(verticalAlignment = Alignment.CenterVertically) {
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

/** Honest placeholder banner: licensed/backend/native work, never faked. */
@Composable
fun PlaceholderNote(text: String) {
    val t = LocalTokens.current
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(t.surface)
            .border(1.dp, t.gold, RoundedCornerShape(12.dp))
            .padding(12.dp)
    ) {
        Text("Honest status: $text", color = t.text, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
fun ArabicText(text: String, fontSize: Float = 26f, color: Color? = null) {
    val t = LocalTokens.current
    Text(
        text = text,
        color = color ?: t.mushafText,
        fontSize = fontSize.sp,
        lineHeight = (fontSize * 1.9f).sp,
        textAlign = TextAlign.End,
        modifier = Modifier.fillMaxWidth()
    )
}

@Composable
fun PrimaryButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val t = LocalTokens.current
    Button(
        onClick = onClick,
        modifier = modifier,
        colors = ButtonDefaults.buttonColors(containerColor = t.primary, contentColor = t.onPrimary),
        shape = RoundedCornerShape(14.dp)
    ) { Text(text, fontWeight = FontWeight.SemiBold) }
}

@Composable
fun SecondaryButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val t = LocalTokens.current
    OutlinedButton(onClick = onClick, modifier = modifier, shape = RoundedCornerShape(14.dp)) {
        Text(text, color = t.primary, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
fun EmptyState(title: String, body: String) {
    val t = LocalTokens.current
    AtharCard {
        Text(title, color = t.text, style = MaterialTheme.typography.titleMedium)
        Text(body, color = t.muted, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
fun ErrorState(message: String, onRetry: () -> Unit) {
    val t = LocalTokens.current
    AtharCard {
        Text("Could not load live data", color = t.text, style = MaterialTheme.typography.titleMedium)
        Text(message, color = t.muted, style = MaterialTheme.typography.bodyMedium)
        Text("Check connection; nothing sacred is ever fabricated offline.",
            color = t.muted, style = MaterialTheme.typography.bodyMedium)
        Spacer(Modifier.height(4.dp))
        PrimaryButton("Retry", onClick = onRetry)
    }
}

@Composable
fun LoadingState(label: String = "Loading…") {
    val t = LocalTokens.current
    AtharCard {
        Row(verticalAlignment = Alignment.CenterVertically) {
            androidx.compose.material3.CircularProgressIndicator(color = t.primary)
            Spacer(Modifier.width(12.dp))
            Text(label, color = t.muted, style = MaterialTheme.typography.bodyMedium)
        }
    }
}
