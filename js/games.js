'use strict';
/* German Master · juegos: Artikel-Blitz, Parejas, Verbo veloz y Dictado */
(() => {
const { $, $$, esc, shuffle, norm } = GM;
const V = GM.views;
const PERS = ['ich', 'du', 'er / sie / es', 'wir', 'ihr', 'sie / Sie'];
const nounsOf = ls => ls.flatMap(L => L.vocab.flatMap(g => g.items.filter(it => it.k === 'n' && ['der', 'die', 'das'].includes(it.art)).map(it => ({ it, L }))));
const verbsOf = ls => [...new Set(ls.flatMap(L => L.vocab.flatMap(g => g.items.filter(it => it.k === 'v').map(it => it.w))))].filter(w => GM.V[w] && GM.V[w].pres && GM.V[w].pres.length === 6);
const pairText = it => it.k === 'n' ? it.art + ' ' + it.w : it.w;
const pairEs = it => it.k === 'v' ? ((GM.V[it.w] || {}).es || '') : it.es;
const pairsOf = ls => ls.flatMap(L => L.vocab.flatMap(g => g.items.map(it => ({ it, L, de: pairText(it), es: pairEs(it) })))).filter(x => x.es && x.es.length <= 30 && x.de.length <= 26);
const firstEs = s => String(s || '').split(/[;,]/)[0].trim();
/* mascotas del género: cada artículo tiene una casa con un animal de ese mismo género */
const HOUSES = [
  { a: 'der', emo: '🦁', m: 'der Löwe', es: 'el león', acts: ['duerme sobre', 'ruge junto a', 'juega con'] },
  { a: 'die', emo: '🐈', m: 'die Katze', es: 'la gata', acts: ['se esconde detrás de', 'juega con', 'duerme sobre'] },
  { a: 'das', emo: '🐎', m: 'das Pferd', es: 'el caballo', acts: ['salta sobre', 'come al lado de', 'lleva en el lomo'] }];
GM.HOUSES = HOUSES;
const sceneOf = (h, it) => `Imagina: ${h.es} ${h.acts[Math.floor(Math.random() * h.acts.length)]} ${firstEs(it.es)}.`.replace(/ a el /g, ' al ').replace(/ de el /g, ' del ');
const SCOPES = [['mine', 'Mis lecciones'], ['A1', 'A1'], ['A2', 'A2'], ['all', 'Todo']];
function lessonsFor(scope) {
  const Ls = GM.C.lessons;
  if (scope === 'A1' || scope === 'A2') return Ls.filter(l => l.level === scope);
  if (scope === 'all') return Ls;
  const mine = Ls.filter(l => GM.S.lessons[l.id]);
  return mine.length >= 2 ? mine : Ls.filter(l => l.level === 'A1').slice(0, 4);
}
const GAMES = [
  { id: 'artikel', name: 'Artikel-Blitz', es: '¿der, die o das? Todos los que puedas en 60 segundos.', icon: 'bolt', ok: ls => nounsOf(ls).length >= 8, unit: 'aciertos' },
  { id: 'parejas', name: 'Parejas', es: 'Une cada palabra alemana con su traducción, lo más rápido posible.', icon: 'cards', ok: ls => pairsOf(ls).length >= 18, unit: 's', low: true },
  { id: 'verbos', name: 'Verbo veloz', es: 'Elige la forma correcta del verbo contra reloj.', icon: 'verbos', ok: ls => verbsOf(ls).length >= 4, unit: 'aciertos' },
  { id: 'dictado', name: 'Dictado', es: 'Escucha la palabra y escríbela bien.', icon: 'hoeren', ok: ls => pairsOf(ls).length >= 10, unit: 'de 10', audio: true },
  { id: 'casas', name: 'Casas del género', es: 'Lleva cada sustantivo a su casa —der, die o das— y asócialo con la mascota que vive en ella.', icon: 'inicio', ok: ls => nounsOf(ls).length >= 8, unit: 'de 12' }
];
const rec = id => (GM.S.games || (GM.S.games = {}))[id] || (GM.S.games[id] = { best: null, plays: 0 });
function saveRecord(id, val, low) {
  const r = rec(id); r.plays = (r.plays || 0) + 1;
  const g = GAMES.find(x => x.id === id); GM.logAct('juego', `Juego ${g ? g.name : id}: ${val} ${g ? g.unit : ''}`.trim(), '#juegos');
  const better = r.best == null || (low ? val < r.best : val > r.best);
  if (better && val > 0) r.best = val;
  GM.save(); GM.checkAch();
  return better && val > 0 && r.plays > 1;
}

GM.GAMES = GAMES;
GM.gameOK = g => g.ok(lessonsFor(GM.S.settings.gscope || 'mine')) && !(g.audio && GM.cap.audio === 'none');
V.juegos = main => {
  const st = GM.S.settings; st.gscope = st.gscope || 'mine';
  let timers = [];
  GM.cleanup = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); cancelAnimationFrame(t); }); timers = []; document.onkeydown = null; };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  function hub() {
    GM.cleanup();
    const ls = lessonsFor(st.gscope);
    main.innerHTML = `<div class="head"><div><h1>Juegos</h1><p>Partidas cortas para practicar vocabulario, artículos y verbos. Ganas XP y cada palabra que fallas pasa a tu repaso.</p></div>
      <div class="seg" role="group" aria-label="Palabras de">${SCOPES.map(([k, l]) => `<button data-act="gscope" data-k="${k}" class="${st.gscope === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <p class="small muted" style="margin:-8px 0 14px">${st.gscope === 'mine' ? `Con el vocabulario de ${ls.length === GM.C.lessons.filter(l => GM.S.lessons[l.id]).length ? 'las ' + ls.length + ' lecciones que empezaste' : 'las primeras lecciones de A1'}.` : `Con el vocabulario de ${st.gscope === 'all' ? 'todo el curso' : 'todo ' + st.gscope}.`}</p>
      <div class="ghub">${GAMES.map(g => { const r = rec(g.id), can = g.ok(ls) && !(g.audio && GM.cap.audio === 'none'); return `<button class="pane gcardh" data-act="gplay" data-g="${g.id}" ${can ? '' : 'disabled'}><div class="gi">${GM.icon(g.icon)}</div><div><h3>${g.name}</h3><div class="es">${g.es}</div>${r.best != null ? `<div class="rec">${GM.icon('trophy')} Récord: ${r.best} ${g.unit}</div>` : ''}${g.audio && GM.cap.audio === 'none' ? '<div class="tiny muted">Necesita audio en alemán, que este navegador no tiene.</div>' : !g.ok(ls) ? '<div class="tiny muted">Necesita más palabras: elige otro grupo.</div>' : ''}</div></button>`; }).join('')}</div>`;
  }
  GM.viewActs.gscope = b => { st.gscope = b.dataset.k; GM.save(); hub(); };
  GM.viewActs.gplay = b => start(b.dataset.g);
  GM.onCap = () => { if (main.querySelector('.ghub')) hub(); };
  function frame(g, inner) {
    main.innerHTML = `<div class="head"><div><div class="kick"><a href="#juegos" data-act="gback">← Juegos</a></div><h1>${g.name}</h1></div></div><section class="pane game" data-game>${inner}</section>`;
    return main.querySelector('[data-game]');
  }
  GM.viewActs.gback = () => hub();
  function countdown(box, go) {
    const ov = document.createElement('div'); ov.className = 'count3'; box.appendChild(ov);
    let n = 3; const tick = () => { if (n === 0) { ov.remove(); go(); return; } ov.innerHTML = `<span>${n}</span>`; GM.fx.tick(); n--; later(tick, 650); };
    tick();
  }
  function results(g, box, html, again) {
    box.innerHTML = `<div class="gres">${html}<div class="row" style="justify-content:center;margin-top:18px"><button class="btn" data-again>Jugar otra vez</button><button class="btn ghost" data-act="gback">Otros juegos</button></div></div>`;
    box.querySelector('[data-again]').onclick = again;
  }
  function timerRun(box, secs, onEnd) {
    const bar = box.querySelector('[data-tbar]'), t0 = performance.now(), dur = secs * 1000;
    const loop = t => { const left = dur - (t - t0); bar.style.transform = `scaleX(${Math.max(0, left / dur)})`; box.classList.toggle('hurry', left < 10000); if (left <= 0) { onEnd(); return; } timers.push(requestAnimationFrame(loop)); };
    timers.push(requestAnimationFrame(loop));
  }
  const head = () => `<div class="ghead"><div class="gstat"><b data-score>0</b><span>puntos</span></div><div class="gtimer" aria-hidden="true"><i data-tbar></i></div><div class="gstat"><b data-combo>x0</b><span>combo</span></div></div>`;
  function bumpStat(el, txt) { el.textContent = txt; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

  /* ---- Artikel-Blitz ---- */
  function artikel() {
    const g = GAMES[0], pool = shuffle(nounsOf(lessonsFor(st.gscope)));
    const box = frame(g, `${head()}<div class="gstage"><div class="gword" data-card></div></div>
      <div class="gbtns">${['der', 'die', 'das'].map((a, k) => `<button class="gbtn ${a}" data-a="${a}"><b>${a}</b><small>${['masculino', 'femenino', 'neutro'][k]}</small><kbd>${k + 1}</kbd></button>`).join('')}</div>
      <p class="tiny muted" style="text-align:center;margin:0">También puedes usar las teclas 1, 2 y 3.</p>`);
    let i = 0, score = 0, combo = 0, best = 0, wrong = [], over = false, lock = true;
    const cardEl = box.querySelector('[data-card]'), sEl = box.querySelector('[data-score]'), cEl = box.querySelector('[data-combo]');
    const cur = () => pool[i % pool.length];
    const show = () => { const { it } = cur(); cardEl.className = 'gword in'; cardEl.innerHTML = `<div class="w">${esc(it.w)}</div><div class="s">${esc(it.es)}</div>`; lock = false; };
    const answer = a => {
      if (lock || over) return; lock = true;
      const { it } = cur(), ok = a === it.art, btn = box.querySelector(`[data-a="${a}"]`);
      btn.classList.add(ok ? 'hit' : 'miss'); later(() => btn.classList.remove('hit', 'miss'), 280);
      if (ok) { score++; combo++; best = Math.max(best, combo); bumpStat(sEl, score); bumpStat(cEl, 'x' + combo); combo % 5 ? GM.fx.ok() : GM.fx.combo(combo); cardEl.className = 'gword out'; i++; later(show, 230); }
      else {
        combo = 0; cEl.textContent = 'x0'; GM.fx.bad(); wrong.push(it); if (GM.srsAdd(it.cid)) GM.save('srs');
        cardEl.className = 'gword wrong'; cardEl.insertAdjacentHTML('beforeend', `<div class="ans ${it.art}">${it.art} ${esc(it.w)}</div>`); i++; later(show, 900);
      }
    };
    box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => answer(b.dataset.a));
    document.onkeydown = ev => { const k = { '1': 'der', '2': 'die', '3': 'das' }[ev.key]; if (k) answer(k); };
    const end = () => {
      if (over) return; over = true; lock = true; document.onkeydown = null;
      const total = score + wrong.length, newRec = saveRecord('artikel', score);
      GM.S.stats.artOk = (GM.S.stats.artOk || 0) + score; GM.addXP(score * 2 + 10, null);
      if (newRec || score >= 20) { GM.fx.win(); GM.confetti(); }
      results(g, box, `<div class="small muted">Puntuación</div><div class="big" data-big>0</div>${newRec ? `<div class="rec">${GM.icon('trophy')} ¡Nuevo récord!</div>` : ''}
        <p class="muted" style="margin-top:10px">${total ? `Precisión: ${Math.round(100 * score / total)} %. ` : ''}Mejor combo: x${best}. +${score * 2 + 10} XP</p>
        ${wrong.length ? `<div class="missed"><b class="small">Para recordar (ya están en tu repaso)</b>${[...new Map(wrong.map(w => [w.w, w])).values()].map(w => `<div><span>${GM.nounHTML(w)}</span><span class="muted">${esc(w.es)}</span></div>`).join('')}</div>` : ''}`, artikel);
      GM.countUp(box.querySelector('[data-big]'), score);
    };
    countdown(box, () => { show(); timerRun(box, 60, end); });
  }

  /* ---- Parejas ---- */
  function parejas() {
    const g = GAMES[1], all = shuffle(pairsOf(lessonsFor(st.gscope)));
    const seen = new Set(), pick = []; for (const x of all) { if (seen.has(x.de) || seen.has(x.es)) continue; seen.add(x.de); seen.add(x.es); pick.push(x); if (pick.length === 18) break; }
    const box = frame(g, `<div class="ghead"><div class="gstat"><b data-round>1</b><span>ronda</span></div><div class="small muted" style="text-align:center">Toca una palabra y luego su traducción</div><div class="gstat"><b data-time>0</b><span>segundos</span></div></div><div class="mcols" data-cols></div>`);
    const R = Math.min(3, Math.floor(pick.length / 6)) || 1;
    let round = 0, miss = 0, t0 = 0, sel = null, left = 0, done = false;
    const tEl = box.querySelector('[data-time]'), rEl = box.querySelector('[data-round]'), cols = box.querySelector('[data-cols]');
    const tick = () => { if (done) return; tEl.textContent = Math.floor((performance.now() - t0) / 1000); later(tick, 250); };
    const deal = () => {
      const set = pick.slice(round * 6, round * 6 + 6); left = set.length; sel = null;
      rEl.textContent = (round + 1) + '/' + R;
      const colDe = shuffle(set.map((x, k) => ({ k, t: x.de }))), colEs = shuffle(set.map((x, k) => ({ k, t: x.es })));
      cols.innerHTML = `<div class="mcol">${colDe.map(x => `<button class="mbtn de" data-k="${x.k}" data-s="de">${esc(x.t)}</button>`).join('')}</div><div class="mcol">${colEs.map(x => `<button class="mbtn" data-k="${x.k}" data-s="es">${esc(x.t)}</button>`).join('')}</div>`;
      cols.querySelectorAll('.mbtn').forEach(b => b.classList.add('pop'));
      cols.querySelectorAll('.mbtn').forEach(b => b.onclick = () => tap(b));
    };
    const tap = b => {
      if (b.classList.contains('gone') || b.classList.contains('good') || done) return;
      if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); GM.fx.flip(); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.k === b.dataset.k) {
        [a, b].forEach(x => x.classList.add('good')); GM.fx.ok(); left--;
        later(() => [a, b].forEach(x => x.classList.add('gone')), 380);
        if (!left) { round++; if (round < R) later(deal, 650); else later(end, 500); }
      } else { miss++; GM.fx.bad(); [a, b].forEach(x => { x.classList.add('nope'); later(() => x.classList.remove('nope'), 480); }); }
    };
    const end = () => {
      done = true; const secs = Math.max(1, Math.round((performance.now() - t0) / 1000));
      const stars = secs <= 75 && miss <= 2 ? 3 : secs <= 120 && miss <= 6 ? 2 : 1;
      const newRec = saveRecord('parejas', secs, true), xp = 15 + Math.max(0, 18 - miss);
      GM.addXP(xp, null); if (stars === 3 || newRec) { GM.fx.win(); GM.confetti(); }
      const star = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>`;
      results(g, box, `<div class="small muted">Tiempo</div><div class="big">${secs} s</div><div class="stars" aria-label="${stars} de 3 estrellas">${[1, 2, 3].map(k => star(k <= stars)).join('')}</div>${newRec ? `<div class="rec">${GM.icon('trophy')} ¡Nuevo récord!</div>` : ''}<p class="muted" style="margin-top:10px">${miss ? miss + (miss === 1 ? ' error' : ' errores') : 'Sin errores'}. +${xp} XP</p>`, parejas);
    };
    countdown(box, () => { t0 = performance.now(); tick(); deal(); });
  }

  /* ---- Verbo veloz ---- */
  function verbos() {
    const g = GAMES[2], ls = lessonsFor(st.gscope), vs = verbsOf(ls);
    /* Perfekt solo con verbos de auxiliar inequívoco (sin reflexivos ni verbos que admiten haben y sein) */
    const perfOk = ls.some(l => l.id >= 'a2-04') ? vs.filter(w => { const v = GM.V[w]; return v.perf && v.perf.length === 6 && (v.aux === 'h' || v.aux === 's') && !v.refl && !/haben|sein/.test(v.note || ''); }) : [];
    const box = frame(g, `${head()}<div class="gstage"><div class="gword" data-card></div></div><div class="gopts" data-opts></div>`);
    let score = 0, combo = 0, best = 0, wrong = [], over = false, lock = true, q = null;
    const cardEl = box.querySelector('[data-card]'), optEl = box.querySelector('[data-opts]'), sEl = box.querySelector('[data-score]'), cEl = box.querySelector('[data-combo]');
    const make = () => {
      const usePerf = perfOk.length && Math.random() < .35, w = shuffle(usePerf ? perfOk : vs)[0], v = GM.V[w], p = Math.floor(Math.random() * 6);
      const forms = usePerf ? v.perf : v.pres, right = forms[p];
      const pool = new Set(forms.filter(f => f !== right));
      if (usePerf) { const other = (v.aux === 's' ? GM.V.haben : GM.V.sein).pres[p] + ' ' + v.pp; pool.add(other); }
      shuffle(vs.filter(x => x !== w)).slice(0, 4).forEach(x => { const f = (usePerf && GM.V[x].perf && GM.V[x].perf.length === 6 ? GM.V[x].perf : GM.V[x].pres)[p]; if (f !== right) pool.add(f); });
      const opts = shuffle([right, ...shuffle([...pool]).slice(0, 3)]);
      return { w, v, p, right, opts, tense: usePerf ? 'Perfekt' : 'Präsens' };
    };
    const show = () => {
      q = make();
      cardEl.className = 'gword in';
      cardEl.innerHTML = `<span class="tag">${q.tense}</span><div class="w">${PERS[q.p]} · ${esc(q.w)}</div><div class="s">${esc(q.v.es)}</div>`;
      optEl.innerHTML = q.opts.map((o, k) => `<button class="gbtn" data-o="${esc(o)}"><span class="de" style="font-size:18px">${esc(o)}</span><kbd>${k + 1}</kbd></button>`).join('');
      optEl.querySelectorAll('[data-o]').forEach(b => b.onclick = () => answer(b));
      lock = false;
    };
    const answer = b => {
      if (lock || over) return; lock = true;
      const ok = b.dataset.o === q.right;
      b.classList.add(ok ? 'hit' : 'miss');
      if (ok) { score++; combo++; best = Math.max(best, combo); bumpStat(sEl, score); bumpStat(cEl, 'x' + combo); combo % 5 ? GM.fx.ok() : GM.fx.combo(combo); cardEl.className = 'gword out'; later(show, 260); }
      else {
        combo = 0; cEl.textContent = 'x0'; GM.fx.bad(); wrong.push(q);
        optEl.querySelectorAll('[data-o]').forEach(x => { if (x.dataset.o === q.right) x.classList.add('hit'); });
        cardEl.className = 'gword wrong'; later(show, 1100);
      }
    };
    document.onkeydown = ev => { const k = +ev.key; if (k >= 1 && k <= 4) { const b = optEl.querySelectorAll('[data-o]')[k - 1]; if (b) answer(b); } };
    const end = () => {
      if (over) return; over = true; lock = true; document.onkeydown = null;
      const newRec = saveRecord('verbos', score); GM.addXP(score * 2 + 10, null);
      if (newRec || score >= 20) { GM.fx.win(); GM.confetti(); }
      results(g, box, `<div class="small muted">Puntuación</div><div class="big" data-big>0</div>${newRec ? `<div class="rec">${GM.icon('trophy')} ¡Nuevo récord!</div>` : ''}<p class="muted" style="margin-top:10px">Mejor combo: x${best}. +${score * 2 + 10} XP</p>
        ${wrong.length ? `<div class="missed"><b class="small">Para recordar</b>${wrong.slice(0, 8).map(x => `<div><span>${PERS[x.p]} · ${esc(x.w)} (${x.tense})</span><b class="de">${esc(x.right)}</b></div>`).join('')}</div>` : ''}`, verbos);
      GM.countUp(box.querySelector('[data-big]'), score);
    };
    countdown(box, () => { show(); timerRun(box, 60, end); });
  }

  /* ---- Dictado ---- */
  function dictado() {
    const g = GAMES[3], items = shuffle(pairsOf(lessonsFor(st.gscope)).filter(x => x.de.split(' ').length <= 4)).slice(0, 10);
    const box = frame(g, `<div class="ghead"><div class="gstat"><b data-n>1/10</b><span>palabra</span></div><div class="small muted" style="text-align:center">Escucha y escribe lo que oyes</div><div class="gstat"><b data-score>0</b><span>aciertos</span></div></div>
      <div class="gstage" style="min-height:120px"><div class="row" style="justify-content:center"><button class="bigplay" data-play>${GM.icon('play')}<span>Escuchar</span></button><button class="btn ghost" data-slow>Más despacio</button></div></div>
      <div class="dict-in"><input class="in" data-in autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe aquí" aria-label="Lo que escuchaste"><button class="btn" data-ok>Comprobar</button></div>
      <div class="uml" data-uml>${['ä', 'ö', 'ü', 'ß'].map(c => `<button type="button" data-ch="${c}">${c}</button>`).join('')}</div><div data-fb></div>`);
    let i = 0, score = 0, answered = false; const miss = [];
    const inp = box.querySelector('[data-in]'), fb = box.querySelector('[data-fb]'), nEl = box.querySelector('[data-n]'), sEl = box.querySelector('[data-score]');
    const play = (btn, slow) => GM.audio.toggle(btn, items[i].de, { slow });
    box.querySelector('[data-play]').onclick = ev => play(ev.currentTarget, false);
    box.querySelector('[data-slow]').onclick = ev => play(ev.currentTarget, true);
    box.querySelectorAll('[data-ch]').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => { const s = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, s) + b.dataset.ch + inp.value.slice(inp.selectionEnd ?? s); inp.focus(); inp.setSelectionRange(s + 1, s + 1); }; });
    const check = () => {
      if (answered) { next(); return; }
      const v = inp.value.trim(); if (!v) { inp.focus(); return; }
      answered = true; const x = items[i], ok = norm(v) === norm(x.de) || (x.it.k === 'n' && norm(v) === norm(x.it.w));
      if (ok) { score++; bumpStat(sEl, score); GM.fx.ok(); } else { GM.fx.bad(); miss.push(x); if (x.it.cid && GM.srsAdd(x.it.cid)) GM.save('srs'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
      fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><div class="fbh">${ok ? '¡Correcto!' : 'Era otra cosa'}</div><div><b class="de">${x.it.k === 'n' ? GM.nounHTML(x.it) : esc(x.de)}</b> <span class="muted">${esc(x.es)}</span></div><div class="acts"><span class="sp"></span><button class="btn sm" data-next>${i < items.length - 1 ? 'Siguiente →' : 'Ver resultado'}</button></div></div>`;
      fb.querySelector('[data-next]').onclick = next; box.querySelector('[data-ok]').textContent = 'Siguiente';
    };
    const next = () => {
      i++; answered = false; fb.innerHTML = ''; inp.value = ''; box.querySelector('[data-ok]').textContent = 'Comprobar';
      if (i >= items.length) return end();
      nEl.textContent = (i + 1) + '/10'; inp.focus(); play(box.querySelector('[data-play]'), false);
    };
    box.querySelector('[data-ok]').onclick = check;
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); check(); } });
    const end = () => {
      const newRec = saveRecord('dictado', score); GM.addXP(score * 3, null);
      if (score === items.length) { GM.fx.win(); GM.confetti(); }
      results(g, box, `<div class="small muted">Aciertos</div><div class="big">${score}/${items.length}</div>${newRec ? `<div class="rec">${GM.icon('trophy')} ¡Nuevo récord!</div>` : ''}<p class="muted" style="margin-top:10px">+${score * 3} XP</p>${miss.length ? `<div class="missed"><b class="small">Para recordar</b>${miss.map(x => `<div><b class="de">${esc(x.de)}</b><span class="muted">${esc(x.es)}</span></div>`).join('')}</div>` : ''}`, dictado);
    };
    inp.focus();
  }
  /* ---- Casas del género: técnica asociativa con mascotas ---- */
  function casas() {
    const g = GAMES.find(x => x.id === 'casas');
    const seen = new Set(); let nouns = nounsOf(lessonsFor(st.gscope)).filter(x => !seen.has(x.it.w) && seen.add(x.it.w));
    const pics = nouns.filter(x => GM.pic && GM.pic(x.it.w)); if (pics.length >= 12) nouns = pics;
    const round = shuffle(nouns).slice(0, 12), miss = [];
    let k = 0, score = 0, streak = 0, lock = false;
    const box = frame(g, `<div class="ghead"><div class="gstat"><b data-score>0</b><span>aciertos</span></div><p class="small muted" style="margin:0;text-align:center">¿En qué casa vive? Cada mascota tiene el mismo artículo que su casa.</p><div class="gstat"><b data-n>1/${round.length}</b><span>palabra</span></div></div><div data-body></div>`);
    const body = box.querySelector('[data-body]'), sEl = box.querySelector('[data-score]'), nEl = box.querySelector('[data-n]');
    const ask = () => {
      if (k >= round.length) return end();
      const it = round[k].it; nEl.textContent = (k + 1) + '/' + round.length; lock = false;
      const pic = GM.pic ? GM.pic(it.w) : '';
      body.innerHTML = `<div class="gstage"><div class="gword ncard in">${pic ? `<span class="bigpic" aria-hidden="true">${pic}</span>` : ''}<div class="w">${esc(it.w)}</div><div class="s">${esc(firstEs(it.es))}</div></div></div>
        <div class="houses">${HOUSES.map((h, j) => `<button class="house ${h.a}" data-h="${h.a}"><kbd>${j + 1}</kbd><span class="hemo" aria-hidden="true">${h.emo}</span><b>${h.a}</b><small>${h.m}</small></button>`).join('')}</div><div data-fb aria-live="polite"></div>`;
      body.querySelectorAll('[data-h]').forEach(b => b.onclick = () => pick(b.dataset.h));
    };
    const pick = a => {
      if (lock || k >= round.length) return; lock = true;
      const it = round[k].it, h = HOUSES.find(z => z.a === it.art), ok = a === it.art;
      const T = GM.S.tags.artikel || (GM.S.tags.artikel = { ok: 0, bad: 0, lb: 0 }); if (ok) T.ok++; else { T.bad++; T.lb = Date.now(); }
      body.querySelectorAll('[data-h]').forEach(z => { z.disabled = true; z.classList.toggle('right', z.dataset.h === it.art); });
      const fb = body.querySelector('[data-fb]'), card = body.querySelector('.ncard'), img = `${h.emo} ${esc(sceneOf(h, it))}`;
      if (ok) {
        score++; streak++; bumpStat(sEl, score); streak % 5 ? GM.fx.ok() : GM.fx.combo(streak);
        card.classList.add('fly-' + it.art);
        fb.innerHTML = `<div class="fb ok"><div class="fbh"><span class="art ${it.art}">${it.art}</span> ${esc(it.w)}${streak >= 3 ? ' · racha de ' + streak : ''}</div><p class="small" style="margin:4px 0 0">${img}</p></div>`;
        later(() => { k++; ask(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 700 : 1400);
      } else {
        streak = 0; miss.push(it); GM.fx.bad(); if (GM.srsAdd(it.cid)) GM.save('srs');
        card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
        fb.innerHTML = `<div class="fb bad"><div class="fbh">Es <span class="art ${it.art}">${it.art}</span> ${esc(it.w)}</div><p class="small" style="margin:4px 0 0">Crea la imagen para recordarlo: ${img}</p><div class="acts"><span class="sp"></span><button class="btn sm" data-nx>Siguiente →</button></div></div>`;
        const nx = fb.querySelector('[data-nx]'); nx.onclick = () => { k++; ask(); }; nx.focus({ preventScroll: true });
      }
    };
    document.onkeydown = ev => { const a = { '1': 'der', '2': 'die', '3': 'das' }[ev.key]; if (a) pick(a); };
    const end = () => {
      document.onkeydown = null; GM.save();
      const newRec = saveRecord('casas', score), xp = score * 2 + 5; GM.addXP(xp, null);
      GM.fx.win(); if (score === round.length) GM.confetti();
      results(g, box, `<div class="small muted">Aciertos</div><div class="big" data-big>0</div>${newRec ? `<div class="rec">${GM.icon('trophy')} ¡Nuevo récord!</div>` : ''}<p class="muted" style="margin-top:10px">de ${round.length} palabras en su casa. +${xp} XP</p>
        ${miss.length ? `<div class="missed"><b class="small">Para recordar (ya están en tu repaso)</b>${miss.map(w => `<div><span>${GM.nounHTML(w)}</span><span class="muted">${esc(firstEs(w.es))}</span></div>`).join('')}</div>` : ''}`, casas);
      GM.countUp(box.querySelector('[data-big]'), score);
    };
    ask();
  }
  function start(id) { GM.cleanup(); GM.cleanup = () => { timers.forEach(t => { clearTimeout(t); cancelAnimationFrame(t); }); timers = []; document.onkeydown = null; }; ({ artikel, parejas, verbos, dictado, casas })[id](); window.scrollTo(0, 0); }
  if (GM._autostart) { const id = GM._autostart; GM._autostart = null; start(id); } else hub();
};
})();
