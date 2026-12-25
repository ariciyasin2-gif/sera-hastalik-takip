# Sera hastalık takip

Serada telefonla çekilen fotoğraftan sakız kabakta hastalık, zararlı ve besin eksikliği takibi. Tek dosyalık bir web uygulaması: `index.html`.

## Neler yapar?

- **Kontrol:** Yaprak fotoğrafından olası hastalığı, zararlıyı ya da besin eksikliğini tahmin eder.
- **Kayıtlar ve harita:** Kontrolleri sera ve sıraya göre saklar, yayılışı haritada gösterir.
- **İlaç:** İlaç ve gübre defteri tutar. Bir ilacın yasaklı, reçeteli ya da kabakta ruhsatlı olup olmadığını adından veya etiket fotoğrafından arar.
- **Rehber:** Kabak hastalıkları, zararlıları, besin eksiklikleri ve yetiştirme bilgisi.

## Nerede çalışır?

Uygulama Claude içinde çalışmak için yazıldı. Fotoğraf okuma ve kayıt saklama Claude'un sağladığı altyapıyı kullanır.

`index.html` tarayıcıda tek başına açılırsa rehber ve adla ilaç sorgusu çalışır. Fotoğraf kontrolü, etiket okuma, kayıtlar ve defter çalışmaz.

## İlaç listeleri

`veri/` klasöründeki listeler 25 Aralık 2026'da Tarım ve Orman Bakanlığı'nın [Bitki Koruma Ürünleri Veri Tabanı](https://bku.tarimorman.gov.tr/)'ndan alındı. Kendiliğinden yenilenmez.

| Dosya | İçerik |
|---|---|
| `yasak.txt` | 258 yasaklı etken madde ve kullanımının bittiği tarih |
| `tavsiye.txt` | Kabak için kayıtlı tavsiyeler |
| `urun.txt` | Her tavsiyenin ürün adları |
| `gun.txt` | Son ilaçlama ile hasat arasındaki gün sayısı |

Uygulama listeleri `index.html` içindeki kopyadan okur. `veri/` kaynağı göstermek için durur.

## Uyarı

Fotoğraf sonuçları tahmindir. Listede bulunmayan ilaç serbest demek değildir. İlaç atmadan önce etiketi oku ve ziraat mühendisine danış.
