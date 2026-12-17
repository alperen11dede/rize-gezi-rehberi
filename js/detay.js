/* ==========================================================
   detay.js — detay.html?id=...
   - URL'deki id'ye göre tek bir mekanın ayrıntılarını gösterir
   - Aynı kategoriden benzer yerleri önerir
   ========================================================== */
'use strict';

const detayAlani = document.getElementById('detayAlani');
const benzerIzgara = document.getElementById('benzerYerler');
const benzerBolum = document.getElementById('benzerBolum');

function bilgiSatiriEkle(liste, baslik, deger) {
  const terim = document.createElement('dt');
  terim.textContent = baslik;
  const tanim = document.createElement('dd');
  tanim.textContent = deger;
  liste.append(terim, tanim);
}

function detayiCiz(mekan) {
  document.title = `${mekan.ad} | Rize Gezi Rehberi`;
  detayAlani.replaceChildren();

  const gorselKutusu = document.createElement('figure');
  gorselKutusu.className = 'detay-gorsel';
  const gorsel = document.createElement('img');
  gorsel.src = mekan.gorsel;
  gorsel.alt = mekan.alt;
  gorsel.width = 400;
  gorsel.height = 250;
  gorselYedeginiAyarla(gorsel, mekan.kategori);
  gorselKutusu.append(gorsel);

  const metinKutusu = document.createElement('div');

  const etiketler = document.createElement('div');
  etiketler.className = 'detay-etiketler';
  const kategoriEtiketi = document.createElement('span');
  kategoriEtiketi.className = 'etiket';
  kategoriEtiketi.textContent = KATEGORI_ADLARI[mekan.kategori] || mekan.kategori;
  const konumEtiketi = document.createElement('span');
  konumEtiketi.className = 'etiket etiket--konum';
  konumEtiketi.textContent = `📍 ${mekan.ilce}`;
  etiketler.append(kategoriEtiketi, konumEtiketi);

  const baslik = document.createElement('h1');
  baslik.textContent = mekan.ad;

  const aciklama = document.createElement('p');
  aciklama.textContent = mekan.aciklama;

  const bilgiListesi = document.createElement('dl');
  bilgiListesi.className = 'bilgi-listesi';
  bilgiSatiriEkle(bilgiListesi, 'En iyi zaman', mekan.enIyiZaman);
  bilgiSatiriEkle(bilgiListesi, 'İlçe', mekan.ilce);
  bilgiSatiriEkle(bilgiListesi, 'Gezgin ipucu', mekan.ipucu);

  const eylemler = document.createElement('div');
  eylemler.className = 'detay-eylemler';
  const haritaBaglantisi = document.createElement('a');
  haritaBaglantisi.className = 'dugme';
  haritaBaglantisi.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${mekan.ad} ${mekan.ilce} Rize`)}`;
  haritaBaglantisi.target = '_blank';
  haritaBaglantisi.rel = 'noopener noreferrer';
  haritaBaglantisi.textContent = '🗺️ Haritada gör';
  eylemler.append(haritaBaglantisi, favoriDugmesiOlustur(mekan));

  metinKutusu.append(etiketler, baslik, aciklama, bilgiListesi, eylemler);
  detayAlani.append(gorselKutusu, metinKutusu);
}

function benzerleriCiz(mekan, tumMekanlar) {
  const benzerler = tumMekanlar
    .filter((diger) => diger.kategori === mekan.kategori && diger.id !== mekan.id)
    .slice(0, 3);

  if (benzerler.length === 0) return;
  benzerIzgara.replaceChildren(...benzerler.map(mekanKartiOlustur));
  benzerBolum.hidden = false;
}

async function detaySayfasiniBaslat() {
  const mekanId = new URLSearchParams(window.location.search).get('id');
  durumGoster(detayAlani, 'yukleniyor', 'Yer bilgileri yükleniyor…');

  try {
    const tumMekanlar = await mekanlariGetir();
    const mekan = tumMekanlar.find((m) => m.id === mekanId);

    if (!mekan) {
      durumGoster(detayAlani, 'hata', 'Aradığınız yer bulunamadı.', {
        yazi: 'Tüm yerlere dön',
        adres: 'mekanlar.html',
      });
      return;
    }
    detayiCiz(mekan);
    benzerleriCiz(mekan, tumMekanlar);
  } catch (hata) {
    durumGoster(detayAlani, 'hata', `Veriler yüklenemedi. ${hata.message}`, {
      yazi: 'Tekrar dene',
      tiklaninca: detaySayfasiniBaslat,
    });
  }
}

detaySayfasiniBaslat();
