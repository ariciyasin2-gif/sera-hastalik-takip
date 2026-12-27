// index.html içindeki ilaç kodunu sayfayı açmadan çalıştırır.
// YARDIMCI-BASLA … YARDIMCI-BITTI ve TEST-BASLA … TEST-BITTI işaretli parçaları okur.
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
({ara,anahtar,ilacDurum,gunSoz,bitti,etkiGrubu,grupUyari,grupSozu,YASAK,KABAK,GRUP,GUNFARK,LISTE,RECETE});`;
  return vm.runInNewContext(kod, { document: { querySelector: () => null }, console });
}
export { html };
