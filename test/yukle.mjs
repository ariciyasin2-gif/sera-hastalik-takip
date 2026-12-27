// index.html içindeki ilaç kodunu sayfayı açmadan çalıştırır.
// YARDIMCI-BASLA … YARDIMCI-BITTI, TEST-BASLA … TEST-BITTI ve OZELLIK-BASLA … OZELLIK-BITTI işaretli parçaları okur.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const yol = fileURLToPath(new URL('../index.html', import.meta.url));
const html = readFileSync(yol, 'utf8');
const parca = (bas, son) => {
  const i = html.indexOf(bas), j = html.indexOf(son);
  if (i < 0 || j < 0 || j < i) throw new Error(`index.html içinde ${bas} / ${son} işaretleri bulunamadı`);
  return html.slice(i, j);
};

export function yukle() {
  const kod = `${parca('/* YARDIMCI-BASLA', '/* YARDIMCI-BITTI')}
const kucukH=x=>String(x||'').trim().toLocaleLowerCase('tr');
${parca('/* TEST-BASLA', '/* TEST-BITTI')}
({ara,anahtar,ilacDurum,gunSoz,bitti,etkiGrubu,adFark,oranUy,etiketKarar,etiketTemiz,grupUyari,grupSozu,YASAK,KABAK,GRUP,GUNFARK,LISTE,RECETE});`;
  return vm.runInNewContext(kod, { document: { querySelector: () => null }, console });
}
// Yarın riski, tuzak, harita yayılışı, hatırlatma ve haftalık özet hesapları
export function yukleOzellik() {
  const kod = `${parca('/* YARDIMCI-BASLA', '/* YARDIMCI-BITTI')}
${parca('/* OZELLIK-BASLA', '/* OZELLIK-BITTI')}
({gun,gunEkle,yarinRisk,havaTemiz,tuzakNet,tuzakHafta,tuzakUyari,tuzakTemiz,tuzakGunluk,seraH,seraEsle,beklemeYok,durumHesap,baslikHesap,ilacEtki,haftaBasi,yayilis,hatirlatmalar,haftaOzet,ozetMetin,TZ});`;
  return vm.runInNewContext(kod, { console });
}
export { html };
