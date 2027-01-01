// Yol ağı ve süre hesabı. Tarayıcıda ve Node'da aynı çalışır.
import { coz, cizgi } from "./harita.js";
const HIZ = [112, 92, 72, 48];
export const havaKm = (a, b) => { const r = Math.PI / 180, k = Math.cos((a.y + b.y) / 2 * r) * 111.32; return Math.hypot((a.x - b.x) * k, (a.y - b.y) * 110.95); };

export class Ag {
  constructor(j) {
    const N = cizgi(j.n), n = N.length / 2; this.n = n; this.X = new Float64Array(n); this.Y = new Float64Array(n);
    for (let i = 0; i < n; i++) { this.X[i] = N[2 * i]; this.Y[i] = N[2 * i + 1]; }
    const m = j.g.length, g = coz(j.e), al = () => g.next().value; this.m = m; this.A = new Int32Array(m); this.B = new Int32Array(m); this.cl = new Uint8Array(m); this.km = new Float32Array(m); this.s = j.g;
    for (let e = 0, a = 0; e < m; e++) { a += al(); this.A[e] = a; this.B[e] = a + al(); this.cl[e] = al(); this.km[e] = al() / 10; }
    const d = new Int32Array(n + 1); for (let e = 0; e < m; e++) { d[this.A[e] + 1]++; d[this.B[e] + 1]++; } for (let i = 0; i < n; i++) d[i + 1] += d[i];
    this.bas = d.slice(); this.kom = new Int32Array(2 * m); const p = d.slice(); for (let e = 0; e < m; e++) { this.kom[p[this.A[e]]++] = e; this.kom[p[this.B[e]]++] = e; }
    this.bellek = new Map();
  }
  geo(e) { const a = this.A[e], b = this.B[e]; return [this.X[a], this.Y[a], ...cizgi(this.s[e], Math.round(this.X[a] * 1e4), Math.round(this.Y[a] * 1e4)), this.X[b], this.Y[b]]; }
  yakin(p) { let u = 1e9, k = 0; const c = Math.cos(p.y * Math.PI / 180); for (let i = 0; i < this.n; i++) { const d = ((this.X[i] - p.x) * c) ** 2 + (this.Y[i] - p.y) ** 2; if (d < u) { u = d; k = i; } } return k; }
  agac(s) { // Dijkstra, ikili yığın
    if (this.bellek.has(s)) return this.bellek.get(s);
    const n = this.n, D = new Float32Array(n).fill(Infinity), K = new Float32Array(n), O = new Int32Array(n).fill(-1), { bas, kom, A, B, km, cl } = this, W = this.W ??= Float32Array.from(km, (k, e) => k / HIZ[cl[e]] * 60);
    const N = this.hN ??= new Int32Array(4 * this.m + 8), V = this.hV ??= new Float32Array(4 * this.m + 8); let u = 1; N[0] = s; V[0] = D[s] = 0;
    while (u) {
      const d = V[0], a = N[0], xv = V[--u], xn = N[u];
      for (let i = 0; ;) { let c = 2 * i + 1; if (c >= u) { V[i] = xv; N[i] = xn; break; } if (c + 1 < u && V[c + 1] < V[c]) c++; if (V[c] >= xv) { V[i] = xv; N[i] = xn; break; } V[i] = V[c]; N[i] = N[c]; i = c; }
      if (d > D[a]) continue;
      for (let q = bas[a]; q < bas[a + 1]; q++) { const e = kom[q], b = A[e] === a ? B[e] : A[e], t = d + W[e]; if (Math.fround(t) < D[b]) { D[b] = t; K[b] = K[a] + km[e]; O[b] = e; let i = u++; while (i) { const p = i - 1 >> 1; if (V[p] <= t) break; V[i] = V[p]; N[i] = N[p]; i = p; } V[i] = t; N[i] = b; } }
    }
    const r = { D, K, O }; if (this.bellek.size > 120) this.bellek.delete(this.bellek.keys().next().value); this.bellek.set(s, r); return r;
  }
  /** Ağ yönsüz: hazır ağaç hangi uçtaysa onu kullan. */
  yon(a, b) { return !this.bellek.has(a) && this.bellek.has(b) ? [b, a, true] : [a, b, false]; }
  izle(s0, h0) { const [s, h, ters] = this.yon(s0, h0), P = this.izle1(s, h); if (!ters) return P; const q = []; for (let i = P.length - 2; i >= 0; i -= 2) q.push(P[i], P[i + 1]); return q; }
  izle1(s, h) { const { O } = this.agac(s), P = []; let a = h; while (a !== s && O[a] >= 0) { const e = O[a], g = this.geo(e); if (this.B[e] !== a) { const q = []; for (let i = g.length - 2; i >= 0; i -= 2) q.push(g[i], g[i + 1]); P.push(q); a = this.B[e]; } else { P.push(g); a = this.A[e]; } } return P.reverse().flat(); }
}

const enYakin = (L, p, r) => { let u = r, k = null; for (const q of L) { if (Math.abs(q[1] - p.y) > .05) continue; const d = havaKm({ x: q[0], y: q[1] }, p); if (d < u) { u = d; k = q; } } return k && { ad: q3(k), km: u, x: k[0], y: k[1] }; };
const q3 = k => k[2] || "";
export const yakinPark = (U, p) => enYakin(U.park, p, 1.5);
const ADA = /Büyükada|Bozcaada|Akdamar|Giresun Adası|Kız Kulesi/;

/** İki nokta arası ulaşım: {dk, km, tur, metin}. tur: yuru | araba | metro | otobus | sehirlerarasi */
export function bacak(ag, U, a, b, mod) {
  const h = havaKm(a, b), ada = (ADA.test(a.ad) || ADA.test(b.ad)) && a.ad !== b.ad ? 45 : 0, na = a.n ??= ag.yakin(a), nb = b.n ??= ag.yakin(b);
  let km = h * 1.35, dk; 
  if (h < .9 && !ada) return { dk: Math.max(1, Math.round(h * 1.3 / 4.5 * 60)), km: h * 1.3, tur: "yuru" };
  const [ks, kh] = ag.yon(na, nb), T = ag.agac(ks), er = havaKm(a, { x: ag.X[na], y: ag.Y[na] }) + havaKm(b, { x: ag.X[nb], y: ag.Y[nb] });
  const agdan = na !== nb && T.D[kh] < 1e8, kY = agdan ? T.K[kh] * 1.05 + er * 1.35 : 1e9, dY = agdan ? T.D[kh] * 1.09 + er * 1.35 / 28 * 60 : 1e9;
  if (h < 3 && kY > h * 2.2) dk = km / 22 * 60; else if (agdan) { km = kY; dk = dY; } else dk = km / 40 * 60;
  if (h < 12) dk = Math.max(dk, km / 27 * 60); // şehir içi trafik payı
  if (mod === "araba") return { dk: Math.round(dk + 5 + ada), km, tur: "araba", ada: !!ada };
  if (km < 45) {
    const m1 = enYakin(U.metro, a, 1), m2 = m1 && enYakin(U.metro, b, 1), t1 = enYakin(U.tren, a, 1.2), t2 = t1 && enYakin(U.tren, b, 1.2);
    if (m2 && m1.ad !== m2.ad) return { dk: Math.round(km / 28 * 60 + 14 + ada), km, tur: "metro", b1: m1.ad, b2: m2.ad, ada: !!ada };
    if (t2 && t1.ad !== t2.ad) return { dk: Math.round(km / 30 * 60 + 20 + ada), km, tur: "tren", b1: t1.ad, b2: t2.ad, ada: !!ada };
    return { dk: Math.round(km / 18 * 60 + 12 + ada), km, tur: "otobus", ada: !!ada };
  }
  const o1 = enYakin(U.otogar, a, 25), o2 = enYakin(U.otogar, b, 25);
  return { dk: Math.round(dk * 1.2 + 40 + ada), km, tur: "sehirlerarasi", b1: o1?.ad, b2: o2?.ad, ada: !!ada };
}
export function geometri(ag, a, b, l) {
  a.n ??= ag.yakin(a); b.n ??= ag.yakin(b);
  if (l.tur === "yuru" || a.n === b.n) return [a.x, a.y, b.x, b.y];
  const g = ag.izle(a.n, b.n), h = havaKm(a, b); if (h < 3 && l.km < h * 1.4) return [a.x, a.y, b.x, b.y];
  return [a.x, a.y, ...g, b.x, b.y];
}
