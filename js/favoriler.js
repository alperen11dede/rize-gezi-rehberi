/* ==========================================================
   favoriler.js — favoriler.html
   - localStorage'daki favori id'lerini data.json ile eşleştirir
   - Favoriden çıkarılan kart anında listeden kalkar
   ========================================================== */
'use strict';

const favoriIzgara = document.getElementById('favoriListesi');
const temizleDugmesi = document.getElementById('favorileriTemizle');

function bosDurumuGoster() {
  durumGoster(favoriIzgara, 'bos', 'Henüz favori yeriniz yok. Beğendiğiniz yerlerdeki ♡ simgesine dokunun.', {
    yazi: 'Gezilecek yerlere göz at',
    adres: 'mekanlar.html',
  });
  temizleDugmesi.hidden = true;
}

async function favorileriCiz() {
  durumGoster(favoriIzgara, 'yukleniyor', 'Favorileriniz yükleniyor…');

  try {
    const tumMekanlar = await mekanlariGetir();
    const favoriIdleri = favorileriGetir();
    const favoriMekanlar = tumMekanlar.filter((mekan) => favoriIdleri.includes(mekan.id));

    if (favoriMekanlar.length === 0) {
      bosDurumuGoster();
      return;
    }
    favoriIzgara.replaceChildren(...favoriMekanlar.map(mekanKartiOlustur));
    temizleDugmesi.hidden = false;
  } catch (hata) {
    durumGoster(favoriIzgara, 'hata', `Favoriler yüklenemedi. ${hata.message}`, {
      yazi: 'Tekrar dene',
      tiklaninca: favorileriCiz,
    });
  }
}

// main.js'teki kalp düğmesinin yayınladığı özel olay
document.addEventListener('favoriDegisti', (olay) => {
  if (olay.detail.favoride) return;
  const kart = favoriIzgara.querySelector(`[data-id="${CSS.escape(olay.detail.id)}"]`);
  if (kart) kart.remove();
  if (!favoriIzgara.querySelector('.kart')) bosDurumuGoster();
});

temizleDugmesi.addEventListener('click', () => {
  depoyaYaz(FAVORI_ANAHTARI, []);
  favoriSayaciniGuncelle();
  bosDurumuGoster();
});

favorileriCiz();
