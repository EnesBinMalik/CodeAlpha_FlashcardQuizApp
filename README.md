# CodeAlpha Flashcard Quiz App

**CodeAlpha Sanal Uygulama Geliştirme Stajı — Görev 1** kapsamında, çift taraflı 3D kart deneyimi, sınav modu ve tam kart yönetimi sunan, bağımlılıksız bir web uygulaması.

**Geliştirici:** Enes Öztürk · **Depo:** [EnesBinMalik/CodeAlpha_FlashcardQuizApp](https://github.com/EnesBinMalik/CodeAlpha_FlashcardQuizApp) · **Canlı Demo:** [enesbinmalik.github.io/CodeAlpha_FlashcardQuizApp](https://enesbinmalik.github.io/CodeAlpha_FlashcardQuizApp/)

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white&style=flat-square)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white&style=flat-square)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black&style=flat-square)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Bağımlılık](https://img.shields.io/badge/bağımlılık-0-0f766e?style=flat-square)](https://github.com/EnesBinMalik/CodeAlpha_FlashcardQuizApp)
[![Build](https://img.shields.io/badge/build-gerekmez-0284c7?style=flat-square)](https://github.com/EnesBinMalik/CodeAlpha_FlashcardQuizApp)
[![Erişilebilirlik](https://img.shields.io/badge/erişilebilirlik-WCAG%20AA%20hedefi-7c3aed?style=flat-square)](https://www.w3.org/WAI/WCAG21/quickref/)
[![Lisans](https://img.shields.io/badge/lisans-MIT-111827?style=flat-square)](LICENSE)
[![Durum](https://img.shields.io/badge/durum-tamamlandı-16a34a?style=flat-square)](https://github.com/EnesBinMalik/CodeAlpha_FlashcardQuizApp)
[![Sürüm](https://img.shields.io/badge/s%C3%BCr%C3%BCm-2.0.0-0f766e?style=flat-square)](#sürümler)

---

## İçindekiler

- [Sürümler](#sürümler)
- [Genel Bakış](#genel-bakış)
- [Ekran Görüntüleri](#ekran-görüntüleri)
- [Öne Çıkan Özellikler](#öne-çıkan-özellikler)
- [Klavye Kısayolları](#klavye-kısayolları)
- [Mimari](#mimari)
- [Veri Modeli ve Depolama Şeması](#veri-modeli-ve-depolama-şeması)
- [Kurulum ve Çalıştırma](#kurulum-ve-çalıştırma)
- [CodeAlpha Görev 1 Uyumu](#codealpha-görev-1-uyumu)
- [Erişilebilirlik](#erişilebilirlik)
- [Performans ve Teknik Kararlar](#performans-ve-teknik-kararlar)
- [Doğrulama](#doğrulama)
- [Sürüm Geçmişi](#sürüm-geçmişi)
- [Yol Haritası](#yol-haritası)
- [Lisans](#lisans)

---

## Sürümler

Bu depo, aynı ürünün iki sürümünü birlikte barındırır. Depo kökü her zaman **güncel** sürümdür; ilk prototip kendi klasöründe dondurulmuş olarak saklanır. Böylece ilk fikirden üretim kalitesindeki sürüme giden mimari ve tasarım kararları tek bir bağlantıyla karşılaştırılabilir.

| | **v2.0 — Modüler sürüm** | **v1.0 — İlk prototip** |
| --- | --- | --- |
| Konum | Depo kökü (`/`) | [`versions/v1-prototype/`](versions/v1-prototype/) |
| Durum | Aktif geliştirme | Arşiv — salt okunur |
| Canlı demo | [enesbinmalik.github.io/CodeAlpha_FlashcardQuizApp](https://enesbinmalik.github.io/CodeAlpha_FlashcardQuizApp/) | [Prototipi aç](https://enesbinmalik.github.io/CodeAlpha_FlashcardQuizApp/versions/v1-prototype/) |
| Teknoloji | HTML + CSS + 3 ES modülü | Tek sayfa HTML + CSS + vanilla JS |
| Arayüz dili | İngilizce | Türkçe |
| Kart modeli | 8 alan (kategori, zorluk, hatırlama, zaman damgaları) | 3 alan (soru, cevap, kimlik) |
| Başlangıç destesi | 12 kart | 5 kart |
| Kod hacmi | ≈ 3.800 satır | ≈ 1.860 satır |
| Dokümantasyon | Bu README | [Sürüm notları](versions/v1-prototype/README.md) |

### v1.0 → v2.0: ne değişti?

| Konu | v1.0 (arşiv) | v2.0 (aktif) |
| --- | --- | --- |
| Çalışma biçimi | Tek mod, serbest gezinme | **Study All** ve **Quiz Mode**; isteğe bağlı "yalnızca öğrenilmemişler" filtresi |
| Hatırlama takibi | Yok | `unreviewed` · `review` · `mastered`; destede toplam–mastered–review metrikleri |
| Kart yönetimi | Soru + cevap | Soru, cevap, kategori, difficulty; düzenlemede otomatik zaman damgası |
| Arama ve filtre | Yok | Anlık metin arama; kategori ve difficulty filtreleri |
| Kart sırası | Deste sırası | Fisher–Yates karıştırma, sıra kalıcı; Restart |
| Taşınabilirlik | Yok | JSON dışa/içe aktarma; içe aktarmada şema doğrulama ve normalizasyon |
| Depolama | `codealpha_flashcards_v1` altında düz dizi | `codealpha_flashcards_store_v1` altında sürümlü zarf (`version`, `updatedAt`, `cards`) |
| Mimari | Tek `script.js` | `js/data.js` · `js/storage.js` · `js/app.js` katmanları, `data-action` delegasyonu |
| Erişilebilirlik | Temel ARIA ve odak halkası | Atlama bağlantısı, `aria-live` bildirimler, diyalog odak yönetimi, `prefers-reduced-motion` |
| Boş durumlar | Deste boşsa tek mesaj | Filtre sonucu boş / deste boş için ayrı eylemler |

### v1.0 prototipi

![v1.0 prototipi: açık tema, 5 kartlık deste ve tek sayfalık düzen](docs/ekran-3-v1-prototip.png)

Prototip, tek bir HTML belgesindeki statik iskelet ile `script.js` içindeki durum yönetiminden oluşur. Kart sahnesi ve 3D çevirme fikri buradan gelir; v2.0 bu fikri koruyup veri modelini, kalıcılığı ve erişilebilirliği yeniden kurmuştur.

> **Arşiv notu:** v1.0, AI Studio'nun React + Vite şablonu üzerinde üretildi ancak çalışan uygulama hiçbir zaman React bileşeni olarak yazılmadı (`App.tsx` boş bir kabuktu). Arşivde yalnızca gerçekten çalışan üç dosya tutulur; kullanılmayan iskelet dosyaları `npm run dev` ile boş sayfa açacağı için dahil edilmemiştir. Ayrıntı: [versions/v1-prototype/README.md](versions/v1-prototype/README.md).

---

## Genel Bakış

**CodeAlpha Flashcard Quiz App**, teknik kavramları aktif hatırlama (active recall) yöntemiyle tekrar etmek için tasarlanmış, tarayıcıda çalışan bir çalışma uygulamasıdır. Kullanıcı kartın ön yüzünde soruyu görür, kartı çevirerek cevabı açar, ardından kendi hatırlama durumunu **Mastered** veya **Needs Review** olarak işaretler. Tüm değişiklikler anında `localStorage` içine yazılır; sayfa yenilense veya tarayıcı kapatılsa bile çalışma durumu korunur.

Uygulama; derleme adımı, paket yöneticisi, çatı (framework) veya sunucu tarafı gerektirmez. Yalnızca HTML, CSS ve modern JavaScript (ES Modules) ile yazılmıştır. Bu tercih, projenin herhangi bir statik sunucuda — ya da GitHub Pages üzerinde — olduğu gibi çalışmasını ve kodun okunabilir kalmasını sağlar.

| Sorun | Bu projedeki çözüm |
| --- | --- |
| Kart desteleri dağınık notlarda kayboluyor | Versiyonlanmış tek bir depo (`codealpha_flashcards_store_v1`) ve JSON dışa/içe aktarma |
| Pasif okuma kalıcı öğrenme sağlamıyor | Çift taraflı 3D kart, sınav modu ve kendi kendini değerlendirme |
| Hazır uygulamalar şişkin ve bağımlı | Sıfır bağımlılık, derleme gerektirmeyen ~3.800 satır okunabilir kod |
| Mobilde kullanım zor | 320 px'ten itibaren çalışan akışkan, tek sütuna inen düzen |

---

## Ekran Görüntüleri

Aşağıdaki iki görüntü güncel **v2.0** sürümüne aittir. Arşivdeki v1.0 prototipinin görüntüsü [Sürümler](#sürümler) bölümünde yer alır.

### 1. Çalışma modu — kart ön yüzü ve deste dizini

![Çalışma modu: 3D kartın ön yüzü, ilerleme çubuğu ve deste dizini](docs/ekran-1-calisma-modu.png)

Açık tema, `Card 3 of 12` konumu, %25 ilerleme, kategori/difficulty etiketleri, **Mastered** durumu ve sağ sütunda toplam–mastered–review metrikleri.

### 2. Sınav modu — kart arka yüzü, karanlık tema

![Sınav modu: çevrilmiş kartın cevap yüzü, hatırlama değerlendirmesi ve karanlık tema](docs/ekran-2-kviz-modu.png)

Karanlık tema, **Quiz Mode**, yalnızca öğrenilmemiş kartları gösteren filtre (`Card 4 of 8`, %50) ve cevabın altındaki **Needs Review / Mastered** değerlendirme düğmeleri.

---

## Öne Çıkan Özellikler

### Çift taraflı 3D kart deneyimi

- **Gerçek 3D çevirme animasyonu:** `perspective` + `rotateY(180deg)` ile GPU üzerinde birleştirilen (composited) geçiş; yalnızca `transform` animasyonu yapıldığı için layout/paint tetiklenmez.
- **Ön yüz:** soru, kategori, difficulty ve varsa hatırlama durumu.
- **Arka yüz:** cevap, kart meta bilgisi ve hatırlama değerlendirme düğmeleri.
- **Üç farklı çevirme yolu:** karta tıklama, **Show Answer / Hide Answer** düğmesi ve `Space` kısayolu.
- `prefers-reduced-motion` tercih edildiğinde geçiş süresi 60 ms'ye düşürülür.

### Çalışma ve sınav modları

| Mod | Davranış |
| --- | --- |
| **Study All** | Tüm desteyi, filtrelerle birlikte serbest sırada gezme |
| **Quiz Mode** | Hatırlama odaklı tekrar; isteğe bağlı olarak yalnızca öğrenilmemiş kartları gösterme |
| **Filter Unmastered** | Yalnızca sınav modunda görünür; `mastered` işaretli kartları listeden çıkarır |
| **Shuffle** | Fisher–Yates ile adil karıştırma; sıra kalıcı olarak saklanır |
| **Restart** | Son karta gelindiğinde desteyi baştan başlatma |

### Tam CRUD kart yönetimi

- **Oluştur:** soru, cevap, kategori ve difficulty alanlarıyla yeni kart; alan bazlı doğrulama ve hata mesajları.
- **Oku:** sağ sütundaki **Deck Index** listesi; numaralı, kategorili, aktif kartı vurgulayan ve kendi içinde kaydırılabilen dizin.
- **Güncelle:** kart üzerindeki kalem simgesi veya `E` kısayolu ile düzenleme; `updatedAt` alanı otomatik yenilenir.
- **Sil:** onay diyaloğu ve silinecek sorunun önizlemesi ile güvenli kaldırma.
- **Sıfırla:** 12 kartlık küratörlü başlangıç destesine geri dönme (onaylı).

### Kalıcılık ve taşınabilirlik

- Her değişiklik `localStorage` içine **versiyonlu zarf** (`version`, `updatedAt`, `cards`) olarak yazılır.
- **Export JSON:** desteyi tarih damgalı `.json` dosyası olarak indirir.
- **Import JSON:** hem düz dizi hem de `{ "cards": [...] }` zarfını kabul eder; kayıtları normalize eder, eksik `id`/tarih alanlarını üretir, tekrarlanan kimlikleri ayırır ve geçersiz kayıtları atlar.
- Bozuk veya şema dışı bir kayıt bulunduğunda uygulama çökmez; başlangıç destesine döner.
- Depolama kota hatası veya gizli sekme kısıtı olsa bile uygulama bellek içinde çalışmaya devam eder.
- Diğer sekmelerdeki değişiklikler `storage` olayı ile eşitlenir.

### Tema ve arayüz

- **Açık / karanlık tema:** CSS değişkenleriyle tanımlı tek palet; tercih saklanır ve ilk boyamadan önce uygulanır (tema titremesi yok).
- **Duyarlı düzen:** 1024 px üzerinde 8/4 iki sütun, altında tek sütun; 480 px altında sıkılaştırılmış kart yüksekliği.
- **Durum bildirimleri:** işlem sonuçları 4,5 saniye sonra kendiliğinden kaybolan, kapatılabilir bildirimlerle duyurulur.
- **Boş durumlar:** filtre sonucu boşsa "filtreleri sıfırla", deste tamamen boşsa "başlangıç destesini geri yükle" eylemi sunulur.

---

## Klavye Kısayolları

| Tuş | Eylem | Kapsam |
| --- | --- | --- |
| `Space` | Kartı çevir / cevabı gizle | Kart odağında değilken |
| `←` / `→` | Önceki / sonraki kart | Tüm sayfa |
| `N` | Yeni kart penceresini aç | Tüm sayfa |
| `E` | Aktif kartı düzenle | Tüm sayfa |
| `S` | Desteyi karıştır | Tüm sayfa |
| `Enter` / `Space` | Kart çevir | Kart `role="button"` odağındayken |
| `Esc` | Açık diyaloğu kapat | Modal açıkken |
| `Tab` | Odak sırasıyla ilerle | Tüm sayfa |

Metin alanlarına yazarken ve bir diyalog açıkken kısayollar devre dışı kalır; böylece yazma deneyimi bozulmaz.

---

## Mimari

Uygulama, tek yönlü bir durum akışıyla çalışır. Kullanıcı eylemi → durum güncellemesi → ilgili bölgenin yeniden çizilmesi. Kart çevirme dışındaki tüm etkileşimler durumu değiştirir; çevirme ise animasyonu kesmemek için yalnızca sınıf ve etiket üzerinden yamalanır.

```mermaid
flowchart LR
    A[Kullanıcı eylemi] --> B{Durum güncellemesi}
    B --> C[localStorage zarfı]
    B --> D[Yeniden çizim]
    D --> E[Başlık ve filtreler]
    D --> F[Kart sahnesi]
    D --> G[Deste dizini]
    F --> H[3D çevirme: sadece DOM yaması]
```

```text
CodeAlpha_FlashcardQuizApp/
├── index.html                  # Belge iskeleti, meta/OG etiketleri, tema ön yüklemesi
├── css/
│   └── styles.css              # Tasarım jetonları, bileşenler, 3D çevirme, duyarlı düzen
├── js/
│   ├── data.js                 # Başlangıç destesi, sabitler, JSON doğrulayıcıları
│   ├── storage.js              # Versiyonlu localStorage, dışa aktarma, tema tercihi
│   └── app.js                  # Durum yönetimi, çizim, olaylar, kısayollar, diyaloglar
├── versions/
│   └── v1-prototype/           # Arşiv: v1.0 tek sayfa prototipi (index.html, script.js, style.css, README.md)
├── docs/
│   ├── ekran-1-calisma-modu.png
│   ├── ekran-2-kviz-modu.png
│   └── ekran-3-v1-prototip.png
├── LICENSE
└── README.md
```

| Katman | Dosya | Sorumluluk |
| --- | --- | --- |
| Veri | `js/data.js` | Kart şeması, başlangıç verisi, içe aktarma doğrulaması |
| Kalıcılık | `js/storage.js` | Okuma/yazma, sürüm zarfı, JSON indirme, tema |
| Denetleyici | `js/app.js` | Durum, türetilmiş seçiciler, çizim, olay delegasyonu |
| Görünüm | `css/styles.css` | Tema jetonları, bileşen stilleri, hareket ve baskı |
| İskelet | `index.html` | Anlamsal yapı, erişilebilir başlıklar, statik kontroller |

**Tasarım kararları**

- **Çatı yok:** Uygulamanın tamamı üç modül ve bir stil dosyasından oluşur; `npm install` gerekmez, bakım maliyeti düşüktür.
- **Tek olay dinleyicisi:** Tüm tıklamalar `data-action` niteliği üzerinden belge düzeyinde delegasyonla karşılanır; yeniden çizim sonrası dinleyici yeniden bağlanmaz.
- **Durum → DOM:** Liste ve kart üretimi şablon dizeleriyle yapılır; tüm kullanıcı metinleri `escape` edilerek HTML enjeksiyonu engellenir.
- **Erişilebilir diyaloglar:** `role="dialog"`, `aria-modal`, odak geri yükleme, gövde kaydırma kilidi ve `Esc` desteği.

---

## Veri Modeli ve Depolama Şeması

Her kart aşağıdaki alanlara sahiptir. İçe aktarılan kayıtlarda `id`, `createdAt` ve `updatedAt` zorunlu değildir; eksikse üretilir.

```json
{
  "id": "card-se-01",
  "question": "What does the Dependency Inversion Principle (DIP) in SOLID state?",
  "answer": "High-level modules should not depend on low-level modules; both should depend on abstractions.",
  "category": "Software Engineering",
  "difficulty": "Intermediate",
  "mastery": "unreviewed",
  "createdAt": "2026-01-10T09:00:00.000Z",
  "updatedAt": "2026-01-10T09:00:00.000Z"
}
```

| Alan | Tip | Kural |
| --- | --- | --- |
| `id` | `string` | Tekil; yoksa `card-<uuid>` üretilir |
| `question` | `string` | En az 3 karakter, kırpılır |
| `answer` | `string` | Boş olamaz |
| `category` | `string` | En az 1 karakter; arayüzde en az 2 karakter istenir |
| `difficulty` | `"Beginner" \| "Intermediate" \| "Advanced"` | Geçersiz değer `Intermediate` olur |
| `mastery` | `"unreviewed" \| "review" \| "mastered"` | Geçersiz değer `unreviewed` olur |
| `createdAt` / `updatedAt` | ISO 8601 `string` | Eksikse o anki zaman atanır |

`localStorage` içinde tutulan zarf:

```json
{
  "version": 1,
  "updatedAt": "2026-12-15T10:24:08.512Z",
  "cards": []
}
```

| Anahtar | İçerik |
| --- | --- |
| `codealpha_flashcards_store_v1` | Deste zarfı (sürüm, güncelleme zamanı, kartlar) |
| `codealpha_flashcards_theme_v1` | `"light"` veya `"dark"` |

> Şema sürümü `1` olarak sabittir. İleride alan eklendiğinde `version` artırılıp eski zarflar taşınabilecek şekilde tasarlanmıştır.

---

## Kurulum ve Çalıştırma

**Gereksinimler:** Modern bir tarayıcı (Chrome, Edge, Firefox, Safari — ES Modules ve `crypto.randomUUID` desteği). Derleme aracı veya paket yöneticisi gerekmez.

Uygulama ES Modules kullandığı için `file://` protokolü yerine bir statik sunucu ile açılmalıdır.

```bash
# 1) Depoyu klonlayın
git clone https://github.com/EnesBinMalik/CodeAlpha_FlashcardQuizApp.git
cd CodeAlpha_FlashcardQuizApp

# 2) Herhangi bir statik sunucu ile açın
python -m http.server 4173
# veya
npx serve . -l 4173
```

Ardından `http://localhost:4173` adresini ziyaret edin. VS Code kullanıyorsanız **Live Server** eklentisiyle de açabilirsiniz. GitHub Pages üzerindeki sürüm için kurulum gerekmez: [canlı demo](https://enesbinmalik.github.io/CodeAlpha_FlashcardQuizApp/).

Arşivdeki **v1.0** prototipini yerelde görmek için aynı sunucuda `http://localhost:4173/versions/v1-prototype/` adresini açın. Canlı sürümü: [v1.0 prototipi](https://enesbinmalik.github.io/CodeAlpha_FlashcardQuizApp/versions/v1-prototype/).

**İlk açılışta** 12 kartlık başlangıç destesi yüklenir. **Reset Deck to Defaults** ile istediğiniz zaman bu duruma dönebilirsiniz.

---

## CodeAlpha Görev 1 Uyumu

| Görev beklentisi | Bu depodaki karşılığı |
| --- | --- |
| Flashcard uygulaması geliştirme | Çift taraflı, 3D animasyonlu kart sahnesi (`js/app.js`, `css/styles.css`) |
| Soru ve cevap gösterimi | Ön yüz / arka yüz, `Space`, tıklama ve düğme ile çevirme |
| Kullanıcı etkileşimi | Çalışma ve sınav modları, hatırlama değerlendirmesi, filtreler, arama |
| Kart ekleme–düzenleme–silme | Doğrulamalı modal formlar ve onaylı silme akışı |
| Verilerin korunması | Sürümlü `localStorage` zarfı, JSON dışa/içe aktarma |
| Temiz ve okunabilir kod | Modüler dosya yapısı, JSDoc tipleri, yorumlanmış kritik bölümler |
| Duyarlı tasarım | 320 px–1600 px arası akışkan düzen, mobil içe aktarma kısayolları |
| Dokümantasyon | Bu README, ekran görüntüleri, lisans ve kurulum adımları |

---

## Erişilebilirlik

- Sayfa tek bir `h1`, anlamsal `main`, `header`, `footer` ve `nav` bölgeleriyle yapılandırılmıştır.
- "İçeriğe geç" bağlantısı klavye kullanıcılarına doğrudan kart sahnesine atlama imkânı verir.
- Tüm etkileşimli öğeler görünür `:focus-visible` halkasına sahiptir; odak hiçbir zaman gizlenmez.
- Kart `role="button"`, `aria-pressed` ve dinamik `aria-label` ile duyurulur; ilerleme çubuğu `role="progressbar"` ve `aria-valuenow` taşır.
- Diyaloglar `aria-modal`, `aria-labelledby` ve odak geri yükleme ile çalışır; `Esc` ile kapanır.
- Bildirimler `role="status"` + `aria-live="polite"` ile ekran okuyuculara iletilir.
- Renk paleti açık ve karanlık temada 4.5:1 metin kontrastını hedefler; durum bilgisi yalnızca renkle değil metinle de verilir.
- Hareket hassasiyeti olan kullanıcılar için `prefers-reduced-motion` desteği vardır.

---

## Performans ve Teknik Kararlar

| Karar | Gerekçe |
| --- | --- |
| Çatı ve derleme adımı yok | İlk yüklemede yalnızca 3 küçük JS modülü, 1 CSS dosyası ve 1 HTML belgesi indirilir |
| Yalnızca `transform` animasyonu | Kart çevirme GPU'da birleştirilir; layout thrashing oluşmaz |
| Olay delegasyonu | Yeniden çizimlerde dinleyici sızıntısı olmaz, bellek kullanımı sabit kalır |
| CSS değişkenleriyle tema | Tema geçişi yeniden hesaplama gerektirmez, tek sınıfla anında uygulanır |
| Satır içi SVG ikonlar | Ek ikon kütüphanesi indirilmez; toplam ikon maliyeti birkaç KB |
| Yazı tipleri `preconnect` ile | Google Fonts yalnızca bir kez bağlantı kurar; sistem yazı tipi yedeği tanımlıdır |
| Gizlilik | Kart verileri hiçbir sunucuya gönderilmez; yalnızca tarayıcıda saklanır |

> **Not:** Uygulama tamamen çevrimdışı çalışabilir; yalnızca yazı tipleri için ağ isteği yapılır ve bu istek başarısız olursa sistem yazı tiplerine düşer.

---

## Doğrulama

Sürüm, headless Chromium (CDP) üzerinde uçtan uca test edilmiştir:

- **66 etkileşim kontrolü:** ilk çizim, çevirme, hatırlama işaretleme, klavye kısayolları, sınav filtresi, arama, kategori/difficulty filtreleri, CRUD, içe/dışa aktarma, sıfırlama ve tema kalıcılığı.
- **Konsol:** hata veya uyarı yok.
- **Yeniden yükleme sonrası** deste, hatırlama durumları ve tema tercihi korunuyor.
- **Ekran görüntüleri** 1600×1000 CSS pikselde, 1.25 cihaz piksel oranıyla (2000×1250) alınmıştır; arşiv görüntüsü 2000×1085 olarak kırpılmıştır.
- **v1.0 arşivi** de aynı harness ile açıldı: 5 kartlık deste yükleniyor; çevirme, `Space`, `→`, tema değişimi ve kart ekleme diyaloğu çalışıyor; konsol temiz.

---

## Sürüm Geçmişi

| Sürüm | Tarih | Kapsam | Durum |
| --- | --- | --- | --- |
| **2.0.0** | 15 Aralık 2026 | Bağımlılıksız modüler yeniden yazım: sınav modu, hatırlama takibi, JSON taşınabilirliği, sürümlü depolama, erişilebilirlik | Aktif |
| **1.0.0** | Aralık 2026 | İlk çalışan prototip: 3D çevirme, 5 kartlık deste, CRUD, tema, klavye kısayolları | Arşiv |

**2.0.0 — 15 Aralık 2026**

- Uygulama, React/Vite iskeletinden bağımsız sıfır bağımlılıklı ES modüllerine taşındı.
- Kart şeması genişletildi: kategori, difficulty, hatırlama durumu ve zaman damgaları.
- Sınav modu, "yalnızca öğrenilmemişler" filtresi, arama, karıştırma ve yeniden başlatma eklendi.
- `localStorage` düz dizi yerine sürümlü zarf ile yazılıyor; JSON içe/dışa aktarma şema doğrulaması yapıyor.
- Erişilebilirlik katmanı güçlendirildi: atlama bağlantısı, canlı bildirimler, diyalog odak yönetimi, azaltılmış hareket desteği.
- Düzen 320 px'ten 1600 px'e kadar akışkan hâle getirildi; karanlık tema ilk boyamadan önce uygulanıyor.
- **Bilinçli sınır:** v1.0 farklı bir depolama anahtarı kullandığı için tarayıcıda kalan prototip kartları v2.0'a devralınmaz; v1.0 arşivi kendi verisiyle çalışmaya devam eder.

**1.0.0 — Aralık 2026**

- İlk prototip: tek sayfalık Türkçe arayüz, 3D kart çevirme, 5 kartlık deste, CRUD, tema ve klavye kısayolları.
- Arşiv olarak [`versions/v1-prototype/`](versions/v1-prototype/) altında korunuyor.

Sürüm numaralandırması [Semantic Versioning](https://semver.org/lang/tr/) hattını izler; veri şeması ve depolama biçimi değiştiği için ana sürüm 2'ye yükseltilmiştir.

---

## Yol Haritası

- [ ] SM-2 tabanlı aralıklı tekrar (spaced repetition) planlayıcısı
- [ ] Deste bazlı istatistikler ve zaman içinde hatırlama grafiği
- [ ] CSV içe/dışa aktarma ve Anki uyumlu biçim
- [ ] Etiketleme ve çoklu deste yönetimi
- [ ] PWA desteği ile tamamen çevrimdışı kurulum
- [ ] Çok dilli arayüz (Türkçe / İngilizce)
- [ ] Kart içi görsel ve kod bloğu desteği

---

## Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır. Ayrıntılar için [`LICENSE`](LICENSE) dosyasına bakın.

**Geliştirici:** Enes Öztürk
**Program:** CodeAlpha — Sanal Uygulama Geliştirme Stajı (App Development Internship)
**Görev:** Task 1 — Flashcard Quiz App
