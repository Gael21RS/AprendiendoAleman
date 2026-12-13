'use strict';
/* German Master · motor de ejercicios: elección múltiple, huecos, ordenar, traducir, escuchar y hablar */
(() => {
const { esc, norm, shuffle, pct } = GM;
const TYPE = { mc: 'Elige la opción correcta', fill: 'Completa el hueco', order: 'Ordena las palabras', tr: 'Traduce al alemán', listen: 'Escucha y responde', speak: 'Escucha y repite' };
const SKILL = { lesen: 'Lesen · leer', hoeren: 'Hören · escuchar', schreiben: 'Schreiben · escribir', sprechen: 'Sprechen · hablar' };
GM.SKILL = SKILL; GM.TYPE = TYPE;
const PRAISE = ['¡Correcto!', '¡Muy bien!', '¡Exacto!', '¡Perfecto!'];
const pick = a => a[Math.floor(Math.random() * a.length)];
const joinToks = t => t.join(' ').replace(/\s+([?.!,;:])/g, '$1');
const stripHint = s => s.replace(/\s*\([^)]*\)\s*$/, '');
function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }

const Ex = GM.Ex = {};
Ex.answerText = e => e.type === 'mc' || e.type === 'listen' ? e.opts[e.ans] : e.type === 'order' ? joinToks(e.ans[0]) : e.type === 'speak' ? e.say : e.ans[0];
Ex.answerDe = e => e.type === 'fill' ? stripHint(e.q).replace('___', e.ans[0]) : e.type === 'order' ? joinToks(e.ans[0]) : e.type === 'tr' ? e.ans[0] : e.type === 'listen' || e.type === 'speak' ? e.say : '';
Ex.promptText = e => e.type === 'order' ? e.tokens.join(' / ') : e.type === 'speak' ? e.say : e.type === 'listen' ? e.q + ' (audio)' : e.q;
Ex.describe = e => {
  if (e.type === 'mc') return `Pregunta: ${e.q}\nOpciones: ${e.opts.join(' | ')}`;
  if (e.type === 'fill') return `Completar el hueco (___): ${e.q}`;
  if (e.type === 'order') return `Ordenar estas palabras para formar una frase: ${e.tokens.join(' / ')}`;
  if (e.type === 'tr') return `Traducir al alemán: ${e.q}`;
  if (e.type === 'listen') return `Audio en alemán: «${e.say}»\nPregunta: ${e.q}\nOpciones: ${e.opts.join(' | ')}`;
  return `Repetir en voz alta: ${e.say}`;
};
/* corrige un registro ya guardado como fallo cuando el estudiante o el tutor validan la respuesta */
Ex.fixRecord = (e, skill) => {
  const S = GM.S, r = S.ex[e.id]; if (r && r.bad > 0) { r.bad--; r.ok++; r.lastOk = true; }
  for (const t of e.tags || []) { const T = S.tags[t]; if (T && T.bad > 0) { T.bad--; T.ok++; } }
  const K = S.skills[skill || e.skill]; if (K && K.bad > 0) { K.bad--; K.ok++; }
  GM.save();
};
/* comparar texto escrito con las respuestas aceptadas */
Ex.match = (input, answers) => {
  const n = norm(input); if (!n) return { ok: false };
  for (const a of answers) if (norm(a) === n) {
    /* mayúsculas: se acepta, pero se avisa si una palabra empieza con mayúscula/minúscula distinta */
    const ws = String(input).trim().split(/\s+/), wa = String(a).trim().split(/\s+/);
    const capDiff = ws.length === wa.length && ws.some((w, i) => w[0] && wa[i][0] && w[0] !== wa[i][0] && w[0].toLowerCase() === wa[i][0].toLowerCase());
    return { ok: true, ans: a, caseNote: capDiff ? a : '' };
  }
  const best = answers.map(a => lev(n, norm(a))).reduce((x, y) => Math.min(x, y), 99);
  return { ok: false, close: best > 0 && best <= 1 && n.length >= 4 };
};

const umlHTML = `<div class="uml" role="group" aria-label="Letras especiales">${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(c => `<button type="button" data-ch="${c}" aria-label="Escribir ${c}">${c}</button>`).join('')}</div>`;
function wireUml(card) {
  let last = null;
  card.addEventListener('focusin', ev => { if (ev.target.matches('input,textarea')) last = ev.target; });
  card.querySelectorAll('.uml button').forEach(b => {
    b.addEventListener('mousedown', ev => ev.preventDefault());
    b.addEventListener('click', () => {
      const t = last || card.querySelector('input,textarea'); if (!t || t.disabled) return;
      const s = t.selectionStart ?? t.value.length, en = t.selectionEnd ?? t.value.length;
      t.value = t.value.slice(0, s) + b.dataset.ch + t.value.slice(en); t.focus(); t.setSelectionRange(s + 1, s + 1);
    });
  });
}

/* Explicación del tutor dentro de la tarjeta */
async function askWhy(e, ok, student, btn, out) {
  btn.disabled = true; out.textContent = 'Pensando…';
  const prompt = GM.tutor.rules() + '\n\nUn estudiante hizo este ejercicio de la app:\n' + Ex.describe(e) +
    '\nRespuesta correcta según la app: ' + Ex.answerText(e) + '\nRespuesta del estudiante: ' + (student || '(sin respuesta)') +
    '\nExplicación breve que da la app: ' + (e.expl || '—') + '\n\n' +
    (ok ? 'El estudiante acertó. Explica la regla que hay detrás en pocas frases y da un ejemplo nuevo con su traducción.'
      : 'Explica por qué la respuesta del estudiante no es correcta, cuál es la regla y da un ejemplo nuevo con su traducción. Si la respuesta del estudiante también fuera correcta, dilo con claridad.');
  try { await GM.tutor.ask(prompt, { onText: ({ text }) => { out.innerHTML = GM.md(text); } }); }
  catch (err) { const m = GM.tutor.errMsg(err); out.innerHTML = (err && err.text ? GM.md(err.text) : '') + (m ? '<p class="muted">' + esc(m) + '</p>' : ''); }
  btn.disabled = false;
}
/* El tutor decide si una traducción distinta de las de referencia es correcta */
async function tutorCheck(e, student) {
  const prompt = 'Eres corrector de alemán para hispanohablantes de nivel A1–A2.\n' +
    'Frase en español: «' + e.q + '»\nTraducciones de referencia aceptadas: ' + e.ans.map(a => '«' + a + '»').join(' | ') +
    '\nRespuesta del estudiante: «' + student + '»\n\n' +
    'Decide si la respuesta del estudiante es una traducción correcta y natural de la frase española. Acepta variantes válidas (otro orden de palabras correcto, sinónimos del nivel, ae/oe/ue/ss en lugar de ä/ö/ü/ß). ' +
    'No aceptes errores de gramática, de artículos, de terminaciones, de orden del verbo, de ortografía ni sustantivos en minúscula. Si dudas, marca la respuesta como incorrecta.\n' +
    'Responde solo con JSON: {"correct": true o false, "corrected": "la frase del estudiante corregida en alemán", "explanation": "explicación breve en español, máximo dos frases"}';
  return GM.tutor.json(prompt);
}

/**
 * Monta un ejercicio. o: { deferred (examen: sin corrección inmediata), record (por defecto true),
 * onNext, onResult(ctl), onChange(ctl), playLimit }
 */
Ex.mount = function (host, e, o = {}) {
  const deferred = !!o.deferred, doRec = o.record !== false;
  const ctl = { e, result: null, answer: '', skill: e.skill, revealed: false };
  const card = document.createElement('section'); card.className = 'excard pane' + (e.lesson ? ' lc l-' + e.lesson : '');
  const tags = (e.tags || []).filter(t => t !== 'wortschatz' && GM.C.tags[t]).slice(0, 2).map(t => `<span class="chip lil">${esc(GM.C.tags[t])}</span>`).join('');
  card.innerHTML = `<div class="exk">${o.num ? `<span class="tasknum" aria-label="Ejercicio ${o.num}">${o.num}</span>` : ''}<span>${TYPE[e.type] || ''}</span><span class="chip">${GM.icon(e.skill)}${SKILL[e.skill] || ''}</span>${tags}</div><div class="exbody"></div><div class="fbwrap"></div>`;
  host.appendChild(card);
  const body = card.querySelector('.exbody'), fbw = card.querySelector('.fbwrap');
  const q = s => card.querySelector(s), qa = s => [...card.querySelectorAll(s)];

  function finish(ok, extra = {}) {
    ctl.result = Object.assign({ ok, self: false }, extra);
    if (doRec) GM.record(e, ok, { self: !!extra.self, skill: ctl.skill, at: card });
    o.onResult && o.onResult(ctl);
    if (!deferred) { feedback(); if (!(extra.self && !ok)) anim(ok); } else if (o.onChange) o.onChange(ctl);
  }
  function anim(ok) { card.classList.remove('okpop', 'shake'); void card.offsetWidth; card.classList.add(ok ? 'okpop' : 'shake'); ok ? GM.fx.ok() : GM.fx.bad(); }
  function feedback() {
    ctl.revealed = true;
    const r = ctl.result || { ok: false, none: true }, ok = r.ok;
    const de = Ex.answerDe(e), right = Ex.answerText(e);
    let head = r.self ? (ok ? 'Bien: lo marcaste como logrado' : 'Anotado: lo repasarás más adelante') : ok ? (r.override ? 'Aceptada' : pick(PRAISE)) : r.none ? 'Sin responder' : 'No es correcto';
    const showRight = (!ok || r.caseNote || e.type === 'tr') && e.type !== 'speak';
    const alts = e.type === 'tr' && e.ans.length > 1 ? `<div class="small muted">También se acepta: ${e.ans.slice(1).map(a => '«' + esc(a) + '»').join(', ')}</div>` : '';
    fbw.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}" role="status"><div class="fbh">${head}</div>
      ${showRight ? `<div class="row" style="margin-top:4px"><span>${ok ? 'Forma de referencia' : 'Respuesta correcta'}: <b class="de">${esc(right)}</b></span>${de ? GM.aud(de, 'Escuchar la respuesta') : ''}</div>${alts}` : ''}
      ${r.caseNote ? `<div class="small" style="margin-top:4px">Ojo con las mayúsculas: se escribe «${esc(r.caseNote)}». En alemán los sustantivos van siempre con mayúscula.</div>` : ''}
      ${r.close && !ok ? '<div class="small" style="margin-top:4px">Estuviste cerca: compara letra por letra.</div>' : ''}
      ${r.tutorNote ? `<div class="tout">${GM.md(r.tutorNote)}</div>` : ''}
      ${e.type === 'listen' ? `<div class="small" style="margin-top:6px">Transcripción: <span class="de">${esc(e.say)}</span></div>` : ''}
      ${e.expl ? `<p class="small" style="margin:8px 0 0">${esc(e.expl)}</p>` : ''}
      <div class="acts">
        ${e.type === 'tr' && !ok && !r.none ? '<button class="btn ghost sm" data-own>Mi respuesta también es correcta</button><button class="btn ghost sm tutor-only" data-tcheck>Que el tutor la revise</button>' : ''}
        ${e.type !== 'speak' ? `<button class="btn ghost sm tutor-only" data-why>${ok ? 'Explícamelo más' : '¿Por qué? Pregunta al tutor'}</button>` : ''}
        <span class="sp"></span>${o.onNext ? '<button class="btn sm" data-next>Siguiente →</button>' : ''}
      </div><div class="tout" data-out></div></div>`;
    const out = fbw.querySelector('[data-out]');
    const why = fbw.querySelector('[data-why]'); if (why) why.onclick = () => askWhy(e, ok, ctl.answer, why, out);
    const own = fbw.querySelector('[data-own]');
    if (own) own.onclick = () => { if (doRec || ctl.recorded) Ex.fixRecord(e, ctl.skill); if (doRec) GM.addXP(10, card); ctl.result = Object.assign({}, ctl.result, { ok: true, override: 'self' }); o.onChange && o.onChange(ctl); feedback(); GM.toast('Marcada como correcta por ti.'); };
    const tc = fbw.querySelector('[data-tcheck]');
    if (tc) tc.onclick = async () => {
      tc.disabled = true; out.textContent = 'El tutor está revisando tu frase…';
      try {
        const v = await tutorCheck(e, ctl.answer);
        if (v && v.correct === true) { if (doRec || ctl.recorded) Ex.fixRecord(e, ctl.skill); if (doRec) { GM.addXP(10, card); anim(true); } ctl.result = Object.assign({}, ctl.result, { ok: true, override: 'tutor', tutorNote: '**El tutor la acepta.** ' + String(v.explanation || '') }); o.onChange && o.onChange(ctl); feedback(); }
        else { out.innerHTML = GM.md('**El tutor no la acepta.** ' + String((v && v.explanation) || '') + (v && v.corrected ? '\n\nCorrección: **' + String(v.corrected) + '**' : '')); tc.remove(); }
      } catch (err) { out.textContent = GM.tutor.errMsg(err); tc.disabled = false; }
    };
    const nx = fbw.querySelector('[data-next]'); if (nx) { nx.onclick = () => o.onNext(); setTimeout(() => nx.focus({ preventScroll: true }), 30); }
    if (e.type === 'mc' || e.type === 'listen') markOpts();
  }
  ctl.reveal = () => { if (!ctl.result) { ctl.result = { ok: false, none: true }; } lock(); feedback(); };
  function lock() { qa('input,textarea,.opt,.tok,[data-check],[data-reset],[data-mic],[data-good],[data-bad],[data-selfmode]').forEach(x => { x.disabled = true; }); }

  /* --- elección múltiple y comprensión auditiva --- */
  let order = null, chosen = null;
  function markOpts() { qa('.opt').forEach(b => { const i = +b.dataset.i; b.classList.toggle('ok', i === e.ans); b.classList.toggle('bad', i === chosen && i !== e.ans); b.disabled = true; }); }
  function optsHTML() {
    order = e.opts.map((_, i) => i);
    if (!e.opts.some(x => /anteriores|todas las|ninguna/i.test(x))) order = shuffle(order);
    return `<div class="opts">${order.map(i => `<button class="opt" data-i="${i}">${esc(e.opts[i])}</button>`).join('')}</div>`;
  }
  function wireOpts() {
    qa('.opt').forEach(b => b.onclick = () => {
      chosen = +b.dataset.i; ctl.answer = e.opts[chosen];
      if (deferred) { qa('.opt').forEach(x => x.classList.toggle('sel', x === b)); qa('.opt').forEach(x => x.setAttribute('aria-pressed', x === b)); ctl.result = { ok: chosen === e.ans }; o.onChange && o.onChange(ctl); return; }
      lock(); finish(chosen === e.ans);
    });
  }

  if (e.type === 'mc') {
    body.innerHTML = `<div class="exq">${esc(e.q)}</div>${optsHTML()}`;
    wireOpts();
  }

  else if (e.type === 'listen') {
    let plays = 0, shown = false; const lim = o.playLimit || 0;
    body.innerHTML = `<div class="listen audio-only"><button class="bigplay" data-play>${GM.icon('play')}<span>Escuchar</span></button><button class="btn ghost" data-slow>Más despacio</button><span class="small muted" data-plays></span></div>
      <div class="box note noaudio"><b class="t">Sin audio</b>Este navegador no tiene una voz alemana disponible. <button class="btn ghost sm" data-text>Mostrar el texto</button> (contará como lectura, no como audición).</div>
      <div class="read" data-tx hidden></div>
      <div class="exq">${esc(e.q)}</div>${optsHTML()}`;
    const playsEl = q('[data-plays]');
    const play = (b, slow) => {
      if (lim && plays >= lim) { GM.toast('Ya escuchaste el audio ' + lim + ' veces.'); return; }
      plays++; if (lim) { playsEl.textContent = 'Reproducciones: ' + plays + ' de ' + lim; if (plays >= lim) { q('[data-play]').disabled = true; q('[data-slow]').disabled = true; } }
      GM.audio.toggle(b, e.say, { slow });
    };
    q('[data-play]').onclick = ev => play(ev.currentTarget, false);
    q('[data-slow]').onclick = ev => play(ev.currentTarget, true);
    q('[data-text]').onclick = () => { if (shown) return; shown = true; ctl.skill = 'lesen'; const t = q('[data-tx]'); t.hidden = false; t.textContent = e.say; };
    wireOpts();
  }

  else if (e.type === 'fill') {
    const [a, b] = e.q.split('___');
    body.innerHTML = `<div class="exq de"><span>${esc(a)}</span><input class="gapin" aria-label="Escribe la palabra que falta" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><span>${esc(b || '')}</span></div>${umlHTML}
      ${deferred ? '' : '<div class="row"><button class="btn" data-check>Comprobar</button></div>'}`;
    const inp = q('.gapin'); wireUml(card);
    const check = () => {
      const v = inp.value.trim(); if (!v) { inp.focus(); return; }
      ctl.answer = v; const m = Ex.match(v, e.ans);
      lock(); finish(m.ok, { caseNote: m.caseNote, close: m.close });
    };
    if (deferred) inp.oninput = () => { ctl.answer = inp.value.trim(); const m = Ex.match(ctl.answer, e.ans); ctl.result = ctl.answer ? { ok: m.ok, caseNote: m.caseNote } : null; o.onChange && o.onChange(ctl); };
    else { q('[data-check]').onclick = check; inp.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); check(); } }); }
  }

  else if (e.type === 'tr') {
    body.innerHTML = `<div class="exq big">${esc(e.q)}</div><textarea class="in" rows="2" aria-label="Tu traducción al alemán" placeholder="Escribe la frase en alemán" autocomplete="off" autocapitalize="sentences" spellcheck="false"></textarea>${umlHTML}
      ${deferred ? '' : '<div class="row"><button class="btn" data-check>Comprobar</button></div>'}`;
    const ta = q('textarea'); wireUml(card);
    const check = () => {
      const v = ta.value.trim(); if (!v) { ta.focus(); return; }
      ctl.answer = v; const m = Ex.match(v, e.ans);
      lock(); finish(m.ok, { caseNote: m.caseNote, close: m.close });
    };
    if (deferred) ta.oninput = () => { ctl.answer = ta.value.trim(); const m = Ex.match(ctl.answer, e.ans); ctl.result = ctl.answer ? { ok: m.ok, caseNote: m.caseNote } : null; o.onChange && o.onChange(ctl); };
    else { q('[data-check]').onclick = check; ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); check(); } }); }
  }

  else if (e.type === 'order') {
    const toks = e.tokens.map((t, i) => ({ t, i }));
    let bank = toks.slice(), line = [];
    const keyOf = arr => arr.map(x => x.t.toLowerCase()).join(' ');
    const answers = e.ans.map(a => a.map(x => x.toLowerCase()).join(' '));
    if (toks.length > 2) { for (let k = 0; k < 12; k++) { bank = shuffle(toks); if (!answers.includes(keyOf(bank))) break; } }
    body.innerHTML = `<div class="exq hint">Toca las palabras en el orden correcto.</div><div class="ord" aria-label="Tu frase" aria-live="polite"></div><div class="bank"></div>
      <div class="row" style="margin-top:12px">${deferred ? '' : '<button class="btn" data-check disabled>Comprobar</button>'}<button class="btn ghost" data-reset>Empezar de nuevo</button></div>`;
    const ordEl = q('.ord'), bankEl = q('.bank');
    const draw = () => {
      ordEl.innerHTML = line.map((x, k) => `<button class="tok" data-l="${k}">${esc(x.t)}</button>`).join('');
      bankEl.innerHTML = bank.map((x, k) => `<button class="tok" data-b="${k}">${esc(x.t)}</button>`).join('');
      const ck = q('[data-check]'); if (ck) ck.disabled = bank.length > 0;
      ctl.answer = joinToks(line.map(x => x.t));
      if (deferred) { ctl.result = bank.length ? null : { ok: answers.includes(keyOf(line)) }; o.onChange && o.onChange(ctl); }
    };
    card.addEventListener('click', ev => {
      const b = ev.target.closest('.tok'); if (!b || b.disabled) return;
      if (b.dataset.b != null) line.push(bank.splice(+b.dataset.b, 1)[0]); else bank.push(line.splice(+b.dataset.l, 1)[0]);
      draw();
    });
    q('[data-reset]').onclick = () => { bank = bank.concat(line); line = []; draw(); };
    const ck = q('[data-check]'); if (ck) ck.onclick = () => { if (bank.length) return; lock(); finish(answers.includes(keyOf(line))); };
    draw();
  }

  else if (e.type === 'speak') {
    let attempts = 0, best = 0, rec = null;
    body.innerHTML = `<div class="exq"><div class="big de">${esc(e.say)}</div><div class="muted small">${esc(e.es || '')}</div></div>
      <div class="row audio-only"><button class="btn ghost" data-play>${GM.icon('play')} Escuchar</button><button class="btn ghost" data-slow>Más despacio</button></div>
      <div class="mic-only" style="flex-direction:column;gap:8px;margin-top:12px"><div class="row"><button class="btn mic" data-mic>${GM.icon('mic')} <span>Grabar mi voz</span></button><button class="btn ghost sm" data-selfmode>Prefiero autoevaluarme</button></div><div class="heard" data-heard aria-live="polite"></div></div>
      <div class="self-only" data-self style="margin-top:12px"><p class="small muted">Escucha el modelo, repite la frase en voz alta y evalúate con sinceridad:</p><div class="row"><button class="btn aq" data-good>Me salió bien</button><button class="btn ghost" data-bad>Necesito practicar</button></div></div>`;
    q('[data-play]').onclick = ev => GM.audio.toggle(ev.currentTarget, e.say);
    q('[data-slow]').onclick = ev => GM.audio.toggle(ev.currentTarget, e.say, { slow: true });
    const selfBox = q('[data-self]');
    q('[data-selfmode]').onclick = () => { selfBox.classList.remove('self-only'); q('.mic-only').remove(); };
    q('[data-good]').onclick = () => { if (ctl.result && !deferred) return; ctl.answer = '(autoevaluación)'; qa('[data-good],[data-bad]').forEach(x => x.disabled = true); finish(true, { self: true }); if (deferred) selfBox.insertAdjacentHTML('beforeend', '<p class="small ok">Anotado como logrado.</p>'); };
    q('[data-bad]').onclick = () => { if (ctl.result && !deferred) return; ctl.answer = '(autoevaluación)'; qa('[data-good],[data-bad]').forEach(x => x.disabled = true); finish(false, { self: true }); if (deferred) selfBox.insertAdjacentHTML('beforeend', '<p class="small">Anotado para practicar.</p>'); };
    const micBtn = q('[data-mic]'), heard = q('[data-heard]');
    micBtn.onclick = () => {
      if (rec) { rec.stop(); return; }
      GM.audio.stop();
      heard.innerHTML = '<span class="muted">Escuchando… habla ahora.</span>';
      rec = GM.mic.start((txt, partial) => { heard.innerHTML = '<span class="muted">' + esc(txt) + (partial ? '…' : '') + '</span>'; }, (txt, reason) => {
        rec = null; micBtn.classList.remove('rec'); micBtn.querySelector('span').textContent = 'Grabar otra vez';
        if (!GM.cap.mic) { selfBox.classList.remove('self-only'); const mo = q('.mic-only'); if (mo) mo.remove(); return; }
        if (!txt) { heard.innerHTML = '<span class="muted">No se reconoció ninguna palabra. Inténtalo de nuevo, un poco más cerca del micrófono.</span>'; return; }
        attempts++;
        const c = GM.compareSpeech(e.say, txt); best = Math.max(best, c.score);
        const p = Math.round(c.score * 100);
        heard.innerHTML = `<div>${c.html}</div><div class="small muted">Reconocido: «${esc(txt)}» · coincidencia ${p} %</div>` +
          (c.score >= 0.8 ? '<div class="small ok" style="color:var(--ok);font-weight:650">¡Bien pronunciado!</div>' : '<div class="small">Las palabras en rojo no se reconocieron. Escucha el modelo y vuelve a intentarlo.</div>') +
          '<div class="small muted">El reconocimiento de voz es una ayuda orientativa: a veces falla aunque la pronunciación sea buena.</div>';
        if (deferred) { ctl.answer = txt; ctl.result = { ok: best >= 0.8, score: best }; o.onChange && o.onChange(ctl); return; }
        if (c.score >= 0.8 && !ctl.result) finish(true, { score: best });
        else if (!ctl.result && attempts >= 1 && !fbw.innerHTML) {
          fbw.innerHTML = `<div class="acts" style="margin-top:12px"><span class="sp"></span>${o.onNext ? '<button class="btn ghost sm" data-skipnext>Continuar sin lograrlo</button>' : ''}</div>`;
          const sn = fbw.querySelector('[data-skipnext]'); if (sn) sn.onclick = () => { if (!ctl.result) { ctl.answer = txt; finish(false, { score: best }); } else o.onNext(); };
        }
      });
      if (rec) { micBtn.classList.add('rec'); micBtn.querySelector('span').textContent = 'Detener'; }
    };
  }

  /* Al pasar al siguiente: si quedó un intento oral sin cerrar, se registra como no logrado */
  ctl.finalize = () => { };
  return ctl;
};

/* ---------- Secuencia de ejercicios con resumen final ---------- */
Ex.run = function (host, list, o = {}) {
  let i = 0, combo = 0, maxCombo = 0; const results = [];
  host.innerHTML = `<div class="exwrap"><div class="exhead"><span class="small muted" data-pos style="font-variant-numeric:tabular-nums"></span><div class="bar"><i style="width:0%"></i></div><span class="combo" data-combo hidden>${GM.icon('flame')}<b></b></span>${o.exitHref ? `<a class="btn ghost sm" href="${o.exitHref}">Salir</a>` : ''}</div><div data-slot></div></div>`;
  const slot = host.querySelector('[data-slot]'), pos = host.querySelector('[data-pos]'), bar = host.querySelector('.bar i'), cEl = host.querySelector('[data-combo]');
  const onResult = c => {
    const r = c.result; if (!r || r.self) return;
    if (r.ok) {
      combo++; maxCombo = Math.max(maxCombo, combo);
      GM.S.stats.combo = Math.max(GM.S.stats.combo || 0, combo);
      if (combo >= 2) { cEl.hidden = false; cEl.querySelector('b').textContent = 'x' + combo; cEl.classList.remove('pop'); void cEl.offsetWidth; cEl.classList.add('pop'); }
      if (combo % 5 === 0) { setTimeout(() => GM.fx.combo(combo), 220); GM.addXP(5, cEl); GM.toast('¡Combo x' + combo + '! +5 XP de bonus'); }
    } else { combo = 0; cEl.hidden = true; }
  };
  function show() {
    if (i >= list.length) return done();
    pos.textContent = (i + 1) + ' / ' + list.length; bar.style.width = pct(i, list.length) + '%';
    slot.innerHTML = '';
    const ctl = Ex.mount(slot, list[i], { num: i + 1, onResult, onNext: () => { results[i] = ctl.result; i++; show(); slot.scrollIntoView({ block: 'nearest' }); } });
    const f = slot.querySelector('input,textarea'); if (f && matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true });
  }
  function done() {
    bar.style.width = '100%'; pos.textContent = list.length + ' / ' + list.length;
    const scored = [], wrong = []; let self = 0;
    list.forEach((e, k) => { const r = results[k]; if (!r) return; if (r.self) self++; else { scored.push(r); if (!r.ok) wrong.push(e); } });
    const okN = scored.filter(r => r.ok).length, p = pct(okN, scored.length);
    const sum = { p, ok: okN, total: scored.length, self, wrong, results, partial: !!o.partial, maxCombo };
    const extra = o.onFinish ? o.onFinish(sum) || '' : '';
    if (scored.length >= 4 && p === 100) { GM.fx.win(); GM.confetti(); } else if (p >= 60) GM.fx.win();
    const msg = !scored.length ? 'Terminaste la práctica.' : p >= 90 ? '¡Excelente trabajo!' : p >= 75 ? '¡Muy bien!' : p >= 60 ? 'Bien, sigue practicando.' : 'Te conviene repasar este tema.';
    slot.innerHTML = `<div class="pane card"><div class="row" style="gap:18px">${GM.ring(p, 96)}<div><h2>${msg}</h2><p class="muted" style="margin:4px 0 0">${scored.length ? `Aciertos: ${okN} de ${scored.length}` : ''}${self ? `. Autoevaluados: ${self}` : ''}</p>${maxCombo >= 2 ? `<p class="small" style="margin:6px 0 0;color:var(--gold-ink);font-weight:650;display:flex;align-items:center;gap:6px">${GM.icon('flame').replace('<svg', '<svg style="width:16px;height:16px"')} Mejor combo: x${maxCombo}</p>` : ''}</div></div>
      ${wrong.length ? `<h3 style="margin:18px 0 8px">Para repasar</h3><div class="grid" style="gap:8px">${wrong.map(e => `<div class="exl" style="grid-template-columns:minmax(0,1fr)"><span class="small muted">${esc(Ex.promptText(e))}</span><b class="de">${esc(Ex.answerText(e))}</b></div>`).join('')}</div><p class="small muted">Los ejercicios fallados de gramática se añadieron a tu repaso espaciado.</p>` : ''}
      <div class="row" style="margin-top:16px">${wrong.length ? '<button class="btn" data-retry>Repetir los fallados</button>' : ''}<button class="btn ghost" data-again>Hacer todo otra vez</button>${extra}</div></div>`;
    const rt = slot.querySelector('[data-retry]'); if (rt) rt.onclick = () => Ex.run(host, shuffle(wrong), Object.assign({}, o, { partial: true }));
    slot.querySelector('[data-again]').onclick = () => Ex.run(host, list, Object.assign({}, o, { partial: !!o.partial }));
  }
  show();
};
})();
