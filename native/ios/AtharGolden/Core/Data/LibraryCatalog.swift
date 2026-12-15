import Foundation

/// GENERATED from native/shared/library-catalogue.json (preview
/// libraryData.ts / content.ts / video4Logic.ts, 2026-12-16).
/// 79-book metadata catalogue + 40 Rabbana references + 114 Hisn
/// category titles (licence-pending, title only — no substitute
/// dua). Regenerate from the shared JSON; do not hand-edit.
public struct LibraryBook: Identifiable, Hashable {
    public let id: String, category: String, title: String
    public let author: String, era: String, language: String
    public let about: String, contents: [String]
    public let route: String, access: String
    public var accessLabel: String {
        switch access {
        case "in-app": return "Opens in app"
        case "stream": return "Streams a sourced sample"
        default: return "Catalogue — full text licence-pending" } }
}
public struct RabbanaRef: Identifiable, Hashable {
    public let n: Int, ref: String, title: String
    public var id: Int { n }
}

public enum LibraryCatalog {
    public static let books: [LibraryBook] = [
        .init(id: "tafsir-1", category: "tafsir", title: "Tafsir al-Muyassar", author: "King Fahd Complex", era: "Modern", language: "Arabic", about: "Short, plain modern Arabic commentary for daily reading.", contents: ["Surah introduction", "Ayah-by-ayah meaning", "Key guidance"], route: "TafsirPicker", access: "stream"),
        .init(id: "tafsir-2", category: "tafsir", title: "Tafsir al-Jalalayn", author: "Al-Mahalli & As-Suyuti", era: "15th century", language: "Arabic", about: "Concise classical commentary, widely used for quick study.", contents: ["Word meanings", "Brief explanation", "Readings notes"], route: "TafsirPicker", access: "stream"),
        .init(id: "tafsir-3", category: "tafsir", title: "Tafsir al-Baghawi", author: "Al-Husayn al-Baghawi", era: "12th century", language: "Arabic", about: "Fuller classical commentary with transmitted reports.", contents: ["Reports", "Language", "Rulings"], route: "TafsirPicker", access: "stream"),
        .init(id: "tafsir-4", category: "tafsir", title: "Tafsir Ibn Kathir (abridged)", author: "Ibn Kathir", era: "14th century", language: "Arabic / English", about: "Abridged classical tafsir centred on Quran, Sunnah and early generations.", contents: ["Ayah groups", "Hadith evidence", "Historical context"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "tafsir-5", category: "tafsir", title: "Tafsir as-Sa'di", author: "Abd al-Rahman as-Saadi", era: "20th century", language: "Arabic", about: "Clear, accessible commentary focused on guidance and benefits.", contents: ["Plain meaning", "Benefits", "Reflection"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "tafsir-6", category: "tafsir", title: "Tafsir at-Tabari", author: "Muhammad ibn Jarir at-Tabari", era: "9th–10th century", language: "Arabic", about: "Foundational encyclopaedic tafsir with chains and variant views.", contents: ["Transmitted views", "Language", "Preferred view"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "tafsir-7", category: "tafsir", title: "Tafsir al-Qurtubi", author: "Muhammad al-Qurtubi", era: "13th century", language: "Arabic", about: "Detailed commentary especially rich in legal discussion.", contents: ["Rulings", "Language", "Readings"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "tafsir-8", category: "tafsir", title: "Tafsir al-Baydawi", author: "Nasir ad-Din al-Baydawi", era: "13th century", language: "Arabic", about: "Compact scholarly commentary on language and theology.", contents: ["Grammar", "Rhetoric", "Meaning"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "tafsir-9", category: "tafsir", title: "Tafsir an-Nasafi", author: "Abdullah an-Nasafi", era: "13th–14th century", language: "Arabic", about: "Concise Hanafi-oriented commentary.", contents: ["Meaning", "Readings", "Rulings"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "tafsir-10", category: "tafsir", title: "Tafsir al-Kashshaf", author: "Mahmud az-Zamakhshari", era: "12th century", language: "Arabic", about: "Renowned for Arabic rhetoric and linguistic analysis; read with scholarly guidance.", contents: ["Rhetoric", "Grammar", "Imagery"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "tafsir-11", category: "tafsir", title: "Tafsir Ibn Ashur — at-Tahrir wat-Tanwir", author: "Muhammad at-Tahir ibn Ashur", era: "20th century", language: "Arabic", about: "Extensive modern commentary on purposes, language and society.", contents: ["Purposes", "Language", "Social guidance"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "tafsir-12", category: "tafsir", title: "Tafsir al-Manar", author: "Muhammad Abduh & Rashid Rida", era: "19th–20th century", language: "Arabic", about: "Reform-era commentary connecting verses to contemporary life.", contents: ["Themes", "Society", "Guidance"], route: "TafsirPicker", access: "catalogue"),
        .init(id: "hadith-1", category: "hadith", title: "Sahih al-Bukhari", author: "Muhammad al-Bukhari", era: "9th century", language: "Arabic", about: "The most rigorously authenticated hadith collection in Sunni Islam.", contents: ["Revelation", "Faith", "Knowledge", "Prayer"], route: "Hadith", access: "in-app"),
        .init(id: "hadith-2", category: "hadith", title: "Sahih Muslim", author: "Muslim ibn al-Hajjaj", era: "9th century", language: "Arabic", about: "Major authenticated collection organised by topic.", contents: ["Faith", "Purification", "Prayer", "Fasting"], route: "Hadith", access: "in-app"),
        .init(id: "hadith-3", category: "hadith", title: "Sunan Abi Dawud", author: "Abu Dawud as-Sijistani", era: "9th century", language: "Arabic", about: "Collection especially rich in legal hadith.", contents: ["Purification", "Prayer", "Zakat", "Fasting"], route: "Hadith", access: "in-app"),
        .init(id: "hadith-4", category: "hadith", title: "Jami' at-Tirmidhi", author: "Muhammad at-Tirmidhi", era: "9th century", language: "Arabic", about: "Hadith with grading and juristic discussion.", contents: ["Purification", "Prayer", "Virtues", "Interpretation"], route: "Hadith", access: "in-app"),
        .init(id: "hadith-5", category: "hadith", title: "Sunan an-Nasa'i", author: "Ahmad an-Nasa'i", era: "9th century", language: "Arabic", about: "Collection noted for careful narrator criticism.", contents: ["Purification", "Prayer", "Fasting", "Hajj"], route: "Hadith", access: "in-app"),
        .init(id: "hadith-6", category: "hadith", title: "Sunan Ibn Majah", author: "Muhammad ibn Majah", era: "9th century", language: "Arabic", about: "One of the six canonical Sunni collections.", contents: ["Introduction", "Purification", "Prayer", "Trade"], route: "Hadith", access: "in-app"),
        .init(id: "hadith-7", category: "hadith", title: "Muwatta Malik", author: "Malik ibn Anas", era: "8th century", language: "Arabic", about: "Early collection of hadith and Madinan practice.", contents: ["Prayer times", "Zakat", "Fasting", "Hajj"], route: "Hadith", access: "catalogue"),
        .init(id: "hadith-8", category: "hadith", title: "Musnad Ahmad", author: "Ahmad ibn Hanbal", era: "9th century", language: "Arabic", about: "Vast collection arranged by narrator.", contents: ["Companion narrations", "Virtues", "Rulings"], route: "Hadith", access: "catalogue"),
        .init(id: "hadith-9", category: "hadith", title: "Riyad as-Salihin", author: "Yahya an-Nawawi", era: "13th century", language: "Arabic", about: "Beloved thematic collection for character and daily worship.", contents: ["Sincerity", "Patience", "Truthfulness", "Remembrance"], route: "Hadith", access: "in-app"),
        .init(id: "hadith-10", category: "hadith", title: "Al-Arba'in an-Nawawiyyah", author: "Yahya an-Nawawi", era: "13th century", language: "Arabic", about: "Forty-two foundational hadith with wide commentary tradition.", contents: ["Intentions", "Islam, Iman, Ihsan", "Halal and haram"], route: "Hadith", access: "in-app"),
        .init(id: "hadith-11", category: "hadith", title: "Bulugh al-Maram", author: "Ibn Hajar al-Asqalani", era: "15th century", language: "Arabic", about: "Legal hadith arranged for fiqh study, with source notes.", contents: ["Purification", "Prayer", "Zakat", "Fasting"], route: "Hadith", access: "catalogue"),
        .init(id: "hadith-12", category: "hadith", title: "Al-Adab al-Mufrad", author: "Muhammad al-Bukhari", era: "9th century", language: "Arabic", about: "Hadith on manners, family and social conduct.", contents: ["Parents", "Neighbours", "Generosity", "Speech"], route: "Hadith", access: "catalogue"),
        .init(id: "causes-1", category: "causes", title: "Asbab an-Nuzul", author: "Al-Wahidi", era: "11th century", language: "Arabic", about: "Classic work on occasions of revelation.", contents: ["Surah order", "Reports", "Context"], route: "Reader", access: "catalogue"),
        .init(id: "causes-2", category: "causes", title: "Lubab an-Nuqul", author: "Jalal ad-Din as-Suyuti", era: "15th century", language: "Arabic", about: "Condensed compilation of revelation-occasion reports.", contents: ["Reports", "Sources", "Notes"], route: "Reader", access: "catalogue"),
        .init(id: "causes-3", category: "causes", title: "Al-'Ujab fi Bayan al-Asbab", author: "Ibn Hajar al-Asqalani", era: "15th century", language: "Arabic", about: "Critical study of asbab reports (incomplete in transmission).", contents: ["Method", "Reports", "Criticism"], route: "Reader", access: "catalogue"),
        .init(id: "causes-4", category: "causes", title: "Asbab an-Nuzul — thematic index", author: "Quran Tayiba editors", era: "Original index", language: "English", about: "Original topic index pointing readers to sourced classical works; no copied text.", contents: ["Makkah", "Madinah", "Family", "Community"], route: "Reader", access: "in-app"),
        .init(id: "causes-5", category: "causes", title: "Revelation timeline", author: "Quran Tayiba editors", era: "Original index", language: "English", about: "Original chronological orientation from revelation to Madinah.", contents: ["First revelation", "Makkan period", "Hijrah", "Madinan period"], route: "Reader", access: "in-app"),
        .init(id: "causes-6", category: "causes", title: "Surah context cards", author: "Quran Tayiba editors", era: "Original summaries", language: "English", about: "Short original context summaries linked to each surah in the reader.", contents: ["Theme", "Key verses", "Reading focus"], route: "Reader", access: "in-app"),
        .init(id: "meanings-1", category: "meanings", title: "Mufradat Alfaz al-Quran", author: "Ar-Raghib al-Isfahani", era: "11th century", language: "Arabic", about: "Classic dictionary of Quranic vocabulary.", contents: ["Roots", "Usage", "Shades of meaning"], route: "Search", access: "catalogue"),
        .init(id: "meanings-2", category: "meanings", title: "Lisan al-Arab (Quranic usage)", author: "Ibn Manzur", era: "13th century", language: "Arabic", about: "Monumental Arabic lexicon for word study.", contents: ["Roots", "Poetry evidence", "Usage"], route: "Search", access: "catalogue"),
        .init(id: "meanings-3", category: "meanings", title: "Quranic word index", author: "Quran Tayiba editors", era: "Original index", language: "Arabic / English", about: "Searchable orientation to frequent Quranic words and where they occur.", contents: ["Frequency", "Roots", "Occurrences"], route: "Search", access: "in-app"),
        .init(id: "meanings-4", category: "meanings", title: "Gharib al-Quran", author: "Ibn Qutaybah", era: "9th century", language: "Arabic", about: "Early work on uncommon Quranic expressions.", contents: ["Uncommon words", "Idioms", "Context"], route: "Search", access: "catalogue"),
        .init(id: "meanings-5", category: "meanings", title: "Nuzhat al-Ayun an-Nawazir", author: "Ibn al-Jawzi", era: "12th century", language: "Arabic", about: "Study of polysemous Quranic words (al-wujuh wan-naza'ir).", contents: ["Multiple meanings", "Examples", "Context"], route: "Search", access: "catalogue"),
        .init(id: "meanings-6", category: "meanings", title: "Dictionary of Quranic themes", author: "Quran Tayiba editors", era: "Original index", language: "English", about: "Original thematic index: mercy, patience, gratitude, justice and more.", contents: ["Themes", "Key ayahs", "Reading paths"], route: "Search", access: "in-app"),
        .init(id: "meanings-7", category: "meanings", title: "Names and places in the Quran", author: "Quran Tayiba editors", era: "Original index", language: "English", about: "Original index of prophets, peoples and places mentioned in the Quran.", contents: ["Prophets", "Peoples", "Places"], route: "Search", access: "in-app"),
        .init(id: "meanings-8", category: "meanings", title: "Parables of the Quran", author: "Quran Tayiba editors", era: "Original summaries", language: "English", about: "Original summaries of Quranic parables with references.", contents: ["Parable", "Reference", "Lesson"], route: "Search", access: "in-app"),
        .init(id: "grammar-1", category: "grammar", title: "I'rab al-Quran", author: "Abu Ja'far an-Nahhas", era: "10th century", language: "Arabic", about: "Early grammatical analysis of the Quran.", contents: ["Case endings", "Parsing", "Readings"], route: "Reader", access: "catalogue"),
        .init(id: "grammar-2", category: "grammar", title: "Al-Bahr al-Muhit (grammar selections)", author: "Abu Hayyan al-Andalusi", era: "14th century", language: "Arabic", about: "Commentary renowned for grammatical depth.", contents: ["Syntax", "Morphology", "Readings"], route: "Reader", access: "catalogue"),
        .init(id: "grammar-3", category: "grammar", title: "I'rab worked example — Al-Fatihah 1:1", author: "Quran Tayiba editors", era: "Original", language: "English", about: "Original word-by-word worked example already loaded in the ayah sheet.", contents: ["Part of speech", "Case", "Role", "Root"], route: "Reader", access: "in-app"),
        .init(id: "grammar-4", category: "grammar", title: "Arabic sentence patterns", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Original beginner lessons: nominal and verbal sentences in Quranic examples.", contents: ["Nominal sentence", "Verbal sentence", "Examples"], route: "Reader", access: "in-app"),
        .init(id: "grammar-5", category: "grammar", title: "Cases and endings primer", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Original primer on raf', nasb and jarr with Quranic examples.", contents: ["Raf", "Nasb", "Jarr"], route: "Reader", access: "in-app"),
        .init(id: "grammar-6", category: "grammar", title: "Particles in the Quran", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Original guide to common particles and how they shape meaning.", contents: ["Prepositions", "Negation", "Emphasis"], route: "Reader", access: "in-app"),
        .init(id: "grammar-7", category: "grammar", title: "Pronouns and suffixes", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Original guide to attached pronouns in Quranic Arabic.", contents: ["Attached pronouns", "Possession", "Objects"], route: "Reader", access: "in-app"),
        .init(id: "morphology-1", category: "morphology", title: "As-Sarf al-Wadih", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Original morphology pathway from roots to derived forms.", contents: ["Roots", "Patterns", "Derived forms"], route: "Reader", access: "in-app"),
        .init(id: "morphology-2", category: "morphology", title: "Verb forms I–X", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Original guide to the ten common verb forms with Quranic examples.", contents: ["Form I", "Forms II–X", "Meanings"], route: "Reader", access: "in-app"),
        .init(id: "morphology-3", category: "morphology", title: "Root explorer", author: "Quran Tayiba editors", era: "Original index", language: "Arabic / English", about: "Orientation index for common triliteral roots in the Quran.", contents: ["Root", "Core meaning", "Examples"], route: "Reader", access: "in-app"),
        .init(id: "morphology-4", category: "morphology", title: "Shadha al-Arf fi Fann as-Sarf", author: "Ahmad al-Hamalawi", era: "20th century", language: "Arabic", about: "Well-known modern morphology textbook.", contents: ["Verbs", "Nouns", "Derivation"], route: "Reader", access: "catalogue"),
        .init(id: "morphology-5", category: "morphology", title: "Al-Mumti' fi at-Tasrif", author: "Ibn Usfur al-Ishbili", era: "13th century", language: "Arabic", about: "Classical morphology treatise.", contents: ["Patterns", "Weak letters", "Derivation"], route: "Reader", access: "catalogue"),
        .init(id: "morphology-6", category: "morphology", title: "Weak-letter verbs primer", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Original primer on hollow, defective and hamzated verbs.", contents: ["Hollow", "Defective", "Hamzated"], route: "Reader", access: "in-app"),
        .init(id: "balaghah-1", category: "balaghah", title: "Dala'il al-I'jaz", author: "Abd al-Qahir al-Jurjani", era: "11th century", language: "Arabic", about: "Foundational work on Quranic inimitability and word order.", contents: ["Nazm", "Word order", "Meaning"], route: "Reader", access: "catalogue"),
        .init(id: "balaghah-2", category: "balaghah", title: "Asrar al-Balaghah", author: "Abd al-Qahir al-Jurjani", era: "11th century", language: "Arabic", about: "Classic study of metaphor and imagery.", contents: ["Metaphor", "Simile", "Imagery"], route: "Reader", access: "catalogue"),
        .init(id: "balaghah-3", category: "balaghah", title: "Al-Kashshaf (rhetoric selections)", author: "Mahmud az-Zamakhshari", era: "12th century", language: "Arabic", about: "Rhetorical analysis within tafsir; scholarly guidance advised.", contents: ["Imagery", "Emphasis", "Word order"], route: "Reader", access: "catalogue"),
        .init(id: "balaghah-4", category: "balaghah", title: "Rhetoric of Al-Fatihah", author: "Quran Tayiba editors", era: "Original summary", language: "English", about: "Original short study of address, praise and petition in Al-Fatihah.", contents: ["Praise", "Address", "Petition"], route: "Reader", access: "in-app"),
        .init(id: "balaghah-5", category: "balaghah", title: "Oaths in the Quran", author: "Quran Tayiba editors", era: "Original summary", language: "English", about: "Original overview of Quranic oaths and their themes.", contents: ["Oath objects", "Answers", "Themes"], route: "Reader", access: "in-app"),
        .init(id: "balaghah-6", category: "balaghah", title: "Stories and repetition", author: "Quran Tayiba editors", era: "Original summary", language: "English", about: "Original overview of why Quranic stories recur with new angles.", contents: ["Repetition", "Angles", "Lessons"], route: "Reader", access: "in-app"),
        .init(id: "dua-1", category: "dua", title: "Hisn al-Muslim", author: "Sa'id ibn Wahf al-Qahtani", era: "Modern compilation", language: "Arabic", about: "Fortress of the Muslim: duas and remembrances for occasions of the day.", contents: ["Morning/evening", "Prayer", "Travel", "Protection"], route: "Athkar", access: "in-app"),
        .init(id: "dua-2", category: "dua", title: "Al-Adhkar", author: "Yahya an-Nawawi", era: "13th century", language: "Arabic", about: "Classic comprehensive book of remembrances and duas.", contents: ["Daily adhkar", "Prayer", "Occasions"], route: "Athkar", access: "catalogue"),
        .init(id: "dua-3", category: "dua", title: "40 Rabbana Duas", author: "Quran Tayiba editors", era: "Original collection", language: "Arabic / English", about: "Forty distinct Quranic Rabbana supplications, each with its reference.", contents: ["References", "Themes", "Read in Mushaf"], route: "Athkar", access: "in-app"),
        .init(id: "dua-4", category: "dua", title: "Quranic Duas by Topic", author: "Quran Tayiba editors", era: "Original collection", language: "English", about: "33 Quranic duas organised by topic, linked to the Mushaf.", contents: ["Forgiveness", "Family", "Guidance", "Provision"], route: "Athkar", access: "in-app"),
        .init(id: "dua-5", category: "dua", title: "Daily Awrad", author: "Quran Tayiba editors", era: "Original arrangement", language: "Arabic / English", about: "Seven-section daily wird arrangement loaded in Athkar.", contents: ["Praise", "Istighfar", "Salawat", "Protection"], route: "Athkar", access: "in-app"),
        .init(id: "dua-6", category: "dua", title: "Duas after Salah", author: "Quran Tayiba editors", era: "Sourced collection", language: "Arabic / English", about: "Sourced after-prayer remembrances with counts and references.", contents: ["Istighfar", "Tasbih", "Tahmid", "Takbir"], route: "Athkar", access: "in-app"),
        .init(id: "dua-7", category: "dua", title: "Morning and Evening Athkar", author: "Quran Tayiba editors", era: "Sourced collection", language: "Arabic / English", about: "Sourced morning and evening sets with counts and references.", contents: ["Morning", "Evening", "Protection"], route: "Athkar", access: "in-app"),
        .init(id: "dua-8", category: "dua", title: "Sleep Athkar", author: "Quran Tayiba editors", era: "Sourced collection", language: "Arabic / English", about: "Sourced bedtime remembrances with references.", contents: ["Ayat al-Kursi", "Last verses", "Tasbih"], route: "Athkar", access: "in-app"),
        .init(id: "seerah-1", category: "seerah", title: "Ar-Raheeq al-Makhtum (The Sealed Nectar)", author: "Safiur Rahman Mubarakpuri", era: "20th century", language: "Arabic / English", about: "Award-winning modern seerah, widely translated.", contents: ["Makkah", "Madinah", "Campaigns", "Character"], route: "Foundations", access: "catalogue"),
        .init(id: "seerah-2", category: "seerah", title: "Sirat Ibn Hisham", author: "Ibn Hisham (from Ibn Ishaq)", era: "8th–9th century", language: "Arabic", about: "Earliest surviving seerah tradition.", contents: ["Ancestry", "Revelation", "Hijrah", "Madinah"], route: "Foundations", access: "catalogue"),
        .init(id: "seerah-3", category: "seerah", title: "Ash-Shama'il al-Muhammadiyyah", author: "Muhammad at-Tirmidhi", era: "9th century", language: "Arabic", about: "Hadith on the Prophet's ﷺ appearance, character and daily life.", contents: ["Appearance", "Character", "Food", "Sleep"], route: "Foundations", access: "catalogue"),
        .init(id: "seerah-4", category: "seerah", title: "Seerah timeline", author: "Quran Tayiba editors", era: "Original summary", language: "English", about: "Original dated timeline from birth to the Farewell Sermon.", contents: ["Makkah", "Hijrah", "Madinah", "Farewell"], route: "Foundations", access: "in-app"),
        .init(id: "seerah-5", category: "seerah", title: "Prophets in the Quran", author: "Quran Tayiba editors", era: "Original summaries", language: "English", about: "Original summaries of prophets named in the Quran with references.", contents: ["Stories", "References", "Lessons"], route: "Foundations", access: "in-app"),
        .init(id: "seerah-6", category: "seerah", title: "Companions — short biographies", author: "Quran Tayiba editors", era: "Original summaries", language: "English", about: "Original short orientations to well-known Companions.", contents: ["Early Muslims", "Scholars", "Martyrs"], route: "Foundations", access: "in-app"),
        .init(id: "foundations-1", category: "foundations", title: "Foundations of Islam", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Five pillars, wudu and prayer basics in original lessons.", contents: ["Pillars", "Wudu", "Prayer"], route: "Foundations", access: "in-app"),
        .init(id: "foundations-2", category: "foundations", title: "How to Pray — step by step", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Original illustrated pathway through the prayer.", contents: ["Standing", "Bowing", "Prostration", "Tashahhud"], route: "Foundations", access: "in-app"),
        .init(id: "foundations-3", category: "foundations", title: "Six Kalimas", author: "Quran Tayiba editors", era: "Sourced collection", language: "Arabic / English", about: "The six kalimas with transliteration and meaning.", contents: ["Tayyibah", "Shahadah", "Tamjeed"], route: "Foundations", access: "in-app"),
        .init(id: "foundations-4", category: "foundations", title: "Qaida Nooraniyah", author: "Quran Tayiba editors", era: "Original lessons", language: "Arabic / English", about: "17 lessons from letters to reading Al-Fatihah.", contents: ["Letters", "Joining", "Words", "Al-Fatihah"], route: "Foundations", access: "in-app"),
        .init(id: "foundations-5", category: "foundations", title: "Quran for Kids — 10 worlds", author: "Quran Tayiba editors", era: "Original lessons", language: "English", about: "Ten original worlds of listening and choosing, with parent gate.", contents: ["Letters", "Words", "Short surahs"], route: "Foundations", access: "in-app"),
        .init(id: "foundations-6", category: "foundations", title: "Ramadan companion", author: "Quran Tayiba editors", era: "Original guide", language: "English", about: "Fasting, Taraweeh, last ten nights and make-up tracker guidance.", contents: ["Fasting", "Taraweeh", "Laylat al-Qadr", "Make-up"], route: "Foundations", access: "in-app"),
        .init(id: "foundations-7", category: "foundations", title: "Zakat guide", author: "Quran Tayiba editors", era: "Original guide", language: "English", about: "Nisab, rates and worked examples linked to the calculator.", contents: ["Nisab", "Gold/silver", "Trade goods"], route: "Foundations", access: "in-app"),
        .init(id: "foundations-8", category: "foundations", title: "Hajj and Umrah orientation", author: "Quran Tayiba editors", era: "Original summary", language: "English", about: "Original orientation to rites and sequence; verify with qualified guidance.", contents: ["Ihram", "Tawaf", "Sa'i", "Arafah"], route: "Foundations", access: "in-app"),
    ]
    public static let rabbana: [RabbanaRef] = [
        .init(n: 1, ref: "2:127", title: "Accept this from us"),
        .init(n: 2, ref: "2:128", title: "Make us submissive to You"),
        .init(n: 3, ref: "2:129", title: "Send among them a messenger"),
        .init(n: 4, ref: "2:201", title: "Good in both worlds"),
        .init(n: 5, ref: "2:250", title: "Pour patience upon us"),
        .init(n: 6, ref: "2:286", title: "Do not burden us beyond capacity"),
        .init(n: 7, ref: "3:8", title: "Do not let our hearts deviate"),
        .init(n: 8, ref: "3:9", title: "You will gather mankind"),
        .init(n: 9, ref: "3:16", title: "Forgive us our sins"),
        .init(n: 10, ref: "3:38", title: "Grant me righteous offspring"),
        .init(n: 11, ref: "3:53", title: "Write us among the witnesses"),
        .init(n: 12, ref: "3:147", title: "Forgive us and steady our feet"),
        .init(n: 13, ref: "3:191", title: "You did not create this in vain"),
        .init(n: 14, ref: "3:192", title: "Whoever enters Fire is disgraced"),
        .init(n: 15, ref: "3:193", title: "We heard the caller to faith"),
        .init(n: 16, ref: "3:194", title: "Grant us what You promised"),
        .init(n: 17, ref: "5:83", title: "Our Lord, we believe — write us with witnesses"),
        .init(n: 18, ref: "7:23", title: "We wronged ourselves"),
        .init(n: 19, ref: "7:47", title: "Do not place us with wrongdoers"),
        .init(n: 20, ref: "7:89", title: "Decide between us in truth"),
        .init(n: 21, ref: "7:126", title: "Pour patience and let us die as Muslims"),
        .init(n: 22, ref: "7:151", title: "Forgive me and my brother"),
        .init(n: 23, ref: "10:85", title: "Do not make us a trial"),
        .init(n: 24, ref: "10:86", title: "Save us by Your mercy"),
        .init(n: 25, ref: "10:88", title: "Our Lord, You gave Pharaoh wealth"),
        .init(n: 26, ref: "14:35", title: "Make this city secure"),
        .init(n: 27, ref: "14:37", title: "Settle my offspring by Your House"),
        .init(n: 28, ref: "14:38", title: "You know what we conceal"),
        .init(n: 29, ref: "14:40", title: "Make me steadfast in prayer"),
        .init(n: 30, ref: "14:41", title: "Forgive me, my parents, believers"),
        .init(n: 31, ref: "18:10", title: "Grant us mercy from You"),
        .init(n: 32, ref: "23:109", title: "We believed, so forgive us"),
        .init(n: 33, ref: "25:65", title: "Avert the punishment of Hell"),
        .init(n: 34, ref: "25:74", title: "Comfort of eyes in family"),
        .init(n: 35, ref: "40:7", title: "Forgive those who repented"),
        .init(n: 36, ref: "40:8", title: "Admit them to Gardens of Eden"),
        .init(n: 37, ref: "59:10", title: "Forgive us and our brothers"),
        .init(n: 38, ref: "60:4", title: "In You we trust"),
        .init(n: 39, ref: "60:5", title: "Do not make us a trial for disbelievers"),
        .init(n: 40, ref: "66:8", title: "Perfect our light and forgive us"),
    ]
    /// 114 Hisn category titles; text licence-pending.
    public static let hisnCategories: [String] = [
        "When waking up", "When wearing a garment", "When wearing a new garment",
        "For the one who wears a new garment", "Before undressing", "Before entering the toilet",
        "After leaving the toilet", "Before wudu", "After wudu",
        "When leaving the home", "When entering the home", "Going to the mosque",
        "Entering the mosque", "Leaving the mosque", "Hearing the adhan",
        "After the adhan", "Opening dua of the prayer", "Bowing in prayer",
        "Rising from bowing", "Prostrating in prayer", "Between the two prostrations",
        "Prostration of recitation", "The tashahhud", "Blessings on the Prophet ﷺ in prayer",
        "After the tashahhud, before salam", "After the salam", "Istikhara — seeking guidance",
        "Morning remembrance", "Evening remembrance", "Before sleeping",
        "Turning over at night", "Alarm or fear during sleep", "Seeing a good dream",
        "Seeing a bad dream", "Qunut in witr", "After the witr prayer",
        "For anxiety and sorrow", "For distress", "Meeting an enemy or authority",
        "Fear of an unjust ruler", "Against an enemy", "Fear of shirk",
        "When something displeases you", "For debt", "In prayer and recitation against whispers",
        "When a matter becomes difficult", "For forgiveness of sins", "When struck by a calamity",
        "Condolence", "Placing the deceased in the grave", "After burying the deceased",
        "Visiting the graveyard", "When the wind blows", "Hearing thunder",
        "Seeking rain", "When it rains", "After rain",
        "Seeing the crescent moon", "Breaking the fast", "Before eating",
        "After eating", "For the host who served food", "Seeing the first fruit of the season",
        "When sneezing", "For the disbeliever who sneezes and praises Allah", "For a newly married couple",
        "Before marital relations", "When angry", "Seeing someone afflicted",
        "In a gathering", "Expiation of a gathering", "For the one who says “May Allah forgive you”",
        "For the one who does you a favour", "Protection from the Dajjal", "For the one who says “I love you for Allah”",
        "For the one who offers you wealth", "For the one who lends you money", "Fear of falling into shirk unknowingly",
        "For the one who says “May Allah bless you”", "Disliking omens", "Mounting a vehicle or animal",
        "When travelling", "Entering a town or city", "Entering the market",
        "When the mount stumbles", "For the traveller returning", "For the resident bidding the traveller farewell",
        "Glorifying Allah on a journey", "The traveller as dawn approaches", "Stopping at a place on a journey",
        "Returning from a journey", "Good or bad news", "Sending blessings on the Prophet ﷺ",
        "Spreading salam", "Returning salam to a non-Muslim", "Hearing a rooster crow or donkey bray",
        "Hearing dogs bark at night", "For the one you have insulted", "Praising a fellow Muslim",
        "When a Muslim praises you", "The talbiyah of Hajj and Umrah", "At the Black Stone",
        "Between the Yemeni corner and the Black Stone", "At Safa and Marwah", "On the Day of Arafah",
        "At the sacred monument", "Throwing the pebbles at the Jamarat", "When amazed or delighted",
        "When receiving good news", "Feeling pain in the body", "Fear of harming something with the eye",
        "When frightened", "Slaughtering an animal", "Repelling the devil’s whispers",
    ]
    public static func books(in category: String) -> [LibraryBook] {
        books.filter { $0.category == category } }
    public static func categoryLabel(_ key: String) -> String {
        switch key {
        case "tafsir": return "Tafsir"
        case "hadith": return "Hadith"
        case "causes": return "Causes of revelation"
        case "meanings": return "Meanings of words"
        case "grammar": return "Grammar"
        case "morphology": return "Morphology"
        case "balaghah": return "Balaghah"
        case "dua": return "Dua & adhkar"
        case "seerah": return "Seerah"
        case "foundations": return "Foundations"
        default: return key.capitalized } }
    public static let categoryKeys = ["tafsir", "hadith", "causes",
        "meanings", "grammar", "morphology", "balaghah", "dua",
        "seerah", "foundations"]
}
