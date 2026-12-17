/* ==========================================================
   main.js — tüm sayfalarda ortak kullanılan kodlar
   - Tema (karanlık mod) ve localStorage
   - Mobil menü
   - Favoriler (localStorage)
   - data.json'dan veri çekme (fetch + async/await)
   - Mekan kartı oluşturma (createElement)
   NOT: Bu dosya <head> içinde defer OLMADAN yüklenir; böylece
   kayıtlı tema sayfa çizilmeden önce uygulanır (beyaz parlama olmaz).
   ========================================================== */
'use strict';

const TEMA_ANAHTARI = 'rizeRehberi.tema';
const FAVORI_ANAHTARI = 'rizeRehberi.favoriler';
const VERI_ADRESI = 'data/data.json';

const KATEGORI_ADLARI = {
  doga: 'Doğa',
  yayla: 'Yayla',
  tarih: 'Tarih & Kültür',
  lezzet: 'Lezzet',
};

/* ---------- localStorage yardımcıları ---------- */

// localStorage kapalı/dolu olabilir (ör. gizli sekme); hata sayfayı bozmasın
function depodanOku(anahtar, varsayilanDeger) {
  try {
    const hamDeger = localStorage.getItem(anahtar);
    return hamDeger === null ? varsayilanDeger : JSON.parse(hamDeger);
  } catch (hata) {
    return varsayilanDeger;
  }
}

function depoyaYaz(anahtar, deger) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch (hata) {
    console.warn('localStorage yazılamadı:', hata);
  }
}

/* ---------- Tema ---------- */

// Sayfa çizilmeden önce kayıtlı temayı uygula
if (depodanOku(TEMA_ANAHTARI, 'acik') === 'karanlik') {
  document.documentElement.classList.add('karanlik');
}

function temaDugmesiniGuncelle(dugme) {
  const karanlikMi = document.documentElement.classList.contains('karanlik');
  dugme.textContent = karanlikMi ? '☀️ Açık mod' : '🌙 Karanlık mod';
  dugme.setAttribute('aria-pressed', String(karanlikMi));
}

function temayiDegistir(dugme) {
  const karanlikMi = document.documentElement.classList.toggle('karanlik');
  depoyaYaz(TEMA_ANAHTARI, karanlikMi ? 'karanlik' : 'acik');
  temaDugmesiniGuncelle(dugme);
}

/* ---------- Favoriler ---------- */

function favorileriGetir() {
  const favoriler = depodanOku(FAVORI_ANAHTARI, []);
  return Array.isArray(favoriler) ? favoriler : [];
}

function favoriMi(mekanId) {
  return favorileriGetir().includes(mekanId);
}

// Favoriye ekler veya çıkarır; yeni durumu (true = favoride) döndürür
function favoriDurumunuDegistir(mekanId) {
  const favoriler = favorileriGetir();
  const sira = favoriler.indexOf(mekanId);
  if (sira === -1) {
    favoriler.push(mekanId);
  } else {
    favoriler.splice(sira, 1);
  }
  depoyaYaz(FAVORI_ANAHTARI, favoriler);
  favoriSayaciniGuncelle();
  return sira === -1;
}

function favoriSayaciniGuncelle() {
  const sayac = document.getElementById('favoriSayac');
  if (sayac) {
    sayac.textContent = String(favorileriGetir().length);
  }
}

// Kalp düğmesinin görünümünü classList ile günceller
function favoriDugmesiniBoya(dugme, favorideMi, mekanAdi) {
  dugme.classList.toggle('secili', favorideMi);
  dugme.textContent = favorideMi ? '♥' : '♡';
  dugme.setAttribute('aria-pressed', String(favorideMi));
  dugme.setAttribute(
    'aria-label',
    favorideMi ? `${mekanAdi} favorilerden çıkar` : `${mekanAdi} favorilere ekle`
  );
}

function favoriDugmesiOlustur(mekan) {
  const dugme = document.createElement('button');
  dugme.type = 'button';
  dugme.className = 'favori-dugme';
  favoriDugmesiniBoya(dugme, favoriMi(mekan.id), mekan.ad);

  dugme.addEventListener('click', () => {
    const yeniDurum = favoriDurumunuDegistir(mekan.id);
    favoriDugmesiniBoya(dugme, yeniDurum, mekan.ad);
    // Favoriler sayfası gibi dinleyiciler için özel olay yayınla
    document.dispatchEvent(
      new CustomEvent('favoriDegisti', { detail: { id: mekan.id, favoride: yeniDurum } })
    );
  });

  return dugme;
}

/* ---------- Veri çekme (fetch + async/await) ---------- */

let mekanOnbellegi = null;

async function mekanlariGetir() {
  if (mekanOnbellegi) {
    return mekanOnbellegi;
  }
  const yanit = await fetch(VERI_ADRESI);
  if (!yanit.ok) {
    throw new Error(`Veri dosyası okunamadı (HTTP ${yanit.status}).`);
  }
  const veri = await yanit.json();
  if (!Array.isArray(veri.mekanlar)) {
    throw new Error('Veri dosyasının biçimi beklenenden farklı.');
  }
  mekanOnbellegi = veri.mekanlar;
  return mekanOnbellegi;
}

/* ---------- Durum (yükleniyor / hata / boş) gösterimi ---------- */

// tur: 'yukleniyor' | 'hata' | 'bos'
function durumGoster(kapsayici, tur, mesaj, eylem) {
  kapsayici.replaceChildren();

  const kutu = document.createElement('div');
  kutu.className = `durum durum--${tur}`;
  kutu.setAttribute('role', tur === 'hata' ? 'alert' : 'status');

  if (tur === 'yukleniyor') {
    const cark = document.createElement('div');
    cark.className = 'yukleniyor-cark';
    cark.setAttribute('aria-hidden', 'true');
    kutu.append(cark);
  }

  const metin = document.createElement('p');
  metin.textContent = mesaj;
  kutu.append(metin);

  // eylem: { yazi, tiklaninca } veya { yazi, adres }
  if (eylem) {
    const eylemOgesi = document.createElement(eylem.adres ? 'a' : 'button');
    eylemOgesi.className = 'dugme dugme--cizgili';
    eylemOgesi.textContent = eylem.yazi;
    if (eylem.adres) {
      eylemOgesi.href = eylem.adres;
    } else {
      eylemOgesi.type = 'button';
      eylemOgesi.addEventListener('click', eylem.tiklaninca);
    }
    kutu.append(eylemOgesi);
  }

  kapsayici.append(kutu);
}

/* ---------- Görsel yedeği ---------- */

// Dış bağlantılı fotoğraf açılamazsa kategoriye uygun yerel çizim gösterilir
const YEDEK_GORSELLER = {
  doga: 'img/doga.svg',
  yayla: 'img/yayla.svg',
  tarih: 'img/tarih.svg',
  lezzet: 'img/lezzet.svg',
};

function gorselYedeginiAyarla(gorsel, kategori) {
  gorsel.addEventListener(
    'error',
    () => {
      gorsel.src = YEDEK_GORSELLER[kategori] || YEDEK_GORSELLER.yayla;
    },
    { once: true }
  );
}

/* ---------- Mekan kartı (createElement ile) ---------- */

function mekanKartiOlustur(mekan) {
  const kart = document.createElement('article');
  kart.className = 'kart';
  kart.dataset.id = mekan.id;

  const gorsel = document.createElement('img');
  gorsel.src = mekan.gorsel;
  gorsel.alt = mekan.alt;
  gorsel.loading = 'lazy';
  gorsel.width = 400;
  gorsel.height = 250;
  gorselYedeginiAyarla(gorsel, mekan.kategori);

  const govde = document.createElement('div');
  govde.className = 'kart-govde';

  const etiket = document.createElement('span');
  etiket.className = 'etiket';
  etiket.textContent = `${KATEGORI_ADLARI[mekan.kategori] || mekan.kategori} · ${mekan.ilce}`;

  const baslik = document.createElement('h3');
  baslik.textContent = mekan.ad;

  const ozet = document.createElement('p');
  ozet.textContent = mekan.ozet;

  const alt = document.createElement('div');
  alt.className = 'kart-alt';

  const detayBaglantisi = document.createElement('a');
  detayBaglantisi.className = 'dugme dugme--cizgili';
  detayBaglantisi.href = `detay.html?id=${encodeURIComponent(mekan.id)}`;
  detayBaglantisi.textContent = 'Detaylar';
  detayBaglantisi.setAttribute('aria-label', `${mekan.ad} detayları`);

  alt.append(detayBaglantisi, favoriDugmesiOlustur(mekan));
  govde.append(etiket, baslik, ozet, alt);
  kart.append(gorsel, govde);
  return kart;
}

/* ---------- Sayfa yüklenince ortak kurulum ---------- */

function mobilMenuyuKur() {
  const menuDugme = document.getElementById('menuDugme');
  const anaMenu = document.getElementById('anaMenu');
  if (!menuDugme || !anaMenu) return;

  function menuyuAyarla(acilsinMi) {
    anaMenu.classList.toggle('acik', acilsinMi);
    menuDugme.setAttribute('aria-expanded', String(acilsinMi));
    menuDugme.setAttribute('aria-label', acilsinMi ? 'Menüyü kapat' : 'Menüyü aç');
  }

  // Olay 1: click — hamburger menüyü aç/kapat
  menuDugme.addEventListener('click', () => {
    menuyuAyarla(!anaMenu.classList.contains('acik'));
  });

  // Olay 2: keydown — Esc tuşu menüyü kapatır
  document.addEventListener('keydown', (olay) => {
    if (olay.key === 'Escape' && anaMenu.classList.contains('acik')) {
      menuyuAyarla(false);
      menuDugme.focus();
    }
  });

  // Menüdeki bir bağlantıya tıklanınca menüyü kapat
  anaMenu.addEventListener('click', (olay) => {
    if (olay.target.closest('a')) {
      menuyuAyarla(false);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  mobilMenuyuKur();

  const temaDugme = document.getElementById('temaDugme');
  if (temaDugme) {
    temaDugmesiniGuncelle(temaDugme);
    temaDugme.addEventListener('click', () => temayiDegistir(temaDugme));
  }

  favoriSayaciniGuncelle();

  const yilAlani = document.getElementById('yil');
  if (yilAlani) {
    yilAlani.textContent = String(new Date().getFullYear());
  }
});
