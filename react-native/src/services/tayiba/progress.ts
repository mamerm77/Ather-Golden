// Merged from Quran Tayiba (src/lib/progress.ts) — Reading progress / khatm. Logic unchanged
// except platform guards noted inline; UI lives in src/screens/Tayiba.tsx.
// Reading progress: a per-day log of mushaf pages read, a khatm (completion) plan, and recent history.
// Pure functions over plain data, so the website (localStorage) and the phone app (kv store) share the logic.
export const TOTAL_PAGES = 604;

export type ReadingLog = Record<string, number[]>;                 // "YYYY-MM-DD" -> pages read that day
export type KhatmPlan = { start: string; days: number; startPage: number };
export type HistoryItem = { surah: number; ayah: number; page: number; at: string };

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (key: string, n: number) => { const [y, m, d] = key.split("-").map(Number); return dayKey(new Date(y, m - 1, d + n)); };

export function logPage(log: ReadingLog, page: number, today = dayKey()): ReadingLog {
  const pages = log[today] ?? [];
  if (pages.includes(page)) return log;
  // keep ~400 days of history
  const keys = Object.keys(log).sort();
  const trimmed = keys.length > 400 ? Object.fromEntries(keys.slice(-400).map((k) => [k, log[k]])) : { ...log };
  return { ...trimmed, [today]: [...pages, page] };
}

/** Consecutive days with at least one page, ending today (or yesterday, if nothing read yet today). */
export function streak(log: ReadingLog, today = dayKey()): number {
  let k = (log[today]?.length ? today : addDays(today, -1)), n = 0;
  while (log[k]?.length) { n++; k = addDays(k, -1); }
  return n;
}

export const pagesInLastDays = (log: ReadingLog, days: number, today = dayKey()) => {
  let n = 0; for (let i = 0; i < days; i++) n += log[addDays(today, -i)]?.length ?? 0; return n;
};

export function khatm(plan: KhatmPlan, log: ReadingLog, today = dayKey()) {
  const read = new Set<number>();
  for (const [k, pages] of Object.entries(log)) if (k >= plan.start) for (const p of pages) read.add(p);
  const perDay = Math.ceil(TOTAL_PAGES / plan.days);
  const dayIndex = Math.max(0, Math.round((new Date(today).getTime() - new Date(plan.start).getTime()) / 86400000));
  const dayNumber = Math.min(plan.days, dayIndex + 1);
  const todayFrom = Math.min(TOTAL_PAGES, (plan.startPage - 1 + dayIndex * perDay) % TOTAL_PAGES + 1);
  const todayTo = Math.min(TOTAL_PAGES, todayFrom + perDay - 1);
  // Behind only counts days that have ended; today's pages are shown separately.
  const expected = Math.min(TOTAL_PAGES, (dayNumber - 1) * perDay);
  const todayRead = (log[today] ?? []).length;
  return { readCount: read.size, percent: Math.round((read.size / TOTAL_PAGES) * 100), perDay, dayNumber, todayFrom, todayTo, behindBy: Math.max(0, expected - read.size), todayRead, done: read.size >= TOTAL_PAGES };
}

export function addHistory(list: HistoryItem[], item: Omit<HistoryItem, "at">, now = new Date()): HistoryItem[] {
  const recent = list[0];
  // Same surah within 30 minutes: update in place rather than adding a new entry.
  if (recent && recent.surah === item.surah && now.getTime() - new Date(recent.at).getTime() < 30 * 60_000) return [{ ...item, at: now.toISOString() }, ...list.slice(1)];
  return [{ ...item, at: now.toISOString() }, ...list.filter((h) => !(h.surah === item.surah && h.ayah === item.ayah))].slice(0, 20);
}
