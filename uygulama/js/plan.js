// Program çıkarma: yer seçimi, sıralama, saatleme, yemek molaları, sığmayanlar.
import { bacak, geometri, havaKm } from "./rota.js";
export const TEMPO = { az: { ad: "Sakin", kat: 1.25, pay: 12 }, orta: { ad: "Dengeli", kat: 1, pay: 7 }, yogun: { ad: "Yoğun", kat: .72, pay: 3 } };
export const AGIRLIK = { denge: { ad: "Karışık", w: {} }, yeme: { ad: "Yeme içme", w: { carsi: 1, gezme: .5 } }, gezme: { ad: "Gezme", w: { gezme: 1, carsi: .8, deniz: .7, cocuk: .4 } }, tarih: { ad: "Tarih", w: { tarih: 1 } }, doga: { ad: "Doğa", w: { doga: 1, deniz: .8 } } };
export const FILTRE = {
  hepsi: { ad: "Fark etmez", acik: "Yakınlığa göre seçer." },
  P: { ad: "Popüler", acik: "Dijital izi güçlü mekanlar. Elimizde yıldız puanı yok, gidince siz puanlayın." },
  G: { ad: "Gurme", acik: "MICHELIN Rehberi Türkiye 2027 listesindekiler." },
  B: { ad: "Az bilinen", acik: "Web sitesi olmayan, zincir olmayan küçük yerler. Gitmeden arayın." },
  A: { ad: "Garanti", acik: "Bildik mutfak, sağlam kayıt ya da köklü zincir. Sürprizi az." },
  Y: { ad: "Yeni bir şey", acik: "Her gün yemediğiniz türden: dünya mutfağı, ciğer, kokoreç, tantuni, mantı." }
};
export const saat = d => { d = Math.round(d); return String(Math.floor(d / 60) % 24).padStart(2, "0") + ":" + String(d % 60).padStart(2, "0"); };
export const dakika = s => { const [a, b] = s.split(":"); return a * 60 + +b; };
export const sureYaz = d => { d = Math.round(d); const s = Math.floor(d / 60), k = d % 60; return s ? s + " sa" + (k ? " " + k + " dk" : "") : k + " dk"; };

/** Grup bilgisinden programa etkiler ve kullanıcıya gösterilecek gerekçeler. */
export function uyarla(g = {}) {
  const u = { kat: 1, sonSaat: 2880, mola: 0, ek: {}, not: [], bacakSinir: 0 }, c = g.cocuk || [];
  const kucuk = c.some(x => x.yas === "0-3"), orta = c.some(x => x.yas === "4-7"), buyuk = c.some(x => x.yas === "8-12"), ergen = c.some(x => x.yas === "13-17");
  if (kucuk) { u.kat *= 1.25; u.sonSaat = Math.min(u.sonSaat, 1170); u.mola = 120; u.not.push("Bebek var: sık mola, dönüş en geç 19:30."); }
  if (orta) { u.kat *= 1.1; u.sonSaat = Math.min(u.sonSaat, 1230); u.mola ||= 150; u.not.push("Küçük çocuk var: hayvanat bahçesi, park ve açık alan öne geçti, dönüş en geç 20:30."); }
  if (buyuk) { u.mola ||= 180; u.not.push("Okul çağında çocuk var: uzun müze zinciri yerine hareketli duraklar araya girdi."); }
  if (ergen) u.not.push("Ergen var: sahil, manzara ve tatlı molası şansı arttı.");
  if (c.length) u.ek = { cocuk: 26, k: 12, doga: 5, deniz: 5 };
  if (ergen && !kucuk && !orta) u.ek = { ...u.ek, cocuk: 4, gezme: 8 };
  if (g.yas === "65") { u.kat *= 1.2; u.mola ||= 120; u.uzunCeza = 1; u.not.push("65 yaş üstü var: mola arttı, uzun yürüyüşlü yerler geriye düştü."); }
  if (g.yas === "50") { u.kat *= 1.08; u.not.push("50 yaş üstü grup: duraklarda biraz daha uzun kalınıyor."); }
  if (g.yas === "18" && !c.length) { u.kat *= .92; u.ek.gezme = (u.ek.gezme || 0) + 6; u.not.push("Genç grup: duraklar kısaldı, çarşı ve sahil öne geçti."); }
  if (g.durum === "cift" && !c.length) { u.ek.deniz = 8; u.ek.doga = 5; u.ek.gezme = 5; u.not.push("Çift programı: manzara ve sahil öne geçti, akşam yemeği uzadı."); u.aksam = 20; }
  if (g.durum === "bekar" && !c.length) { u.ek.carsi = 6; u.ek.gezme = (u.ek.gezme || 0) + 4; u.not.push("Bekar grubu: kalabalık, sosyal duraklar öne geçti."); }
  const I = g.ihtiyac || [];
  if (I.includes("tekerlek")) { u.kat *= 1.15; u.mola ||= 120; u.uzunCeza = 1; u.not.push("Tekerlekli sandalye var: duraklara pay eklendi, uygun olmadığını yazdığınız yerler geriye düştü."); }
  if (I.includes("araba")) { u.kat *= kucuk ? 1 : 1.08; u.not.push("Bebek arabası var: uygun olmadığını yazdığınız yerler geriye düştü."); }
  if (I.includes("hayvan")) { u.ek = { ...u.ek, doga: (u.ek.doga || 0) + 8, deniz: (u.ek.deniz || 0) + 6 }; u.not.push("Evcil hayvan var: açık alanlar öne geçti. Kapalı yerlere gitmeden önce sorun."); }
  return u;
}
const MANZARA = new Set(["deniz", "doga", "gezme"]);
const ANA = new Set(["turk", "kebap", "et", "balik", "corba", "lokanta", "kofte", "pide", "ciger", "manti", "tantuni", "evyemegi", "akdeniz", "dunya", "vejetaryen", "tavuk", "pizza", "burger", "meyhane", "kokorec", "cigkofte"]);
const OGUN = { kahvalti: { ad: "Kahvaltı", t: new Set(["kahvalti"]), dk: 45 }, ogle: { ad: "Öğle yemeği", t: ANA, dk: 55 }, kahve: { ad: "Kahve ve tatlı", t: new Set(["kahve", "tatli"]), dk: 25 }, aksam: { ad: "Akşam yemeği", t: ANA, dk: 75 } };
const ZINCIR = /starbucks|burger king|mc ?donald|domino|kfc|popeyes|little caesars|pizza hut|kahve d[uü]nyas[iı]|simit saray[iı]|espresso lab|gloria jean|mado|tavuk d[uü]nyas[iı]|usta d[oö]nerci|sbarro|arby|köfteci yusuf|baydöner|komagene|oses/i;
/** Yemek için gidilecek en uzun yol (dakika). Daha uzağı önerilmez, sonraki durakta yeniden aranır. */
const UZAK = 45;
export function mekanSec(yemek, p, ogun, f, kul, tur, R = [3, 8, 20], sure) {
  const T = OGUN[ogun].t;
  let hv = null; for (const m of yemek) if (m.oy > 0 && T.has(m.t) && !kul.has(m.id) && havaKm(m, p) < 15 && (!hv || m.oy > hv.oy)) hv = m;
  if (hv) return { ...hv, tam: true, havuz: true };
  for (const zor of f === "hepsi" ? [0] : [1, 0]) for (const r of R) {
    let en = null; const L = [];
    for (const m of yemek) {
      if (Math.abs(m.y - p.y) > .2 || kul.has(m.id) || m.uymaz || !T.has(m.t)) continue; if (zor && !m.f.includes(f)) continue; if (tur && ogun !== "kahve" && ogun !== "kahvalti" && m.t !== tur) continue;
      const d = havaKm(m, p) - (m.oy || 0) * 2 + (f !== "A" && ZINCIR.test(m.ad) ? 1.5 : 0); if (havaKm(m, p) < r) L.push([d, m]);
    }
    L.sort((a, b) => a[0] - b[0]); en = L[0]?.[1]; // kuş uçuşu yakın ama yolu uzun olanı ele
    if (sure && L.length) { let w = 1e9; for (const [d, m] of L.slice(0, 8)) { const t = sure(m) + d * 2; if (t < w) { w = t; en = m; } } if (r === R[0] && ogun === "kahvalti" && L.length > 1 && w > 24 || sure(en) > UZAK) en = null; }
    if (!en && ogun === "kahvalti" && r === R[0]) { let e = null, w = 4; for (const m of yemek) if (m.t === "kahve" && !m.uymaz && !kul.has(m.id) && !ZINCIR.test(m.ad) && (!zor || m.f.includes(f))) { const d = havaKm(m, p); if (d < w) { w = d; e = m; } } if (e) return { ...e, tam: !!zor || f === "hepsi", kafe: true }; }
    if (en) return { ...en, tam: !!zor || f === "hepsi" };
  }
  return tur ? mekanSec(yemek, p, ogun, f, kul, null, R, sure) : null;
}

const YOK = L => L?.length ? [`${[...new Set(L)].map(k => OGUN[k].ad).join(" ve ")} için yolunuza yakın kayıtlı mekan bulunamadı. Yanınıza yiyecek alın ya da havuza bir yemek yeri ekleyin.`] : [];
/** Paylaşılan rotayı, gönderenin gördüğü duraklar ve saatlerle kurar. duraklar: [{ y, ogun, bas, bit }] */
export function sabitPlan(D, o, duraklar) {
  const P = [], B = { ...o.baslangic, id: "B" }, S = { ...o.bitis, id: "S" }; let a = B, t = o.bas;
  for (const d of duraklar) { const l = bacak(D.ag, D.ulasim, a, d.y, o.mod), bas = Math.max(d.bas, t + l.dk); t = bas + Math.max(5, d.bit - d.bas); P.push({ tip: d.ogun ? "yemek" : "yer", ...(d.ogun && { ogun: d.ogun, ogunAd: OGUN[d.ogun].ad }), y: d.y, bas, bit: t, l, a, uyari: null }); a = d.y; t += d.ogun ? 3 : TEMPO[o.tempo]?.pay ?? 7; }
  const l = bacak(D.ag, D.ulasim, a, S, o.mod); P.push({ tip: "son", y: S, bas: t + l.dk, bit: t + l.dk, l, a });
  const km = P.reduce((s, p) => s + (p.l.tur === "yuru" ? 0 : p.l.km), 0), yolDk = P.reduce((s, p) => s + p.l.dk, 0); for (const p of P) p.l = { ...p.l, g: geometri(D.ag, p.a, p.y, p.l) };
  const bitis = P.at(-1).bas; return { P, R: P.filter(x => x.tip === "yer").map(x => x.y), bas: o.bas, bit: o.bit, bitis, tasma: 0, bos: Math.max(0, o.bit - bitis), sigmayan: [], km, yolDk, uyar: [], batim: null, o: { mod: o.mod, tempo: o.tempo, agirlik: o.agirlik, filtre: o.filtre } };
}
export const OGUNLER = Object.keys(OGUN);

export function planla(D, o) {
  const { ag, ulasim, yemek } = D, T = TEMPO[o.tempo], A = AGIRLIK[o.agirlik].w, U = uyarla(o.grup), kat = T.kat * U.kat, bas = o.bas, bit = Math.min(o.bit, Math.max(U.sonSaat, bas + 120));
  const B = { ...o.baslangic, id: "B" }, S = { ...o.bitis, id: "S" }, L = new Map();
  const git = (a, b) => { const k = a.id + ">" + b.id; let l = L.get(k); if (!l) L.set(k, l = bacak(ag, ulasim, a, b, o.mod)); return l; };
  const dur = y => Math.max(15, Math.round(y.dk * kat / 5) * 5), puan = y => Math.max(4, 18 + (y.oy ?? .5) * 80 + (A[y.t] || 0) * 30 + (U.ek[y.t] || 0) + (y.c ? U.ek.k || 0 : 0) + Math.max(0, 6 - (y.s || 0)) * 4 - (o.yagmur && (y.t === "doga" || y.t === "deniz") ? 45 : 0) + (o.yagmur && (y.t === "tarih" || y.t === "carsi") ? 12 : 0) - (U.uzunCeza && y.dk > 110 ? 14 : 0) - (y.uymaz ? 60 : 0));
  const aday = o.yerler.map(y => ({ ...y, n: undefined, puan: puan(y), sure: dur(y) }));
  const ogunler = q => { const r = []; if (bas <= 570 && q >= 300) r.push("kahvalti"); if (bas <= 780 && bit >= 840 && q >= 240) r.push("ogle"); if (bit - bas >= 420 || U.mola || o.agirlik === "yeme") r.push("kahve"); if (bit >= 1200 && q >= 300) r.push("aksam"); return r; }, plOgun = ogunler(bit - bas);
  const rez = plOgun.reduce((s, k) => s + OGUN[k].dk * (kat > 1 ? 1.1 : 1) + 8, 0);
  const yol = R => { let t = 0, a = B; for (const y of R) { t += git(a, y).dk + y.sure + T.pay; a = y; } return t + git(a, S).dk; };
  // Akşam kapanan yerleri (müze, çarşı, çocuk yeri) geç saate bırakmayan sıralama bedeli
  const GEC = new Set(["tarih", "carsi", "cocuk"]), oran = rez / Math.max(1, bit - bas), bedel = R => { let t = bas, c = 0, a = B; for (const y of R) { t += (git(a, y).dk + y.sure + T.pay) * (1 + oran); if (GEC.has(y.t)) c += Math.min(120, Math.max(0, t - 1110)) * .6; a = y; } return yol(R) + c; };
  const iyi = R => { let deg = true, en = bedel(R); while (deg) { deg = false; for (let i = 0; i < R.length - 1; i++) for (let j = i + 1; j < R.length; j++) { const q = [...R.slice(0, i), ...R.slice(i, j + 1).reverse(), ...R.slice(j + 1)], t = bedel(q); if (t < en - .5) { R = q; en = t; deg = true; } } } return R; };
  let R = [], kalan = [...aday];
  const ekle = (y, R) => { let en = null, u = 1e9; for (let i = 0; i <= R.length; i++) { const a = R[i - 1] || B, b = R[i] || S, d = git(a, y).dk + git(y, b).dk - git(a, b).dk; if (d < u) { u = d; en = i; } } return [en, u + y.sure + T.pay]; };
  for (;;) { let en = null, u = 0; for (const y of kalan) { const [i, d] = ekle(y, R); if (yol(R) + d + rez > bit - bas) continue; const q = y.puan ** 2 / (d + 45); if (q > u) { u = q; en = [y, i]; } } if (!en) break; R.splice(en[1], 0, en[0]); R = iyi(R); kalan = kalan.filter(y => y !== en[0]); }
  const saatle = (R, manzara) => {
    const P = [], yok = [], kul = new Set(o.kullanilan || []), bekle = [...plOgun]; let t = bas, a = B, sonMola = bas;
    const dene = new Set(), dus = k => { bekle.splice(bekle.indexOf(k), 1); if (k !== "kahve") yok.push(k); }, uygun = k => bekle.includes(k) && !dene.has(k + a.id);
    const yemekYap = (k, sonraki) => {
      const ara = q => mekanSec(yemek, q, k, o.filtre, kul, o.mutfak, undefined, m => git(a, m).dk), uzak = a === B && sonraki && havaKm(a, sonraki) > 40 && k !== "kahvalti", sapma = m => m && git(a, m).dk + git(m, sonraki).dk - git(a, sonraki).dk <= UZAK ? m : null;
      const m = ara(uzak ? sonraki : a) || (sonraki && k !== "kahvalti" ? sapma(mekanSec(yemek, sonraki, k, o.filtre, kul, o.mutfak, undefined, m => git(sonraki, m).dk)) : null);
      if (!m) { dene.add(k + a.id); if (!sonraki) dus(k); return; } bekle.splice(bekle.indexOf(k), 1);
      const l = git(a, m), sr = Math.round((OGUN[k].dk + (k === "aksam" ? U.aksam || 0 : 0)) * (kat > 1 ? 1.1 : 1) / 5) * 5; kul.add(m.id); t += l.dk; P.push({ tip: "yemek", ogun: k, ogunAd: OGUN[k].ad, y: m, bas: t, bit: t + sr, l, a }); t += sr + 3; sonMola = t; a = m; };
    for (let i = 0; i <= R.length; i++) {
      const y = R[i], v = y ? git(a, y).dk : 0, s = y ? t + v + y.sure : 1e4;
      if (uygun("kahvalti") && (i === 0 && (!y || v < 60 || bas >= 480) || i === 1 || t > 600)) { if (t < 660) yemekYap("kahvalti", y); else dus("kahvalti"); i--; continue; }
      if (uygun("ogle") && t >= 690 && t < 990 && (t >= 765 || s > 830)) { yemekYap("ogle", y); i--; continue; }
      if (uygun("ogle") && !y && t > 650 && t < 690) { t = 690; yemekYap("ogle"); i--; continue; }
      if (uygun("kahve") && !uygun("ogle") && (t >= 910 || U.mola && t - sonMola >= U.mola) && t < 1110) { yemekYap("kahve", y); i--; continue; }
      if (uygun("aksam") && t >= 1080 && (s > 1200)) { yemekYap("aksam", y); i--; continue; }
      if (!y) break;
      const l = git(a, y); t += l.dk; if (y.id === manzara && t < o.batim - 25) t = Math.min(o.batim - 25, t + 45); P.push({ tip: "yer", y, bas: t, bit: t + y.sure, l, a, uyari: y.u !== "F" && y.t === "tarih" && (t + y.sure > 1050 || t < 510) ? "Müze saatlerine dikkat: varmadan önce kapanışı kontrol edin." : GEC.has(y.t) && t + y.sure > 1140 ? "Bu saatte kapalı olabilir, gitmeden önce bakın." : null }); t += y.sure + T.pay; a = y;
    }
    if (uygun("aksam") && t >= 990 && bit - t > 80) { t = Math.max(t, 1080); yemekYap("aksam"); }
    const l = git(a, S); P.push({ tip: "son", y: S, bas: t + l.dk, bit: t + l.dk, l, a }); P.yok = [...yok, ...bekle.filter(k => k === "ogle" && t > 840)]; return P;
  };
  let P = saatle(R);
  while (P.at(-1).bas > bit && R.length) { const e = R.reduce((m, y) => y.puan / (y.sure + 20) < m.puan / (m.sure + 20) ? y : m); R = iyi(R.filter(y => y !== e)); kalan.push(e); P = saatle(R); }
  // Gece 22:00'den sonraya kalan müze ve çarşıyı o güne koyma (geç başlayan gezide kullanıcının seçimi kalır)
  const gec = P => bas < 1140 ? P.find(x => x.tip === "yer" && GEC.has(x.y.t) && x.bas >= 1320) : null, geceKalan = new Set();
  for (let x; x = gec(P);) { const e = R.find(y => y.id === x.y.id); geceKalan.add(e.id); R = R.filter(y => y !== e); kalan.push(e); P = saatle(R); }
  // Boş kalan süreyi havuzdan doldur
  for (const y of [...kalan].sort((a, b) => b.puan - a.puan)) { if (bit - P.at(-1).bas < y.sure) continue; const [i] = ekle(y, R), q = iyi([...R.slice(0, i), y, ...R.slice(i)]), p = saatle(q); if (p.at(-1).bas <= bit && gec(p)) geceKalan.add(gec(p).y.id); else if (p.at(-1).bas <= bit) { geceKalan.delete(y.id); R = q; P = p; kalan = kalan.filter(z => z !== y); } }
  // Gün batımını manzaralı bir durağa denk getir: en az ek yolla, bitiş saatini aşmadan
  let batim = null; if (o.batim && o.batim > bas && o.batim < bit) {
    const uyar = p => p.find(x => x.tip === "yer" && MANZARA.has(x.y.t) && x.bas <= o.batim && x.bit >= o.batim); batim = uyar(P)?.y.id || null;
    if (!batim) { let en = 1e9; for (const kis of [1, .85]) { if (batim) break; for (const y of R.filter(y => MANZARA.has(y.t))) { const K = R.filter(z => z !== y).map(z => kis === 1 ? z : { ...z, sure: Math.max(15, Math.round(z.sure * kis / 5) * 5) }); for (let i = 0; i <= K.length; i++) { const q = [...K.slice(0, i), y, ...K.slice(i)]; if (yol(q) - yol(R) > 60) continue; const p = saatle(q, y.id); if (p.at(-1).bas > bit || gec(p) || uyar(p)?.y.id !== y.id) continue; const m = p.reduce((s, x) => s + x.l.dk, 0); if (m < en) { en = m; batim = { q, p, id: y.id }; } } } } if (batim) { R = batim.q; P = batim.p; batim = batim.id; } }
  }
  const bos = Math.max(0, bit - P.at(-1).bas);
  const sigmayan = kalan.map(y => { const [, d] = ekle(y, R), eksik = Math.ceil((d - bos) / 5) * 5; const uz = git(B, y); return { y, gerek: Math.round(d), eksik, neden: d > bit - bas ? `Tek başına ${sureYaz(d)} istiyor, bu güne sığmaz. Ayrı güne ya da konaklamalı plana uygun.` : eksik > 0 ? `${sureYaz(eksik)} daha gerekiyor.` : geceKalan.has(y.id) ? "Gece geç saate kalıyor, o saatte kapalı olur." : `Süre yetiyor görünse de yemek molaları ve sıralama yüzünden bitiş saatini aşıyor.`, km: uz.km }; }).sort((a, b) => a.eksik - b.eksik);
  const km = P.reduce((s, p) => s + (p.l.tur === "yuru" ? 0 : p.l.km), 0), yolDk = P.reduce((s, p) => s + p.l.dk, 0);
  for (const p of P) p.l = { ...p.l, g: geometri(ag, p.a, p.y, p.l) };
  return { P, R, bas, bit, bitis: P.at(-1).bas, tasma: Math.max(0, P.at(-1).bas - bit), bos, sigmayan, km, yolDk, uyar: [...U.not, ...YOK(P.yok)], batim, o: { mod: o.mod, tempo: o.tempo, agirlik: o.agirlik, filtre: o.filtre } };
}
/** Sığmayanları ikinci güne taşır. konakBul(yer): kalınacak yerleşimi verir. İki gün de aynı yerde biter ve başlar. */
export function ikiGun(D, o, konakBul) {
  const ilk = planla(D, o); if (!ilk.sigmayan.length) return null; const son = ilk.P.filter(x => x.tip !== "son").at(-1); if (!son) return null; const konak = konakBul(son.y), g1 = planla(D, { ...o, bitis: konak }); if (!g1.sigmayan.length) return { konak, g1, g2: null };
  const g2 = planla(D, { ...o, baslangic: konak, bas: 540, bit: Math.max(o.bit, 1080), yerler: g1.sigmayan.map(q => o.yerler.find(y => y.id === q.y.id)), kullanilan: [...(o.kullanilan || []), ...g1.P.filter(x => x.tip === "yemek").map(x => x.y.id)] }); return { konak, g1, g2 };
}
export function programlar(D, o) {
  const diger = o.agirlik === "yeme" ? "tarih" : "yeme", V = [["ayar", "Sizin ayarınız", {}], ["sakin", "Acelesiz", { tempo: "az" }], ["dolu", "Dolu dolu", { tempo: "yogun" }], ["tat", diger === "yeme" ? "Lezzet turu" : "Tarih turu", { agirlik: diger, filtre: diger === "yeme" && o.filtre === "hepsi" ? "Y" : o.filtre }]], G = new Set(), r = [];
  for (const [id, ad, f] of V) { const p = planla(D, { ...o, ...f }), k = p.P.map(x => x.y.id).join(); if (G.has(k)) continue; G.add(k); r.push({ id, ad, ...p }); }
  return r;
}
/** Boş kalan süreye ya da çevreye uygun, havuzda olmayan yerler. */
export function oner(D, noktalar, haric, { km = 60, n = 8, tur, cocuk, enCok = 1e9 } = {}) {
  const r = []; for (const y of D.yerler) { if (haric.has(y.id) || tur && y.t !== tur || y.dk > enCok) continue; const d = Math.min(...noktalar.map(p => havaKm(p, y))); if (d <= km) r.push({ y, d, q: d + y.s * km * .03 - (cocuk && y.c ? km * .25 : 0) }); }
  return r.sort((a, b) => a.q - b.q).slice(0, n);
}
/** Başlangıca yakın iller: yol süresine göre. */
export function yakinIller(D, p, enCok = 210) {
  const s = p.n ?? D.ag.yakin(p), T = D.ag.agac(s), r = D.yerlesim.il.map((ad, i) => { const Y = D.yerler.filter(y => y.il === i).map(y => ({ y, dk: T.D[y.agn ??= D.ag.yakin(y)] * 1.03 + 5 })); if (!Y.length) return null; Y.sort((a, b) => a.y.s - b.y.s); return { il: i, ad, dk: Math.min(...Y.map(z => z.dk)), Y: Y.slice(0, 5) }; });
  return r.filter(x => x && x.dk <= enCok).sort((a, b) => a.dk - b.dk);
}
