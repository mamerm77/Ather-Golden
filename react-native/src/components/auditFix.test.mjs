/**
 * Audit-fix tests 2026-12-16 (C1/H1-H8/M1/M2/M10).
 * Run from react-native/: node --test src/components/auditFix.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  applyColorScheme, darkVariantOf, isRtlLanguage, resolveDark,
  themeById, translateCore,
} from '../theme/themes.ts';
import {
  aladhanTimingsUrl, applyPrayerOffsets, asrSchool, hizbForPage,
  juzStartPage, pageForAyah, resolvePrayerMethod, rolloverTodayState,
  shiftTiming, todayKeyInTimeZone, JUZ_START_PAGES,
  SURAH_START_PAGES, SURAH_AYAH_COUNTS,
} from '../services/prayerTime.ts';
import {
  clampHijriAdjust, formatHijri, hijriMonthDays, hijriParts,
} from '../services/tayiba/hijri.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('H1 ar/ur/fa/he (+ku) are RTL and core labels translate', () => {
  for (const l of ['العربية', 'اردو', 'فارسی', 'עברית', 'کوردی'])
    assert.equal(isRtlLanguage(l), true, l);
  for (const l of ['English', 'Français', 'Bahasa', undefined])
    assert.equal(isRtlLanguage(l), false, String(l));
  assert.equal(translateCore('العربية', 'Quran'), 'القرآن');
  assert.equal(translateCore('اردو', 'Settings'), 'ترتیبات');
  assert.equal(translateCore('فارسی', 'Books'), 'کتاب‌ها');
  assert.equal(translateCore('עברית', 'Tools'), 'כלים');
  // Untranslated language/key falls back to English, never blank.
  assert.equal(translateCore('Français', 'Quran'), 'Quran');
  assert.equal(translateCore('العربية', 'No such key'), 'No such key');
});

test('H2 dark mode + colour scheme resolve into the theme', () => {
  assert.equal(resolveDark({ darkMode: 'Always dark' }, 'light', 12), true);
  assert.equal(resolveDark({ darkMode: 'Auto by device' }, 'dark', 12), true);
  assert.equal(resolveDark({ darkMode: 'Auto by device' }, 'light', 12), false);
  assert.equal(resolveDark({ darkMode: 'Auto at sunset' }, 'light', 19), true);
  assert.equal(resolveDark({ darkMode: 'Auto at sunset' }, 'light', 12), false);
  assert.equal(resolveDark({ darkMode: 'Off' }, 'dark', 23), false);
  assert.equal(resolveDark({ autoDarkByDevice: true }, 'dark', 12), true);
  const golden = themeById('golden');
  const green = applyColorScheme(golden, 'green');
  assert.equal(green.primary, '#1E7A4C');
  assert.equal(green.mushaf, golden.mushaf); // scripture never re-tinted
  assert.equal(applyColorScheme(golden, 'beige'), golden);
  assert.equal(applyColorScheme(golden, 'bogus'), golden);
  const darkGreen = applyColorScheme(darkVariantOf(golden), 'green');
  assert.equal(darkGreen.primary, '#7FC97F'); // legible on dark cards
});

test('H3 prayer method/Asr/offsets actually apply', () => {
  assert.deepEqual(resolvePrayerMethod('karachi', 8, 'UAE method'),
    { method: 1, label: 'Karachi method', applied: true });
  assert.equal(resolvePrayerMethod('', 8, 'UAE method').method, 8);
  assert.equal(resolvePrayerMethod('custom', 8, 'UAE').methodSettings,
    '18,null,18');
  assert.equal(asrSchool('Hanafi'), 1);
  assert.equal(asrSchool('Standard (Shafi‘i)'), 0);
  const url = aladhanTimingsUrl('Dubai', 'UAE',
    resolvePrayerMethod('isna', 8, 'UAE'), 1);
  assert.match(url, /method=2&school=1/);
  assert.equal(shiftTiming('05:33', 5), '05:38');
  assert.equal(shiftTiming('00:02', -5), '23:57');
  const out = applyPrayerOffsets(
    { Fajr: '05:33', Sunrise: '06:53', Isha: '18:54' },
    { offset_Fajr: 5, offset_Isha: -10, offset_Sunrise: 30 });
  assert.equal(out.Fajr, '05:38');
  assert.equal(out.Isha, '18:44');
  assert.equal(out.Sunrise, '06:53'); // boundary never offset
});

test('H3 Hijri adjustment shifts the converted date', () => {
  const d = new Date(Date.UTC(2026, 11, 16, 12));
  const base = hijriParts(d, 0);
  const plus = hijriParts(d, 1);
  assert.notDeepEqual(plus, base);
  assert.equal(clampHijriAdjust(9), 2);
  assert.equal(clampHijriAdjust(-9), -2);
  assert.match(formatHijri(d, 0), /AH$/);
  assert.ok(hijriMonthDays(d, 1).length >= 29);
});

test('H4 today-state is date-keyed and rolls over', () => {
  const stale = {
    prayed: { Fajr: true }, athkarDone: { morning: 3 },
    prayedDate: '2026-12-15', athkarDate: '2026-12-15',
  };
  const rolled = rolloverTodayState(stale, '2026-12-16');
  assert.deepEqual(rolled.prayed, {});
  assert.deepEqual(rolled.athkarDone, {});
  assert.equal(rolled.prayedDate, '2026-12-16');
  const today = { ...stale, prayedDate: '2026-12-16',
    athkarDate: '2026-12-16' };
  assert.equal(rolloverTodayState(today, '2026-12-16'), today);
  // Legacy unstamped state is kept once and stamped today.
  const legacy = { prayed: { Fajr: true }, athkarDone: {} };
  const stamped = rolloverTodayState(legacy, '2026-12-16');
  assert.deepEqual(stamped.prayed, { Fajr: true });
  assert.equal(stamped.prayedDate, '2026-12-16');
  assert.match(todayKeyInTimeZone(new Date(), 'Asia/Dubai'),
    /^\d{4}-\d{2}-\d{2}$/);
});

test('M1 hizb derived per page; M10 real juz starts + ayah page', () => {
  assert.equal(hizbForPage(1, 1).label, 'Hizb 1 · Quarter 1');
  assert.equal(hizbForPage(604, 240).label, 'Hizb 60 · Quarter 4');
  const est = hizbForPage(300, null);
  assert.equal(est.exact, false);
  assert.match(est.label, /approx/);
  assert.ok(est.hizb >= 29 && est.hizb <= 32);
  assert.equal(juzStartPage(1), 1);
  assert.equal(juzStartPage(2), 22); // not (2-1)*20+1 = 21
  assert.equal(juzStartPage(30), 582);
  assert.deepEqual(pageForAyah(2, 1), { page: 2, exact: true });
  const mid = pageForAyah(2, 255); // Ayat al-Kursi, printed p.42
  assert.equal(mid.exact, false);
  assert.ok(mid.page >= 38 && mid.page <= 46, `page ${mid.page}`);
  assert.equal(pageForAyah(114, 6).page, 604);
});

test('division tables cannot drift from goldenGaps/surahs', () => {
  const gaps = read('./goldenGaps.ts');
  const juz = gaps.match(/JUZ_START_PAGES = \[([\d,\s]+)\]/)[1]
    .split(',').map((x) => Number(x.trim())).filter(Boolean);
  assert.deepEqual([...JUZ_START_PAGES], juz);
  const surahs = read('../data/surahs.ts');
  const rows = [...surahs.matchAll(
    /\{n:(\d+),name:"[^"]*",ayahs:(\d+),page:(\d+)/g)];
  assert.equal(rows.length, 114);
  assert.deepEqual([...SURAH_START_PAGES], rows.map((r) => Number(r[3])));
  assert.deepEqual([...SURAH_AYAH_COUNTS], rows.map((r) => Number(r[2])));
});

test('C1/H6/H8/M2 reader + cover source guards', () => {
  const reader = read('../screens/MushafReader.tsx');
  // Cover lands full-screen; carousel only behind Copies affordance.
  assert.match(reader, /Closed Mushaf cover/);
  assert.match(reader, /showCopies && \(/);
  assert.ok(reader.indexOf('Closed Mushaf cover') <
    reader.indexOf('<CopiesCarousel'));
  // Safe-area container + measured layout drives geometry.
  assert.match(reader, /<SafeInsets>/);
  assert.match(reader, /readerChromeGeometry\(layoutH\)/);
  // 44pt hit targets via hitSlop helper.
  assert.match(reader, /const hit44 =/);
  assert.match(reader, /hitSlop=\{hit44\(/);
  // Pages 1-2 zoom exemption in fallback sizing + face.
  assert.match(reader, /pos === 1 \|\| pos === 2 \? 1 : fontZoom\.scale/);
  assert.match(reader, /effectiveZoom = pos === 1 \|\| pos === 2 \? 1/);
  // Hizb pill no longer conditional on a mid-page quarter change.
  assert.match(reader, /hizbForPage\(pos, first\?\.hizbQuarter\)/);
  const ui = read('./ui.tsx');
  assert.match(ui, /env\(safe-area-inset-top\)/);
  assert.match(ui, /SafeAreaView/);
});
