// Masraf paylaşımı. Tutarlar kuruş (tam sayı) olarak hesaplanır ki toplam hep tutsun.
export function bol(kurus, n) { const a = Math.floor(kurus / n), k = kurus - a * n; return Array.from({ length: n }, (_, i) => a + (i < k ? 1 : 0)); }
/** Paylı bölüşüm. agir: kişi başına pay katsayısı (yarım 0.5, tam 1, çocuklu aile 1.5 gibi); yoksa eşit. Kalan kuruşlar en büyük kesirden başlar. */
export function payla(tutar, pay, agir) {
  const w = pay.map(u => { const v = Number(agir?.[u] ?? 1); return v > 0 && v <= 10 ? v : 1; }); if (w.every(x => x === w[0])) return bol(tutar, pay.length);
  const T = w.reduce((a, b) => a + b, 0), ham = w.map(x => tutar * x / T), r = ham.map(Math.floor); let k = tutar - r.reduce((a, b) => a + b, 0);
  for (const i of ham.map((x, i) => [x - r[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1])) { if (!k--) break; r[i]++; } return r;
}
/** masraf: {odeyen:{uye:kurus}, pay:[uye], tutar}; transfer: {kimden,kime,tutar,durum} */
export function bakiye(uyeler, masraf, transfer = []) {
  const b = Object.fromEntries(uyeler.map(u => [u, 0]));
  for (const m of masraf) { for (const u in m.odeyen) b[u] = (b[u] || 0) + m.odeyen[u]; payla(m.tutar, m.pay, m.agir).forEach((t, i) => b[m.pay[i]] = (b[m.pay[i]] || 0) - t); }
  for (const t of transfer) { b[t.kimden] = (b[t.kimden] || 0) + t.tutar; b[t.kime] = (b[t.kime] || 0) - t.tutar; }
  return b;
}
export function kapat(b) { // en az sayıda havale için büyükten eşle
  const A = Object.entries(b).filter(x => x[1] > 0).sort((a, c) => c[1] - a[1]).map(x => [...x]), V = Object.entries(b).filter(x => x[1] < 0).map(x => [x[0], -x[1]]).sort((a, c) => c[1] - a[1]), r = [];
  for (const v of V) { const t = A.find(a => a[1] === v[1]); if (t) { r.push({ kimden: v[0], kime: t[0], tutar: v[1] }); t[1] = v[1] = 0; } }
  let i = 0, j = 0; while (i < V.length && j < A.length) { if (!V[i][1]) { i++; continue; } if (!A[j][1]) { j++; continue; } const t = Math.min(V[i][1], A[j][1]); r.push({ kimden: V[i][0], kime: A[j][0], tutar: t }); V[i][1] -= t; A[j][1] -= t; }
  return r;
}
/** Sıradaki ödeyen: bakiyesi en düşük kişi. Tutar sınırı aşarsa iki kişiye böler ve ödeme sonrası bakiyeleri eşitlemeye çalışır. */
export function sira(b, tutar = 0, sinir = Infinity) {
  const s = Object.entries(b).sort((a, c) => a[1] - c[1] || (a[0] < c[0] ? -1 : 1)); if (!s.length) return []; if (tutar <= sinir || s.length < 2) return [{ uye: s[0][0], tutar }];
  const f = s[1][1] - s[0][1], x = Math.min(tutar, Math.max(Math.ceil(tutar / 2), Math.round((tutar + f) / 2))); return x >= tutar ? [{ uye: s[0][0], tutar: Math.ceil(tutar / 2) }, { uye: s[1][0], tutar: Math.floor(tutar / 2) }] : [{ uye: s[0][0], tutar: x }, { uye: s[1][0], tutar: tutar - x }];
}
export const ibanTemiz = s => s.replace(/\s/g, "").toUpperCase();
export function ibanGecerli(s) { s = ibanTemiz(s); if (!/^TR\d{24}$/.test(s)) return false; const t = (s.slice(4) + "2927" + s.slice(2, 4)); let m = 0; for (const c of t) m = (m * 10 + +c) % 97; return m === 1; }
export const ibanYaz = s => ibanTemiz(s).replace(/(.{4})/g, "$1 ").trim();
export const tl = k => (k / 100).toLocaleString("tr-TR", { minimumFractionDigits: k % 100 ? 2 : 0, maximumFractionDigits: 2 }) + " TL";
export const kurus = s => { s = String(s).trim().replace(/\s|TL|₺/gi, ""); if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); const n = Number(s); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0; };
