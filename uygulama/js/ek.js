// Gezi günü ve sonrası: araçlar, eşya listesi, gruba soru, takvim dosyası, özet ve ödüller.
/** Herkesi bir araca yerleştirir. Sürücüsü gruptan ayrılan araç sayılmaz; iki araçta görünen kişi ilkinde kalır. */
export function aracDuzen(uyeler, araclar, cocuk = 0) {
  const var_ = new Set(uyeler), G = new Set(), A = [];
  for (const a of araclar || []) if (var_.has(a.surucu) && !G.has(a.surucu)) { G.add(a.surucu); A.push({ ...a, koltuk: Math.min(60, Math.max(1, Math.round(+a.koltuk) || 5)), kisi: [a.surucu] }); }
  for (const a of A) for (const u of a.yolcu || []) if (var_.has(u) && !G.has(u) && a.kisi.length < a.koltuk) { G.add(u); a.kisi.push(u); }
  const acik = uyeler.filter(u => !G.has(u)), koltuk = A.reduce((s, a) => s + a.koltuk, 0);
  return { A, acik, koltuk, bos: koltuk - uyeler.length - cocuk };
}
/** Açıkta kalanları en boş araca sırayla dağıtır; yeni yolcu listelerini verir. */
export function aracDagit(uyeler, araclar) {
  const { A, acik } = aracDuzen(uyeler, araclar); for (const u of acik) { const a = A.filter(a => a.kisi.length < a.koltuk).sort((x, y) => (y.koltuk - y.kisi.length) - (x.koltuk - x.kisi.length))[0]; if (!a) break; a.kisi.push(u); }
  return Object.fromEntries(A.map(a => [a.id, a.kisi.slice(1)]));
}
/** Gruba ve programa göre eşya önerileri. */
export function esyaOner(grup, p, g) {
  const c = grup?.cocuk || [], t = new Set((p?.R || []).map(y => y.t)), ay = +String(g.tarih).slice(5, 7), r = ["Su", "Şarj aleti", "Islak mendil"];
  if (c.length) r.push("Yedek kıyafet", "Atıştırmalık"); if (c.some(x => x.yas === "0-3")) r.push("Bebek bezi", "Bebek arabası"); if (grup?.ihtiyac?.includes("hayvan")) r.push("Mama ve su kabı", "Tasma", "Aşı karnesi"); if (c.some(x => x.yas === "4-7" || x.yas === "8-12")) r.push("Top");
  if (t.has("deniz") && ay >= 5 && ay <= 10) r.push("Havlu ve mayo"); if (ay >= 5 && ay <= 9) r.push("Güneş kremi", "Şapka"); if (t.has("doga")) r.push("Rahat ayakkabı", "Piknik örtüsü"); if (ay >= 11 || ay <= 3) r.push("Termos", "Mont"); if (g.yagmur) r.push("Şemsiye"); if (t.has("tarih")) r.push("MüzeKart ve kimlik");
  return r;
}
/** Gruptaki ihtiyaç ve yer için üyelerin yazdığı bilgi. */
export const ERISIM = { araba: { ad: "Bebek arabası", var: "Bebek arabasıyla gezilir", yok: "Bebek arabasına uygun değil" }, tekerlek: { ad: "Tekerlekli sandalye", var: "Tekerlekli sandalyeyle girilir", yok: "Tekerlekli sandalyeye uygun değil" }, hayvan: { ad: "Evcil hayvan", var: "Evcil hayvan alıyor", yok: "Evcil hayvan almıyor" } };
/** ihtiyaclar için yerin durumu: uymayan ve bilinmeyen anahtarlar. */
export const erisim = (bilgi, ihtiyac = []) => { const I = (ihtiyac || []).filter(k => ERISIM[k]); return { uymaz: I.filter(k => bilgi?.[k]?.v === -1), belirsiz: I.filter(k => !bilgi?.[k]?.v) }; };
/** Sıralamalı oy: her turda en az ilk tercih alan elenir, oyu sıradaki tercihe geçer. Eşitlikte sıralamada geride kalan elenir. */
export function siraliSay(a, uyeler) {
  const m = a.sec.length, O = uyeler.map(u => a.oy?.[u]).filter(Array.isArray).map(o => [...new Set(o)].filter(i => Number.isInteger(i) && i >= 0 && i < m)).filter(o => o.length), borda = a.sec.map((_, i) => O.reduce((s, o) => s + (o.includes(i) ? m - o.indexOf(i) : 0), 0));
  let K = a.sec.map((_, i) => i); const ilk = K.map(i => O.filter(o => o[0] === i).length), elenen = []; if (!O.length) return { n: ilk, top: 0, onde: [], elenen };
  for (;;) {
    const n = Object.fromEntries(K.map(i => [i, 0])); for (const o of O) { const i = o.find(i => K.includes(i)); if (i != null) n[i]++; }
    const canli = K.reduce((s, i) => s + n[i], 0), en = Math.max(...K.map(i => n[i])), bir = K.filter(i => n[i] === en); if (bir.length === 1 && en * 2 > canli || K.length === 1) return { n: ilk, top: O.length, onde: bir, elenen };
    const az = Math.min(...K.map(i => n[i])); let E = K.filter(i => n[i] === az); const b = Math.min(...E.map(i => borda[i])); E = E.filter(i => borda[i] === b); if (E.length === K.length) return { n: ilk, top: O.length, onde: K, elenen };
    elenen.push({ kim: E, oy: az }); K = K.filter(i => !E.includes(i));
  }
}
/** Soru oylaması: seçenek başına oy sayısı ve önde olanlar. */
export function anketSay(a, uyeler) {
  if (a.sirali) return siraliSay(a, uyeler);
  const n = a.sec.map(() => 0); for (const u of uyeler) { const v = a.oy?.[u]; if (Number.isInteger(v) && v >= 0 && v < n.length) n[v]++; }
  const en = Math.max(0, ...n), top = n.reduce((s, x) => s + x, 0); return { n, top, onde: en ? n.flatMap((x, i) => x === en ? [i] : []) : [] };
}
// Takvim (iCalendar). Türkiye yıl boyu UTC+3.
const ic = s => String(s ?? "").replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n"), iki = n => String(n).padStart(2, "0");
export const utc = (tarih, dk) => { const [y, a, g] = tarih.split("-").map(Number), d = new Date(Date.UTC(y, a - 1, g, 0, Math.round(dk) - 180)); return `${d.getUTCFullYear()}${iki(d.getUTCMonth() + 1)}${iki(d.getUTCDate())}T${iki(d.getUTCHours())}${iki(d.getUTCMinutes())}00Z`; };
const katla = s => { const r = []; let l = "", n = 0; for (const c of s) { const b = new TextEncoder().encode(c).length; if (n + b > 74) { r.push(l); l = " "; n = 1; } l += c; n += b; } r.push(l); return r.join("\r\n"); };
/** gunler: [{tarih, p}] ; sonOy: "YYYY-MM-DDTHH:MM" */
export function takvim({ id, ad, gunler, sonOy, simdi = new Date() }) {
  const dam = simdi.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z", L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rotamiz//TR", "CALSCALE:GREGORIAN"], ek = (k, b, s, o, yer, uyar) => { L.push("BEGIN:VEVENT", `UID:${id}-${k}@rotamiz`, "DTSTAMP:" + dam, "DTSTART:" + b, "DTEND:" + s, "SUMMARY:" + ic(o)); if (yer) L.push(`GEO:${yer.y.toFixed(5)};${yer.x.toFixed(5)}`, "LOCATION:" + ic(yer.ad)); if (uyar) L.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + ic(o), `TRIGGER:-PT${uyar}M`, "END:VALARM"); L.push("END:VEVENT"); };
  gunler.forEach(({ tarih, p }, n) => { const i = p.P[0]; ek(`g${n}c`, utc(tarih, p.bas), utc(tarih, Math.max(p.bas + 5, i.bas)), `${ad}: yola çıkış`, i.a, 45); p.P.forEach((x, j) => { if (x.tip !== "son") ek(`g${n}d${j}`, utc(tarih, x.bas), utc(tarih, x.bit), (x.ogunAd ? x.ogunAd + ": " : "") + x.y.ad, x.y); }); });
  if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(sonOy || "")) { const [t, s] = sonOy.split("T"), m = +s.slice(0, 2) * 60 + +s.slice(3, 5); ek("oy", utc(t, m - 15), utc(t, m), `${ad}: oylama bitiyor`, null, 60); }
  L.push("END:VCALENDAR"); return L.map(katla).join("\r\n") + "\r\n";
}
/** Yıldız ortalaması: gunluk[yer][uye] = {p:1-5, n, t} */
export const puanOrt = g => { const L = Object.values(g || {}).map(x => +x?.p).filter(x => x >= 1 && x <= 5); return L.length ? { ort: L.reduce((a, b) => a + b, 0) / L.length, n: L.length } : null; };
/** Mizahi ödüller. Her kişi en çok bir ödül alır, veri yoksa ödül çıkmaz. */
export function oduller({ uyeler, havuz, masraf, liste = [], araclar = [], kabul = () => false }) {
  const say = f => Object.fromEntries(uyeler.map(u => [u.id, f(u.id)])), alan = new Set(), r = [], ver = (ad, neden, s, en = 1) => { const [u, v] = Object.entries(s).filter(([k]) => !alan.has(k)).sort((a, b) => b[1] - a[1])[0] || []; if (!u || v < en) return; alan.add(u); r.push({ uye: u, ad, neden: neden(v) }); };
  ver("Günün bankası", v => `${Math.round(v / 100).toLocaleString("tr-TR")} TL ödedi`, say(u => masraf.reduce((s, m) => s + (m.odeyen[u] || 0), 0)));
  ver("Baş kaşif", v => `önerdiği ${v} yer kabul edildi`, say(u => havuz.filter(x => x.ekleyen === u && kabul(x)).length));
  ver("Muhalefet lideri", v => `${v} yere hayır dedi`, say(u => havuz.filter(x => x.oy?.[u] < 0).length));
  ver("Kaptan", () => "direksiyondaydı", say(u => araclar.some(a => a.surucu === u) ? 1 : 0));
  ver("Çantası tam", v => `listeden ${v} iş bitirdi`, say(u => liste.filter(x => x.kim === u && x.tamam).length));
  ver("Fark etmezci", v => `${v} kez “fark etmez” dedi`, say(u => havuz.filter(x => x.oy?.[u] === 0).length));
  ver("Evetçi", v => `${v} yere evet dedi`, say(u => havuz.filter(x => x.oy?.[u] === 1).length), 2);
  return r;
}
