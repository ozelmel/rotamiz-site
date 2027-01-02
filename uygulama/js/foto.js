// Fiş ve durak fotoğrafları. Yalnız bu cihazda durur (IndexedDB), grup ve rota koduna girmez.
import { DEMO } from "./demo.js"; import { kimlik } from "./depo.js";
export const EN_COK = { fis: 3, yer: 8 }; let L = [], db = null;
const ac = () => new Promise((c, r) => { const i = indexedDB.open("rotamiz.foto", 1); i.onupgradeneeded = () => i.result.createObjectStore("f", { keyPath: "id" }); i.onsuccess = () => c(i.result); i.onerror = () => r(i.error); i.onblocked = () => r(Error("kilitli")); });
const is = (mod, f) => new Promise((c, r) => { const t = db.transaction("f", mod), q = f(t.objectStore("f")); t.oncomplete = () => c(q?.result); t.onerror = t.onabort = () => r(t.error); });
export async function yukle() { if (DEMO) return; try { db = await ac(); L = (await is("readonly", s => s.getAll())).map(x => ({ ...x, url: URL.createObjectURL(x.blob) })).sort((a, b) => a.t - b.t); } catch { db = null; } }
/** Uzun kenar 1280 olur. Yeniden çizildiği için fotoğrafın içindeki konum bilgisi de silinir. */
async function kucult(f) { const b = await createImageBitmap(f, { imageOrientation: "from-image" }), k = Math.min(1, 1280 / Math.max(b.width, b.height)), e = document.createElement("canvas"); e.width = Math.round(b.width * k); e.height = Math.round(b.height * k); const c = e.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, e.width, e.height); c.drawImage(b, 0, 0, e.width, e.height); b.close(); return new Promise((c, r) => e.toBlob(x => x ? c(x) : r(Error("resim")), "image/jpeg", .8)); }
/** o: { tur: "fis" | "yer", ana, gezi, gad, ad, tarih }. "kaldi" dönerse kaydedildi, "gecici" ise sayfa kapanınca gider. */
export async function ekle(o, dosya) { const x = { id: kimlik(), ...o, t: Date.now(), blob: await kucult(dosya) }; let r = "gecici"; if (db) try { await is("readwrite", s => s.put(x)); r = "kaldi"; } catch { /* yer yok ya da izin yok */ } L.push({ ...x, url: URL.createObjectURL(x.blob) }); return r; }
export async function sil(f) { const S = L.filter(f); L = L.filter(x => !S.includes(x)); for (const x of S) URL.revokeObjectURL(x.url); if (db && S.length) try { await is("readwrite", s => { for (const x of S) s.delete(x.id); }); } catch { /* bir sonraki açılışta yeniden denenebilir */ } }
export const bul = id => L.find(x => x.id === id), fisler = m => L.filter(x => x.tur === "fis" && x.ana === m), duraklar = (gezi, yer) => L.filter(x => x.tur === "yer" && x.gezi === gezi && x.ana === yer);
/** Masrafı kalmayan fişler. Durak fotoğrafları gezi değişse de günlükte kalır. */
export const buda = masraf => { const K = new Set(masraf.map(m => m.id)); return sil(x => x.tur === "fis" && !K.has(x.ana)); };
export const gunluk = () => { const m = new Map(); for (const x of L) if (x.tur === "yer") (m.get(x.gezi) || m.set(x.gezi, { gezi: x.gezi, F: [] }).get(x.gezi)).F.push(x); return [...m.values()].map(g => ({ ...g, ad: g.F.at(-1).gad, tarih: g.F.at(-1).tarih })).sort((a, b) => a.tarih < b.tarih ? 1 : -1); };
