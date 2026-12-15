// Merged from Quran Tayiba (src/lib/qaida.ts) — Qaida lessons. Logic unchanged
// except platform guards noted inline; UI lives in src/screens/Tayiba.tsx.
// Beginner Arabic reading lessons (in the spirit of a Noorani Qaida). Original lesson text.
export const LETTERS: { ar: string; name: string; tr: string; tip: string }[] = [
  { ar: "ا", name: "Alif", tr: "a", tip: "Carries a vowel or lengthens one." },
  { ar: "ب", name: "Ba", tr: "b", tip: "As in “bat”." },
  { ar: "ت", name: "Ta", tr: "t", tip: "Soft t, tongue behind the top teeth." },
  { ar: "ث", name: "Tha", tr: "th", tip: "As in “think”." },
  { ar: "ج", name: "Jim", tr: "j", tip: "As in “jam”." },
  { ar: "ح", name: "Ha", tr: "ḥ", tip: "A breathy h from the middle of the throat." },
  { ar: "خ", name: "Kha", tr: "kh", tip: "Like clearing the throat, as in Scottish “loch”." },
  { ar: "د", name: "Dal", tr: "d", tip: "Soft d, tongue behind the top teeth." },
  { ar: "ذ", name: "Dhal", tr: "dh", tip: "As in “this”." },
  { ar: "ر", name: "Ra", tr: "r", tip: "A rolled r." },
  { ar: "ز", name: "Zay", tr: "z", tip: "As in “zoo”." },
  { ar: "س", name: "Sin", tr: "s", tip: "As in “sun”." },
  { ar: "ش", name: "Shin", tr: "sh", tip: "As in “shoe”." },
  { ar: "ص", name: "Sad", tr: "ṣ", tip: "A heavy s, mouth full and rounded." },
  { ar: "ض", name: "Dad", tr: "ḍ", tip: "A heavy d from the sides of the tongue." },
  { ar: "ط", name: "Taa", tr: "ṭ", tip: "A heavy t." },
  { ar: "ظ", name: "Dhaa", tr: "ẓ", tip: "A heavy “th” as in “this”." },
  { ar: "ع", name: "Ayn", tr: "ʿ", tip: "Squeezed from the middle of the throat." },
  { ar: "غ", name: "Ghayn", tr: "gh", tip: "Like a gargle, close to a French r." },
  { ar: "ف", name: "Fa", tr: "f", tip: "As in “fan”." },
  { ar: "ق", name: "Qaf", tr: "q", tip: "A deep k from the back of the throat." },
  { ar: "ك", name: "Kaf", tr: "k", tip: "As in “kite”." },
  { ar: "ل", name: "Lam", tr: "l", tip: "As in “leaf”." },
  { ar: "م", name: "Mim", tr: "m", tip: "As in “moon”." },
  { ar: "ن", name: "Nun", tr: "n", tip: "As in “noon”." },
  { ar: "ه", name: "Ha", tr: "h", tip: "A light h, as in “hat”." },
  { ar: "و", name: "Waw", tr: "w", tip: "As in “wet”; also lengthens u." },
  { ar: "ي", name: "Ya", tr: "y", tip: "As in “yes”; also lengthens i." },
];

const NON_JOINING_LEFT = new Set(["ا", "د", "ذ", "ر", "ز", "و"]);
const ZWJ = "‍";
export function forms(l: string) {
  const joinsLeft = !NON_JOINING_LEFT.has(l);
  return { isolated: l, initial: joinsLeft ? l + ZWJ : l, medial: joinsLeft ? ZWJ + l + ZWJ : ZWJ + l, final: ZWJ + l };
}

const F = "َ", K = "ِ", D = "ُ", FT = "ً", KT = "ٍ", DT = "ٌ", SUK = "ْ", SH = "ّ";
const sample = ["ب", "ت", "س", "م", "ن", "ل", "ك", "ق", "ر", "ج", "ف", "د"];

export type Tile = { ar: string; tr?: string };
export type Lesson = { title: string; intro: string; tiles: Tile[]; columns?: number };

export const LESSONS: Lesson[] = [
  { title: "The letters", intro: "Arabic has 28 letters, read from right to left. Learn each shape and its sound.", tiles: LETTERS.map((l) => ({ ar: l.ar, tr: `${l.name} · ${l.tr}` })) },
  { title: "Letter shapes", intro: "Most letters change shape depending on where they sit in a word: alone, at the start, in the middle or at the end.", tiles: LETTERS.slice(1, 13).flatMap((l) => { const f = forms(l.ar); return [{ ar: f.final, tr: "end" }, { ar: f.medial, tr: "middle" }, { ar: f.initial, tr: "start" }, { ar: f.isolated, tr: l.name }]; }), columns: 4 },
  { title: "Joined letters", intro: "Letters join to make words. Read each pair and three-letter group slowly, right to left.", tiles: ["بت", "تب", "لم", "من", "قل", "كن", "سلم", "علم", "قلم", "ملك", "خلق", "كتب"].map((w) => ({ ar: w })) },
  { title: "Fatha, kasra, damma", intro: "Short vowels sit above or below a letter. Fatha (a line above) says “a”, kasra (a line below) says “i”, damma (a small waw above) says “u”.", tiles: sample.flatMap((l) => [{ ar: l + F, tr: "a" }, { ar: l + K, tr: "i" }, { ar: l + D, tr: "u" }]), columns: 3 },
  { title: "Tanween", intro: "A doubled vowel adds an “n” sound at the end: “an”, “in”, “un”.", tiles: sample.flatMap((l) => [{ ar: l + FT + (l === "ة" ? "" : "ا"), tr: "an" }, { ar: l + KT, tr: "in" }, { ar: l + DT, tr: "un" }]), columns: 3 },
  { title: "Sukun", intro: "A small circle means the letter has no vowel. It closes the sound before it.", tiles: [["ب", "ل"], ["م", "ن"], ["ق", "د"], ["ك", "م"], ["س", "ب"], ["ع", "ن"], ["ل", "م"], ["ق", "ل"], ["ف", "ي"]].map(([a, b]) => ({ ar: a + F + b + SUK })) },
  { title: "Shadda", intro: "The shadda (like a small w) doubles a letter: hold it, then release it with its vowel.", tiles: [["ر", "ب"], ["ث", "م"], ["ح", "ق"], ["ع", "ل"], ["ك", "ل"], ["م", "د"], ["س", "ر"], ["ظ", "ن"], ["ل", "ه"]].map(([a, b]) => ({ ar: a + F + b + SH + F })) },
  { title: "Long vowels", intro: "Alif, waw and ya stretch a vowel to two counts: “aa”, “uu”, “ii”.", tiles: sample.slice(0, 9).flatMap((l) => [{ ar: l + F + "ا", tr: "aa" }, { ar: l + K + "ي", tr: "ii" }, { ar: l + D + "و", tr: "uu" }]), columns: 3 },
  { title: "Reading from the Quran", intro: "Put it together with the words of Al-Fatiha. Read each word, then the whole verse.", tiles: ["بِسْمِ", "ٱللَّهِ", "ٱلرَّحْمَٰنِ", "ٱلرَّحِيمِ", "ٱلْحَمْدُ", "لِلَّهِ", "رَبِّ", "ٱلْعَٰلَمِينَ", "مَٰلِكِ", "يَوْمِ", "ٱلدِّينِ", "إِيَّاكَ", "نَعْبُدُ", "نَسْتَعِينُ", "ٱهْدِنَا", "ٱلصِّرَٰطَ", "ٱلْمُسْتَقِيمَ"].map((w) => ({ ar: w })) },
];
