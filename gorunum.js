/* ==================== GÖRÜNÜMLER ====================
   Orijinal (kimliği noron), Memento'nun ilk tasarımıdır: seçiliyken bu dosya hiçbir ekranı değiştirmez, yalnız menüye satır ekler.
   Diğerleri (İz, Sinaps, Şerit, Ufuk) <html data-gorunum="..."> ile gorunum.css'i açar ve ana ekranı kendi düzeninde çizer.
   Kayıtlar, sınıflandırma ve alanlar hepsinde aynıdır. Seçim yalnız bu cihazda, memento_gorunum anahtarında durur; seçim yoksa Şerit açılır;
   ilk boyamadan önce index.html'in başındaki kısa betik okur. */
const GV_KEY = 'memento_gorunum';
const GV_LOOKS = [
  { id: 'iz', name: 'İz', desc: 'Leylak ve kâğıt, el yazısı bir m', mode: 'gece', bg: { gece: '#121019', gunduz: '#f7f4ef' }, dots: ['#c9a0ff', '#f5bd78', '#afbad8'] },
  { id: 'noron', name: 'Orijinal', desc: 'İlk tasarım, mor M', mode: 'gece', bg: { gece: '#08090d', gunduz: '#08090d' }, dots: ['#8f86ff', '#6a5cf2', '#9b5cf0'] },
  { id: 'sinaps', name: 'Sinaps', desc: 'Derin gece, turkuaz ve indigo', mode: 'gece', bg: { gece: '#080f19', gunduz: '#f4f6fb' }, dots: ['#06b6d4', '#818cf8', '#f59e0b'] },
  { id: 'serit', name: 'Şerit', desc: 'Gül pembesi, kıvrılan bir M', mode: 'gece', bg: { gece: '#08080b', gunduz: '#fbf7f8' }, dots: ['#e898a8', '#9e8ce0', '#7fc29b'] },
  { id: 'ufuk', name: 'Ufuk', desc: 'Açık ve sıcak, gün batımı', mode: 'gunduz', bg: { gece: '#101020', gunduz: '#f7f7fa' }, dots: ['#6a5af9', '#a78bfa', '#ff9f5a'] }
];
const GV_MODES = [['sistem', 'Sistem'], ['gece', 'Gece'], ['gunduz', 'Gündüz']];
const GV_DEFAULT = 'serit';
let gvLook = GV_DEFAULT, gvMode = '';
let gvFilter = '';

function gvRead() {
  let v = '';
  try { v = localStorage.getItem(GV_KEY) || ''; } catch {}
  const [id, mode] = v.split('/');
  gvLook = GV_LOOKS.some(l => l.id === id) ? id : GV_DEFAULT;
  gvMode = GV_MODES.some(m => m[0] === mode) ? mode : '';
}
const gvInfo = (id = gvLook) => GV_LOOKS.find(l => l.id === id);
const gvOn = () => gvLook !== 'noron';
const gvModeOf = () => gvMode || gvInfo().mode;
const gvDark = matchMedia('(prefers-color-scheme: dark)');
function gvIsDay() { const m = gvModeOf(); return gvOn() && (m === 'gunduz' || (m === 'sistem' && !gvDark.matches)); }

function gvApply() {
  const root = document.documentElement;
  if (gvOn()) root.dataset.gorunum = gvLook; else delete root.dataset.gorunum;
  if (gvIsDay()) root.dataset.gun = '1'; else delete root.dataset.gun;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', gvInfo().bg[gvIsDay() ? 'gunduz' : 'gece']);
  document.querySelector('link[rel="manifest"]')?.setAttribute('href', gvOn() ? `manifest-${gvLook}.json` : 'manifest.json');
  document.querySelector('link[rel="icon"]')?.setAttribute('href', gvOn() ? `icons/${gvLook}-192.png` : 'icons/favicon-32.png');
  document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute('href', gvOn() ? `icons/${gvLook}-192.png` : 'icons/apple-touch-icon.png');
}
function gvSet(id, mode) {
  gvLook = id;
  gvMode = mode;
  try { localStorage.setItem(GV_KEY, mode ? `${id}/${mode}` : id); } catch {}
  gvApply();
  gvNav();
  renderAll();
  showDraft();
  openDrawer();
}

/* ---------- İşaretler ve ikonlar ---------- */
function gvMark(id, size = 30) {
  const box = (vb, body) => `<svg class="gv-mark" width="${size}" height="${size}" viewBox="${vb}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  if (id === 'iz') return box('14 24 72 56', '<path d="M24 68V46a13 13 0 0 1 26 0v22M50 46a13 13 0 0 1 26 0" stroke="currentColor" stroke-width="9"/><circle cx="76" cy="57.2" r="3.4" fill="currentColor"/><circle cx="76" cy="68" r="5.6" fill="var(--iz-nokta, #c9a0ff)"/>');
  if (id === 'sinaps') return box('56 96 400 328', `<defs><linearGradient id="gvL" x1="80" y1="390" x2="290" y2="120" gradientUnits="userSpaceOnUse"><stop stop-color="#06b6d4"/><stop offset=".52" stop-color="#22d3ee"/><stop offset="1" stop-color="#4f46e5"/></linearGradient><linearGradient id="gvR" x1="220" y1="120" x2="432" y2="390" gradientUnits="userSpaceOnUse"><stop stop-color="#6366f1"/><stop offset=".5" stop-color="#4f46e5"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
    <path d="M350 126c42 0 64 79 76 160 10 66-16 110-68 108-48-2-78-54-112-128-22-48 44-140 104-140Z" stroke="url(#gvR)" stroke-width="36"/><path d="M162 126c-42 0-64 79-76 160-10 66 16 110 68 108 48-2 78-54 112-128 22-48-44-140-104-140Z" stroke="url(#gvL)" stroke-width="36"/>`);
  if (id === 'serit') {
    const parts = ['M88 278 66 356C56 392 98 408 118 374L170 250', 'M104 236 130 170C142 138 178 138 192 170L238 286C249 312 267 312 278 286L297 236', 'M316 188 338 142C354 112 388 116 400 148L412 234', 'M424 278 446 356C456 392 414 408 394 374L342 250'];
    const grads = [[62, 395, 175, 245, '#d87389', '#f6b8c5', '#c95e78'], [95, 145, 305, 320, '#f9ccd5', '#e0859a', '#e8a0b0'], [305, 190, 420, 240, '#f6bac6', '#e6889b', '#c25771'], [335, 248, 448, 395, '#c75c76', '#f4b2c0', '#d56d84']];
    return box('30 88 452 330', `<defs>${grads.map(([a, b, c, d, x, y, z], k) => `<linearGradient id="gvS${k}" x1="${a}" y1="${b}" x2="${c}" y2="${d}" gradientUnits="userSpaceOnUse"><stop stop-color="${x}"/><stop offset=".48" stop-color="${y}"/><stop offset="1" stop-color="${z}"/></linearGradient>`).join('')}<radialGradient id="gvSk"><stop stop-color="#fff"/><stop offset=".28" stop-color="#ffd0da" stop-opacity=".92"/><stop offset=".62" stop-color="#e898a8" stop-opacity=".32"/><stop offset="1" stop-color="#e898a8" stop-opacity="0"/></radialGradient></defs>
      ${parts.map((d, k) => `<path d="${d}" stroke="url(#gvS${k})" stroke-width="40"/><path d="${d}" stroke="#fff" stroke-opacity=".4" stroke-width="5"/>`).join('')}${[[96, 257], [306, 212], [418, 256]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="url(#gvSk)"/>`).join('')}`);
  }
  if (id === 'ufuk') return box('8 16 84 68', '<defs><linearGradient id="gvA" x1="16" y1="80" x2="52" y2="30" gradientUnits="userSpaceOnUse"><stop stop-color="#5b3fc4"/><stop offset="1" stop-color="#a27cf5"/></linearGradient><linearGradient id="gvB" x1="50" y1="50" x2="84" y2="78" gradientUnits="userSpaceOnUse"><stop stop-color="#ffb27a"/><stop offset="1" stop-color="#ee7a45"/></linearGradient></defs><path d="M50 54 69 34q11-9 11 5v33" stroke="url(#gvB)" stroke-width="20"/><path d="M20 72V39q0-14 11-5l19 20" stroke="url(#gvA)" stroke-width="20"/>');
  return `<img class="gv-mark" src="icons/logo-mark.png" alt="" width="${Math.round(size * 1.4)}" height="${size}" style="border-radius:7px;" />`;
}
const GV_ICONS = {
  akis: '<rect x="4" y="5" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/>',
  ev: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1Z"/>',
  bag: '<circle cx="12" cy="6" r="2.5"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M10.8 8.2 7.2 14.8M13.2 8.2l3.6 6.6M8.5 17h7"/>',
  ozet: '<path d="M6 19v-6M12 19V5M18 19v-9"/>',
  menu: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
  katman: '<path d="m12 4 8 4.5-8 4.5-8-4.5ZM4.5 13 12 17l7.5-4M4.5 16.5 12 20.5l7.5-4"/>',
  kalkan: '<path d="M12 4 5.5 6.5v5c0 4 2.7 7 6.5 8.5 3.8-1.5 6.5-4.5 6.5-8.5v-5Z"/><path d="m9.5 12 2 2 3.5-4"/>',
  kisi: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1-3.5 3.7-5 7-5s6 1.5 7 5"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  ara: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
  mik: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  git: '<path d="M12 19V6M6.5 11 12 5.5 17.5 11"/>',
  not: '<path d="M5 7h14M5 12h14M5 17h9"/>',
  harcama: '<circle cx="12" cy="12" r="8"/><path d="M10.5 7.5v9c3 0 5-1.7 5-4M8.5 12l5-2.5M8.5 14.5l5-2.5"/>',
  fikir: '<path d="M12 4c.8 4.7 2.5 7 8 8-5.5 1-7.2 3.3-8 8-.8-4.7-2.5-7-8-8 5.5-1 7.2-3.3 8-8Z"/>',
  karar: '<path d="M12 20v-7M12 13C8 12 6 10 6 6M12 13c4-1 6-3 6-7"/><circle cx="6" cy="5" r="1.5"/><circle cx="18" cy="5" r="1.5"/>',
  randevu: '<rect x="4.5" y="6" width="15" height="13.5" rx="3"/><path d="M4.5 10.5h15M8.5 3.8v4M15.5 3.8v4"/>',
  diger: '<rect x="5" y="5" width="5.5" height="5.5" rx="1.5"/><rect x="13.5" y="5" width="5.5" height="5.5" rx="1.5"/><rect x="5" y="13.5" width="5.5" height="5.5" rx="1.5"/><rect x="13.5" y="13.5" width="5.5" height="5.5" rx="1.5"/>',
  kilit: '<rect x="5.5" y="11" width="13" height="8.5" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  uyku: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>',
  spor: '<path d="M8.5 12h7M6.5 7.5v9M4 9.5v5M17.5 7.5v9M20 9.5v5"/>',
  odak: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  ses: '<path d="M5 10v4h3.5L13 18V6L8.5 10ZM16.5 9a4.5 4.5 0 0 1 0 6"/>',
  ok: '<path d="m9.5 6 6 6-6 6"/>',
  zil: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5ZM10 20.5h4"/>',
  kalem: '<path d="M12 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5V12M10 14l.6-3L18 3.6 20.4 6 13 13.4Z"/>',
  tara: '<path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5M8 10h8M8 14h5"/>'
};
const gvIcon = (n, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GV_ICONS[n]}</svg>`;

/* ---------- Kayıt türleri ve kaynaklar ---------- */
const GV_TYPES = { not: 'Not', harcama: 'Harcama', fikir: 'Fikir', karar: 'Karar', randevu: 'Randevu' };
function gvType(it) {
  if (isMoney(it)) return 'harcama';
  if (it.folder === 'decision') return 'karar';
  if (it.folder === 'ideas') return 'fikir';
  if ((it.hub === 'akis' && it.folder !== 'goals') || plannedAt(it)) return 'randevu';
  return 'not';
}
const GV_APPS = {
  synchroption: ['Theta', '#f2c14e'], pusula: ['Azimuth', '#c6f05b'], nabiz: ['Kinesis', '#ff6a4d'], kese: ['Parity', '#a7b0ff'], envanter: ['Strata', '#8fd0c4'],
  mutfak: ['Maillard', '#e59a5c'], pati: ['Felid', '#f59fb0'], studyo: ['Overtone', '#d59bff'], komuta: ['Pulsar', '#7fd3ff']
};
const GV_ALIAS = { dalga: 'synchroption', odak: 'pusula', spor: 'nabiz', finans: 'kese', sicil: 'envanter' };
function gvApp(x) {
  if (!x.mv) return null;
  const id = String(x.mv).split('/')[0], key = GV_ALIAS[id] || id;
  const own = Object.prototype.hasOwnProperty.call(GV_APPS, key) ? GV_APPS[key] : null;
  return { id: key, name: own ? own[0] : id, color: own ? own[1] : 'var(--muted)' };
}
const gvHidden = it => itemLevel(it) === 'S4';
const gvTitle = it => gvHidden(it) ? 'Gizli kayıt' : it.title;
const gvDay = iso => state.items.filter(i => localISO(new Date(i.id)) === iso);

/* ---------- Ana ekran parçaları ---------- */
function gvCapture() {
  const hint = { iz: 'Aklına ne geldi?', sinaps: 'Aklındakini söyle veya yaz…', serit: 'Hafızana bırak…', ufuk: 'Aklına geleni yaz veya söyle…' }[gvLook];
  return `
    <div class="gv-capture" id="gvCapture">
      <div class="gv-write">
        <div id="gvSaid" class="gv-said"></div>
        <textarea id="captureInput" rows="1" enterkeyhint="send" autocomplete="new-password" autocorrect="off" autocapitalize="sentences" spellcheck="false"
          aria-label="Yeni kayıt" placeholder="${hint}" onfocus="onCaptureFocus()" onblur="onCaptureBlur()" oninput="onCaptureInput(event)" onkeydown="handleCaptureKey(event)"></textarea>
      </div>
      ${SpeechRec ? `<button id="micBtn" class="gv-round gv-mic${voiceWanted ? ' rec' : ''}" onclick="toggleVoice(event)" aria-label="${voiceWanted ? 'Kaydı bitir' : 'Sesle yaz'}">${gvIcon('mik')}</button>` : ''}
      <button id="sendMinimalBtn" class="gv-round gv-send" onclick="submitCapture()" aria-label="Kaydet">${gvIcon('git')}</button>
    </div>
    <div id="whisperStatus" class="gv-whisper" style="opacity:${whisperHtml ? '1' : '0'};">${whisperHtml}</div>`;
}
function gvRow(it) {
  const type = gvType(it), app = gvApp(it), rel = gvHidden(it) ? 0 : findRelatedNotes(it).length;
  const right = it.amount !== null && it.amount !== undefined && !gvHidden(it) ? `<b class="gv-amount">${it.amount > 0 ? '+' : ''}${fmtAmount(it.amount)} ₺</b>` : `<span class="gv-time">${hm(new Date(it.id))}</span>`;
  return `
    <button class="gv-row t-${type}${it.done ? ' done' : ''}" onclick="jumpToItem(${it.id})">
      <span class="gv-tile">${gvIcon(gvHidden(it) ? 'kilit' : type, 19)}</span>
      <span class="gv-row-body">
        <span class="gv-row-top"><span class="gv-row-t">${esc(gvTitle(it))}</span>${right}</span>
        ${it.note && !gvHidden(it) ? `<span class="gv-row-n">${esc(it.note.slice(0, 120))}</span>` : ''}
        <span class="gv-row-m"><span class="gv-type">${GV_TYPES[type]}</span>${app ? `<span class="gv-src"><i style="background:${app.color}"></i>${esc(app.name)}</span>` : `<span>${esc(folderLabel(it.hub, it.folder).split(' · ').pop())}</span>`}${rel ? `<span>${rel} bağ</span>` : ''}</span>
      </span>
    </button>`;
}
function gvFlow() {
  let list = gvDay(localISO()), head = 'Bugün';
  const today = list.length;
  if (!today) { list = state.items.slice(0, 6); head = 'Son kayıtlar'; }
  const counts = {};
  list.forEach(i => { const t = gvType(i); counts[t] = (counts[t] || 0) + 1; });
  if (gvFilter && !counts[gvFilter]) gvFilter = '';
  const shown = (gvFilter ? list.filter(i => gvType(i) === gvFilter) : list).slice(0, 40);
  if (!list.length) return `<div class="empty-msg">İlk kaydını yaz; nereye gideceğini Memento bulur.</div>`;
  const pill = (id, label) => `<button class="gv-pill${gvFilter === id ? ' on' : ''}" onclick="gvFilter='${id}'; gvHome();">${label}</button>`;
  const part = i => { const h = new Date(i.id).getHours(); return h < 5 ? 'Gece' : h < 12 ? 'Sabah' : h < 18 ? 'Öğleden sonra' : 'Akşam'; };
  let last = null;
  return `
    <div class="gv-pills">${pill('', `Hepsi · ${list.length}`)}${Object.keys(GV_TYPES).filter(t => counts[t]).map(t => pill(t, `${GV_TYPES[t]} · ${counts[t]}`)).join('')}</div>
    ${shown.map(i => { const p = today ? part(i) : head; const h = p !== last ? `<h3 class="gv-h">${p}</h3>` : ''; last = p; return h + gvRow(i); }).join('')}`;
}
function gvFading() {
  const it = fadingMemories(Date.now(), 1)[0];
  if (!it) return '';
  const days = Math.max(1, Math.round((Date.now() - Math.max(it.id, ...(it.mem?.r || []))) / 864e5));
  return `
    <div class="gv-back">
      <div class="gv-back-h"><i></i>${days >= 14 ? `${Math.round(days / 7)} haftadır` : `${days} gündür`} açılmadı<span class="gv-type t-${gvType(it)}">${GV_TYPES[gvType(it)]}</span></div>
      <button class="gv-back-t" onclick="jumpToItem(${it.id})">${esc(it.title)}</button>
      <div class="gv-back-a">
        <button class="btn btn-accent" onclick="replayAnswer(${it.id}, true); gvHome();">Hatırladım, tut</button>
        <button class="btn" onclick="replayAnswer(${it.id}, false); gvHome();">Bırak, sönsün</button>
      </div>
    </div>`;
}
const gvDur = m => m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60} dk` : `${m} dk`;
function gvSummary() {
  const z = zData(localISO());
  const sleep = z.sleep ? gvDur(z.sleep.asleepMin ?? sleepMinutes(z.sleep)) : null;
  const cells = [
    ['uyku', 'Uyku', sleep, z.sleep?.score != null ? `skor ${z.sleep.score}` : ''],
    ['harcama', 'Harcama', z.expense ? `${fmtAmount(Math.abs(z.expense))} ₺` : null, z.income ? `gelir ${fmtAmount(z.income)} ₺` : ''],
    ['spor', 'Spor', z.workout.length ? `${z.workout.length} hareket` : null, z.workout.slice(0, 2).map(w => w.move).join(', ')],
    ['odak', 'Odak', z.focus ? gvDur(z.focus) : null, z.done.length ? `${z.done.length} iş bitti` : '']
  ];
  return `
    <section class="gv-sum">
      <button class="gv-sum-h" onclick="openZ()"><span>Bugünün özeti</span>${gvIcon('ok', 18)}</button>
      ${gvLook === 'serit' ? gvPulse() : ''}
      <div class="gv-cells">${cells.map(([ic, name, v, sub]) => `<div class="gv-cell c-${ic}"><span class="gv-cell-h">${gvIcon(ic, 16)}${name}</span><b class="${v ? '' : 'none'}">${v || 'kayıt yok'}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`).join('')}</div>
      ${gvLook === 'ufuk' ? gvLand() : ''}
    </section>`;
}
/* Bugünün kayıt sayısı, kurulu bağlar ve saat saat hareket. */
function gvPulse() {
  const list = gvDay(localISO()), by = Array(24).fill(0);
  list.forEach(i => by[new Date(i.id).getHours()]++);
  const max = Math.max(1, ...by), pts = by.map((n, h) => `${(h / 23 * 120).toFixed(1)} ${(30 - n / max * 24).toFixed(1)}`);
  return `<div class="gv-pulse"><span><b>${list.length}</b> düşünce · <b>${coocList(9999).length}</b> bağ</span><svg viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div>`;
}
/* Önümüzdeki günlerin planları; her kayıt ilk geldiği günde bir kez görünür. */
function gvUpcoming(days) {
  const seen = new Set(), out = [];
  for (let k = 0; k < days; k++) {
    const day = plusDays(new Date(), k);
    const label = k === 0 ? 'Bugün' : k === 1 ? 'Yarın' : day.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
    zData(localISO(plusDays(day, -1))).tomorrow.forEach(x => { if (!seen.has(x.i.id)) { seen.add(x.i.id); out.push({ ...x, label }); } });
  }
  return out;
}
function gvPlans() {
  const list = gvUpcoming(2).slice(0, 6);
  if (!list.length) return '';
  return `
    <section class="gv-plans"><h3 class="gv-h">Yaklaşanlar</h3>
      ${list.map(x => `<div class="gv-plan"><span class="gv-tile t-randevu">${gvIcon('randevu', 19)}</span><button class="gv-plan-t" onclick="jumpToItem(${x.i.id})">${esc(gvTitle(x.i))}<small>${x.label}${x.w.time ? ' · ' + x.w.time : ''}</small></button>
        <button class="gv-check" aria-label="Tamamlandı" onclick="toggleDone(${x.i.id}); gvHome();"></button></div>`).join('')}
    </section>`;
}
/* Kısayollar klasöre gider ve yeni kayıt alanını açar. Klasör kaldırılırsa kısayolu da görünmez. */
const GV_SHORT = [['not', 'Not', 'inbox'], ['harcama', 'Harcama', 'cashflow'], ['fikir', 'Fikir', 'ideas'], ['randevu', 'Randevu', 'daily']];
function gvShort() {
  const has = f => HUBS.some(h => h.folders.some(x => x.id === f));
  return `<div class="gv-short">${GV_SHORT.filter(x => has(x[2])).map(([ic, name, f]) => `<button onclick="gvAdd('${f}')"><span class="t-${ic}">${gvIcon(ic)}</span>${name}</button>`).join('')}<button onclick="gvScan()"><span>${gvIcon('tara')}</span>Tara</button><button onclick="openDrawer()"><span>${gvIcon('diger')}</span>Alanlar</button></div>`;
}
function gvQuick() {
  const tile = (ic, name, fn) => `<button onclick="${fn}"><span>${gvIcon(ic, 24)}</span>${name}</button>`;
  return `<h3 class="gv-h">Hızlı yakalama</h3><div class="gv-quick">${SpeechRec ? tile('mik', 'Sesli not', 'gvVoice(event)') : ''}${tile('kalem', 'Yaz', 'gvWrite()')}${tile('harcama', 'Harcama', "gvAdd('cashflow')")}${tile('tara', 'Tarama', 'gvScan()')}</div>`;
}
function gvVoice(e) {
  goToScreen(0);
  if (!voiceWanted) toggleVoice(e);
}
/* Belge ya da fiş fotoğrafı: kamera açılır, kayıt gelen kutusuna düşer. Yazıyı okumaz. */
function gvScan() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.setAttribute('capture', 'environment');
  input.onchange = async () => {
    const image = input.files[0] && await compressImg(input.files[0]);
    if (!image) return;
    const id = newId();
    await storeImage(id, image);
    state.items.unshift({ id, hub: 'talamus', folder: 'inbox', title: `Tarama ${nowStr()}`, note: '', tag: '', status: '', timeSlot: '', amount: null, progress: null, image, done: false, cooldownUntil: null, createdAt: nowStr() });
    if (!save()) return;
    renderAll();
    showInfo('Fotoğraf gelen kutusuna eklendi.', 'Aç', () => jumpToItem(id));
  };
  input.click();
}
function gvAdd(folder) {
  const idx = HUBS.findIndex(h => h.folders.some(f => f.id === folder));
  if (idx < 0) return;
  selectSubfolder(HUBS[idx].id, folder);
  goToScreen(idx + 1);
  setTimeout(() => document.getElementById(`fTitle-${HUBS[idx].id}`)?.focus({ preventScroll: true }), 380);
}
const gvLand = () => `<svg class="gv-land" viewBox="0 0 200 110" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><circle cx="150" cy="44" r="17" fill="var(--gunes)"/><path d="M0 110V84l34-20 26 14 40-32 34 26 26-16 40 24v30Z" fill="var(--dag1)"/><path d="M40 110l50-32 30 14 34-22 46 26v14Z" fill="var(--dag2)"/><path d="M120 110l8-22 6 14 9-30 9 30 6-12 9 20Z" fill="var(--dag3)"/></svg>`;

function gvHello() {
  const h = new Date().getHours();
  return h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
}
/* [üst bölüm, gövde]: yazma kutusu ikisinin arasına girer. */
function gvHomeParts() {
  const n = gvDay(localISO()).length;
  const date = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  const btn = (ic, label, fn) => `<button class="gv-icon" onclick="${fn}" aria-label="${label}">${gvIcon(ic)}</button>`;
  const err = fn => { try { return fn(); } catch (e) { console.error(e); return ''; } };
  if (gvLook === 'iz') return [`
    <header class="gv-top"><div><small>${date}</small><h1>Bugün</h1></div>${btn('ara', 'Ara', 'openSearch()')}${gvMark('iz', 32)}</header>`, `
    ${err(gvFading)}${err(gvPlans)}${err(gvFlow)}${err(gvSummary)}${gvShort()}`];
  if (gvLook === 'sinaps') return [`
    <header class="gv-top">${gvMark('sinaps', 34)}<div><h1>Memento</h1><small>${date}</small></div>${btn('ara', 'Ara', 'openSearch()')}${btn('menu', 'Menü', 'openDrawer()')}</header>`, `
    ${err(gvSummary)}${err(gvFading)}${err(gvPlans)}${gvShort()}${err(gvFlow)}`];
  if (gvLook === 'serit') return [`
    <header class="gv-top">${gvMark('serit', 26)}<div><h1>Memento</h1></div>${btn('kisi', 'Menü', 'openDrawer()')}</header>
    <button class="gv-find" onclick="openSearch()">${gvIcon('ara', 19)}Hafızanda ara…</button>${gvQuick()}`, `
    ${err(gvSummary)}${err(gvFading)}${err(gvPlans)}${err(gvFlow)}`];
  return [`
    <header class="gv-top">${btn('menu', 'Menü', 'openDrawer()')}${gvMark('ufuk', 40)}${btn('ara', 'Ara', 'openSearch()')}</header>
    <div class="gv-hello"><h1>${gvHello()}</h1><small>${n ? `Bugün ${n} kayıt eklendi.` : 'Bugün henüz kayıt yok.'}</small></div>`, `
    ${gvShort()}${err(gvSummary)}${err(gvPlans)}${err(gvFading)}${err(gvFlow)}`];
}
/* Yazma kutusu ayrı durur: ana ekran tazelenirken yazılan metin ve klavye odağı kaybolmaz. */
function gvHome() {
  const head = document.getElementById('gvHead'), body = document.getElementById('gvBody');
  if (head && body) [head.innerHTML, body.innerHTML] = gvHomeParts();
}

/* ---------- Alt gezinme ---------- */
function gvNav() {
  let nav = document.getElementById('gvNav');
  if (!gvOn()) { nav?.remove(); return; }
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'gvNav';
    nav.setAttribute('aria-label', 'Ana gezinme');
    document.body.appendChild(nav);
  }
  const tab = (ic, name, fn, on) => `<button class="${on ? 'on' : ''}" onclick="${fn}"${on ? ' aria-current="page"' : ''}><span>${gvIcon(ic)}</span>${name}</button>`;
  const plus = `<button class="gv-plus" onclick="gvWrite()" aria-label="Yeni kayıt">${gvIcon('arti', 26)}</button>`;
  const home = screenIndex === 0;
  nav.innerHTML = {
    iz: [tab('akis', 'Akış', 'goToScreen(0)', home), tab('bag', 'Bağlar', 'gvLinks()'), plus, tab('ozet', 'Özet', 'openZ()'), tab('menu', 'Menü', 'openDrawer()', !home)],
    sinaps: [tab('ev', 'Giriş', 'goToScreen(0)', home), tab('bag', 'Bağlar', 'gvLinks()'), tab('ozet', 'Özet', 'openZ()'), tab('kalkan', 'Gizlilik', 'gvPrivacy()')],
    serit: [tab('ev', 'Akış', 'goToScreen(0)', home), tab('bag', 'Sinaps', 'gvLinks()'), plus, tab('zil', 'Hatırlatma', 'gvReminders()'), tab('kisi', 'Alanlar', 'openDrawer()', !home)],
    ufuk: [tab('ev', 'Ana Sayfa', 'goToScreen(0)', home), tab('katman', 'Bağlar', 'gvLinks()'), plus, tab('ozet', 'Özetler', 'openZ()'), tab('kisi', 'Profil', 'openDrawer()', !home)]
  }[gvLook].join('');
}
function gvWrite() {
  goToScreen(0);
  document.getElementById('captureSlide')?.scrollTo({ top: 0 });
  document.getElementById('captureInput')?.focus({ preventScroll: true });
}

/* ---------- Ortak pencere: bağlar, gizlilik ve kaynaklar ---------- */
function gvSheet(title, html) {
  let m = document.getElementById('gvSheet');
  if (!m) {
    m = document.createElement('div');
    m.className = 'modal-bg';
    m.id = 'gvSheet';
    m.onclick = e => { if (e.target === m) gvCloseSheet(); };
    document.body.appendChild(m);
  }
  m.innerHTML = `<div class="modal-card week-card"><div class="card-head"><span>${title}</span><button class="btn btn-xs" onclick="gvCloseSheet()" aria-label="Kapat">✕</button></div>${html}</div>`;
  m.classList.add('open');
}
function gvCloseSheet() { document.getElementById('gvSheet')?.classList.remove('open'); }
function gvOpenItem(id) { gvCloseSheet(); jumpToItem(id); }

/* Kelimeler arasındaki çağrışım bağları. Güç, bağın en yüksek değerine oranıdır; kullanılmadıkça düşer. */
const GV_LEVELS = [[0.4, 'Güçlü', 3, ''], [0.2, 'Orta', 2, ''], [0.1, 'Zayıf', 1.5, '5 4'], [0, 'Sönüyor', 1.5, '1 5']];
const gvStrength = w => GV_LEVELS.find(l => w / SYN.maxW >= l[0]);
/* Bağlar kelime köküyle tutulur; ekranda o kökün kayıtlarda en çok geçen hâli gösterilir. */
function gvWord(stem) {
  const counts = new Map();
  (getRelatedIndex().byStem.get(stem) || []).filter(i => !gvHidden(i)).forEach(i => `${i.title} ${i.note || ''}`.split(/[^A-Za-zÇĞİÖŞÜçğıöşü0-9]+/).forEach(w => {
    if (w && extractStems(w.toLocaleLowerCase('tr-TR'))[0] === stem) { const k = w.toLocaleLowerCase('tr-TR'); counts.set(k, (counts.get(k) || 0) + 1); }
  }));
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0]?.[0] || stem;
}
function gvGraph(links, pick) {
  const names = [...new Set(links.flatMap(l => [l.a, l.b]))];
  const W = 340, H = 250;
  const at = new Map(names.map((n, k) => [n, { x: W / 2 + 105 * Math.cos(k * 2.4), y: H / 2 + 80 * Math.sin(k * 2.4) }]));
  for (let step = 0; step < 160; step++) {
    names.forEach((a, i) => names.slice(i + 1).forEach(b => {
      const p = at.get(a), q = at.get(b), dx = q.x - p.x || 0.1, dy = (q.y - p.y) * 1.6 || 0.1, d = Math.hypot(dx, dy), f = Math.min(7, 1900 / (d * d));
      p.x -= dx / d * f; q.x += dx / d * f; p.y -= dy / d * f; q.y += dy / d * f;
    }));
    links.forEach(l => {
      const p = at.get(l.a), q = at.get(l.b), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, f = (d - 66) * 0.05;
      p.x += dx / d * f; q.x -= dx / d * f; p.y += dy / d * f; q.y -= dy / d * f;
    });
    at.forEach(p => { p.x = Math.max(40, Math.min(W - 38, p.x)); p.y = Math.max(14, Math.min(H - 32, p.y)); });
  }
  const n1 = v => v.toFixed(1);
  const tone = n => { const c = {}; (getRelatedIndex().byStem.get(n) || []).forEach(i => { const t = gvType(i); c[t] = (c[t] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || 'not'; };
  return `<svg class="gv-graph" viewBox="0 0 ${W} ${H}">
    ${links.map(l => { const p = at.get(l.a), q = at.get(l.b), s = gvStrength(l.w); return `<line x1="${n1(p.x)}" y1="${n1(p.y)}" x2="${n1(q.x)}" y2="${n1(q.y)}" stroke="${s[0] >= 0.2 ? 'var(--accent)' : 'var(--muted)'}" stroke-width="${s[2]}" stroke-dasharray="${s[3]}" stroke-linecap="round" opacity="${pick && l.a !== pick && l.b !== pick ? 0.25 : 0.85}"/>`; }).join('')}
    ${names.map((n, k) => { const p = at.get(n), deg = links.filter(l => l.a === n || l.b === n).length; return `<g role="button" tabindex="0" style="cursor:pointer;" onclick="gvLinks(${k})"><circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="16" fill="transparent"/><circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${Math.min(11, 5 + deg)}" class="t-${tone(n)}" fill="${n === pick ? 'var(--accent)' : gvLook === 'serit' ? 'var(--t)' : 'var(--surface-2)'}" stroke="${gvLook === 'serit' ? 'var(--gv-graph)' : 'var(--accent)'}" stroke-width="1.6"/><text x="${n1(p.x)}" y="${n1(p.y + 22)}" text-anchor="middle" font-size="11" fill="var(--text)" stroke="var(--gv-graph)" stroke-width="3" paint-order="stroke">${esc(gvWord(n).slice(0, 14))}</text></g>`; }).join('')}
  </svg>`;
}
function gvLinks(k = null) {
  const links = coocList(16);
  if (!links.length) return gvSheet('Bağ haritası', '<div class="empty-msg">Henüz bağ yok. Aynı kayıtta birkaç kez yan yana geçen kelimeler burada birbirine bağlanır.</div>');
  const names = [...new Set(links.flatMap(l => [l.a, l.b]))], pick = names[k] || null;
  const near = links.filter(l => !pick || l.a === pick || l.b === pick).slice(0, 8);
  const items = pick ? (getRelatedIndex().byStem.get(pick) || []).filter(i => !gvHidden(i)).slice(0, 8) : [];
  gvSheet('Bağ haritası', `
    <div class="gv-count"><b>${state.items.length.toLocaleString('tr-TR')}</b> düşünce · <b>${coocList(9999).length.toLocaleString('tr-TR')}</b> bağ</div>
    ${gvGraph(links, pick)}
    <div class="week-sec"><h4>${pick ? esc(gvWord(pick)) : 'Bağlar'}</h4>
      ${near.map(l => { const s = gvStrength(l.w); return `<div class="week-row"><svg width="34" height="12" aria-hidden="true"><path d="M2 6h30" stroke="${s[0] >= 0.2 ? 'var(--accent)' : 'var(--muted)'}" stroke-width="${s[2]}" stroke-dasharray="${s[3]}" stroke-linecap="round"/></svg><span class="t" style="flex:1;">${esc(gvWord(l.a))} ↔ ${esc(gvWord(l.b))}</span><span style="color:var(--muted);">${s[1]}</span></div>`; }).join('')}
    </div>
    ${items.length ? `<div class="week-sec"><h4>Geçtiği kayıtlar</h4>${items.map(i => `<div class="week-row" style="cursor:pointer;" onclick="gvOpenItem(${i.id})"><span class="t">${esc(i.title)}</span><span style="color:var(--muted);">${esc(String(i.createdAt).split(' ')[0])}</span></div>`).join('')}</div>` : ''}
    <div style="font-size:11.5px; color:var(--muted); margin-top:8px;">${pick ? 'Bir kayda dokununca açılır.' : 'Bir kelimeye dokununca geçtiği kayıtlar gelir.'} Kullanılmayan bağ zamanla söner.</div>`);
}

const GV_RULES = {
  S0: 'Her yerde görünür.', S1: 'Yedekte ve Obsidian kasasında yer alır.', S2: 'Beden kayıtlarının başlangıç seviyesi.',
  S3: 'Para, insanlar, evrak. Sesli özette başlığı okunmaz.', S4: 'Kasa ve takvim çıktısına girmez, ana ekranda başlığı gizlenir.'
};
function gvPrivacy() {
  const by = Object.fromEntries(LEVEL_KEYS.map(k => [k, state.items.filter(i => itemLevel(i) === k)]));
  const apps = new Map();
  const add = (x, ts) => { const a = gvApp(x); if (!a) return; const e = apps.get(a.id) || { ...a, n: 0, last: 0 }; e.n++; e.last = Math.max(e.last, ts); apps.set(a.id, e); };
  state.items.forEach(i => add(i, i.id));
  ['sleepLog', 'weightLog', 'workoutLog', 'bodyDaily'].forEach(k => state[k].forEach(x => { if (x.date) add(x, isoToDate(x.date).getTime()); }));
  const boxes = Object.entries(state.kutu?.uyg || {}).map(([app, u]) => ({ app, u, id: GV_ALIAS[app] || app }));
  boxes.forEach(b => { if (!apps.has(b.id)) apps.set(b.id, { ...gvApp({ mv: b.app + '/' }), name: b.u.ad, n: 0, last: b.u.at || 0 }); });
  const list = [...apps.values()].sort((a, b) => b.last - a.last);
  const allow = a => { const b = boxes.find(x => x.id === a.id); return b ? `<input type="checkbox" data-app="${esc(b.app)}" ${b.u.izin ? 'checked' : ''} onchange="setBoxApp(this.dataset.app, this.checked)" aria-label="${esc(a.name)} kayıt gönderebilsin" />` : ''; };
  gvSheet('Gizlilik ve kaynaklar', `
    <div class="week-sec"><h4>Seviyeler</h4>${LEVEL_KEYS.map(k => `<div class="gv-level l-${k}"><b>${k}</b><span class="t"><strong>${LEVELS[k]}</strong><small>${GV_RULES[k]}</small></span><span>${by[k].length}</span></div>`).join('')}
      <div style="font-size:11.5px; color:var(--muted); margin-top:6px;">Bir kaydın seviyesini, kaydın altındaki S etiketine dokunarak değiştirirsin.</div></div>
    <div class="week-sec"><h4>Kayıt gönderen uygulamalar</h4>${list.length ? list.map(a => `<div class="week-row"><span class="gv-src"><i style="background:${a.color}"></i>${esc(a.name)}</span><span style="color:var(--muted); display:flex; align-items:center; gap:10px;">${a.n} kayıt${a.last ? ` · son ${new Date(a.last).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}` : ''}${allow(a)}</span></div>`).join('') : '<div class="week-row" style="color:var(--muted);">Henüz başka uygulamadan kayıt gelmedi.</div>'}</div>`);
}

/* ---------- Hatırlatıcılar ve çöp kutusu ---------- */
function gvReminders() {
  const list = gvUpcoming(30);
  let last = '';
  gvSheet('Hatırlatıcılar', list.length ? list.map(x => {
    const head = x.label !== last ? `<h4 class="gv-h">${x.label}</h4>` : '';
    last = x.label;
    return `${head}<div class="week-row" style="cursor:pointer;" onclick="gvOpenItem(${x.i.id})"><span class="t">${esc(gvTitle(x.i))}</span><span style="color:var(--muted);">${x.w.time || 'gün içinde'}</span></div>`;
  }).join('') : '<div class="empty-msg">Önümüzdeki 30 günde tarihli bir kayıt yok. "Yarın 14:30 dişçi" gibi yazdıkların burada sıralanır.</div>');
}
function gvTrash() {
  const list = [...state.cop].sort((a, b) => b.silindi - a.silindi);
  gvSheet('Çöp kutusu', `
    ${list.map(i => `<div class="week-row"><span class="t">${esc(gvTitle(i))}<small style="display:block; color:var(--muted);">${esc(folderLabel(i.hub, i.folder))} · ${Math.max(1, 30 - Math.floor((Date.now() - i.silindi) / 864e5))} gün sonra tamamen silinir</small></span><button class="btn btn-xs" onclick="restoreItem(${i.id}); gvTrash();">Geri al</button></div>`).join('') || '<div class="empty-msg">Çöp kutusu boş.</div>'}
    ${list.length ? '<button class="btn" style="margin-top:12px;" onclick="emptyTrash()">Şimdi tamamen boşalt</button>' : ''}
    <div style="font-size:11.5px; color:var(--muted); margin-top:10px;">Sildiklerin 30 gün bu cihazda bekler, diğer cihazlara gitmez. Fotoğraflar silindiği an gider, geri gelmez.</div>`);
}
function emptyTrash() {
  if (!confirm('Çöp kutusundaki kayıtlar geri alınamayacak biçimde silinsin mi?')) return;
  state.cop = [];
  save();
  gvTrash();
}

/* ---------- Sesli özet ---------- */
/* S3 ve S4 kayıtların başlığı yüksek sesle okunmaz. */
function gvSpeech(iso = localISO()) {
  const z = zData(iso), say = [];
  say.push(z.added.length ? `Bugün ${z.added.length} kayıt ekledin.` : 'Bugün kayıt eklemedin.');
  if (z.done.length) say.push(`${z.done.length} işi bitirdin.`);
  if (z.expense) say.push(`${fmtAmount(Math.abs(z.expense))} lira harcadın.`);
  if (z.income) say.push(`${fmtAmount(z.income)} lira geldi.`);
  if (z.sleep) { const m = z.sleep.asleepMin ?? sleepMinutes(z.sleep); say.push(`Dün gece ${Math.floor(m / 60)} saat ${m % 60} dakika uyudun.`); }
  if (z.workout.length) say.push(`Sporda ${z.workout.length} hareket yaptın.`);
  if (z.focus) say.push(`${z.focus} dakika odaklandın.`);
  const open = z.tomorrow.filter(x => !['S3', 'S4'].includes(itemLevel(x.i)));
  if (z.tomorrow.length) say.push(open.length ? `Yarın için: ${open.slice(0, 5).map(x => `${x.w.time ? `saat ${x.w.time}, ` : ''}${x.i.title}`).join('; ')}.` : `Yarın için ${z.tomorrow.length} kaydın var.`);
  return say.join(' ');
}
function gvListen() {
  const s = window.speechSynthesis;
  if (!s) return showError('Bu tarayıcı sesli okumayı desteklemiyor.');
  if (s.speaking) { s.cancel(); return; }
  const go = () => {
    /* Yalnız cihazdaki sesler: çevrimiçi sesler metni tarayıcının sunucusuna gönderir. */
    const voice = s.getVoices().find(v => /^tr/i.test(v.lang) && v.localService);
    if (!voice) return showError('Cihazda Türkçe ses yok. Telefonun ayarlarında "Metin okuma" bölümünden Türkçe sesi indirebilirsin.');
    const u = new SpeechSynthesisUtterance(gvSpeech());
    u.voice = voice;
    u.lang = voice.lang;
    s.speak(u);
    showInfo('Günün özeti okunuyor.', 'Durdur', () => s.cancel());
  };
  if (s.getVoices().length) return go();
  let ran = false;
  const once = () => { if (!ran) { ran = true; go(); } };
  s.addEventListener('voiceschanged', once, { once: true });
  setTimeout(once, 1500);
}

/* ---------- Haftalık türler grafiği ---------- */
function gvWeekChart() {
  const days = Array.from({ length: 7 }, (_, k) => plusDays(new Date(), k - 6));
  const data = days.map(d => { const c = {}; gvDay(localISO(d)).forEach(i => { const t = gvType(i); c[t] = (c[t] || 0) + 1; }); return c; });
  const max = Math.max(4, ...data.map(c => Object.values(c).reduce((a, b) => a + b, 0)));
  const types = Object.keys(GV_TYPES);
  return `<div class="gv-week"><div class="gv-week-b">${data.map((c, k) => `<div><div class="gv-stack">${types.filter(t => c[t]).map(t => `<i class="t-${t}" style="height:${(c[t] / max * 100).toFixed(1)}%" title="${GV_TYPES[t]}: ${c[t]}"></i>`).join('')}</div>${DAY_SHORT[days[k].getDay()]}</div>`).join('')}</div>
    <div class="gv-week-l">${types.map(t => `<span class="t-${t}"><i></i>${GV_TYPES[t]}</span>`).join('')}</div></div>`;
}

/* ---------- Menüdeki görünüm bölümü ---------- */
function gvPicker() {
  let box = document.getElementById('gvPicker');
  if (!box) {
    const font = document.getElementById('fontPicker'), before = font?.previousElementSibling;
    if (!before) return;
    box = document.createElement('div');
    box.id = 'gvPicker';
    before.parentNode.insertBefore(box, before);
    const search = [...document.querySelectorAll('#drawerPanel .drawer-item')].find(b => /openWeekly/.test(b.getAttribute('onclick') || ''));
    search?.insertAdjacentHTML('afterend', `
      <button class="drawer-item" onclick="closeDrawer(); gvListen();">Günün Özetini Dinle</button>
      <button class="drawer-item" onclick="closeDrawer(); gvLinks();">Bağ Haritası</button>
      <button class="drawer-item" onclick="closeDrawer(); gvPrivacy();">Gizlilik ve Kaynaklar</button>
      <button class="drawer-item" onclick="closeDrawer(); gvReminders();">Hatırlatıcılar</button>
      <button class="drawer-item" onclick="closeDrawer(); gvTrash();">Çöp Kutusu</button>`);
  }
  box.innerHTML = `
    <div class="drawer-section-lbl">Görünüm</div>
    <div class="gv-looks">${GV_LOOKS.map(l => `
      <button class="${l.id === gvLook ? 'on' : ''}" aria-pressed="${l.id === gvLook}" style="background:${l.bg[l.mode]}; color:${l.mode === 'gunduz' ? '#211b35' : '#f1ecf6'};" onclick="gvSet('${l.id}', gvMode)">
        <span class="gv-looks-m">${gvMark(l.id, 26)}</span><b>${l.name}</b><small>${l.desc}</small><span class="gv-looks-d">${l.dots.map(c => `<i style="background:${c}"></i>`).join('')}</span>
      </button>`).join('')}</div>
    ${gvOn() ? `<div class="font-pills">${GV_MODES.map(([id, name]) => `<button class="font-chip ${gvModeOf() === id ? 'active' : ''}" onclick="gvSet(gvLook, '${id}')">${name}</button>`).join('')}</div>` : ''}`;
}

/* ---------- Uygulamaya bağlanma ----------
   index.html'deki işlevler sarılır; Orijinal seçiliyken her biri eskisi gibi çalışır. */
{
  const wrap = (name, make) => { window[name] = make(window[name]); };
  wrap('renderCaptureSlideHTML', old => () => {
    if (!gvOn()) return old();
    const [head, body] = gvHomeParts();
    return `<section id="captureSlide" class="page-slide gv-home"><div class="gv-page"><div id="gvHead">${head}</div><div class="gv-write-row">${gvCapture()}</div><div id="gvBody">${body}</div></div></section>`;
  });
  wrap('renderAll', old => () => {
    if (!gvOn()) return old();
    const slide = document.getElementById('captureSlide'), top = slide ? slide.scrollTop : 0;
    const el = document.getElementById('captureInput');
    if (el && el.value.trim()) { committedPrefix = (committedPrefix + el.value).trim() + ' '; el.value = ''; }
    old();
    const now = document.getElementById('captureSlide');
    if (now) now.scrollTop = top;
    gvNav();
    updateCaptureUI();
  });
  wrap('goToScreen', old => (idx, animated = true) => {
    old(idx, animated);
    if (gvOn()) { if (screenIndex === 0) gvHome(); gvNav(); }
  });
  /* Bu görünümlerde yazılan kelimeler buharlaşmaz, kutuda kalır. */
  wrap('onCaptureInput', old => e => {
    if (!gvOn()) return old(e);
    const val = e.target.value.replace(/\n/g, ' ');
    if (val !== e.target.value) e.target.value = val;
    updateCaptureUI();
    livePredict();
  });
  wrap('updateCaptureUI', old => () => {
    old();
    if (!gvOn()) return;
    const said = document.getElementById('gvSaid'), el = document.getElementById('captureInput');
    if (said) said.textContent = committedPrefix.trim();
    if (el) { el.style.height = 'auto'; el.style.height = `${Math.min(el.scrollHeight, 132)}px`; }
    document.getElementById('gvCapture')?.classList.toggle('full', !!(committedPrefix + (el ? el.value : '')).trim());
  });
  const tabs = on => gvOn() ? `<div class="gv-seg"><button class="${on === 'gun' ? 'on' : ''}" onclick="closeWeekly(); openZ();">Gün</button><button class="${on === 'hafta' ? 'on' : ''}" onclick="closeZ(); openWeekly();">Hafta</button><button class="gv-listen" onclick="gvListen()" aria-label="Günün özetini dinle">${gvIcon('ses', 20)}</button></div>` : '';
  const under = (id, html) => document.querySelector(`#${id} .card-head`)?.insertAdjacentHTML('afterend', html);
  wrap('renderZ', old => () => { old(); if (gvOn()) under('zBody', tabs('gun')); });
  wrap('renderWeekly', old => () => { old(); if (gvOn()) under('weekBody', tabs('hafta') + gvWeekChart()); });
  wrap('openDrawer', old => () => { gvPicker(); old(); });

  /* Klavye açıkken alt gezinme yazılan yeri kapatmasın. */
  const typing = () => document.documentElement.classList.toggle('gv-typing', /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || ''));
  document.addEventListener('focusin', typing);
  // Kaydet ya da mikrofona dokununca yazı alanı odağı bırakmasın: klavye kapanıp düğme parmağın altından kaymasın
  document.addEventListener('mousedown', e => { if (e.target.closest?.('.gv-write-row button')) e.preventDefault(); });
  document.addEventListener('focusout', () => setTimeout(typing, 80));
  gvDark.addEventListener('change', () => { gvApply(); });
  window.addEventListener('storage', e => { if (e.key === GV_KEY) { gvRead(); gvApply(); gvNav(); renderAll(); } });

  gvRead();
  gvApply();
  if (gvOn()) { renderAll(); showDraft(); }
}
