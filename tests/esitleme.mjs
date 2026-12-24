/* Şifreleme ve eşitlemeyi gerçek tarayıcı ve gerçek sunucuyla (sunucu/sun.py) dener.
   Çalıştır:  npm i --no-save playwright-core  →  node tests/esitleme.mjs
   CHROME ile başka bir Chrome yolu verilebilir. */
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const KOK = path.resolve(import.meta.dirname, '..');
const KAPI = 8479, ADRES = `http://localhost:${KAPI}/index.html`;
const PAROLA = 'mavi kedi yedi elma', YENI = 'yeşil kedi sekiz armut';
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const depo = mkdtempSync(path.join(tmpdir(), 'memento-esit-'));

let sunucu = null;
async function ac() {
  sunucu = spawn('python3', ['-I', path.join(KOK, 'sunucu/sun.py')], { env: { ...process.env, YAYIN: KOK, YEREL_KAPI: String(KAPI), ESIT: depo }, stdio: 'inherit' });
  for (let i = 0; i < 50; i++) { try { await fetch(ADRES); return; } catch { await new Promise(r => setTimeout(r, 100)); } }
  throw new Error('sunucu açılmadı');
}
async function kapat() { const c = sunucu; await new Promise(r => { c.once('exit', r); c.kill(); }); }

let kotu = 0;
function check(ad, ok, bilgi) {
  if (!ok) kotu++;
  console.log(`${ok ? '✓' : '✗'} ${ad}${ok ? '' : ' → ' + JSON.stringify(bilgi)}`);
}

await ac();
const tarayici = await pw.chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) });
const hatalar = [];
async function sayfa(ctx) {
  const p = await ctx.newPage();
  p.on('pageerror', e => hatalar.push(e.message));
  p.on('dialog', d => d.accept());
  await p.goto(ADRES);
  return p;
}
const cihaz = () => tarayici.newContext({ acceptDownloads: true, viewport: { width: 390, height: 844 } });
const hazir = p => p.waitForFunction(() => idbReady && !locked);
const ekle = (p, title, ek = {}) => p.evaluate(([title, ek]) => {
  const it = { id: newId(), hub: 'talamus', folder: 'inbox', title, note: '', tag: '', status: '', timeSlot: '', amount: null, progress: null, image: '', done: false, ...ek };
  state.items.unshift(it); save(); return it.id;
}, [title, ek]);
const adlar = p => p.evaluate(() => state.items.map(i => i.title).sort().join('|'));
const esitle = p => p.evaluate(async () => { while (syncing) await syncing; await syncNow(); return syncState.error; });
async function kur(p, parola) {
  await p.evaluate(() => openSafe());
  await p.fill('#safeForm [name=p1]', parola);
  await p.fill('#safeForm [name=p2]', parola);
  await p.click('#safeForm button.btn-accent');
  const kod = (await p.textContent('#safeCode', { timeout: 30000 })).trim();
  await p.evaluate(() => closeSafe());
  return kod;
}
async function baglan(p, parola) {
  await p.fill('#safeForm [name=p]', parola);
  await p.click('#safeForm button.btn-accent');
  await p.waitForSelector('#syncStatus', { timeout: 30000 });
  await p.evaluate(() => closeSafe());
}
async function kilitAc(p, parola) {
  await p.fill('#lockInput', parola);
  await p.click('#lockGo');
  await hazir(p);
}
/* Tarayıcıda duran her şeyi metne çevirir; şifreli baytlar da taranır. */
const dok = p => p.evaluate(async () => {
  let out = JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage });
  const yaz = v => {
    if (typeof v === 'string') return v;
    if (v instanceof Uint8Array) return new TextDecoder('latin1').decode(v) + new TextDecoder().decode(v);
    if (v && typeof v === 'object') return Object.entries(v).map(([k, x]) => k + yaz(x)).join(' ');
    return String(v);
  };
  for (const s of ['state', 'img']) await imgTx('readonly', st => { st.openCursor().onsuccess = e => { const c = e.target.result; if (c) { out += String(c.key) + yaz(c.value); c.continue(); } }; }, s);
  return out;
});

try {
  // ---- Eski, şifresiz kayıtların geçişi
  const A = await cihaz(), a = await sayfa(A);
  await hazir(a);
  await ekle(a, 'GIZLIKELIME bir');
  const resimId = await a.evaluate(async png => { const id = newId(); await storeImage(id, png); state.items.unshift({ id, hub: 'envanter', folder: 'home', title: 'resimli', image: png, done: false }); save(); return id; }, PNG);
  await ekle(a, 'wifi şifresi GIZLIKELIME', {});
  await a.evaluate(() => { localStorage.setItem('memento_os_bozuk', '{GIZLIKELIME'); committedPrefix = 'taslak GIZLIKELIME '; updateCaptureUI(); focusTopic = 'GIZLIKELIME konu'; saveTimer(); });
  await a.waitForTimeout(300);
  check('şifresizken kayıtlar açık metin (testin kendisi çalışıyor)', (await dok(a)).includes('GIZLIKELIME'));
  const once = await adlar(a);
  const kod = await kur(a, PAROLA);
  await a.waitForTimeout(500);
  const d1 = await dok(a);
  check('şifreleyince cihazda açık metin ve açık resim kalmaz', !d1.includes('GIZLIKELIME') && !d1.includes('iVBORw0KGgo'), d1.match(/.{40}GIZLIKELIME.{20}/)?.[0]);
  check('kayıtlar aynı', await adlar(a) === once, await adlar(a));
  check('kurulumda ilk eşitleme oldu', existsSync(path.join(depo, 'kasa.json')) || !(await esitle(a)));

  await a.reload();
  await a.waitForSelector('#lockInput');
  check('açılışta kilitli, bellekte kayıt yok', await a.evaluate(() => locked && state.items.length === 0));
  await a.evaluate(() => { save(); saveTimer(); updateCaptureUI(); });
  await a.fill('#lockInput', 'yanlış parola'); await a.click('#lockGo');
  await a.waitForFunction(() => document.getElementById('lockErr')?.textContent);
  check('yanlış parola açmaz', await a.evaluate(() => locked));
  await kilitAc(a, PAROLA);
  check('doğru parola her şeyi açar: kayıt, resim, taslak, konu', await adlar(a) === once && await a.evaluate(([id, png]) => state.items.find(i => i.id === id).image === png && committedPrefix.includes('taslak GIZLIKELIME') && focusTopic === 'GIZLIKELIME konu', [resimId, PNG]));
  await a.reload(); await a.waitForSelector('#lockInput');
  await a.fill('#lockInput', kod.toLowerCase().replaceAll('0', 'o').replaceAll('-', ' ')); await a.click('#lockGo');
  await hazir(a);
  check('kurtarma kodu açar ve yeni parola ister', await a.waitForSelector('#safeForm [name=p1]').then(() => true));
  await a.evaluate(() => closeSafe());

  // ---- Pencereler
  const a2 = await sayfa(A);
  await kilitAc(a2, PAROLA);
  await ekle(a2, 'ikinci pencere'); await a2.evaluate(() => flushSafe());
  await a.waitForTimeout(400);
  await ekle(a, 'ilk pencere'); await a.evaluate(() => flushSafe());
  await a2.waitForTimeout(400);
  check('iki pencere birbirinin kaydını ezmez', (await adlar(a)).includes('ikinci pencere') && (await adlar(a2)).includes('ilk pencere') && await adlar(a) === await adlar(a2), [await adlar(a), await adlar(a2)]);
  await a2.close();

  // ---- İkinci cihaz
  check('eşitleme hatasız', !(await esitle(a)));
  const paket = readdirSync(depo).filter(f => f.endsWith('.json')).map(f => readFileSync(path.join(depo, f), 'utf8')).join('');
  check('sunucudaki pakette açık metin yok', paket.length > 100 && !paket.includes('GIZLI') && !paket.includes('resimli'));
  const B = await cihaz(), b = await sayfa(B);
  await hazir(b);
  await ekle(b, 'bilgisayardaki eski kayıt');
  await b.evaluate(() => openSafe());
  await b.waitForSelector('#safeForm [name=p]');
  await baglan(b, PAROLA);
  const bAd = await adlar(b);
  check('ikinci cihaz bağlanır, kendi kaydı da kalır', ['GIZLIKELIME bir', 'resimli', 'ilk pencere', 'bilgisayardaki eski kayıt'].every(x => bAd.includes(x)), [bAd, await b.evaluate(() => syncState.error)]);
  check('resim ikinci cihaza gelir', await b.evaluate(([id, png]) => state.items.find(i => i.id === id)?.image === png, [resimId, PNG]));
  check('S4 kayıt cihazdan çıkmaz ama yerinde durur', !bAd.includes('wifi') && (await adlar(a)).includes('wifi'));
  await esitle(a);
  check('ilk cihaz ikincinin kaydını alır', (await adlar(a)).includes('bilgisayardaki eski kayıt'));

  // ---- Çakışma, silme, çevrimdışı
  await b.context().setOffline(true);
  await b.evaluate(() => { const i = state.items.find(x => x.title === 'ilk pencere'); i.done = true; i.doneAt = 1; save(); });
  await ekle(b, 'çevrimdışı b'); await b.evaluate(() => addWater(250));
  check('çevrimdışıyken hata söylenir, kayıt durur', !!(await esitle(b)) && (await adlar(b)).includes('çevrimdışı b'));
  await a.evaluate(() => { const i = state.items.find(x => x.title === 'ilk pencere'); i.note = 'a notu'; delItem(state.items.find(x => x.title === 'ikinci pencere').id); save(); });
  await ekle(a, 'o sırada a'); await esitle(a);
  await b.context().setOffline(false);
  await esitle(b); await esitle(a);
  const son = p => p.evaluate(() => canon(syncView(state)));
  const iki = await a.evaluate(() => { const i = state.items.find(x => x.title === 'ilk pencere'); return [i.done, i.note]; });
  check('aynı kaydın iki ayrı alanı birleşir', iki[0] === true && iki[1] === 'a notu', iki);
  check('silinen kayıt iki cihazda da silinir, yeniler ikisinde de var', !(await adlar(b)).includes('ikinci pencere') && (await adlar(b)).includes('o sırada a') && (await adlar(a)).includes('çevrimdışı b'), [await adlar(a), await adlar(b)]);
  check('iki cihaz aynı hâle gelir', await son(a) === await son(b));
  const sira = () => JSON.parse(readFileSync(path.join(depo, 'kasa.json'))).sira;
  const s0 = sira(); await esitle(a); await esitle(b); await esitle(a); await esitle(b);
  check('değişiklik yokken sunucuya yazılmaz', sira() === s0, [s0, sira()]);
  await Promise.all([ekle(a, 'aynı anda a', { id: 1800000000000 }).then(() => esitle(a)), ekle(b, 'aynı anda b', { id: 1800000000000 }).then(() => esitle(b))]);
  await esitle(a); await esitle(b); await esitle(a);
  check('aynı milisaniyede yazılan iki kayıt da kalır', await son(a) === await son(b) && (await adlar(a)).includes('aynı anda a') && (await adlar(a)).includes('aynı anda b'), await adlar(a));

  // ---- Sunucu eski hâline dönerse ya da boşalırsa
  const yedek = readFileSync(path.join(depo, 'kasa.json'));
  await ekle(a, 'yedekten sonra'); await esitle(a); await esitle(b);
  writeFileSync(path.join(depo, 'kasa.json'), yedek);
  await esitle(b); await esitle(a);
  check('sunucu eski yedeğe dönerse yeni kayıt silinmez', (await adlar(a)).includes('yedekten sonra') && (await adlar(b)).includes('yedekten sonra') && await son(a) === await son(b));
  renameSync(path.join(depo, 'kasa.json'), path.join(depo, 'kasa.eski'));
  await esitle(a); await esitle(b);
  check('sunucu boşalırsa cihazlar yeniden doldurur', existsSync(path.join(depo, 'kasa.json')) && await son(a) === await son(b));

  // ---- Bozuk paket ve sunucu hatası
  const iyi = readFileSync(path.join(depo, 'kasa.json'), 'utf8'), kotuPaket = JSON.parse(iyi);
  kotuPaket.kimlik = 'bozukpaket1'; kotuPaket.sira++; writeFileSync(path.join(depo, 'kasa.json'), JSON.stringify(kotuPaket));
  const onceA = await adlar(a);
  check('kurcalanmış paket reddedilir, cihaz değişmez', (await esitle(a)).includes('açılamadı') && await adlar(a) === onceA);
  writeFileSync(path.join(depo, 'kasa.json'), iyi);
  await esitle(a);

  // ---- Parola değişimi
  await a.evaluate(() => safePasswordForm());
  await a.fill('#safeForm [name=p]', PAROLA); await a.fill('#safeForm [name=p1]', YENI); await a.fill('#safeForm [name=p2]', YENI);
  await a.click('#safeForm button.btn-accent');
  await a.waitForSelector('#syncStatus');
  await a.evaluate(() => closeSafe()); await esitle(a);
  await b.reload(); await b.waitForSelector('#lockInput');
  await kilitAc(b, YENI);
  check('bir cihazda değişen parola diğerini de açar', await adlar(b) === (await adlar(a)).split('|').filter(x => !x.includes('wifi')).join('|'), [await adlar(a), await adlar(b)]);
  await esitle(b);
  await b.reload(); await b.waitForSelector('#lockInput');
  await b.fill('#lockInput', PAROLA); await b.click('#lockGo');
  await b.waitForFunction(() => document.getElementById('lockErr')?.textContent);
  check('eski parola artık açmaz', await b.evaluate(() => locked));
  await b.check('#lockRemember'); await kilitAc(b, YENI);
  await b.reload(); await hazir(b);
  check('"açık kal" seçilince parola sorulmaz', await b.evaluate(() => !locked && state.items.length > 3));

  // ---- Yedek
  const [ind] = await Promise.all([a.waitForEvent('download'), a.evaluate(() => exportJSON())]);
  const yedekYol = path.join(depo, 'yedek.json'); await ind.saveAs(yedekYol);
  check('yedek şifreli iner', !readFileSync(yedekYol, 'utf8').includes('GIZLI'));
  const C = await cihaz(), c = await sayfa(C); await hazir(c);
  await c.setInputFiles('#jsonFile', yedekYol);
  await c.fill('#safeForm [name=p]', YENI); await c.click('#safeForm button.btn-accent');
  await c.waitForFunction(() => state.items.length > 3);
  check('şifreli yedek boş tarayıcıda açılır, resim ve S4 ile', await adlar(c) === await adlar(a) && await c.evaluate(id => !!state.items.find(i => i.id === id).image, resimId));

  // ---- Ayrı kurulmuş kasa
  await c.evaluate(() => { navigator.serviceWorker?.getRegistrations; window.gercek = window.fetchRemote; window.fetchRemote = async () => ({ paket: null }); });
  await kur(c, 'bambaşka bir parola');
  await c.evaluate(() => { window.fetchRemote = window.gercek; });
  check('ayrı kurulmuş kasa sunucudakini ezmez, uyarır', (await esitle(c)).includes('ayrı kurulmuş') && sira() > 0);
  await c.evaluate(() => openSafe()); await c.click('#syncJoin');
  await baglan(c, YENI);
  check('sonradan sunucudaki kasaya bağlanabilir', !(await esitle(c)) && await son(c) === await son(a));

  // ---- Yarım kalan geçiş ve şifrelemeyi kapatma
  await c.evaluate(() => { const d = JSON.parse(JSON.stringify(slimState())); d.items.unshift({ id: Date.now(), hub: 'talamus', folder: 'inbox', title: 'eski pencereden', done: false }); d.savedAt = Date.now() + 1000; localStorage.setItem('memento_os_v6', JSON.stringify(d)); localStorage.removeItem('memento_os_sifreli'); });
  await c.reload(); await c.waitForSelector('#lockInput'); await kilitAc(c, YENI);
  check('ortada kalan şifresiz kopya birleşir ve silinir', (await adlar(c)).includes('eski pencereden') && await c.evaluate(() => localStorage.getItem('memento_os_v6') === null));
  const cAd = await adlar(c);
  await c.evaluate(() => safeOffForm()); await c.fill('#safeForm [name=p]', YENI); await c.click('#safeForm button.btn-accent');
  await c.waitForFunction(() => !vault && !safeBusy);
  await c.reload(); await hazir(c);
  check('şifreleme kapanınca kayıtlar ve resim açık olarak durur', await adlar(c) === cAd && await c.waitForFunction(id => state.items.find(i => i.id === id)?.image, resimId).then(() => true));

  // ---- Sunucu kapısı
  const put = (yol, h, body) => fetch(`http://localhost:${KAPI}/esit/${yol}`, { method: 'PUT', headers: h, body }).then(r => r.status);
  check('eski hâli gören yazamaz, tanınmayan paket girmez, klasör dışına çıkılmaz',
    await put('kasa', { 'If-Match': '"eskikimlik"' }, iyi) === 412 && await put('kasa', { 'If-None-Match': '*' }, '{}') === 400 && await put('kasa', {}, iyi) === 428 && await put('resim/..%2f..%2fx', {}, 'x') === 404);
  check('sayfada beklenmeyen hata yok', hatalar.length === 0, hatalar);
} finally {
  await tarayici.close();
  await kapat();
  rmSync(depo, { recursive: true, force: true });
}
console.log(kotu ? `${kotu} deneme başarısız` : 'Hepsi geçti');
process.exit(kotu ? 1 : 0);
