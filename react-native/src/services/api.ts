
// Live public APIs (no keys). Licensed catalogues must replace placeholders before release.
export async function fetchPrayer(city='Dubai',country='UAE',method=8){
  const r=await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`);
  const j=await r.json(); return j.data as {timings:Record<string,string>;date:any};
}
/**
 * Uthmani text for the KFGQPC Uthmanic Hafs face. That font is encoded
 * for the Quran Foundation QPC Hafs text; AlQuran Cloud's Tanzil text
 * uses other code points for some marks (e.g. U+06DF on silent alif),
 * which the font lacks, so they fell back to stray dotted circles
 * (preview audit: daily ayah 17:66). QPC text first, Tanzil fallback.
 * QPC text carries no Basmala prefix on ayah 1 and ends with its own
 * Arabic-Indic number, which is stripped (the UI draws the marker).
 */
const QPC = 'https://api.quran.com/api/v4';
const qpcClean = (t: unknown) => String(t ?? '').replace(/\s*[\u0660-\u0669]+\s*$/, '').trim();
async function fetchQpcChapter(n: number): Promise<Map<number, string>> {
  const out = new Map<number, string>();
  let page = 1;
  let total = 1;
  do {
    const r = await fetch(`${QPC}/verses/by_chapter/${n}?fields=text_qpc_hafs&per_page=50&page=${page}`);
    if (!r.ok) throw new Error(`qpc ${n}: HTTP ${r.status}`);
    const j = await r.json();
    for (const v of (j.verses as any[]) ?? []) {
      const a = Number(String(v.verse_key).split(':')[1]);
      const t = qpcClean(v.text_qpc_hafs);
      if (a && t) out.set(a, t);
    }
    total = Number(j.pagination?.total_pages) || 1;
    page += 1;
  } while (page <= total && page <= 10);
  return out;
}
export async function fetchQpcAyah(surah: number, ayah: number): Promise<string | null> {
  try {
    const r = await fetch(`${QPC}/verses/by_key/${surah}:${ayah}?fields=text_qpc_hafs`);
    if (!r.ok) return null;
    const j = await r.json();
    return qpcClean(j.verse?.text_qpc_hafs) || null;
  } catch { return null; }
}
export async function fetchSurah(n:number){
  const [ar,en,qpc]=await Promise.all([
    fetch(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`).then(r=>r.json()),
    fetch(`https://api.alquran.cloud/v1/surah/${n}/en.sahih`).then(r=>r.json()),
    fetchQpcChapter(n).catch(()=>new Map<number,string>())]);
  return ar.data.ayahs.map((a:any,i:number)=>({n:a.numberInSurah,ar:qpc.get(a.numberInSurah)??a.text,en:en.data.ayahs[i]?.text??'',audio:`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`}));
}
export async function fetchDailyAyah(){
  const day=Math.floor(Date.now()/86400000)%6236+1;
  const [ar,en]=await Promise.all([
    fetch(`https://api.alquran.cloud/v1/ayah/${day}/quran-uthmani`).then(r=>r.json()),
    fetch(`https://api.alquran.cloud/v1/ayah/${day}/en.sahih`).then(r=>r.json())]);
  const qpc=await fetchQpcAyah(ar.data.surah.number,ar.data.numberInSurah);
  return {surah:ar.data.surah.number as number,ayah:ar.data.numberInSurah as number,ar:qpc??ar.data.text,en:en.data.text,ref:`${ar.data.surah.englishName} ${ar.data.surah.number}:${ar.data.numberInSurah}`};
}
export const QIBLA_DUBAI={bearing:258.2,distanceKm:1631};
export function qiblaBearing(lat:number,lon:number){
  const k={lat:21.4225*Math.PI/180,lon:39.8262*Math.PI/180},p=lat*Math.PI/180,d=k.lon-lon*Math.PI/180;
  const y=Math.sin(d),x=Math.cos(p)*Math.tan(k.lat)-Math.sin(p)*Math.cos(d);
  return ((Math.atan2(y,x)*180/Math.PI)+360)%360;
}
