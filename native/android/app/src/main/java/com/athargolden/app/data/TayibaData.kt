package com.athargolden.app.data

/**
 * Quran Tayiba content merged into the Golden flow (2026-12-15):
 * 25 themes (+ System), the full 99 Names, 33 duas from the Quran
 * (reference only — text/translation are fetched live, never
 * fabricated), Qaida lessons and Hijri key dates. Ported from the
 * Tayiba export (src/data/themes.json, names.json, duas.json,
 * src/lib/qaida.ts, src/lib/hijri.ts); original lesson text.
 */
data class TayibaTheme(
    val id: String, val label: String, val dark: Boolean,
    val bg: Long, val text: Long, val accent: Long, val border: Long
)

data class TayibaName(val n: Int, val arabic: String, val translit: String, val meaning: String)

data class TayibaDua(val topic: String, val title: String, val ref: String) {
    val surah: Int get() = ref.substringBefore(':').toIntOrNull() ?: 1
    val ayah: Int get() = ref.substringAfter(':').substringBefore('-').toIntOrNull() ?: 1
}

data class QaidaLetter(val arabic: String, val name: String, val translit: String, val tip: String)
data class QaidaTile(val arabic: String, val caption: String = "")
data class QaidaLesson(val title: String, val intro: String, val tiles: List<QaidaTile>, val columns: Int = 3)

object TayibaData {
    /** Tayiba themes; "system" is offered alongside in the UI (26 choices). */
    val themes: List<TayibaTheme> = listOf(
        TayibaTheme("light", "Light", false, 0xFFFBF9F2, 0xFF100F1A, 0xFF4240B0, 0xFFE3E3EF),
        TayibaTheme("mint", "Mint paper", false, 0xFFF4F5EA, 0xFF0F1612, 0xFF1F6B3F, 0xFFC4D9BF),
        TayibaTheme("cream", "Cream", false, 0xFFFAF6E9, 0xFF18160F, 0xFF2C6A4A, 0xFFE1D5B2),
        TayibaTheme("desert", "Desert", false, 0xFFF9F3E6, 0xFF19140F, 0xFF8A3F12, 0xFFDCC7A6),
        TayibaTheme("sage", "Sage", false, 0xFFF5F4EA, 0xFF121511, 0xFF3F6236, 0xFFCCD6C2),
        TayibaTheme("sky", "Sky", false, 0xFFF5F5F2, 0xFF0D141C, 0xFF1D5FAE, 0xFFC3D6EE),
        TayibaTheme("peach", "Peach", false, 0xFFFBF5EB, 0xFF1A120E, 0xFFA33D1C, 0xFFECCCB6),
        TayibaTheme("pearl", "Pearl", false, 0xFFF7F4EE, 0xFF121214, 0xFF3B4A8C, 0xFFD2D2D8),
        TayibaTheme("sepia", "Sepia", false, 0xFFF7F0E1, 0xFF181510, 0xFF3D3BA6, 0xFFDCCFAE),
        TayibaTheme("rose", "Rose", false, 0xFFFBF4EE, 0xFF1A1014, 0xFF9A2A52, 0xFFEFD0DA),
        TayibaTheme("ocean", "Ocean", false, 0xFFF6F6F0, 0xFF0D151C, 0xFF0F5C8C, 0xFFCBDCEA),
        TayibaTheme("lavender", "Lavender", false, 0xFFF8F5F2, 0xFF14111C, 0xFF5B3FB3, 0xFFDCD2F3),
        TayibaTheme("contrast-light", "High contrast", false, 0xFFFFFFFF, 0xFF000000, 0xFF0000C8, 0xFF000000),
        TayibaTheme("dark", "Dark", true, 0xFF12112A, 0xFFF3F2FC, 0xFFA9A7FF, 0xFF34335F),
        TayibaTheme("emerald", "Emerald", true, 0xFF0E1F17, 0xFFF0F8F3, 0xFF7FD6A5, 0xFF2A4C3A),
        TayibaTheme("teal", "Teal", true, 0xFF0C1C1F, 0xFFEFF8F9, 0xFF6FD3DF, 0xFF27474D),
        TayibaTheme("night", "Night (warm)", true, 0xFF161412, 0xFFF6F1E8, 0xFFE8B86B, 0xFF3A342C),
        TayibaTheme("forest", "Forest", true, 0xFF101A12, 0xFFF1F7F1, 0xFF9AD48A, 0xFF2F4433),
        TayibaTheme("plum", "Plum", true, 0xFF1A1220, 0xFFF7F1F9, 0xFFE0A3F0, 0xFF423148),
        TayibaTheme("navy", "Navy & gold", true, 0xFF0D1526, 0xFFF1F4FA, 0xFFF2C46D, 0xFF2A3A58),
        TayibaTheme("coffee", "Coffee", true, 0xFF1C1612, 0xFFF7F2EC, 0xFFE3A86B, 0xFF45382D),
        TayibaTheme("midnight", "Midnight", true, 0xFF0B1626, 0xFFF0F5FB, 0xFF7CC4FF, 0xFF253A55),
        TayibaTheme("slate", "Slate", true, 0xFF1B1D21, 0xFFF3F4F6, 0xFF9FB4FF, 0xFF3B3F46),
        TayibaTheme("black", "Black (OLED)", true, 0xFF000000, 0xFFF3F3F3, 0xFFB4B2FF, 0xFF2A2A2A),
        TayibaTheme("contrast-dark", "High contrast dark", true, 0xFF000000, 0xFFFFFFFF, 0xFFFFE14D, 0xFFFFFFFF),
    )

    fun theme(id: String): TayibaTheme? = themes.firstOrNull { it.id == id }

    val names: List<TayibaName> = listOf(
        TayibaName(1, "الرَّحْمَنُ", "Ar Rahmaan", "The Beneficent"),
        TayibaName(2, "الرَّحِيمُ", "Ar Raheem", "The Merciful"),
        TayibaName(3, "الْمَلِكُ", "Al Malik", "The King / Eternal Lord"),
        TayibaName(4, "الْقُدُّوسُ", "Al Quddus", "The Purest"),
        TayibaName(5, "السَّلاَمُ", "As Salaam", "The Source of Peace"),
        TayibaName(6, "الْمُؤْمِنُ", "Al Mu'min", "The inspirer of faith"),
        TayibaName(7, "الْمُهَيْمِنُ", "Al Muhaymin", "The Guardian"),
        TayibaName(8, "الْعَزِيزُ", "Al Azeez", "The Precious / The Most Mighty"),
        TayibaName(9, "الْجَبَّارُ", "Al Jabbaar", "The Compeller"),
        TayibaName(10, "الْمُتَكَبِّرُ", "Al Mutakabbir", "The Greatest"),
        TayibaName(11, "الْخَالِقُ", "Al Khaaliq", "The Creator"),
        TayibaName(12, "الْبَارِئُ", "Al Baari", "The Maker of Order"),
        TayibaName(13, "الْمُصَوِّرُ", "Al Musawwir", "The Shaper of Beauty"),
        TayibaName(14, "الْغَفَّارُ", "Al Ghaffaar", "The Forgiving"),
        TayibaName(15, "الْقَهَّارُ", "Al Qahhaar", "The Subduer"),
        TayibaName(16, "الْوَهَّابُ", "Al Wahhaab", "The Giver of All"),
        TayibaName(17, "الرَّزَّاقُ", "Ar Razzaaq", "The Sustainer"),
        TayibaName(18, "الْفَتَّاحُ", "Al Fattaah", "The Opener"),
        TayibaName(19, "اَلْعَلِيْمُ", "Al 'Aleem", "The Knower of all"),
        TayibaName(20, "الْقَابِضُ", "Al Qaabid", "The Constrictor"),
        TayibaName(21, "الْبَاسِطُ", "Al Baasit", "The Reliever"),
        TayibaName(22, "الْخَافِضُ", "Al Khaafid", "The Abaser"),
        TayibaName(23, "الرَّافِعُ", "Ar Raafi'", "The Exalter"),
        TayibaName(24, "الْمُعِزُّ", "Al Mu'iz", "The Bestower of Honour"),
        TayibaName(25, "المُذِلُّ", "Al Mudhil", "The Humiliator"),
        TayibaName(26, "السَّمِيعُ", "As Samee'", "The Hearer of all"),
        TayibaName(27, "الْبَصِيرُ", "Al Baseer", "The Seer of all"),
        TayibaName(28, "الْحَكَمُ", "Al Hakam", "The Judge"),
        TayibaName(29, "الْعَدْلُ", "Al 'Adl", "The Just"),
        TayibaName(30, "اللَّطِيفُ", "Al Lateef", "The Subtle One"),
        TayibaName(31, "الْخَبِيرُ", "Al Khabeer", "The All Aware"),
        TayibaName(32, "الْحَلِيمُ", "Al Haleem", "The Forebearing"),
        TayibaName(33, "الْعَظِيمُ", "Al 'Azeem", "The Maginificent"),
        TayibaName(34, "الْغَفُورُ", "Al Ghafoor", "The Great Forgiver"),
        TayibaName(35, "الشَّكُورُ", "Ash Shakoor", "The Rewarder of Thankfulness"),
        TayibaName(36, "الْعَلِيُّ", "Al 'Aliyy", "The Highest"),
        TayibaName(37, "الْكَبِيرُ", "Al Kabeer", "The Greatest"),
        TayibaName(38, "الْحَفِيظُ", "Al Hafeez", "The Preserver"),
        TayibaName(39, "المُقيِت", "Al Muqeet", "The Nourisher"),
        TayibaName(40, "الْحسِيبُ", "Al Haseeb", "The Reckoner"),
        TayibaName(41, "الْجَلِيلُ", "Al Jaleel", "The Majestic"),
        TayibaName(42, "الْكَرِيمُ", "Al Kareem", "The Generous"),
        TayibaName(43, "الرَّقِيبُ", "Ar Raqeeb", "The Watchful One"),
        TayibaName(44, "الْمُجِيبُ", "Al Mujeeb ", "The Responder to Prayer"),
        TayibaName(45, "الْوَاسِعُ", "Al Waasi'", "The All Comprehending"),
        TayibaName(46, "الْحَكِيمُ", "Al Hakeem", "The Perfectly Wise"),
        TayibaName(47, "الْوَدُودُ", "Al Wudood", "The Loving One"),
        TayibaName(48, "الْمَجِيدُ", "Al Majeed", "The Most Glorious One"),
        TayibaName(49, "الْبَاعِثُ", "Al Baa'ith", "The Resurrector"),
        TayibaName(50, "الشَّهِيدُ", "Ash Shaheed", "The Witness"),
        TayibaName(51, "الْحَقُّ", "Al Haqq", "The Truth"),
        TayibaName(52, "الْوَكِيلُ", "Al Wakeel", "The Trustee"),
        TayibaName(53, "الْقَوِيُّ", "Al Qawiyy", "The Possessor of all strength"),
        TayibaName(54, "الْمَتِينُ", "Al Mateen", "The Forceful"),
        TayibaName(55, "الْوَلِيُّ", "Al Waliyy", "The Protector"),
        TayibaName(56, "الْحَمِيدُ", "Al Hameed", "The Praised"),
        TayibaName(57, "الْمُحْصِي", "Al Muhsi", "The Appraiser"),
        TayibaName(58, "الْمُبْدِئُ", "Al Mubdi", "The Originator"),
        TayibaName(59, "الْمُعِيدُ", "Al Mu'eed", "The Restorer"),
        TayibaName(60, "الْمُحْيِي", "Al Muhiy", "The Giver of life"),
        TayibaName(61, "اَلْمُمِيتُ", "Al Mumeet", "The Taker of life"),
        TayibaName(62, "الْحَيُّ", "Al Haiyy", "The Ever Living"),
        TayibaName(63, "الْقَيُّومُ", "Al Qayyoom", "The Self Existing"),
        TayibaName(64, "الْوَاجِدُ", "Al Waajid", "The Finder"),
        TayibaName(65, "الْمَاجِدُ", "Al Maajid", "The Glorious"),
        TayibaName(66, "الْواحِدُ", "Al Waahid", "The Only One"),
        TayibaName(67, "اَلاَحَدُ", "Al Ahad", "The One"),
        TayibaName(68, "الصَّمَدُ", "As Samad", "The Supreme Provider"),
        TayibaName(69, "الْقَادِرُ", "Al Qaadir", "The Powerful"),
        TayibaName(70, "الْمُقْتَدِرُ", "Al Muqtadir", "The Creator of all power"),
        TayibaName(71, "الْمُقَدِّمُ", "Al Muqaddim", "The Expediter"),
        TayibaName(72, "الْمُؤَخِّرُ", "Al Mu’akhir", "The Delayer"),
        TayibaName(73, "الأوَّلُ", "Al Awwal", "The First"),
        TayibaName(74, "الآخِرُ", "Al Aakhir", "The Last"),
        TayibaName(75, "الظَّاهِرُ", "Az Zaahir", "The Manifest"),
        TayibaName(76, "الْبَاطِنُ", "Al Baatin", "The Hidden"),
        TayibaName(77, "الْوَالِي", "Al Waali", "The Governor"),
        TayibaName(78, "الْمُتَعَالِي", "Al Muta’ali", "The Supreme One"),
        TayibaName(79, "الْبَرُّ", "Al Barr", "The Doer of Good"),
        TayibaName(80, "التَّوَابُ", "At Tawwaab", "The Guide to Repentence"),
        TayibaName(81, "الْمُنْتَقِمُ", "Al Muntaqim", "The Avenger"),
        TayibaName(82, "العَفُوُّ", "Al Afuww", "The Forgiver"),
        TayibaName(83, "الرَّؤُوفُ", "Ar Ra’oof", "The Clement"),
        TayibaName(84, "مَالِكُ الْمُلْكِ", "Maalik Ul Mulk", "The Owner / Soverign of All"),
        TayibaName(85, "ذُوالْجَلاَلِ وَالإكْرَامِ", "Dhu Al Jalaali Wa Al Ikraam", "Possessor of Majesty and Bounty"),
        TayibaName(86, "الْمُقْسِطُ", "Al Muqsit", "The Equitable One"),
        TayibaName(87, "الْجَامِعُ", "Al Jaami'", "The Gatherer"),
        TayibaName(88, "الْغَنِيُّ", "Al Ghaniyy", "The Rich One"),
        TayibaName(89, "الْمُغْنِي", "Al Mughi", "The Enricher"),
        TayibaName(90, "اَلْمَانِعُ", "Al Maani'", "The Preventer of harm"),
        TayibaName(91, "الضَّارَّ", "Ad Daaarr", "The Creator of the harmful"),
        TayibaName(92, "النَّافِعُ", "An Naafi’", "The Bestower of Benefits"),
        TayibaName(93, "النُّورُ", "An Noor", "The Light"),
        TayibaName(94, "الْهَادِي", "Al Haadi", "The Guider"),
        TayibaName(95, "الْبَدِيعُ", "Al Badi'", "The Originator"),
        TayibaName(96, "اَلْبَاقِي", "Al Baaqi", "The Everlasting One"),
        TayibaName(97, "الْوَارِثُ", "Al Waarith", "The Inhertior"),
        TayibaName(98, "الرَّشِيدُ", "Ar Rasheed", "The Most Righteous Guide"),
        TayibaName(99, "الصَّبُورُ", "As Saboor", "The Patient One"),
    )

    val duas: List<TayibaDua> = listOf(
        TayibaDua("Forgiveness", "After a wrong, as Adam prayed", "7:23"),
        TayibaDua("Forgiveness", "Forgive us and our believing brothers", "59:10"),
        TayibaDua("Forgiveness", "Perfect our light and forgive us", "66:8"),
        TayibaDua("Forgiveness", "I wronged myself, forgive me", "28:16"),
        TayibaDua("Forgiveness", "Forgive and have mercy", "23:118"),
        TayibaDua("Forgiveness", "Forgive our sins and our excesses", "3:147"),
        TayibaDua("This life and the next", "Good in this world and the next", "2:201"),
        TayibaDua("This life and the next", "Accept from us", "2:127"),
        TayibaDua("This life and the next", "Make us submit to You", "2:128"),
        TayibaDua("This life and the next", "Do not burden us beyond our strength", "2:286"),
        TayibaDua("This life and the next", "Protect us from the Fire", "3:191"),
        TayibaDua("This life and the next", "We have heard a caller to faith", "3:193-194"),
        TayibaDua("This life and the next", "Keep us away from the punishment of Hell", "25:65"),
        TayibaDua("Guidance and knowledge", "Do not let our hearts swerve", "3:8"),
        TayibaDua("Guidance and knowledge", "Increase me in knowledge", "20:114"),
        TayibaDua("Guidance and knowledge", "Open my chest, ease my task", "20:25-28"),
        TayibaDua("Guidance and knowledge", "Grant us mercy and right guidance", "18:10"),
        TayibaDua("Guidance and knowledge", "A truthful entrance and exit", "17:80"),
        TayibaDua("Guidance and knowledge", "Make me grateful for Your favour", "27:19"),
        TayibaDua("Family", "Mercy on my parents", "17:24"),
        TayibaDua("Family", "Comfort in our spouses and children", "25:74"),
        TayibaDua("Family", "Make me and my children keep the prayer", "14:40-41"),
        TayibaDua("Family", "Grant me righteous offspring", "37:100"),
        TayibaDua("Family", "Good offspring, as Zakariyya asked", "3:38"),
        TayibaDua("Family", "Gratitude for my parents, goodness in my children", "46:15"),
        TayibaDua("Family", "Forgive me, my parents and the believers", "71:28"),
        TayibaDua("Hardship and ease", "In distress, as Yunus prayed", "21:87"),
        TayibaDua("Hardship and ease", "In illness, as Ayyub prayed", "21:83"),
        TayibaDua("Hardship and ease", "I am in need of any good You send", "28:24"),
        TayibaDua("Hardship and ease", "Pour patience upon us", "7:126"),
        TayibaDua("Hardship and ease", "Patience and firm footing", "2:250"),
        TayibaDua("Hardship and ease", "Refuge from the whispers of devils", "23:97-98"),
        TayibaDua("Hardship and ease", "In You we trust", "60:4"),
    )
    val duaTopics: List<String> get() = duas.map { it.topic }.distinct()

    val hijriMonths = listOf(
        "Muharram", "Safar", "Rabi\u02bf al-Awwal", "Rabi\u02bf al-Thani",
        "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha\u02bfban",
        "Ramadan", "Shawwal", "Dhu al-Qa\u02bfdah", "Dhu al-Hijjah"
    )

    /** month (1-12), day, name, note — Tayiba src/lib/hijri.ts EVENTS. */
    val hijriEvents: List<List<String>> = listOf(
        listOf("1", "1", "Islamic New Year", ""),
        listOf("1", "10", "Day of \u02bfAshura", ""),
        listOf("9", "1", "Ramadan begins", ""),
        listOf("9", "21", "Last ten nights of Ramadan begin",
            "Laylat al-Qadr is sought in the odd nights"),
        listOf("10", "1", "Eid al-Fitr", ""),
        listOf("12", "8", "Hajj begins", ""),
        listOf("12", "9", "Day of \u02bfArafah", ""),
        listOf("12", "10", "Eid al-Adha", "")
    )

    val qaidaLetters: List<QaidaLetter> = listOf(
        QaidaLetter("ا", "Alif", "a", "Carries a vowel or lengthens one."),
        QaidaLetter("ب", "Ba", "b", "As in bat."),
        QaidaLetter("ت", "Ta", "t", "Soft t, tongue behind the top teeth."),
        QaidaLetter("ث", "Tha", "th", "As in think."),
        QaidaLetter("ج", "Jim", "j", "As in jam."),
        QaidaLetter("ح", "Ha", "ḥ", "A breathy h from the middle of the throat."),
        QaidaLetter("خ", "Kha", "kh", "Like clearing the throat, as in Scottish loch."),
        QaidaLetter("د", "Dal", "d", "Soft d, tongue behind the top teeth."),
        QaidaLetter("ذ", "Dhal", "dh", "As in this."),
        QaidaLetter("ر", "Ra", "r", "A rolled r."),
        QaidaLetter("ز", "Zay", "z", "As in zoo."),
        QaidaLetter("س", "Sin", "s", "As in sun."),
        QaidaLetter("ش", "Shin", "sh", "As in shoe."),
        QaidaLetter("ص", "Sad", "ṣ", "A heavy s, mouth full and rounded."),
        QaidaLetter("ض", "Dad", "ḍ", "A heavy d from the sides of the tongue."),
        QaidaLetter("ط", "Taa", "ṭ", "A heavy t."),
        QaidaLetter("ظ", "Dhaa", "ẓ", "A heavy th as in this."),
        QaidaLetter("ع", "Ayn", "ʿ", "Squeezed from the middle of the throat."),
        QaidaLetter("غ", "Ghayn", "gh", "Like a gargle, close to a French r."),
        QaidaLetter("ف", "Fa", "f", "As in fan."),
        QaidaLetter("ق", "Qaf", "q", "A deep k from the back of the throat."),
        QaidaLetter("ك", "Kaf", "k", "As in kite."),
        QaidaLetter("ل", "Lam", "l", "As in leaf."),
        QaidaLetter("م", "Mim", "m", "As in moon."),
        QaidaLetter("ن", "Nun", "n", "As in noon."),
        QaidaLetter("ه", "Ha", "h", "A light h, as in hat."),
        QaidaLetter("و", "Waw", "w", "As in wet; also lengthens u."),
        QaidaLetter("ي", "Ya", "y", "As in yes; also lengthens i."),
    )

    // Qaida lessons (Tayiba src/lib/qaida.ts LESSONS, tiles generated
    // the same way: shapes with ZWJ, vowel/tanween/sukun/shadda drills).
    private const val ZWJ = "\u200D"
    private val nonJoiningLeft = setOf("ا", "د", "ذ", "ر", "ز", "و")
    private fun forms(l: String): List<String> {
        val joins = l !in nonJoiningLeft
        return listOf(
            ZWJ + l,
            if (joins) ZWJ + l + ZWJ else ZWJ + l,
            if (joins) l + ZWJ else l,
            l
        )
    }

    val qaidaLessons: List<QaidaLesson> by lazy {
        val sample = listOf("ب", "ت", "س", "م", "ن", "ل", "ك", "ق", "ر", "ج", "ف", "د")
        val f = "\u064E"; val k = "\u0650"; val d = "\u064F"
        val ft = "\u064B"; val kt = "\u064D"; val dt = "\u064C"
        val suk = "\u0652"; val sh = "\u0651"
        listOf(
            QaidaLesson(
                "The letters",
                "Arabic has 28 letters, read from right to left. Learn each shape and its sound.",
                qaidaLetters.map { QaidaTile(it.arabic, "${it.name} \u00B7 ${it.translit}") }, 4
            ),
            QaidaLesson(
                "Letter shapes",
                "Most letters change shape depending on where they sit in a word: alone, at the start, in the middle or at the end.",
                qaidaLetters.drop(1).take(12).flatMap { letter ->
                    val fo = forms(letter.arabic)
                    listOf(
                        QaidaTile(fo[0], "end"), QaidaTile(fo[1], "middle"),
                        QaidaTile(fo[2], "start"), QaidaTile(fo[3], letter.name)
                    )
                }, 4
            ),
            QaidaLesson(
                "Joined letters",
                "Letters join to make words. Read each pair and three-letter group slowly, right to left.",
                listOf("بت", "تب", "لم", "من", "قل", "كن", "سلم", "علم", "قلم", "ملك", "خلق", "كتب")
                    .map { QaidaTile(it) }, 3
            ),
            QaidaLesson(
                "Fatha, kasra, damma",
                "Short vowels sit above or below a letter. Fatha says a, kasra says i, damma says u.",
                sample.flatMap {
                    listOf(QaidaTile(it + f, "a"), QaidaTile(it + k, "i"), QaidaTile(it + d, "u"))
                }, 3
            ),
            QaidaLesson(
                "Tanween",
                "A doubled vowel adds an n sound at the end: an, in, un.",
                sample.flatMap {
                    listOf(
                        QaidaTile(it + ft + "ا", "an"), QaidaTile(it + kt, "in"),
                        QaidaTile(it + dt, "un")
                    )
                }, 3
            ),
            QaidaLesson(
                "Sukun",
                "A small circle means the letter has no vowel. It closes the sound before it.",
                listOf(
                    "ب" to "ل", "م" to "ن", "ق" to "د", "ك" to "م", "س" to "ب",
                    "ع" to "ن", "ل" to "م", "ق" to "ل", "ف" to "ي"
                ).map { (a, b) -> QaidaTile(a + f + b + suk) }, 3
            ),
            QaidaLesson(
                "Shadda",
                "The shadda (like a small w) doubles a letter: hold it, then release it with its vowel.",
                listOf(
                    "ر" to "ب", "ث" to "م", "ح" to "ق", "ع" to "ل", "ك" to "ل",
                    "م" to "د", "س" to "ر", "ظ" to "ن", "ل" to "ه"
                ).map { (a, b) -> QaidaTile(a + f + b + sh + f) }, 3
            ),
            QaidaLesson(
                "Long vowels",
                "Alif, waw and ya stretch a vowel to two counts: aa, uu, ii.",
                sample.take(9).flatMap {
                    listOf(
                        QaidaTile(it + f + "ا", "aa"), QaidaTile(it + k + "ي", "ii"),
                        QaidaTile(it + d + "و", "uu")
                    )
                }, 3
            ),
            QaidaLesson(
                "Reading from the Quran",
                "Put it together with the words of Al-Fatiha. Read each word, then the whole verse.",
                listOf(
                    "بِسْمِ", "ٱللَّهِ", "ٱلرَّحْمَٰنِ", "ٱلرَّحِيمِ", "ٱلْحَمْدُ", "لِلَّهِ",
                    "رَبِّ", "ٱلْعَٰلَمِينَ", "مَٰلِكِ", "يَوْمِ", "ٱلدِّينِ", "إِيَّاكَ",
                    "نَعْبُدُ", "نَسْتَعِينُ", "ٱهْدِنَا", "ٱلصِّرَٰطَ", "ٱلْمُسْتَقِيمَ"
                ).map { QaidaTile(it) }, 3
            )
        )
    }
}

