/* ==========================================================
   mekanlar.js — mekanlar.html
   - Tüm mekanları data.json'dan çekip listeler
   - Metin araması (input olayı), kategori filtresi (click),
     sıralama (change)
   - URL'den kategori okuma: mekanlar.html?kategori=yayla
   ========================================================== */
'use strict';

const filtreDurumu = {
  aramaMetni: '',
  kategori: 'hepsi',
  siralama: 'varsayilan',
};

let tumMekanlar = [];

const mekanIzgarasi = document.getElementById('mekanListesi');
const aramaKutusu = document.getElementById('aramaKutusu');
const filtreDugmeleri = document.querySelectorAll('.filtre-dugme');
const siralamaSecimi = document.getElementById('siralama');
const sonucBilgisi = document.getElementById('sonucBilgisi');

// Türkçe karakterlere duyarlı küçük harfe çevirme (İ → i, I → ı)
function normallestir(metin) {
  return metin.toLocaleLowerCase('tr-TR').trim();
}

function filtrelenmisMekanlariGetir() {
  const aranan = normallestir(filtreDurumu.aramaMetni);

  const sonuc = tumMekanlar.filter((mekan) => {
    const kategoriUyuyor =
      filtreDurumu.kategori === 'hepsi' || mekan.kategori === filtreDurumu.kategori;
    const metinUyuyor =
      aranan === '' ||
      normallestir(`${mekan.ad} ${mekan.ozet} ${mekan.ilce}`).includes(aranan);
    return kategoriUyuyor && metinUyuyor;
  });

  if (filtreDurumu.siralama === 'ad-artan') {
    sonuc.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  } else if (filtreDurumu.siralama === 'ad-azalan') {
    sonuc.sort((a, b) => b.ad.localeCompare(a.ad, 'tr'));
  }
  return sonuc;
}

function listeyiCiz() {
  const gosterilecekler = filtrelenmisMekanlariGetir();

  // Kullanıcı girdisi ekrana textContent ile yazılır (innerHTML DEĞİL)
  sonucBilgisi.textContent =
    filtreDurumu.aramaMetni.trim() === ''
      ? `${gosterilecekler.length} yer listeleniyor.`
      : `"${filtreDurumu.aramaMetni.trim()}" için ${gosterilecekler.length} sonuç bulundu.`;

  if (gosterilecekler.length === 0) {
    durumGoster(mekanIzgarasi, 'bos', 'Aramanıza uygun bir yer bulunamadı. Farklı bir kelime deneyin.');
    return;
  }
  mekanIzgarasi.replaceChildren(...gosterilecekler.map(mekanKartiOlustur));
}

function aktifFiltreyiIsaretle() {
  filtreDugmeleri.forEach((dugme) => {
    const aktifMi = dugme.dataset.kategori === filtreDurumu.kategori;
    dugme.classList.toggle('aktif', aktifMi);
    dugme.setAttribute('aria-pressed', String(aktifMi));
  });
}

function olaylariBagla() {
  // Olay: input — her tuş vuruşunda anlık arama
  aramaKutusu.addEventListener('input', () => {
    filtreDurumu.aramaMetni = aramaKutusu.value;
    listeyiCiz();
  });

  // Olay: click — kategori filtresi
  filtreDugmeleri.forEach((dugme) => {
    dugme.addEventListener('click', () => {
      filtreDurumu.kategori = dugme.dataset.kategori;
      aktifFiltreyiIsaretle();
      listeyiCiz();
      // Adres çubuğunu güncelle (sayfa yenilenmeden); paylaşılabilir bağlantı
      const adres = new URL(window.location.href);
      if (filtreDurumu.kategori === 'hepsi') {
        adres.searchParams.delete('kategori');
      } else {
        adres.searchParams.set('kategori', filtreDurumu.kategori);
      }
      history.replaceState(null, '', adres);
    });
  });

  // Olay: change — sıralama
  siralamaSecimi.addEventListener('change', () => {
    filtreDurumu.siralama = siralamaSecimi.value;
    listeyiCiz();
  });
}

async function mekanlarSayfasiniBaslat() {
  // Ana sayfadaki kategori kutularından gelen ?kategori=... parametresi
  const urlKategori = new URLSearchParams(window.location.search).get('kategori');
  if (urlKategori && Object.hasOwn(KATEGORI_ADLARI, urlKategori)) {
    filtreDurumu.kategori = urlKategori;
  }
  aktifFiltreyiIsaretle();

  durumGoster(mekanIzgarasi, 'yukleniyor', 'Gezilecek yerler yükleniyor…');
  sonucBilgisi.textContent = '';

  try {
    tumMekanlar = await mekanlariGetir();
    listeyiCiz();
  } catch (hata) {
    durumGoster(mekanIzgarasi, 'hata', `Veriler yüklenemedi. ${hata.message}`, {
      yazi: 'Tekrar dene',
      tiklaninca: mekanlarSayfasiniBaslat,
    });
  }
}

olaylariBagla();
mekanlarSayfasiniBaslat();
