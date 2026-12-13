'use strict';
/* German Master · aprendizaje experiencial (ruta de 4 pasos de Kolb), comunicativo (role-play «Tu turno»),
   técnicas visuales y asociativas (imágenes, mapa de la lección, palabra clave). El XP, los sonidos, los logros
   y los juegos (incluidas las Casas del género) viven en core.js y games.js. */
(() => {
const { $, $$, esc, shuffle, today, pct } = GM;
const V = GM.views;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- imágenes para sustantivos concretos (codificación dual) ---------- */
GM.EMO = {
  Alphabet: '🔤', Frau: '👩', Student: '👨‍🎓', Studentin: '👩‍🎓', Land: '🗺️', Stadt: '🏙️', Sprache: '🗣️', Lehrer: '👨‍🏫', Lehrerin: '👩‍🏫', Jahr: '📅', Zahl: '🔢', Handy: '📱', 'E-Mail': '📧', Straße: '🛣️', Formular: '📝',
  Stuhl: '🪑', Kuli: '🖊️', Bleistift: '✏️', Laptop: '💻', Rucksack: '🎒', Tasche: '👜', Lampe: '💡', Uhr: '⌚', Brille: '👓', Buch: '📖', Heft: '📓', Fenster: '🪟', Papier: '📄', Zeitung: '📰',
  Mädchen: '👧', Familie: '👨‍👩‍👧', Vater: '👨', Mutter: '👩', Sohn: '👦', Tochter: '👧', Kind: '🧒', Großvater: '👴', Großmutter: '👵', Opa: '👴', Oma: '👵', Mann: '👨', Hund: '🐕', Katze: '🐈',
  Brot: '🍞', Käse: '🧀', Butter: '🧈', Ei: '🥚', Fleisch: '🥩', Fisch: '🐟', Reis: '🍚', Kartoffel: '🥔', Gemüse: '🥦', Tomate: '🍅', Obst: '🍇', Apfel: '🍎', Banane: '🍌', Kuchen: '🍰', Suppe: '🍲', Salat: '🥗', Schokolade: '🍫', Wasser: '💧', Kaffee: '☕', Tee: '🍵', Milch: '🥛', Saft: '🧃', Kilo: '⚖️', Euro: '💶', Supermarkt: '🛒',
  Morgen: '🌅', Abend: '🌆', Nacht: '🌙', Stunde: '⏳', Minute: '⏱️', Zeit: '⏰', Sport: '🏃', Fußball: '⚽', Tischtennis: '🏓', Gitarre: '🎸', Musik: '🎵', Film: '🎬', Kino: '🍿', Training: '🏋️',
  Wohnung: '🏢', Haus: '🏠', Wohnzimmer: '🛋️', Schlafzimmer: '🛏️', Küche: '🍳', Bad: '🛁', Garten: '🏡', Sofa: '🛋️', Bett: '🛏️', Pflanze: '🪴', Bild: '🖼️', Wand: '🧱', Tür: '🚪',
  Bahnhof: '🚉', Haltestelle: '🚏', Bank: '🏦', Post: '📮', Krankenhaus: '🏥', Bibliothek: '📚', Museum: '🏛️', Restaurant: '🍽️', Park: '🌳', Ampel: '🚦', Universität: '🎓', Uni: '🎓', Bus: '🚌', 'U-Bahn': '🚇', Straßenbahn: '🚋', Zug: '🚆', Auto: '🚗', Fahrrad: '🚲', Seilbahn: '🚡', Ticket: '🎫',
  Arbeit: '💼', Arzt: '👨‍⚕️', Ärztin: '👩‍⚕️', Monat: '🗓️', Frühling: '🌷', Sommer: '🌞', Herbst: '🍂', Winter: '⛄', Datum: '📅', Geburtstag: '🎂', Fest: '🎉', Party: '🥳', Geschenk: '🎁', Wetter: '🌦️', Sonne: '☀️', Regen: '🌧️', Schnee: '❄️',
  Kette: '📿', Ring: '💍', Blume: '🌸', Gutschein: '🎟️', Spiel: '🎲', Kaufhaus: '🏬', Preis: '🏷️', Fahrkarte: '🎫', Bäcker: '👨‍🍳', Bäckerei: '🥐', Friseur: '💇', Umzug: '🚚', Karton: '📦', Spiegel: '🪞',
  Konzert: '🎤', Serie: '📺', Picknick: '🧺', Reise: '🌍', Urlaub: '🏝️', Hotel: '🏨', Flughafen: '🛫', Flugzeug: '✈️', Koffer: '🧳', Pass: '🛂', Meer: '🌊', Strand: '🏖️', Berg: '⛰️', Schule: '🏫', Spielzeug: '🧸', Computer: '🖥️', Dorf: '🏘️',
  Auge: '👁️', Ohr: '👂', Nase: '👃', Mund: '👄', Zahn: '🦷', Arm: '💪', Hand: '✋', Bein: '🦵', Fuß: '🦶', Fieber: '🤒', Erkältung: '🤧', Tablette: '💊', Gehalt: '💰', Zukunft: '🔮',
  Schuh: '👞', Stiefel: '👢', Schal: '🧣', Hemd: '👔', 'T-Shirt': '👕', Kleid: '👗', Hose: '👖', Jacke: '🧥', Bluse: '👚', Mütze: '🧢', Farbe: '🎨', Traum: '💭', Zertifikat: '📜', Hochzeit: '💒', Ziel: '🎯'
};
GM.pic = w => GM.EMO[w] || '';
const firstEs = s => String(s || '').split(/[;,]/)[0].trim();

/* ---------- celebración: usa los sonidos y el confeti del núcleo ---------- */
GM.celebrate = () => { GM.fx.win(); GM.confetti(); };

/* ---------- asociaciones con palabra clave ---------- */
const vocabLabel = it => it.k === 'n' ? (it.art.includes('Pl') ? 'die ' : it.art + ' ') + it.w : it.w;
const vocabEs = it => it.k === 'v' ? ((GM.V[it.w] || {}).es || '') : it.es;
GM.assocHTML = it => { const a = (GM.S.assoc || {})[it.cid]; return `<div class="assoc" data-al="${it.cid}" ${a ? '' : 'hidden'}>${GM.icon('bulb')}<span>${esc(a || '')}</span></div>`; };
GM.assocBtn = it => `<button class="ibtn" data-act="assoc" data-c="${it.cid}" title="Crear una asociación para recordarla" aria-label="Crear una asociación para recordar ${esc(it.w)}">${GM.icon('bulb')}</button>`;
GM.acts.assoc = b => { const r = GM.vocabById(b.dataset.c); if (r) GM.assocEdit(r.it); };
GM.assocEdit = it => {
  const cur = (GM.S.assoc || {})[it.cid] || '', de = vocabLabel(it), es = vocabEs(it);
  const box = GM.modal(`<h2 style="margin-bottom:6px">Tu asociación</h2><p style="margin:0 0 10px"><b class="de">${GM.pic(it.w) ? GM.pic(it.w) + ' ' : ''}${esc(de)}</b> <span class="muted">= ${esc(es)}</span></p>
    <div class="box tip"><b class="t">${GM.icon('bulb')} Método de la palabra clave</b>1. Busca una palabra en español que suene parecido a la alemana. 2. Imagina una escena exagerada que una ese sonido con el significado. Ejemplo: <i>der Hund</i> (el perro) suena a «hundir»: imagina un perro que se hunde en una piscina.</div>
    <label class="small" for="assoc-in">Tu imagen mental</label><textarea class="in" id="assoc-in" rows="3" maxlength="300" data-a placeholder="Describe la escena que imaginas">${esc(cur)}</textarea>
    <div class="row" style="margin-top:8px"><button class="btn ghost sm tutor-only" data-sug>Sugerir con el tutor</button><span class="sp"></span>${cur ? '<button class="btn ghost sm" data-del>Borrar</button>' : ''}<button class="btn sm" data-save>Guardar</button></div><div data-sugs></div>`);
  const ta = box.querySelector('[data-a]');
  const refresh = () => $$(`[data-al="${it.cid}"]`).forEach(el => { const a = (GM.S.assoc || {})[it.cid]; el.hidden = !a; const sp = el.querySelector('span'); if (sp) sp.textContent = a || ''; });
  box.querySelector('[data-save]').onclick = () => { const v = ta.value.trim(); GM.S.assoc = GM.S.assoc || {}; if (v) GM.S.assoc[it.cid] = v; else delete GM.S.assoc[it.cid]; GM.save(); refresh(); GM.acts.modalClose(); GM.toast(v ? 'Asociación guardada. Aparecerá también en el repaso.' : 'Asociación borrada.'); };
  const del = box.querySelector('[data-del]'); if (del) del.onclick = () => { delete GM.S.assoc[it.cid]; GM.save(); refresh(); GM.acts.modalClose(); };
  const sug = box.querySelector('[data-sug]');
  sug.onclick = async () => {
    const out = box.querySelector('[data-sugs]'); sug.disabled = true; out.innerHTML = '<p class="small muted">El tutor está pensando asociaciones…</p>';
    const pr = it.k === 'v' ? (GM.V[it.w] || {}).p : it.p;
    const prompt = 'Eres experto en mnemotecnia para hispanohablantes que aprenden alemán (nivel A1–A2).\nPalabra alemana: «' + de + '». Significado: ' + es + '. Pronunciación aproximada con letras del español: [' + (pr || '') + '].\n' +
      'Propón 2 asociaciones con el método de la palabra clave: (1) una palabra o expresión corriente del español que SUENE parecido a la palabra alemana (no su traducción) y (2) una escena visual breve, concreta y exagerada que una ese sonido con el significado. Escribe en español sencillo.\n' +
      'Responde solo con JSON: [{"clave": "palabra española parecida", "escena": "escena de una o dos frases"}, {"clave": "...", "escena": "..."}]';
    try {
      const v = await GM.tutor.json(prompt);
      const list = Array.isArray(v) ? v.filter(x => x && x.escena).slice(0, 3) : [];
      if (!list.length) throw { code: 'invalid_json' };
      out.innerHTML = '<p class="small muted" style="margin:10px 0 6px">Toca una para usarla (puedes editarla):</p>' + list.map((x, i) => `<button class="dres" data-use="${i}" style="margin-bottom:6px"><b>${esc(String(x.clave || ''))}</b><span class="es">${esc(String(x.escena))}</span></button>`).join('');
      out.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { const x = list[+b.dataset.use]; ta.value = (x.clave ? x.clave + ': ' : '') + x.escena; ta.focus(); });
    } catch (err) { out.innerHTML = `<p class="small muted">${esc(GM.tutor.errMsg(err))}</p>`; }
    sug.disabled = false;
  };
};

/* ---------- mapa visual de la lección ---------- */
GM.mindmap = L => `<div class="mm"><div class="mmc"><span>${esc(L.title_de)}</span><small>${esc(L.title_es)}</small></div><div class="mmg">${L.vocab.map(g => {
  const items = g.items.slice(0, 8);
  return `<div class="mmb"><b>${esc(g.title)}</b><div class="mml">${items.map(it => { const cls = it.k === 'n' ? (it.art.includes('Pl') ? 'pl' : GM.artCls(it.art)) : ''; const lab = vocabLabel(it); return `<button class="mmw ${cls}" data-say="${esc(it.k === 'n' ? lab : it.w)}" title="${esc(vocabEs(it))}">${GM.pic(it.w) ? `<span class="pic">${GM.pic(it.w)}</span>` : ''}${it.k === 'n' ? `<span class="dot ${cls}"></span>` : ''}${esc(it.k === 'n' ? it.w : it.w)}<small>${esc(firstEs(vocabEs(it)))}</small></button>`; }).join('')}${g.items.length > items.length ? `<span class="tiny muted">+${g.items.length - items.length} más</span>` : ''}</div></div>`;
}).join('')}</div></div>`;
document.addEventListener('click', e => { const b = e.target.closest('.mmw[data-say]'); if (b) { GM.audio.toggle(b, b.dataset.say); b.classList.add('said'); } });

/* ---------- ruta experiencial de 4 pasos ---------- */
const STEPS = [['vive', 'Vive', 'la situación'], ['observa', 'Observa', 'y compara'], ['comprende', 'Comprende', 'la regla'], ['usa', 'Usa', 'lo aprendido']];
const letter = i => String.fromCharCode(65 + i);
GM.renderPath = (panel, L, ctx) => {
  const st = GM.S.lessons[L.id] || (GM.S.lessons[L.id] = {}); st.path = st.path || {};
  const d = L.dialogs[0];
  let cur = null;
  function markDone(k, anchor) {
    if (st.path[k]) return;
    st.path[k] = 1; GM.logAct('ruta', `${L.label} ${L.title_de}: ${STEPS.find(s => s[0] === k)[1]} ${STEPS.find(s => s[0] === k)[2]}`, '#leccion-' + L.id); GM.addXP(20, anchor);
    const done = STEPS.filter(s => st.path[s[0]]).length;
    if (done === 4) { GM.celebrate(); GM.toast('¡Ruta completada! Ahora consolida con los ejercicios.'); }
    else GM.fx.ok();
    drawSteps();
  }
  function drawSteps() {
    const box = panel.querySelector('[data-steps]'); if (!box) return;
    const done = STEPS.filter(s => st.path[s[0]]).length;
    panel.querySelector('[data-pc]').textContent = done + ' de 4';
    box.innerHTML = STEPS.map(([k, t, sub], i) => `<button class="step ${st.path[k] ? 'done' : ''} ${k === cur ? 'on' : ''}" data-step="${k}" aria-pressed="${k === cur}"><span class="n">${st.path[k] ? GM.icon('check') : i + 1}</span><span class="tx"><b>${t}</b><small>${sub}</small></span></button>`).join('');
    box.querySelectorAll('[data-step]').forEach(b => b.onclick = () => go(b.dataset.step, true));
  }
  function go(k, scroll) {
    cur = k; GM.audio.stop(); drawSteps();
    const body = panel.querySelector('[data-stepbody]'); body.innerHTML = '';
    ({ vive, observa, comprende, usa })[k](body);
    if (scroll) panel.querySelector('[data-steps]').scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
  }
  const nextBtn = k => { const i = STEPS.findIndex(s => s[0] === k); const n = STEPS[i + 1]; return n ? `<button class="btn" data-gonext="${n[0]}">Siguiente paso: ${n[1]} →</button>` : `<button class="btn" data-goex>Ir a los ejercicios →</button>`; };
  const wireNext = body => { const b = body.querySelector('[data-gonext]'); if (b) b.onclick = () => go(b.dataset.gonext, true); const e = body.querySelector('[data-goex]'); if (e) e.onclick = () => ctx.show('ejercicios'); };

  /* 1 · Vive: la escena frase a frase y el reto de ordenarla */
  function vive(body) {
    const sp = [...new Set(d.lines.map(l => l[0]))];
    let shown = 0;
    body.innerHTML = `<section class="pane sec"><h2><span class="stag">1</span>Vive la escena</h2>
      <p class="small muted" style="margin-top:0">${esc(d.title)}. Imagina que estás ahí: escucha cada frase e intenta entenderla <b>antes</b> de ver la traducción.</p>
      <div class="row" style="margin-bottom:12px"><button class="btn ghost sm audio-only" data-all>${GM.icon('play')} Escuchar toda la escena</button><span class="sp"></span><span class="chip" data-cnt></span></div>
      <div class="dl stage" data-lines></div>
      <div class="row" style="margin-top:12px" data-nextrow><button class="btn" data-next>Siguiente frase</button></div>
      <div data-order></div></section>`;
    const lines = body.querySelector('[data-lines]'), cnt = body.querySelector('[data-cnt]');
    const add = speak => {
      const [who, de, es] = d.lines[shown++];
      lines.insertAdjacentHTML('beforeend', `<div class="bub in ${sp.indexOf(who) % 2 ? 'r' : ''}"><div class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><div style="flex:1"><div class="who">${esc(who)}</div><div class="de">${esc(de)}</div><button class="reveal" data-rev>¿Qué significa?</button><div class="es" hidden>${esc(es)}</div></div>${GM.aud(de)}</div></div>`);
      const b = lines.lastElementChild;
      b.querySelector('[data-rev]').onclick = ev => { ev.currentTarget.remove(); b.querySelector('.es').hidden = false; };
      if (speak && GM.cap.audio !== 'none') GM.audio.speak(de);
      cnt.textContent = shown + ' de ' + d.lines.length;
      if (shown >= d.lines.length) { body.querySelector('[data-nextrow]').remove(); orderTask(body.querySelector('[data-order]')); }
    };
    body.querySelector('[data-next]').onclick = () => add(true);
    body.querySelector('[data-all]').onclick = ev => GM.audio.toggle(ev.currentTarget, d.lines.map(l => l[1]).join(' '), { lines: d.lines.map(([w, de]) => ({ text: de, voice: ['buttery', 'airy', 'glassy'][sp.indexOf(w) % 3] })) });
    add(false);
  }
  function orderTask(host) {
    const items = d.lines.map((l, i) => ({ i, who: l[0], de: l[1] }));
    let pool = shuffle(items); for (let k = 0; k < 10 && pool.every((x, j) => x.i === j); k++) pool = shuffle(items);
    let chosen = [];
    host.innerHTML = `<div class="box rule" style="margin-top:18px"><b class="t">Reto: ordena la conversación</b>Toca las frases en el orden en que se dijeron. Así repasas el sentido de la escena completa.</div><div class="ordl" data-ch aria-live="polite"></div><div class="ordl pool" data-pool></div><div class="row"><button class="btn ghost sm" data-reset>Empezar de nuevo</button></div><div data-res></div>`;
    const ch = host.querySelector('[data-ch]'), pl = host.querySelector('[data-pool]'), res = host.querySelector('[data-res]');
    const draw = () => {
      ch.innerHTML = chosen.map((x, k) => `<button class="oline" data-k="${k}"><b>${k + 1}</b><span><small>${esc(x.who)}</small>${esc(x.de)}</span></button>`).join('') || '<p class="small muted" style="margin:6px">Aquí aparecerá tu orden.</p>';
      pl.innerHTML = pool.map((x, k) => `<button class="oline" data-p="${k}"><span><small>${esc(x.who)}</small>${esc(x.de)}</span></button>`).join('');
      ch.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { pool.push(chosen.splice(+b.dataset.k, 1)[0]); res.innerHTML = ''; draw(); });
      pl.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { chosen.push(pool.splice(+b.dataset.p, 1)[0]); draw(); if (!pool.length) check(); });
    };
    const check = () => {
      const wrong = chosen.map((x, k) => x.i !== k);
      if (!wrong.some(Boolean)) {
        res.innerHTML = `<div class="fb ok"><div class="fbh">¡Exacto! Has reconstruido la conversación.</div><p class="small" style="margin:4px 0 0">Ya viviste la situación. En el siguiente paso observarás qué expresiones se usan y por qué.</p><div class="acts">${nextBtn('vive')}</div></div>`;
        wireNext(res); markDone('vive', res);
      } else {
        ch.querySelectorAll('.oline').forEach((b, k) => b.classList.toggle('bad', wrong[k]));
        GM.fx.bad();
        res.innerHTML = `<div class="fb bad"><div class="fbh">Casi: ${wrong.filter(Boolean).length} frases están fuera de lugar.</div><p class="small" style="margin:4px 0 0">Toca una frase marcada para devolverla y vuelve a colocarla.</p></div>`;
      }
    };
    host.querySelector('[data-reset]').onclick = () => { pool = shuffle(items); chosen = []; res.innerHTML = ''; draw(); };
    draw();
  }

  /* 2 · Observa: expresiones de la escena y pares de contraste */
  function observa(body) {
    const notes = L.dialogs.flatMap(x => x.notes || []);
    let pairs = L.sections.flatMap(s => s.blocks.filter(b => b.t === 'err').flatMap(b => b.items)).map(([w, r, y]) => ({ w, r, y }));
    body.innerHTML = `<section class="pane sec"><h2><span class="stag">2</span>Observa y compara</h2>
      <p class="small muted" style="margin-top:0">¿Qué te llamó la atención en la escena? Toca cada expresión para ver qué significa y cómo funciona.</p>
      <div class="row">${notes.map((n, i) => `<button class="notechip" data-n="${i}">${esc(n[0])}</button>`).join('')}</div><div class="tout" data-note aria-live="polite"></div>
      ${pairs.length ? `<h3 style="margin:20px 0 4px">¿Cuál suena bien?</h3><p class="small muted" style="margin:0 0 8px">Compara las dos frases y elige la correcta. Fíjate en el detalle que cambia.</p><div data-pairs></div>` : `<div class="row" style="margin-top:14px"><button class="btn" data-seen>Ya lo observé</button></div>`}
      <div data-after></div></section>`;
    const seen = new Set();
    body.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = notes[+b.dataset.n]; seen.add(+b.dataset.n); b.classList.add('on'); body.querySelector('[data-note]').innerHTML = `<b class="de">${esc(n[0])}</b><br>${esc(n[1])}`; });
    const after = body.querySelector('[data-after]');
    const finish = () => { after.innerHTML = `<div class="fb ok" style="margin-top:14px"><div class="fbh">Buena observación.</div><p class="small" style="margin:4px 0 0">Ahora pasa a comprender la regla que hay detrás.</p><div class="acts">${nextBtn('observa')}</div></div>`; wireNext(after); markDone('observa', after); };
    const sb = body.querySelector('[data-seen]'); if (sb) sb.onclick = finish;
    const host = body.querySelector('[data-pairs]'); if (!host) return;
    let i = 0, ok = 0;
    const show = () => {
      if (i >= pairs.length) { host.innerHTML = `<p class="small"><b>${ok} de ${pairs.length}</b> a la primera.</p>`; return finish(); }
      const p = pairs[i], opts = shuffle([{ t: p.r, good: true }, { t: p.w, good: false }]);
      host.innerHTML = `<div class="pairq"><div class="small muted">${i + 1} de ${pairs.length}</div><div class="opts">${opts.map((o, k) => `<button class="opt de" data-o="${k}">${esc(o.t)}</button>`).join('')}</div><div data-fb></div></div>`;
      host.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const o = opts[+b.dataset.o]; host.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; x.classList.toggle('ok', opts[+x.dataset.o].good); });
        if (o.good) { ok++; GM.fx.ok(); } else { b.classList.add('bad'); GM.fx.bad(); }
        host.querySelector('[data-fb]').innerHTML = `<div class="fb ${o.good ? 'ok' : 'bad'}"><div class="fbh">${o.good ? '¡Bien visto!' : 'Fíjate en la diferencia'}</div><div class="row" style="margin-top:4px"><span>Correcta: <b class="de">${esc(p.r)}</b></span>${GM.aud(p.r)}</div><p class="small" style="margin:6px 0 0">${esc(p.y)}</p><div class="acts"><span class="sp"></span><button class="btn sm" data-nx>Siguiente →</button></div></div>`;
        const nx = host.querySelector('[data-nx]'); nx.onclick = () => { i++; show(); }; nx.focus({ preventScroll: true });
      });
    };
    show();
  }

  /* 3 · Comprende: tarjetas de reglas (primero formúlala tú) y mapa visual */
  function comprende(body) {
    const pickB = s => s.blocks.find(b => b.t === 'rule') || s.blocks.find(b => b.t === 'table') || s.blocks.find(b => b.t === 'tip' || b.t === 'note') || s.blocks.find(b => b.t === 'p');
    const rules = L.sections.map((s, i) => ({ h: s.h, tag: L.n + letter(i), b: pickB(s), ex: (s.blocks.find(x => x.t === 'ex') || {}).items })).filter(r => r.b);
    const open = new Set();
    body.innerHTML = `<section class="pane sec"><h2><span class="stag">3</span>Comprende la regla</h2>
      <p class="small muted" style="margin-top:0">Antes de girar cada tarjeta, intenta decir la regla con tus palabras a partir del ejemplo. Luego compruébalo.</p>
      <div class="rcards">${rules.map((r, i) => `<div class="rcard" data-r="${i}"><button class="rhead" aria-expanded="false"><span class="stag">${r.tag}</span><b>${esc(r.h)}</b>${r.ex && r.ex[0] ? `<span class="de">${esc(r.ex[0][0])}</span>` : ''}<span class="flip small">Toca para ver la regla</span></button><div class="rback" hidden>${GM.block(r.b)}</div></div>`).join('')}</div>
      <h3 style="margin:22px 0 4px">Mapa visual de la lección</h3><p class="small muted" style="margin:0 0 10px">Las palabras agrupadas por tema, con imagen y color de género. Toca una palabra para escucharla.</p>
      ${GM.mindmap(L)}
      <div class="row" style="margin-top:14px"><button class="btn ghost" data-theory>Leer la teoría completa</button><span class="sp"></span><button class="btn" data-got>Lo entendí</button></div><div data-after></div></section>`;
    body.querySelectorAll('[data-r]').forEach(c => { const h = c.querySelector('.rhead'); h.onclick = () => { const back = c.querySelector('.rback'), on = back.hidden; back.hidden = !on; h.querySelector('.flip').textContent = on ? 'Toca para ocultar' : 'Toca para ver la regla'; c.classList.toggle('open', on); h.setAttribute('aria-expanded', on); if (on) { open.add(+c.dataset.r); GM.fx.flip(); } }; });
    body.querySelector('[data-theory]').onclick = () => ctx.show('teoria');
    body.querySelector('[data-got]').onclick = ev => {
      const after = body.querySelector('[data-after]');
      if (open.size < rules.length) GM.toast('Consejo: gira también las tarjetas que faltan.');
      after.innerHTML = `<div class="fb ok" style="margin-top:12px"><div class="fbh">¡Perfecto! Ahora a usarlo.</div><div class="acts">${nextBtn('comprende')}</div></div>`; wireNext(after); markDone('comprende', ev.currentTarget);
    };
  }

  /* 4 · Usa: role-play en el que tú eres un personaje de la escena */
  function usa(body) {
    const sp = [...new Set(d.lines.map(l => l[0]))];
    body.innerHTML = `<section class="pane sec"><h2><span class="stag">4</span>Úsalo en una conversación</h2>
      <p class="small muted" style="margin-top:0">Ahora tú eres parte de la escena. Elige tu papel: la app dice las frases de la otra persona y tú respondes ${GM.cap.mic ? 'hablando o escribiendo' : 'escribiendo o en voz alta'}, guiándote por lo que quieres decir en español.</p>
      <div class="row">${sp.map(w => `<button class="btn ghost" data-me="${esc(w)}">${GM.icon('sprechen')} Ser ${esc(w)}</button>`).join('')}</div>
      <div data-rp style="margin-top:14px"></div>
      <div class="grid g2" style="margin-top:16px">
        <div class="pane card tutor-only blk"><h3>Conversación libre</h3><p class="small muted">La misma situación, pero abierta: el tutor responde a lo que tú digas y corrige tus errores.</p><button class="btn sm" data-free>Conversar con el tutor</button></div>
        <div class="pane card"><h3>Consolida</h3><p class="small muted">Haz los ejercicios de la lección para fijar lo aprendido.</p><button class="btn ghost sm" data-ex>Ir a los ejercicios</button></div>
      </div></section>`;
    body.querySelectorAll('[data-me]').forEach(b => b.onclick = () => { body.querySelectorAll('[data-me]').forEach(x => x.classList.toggle('on', x === b)); GM.roleplay(body.querySelector('[data-rp]'), d, b.dataset.me, (good, total, anchor) => markDone('usa', anchor)); });
    body.querySelector('[data-ex]').onclick = () => ctx.show('ejercicios');
    body.querySelector('[data-free]').onclick = () => {
      const sc = (GM.SCEN || []).find(s => s.lesson === L.id) || { id: 'l-' + L.id, lv: L.level, t: L.title_es, role: 'una persona amable que habla alemán y conoce bien esta situación', st: 'un estudiante que practica lo de esta lección: ' + L.goals.join(', '), lesson: L.id };
      GM._chat = Object.assign(GM._chat || { ask: [] }, { tab: 'conv', conv: sc, convTurns: [], autostart: true });
      location.hash = '#tutor';
    };
  }

  panel.innerHTML = `<section class="pane sec pathbox"><div class="row" style="align-items:center;flex-wrap:nowrap"><h2 style="margin:0;flex:1">Tu ruta de aprendizaje</h2><span class="chip lv" data-pc></span></div><p class="small muted" style="margin:4px 0 0">Aprendes como en la vida real: primero vives la situación, luego observas, comprendes la regla y la usas.</p><div class="steps" data-steps></div></section><div data-stepbody></div>`;
  const first = STEPS.find(s => !st.path[s[0]]);
  go(first ? first[0] : 'vive', false);
};

/* ---------- role-play «Tu turno» (enfoque comunicativo) ---------- */
GM.roleplay = (host, d, me, onDone) => {
  const sp = [...new Set(d.lines.map(l => l[0]))];
  let i = 0, good = 0, mine = 0, rec = null;
  const token = {}; host._rp = token;
  host.innerHTML = `<div class="dl stage" data-chat></div><div data-turn></div>`;
  const chat = host.querySelector('[data-chat]'), turn = host.querySelector('[data-turn]');
  const bubble = (who, de, es, mineB, extra = '') => {
    chat.insertAdjacentHTML('beforeend', `<div class="bub in ${mineB ? 'r' : ''}"><div class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><div style="flex:1"><div class="who">${esc(who)}${mineB ? ' · tú' : ''}</div><div class="de">${esc(de)}</div><div class="es">${esc(es)}</div>${extra}</div>${GM.aud(de)}</div></div>`);
  };
  const step = () => {
    if (rec) { rec.stop(); rec = null; }
    if (host._rp !== token) return;
    if (i >= d.lines.length) return finish();
    const [who, de, es] = d.lines[i];
    if (who !== me) {
      turn.innerHTML = '';
      chat.insertAdjacentHTML('beforeend', '<div class="typing" aria-hidden="true"><i></i><i></i><i></i></div>');
      setTimeout(() => {
        if (host._rp !== token) return;
        const ty = chat.querySelector('.typing'); if (ty) ty.remove();
        bubble(who, de, es, false); i++;
        if (GM.cap.audio !== 'none') GM.audio.speak(de);
        if (i < d.lines.length && d.lines[i][0] === me) return step();
        turn.innerHTML = `<div class="row" style="margin-top:10px"><button class="btn" data-go>${i < d.lines.length ? 'Continuar' : 'Terminar'}</button></div>`;
        turn.querySelector('[data-go]').onclick = step;
      }, reduce() ? 0 : 700);
      return;
    }
    mine++;
    const words = de.split(/\s+/);
    turn.innerHTML = `<div class="cue pane"><div class="small muted">Tu turno, ${esc(me)}. Di en alemán:</div><div class="cuees">«${esc(es)}»</div>
      <div class="row" style="margin:8px 0"><button class="btn ghost sm" data-hint>Pista</button><button class="btn ghost sm" data-opts>Ver opciones</button><span class="small muted de" data-ht></span></div><div data-ol></div>
      <textarea class="in" rows="2" data-tx placeholder="Escribe tu frase en alemán" autocomplete="off" spellcheck="false"></textarea>
      <div class="row" style="margin-top:8px"><button class="btn mic mic-only" data-say>${GM.icon('mic')} <span>Decirlo</span></button><button class="btn" data-check>Comprobar</button><button class="btn ghost" data-show>Mostrar la frase</button></div>
      <div data-fb aria-live="polite"></div></div>`;
    const tx = turn.querySelector('[data-tx]'), fb = turn.querySelector('[data-fb]');
    let hints = 0;
    turn.querySelector('[data-hint]').onclick = () => { hints = Math.min(words.length, hints + 2); turn.querySelector('[data-ht]').textContent = words.slice(0, hints).join(' ') + (hints < words.length ? ' …' : ''); };
    const next = () => `<div class="acts"><span class="sp"></span><button class="btn sm" data-cont>Continuar →</button></div>`;
    const done = (okFlag, html) => {
      turn.querySelectorAll('[data-check],[data-show],[data-say],[data-hint],[data-opts]').forEach(x => x.disabled = true); tx.disabled = true;
      turn.querySelector('[data-ol]').innerHTML = '';
      fb.innerHTML = html + next();
      const c = fb.querySelector('[data-cont]'); c.onclick = () => { bubble(me, de, es, true); i++; step(); }; c.focus({ preventScroll: true });
    };
    const evaluate = (text, how) => {
      const c = GM.compareSpeech(de, text), ok = c.score >= 0.75;
      if (ok) { good++; GM.fx.ok(); GM.addXP(5, fb); } else GM.fx.bad();
      done(ok, `<div class="fb ${ok ? 'ok' : 'bad'}"><div class="fbh">${ok ? '¡Bien dicho!' : 'Casi: compara con el modelo'}</div><div class="small muted" style="margin-top:4px">${how}: «${esc(text)}»</div><div class="heard">${c.html}</div><div class="row"><span class="small">Modelo:</span><b class="de">${esc(de)}</b>${GM.aud(de)}</div></div>`);
    };
    const others = shuffle([...new Set(d.lines.map(l => l[1]))].filter(x => x !== de)).slice(0, 2);
    let missed = false;
    turn.querySelector('[data-opts]').onclick = ev => {
      ev.currentTarget.disabled = true;
      const opts = shuffle([de, ...others]), ol = turn.querySelector('[data-ol]');
      ol.innerHTML = `<p class="small muted" style="margin:4px 0 0">¿Cuál de estas frases dirías?</p><div class="dopts">${opts.map((o, k) => `<button class="dopt de" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
      ol.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        if (opts[+b.dataset.k] !== de) { missed = true; b.classList.add('nope'); b.disabled = true; GM.fx.bad(); return; }
        if (!missed) { good++; GM.fx.ok(); GM.addXP(3, b); } else GM.fx.ok();
        done(!missed, `<div class="fb ${missed ? 'bad' : 'ok'}"><div class="fbh">${missed ? 'Esta es la frase' : '¡Eso es!'}</div><div class="row" style="margin-top:4px"><b class="de">${esc(de)}</b>${GM.aud(de)}</div><p class="small muted" style="margin:6px 0 0">Dila en voz alta. La próxima vez, intenta decirla sin opciones.</p></div>`);
      });
    };
    turn.querySelector('[data-check]').onclick = () => { const v = tx.value.trim(); if (!v) { tx.focus(); return; } evaluate(v, 'Escribiste'); };
    tx.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); turn.querySelector('[data-check]').click(); } });
    turn.querySelector('[data-show]').onclick = () => {
      fb.innerHTML = `<div class="fb" style="background:var(--pane2)"><div class="row"><b class="de">${esc(de)}</b>${GM.aud(de)}</div><p class="small muted" style="margin:6px 0 0">Dila en voz alta y evalúate con sinceridad:</p><div class="row" style="margin-top:6px"><button class="btn aq sm" data-g>Me salió bien</button><button class="btn ghost sm" data-b>Necesito practicar</button></div></div>`;
      fb.querySelector('[data-g]').onclick = () => { good++; GM.addXP(3, fb); done(true, `<div class="fb ok"><div class="fbh">Anotado como logrado.</div><div class="row"><b class="de">${esc(de)}</b></div></div>`); };
      fb.querySelector('[data-b]').onclick = () => done(false, `<div class="fb bad"><div class="fbh">Anotado para practicar.</div><div class="row"><b class="de">${esc(de)}</b></div></div>`);
    };
    const sayB = turn.querySelector('[data-say]');
    sayB.onclick = () => {
      if (rec) { rec.stop(); return; }
      GM.audio.stop();
      fb.innerHTML = '<p class="small muted">Escuchando… habla ahora.</p>';
      rec = GM.mic.start((t, partial) => { fb.innerHTML = `<p class="small muted">${esc(t)}${partial ? '…' : ''}</p>`; }, t => {
        rec = null; sayB.classList.remove('rec'); sayB.querySelector('span').textContent = 'Decirlo';
        if (t) evaluate(t, 'Dijiste'); else if (GM.cap.mic) fb.innerHTML = '<p class="small muted">No se reconoció ninguna palabra. Inténtalo de nuevo o escribe la frase.</p>'; else fb.innerHTML = '';
      });
      if (rec) { sayB.classList.add('rec'); sayB.querySelector('span').textContent = 'Detener'; }
    };
    setTimeout(() => { if (matchMedia('(hover:hover)').matches) tx.focus({ preventScroll: true }); }, 50);
    turn.scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
  };
  const finish = () => {
    const other = sp.find(w => w !== me);
    turn.innerHTML = `<div class="fb ok" style="margin-top:12px"><div class="fbh">Conversación terminada</div><p class="small" style="margin:4px 0 0">Dijiste bien <b>${good} de ${mine}</b> frases. ${good === mine ? '¡Excelente!' : 'Repite la escena para afianzar las que fallaste.'}</p><div class="acts"><button class="btn ghost sm" data-again>Repetir</button>${other ? `<button class="btn ghost sm" data-swap>Ser ${esc(other)}</button>` : ''}</div></div>`;
    turn.querySelector('[data-again]').onclick = () => GM.roleplay(host, d, me, onDone);
    const sw = turn.querySelector('[data-swap]'); if (sw) sw.onclick = () => GM.roleplay(host, d, other, onDone);
    GM.S.stats.dlg = (GM.S.stats.dlg || 0) + 1; GM.logAct('dialogo', `Conversación: ${d.title} (${good} de ${mine} bien)`, location.hash); GM.addXP(10, turn); onDone && onDone(good, mine, turn);
  };
  step();
};

GM.boot();
GM.applyTheme();
})();
