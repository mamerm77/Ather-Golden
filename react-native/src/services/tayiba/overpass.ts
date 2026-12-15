// Merged from Quran Tayiba (src/lib/overpass.ts) — Nearby mosques/halal (OpenStreetMap Overpass). Logic unchanged
// except platform guards noted inline; UI lives in src/screens/Tayiba.tsx.
// Nearby mosques and halal food from OpenStreetMap (Overpass API). Data © OpenStreetMap contributors, ODbL.
export type Kind = "mosque" | "halal";
export type Place = { id: string; name: string; lat: number; lng: number; km: number; detail: string; address: string };

// Public Overpass instances, tried in order (each has its own fair-use limits).
const ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
const rad = (d: number) => (d * Math.PI) / 180;
export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const x = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function query(kind: Kind, lat: number, lng: number, radiusM: number) {
  const around = `(around:${radiusM},${lat},${lng})`;
  return kind === "mosque"
    ? `[out:json][timeout:25];(nwr["amenity"="place_of_worship"]["religion"="muslim"]${around};);out center 80;`
    : `[out:json][timeout:25];nwr["diet:halal"~"^(yes|only)$"]${around};out center 80;` // single indexed tag: a cuisine regex makes public servers time out;
}

type El = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

export async function nearby(kind: Kind, at: { lat: number; lng: number }, radiusKm: number, signal?: AbortSignal): Promise<Place[]> {
  const k = `dawnayah.nearby.${kind}.${at.lat.toFixed(3)},${at.lng.toFixed(3)}.${radiusKm}`;
  const cached = typeof sessionStorage !== "undefined" ? sessionStorage.getItem(k) : null;
  if (cached) return JSON.parse(cached);
  const body = new URLSearchParams({ data: query(kind, at.lat, at.lng, radiusKm * 1000) });
  let elements: El[] | null = null, busy = false;
  for (const url of ENDPOINTS) {
    if (signal?.aborted) throw new DOMException("aborted", "AbortError");
    try {
      const res = await fetch(url, { method: "POST", body, signal: signal ?? (typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(20000) : undefined) });
      if (res.status === 429 || res.status === 504) { busy = true; continue; }
      if (!res.ok) continue;
      const text = await res.text();
      try { elements = (JSON.parse(text) as { elements: El[] }).elements; break; }
      catch { busy = true; continue; } // overloaded instances answer 200 with an XML error page
    } catch (e) { if (signal?.aborted) throw e; /* timeout or network: try the next instance */ }
  }
  if (!elements) throw new Error(busy ? "busy" : "unreachable");
  const out: Place[] = [];
  for (const e of elements) {
    const p = e.center ?? (e.lat != null ? { lat: e.lat, lon: e.lon! } : null);
    if (!p) continue;
    const t = e.tags ?? {};
    const detail = kind === "mosque"
      ? [t.denomination && t.denomination !== "sunni" ? t.denomination : "", t["building"] === "mosque" ? "" : ""].filter(Boolean).join(" · ")
      : [t.amenity?.replace("_", " ") ?? (t.shop ? `${t.shop} shop` : ""), t.cuisine?.split(";").slice(0, 2).join(", ")].filter(Boolean).join(" · ");
    const address = [t["addr:housenumber"], t["addr:street"], t["addr:city"]].filter(Boolean).join(" ");
    out.push({ id: `${e.type}/${e.id}`, name: t.name ?? t["name:en"] ?? (kind === "mosque" ? "Mosque (unnamed)" : "Halal place (unnamed)"), lat: p.lat, lng: p.lon, km: km(at, { lat: p.lat, lng: p.lon }), detail, address });
  }
  const unique = [...new Map(out.map((p) => [p.id, p])).values()].sort((a, b) => a.km - b.km).slice(0, 50);
  if (typeof sessionStorage !== "undefined") sessionStorage.setItem(k, JSON.stringify(unique));
  return unique;
}
