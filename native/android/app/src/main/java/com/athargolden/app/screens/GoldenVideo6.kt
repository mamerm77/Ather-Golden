package com.athargolden.app.screens

import androidx.compose.foundation.layout.Column
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.foundation.layout.fillMaxWidth
import com.athargolden.app.data.AppStore
import androidx.compose.ui.platform.LocalContext
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.ChipRow
import com.athargolden.app.ui.GoldenRow
import com.athargolden.app.ui.GoldenSection
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.WhiteCard

/** Video6 settings completion. Sacred content never locked. */
@Composable
fun GoldenVideo6SettingsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    var query by remember { mutableStateOf("") }
    fun show(s: String) = query.isBlank() || s.contains(query, true)
    val schemes = listOf("Beige","Grey","Green","Turquoise","Red","Blue","Purple")
    val languages = listOf("العربية","English","Indonesia","हिन्दी","اردو","Türkçe","Shqip","Français","Deutsch","Azərbaycanca","বাংলা","کوردی","简体中文","Pulaar","Español","Русский","Português","Bahasa Melayu")
    ScreenColumn {
        GoldenTitle("Settings")
        Text("Guest profile · sacred content free forever", color = t.muted)
        OutlinedTextField(query, { query = it }, label = { Text("Search settings") },
            modifier = Modifier.fillMaxWidth())
        if (show("Appearance colour dark icon font")) {
            GoldenSection("Appearance"); WhiteCard { Column {
                ChipRow(schemes, store.choice("v6Scheme","Beige")) { store.setChoice("v6Scheme",it) }
                Text("App icon colour", color = t.muted)
                ChipRow(schemes, store.choice("v6Icon","Beige")) { store.setChoice("v6Icon",it) }
                ChipRow(listOf("Off","Auto by device","Auto at sunset","Always dark"),
                    store.choice("v6Dark","Off")) {
                    store.setChoice("v6Dark",it)
                    store.setDarkMode(it == "Always dark")
                }
                Text("Colour scheme applies to the app design pack. " +
                    "Auto at sunset follows the device for now — " +
                    "prayer-based switching is not built yet. App " +
                    "icon colour is saved only; alternate icons are " +
                    "not built yet.", color = t.muted)
            } }
        }
        if (show("Reading layout page tajweed marks clock")) {
            GoldenSection("Reading"); WhiteCard { Column {
                ChipRow(listOf("Pages","Vertical","Vertical with translation"),
                    store.choice("v6Layout","Pages")) {
                    store.setChoice("v6Layout",it)
                    // Layout consumer: reader mode + translation
                    // default in the vertical reader.
                    when (it) {
                        "Vertical" -> {
                            store.setReaderMode("SCROLL")
                            store.setFlag("showTranslation", false)
                        }
                        "Vertical with translation" -> {
                            store.setReaderMode("SCROLL")
                            store.setFlag("showTranslation", true)
                        }
                        else -> store.setReaderMode("MUSHAF")
                    }
                }
                ChipRow(listOf("Cream","White","Sand","Grey","Night"),
                    store.choice("pageColor","Cream")) { store.setChoice("pageColor",it) }
                listOf("tajweed" to "Tajweed colours","verseMarks" to "Verse marks",
                    "keepScreenOn" to "Keep screen awake","visibleClock" to "Visible clock",
                    "autoNextPage" to "Auto next page").forEach { (k,label) ->
                    GoldenRow("✦", label, "", trailing = "") {}
                    Switch(store.flag(k, k=="tajweed"||k=="verseMarks"||k=="keepScreenOn"),
                        { store.setFlag(k,it) })
                }
                Text("Auto-hide opt-in off by default; page number always visible.", color=t.muted)
            } }
        }
        if (show("Audio offline storage cache download")) {
            GoldenSection("Audio & storage"); WhiteCard { Column {
                val context = LocalContext.current
                var cachedPages by remember {
                    mutableStateOf(MushafSvgCache.cachedCount(context)) }
                Text("Printed-page cache: $cachedPages of 604 pages " +
                    "on this device. Offline packs show sizes first.")
                GoldenRow("⬇","Download all recitation",
                    "Opens downloads — licensed packs only") {
                    nav.go("downloads") }
                GoldenRow("✕","Delete page cache",
                    "Removes cached printed pages; your place, " +
                    "bookmarks and notes stay") {
                    MushafSvgCache.clear(context)
                    cachedPages = MushafSvgCache.cachedCount(context)
                }
            } }
        }
        if (show("Notifications prayer hadith verse athkar wird weekly")) {
            GoldenSection("Notifications"); WhiteCard { Column {
                Text("Prayer alerts really schedule from " +
                    "Notifications settings (permission asked " +
                    "there). The other categories below are saved " +
                    "preferences only — not scheduled yet, they " +
                    "send nothing.", color = t.muted)
                listOf("notifMaster" to "All notifications","notifPrayer" to "Prayer",
                    "notifHadith" to "Hadith","notifDailyVerse" to "Daily verse",
                    "notifAthkar" to "Athkar","notifWird" to "Wird",
                    "notifWeekly" to "Weekly report").forEach { (k,label) ->
                    Text(label); Switch(store.flag(k,true), { store.setFlag(k,it) },
                        enabled = k=="notifMaster" || store.flag("notifMaster",true))
                }
            } }
        }
        if (show("Language")) {
            GoldenSection("Language (18)")
            languages.filter { query.isBlank() || it.contains(query,true) || show("Language") }
                .forEach { lang -> GoldenRow("文", lang, if (store.language==lang) "Current" else "") {
                    store.setLanguage(lang) } }
        }
        if (show("Prayer location city method asr timezone hijri")) {
            GoldenSection("Prayer & location"); WhiteCard { Column {
                ChipRow(listOf("Dubai","Abu Dhabi","Sharjah","Makkah","Madinah","Riyadh","Cairo","London"),
                    store.cityName) { store.setChoice("v6City",it) }
                ChipRow(listOf("UAE 18.2/18.2","MWL 18/17","Umm al-Qura 18.5/90m","Egyptian 19.5/17.5","Karachi 18/18","ISNA 15/15","Custom"),
                    store.choice("v6Method","UAE 18.2/18.2")) { store.setChoice("v6Method",it) }
                ChipRow(listOf("Standard","Hanafi"), store.choice("v6Asr","Standard")) {
                    store.setChoice("v6Asr",it) }
                Text("Timezone follows city; Hijri adjustment and per-prayer sound/offset (±30 min) stored per prayer.", color=t.muted)
                GoldenRow("◎","Pick location on map","Mosques and places") { nav.go("mapPicker5") }
            } }
        }
        if (show("About premium version contact share rate privacy terms")) {
            GoldenSection("About & Premium"); WhiteCard { Column {
                Text("Quran Tayiba version 1.0.0. Quran, athkar, prayer, hadith and duas are free forever — never locked behind Premium. Premium: design packs, offline audio, advanced statistics, priority support.")
                GoldenRow("⇪","Share the app","") { nav.go("shareApp") }
                GoldenRow("✉","Contact","WhatsApp/email when published") { nav.go("contact") }
                Text("Rate, privacy, terms, website and socials appear once published.", color=t.muted)
            } }
        }
    }
}
