// Kendi haritamız: tuval üstünde çizilen, dış harita servisi kullanmayan görünüm.
export const D2R = Math.PI / 180;
export const mx = lon => (lon + 180) / 360;
export const my = lat => .5 - Math.log(Math.tan(Math.PI / 4 + lat * D2R / 2)) / (2 * Math.PI);
export const ux = x => x * 360 - 180;
export const uy = y => (2 * Math.atan(Math.exp((.5 - y) * 2 * Math.PI)) - Math.PI / 2) / D2R;

export function* coz(s) {
  let i = 0;
  while (i < s.length) {
    let b, k = 0, v = 0;
    do { b = s.charCodeAt(i++) - 63; v |= (b & 31) << k; k += 5; } while (b >= 32);
    yield v & 1 ? ~(v >> 1) : v >> 1;
  }
}
export function cizgi(s, x0 = 0, y0 = 0) {
  const o = [], g = coz(s);
  for (let a = g.next(); !a.done; a = g.next()) { x0 += a.value; y0 += g.next().value; o.push(x0 / 1e4, y0 / 1e4); }
  return o;
}
// Path2D koordinatları: Türkiye merkezli, 1e6 ölçekli Mercator
const OX = mx(35), OY = my(39), S = 1e5;
const px = lon => (mx(lon) - OX) * S, py = lat => (my(lat) - OY) * S;
function yol(p, a, kapat) {
  p.moveTo(px(a[0]), py(a[1]));
  for (let i = 2; i < a.length; i += 2) p.lineTo(px(a[i]), py(a[i + 1]));
  if (kapat) p.closePath();
}

export class Harita {
  constructor(cv, veri) {
    this.cv = cv; this.c = cv.getContext("2d"); this.v = veri; this.x = mx(35.2); this.y = my(39); this.z = 5.4;
    this.isaret = []; this.rota = []; this.ek = {}; this.detay = new Map(); this.tikla = null; this.sec = null; this.sim = null; this.katman = { ulasim: false, park: false };
    this.kur(); this.olay();
    this.ro = new ResizeObserver(() => { this.boyut(); this.ciz(); }); this.ro.observe(cv); this.boyut();
  }
  kur() {
    const h = this.v.harita, P = () => new Path2D();
    this.komsu = P(); h.komsu.forEach(r => yol(this.komsu, r, 1));
    this.il = P(); h.il.forEach(i => i.r.forEach(r => yol(this.il, r, 1)));
    this.gol = P(); h.gol.forEach(r => yol(this.gol, r, 1));
    this.ag = [P(), P(), P(), P()];
    const g = this.v.ag; for (let e = 0; e < g.m; e++) yol(this.ag[g.cl[e]], g.geo(e));
    this.ray = P(); this.v.ray.r.forEach(r => yol(this.ray, r)); this.metro = P(); this.v.ray.m.forEach(r => yol(this.metro, r));
    this.ilAd = this.v.yerlesim.yer.filter(y => y[4] === 2); this.ilce = this.v.yerlesim.yer.filter(y => y[4] < 2);
  }
  boyut() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    this.w = r.width; this.h = r.height; this.d = d; this.cv.width = r.width * d; this.cv.height = r.height * d;
    if (this.bekle && this.w) { const b = this.bekle; this.bekle = null; this.sigdir(b); }
  }
  get k() { return 256 * 2 ** this.z; }
  ekran(lon, lat) { return [(mx(lon) - this.x) * this.k + this.w / 2, (my(lat) - this.y) * this.k + this.h / 2]; }
  dunya(a, b) { return [ux((a - this.w / 2) / this.k + this.x), uy((b - this.h / 2) / this.k + this.y)]; }
  sinir() { this.z = Math.max(4.6, Math.min(16, this.z)); this.x = Math.max(mx(24), Math.min(mx(46), this.x)); this.y = Math.max(my(43), Math.min(my(35), this.y)); }
  git(lon, lat, z = this.z) { this.canla(mx(lon), my(lat), z); }
  canla(x, y, z) {
    const a = [this.x, this.y, this.z], t0 = performance.now(), sure = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
    cancelAnimationFrame(this.an);
    const f = t => { const q = sure ? Math.min(1, (t - t0) / sure) : 1, e = 1 - (1 - q) ** 3; this.x = a[0] + (x - a[0]) * e; this.y = a[1] + (y - a[1]) * e; this.z = a[2] + (z - a[2]) * e; this.sinir(); this.ciz(); if (q < 1) this.an = requestAnimationFrame(f); };
    if (sure) this.an = requestAnimationFrame(f); else f(0);
  }
  sigdir(n) {
    if (!n.length) return; if (!this.w) { this.bekle = n; return; }
    const alt = this.alt || 0, ust = this.w < 520 ? 44 : 0, X = n.map(p => mx(p[0])), Y = n.map(p => my(p[1])), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
    const z = Math.min(13, Math.log2(Math.min((this.w - 90) / Math.max(b - a, 1e-7), Math.max(60, this.h - 80 - alt - ust) / Math.max(d - c, 1e-7)) / 256)); // alt: alttaki çubuğun kapladığı yer
    this.canla((a + b) / 2, (c + d) / 2 + (alt - ust) / 2 / (256 * 2 ** z), z);
  }
  olay() {
    const c = this.cv, P = new Map(); let oy = 0, son, hareket;
    const yakin = (cx, cy, dz) => { const r = c.getBoundingClientRect(), a = cx - r.left - this.w / 2, b = cy - r.top - this.h / 2, k = this.k; this.z += dz; this.sinir(); const f = 1 / k - 1 / this.k; this.x += a * f; this.y += b * f; this.ciz(); };
    this.yakin = dz => { const r = c.getBoundingClientRect(); yakin(r.left + r.width / 2, r.top + r.height / 2, dz); };
    c.addEventListener("wheel", e => { e.preventDefault(); cancelAnimationFrame(this.an); yakin(e.clientX, e.clientY, -e.deltaY * (e.deltaMode ? .05 : .0022)); }, { passive: false });
    c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); cancelAnimationFrame(this.an); P.set(e.pointerId, [e.clientX, e.clientY]); hareket = 0; son = null; });
    c.addEventListener("pointermove", e => {
      if (!P.has(e.pointerId)) return; const o = P.get(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 1) { hareket += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]); this.x -= (e.clientX - o[0]) / this.k; this.y -= (e.clientY - o[1]) / this.k; this.sinir(); this.ciz(); }
      else { const [a, b] = [...P.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]); hareket = 99; if (son) yakin((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.log2(u / son)); son = u; }
    });
    const bit = e => { if (!P.delete(e.pointerId)) return; son = null; if (e.type === "pointerup" && !P.size && hareket < 7) { const r = c.getBoundingClientRect(); this.dokun(e.clientX - r.left, e.clientY - r.top); } };
    c.addEventListener("pointerup", bit); c.addEventListener("pointercancel", bit);
    c.addEventListener("keydown", e => { const m = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key]; if (m) { this.x += m[0] / this.k; this.y += m[1] / this.k; } else if (e.key === "+") this.z += .5; else if (e.key === "-") this.z -= .5; else return; e.preventDefault(); this.sinir(); this.ciz(); });
  }
  dokun(a, b) {
    let en = null, u = 24; for (const i of this.isaret) { const [x, y] = this.ekran(i.x, i.y), d = Math.hypot(x - a, y - (i.no ? 0 : 0) - b); if (d < u) { u = d; en = i; } }
    this.tikla?.(en, ...this.dunya(a, b));
  }
  async detayYukle() {
    if (this.z < 9.6) return; const [a, b] = this.dunya(0, this.h), [c, d] = this.dunya(this.w, 0);
    for (let x = Math.floor(a); x <= c; x++) for (let y = Math.floor(b); y <= d; y++) {
      const k = x + "_" + y; if (this.detay.has(k) || !this.v.detayListe.has(k)) continue; this.detay.set(k, null);
      this.v.al("data/d/" + k + ".json").then(j => { const t = { y: [], x, yy: y }; for (const c in j.y) { const p = new Path2D(); j.y[c].forEach(s => yol(p, cizgi(s))); t.y[c] = p; } t.k = new Path2D(); j.k.forEach(s => yol(t.k, cizgi(s), 1)); this.detay.set(k, t); this.ciz(); }).catch(() => this.detay.delete(k));
    }
  }
  ciz() { if (!this.istek) this.istek = requestAnimationFrame(() => { this.istek = 0; this.boya(); }); }
  renk() { const s = getComputedStyle(this.cv), r = n => s.getPropertyValue(n).trim(); return this.R = { deniz: r("--deniz"), kara: r("--kara"), komsu: r("--komsu"), sinir: r("--sinir"), y0: r("--y0"), y1: r("--y1"), y2: r("--y2"), y3: r("--y3"), ray: r("--ray"), metro: r("--metro"), yazi: r("--hyazi"), hale: r("--hale"), rota: r("--rota"), rotaIc: r("--rotaic"), kahve: r("--isaret") }; }
  boya() {
    if (!this.w) return; const c = this.c, R = this.R || this.renk(), d = this.d, z = this.z, m = this.k / S; this.detayYukle();
    c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = R.deniz; c.fillRect(0, 0, this.w, this.h);
    c.setTransform(d * m, 0, 0, d * m, d * (this.w / 2 - (this.x - OX) * this.k), d * (this.h / 2 - (this.y - OY) * this.k)); c.lineJoin = c.lineCap = "round";
    c.fillStyle = R.komsu; c.fill(this.komsu); c.fillStyle = R.kara; c.fill(this.il); c.strokeStyle = R.kara; c.lineWidth = .6 / m; c.stroke(this.il);
    const ince = z >= 9.6 ? [...this.detay.values()].filter(Boolean) : [];
    for (const t of ince) { c.fillStyle = R.deniz; c.fillRect(px(t.x), py(t.yy + 1), px(t.x + 1) - px(t.x), py(t.yy) - py(t.yy + 1)); }
    if (ince.length) { c.fillStyle = R.komsu; c.fill(this.komsu); }
    for (const t of ince) { c.fillStyle = R.kara; c.fill(t.k); c.strokeStyle = R.kara; c.lineWidth = .7 / m; c.stroke(t.k); }
    c.fillStyle = R.deniz; if (z < 11) c.fill(this.gol, "evenodd");
    c.strokeStyle = R.sinir; c.lineWidth = (z > 8 ? 1.4 : .8) / m; c.setLineDash([4 / m, 3 / m]); c.stroke(this.il); c.setLineDash([]);
    const kal = [2.6, 2, 1.4, .8, .7].map(q => q * Math.max(.45, 1.42 ** (z - 7.6)) / m), ust = [16, 14, 11, 8, 5].map(q => q / m);
    const cz = (p, i) => { c.strokeStyle = [R.y0, R.y1, R.y2, R.y3, R.y3][i]; c.lineWidth = Math.min(kal[i], ust[i]); c.stroke(p); };
    const kaba = z >= 9.6 && ince.length;
    if (kaba) for (let i = 4; i >= 0; i--) { if (i === 4 && z < 10.6) continue; for (const t of ince) if (t.y[i]) cz(t.y[i], i); }
    else for (let i = z < 7.6 ? (z < 6.4 ? 1 : 2) : 3; i >= 0; i--) cz(this.ag[i], i);
    c.strokeStyle = R.ray; c.lineWidth = 1.1 / m; if (z > 7) { c.setLineDash([6 / m, 4 / m]); c.stroke(this.ray); c.setLineDash([]); }
    if (z > 9) { c.strokeStyle = R.metro; c.lineWidth = 2.4 / m; c.stroke(this.metro); }
    for (const r of this.rota) { if (!r.p) { r.p = new Path2D(); r.g.length > 3 && yol(r.p, r.g); } c.setLineDash(r.kesik ? [2 / m, 8 / m] : []); c.strokeStyle = R.rotaIc; c.lineWidth = 9 / m; c.stroke(r.p); c.strokeStyle = r.renk || R.rota; c.lineWidth = 5 / m; c.stroke(r.p); c.setLineDash([]); }
    c.setTransform(d, 0, 0, d, 0, 0); this.yazilar(c, R, z); this.isaretler(c, R, z);
  }
  yaz(c, s, x, y, bo, kalin, R, dolu) {
    c.font = `${kalin} ${bo}px Overpass, "Helvetica Neue", Arial, sans-serif`; const w = c.measureText(s).width + 6;
    for (const q of dolu) if (Math.abs(q[0] - x) < (q[2] + w) / 2 && Math.abs(q[1] - y) < (q[3] + bo) / 2 + 2) return false;
    dolu.push([x, y, w, bo]); c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 3.4; c.strokeStyle = R.hale; c.strokeText(s, x, y); c.fillStyle = R.yazi; c.fillText(s, x, y); return true;
  }
  yazilar(c, R, z) {
    const dolu = this.isaret.map(i => { const [x, y] = this.ekran(i.x, i.y); return [x, y, 26, 26]; });
    const ic = (x, y) => x > 0 && y > 0 && x < this.w && y < this.h;
    for (const y of this.ilAd) { const [a, b] = this.ekran(y[2], y[3]); if (ic(a, b)) this.yaz(c, y[0], a, b, z > 8 ? 16 : z > 6.2 ? 14 : 12, 700, R, dolu); }
    if (z > 8.4) for (const y of this.ilce) { const [a, b] = this.ekran(y[2], y[3]); if (ic(a, b)) this.yaz(c, y[0], a, b, 13, 400, R, dolu); }
    const U = this.v.ulasim, nokta = (L, r, ad, mz) => { if (z < mz) return; for (const p of L) { const [a, b] = this.ekran(p[0], p[1]); if (!ic(a, b)) continue; c.beginPath(); c.arc(a, b, 4, 0, 7); c.fillStyle = r; c.fill(); c.lineWidth = 1.5; c.strokeStyle = R.hale; c.stroke(); if (ad && z > mz + 1.2) this.yaz(c, p[2], a, b - 12, 12, 400, R, dolu); } };
    if (this.katman.ulasim) { nokta(U.tren, R.ray, 1, 8); nokta(U.metro, R.metro, 1, 10); nokta(U.iskele, "#1677b8", 1, 9); nokta(U.otogar, "#8a4b9c", 1, 9); }
    if (this.katman.park && z > 11) for (const p of U.park) { const [a, b] = this.ekran(p[0], p[1]); if (!ic(a, b)) continue; c.fillStyle = "#1c5fae"; c.fillRect(a - 7, b - 7, 14, 14); c.fillStyle = "#fff"; c.font = "700 11px Overpass, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("P", a, b + 1); }
  }
  isaretler(c, R, z) {
    const kutu = [];
    for (const i of [...this.isaret].sort((a, b) => (a.no ? 1 : 0) - (b.no ? 1 : 0) || a.y - b.y)) {
      const [x, y] = this.ekran(i.x, i.y); if (x < -30 || y < -30 || x > this.w + 30 || y > this.h + 30) continue;
      const s = this.sec === i.id, r = i.no != null ? 14 : i.kucuk ? 5 : 9;
      c.beginPath(); c.arc(x, y, r + (s ? 4 : 0), 0, 7); c.fillStyle = i.renk || R.kahve; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "#fff"; c.stroke();
      if (i.no != null) { c.fillStyle = "#fff"; c.font = "700 14px Overpass, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(i.no, x, y + 1); }
      if (i.ad && (s || i.no != null && z > 8 || !i.kucuk && z > 9.5)) { c.font = "700 13px Overpass, Arial"; c.textAlign = "center"; const w = c.measureText(i.ad).width + 14; if (!s && kutu.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 && Math.abs(q[1] - y) < 24)) continue; kutu.push([x, y, w]); c.fillStyle = i.renk || R.kahve; c.beginPath(); c.roundRect(x - w / 2, y + r + 5, w, 21, 4); c.fill(); c.fillStyle = "#fff"; c.textBaseline = "middle"; c.fillText(i.ad, x, y + r + 16.5); }
    }
    if (this.sim) { const [x, y] = this.ekran(...this.sim); c.beginPath(); c.arc(x, y, 17, 0, 7); c.fillStyle = "rgba(247,181,0,.35)"; c.fill(); c.beginPath(); c.arc(x, y, 10, 0, 7); c.fillStyle = "#f7b500"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#1d1a16"; c.stroke(); }
  }
}
