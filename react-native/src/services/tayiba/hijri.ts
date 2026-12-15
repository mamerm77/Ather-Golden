// Merged from Quran Tayiba (src/lib/hijri.ts) — Hijri calendar. Logic unchanged
// except platform guards noted inline; UI lives in src/screens/Tayiba.tsx.
const CAL = "islamic-umalqura";
export const HIJRI_MONTHS = ["Muharram", "Safar", "Rabiʿ al-Awwal", "Rabiʿ al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Shaʿban", "Ramadan", "Shawwal", "Dhu al-Qaʿdah", "Dhu al-Hijjah"];

/** Audit fix 2026-12-16 (H3): the Settings Hijri adjustment
 *  (-2..+2 days, moon-sighting correction) is actually applied:
 *  every helper takes `adjust` and shifts the Gregorian day before
 *  converting, so month boundaries and events move with it. */
export const clampHijriAdjust = (n: unknown): number =>
  Math.max(-2, Math.min(2, Math.round(Number(n) || 0)));

export function hijriParts(d: Date, adjust = 0) {
  const shifted = adjust ? new Date(d.getTime() + clampHijriAdjust(adjust) * 86400000) : d;
  const p = new Intl.DateTimeFormat("en-u-ca-" + CAL, { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" }).formatToParts(shifted);
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value.replace(/\D/g, ""));
  return { day: g("day"), month: g("month"), year: g("year") };
}

/** Noon UTC of a calendar day, so time zones never shift the date. */
export const dayUTC = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d, 12));
export const todayUTC = (now: Date) => dayUTC(now.getFullYear(), now.getMonth(), now.getDate());
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

/** All Gregorian days in the Hijri month containing `d`. */
export function hijriMonthDays(d: Date, adjust = 0) {
  let start = d;
  while (hijriParts(start, adjust).day !== 1) start = addDays(start, -1);
  const days: Date[] = [];
  for (let x = start; days.length < 31; x = addDays(x, 1)) { if (days.length && hijriParts(x, adjust).day === 1) break; days.push(x); }
  return days;
}

/** "12 Jumada al-Akhirah 1448 AH" with the adjustment applied. */
export function formatHijri(d: Date, adjust = 0): string {
  const h = hijriParts(d, adjust);
  return `${h.day} ${HIJRI_MONTHS[h.month - 1] ?? ""} ${h.year} AH`;
}
export const shiftMonth = (days: Date[], dir: 1 | -1) => (dir === 1 ? addDays(days[days.length - 1], 1) : addDays(days[0], -1));

export const EVENTS: { month: number; day: number; name: string; note?: string }[] = [
  { month: 1, day: 1, name: "Islamic New Year" },
  { month: 1, day: 10, name: "Day of ʿAshura" },
  { month: 9, day: 1, name: "Ramadan begins" },
  { month: 9, day: 21, name: "Last ten nights of Ramadan begin", note: "Laylat al-Qadr is sought in the odd nights" },
  { month: 10, day: 1, name: "Eid al-Fitr" },
  { month: 12, day: 8, name: "Hajj begins" },
  { month: 12, day: 9, name: "Day of ʿArafah" },
  { month: 12, day: 10, name: "Eid al-Adha" },
];

/** Upcoming events in the next ~13 months. */
export function upcoming(from: Date, adjust = 0) {
  const out: { date: Date; name: string; note?: string; hijri: ReturnType<typeof hijriParts> }[] = [];
  for (let i = 0; i < 400; i++) {
    const d = addDays(from, i), h = hijriParts(d, adjust);
    const e = EVENTS.find((x) => x.month === h.month && x.day === h.day);
    if (e) out.push({ date: d, name: e.name, note: e.note, hijri: h });
  }
  return out;
}
export const eventOn = (h: ReturnType<typeof hijriParts>) => EVENTS.find((x) => x.month === h.month && x.day === h.day);
