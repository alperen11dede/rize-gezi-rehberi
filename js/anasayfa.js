/* ==========================================================
   anasayfa.js — index.html
   - Open-Meteo API'den canlı hava durumu (anahtarsız, ücretsiz)
   - data.json'dan öne çıkan mekanlar
   ========================================================== */
'use strict';

// Rize merkez koordinatları
const HAVA_API_ADRESI =
  'https://api.open-meteo.com/v1/forecast' +
  '?latitude=41.02&longitude=40.52' +
  '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
  '&forecast_days=4&timezone=Europe%2FIstanbul';

const ISTEK_ZAMAN_ASIMI_MS = 8000;

// WMO hava kodlarını Türkçe açıklama + emoji'ye çevirir
function havaKodunuCoz(kod) {
  if (kod === 0) return { ikon: '☀️', yazi: 'Açık' };
  if (kod <= 2) return { ikon: '🌤️', yazi: 'Az bulutlu' };
  if (kod === 3) return { ikon: '☁️', yazi: 'Kapalı' };
  if (kod <= 48) return { ikon: '🌫️', yazi: 'Sisli' };
  if (kod <= 57) return { ikon: '🌦️', yazi: 'Çisenti' };
  if (kod <= 67) return { ikon: '🌧️', yazi: 'Yağmurlu' };
  if (kod <= 77) return { ikon: '🌨️', yazi: 'Karlı' };
  if (kod <= 82) return { ikon: '🌧️', yazi: 'Sağanak' };
  if (kod <= 86) return { ikon: '🌨️', yazi: 'Kar sağanağı' };
  return { ikon: '⛈️', yazi: 'Gök gürültülü' };
}

function gunAdi(tarihMetni) {
  return new Date(tarihMetni).toLocaleDateString('tr-TR', { weekday: 'long' });
}

function havaDurumunuCiz(kapsayici, veri) {
  kapsayici.replaceChildren();
  const simdiki = veri.current;
  const durum = havaKodunuCoz(simdiki.weather_code);

  // Şu anki hava
  const simdiKutusu = document.createElement('div');
  simdiKutusu.className = 'hava-simdi';

  const ikon = document.createElement('span');
  ikon.className = 'hava-ikon';
  ikon.setAttribute('aria-hidden', 'true');
  ikon.textContent = durum.ikon;

  const bilgi = document.createElement('div');
  const derece = document.createElement('div');
  derece.className = 'hava-derece';
  derece.textContent = `${Math.round(simdiki.temperature_2m)}°C`;

  const aciklama = document.createElement('div');
  aciklama.textContent =
    `${durum.yazi} · Hissedilen ${Math.round(simdiki.apparent_temperature)}°C · ` +
    `Nem %${simdiki.relative_humidity_2m} · Rüzgâr ${Math.round(simdiki.wind_speed_10m)} km/sa`;

  bilgi.append(derece, aciklama);
  simdiKutusu.append(ikon, bilgi);

  // Önümüzdeki 3 gün (bugünü atla)
  const tahminListesi = document.createElement('ul');
  tahminListesi.className = 'hava-tahmin';
  tahminListesi.setAttribute('aria-label', 'Üç günlük tahmin');

  for (let i = 1; i < veri.daily.time.length; i++) {
    const gunDurumu = havaKodunuCoz(veri.daily.weather_code[i]);
    const oge = document.createElement('li');

    const gun = document.createElement('strong');
    gun.textContent = gunAdi(veri.daily.time[i]);

    const satir = document.createElement('div');
    satir.textContent = `${gunDurumu.ikon} ${Math.round(veri.daily.temperature_2m_max[i])}° / ${Math.round(veri.daily.temperature_2m_min[i])}°`;
    satir.title = gunDurumu.yazi;

    oge.append(gun, satir);
    tahminListesi.append(oge);
  }

  const kaynak = document.createElement('p');
  kaynak.className = 'hava-kaynak';
  kaynak.textContent = 'Veri kaynağı: Open-Meteo.com';

  const sagTaraf = document.createElement('div');
  sagTaraf.append(tahminListesi, kaynak);

  kapsayici.append(simdiKutusu, sagTaraf);
}

async function havaDurumunuYukle() {
  const kapsayici = document.getElementById('havaDurumu');
  if (!kapsayici) return;

  durumGoster(kapsayici, 'yukleniyor', 'Hava durumu yükleniyor…');

  // Yavaş bağlantıda sonsuza dek beklememek için zaman aşımı
  const iptalDenetcisi = new AbortController();
  const zamanlayici = setTimeout(() => iptalDenetcisi.abort(), ISTEK_ZAMAN_ASIMI_MS);

  try {
    const yanit = await fetch(HAVA_API_ADRESI, { signal: iptalDenetcisi.signal });
    if (!yanit.ok) {
      throw new Error(`Sunucu ${yanit.status} kodu döndürdü.`);
    }
    const veri = await yanit.json();
    havaDurumunuCiz(kapsayici, veri);
  } catch (hata) {
    const mesaj =
      hata.name === 'AbortError'
        ? 'Hava durumu sunucusu zamanında yanıt vermedi.'
        : `Hava durumu alınamadı: ${hata.message}`;
    durumGoster(kapsayici, 'hata', mesaj, { yazi: 'Tekrar dene', tiklaninca: havaDurumunuYukle });
  } finally {
    clearTimeout(zamanlayici);
  }
}

async function oneCikanlariYukle() {
  const izgara = document.getElementById('oneCikanlar');
  if (!izgara) return;

  durumGoster(izgara, 'yukleniyor', 'Öne çıkan yerler yükleniyor…');

  try {
    const mekanlar = await mekanlariGetir();
    const oneCikanlar = mekanlar.filter((mekan) => mekan.oneCikan).slice(0, 6);
    izgara.replaceChildren(...oneCikanlar.map(mekanKartiOlustur));
  } catch (hata) {
    durumGoster(izgara, 'hata', `Mekanlar yüklenemedi. ${hata.message}`, {
      yazi: 'Tekrar dene',
      tiklaninca: oneCikanlariYukle,
    });
  }
}

havaDurumunuYukle();
oneCikanlariYukle();
