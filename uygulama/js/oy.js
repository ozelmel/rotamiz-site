// Oylama ve gezi arkadaşı eşleşmesi kuralları.
/** kural: "cogunluk" (üyelerin yarısından fazlası evet) | "oybirligi" (herkes evet) */
export function sonuc(oylar, uyeler, kural) {
  const g = uyeler.map(u => oylar?.[u]), e = g.filter(x => x === 1).length, h = g.filter(x => x < 0).length, veto = g.includes(-2), n = uyeler.length, kalan = n - g.filter(x => x != null).length;
  const s = veto ? "ret" : kural === "oybirligi" ? (e === n ? "kabul" : h || g.includes(0) ? "ret" : "bekliyor") : e * 2 > n ? "kabul" : (e + kalan) * 2 <= n ? "ret" : "bekliyor";
  return { e, h, c: g.filter(x => x === 0).length, kalan, n, s, veto };
}
/** Süre dolduysa oy vermeyen sayılmaz; hiç oy yoksa ret. */
export const say = (y, uyeler, kural, bitti) => { const U = bitti ? uyeler.filter(u => y.oy?.[u] != null) : uyeler; return U.length ? sonuc(y.oy, U, kural) : { e: 0, h: 0, c: 0, kalan: 0, n: 0, s: "ret" }; };
export const durum = (y, uyeler, kural, bitti) => y.admin || say(y, uyeler, kural, bitti).s;
export function uyum(a, b, ilKm) {
  if (a.yas < 18 || b.yas < 18 || !a.yas || !b.yas) return null;
  const c = (x, y) => x.ister === "fark" || x.ister === y.cins; if (!c(a, b) || !c(b, a)) return null;
  const y = (x, z) => z.yas >= (x.yasMin || 18) && z.yas <= (x.yasMax || 99); if (!y(a, b) || !y(b, a)) return null;
  const km = ilKm(a.il, b.il); if (km > 250) return null;
  const or = a.ilgi.filter(i => b.ilgi.includes(i)), hep = new Set([...a.ilgi, ...b.ilgi]).size || 1, neden = [];
  let p = 40 * or.length / hep + 20 * (1 - km / 250) + (a.tempo === b.tempo ? 20 : a.tempo === "orta" || b.tempo === "orta" ? 10 : 0) + (a.butce === b.butce ? 20 : Math.abs(a.butce - b.butce) === 1 ? 10 : 0);
  if (or.length) neden.push("Ortak ilgi: " + or.join(", ")); if (a.tempo === b.tempo) neden.push("Aynı tempo"); if (a.butce === b.butce) neden.push("Benzer bütçe"); neden.push(km < 1 ? "Aynı şehir" : `Yaklaşık ${Math.round(km)} km uzakta`);
  return { puan: Math.round(p), neden };
}
