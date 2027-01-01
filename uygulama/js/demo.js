// Demo: örnek grupla adım adım tur. Hiçbir şey saklanmaz, örnek arkadaşlar eklenen yerlere oy verir.
export const DEMO = globalThis.document?.documentElement.dataset.demo != null || globalThis.location?.hash === "#demo"; // ayrı demo sayfası ya da #demo bağlantısı
const ADIM = [
  { k: "grup", m: "Siz Deniz'siniz. Ece, Mert ve Selin ile İzmir'den bir günlüğüne çıkıyorsunuz. Her şeye dokunabilirsiniz, demo kaydedilmez." },
  { k: "havuz", h: ".oy", m: "Yerler ortak havuzda. Birine oy verin, sonuç hemen değişsin." },
  { k: "havuz", h: "#ara", m: "Listeden bir yer ekleyin. Örnek arkadaşlarınız birkaç saniyede oy verecek." },
  { k: "plan", o: 1, m: "Oylardan çıkan gün bu. Haritada nerede, saat kaçta olacağınız oynuyor." },
  { k: "plan", h: ".uclu", m: "Kişi başı tahmini bütçe. Ekonomik, orta ve rahat arasında geçin." },
  { k: "kasa", h: "[data-a=gonder]", m: "Kim ne ödediyse yazılır. Uygulama en az havaleyle kimin kime ne göndereceğini söyler." },
  { k: "plan", h: "[data-a=ozet]", m: "Dönüşte buna basın. Yerleri puanlayın, gezinizin kartını alın." },
  { son: 1, m: "Tur bitti, uygulama sizin. İstediğinizi kurcalayın." }
];
let n = 0, U, e;
export function turKur(u) { U = u; e = document.createElement("aside"); e.id = "tur"; e.setAttribute("aria-label", "Demo turu"); document.querySelector("header").after(e); e.addEventListener("click", x => { const a = x.target.closest("button")?.dataset.t; if (a === "ileri") git(n + 1); if (a === "geri") git(n - 1); if (a === "bastan") { U.sifirla(); git(0); } if (a === "kapat") { e.remove(); e = null; isik(); } }); git(0); }
function git(i) {
  n = i; const a = ADIM[n]; U.durdur(); if (a.k) U.sekme(a.k); if (a.o) U.oynat();
  e.innerHTML = `<p role="status">${a.m}</p><div>${a.son ? `<button data-t="bastan">Baştan başla</button><button class="a" data-t="kapat">Turu kapat</button>` : `<span>${n + 1} / ${ADIM.length - 1}</span>${n ? `<button data-t="geri">Geri</button>` : `<button data-t="kapat">Turu geç</button>`}<button class="a" data-t="ileri">İleri</button>`}</div>`;
  isik(true);
}
/** Anlatılan parçayı çerçeveler; ekran yeniden çizilince de çağrılır. */
export function isik(kay) { for (const x of document.querySelectorAll(".isik")) x.classList.remove("isik"); const h = e && ADIM[n].h, t = h && document.querySelector("#panel " + h); if (!t) return; t.classList.add("isik"); if (kay) { const p = document.querySelector("#panel"); p.scrollTop += t.getBoundingClientRect().top - p.getBoundingClientRect().top - 90; } }
/** Örnek arkadaşların oyu: yere göre değişir ama aynı yerde hep aynıdır. */
export const arkadasOyu = (yer, sira) => [1, 1, 0, 1, -1, 1][([...yer].reduce((s, c) => s * 7 + c.charCodeAt(0), 3) + sira * 5) % 6];
