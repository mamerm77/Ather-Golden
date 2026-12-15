package com.athargolden.app.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.FeatureCatalog
import com.athargolden.app.model.FeatureItem
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PlaceholderNote
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.StatusBadge
import com.athargolden.app.ui.TileRow

/**
 * Complete searchable Feature Index: all 144 good features from ATHAR +
 * 15 analysed apps, filterable by source app, each opening its screen.
 * Mirrors iOS FeatureIndexView and shared/feature-matrix.csv.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FeatureIndexScreen(nav: Navigator) {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    var appFilter by remember { mutableStateOf<String?>(null) }
    val results = FeatureCatalog.search(query, appFilter)

    ScreenColumn {
        HeroCard(
            "Feature Index",
            "${FeatureCatalog.all.size} features · ATHAR 100% + 15 apps merged"
        )
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            label = { Text("Search features or apps") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            if (appFilter == null) PrimaryButton("All apps") { appFilter = null }
            else SecondaryButton("All apps") { appFilter = null }
            FeatureCatalog.sourceApps.forEach { app ->
                val count = FeatureCatalog.all.count { it.sourceApp == app }
                if (appFilter == app) PrimaryButton("$app ($count)") { appFilter = app }
                else SecondaryButton("$app ($count)") { appFilter = app }
            }
        }
        Text("${results.size} shown", color = t.muted, style = MaterialTheme.typography.bodyMedium)
        var lastApp = ""
        results.forEach { feature ->
            if (feature.sourceApp != lastApp) {
                SectionTitle(feature.sourceApp)
                lastApp = feature.sourceApp
            }
            TileRow(feature.name, "From ${feature.sourceApp}", badge = feature.status) {
                nav.openFeature(feature)
            }
        }
        if (results.isEmpty()) {
            AtharCard { Text("No features match — try another search.", color = t.muted) }
        }
    }
}

/**
 * Honest detail screen for long-tail features whose licensed content,
 * backend or native target is not yet provisioned. Never faked: status,
 * source, what is needed, and a private user note.
 */
@Composable
fun FeatureDetailScreen(store: AppStore, feature: FeatureItem) {
    val t = LocalTokens.current
    var note by remember(feature.id) { mutableStateOf(store.featureNotes[feature.id] ?: "") }
    ScreenColumn {
        HeroCard(feature.name, "From ${feature.sourceApp}")
        AtharCard {
            RowBadge(feature)
            Text(
                when (feature.status) {
                    "working" -> "This feature is functional in the app."
                    "ui" -> "Screen and flow are built; its licensed data or backend " +
                        "connects before release."
                    else -> "Planned and specified; needs licensed content, a governed " +
                        "backend, or a native target (widget/watch/TV) before it can ship honestly."
                },
                color = t.text, style = MaterialTheme.typography.bodyLarge
            )
            Text(
                "Design rule: original implementation only — no copied branding, " +
                    "artwork, licensed text or audio from ${feature.sourceApp}. " +
                    "Sincerity, presence and mercy tests apply.",
                color = t.muted, style = MaterialTheme.typography.bodyMedium
            )
        }
        PlaceholderNote(
            "Status \"${feature.status}\" matches shared/feature-matrix.csv and the " +
                "iOS build. It will not be presented as finished until it truly is."
        )
        SectionTitle("Your private note")
        OutlinedTextField(
            value = note, onValueChange = { note = it },
            label = { Text("Note for this feature") },
            modifier = Modifier.fillMaxWidth(), minLines = 2
        )
        PrimaryButton("Save note") { store.setFeatureNote(feature.id, note) }
    }
}

@Composable
private fun RowBadge(feature: FeatureItem) {
    val t = LocalTokens.current
    androidx.compose.foundation.layout.Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = androidx.compose.ui.Alignment.CenterVertically
    ) {
        StatusBadge(feature.status)
        Text(feature.sourceApp, color = t.goldText, fontWeight = FontWeight.Bold)
    }
}
