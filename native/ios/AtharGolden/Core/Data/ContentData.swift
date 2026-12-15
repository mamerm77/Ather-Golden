import Foundation

/// Bundled sample content. Every item carries its source; full Hisn (132
/// chapters), hadith (9 collections), 99 Names and Rabbana sets ship only
/// after scholarly review of licensed/verified texts. Samples below are
/// well-known, sourced texts — not a substitute for that review.
public enum ContentData {

    // MARK: Mushaf library — 14 editions (position saved per edition)
    public static let mushafEditions: [MushafEdition] = [
        .init(id: "hafs-madani", name: "Hafs — Madani Mushaf", riwayah: "Hafs 'an 'Asim", script: "Uthmani (Madani)", pages: 604, kind: "Page image + text", licensingNote: "Licensed page images required before release; text layer via AlQuran Cloud meanwhile."),
        .init(id: "warsh", name: "Warsh", riwayah: "Warsh 'an Nafi'", script: "Maghrebi", pages: 604, kind: "Page image + text", licensingNote: "Licensed Warsh text/images required — placeholder, never substitute Hafs text."),
        .init(id: "king-fahd", name: "King Fahd Complex", riwayah: "Hafs 'an 'Asim", script: "KFGQPC Uthmani", pages: 604, kind: "Page image", licensingNote: "KFGQPC licence required for page images/fonts."),
        .init(id: "flowing", name: "Flowing Reader", riwayah: "Hafs 'an 'Asim", script: "Reflowable Uthmani", pages: 0, kind: "Flowing text", licensingNote: "Text via AlQuran Cloud (quran-uthmani)."),
        .init(id: "tajweed", name: "Tajweed Colour Reader", riwayah: "Hafs 'an 'Asim", script: "Colour-coded tajweed", pages: 604, kind: "Flowing + rules", licensingNote: "Tajweed markup must be reviewer-confirmed per rule family."),
        .init(id: "qaloon", name: "Qaloon", riwayah: "Qaloon 'an Nafi'", script: "Libyan/Maghrebi", pages: 604, kind: "Page image + text", licensingNote: "Licensed Qaloon text/images required — placeholder."),
        .init(id: "indo-pak", name: "Indo-Pak", riwayah: "Hafs 'an 'Asim", script: "Indo-Pak (Nastaliq-influenced)", pages: 604, kind: "Page image + text", licensingNote: "Licensed Indo-Pak edition required."),
        .init(id: "nurani", name: "Nurani", riwayah: "Hafs 'an 'Asim", script: "Nurani Qaida script", pages: 604, kind: "Page image", licensingNote: "Licensed Nurani edition required (Deen benchmark)."),
        .init(id: "line-by-line", name: "Line-by-Line", riwayah: "Hafs 'an 'Asim", script: "15-line Madani", pages: 604, kind: "Line fidelity", licensingNote: "Line breaks verified against licensed Madani pages."),
        .init(id: "word-by-word", name: "Word by Word", riwayah: "Hafs 'an 'Asim", script: "Uthmani + gloss", pages: 0, kind: "Study", licensingNote: "Word gloss/morphology dataset licence required."),
        .init(id: "large-print", name: "Large Print", riwayah: "Hafs 'an 'Asim", script: "Uthmani, extra-large", pages: 604, kind: "Accessibility", licensingNote: "Derived layout; same text licence as Hafs."),
        .init(id: "kids", name: "Kids Mushaf", riwayah: "Hafs 'an 'Asim", script: "Large, colour-banded juz", pages: 604, kind: "Kids", licensingNote: "Original illustration only; safeguarding review required."),
        .init(id: "hifz", name: "Hifz Mushaf", riwayah: "Hafs 'an 'Asim", script: "Madani, hide/peek", pages: 604, kind: "Memorisation", licensingNote: "Same text licence as Hafs; hide/peek is app logic."),
        .init(id: "night", name: "Night Mushaf", riwayah: "Hafs 'an 'Asim", script: "Uthmani on true-night paper", pages: 604, kind: "Tahajjud", licensingNote: "Theme variant of Hafs text; no separate licence."),
    ]

    // MARK: Adhkar sets (samples, sourced)
    public static let morningAdhkar: [DhikrItem] = [
        DhikrItem(arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ", transliteration: "Asbahna wa asbahal-mulku lillah, wal-hamdu lillah", meaning: "We have entered the morning and the whole kingdom belongs to Allah; all praise is Allah's.", target: 1, source: "Hisn al-Muslim — morning adhkar (Muslim)"),
        DhikrItem(arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ", transliteration: "Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namut, wa ilaykan-nushur", meaning: "O Allah, by You we enter morning and evening; by You we live and die; to You is the resurrection.", target: 1, source: "Hisn al-Muslim (Abu Dawud, Tirmidhi)"),
        DhikrItem(arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", transliteration: "Subhanallahi wa bihamdih", meaning: "Glory and praise be to Allah.", target: 100, source: "Hisn al-Muslim (Muslim)"),
        DhikrItem(arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", transliteration: "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama', wa huwas-sami'ul-'alim", meaning: "In the name of Allah, with whose name nothing on earth or in heaven can harm; He is the All-Hearing, All-Knowing.", target: 3, source: "Hisn al-Muslim (Abu Dawud, Tirmidhi)"),
        DhikrItem(arabic: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا", transliteration: "Raditu billahi rabba, wa bil-islami dina, wa bi-Muhammadin nabiyya", meaning: "I am pleased with Allah as Lord, Islam as religion, and Muhammad ﷺ as Prophet.", target: 3, source: "Hisn al-Muslim (Abu Dawud)"),
    ]
    public static let eveningAdhkar: [DhikrItem] = [
        DhikrItem(arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ", transliteration: "Amsayna wa amsal-mulku lillah, wal-hamdu lillah", meaning: "We have entered the evening and the whole kingdom belongs to Allah; all praise is Allah's.", target: 1, source: "Hisn al-Muslim — evening adhkar (Muslim)"),
        DhikrItem(arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", transliteration: "A'udhu bi-kalimatillahit-tammati min sharri ma khalaq", meaning: "I seek refuge in Allah's perfect words from the evil of what He created.", target: 3, source: "Hisn al-Muslim (Muslim)"),
        DhikrItem(arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ", transliteration: "Allahumma anta rabbi la ilaha illa ant, khalaqtani wa ana 'abduk", meaning: "O Allah, You are my Lord, none worthy of worship but You; You created me and I am Your servant. (Sayyid al-Istighfar — full text in Hisn)", target: 1, source: "Hisn al-Muslim (Bukhari)"),
    ]
    public static let afterSalahAdhkar: [DhikrItem] = [
        DhikrItem(arabic: "أَسْتَغْفِرُ اللَّهَ", transliteration: "Astaghfirullah", meaning: "I seek Allah's forgiveness.", target: 3, source: "After-salah adhkar (Muslim)"),
        DhikrItem(arabic: "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ", transliteration: "Allahumma antas-salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram", meaning: "O Allah, You are Peace and from You is all peace; blessed are You, Possessor of majesty and honour.", target: 1, source: "After-salah adhkar (Muslim)"),
        DhikrItem(arabic: "سُبْحَانَ اللَّهِ", transliteration: "Subhanallah", meaning: "Glory be to Allah.", target: 33, source: "After-salah adhkar (Muslim)"),
        DhikrItem(arabic: "الْحَمْدُ لِلَّهِ", transliteration: "Alhamdulillah", meaning: "All praise is Allah's.", target: 33, source: "After-salah adhkar (Muslim)"),
        DhikrItem(arabic: "اللَّهُ أَكْبَرُ", transliteration: "Allahu akbar", meaning: "Allah is the Greatest.", target: 33, source: "After-salah adhkar (Muslim)"),
    ]
    public static let sleepAdhkar: [DhikrItem] = [
        DhikrItem(arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", transliteration: "Bismika Allahumma amutu wa ahya", meaning: "In Your name, O Allah, I die and I live.", target: 1, source: "Hisn al-Muslim — before sleeping (Bukhari)"),
        DhikrItem(arabic: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ", transliteration: "Allahumma qini 'adhabaka yawma tab'athu 'ibadak", meaning: "O Allah, shield me from Your punishment on the Day You resurrect Your servants.", target: 3, source: "Hisn al-Muslim — before sleeping (Abu Dawud, Tirmidhi)"),
    ]
    public static let tasbihPresets: [DhikrItem] = [
        DhikrItem(arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ", transliteration: "Astaghfirullahal-'azim wa atubu ilayh", meaning: "I seek the forgiveness of Allah the Magnificent and repent to Him.", target: 100, source: "Istighfar (Abu Dawud, Tirmidhi)"),
        DhikrItem(arabic: "لَا إِلَهَ إِلَّا اللَّهُ", transliteration: "La ilaha illallah", meaning: "None worthy of worship but Allah.", target: 100, source: "Tahlil"),
        DhikrItem(arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ", transliteration: "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad", meaning: "O Allah, send blessings upon Muhammad and the family of Muhammad.", target: 100, source: "Salawat"),
    ]

    // MARK: 99 Names (sample — full verified list after review)
    public static let namesSample: [(arabic: String, transliteration: String, meaning: String)] = [
        ("الرَّحْمَن", "Ar-Rahman", "The Most Merciful"), ("الرَّحِيم", "Ar-Rahim", "The Most Compassionate"),
        ("الْمَلِك", "Al-Malik", "The King"), ("الْقُدُّوس", "Al-Quddus", "The Most Holy"),
        ("السَّلَام", "As-Salam", "The Source of Peace"), ("الْمُؤْمِن", "Al-Mu'min", "The Giver of Faith"),
        ("الْمُهَيْمِن", "Al-Muhaymin", "The Guardian"), ("الْعَزِيز", "Al-'Aziz", "The Almighty"),
        ("الْجَبَّار", "Al-Jabbar", "The Compeller"), ("الْمُتَكَبِّر", "Al-Mutakabbir", "The Supreme"),
        ("الْخَالِق", "Al-Khaliq", "The Creator"), ("الْبَارِئ", "Al-Bari'", "The Originator"),
    ]

    // MARK: 40 Rabbana duas (sample with references; full set after review)
    public static let rabbanaSample: [DuaItem] = [
        DuaItem(title: "Rabbana — good in both worlds", arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", translation: "Our Lord, give us good in this world and good in the Hereafter, and shield us from the punishment of the Fire.", source: "Quran 2:201"),
        DuaItem(title: "Rabbana — do not let hearts deviate", arabic: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً", translation: "Our Lord, do not let our hearts deviate after You have guided us; grant us mercy from Yourself.", source: "Quran 3:8"),
        DuaItem(title: "Rabbana — grant us spouses and offspring", arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا", translation: "Our Lord, grant us from our spouses and offspring comfort to our eyes, and make us leaders of the righteous.", source: "Quran 25:74"),
        DuaItem(title: "Rabbana — forgive us and our parents", arabic: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ", translation: "Our Lord, forgive me, my parents, and the believers on the Day the account is established.", source: "Quran 14:41"),
        DuaItem(title: "Rabbana — patience and firm feet", arabic: "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا", translation: "Our Lord, pour patience upon us and make our feet firm.", source: "Quran 2:250"),
    ]

    // MARK: Catalogues — honesty rule: counts come from the licensed manifest.
    // Targets from the consolidated spec (200 reciters / 60 translations /
    // 70 tafsirs) are goals, never displayed as if already available.
    public static let recitersSample: [(name: String, edition: String)] = [
        ("Mishary Rashid Alafasy", "ar.alafasy"), ("Abdul Basit Abdul Samad", "ar.abdulbasitmurattal"),
        ("Mahmoud Khalil Al-Husary", "ar.husary"), ("Mohamed Siddiq El-Minshawi", "ar.minshawi"),
        ("Saad Al-Ghamdi", "ar.alghamdi"), ("Maher Al-Muaiqly", "ar.mahermuaiqly"),
    ]
    public static let translationsSample: [(name: String, edition: String)] = [
        ("Saheeh International (EN)", "en.sahih"), ("Pickthall (EN)", "en.pickthall"),
        ("Yusuf Ali (EN)", "en.yusufali"), ("Urdu — Jalandhry", "ur.jalandhry"),
        ("French — Hamidullah", "fr.hamidullah"), ("Indonesian — Bahasa", "id.indonesian"),
        ("Turkish — Diyanet", "tr.diyanet"), ("Spanish — Cortes", "es.cortes"),
    ]
    public static let tafsirSample: [String] = [
        "Tafsir Ibn Kathir (abridged)", "Tafsir as-Sa'di", "Tafsir al-Jalalayn",
        "Ma'arif al-Quran", "Tafsir al-Baghawi", "Tadabbur reflections (reviewed)",
    ]
    public static let languages: [String] = [
        "English", "العربية (Arabic)", "اردو (Urdu)", "Bahasa Indonesia", "Türkçe", "Français",
        "Español", "বাংলা (Bangla)", "Deutsch", "Русский", "中文", "Português",
    ] // 33-language framework: remaining locales are translation drafts, labelled as such in Settings.

    public static let hadithCollections: [String] = [
        "Sahih al-Bukhari", "Sahih Muslim", "Sunan Abi Dawud", "Jami' at-Tirmidhi",
        "Sunan an-Nasa'i", "Sunan Ibn Majah", "Muwatta Malik", "Musnad Ahmad", "Riyad as-Salihin",
    ]
    public static let hisnChapterGroups: [String] = [
        "Morning & evening", "Sleep & waking", "Prayer & mosque", "Home & family", "Travel",
        "Food & drink", "Illness & ruqyah", "Distress & debt", "Weather & nature", "Death & condolence",
    ] // 132 chapters total in the verified Hisn text (placeholder until licensed/reviewed import).
}
