// Fiyatlar: Aralık 2026'da okunan haber ve tarife sayfaları. "t: 1" olanlar bizim varsayımımızdır.
export const FIYAT = {
  benzin: { ad: "Benzin (litre)", v: 76, k: "Cumhuriyet, 22.12.2026" }, motorin: { ad: "Motorin (litre)", v: 90, k: "Cumhuriyet, 22.12.2026" }, lpg: { ad: "LPG (litre)", v: 46.5, k: "Cumhuriyet, 22.12.2026" },
  tuketim: { ad: "Tüketim (litre / 100 km)", v: 7, t: 1 }, muzekart: { ad: "MüzeKart (yıllık, kişi)", v: 300, k: "Euronews, 09.11.2026" }, giris: { ad: "MüzeKart dışı giriş (kişi)", v: 300, t: 1 },
  park: { ad: "Otopark (durak başı)", v: 150, t: 1 }, bilet: { ad: "Şehir içi bilet", v: 40, k: "Yeni İzmir, 22.08.2026" }, ogun: { ad: "Ana öğün (kişi)", v: 500, k: "Karekod, 25.03.2026: 350-650 TL" }, gurme: { ad: "Gurme öğün (kişi)", v: 1250, k: "Karekod, 25.03.2026: ana yemek 900-1.600 TL" }, kahvalti: { ad: "Kahvaltı (kişi)", v: 350, t: 1 }, kahve: { ad: "Kahve ve tatlı (kişi)", v: 220, t: 1 }
};
const BILET = { İstanbul: 46.2, İzmir: 35, Ankara: 40, Eskişehir: 40, Kayseri: 39, Adana: 39, Bursa: 40, Antalya: 42, Muğla: 42, Diyarbakır: 15 };
export const otobus = km => Math.round((190 + 1.1 * km) / 10) * 10; // İzmir çıkışlı 9 hattın Enuygun fiyatından kabaca
export const parkUcret = (il, dk, F) => il === "İstanbul" ? (dk <= 60 ? 140 : dk <= 120 ? 180 : dk <= 240 ? 230 : 280) : il === "İzmir" ? 200 : F.park;
export function butce(p, { kisi, mod, yakit = "benzin", kart = 0, ucretsiz = 0, bebek = 0, arac: A = 0, F: E = {}, iller }) {
  const F = Object.fromEntries(Object.entries(FIYAT).map(([k, f]) => [k, E[k] ?? f.v])), r = [], n = Math.max(1, kisi), yiyen = Math.max(1, n - bebek), ek = (ad, tutar, acik, tahmin) => tutar > 0 && r.push({ ad, tutar: Math.round(tutar), acik, tahmin: !!tahmin });
  if (mod === "araba") {
    const l = p.P.filter(x => x.l.tur !== "yuru").reduce((s, x) => s + x.l.km, 0) * F.tuketim / 100, arac = A || Math.ceil(n / 5); ek("Yakıt", l * F[yakit] * arac, `${l.toFixed(1).replace(".", ",")} litre ${FIYAT[yakit].ad.split(" ")[0].toLowerCase()}${arac > 1 ? `, ${arac} araç` : ""}. Köprü ve otoyol geçişi dahil değil.`);
    const D = p.P.filter(x => x.tip !== "son" && x.l.tur !== "yuru"); ek("Otopark", D.reduce((s, x) => s + parkUcret(iller[x.y.il], x.bit - x.bas, F), 0) * arac, `${D.length} durak. İstanbul'da İSPARK 2. bölge, İzmir'de İZELMAN açık otopark tarifesi, diğer illerde varsayım.`, 1);
  } else {
    let s = 0, u = 0, a = 0, b = 0; for (const x of p.P) { if (x.l.tur === "sehirlerarasi") { u += otobus(x.l.km); b++; } else if (x.l.tur !== "yuru") { s += E.bilet ?? BILET[iller[x.y.il ?? x.a.il]] ?? F.bilet; a++; } }
    ek("Şehir içi ulaşım", s * yiyen, `${a} biniş, tam bilet`); ek("Şehirler arası otobüs", u * yiyen, `${b} yolculuk. Mesafeye göre tahmin, bilet alırken bakın.`, 1);
  }
  const Y = p.P.filter(x => x.tip === "yer"), odeyen = Math.max(0, n - ucretsiz), M = Y.filter(x => x.y.u === "M").length, G = Y.filter(x => x.y.u === "P");
  ek("MüzeKart", M ? Math.max(0, odeyen - kart) * F.muzekart : 0, `${M} müze ya da ören yeri. Kart bir yıl geçerli, 18 yaş altı ve 65 üstü ücretsiz.`); ek("Diğer girişler", G.length * odeyen * F.giris, G.map(x => x.y.ad).join(", ") + ". Güncel bileti gişeden doğrulayın.", 1);
  const O = p.P.filter(x => x.tip === "yemek"), of = x => x.ogun === "kahvalti" ? F.kahvalti : x.ogun === "kahve" ? F.kahve : x.y.ms ? F.gurme : F.ogun; ek("Yeme içme", O.reduce((s, x) => s + of(x), 0) * yiyen, O.map(x => x.ogunAd.toLowerCase()).join(", ").replace(/^./, c => c.toLocaleUpperCase("tr")) + (bebek ? `. ${bebek} bebek sayılmadı` : ""), 1);
  const top = r.reduce((s, x) => s + x.tutar, 0); return { r, top, kisi: Math.round(top / n), n };
}
