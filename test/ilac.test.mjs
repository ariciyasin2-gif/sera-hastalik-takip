// İlaç sorgusunun bilinen ilaçlarla denenmesi. Çalıştırmak için: node --test test/ilac.test.mjs
// Bir değişiklik bu sonuçları bozarsa test kırmızı çıkar ve hata görülür.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yukle } from './yukle.mjs';

const I = yukle();
const durum = x => I.ilacDurum(x);
// index.html kodu ayrı bir ortamda çalışır, dizileri karşılaştırmadan önce kopyala
const k = x => (x == null ? x : JSON.parse(JSON.stringify(x)));

test('yasaklı etken maddeler yasaklı çıkar', () => {
  for (const ad of ['Lindane', 'Endosulfan', 'Imidacloprid', 'imidakloprid', 'Thiamethoxam', 'mankozeb', 'metil bromür']) {
    assert.equal(durum(ad)?.r, 'k', `${ad} yasaklı görünmeli`);
  }
});

test('kabakta ruhsatlı ilaçlar ruhsatlı çıkar', () => {
  for (const ad of ['Azoxystrobin', 'azoksistrobin', 'Kükürt', 'sülfür', 'DECİS 2,5 EC', 'Metalaxyl-m']) {
    const d = durum(ad);
    assert.ok(d && d.r !== 'k' && d.m.startsWith('Kabakta ruhsatlı'), `${ad} kabakta ruhsatlı görünmeli: ${d?.m}`);
  }
});

test('reçeteli ilaçlar reçeteli çıkar', () => {
  for (const ad of ['Abamectin', 'LİBERATOR 10 EC']) assert.match(durum(ad).m, /Reçeteyle satılır/, ad);
});

test('listede olmayan ad serbest denmez', () => {
  assert.match(durum('xyzabc').m, /bulamadım/);
});

test('fluazifop-p-butyl, yasaklı fluazifop ile karıştırılmaz ama benzer ad olarak bulunur', () => {
  assert.notEqual(durum('Fluazifop-p-butyl')?.r, 'k');
  assert.ok(I.ara('Fluazifop-p-butyl').some(a => a.t === 'y' && a.ad === 'Fluazifop'));
});

test('hasada gün ürüne göre doğru çıkar', () => {
  assert.equal(I.gunSoz('1,7', 'LİBERATOR 10 EC'), '1 gün');
  assert.equal(I.gunSoz('1,7', 'ADMIRAL 10 EC'), '7 gün');
  assert.equal(I.gunSoz('', null), 'kayıtta yazmıyor, etikete bak');
});

test('etki grupları', () => {
  assert.deepEqual(k(I.etkiGrubu('Azoxystrobin')), ['FRAC 11']);
  assert.deepEqual(k(I.etkiGrubu('DECİS 2,5 EC')), ['IRAC 3A']);
  assert.deepEqual(k(I.etkiGrubu('Kükürt')), [], 'kükürt çok yönlü, uyarı grubuna girmez');
  assert.deepEqual(k(I.etkiGrubu('Kükürt', true)), ['FRAC M02']);
  assert.deepEqual(k(I.etkiGrubu('Lindane')), []);
});

test('her kabak etken maddesinin etki grubu yazılı', () => {
  const eksik = [...new Set(I.KABAK.filter(r => r.h !== 'bgd').flatMap(r => r.et.map(e => e[1])))].filter(e => !I.GRUP[e]);
  assert.deepEqual(k(eksik), [], 'GRUP içinde eksik etken madde var');
});

test('aynı gruptan üst üste ilaç uyarısı', () => {
  const K = [{ id: 'a', tur: 'ilac', ad: 'Kresoxim-methyl', bolum: '1. sera', tarih: '2026-12-20' }];
  assert.deepEqual(k(I.grupUyari('Azoxystrobin', '1. sera', '2026-12-27', K)?.g), ['FRAC 11']);
  assert.equal(I.grupUyari('Azoxystrobin', '2. sera', '2026-12-27', K), null, 'başka sera');
  assert.equal(I.grupUyari('Azoxystrobin', '1. sera', '2027-02-27', K), null, '30 günden eski');
  assert.equal(I.grupUyari('Azoxystrobin', '1. sera', '2026-12-27', K, 'a'), null, 'düzeltilen kaydın kendisi');
  assert.ok(I.grupUyari('Azoxystrobin', '', '2026-12-27', K), 'sera yazılmadıysa bütün seralar sayılır');
  // FRAC 28 (propamokarb) ile IRAC 28 (siyantraniliprol) aynı grup değildir
  assert.equal(I.grupUyari('DUNEX', '1. sera', '2026-12-27', [{ id: 'b', tur: 'ilac', ad: 'BENEVİA 100 OD', bolum: '1. sera', tarih: '2026-12-25' }]), null);
  // yalnızca son iki ilaçlamaya bakılır
  const U = [
    { id: '1', tur: 'ilac', ad: 'Kresoxim-methyl', bolum: '', tarih: '2026-12-10' },
    { id: '2', tur: 'ilac', ad: 'DECİS 2,5 EC', bolum: '', tarih: '2026-12-15' },
    { id: '3', tur: 'ilac', ad: 'Metalaxyl-m', bolum: '', tarih: '2026-12-20' },
  ];
  assert.equal(I.grupUyari('Azoxystrobin', '', '2026-12-27', U), null);
  assert.match(I.grupSozu(I.grupUyari('Azoxystrobin', '1. sera', '2026-12-27', K)), /aynı etki grubunda \(FRAC 11\)/);
});

test('adı benzeyen ama oranı, türü ya da adı farklı ilaca ruhsatlı denmez', () => {
  for (const ad of ['DECİS 100 EC', 'ADMIRAL 5 SC', 'QUADRİS TOP', 'QUADRİS TOP 325 SC', 'DECİS 100 EC (Deltamethrin 100 g/l)', 'Deltamethrin 100 g/l']) {
    const d = durum(ad);
    assert.equal(d.r, 'g', ad);
    assert.ok(!d.m.startsWith('Kabakta ruhsatlı'), `${ad}: ${d.m}`);
  }
});

test('aynı ilacın farklı yazılışları ruhsatlı kalır', () => {
  for (const ad of ['DECİS 2,5 EC', 'decis 2.5 ec', 'DECİS 25 EC', 'DECİS 2,5 EC (Deltamethrin)', 'DECİS 2,5 EC 100 ml', 'QUADRİS', 'QUADRİS 250 SC', 'COLLİS SC (Boscalid + Kresoxim-methyl)', 'Deltamethrin 25 g/l', 'PRIVEST']) {
    assert.ok(durum(ad)?.m.startsWith('Kabakta ruhsatlı'), `${ad}: ${durum(ad)?.m}`);
  }
  assert.match(durum('DECİS').m, /Kayıttaki tam adı DECİS 2,5 EC/);
});

test('her kayıtlı ürün kendi adıyla ruhsatlı çıkar', () => {
  const bozuk = [...new Set(I.KABAK.flatMap(r => r.u))].filter(u => I.adFark(u, u) || (u.length > 3 && !durum(u)?.m.startsWith('Kabakta ruhsatlı')));
  assert.deepEqual(k(bozuk), []);
});

const etiket = (urun, etken, tur = 'ilac') => I.etiketKarar(I.etiketTemiz({ tur, urun, etken: etken.map(([yazan, oran]) => ({ yazan, oran })), net: true }));
test('etiket: oran kayıttakiyle karşılaştırılır', () => {
  assert.equal(etiket('DECİS 2,5 EC', [['Deltamethrin', '25 g/l']]).b, 'Kabakta ruhsatlı');
  assert.equal(etiket('DECİS 2,5 EC', [['Deltamethrin', '']]).b, 'Kabakta ruhsatlı', 'ad harfi harfine aynı');
  assert.equal(etiket('DECİS', [['Deltamethrin', '']]).b, 'Adı ve etken maddesi kayıtlı, oranı belli değil');
  assert.equal(etiket('DECİS 100 EC', [['Deltamethrin', '100 g/l']]).b, 'Etken maddesi kayıtlı ama oranı farklı');
  assert.equal(etiket('BAŞKA AD', [['Deltamethrin', '25 g/l']]).b, 'Etken maddesi kabakta kayıtlı, ilacın adı değil');
  assert.equal(etiket('COLLİS SC', [['Boscalid', '200 g/l'], ['Kresoxim-methyl', '100 g/l']]).b, 'Kabakta ruhsatlı');
  assert.equal(I.oranUy('500 g/kg', '%50'), 'ayni');
  assert.equal(I.oranUy('%2,5', '25 g/l'), 'bilinmiyor');
});

test('etiket: gübre sanılsa da yasaklı etken madde uyarılır, gübrede olağan madde uyarılmaz', () => {
  assert.equal(etiket('X', [['Chlorpyrifos', '480 g/l']], 'gubre').b, 'Yasaklı, bu ilacı atma');
  assert.match(etiket('X', [['Phosphoric acid', '%54']], 'gubre').b, /gübre etiketi/);
});

test('sera adı farklı yazılsa da etki grubu uyarısı çıkar', () => {
  const K = [{ id: 'a', tur: 'ilac', ad: 'Kresoxim-methyl', bolum: '1. sera', tarih: '2026-12-20' }];
  assert.ok(I.grupUyari('Azoxystrobin', '1.sera', '2026-12-27', K));
  assert.ok(I.grupUyari('Azoxystrobin', '1 Sera', '2026-12-27', K));
  assert.equal(I.grupUyari('Azoxystrobin', '11 sera', '2026-12-27', K), null);
});
