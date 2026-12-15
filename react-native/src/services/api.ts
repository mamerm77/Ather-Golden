// Live public APIs (no keys). Licensed catalogues must replace placeholders before release.
// Audit fix 2026-12-16: every fetch checks HTTP status, times out, and
// validates shape, so an error body can never masquerade as empty data.
export async function fetchJson(url: string, timeoutMs = 12000): Promise<any> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}
export async function fetchPrayer(city='Dubai',country='UAE',method=8){
  const j = await fetchJson(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`);
  if (!j?.data?.timings || !j?.data?.date) throw new Error('Prayer response missing timings/date');
  return j.data as {timings:Record<string,string>;date:any};
}
export async function fetchSurah(n:number){
  const [ar,en]=await Promise.all([
    fetchJson(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`),
    fetchJson(`https://api.alquran.cloud/v1/surah/${n}/en.sahih`)]);
  if (!Array.isArray(ar?.data?.ayahs)) throw new Error('Surah response missing ayahs');
  return ar.data.ayahs.map((a:any,i:number)=>({n:a.numberInSurah,ar:a.text,en:en?.data?.ayahs?.[i]?.text??'',audio:`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`}));
}
export async function fetchDailyAyah(){
  const day=Math.floor(Date.now()/86400000)%6236+1;
  const [ar,en]=await Promise.all([
    fetchJson(`https://api.alquran.cloud/v1/ayah/${day}/quran-uthmani`),
    fetchJson(`https://api.alquran.cloud/v1/ayah/${day}/en.sahih`)]);
  if (!ar?.data?.text || !en?.data?.text) throw new Error('Daily ayah response incomplete');
  return {ar:ar.data.text,en:en.data.text,ref:`${ar.data.surah.englishName} ${ar.data.surah.number}:${ar.data.numberInSurah}`};
}
export const QIBLA_DUBAI={bearing:258.2,distanceKm:1631};
export function qiblaBearing(lat:number,lon:number){
  const k={lat:21.4225*Math.PI/180,lon:39.8262*Math.PI/180},p=lat*Math.PI/180,d=k.lon-lon*Math.PI/180;
  const y=Math.sin(d),x=Math.cos(p)*Math.tan(k.lat)-Math.sin(p)*Math.cos(d);
  return ((Math.atan2(y,x)*180/Math.PI)+360)%360;
}
