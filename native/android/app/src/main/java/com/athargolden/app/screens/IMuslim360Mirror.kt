package com.athargolden.app.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.ContentData
import com.athargolden.app.model.WordMark
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.WhiteCard
import kotlin.math.ceil

/**
 * iMuslim360 website-batch mirror (Android native, 2026-12-15):
 * original equivalents only — behaviour/scope mirrored, no copied
 * name-as-brand, artwork, translations, tafsir, i'rab or audio.
 * Shared pieces reused by the Mushaf reader, the study reader, the
 * ayah sheets, Dashboard and Tools so each behaviour exists once:
 * one-touch font zoom, recitation follow-along controls, labelled
 * tafsir + i'rab ayah-sheet sections, and hifz/khatmah daily
 * progress. Unlicensed corpora stay honestly labelled as pending;
 * nothing here invents sacred text.
 */

// ------------------------------------------------------------- font zoom

/** Reference Arabic size the Mushaf block is laid out around. */
const val READER_FONT_REFERENCE_SP = 28f

/** One tap of A−/A+ moves the Arabic size by this many sp. */
const val READER_FONT_STEP_SP = 2f

/**
 * One-touch font zoom: A− / current size (tap = reset to the 28sp
 * reference) / A+, persisted immediately via [AppStore.setArabicFontSize]
 * (clamped 18–44sp there) so the Mushaf text leaf, study reader and
 * Memorise words all follow. The printed Madinah SVG leaf keeps its
 * exact printed proportions — pinch zoom covers that leaf, and the
 * caption says so wherever this row is shown on the Mushaf.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FontZoomRow(store: AppStore, showCaption: Boolean = false) {
    val t = LocalTokens.current
    val size = store.arabicFontSize
    val percent = (size / READER_FONT_REFERENCE_SP * 100).toInt()
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.semantics {
                contentDescription =
                    "Arabic font zoom, currently ${size.toInt()} sp, $percent percent"
            }
        ) {
            OutlinePill("A−") {
                store.setArabicFontSize(size - READER_FONT_STEP_SP)
            }
            OutlinePill(
                "A ${size.toInt()}sp · $percent%",
                selected = size == READER_FONT_REFERENCE_SP
            ) { store.setArabicFontSize(READER_FONT_REFERENCE_SP) }
            OutlinePill("A+") {
                store.setArabicFontSize(size + READER_FONT_STEP_SP)
            }
        }
        if (showCaption) {
            Text(
                "One touch per step; tap the size to reset. Applies to " +
                    "the text pages and study reader — the printed page " +
                    "keeps its exact proportions (pinch to zoom it).",
                color = t.muted, style = MaterialTheme.typography.bodySmall
            )
        }
    }
}

// ------------------------------------------------------- follow-along

/** Persisted follow-along preference (highlight tracks recitation). */
fun AppStore.followAlongHighlight(): Boolean = flag("followAlongHighlight", true)

fun AppStore.setFollowAlongHighlight(v: Boolean) =
    setFlag("followAlongHighlight", v)

/** Persisted repeat-current-ayah preference for recitation. */
fun AppStore.repeatAyah(): Boolean = flag("repeatAyah", false)

fun AppStore.setRepeatAyah(v: Boolean) = setFlag("repeatAyah", v)

/**
 * Recitation follow-along controls: previous ayah, play/pause, next
 * ayah, follow-highlight toggle and repeat-ayah toggle. The caller
 * owns playback; [playingRef] is the ayah currently sounding ("" =
 * none) and is what the reader highlights while follow is on.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FollowAlongBar(
    playingRef: String,
    followAlong: Boolean,
    repeatAyah: Boolean,
    onPrevious: () -> Unit,
    onTogglePlay: () -> Unit,
    onNext: () -> Unit,
    onToggleFollow: (Boolean) -> Unit,
    onToggleRepeat: (Boolean) -> Unit
) {
    val t = LocalTokens.current
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinePill("‹ Prev ayah") { onPrevious() }
            OutlinePill(
                if (playingRef.isNotBlank()) "❚❚ Pause $playingRef"
                else "▶ Follow-along",
                selected = playingRef.isNotBlank()
            ) { onTogglePlay() }
            OutlinePill("Next ayah ›") { onNext() }
            OutlinePill(
                if (followAlong) "Highlight: following" else "Highlight: off",
                selected = followAlong
            ) { onToggleFollow(!followAlong) }
            OutlinePill(
                if (repeatAyah) "Repeat ayah: on" else "Repeat ayah: off",
                selected = repeatAyah
            ) { onToggleRepeat(!repeatAyah) }
        }
        Text(
            when {
                playingRef.isNotBlank() && followAlong ->
                    "Reciting $playingRef — the highlight follows ayah " +
                        "by ayah" +
                        if (repeatAyah) ", repeating this ayah." else "."
                playingRef.isNotBlank() ->
                    "Reciting $playingRef — highlight stays where you left it."
                else ->
                    "Play and the recitation advances ayah by ayah, " +
                        "highlighting each one as it sounds."
            },
            color = t.muted, style = MaterialTheme.typography.bodySmall
        )
    }
}

// ---------------------------------------------- ayah sheet: tafsir/i'rab

/**
 * Labelled tafsir + i'rab sections for the ayah sheet. The selected
 * tafsir book is switchable here (persisted, same catalogue as Study
 * and Reader settings); its text, and the i'rab (grammar/morphology)
 * annotation, appear only from a licensed, reviewed source — until
 * then both sections say exactly that instead of showing invented
 * commentary. Word-by-word marking is live today in Memorise mode.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AyahStudySections(
    store: AppStore,
    ref: String,
    onOpenStudy: (() -> Unit)? = null
) {
    val t = LocalTokens.current
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        // ---- Tafsir (labelled, book switchable, text licensed-pending)
        Box(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp))
                .background(t.surface)
                .border(1.dp, t.border, RoundedCornerShape(16.dp))
                .padding(14.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "Tafsir", color = t.text, fontWeight = FontWeight.Bold,
                        style = MaterialTheme.typography.titleMedium,
                        modifier = Modifier.weight(1f)
                    )
                    StudyBadge("Licensed text pending")
                }
                Text(
                    "${store.tafsirName} · $ref",
                    color = t.primary, fontWeight = FontWeight.SemiBold
                )
                Text(
                    "Commentary for this ayah opens here once the " +
                        "licensed text of the selected book is in place, " +
                        "with its source and review badge. No commentary " +
                        "is generated or copied in the meantime — the " +
                        "translation above is the live text today.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ContentData.tafsirSample.forEach { name ->
                        OutlinePill(name, selected = store.tafsirName == name) {
                            store.setTafsir(name)
                        }
                    }
                }
            }
        }
        // ---- I'rab (labelled, licensed-pending; words live in Memorise)
        Box(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp))
                .background(t.surface)
                .border(1.dp, t.border, RoundedCornerShape(16.dp))
                .padding(14.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "I'rab — grammar & morphology",
                        color = t.text, fontWeight = FontWeight.Bold,
                        style = MaterialTheme.typography.titleMedium,
                        modifier = Modifier.weight(1f)
                    )
                    StudyBadge("Licensed source pending")
                }
                Text(
                    "Word-by-word parsing for $ref (case endings, roots, " +
                        "verb forms) joins from a licensed, reviewed " +
                        "i'rab source; it is never machine-invented. " +
                        "Today you can mark each word mastered / needs " +
                        "work in Memorise mode, and the marks are kept " +
                        "for this exact ayah.",
                    color = t.muted, style = MaterialTheme.typography.bodyMedium
                )
                if (onOpenStudy != null) {
                    OutlinePill("Open Study desk") { onOpenStudy() }
                }
            }
        }
    }
}

@Composable
private fun StudyBadge(text: String) {
    val t = LocalTokens.current
    Box(
        Modifier.clip(RoundedCornerShape(50))
            .background(t.gold.copy(alpha = 0.16f))
            .border(1.dp, t.gold.copy(alpha = 0.55f), RoundedCornerShape(50))
            .padding(horizontal = 10.dp, vertical = 4.dp)
            .semantics { contentDescription = text }
    ) {
        Text(
            text, color = t.goldText, fontSize = 11.sp,
            fontWeight = FontWeight.Bold
        )
    }
}

// ------------------------------------------- hifz + khatmah daily progress

/**
 * Today's hifz/khatmah progress from the real on-device logs only:
 * pages opened today (readingLog), the khatmah wird target for the
 * chosen plan length, memorise passages due for review (spaced
 * 1/3/14-day schedule), and word marks. Descriptive, never a streak
 * or a score.
 */
data class DailyWorshipProgress(
    val pagesToday: Int,
    val wirdTargetPages: Int,
    val khatmahPage: Int,
    val memoDue: Int,
    val memoTotal: Int,
    val wordsMastered: Int,
    val wordsNeedsWork: Int
) {
    val wirdFraction: Float
        get() = if (wirdTargetPages <= 0) 0f
        else (pagesToday.toFloat() / wirdTargetPages).coerceIn(0f, 1f)
    val khatmahFraction: Float get() = (khatmahPage / 604f).coerceIn(0f, 1f)
}

fun dailyWorshipProgress(store: AppStore, todayKey: String): DailyWorshipProgress {
    val now = System.currentTimeMillis()
    return DailyWorshipProgress(
        pagesToday = store.readingLog[todayKey]?.size ?: 0,
        wirdTargetPages = ceil(604.0 / store.khatmahDays.coerceAtLeast(1))
            .toInt().coerceAtLeast(1),
        khatmahPage = store.khatmahPage,
        memoDue = store.memoPassages.count { entry ->
            (entry.split('|').getOrNull(4)?.toLongOrNull() ?: 0L) <= now
        },
        memoTotal = store.memoPassages.size,
        wordsMastered = store.wordMarks.values.count { it == WordMark.MASTERED },
        wordsNeedsWork = store.wordMarks.values.count { it == WordMark.NEEDS_WORK }
    )
}

/** Morning/evening set completed today (per-set flag + legacy key). */
fun azkarDoneToday(store: AppStore, todayKey: String, setKey: String): Boolean =
    store.flag("azkarDone:$todayKey-$setKey") ||
        store.azkarDoneKey == "$todayKey-$setKey"

/**
 * Hifz + khatmah daily-progress card with doors to Hifz, Memorise
 * and the Khatmah plan. Shared by Dashboard and Tools.
 */
@Composable
fun HifzKhatmahDailyCard(
    store: AppStore,
    todayKey: String,
    wirdDone: Boolean,
    onHifz: () -> Unit,
    onMemorise: () -> Unit,
    onKhatmah: () -> Unit
) {
    val t = LocalTokens.current
    val p = dailyWorshipProgress(store, todayKey)
    WhiteCard {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(
                    "Hifz & khatmah today", color = t.text, fontSize = 17.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    when {
                        wirdDone -> "Today's wird complete ✓ — may it be accepted"
                        p.pagesToday > 0 ->
                            "${p.pagesToday} of ≈${p.wirdTargetPages} wird " +
                                "pages opened today"
                        else ->
                            "Today's wird is ≈${p.wirdTargetPages} pages " +
                                "(${store.khatmahDays}-day plan)"
                    },
                    color = t.muted
                )
            }
            Text(
                "${(p.khatmahFraction * 100).toInt()}%",
                color = t.primary, fontSize = 20.sp, fontWeight = FontWeight.Bold
            )
        }
        LinearProgressIndicator(
            progress = { if (wirdDone) 1f else p.wirdFraction },
            color = t.primary, trackColor = t.border,
            modifier = Modifier.fillMaxWidth().height(6.dp)
                .clip(RoundedCornerShape(50))
                .semantics {
                    contentDescription =
                        "Today's wird ${p.pagesToday} of ${p.wirdTargetPages} pages"
                }
        )
        Text(
            "Khatmah page ${p.khatmahPage} of 604 · " +
                when {
                    p.memoTotal == 0 ->
                        "no memorise passages yet — add your first in Memorise"
                    p.memoDue > 0 ->
                        "${p.memoDue} of ${p.memoTotal} memorise passage(s) " +
                            "due for review"
                    else ->
                        "${p.memoTotal} memorise passage(s), none due today"
                } +
                " · ${p.wordsMastered} word(s) mastered, " +
                "${p.wordsNeedsWork} needs work",
            color = t.muted, style = MaterialTheme.typography.bodyMedium
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinePill("Hifz") { onHifz() }
            Spacer(Modifier.width(0.dp))
            OutlinePill(
                if (p.memoDue > 0) "Review ${p.memoDue} due" else "Memorise"
            ) { onMemorise() }
            OutlinePill("Khatmah plan") { onKhatmah() }
        }
    }
}
