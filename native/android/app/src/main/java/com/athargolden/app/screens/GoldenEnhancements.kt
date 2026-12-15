package com.athargolden.app.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.model.DhikrItem
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.theme.UthmanicHafsFamily
import com.athargolden.app.ui.BrownPill
import com.athargolden.app.ui.GoldenRow
import com.athargolden.app.ui.GoldenSection
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.WhiteCard
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

/**
 * Shared helpers + Settings-completion screens for the Quran Tayiba
 * enhancement batch. Original branding/content only; every control
 * here is persisted through AppStore's flag/choice maps or honestly
 * labelled planned. No streak shame, no leaderboards, no invented
 * counts, links, addresses or accounts.
 */

// ---------------------------------------------------------------- dates

/** Local calendar day key, yyyy-MM-dd, [offsetDays] before today. */
fun dayKeyOffset(offsetDays: Int): String {
    val cal = Calendar.getInstance().apply { add(Calendar.DAY_OF_MONTH, -offsetDays) }
    return "%04d-%02d-%02d".format(
        cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1,
        cal.get(Calendar.DAY_OF_MONTH))
}

fun todayDayKey(): String = dayKeyOffset(0)

/** Parse a yyyy-MM-dd day key to a Calendar at local midnight, or null. */
fun parseDayKey(key: String): Calendar? {
    val parts = key.split('-')
    if (parts.size != 3) return null
    val y = parts[0].toIntOrNull() ?: return null
    val m = parts[1].toIntOrNull() ?: return null
    val d = parts[2].toIntOrNull() ?: return null
    if (m !in 1..12 || d !in 1..31) return null
    return Calendar.getInstance().apply {
        clear(); set(y, m - 1, d)
    }
}

fun formatDayLabel(cal: Calendar): String =
    SimpleDateFormat("EEE d MMM yyyy", Locale.ENGLISH).format(cal.time)

fun weekdayShortLabel(cal: Calendar): String =
    SimpleDateFormat("EEE", Locale.ENGLISH).format(cal.time)

// ---------------------------------------------------------------- khatmah

/** Pages per daily wird: ceil(604 / days), so the plan always covers 604. */
fun khatmahPerDay(days: Int): Int =
    (604 + days.coerceAtLeast(1) - 1) / days.coerceAtLeast(1)

data class WirdDay(
    val number: Int, val startPage: Int, val endPage: Int,
    val date: Calendar, val isToday: Boolean
)

/**
 * Dated daily wird list: wird 1..days, page chunks of [khatmahPerDay]
 * from page 1 clamped to 604, dates from [start] (wird 1 on the
 * start date). The final wird may be shorter; wirds past page 604
 * (when ceil overshoots) are clamped to the last page.
 */
fun khatmahWirdDays(days: Int, start: Calendar): List<WirdDay> {
    val totalDays = days.coerceIn(1, 365)
    val perDay = khatmahPerDay(totalDays)
    val today = todayDayKey()
    return (1..totalDays).map { n ->
        val startPage = ((n - 1) * perDay + 1).coerceAtMost(604)
        val endPage = (n * perDay).coerceAtMost(604)
        val date = (start.clone() as Calendar).apply {
            add(Calendar.DAY_OF_MONTH, n - 1)
        }
        val key = "%04d-%02d-%02d".format(
            date.get(Calendar.YEAR), date.get(Calendar.MONTH) + 1,
            date.get(Calendar.DAY_OF_MONTH))
        WirdDay(n, startPage, endPage, date, key == today)
    }
}

// ---------------------------------------------------------------- notifications

data class NotificationSpec(
    val key: String, val title: String, val subtitle: String,
    val defaultOn: Boolean
)

/**
 * The full notification preference set. Existing keys/defaults are
 * preserved; Monday/Thursday fasting and White Days default OFF.
 * Scheduling is not implemented yet (no AlarmManager/WorkManager in
 * the app) — the screen labels that honestly; these are persisted
 * preferences only.
 */
fun goldenNotificationSpecs(cityName: String): List<NotificationSpec> = listOf(
    NotificationSpec("notifPrayer", "Prayer times",
        "At each prayer in $cityName", true),
    NotificationSpec("notifAdhan", "Adhan sound",
        "Play adhan at prayer time", false),
    NotificationSpec("notifMorning", "Morning athkar", "After Fajr", true),
    NotificationSpec("notifEvening", "Evening athkar", "After Asr", true),
    NotificationSpec("notifAthkarDhikr", "Athkar & dhikr",
        "Gentle athkar and dhikr reminders", true),
    NotificationSpec("notifDhikr", "Dhikr",
        "A quiet prompt to remember Allah", true),
    NotificationSpec("notifKhatmah", "Daily khatmah wird",
        "Daily portion reminder", true),
    NotificationSpec("notifLongSinceRecited", "Long since recited",
        "A gentle nudge after a while away from the Mushaf", true),
    NotificationSpec("notifWeeklySummary", "Weekly summary",
        "Your week of reading and athkar, once a week", true),
    NotificationSpec("alertDaily", "Daily ayah & hadith",
        "One gentle card each morning", true),
    NotificationSpec("notifIslamicEvents", "Islamic events",
        "Blessed days and occasions through the year", true),
    NotificationSpec("notifRamadan", "Ramadan",
        "Suhoor and iftar in Ramadan", true),
    NotificationSpec("notifMonThuFasting", "Monday & Thursday fasting",
        "Reminder on the evenings before", false),
    NotificationSpec("notifWhiteDays", "White Days fasting",
        "13th, 14th and 15th of each Hijri month", false)
)

/** "N on" for the Settings row, from the same flags/defaults plus Fajr. */
fun notificationOnCount(store: AppStore): Int =
    goldenNotificationSpecs(store.cityName).count {
        store.flag(it.key, it.defaultOn)
    } + if (store.fajrAlarmEnabled) 1 else 0

// ---------------------------------------------------------------- athkar

/** Sleep set (moved here so search/favourites share one catalogue). */
val sleepAthkar: List<DhikrItem> = listOf(
    DhikrItem(
        "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
        "Bismika Allahumma amutu wa ahya",
        "In Your name, O Allah, I die and I live.", 1,
        "Hisn al-Muslim — sleep (Bukhari)"),
    DhikrItem(
        "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَاللَّهُ أَكْبَرُ",
        "Subhanallah, wal-hamdu lillah, wallahu akbar",
        "Glory be to Allah, praise be to Allah, Allah is Greatest — 33/33/34 before sleep.",
        33, "Hisn al-Muslim — sleep (Bukhari, Muslim)")
)

data class AthkarSetDef(val key: String, val title: String, val items: List<DhikrItem>)

/** Every bundled athkar set, in Athkar-screen order (Favourites excluded). */
fun athkarCatalogue(): List<AthkarSetDef> = listOf(
    AthkarSetDef("athkarMorning", "Morning Athkar", ContentData.morningAdhkar),
    AthkarSetDef("athkarEvening", "Evening Athkar", ContentData.eveningAdhkar),
    AthkarSetDef("athkarSleep", "Sleep Athkar", sleepAthkar),
    AthkarSetDef("athkarAfter", "After-Salah Athkar", ContentData.afterSalahAdhkar),
    AthkarSetDef("athkarAwrad", "Awrad", ContentData.tasbihPresets)
)

/**
 * Stable content key for a dhikr (not object identity, not list
 * position): hash of Arabic + source, so favourites survive set
 * reordering and app updates that keep the text.
 */
fun athkarContentKey(item: DhikrItem): String =
    "athkarFav:" + (item.arabic + "|" + item.source).hashCode().toString(16)

fun isAthkarFavourite(store: AppStore, item: DhikrItem): Boolean =
    store.flag(athkarContentKey(item))

fun toggleAthkarFavourite(store: AppStore, item: DhikrItem) {
    store.setFlag(athkarContentKey(item), !isAthkarFavourite(store, item))
}

/** Starred items across all sets, de-duplicated by content key. */
fun favouriteAthkar(store: AppStore): List<DhikrItem> {
    val seen = mutableSetOf<String>()
    return athkarCatalogue().flatMap { it.items }.filter { item ->
        seen.add(athkarContentKey(item)) && isAthkarFavourite(store, item)
    }
}

data class AthkarHit(
    val setKey: String, val setTitle: String, val index: Int, val item: DhikrItem
)

/** Search across sets by Arabic, transliteration, meaning, source, set title. */
fun searchAthkar(query: String): List<AthkarHit> {
    val q = query.trim().lowercase()
    if (q.isBlank()) return emptyList()
    return athkarCatalogue().flatMap { set ->
        set.items.mapIndexedNotNull { index, item ->
            val haystack = listOf(
                item.arabic, item.transliteration, item.meaning,
                item.source, set.title
            ).joinToString("\n").lowercase()
            if (haystack.contains(q)) AthkarHit(set.key, set.title, index, item)
            else null
        }
    }
}

// ---------------------------------------------------------------- weekly bars

/**
 * Descriptive weekly bars (oldest → today). Plain heights from real
 * counts; no streaks, targets or comparison with anyone else.
 */
@Composable
fun WeeklyBars(labels: List<String>, values: List<Int>, unit: String) {
    val t = LocalTokens.current
    val maxValue = (values.maxOrNull() ?: 0).coerceAtLeast(1)
    Row(
        Modifier.fillMaxWidth().height(118.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.Bottom
    ) {
        values.forEachIndexed { i, value ->
            Column(
                Modifier.weight(1f),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Bottom
            ) {
                Text("$value", color = t.muted, fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold)
                Spacer(Modifier.height(4.dp))
                Box(
                    Modifier.fillMaxWidth()
                        .height((14 + 62f * value / maxValue).dp)
                        .clip(RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp))
                        .background(
                            if (i == values.lastIndex) t.primary
                            else t.gold.copy(alpha = 0.55f)
                        )
                )
                Spacer(Modifier.height(4.dp))
                Text(labels.getOrElse(i) { "" }, color = t.muted, fontSize = 12.sp)
            }
        }
    }
    Text(unit, color = t.muted, fontSize = 12.sp)
}

// ---------------------------------------------------------------- settings screens

/**
 * Progress levels: descriptive stages from real on-device data only.
 * No streaks, no leaderboards, no comparison — a quiet description
 * of where each practice stands and one gentle next step.
 */
@Composable
fun GoldenProgressLevelsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val distinctPages = store.readingLog.values.flatten().toSet().size
    val weekPages = (0 until 7).sumOf { store.readingLog[dayKeyOffset(it)]?.size ?: 0 }
    val weekDhikr = (0 until 7).sumOf { store.dhikrOn(dayKeyOffset(it)) }
    fun stage(value: Int, steps: List<Pair<Int, String>>): String =
        steps.lastOrNull { value >= it.first }?.second ?: steps.first().second
    ScreenColumn {
        GoldenTitle("Progress Levels")
        Text(
            "Descriptive only, from records on this device. No streaks, " +
                "no leaderboards, no comparison with anyone else.",
            color = t.muted)
        GoldenSection("Reading")
        WhiteCard {
            Text(
                stage(distinctPages, listOf(
                    0 to "Opening the Mushaf",
                    1 to "First pages read",
                    30 to "Finding a rhythm",
                    150 to "A steady wird",
                    400 to "Deep in the Mushaf",
                    604 to "Every page visited"
                )),
                color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
            Text("$distinctPages distinct page(s) opened · $weekPages page(s) in the last 7 days",
                color = t.muted)
            Text("Khatmah page ${store.khatmahPage} of 604 · ${store.khatmahDays}-day plan",
                color = t.muted)
        }
        GoldenSection("Athkar & dhikr")
        WhiteCard {
            Text(
                stage(store.istighfarLifetime, listOf(
                    0 to "Beginning remembrance",
                    100 to "First green shoots",
                    1_000 to "Young trees taking root",
                    10_000 to "A flourishing garden",
                    100_000 to "A garden of light"
                )),
                color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
            Text("${store.istighfarLifetime} istighfar in total · " +
                "$weekDhikr counted in the last 7 days", color = t.muted)
            Text("Daily counting is recorded from now on; earlier days " +
                "were not logged day by day.", color = t.muted, fontSize = 13.sp)
        }
        GoldenSection("Memorisation & saved")
        WhiteCard {
            Text(
                if (store.memoPassages.isEmpty()) "No passages yet"
                else "${store.memoPassages.size} passage(s) in spaced review",
                color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
            Text("${store.bookmarks.size} saved ayah(s) · " +
                "${favouriteAthkar(store).size} favourite athkar · " +
                "${store.customAthkar.size} custom athkar", color = t.muted)
        }
        GoldenRow("◈", "Statistics", "Weekly reading and athkar, descriptively") {
            nav.go("statistics")
        }
        GoldenRow("۞", "Khatmah", "Page ${store.khatmahPage} of 604") {
            nav.go("khatmah")
        }
    }
}

/** Credits & sources: every data source named, licences honestly flagged. */
@Composable
fun GoldenCreditsScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Credits & Sources")
        Text(
            "Where every text and dataset in Quran Tayiba comes from. " +
                "Items marked licence-verify are not released until their " +
                "licence is confirmed.",
            color = t.muted)
        listOf(
            "Printed Mushaf pages" to
                "Mushaf al-Madinah page artwork: KFQC Hafs SVG pages via " +
                    "quran-ws (cdn.quran.ws, v1.1.1), cached on-device as " +
                    "you read. Licence-verify before release.",
            "Quran font" to
                "KFGQPC Uthmanic Hafs — the exact Mushaf face used for " +
                    "Quran text. Licence-verify before release.",
            "Quran text fallback" to
                "QPC Hafs text via the Quran.com / Quran Foundation API " +
                    "when a printed page cannot load. This is the Quran " +
                    "text itself, not a transliteration.",
            "Sample audio & editions" to
                "Recitation samples and edition data via AlQuran Cloud " +
                    "and the islamic.network CDN, labelled as samples " +
                    "until licensed audio is in place.",
            "Prayer times" to
                "Calculated with Aladhan using your chosen method, Asr " +
                    "school and Hijri adjustment. Confirm with your " +
                    "local masjid.",
            "Nearby places" to
                "Mosque and halal place data from OpenStreetMap via " +
                    "Overpass. © OpenStreetMap contributors, ODbL.",
            "Athkar & hadith" to
                "Each athkar and hadith item carries its own source " +
                    "(for example Hisn al-Muslim with its collection " +
                    "reference) beside the text. The full corpus ships " +
                    "only after scholarly review — review pending.",
            "Design & content" to
                "Original Quran Tayiba design language and wording. No " +
                    "other app's name, artwork, translations, tafsir or " +
                    "audio is copied."
        ).forEach { (title, body) ->
            WhiteCard {
                Text(title, color = t.text, fontWeight = FontWeight.Bold,
                    fontSize = 16.sp)
                Text(body, color = t.muted)
            }
        }
        GoldenRow("✦", "Sources & scholarly review",
            "Review status for every text") { nav.go("sources") }
    }
}

/** Share the app: original text only, no invented store link. */
@Composable
fun GoldenShareAppScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val shareBody = "Quran Tayiba — the printed Mushaf al-Madinah as a " +
        "real book, with athkar, prayer times, khatmah planning and " +
        "gentle statistics. No ads, no tracking, sacred content free."
    ScreenColumn {
        GoldenTitle("Share the App")
        WhiteCard {
            Text("ٱقْرَأْ بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ",
                color = t.mushafText, fontFamily = UthmanicHafsFamily,
                fontSize = 26.sp, lineHeight = 48.sp,
                textAlign = TextAlign.End, modifier = Modifier.fillMaxWidth())
            Text(shareBody, color = t.text)
            Text(
                "Sharing sends this text only. A store link will be " +
                    "added once the app is published — none is invented here.",
                color = t.muted, fontSize = 13.sp)
        }
        BrownPill("Share Quran Tayiba", Modifier.fillMaxWidth()) {
            shareText(context, shareBody)
        }
        OutlinePill("Share a daily ayah instead") { nav.go("dailyAyah") }
    }
}

/**
 * Contact: honest placeholder — no address or account is invented.
 * Channels are added here once they are actually published.
 */
@Composable
fun GoldenContactScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Contact")
        WhiteCard {
            Text("Contact channels not yet published",
                color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
            Text(
                "Quran Tayiba does not have a published support address " +
                    "yet, so none is shown here. When a real channel " +
                    "opens it will appear on this screen.",
                color = t.muted)
        }
        GoldenRow("✦", "Guide & help", "How Quran Tayiba works") {
            nav.go("guide")
        }
        GoldenRow("✦", "Credits & sources", "Where every text comes from") {
            nav.go("credits")
        }
    }
}

/** Follow: honest placeholder — no social accounts are invented. */
@Composable
fun GoldenFollowScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    ScreenColumn {
        GoldenTitle("Follow")
        WhiteCard {
            Text("No channels published yet",
                color = t.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
            Text(
                "Quran Tayiba has no published social accounts yet, so " +
                    "none are listed here. Real channels will appear on " +
                    "this screen once they exist.",
                color = t.muted)
        }
        GoldenRow("⇪", "Share the app", "Send Quran Tayiba to someone") {
            nav.go("shareApp")
        }
        GoldenRow("◔", "Daily ayah & hadith", "One gentle card each morning") {
            nav.go("dailyAyah")
        }
    }
}
