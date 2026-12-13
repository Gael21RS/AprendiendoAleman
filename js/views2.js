'use strict';
/* German Master · vistas: pronunciación, tutor, diccionario, exámenes, progreso y ajustes */
(() => {
const { $, $$, esc, norm, normEs, pct, shuffle, today } = GM;
const V = GM.views;

/* ---------- PRONUNCIACIÓN ---------- */
V.pronunciacion = main => {
  const topics = GM.C.lessons.flatMap(L => L.pron.map((p, i) => ({ L, p, i })));
  let sel = GM._pronSel ?? 0;
  const status = () => `<div class="row" style="gap:6px">${GM.cap.audio === 'none' ? '<span class="chip bad">Sin audio en este navegador</span>' : `<span class="chip ok">Audio: ${GM.cap.audio === 'claude' ? 'voz de Claude' : 'voz del navegador'}</span>`}${GM.cap.mic ? '<span class="chip ok">Micrófono: reconocimiento de voz activo</span>' : '<span class="chip">Sin reconocimiento de voz: autoevaluación</span>'}</div>`;
  function render() {
    const t = topics[sel];
    main.innerHTML = `<div class="head"><div><h1>Pronunciación</h1><p>Escucha el modelo (también más despacio), repite en voz alta y ${GM.cap.mic ? 'graba tu voz: verás qué palabras se reconocieron.' : 'evalúate. En Chrome, Edge o la app de escritorio de Claude puedes grabar tu voz.'}</p></div></div>
    <div data-status>${status()}</div>
    <div class="pane card" style="margin-top:14px"><div class="row"><div style="flex:1;min-width:220px"><h3>Sesión rápida</h3><p class="small muted" style="margin:0">10 palabras y frases al azar de las lecciones que empezaste.</p></div><button class="btn" data-act="pquick">Empezar</button></div><div data-quick></div></div>
    <div class="dsplit" style="margin-top:14px">
      <div class="pane card"><h3>Temas</h3><div class="dictl">${topics.map((x, k) => `<button class="dres ${k === sel ? 'on' : ''}" data-act="psel" data-k="${k}"><b>${esc(x.p.title)}</b><span class="tiny muted">${x.L.label}</span></button>`).join('')}</div></div>
      <div class="pane sec dpanel"><div class="kick">${t.L.label} · ${esc(t.L.title_de)}</div><h2>${esc(t.p.title)}</h2>${t.p.paras.map(x => `<p>${x}</p>`).join('')}
        <div class="voc">${t.p.words.map(([w, pr, es], wi) => `<div class="vi"><div><span class="w de">${esc(w)}</span><div class="pr">${esc(pr)}</div></div><div class="mean">${esc(es)}</div><div class="row" style="gap:6px;flex-wrap:nowrap">${GM.aud(w)}${GM.aud(w, 'Escuchar despacio', true)}<button class="btn ghost sm" data-act="ppr" data-w="${wi}">Practicar</button></div></div>`).join('')}</div>
        ${t.p.say.length ? `<h3 style="margin:16px 0 8px">Frases</h3><div class="exs">${t.p.say.map(([de, pr, es], k) => `<div class="exl">${GM.aud(de)}<div><div class="de">${esc(de)}</div><div class="pr">${esc(pr)}</div><div class="es">${esc(es)}</div><button class="btn ghost sm" style="margin-top:6px" data-act="ppr" data-y="${k}">Practicar</button></div></div>`).join('')}</div>` : ''}
        <p class="tiny muted" style="margin-top:14px">La pronunciación entre corchetes es aproximada (letras del español, la tilde marca la sílaba fuerte). La referencia es el audio.</p></div>
    </div>`;
  }
  GM.viewActs.psel = b => { sel = GM._pronSel = +b.dataset.k; const y = window.scrollY; render(); if (innerWidth < 900) $('.dpanel', main).scrollIntoView({ behavior: 'smooth' }); else window.scrollTo(0, y); };
  GM.viewActs.ppr = b => {
    const t = topics[sel], item = b.dataset.w != null ? t.p.words[+b.dataset.w] : t.p.say[+b.dataset.y];
    const e = { id: 'p:' + t.L.id + ':' + t.i + ':' + (b.dataset.w != null ? b.dataset.w : 'y' + b.dataset.y), type: 'speak', tags: ['aussprache'], skill: 'sprechen', say: item[0], es: item[2], expl: '' };
    const box = GM.modal('<h2 style="margin-bottom:12px">Practica la pronunciación</h2><div data-host></div>');
    GM.Ex.mount(box.querySelector('[data-host]'), e, {});
  };
  GM.viewActs.pquick = () => {
    const started = topics.filter(x => GM.S.lessons[x.L.id]);
    const pool = (started.length ? started : topics.slice(0, 4)).flatMap(x => x.p.words.map((w, k) => ({ x, w, k, s: 0 })).concat(x.p.say.map((w, k) => ({ x, w, k, s: 1 }))));
    const list = shuffle(pool).slice(0, 10).map(({ x, w, k, s }) => ({ id: 'p:' + x.L.id + ':' + x.i + ':' + (s ? 'y' : '') + k, type: 'speak', tags: ['aussprache'], skill: 'sprechen', say: w[0], es: w[2], expl: '' }));
    GM.Ex.run($('[data-quick]', main), list, { onFinish: () => '' });
  };
  GM.onCap = () => { const s = $('[data-status]', main); if (s) s.innerHTML = status(); };
  render();
};

/* ---------- TUTOR ---------- */
const SCEN = [
  { id: 'panaderia', lv: 'A1', t: 'En la panadería', role: 'el panadero o la panadera de una panadería en Alemania', st: 'un cliente que quiere comprar pan, bollos y algo de beber', lesson: 'a1-06' },
  { id: 'cafe', lv: 'A1', t: 'Pedir en una cafetería', role: 'el camarero o la camarera', st: 'un cliente que pide algo de comer y de beber y luego paga', lesson: 'a1-06' },
  { id: 'kurs', lv: 'A1', t: 'Conocer a alguien en el curso', role: 'otra persona del curso de alemán, de otro país', st: 'un estudiante que se presenta: nombre, origen, idiomas, trabajo o estudios', lesson: 'a1-02' },
  { id: 'weg', lv: 'A1', t: 'Preguntar el camino', role: 'una persona en la calle de una ciudad alemana', st: 'alguien que busca la estación de tren', lesson: 'a1-10' },
  { id: 'termin', lv: 'A1', t: 'Pedir una cita por teléfono', role: 'la recepcionista de una consulta médica', st: 'un paciente que pide una cita para esta semana', lesson: 'a1-12' },
  { id: 'freizeit', lv: 'A1', t: 'Quedar el fin de semana', role: 'un amigo o una amiga', st: 'alguien que propone hacer algo juntos el sábado', lesson: 'a1-08' },
  { id: 'arzt', lv: 'A2', t: 'En la consulta del médico', role: 'el médico o la médica', st: 'un paciente que explica qué le duele y desde cuándo', lesson: 'a2-07' },
  { id: 'wohnung', lv: 'A2', t: 'Visitar un piso de alquiler', role: 'la propietaria o el propietario de un piso', st: 'una persona interesada que pregunta por el piso', lesson: 'a2-03' },
  { id: 'hotel', lv: 'A2', t: 'Reservar un hotel', role: 'el recepcionista de un hotel', st: 'un viajero que quiere reservar una habitación', lesson: 'a2-05' },
  { id: 'wochenende', lv: 'A2', t: 'Contar el fin de semana', role: 'un compañero o una compañera de trabajo', st: 'alguien que cuenta qué hizo el fin de semana pasado (en Perfekt)', lesson: 'a2-04' },
  { id: 'job', lv: 'A2', t: 'Entrevista para un trabajo de estudiante', role: 'la jefa o el jefe de una cafetería', st: 'un estudiante que busca trabajo a tiempo parcial', lesson: 'a2-08' },
  { id: 'ropa', lv: 'A2', t: 'Comprar ropa', role: 'el dependiente o la dependienta de una tienda de ropa', st: 'un cliente que busca una prenda y pide otra talla o color', lesson: 'a2-10' }
];
const QUICK = ['¿Cuál es la diferencia entre Akkusativ y Dativ?', '¿Cuándo se usa haben y cuándo sein en el Perfekt?', '¿Cómo sé si un sustantivo es der, die o das?', 'Explícame los verbos separables con ejemplos.', '¿Qué diferencia hay entre weil y denn?', '¿Cómo se dice la hora en alemán?'];
function roleRules(s) {
  return `Vamos a hacer un juego de rol para que un estudiante hispanohablante practique alemán de nivel ${s.lv}.\nSituación: ${s.t}. Tú eres ${s.role}. El estudiante es ${s.st}.\n` +
    `Reglas:\n- Usa solo frases cortas y sencillas de nivel ${s.lv} (nada de B1: sin Genitiv, sin voz pasiva, sin oraciones de relativo).\n- Trata al estudiante como corresponde a la situación (Sie en situaciones formales, du con amigos).\n` +
    `- Escribe cada turno exactamente con este formato y nada más:\nDE: tu frase en alemán (una o dos oraciones)\nES: su traducción al español\nCORRECCIÓN: solo si el último mensaje del estudiante tenía errores: la frase correcta en alemán y una explicación muy breve en español\n` +
    `- Si el estudiante escribe en español o no sabe cómo decir algo, indícale en CORRECCIÓN cómo se dice en alemán y continúa.\n- Mantén la situación. Después de unos 8 intercambios, cierra la conversación de forma natural y añade una línea RESUMEN: con dos o tres consejos en español.\n- No inventes reglas. Si no estás seguro de una corrección, no la hagas.`;
}
function roleHTML(text) {
  const out = []; let rest = [];
  for (const line of String(text).split('\n')) {
    const m = line.match(/^\s*\**\s*(DE|ES|CORRECCI[OÓ]N|RESUMEN)\s*\**\s*:\s*\**\s*(.*)$/i);
    if (m) out.push([m[1].toUpperCase().replace('CORRECCION', 'CORRECCIÓN'), m[2].replace(/\*\*$/, '')]); else if (line.trim()) { if (out.length) out[out.length - 1][1] += ' ' + line.trim(); else rest.push(line); }
  }
  if (!out.length) return GM.md(text);
  return out.map(([k, v]) => k === 'DE' ? `<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><b class="de" style="flex:1">${esc(v)}</b>${GM.aud(v)}</div>` : k === 'ES' ? `<div class="muted small">${esc(v)}</div>` : `<div class="box ${k === 'RESUMEN' ? 'note' : 'tip'}" style="margin:8px 0 0"><b class="t">${k === 'RESUMEN' ? 'Resumen' : 'Corrección'}</b>${esc(v)}</div>`).join('');
}
GM.SCEN = SCEN;
V.tutor = main => {
  const st = GM._chat || (GM._chat = { tab: 'ask', ask: [], conv: null, convTurns: [] });
  let ctl = null;
  function render() {
    const tabs = [['ask', 'Preguntar'], ['fix', 'Corregir un texto'], ['conv', 'Conversación']];
    main.innerHTML = `<div class="head"><div><h1>Tutor</h1><p>Pregunta tus dudas de gramática, pide que corrijan un texto tuyo o practica conversaciones de situaciones reales. Las respuestas son en español y se limitan a A1 y A2.</p></div></div>
      ${GM.cap.tutor ? '' : `<div class="pane card" style="margin-bottom:14px"><h3>El tutor no está disponible en esta vista</h3><p class="small">${GM.inClaude ? 'El tutor usa Claude con tu propia cuenta. Funciona cuando abres German Master dentro de Claude y aceptas el permiso que se pide la primera vez. Si rechazaste el permiso, puedes cambiarlo en el menú Permisos del artefacto.' : 'Estás en la versión instalable, que funciona sin Claude. El tutor y la conversación libre usan Claude, así que solo funcionan cuando abres German Master dentro de Claude.'}</p><p class="small muted" style="margin:0">Mientras tanto, cada ejercicio trae su explicación, cada lección tiene una sección de errores frecuentes y los diálogos de las lecciones sirven para practicar situaciones reales.</p></div>`}
      <div class="seg" role="tablist">${tabs.map(([k, l]) => `<button data-act="ttab" data-k="${k}" class="${st.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div data-tp style="margin-top:14px"></div>`;
    ({ ask: tabAsk, fix: tabFix, conv: tabConv })[st.tab]($('[data-tp]', main));
  }
  const dis = GM.cap.tutor ? '' : 'disabled';
  function stopBtn(host) { return host.querySelector('[data-stop]'); }
  function chatUI(host, msgs, placeholder, extraTop = '') {
    host.innerHTML = `${extraTop}<div class="pane card"><div class="chat" data-chat aria-live="polite">${msgs}</div>
      <div class="composer"><textarea class="in" rows="2" placeholder="${placeholder}" data-in ${GM.cap.tutor ? '' : 'disabled'}></textarea>
      <button class="btn mic mic-only" data-dict title="Dictar en alemán" aria-label="Dictar en alemán" ${GM.cap.tutor ? '' : 'disabled'}>${GM.icon('mic')}</button>
      <button class="btn" data-send ${GM.cap.tutor ? '' : 'disabled'}>Enviar</button><button class="btn ghost" data-stop hidden>Detener</button></div>
      <div class="row" style="margin-top:8px"><span class="tiny muted" style="flex:1">Enter envía · Mayús + Enter salta de línea. Usa tu cuenta de Claude; las respuestas pueden contener errores.</span><button class="btn ghost sm" data-clear>Nueva conversación</button></div></div>`;
    const ta = host.querySelector('[data-in]'), chat = host.querySelector('[data-chat]');
    ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); host.querySelector('[data-send]').click(); } });
    const d = host.querySelector('[data-dict]'); let rec = null;
    d.onclick = () => {
      if (rec) { rec.stop(); return; }
      const base = ta.value ? ta.value.trim() + ' ' : '';
      rec = GM.mic.start((txt) => { ta.value = base + txt; }, () => { rec = null; d.classList.remove('rec'); });
      if (rec) d.classList.add('rec');
    };
    return { ta, chat };
  }
  async function stream(host, bubble, input, render2) {
    const send = host.querySelector('[data-send]'), stop = stopBtn(host);
    ctl = new AbortController(); send.disabled = true; stop.hidden = false; stop.onclick = () => ctl && ctl.abort();
    bubble.innerHTML = '<span class="muted">Pensando…</span>';
    let text = '';
    try { const r = await GM.tutor.ask(input, { cache: false, signal: ctl.signal, onText: u => { text = u.text; bubble.innerHTML = render2(text); } }); text = r.text; bubble.innerHTML = render2(text) + (r.truncated ? '<p class="tiny muted">Respuesta cortada por su longitud.</p>' : ''); }
    catch (err) { const m = GM.tutor.errMsg(err); text = err && err.text ? err.text : ''; bubble.innerHTML = (text ? render2(text) : '') + (m ? `<p class="small muted">${esc(m)}</p>` : (text ? '' : '<p class="small muted">Detenido.</p>')); if (!GM.cap.tutor) render(); }
    ctl = null; send.disabled = !GM.cap.tutor; stop.hidden = true;
    return text;
  }
  function tabAsk(host) {
    const msgs = st.ask.map(m => `<div class="msg ${m.role === 'user' ? 'u' : 'a'}">${m.role === 'user' ? esc(m.content) : GM.md(m.content)}</div>`).join('') || `<div class="msg a">¡Hola! Soy tu tutor de alemán. Pregúntame cualquier duda de A1 o A2, en español.</div>`;
    const { ta, chat } = chatUI(host, msgs, 'Escribe tu pregunta…', `<div class="row" style="margin-bottom:10px">${QUICK.map(q => `<button class="chip" style="cursor:pointer" data-q="${esc(q)}" ${dis}>${esc(q)}</button>`).join('')}</div>`);
    host.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { ta.value = b.dataset.q; host.querySelector('[data-send]').click(); });
    host.querySelector('[data-clear]').onclick = () => { st.ask = []; tabAsk(host); };
    host.querySelector('[data-send]').onclick = async () => {
      const v = ta.value.trim(); if (!v || ctl) return; ta.value = '';
      st.ask.push({ role: 'user', content: v });
      chat.insertAdjacentHTML('beforeend', `<div class="msg u">${esc(v)}</div><div class="msg a"></div>`);
      const bubble = chat.lastElementChild; bubble.scrollIntoView({ block: 'nearest' });
      const text = await stream(host, bubble, [{ role: 'user', content: GM.tutor.rules() }, ...st.ask.slice(-12)], GM.md);
      if (text) st.ask.push({ role: 'assistant', content: text }); else st.ask.pop();
    };
  }
  function tabFix(host) {
    host.innerHTML = `<div class="pane card"><h3>Corregir un texto en alemán</h3><p class="small muted">Pega o escribe un texto corto (un mensaje, un correo, una redacción de examen). El tutor te devuelve el texto corregido y te explica cada error.</p>
      <textarea class="in" rows="6" maxlength="2500" data-fixin placeholder="Hallo Anna, am Samstag ich habe Zeit…" ${dis}>${esc(st.fixText || '')}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn" data-send ${dis}>Corregir</button><button class="btn ghost" data-stop hidden>Detener</button><span class="tiny muted" data-count></span></div>
      <div class="tout" data-fixout style="margin-top:12px"></div></div>`;
    const ta = host.querySelector('[data-fixin]'), cnt = host.querySelector('[data-count]');
    const upd = () => { st.fixText = ta.value; const n = ta.value.trim().split(/\s+/).filter(Boolean).length; cnt.textContent = n ? n + ' palabras' : ''; };
    ta.oninput = upd; upd();
    host.querySelector('[data-send]').onclick = async () => {
      const v = ta.value.trim(); if (!v || ctl) return;
      const out = host.querySelector('[data-fixout]');
      await stream(host, out, GM.tutor.rules() + '\n\nCorrige este texto escrito por un estudiante de alemán. Responde con:\n1. **Texto corregido** (completo).\n2. **Errores**: una lista breve; para cada error, la forma incorrecta, la correcta y la regla en una frase.\n3. **Valoración**: una o dos frases sobre lo que ya hace bien y en qué practicar.\nSi el texto no tiene errores, dilo.\n\nTexto del estudiante:\n«' + v + '»', GM.md);
    };
  }
  function tabConv(host) {
    if (!st.conv) {
      const card = s => `<button class="pane lcard" style="text-align:left;border:1px solid var(--edge)" data-sc="${s.id}" ${dis}><div class="lnum">${s.lv}</div><h3>${esc(s.t)}</h3><p class="es">Tú: ${esc(s.st)}.</p></button>`;
      host.innerHTML = `<p class="small muted">Elige una situación. El tutor hace el otro papel en alemán sencillo, te da la traducción y corrige tus errores. ${GM.cap.mic ? 'Puedes escribir o dictar tus respuestas.' : ''}</p>
        <h3 style="margin:14px 0 8px">Nivel A1</h3><div class="grid g3">${SCEN.filter(s => s.lv === 'A1').map(card).join('')}</div>
        <h3 style="margin:18px 0 8px">Nivel A2</h3><div class="grid g3">${SCEN.filter(s => s.lv === 'A2').map(card).join('')}</div>
        <p class="small muted" style="margin-top:14px">Sin tutor también puedes practicar con los diálogos de las lecciones: escúchalos, oculta la traducción y repite cada frase.</p>`;
      host.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { st.conv = SCEN.find(s => s.id === b.dataset.sc); st.convTurns = []; tabConv(host); startConv(host); });
      return;
    }
    const s = st.conv;
    const msgs = st.convTurns.map(m => `<div class="msg ${m.role === 'user' ? 'u' : 'a'}">${m.role === 'user' ? esc(m.content) : roleHTML(m.content)}</div>`).join('');
    const { ta, chat } = chatUI(host, msgs, 'Responde en alemán…', `<div class="row" style="margin-bottom:10px"><div style="flex:1"><div class="kick">${s.lv} · Conversación</div><h3>${esc(s.t)}</h3></div><a class="btn ghost sm" href="#leccion-${s.lesson}">Ver la lección relacionada</a><button class="btn ghost sm" data-back>Otra situación</button></div>`);
    host.querySelector('[data-back]').onclick = () => { if (ctl) ctl.abort(); st.conv = null; tabConv(host); };
    host.querySelector('[data-clear]').onclick = () => { if (ctl) ctl.abort(); st.convTurns = []; tabConv(host); startConv(host); };
    host.querySelector('[data-send]').onclick = async () => {
      const v = ta.value.trim(); if (!v || ctl) return; ta.value = '';
      st.convTurns.push({ role: 'user', content: v });
      chat.insertAdjacentHTML('beforeend', `<div class="msg u">${esc(v)}</div><div class="msg a"></div>`);
      const bubble = chat.lastElementChild; bubble.scrollIntoView({ block: 'nearest' });
      const text = await stream(host, bubble, [{ role: 'user', content: roleRules(s) + '\n\nEmpieza tú la conversación.' }, ...st.convTurns.slice(-16)], roleHTML);
      if (text) st.convTurns.push({ role: 'assistant', content: text }); else st.convTurns.pop();
    };
    if (st.autostart && GM.cap.tutor && !ctl) { st.autostart = false; startConv(host); }
  }
  async function startConv(host) {
    if (!GM.cap.tutor) return;
    const chat = host.querySelector('[data-chat]');
    chat.insertAdjacentHTML('beforeend', '<div class="msg a"></div>');
    const text = await stream(host, chat.lastElementChild, roleRules(st.conv) + '\n\nEmpieza tú la conversación.', roleHTML);
    if (text) st.convTurns.push({ role: 'assistant', content: text });
  }
  GM.viewActs.ttab = b => { if (ctl) ctl.abort(); st.tab = b.dataset.k; render(); };
  let had = GM.cap.tutor;
  GM.onCap = () => { if (GM.cap.tutor !== had && !ctl) { had = GM.cap.tutor; render(); } };
  GM.cleanup = () => { if (ctl) ctl.abort(); };
  render();
};

/* ---------- DICCIONARIO ---------- */
V.diccionario = main => {
  const f = GM._dict || (GM._dict = { q: '', lv: '', k: '', sel: null });
  main.innerHTML = `<div class="head"><div><h1>Diccionario</h1><p>${GM.D.length} palabras de A1 y A2, de alemán a español y al revés. Sustantivos con artículo y plural; verbos con su conjugación, Partizip II y auxiliar.</p></div></div>
    <div class="pane card"><input class="in" type="search" data-q placeholder="Busca en alemán o en español: Tisch, comer, Wohnung…" value="${esc(f.q)}" aria-label="Buscar en el diccionario" autocomplete="off" spellcheck="false">
      <div class="row" style="margin-top:10px"><div class="seg">${[['', 'Todo'], ['A1', 'A1'], ['A2', 'A2']].map(([k, l]) => `<button data-act="dlv" data-k="${k}" class="${f.lv === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="seg">${[['', 'Todo'], ['n', 'Sustantivos'], ['v', 'Verbos'], ['x', 'Expresiones']].map(([k, l]) => `<button data-act="dk" data-k="${k}" class="${f.k === k ? 'on' : ''}">${l}</button>`).join('')}</div></div></div>
    <div class="dsplit" style="margin-top:14px"><div><div class="small muted" data-cnt></div><div class="dictl" data-list></div></div><div class="pane sec dpanel" data-detail><p class="muted">Elige una palabra para ver todos sus datos.</p></div></div>`;
  const inp = $('[data-q]', main), list = $('[data-list]', main), cnt = $('[data-cnt]', main), det = $('[data-detail]', main);
  function search() {
    const raw = f.q.trim(), qd = norm(raw).replace(/^(der|die|das|sich) /, ''), qs = normEs(raw);
    let res = GM.D.filter(d => (!f.lv || d.lvl === f.lv) && (!f.k || d.k === f.k));
    if (raw) {
      res = res.map(d => { const es = d.ks; let s = 0; if (d.kw === qd) s = 100; else if (d.kw.startsWith(qd)) s = 70; else if (d.kw.includes(qd)) s = 40; if (es.split(/[,;/()¿?¡!]\s*|\s+/).includes(qs)) s = Math.max(s, 90); else if (es.includes(qs)) s = Math.max(s, 35); return { d, s }; }).filter(x => x.s > 0).sort((a, b) => b.s - a.s || a.d.w.localeCompare(b.d.w, 'de')).map(x => x.d);
    } else res = res.slice().sort((a, b) => a.w.localeCompare(b.w, 'de'));
    cnt.textContent = res.length > 80 ? `Mostrando 80 de ${res.length}` : `${res.length} ${res.length === 1 ? 'resultado' : 'resultados'}`;
    list.innerHTML = res.slice(0, 80).map(d => `<button class="dres ${f.sel === d ? 'on' : ''}" data-i="${GM.D.indexOf(d)}"><span><b>${d.k === 'n' ? GM.nounHTML(d) : esc(d.w)}</b></span><span class="chip" style="font-size:11px">${d.lvl}</span><span class="es">${esc(d.es)}</span></button>`).join('') || '<p class="muted">Sin resultados. Prueba con otra palabra o quita los filtros.</p>';
    list.querySelectorAll('[data-i]').forEach(b => b.onclick = () => open(GM.D[+b.dataset.i]));
  }
  function detailHTML(d) {
    const L = GM.L[d.lesson];
    const it = L && L.vocab.flatMap(g => g.items).find(x => x.w === d.w);
    const inSrs = it && GM.S.srs[it.cid];
    let h = `<div class="kick">${d.lvl} · ${d.k === 'n' ? 'Sustantivo' : d.k === 'v' ? 'Verbo' : 'Expresión'}</div>`;
    if (d.k === 'v') h += GM.conjHTML(d.w);
    else {
      const say = d.k === 'n' ? (d.art.includes('Pl') ? 'die ' + d.w : d.pl === '-' ? d.art + ' ' + d.w : d.art + ' ' + d.w + ', die ' + d.pl) : d.w;
      h += `<div class="row" style="gap:10px"><h2>${d.k === 'n' ? GM.nounHTML(d) : esc(d.w)}</h2>${GM.aud(say)}</div><p style="margin:4px 0">${esc(d.es)} <span class="pr">${esc(d.p)}</span></p>`;
      if (d.k === 'n') h += `<p class="small"><b>Género:</b> ${d.art.includes('Pl') ? 'solo se usa en plural' : { der: 'masculino', die: 'femenino', das: 'neutro' }[d.art]} · <b>Plural:</b> ${d.art.includes('Pl') ? 'die ' + esc(d.w) : d.pl === '-' ? 'no se usa en plural' : 'die ' + esc(d.pl)}</p>`;
    }
    if (d.exde) h += `<div class="exl" style="margin-top:10px">${GM.aud(d.exde)}<div><div class="de">${esc(d.exde)}</div><div class="es">${esc(d.exes)}</div></div></div>`;
    h += `<div class="row" style="margin-top:12px">${L ? `<a class="btn ghost sm" href="#leccion-${L.id}">Lección ${L.label}</a>` : ''}${it ? `<button class="btn sm ${inSrs ? 'ghost' : ''}" data-add ${inSrs ? 'disabled' : ''}>${inSrs ? 'En tu repaso' : 'Añadir al repaso'}</button>` : ''}</div>`;
    return { h, it };
  }
  function open(d) {
    f.sel = d; const { h, it } = detailHTML(d);
    const wire = root => { const a = root.querySelector('[data-add]'); if (a) a.onclick = () => { GM.srsAdd(it.cid); GM.save('srs'); a.disabled = true; a.textContent = 'En tu repaso'; a.classList.add('ghost'); GM.toast('Añadida a tu repaso.'); }; };
    if (innerWidth >= 900) { det.innerHTML = h; wire(det); list.querySelectorAll('.dres').forEach(b => b.classList.toggle('on', GM.D[+b.dataset.i] === d)); }
    else wire(GM.modal(h));
  }
  let t; inp.oninput = () => { clearTimeout(t); t = setTimeout(() => { f.q = inp.value; search(); }, 120); };
  GM.viewActs.dlv = b => { f.lv = b.dataset.k; $$('[data-act="dlv"]', main).forEach(x => x.classList.toggle('on', x === b)); search(); };
  GM.viewActs.dk = b => { f.k = b.dataset.k; $$('[data-act="dk"]', main).forEach(x => x.classList.toggle('on', x === b)); search(); };
  search();
  if (f.sel && innerWidth >= 900) open(f.sel);
};

/* ---------- EXÁMENES ---------- */
const SK = ['lesen', 'hoeren', 'schreiben', 'sprechen'];
const SKN = { lesen: 'Lesen', hoeren: 'Hören', schreiben: 'Schreiben', sprechen: 'Sprechen' };
V.examenes = main => {
  main.innerHTML = `<div class="head"><div><h1>Exámenes de práctica</h1><p>Un examen por nivel con las cuatro destrezas: Lesen (leer), Hören (escuchar), Schreiben (escribir) y Sprechen (hablar). Son exámenes originales de práctica, con el formato de cuatro partes habitual en los exámenes oficiales; no son exámenes oficiales.</p></div></div>
  <div class="grid g2">${GM.P.exams.map(X => {
    const r = GM.S.exams[X.id], n = X.parts.reduce((a, p) => a + p.items.length, 0);
    return `<div class="pane card"><div class="kick">Nivel ${X.id.toUpperCase()}</div><h2>${esc(X.title)}</h2><p class="muted small">${X.minutes} minutos · ${n} tareas · se aprueba con el 60 %</p>
      <ul class="small" style="padding-left:1.2em">${X.parts.map(p => `<li>${esc(p.title)} (${p.items.length})</li>`).join('')}</ul>
      ${r ? `<div class="row" style="margin:10px 0">${GM.ring(r.best, 64)}<div class="small"><b>Mejor resultado: ${r.best} %</b><br><span class="muted">Último: ${r.last} % · ${r.date.split('-').reverse().join('/')} · ${r.attempts} ${r.attempts === 1 ? 'intento' : 'intentos'}</span></div></div><div>${SK.map(k => r.parts && r.parts[k] != null ? `<div class="skill"><b>${SKN[k]}</b>${GM.bar(r.parts[k])}<span>${r.parts[k]} %</span></div>` : '').join('')}</div>` : ''}
      <a class="btn" href="#examen-${X.id}" style="margin-top:8px">${r ? 'Repetir el examen' : 'Empezar el examen'}</a></div>`;
  }).join('')}</div>
  <div class="box note" style="margin-top:14px"><b class="t">Cómo se corrige</b>Las preguntas de lectura, audición, huecos y orden se corrigen automáticamente. Las traducciones con otra formulación las puedes validar tú o el tutor. La redacción y la tarea oral las corrige el tutor (si está disponible) o te autoevalúas con los criterios y un modelo de respuesta. En Hören puedes escuchar cada audio dos veces.</div>`;
};
V.examen = (main, id) => {
  const X = GM.P.exams.find(x => x.id === id);
  if (!X) { main.innerHTML = '<div class="pane card"><h2>Examen no encontrado</h2><a class="btn" href="#examenes">Volver</a></div>'; return; }
  main.innerHTML = `<div class="head"><div><div class="kick"><a href="#examenes" style="text-decoration:none">← Exámenes</a></div><h1>${esc(X.title)}</h1><p>${X.minutes} minutos. Responde todas las partes y pulsa «Entregar» al final. Al acabar el tiempo, el examen se entrega solo.</p></div></div>
    <div class="pane card"><h3>Antes de empezar</h3><ul class="small" style="padding-left:1.2em"><li>En Hören cada audio se puede escuchar como máximo dos veces.${GM.cap.audio === 'none' ? ' <b>Este navegador no tiene voz alemana: verás el texto y esa parte contará como lectura.</b>' : ''}</li><li>En Sprechen ${GM.cap.mic ? 'grabarás tu voz con el micrófono.' : 'te autoevaluarás: no hay reconocimiento de voz en este navegador.'}</li><li>No verás las soluciones hasta entregar.</li></ul><button class="btn" data-act="xstart">Empezar ahora</button></div>`;
  GM.viewActs.xstart = () => run(main, X);
};
function run(main, X) {
  const items = []; let left = X.minutes * 60, timer = null, submitted = false, counted = false;
  let onChg = () => upd();
  main.innerHTML = `<div class="head"><div><div class="kick">${esc(X.title)}</div><h1>Examen en curso</h1></div></div>
    <div class="glass" style="position:sticky;top:calc(10px + env(safe-area-inset-top));z-index:15;border-radius:18px;padding:10px 16px;display:flex;align-items:center;gap:14px;margin-bottom:14px"><b data-time style="font-variant-numeric:tabular-nums;font-size:18px"></b><div class="bar" style="flex:1"><i data-prog style="width:0%"></i></div><span class="small muted" data-ans></span></div>
    <div data-parts></div><div class="pane card"><div class="row"><p class="small muted" style="flex:1;margin:0">Revisa tus respuestas antes de entregar.</p><button class="btn" data-act="xsubmit">Entregar el examen</button></div></div>`;
  const partsEl = $('[data-parts]', main), tEl = $('[data-time]', main), prog = $('[data-prog]', main), ansEl = $('[data-ans]', main);
  const upd = () => { const n = items.filter(x => x.answered()).length; ansEl.textContent = `${n} de ${items.length} respondidas`; prog.style.width = pct(n, items.length) + '%'; };
  X.parts.forEach(p => {
    const sec = document.createElement('section'); sec.className = 'pane part';
    sec.innerHTML = `<h2>${esc(p.title)}</h2>${p.skill === 'hoeren' ? '<p class="small muted">Cada audio se puede escuchar dos veces.</p>' : ''}${p.texts.map(t => `<div class="read"><b>${esc(t.title)}</b>${t.paras.map(x => `<p class="de" style="font-weight:500;margin:.4em 0 0">${esc(x)}</p>`).join('')}</div>`).join('')}<div data-items></div>`;
    partsEl.appendChild(sec);
    const host = sec.querySelector('[data-items]');
    p.items.forEach(it => {
      const wrap = document.createElement('div'); wrap.className = 'qitem'; host.appendChild(wrap);
      if (it.type === 'write' || it.type === 'talk') items.push(openTask(wrap, it, p.skill, upd));
      else { const ctl = GM.Ex.mount(wrap, it, { deferred: true, record: false, playLimit: 2, onChange: () => onChg() }); items.push({ it, ctl, skill: p.skill, pts: 1, answered: () => !!(ctl.result || ctl.answer), score: () => (ctl.result && ctl.result.ok ? 1 : 0) }); }
    });
  });
  const tick = () => { const m = Math.floor(Math.max(0, left) / 60), s = Math.max(0, left) % 60; tEl.textContent = `${m}:${String(s).padStart(2, '0')}`; tEl.style.color = left < 120 ? 'var(--bad)' : ''; if (left <= 0) { GM.toast('Se acabó el tiempo: el examen se entregó.'); submit(); } left--; };
  tick(); timer = setInterval(tick, 1000); upd();
  GM.cleanup = () => clearInterval(timer);
  GM.viewActs.xsubmit = () => submit();
  function submit() {
    if (submitted) return; submitted = true; clearInterval(timer); GM.audio.stop();
    for (const x of items) {
      if (x.ctl) { x.ctl.reveal(); const r = x.ctl.result; if (r && !r.none) GM.record(x.it, !!r.ok, { self: !!r.self, skill: x.ctl.skill }); }
      else x.lock();
    }
    main.querySelector('[data-act="xsubmit"]').closest('.pane').remove();
    main.querySelector('h1').textContent = 'Resultado del examen';
    const sum = document.createElement('div'); main.querySelector('.head').after(sum);
    const glass = main.querySelector('.glass[style*="sticky"]'); if (glass) glass.remove();
    const draw = () => {
      const by = {}; let got = 0, max = 0;
      for (const x of items) { const k = x.skill; by[k] = by[k] || { g: 0, m: 0 }; const s = x.score(); by[k].g += s; by[k].m += x.pts; got += s; max += x.pts; }
      const p = pct(got, max), pass = p >= 60;
      sum.innerHTML = `<div class="pane card" style="margin-bottom:14px"><div class="row" style="gap:18px">${GM.ring(p, 104)}<div style="flex:1;min-width:200px"><h2>${pass ? '¡Aprobado!' : 'Todavía no aprobado'}</h2><p class="muted" style="margin:4px 0">${got} de ${max} puntos · se aprueba con el 60 %</p><p class="small muted" style="margin:0">Abajo tienes las soluciones. Corrige la redacción y la tarea oral para completar la nota.</p></div></div>
        <div style="margin-top:12px">${SK.filter(k => by[k]).map(k => `<div class="skill"><b>${SKN[k]}</b>${GM.bar(pct(by[k].g, by[k].m))}<span>${pct(by[k].g, by[k].m)} %</span></div>`).join('')}</div>
        <div class="row" style="margin-top:10px"><a class="btn ghost" href="#examenes">Volver a los exámenes</a></div></div>`;
      const r = GM.S.exams[X.id] || (GM.S.exams[X.id] = { attempts: 0, best: 0 });
      if (!counted) { r.attempts = (r.attempts || 0) + 1; counted = true; GM.logAct(p >= 60 ? 'aprobada' : 'examen', `${X.title}: ${p} %${p >= 60 ? ', aprobado' : ''}`, '#examen-' + X.id); }
      r.last = p; r.best = Math.max(r.best || 0, p); r.date = today(); r.parts = Object.fromEntries(SK.filter(k => by[k]).map(k => [k, pct(by[k].g, by[k].m)]));
      GM.save();
    };
    for (const x of items) { x.onScore = draw; if (x.ctl) x.ctl.recorded = true; }
    onChg = draw;
    draw(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
/* Tareas abiertas: redacción (write) y expresión oral (talk) */
function openTask(wrap, it, skill, upd) {
  const isW = it.type === 'write';
  wrap.innerHTML = `<div class="kick">${isW ? 'Redacción' : 'Expresión oral'} · ${it.points} puntos</div><p style="font-weight:600">${esc(it.prompt)}</p>
    <div class="small muted">Se valorará: ${it.criteria.map(esc).join(' · ')}</div>
    ${isW ? `<textarea class="in" rows="6" data-w style="margin-top:10px" spellcheck="false" placeholder="Escribe aquí en alemán"></textarea><div class="tiny muted" data-wc></div>`
      : `<div class="mic-only" style="flex-direction:column;gap:8px;margin-top:10px"><div class="row"><button class="btn mic" data-rec>${GM.icon('mic')} <span>Grabar mi respuesta</span></button><span class="small muted">Habla entre 30 segundos y 2 minutos.</span></div><div class="read" data-tx hidden></div></div>
         <div class="self-only small muted" style="margin-top:10px">Prepara tu respuesta y dila en voz alta, mejor si te grabas con el teléfono. Al entregar te autoevaluarás con los criterios y verás un modelo.</div>`}
    <div data-eval></div>`;
  let text = '', done = false, crit = it.criteria.map(() => false), via = null, rec = null, said = false;
  const ev = wrap.querySelector('[data-eval]');
  if (isW) { const ta = wrap.querySelector('[data-w]'), wc = wrap.querySelector('[data-wc]'); ta.oninput = () => { text = ta.value.trim(); wc.textContent = text ? text.split(/\s+/).length + ' palabras' : ''; upd(); }; }
  else {
    const b = wrap.querySelector('[data-rec]'), tx = wrap.querySelector('[data-tx]');
    if (b) b.onclick = () => {
      if (rec) { rec.stop(); return; }
      if (done) return;
      rec = GM.mic.start(t => { tx.hidden = false; tx.textContent = t; }, t => { rec = null; b.classList.remove('rec'); b.querySelector('span').textContent = 'Grabar de nuevo'; if (t) { text = t; said = true; } upd(); });
      if (rec) { b.classList.add('rec'); b.querySelector('span').textContent = 'Detener'; text = ''; }
    };
  }
  const x = {
    it, skill, pts: it.points,
    answered: () => isW ? !!text : said || !GM.cap.mic,
    score: () => Math.round(it.points * crit.filter(Boolean).length / it.criteria.length),
    lock() {
      done = true; wrap.querySelectorAll('textarea,[data-rec]').forEach(e => e.disabled = true); if (rec) rec.stop();
      const canTutor = GM.cap.tutor && text;
      ev.innerHTML = `<div class="fb" style="background:var(--pane2)"><div class="fbh">Evaluación</div>
        ${!text ? `<p class="small">${isW ? 'No escribiste nada: 0 puntos en esta tarea.' : GM.cap.mic ? 'No se grabó ninguna respuesta. Si la dijiste en voz alta, autoevalúate con los criterios.' : 'Autoevalúate con sinceridad: marca lo que conseguiste.'}</p>` : ''}
        ${canTutor ? `<div class="row"><button class="btn sm" data-tut>Corregir con el tutor</button><span class="tiny muted">o autoevalúate marcando los criterios</span></div><div class="tout" data-tout></div>` : ''}
        <div class="crit" style="margin-top:8px">${it.criteria.map((c, i) => `<label><input type="checkbox" data-c="${i}" ${(!text && isW) ? 'disabled' : ''}> ${esc(c)}</label>`).join('')}</div>
        <div class="small" style="margin-top:4px">Puntos: <b data-pts>0</b> de ${it.points}</div>
        <details style="margin-top:10px"><summary class="small"><b>Ver un modelo de respuesta</b></summary><div class="row" style="flex-wrap:nowrap;align-items:flex-start;margin-top:6px"><p class="de" style="flex:1;font-weight:500">${esc(it.model)}</p>${GM.aud(it.model)}</div><p class="tiny muted">Es solo un ejemplo: hay muchas respuestas correctas.</p></details></div>`;
      const ptsEl = ev.querySelector('[data-pts]');
      const sync2 = () => { ev.querySelectorAll('[data-c]').forEach(c => c.checked = crit[+c.dataset.c]); ptsEl.textContent = x.score(); x.onScore && x.onScore(); };
      ev.querySelectorAll('[data-c]').forEach(c => c.onchange = () => { crit[+c.dataset.c] = c.checked; via = 'self'; sync2(); });
      const tb = ev.querySelector('[data-tut]');
      if (tb) tb.onclick = async () => {
        tb.disabled = true; const out = ev.querySelector('[data-tout]'); out.textContent = 'El tutor está corrigiendo…';
        const prompt = `Eres examinador de un examen de práctica de alemán de nivel ${GM.P.exams.find(e => e.parts.some(p => p.items.includes(it))).id.toUpperCase()} para hispanohablantes.\nTarea: ${it.prompt}\nCriterios:\n${it.criteria.map((c, i) => (i + 1) + '. ' + c).join('\n')}\n` +
          (isW ? `Texto del estudiante:\n«${text}»` : `Transcripción automática de lo que dijo el estudiante (ignora la puntuación y las mayúsculas, que vienen del reconocimiento de voz):\n«${text}»`) +
          `\n\nEvalúa cada criterio con true si se cumple y false si no. Sé exigente pero justo para el nivel. Responde solo con JSON: {"criteria": [true/false por criterio, en orden], "corrected": "${isW ? 'el texto corregido en alemán' : 'una versión corregida de lo que dijo, en alemán'}", "feedback": "comentario breve en español, máximo tres frases"}`;
        try {
          const v = await GM.tutor.json(prompt);
          if (!v || !Array.isArray(v.criteria)) throw { code: 'invalid_json' };
          crit = it.criteria.map((_, i) => v.criteria[i] === true); via = 'tutor';
          out.innerHTML = GM.md((v.feedback ? String(v.feedback) : '') + (v.corrected ? '\n\n**Versión corregida:** ' + String(v.corrected) : '')) + '<p class="tiny muted">Puedes ajustar los criterios si no estás de acuerdo.</p>';
          sync2();
        } catch (err) { out.textContent = GM.tutor.errMsg(err); tb.disabled = false; }
      };
    }
  };
  return x;
}

/* ---------- PROGRESO ---------- */
V.progreso = main => {
  const S = GM.S, Ls = GM.C.lessons;
  const days = Array.from({ length: 84 }, (_, i) => GM.addDays(today(), i - 83));
  const lvl = n => !n ? '' : n < 10 ? 'l1' : n < 30 ? 'l2' : 'l3';
  const ids = Object.keys(S.srs).filter(GM.srsExists), q = GM.srsQueue();
  const weak = GM.weakTags(6);
  const totalEx = Object.values(S.ex).reduce((a, r) => a + r.ok + r.bad, 0);
  main.innerHTML = `<div class="head"><div><h1>Progreso</h1><p>Por nivel, por lección y por habilidad.</p></div></div>
  <div class="grid g3">
    <div class="pane card"><div class="small muted">Lecciones completadas</div><div class="score" style="font-size:34px">${Ls.filter(l => GM.lessonState(l.id) === 'done').length}<span class="small muted"> / ${Ls.length}</span></div></div>
    <div class="pane card"><div class="small muted">Ejercicios resueltos</div><div class="score" style="font-size:34px">${totalEx}</div></div>
    <div class="pane card"><div class="small muted">Días seguidos</div><div class="score" style="font-size:34px">${GM.streak()}</div></div>
    <div class="pane card"><div class="small muted">Palabras aprendidas</div><div class="score" style="font-size:34px">${GM.wordStats().learned}<span class="small muted"> / ${GM.wordStats().total}</span></div></div>
    <div class="pane card"><div class="small muted">Tiempo de estudio</div><div class="score" style="font-size:34px">${GM.fmtMin(GM.studyMin(Object.keys(S.time || {})))}</div><div class="tiny muted">${GM.fmtMin(GM.studyMin(Array.from({ length: 7 }, (_, i) => GM.addDays(today(), -i))))} en los últimos 7 días</div></div>
    <div class="pane card"><div class="small muted">Tarjetas de repaso</div><div class="score" style="font-size:34px">${ids.length}</div><div class="tiny muted">${q.old.length + q.fresh.length} pendientes hoy</div></div>
  </div>
  <div class="pane card" style="margin-top:14px"><div class="row" style="margin-bottom:12px"><h3 style="flex:1;margin:0">Logros</h3><span class="chip lv">${GM.icon('bolt')} ${S.xp || 0} XP en total · ${GM.xpToday()} hoy</span><span class="chip">${Object.keys(S.ach || {}).length} de ${GM.ACH.length}</span></div>
    <div class="achg">${GM.ACH.map(a => { let c = 0, t = 1; try { [c, t] = a.p(S); } catch (e) { } const on = !!(S.ach || {})[a.id]; return `<div class="ach ${on ? 'on' : ''}"><div class="medal">${GM.icon(a.ic)}</div><b>${esc(a.name)}</b><span>${esc(a.es)}</span>${on ? `<span class="tiny">${S.ach[a.id].split('-').reverse().join('/')}</span>` : `${GM.bar(pct(Math.min(c, t), t))}<span class="tiny">${Math.min(c, t)} / ${t}</span>`}</div>`; }).join('')}</div></div>
  <div class="grid g2" style="margin-top:14px">
    <div class="pane card"><h3>Habilidades</h3>${SK.map(k => { const s = S.skills[k], t = s.ok + s.bad; return `<div class="skill"><b>${SKN[k]}</b>${GM.bar(t ? pct(s.ok, t) : 0)}<span>${t ? pct(s.ok, t) + ' %' : '—'}</span></div><div class="tiny muted" style="margin:-4px 0 8px 98px">${t ? `${s.ok} de ${t} correctas` : 'sin datos'}${k === 'sprechen' && s.self ? ` · ${s.self} autoevaluados` : ''}</div>`; }).join('')}</div>
    <div class="pane card"><h3>Actividad (12 semanas)</h3><div class="heat" style="grid-template-rows:repeat(7,16px);grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:16px;gap:4px;margin-top:10px">${days.map(d => `<i class="${lvl(S.days[d])}" style="width:16px;height:16px;border-radius:5px" title="${d.split('-').reverse().join('/')}: ${S.days[d] || 0}"></i>`).join('')}</div><p class="tiny muted" style="margin-top:8px">Cada cuadro es un día; más color, más ejercicios y tarjetas.</p></div>
  </div>
  <div class="pane card" style="margin-top:14px"><h3>Temas que más te cuestan</h3>${weak.length ? weak.map(w => { const r = pct(w.bad, w.bad + w.ok); return `<div class="skill" style="grid-template-columns:minmax(0,190px) minmax(0,1fr) 56px"><b>${esc(GM.C.tags[w.tag])}</b>${GM.bar(r)}<span>${r} %</span></div>`; }).join('') + '<a class="btn ghost sm" href="#practica" style="margin-top:6px">Practicarlos</a>' : '<p class="muted small">Sin errores registrados todavía.</p>'}</div>
  ${['A1', 'A2'].map(lv => `<div class="pane card" style="margin-top:14px"><div class="row"><h3 style="flex:1">Nivel ${lv}</h3><span class="chip lv">${GM.levelPct(lv)} %</span></div>
    <div class="tbl"><table class="stack"><thead><tr><th>Lección</th><th>Estado</th><th>Mejor</th><th>Intentos</th></tr></thead><tbody>${Ls.filter(l => l.level === lv).map(l => { const s = S.lessons[l.id], st = GM.lessonState(l.id); return `<tr class="lc l-${l.id}"><td data-l="Lección"><i class="swatch" style="background:var(--k);width:12px;height:12px;display:inline-block;border-radius:4px;margin-right:8px;vertical-align:-1px"></i><a href="#leccion-${l.id}">${l.label} ${esc(l.title_de)}</a></td><td data-l="Estado">${st === 'done' ? '<span class="chip ok">Completada</span>' : st === 'started' ? '<span class="chip lv">Empezada</span>' : '<span class="chip">Nueva</span>'}</td><td data-l="Mejor">${s && s.best != null ? s.best + ' %' : '—'}</td><td data-l="Intentos">${s && s.attempts ? s.attempts : '—'}</td></tr>`; }).join('')}</tbody></table></div></div>`).join('')}
  <div class="pane card" style="margin-top:14px"><h3>Exámenes</h3>${GM.P.exams.map(X => { const r = S.exams[X.id]; return `<div class="row" style="margin:8px 0"><b style="flex:1">${esc(X.title)}</b>${r ? `<span class="small">Mejor ${r.best} % · último ${r.last} %</span>` : '<span class="small muted">Sin hacer</span>'}<a class="btn ghost sm" href="#examen-${X.id}">${r ? 'Repetir' : 'Hacer'}</a></div>`; }).join('')}</div>`;
};

/* ---------- AJUSTES ---------- */
GM.ACCENTS = [{"k": "liquid", "n": "Green Liquid Glass", "sw": ["#B9EC8A", "#52D165", "#008F50"], "bar": "#0B5233"}, {"k": "cobalto", "n": "Cobalto", "sw": ["#A5C0FE", "#315ADD", "#112561"], "bar": "#1A358D"}, {"k": "verde", "n": "Verde claro", "sw": ["#A0D289", "#3B7C04", "#153401"], "bar": "#214C00"}, {"k": "turquesa", "n": "Turquesa", "sw": ["#71D4D5", "#08787A", "#033333"], "bar": "#04494A"}, {"k": "coral", "n": "Coral", "sw": ["#F4AE90", "#AD4401", "#4C1A01"], "bar": "#6C2700"}, {"k": "rosa", "n": "Rosa ajolote", "sw": ["#F0A8C7", "#B81575", "#500831"], "bar": "#740448"}, {"k": "lavanda", "n": "Lavanda", "sw": ["#C8B4F6", "#7B40CD", "#34195A"], "bar": "#4C2482"}, {"k": "grafito", "n": "Grafito", "sw": ["#BBC2C9", "#5E6A7A", "#262C33"], "bar": "#38404B"}, {"k": "guinda", "n": "Guinda", "sw": ["#F9A7AE", "#C30243", "#570119"], "bar": "#7A0127"}, {"k": "naranjazul", "n": "Naranja y azul", "sw": ["#F2B089", "#A34E02", "#031C4F"], "bar": "#652E02"}, {"k": "azulnaranja", "n": "Azul y naranja", "sw": ["#A0C2FE", "#1D5DDD", "#D56E03"], "bar": "#0C378D"}, {"k": "guindorado", "n": "Guinda y dorado", "sw": ["#F9A7AE", "#C30243", "#B78309"], "bar": "#7A0127"}];
GM.applyTheme = () => {
  const st = GM.S.settings, t = st.theme, root = document.documentElement;
  /* Desde el 12/12/2026 el diseño por defecto es Green Liquid Glass (una sola vez por usuario) */
  if (st.cv !== 2) { if (!st.accent || st.accent === 'cobalto') st.accent = 'liquid'; st.cv = 2; GM.save(); }
  if (t === 'light' || t === 'dark') root.dataset.theme = t; else delete root.dataset.theme;
  const a = GM.ACCENTS.find(x => x.k === st.accent) || GM.ACCENTS[0];
  if (a.k === 'cobalto') delete root.dataset.accent; else root.dataset.accent = a.k;
  let m = document.querySelector('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
  const dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  m.content = a.k === 'liquid' ? (dark ? '#06110C' : '#E3F0E8') : a.bar;
};
V.ajustes = main => {
  const S = GM.S, st = S.settings, A = GM.audio;
  const ok = (b, y, n) => `<span class="chip ${b ? 'ok' : ''}">${b ? y : n}</span>`;
  function render() {
    main.innerHTML = `<div class="head"><div><h1>Configuración</h1><p>Tu nombre, audio, apariencia, motivación y tus datos.</p></div></div>
    <div class="pane card" style="margin-bottom:14px"><h3>Tu nombre</h3><p class="small muted">Para saludarte en el inicio. Se guarda solo con tu progreso.</p><form class="row" style="flex-wrap:nowrap" data-nm><input class="in" id="nmin" maxlength="30" autocomplete="given-name" placeholder="Tu nombre" value="${esc(st.name || '')}" style="flex:1"><button class="btn sm">Guardar</button></form></div>
    <div class="grid g2">
      <div class="pane card"><h3>Audio</h3>
        <p class="small muted">Motor de voz para las palabras y frases en alemán.</p>
        <div class="seg fit" style="margin:8px 0">${[['auto', 'Automático'], GM.inClaude && ['claude', 'Voz de Claude'], ['browser', 'Voz del sistema']].filter(Boolean).map(([k, l]) => `<button data-act="aeng" data-k="${k}" class="${st.engine === k ? 'on' : ''}" ${(k === 'claude' && !A.tts) || (k === 'browser' && !A.voices.length) ? 'disabled' : ''}>${l}</button>`).join('')}</div>
        <p class="small">En uso ahora: <b>${GM.cap.audio === 'claude' ? 'voz de Claude' : GM.cap.audio === 'browser' ? 'voz del navegador' + (A.voice ? ' (' + esc(A.voice.name) + ')' : '') : 'ninguna'}</b></p>
        ${A.voices.length > 1 ? `<label class="small" for="vsel">Voz alemana del navegador</label><select class="in" id="vsel" data-vsel>${A.voices.map(v => `<option value="${esc(v.voiceURI)}" ${A.voice === v ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>` : ''}
        <label class="small" for="rate" style="display:block;margin-top:10px">Velocidad: <b data-rv>${(+st.rate).toFixed(2)}</b></label><input id="rate" type="range" min="0.7" max="1.3" step="0.05" value="${st.rate}" data-rate style="width:100%">
        <div class="row" style="margin-top:8px"><button class="btn ghost sm" data-act="atest" ${GM.cap.audio === 'none' ? 'disabled' : ''}>Probar: «Guten Morgen! Wie geht es Ihnen?»</button></div></div>
      <div class="pane card"><h3>Apariencia y repaso</h3>
        <p class="small muted">Tema</p><div class="seg fit">${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([k, l]) => `<button data-act="atheme" data-k="${k}" class="${st.theme === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <p class="small muted" style="margin-top:14px">Color de la app</p><div class="accents" role="radiogroup" aria-label="Color de la app">${GM.ACCENTS.map(a => `<button role="radio" aria-checked="${(st.accent || 'liquid') === a.k}" data-act="aaccent" data-k="${a.k}"><span class="acc-sw" style="background:linear-gradient(135deg,${a.sw[0]} 0%,${a.sw[1]} 55%,${a.sw[2]} 100%)"></span><span>${a.n}</span></button>`).join('')}</div>
        <label class="small" for="npd" style="display:block;margin-top:14px">Tarjetas nuevas por día en el repaso</label><input id="npd" class="in" type="number" min="5" max="50" step="1" value="${st.newPerDay}" data-npd style="max-width:120px"></div>
    </div>
    <div class="pane card" style="margin-top:14px"><h3>Motivación</h3>
      <p class="small muted">Meta diaria de experiencia (XP). Un ejercicio correcto da 10 XP y cada paso de la ruta de una lección, 20.</p>
      <div class="seg fit">${[[20, 'Suave · 20'], [50, 'Normal · 50'], [100, 'Intensa · 100']].map(([k, l]) => `<button data-act="agoal" data-k="${k}" class="${+st.goal === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="row" style="margin-top:16px;flex-wrap:nowrap"><div style="flex:1"><b>Sonidos y vibración</b><div class="small muted">Al acertar, fallar o completar algo.</div></div><button class="toggle" role="switch" aria-checked="${st.sfx !== false}" aria-label="Sonidos y vibración" data-act="asfx"></button></div></div>
    <div class="pane card" style="margin-top:14px"><h3>Código de colores</h3><p class="small muted">Pocos colores y siempre con el mismo significado.</p>
      <div class="legend"><div><span class="dot der"></span><b class="art der">der</b>&nbsp;masculino</div><div><span class="dot das"></span><b class="art das">das</b>&nbsp;neutro</div><div><span class="dot die"></span><b class="art die">die</b>&nbsp;femenino</div><div><span class="dot pl"></span><b class="art pl">die</b>&nbsp;plural</div>
        <div><span class="chg de">den</span>&nbsp;lo que cambia</div></div>
      <div class="legend" style="margin-top:8px"><div><span class="swatch" style="background:linear-gradient(180deg,var(--b500),var(--b700))"></span>Color del tema: acciones, avance y gramática</div><div><span class="swatch" style="background:var(--gold)"></span>Dorado: tu lección actual y tu racha</div><div><span class="swatch" style="background:var(--okf)"></span>Verde: respuesta correcta</div><div><span class="swatch" style="background:var(--badf)"></span>Rojo: respuesta para revisar</div></div></div>
    <div class="pane card" style="margin-top:14px"><h3>Tus datos</h3><p class="small muted">${GM.sync.status === 'db' ? 'Tu progreso se guarda en tu cuenta de Claude (privado, solo tú lo ves) y en este navegador.' : 'Tu progreso se guarda en este navegador. Exporta una copia para pasarlo a otro dispositivo.'}</p>
      <div class="row"><button class="btn ghost" data-act="dexp">Exportar progreso</button><label class="btn ghost" style="cursor:pointer">Importar archivo<input type="file" accept=".json,application/json" data-imp hidden></label><button class="btn ghost" data-act="dpaste">Pegar copia</button><span class="sp"></span><button class="btn ghost" data-act="dreset" style="color:var(--bad)">Borrar todo el progreso</button></div><div data-dout></div></div>
    <div class="pane card" style="margin-top:14px"><h3>Funciones que dependen de servicios externos</h3><p class="small muted">Todo el contenido (lecciones, ejercicios, diccionario, exámenes, repaso) funciona sin servicios externos. Estas funciones dependen de la plataforma de Claude o del navegador:</p>
      <div class="tbl"><table class="stack"><thead><tr><th>Función</th><th>Servicio</th><th>Estado aquí</th><th>Si no está disponible</th></tr></thead><tbody>
        <tr><td data-l="Función"><b>Audio en alemán</b></td><td data-l="Servicio">${GM.inClaude ? 'Voz de Claude (Chrome, Edge y app de escritorio); voz del sistema en otros navegadores' : 'Voz alemana del sistema del teléfono o del navegador'}</td><td data-l="Estado">${ok(GM.cap.audio !== 'none', GM.cap.audio === 'claude' ? 'Voz de Claude' : 'Voz del navegador', A.denied ? 'Desactivado por ti' : 'No disponible')}</td><td data-l="Si no">Se ocultan los altavoces; en Hören se puede mostrar el texto (cuenta como lectura).</td></tr>
        <tr><td data-l="Función"><b>Reconocimiento de voz</b></td><td data-l="Servicio">${GM.inClaude ? 'Dictado de Claude: solo Chrome, Edge y la ventana principal de la app de escritorio; pide permiso de micrófono' : 'Reconocimiento de voz del navegador (por ejemplo Chrome en Android); no todos los navegadores lo tienen; pide permiso de micrófono'}</td><td data-l="Estado">${ok(GM.cap.mic, 'Disponible', 'No disponible')}</td><td data-l="Si no">Los ejercicios orales usan autoevaluación con modelo de audio.</td></tr>
        <tr><td data-l="Función"><b>Tutor virtual</b></td><td data-l="Servicio">${GM.inClaude ? 'Claude, con el uso de tu propia cuenta; pide permiso la primera vez' : 'Claude: solo cuando abres German Master dentro de Claude, no en la versión instalable'}</td><td data-l="Estado">${ok(GM.cap.tutor, 'Disponible', 'No disponible')}</td><td data-l="Si no">Cada ejercicio trae su explicación; puedes validar tú una traducción distinta; redacción y expresión oral con autoevaluación por criterios.</td></tr>
        <tr><td data-l="Función"><b>Progreso en la nube</b></td><td data-l="Servicio">${GM.inClaude ? 'Base de datos privada de Claude (requiere sesión iniciada)' : 'Base de datos de Claude: solo dentro de Claude, no en la versión instalable'}</td><td data-l="Estado">${ok(GM.sync.status === 'db', 'Sincronizado', GM.sync.status === 'db-error' ? 'Sin conexión' : 'Solo este navegador')}</td><td data-l="Si no">Se guarda en este navegador; usa Exportar e Importar.</td></tr>
        <tr><td data-l="Función"><b>Descarga del progreso</b></td><td data-l="Servicio">Descargas de la plataforma de Claude</td><td data-l="Estado">${ok(!!GM.cap.downloads, 'Disponible', 'No disponible')}</td><td data-l="Si no">La copia se muestra como texto para copiarla.</td></tr>
      </tbody></table></div></div>
    ${GM.inClaude ? '' : `<div class="pane card" style="margin-top:14px"><h3>Instalar en este dispositivo</h3>${GM.isStandalone() || GM.install.done ? '<p class="small">Ya estás usando German Master como app instalada. Funciona también sin internet.</p>' : GM.install.evt ? '<p class="small muted">Se agrega a tu pantalla de inicio con su ícono, se abre a pantalla completa y funciona sin internet.</p><button class="btn" data-act="ainstall">Instalar German Master</button>' : '<p class="small muted">Tu navegador no ofrece la instalación directa desde aquí. Hazlo desde su menú:</p><ul class="small" style="padding-left:1.2em;margin:6px 0 0"><li><b>Android (Chrome):</b> menú ⋮ → <b>Instalar aplicación</b> o <b>Agregar a la pantalla principal</b>. Abre el enlace en Chrome, no dentro de otra app.</li><li><b>iPhone (Safari):</b> botón Compartir → <b>Agregar a inicio</b>.</li></ul>'}</div>`}
    <div class="pane card about" style="margin-top:14px"><img src="img/grs.webp" alt="Logotipo de GRS" width="72" height="72"><div><h3>German Master</h3><p class="small muted" style="margin:2px 0 0">Un proyecto de <b>GRS</b>. Alemán A1–A2 para hispanohablantes.</p></div><img class="applogo" src="img/logo.webp" alt="" width="56" height="56"></div>
    <div class="pane card" style="margin-top:14px"><h3>Sobre el contenido</h3><p class="small">German Master cubre los niveles A1 y A2 del Marco Común Europeo, sin contenido de B1. El contenido es original y no depende de ningún libro.</p>
      <ul class="small" style="padding-left:1.2em"><li>El género y el plural de los ${GM.D.filter(d => d.k === 'n').length} sustantivos se comprobaron automáticamente con datos de Wiktionary.</li><li>Las conjugaciones de los ${Object.keys(GM.V).length} verbos se generaron por reglas y se revisaron una por una.</li><li>Cada ejercicio se validó automáticamente: una sola opción correcta, respuestas aceptadas y explicación.</li><li>La pronunciación escrita es una ayuda aproximada; la referencia es el audio.</li><li>El tutor es un modelo de IA: sus respuestas pueden contener errores.</li></ul></div>`;
    const nm = $('[data-nm]', main); nm.onsubmit = e => { e.preventDefault(); st.name = $('#nmin', main).value.trim().slice(0, 30); GM.save(); GM.toast(st.name ? 'Hola, ' + st.name + '.' : 'Nombre borrado.'); };
    const r = $('[data-rate]', main); r.oninput = () => { st.rate = +r.value; $('[data-rv]', main).textContent = (+r.value).toFixed(2); GM.save(); };
    const vs = $('[data-vsel]', main); if (vs) vs.onchange = () => { st.voiceURI = vs.value; A.pickVoices(); GM.save(); };
    const np = $('[data-npd]', main); np.onchange = () => { st.newPerDay = GM.clamp(Math.round(+np.value || 15), 5, 50); np.value = st.newPerDay; GM.save(); };
    const imp = $('[data-imp]', main); imp.onchange = async () => { const fl = imp.files && imp.files[0]; if (!fl) return; try { importText(await fl.text()); } catch (e) { GM.toast('No se pudo leer el archivo.'); } imp.value = ''; };
  }
  const exportText = () => JSON.stringify({ app: 'german-master', version: 1, exported: new Date().toISOString(), state: GM.S }, null, 1);
  function importText(txt) {
    let o; try { o = JSON.parse(txt); } catch (e) { GM.toast('El texto no es una copia válida.'); return; }
    const s = o && o.app === 'german-master' && o.state ? o.state : null;
    if (!s || typeof s !== 'object' || !s.lessons) { GM.toast('El archivo no es una copia de German Master.'); return; }
    GM.replaceState(s); GM.applyTheme(); GM.toast('Progreso importado.'); render();
  }
  GM.viewActs.aeng = b => { st.engine = b.dataset.k; GM.save(); A.refresh(); render(); };
  GM.viewActs.atest = b => A.toggle(b, 'Guten Morgen! Wie geht es Ihnen?');
  GM.install.listen = () => { if (location.hash === '#ajustes') render(); };
  GM.viewActs.ainstall = async () => { const e = GM.install.evt; if (!e) return; e.prompt(); try { const r = await e.userChoice; if (r && r.outcome === 'accepted') { GM.install.done = true; GM.toast('German Master se instaló en tu dispositivo.'); } } catch (x) { } GM.install.evt = null; render(); };
  GM.viewActs.aaccent = b => { st.accent = b.dataset.k; GM.save(); GM.applyTheme(); render(); GM.fx && GM.fx.flip && GM.fx.flip(); };
  GM.viewActs.atheme = b => { st.theme = b.dataset.k; GM.save(); GM.applyTheme(); render(); };
  GM.viewActs.agoal = b => { st.goal = +b.dataset.k; GM.save(); GM.xpBadge(); render(); };
  GM.viewActs.asfx = b => { st.sfx = st.sfx === false; GM.save(); b.setAttribute('aria-checked', st.sfx); if (st.sfx) { GM.fx.armed = true; GM.fx.ok(); } };
  GM.viewActs.dexp = async () => {
    const out = $('[data-dout]', main), txt = exportText(), name = 'german-master-progreso-' + today() + '.json';
    if (GM.cap.downloads) {
      try { await GM.cap.downloads.save({ filename: name, data: txt }); GM.toast('Copia guardada.'); return; }
      catch (e) { if (e && e.code === 'declined') { GM.toast('Descarga cancelada.'); return; } }
    }
    out.innerHTML = `<p class="small" style="margin-top:10px">Copia este texto y guárdalo en un archivo .json:</p><textarea class="in" rows="5" readonly data-cpy></textarea>`;
    const ta = $('[data-cpy]', out); ta.value = txt; ta.focus(); ta.select();
  };
  GM.viewActs.dpaste = () => {
    const out = $('[data-dout]', main);
    out.innerHTML = `<p class="small" style="margin-top:10px">Pega aquí una copia exportada. Reemplazará tu progreso actual.</p><textarea class="in" rows="5" data-pin></textarea><div class="row" style="margin-top:8px"><button class="btn sm" data-pgo>Importar</button></div>`;
    $('[data-pgo]', out).onclick = () => importText($('[data-pin]', out).value);
  };
  GM.viewActs.dreset = () => {
    const out = $('[data-dout]', main);
    out.innerHTML = `<div class="box err" style="margin-top:12px"><b class="t">¿Seguro?</b>Se borrarán tus lecciones, ejercicios, repaso y exámenes${GM.sync.status === 'db' ? ', también en tu cuenta' : ''}. No se puede deshacer. Si quieres, exporta antes una copia.<div class="row" style="margin-top:8px"><button class="btn sm" style="background:var(--bad)" data-rgo>Sí, borrar todo</button><button class="btn ghost sm" data-rno>Cancelar</button></div></div>`;
    $('[data-rno]', out).onclick = () => { out.innerHTML = ''; };
    $('[data-rgo]', out).onclick = () => { const keep = Object.assign({}, GM.S.settings); GM.replaceState(Object.assign(GM.DEF(), { settings: keep })); GM.toast('Progreso borrado.'); render(); };
  };
  GM.onCap = () => { if (!main.querySelector('[data-dout] textarea')) render(); };
  render();
};

})();
