package com.athargolden.app.data

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.athargolden.app.model.Bookmark
import com.athargolden.app.model.JournalEntry
import com.athargolden.app.model.LedgerEntry
import com.athargolden.app.model.LegacyLetter
import com.athargolden.app.model.Playlist
import com.athargolden.app.model.WordMark
import org.json.JSONArray
import org.json.JSONObject

/**
 * Single on-device store (privacy-first: no account required, no tracking).
 * SharedPreferences-backed for synchronous Compose state; DataStore
 * dependency is declared for the planned async migration of large lists.
 * Mirrors iOS `App/AppStore.swift` fields.
 */
class AppStore(context: Context) {
    private val prefs: SharedPreferences =
        context.getSharedPreferences("athar_golden", Context.MODE_PRIVATE)

    // Appearance / design packs
    var themePackId by mutableStateOf(prefs.getString("themePackId", "golden") ?: "golden")
        private set
    var darkMode by mutableStateOf(prefs.getBoolean("darkMode", false)); private set
    var simpleMode by mutableStateOf(prefs.getBoolean("simpleMode", false)); private set
    var onboarded by mutableStateOf(prefs.getBoolean("onboarded", false)); private set
    var language by mutableStateOf(prefs.getString("language", "English") ?: "English"); private set

    // Prayer settings (Dubai defaults, matching prototype testing)
    var latitude by mutableStateOf(prefs.getFloat("lat", 25.2048f).toDouble()); private set
    var longitude by mutableStateOf(prefs.getFloat("lng", 55.2708f).toDouble()); private set
    var cityName by mutableStateOf(prefs.getString("city", "Dubai") ?: "Dubai"); private set
    var methodId by mutableIntStateOf(prefs.getInt("methodId", 8)); private set
    var asrHanafi by mutableStateOf(prefs.getBoolean("asrHanafi", false)); private set
    var hijriAdjust by mutableIntStateOf(prefs.getInt("hijriAdjust", 0)); private set

    // Reader settings
    var reciterEdition by mutableStateOf(prefs.getString("reciter", "ar.alafasy") ?: "ar.alafasy"); private set
    var translationEdition by mutableStateOf(prefs.getString("translation", "en.sahih") ?: "en.sahih"); private set
    var tafsirName by mutableStateOf(prefs.getString("tafsir", "Tafsir Ibn Kathir (abridged)") ?: ""); private set
    var arabicFontSize by mutableStateOf(prefs.getFloat("arabicFont", 28f)); private set
    var showTransliteration by mutableStateOf(prefs.getBoolean("translit", false)); private set
    var hideVerses by mutableStateOf(prefs.getBoolean("hideVerses", false)); private set
    var lastSurah by mutableIntStateOf(prefs.getInt("lastSurah", 1)); private set
    var lastAyah by mutableIntStateOf(prefs.getInt("lastAyah", 1)); private set

    // Worship counters / trackers (mercy-framed: no streak shame, no leaderboards)
    var istighfarLifetime by mutableIntStateOf(prefs.getInt("istighfar", 0)); private set
    var tasbihCount by mutableIntStateOf(prefs.getInt("tasbih", 0)); private set
    var khatmahDays by mutableIntStateOf(prefs.getInt("khatmahDays", 30)); private set
    var khatmahPage by mutableIntStateOf(prefs.getInt("khatmahPage", 1)); private set
    var ramadanFastDays = mutableStateListOf<Int>().apply {
        addAll(prefs.getStringSet("ramadanFast", emptySet())!!.mapNotNull { it.toIntOrNull() })
    }
    var prayedToday = mutableStateListOf<String>().apply {
        addAll(prefs.getStringSet("prayedToday", emptySet())!!)
    }
    var qadaCounts = mutableStateMapOf<String, Int>().apply {
        listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha").forEach {
            put(it, prefs.getInt("qada_$it", 0))
        }
    }
    var fastingDays by mutableIntStateOf(prefs.getInt("fastingDays", 0)); private set

    // Collections
    val bookmarks = mutableStateListOf<Bookmark>().apply {
        addAll(prefs.getStringSet("bookmarks", emptySet())!!.mapNotNull { Bookmark.decode(it) })
    }
    val wordMarks = mutableStateMapOf<String, WordMark>().apply {
        prefs.getStringSet("wordMarks", emptySet())!!.forEach { entry ->
            val p = entry.split("=")
            if (p.size == 2) runCatching { put(p[0], WordMark.valueOf(p[1])) }
        }
    }
    val mushafPositions = mutableStateMapOf<String, Int>().apply {
        ContentData.mushafEditions.forEach { put(it.id, prefs.getInt("mushaf_${it.id}", 1)) }
    }
    val customAthkar = mutableStateListOf<String>().apply {
        addAll(prefs.getStringSet("customAthkar", emptySet())!!)
    }
    val personalDuas = mutableStateListOf<String>().apply {
        addAll(prefs.getStringSet("personalDuas", emptySet())!!)
    }
    val lovedOnes = mutableStateListOf<String>().apply {
        addAll(prefs.getStringSet("lovedOnes", emptySet())!!)
    }
    val journal = mutableStateListOf<JournalEntry>().apply { addAll(loadJournal()) }
    val legacyLetters = mutableStateListOf<LegacyLetter>().apply { addAll(loadLegacy()) }
    val ledger = mutableStateListOf<LedgerEntry>().apply { addAll(loadLedger()) }
    val playlists = mutableStateListOf<Playlist>().apply { addAll(loadPlaylists()) }
    val featureNotes = mutableStateMapOf<String, String>().apply {
        prefs.getStringSet("featureNotes", emptySet())!!.forEach { entry ->
            val i = entry.indexOf('=')
            if (i > 0) put(entry.substring(0, i), entry.substring(i + 1))
        }
    }
    // Quran Tayiba merge: memorise passages (spaced review), reading
    // log (date -> pages) and recent history, all on-device.
    // Memo encode: surah|from|to|status|nextReviewMillis
    val memoPassages = mutableStateListOf<String>().apply {
        addAll(prefs.getStringSet("memoPassages", emptySet())!!)
    }
    // Reading log encode entries: yyyy-MM-dd=page,page,...
    val readingLog = mutableStateMapOf<String, List<Int>>().apply {
        prefs.getStringSet("readingLog", emptySet())!!.forEach { e ->
            val i = e.indexOf('=')
            if (i > 0) put(e.substring(0, i),
                e.substring(i + 1).split(',').mapNotNull { it.toIntOrNull() })
        }
    }
    // Recent history encode: surah|ayah|page|millis (newest first)
    val recentHistory = mutableStateListOf<String>().apply {
        addAll((prefs.getString("recentHistory", "") ?: "")
            .split(';').filter { it.isNotBlank() })
    }
    var companionName by mutableStateOf(prefs.getString("companion", "Noor") ?: "Noor"); private set
    var fajrAlarmEnabled by mutableStateOf(prefs.getBoolean("fajrAlarm", false)); private set

    // Golden rebuild: one reader (edition + mode preserve exact ayah),
    // due-now azkar length, excused prayers, completion quieting, share privacy.
    // Only licensed/live editions are selectable. A persisted
    // Warsh/Qaloon (or any licence-pending) id from an older build
    // falls back to Hafs — never read Hafs under another riwayah.
    var selectedEditionId by mutableStateOf(
        (prefs.getString("selectedEdition", "hafs-madani")
            ?: "hafs-madani").takeIf { id ->
            ContentData.mushafEditions.any {
                it.id == id && it.productionVisible } }
            ?: "hafs-madani"
    ); private set
    var readerMode by mutableStateOf(prefs.getString("readerMode", "MUSHAF") ?: "MUSHAF")
        private set
    var azkarMinutes by mutableIntStateOf(prefs.getInt("azkarMinutes", 5)); private set
    var hideCountsOnShare by mutableStateOf(prefs.getBoolean("hideCounts", true)); private set
    var azkarDoneKey by mutableStateOf(prefs.getString("azkarDoneKey", "") ?: ""); private set
    var wirdDoneDate by mutableStateOf(prefs.getString("wirdDoneDate", "") ?: ""); private set
    // Golden-flow preferences (appearance/reading/notifications/khatmah/
    // athkar favourites/downloads) as persisted flag + choice maps.
    val goldenFlags = mutableStateMapOf<String, Boolean>().apply {
        prefs.getStringSet("goldenFlags", emptySet())!!.forEach { e ->
            val i = e.indexOf('='); if (i > 0) put(e.substring(0, i), e.substring(i + 1) == "1")
        }
    }
    val goldenChoices = mutableStateMapOf<String, String>().apply {
        prefs.getStringSet("goldenChoices", emptySet())!!.forEach { e ->
            val i = e.indexOf('='); if (i > 0) put(e.substring(0, i), e.substring(i + 1))
        }
    }
    fun flag(key: String, default: Boolean = false): Boolean = goldenFlags[key] ?: default
    fun setFlag(key: String, v: Boolean) {
        goldenFlags[key] = v
        put { putStringSet("goldenFlags", goldenFlags.entries.map { "${it.key}=${if (it.value) 1 else 0}" }.toSet()) }
    }
    fun choice(key: String, default: String = ""): String = goldenChoices[key] ?: default
    fun setChoice(key: String, v: String) {
        goldenChoices[key] = v
        put { putStringSet("goldenChoices", goldenChoices.entries.map { "${it.key}=${it.value}" }.toSet()) }
    }
    /** Forget a choice entirely (e.g. a remembered chrome position
     *  reset to its default); absent and blank read the same. */
    fun removeChoice(key: String) {
        if (goldenChoices.remove(key) != null) {
            put { putStringSet("goldenChoices", goldenChoices.entries.map { "${it.key}=${it.value}" }.toSet()) }
        }
    }

    var excusedToday = mutableStateListOf<String>().apply {
        addAll(prefs.getStringSet("excusedToday", emptySet())!!)
    }

    // ---- mutators (each persists immediately) ----
    // @JvmName("update…") on mutators whose name matches a property:
    // otherwise the JVM signature clashes with the property setter.
    fun setThemePack(id: String) { themePackId = id; put { putString("themePackId", id) } }
    @JvmName("updateDarkMode") fun setDarkMode(v: Boolean) { darkMode = v; put { putBoolean("darkMode", v) } }
    @JvmName("updateSimpleMode") fun setSimpleMode(v: Boolean) { simpleMode = v; put { putBoolean("simpleMode", v) } }
    @JvmName("updateOnboarded") fun setOnboarded(v: Boolean) { onboarded = v; put { putBoolean("onboarded", v) } }
    @JvmName("updateLanguage") fun setLanguage(v: String) { language = v; put { putString("language", v) } }
    fun setLocation(lat: Double, lng: Double, city: String) {
        latitude = lat; longitude = lng; cityName = city
        put { putFloat("lat", lat.toFloat()); putFloat("lng", lng.toFloat()); putString("city", city) }
    }
    fun setMethod(id: Int) { methodId = id; put { putInt("methodId", id) } }
    @JvmName("updateAsrHanafi") fun setAsrHanafi(v: Boolean) { asrHanafi = v; put { putBoolean("asrHanafi", v) } }
    @JvmName("updateHijriAdjust") fun setHijriAdjust(v: Int) { hijriAdjust = v.coerceIn(-2, 2); put { putInt("hijriAdjust", hijriAdjust) } }
    fun setReciter(v: String) { reciterEdition = v; put { putString("reciter", v) } }
    fun setTranslation(v: String) { translationEdition = v; put { putString("translation", v) } }
    fun setTafsir(v: String) { tafsirName = v; put { putString("tafsir", v) } }
    @JvmName("updateArabicFontSize") fun setArabicFontSize(v: Float) { arabicFontSize = v.coerceIn(18f, 44f); put { putFloat("arabicFont", arabicFontSize) } }
    @JvmName("updateShowTransliteration") fun setShowTransliteration(v: Boolean) { showTransliteration = v; put { putBoolean("translit", v) } }
    @JvmName("updateHideVerses") fun setHideVerses(v: Boolean) { hideVerses = v; put { putBoolean("hideVerses", v) } }
    fun setLastRead(surah: Int, ayah: Int) {
        lastSurah = surah; lastAyah = ayah
        put { putInt("lastSurah", surah); putInt("lastAyah", ayah) }
    }
    fun addIstighfar(n: Int = 1) {
        istighfarLifetime += n; put { putInt("istighfar", istighfarLifetime) }
        recordDhikrToday(n)
    }
    /**
     * Daily athkar/dhikr count (yyyy-MM-dd -> count) in the persisted
     * choice map, for descriptive weekly statistics. Recording starts
     * when this ships; earlier days honestly have no daily record
     * (istighfarLifetime remains the lifetime total).
     */
    fun recordDhikrToday(n: Int = 1) {
        if (n <= 0) return
        val cal = java.util.Calendar.getInstance()
        val key = "dhikrLog:%04d-%02d-%02d".format(
            cal.get(java.util.Calendar.YEAR),
            cal.get(java.util.Calendar.MONTH) + 1,
            cal.get(java.util.Calendar.DAY_OF_MONTH))
        setChoice(key, ((choice(key).toIntOrNull() ?: 0) + n).toString())
    }
    /** Counted athkar/dhikr on a yyyy-MM-dd day (0 = none recorded). */
    fun dhikrOn(dayKey: String): Int =
        choice("dhikrLog:$dayKey").toIntOrNull() ?: 0
    fun setTasbih(n: Int) { tasbihCount = n; put { putInt("tasbih", n) } }
    fun setKhatmah(days: Int, page: Int) {
        khatmahDays = days.coerceIn(1, 365); khatmahPage = page.coerceIn(1, 604)
        put { putInt("khatmahDays", khatmahDays); putInt("khatmahPage", khatmahPage) }
    }
    fun toggleRamadanFast(day: Int) {
        if (ramadanFastDays.contains(day)) ramadanFastDays.remove(day) else ramadanFastDays.add(day)
        put { putStringSet("ramadanFast", ramadanFastDays.map { it.toString() }.toSet()) }
    }
    fun togglePrayed(name: String) {
        if (prayedToday.contains(name)) prayedToday.remove(name) else prayedToday.add(name)
        put { putStringSet("prayedToday", prayedToday.toSet()) }
    }
    fun addQada(name: String, delta: Int) {
        val v = ((qadaCounts[name] ?: 0) + delta).coerceAtLeast(0)
        qadaCounts[name] = v; put { putInt("qada_$name", v) }
    }
    fun addFastingDay(delta: Int) {
        fastingDays = (fastingDays + delta).coerceAtLeast(0); put { putInt("fastingDays", fastingDays) }
    }
    fun toggleBookmark(b: Bookmark) {
        val existing = bookmarks.firstOrNull { it.surah == b.surah && it.ayah == b.ayah }
        if (existing != null) bookmarks.remove(existing) else bookmarks.add(b)
        put { putStringSet("bookmarks", bookmarks.map { it.encode() }.toSet()) }
    }
    fun isBookmarked(surah: Int, ayah: Int) = bookmarks.any { it.surah == surah && it.ayah == ayah }
    fun cycleWordMark(key: String) {
        val next = when (wordMarks[key] ?: WordMark.NONE) {
            WordMark.NONE -> WordMark.MASTERED
            WordMark.MASTERED -> WordMark.NEEDS_WORK
            WordMark.NEEDS_WORK -> WordMark.NONE
        }
        if (next == WordMark.NONE) wordMarks.remove(key) else wordMarks[key] = next
        put { putStringSet("wordMarks", wordMarks.entries.map { "${it.key}=${it.value.name}" }.toSet()) }
    }
    fun setMushafPosition(editionId: String, page: Int) {
        val p = page.coerceIn(1, 604); mushafPositions[editionId] = p
        put { putInt("mushaf_$editionId", p) }
    }

    /**
     * Persisted Mushaf page cache (AlQuran Cloud page JSON, verbatim
     * text): instant reopen and offline reading of visited/preloaded
     * pages. Keyed by Madani page; refreshed from the network on open.
     */
    fun cachedMushafPageJson(page: Int): String? =
        prefs.getString("mushafPage_${page.coerceIn(1, 604)}", null)

    fun cacheMushafPageJson(page: Int, json: String) {
        put { putString("mushafPage_${page.coerceIn(1, 604)}", json) }
    }
    fun addCustomAthkar(text: String) {
        if (text.isBlank()) return; customAthkar.add(text.trim())
        put { putStringSet("customAthkar", customAthkar.toSet()) }
    }
    fun addPersonalDua(text: String) {
        if (text.isBlank()) return; personalDuas.add(text.trim())
        put { putStringSet("personalDuas", personalDuas.toSet()) }
    }
    fun addLovedOne(name: String) {
        if (name.isBlank()) return; lovedOnes.add(name.trim())
        put { putStringSet("lovedOnes", lovedOnes.toSet()) }
    }
    fun addJournal(title: String, body: String) {
        journal.add(0, JournalEntry(System.currentTimeMillis(), title, body)); saveJournal()
    }
    fun addLegacy(letter: LegacyLetter) { legacyLetters.add(0, letter); saveLegacy() }
    fun addLedger(entry: LedgerEntry) { ledger.add(0, entry); saveLedger() }
    fun addPlaylist(name: String, reference: String) {
        val existing = playlists.firstOrNull { it.name == name }
        if (existing == null) playlists.add(Playlist(name, listOf(reference)))
        else {
            val i = playlists.indexOf(existing)
            playlists[i] = existing.copy(references = existing.references + reference)
        }
        savePlaylists()
    }
    fun setFeatureNote(featureId: String, note: String) {
        if (note.isBlank()) featureNotes.remove(featureId) else featureNotes[featureId] = note
        put { putStringSet("featureNotes", featureNotes.entries.map { "${it.key}=${it.value}" }.toSet()) }
    }
    fun setCompanion(name: String) { companionName = name; put { putString("companion", name) } }
    fun setSelectedEdition(id: String) {
        // Non-selectable until licensed (Warsh/Qaloon/prints):
        // ignore rather than substitute Hafs artwork/text.
        if (ContentData.mushafEditions.none {
                it.id == id && it.productionVisible }) return
        selectedEditionId = id; put { putString("selectedEdition", id) }
    }
    @JvmName("updateReaderMode") fun setReaderMode(name: String) { readerMode = name; put { putString("readerMode", name) } }
    @JvmName("updateAzkarMinutes") fun setAzkarMinutes(v: Int) {
        azkarMinutes = if (v in listOf(2, 5, 10)) v else 5
        put { putInt("azkarMinutes", azkarMinutes) }
    }
    @JvmName("updateHideCountsOnShare") fun setHideCountsOnShare(v: Boolean) {
        hideCountsOnShare = v; put { putBoolean("hideCounts", v) }
    }
    fun setAzkarDone(key: String) {
        azkarDoneKey = key; put { putString("azkarDoneKey", key) }
        // Per-set completion flag (key = yyyy-MM-dd-<set>) so morning
        // AND evening can both show complete on Dashboard/Tools; the
        // single azkarDoneKey above stays for existing readers.
        setFlag("azkarDone:$key", true)
    }
    fun setWirdDone(date: String) { wirdDoneDate = date; put { putString("wirdDoneDate", date) } }
    fun markPrayed(name: String) {
        if (!prayedToday.contains(name)) {
            prayedToday.add(name); put { putStringSet("prayedToday", prayedToday.toSet()) }
        }
        if (excusedToday.contains(name)) {
            excusedToday.remove(name); put { putStringSet("excusedToday", excusedToday.toSet()) }
        }
    }
    fun toggleExcused(name: String) {
        if (excusedToday.contains(name)) excusedToday.remove(name) else excusedToday.add(name)
        put { putStringSet("excusedToday", excusedToday.toSet()) }
    }
    fun setFajrAlarm(v: Boolean) { fajrAlarmEnabled = v; put { putBoolean("fajrAlarm", v) } }

    // ---- JSON list persistence ----
    /** Corrupt JSON is never silently wiped: the raw blob is kept
     *  under "<key>.corrupt-backup" before any later save can
     *  overwrite it, so user data stays recoverable. */
    private fun backupCorrupt(key: String) {
        val raw = prefs.getString(key, null) ?: return
        if (prefs.getString("$key.corrupt-backup", null) != raw) {
            put { putString("$key.corrupt-backup", raw) }
        }
    }
    private fun <T> loadJsonList(key: String, parse: (JSONArray) -> List<T>): List<T> =
        runCatching { parse(JSONArray(prefs.getString(key, "[]"))) }
            .getOrElse { backupCorrupt(key); emptyList() }
    private fun loadJournal(): List<JournalEntry> =
        loadJsonList("journal") { arr ->
        List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            JournalEntry(o.optLong("d"), o.optString("t"), o.optString("b"))
        }
    }

    private fun saveJournal() {
        val arr = JSONArray()
        journal.forEach { arr.put(JSONObject().put("d", it.dateMillis).put("t", it.title).put("b", it.body)) }
        put { putString("journal", arr.toString()) }
    }

    private fun loadLegacy(): List<LegacyLetter> =
        loadJsonList("legacy") { arr ->
        List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            LegacyLetter(o.optString("r"), o.optString("t"), o.optString("b"), o.optBoolean("s", true))
        }
    }

    private fun saveLegacy() {
        val arr = JSONArray()
        legacyLetters.forEach {
            arr.put(JSONObject().put("r", it.recipient).put("t", it.title).put("b", it.body).put("s", it.sealed))
        }
        put { putString("legacy", arr.toString()) }
    }

    private fun loadLedger(): List<LedgerEntry> =
        loadJsonList("ledger") { arr ->
        List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            LedgerEntry(o.optLong("d"), o.optString("c"), o.optDouble("a"),
                o.optString("cur", "AED"), o.optString("n"))
        }
    }

    private fun saveLedger() {
        val arr = JSONArray()
        ledger.forEach {
            arr.put(JSONObject().put("d", it.dateMillis).put("c", it.cause).put("a", it.amount)
                .put("cur", it.currency).put("n", it.note))
        }
        put { putString("ledger", arr.toString()) }
    }

    private fun loadPlaylists(): List<Playlist> =
        loadJsonList("playlists") { arr ->
        List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            val refs = o.optJSONArray("refs") ?: JSONArray()
            Playlist(o.optString("name"), List(refs.length()) { refs.optString(it) },
                o.optInt("repeat", 1), o.optDouble("speed", 1.0))
        }
    }

    private fun savePlaylists() {
        val arr = JSONArray()
        playlists.forEach { p ->
            val refs = JSONArray(); p.references.forEach { refs.put(it) }
            arr.put(JSONObject().put("name", p.name).put("refs", refs)
                .put("repeat", p.repeatCount).put("speed", p.speed))
        }
        put { putString("playlists", arr.toString()) }
    }

    fun saveMemoPassages() {
        put { putStringSet("memoPassages", memoPassages.toSet()) }
    }
    fun addMemoPassage(surah: Int, from: Int, to: Int) {
        val entry = "$surah|$from|$to|learning|0"
        if (memoPassages.none { it.startsWith("$surah|$from|$to|") }) {
            memoPassages.add(entry); saveMemoPassages()
        }
    }
    fun removeMemoPassage(entry: String) {
        memoPassages.remove(entry); saveMemoPassages()
    }
    /** Tayiba spaced review (REVIEW_DAYS 1/3/14): remembered keeps
     *  or advances status, a slip drops back to learning/daily. */
    fun reviewMemoPassage(entry: String, remembered: Boolean) {
        val p = entry.split('|'); if (p.size < 5) return
        val idx = memoPassages.indexOf(entry); if (idx < 0) return
        val dayMs = 86_400_000L
        val started = (p[4].toLongOrNull() ?: 0L) > 0L
        val (status, days) = if (!remembered) {
            "learning" to 1L
        } else when {
            p[3] == "learning" && started -> "revising" to 3L
            p[3] == "revising" -> "memorised" to 14L
            p[3] == "memorised" -> "memorised" to 14L
            else -> "learning" to 1L
        }
        memoPassages[idx] = "${p[0]}|${p[1]}|${p[2]}|$status|" +
            (System.currentTimeMillis() + days * dayMs)
        saveMemoPassages()
    }
    /** Log a settled Mushaf page for today (Tayiba progress). */
    fun logReadingPage(page: Int, surah: Int = 0, ayah: Int = 0) {
        val cal = java.util.Calendar.getInstance()
        val key = "%04d-%02d-%02d".format(
            cal.get(java.util.Calendar.YEAR),
            cal.get(java.util.Calendar.MONTH) + 1,
            cal.get(java.util.Calendar.DAY_OF_MONTH))
        val pages = readingLog[key] ?: emptyList()
        if (page !in pages) {
            readingLog[key] = pages + page
            // Keep ~400 days, as Tayiba does.
            val keys = readingLog.keys.sorted()
            if (keys.size > 400) keys.take(keys.size - 400)
                .forEach { readingLog.remove(it) }
            put {
                putStringSet("readingLog", readingLog.entries
                    .map { "${it.key}=${it.value.joinToString(",")}" }.toSet())
            }
        }
        if (surah > 0) {
            val item = "$surah|$ayah|$page|${System.currentTimeMillis()}"
            val recent = recentHistory.firstOrNull()?.split('|')
            val sameSurahRecent = recent != null && recent.size >= 4 &&
                recent[0].toIntOrNull() == surah &&
                System.currentTimeMillis() - (recent[3].toLongOrNull() ?: 0L) < 1_800_000L
            if (sameSurahRecent) recentHistory[0] = item
            else {
                recentHistory.removeAll {
                    it.startsWith("$surah|$ayah|")
                }
                recentHistory.add(0, item)
            }
            while (recentHistory.size > 20) {
                recentHistory.removeAt(recentHistory.lastIndex)
            }
            put { putString("recentHistory", recentHistory.joinToString(";")) }
        }
    }

    private inline fun put(block: SharedPreferences.Editor.() -> Unit) {
        prefs.edit().apply(block).apply()
    }
}
