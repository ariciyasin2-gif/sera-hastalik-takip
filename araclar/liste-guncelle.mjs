// Bakanlık listelerini (veri/ klasörü) uygulamadaki kopyayla karşılaştırır.
//
//   node araclar/liste-guncelle.mjs                      karşılaştırır, hiçbir şeyi değiştirmez
//   node araclar/liste-guncelle.mjs --yaz --tarih 2027-03-01
//                                                        yasaklı listeyi index.html'e yazar ve liste tarihini değiştirir
//
// Kabak tavsiyeleri (KABAK) elle düzenlenmiş bir tablodur, bu araç onu yazmaz.
// Yalnızca veri/ ile arasındaki farkları listeler; farkları index.html'de KABAK içinde elle düzelt.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { yukle } from '../test/yukle.mjs';

const kok = new URL('../', import.meta.url);
const oku = f => readFileSync(new URL(f, kok), 'utf8').replace(/\r/g, '').trim();
const satirlar = f => oku(f).split('\n').filter(Boolean).map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)]; });
const arg = process.argv.slice(2), yaz = arg.includes('--yaz'), ti = arg.indexOf('--tarih'), tarih = ti >= 0 ? arg[ti + 1] : null;
if (tarih && !/^\d{4}-\d\d-\d\d$/.test(tarih)) { console.error('Tarihi 2027-03-01 gibi yaz.'); process.exit(2); }

// Bakanlık listesindeki yazım bozukluklarını uygulamanın aradığı biçime çevirir
function temizAd(ad) {
  ad = ad.replace(/(^|[\s(])İ/g, '$1I').replace(/\s+\)/g, ')').trim();
  while ((ad.match(/\(/g) || []).length > (ad.match(/\)/g) || []).length) ad = ad.slice(0, ad.indexOf(' (')).trim();
  return ad;
}
const yasakMetin = satirlar('veri/yasak.txt').map(([t, a]) => `${/^\d{4}(-\d\d-\d\d)?$/.test(t) ? t : '0'}=${a.split('|').map(temizAd).join('|')}`).join('\n');

const yol = fileURLToPath(new URL('index.html', kok));
let html = readFileSync(yol, 'utf8');
const m = html.match(/const YASAK=`([^`]*)`/);
if (!m) { console.error('index.html içinde YASAK listesi bulunamadı.'); process.exit(2); }
let sorun = 0;
if (m[1] === yasakMetin) console.log('Yasaklı liste: uygulamadakiyle aynı.');
else {
  const A = new Set(m[1].split('\n').flatMap(l => l.split('=')[1].split('|'))), B = new Set(yasakMetin.split('\n').flatMap(l => l.split('=')[1].split('|')));
  console.log('Yasaklı liste farklı.');
  for (const x of B) if (!A.has(x)) console.log('  yeni:', x);
  for (const x of A) if (!B.has(x)) console.log('  listeden çıkmış:', x);
  if (yaz) html = html.replace(m[0], 'const YASAK=`' + yasakMetin + '`'); else sorun++;
}

// kabak tavsiyeleri: ürün adları ve hasada gün
const I = yukle(), urun = new Map(satirlar('veri/urun.txt')), gunM = new Map(satirlar('veri/gun.txt'));
const uyg = new Map();
for (const r of I.KABAK) for (const u of r.u) uyg.set(u, (uyg.get(u) || new Set()).add(I.GUNFARK[u] || r.g));
const veri = new Map();
for (const [id] of satirlar('veri/tavsiye.txt')) {
  const [g = '', fark = ''] = (gunM.get(id) || '').split('#'), farkli = new Set(fark.split('|').filter(Boolean));
  for (const u of (urun.get(id) || '').split('|').map(x => x.trim()).filter(Boolean))
    veri.set(u, (veri.get(u) || new Set()).add(g.includes(',') ? (farkli.has(u) ? g.split(',')[0] : g) : g));
}
const yok = [...veri.keys()].filter(u => !uyg.has(u)), fazla = [...uyg.keys()].filter(u => !veri.has(u));
const gunFark = [...veri.keys()].filter(u => uyg.has(u) && ![...veri.get(u)].some(g => uyg.get(u).has(g) || [...uyg.get(u)].some(x => x.split(',').includes(g))));
if (yok.length) { sorun++; console.log('Veride olup uygulamada olmayan ürünler:\n  ' + yok.join('\n  ')); }
if (fazla.length) { sorun++; console.log('Uygulamada olup veride olmayan ürünler:\n  ' + fazla.join('\n  ')); }
if (gunFark.length) { sorun++; console.log('Hasada gün sayısı farklı ürünler:\n  ' + gunFark.map(u => `${u}: veride ${[...veri.get(u)]}, uygulamada ${[...uyg.get(u)]}`).join('\n  ')); }
if (!yok.length && !fazla.length && !gunFark.length) console.log('Kabak tavsiyeleri: ürün adları ve hasada gün sayıları uygulamadakiyle aynı.');

if (tarih) { if (yaz) html = html.replace(/const LISTE='\d{4}-\d\d-\d\d'/, `const LISTE='${tarih}'`); console.log(`Liste tarihi: ${I.LISTE}${yaz ? ' → ' + tarih : ''}`); }
if (yaz) { writeFileSync(yol, html); console.log('index.html güncellendi. Şimdi testleri çalıştır: node --test test/ilac.test.mjs'); }
process.exit(sorun && !yaz ? 1 : 0);
