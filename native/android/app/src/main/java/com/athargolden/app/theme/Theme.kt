package com.athargolden.app.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.athargolden.app.R
import com.athargolden.app.data.TayibaData
import com.athargolden.app.data.TayibaTheme

/**
 * Golden design language (blueprint section 2, approved 2026-12-15).
 *
 * Three fields, never blurred: light grey #F2F2F4 ground, white rounded cards, black bold
 * titles, bronze-brown primary ~#8A5A12, gold/brown icons (recording
 * of 2026-12-15). Mushaf cream #FBF3DC is scripture ONLY (audit fix:
 * no cream chrome); navy/gold reserved for original cover artwork. The mihrab arch appears only on the prayer hero/Qibla, the
 * reader surah heading/daily-ayah band, and completion states.
 *
 * Golden is the main design. Five launch packs are selectable in
 * Me -> Look & Feel; the remaining pack definitions are retained data,
 * polished later, absent from production selection. Original design
 * throughout: no copied name, artwork, medallion or calligraphy.
 */
data class ThemeTokens(
    val page: Color, val surface: Color, val card: Color, val header: Color,
    val primary: Color, val onPrimary: Color, val accent: Color, val gold: Color,
    val goldText: Color, val text: Color, val muted: Color, val border: Color,
    val mushafPage: Color = Color(0xFFFBF3DC), val mushafText: Color = Color(0xFF1A1A14),
    /** Deep end of the emerald frame gradient #04382B -> #064E3B. */
    val frameDeep: Color = Color(0xFF04382B),
    val sheet: Color = Color(0xFFFBF7EE),
    val primaryPressed: Color = Color(0xFF0B6B45),
    val onHeader: Color = Color.White,
    val hairlineCream: Color = Color(0xFFEFE3CC)
)

data class ThemePack(
    val id: String, val name: String, val source: String, val blurb: String,
    val isMain: Boolean, val light: ThemeTokens, val dark: ThemeTokens,
    val isLaunchPack: Boolean = false
) {
    fun tokens(darkMode: Boolean): ThemeTokens = if (darkMode) dark else light
}

/** Ornament rationing: a screen declares its level; components refuse
 *  ornament above it. L1 sacred, L2 devotional, L3 functional calm. */
enum class OrnamentLevel { L1_SACRED, L2_DEVOTIONAL, L3_FUNCTIONAL }

/** Spacing scale (dp) and radius family from the blueprint. */
object AtharSpacing {
    const val inlinePadding = 20
    const val cardPadding = 18
    const val tileGap = 12
    const val sectionGap = 28
    const val hubBottomPadding = 24
}

object AtharRadii {
    const val sheetTop = 24
    const val card = 20
    const val tile = 18
    const val button = 16
    const val input = 14
    const val archBand = 28
}

private fun c(hex: Long) = Color(hex)

private fun darkVariant(
    page: Long = 0xFF0A1510, card: Long = 0xFF12261B, header: Long = 0xFF04382B,
    primary: Long = 0xFF0E7A4A, accent: Long = 0xFFD9B84A
) = ThemeTokens(
    page = c(page), surface = c(0xFF0E2016), card = c(card), header = c(header),
    primary = c(primary), onPrimary = Color.White, accent = c(accent),
    gold = c(0xFFD9B84A), goldText = c(0xFFD9B84A), text = c(0xFFE8E3D0),
    muted = c(0xFFB9C9BC), border = c(0xFF1E4A3A),
    mushafPage = c(0xFF141A12), mushafText = c(0xFFE8E3D0),
    frameDeep = c(0xFF04382B), sheet = c(0xFF12261B),
    onHeader = c(0xFFE8E3D0), hairlineCream = c(0xFF1E4A3A)
)

private fun light(
    page: Long, surface: Long, header: Long, primary: Long, accent: Long,
    text: Long, muted: Long, border: Long, gold: Long = 0xFFC9A227,
    card: Long = surface
) = ThemeTokens(
    page = c(page), surface = c(surface), card = c(card), header = c(header),
    primary = c(primary), onPrimary = Color.White, accent = c(accent), gold = c(gold),
    goldText = c(0xFF755C08), text = c(text), muted = c(muted), border = c(border),
    frameDeep = c(header)
)

object ThemeCatalog {
    val all: List<ThemePack> = listOf(
        ThemePack("golden", "Golden", "Quran Tayiba — MAIN DESIGN",
            "Light grey ground, white cards, bronze-brown primary, cream for scripture only.", true,
            ThemeTokens(
                page = c(0xFFF2F2F4), surface = c(0xFFFFFFFF), card = c(0xFFFFFFFF),
                header = c(0xFFFFFFFF), primary = c(0xFF8A5A12), onPrimary = Color.White,
                accent = c(0xFFB8860B), gold = c(0xFFC9A227), goldText = c(0xFF8A5A12),
                text = c(0xFF111111), muted = c(0xFF6B6B70), border = c(0xFFE4E4E7),
                mushafPage = c(0xFFFBF3DC), mushafText = c(0xFF1A1A14),
                frameDeep = c(0xFF14264A), sheet = c(0xFFFFFFFF),
                primaryPressed = c(0xFF6E470D), onHeader = c(0xFF111111),
                hairlineCream = c(0xFFEFE3CC)
            ),
            darkVariant(), isLaunchPack = true),
        ThemePack("emerald-majeed", "Emerald Majeed", "Quran Majeed",
            "Fresh emerald, mint cards, friendly.", false,
            light(0xFFF3F9F1, 0xFFE6F4EA, 0xFF064E3B, 0xFF0E7A4A, 0xFFC9A227, 0xFF14231B, 0xFF3D5546, 0xFFD3E4D6),
            darkVariant(), isLaunchPack = true),
        ThemePack("athar-emerald", "Tayiba Emerald", "Quran Tayiba",
            "Calm prototype identity evolved: deep emerald, sand warmth.", false,
            light(0xFFE6F4EA, 0xFFF4FBF6, 0xFF04382B, 0xFF0B6B45, 0xFFC9A227, 0xFF14231B, 0xFF5F7267, 0xFFCBE6D4),
            darkVariant(), isLaunchPack = true),
        ThemePack("athkar-blue", "Athkar Blue", "Athkar",
            "Bright sky blue, calligraphic, simple.", false,
            light(0xFFE1F5FE, 0xFFF2FAFE, 0xFF0B5FA5, 0xFF1B9BD8, 0xFF0B5FA5, 0xFF0C2B3E, 0xFF5E7A8C, 0xFFB3E5FC),
            darkVariant(0xFF06131D, 0xFF0D2233, 0xFF083A63, 0xFF1B9BD8, 0xFF4FC3F7)),
        ThemePack("deen-black", "Deen Black", "Deen",
            "Minimal monochrome, high contrast.", false,
            light(0xFFFFFFFF, 0xFFF5F5F5, 0xFF0A0A0A, 0xFF0A0A0A, 0xFFC9A227, 0xFF0A0A0A, 0xFF5A5A5A, 0xFFE2E2E2),
            darkVariant(0xFF0A0A0A, 0xFF1C1C1E, 0xFF000000, 0xFFFFFFFF, 0xFFC9A227), isLaunchPack = true),
        ThemePack("nihayet-night", "NihAyet Night", "NihAyet",
            "Mihrab-arch quiet: deep green, gold, cream.", false,
            light(0xFFF7F3E3, 0xFFFFFDF4, 0xFF07332A, 0xFF0E7A4A, 0xFFC9A227, 0xFF17352C, 0xFF5F7267, 0xFFDCD2AC),
            darkVariant(0xFF0E2A23, 0xFF1A4436, 0xFF081B15, 0xFFC9A227, 0xFFE8C766), isLaunchPack = true),
        ThemePack("huzur-calm", "Huzur Calm", "Huzur",
            "Soft sage and sand, spacious, sleep-friendly.", false,
            light(0xFFF4EFE6, 0xFFFBF8F1, 0xFF2E4A38, 0xFF4A7C59, 0xFF7FA98C, 0xFF22301F, 0xFF71806E, 0xFFDCE6DA, 0xFFB9975B),
            darkVariant(0xFF10160F, 0xFF1B261A, 0xFF16241A, 0xFF4A7C59, 0xFFA8C3A0)),
        ThemePack("tarteel-flow", "Tarteel Flow", "Tarteel",
            "Energetic green-to-blue, AI/hifz-forward.", false,
            light(0xFFE6FBF2, 0xFFF4FFFA, 0xFF00796B, 0xFF00A884, 0xFF1E90FF, 0xFF0C2E2A, 0xFF5E7F7A, 0xFFB2EBE0),
            darkVariant(0xFF04150F, 0xFF0C2B24, 0xFF004D40, 0xFF2ED573, 0xFF1E90FF)),
        ThemePack("khatmah-noir", "Khatmah Noir", "Khatmah",
            "Focused wird minimalism: black, bright green sparingly.", false,
            light(0xFFFFFFFF, 0xFFF4F4F4, 0xFF111111, 0xFF0E7A4A, 0xFF39FF64, 0xFF111111, 0xFF666666, 0xFFE0E0E0),
            darkVariant(0xFF111111, 0xFF222222, 0xFF000000, 0xFF39FF64, 0xFF39FF64)),
        ThemePack("imuslim-teal", "iMuslim Teal", "iMuslim360",
            "Teal-to-blue crescent/book calm.", false,
            light(0xFFE0F2F1, 0xFFF2FAF9, 0xFF004D5A, 0xFF159A8C, 0xFF2477C8, 0xFF0F2E33, 0xFF5B7A80, 0xFFB2DFDB),
            darkVariant(0xFF04181C, 0xFF0B2E33, 0xFF00323C, 0xFF159A8C, 0xFF2477C8)),
        ThemePack("ayahdeck-medallion", "AyahDeck Medallion", "AyahDeck",
            "Card-deck medallion headers, ornate gold on deep green.", false,
            light(0xFFF3EAD3, 0xFFFBF6E9, 0xFF064E3B, 0xFF0B6B45, 0xFFD4AF37, 0xFF1E2A24, 0xFF6B7A70, 0xFFE7D9AE, 0xFFD4AF37),
            darkVariant(0xFF0B3D2E, 0xFF155C43, 0xFF07281E, 0xFFD4AF37, 0xFFE8C766)),
        ThemePack("ihsan-navy", "Ihsan Navy", "Ihsan Flow",
            "Geometric-star navy and silver, Fajr discipline.", false,
            light(0xFFE8EEF7, 0xFFF5F8FC, 0xFF123B8F, 0xFF1B3A6B, 0xFF4A7FC2, 0xFF12233F, 0xFF5E718C, 0xFFC5D3E8),
            darkVariant(0xFF060F22, 0xFF10233F, 0xFF0E2142, 0xFF4A7FC2, 0xFFC9A227)),
        ThemePack("islambook-colour", "Islambook Colour", "Islambook",
            "Colourful community warmth, restrained.", false,
            light(0xFFFFF4EC, 0xFFFFF9F4, 0xFF1593C9, 0xFFC2185B, 0xFF1593C9, 0xFF33131F, 0xFF7A5E6A, 0xFFF8BBD0),
            darkVariant(0xFF160A12, 0xFF2A1420, 0xFF0B4A63, 0xFFE91E63, 0xFF1593C9)),
        ThemePack("muslim-green", "Muslim Green", "Muslim App",
            "Practical map/pin green with mint.", false,
            light(0xFFE8F5E9, 0xFFF4FBF4, 0xFF14532D, 0xFF3FA46A, 0xFF2E9E5B, 0xFF14301E, 0xFF5F7A68, 0xFFC8E6C9),
            darkVariant(0xFF071A0E, 0xFF122A1A, 0xFF0B3319, 0xFF3FA46A, 0xFF3FA46A)),
        ThemePack("dua-gold", "Dua Gold", "Dua & Azkar",
            "Elegant silhouette minimalism: gold, black, cream.", false,
            light(0xFFF5EEDD, 0xFFFFFDF5, 0xFF1A1A1A, 0xFF8D6E63, 0xFFD9B36A, 0xFF2E211C, 0xFF7A6A62, 0xFFE0D2B8, 0xFFD9B36A),
            darkVariant(0xFF12100C, 0xFF211D16, 0xFF000000, 0xFFD9B36A, 0xFFD9B36A)),
        ThemePack("muna-green", "Muna Green", "Muslim Muna",
            "Friendly live/community green, yellow crescent accent.", false,
            light(0xFFE6F7EE, 0xFFF4FCF7, 0xFF005C3A, 0xFF12A66A, 0xFFFFD93B, 0xFF0E2E1F, 0xFF5E7F6E, 0xFFB9E8CF),
            darkVariant(0xFF041A10, 0xFF0C2E1E, 0xFF003D27, 0xFF12A66A, 0xFFFFD93B)),
        ThemePack("night-tahajjud", "Night / Tahajjud", "Quran Tayiba + all dark modes",
            "True dark OLED, near-black emerald, Fajr-safe.", false,
            ThemeTokens(
                page = c(0xFF101613), surface = c(0xFF141A12), card = c(0xFF1A2118),
                header = c(0xFF04150F), primary = c(0xFF0B4A36), onPrimary = c(0xFFE8E3D0),
                accent = c(0xFFB9974A), gold = c(0xFFB9974A), goldText = c(0xFFD9B84A),
                text = c(0xFFD8D2C0), muted = c(0xFF9AA79B), border = c(0xFF243028),
                mushafPage = c(0xFF101613), mushafText = c(0xFFD8D2C0)
            ),
            darkVariant(0xFF04150F, 0xFF0C1F16, 0xFF020B07, 0xFF0B4A36, 0xFFB9974A))
    )

    /** Five launch packs, executed completely; the rest are retained data. */
    val launchPacks: List<ThemePack> get() = all.filter { it.isLaunchPack }

    fun pack(id: String): ThemePack = all.firstOrNull { it.id == id } ?: all.first()

    /**
     * Quran Tayiba theme as a design pack: bg/text/accent/border
     * from Tayiba, scripture cream/gold preserved so the printed
     * Mushaf and Golden furniture keep their meaning.
     */
    fun tayibaPack(theme: TayibaTheme): ThemePack {
        val tokens = ThemeTokens(
            page = Color(theme.bg),
            surface = Color(theme.bg),
            card = if (theme.dark) Color(theme.bg).copy(alpha = 1f)
                else Color.White,
            header = Color(theme.bg),
            primary = Color(theme.accent),
            onPrimary = if (theme.dark) Color(0xFF141414) else Color.White,
            accent = Color(theme.accent),
            gold = c(0xFFC9A227), goldText = Color(theme.accent),
            text = Color(theme.text),
            muted = Color(theme.text).copy(alpha = 0.62f),
            border = Color(theme.border),
            mushafPage = if (theme.dark) c(0xFF141A12) else c(0xFFFBF3DC),
            mushafText = if (theme.dark) c(0xFFE8E3D0) else c(0xFF1A1A14),
            frameDeep = c(0xFF14264A),
            sheet = Color(theme.bg),
            primaryPressed = Color(theme.accent),
            onHeader = Color(theme.text),
            hairlineCream = Color(theme.border)
        )
        return ThemePack(
            "tayiba-${theme.id}", theme.label, "Quran Tayiba",
            "Quran Tayiba theme.", false, tokens, tokens
        )
    }

    /** Selected Tayiba theme id ("" = Golden main, "system" = OS). */
    fun tayibaTheme(id: String, systemDark: Boolean): TayibaTheme? = when (id) {
        "" -> null
        "system" -> TayibaData.theme(if (systemDark) "dark" else "light")
        else -> TayibaData.theme(id)
    }

    /** Production selection: a retained (non-launch) pack never applies. */
    fun productionPack(id: String): ThemePack =
        launchPacks.firstOrNull { it.id == id } ?: all.first()
}

/** Tajweed colours are theme-invariant hues, night-lightened in the reader. */
object TajweedColors {
    val madd = Color(0xFFC0392B)
    val ghunnah = Color(0xFF0E7A6B)
    val qalqalah = Color(0xFF1D5FA8)
    val idgham = Color(0xFF7B2D8B)
    val ikhfa = Color(0xFFA85B00)
    val silent = Color(0xFF5B6572)
}

val LocalTokens = staticCompositionLocalOf { ThemeCatalog.all.first().light }

/**
 * The exact Quran face (Mohammed, 2026-12-15): KFGQPC Uthmanic Hafs
 * V22, bundled at res/font/uthmanic_hafs.ttf — the same font as the
 * reference Mushaf (very large, thin strokes, elongated joins). This
 * is the ONLY family for Quran/Arabic scripture text anywhere in the
 * app: no Amiri, no platform serif/Naskh fallback. Customisation in
 * Settings -> Appearance changes size, Mushaf edition and page
 * colour, never the face. Verify KFGQPC EULA before release.
 */
val UthmanicHafsFamily = FontFamily(Font(R.font.uthmanic_hafs))

/**
 * Arabic-first type, always in [UthmanicHafsFamily]; Arabic is always
 * one shaped string, never letter-spaced or split per letter.
 */
object AtharType {
    fun quran(sizeSp: Float): TextStyle = TextStyle(
        fontFamily = UthmanicHafsFamily, fontSize = sizeSp.sp,
        lineHeight = (sizeSp * 1.9f).sp
    )

    fun devotional(sizeSp: Float = 26f): TextStyle = TextStyle(
        fontFamily = UthmanicHafsFamily, fontSize = sizeSp.sp,
        lineHeight = (sizeSp * 1.9f).sp
    )

    val counterPhrase: TextStyle = devotional(36f)
}

@Composable
fun AtharGoldenTheme(pack: ThemePack, darkMode: Boolean, content: @Composable () -> Unit) {
    val t = pack.tokens(darkMode)
    val scheme = if (darkMode) darkColorScheme(
        primary = t.primary, onPrimary = t.onPrimary, secondary = t.accent,
        background = t.page, onBackground = t.text, surface = t.card,
        onSurface = t.text, surfaceVariant = t.surface, onSurfaceVariant = t.muted,
        outline = t.border
    ) else lightColorScheme(
        primary = t.primary, onPrimary = t.onPrimary, secondary = t.accent,
        background = t.page, onBackground = t.text, surface = t.card,
        onSurface = t.text, surfaceVariant = t.surface, onSurfaceVariant = t.muted,
        outline = t.border
    )
    // Latin scale from the blueprint; Arabic styles live in AtharType.
    val typography = Typography(
        headlineLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 28.sp, lineHeight = 32.sp),
        headlineMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 22.sp, lineHeight = 26.sp),
        titleLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 22.sp, lineHeight = 26.sp),
        titleMedium = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 17.sp, lineHeight = 22.sp),
        bodyLarge = TextStyle(fontSize = 16.sp, lineHeight = 24.sp),
        bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 20.sp),
        bodySmall = TextStyle(fontSize = 12.5.sp, lineHeight = 16.sp),
        labelLarge = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 14.sp, lineHeight = 18.sp),
        labelSmall = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 11.5.sp, lineHeight = 14.sp)
    )
    CompositionLocalProvider(LocalTokens provides t) {
        MaterialTheme(colorScheme = scheme, typography = typography, content = content)
    }
}
