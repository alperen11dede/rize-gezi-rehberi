# Rize Gezi Rehberi

> **Canlı site:** https://alperen11dede.github.io/rize-gezi-rehberi/  
> **GitHub deposu:** https://github.com/alperen11dede/rize-gezi-rehberi

CEN303 Web Mobil Programlama dersi final projesi.  
**Hazırlayan:** Alperen Dedeoğlu · **Öğrenci No:** 231401056

## Sitenin amacı

Rize'ye gelecek gezginler için yaylaları, doğa rotalarını, tarihi yerleri ve yöresel lezzetleri bir arada sunan, telefonda da rahat kullanılabilen bir gezi rehberi. Site hiçbir çerçeve veya kütüphane kullanmadan yalnızca **HTML, CSS ve JavaScript** ile yazıldı. Yalnızca Google Fonts'tan yazı tipi alınıyor.

## Sayfalar

| Sayfa | Açıklama |
|---|---|
| `index.html` | Ana sayfa: tanıtım alanı, Open-Meteo'dan **canlı Rize hava durumu** (şu an + 3 gün), kategori kısayolları, öne çıkan yerler |
| `mekanlar.html` | Tüm yerlerin listesi: **anlık arama**, kategori filtresi, sıralama. `?kategori=yayla` gibi bağlantıları destekler |
| `detay.html?id=...` | Seçilen yerin ayrıntıları, en iyi ziyaret zamanı, gezgin ipucu, haritada gör bağlantısı, benzer yerler |
| `favoriler.html` | Kalp simgesiyle kaydedilen yerler (localStorage). Bir favori çıkarıldığında kartı anında listeden kalkar |
| `iletisim.html` | JavaScript ile doğrulanan iletişim formu, otomatik taslak kaydı, karakter sayacı |

## Klasör yapısı

```
rize-gezi-rehberi/
├── index.html  mekanlar.html  detay.html  favoriler.html  iletisim.html
├── css/style.css
├── js/
│   ├── main.js        # ortak: tema, menü, favoriler, fetch, kart oluşturma
│   ├── anasayfa.js    # hava durumu API + öne çıkanlar
│   ├── mekanlar.js    # arama / filtre / sıralama
│   ├── detay.js       # tekil yer sayfası
│   ├── favoriler.js   # favori listesi
│   └── iletisim.js    # form doğrulama + taslak
├── data/data.json     # 17 yerin verisi
└── img/               # logo, ana sayfa fotoğrafı, mekanlar/ (yer fotoğrafları), yedek çizimler, ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

| Gereksinim | Açıklama | Konum |
|---|---|---|
| **HTML** | | |
| En az 3 sayfa + ortak menü | 5 sayfa: `index.html`, `mekanlar.html`, `detay.html`, `favoriler.html`, `iletisim.html`; aynı `<nav>` hepsinde | `index.html`, 33. satır |
| Anlamsal etiketler | header, nav, main, section, article, aside, footer | `index.html`, 20. satır; `iletisim.html`, 107. satır |
| meta viewport | Tüm sayfalarda | `index.html`, 5. satır |
| Doğrulama nitelikli form | required, minlength, maxlength, type="email" | `iletisim.html`, 64. satır |
| Anlamlı alt metni | Her görselin `alt` değeri `data.json` içinde; JS ile atanır | `js/main.js`, 211. satır |
| **CSS** | | |
| Tek harici stil dosyası | `css/style.css` | tüm sayfalarda `<link rel="stylesheet">` |
| CSS değişkenleri (:root) | Renk, boşluk, yazı tipi, gölge | `css/style.css`, 8. satır |
| Flexbox | Üst menü, kart içi, araç çubuğu | `css/style.css`, 149. satır |
| CSS Grid | Kart ızgarası, hava kutusu, detay ve iletişim düzeni | `css/style.css`, 396. satır |
| Medya sorgusu 1 (tablet ≥600px) |  | `css/style.css`, 919. satır |
| Medya sorgusu 2 (masaüstü ≥960px) |  | `css/style.css`, 959. satır |
| Mobilde açılır/kapanır menü | `.ana-menu` / `.ana-menu.acik` | `css/style.css`, 222. satır |
| Geçiş (transition) | Kartlar, düğmeler, menü | `css/style.css`, 410. satır |
| Animasyon (@keyframes) | Hero, kart belirme, yükleniyor çarkı, kalp atışı | `css/style.css`, 353. satır |
| :hover ve :focus |  | `css/style.css`, 414. satır; `css/style.css`, 101. satır |
| Karanlık mod renkleri |  | `css/style.css`, 37. satır |
| **JavaScript: DOM ve olaylar** | | |
| Harici .js, satır içi olay yok | `js/` klasörü; hiçbir HTML'de `onclick` yok | — |
| Olay: click | Hamburger menü | `js/main.js`, 259. satır |
| Olay: keydown | Esc ile menüyü kapatma | `js/main.js`, 264. satır |
| Olay: input | Anlık arama | `js/mekanlar.js`, 75. satır |
| Olay: change | Sıralama | `js/mekanlar.js`, 98. satır |
| Olay: submit | Form gönderimi | `js/iletisim.js`, 115. satır |
| Olay: focusout / özel olay | Alan doğrulama / `favoriDegisti` | `js/iletisim.js`, 107. satır; `js/favoriler.js`, 42. satır |
| createElement ile dinamik öğe | Mekan kartı | `js/main.js`, 204. satır |
| Arama ve filtreleme | Metin + kategori + sıralama | `js/mekanlar.js`, 29. satır |
| classList ile görünüm | Karanlık mod, menü, aktif filtre, favori kalbi | `js/main.js`, 58. satır; `js/main.js`, 253. satır |
| **JavaScript: veri** | | |
| fetch + async/await (data.json) | `data/data.json` | `js/main.js`, 128. satır |
| fetch + async/await (API) | Open-Meteo hava durumu | `js/anasayfa.js`, 93. satır |
| Yükleniyor / hata durumu | Çark + "Tekrar dene" düğmesi | `js/main.js`, 147. satır |
| localStorage | Tema, favoriler, form taslağı | `js/main.js`, 36. satır; `js/iletisim.js`, 66. satır |
| **JavaScript: form** | | |
| preventDefault ile JS doğrulama |  | `js/iletisim.js`, 116. satır |
| Hata mesajı alanın yanında | Her alanın altında `<p id="...Hata">` | `js/iletisim.js`, 50. satır |
| Başarılı gönderim bildirimi |  | `js/iletisim.js`, 130. satır |
| **Güvenli kodlama** | | |
| Kullanıcı girdisi textContent ile | Arama metni ve form adı; projede `innerHTML` kullanılmadı | `js/mekanlar.js`, 53. satır |
| API anahtarı yok | Open-Meteo anahtarsız çalışır | `js/anasayfa.js`, 9. satır |

## Kullanılan API

**Open-Meteo Forecast API** (https://open-meteo.com): ücretsiz ve **API anahtarı gerektirmez**. Rize merkez koordinatları (41.02, 40.52) için anlık sıcaklık, hissedilen sıcaklık, nem, rüzgâr ve 3 günlük tahmin çekilir. İstek 8 saniyede yanıt vermezse `AbortController` ile iptal edilir ve ekranda hata mesajıyla birlikte "Tekrar dene" düğmesi gösterilir.

Proje verisi `data/data.json` dosyasından `fetch` ile okunur.

## Ek özellikler (asgari gereksinimlerin ötesinde)

- 5 sayfa (en az 3 isteniyordu); detay sayfası URL parametresiyle (`URLSearchParams`) çalışır
- Karanlık mod tercihi sayfa çizilmeden uygulanır, açılışta ekran beyaz parlamaz
- Favori sayacı menüde canlı güncellenir; sayfalar arası iletişim için özel olay (`CustomEvent`) kullanılır
- Form taslağı otomatik kaydedilir ve geri yüklenir; mesaj alanında karakter sayacı var
- Erişilebilirlik: "içeriğe atla" bağlantısı, `aria-expanded` / `aria-pressed` / `aria-live` nitelikleri, klavye odak halkaları, Esc ile menü kapatma, `prefers-reduced-motion` desteği
- Kategori filtresi adres çubuğuna yazılır, filtrelenmiş liste bağlantı olarak paylaşılabilir
- Bir yerin fotoğrafı yüklenemezse kategorisine uygun yerel çizim otomatik gösterilir (`gorselYedeginiAyarla`)

## Ekran görüntüleri

| Telefon | Masaüstü |
|---|---|
| ![Ana sayfa – telefon](img/ekran-goruntuleri/telefon-index.png) | ![Ana sayfa – masaüstü](img/ekran-goruntuleri/masaustu-index.png) |
| ![Yerler – telefon](img/ekran-goruntuleri/telefon-mekanlar.png) | ![Yerler – masaüstü](img/ekran-goruntuleri/masaustu-mekanlar.png) |
| ![Detay – telefon](img/ekran-goruntuleri/telefon-detay.png) | ![Detay – masaüstü](img/ekran-goruntuleri/masaustu-detay.png) |
| ![Favoriler – telefon](img/ekran-goruntuleri/telefon-favoriler.png) | ![Favoriler – masaüstü](img/ekran-goruntuleri/masaustu-favoriler.png) |
| ![İletişim – telefon](img/ekran-goruntuleri/telefon-iletisim.png) | ![İletişim – masaüstü](img/ekran-goruntuleri/masaustu-iletisim.png) |

## Görseller ve kaynakları

**Logo ve çizimler:** `img/logo.svg` ile yedek çizimler (`img/doga.svg`, `yayla.svg`, `tarih.svg`, `lezzet.svg`) Claude (yapay zekâ) ile SVG olarak çizildi.

**Fotoğraflar:** Aşağıdaki fotoğraflar internetten alınmıştır; telif hakları sahiplerine aittir ve yalnızca eğitim amaçlı bu ders projesinde kullanılmıştır.

| Görsel | Dosya | Kaynak |
|---|---|---|
| Ana sayfa arka planı | `img/rize-hero.jpg` | https://haberdar61.com/foto-galeri/rizeden-esinlenen-uc-karadeniz-manzarasi-46 |
| Ayder Yaylası | `img/mekanlar/ayder-yaylasi.jpg` | https://avatars.mds.yandex.net/get-altay/17637863/2a0000019c5dbf7bb8ffa177668d04d72416/XXXL |
| Zilkale | `img/mekanlar/zilkale.jpg` | https://avatars.mds.yandex.net/get-altay/18100231/2a0000019eabb0f1101ab996d9b29f713bf0/orig |
| Fırtına Vadisi | `img/mekanlar/firtina-vadisi.jpg` | https://ayder.com.tr/lokasyon/firtina-deresi/1097 |
| Tarihi Taş Köprüler | `img/mekanlar/tas-kopruler.jpg` | https://www.tripadvisor.com.tr/Attractions-g2194945-Activities-c47-t5-Camlihemsin_Rize_Province_Turkish_Black_Sea_Coast.html |
| Palovit Şelalesi | `img/mekanlar/palovit-selalesi.jpg` | https://www.tripadvisor.com.tr/Attraction_Review-g2194945-d10721743-Reviews-or40-Palovit_Selalesi-Camlihemsin_Rize_Province_Turkish_Black_Sea_Coast.html |
| Kaçkar Dağı | `img/mekanlar/kackar-dagi.jpg` | https://goturkiye.com/tr/walking/dogu-karadeniz |
| Çağlayan Vadisi | `img/mekanlar/caglayan-vadisi.jpg` | https://karadeniz.gov.tr/caglayan-vadisi/ |
| Rize Kalesi | `img/mekanlar/rize-kalesi.jpg` | https://karadeniz.gov.tr/rize-kalesi/ |
| Ziraat Botanik Çay Bahçesi | `img/mekanlar/ziraat-cay-bahcesi.jpg` | https://tr.pinterest.com/pin/ziraat-botanik-ay-bahesi--694609942510513682/ |
| Pokut Yaylası | `img/mekanlar/pokut-yaylasi.jpg` | https://www.tripadvisor.com.tr/Attraction_Review-g27098448-d8674122-Reviews-or20-Pokut-Ortankoy_Rize_Province_Turkish_Black_Sea_Coast.html |
| Sal Yaylası | `img/mekanlar/sal-yaylasi.jpg` | https://karadenizdagevleri.com.tr/pokut-sal-yayla-turu |
| Gito Yaylası | `img/mekanlar/gito-yaylasi.jpg` | https://vaveylaturizm.com/gito-elevit-yaylasi-turu |
| Anzer Yaylası | `img/mekanlar/anzer-yaylasi.jpg` | https://www.aa.com.tr/tr/turkiye/anzer-balinin-kilogrami-bin-lira-oldu/1525272 |
| Muhlama | `img/mekanlar/muhlama.jpg` | https://fotopan.com/fotograf/yayla-sofras-nda-kuymak-34a99ca7 |
| Hamsili Pilav | `img/mekanlar/hamsili-pilav.jpg` | https://www.hurriyet.com.tr/lezizz/hamsili-pilav-tarifi-43335099 |
| Laz Böreği | `img/mekanlar/laz-boregi.jpg` | https://ye-mek.net/tarif/laz-boregi |
| Karalahana Çorbası | `img/mekanlar/karalahana-corbasi.jpg` | https://yemek.com/tarif/karalahana-corbasi/ |

## Yerelde çalıştırma

`fetch` ile `data.json` okunduğu için dosyayı çift tıklayarak (`file://`) açmak çalışmayabilir. VS Code'da **Live Server** eklentisiyle `index.html` açılmalı ya da klasörde `python -m http.server` çalıştırılmalıdır.

## Yapay zekâ kullanım beyanı

Bu projede **Claude (Anthropic)** yapay zekâ aracından yararlanılmıştır:

- **Nerede:** Sayfa iskeleti, `css/style.css`, `js/` klasöründeki dosyaların ilk sürümü, `data/data.json` metin içeriği, logo ve `img/` içindeki SVG çizimler ve bu README'nin taslağı.
- **Nasıl:** Ödev yönergesi araca verilip "şehir gezi rehberi" konusuyla tüm gereksinimleri karşılayan bir site istendi. Üretilen kod tarafımdan satır satır incelendi, tarayıcıda telefon ve masaüstü görünümünde test edildi ve düzenlendi.
- **Kendi yaptığım değişiklikler:** Renk teması (`:root` değişkenleri), ana sayfa arka plan fotoğrafı, yer fotoğraflarının seçimi, iletişim bilgileri ve alt bilgi metni.
- Mekan bilgileri genel tanıtım amaçlıdır; ziyaret öncesinde güncel durum resmî kaynaklardan kontrol edilmelidir.