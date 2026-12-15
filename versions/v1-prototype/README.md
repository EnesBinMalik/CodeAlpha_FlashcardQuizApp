# v1.0 — İlk Prototip (arşiv)

Bu klasör, **CodeAlpha Flashcard Quiz App**'in ilk çalışan sürümünün dondurulmuş hâlidir. Buradaki kod bilinçli olarak değiştirilmez; aktif geliştirme depo kökündeki **v2.0** üzerinde sürer.

| Alan | Değer |
| --- | --- |
| Sürüm | **1.0.0** |
| Durum | Arşiv — salt okunur |
| Yayın tarihi | Aralık 2026 |
| Arayüz dili | Türkçe |
| Teknoloji | HTML + CSS + vanilla JavaScript (ES Module) |
| Dosya sayısı | 3 (`index.html`, `style.css`, `script.js`) |
| Bağımlılık / derleme | Yok |
| Kod hacmi | ≈ 1.860 satır |
| Canlı adres | [v1.0 prototipi](https://enesbinmalik.github.io/CodeAlpha_FlashcardQuizApp/versions/v1-prototype/) |

---

## Nasıl çalıştırılır

`script.js` bir ES Module olarak yüklendiği için sayfa `file://` yerine statik bir sunucudan açılmalıdır. Depo kökünde:

```bash
python -m http.server 4173
```

Ardından `http://localhost:4173/versions/v1-prototype/` adresine gidin. Kök dizindeki v2.0 uygulaması ise `http://localhost:4173/` adresinde açılır.

## Bu sürümde olanlar

- **Çift taraflı 3D kart:** `perspective` + `rotateY(180deg)` ile GPU üzerinde çalışan çevirme; karta tıklama, **Show Answer** düğmesi ve `Space` kısayolu.
- **5 kartlık varsayılan deste:** HTTP durum kodları, `let`/`const`, Flexbox–Grid, `merge`/`rebase` ve semantik HTML konularında Türkçe sorular.
- **Tam CRUD:** doğrulamalı ekleme/düzenleme formu, önizlemeli ve onaylı silme, örnek desteyi geri yükleme.
- **Deste listesi:** numaralı, kaydırılabilir yan sütun; aktif kart vurgusu.
- **İlerleme çubuğu:** `role="progressbar"` ve `aria-valuenow` ile kart konumu.
- **Açık/koyu tema:** sistem tercihine saygı duyar, seçim `localStorage` içinde saklanır.
- **Klavye kısayolları:** `Space` (çevir), `←` / `→` (kart değiştir), `Esc` (diyaloğu kapat); yazı alanlarında ve modal açıkken devre dışı.
- **Kalıcılık:** kartlar `codealpha_flashcards_v1` anahtarı altında düz bir dizi olarak saklanır.

## v2.0'da eklenenler

| Yetenek | v1.0 | v2.0 |
| --- | --- | --- |
| Sınav modu ve hatırlama takibi | — | Study / Quiz modu, `mastered` · `review` · `unreviewed` |
| Kart meta verisi | — | `category`, `difficulty`, zaman damgaları |
| Arama ve filtreler | — | Metin arama, kategori, difficulty, "yalnızca öğrenilmemişler" |
| Karıştırma ve yeniden başlatma | — | Fisher–Yates karıştırma (sıra kalıcı), Restart |
| JSON taşınabilirliği | — | Export / Import, şema doğrulama ve normalizasyon |
| Depolama biçimi | Düz dizi | Sürümlü zarf (`version`, `updatedAt`, `cards`) |
| Erişilebilirlik | Temel ARIA | Atlama bağlantısı, canlı bildirimler, odak yönetimi, `prefers-reduced-motion` |
| Kod yapısı | Tek sayfa, 3 dosya | Katmanlı mimari: `data.js`, `storage.js`, `app.js` |
| Arayüz dili | Türkçe | İngilizce |

## Arşiv notu

Prototip, AI Studio'nun React + Vite + TypeScript proje şablonu üzerinde üretildi; ancak çalışan uygulama hiçbir zaman React bileşeni olarak yazılmadı. Şablondaki `App.tsx` boş bir kabuktu ve uygulama tek sayfalık `index.html` + `style.css` + `script.js` üçlüsüyle çalışıyordu.

Bu klasöre yalnızca **gerçekten çalışan üç dosya** alınmıştır. Kullanılmayan iskelet (`package.json`, `vite.config.ts`, `tsconfig.json`, boş `src/`) dahil edilmemiştir; çünkü `npm run dev` çalıştıran bir okuyucu boş sayfayla karşılaşır ve bu, arşivin amacına aykırı bir yanılsama yaratırdı. Sürüm, adıyla değil davranışıyla tanımlanır: **tek dosya, sıfır bağımlılık, Türkçe arayüz.**

## Değişiklik geçmişi

- **1.0.0 — Aralık 2026:** İlk çalışan prototip. 3D kart çevirme, 5 kartlık başlangıç destesi, CRUD, tema ve klavye kısayolları.
- **2.0.0 — 15 Aralık 2026:** Bağımlılıksız modüler yeniden yazım; sınav modu, hatırlama takibi, JSON taşınabilirliği, sürümlü depolama ve erişilebilirlik iyileştirmeleri. Ayrıntılar için [kök README](../../README.md#sürümler).
