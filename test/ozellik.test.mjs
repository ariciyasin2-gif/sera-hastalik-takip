// Yeni özelliklerin hesaplarının denenmesi. Çalıştırmak için: node --test test/ozellik.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yukleOzellik } from './yukle.mjs';

const O = yukleOzellik();
const k = x => JSON.parse(JSON.stringify(x));

test('yarın riski: uzun süre yüksek nem mildiyö için yüksek risk', () => {
  const r = O.yarinRisk({ min: 11, max: 19, nemMax: 98, nemMin: 70, nemSaat: 9, yagis: true });
  assert.equal(r.seviye, 'yuksek');
  assert.ok(r.L.some(x => x[2] === 'mildiyo' && x[0] === 'k'));
  assert.ok(r.L.some(x => x[2] === 'kursunikuf'));
  assert.ok(r.yap.some(x => /mühendis/.test(x)), 'yüksek riskte mühendise danış önerisi olmalı');
});

test('yarın riski: kuru ve ılık gün düşük risk', () => {
  const r = O.yarinRisk({ min: 14, max: 24, nemMax: 70, nemMin: 40, nemSaat: 0, yagis: false });
  assert.equal(r.seviye, 'dusuk');
  assert.deepEqual(k(r.yap), []);
});

test('yarın riski: saat bilinmiyorsa en yüksek nemden tahmin edilir', () => {
  const r = O.yarinRisk({ min: 15, max: 22, nemMax: 93, nemSaat: null });
  assert.equal(r.tahmini, true);
  assert.equal(r.seviye, 'orta');
});

test('yarın riski: soğuk gece uyarısı', () => {
  assert.equal(O.yarinRisk({ min: 5, max: 14, nemMax: 60 }).seviye, 'yuksek');
  assert.equal(O.yarinRisk({ min: 9, max: 16, nemMax: 60 }).seviye, 'orta');
});

test('yarın riski: veri yoksa risk hesaplanmaz', () => {
  assert.equal(O.yarinRisk(null).seviye, 'yok');
  assert.equal(O.yarinRisk({}).seviye, 'yok');
});

test('hava cevabı denetlenir: yanlış gün ve boş cevap atılır, kaynak yalnızca https', () => {
  assert.equal(O.havaTemiz({ tarih: '2026-12-29', min: 5, max: 10 }, '2026-12-28'), null);
  assert.equal(O.havaTemiz({ tarih: '2026-12-28', min: null, max: null, nemMax: null }, '2026-12-28'), null);
  const v = O.havaTemiz({ tarih: '2026-12-28', min: 18, max: 9, nemMin: 95, nemMax: 60, nemSaat: 30, yagis: 'evet',
    kaynaklar: [{ ad: 'MGM', url: 'https://www.mgm.gov.tr/tahmin' }, { ad: 'kötü', url: 'javascript:alert(1)' }] }, '2026-12-28');
  assert.equal(v.min, 9); assert.equal(v.max, 18);
  assert.equal(v.nemMin, 60); assert.equal(v.nemMax, 95);
  assert.equal(v.nemSaat, null, '24 saatten fazla olamaz');
  assert.equal(v.yagis, null);
  assert.deepEqual(k(v.kaynak), [{ ad: 'MGM', url: 'https://www.mgm.gov.tr/tahmin' }]);
});

const T = (tarih, say, ek = {}) => ({ tarih, bolum: '1. sera', sira: 4, renk: 'sari', gun: 7, yeni: true, say, olustu: 0, ...ek });

test('tuzak: yenilenen tuzakta sayı haftaya çevrilir', () => {
  const R = O.tuzakNet([T('2026-12-20', { beyazsinek: 14, thrips: 7 }, { gun: 14 })]);
  assert.equal(R[0].hafta.beyazsinek, 7);
  assert.equal(R[0].hafta.thrips, 3.5);
});

test('tuzak: yenilenmeyen tuzakta yalnızca yeni yakalananlar sayılır', () => {
  const R = O.tuzakNet([
    T('2026-12-13', { beyazsinek: 10 }, { yeni: false }),
    T('2026-12-20', { beyazsinek: 24 }, { gun: null }),
  ]);
  assert.equal(R[1].net.beyazsinek, 14);
  assert.equal(R[1].g, 7);
  assert.equal(R[1].hafta.beyazsinek, 14);
});

test('tuzak: farklı sıra ve renkteki tuzaklar birbirine karışmaz', () => {
  const R = O.tuzakNet([
    T('2026-12-13', { thrips: 10 }, { yeni: false }),
    T('2026-12-20', { thrips: 5 }, { renk: 'mavi' }),
    T('2026-12-20', { thrips: 5 }, { sira: 9 }),
  ]);
  assert.ok(R.slice(1).every(r => r.net.thrips === 5));
});

test('tuzak: haftalık grafik ve artış uyarısı', () => {
  const R = O.tuzakNet([
    T('2026-12-15', { beyazsinek: 8 }),
    T('2026-12-23', { beyazsinek: 30, thrips: 2 }),
  ]);
  const H = O.tuzakHafta(R, '', '2026-12-27', 3);
  assert.deepEqual(k(H.map(h => h.hafta)), ['2026-12-07', '2026-12-14', '2026-12-21']);
  assert.equal(H[0].beyazsinek, null);
  assert.equal(H[2].beyazsinek, 30);
  const U = O.tuzakUyari(H);
  assert.equal(U.length, 1);
  assert.match(U[0][1], /Beyazsinek artıyor/);
});

test('tuzak: Claude sayımı parçalardan toplanır, bozuk sayı atılır', () => {
  const s = O.tuzakTemiz({ uygun: true, parcalar: [{ beyazsinek: 3, thrips: 1 }, { beyazsinek: '4', thrips: -2, diger: 'çok' }], guven: 'orta' });
  assert.equal(s.say.beyazsinek, 7);
  assert.equal(s.say.thrips, 1);
  assert.equal(s.say.diger, 0);
  assert.equal(s.guven, 'orta');
  assert.equal(O.tuzakTemiz({ uygun: false }).uygun, false);
  assert.throws(() => O.tuzakTemiz('yok'));
});

test('hafta pazartesi başlar', () => {
  assert.equal(O.haftaBasi('2026-12-27'), '2026-12-21');
  assert.equal(O.haftaBasi('2026-12-21'), '2026-12-21');
  assert.equal(O.haftaBasi('2027-01-01'), '2026-12-28');
});

test('harita: sorunun yayıldığı sıralar bulunur', () => {
  const K = [
    { tarih: '2026-12-15', sira: 3, yer: 'orta', ad: 'Mildiyö' },
    { tarih: '2026-12-16', sira: 4, yer: null, ad: 'Mildiyö' },
    { tarih: '2026-12-24', sira: 4, yer: 'dip', ad: 'Mildiyö' },
    { tarih: '2026-12-25', sira: 5, yer: 'dip', ad: 'mildiyö' },
    { tarih: '2026-12-26', sira: 6, yer: 'kapi', ad: 'Külleme' },
  ];
  const Y = O.yayilis(K, 'Mildiyö', '2026-12-27');
  assert.deepEqual(k(Y.S), [4, 5]);
  assert.deepEqual(k(Y.O), [3, 4]);
  assert.deepEqual(k(Y.yeni), [5]);
  assert.deepEqual(k(Y.gecti), [3]);
  assert.ok(Y.once.kapi4 && Y.once.dip4 && Y.once.orta4, 'yeri yazılmayan kayıt sıranın her yerine düşer');
});

test('hatırlatma: bakılmayan sera, ilaç tekrarı, tuzak ve tekrar çek', () => {
  const H = O.hatirlatmalar({
    bugun: '2026-12-27', bakma: 3, tuzakGun: 7, takip: null,
    kontroller: [
      { id: 'a', tarih: '2026-12-23', bolum: '1. sera', tekrar: '2026-12-27', yazi: 'Mildiyö', yer: '1. sera, 4. sıra' },
      { id: 'b', tarih: '2026-12-26', bolum: '2. sera', tekrar: null, yazi: 'Sağlıklı', yer: '2. sera' },
    ],
    seralar: ['1. sera', '2. sera'],
    defter: [
      { id: 'u1', tur: 'ilac', ad: 'Örnek ilaç', bolum: '1. sera', tarih: '2026-12-20', tekrar: 7, silindi: false },
      { id: 'u2', tur: 'ilac', ad: 'Başka ilaç', bolum: '2. sera', tarih: '2026-12-10', tekrar: 7, silindi: false },
      { id: 'u3', tur: 'ilac', ad: 'Başka ilaç', bolum: '2. sera', tarih: '2026-12-17', tekrar: null, silindi: false },
    ],
    tuzak: [{ bolum: '2. sera', tarih: '2026-12-18' }],
  });
  const tur = H.map(h => h.tur);
  assert.deepEqual(k(tur), ['ilac', 'cek', 'bak', 'tuzak']);
  assert.match(H[0].metin, /bugün tekrar atılacak/);
  assert.match(H[2].metin, /1\. sera 4 gündür/);
  assert.match(H[3].metin, /2\. sera tuzakları 9 gündür/);
});

test('haftalık özet: artan, yeni ve geçen sorunlar', () => {
  const K = [
    { tarih: '2026-12-18', bolum: '1. sera', sira: 3, ad: 'Mildiyö', d: 'g' },
    { tarih: '2026-12-19', bolum: '1. sera', sira: 8, ad: 'Külleme', d: 'i' },
    { tarih: '2026-12-24', bolum: '1. sera', sira: 3, ad: 'Mildiyö', d: 'b' },
    { tarih: '2026-12-25', bolum: '1. sera', sira: 4, ad: 'Mildiyö', d: 'g' },
    { tarih: '2026-12-26', bolum: '1. sera', sira: 6, ad: 'Beyazsinek', d: 'g' },
    { tarih: '2026-12-26', bolum: '1. sera', sira: 7, ad: 'Sağlıklı görünüyor', d: 's' },
  ];
  const tuz = O.tuzakNet([T('2026-12-17', { beyazsinek: 10 }), T('2026-12-24', { beyazsinek: 20 })]);
  const defter = [{ tarih: '2026-12-25', tur: 'ilac', ad: 'Örnek ilaç', bolum: '1. sera', silindi: false }];
  const Oz = O.haftaOzet({ bitis: '2026-12-27', kontroller: K, tuzak: tuz, defter, seralar: ['1. sera'] });
  assert.equal(Oz.bas, '2026-12-21');
  const s = Oz.seralar[0];
  assert.equal(s.kontrol, 4); assert.equal(s.saglikli, 1);
  const y = Object.fromEntries(s.sorun.map(x => [x.ad, x.yon]));
  assert.deepEqual(y, { Mildiyö: 'artti', Beyazsinek: 'yeni', Külleme: 'gecti' });
  assert.deepEqual(k(s.tuzak[0]), { z: 'beyazsinek', ad: 'Beyazsinek', bu: 20, once: 10 });
  assert.equal(s.ilac.length, 1);
  const m = O.ozetMetin(Oz, x => x, 'Yarın: dikkat.');
  assert.match(m, /Mildiyö: Arttı \(bu hafta 2, önceki hafta 1 yerde\)/);
  assert.match(m, /Yarın: dikkat\./);
});
