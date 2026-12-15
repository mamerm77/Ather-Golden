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
import androidx.compose.ui.unit.dp
import com.athargolden.app.BuildConfig
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.data.FeatureCatalog
import com.athargolden.app.data.FeaturePlacement
import com.athargolden.app.data.PlacedFeature
import com.athargolden.app.model.FeatureHome
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.ThemeCatalog
import com.athargolden.app.ui.AtharCard
import com.athargolden.app.ui.HeroCard
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.PrimaryButton
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.SecondaryButton
import com.athargolden.app.ui.SectionTitle
import com.athargolden.app.ui.SelectionChip
import com.athargolden.app.ui.SourceNote
import com.athargolden.app.ui.StatusBadge
import com.athargolden.app.ui.TileRow

/**
 * Internal QA index — DEBUG BUILDS ONLY. This is an audit tool, not a
 * tab, not production navigation, and never linked from production UI.
 * It exists so coverage of all 144 placed features, 14 Mushaf editions
 * and 17 pack definitions stays auditable while placeholder/gated
 * features remain absent from the shipped app.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun InternalQaScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    if (!BuildConfig.DEBUG) {
        ScreenColumn {
            HeroCard("Not available", "This surface does not exist in production.")
        }
        return
    }
    var query by remember { mutableStateOf("") }
    var homeFilter by remember { mutableStateOf<FeatureHome?>(null) }
    var selected by remember { mutableStateOf<PlacedFeature?>(null) }
    val results = FeaturePlacement.searchInternal(query)
        .filter { homeFilter == null || it.home == homeFilter }

    ScreenColumn {
        HeroCard(
            "Internal QA — feature registry",
            "${FeatureCatalog.all.size} features · Home " +
                "${FeaturePlacement.countIn(FeatureHome.HOME)} · Quran " +
                "${FeaturePlacement.countIn(FeatureHome.QURAN)} · Dhikr " +
                "${FeaturePlacement.countIn(FeatureHome.DHIKR)} · Prayer " +
                "${FeaturePlacement.countIn(FeatureHome.PRAYER)} · Me " +
                "${FeaturePlacement.countIn(FeatureHome.ME)} · Contextual " +
                "${FeaturePlacement.countIn(FeatureHome.CONTEXTUAL)}"
        )
        Text(
            "Working ${FeatureCatalog.all.count { it.status == "working" }} · " +
                "Screen ${FeatureCatalog.all.count { it.status == "ui" }} · " +
                "Planned ${FeatureCatalog.all.count { it.status == "placeholder" }} " +
                "(absent from production)",
            color = t.muted, style = MaterialTheme.typography.bodyMedium
        )
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            label = { Text("Search registry") },
            modifier = Modifier.fillMaxWidth(), singleLine = true
        )
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SelectionChip("All homes", selected = homeFilter == null) {
                homeFilter = null
            }
            FeatureHome.values().forEach { home ->
                SelectionChip(
                    "${home.label} (${FeaturePlacement.countIn(home)})",
                    selected = homeFilter == home
                ) { homeFilter = home }
            }
        }
        selected?.let { placed ->
            InternalFeatureDetail(store, placed) {
                nav.openFeature(placed, internal = true)
            }
            SecondaryButton("Close detail") { selected = null }
        }
        Text(
            "${results.size} shown", color = t.muted,
            style = MaterialTheme.typography.bodyMedium
        )
        results.forEach { placed ->
            TileRow(
                placed.feature.name,
                "${placed.home.label} · ${placed.tier.name} · " +
                    "${placed.feature.sourceApp} · route ${placed.route}" +
                    if (placed.productionVisible) "" else " · NOT in production",
                badge = placed.feature.status
            ) { selected = placed }
        }

        SectionTitle("Mushaf catalogue (${ContentData.mushafEditions.size})")
        ContentData.mushafEditions.forEach { edition ->
            TileRow(
                edition.name,
                "${edition.riwayah} · ${edition.availability.name} · " +
                    edition.licensingNote
            ) { nav.openMushaf(edition.id) }
        }

        SectionTitle("Pack definitions (${ThemeCatalog.all.size})")
        ThemeCatalog.all.forEach { pack ->
            TileRow(
                pack.name,
                pack.source + if (pack.isLaunchPack) {
                    " · launch pack"
                } else {
                    " · retained data, not selectable in production"
                }
            ) { store.setThemePack(pack.id) }
        }
        SourceNote(
            "Debug only. Production navigation is the Dashboard landing " +
                "plus five Golden tabs; design packs " +
                "live in Me → Look & Feel; placeholder features are absent."
        )
    }
}

/** Registry detail for QA: status honesty and a private note. */
@Composable
private fun InternalFeatureDetail(
    store: AppStore,
    placed: PlacedFeature,
    onOpen: () -> Unit
) {
    val t = LocalTokens.current
    val feature = placed.feature
    var note by remember(feature.id) {
        mutableStateOf(store.featureNotes[feature.id] ?: "")
    }
    AtharCard {
        RowBadge(placed)
        Text(
            when (feature.status) {
                "working" -> "Functional in the app."
                "ui" -> "Screen and flow built; licensed data/backend " +
                    "connects before release."
                else -> "Planned: needs licensed content, a governed " +
                    "backend, or a native target. Absent from production."
            },
            color = t.text, style = MaterialTheme.typography.bodyLarge
        )
        Text(
            "Home ${placed.home.label} · tier ${placed.tier.name} · " +
                "route ${placed.route} · source ${feature.sourceApp}. " +
                "Original implementation only — no copied branding, " +
                "artwork, licensed text or audio.",
            color = t.muted, style = MaterialTheme.typography.bodyMedium
        )
        OutlinedTextField(
            value = note, onValueChange = { note = it },
            label = { Text("QA note") },
            modifier = Modifier.fillMaxWidth(), minLines = 2
        )
        PrimaryButton("Save note") { store.setFeatureNote(feature.id, note) }
        SecondaryButton("Open route (internal)") { onOpen() }
    }
}

@Composable
private fun RowBadge(placed: PlacedFeature) {
    val t = LocalTokens.current
    androidx.compose.foundation.layout.Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = androidx.compose.ui.Alignment.CenterVertically
    ) {
        StatusBadge(placed.feature.status)
        Text(
            placed.feature.name, color = t.text,
            fontWeight = FontWeight.Bold,
            style = MaterialTheme.typography.titleMedium
        )
    }
}
