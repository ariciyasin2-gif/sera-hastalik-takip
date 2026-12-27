# Home Assistant ile sera hastalık riski

Bu paket seradaki Zigbee termometrenin nem verisinden son 24 saatte nemin kaç saat %90'ın üstünde kaldığını sayar. 6 saat ve üstünde risk **yüksek**, 3-6 saatte **orta** olur. Risk yüksek ya da ortaysa sabah 07.30'da telefonuna bildirim gelir.

Bu, Sera hastalık takip uygulamasıyla aynı kuraldır. Uygulama Home Assistant'a bağlanmaz. Kontrol yaparken "Sera yüksek nem süresi" değerini uygulamadaki **Son 24 saatte nem kaç saat %90'ın üstündeydi?** alanına yazarsın.

Bu kaba bir hesaptır. Riskin yüksek çıkması hastalık var demek değildir, bitkiye bakmak gerekir.

## Kurulum

1. Home Assistant'ta **File editor** ya da **Studio Code Server** eklentisini aç.
2. `configuration.yaml` dosyasında şu satırlar yoksa ekle:
   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```
   `homeassistant:` satırı zaten varsa yalnızca `packages:` satırını onun altına ekle.
3. `config` klasöründe `packages` adında bir klasör aç, içine `sera_risk.yaml` dosyasını koy.
4. Dosyada üç adı kendi cihazlarınla değiştir:
   - `sensor.sera_nem` ve `sensor.sera_sicaklik`: **Ayarlar > Cihazlar ve hizmetler > Varlıklar** sayfasında termometrenin adını ara, nem ve sıcaklık varlıklarının adını kopyala.
   - `notify.mobile_app_telefon`: **Geliştirici araçları > Eylemler** sayfasında `notify.mobile_app` yaz, telefonunun adıyla çıkanı seç.
5. **Geliştirici araçları > YAML > Yapılandırmayı kontrol et** düğmesine bas. Hata yoksa Home Assistant'ı yeniden başlat.

## Ne görürsün?

- **Sera nem yüksek**: nem şu an %90 ve üstündeyse açık.
- **Sera yüksek nem süresi**: son 24 saatte nemin %90'ın üstünde kaldığı saat.
- **Sera nem veri süresi**: son 24 saatte termometreden kaç saat veri geldiği.
- **Sera hastalık riski**: Yüksek, Orta, Düşük ya da Bilinmiyor. Termometre koparsa ya da son 24 saatin 18 saatinden azında veri varsa "Düşük" yerine "Bilinmiyor" yazar.
- Termometreden 1 saat veri gelmezse telefonuna ayrı bir bildirim gelir.

Sayaç yeni kurulduğunda geçmişi bilmez, ilk gün "Bilinmiyor" gösterir. Bildirim saatini değiştirmek için `at: "07:30:00"` satırını düzelt.
