/* Uygulama kutusunu gerçek tarayıcı ve gerçek sunucuyla (sunucu/sun.py) dener; uygulamanın yerine bu dosya şifreler.
   Çalıştır:  npm i --no-save playwright-core  →  node tests/kutu.mjs
   CHROME ile başka bir Chrome yolu verilebilir. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const KOK = path.resolve(import.meta.dirname, '..');
const KAPI = 8478, KOKEN = `http://localhost:${KAPI}`, ADRES = `${KOKEN}/index.html`;
const depo = mkdtempSync(path.join(tmpdir(), 'memento-kutu-'));
const sunucu = spawn('python3', ['-I', path.join(KOK, 'sunucu/sun.py')], { env: { ...process.env, YAYIN: KOK, YEREL_KAPI: String(KAPI), ESIT: depo }, stdio: 'inherit' });
for (let i = 0; i < 50; i++) { try { await fetch(ADRES); break; } catch { await new Promise(r => setTimeout(r, 100)); } }

let kotu = 0;
function check(ad, ok, bilgi) {
  if (!ok) kotu++;
  console.log(`${ok ? '✓' : '✗'} ${ad}${ok ? '' : ' → ' + JSON.stringify(bilgi)}`);
}

/* ---- Uygulama tarafı (memento-core'daki Kutu'nun aynısı) */
const S = crypto.subtle, EGRI = { name: 'ECDH', namedCurve: 'P-256' };
const u64 = b => Buffer.from(b).toString('base64url'), b64 = t => new Uint8Array(Buffer.from(t, 'base64url'));
const uret = async () => { const k = await S.generateKey(EGRI, true, ['deriveBits']); return { gizli: k.privateKey, acik: u64(await S.exportKey('raw', k.publicKey)) }; };
const acik = t => S.importKey('raw', b64(t), EGRI, false, []);
const dh = async (g, a) => Buffer.from(await S.deriveBits({ name: 'ECDH', public: await acik(a) }, g, 256));
async function anahtar(ikm, etiket, p) {
  const k = await S.importKey('raw', ikm, 'HKDF', false, ['deriveKey']);
  const info = new TextEncoder().encode(['memento-kutu/1', etiket, p.kimden, p.kime, p.gecici].join('|'));
  return S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function kapat(ben, kime, etiket, metin) {
  const g = await uret(), p = { v: 1, kimden: ben.acik, kime, gecici: g.acik }, iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await anahtar(Buffer.concat([await dh(g.gizli, kime), await dh(ben.gizli, kime)]), etiket, p);
  return { ...p, iv: u64(iv), ct: u64(await S.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(metin))) };
}
async function ac(ben, p, etiket) {
  const k = await anahtar(Buffer.concat([await dh(ben.gizli, p.gecici), await dh(ben.gizli, p.kimden)]), etiket, p);
  return new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv: b64(p.iv) }, k, b64(p.ct)));
}
const esit = (yol, o) => fetch(`${KOKEN}/esit/${yol}`, o);
const memento = async () => (await (await esit('anahtar')).json()).anahtar;
let sayac = 1000;
async function birak(ben, uygulama, ad, kayitlar, { sira = ++sayac, ic = uygulama } = {}) {
  const zarf = { tur: 'memento-veri', v: 1, kaynak: { uygulama: ic, ad }, kayitlar };
  const p = JSON.stringify(await kapat(ben, await memento(), `kutu:${uygulama}:${sira}`, JSON.stringify(zarf)));
  return [(await esit(`kutu/${uygulama}/${sira}`, { method: 'PUT', body: p })).status, sira, p];
}
const kutu = async () => (await esit('kutu')).json();

const tarayici = await pw.chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) });
const hatalar = [], sorular = [];
let cevap = true;
async function sayfa(ctx) {
  const p = await ctx.newPage();
  p.on('pageerror', e => hatalar.push(e.message));
  p.on('dialog', d => { sorular.push(d.message()); return cevap ? d.accept() : d.dismiss(); });
  await p.goto(ADRES);
  await p.waitForFunction(() => idbReady && !locked);
  return p;
}
const cihaz = () => tarayici.newContext({ viewport: { width: 390, height: 844 } });
const bak = p => p.evaluate(async () => { while (boxRunning) await boxRunning; await checkBox(); return [boxState.durum, boxState.error]; });
const kayit = (p, mv) => p.evaluate(mv => state.items.find(i => i.mv === mv) || null, mv);
const islem = (kimlik, tutar, ek = {}) => ({ tur: 'finans.islem', kimlik, veri: { tarih: '2026-12-24', tutar, aciklama: 'GIZLIMARKET', kategori: 'market', ...ek } });
const saat = (gun, s) => { const d = new Date(); d.setDate(d.getDate() + gun); d.setHours(s, 0, 0, 0); return d.toISOString(); };
const hatirlat = (kimlik, zaman, ek = {}) => ({ tur: 'hatirlatma', kimlik, zaman, veri: { baslik: 'İş ' + kimlik, zaman, tekrar: 'yok', ...ek } });

try {
  const A = await cihaz(), a = await sayfa(A);
  await bak(a);
  check('Memento kutunun anahtarını kendisi kurar', (await memento()).length === 87);

  // ---- Alma ve izin
  const parity = await uret(), azimuth = await uret();
  check('uygulama zarf bırakır', (await birak(parity, 'finans', 'Parity', [islem('h1', -100)]))[0] === 200);
  await birak(azimuth, 'odak', 'Azimuth', [hatirlat('tek', saat(1, 9)), hatirlat('her', saat(0, 23), { tekrar: 'gunluk' })]);
  const diskte = readdirSync(path.join(depo, 'kutu/finans')).map(f => readFileSync(path.join(depo, 'kutu/finans', f), 'utf8')).join('');
  check('sunucudaki zarfta açık metin yok', diskte.length > 100 && !diskte.includes('GIZLI') && !diskte.includes('finans.islem'));
  await bak(a);
  check('iki uygulama için tek soru sorulur', sorular.length === 1 && sorular[0].includes('Parity') && sorular[0].includes('Azimuth'), sorular);
  check('kayıtlar yazılır, kutu boşalır', (await kayit(a, 'finans/h1'))?.amount === -100 && !!await kayit(a, 'odak/tek') && Object.keys(await kutu()).length === 0, await kutu());
  await birak(parity, 'finans', 'Parity', [islem('h2', -50)]);
  await bak(a);
  check('sonraki gelenler sorulmadan yazılır', sorular.length === 1 && !!await kayit(a, 'finans/h2'));
  await a.reload(); await a.waitForFunction(() => idbReady);
  check('yenileyince kayıtlar ve izin durur', !!await kayit(a, 'finans/h2') && await a.evaluate(() => state.kutu.uyg.finans.izin));

  // ---- Memento'daki değişiklik geri alınmaz
  await a.evaluate(() => {
    const i = state.items.find(x => x.mv === 'finans/h1'); i.hub = 'envanter'; i.folder = 'home';
    toggleDone(i.id); delItem(state.items.find(x => x.mv === 'finans/h2').id);
  });
  await birak(parity, 'finans', 'Parity', [islem('h1', -120), islem('h2', -55)]);
  await bak(a);
  const h1 = await kayit(a, 'finans/h1');
  check('yeniden gelen kayıtta tutar yenilenir, Taşı ve ✓ kalır', h1.amount === -120 && h1.hub === 'envanter' && h1.done === true, h1);
  check('Memento\'da silinen kayıt geri gelmez', !await kayit(a, 'finans/h2'));
  await a.evaluate(() => { takeProtocolPayload({ tur: 'memento-veri', v: 1, kaynak: { uygulama: 'finans', ad: 'Parity' }, kayitlar: [{ tur: 'finans.islem', kimlik: 'h2', veri: { tarih: '2026-12-24', tutar: -55, aciklama: 'x' } }] }); });
  check('elle gönderimde silinen kayıt için "Yine de al" çıkar', (await a.textContent('#infoToast')).includes('Yine de al'));
  await a.click('#infoToast button.btn-accent');
  check('"Yine de al" kaydı geri getirir', !!await kayit(a, 'finans/h2'));

  // ---- Azimuth'a dönüş
  const donus = async () => { const r = await esit('donus/odak'); return r.ok ? JSON.parse(await ac(azimuth, await r.json(), 'donus:odak')) : null; };
  await a.evaluate(() => { toggleDone(state.items.find(x => x.mv === 'odak/tek').id); toggleDone(state.items.find(x => x.mv === 'odak/her').id); });
  await a.waitForTimeout(2200);
  let d = await donus();
  check('✓ kendiliğinden Azimuth\'a döner', d?.yanitlar.length === 2 && d.yanitlar.every(y => y.tamamlandi && y.an > 0), d);
  check('dönüş de sunucuda okunmaz', !readFileSync(path.join(depo, 'donus/odak'), 'utf8').includes('yanitlar'));
  await birak(azimuth, 'odak', 'Azimuth', [hatirlat('tek', saat(1, 9), { tamamlandi: true }), hatirlat('her', saat(1, 23), { tekrar: 'gunluk' })]);
  await bak(a);
  d = await donus();
  check('Azimuth işleyince yanıt düşer; günlük işin ✓\'i bugün kalır', !d.yanitlar.some(y => y.kimlik === 'tek') && (await kayit(a, 'odak/her')).done, d);
  await a.evaluate(() => { state.items.find(x => x.mv === 'odak/her').doneAt = Date.now() - 864e5; save(); });
  await bak(a);
  check('günlük iş ertesi gün yeniden açılır', !(await kayit(a, 'odak/her')).done && (await donus()).yanitlar.length === 0);
  await birak(azimuth, 'odak', 'Azimuth', [hatirlat('tek', saat(2, 9))]);
  await bak(a);
  check('Azimuth yeni saat verince tek seferlik iş yeniden açılır', !(await kayit(a, 'odak/tek')).done);

  // ---- Sahte ve eski zarflar
  const [, eskiSira, eskiZarf] = await birak(parity, 'finans', 'Parity', [islem('h1', -1)]);
  await bak(a);
  await birak(parity, 'finans', 'Parity', [islem('h1', -300)]);
  await bak(a);
  await esit(`kutu/finans/${eskiSira}`, { method: 'PUT', body: eskiZarf });
  await esit(`kutu/finans/${++sayac}`, { method: 'PUT', body: eskiZarf });
  await bak(a);
  check('eski zarf yeniden konunca yazılmaz', (await kayit(a, 'finans/h1')).amount === -300 && !(await kutu()).finans, await kutu());
  cevap = false;
  const sahte = await uret(), n = sorular.length;
  await birak(sahte, 'finans', 'Parity', [{ tur: 'finans.islem', kimlik: 'h1', silindi: true }]);
  await birak(parity, 'finans', 'Parity', [islem('x', -1)], { ic: 'odak' });
  await bak(a);
  check('başka anahtarla gelen Parity yeniden sorulur, İptal denince yazılmaz', sorular.length === n + 1 && !!await kayit(a, 'finans/h1') && !await kayit(a, 'odak/x'), sorular.slice(n));
  await birak(parity, 'finans', 'Parity', [islem('h9', -9)]);
  await bak(a);
  check('kapalı uygulamanın zarfı kutuda bekler', !await kayit(a, 'finans/h9') && (await kutu()).finans.length >= 1);
  cevap = true;

  // ---- Başka cihaz, eşitlemesiz
  const B = await cihaz(), b = await sayfa(B);
  check('ikinci Memento kutuya karışmaz', (await bak(b))[0] === 'baska' && await b.evaluate(() => !state.kutu));
  await b.evaluate(() => openBox());
  check('pencere durumu söyler', (await b.textContent('#boxBody')).includes('başka bir cihazdaki'));
  const once = await memento();
  await b.click('#boxBody button.btn'); await b.waitForFunction(() => !!state.kutu && !boxState.durum);
  check('istenirse kutuyu ikinci cihaz devralır', await memento() !== once && (await bak(a))[0] === 'baska');
  await birak(parity, 'finans', 'Parity', [islem('b1', -5)]);
  await bak(b);
  check('devralan cihaz yeni zarfı alır, eski anahtarlıları temizler', !!await kayit(b, 'finans/b1') && Object.keys(await kutu()).length === 0, await kutu());

  // ---- Şifreleme ve eşitleme açıkken iki cihaz da alabilir
  await b.evaluate(() => { closeSafe(); return openSafe(); });
  await b.fill('#safeForm [name=p1]', 'mavi kedi yedi elma'); await b.fill('#safeForm [name=p2]', 'mavi kedi yedi elma');
  await b.click('#safeForm button.btn-accent'); await b.waitForSelector('#safeCode', { timeout: 30000 });
  await b.evaluate(async () => { closeSafe(); while (syncing) await syncing; await syncNow(); });
  await a.evaluate(() => openSafe()); await a.fill('#safeForm [name=p]', 'mavi kedi yedi elma');
  await a.click('#safeForm button.btn-accent'); await a.waitForSelector('#syncStatus', { timeout: 30000 });
  await a.evaluate(() => closeSafe());
  check('eşitlenen cihazlar kutunun geçerli anahtarında birleşir', await a.evaluate(() => state.kutu.anahtar) === await memento());
  const soru = sorular.length;
  await birak(parity, 'finans', 'Parity', [islem('ortak', -7)]);
  await bak(a);
  await a.evaluate(async () => { while (syncing) await syncing; await syncNow(); });
  await b.evaluate(async () => { while (syncing) await syncing; await syncNow(); });
  check('birinin aldığı ötekinde de görünür, izin yeniden sorulmaz', !!await kayit(a, 'finans/ortak') && !!await kayit(b, 'finans/ortak') && sorular.length === soru, sorular.slice(soru));

  // ---- Sunucu kapısı
  const put = (yol, body, h = {}) => esit(yol, { method: 'PUT', body, headers: h }).then(r => r.status);
  check('sunucu tanımadığı paketi, yolu ve anahtar değişimini reddeder',
    await put('kutu/finans/1', '{}') === 400 && await put('kutu/..%2fx/1', eskiZarf) === 404 && await put('kutu/finans/abc', eskiZarf) === 404
    && await put('anahtar', JSON.stringify({ v: 1, anahtar: parity.acik }), { 'If-None-Match': '*' }) === 412
    && await put('anahtar', JSON.stringify({ v: 1, anahtar: parity.acik })) === 428
    && (await esit('kasa', { method: 'DELETE' })).status === 405 && existsSync(path.join(depo, 'kasa.json')));
  check('sayfada beklenmeyen hata yok', hatalar.length === 0, hatalar);
} finally {
  await tarayici.close();
  sunucu.kill();
  rmSync(depo, { recursive: true, force: true });
}
console.log(kotu ? `${kotu} deneme başarısız` : 'Hepsi geçti');
process.exit(kotu ? 1 : 0);
