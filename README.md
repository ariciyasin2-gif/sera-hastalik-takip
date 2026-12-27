# Sera hastalık takip

Serada telefonla çekilen fotoğraftan sakız kabakta hastalık, zararlı ve besin eksikliği takibi. Tek dosyalık bir web uygulaması: `index.html`.

## Neler yapar?

- **Kontrol:** Yaprak fotoğrafından olası hastalığı, zararlıyı ya da besin eksikliğini tahmin eder.
- **Kayıtlar ve harita:** Kontrolleri sera ve sıraya göre saklar, yayılışı haritada gösterir.
- **İlaç:** İlaç ve gübre defteri tutar. Bir ilacın yasaklı, reçeteli ya da kabakta ruhsatlı olup olmadığını adından veya etiket fotoğrafından arar.
- **Etki grubu uyarısı:** Aynı seraya son 30 günde atılan son iki ilaçtan biriyle aynı etki grubunda (FRAC ya da IRAC) bir ilaç yazınca uyarır. Üst üste aynı grup hastalığı ya da böceği ilaca alıştırır.
- **İlaç işe yaradı mı:** Defterde her ilacın altında, o serada ilaçtan önceki ve sonraki kontrolün karşılaştırması görünür.
- **Yüksek nem süresi:** Kontrolde son 24 saatte nemin kaç saat %90'ın üstünde kaldığını yazabilirsin. Uzun süre ıslak kalan yaprakta mildiyö kolay bulaştığı için risk buna göre hesaplanır.
- **Excel'e aktar:** Kayıtlar ve ilaç defteri Excel'de açılan bir dosya olarak indirilir.
- **Rehber:** Kabak hastalıkları, zararlıları, besin eksiklikleri ve yetiştirme bilgisi.

## Nasıl kullanılır?

<table>
<tr>
<td width="50%" valign="top">

**1. Yaprağı çek**

**Fotoğraf çek** düğmesine bas. Sera adını ve sıra numarasını yaz, **Kontrol et** de.

<img src="ekranlar/1-kontrol.png" width="300" alt="1. Yaprağı çek">

</td>
<td width="50%" valign="top">

**2. Sonucu oku**

Olası hastalık, ne kadar acil olduğu ve yapılacaklar görünür.

<img src="ekranlar/2-sonuc.png" width="300" alt="2. Sonucu oku">

</td>
</tr>
<tr>
<td width="50%" valign="top">

**3. Haritadan izle**

Sorunlu sıralar renkli görünür. 7 ve 14 gün öncesiyle karşılaştırabilirsin.

<img src="ekranlar/3-harita.png" width="300" alt="3. Haritadan izle">

</td>
<td width="50%" valign="top">

**4. İlacı sorgula**

**İlaç** sayfasında **Yasaklı mı, ruhsatlı mı?** düğmesine bas. Etiketi çek ya da adını yaz.

<img src="ekranlar/4-ilac-sorgu.png" width="300" alt="4. İlacı sorgula">

</td>
</tr>
<tr>
<td width="50%" valign="top">

**5. Etiket sonucu**

Etken madde okunur, Bakanlık listesinde aranır. Kırmızı çıkarsa o ilacı atma.

<img src="ekranlar/5-etiket.png" width="300" alt="5. Etiket sonucu">

</td>
<td width="50%" valign="top">

**6. Deftere yaz**

Attığın ilacı ve etiketteki bekleme gününü yaz. Uygulama hasat gününü hatırlatır.

<img src="ekranlar/6-defter.png" width="300" alt="6. Deftere yaz">

</td>
</tr>
<tr>
<td width="50%" valign="top">

**7. Rehbere bak**

Hastalık, zararlı ve besin eksikliklerini resimleriyle ara.

<img src="ekranlar/7-rehber.png" width="300" alt="7. Rehbere bak">

</td>
</tr>
</table>

Ekranlardaki kayıtlar, yaprak resmi ve ilaç etiketi örnektir.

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

## Home Assistant

`home-assistant/` klasöründeki paket, seradaki Zigbee termometrenin nem verisinden son 24 saatteki yüksek nem süresini sayar ve risk yüksekse sabah telefona bildirim gönderir. Kurulum: `home-assistant/BENIOKU.md`.

## Geliştirenler için

Uygulama tek dosyadır, `index.html` olarak kalmalı.

- **Testler:** `node --test test/ilac.test.mjs` ilaç sorgusunu bilinen ilaçlarla dener (yasaklı, ruhsatlı, reçeteli, hasada gün, etki grubu). GitHub'a her gönderimde kendiliğinden çalışır. `index.html` içindeki `YARDIMCI-BASLA`, `TEST-BASLA` ve `TEST-BITTI` işaretlerini silme, testler bu aralığı okur.
- **Bakanlık listesini yenileme:**
  1. Bakanlığın sitesinden yeni listeleri al, `veri/` klasöründeki dosyaları aynı biçimde güncelle.
  2. `node araclar/liste-guncelle.mjs` çalıştır. Uygulamadaki kopyayla farkları listeler, hiçbir şeyi değiştirmez.
  3. `node araclar/liste-guncelle.mjs --yaz --tarih YYYY-AA-GG` yasaklı listeyi `index.html` içine yazar ve liste tarihini değiştirir.
  4. Kabak tavsiyelerindeki farkları (`KABAK` tablosu) araç yazmaz, listelediği farkları elle düzelt. Yeni etken madde geldiyse `GRUP` içine etki grubunu da ekle.
  5. Testleri çalıştır.

## Uyarı

Fotoğraf sonuçları tahmindir. Listede bulunmayan ilaç serbest demek değildir. İlaç atmadan önce etiketi oku ve ziraat mühendisine danış.
