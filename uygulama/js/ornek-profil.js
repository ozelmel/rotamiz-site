// Eşleşme ekranını denemek için uydurulmuş profiller. Gerçek kişi değildir.
export const PROFIL = [
  ["Zeynep", 27, "k", "k", "İzmir", "orta", 2, ["tarih", "fotoğraf", "yemek"], "Antik kentte üç saat kalabilirim, sonra mutlaka tatlı.", 0], ["Barış", 31, "e", "fark", "İzmir", "yogun", 1, ["doğa", "yürüyüş"], "Erken kalkarım, sandviçimi yanımda getiririm.", 1],
  ["Elif", 34, "k", "fark", "Manisa", "az", 2, ["müze", "tarih", "müzik"], "Acelem yok. Müzede bütün etiketleri okurum.", 2], ["Kaan", 24, "e", "fark", "Aydın", "orta", 1, ["deniz", "yemek"], "Kokoreççi haritam var, paylaşırım.", 3],
  ["Aslı", 29, "k", "fark", "İstanbul", "orta", 3, ["yemek", "müze", "fotoğraf"], "Gurme listesini sırayla deniyorum.", 4], ["Onur", 38, "e", "e", "Ankara", "az", 2, ["tarih", "yürüyüş"], "Frig yolunu bitirmek istiyorum.", 5],
  ["Derya", 42, "k", "k", "Ankara", "orta", 2, ["doğa", "fotoğraf"], "Göl ve sis varsa saat beşte bile gelirim.", 6], ["Tolga", 45, "e", "fark", "Bursa", "orta", 2, ["yemek", "müzik", "doğa"], "Araba benden, çalma listesi sizden.", 7],
  ["Nil", 22, "k", "fark", "Eskişehir", "yogun", 1, ["müzik", "müze", "yemek"], "Günde yedi durak rekorum var.", 0], ["Emre", 28, "e", "k", "İstanbul", "orta", 2, ["deniz", "fotoğraf", "tarih"], "Vapur varsa rotaya eklerim.", 1]
].map(([ad, yas, cins, ister, il, tempo, butce, ilgi, not, r], i) => ({ id: "o" + i, ad, yas, cins, ister, il, tempo, butce, ilgi, not, r }));
