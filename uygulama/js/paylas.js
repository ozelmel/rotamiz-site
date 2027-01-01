// Cihazın paylaşım penceresi, dosya indirme ve gezi özeti kartı.
const K = () => window.Kopru; // Android paketindeki köprü
export const verebilir = () => !!(K() || navigator.share);
export async function metinVer(m) { if (K()) return K().metin(m); await navigator.share({ text: m }); }
export async function dosyaVer(ad, tur, blob) {
  if (K()) { const u = await new Promise((c, r) => { const f = new FileReader(); f.onload = () => c(f.result); f.onerror = r; f.readAsDataURL(blob); }); K().dosya(ad, tur, u.slice(u.indexOf(",") + 1)); return "verildi"; }
  const f = new File([blob], ad, { type: tur });
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return "verildi"; } catch (e) { if (e.name === "AbortError") return "vazgecti"; }
  if (window.claude?.use) { const d = await Promise.race([window.claude.use("downloads"), new Promise(c => setTimeout(c, 8e3, null))]); if (!d) throw Error("indirme yok"); try { await d.save({ filename: ad, data: blob }); return "indi"; } catch (e) { if (/declin|cancel|abort/i.test(e?.code + " " + e?.name + " " + e?.message)) return "vazgecti"; throw e; } }
  const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = ad; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5e3); return "indi";
}
const kes = (c, t, w) => { if (c.measureText(t).width <= w) return t; while (t && c.measureText(t + "…").width > w) t = t.slice(0, -1); return t.trimEnd() + "…"; };
/** Kahverengi yol tabelası biçiminde 1080x1350 kart. */
export function ozetKart(e, { ad, tarih, p, kisi, butce, odul, adlar }) {
  const c = e.getContext("2d"), F = (b, w = 700) => { c.font = `${w} ${b}px Overpass, Arial, sans-serif`; }, yaz = (t, x, y, w) => c.fillText(w ? kes(c, t, w) : t, x, y);
  c.fillStyle = "#6b3a1e"; c.fillRect(0, 0, 1080, 1350); c.strokeStyle = "#fff"; c.lineWidth = 6; c.beginPath(); c.roundRect(28, 28, 1024, 1294, 34); c.stroke();
  c.fillStyle = "#fff"; c.textBaseline = "alphabetic"; c.textAlign = "left"; F(76, 800); yaz(ad, 76, 134, 928); F(34, 500); yaz(tarih, 76, 186, 928);
  // rota çizimi
  const X = 76, Y = 222, W = 928, Hh = 440; c.fillStyle = "#fbfaf6"; c.beginPath(); c.roundRect(X, Y, W, Hh, 18); c.fill();
  const G = p.P.map(x => x.l.g || []), N = [p.P[0].a, ...p.P.map(x => x.y)], q = Math.cos(N[0].y * Math.PI / 180), xs = [...G.flatMap(g => g.filter((_, i) => i % 2 === 0)), ...N.map(n => n.x)].map(x => x * q), ys = [...G.flatMap(g => g.filter((_, i) => i % 2)), ...N.map(n => n.y)];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const x of xs) { if (x < x0) x0 = x; if (x > x1) x1 = x; } for (const y of ys) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const k = Math.min((W - 110) / Math.max(.004, x1 - x0), (Hh - 110) / Math.max(.004, y1 - y0)), px = x => X + W / 2 + (x * q - (x0 + x1) / 2) * k, py = y => Y + Hh / 2 - (y - (y0 + y1) / 2) * k;
  c.lineJoin = c.lineCap = "round"; for (const [r, w] of [["#ffffff", 16], ["#b3261e", 9]]) { c.strokeStyle = r; c.lineWidth = w; for (const g of G) { c.beginPath(); for (let i = 0; i < g.length; i += 2) c.lineTo(px(g[i]), py(g[i + 1])); c.stroke(); } }
  const D = p.P.filter(x => x.tip !== "son"); c.textAlign = "center"; D.forEach((x, i) => { c.fillStyle = x.tip === "yemek" ? "#0d7c86" : "#6b3a1e"; c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.arc(px(x.y.x), py(x.y.y), 21, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#fff"; F(24); c.fillText(i + 1, px(x.y.x), py(x.y.y) + 9); });
  // sayılar
  const s = [[p.R.length, "yer"], [Math.round(p.km), "km"], [kisi, "kişi"], [butce, "kişi başı, tahmin"]]; let x = 76; c.textAlign = "left"; for (const [a, b] of s) { c.fillStyle = "#f7b500"; F(60, 800); c.fillText(a, x, 740); const w = c.measureText(a).width; c.fillStyle = "#fff"; F(28, 500); c.fillText(b, x, 778); x += Math.max(w, c.measureText(b).width) + 60; }
  // duraklar
  const ust = 838, son = odul.length ? 1090 : 1250, L = D.map((d, i) => [i + 1, d]), sut = L.length > 5 ? 2 : 1, sat = Math.min(sut === 2 ? Math.ceil(L.length / 2) : L.length, Math.floor((son - ust) / 46) + 1), gen = sut === 2 ? 440 : 928;
  L.slice(0, sat * sut).forEach(([n, d], i) => { const cx = 76 + Math.floor(i / sat) * 480, cy = ust + (i % sat) * 46; F(31, 800); c.fillStyle = "#f7b500"; c.fillText(n, cx, cy); F(31, 600); c.fillStyle = "#fff"; yaz(d.y.ad, cx + 46, cy, gen - 46); });
  if (odul.length) odul.slice(0, 3).forEach((o, i) => { const y = 1142 + i * 46; F(31, 800); c.fillStyle = "#f7b500"; const t = o.ad + ": "; c.fillText(t, 76, y); const w = c.measureText(t).width; F(31, 600); c.fillStyle = "#fff"; yaz(`${o.uye}, ${o.neden}`, 76 + w, y, 928 - w); });
  F(27, 500); c.fillStyle = "#ffffffd9"; yaz(adlar.length ? adlar.join(", ") : "Rotamız ile planlandı", 76, 1296, 928);
}
