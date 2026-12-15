
// Live public APIs (no keys). Licensed catalogues must replace placeholders before release.
export async function fetchPrayer(city='Dubai',country='UAE',method=8){
  const r=await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`);
  const j=await r.json(); return j.data as {timings:Record<string,string>;date:any};
}
export async function fetchSurah(n:number){
  const [ar,en]=await Promise.all([
    fetch(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`).then(r=>r.json()),
    fetch(`https://api.alquran.cloud/v1/surah/${n}/en.sahih`).then(r=>r.json())]);
  return ar.data.ayahs.map((a:any,i:number)=>({n:a.numberInSurah,ar:a.text,en:en.data.ayahs[i]?.text??'',audio:`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`}));
}
export async function fetchDailyAyah(){
  const day=Math.floor(Date.now()/86400000)%6236+1;
  const [ar,en]=await Promise.all([
    fetch(`https://api.alquran.cloud/v1/ayah/${day}/quran-uthmani`).then(r=>r.json()),
    fetch(`https://api.alquran.cloud/v1/ayah/${day}/en.sahih`).then(r=>r.json())]);
  return {ar:ar.data.text,en:en.data.text,ref:`${ar.data.surah.englishName} ${ar.data.surah.number}:${ar.data.numberInSurah}`};
}
export const QIBLA_DUBAI={bearing:258.2,distanceKm:1631};
export function qiblaBearing(lat:number,lon:number){
  const k={lat:21.4225*Math.PI/180,lon:39.8262*Math.PI/180},p=lat*Math.PI/180,d=k.lon-lon*Math.PI/180;
  const y=Math.sin(d),x=Math.cos(p)*Math.tan(k.lat)-Math.sin(p)*Math.cos(d);
  return ((Math.atan2(y,x)*180/Math.PI)+360)%360;
}
