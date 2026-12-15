package com.athargolden.app.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.BadgePill
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.ChipRow
import com.athargolden.app.ui.GoldenRow
import com.athargolden.app.ui.GoldenSection
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.IconDisc
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.WhiteCard
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

// Golden Quran video5 map picker (native mirror of iOS
// GoldenVideo5.swift): pins, search-this-area count, categories
// Mosques/Schools/Halal/Shops, list sort Closest/Rating/Name,
// place cards, detail with phone/Directions/Share. Places are
// deterministic SAMPLE data in OpenStreetMap shape, labelled
// "OSM sample" everywhere — names, ratings, hours, addresses
// and phone numbers are sample values, not real places.
// Distances/bearings are real great-circle maths.

data class V5Place(
    val id: String, val category: String, val name: String,
    val address: String, val phone: String, val rating: Double,
    val hours: String, val lat: Double, val lng: Double,
    val distanceKm: Double, val bearing: Double
)

val v5Categories = listOf("All", "Mosques", "Schools", "Halal", "Shops")
val v5Sorts = listOf("Closest", "Rating", "Name")

fun v5Icon(category: String): String = when (category) {
    "Schools" -> "✿"
    "Halal" -> "🤲"
    "Shops" -> "▦"
    else -> "۞"
}

fun v5PinColor(category: String, primary: Color): Color =
    when (category) {
        "Schools" -> Color(0xFF1D5FA8)
        "Halal" -> Color(0xFF2E7D5B)
        "Shops" -> Color(0xFF7A4E9E)
        else -> primary
    }

/** 48 deterministic sample places per category (192 total). */
fun v5SamplePlaces(lat: Double, lng: Double,
                   centreName: String): List<V5Place> {
    val out = mutableListOf<V5Place>()
    for (category in v5Categories.drop(1)) {
        val seed = when (category) {
            "Schools" -> 1.7; "Halal" -> 3.1; "Shops" -> 4.6
            else -> 0.4
        }
        val base = when (category) {
            "Schools" -> "Sample Islamic School"
            "Halal" -> "Sample Halal Kitchen"
            "Shops" -> "Sample Book & Gift Shop"
            else -> "Sample Mosque"
        }
        for (i in 0 until 48) {
            val angle = i * 2.399963 + seed
            val radius = 0.003 + 0.085 * sqrt(i / 48.0)
            val pLat = lat + radius * cos(angle)
            val pLng = lng + radius * sin(angle) /
                maxOf(0.2, cos(Math.toRadians(lat)))
            val rating = minOf(5.0,
                3.8 + ((i * 37 + category.length * 11) % 13) / 10.0)
            out += V5Place(
                id = "$category-${i + 1}",
                category = category,
                name = "$base ${i + 1}",
                address = "Sample Street ${i + 1}, " +
                    "$centreName (OSM sample)",
                phone = "+971 4 000 00%02d (sample)".format(i % 100),
                rating = rating,
                hours = listOf("Open · closes 10 PM",
                    "Open · closes 11 PM", "Open 24 hours",
                    "Opens 8 AM")[i % 4] + " (sample)",
                lat = pLat, lng = pLng,
                distanceKm = v4HaversineKm(lat, lng, pLat, pLng),
                bearing = v4BearingDegrees(lat, lng, pLat, pLng))
        }
    }
    return out
}

private fun v5ShareText(context: android.content.Context,
                        text: String) {
    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_TEXT, text)
    }
    context.startActivity(Intent.createChooser(intent, "Share place"))
}

private fun v5Directions(context: android.content.Context,
                         place: V5Place) {
    val uri = Uri.parse(
        "geo:${place.lat},${place.lng}?q=${place.lat}," +
            "${place.lng}(" +
            Uri.encode(place.name + " (OSM sample)") + ")")
    runCatching {
        context.startActivity(Intent(Intent.ACTION_VIEW, uri))
    }
}

// ---------------------------------------------------------------- Map picker

@Composable
fun GoldenMapPicker5Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var category by remember { mutableStateOf("All") }
    var sort by remember { mutableStateOf("Closest") }
    var query by remember { mutableStateOf("") }
    var radiusKm by remember { mutableFloatStateOf(5f) }
    var zoom by remember { mutableFloatStateOf(1f) }
    var pickedName by remember { mutableStateOf(store.cityName) }
    var centreLat by remember { mutableStateOf(store.latitude) }
    var centreLng by remember { mutableStateOf(store.longitude) }
    var selectedId by remember { mutableStateOf<String?>(null) }
    var searchedCount by remember { mutableStateOf<Int?>(null) }
    var shown by remember { mutableIntStateOf(20) }

    val allPlaces = remember(centreLat, centreLng, pickedName) {
        v5SamplePlaces(centreLat, centreLng, pickedName)
    }
    val inArea = allPlaces.filter { it.distanceKm <= radiusKm }
    val q = query.trim().lowercase()
    val filtered = inArea.filter {
        (category == "All" || it.category == category) &&
            (q.isEmpty() || it.name.lowercase().contains(q) ||
                it.category.lowercase().contains(q) ||
                it.address.lowercase().contains(q))
    }.let { list ->
        when (sort) {
            "Rating" -> list.sortedWith(
                compareByDescending<V5Place> { it.rating }
                    .thenBy { it.distanceKm })
            "Name" -> list.sortedBy { it.name }
            else -> list.sortedBy { it.distanceKm }
        }
    }
    val selected = filtered.firstOrNull { it.id == selectedId }
        ?: filtered.firstOrNull()
    fun countFor(cat: String): Int =
        if (cat == "All") inArea.size
        else inArea.count { it.category == cat }

    ScreenColumn {
        GoldenTitle("Map picker")
        Text("Mosques, schools, halal & shops · OSM sample",
            color = t.muted)
        OutlinedTextField(query, { query = it; shown = 20 },
            placeholder = {
                Text("Search places in this area…")
            },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(50))
        ChipRow(
            v5Categories.map { "$it · ${countFor(it)}" },
            "$category · ${countFor(category)}") { label ->
            category = label.substringBefore(" ·")
            selectedId = null; shown = 20
        }
        WhiteCard {
            Canvas(
                Modifier.fillMaxWidth().height(320.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .semantics {
                        contentDescription = "Map with " +
                            "${filtered.size} sample place pins " +
                            "around $pickedName, category $category."
                    }
            ) {
                drawRect(Color(0xFFE9E4D8))
                val step = 104f * zoom
                var x = step
                while (x < size.width) {
                    drawLine(Color.White.copy(alpha = 0.8f),
                        Offset(x, 0f), Offset(x, size.height), 20f)
                    x += step
                }
                var y = step
                while (y < size.height) {
                    drawLine(Color.White.copy(alpha = 0.8f),
                        Offset(0f, y), Offset(size.width, y), 20f)
                    y += step
                }
                val me = center
                // Search-area radius ring.
                drawCircle(t.gold.copy(alpha = 0.8f),
                    radiusKm * 52f * zoom, me,
                    style = Stroke(3f,
                        pathEffect = androidx.compose.ui.graphics
                            .PathEffect.dashPathEffect(
                                floatArrayOf(14f, 12f))))
                filtered.take(60).forEach { place ->
                    val dx = (place.lng - centreLng) * 4800 * zoom
                    val dy = (centreLat - place.lat) * 4800 * zoom
                    val p = Offset(me.x + dx.toFloat(),
                        me.y + dy.toFloat())
                    if (p.x < -20 || p.x > size.width + 20 ||
                        p.y < -20 || p.y > size.height + 20)
                        return@forEach
                    val color = v5PinColor(place.category, t.primary)
                    val isSelected = place.id == selected?.id
                    val r = if (isSelected) 26f else 18f
                    val pin = Path().apply {
                        moveTo(p.x, p.y + r + 14f)
                        lineTo(p.x - r * 0.72f, p.y + r * 0.35f)
                        lineTo(p.x + r * 0.72f, p.y + r * 0.35f)
                        close()
                    }
                    drawPath(pin, color)
                    drawCircle(color, r, p)
                    drawCircle(Color.White, 7f, p)
                    if (isSelected) drawCircle(t.gold, r + 8f, p,
                        style = Stroke(4f))
                }
                drawCircle(Color(0xFF1D5FA8), 18f, me)
                drawCircle(Color.White, 18f, me, style = Stroke(6f))
            }
            Row(verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                BadgePill("${filtered.size} in this area · OSM sample")
                Spacer(Modifier.weight(1f))
                OutlinePill("−") {
                    zoom = (zoom - 0.25f).coerceAtLeast(0.5f)
                }
                Text("${(zoom * 100).roundToInt()}%",
                    color = t.primary, fontWeight = FontWeight.Bold)
                OutlinePill("+") {
                    zoom = (zoom + 0.25f).coerceAtMost(3f)
                }
            }
        }
        ChipRow(listOf("1 km", "3 km", "5 km", "10 km"),
            "${radiusKm.roundToInt()} km") { label ->
            radiusKm = label.substringBefore(' ')
                .toFloatOrNull() ?: 5f
            searchedCount = null; shown = 20
        }
        BrownPill("Search this area", Modifier.fillMaxWidth()) {
            searchedCount = filtered.size
            selectedId = filtered.firstOrNull()?.id
        }
        Text(
            searchedCount?.let {
                "$it places found in this area " +
                    "(${radiusKm.roundToInt()} km of $pickedName, " +
                    "${category.lowercase()}) · OSM sample"
            } ?: "${filtered.size} places within " +
                "${radiusKm.roundToInt()} km of $pickedName · " +
                "tap Search this area to recount · OSM sample",
            color = t.muted, fontSize = 13.sp)
        Text("Sort", color = t.muted,
            fontWeight = FontWeight.SemiBold)
        ChipRow(v5Sorts, sort) { sort = it; shown = 20 }
        Text("${filtered.size} places · sorted by $sort",
            color = t.primary, fontWeight = FontWeight.SemiBold,
            fontSize = 13.sp)
        if (selected != null) {
            V5PlaceCard(selected, featured = true,
                onSelect = { selectedId = selected.id },
                onDetails = {
                    store.setChoice("v5:placeId", selected.id)
                    store.setChoice("v5:centreName", pickedName)
                    store.setChoice("v5:centreLat",
                        centreLat.toString())
                    store.setChoice("v5:centreLng",
                        centreLng.toString())
                    nav.go("placeDetail5")
                },
                onDirections = { v5Directions(context, selected) })
        }
        GoldenSection("Places", "$sort · OSM sample")
        if (filtered.isEmpty()) {
            WhiteCard {
                Text("No sample places match in this area. " +
                    "Widen the radius or clear the search.",
                    color = t.muted)
            }
        } else {
            filtered.take(shown).forEach { place ->
                V5PlaceCard(place, featured = false,
                    onSelect = { selectedId = place.id },
                    onDetails = {
                        store.setChoice("v5:placeId", place.id)
                        store.setChoice("v5:centreName", pickedName)
                        store.setChoice("v5:centreLat",
                            centreLat.toString())
                        store.setChoice("v5:centreLng",
                            centreLng.toString())
                        nav.go("placeDetail5")
                    },
                    onDirections = {
                        v5Directions(context, place)
                    })
            }
            if (shown < filtered.size) {
                OutlinePill("Show more (${filtered.size - shown} " +
                    "more sample places)") {
                    shown = minOf(filtered.size, shown + 40)
                }
            }
        }
        GoldenSection("Search centre")
        listOf(
            Triple("Dubai", 25.2048, 55.2708),
            Triple("Abu Dhabi", 24.4539, 54.3773),
            Triple("Sharjah", 25.3463, 55.4209),
            Triple("Makkah", 21.4225, 39.8262),
            Triple("Madinah", 24.4672, 39.6111),
            Triple("London", 51.5074, -0.1278),
            Triple("Kuala Lumpur", 3.1390, 101.6869)
        ).forEach { (city, lat, lng) ->
            GoldenRow("⌖", city,
                if (pickedName == city) "Current centre"
                else "Set as centre",
                trailing = if (pickedName == city) "✓" else "›") {
                centreLat = lat; centreLng = lng
                pickedName = city
                selectedId = null; searchedCount = null; shown = 20
                store.setLocation(lat, lng, city)
            }
        }
        Text("OSM sample: pins, names, ratings, hours, " +
            "addresses and phone numbers are deterministic " +
            "sample data in OpenStreetMap shape, labelled " +
            "sample, until the licensed OSM feed is connected. " +
            "Distances are real maths from $pickedName; your " +
            "location stays on this device.",
            color = t.muted, fontSize = 13.sp)
    }
}

@Composable
fun V5PlaceCard(place: V5Place, featured: Boolean,
                onSelect: () -> Unit, onDetails: () -> Unit,
                onDirections: () -> Unit) {
    val t = LocalTokens.current
    WhiteCard(onClick = onSelect) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(44.dp).clip(CircleShape)
                    .background(v5PinColor(place.category, t.primary)
                        .copy(alpha = 0.12f))
                    .border(1.dp,
                        v5PinColor(place.category, t.primary)
                            .copy(alpha = 0.45f), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(v5Icon(place.category),
                    color = v5PinColor(place.category, t.primary),
                    fontWeight = FontWeight.Bold, fontSize = 18.sp)
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(place.name, color = t.text,
                    fontWeight = FontWeight.Bold, fontSize = 16.sp)
                Text("${place.category} · " +
                    "%.1f km · %d° · ★ %.1f (sample)".format(
                        place.distanceKm,
                        place.bearing.roundToInt(), place.rating),
                    color = t.muted, fontSize = 13.sp)
                Text(place.address, color = t.muted,
                    fontSize = 13.sp)
                Text(place.hours, color = t.primary,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp)
            }
            BadgePill("OSM sample")
        }
        if (featured) {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) {
                    BrownPill("Details", Modifier.fillMaxWidth()) {
                        onDetails()
                    }
                }
                Box(Modifier.weight(1f)) {
                    OutlinePill("Directions",
                        modifier = Modifier.fillMaxWidth()) { onDirections() }
                }
            }
        } else {
            OutlinePill("Open details ›") { onDetails() }
        }
    }
}

// ---------------------------------------------------------------- Place detail

@Composable
fun GoldenPlaceDetail5Screen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val centreName = store.choice("v5:centreName", store.cityName)
    val centreLat = store.choice("v5:centreLat")
        .toDoubleOrNull() ?: store.latitude
    val centreLng = store.choice("v5:centreLng")
        .toDoubleOrNull() ?: store.longitude
    val placeId = store.choice("v5:placeId")
    val place = remember(placeId, centreLat, centreLng) {
        v5SamplePlaces(centreLat, centreLng, centreName)
            .firstOrNull { it.id == placeId }
    }
    var copied by remember { mutableStateOf(false) }
    var tick by remember { mutableIntStateOf(0) }
    ScreenColumn {
        if (place == null) {
            GoldenTitle("Place")
            WhiteCard {
                Text("This sample place is no longer in the " +
                    "search area. Go back and search again.",
                    color = t.muted)
                BrownPill("Back to map picker",
                    Modifier.fillMaxWidth()) { nav.back() }
            }
        } else {
            val saved = store.flag("v5:saved:${place.id}")
            GoldenTitle(place.name)
            Text("${place.category} · OSM sample", color = t.muted)
            WhiteCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconDisc(v5Icon(place.category), 52)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(place.name, color = t.text,
                            fontWeight = FontWeight.Bold)
                        Text("★ %.1f (sample rating) · %s"
                            .format(place.rating, place.hours),
                            color = t.muted, fontSize = 13.sp)
                        Text("%.1f km · %d° from %s".format(
                            place.distanceKm,
                            place.bearing.roundToInt(), centreName),
                            color = t.primary,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp)
                    }
                    BadgePill("OSM sample")
                }
                GoldenRow("⌖", "Address", place.address,
                    trailing = "") {}
                GoldenRow("☎", "Phone", place.phone,
                    trailing = "") {}
                GoldenRow("◎", "Coordinates (sample pin)",
                    "%.5f, %.5f".format(place.lat, place.lng),
                    trailing = "") {}
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) {
                    OutlinePill(
                        if (copied) "Copied" else "Copy phone",
                        modifier = Modifier.fillMaxWidth()) {
                        clipboard.setText(
                            AnnotatedString(place.phone))
                        copied = true
                    }
                }
                Box(Modifier.weight(1f)) {
                    OutlinePill(
                        if (saved) "★ Saved" else "☆ Save place",
                        selected = saved,
                        modifier = Modifier.fillMaxWidth()) {
                        store.setFlag("v5:saved:${place.id}",
                            !saved)
                        tick++
                    }
                }
            }
            BrownPill("Directions", Modifier.fillMaxWidth()) {
                v5Directions(context, place)
            }
            OutlinePill("Share place", modifier = Modifier.fillMaxWidth()) {
                v5ShareText(context,
                    "${place.name} (${place.category}, " +
                        "OSM sample) — ${place.address} · " +
                        "%.1f km from %s · %s · via Quran Tayiba."
                            .format(place.distanceKm, centreName,
                                place.phone))
            }
            Text("OSM sample place: name, rating, hours, " +
                "address and phone are sample values, so the " +
                "phone is copied rather than dialled. " +
                "Directions open the sample pin in Maps. The " +
                "licensed OpenStreetMap feed replaces this set " +
                "with real places, labelled with their source.",
                color = t.muted, fontSize = 13.sp)
        }
    }
}
