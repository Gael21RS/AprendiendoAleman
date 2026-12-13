'use strict';
/* German Master · núcleo: utilidades, estado, almacenamiento, datos, audio, dictado, tutor, repaso espaciado y navegación */
(() => {
const GM = window.GM = { acts: {}, viewActs: {}, cap: { audio: 'none', mic: false, tutor: false, db: false, downloads: null } };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = n => String(n).padStart(2, '0');
const fmtDate = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => fmtDate(new Date());
const addDays = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); return fmtDate(new Date(y, m - 1, d + n)); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
  .replace(/[.,!?;:¡¿"„“”‚‘’'«»()…–—]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
const normEs = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
Object.assign(GM, { $, $$, esc, today, addDays, clamp, shuffle, norm, normEs, pct });

/* ---------- iconos ---------- */
const P = {
  inicio: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z"/>',
  curso: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  repaso: '<path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/>',
  practica: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  casos: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  pronunciacion: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  tutor: '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
  diccionario: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5.5 5.5"/>',
  examenes: '<path d="M9 3h6v3H9z"/><path d="M7 4.5H5.5A1.5 1.5 0 0 0 4 6v14.5A1.5 1.5 0 0 0 5.5 22h13a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H17"/><path d="m8.5 13.5 2.5 2.5 4.5-5"/>',
  progreso: '<path d="M4 20V11M10 20V5M16 20v-7M2 20h20"/>',
  ajustes: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  mas: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  play: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  lesen: '<path d="M3 5.5C5.5 4.5 8.5 4.6 12 6.5c3.5-1.9 6.5-2 9-1V19c-2.5-1-5.5-.9-9 1-3.5-1.9-6.5-2-9-1z"/><path d="M12 6.5V20"/>',
  hoeren: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
  schreiben: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
  sprechen: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8.5 10h.01M12 10h.01M15.5 10h.01"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  juegos: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 11v3M5.5 12.5h3M15.5 11.5h.01M17.5 13.5h.01"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  flame: '<path d="M12 22c4 0 7-2.8 7-7 0-3.4-2.2-5.6-4-7.5-.4 2-1.6 3.4-3 3.9.4-3-1-6.4-3.6-8.4C8.6 6.7 5 9.4 5 15c0 4.2 3 7 7 7z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  cards: '<rect x="3" y="5" width="11" height="15" rx="2"/><path d="m10 4.5 7.8-1.5a2 2 0 0 1 2.3 1.6l2 10.8a2 2 0 0 1-1.6 2.3L15 18.7"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  verbos: '<path d="M4 6h9M4 12h6M4 18h9"/><path d="m15 9 5 3-5 3z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  gramatica: '<path d="M4 19 8.5 6h1L14 19M5.6 14.5h6.8"/><path d="M15.5 11.5c.6-.7 1.5-1 2.5-1 1.6 0 2.5.9 2.5 2.4V19M20.5 15.2c-3.6 0-5.4.6-5.4 2.1 0 1 .8 1.7 2 1.7 1.8 0 3.4-1.3 3.4-3.8"/>',
  practicar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  words: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V7M12 17v3.5M3.5 12H7M17 12h3.5"/><circle cx="12" cy="12" r="2"/>'
};
P.vocabulario = P.cards; P.escuchar = P.hoeren; P.configuracion = P.ajustes;
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
GM.icon = icon;
GM.aud = (t, label = 'Escuchar', slow = false) => `<button class="aud" data-act="say" data-t="${esc(t)}"${slow ? ' data-slow="1"' : ''} aria-label="${esc(label)}" title="${esc(label)}">${icon('play')}</button>`;

/* ---------- estado ---------- */
const LS = 'gm-state-v1';
const DEF = () => ({ v: 1, updated: 0, srsUpdated: 0, lessons: {}, ex: {}, tags: {}, skills: { lesen: { ok: 0, bad: 0 }, hoeren: { ok: 0, bad: 0 }, schreiben: { ok: 0, bad: 0 }, sprechen: { ok: 0, bad: 0, self: 0 } }, srs: {}, srsNew: { date: '', n: 0 }, exams: {}, days: {}, time: {}, log: [], xp: 0, xpDays: {}, ach: {}, games: {}, stats: { combo: 0, reviews: 0, artOk: 0, speak: 0, goalDays: 0, dlg: 0 }, settings: { rate: 1, engine: 'auto', voiceURI: '', newPerDay: 15, theme: 'auto', accent: 'liquid', cv: 0, name: '', goal: 50, sfx: true, gscope: 'mine' } });
function merge(base, src) {
  if (!src || typeof src !== 'object') return base;
  for (const k of Object.keys(base)) {
    if (src[k] === undefined) continue;
    if (k === 'skills') { for (const s of Object.keys(base.skills)) Object.assign(base.skills[s], src.skills?.[s] || {}); }
    else if (k === 'settings') Object.assign(base.settings, src.settings || {});
    else base[k] = src[k];
  }
  return base;
}
function loadLocal() { try { const raw = localStorage.getItem(LS); if (raw) return merge(DEF(), JSON.parse(raw)); } catch (e) { } return DEF(); }
function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(GM.S)); GM.localOk = true; } catch (e) { GM.localOk = false; } }
GM.S = loadLocal();
GM.DEF = DEF; GM.merge = merge;

/* Sincronización con la base de datos de Claude: dos documentos privados por usuario
   ("progress" y "srs"). Nunca se escribe antes de que la lectura inicial haya respondido. */
const sync = GM.sync = { status: 'local', ready: false, refs: null, writing: {}, again: {}, sent: {}, timer: null };
const parts = () => { const S = GM.S; const { srs, srsUpdated, ...rest } = S; return { progress: JSON.stringify(rest), srs: JSON.stringify({ srs, srsUpdated }) }; };
GM.save = (what = 'progress') => {
  const now = Date.now();
  if (what === 'srs' || what === 'both') GM.S.srsUpdated = now;
  if (what !== 'srs') GM.S.updated = now;
  saveLocal(); clearTimeout(sync.timer); sync.timer = setTimeout(pushAll, 1500);
};
function pushAll() { if (!sync.ready || !sync.refs) return; const p = parts(); for (const k of ['progress', 'srs']) if (p[k] !== sync.sent[k]) push(k, p[k]); }
async function push(k, json) {
  if (sync.writing[k]) { sync.again[k] = true; return; }
  sync.writing[k] = true;
  try { await sync.refs[k].set({ json, updated: k === 'srs' ? GM.S.srsUpdated : GM.S.updated }); sync.sent[k] = json; sync.status = 'db'; }
  catch (e) { sync.status = 'db-error'; }
  sync.writing[k] = false; GM.syncBadge();
  if (sync.again[k]) { sync.again[k] = false; const p = parts(); if (p[k] !== sync.sent[k]) push(k, p[k]); }
}
GM.replaceState = obj => { GM.S = merge(DEF(), obj); GM.save('both'); };
GM.syncBadge = () => {
  const el = $('#sync'); if (!el) return;
  el.textContent = sync.status === 'db' ? 'Progreso guardado en tu cuenta de Claude.' : sync.status === 'db-error' ? 'No se pudo sincronizar; el progreso sigue guardado en este navegador.' : sync.status === 'loading' ? 'Sincronizando progreso…' : (GM.localOk === false ? 'Este navegador no permite guardar: exporta tu progreso en Ajustes.' : 'Progreso guardado en este navegador.');
};

/* ---------- capacidades de la plataforma ---------- */
const cl = () => (window.claude && typeof window.claude.use === 'function') ? window.claude : null;
Object.defineProperty(GM, 'inClaude', { get: () => !!cl() });
async function use(name) { const c = cl(); if (!c) return null; try { return await c.use(name); } catch (e) { return null; } }

async function initDb() {
  const [db, user] = await Promise.all([use('db'), use('user')]);
  if (!db || !user) return;
  let id = null; try { id = await user.id(); } catch (e) { }
  if (!id) return;
  const col = db.collection('data/users/' + id);
  sync.refs = { progress: col.doc('progress'), srs: col.doc('srs') };
  sync.status = 'loading'; GM.syncBadge(); GM.cap.db = true;
  let timer;
  try {
    const snaps = await Promise.race([Promise.all([sync.refs.progress.get(), sync.refs.srs.get()]), new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('timeout')), 10000); })]);
    clearTimeout(timer);
    let certain = true, changed = false;
    const read = snap => { if (!snap || !snap.exists) { if (!snap || !snap.metadata || snap.metadata.fromCache !== false) certain = false; return null; } try { const d = snap.data(); return d && d.json ? JSON.parse(d.json) : null; } catch (e) { return null; } };
    const rp = read(snaps[0]), rs = read(snaps[1]);
    if (rp && (rp.updated || 0) > (GM.S.updated || 0)) { const keep = { srs: GM.S.srs, srsUpdated: GM.S.srsUpdated }; GM.S = merge(DEF(), Object.assign({}, rp, keep)); changed = true; }
    if (rs && (rs.srsUpdated || 0) > (GM.S.srsUpdated || 0)) { GM.S.srs = rs.srs || {}; GM.S.srsUpdated = rs.srsUpdated; changed = true; }
    if (rp) sync.sent.progress = JSON.stringify(rp);
    if (rs) sync.sent.srs = JSON.stringify(rs);
    if (changed) { saveLocal(); GM.rerender && GM.rerender(); }
    sync.ready = certain;
    sync.status = sync.ready ? 'db' : 'db-error';
    if (sync.ready) pushAll();
  } catch (e) { clearTimeout(timer); sync.status = 'db-error'; }
  GM.syncBadge();
}

/* ---------- audio ---------- */
const audio = GM.audio = {
  tts: null, denied: false, platformBtn: false, soundOn: true, voices: [], voice: null, playingBtn: null,
  /* Si el lector rechazó la lectura en voz alta de Claude (not_granted), no se usa otra voz en su lugar. */
  mode() { if (this.denied) return 'none'; const pref = GM.S.settings.engine; if (pref === 'browser' && this.voices.length) return 'browser'; if (this.tts) return 'claude'; if (this.voices.length) return 'browser'; return 'none'; },
  refresh() { const m = this.mode(); GM.cap.audio = m; document.body.classList.toggle('has-audio', m !== 'none'); },
  pickVoices() {
    if (!('speechSynthesis' in window)) return;
    let vs = []; try { vs = speechSynthesis.getVoices().filter(v => /^de([-_]|$)/i.test(v.lang)); } catch (e) { }
    this.voices = vs;
    this.voice = vs.find(v => v.voiceURI === GM.S.settings.voiceURI) || vs.find(v => /de[-_]DE/i.test(v.lang) && /google|anna|helena|katja|hedda|petra|markus/i.test(v.name)) || vs.find(v => /de[-_]DE/i.test(v.lang)) || vs[0] || null;
    this.refresh();
  },
  async init() {
    if ('speechSynthesis' in window) { this.pickVoices(); try { speechSynthesis.addEventListener('voiceschanged', () => this.pickVoices()); } catch (e) { } }
    const t = await use('tts');
    if (t) {
      let langs; try { langs = t.languages ? await t.languages().catch(() => undefined) : undefined; } catch (e) { langs = undefined; }
      if (!langs || langs.some(l => /^de/i.test(l))) {
        this.tts = t;
        try { t.onState(({ state, reason }) => { if (state === 'idle') { this.clearBtn(); if (reason === 'not_granted') this.deny(); } }); } catch (e) { }
        try { if (t.onSound) t.onSound(({ drawn, on }) => { this.platformBtn = !!drawn; this.soundOn = !!on; }); } catch (e) { }
        try { const slot = $('#soundslot'); if (t.soundButton) t.soundButton(slot).then(drawn => { if (drawn) { this.platformBtn = true; slot.style.pointerEvents = 'auto'; } }).catch(() => { }); } catch (e) { }
      }
    }
    this.refresh(); GM.onCap && GM.onCap();
  },
  deny() { this.denied = true; this.tts = null; this.refresh(); GM.onCap && GM.onCap(); },
  clearBtn() { if (this.playingBtn) { this.playingBtn.classList.remove('playing'); this.playingBtn = null; } },
  rate(slow) { const r = clamp(+GM.S.settings.rate || 1, 0.7, 1.3); return slow ? Math.max(0.7, r * 0.75) : r; },
  async speak(text, { slow = false, lines = null } = {}) {
    const m = this.mode();
    if (m === 'claude') {
      try {
        if (lines) await this.tts.speak(lines.map((l, i) => ({ text: l.text, voice: l.voice, language: 'de', id: 'l' + i })), { language: 'de', rate: this.rate(slow) });
        else await this.tts.speak(String(text).slice(0, 1900), { language: 'de', rate: this.rate(slow) });
      } catch (e) {
        const c = e && e.code;
        if (c === 'not_granted') { this.deny(); GM.toast('La lectura en voz alta está desactivada para esta app (menú Permisos del artefacto).'); }
        else if (c === 'unavailable') { this.tts = null; this.refresh(); GM.onCap && GM.onCap(); GM.toast('La voz de Claude no está disponible ahora.'); }
        else if (c === 'no_gesture') GM.toast('Toca el botón de nuevo para escuchar.');
        else if (c === 'rate_limited') GM.toast('Demasiadas lecturas seguidas. Espera un momento.');
        else if (c === 'busy') GM.toast('El micrófono está en uso. Inténtalo al terminar.');
        else if (c === 'stopped' && this.platformBtn && !this.soundOn && e.reason !== 'replaced') GM.toast('Activa el sonido con el botón del altavoz, arriba a la derecha.');
      }
      return;
    }
    if (m === 'browser') {
      const seq = lines ? lines.map(l => l.text) : [String(text)];
      try { speechSynthesis.cancel(); } catch (e) { }
      await new Promise(res => {
        let i = 0;
        const next = () => {
          if (i >= seq.length) return res();
          const u = new SpeechSynthesisUtterance(seq[i++]);
          u.lang = (this.voice && this.voice.lang) || 'de-DE'; if (this.voice) u.voice = this.voice;
          u.rate = this.rate(slow); u.onend = next; u.onerror = () => res();
          try { speechSynthesis.speak(u); } catch (e) { res(); }
        };
        next();
      });
    }
  },
  stop() {
    if (this.tts) { try { const r = this.tts.stop(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
    if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (e) { } }
    this.clearBtn();
  },
  async toggle(btn, text, opts) {
    if (btn && btn.classList.contains('playing')) { this.stop(); return; }
    this.stop();
    if (btn) { btn.classList.add('playing'); this.playingBtn = btn; }
    await this.speak(text, opts);
    if (btn && this.playingBtn === btn) this.clearBtn();
  }
};
GM.acts.say = b => audio.toggle(b, b.dataset.t, { slow: b.dataset.slow === '1' });

/* ---------- dictado ---------- */
/* Adaptador de la Web Speech API con la misma forma que el dictado de Claude. */
function webDictation() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const subs = { final: new Set(), partial: new Set(), state: new Set() };
  const on = k => fn => { subs[k].add(fn); return () => subs[k].delete(fn); };
  const emit = (k, v) => subs[k].forEach(fn => { try { fn(v); } catch (e) { } });
  const ERR = { 'not-allowed': 'not_granted', 'service-not-allowed': 'not_granted', 'language-not-supported': 'unavailable', 'audio-capture': 'unavailable', 'no-speech': 'completed', 'aborted': 'stopped', 'network': 'upstream_error' };
  let rec = null;
  return {
    onFinal: on('final'), onPartial: on('partial'), onState: on('state'),
    start({ language } = {}) {
      return new Promise((resolve, reject) => {
        let r; try { r = new SR(); } catch (e) { reject({ code: 'unavailable' }); return; }
        rec = r; let reason = null;
        r.lang = language === 'de' ? 'de-DE' : (language || 'de-DE');
        r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
        r.onstart = () => { emit('state', { state: 'listening' }); resolve(); };
        r.onresult = ev => {
          let part = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const t = ev.results[i][0].transcript;
            if (ev.results[i].isFinal) emit('final', { text: t }); else part += t;
          }
          if (part) emit('partial', { text: part });
        };
        r.onerror = ev => { reason = ERR[ev.error] || 'upstream_error'; };
        r.onend = () => { if (rec === r) rec = null; emit('state', { state: 'idle', reason: reason || 'completed' }); };
        emit('state', { state: 'starting' });
        try { r.start(); } catch (e) { reject({ code: 'busy' }); }
      });
    },
    stop() { try { rec && rec.stop(); } catch (e) { } return Promise.resolve(); }
  };
}
const mic = GM.mic = {
  d: null, deOk: true,
  src: null,
  async init() {
    let d = await use('dictation'), src = d ? 'claude' : null;
    /* Fuera de Claude (versión instalable): reconocimiento de voz del propio navegador, si existe. */
    if (!d && !cl()) { d = webDictation(); if (d) src = 'browser'; }
    if (d) { this.d = d; this.src = src; GM.cap.mic = true; document.body.classList.add('has-mic'); GM.onCap && GM.onCap(); }
  },
  disable(msg) { this.d = null; GM.cap.mic = false; document.body.classList.remove('has-mic'); if (msg) GM.toast(msg); GM.onCap && GM.onCap(); },
  /* Debe llamarse directamente desde el clic, sin await previo. */
  start(onText, onEnd) {
    const d = this.d; if (!d) return null;
    let fin = '', part = '', active = false, ended = false;
    const OKEND = ['stopped', 'viewer_stopped', 'hidden', 'time_limit', 'dismissed', 'completed'];
    const end = (reason) => {
      if (ended) return; ended = true; cleanup();
      if (reason === 'not_granted') this.disable('No diste permiso al micrófono: los ejercicios orales usarán autoevaluación.');
      else if (reason === 'unavailable') this.disable('El dictado en alemán no está disponible aquí: los ejercicios orales usarán autoevaluación.');
      else if (reason === 'rate_limited') GM.toast('El dictado está ocupado. Inténtalo en unos segundos.');
      else if (reason && !OKEND.includes(reason)) GM.toast('No se pudo usar el micrófono. Inténtalo de nuevo.');
      onEnd(fin.trim(), reason);
    };
    const u1 = d.onFinal(({ text }) => { fin += text; part = ''; onText(fin.trim(), false); });
    const u2 = d.onPartial(({ text }) => { part = text; onText((fin + ' ' + part).trim(), true); });
    const u3 = d.onState(({ state, reason }) => { if (state === 'starting' || state === 'listening') active = true; else if (state === 'idle' && active) end(reason || 'stopped'); });
    const cleanup = () => { u1(); u2(); u3(); };
    d.start({ language: 'de' }).catch(e => end((e && e.code) || 'upstream_error'));
    return { stop: () => d.stop().catch(() => { }) };
  }
};

/* comparar pronunciación reconocida con la frase objetivo */
const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
function numDe(n) {
  if (n < 20) return ONES[n];
  if (n < 100) { const u = n % 10, t = Math.floor(n / 10); return u ? (u === 1 ? 'ein' : ONES[u]) + 'und' + TENS[t] : TENS[t]; }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return (h === 1 ? 'ein' : ONES[h]) + 'hundert' + (r ? numDe(r) : ''); }
  if (n < 10000) { const th = Math.floor(n / 1000), r = n % 1000; return (th === 1 ? 'ein' : ONES[th]) + 'tausend' + (r ? numDe(r) : ''); }
  return String(n);
}
GM.numDe = numDe;
const tok = s => norm(s).split(' ').filter(Boolean);
GM.compareSpeech = (target, heard) => {
  const tw = String(target).split(/\s+/).map(w => ({ w, n: norm(w).replace(/ /g, '') })).filter(x => x.n);
  const tset = new Set(tw.map(x => x.n));
  let h = [];
  for (const raw of tok(heard)) {
    if (/^\d+$/.test(raw)) {
      const digit = raw.split('').map(c => norm(ONES[+c]));
      const whole = raw.length <= 4 && raw[0] !== '0' ? [norm(numDe(+raw))] : null;
      const sd = digit.filter(x => tset.has(x)).length, sw = whole ? whole.filter(x => tset.has(x)).length : -1;
      h.push(...(whole && sw >= sd ? whole : digit));
    } else h.push(raw);
  }
  const n = tw.length, m = h.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = tw[i].n === h[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ok = new Array(n).fill(false); let i = 0, j = 0;
  while (i < n && j < m) { if (tw[i].n === h[j]) { ok[i] = true; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return { score: n ? dp[0][0] / n : 0, html: tw.map((x, k) => `<span class="${ok[k] ? 'hit' : 'miss'}">${esc(x.w)}</span>`).join(' ') };
};

/* ---------- tutor (Claude) ---------- */
const tutor = GM.tutor = {
  s: null,
  async init() { const s = await use('sample'); if (s) { this.s = s; GM.cap.tutor = true; document.body.classList.add('has-tutor'); GM.onCap && GM.onCap(); } },
  off(msg) { this.s = null; GM.cap.tutor = false; document.body.classList.remove('has-tutor'); if (msg) GM.toast(msg); GM.onCap && GM.onCap(); },
  errMsg(e) {
    const c = e && e.code;
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(c)) { this.off(); return 'El tutor no está disponible: no se concedió el permiso para usar Claude en esta app.'; }
    if (c === 'rate_limited') return e.reason === 'usage_limit' ? 'Alcanzaste tu límite de uso de Claude. Inténtalo más tarde.' : 'Demasiadas consultas seguidas. Espera un momento e inténtalo de nuevo.';
    if (c === 'session_expired') return 'Tu sesión expiró. Vuelve a iniciar sesión en Claude.';
    if (c === 'refused') return 'El tutor no pudo responder a esta consulta. Prueba a formularla de otra manera.';
    if (c === 'invalid_json') return 'No se pudo leer la respuesta del tutor. Inténtalo de nuevo.';
    if (c === 'empty_completion') return 'El tutor no devolvió respuesta. Prueba a preguntar de otra manera.';
    if (c === 'prompt_too_large') return 'El texto es demasiado largo. Envía una parte más corta.';
    if (c === 'cancelled') return '';
    return 'No se pudo conectar con el tutor. Inténtalo de nuevo.';
  },
  profile() {
    const S = GM.S, done = Object.entries(S.lessons).filter(([, v]) => v.done).map(([k]) => GM.L[k] ? GM.L[k].label : k);
    const weak = GM.weakTags(3).map(t => GM.C.tags[t.tag]);
    return `Lecciones completadas: ${done.length ? done.join(', ') : 'ninguna todavía'}. Temas con más errores: ${weak.length ? weak.join(', ') : 'sin datos aún'}.`;
  },
  rules() {
    return 'Eres el tutor de alemán de la app «German Master», para hispanohablantes que estudian los niveles A1 y A2 del MCER.\n' +
      'Reglas:\n- Responde siempre en español claro y amable. Usa alemán en los ejemplos y tradúcelos siempre al español.\n' +
      '- Limítate a contenidos de A1 y A2. Si preguntan por temas de B1 o superiores (por ejemplo Genitiv, voz pasiva, Konjunktiv II completo, oraciones de relativo, Plusquamperfekt), di brevemente que queda fuera del alcance de A1–A2 y ofrece una alternativa sencilla de su nivel.\n' +
      '- Sé exacto. Si no estás seguro de algo, dilo. No inventes reglas ni excepciones.\n' +
      '- Al corregir, da la forma correcta, explica el porqué en una o dos frases y añade un ejemplo nuevo.\n' +
      '- Si escribes una pronunciación aproximada con letras del español, indica que es orientativa.\n' +
      '- Sé breve: máximo 170 palabras salvo que te pidan más. Usa listas cortas solo cuando ayuden. No uses tablas.\n' +
      'Contexto del estudiante: ' + this.profile();
  },
  async ask(input, opts = {}) { if (!this.s) throw { code: 'not_granted' }; return this.s(input, opts); },
  async json(input, opts = {}) { if (!this.s) throw { code: 'not_granted' }; return this.s.json(input, opts); }
};
/* Markdown mínimo y seguro para las respuestas del tutor */
GM.md = text => {
  const lines = esc(text).split('\n'); let out = '', inList = false;
  for (const raw of lines) {
    let l = raw.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,;:!?]|$)/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<b>$1</b>');
    const m = l.match(/^\s*(?:[-•*]|\d+\.)\s+(.*)$/);
    if (m) { if (!inList) { out += '<ul>'; inList = true; } out += '<li>' + m[1] + '</li>'; continue; }
    if (inList) { out += '</ul>'; inList = false; }
    const h = l.match(/^#{1,4}\s+(.*)$/);
    out += h ? '<p><b>' + h[1] + '</b></p>' : (l.trim() ? '<p>' + l + '</p>' : '');
  }
  if (inList) out += '</ul>';
  return out;
};

/* ---------- descargas ---------- */
async function initDownloads() { const d = await use('downloads'); GM.cap.downloads = d || null; GM.onCap && GM.onCap(); }

/* ---------- datos ---------- */
async function fetchJSON(name, onBytes) {
  const r = await fetch('data/' + name + '.json');
  if (!r.ok) throw new Error(name + ': ' + r.status);
  if (!r.body || !r.body.getReader) { const j = await r.json(); return j; }
  const reader = r.body.getReader(); const chunks = []; let n = 0;
  for (; ;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); n += value.length; onBytes(value.length); }
  const all = new Uint8Array(n); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
  return JSON.parse(new TextDecoder().decode(all));
}
GM.TAG_LESSON = { aussprache: 'a1-00', 'sein-haben': 'a1-01', konj: 'a1-02', vokalwechsel: 'a1-08', wortstellung: 'a1-02', fragen: 'a1-01', artikel: 'a1-04', plural: 'a1-04', negation: 'a1-04', possessiv: 'a1-05', nom: 'a1-04', akk: 'a1-06', dat: 'a2-01', kasus: 'a2-01', praep: 'a2-02', wechsel: 'a2-03', modal: 'a1-08', trennbar: 'a1-07', zahlen: 'a1-03', zeit: 'a1-07', datum: 'a1-12', imperativ: 'a1-10', perfekt: 'a2-04', partizip: 'a2-04', praeteritum: 'a2-06', reflexiv: 'a2-07', nebensatz: 'a2-08', konnektor: 'a1-11', 'zu-inf': 'a2-11', komparativ: 'a2-09', adjektiv: 'a2-10', pronomen: 'a2-01', wortschatz: '' };
async function loadData() {
  let got = 0; const est = 470000;
  const prog = n => { got += n; const b = $('#bootbar'); if (b) b.style.width = Math.min(96, 4 + 92 * got / est) + '%'; const m = $('#bootmsg'); if (m) m.textContent = 'Cargando el curso… ' + Math.round(got / 1024) + ' KB'; };
  const [C, V, D, P2] = await Promise.all(['course', 'verbs', 'dict', 'practice'].map(f => fetchJSON(f, prog)));
  GM.C = C; GM.V = V; GM.D = D; GM.P = P2;
  GM.L = {}; GM.EX = {};
  C.lessons.forEach((L, i) => {
    L.idx = i; GM.L[L.id] = L;
    const n = parseInt(L.id.split('-')[1], 10); L.n = n; L.label = L.level + '.' + n;
    L.exercises.forEach(e => { e.lesson = L.id; GM.EX[e.id] = e; });
    L.vocab.forEach((g, gi) => g.items.forEach((it, ii) => { it.cid = 'v:' + L.id + ':' + gi + ':' + ii; }));
  });
  D.forEach(d => { d.kw = norm(d.w).replace(/^sich /, ''); d.ks = normEs(d.es); });
}
GM.vocabById = id => { const [, lid, gi, ii] = id.split(':'); const L = GM.L[lid]; return L && L.vocab[+gi] && L.vocab[+gi].items[+ii] ? { L, it: L.vocab[+gi].items[+ii] } : null; };

/* ---------- registro de resultados y adaptación ---------- */
GM.record = (e, ok, { self = false, skill = e.skill, at = null, quiet = false } = {}) => {
  const S = GM.S, r = S.ex[e.id] || (S.ex[e.id] = { ok: 0, bad: 0 });
  ok ? r.ok++ : r.bad++; r.last = Date.now(); r.lastOk = ok;
  for (const t of e.tags || []) { const T = S.tags[t] || (S.tags[t] = { ok: 0, bad: 0, lb: 0 }); if (ok) T.ok++; else { T.bad++; T.lb = Date.now(); } }
  const K = S.skills[skill] || S.skills.lesen;
  if (self && skill === 'sprechen') K.self = (K.self || 0) + 1; else ok ? K.ok++ : K.bad++;
  S.days[today()] = (S.days[today()] || 0) + 1;
  let srs = false;
  if (!ok && GM.EX[e.id] && ['fill', 'mc', 'order', 'listen'].includes(e.type)) srs = GM.srsAdd('x:' + e.id);
  if (skill === 'sprechen') S.stats.speak = (S.stats.speak || 0) + 1;
  GM.save(srs ? 'both' : 'progress');
  if (ok) GM.addXP(self ? 5 : 10, quiet ? null : at, quiet);
};

/* ---------- XP, meta diaria, logros, sonidos y confeti ---------- */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
GM.xpToday = () => GM.S.xpDays[today()] || 0;
GM.addXP = (n, at, quiet) => {
  if (!n) return;
  const S = GM.S, goal = +S.settings.goal || 50, before = GM.xpToday();
  S.xp = (S.xp || 0) + n; S.xpDays[today()] = before + n;
  if (!S.days[today()]) S.days[today()] = 1; /* cualquier práctica que da XP cuenta para la racha */
  if (before < goal && before + n >= goal) { S.stats.goalDays = (S.stats.goalDays || 0) + 1; setTimeout(() => { GM.fx.win(); GM.confetti(); GM.toast('¡Meta diaria cumplida: ' + goal + ' XP!'); }, 450); }
  if (!quiet) GM.xpFloat(n, at);
  GM.xpBadge(true); GM.save(); GM.checkAch();
};
GM.xpFloat = (n, at) => {
  if (reduced()) return;
  let x, y;
  if (at && at.getBoundingClientRect) { const r = at.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + Math.min(70, r.height / 2); }
  else { const b = [$('#xptop'), $('#xpside')].find(el => el && el.getClientRects().length); if (!b) return; const r = b.getBoundingClientRect(); x = r.left + r.width / 2; y = r.bottom; }
  const el = document.createElement('div'); el.className = 'xpf'; el.textContent = '+' + n + ' XP';
  el.style.left = Math.max(40, Math.min(innerWidth - 40, x)) + 'px'; el.style.top = Math.max(20, y) + 'px';
  document.body.appendChild(el); setTimeout(() => el.remove(), 1100);
};
GM.xpBadge = bump => {
  const S = GM.S, goal = +S.settings.goal || 50, t = GM.xpToday(), p = Math.min(100, Math.round(100 * t / goal)), st = GM.streak ? GM.streak() : 0;
  const side = $('#xpside'), top = $('#xptop');
  if (side) side.innerHTML = `<div class="xprow"><span class="xpic ${t >= goal ? 'full' : ''}">${icon('bolt')}</span><div style="flex:1"><div class="xpl"><b>${t}</b> de ${goal} XP hoy</div><div class="bar xpbar"><i style="width:${p}%"></i></div></div></div><div class="xptot"><span>${icon('flame')}${st} ${st === 1 ? 'día' : 'días'}</span><span>${S.xp || 0} XP</span></div>`;
  if (top) top.innerHTML = `<span class="xpic ${t >= goal ? 'full' : ''}">${icon('bolt')}</span><b>${t}</b><span class="g">/${goal}</span>`;
  if (bump && !reduced()) [side, top].forEach(el => { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
};
GM.countUp = (el, to, dur = 800) => {
  if (!el) return; if (reduced() || !to) { el.textContent = to; return; }
  const t0 = performance.now(); const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
};
GM.confetti = (o = {}) => {
  if (reduced()) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  const cs = getComputedStyle(document.documentElement), cv = n => cs.getPropertyValue(n).trim();
  const cols = [cv('--b600'), cv('--b500'), cv('--b400'), cv('--b300'), '#F9B73F', '#FBD27E', cv('--b700')].filter(Boolean);
  const ox = o.x ?? W / 2, oy = o.y ?? H * .32, N = o.n || 150;
  const P = Array.from({ length: N }, () => { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 8; return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - .5) * .35, c: cols[Math.random() * cols.length | 0] }; });
  const t0 = performance.now();
  const step = t => { const k = (t - t0) / 2000; g.clearRect(0, 0, W, H); for (const p of P) { p.vy += .2; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.globalAlpha = Math.max(0, 1 - k * k); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); } if (k < 1) requestAnimationFrame(step); else c.remove(); };
  requestAnimationFrame(step);
};
/* sonidos sintetizados (sin archivos) y vibración; solo tras la primera interacción */
GM.fx = {
  ctx: null, armed: false,
  on() { return GM.S.settings.sfx !== false; },
  ensure() { if (!this.armed) return null; if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { this.ctx = new AC(); } catch (e) { return null; } } if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return this.ctx; },
  play(notes) {
    if (!this.on()) return; const c = this.ensure(); if (!c) return;
    let t = c.currentTime + .01;
    for (const [f, d, type = 'sine', v = .05] of notes) {
      const o = c.createOscillator(), gn = c.createGain(); o.type = type; o.frequency.value = f;
      gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(v, t + .012); gn.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + d + .03); t += d * .78;
    }
  },
  vib(p) { if (this.on() && this.armed && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { } } },
  ok() { this.play([[784, .09], [1047, .16]]); this.vib(12); },
  bad() { this.play([[220, .14, 'triangle', .06], [165, .2, 'triangle', .05]]); this.vib([20, 40, 20]); },
  flip() { this.play([[520, .05, 'sine', .025]]); },
  tick() { this.play([[1320, .03, 'sine', .02]]); },
  combo(n) { this.play([[880 + n * 25, .07], [1175 + n * 25, .12]]); this.vib(10); },
  win() { this.play([[523, .1], [659, .1], [784, .1], [1047, .3]]); this.vib([15, 30, 15]); }
};
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { GM.fx.armed = true; }, { capture: true, passive: true }));
/* logros */
const doneN = S => Object.values(S.lessons).filter(x => x && x.done).length;
const lvN = (S, lv) => GM.C.lessons.filter(l => l.level === lv && (S.lessons[l.id] || {}).done).length;
GM.ACH = [
  { id: 'primera', name: 'Primer paso', es: 'Completa tu primera lección', ic: 'curso', p: S => [Math.min(doneN(S), 1), 1] },
  { id: 'cinco', name: 'En marcha', es: 'Completa 5 lecciones', ic: 'curso', p: S => [Math.min(doneN(S), 5), 5] },
  { id: 'a1', name: 'Nivel A1', es: 'Completa todas las lecciones de A1', ic: 'trophy', p: S => [lvN(S, 'A1'), 13] },
  { id: 'a2', name: 'Nivel A2', es: 'Completa todas las lecciones de A2', ic: 'trophy', p: S => [lvN(S, 'A2'), 12] },
  { id: 'perfecto', name: 'Perfecto', es: 'Saca un 100 % en una lección', ic: 'star', p: S => [Object.values(S.lessons).some(x => x && x.best === 100) ? 1 : 0, 1] },
  { id: 'racha3', name: 'Tres días', es: 'Practica 3 días seguidos', ic: 'flame', p: () => [Math.min(GM.streak ? GM.streak() : 0, 3), 3] },
  { id: 'racha7', name: 'Una semana', es: 'Practica 7 días seguidos', ic: 'flame', p: () => [Math.min(GM.streak ? GM.streak() : 0, 7), 7] },
  { id: 'racha30', name: 'Un mes', es: 'Practica 30 días seguidos', ic: 'flame', p: () => [Math.min(GM.streak ? GM.streak() : 0, 30), 30] },
  { id: 'meta', name: 'Meta cumplida', es: 'Alcanza tu meta diaria de XP', ic: 'bolt', p: S => [Math.min(S.stats.goalDays || 0, 1), 1] },
  { id: 'meta10', name: 'Constancia', es: 'Alcanza tu meta diaria 10 veces', ic: 'bolt', p: S => [Math.min(S.stats.goalDays || 0, 10), 10] },
  { id: 'xp1000', name: 'Mil XP', es: 'Consigue 1000 XP', ic: 'bolt', p: S => [Math.min(S.xp || 0, 1000), 1000] },
  { id: 'combo10', name: 'Imparable', es: 'Encadena 10 respuestas correctas', ic: 'star', p: S => [Math.min(S.stats.combo || 0, 10), 10] },
  { id: 'repaso100', name: 'Memoria de elefante', es: 'Repasa 100 tarjetas', ic: 'repaso', p: S => [Math.min(S.stats.reviews || 0, 100), 100] },
  { id: 'artikel', name: 'Artikel-Profi', es: 'Acierta 25 artículos en una partida de Artikel-Blitz', ic: 'juegos', p: S => [Math.min(((S.games || {}).artikel || {}).best || 0, 25), 25] },
  { id: 'dialogo', name: 'Conversador', es: 'Completa 5 diálogos en modo práctica', ic: 'tutor', p: S => [Math.min(S.stats.dlg || 0, 5), 5] },
  { id: 'examA1', name: 'Examen A1', es: 'Aprueba el examen de práctica A1', ic: 'examenes', p: S => [((S.exams.a1 || {}).best || 0) >= 60 ? 1 : 0, 1] },
  { id: 'examA2', name: 'Examen A2', es: 'Aprueba el examen de práctica A2', ic: 'examenes', p: S => [((S.exams.a2 || {}).best || 0) >= 60 ? 1 : 0, 1] }
];
GM.checkAch = () => {
  const S = GM.S; if (!GM.C) return; S.ach = S.ach || {};
  const fresh = GM.ACH.filter(a => { if (S.ach[a.id]) return false; try { const [c, t] = a.p(S); return c >= t; } catch (e) { return false; } });
  if (!fresh.length) return;
  fresh.forEach(a => { S.ach[a.id] = today(); }); GM.save();
  setTimeout(() => { GM.fx.win(); GM.confetti(); GM.toast(fresh.length === 1 ? 'Logro desbloqueado: ' + fresh[0].name : '¡' + fresh.length + ' logros nuevos! Míralos en Progreso.'); }, 900);
};
GM.weakTags = (k = 3) => {
  const now = Date.now(), out = [];
  for (const [tag, T] of Object.entries(GM.S.tags)) {
    if (!T.bad || tag === 'wortschatz' && T.bad < 3) continue;
    const rate = (T.bad + 1) / (T.ok + T.bad + 2);
    const rec = T.lb && now - T.lb < 7 * 864e5 ? 1.3 : 1;
    out.push({ tag, w: rate * rec * Math.min(1, 0.4 + T.bad * 0.2), bad: T.bad, ok: T.ok });
  }
  return out.sort((a, b) => b.w - a.w).slice(0, k);
};

/* ---------- actividad reciente y tiempo de estudio ---------- */
GM.logAct = (k, txt, href) => {
  const S = GM.S; if (!Array.isArray(S.log)) S.log = [];
  const top = S.log[0];
  if (top && top.k === k && top.txt === txt && Date.now() - top.t < 10 * 60e3) top.t = Date.now();
  else S.log.unshift({ t: Date.now(), k, txt, href: href || '' });
  if (S.log.length > 40) S.log.length = 40;
  GM.save();
};
/* Cuenta el tiempo solo con la app visible y con actividad en los últimos 90 s. */
{
  let lastAct = Date.now(), pend = 0;
  const mark = () => { lastAct = Date.now(); };
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, mark, { passive: true, capture: true }));
  const flush = () => { if (!pend) return; const S = GM.S, d = today(); if (!S.time || typeof S.time !== 'object') S.time = {}; S.time[d] = (S.time[d] || 0) + pend; pend = 0; GM.save(); };
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - lastAct > 90e3) return;
    pend += 15; if (pend >= 60) flush();
  }, 15e3);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  GM.flushTime = flush;
}
GM.studyMin = days => { const S = GM.S, t = S.time || {}; let s = 0; for (const d of days) s += t[d] || 0; return Math.round(s / 60); };
GM.fmtMin = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
/* Palabras aprendidas: tarjetas de vocabulario respondidas bien al menos una vez en el repaso */
GM.wordStats = () => {
  let learned = 0, inSrs = 0;
  for (const [id, c] of Object.entries(GM.S.srs)) { if (!id.startsWith('v:') || !GM.vocabById(id)) continue; inSrs++; if (c.reps > 0 || c.iv > 0) learned++; }
  const total = GM.C ? GM.C.lessons.reduce((a, l) => a + l.vocab.reduce((b, g) => b + g.items.length, 0), 0) : 0;
  return { learned, inSrs, total };
};

/* ---------- repaso espaciado (SM-2 simplificado) ---------- */
GM.srsAdd = id => { const S = GM.S; if (!S.srs[id]) { S.srs[id] = { ef: 2.5, iv: 0, reps: 0, due: today(), lapses: 0, added: today() }; return true; } return false; };
GM.srsExists = id => id.startsWith('v:') ? !!GM.vocabById(id) : id.startsWith('x:') ? !!GM.EX[id.slice(2)] : false;
GM.srsDue = () => Object.entries(GM.S.srs).filter(([id, c]) => c.due <= today() && GM.srsExists(id)).sort((a, b) => a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[1].reps - b[1].reps).map(([id]) => id);
GM.srsIsNew = c => !c.reps && !c.lapses && !c.seen;
/* Cola de hoy: todas las tarjetas vencidas ya vistas + nuevas hasta el límite diario */
GM.srsQueue = () => {
  const S = GM.S, lim = Math.max(0, +S.settings.newPerDay || 15);
  const usedNew = S.srsNew.date === today() ? S.srsNew.n : 0;
  const due = GM.srsDue(); const old = [], fresh = [];
  for (const id of due) (GM.srsIsNew(S.srs[id]) ? fresh : old).push(id);
  return { old, fresh: fresh.slice(0, Math.max(0, lim - usedNew)), freshTotal: fresh.length };
};
GM.srsGrade = (id, q) => {
  const S = GM.S, c = S.srs[id]; if (!c) return;
  S.stats.reviews = (S.stats.reviews || 0) + 1;
  if (GM.srsIsNew(c)) { if (S.srsNew.date !== today()) S.srsNew = { date: today(), n: 0 }; S.srsNew.n++; }
  S.srs[id] = Object.assign(GM.srsNext(c, q), { seen: 1 });
  S.days[today()] = (S.days[today()] || 0) + 1;
  GM.save('both');
};
GM.srsNext = (c, q) => {
  const n = Object.assign({}, c);
  if (q < 3) { n.reps = 0; n.iv = 0; n.lapses = (n.lapses || 0) + 1; n.ef = Math.max(1.3, n.ef - 0.2); n.due = today(); return n; }
  n.reps += 1;
  n.iv = n.reps === 1 ? (q === 5 ? 3 : 1) : n.reps === 2 ? (q === 3 ? 3 : q === 5 ? 7 : 4) : Math.round(Math.max(1, n.iv) * n.ef * (q === 3 ? 0.8 : q === 5 ? 1.3 : 1));
  n.ef = Math.max(1.3, n.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  n.due = addDays(today(), n.iv);
  return n;
};
GM.addLessonCards = L => { let n = 0; L.vocab.forEach(g => g.items.forEach(it => { if (GM.srsAdd(it.cid)) n++; })); L.exercises.filter(e => e.type === 'fill').forEach(e => { if (GM.srsAdd('x:' + e.id)) n++; }); if (n) GM.save('srs'); return n; };

/* ---------- interfaz común ---------- */
let toastT;
GM.toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); };
GM.modal = html => { const d = $('#dlg'); $('#dlgin').innerHTML = `<button class="x" data-act="modalClose" aria-label="Cerrar">×</button>` + html; if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } } return $('#dlgin'); };
GM.acts.modalClose = () => { const d = $('#dlg'); try { d.close(); } catch (e) { d.removeAttribute('open'); } };
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') GM.acts.modalClose(); });
GM.ring = (p, size = 84, label, color) => { const r = 36, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 84 84" style="width:${size}px;height:${size}px" role="img" aria-label="${p}%"><circle class="t" cx="42" cy="42" r="${r}"/><circle class="v" cx="42" cy="42" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}" transform="rotate(-90 42 42)"${color ? ` style="stroke:${color}"` : ''}/><text x="42" y="42">${label ?? p + '%'}</text></svg>`; };
/* lección en curso: la primera no completada (su color tiñe la app) */
GM.curLesson = () => { const ls = GM.C.lessons; return (ls.find(l => GM.lessonState(l.id) !== 'done') || ls[ls.length - 1]).id; };
GM.bar = p => `<div class="bar"><i style="width:${clamp(p, 0, 100)}%"></i></div>`;
GM.lessonPct = id => { const s = GM.S.lessons[id]; return s ? (s.best || 0) : 0; };
GM.lessonState = id => { const s = GM.S.lessons[id]; if (!s) return 'new'; if (s.done) return 'done'; return 'started'; };
GM.levelPct = lv => { const ls = GM.C.lessons.filter(l => l.level === lv); return pct(ls.filter(l => GM.lessonState(l.id) === 'done').length, ls.length); };
GM.skillPct = k => { const s = GM.S.skills[k]; return s.ok + s.bad ? pct(s.ok, s.ok + s.bad) : null; };
GM.artCls = a => a === 'der' ? 'der' : a === 'das' ? 'das' : a === 'die' ? 'die' : 'pl';

/* ---------- navegación ---------- */
const NAV = [['inicio', 'Inicio'], ['curso', 'Aprender'], ['vocabulario', 'Vocabulario'], ['gramatica', 'Gramática'], ['practicar', 'Práctica'], ['juegos', 'Juegos'], ['escuchar', 'Escuchar'], ['progreso', 'Progreso'], ['ajustes', 'Configuración']];
/* Secciones internas: se abren desde las principales y marcan su sección madre */
const SUB = { repaso: ['Repaso', 'vocabulario'], diccionario: ['Diccionario', 'vocabulario'], casos: ['Los casos', 'gramatica'], verbos: ['Verbos', 'gramatica'], tutor: ['Tutor', 'gramatica'], practica: ['Práctica adaptativa', 'practicar'], examenes: ['Exámenes', 'practicar'], examen: ['Examen', 'practicar'], pronunciacion: ['Pronunciación', 'escuchar'], leccion: ['Lección', 'curso'] };
const TAB = ['inicio', 'curso', 'juegos', 'practicar'];
const TOOLS = ['repaso', 'diccionario', 'casos', 'examenes', 'tutor'];
GM.NAV = NAV; GM.SUB = SUB;
function drawNav() {
  const a = (k, l) => `<a href="#${k}" data-k="${k}">${icon(k)}<span>${l}</span></a>`;
  $('#nav').innerHTML = NAV.map(([k, l]) => a(k, l)).join('');
  $('#tabbar').innerHTML = TAB.map(k => a(k, NAV.find(n => n[0] === k)[1])).join('') + `<button data-act="sheetOpen" data-k="mas">${icon('mas')}<span>Más</span></button>`;
  $('#sheetnav').innerHTML = NAV.filter(([k]) => !TAB.includes(k)).map(([k, l]) => a(k, l)).join('') + `<div class="navsub">Herramientas</div>` + TOOLS.map(k => a(k, SUB[k][0])).join('');
}
GM.acts.sheetOpen = () => { $('#sheet').hidden = false; };
GM.acts.sheetClose = () => { $('#sheet').hidden = true; };
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' || e.target.closest('a')) $('#sheet').hidden = true; });
function markNav(k) {
  const parent = SUB[k] ? SUB[k][1] : k;
  $$('#nav a,#tabbar a').forEach(a => a.classList.toggle('on', a.dataset.k === parent));
  $$('#sheetnav a').forEach(a => a.classList.toggle('on', a.dataset.k === k || (!TOOLS.includes(k) && a.dataset.k === parent)));
  const mb = $('#tabbar button'); if (mb) mb.classList.toggle('on', !TAB.includes(parent));
  const n = NAV.find(x => x[0] === k); $('#toptitle').textContent = n ? n[1] : SUB[k] ? SUB[k][0] : 'German Master';
}
GM.views = {};
/* Instalación como app (solo versión instalable, fuera de Claude) */
GM.install = { evt: null, done: false, listen: null };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); GM.install.evt = e; GM.install.listen && GM.install.listen(); });
addEventListener('appinstalled', () => { GM.install.evt = null; GM.install.done = true; GM.install.listen && GM.install.listen(); });
GM.isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
/* Selectores horizontales: degradado en el borde cuando hay más opciones fuera de la vista */
const segSeen = new WeakSet();
GM.segHints = () => {
  document.querySelectorAll('.seg').forEach(el => {
    const upd = () => {
      const ovf = el.scrollWidth > el.clientWidth + 2, x = el.scrollLeft, max = el.scrollWidth - el.clientWidth;
      el.classList.toggle('ovf', ovf); el.classList.toggle('end', ovf && x >= max - 2); el.classList.toggle('mid', ovf && x > 2 && x < max - 2);
    };
    if (!segSeen.has(el)) {
      segSeen.add(el); el.addEventListener('scroll', upd, { passive: true });
      const on = el.querySelector('.on'); if (on && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, on.offsetLeft - el.clientWidth / 2 + on.offsetWidth / 2);
    }
    upd();
  });
};
{
  let pend = false;
  const sched = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; GM.segHints(); }); };
  addEventListener('DOMContentLoaded', () => { const m = document.getElementById('main'); if (m) new MutationObserver(sched).observe(m, { childList: true, subtree: true }); });
  addEventListener('resize', sched);
}
GM.route = () => {
  audio.stop();
  if (GM.cleanup) { try { GM.cleanup(); } catch (e) { } GM.cleanup = null; }
  const h = (location.hash || '#inicio').slice(1);
  let k = h, arg = null;
  if (h.startsWith('leccion-')) { k = 'leccion'; arg = h.slice(8); }
  else if (h.startsWith('examen-')) { k = 'examen'; arg = h.slice(7); }
  GM.viewActs = {}; GM.onCap = null; GM.rerender = () => GM.route();
  const v = GM.views[k] || GM.views.inicio;
  const main = $('#main');
  document.body.dataset.l = k === 'leccion' && GM.L[arg] ? arg : GM.curLesson();
  try { v(main, arg); } catch (err) { console.error(err); main.innerHTML = `<div class="pane card"><h2>Algo salió mal</h2><p class="muted">No se pudo mostrar esta sección. Vuelve al inicio e inténtalo de nuevo.</p><a class="btn" href="#inicio">Ir al inicio</a></div>`; }
  markNav(GM.views[k] ? k : 'inicio');
  main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
  GM.xpBadge();
  window.scrollTo(0, 0);
};

/* delegación de eventos */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const fn = GM.viewActs[b.dataset.act] || GM.acts[b.dataset.act];
  if (fn) { e.preventDefault(); fn(b, e); }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  const t = e.target; const a = t && t.dataset && t.dataset.enter;
  if (a && (GM.viewActs[a] || GM.acts[a])) { e.preventDefault(); (GM.viewActs[a] || GM.acts[a])(t, e); }
});

GM.boot = async () => {
  drawNav(); GM.syncBadge();
  try { await loadData(); }
  catch (err) { console.error(err); $('#main').innerHTML = `<div class="pane card"><h2>No se pudo cargar el curso</h2><p class="muted">Revisa tu conexión y vuelve a cargar la página.</p></div>`; return; }
  window.addEventListener('hashchange', GM.route);
  GM.route();
  GM.checkAch();
  audio.init(); mic.init(); tutor.init(); initDb(); initDownloads();
};
})();
