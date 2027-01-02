// Hava tahmini: Open-Meteo (anahtarsız, ticari olmayan kullanım, CC BY 4.0). Yalnız kullanıcı isteyince, yaklaşık konumla sorulur.
const yuvarla = x => Math.round(x * 10) / 10, K = p => yuvarla(p.y) + "," + yuvarla(p.x);
export const GUN_SINIR = 15;
export const gunFarki = (tarih, simdi = new Date()) => Math.round((Date.parse(tarih + "T00:00Z") - Date.parse(new Date(simdi.getTime() + 108e5).toISOString().slice(0, 10) + "T00:00Z")) / 864e5);
export function havaAdres(noktalar, tarih) { const N = [...new Set(noktalar.map(K))], q = new URLSearchParams({ latitude: N.map(k => k.split(",")[0]).join(), longitude: N.map(k => k.split(",")[1]).join(), hourly: "temperature_2m,precipitation_probability,weather_code", timezone: "Europe/Istanbul", start_date: tarih, end_date: tarih }); return { N, url: "https://api.open-meteo.com/v1/forecast?" + q }; }
/** Yanıtı { "38.4,27.1": [{ c, y, k } x 24] } biçimine çevirir; eksik saat null kalır. */
export function havaCoz(N, j) { const L = Array.isArray(j) ? j : [j]; if (L.length !== N.length) throw Error("hava"); return Object.fromEntries(N.map((k, i) => { const h = L[i]?.hourly, T = h?.temperature_2m; if (!Array.isArray(T) || T.length < 24) throw Error("hava"); return [k, T.slice(0, 24).map((c, s) => Number.isFinite(c) ? { c: Math.round(c), y: Number.isFinite(h.precipitation_probability?.[s]) ? h.precipitation_probability[s] : null, k: h.weather_code?.[s] } : null)]; })); }
export const havaAd = k => k == null ? "" : k === 0 ? "açık" : k <= 2 ? "parçalı bulutlu" : k === 3 ? "kapalı" : k <= 48 ? "sisli" : k <= 57 ? "çisenti" : k <= 67 ? "yağmurlu" : k <= 77 ? "karlı" : k <= 82 ? "sağanak" : k <= 86 ? "kar sağanağı" : "fırtınalı";
/** Gece yarısını geçen dakika ertesi günün tahminidir, elimizde yoktur. */
export const havaNe = (H, p, dk) => dk < 1440 ? H?.[K(p)]?.[Math.floor(dk / 60)] || null : null;
export const islak = h => !!h && (h.y >= 50 || h.y == null && h.k >= 51);
export async function havaAl(noktalar, tarih) { const { N, url } = havaAdres(noktalar, tarih), r = await fetch(url, { signal: AbortSignal.timeout(12e3), referrerPolicy: "no-referrer", credentials: "omit" }); if (!r.ok) throw Error("hava " + r.status); return havaCoz(N, await r.json()); }
