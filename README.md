# Sera hastalık takip

Serada telefonla çekilen fotoğraftan sakız kabakta hastalık, zararlı ve besin eksikliği takibi. Tek dosyalık bir web uygulaması: `index.html`.

## Neler yapar?

- **Kontrol:** Yaprak fotoğrafından olası hastalığı, zararlıyı ya da besin eksikliğini tahmin eder.
- **Kayıtlar ve harita:** Kontrolleri sera ve sıraya göre saklar, yayılışı haritada gösterir.
- **İlaç:** İlaç ve gübre defteri tutar. Bir ilacın yasaklı, reçeteli ya da kabakta ruhsatlı olup olmadığını adından veya etiket fotoğrafından arar.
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

## Uyarı

Fotoğraf sonuçları tahmindir. Listede bulunmayan ilaç serbest demek değildir. İlaç atmadan önce etiketi oku ve ziraat mühendisine danış.
