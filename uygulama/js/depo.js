// Uygulama durumu: tek nesne, tarayıcıda saklanır. Grup kodu ile telefonlar arası birleştirilir.
import { DEMO } from "./demo.js"; const AN = "rotamiz.v1"; export const kimlik = () => Math.random().toString(36).slice(2, 9);
export const RENK = ["#b3261e", "#1c5fae", "#2f7d4f", "#8a4b9c", "#b8590a", "#0d7c86", "#a02c62", "#5a5f1b"];
export function yeni(ad = "") {
  const g = new Date(); g.setDate(g.getDate() + ((6 - g.getDay() + 7) % 7 || 7)); const t = `${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, "0")}-${String(g.getDate()).padStart(2, "0")}`, id = kimlik();
  return { v: 1, id: kimlik(), ben: id, mizah: 1, uyeler: [{ id, ad: ad || "Ben", renk: RENK[0], admin: true }], gezi: { ad: "Günübirlik gezi", tarih: t, bas: 540, bit: 1260, basYer: "İzmir", bitYer: "İzmir", mod: "araba", yakit: "benzin", tempo: "orta", agirlik: "denge", filtre: "hepsi", mutfak: "", kural: "cogunluk", sonOy: "", bekleyen: true, yagmur: false, batim: false, grup: { cocuk: [], yas: "", durum: "", ihtiyac: [] }, z: 0 }, havuz: [], istemem: [], progOy: {}, kesin: null, araclar: [], liste: [], anket: [], gunluk: {}, bilgi: {}, anilar: [], gizli: [], masraf: [], transfer: [], sinir: 2000, fiyat: {}, kart: 0, favori: [], favRota: [], rotalar: [], gezilen: [], profil: null, istek: {}, engel: [], sikayet: [] };
}
export function ornek(D) {
  const s = yeni("Deniz"); s.ornek = true; const b = s.ben, u = [["Ece", 1], ["Mert", 2], ["Selin", 3]].map(([ad, r]) => ({ id: kimlik(), ad, renk: RENK[r] })); s.uyeler.push(...u); const [e, m, l] = u.map(x => x.id);
  Object.assign(s.uyeler[1], { meslek: "Öğretmen", memleket: "Gaziantep" }); Object.assign(s.uyeler[2], { meslek: "Yazılımcı", memleket: "Trabzon" }); s.gezi.ad = "Ege günübirlik"; s.gezi.bas = 510; s.gezi.bit = 1290;
  const ek = (ad, kim, oy) => { const y = D.yerler.find(y => y.ad === ad); s.havuz.push({ id: y.id, ekleyen: kim, oy, t: Date.now() }); };
  ek("Efes Antik Kenti", b, { [b]: 1, [e]: 1, [m]: 1, [l]: 1 }); ek("Şirince", e, { [b]: 1, [e]: 1, [l]: 1 }); ek("Meryem Ana Evi", l, { [e]: -1, [l]: 1, [m]: 0 }); ek("Kordon", m, { [b]: 1, [m]: 1, [l]: 1 }); ek("Alaçatı", l, { [l]: 1, [e]: 1 }); ek("Teos Antik Kenti", b, { [b]: 1, [m]: 1 }); ek("Bergama Akropolü", m, { [m]: 1, [e]: -1, [l]: -1 });
  s.masraf.push({ id: kimlik(), ad: "Yakıt", tutar: 160000, odeyen: { [b]: 160000 }, pay: s.uyeler.map(x => x.id), t: Date.now() }, { id: kimlik(), ad: "Kahvaltı", tutar: 140000, odeyen: { [e]: 140000 }, pay: s.uyeler.map(x => x.id), t: Date.now() });
  return s;
}
/** 1.2 ve öncesinde "Gönderdim" göndereni yanlış yazıyordu, o kayıtlar hesabı bozar ve atılır. */
const saglam = L => (Array.isArray(L) ? L : []).filter(t => t?.kimden !== "gonder");
export function oku() { if (DEMO) return null; try { const j = JSON.parse(localStorage.getItem(AN)); if (j?.v !== 1) return null; j.transfer = saglam(j.transfer); const y = yeni(); return { ...y, ...j, gezi: { ...y.gezi, ...j.gezi } }; } catch { return null; } }
export function yaz(s) { if (DEMO) return true; try { localStorage.setItem(AN, JSON.stringify(s)); return true; } catch { return false; } }
// Kod: sıkıştırılmış JSON, base64url
const b64 = u => { let s = ""; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const u8 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const akit = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
export async function kodla(tur, o) { return tur + b64(await akit(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream("deflate-raw"))); }
export async function kodCoz(k) { k = k.trim().replace(/^.*[#=]/s, ""); const tur = k[0]; if (!"GR".includes(tur) || k.length > 2e5) throw Error("kod"); const o = JSON.parse(new TextDecoder().decode(await akit(u8(k.slice(1)), new DecompressionStream("deflate-raw")))); return { tur, o }; }
/** Paylaşılan rotada kişi, masraf, IBAN bulunmaz. */
/** Haritadan seçilen tam nokta (ev, otel) paylaşılmaz, yerine en yakın yerleşim yazılır. */
const kabaYer = (v, D) => { if (!v || typeof v !== "object") return v; let e = null, u = 1e9; for (const q of D.yerlesim.yer) if (q[4]) { const d = ((q[2] - v.x) * .78) ** 2 + (q[3] - v.y) ** 2; if (d < u) { u = d; e = q; } } return `${e[0]}, ${D.yerlesim.il[e[1]]}`; };
export const rotaPaketi = (s, p, D) => ({ id: s.kesin?.rid || kimlik(), ad: s.gezi.ad, bas: s.gezi.bas, bit: s.gezi.bit, basYer: kabaYer(s.gezi.basYer, D), bitYer: kabaYer(s.gezi.bitYer, D), mod: s.gezi.mod, tempo: p.o.tempo, agirlik: p.o.agirlik, filtre: p.o.filtre, yer: p.R.map(y => y.id.startsWith("g") || y.id.startsWith("y") ? y.id : { ad: y.ad, x: y.x, y: y.y, t: y.t, dk: y.dk }), durak: (p.P || []).filter(x => x.tip !== "son").map(x => [x.tip === "yemek" ? x.y.id : p.R.findIndex(y => y.id === x.y.id), x.ogun || "", Math.round(x.bas), Math.round(x.bit)]), yorum: [] });
export const grupPaketi = s => ({ id: s.id, uyeler: s.uyeler, gezi: s.gezi, havuz: s.havuz, progOy: s.progOy, kesin: s.kesin, masraf: s.masraf, transfer: s.transfer, araclar: s.araclar, liste: s.liste, anket: s.anket, gunluk: s.gunluk, bilgi: s.bilgi, sil: s.sil || [], sinir: s.sinir });
const temizMetin = (x, n = 80) => String(x ?? "").slice(0, n), sayi = (x, a, b, d) => Number.isFinite(+x) ? Math.min(b, Math.max(a, +x)) : d;
export function temizRota(o) {
  if (!o || !Array.isArray(o.yer)) throw Error("rota"); const E = (x, L, d) => L.includes(x) ? x : d;
  return { id: temizMetin(o.id, 20), ad: temizMetin(o.ad), bas: sayi(o.bas, 0, 1439, 540), bit: sayi(o.bit, 60, 1799, 1260), basYer: temizMetin(o.basYer), bitYer: temizMetin(o.bitYer), mod: E(o.mod, ["araba", "toplu"], "araba"), tempo: E(o.tempo, ["az", "orta", "yogun"], "orta"), agirlik: E(o.agirlik, ["denge", "yeme", "gezme", "tarih", "doga"], "denge"), filtre: E(o.filtre, ["hepsi", "P", "G", "B", "A", "Y"], "hepsi"),
    yer: o.yer.slice(0, 40).map(y => typeof y === "string" ? y.slice(0, 12) : { ad: temizMetin(y?.ad), x: sayi(y?.x, 25, 45.5, 35), y: sayi(y?.y, 35, 43, 39), t: E(y?.t, ["tarih", "gezme", "doga", "deniz", "carsi", "cocuk"], "gezme"), dk: sayi(y?.dk, 15, 480, 60) }), durak: (Array.isArray(o.durak) ? o.durak : []).slice(0, 60).filter(Array.isArray).map(d => [typeof d[0] === "string" ? d[0].slice(0, 12) : sayi(d[0], 0, 39, 0), temizMetin(d[1], 10), sayi(d[2], 0, 3000, 0), sayi(d[3], 0, 3000, 0)]), yorum: (Array.isArray(o.yorum) ? o.yorum : []).slice(0, 200).map(y => ({ id: temizMetin(y?.id, 20), ad: temizMetin(y?.ad, 40), m: temizMetin(y?.m, 400), t: sayi(y?.t, 0, 9e15, 0) })) };
}
/** Yer bilgilerinde yeni yazılan geçerlidir. */
export const bilgiBir = (a, b) => { const r = { ...(a || {}) }; for (const y in b || {}) { const m = { ...(r[y] || {}) }; for (const k in b[y]) if (!m[k] || (b[y][k]?.t || 0) > (m[k].t || 0)) m[k] = b[y][k]; r[y] = m; } return r; };
/** Aynı grubun iki kopyasını birleştirir. Oylarda kişinin kendi kopyası, ayarlarda yeni olan esastır. */
export function birlestir(s, o) {
  if (!o?.id || !Array.isArray(o.uyeler) || !Array.isArray(o.havuz)) throw Error("grup");
  const sil = new Set([...(s.sil || []), ...(o.sil || [])]), ben = s.ben, B = (a, b, f) => { const m = new Map(a.map(x => [x.id, x])); for (const x of b) m.set(x.id, m.has(x.id) ? f(m.get(x.id), x) : x); return [...m.values()].filter(x => !sil.has(x.id)); }, yeniO = (a, b) => (b.z || b.t || 0) > (a.z || a.t || 0) ? b : a;
  const oylar = (a, b, az = {}, bz = {}) => { const oy = { ...a }, oz = { ...az }; for (const u in b) if (!(u in oy) || (bz[u] || 0) > (oz[u] || 0)) { oy[u] = b[u]; oz[u] = bz[u] || 0; } return [oy, oz]; };
  const r = { ...s, sil: [...sil], uyeler: B(s.uyeler, o.uyeler, (a, b) => a.id === ben ? a : yeniO(a, b)), havuz: B(s.havuz, o.havuz, (a, b) => { const [oy, oz] = oylar(a.oy, b.oy, a.oz, b.oz); return { ...yeniO(a, b), oy, oz }; }), masraf: B(s.masraf, o.masraf || [], yeniO), transfer: saglam(B(s.transfer, o.transfer || [], yeniO)), progOy: { ...(o.progOy || {}), ...s.progOy } };
 const Z = x => Array.isArray(x) ? x : [];
  r.araclar = B(Z(s.araclar), Z(o.araclar), yeniO); r.liste = B(Z(s.liste), Z(o.liste), yeniO);
  r.anket = B(Z(s.anket), Z(o.anket).filter(a => a?.id && Array.isArray(a.sec)), (a, b) => { const [oy, oz] = oylar(a.oy, b.oy, a.oz, b.oz); return { ...yeniO(a, b), oy, oz }; });
  r.gunluk = { ...(s.gunluk || {}) }; for (const y in o.gunluk || {}) { const m = { ...(r.gunluk[y] || {}) }; for (const u in o.gunluk[y]) if (!m[u] || (o.gunluk[y][u]?.t || 0) > (m[u].t || 0)) m[u] = o.gunluk[y][u]; r.gunluk[y] = m; }
  r.bilgi = bilgiBir(s.bilgi, o.bilgi);
  if ((o.gezi?.z || 0) > (s.gezi.z || 0)) { r.gezi = { ...s.gezi, ...o.gezi }; r.kesin = o.kesin ?? null; r.sinir = o.sinir ?? s.sinir; } return r;
}
