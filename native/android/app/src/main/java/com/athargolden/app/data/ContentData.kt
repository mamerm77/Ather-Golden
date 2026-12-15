package com.athargolden.app.data

import com.athargolden.app.model.DhikrItem
import com.athargolden.app.model.DuaItem
import com.athargolden.app.model.EditionAvailability
import com.athargolden.app.model.MushafEdition

/**
 * Bundled sample content mirroring iOS `Core/Data/ContentData.swift`.
 * Every item carries its source; full Hisn (132 chapters), hadith
 * (9 collections), 99 Names and Rabbana sets ship only after scholarly
 * review of licensed/verified texts. Samples are well-known, sourced
 * texts — not a substitute for that review.
 */
object ContentData {

    // MARK: Mushaf library — 14 editions (position saved per edition)
    val mushafEditions: List<MushafEdition> = listOf(
        MushafEdition("hafs-madani", "Hafs — Madani Mushaf", "Hafs 'an 'Asim", "Uthmani (Madani)", 604, "Page image + text",
            "Licensed page images required before release; text layer via AlQuran Cloud meanwhile.", EditionAvailability.LIVE_TEXT),
        MushafEdition("warsh", "Warsh", "Warsh 'an Nafi'", "Maghrebi", 604, "Page image + text",
            "Licensed Warsh text/images required — placeholder, never substitute Hafs text.", EditionAvailability.LICENSED_PENDING),
        MushafEdition("king-fahd", "King Fahd Complex", "Hafs 'an 'Asim", "KFGQPC Uthmani", 604, "Page image",
            "KFGQPC licence required for page images/fonts.", EditionAvailability.LICENSED_PENDING),
        MushafEdition("flowing", "Flowing Reader", "Hafs 'an 'Asim", "Reflowable Uthmani", 0, "Flowing text",
            "Text via AlQuran Cloud (quran-uthmani).", EditionAvailability.LIVE_TEXT),
        MushafEdition("tajweed", "Tajweed Colour Reader", "Hafs 'an 'Asim", "Colour-coded tajweed", 604, "Flowing + rules",
            "Tajweed markup must be reviewer-confirmed per rule family.", EditionAvailability.LIVE_TEXT),
        MushafEdition("qaloon", "Qaloon", "Qaloon 'an Nafi'", "Libyan/Maghrebi", 604, "Page image + text",
            "Licensed Qaloon text/images required — placeholder.", EditionAvailability.LICENSED_PENDING),
        MushafEdition("indo-pak", "Indo-Pak", "Hafs 'an 'Asim", "Indo-Pak (Nastaliq-influenced)", 604, "Page image + text",
            "Licensed Indo-Pak edition required.", EditionAvailability.LICENSED_PENDING),
        MushafEdition("nurani", "Nurani", "Hafs 'an 'Asim", "Nurani Qaida script", 604, "Page image",
            "Licensed Nurani edition required (Deen benchmark).", EditionAvailability.LICENSED_PENDING),
        MushafEdition("line-by-line", "Line-by-Line", "Hafs 'an 'Asim", "15-line Madani", 604, "Line fidelity",
            "Line breaks verified against licensed Madani pages.", EditionAvailability.LICENSED_PENDING),
        MushafEdition("word-by-word", "Word by Word", "Hafs 'an 'Asim", "Uthmani + gloss", 0, "Study",
            "Word gloss/morphology dataset licence required.", EditionAvailability.LICENSED_PENDING),
        MushafEdition("large-print", "Large Print", "Hafs 'an 'Asim", "Uthmani, extra-large", 604, "Accessibility",
            "Derived layout; same text licence as Hafs.", EditionAvailability.LIVE_TEXT),
        MushafEdition("kids", "Kids Mushaf", "Hafs 'an 'Asim", "Large, colour-banded juz", 604, "Kids",
            "Original illustration only; safeguarding review required.", EditionAvailability.LICENSED_PENDING),
        MushafEdition("hifz", "Hifz Mushaf", "Hafs 'an 'Asim", "Madani, hide/peek", 604, "Memorisation",
            "Same text licence as Hafs; hide/peek is app logic.", EditionAvailability.LIVE_TEXT),
        MushafEdition("night", "Night Mushaf", "Hafs 'an 'Asim", "Uthmani on true-night paper", 604, "Tahajjud",
            "Theme variant of Hafs text; no separate licence.", EditionAvailability.LIVE_TEXT)
    )

    // MARK: Adhkar sets (samples, sourced)
    val morningAdhkar = listOf(
        DhikrItem("أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ",
            "Asbahna wa asbahal-mulku lillah, wal-hamdu lillah",
            "We have entered the morning and the whole kingdom belongs to Allah; all praise is Allah's.",
            1, "Hisn al-Muslim — morning adhkar (Muslim)"),
        DhikrItem("اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
            "Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namut, wa ilaykan-nushur",
            "O Allah, by You we enter morning and evening; by You we live and die; to You is the resurrection.",
            1, "Hisn al-Muslim (Abu Dawud, Tirmidhi)"),
        DhikrItem("سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", "Subhanallahi wa bihamdih",
            "Glory and praise be to Allah.", 100, "Hisn al-Muslim (Muslim)"),
        DhikrItem("بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
            "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama', wa huwas-sami'ul-'alim",
            "In the name of Allah, with whose name nothing on earth or in heaven can harm; He is the All-Hearing, All-Knowing.",
            3, "Hisn al-Muslim (Abu Dawud, Tirmidhi)"),
        DhikrItem("رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا",
            "Raditu billahi rabba, wa bil-islami dina, wa bi-Muhammadin nabiyya",
            "I am pleased with Allah as Lord, Islam as religion, and Muhammad ﷺ as Prophet.",
            3, "Hisn al-Muslim (Abu Dawud)")
    )

    val eveningAdhkar = listOf(
        DhikrItem("أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ",
            "Amsayna wa amsal-mulku lillah, wal-hamdu lillah",
            "We have entered the evening and the whole kingdom belongs to Allah; all praise is Allah's.",
            1, "Hisn al-Muslim — evening adhkar (Muslim)"),
        DhikrItem("أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
            "A'udhu bi-kalimatillahit-tammati min sharri ma khalaq",
            "I seek refuge in Allah's perfect words from the evil of what He created.",
            3, "Hisn al-Muslim (Muslim)"),
        DhikrItem("اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ",
            "Allahumma anta rabbi la ilaha illa ant, khalaqtani wa ana 'abduk",
            "O Allah, You are my Lord, none worthy of worship but You; You created me and I am Your servant. (Sayyid al-Istighfar — full text in Hisn)",
            1, "Hisn al-Muslim (Bukhari)")
    )

    val afterSalahAdhkar = listOf(
        DhikrItem("أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "I seek Allah's forgiveness.", 3, "After-salah adhkar (Muslim)"),
        DhikrItem("اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
            "Allahumma antas-salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram",
            "O Allah, You are Peace and from You is all peace; blessed are You, Possessor of majesty and honour.",
            1, "After-salah adhkar (Muslim)"),
        DhikrItem("سُبْحَانَ اللَّهِ", "Subhanallah", "Glory be to Allah.", 33, "After-salah adhkar (Muslim)"),
        DhikrItem("الْحَمْدُ لِلَّهِ", "Alhamdulillah", "All praise is Allah's.", 33, "After-salah adhkar (Muslim)"),
        DhikrItem("اللَّهُ أَكْبَرُ", "Allahu akbar", "Allah is the Greatest.", 33, "After-salah adhkar (Muslim)")
    )

    val tasbihPresets = listOf(
        DhikrItem("أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
            "Astaghfirullahal-'azim wa atubu ilayh",
            "I seek the forgiveness of Allah the Magnificent and repent to Him.", 100,
            "Istighfar (Abu Dawud, Tirmidhi)"),
        DhikrItem("لَا إِلَهَ إِلَّا اللَّهُ", "La ilaha illallah",
            "None worthy of worship but Allah.", 100, "Tahlil"),
        DhikrItem("اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
            "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad",
            "O Allah, send blessings upon Muhammad and the family of Muhammad.", 100, "Salawat")
    )

    // MARK: 99 Names (sample — full verified list after review)
    val namesSample: List<Triple<String, String, String>> = listOf(
        Triple("الرَّحْمَن", "Ar-Rahman", "The Most Merciful"),
        Triple("الرَّحِيم", "Ar-Rahim", "The Most Compassionate"),
        Triple("الْمَلِك", "Al-Malik", "The King"),
        Triple("الْقُدُّوس", "Al-Quddus", "The Most Holy"),
        Triple("السَّلَام", "As-Salam", "The Source of Peace"),
        Triple("الْمُؤْمِن", "Al-Mu'min", "The Giver of Faith"),
        Triple("الْمُهَيْمِن", "Al-Muhaymin", "The Guardian"),
        Triple("الْعَزِيز", "Al-'Aziz", "The Almighty"),
        Triple("الْجَبَّار", "Al-Jabbar", "The Compeller"),
        Triple("الْمُتَكَبِّر", "Al-Mutakabbir", "The Supreme"),
        Triple("الْخَالِق", "Al-Khaliq", "The Creator"),
        Triple("الْبَارِئ", "Al-Bari'", "The Originator")
    )

    // MARK: 40 Rabbana duas (sample with references; full set after review)
    val rabbanaSample = listOf(
        DuaItem("Rabbana — good in both worlds",
            "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
            "Our Lord, give us good in this world and good in the Hereafter, and shield us from the punishment of the Fire.",
            "Quran 2:201"),
        DuaItem("Rabbana — do not let hearts deviate",
            "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً",
            "Our Lord, do not let our hearts deviate after You have guided us; grant us mercy from Yourself.",
            "Quran 3:8"),
        DuaItem("Rabbana — grant us spouses and offspring",
            "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
            "Our Lord, grant us from our spouses and offspring comfort to our eyes, and make us leaders of the righteous.",
            "Quran 25:74"),
        DuaItem("Rabbana — forgive us and our parents",
            "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
            "Our Lord, forgive me, my parents, and the believers on the Day the account is established.",
            "Quran 14:41"),
        DuaItem("Rabbana — patience and firm feet",
            "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا",
            "Our Lord, pour patience upon us and make our feet firm.",
            "Quran 2:250")
    )

    // MARK: Catalogues — honesty rule: counts come from the licensed manifest.
    // Targets (200 reciters / 60 translations / 70 tafsirs) are goals,
    // never displayed as if already available.
    val recitersSample: List<Pair<String, String>> = listOf(
        "Mishary Rashid Alafasy" to "ar.alafasy",
        "Abdul Basit Abdul Samad" to "ar.abdulbasitmurattal",
        "Mahmoud Khalil Al-Husary" to "ar.husary",
        "Mohamed Siddiq El-Minshawi" to "ar.minshawi",
        "Saad Al-Ghamdi" to "ar.alghamdi",
        "Maher Al-Muaiqly" to "ar.mahermuaiqly"
    )
    val translationsSample: List<Pair<String, String>> = listOf(
        "Saheeh International (EN)" to "en.sahih",
        "Pickthall (EN)" to "en.pickthall",
        "Yusuf Ali (EN)" to "en.yusufali",
        "Urdu — Jalandhry" to "ur.jalandhry",
        "French — Hamidullah" to "fr.hamidullah",
        "Indonesian — Bahasa" to "id.indonesian",
        "Turkish — Diyanet" to "tr.diyanet",
        "Spanish — Cortes" to "es.cortes"
    )
    val tafsirSample: List<String> = listOf(
        "Tafsir Ibn Kathir (abridged)", "Tafsir as-Sa'di", "Tafsir al-Jalalayn",
        "Ma'arif al-Quran", "Tafsir al-Baghawi", "Tadabbur reflections (reviewed)"
    )
    val languages: List<String> = listOf(
        "English", "العربية (Arabic)", "اردو (Urdu)", "Bahasa Indonesia", "Türkçe",
        "Français", "Español", "বাংলা (Bangla)", "Deutsch", "Русский", "中文", "Português"
    ) // 33-language framework: remaining locales are translation drafts, labelled in Settings.

    val hadithCollections: List<String> = listOf(
        "Sahih al-Bukhari", "Sahih Muslim", "Sunan Abi Dawud", "Jami' at-Tirmidhi",
        "Sunan an-Nasa'i", "Sunan Ibn Majah", "Muwatta Malik", "Musnad Ahmad", "Riyad as-Salihin"
    )
    val hisnChapterGroups: List<String> = listOf(
        "Morning & evening", "Sleep & waking", "Prayer & mosque", "Home & family", "Travel",
        "Food & drink", "Illness & ruqyah", "Distress & debt", "Weather & nature", "Death & condolence"
    ) // 132 chapters total in the verified Hisn text (placeholder until licensed/reviewed import).
}
