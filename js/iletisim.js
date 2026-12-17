/* ==========================================================
   iletisim.js — iletisim.html
   - Gönderimde JavaScript ile doğrulama (preventDefault)
   - Hata mesajları ilgili alanın hemen altında
   - Form taslağı localStorage'a otomatik kaydedilir
   - Başarılı gönderimde geri bildirim
   ========================================================== */
'use strict';

const TASLAK_ANAHTARI = 'rizeRehberi.formTaslagi';

const iletisimFormu = document.getElementById('iletisimFormu');
const basariMesaji = document.getElementById('basariMesaji');
const taslakBilgisi = document.getElementById('taslakBilgisi');
const mesajAlani = document.getElementById('mesaj');
const karakterSayaci = document.getElementById('karakterSayaci');

// Taslağa kaydedilecek alanlar (onay kutusu hariç)
const TASLAK_ALANLARI = ['adSoyad', 'eposta', 'konu', 'ziyaretTarihi', 'mesaj'];

/* ---------- Doğrulama ---------- */

function hataMesajiUret(alan) {
  const gecerlilik = alan.validity;
  const bosluksuzDeger = alan.type === 'checkbox' ? '' : alan.value.trim();

  if (alan.type === 'checkbox') {
    return alan.required && !alan.checked ? 'Devam etmek için bu kutuyu işaretlemelisiniz.' : '';
  }
  // Sadece boşluktan oluşan girdiyi de boş say
  if (gecerlilik.valueMissing || (alan.required && bosluksuzDeger === '')) {
    return alan.tagName === 'SELECT' ? 'Lütfen bir seçim yapın.' : 'Bu alan zorunludur.';
  }
  if (gecerlilik.typeMismatch && alan.type === 'email') {
    return 'Geçerli bir e-posta adresi girin (ör. ad@ornek.com).';
  }
  if (gecerlilik.tooShort || (alan.minLength > 0 && bosluksuzDeger.length < alan.minLength)) {
    return `En az ${alan.minLength} karakter girin (şu an ${bosluksuzDeger.length}).`;
  }
  if (gecerlilik.tooLong) {
    return `En fazla ${alan.maxLength} karakter girebilirsiniz.`;
  }
  if (gecerlilik.rangeUnderflow) {
    return 'Geçmiş bir tarih seçilemez.';
  }
  return '';
}

// Alanı doğrular, hatayı alanın altındaki <p> içine yazar
function alaniDogrula(alan) {
  const hataKutusu = document.getElementById(`${alan.id}Hata`);
  const mesaj = hataMesajiUret(alan);

  if (hataKutusu) hataKutusu.textContent = mesaj;
  alan.classList.toggle('gecersiz', mesaj !== '');
  alan.setAttribute('aria-invalid', String(mesaj !== ''));
  return mesaj === '';
}

function dogrulanacakAlanlar() {
  return Array.from(iletisimFormu.querySelectorAll('input, select, textarea'));
}

/* ---------- Taslak (localStorage) ---------- */

function taslagiKaydet() {
  const taslak = {};
  TASLAK_ALANLARI.forEach((alanId) => {
    taslak[alanId] = iletisimFormu.elements[alanId].value;
  });
  depoyaYaz(TASLAK_ANAHTARI, taslak);
  taslakBilgisi.textContent = `Taslak kaydedildi (${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}).`;
}

function taslagiGeriYukle() {
  const taslak = depodanOku(TASLAK_ANAHTARI, null);
  if (!taslak) return;
  TASLAK_ALANLARI.forEach((alanId) => {
    if (typeof taslak[alanId] === 'string') {
      iletisimFormu.elements[alanId].value = taslak[alanId];
    }
  });
  taslakBilgisi.textContent = 'Önceki ziyaretinizden kalan taslak geri yüklendi.';
}

function karakterSayaciniGuncelle() {
  karakterSayaci.textContent = `${mesajAlani.value.length} / ${mesajAlani.maxLength}`;
}

/* ---------- Olaylar ---------- */

// Olay: input — her değişiklikte taslağı kaydet, sayaç ve hatayı güncelle
iletisimFormu.addEventListener('input', (olay) => {
  basariMesaji.classList.remove('gorunur');
  if (olay.target === mesajAlani) karakterSayaciniGuncelle();
  // Bir kez hatalı işaretlenen alan, düzeltildikçe anında temizlensin
  if (olay.target.classList.contains('gecersiz')) alaniDogrula(olay.target);
  taslagiKaydet();
});

// Olay: change — onay kutusu ve seçim listesi için
iletisimFormu.addEventListener('change', (olay) => {
  if (olay.target.classList.contains('gecersiz')) alaniDogrula(olay.target);
});

// Olay: focusout — kullanıcı alandan çıkınca doğrula (boş bırakılmadıysa)
iletisimFormu.addEventListener('focusout', (olay) => {
  const alan = olay.target;
  if (alan.matches('input, select, textarea') && alan.value !== '' && alan.type !== 'checkbox') {
    alaniDogrula(alan);
  }
});

// Olay: submit — tarayıcının varsayılan gönderimini durdur, JS ile doğrula
iletisimFormu.addEventListener('submit', (olay) => {
  olay.preventDefault();

  const sonuclar = dogrulanacakAlanlar().map(alaniDogrula);
  const formGecerliMi = sonuclar.every(Boolean);

  if (!formGecerliMi) {
    const ilkHatali = iletisimFormu.querySelector('.gecersiz');
    if (ilkHatali) ilkHatali.focus();
    return;
  }

  // Gerçek bir sunucu olmadığından gönderim simüle edilir.
  // Ad bilgisi textContent ile yazıldığı için HTML/JS enjeksiyonu çalışmaz.
  const ad = iletisimFormu.elements.adSoyad.value.trim();
  basariMesaji.textContent = `Teşekkürler ${ad}! Mesajınız alındı, en kısa sürede size dönüş yapacağız.`;
  basariMesaji.classList.add('gorunur');

  iletisimFormu.reset();
  dogrulanacakAlanlar().forEach((alan) => {
    alan.classList.remove('gecersiz');
    alan.removeAttribute('aria-invalid');
  });
  localStorage.removeItem(TASLAK_ANAHTARI);
  taslakBilgisi.textContent = '';
  karakterSayaciniGuncelle();
  basariMesaji.focus();
});

/* ---------- Başlangıç ---------- */

// Ziyaret tarihi bugünden önce olamaz
document.getElementById('ziyaretTarihi').min = new Date().toISOString().split('T')[0];

taslagiGeriYukle();
karakterSayaciniGuncelle();
