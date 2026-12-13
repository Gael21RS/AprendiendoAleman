'use strict';
/* German Master · inicio (panel), Vocabulario, Gramática, Verbos, Práctica y Escuchar */
(() => {
const { $, $$, esc, pct, today } = GM;
const V = GM.views;
const daysAgo = n => GM.addDays(today(), -n);
const allVocab = () => GM.C.lessons.flatMap(L => L.vocab.map((g, gi) => ({ L, g, gi })));
const ago = t => {
  const m = Math.round((Date.now() - t) / 60e3);
  if (m < 1) return 'ahora'; if (m < 60) return 'hace ' + m + ' min';
  const h = Math.round(m / 60); if (h < 24) return 'hace ' + h + (h === 1 ? ' hora' : ' horas');
  const d = Math.round(h / 24); return d === 1 ? 'ayer' : 'hace ' + d + ' días';
};
const LOGIC = { ruta: 'curso', aprobada: 'check', ejercicios: 'curso', repaso: 'repaso', juego: 'juegos', examen: 'examenes', dialogo: 'sprechen', escucha: 'hoeren' };
GM.greeting = () => {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? ['Guten Morgen', 'Buenos días'] : h >= 12 && h < 18 ? ['Guten Tag', 'Buenas tardes'] : ['Guten Abend', 'Buenas noches'];
};

/* ---------- INICIO ---------- */
V.inicio = main => {
  const S = GM.S, Ls = GM.C.lessons, st = S.settings;
  const cur = GM.L[GM.curLesson()], cst = GM.lessonState(cur.id), cs = S.lessons[cur.id] || {};
  const doneN = Ls.filter(l => GM.lessonState(l.id) === 'done').length, all = pct(doneN, Ls.length);
  const lv = cur.level, sk = GM.streak(), q = GM.srsQueue(), due = q.old.length + q.fresh.length;
  const goal = +st.goal || 50, xt = GM.xpToday(), ws = GM.wordStats();
  const week = Array.from({ length: 7 }, (_, i) => daysAgo(6 - i));
  const minToday = GM.studyMin([today()]), minWeek = GM.studyMin(week);
  const steps = cs.path ? Object.keys(cs.path).length : 0, hasPath = cur.dialogs.length > 0;
  const [gr, grEs] = GM.greeting(), name = (st.name || '').trim();
  const weak = GM.weakTags(3);

  /* objetivos de hoy: todos se calculan con datos reales */
  const goals = [
    { ok: xt >= goal, t: `Gana ${goal} XP`, d: `${Math.min(xt, goal)} de ${goal} XP`, p: pct(Math.min(xt, goal), goal), href: '#curso' },
    Object.keys(S.srs).length
      ? { ok: due === 0, t: 'Pon al día tu repaso', d: due ? `${due} ${due === 1 ? 'tarjeta pendiente' : 'tarjetas pendientes'}` : 'Sin tarjetas pendientes', p: due ? 0 : 100, href: '#repaso' }
      : { ok: false, t: 'Crea tus primeras tarjetas', d: 'Aparecen al terminar los ejercicios de una lección', p: 0, href: '#leccion-' + cur.id },
    { ok: minToday >= 10, t: 'Estudia 10 minutos', d: `${Math.min(minToday, 10)} de 10 min`, p: pct(Math.min(minToday, 10), 10), href: '#curso' }
  ];
  const goalsDone = goals.filter(g => g.ok).length;

  /* recomendaciones según tu progreso */
  const rec = [];
  if (due) rec.push({ ic: 'repaso', t: 'Repasa ' + due + (due === 1 ? ' tarjeta' : ' tarjetas'), d: 'El repaso a tiempo es lo que fija las palabras en la memoria a largo plazo.', href: '#repaso' });
  if (weak.some(w => GM.C.tags[w.tag])) rec.push({ ic: 'practica', t: 'Refuerza: ' + weak.map(w => GM.C.tags[w.tag]).filter(Boolean).slice(0, 2).join(', '), d: 'Son los temas donde más fallaste. La práctica adaptativa te da ejercicios de eso.', href: '#practica' });
  rec.push({ ic: 'curso', t: (cst === 'new' ? 'Empieza ' : 'Sigue con ') + cur.label + ' ' + cur.title_de, d: cst === 'new' ? cur.title_es + '.' : hasPath && steps < 4 ? `Llevas ${steps} de 4 pasos de la ruta.` : 'Completa los ejercicios con al menos un 60 % para aprobarla.', href: '#leccion-' + cur.id });
  const hs = S.skills.hoeren;
  if (hs.ok + hs.bad < 5) rec.push({ ic: 'hoeren', t: 'Entrena el oído', d: 'Escucha las conversaciones de las lecciones y responde preguntas de comprensión.', href: '#escuchar' });
  for (const L of ['A1', 'A2']) {
    const X = GM.P.exams.find(x => x.level === L || (x.id || '').toLowerCase().includes(L.toLowerCase())), r = X && S.exams[X.id];
    if (X && GM.levelPct(L) >= 80 && !(r && r.best >= 60)) { rec.push({ ic: 'examenes', t: 'Haz el examen ' + L, d: 'Ya completaste casi todo el nivel. Comprueba si lo dominas.', href: '#examen-' + X.id }); break; }
  }
  const motiv = xt >= goal ? '¡Meta de hoy cumplida! Lo que hagas ahora es ganancia.' : sk >= 3 ? `Llevas ${sk} días seguidos. No rompas la racha.` : doneN ? `Ya completaste ${doneN} ${doneN === 1 ? 'lección' : 'lecciones'}. Paso a paso se llega a A2.` : 'Cada día un poco: 10 minutos bastan para avanzar.';

  const lvCard = L => {
    const ls = Ls.filter(l => l.level === L), d = ls.filter(l => GM.lessonState(l.id) === 'done').length, left = ls.length - d;
    return `<div class="lvcard"><div class="row" style="flex-wrap:nowrap"><b class="lvk">${L}</b><div style="flex:1;min-width:0"><div class="small"><b>${d} de ${ls.length}</b> lecciones</div><div class="tiny muted">${left ? `Te ${left === 1 ? 'falta 1 lección' : 'faltan ' + left + ' lecciones'} para completar ${L}` : `¡Nivel ${L} completado!`}</div></div><b class="lvp">${GM.levelPct(L)} %</b></div>${GM.tabsHTML(L, cur.id)}</div>`;
  };
  const wmax = Math.max(10, ...week.map(d => GM.studyMin([d])));
  const DOW = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

  main.innerHTML = `
  <section class="hello glass">
    <div class="hello-t">
      <div class="small muted">${grEs}${name ? ', ' + esc(name) : ''}</div>
      <h1>${gr}${name ? ', ' + esc(name) : ''}!</h1>
      <p class="es" style="margin:6px 0 0">${esc(motiv)}</p>
      ${name ? '' : `<form class="namef" data-namef><label class="small" for="gmname">¿Cómo te llamas? Así te saludo por tu nombre.</label><div class="row" style="flex-wrap:nowrap;margin-top:6px"><input id="gmname" class="in" maxlength="30" autocomplete="given-name" placeholder="Tu nombre"><button class="btn sm">Guardar</button></div></form>`}
    </div>
    <div class="hello-r">${GM.ring(all, 92)}<div class="tiny muted" style="text-align:center;margin-top:4px">del curso<br><b class="chip lv" style="margin-top:4px">Nivel ${lv}</b></div></div>
  </section>

  <section class="next lc l-${cur.id}"><div class="big" aria-hidden="true">${cur.n}</div><div><div class="small muted">${cst === 'new' ? 'Tu siguiente lección' : 'Continúa donde lo dejaste'} · ${cur.label}</div><h2>${esc(cur.title_de)}</h2><div class="muted">${esc(cur.title_es)}</div>
    ${cst !== 'new' ? `<div class="nprog"><span>${hasPath ? `Ruta ${steps}/4` : 'Teoría y práctica'}</span><span>${cs.best != null ? `Evaluación: mejor ${cs.best} %` : 'Evaluación pendiente'}</span></div>` : ''}</div>
    <div class="row"><a class="btn" href="#leccion-${cur.id}">${cst === 'new' ? 'Empezar' : 'Continuar'}</a></div></section>

  <section class="pane qgames"><div class="row" style="margin-bottom:10px"><h3 style="flex:1;margin:0">Juega un rato</h3><a class="small" href="#juegos">Todos los juegos</a></div><div class="qgrid">${GM.GAMES.map(g => { const r = S.games[g.id] || {}; return `<button class="qg" data-act="qgame" data-g="${g.id}" ${GM.gameOK(g) ? '' : 'disabled'}><span class="si">${GM.icon(g.icon)}</span><b>${esc(g.name)}</b><span class="tiny muted">${r.best != null ? 'Récord: ' + r.best + ' ' + g.unit : 'Sin jugar'}</span></button>`; }).join('')}</div></section>

  <div class="stats4">
    <a class="stat pane" href="#progreso"><span class="si">${GM.icon('flame')}</span><b>${sk}</b><span>${sk === 1 ? 'día de racha' : 'días de racha'}</span></a>
    <a class="stat pane" href="#vocabulario"><span class="si">${GM.icon('words')}</span><b>${ws.learned}</b><span>palabras aprendidas</span></a>
    <a class="stat pane" href="#progreso"><span class="si">${GM.icon('clock')}</span><b>${GM.fmtMin(minToday)}</b><span>hoy · ${GM.fmtMin(minWeek)} esta semana</span></a>
    <a class="stat pane" href="#progreso"><span class="si">${GM.icon('bolt')}</span><b>${S.xp || 0}</b><span>XP en total</span></a>
  </div>

  <div class="grid g2" style="margin-top:14px">
    <div class="pane card"><div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0">Objetivos de hoy</h3><span class="chip ${goalsDone === 3 ? 'ok' : ''}">${goalsDone} de 3</span></div>
      <ul class="tgoals">${goals.map(g => `<li class="${g.ok ? 'ok' : ''}"><a href="${g.href}"><span class="gk">${g.ok ? GM.icon('check') : ''}</span><span class="gt"><b>${g.t}</b><span class="tiny muted">${g.d}</span>${g.ok ? '' : GM.bar(g.p)}</span></a></li>`).join('')}</ul></div>
    <div class="pane card"><h3>Tu progreso por nivel</h3><p class="small muted" style="margin:2px 0 10px">Cada barra es una lección; la marca dorada es la actual.</p>${lvCard('A1')}${lvCard('A2')}</div>
  </div>

  <div class="grid g2" style="margin-top:14px">
    <div class="pane card"><h3>Recomendado para ti</h3><div class="recs">${rec.slice(0, 3).map(r => `<a class="rec" href="${r.href}"><span class="si">${GM.icon(r.ic)}</span><span><b>${esc(r.t)}</b><span class="small muted">${esc(r.d)}</span></span></a>`).join('')}</div></div>
    <div class="pane card"><h3>Esta semana</h3><p class="small muted" style="margin:2px 0 0">Minutos de estudio por día. Solo cuenta el tiempo con la app abierta y en uso.</p>
      <div class="wk" role="img" aria-label="Minutos de estudio de los últimos 7 días">${week.map(d => { const m = GM.studyMin([d]); return `<div class="wkc ${d === today() ? 'now' : ''}"><span class="tiny">${m || ''}</span><i style="height:${Math.round(100 * m / wmax)}%"></i><b>${DOW[new Date(d + 'T12:00').getDay()]}</b></div>`; }).join('')}</div>
      <div class="row tiny muted" style="margin-top:8px"><span>${GM.fmtMin(minWeek)} en total</span><span class="sp"></span><span>${week.filter(d => S.days[d]).length} de 7 días activos</span></div></div>
  </div>

  <div class="pane card" style="margin-top:14px"><h3>Actividad reciente</h3>${(S.log || []).length ? `<ul class="acts">${S.log.slice(0, 6).map(a => `<li><span class="si">${GM.icon(LOGIC[a.k] || 'star')}</span><a href="${esc(a.href || '#progreso')}">${esc(a.txt)}</a><span class="tiny muted">${ago(a.t)}</span></li>`).join('')}</ul>` : '<p class="small muted">Aquí verás lo último que hiciste: pasos de la ruta, evaluaciones, repasos, juegos y exámenes.</p>'}</div>`;

  GM.viewActs.qgame = b => { GM._autostart = b.dataset.g; location.hash = '#juegos'; };
  const nf = $('[data-namef]', main);
  if (nf) nf.onsubmit = e => { e.preventDefault(); const v = $('#gmname', main).value.trim().slice(0, 30); if (!v) { $('#gmname', main).focus(); return; } st.name = v; GM.save(); GM.route(); };
};

/* ---------- Wort des Tages: una palabra por día, de las lecciones que ya empezaste ---------- */
function wod(main) {
  const S = GM.S, Ls = GM.C.lessons, cur = GM.L[GM.curLesson()];
  const src = Ls.filter(l => S.lessons[l.id]), ls = src.length ? src : Ls.slice(0, Math.max(3, cur.idx + 1));
  const all = ls.flatMap(l => l.vocab.flatMap(g => g.items)).filter(it => it.k !== 'v' && it.es);
  const pic = all.filter(it => it.k === 'n' && GM.pic(it.w)), pool = pic.length >= 5 ? pic : all;
  const seed = [...today()].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7), w = pool.length ? pool[seed % pool.length] : null;
  if (!w) return { html: '', bind() { } };
  const say = w.k === 'n' ? GM.nounSay(w) : w.w;
  const html = `<div class="wod" role="button" tabindex="0" aria-label="Palabra del día. Toca para ver su significado." data-wod><div class="fc-in">
      <div class="face"><div class="kick">${GM.icon('star')} Wort des Tages · palabra del día</div>${GM.pic(w.w) ? `<span class="wpic" aria-hidden="true">${GM.pic(w.w)}</span>` : ''}<div class="ww">${w.k === 'n' ? GM.nounHTML(w) : esc(w.w)}</div><div class="small muted" style="margin-top:auto">Toca la tarjeta para ver qué significa</div></div>
      <div class="face back"><div class="kick">${GM.icon('star')} Wort des Tages</div><div class="ww" style="font-size:22px">${esc(w.es)}</div><div class="pr">${esc(w.p || '')}</div>${w.exde ? `<p class="small" style="margin:6px 0 0"><b class="de">${esc(w.exde)}</b> <span class="muted">${esc(w.exes)}</span></p>` : ''}<div class="row" style="margin-top:auto;padding-top:10px;width:100%">${GM.aud(say)}${GM.assocBtn(w)}<span class="sp"></span>${S.srs[w.cid] ? '<span class="tiny muted">Ya está en tu repaso</span>' : '<button class="btn ghost sm" data-act="wodadd">Añadir al repaso</button>'}</div></div>
    </div></div>`;
  return {
    html, bind() {
      const el = main.querySelector('[data-wod]'); if (!el) return;
      const tog = () => { const on = el.classList.toggle('flipped'); GM.fx.flip(); el.setAttribute('aria-label', on ? 'Palabra del día: ' + w.w + ', ' + w.es : 'Palabra del día. Toca para ver su significado.'); if (on && GM.cap.audio !== 'none') GM.audio.speak(say); };
      el.addEventListener('click', e => { if (!e.target.closest('button,a')) tog(); });
      el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); tog(); } });
      GM.viewActs.wodadd = b => { if (GM.srsAdd(w.cid)) GM.save('srs'); b.outerHTML = '<span class="tiny muted">Añadida a tu repaso</span>'; GM.toast('Palabra añadida a tu repaso.'); };
    }
  };
}

/* ---------- VOCABULARIO ---------- */
V.vocabulario = main => {
  const S = GM.S, ws = GM.wordStats(), q = GM.srsQueue(), due = q.old.length + q.fresh.length;
  let lv = 'all';
  const learnedOf = g => g.items.filter(it => { const c = S.srs[it.cid]; return c && (c.reps > 0 || c.iv > 0); }).length;
  function render() {
    const W = wod(main);
    const cats = allVocab().filter(c => lv === 'all' || c.L.level === lv);
    main.innerHTML = `<div class="head"><div><h1>Vocabulario</h1><p>Las palabras del curso por temas, con artículo, plural, pronunciación aproximada y ejemplos. Toca un tema para verlo y estudiarlo.</p></div></div>
    <div class="stats4">
      <div class="stat pane"><span class="si">${GM.icon('words')}</span><b>${ws.learned}</b><span>aprendidas de ${ws.total}</span></div>
      <a class="stat pane" href="#repaso"><span class="si">${GM.icon('repaso')}</span><b>${due}</b><span>para repasar hoy</span></a>
      <a class="stat pane" href="#diccionario"><span class="si">${GM.icon('diccionario')}</span><b>${GM.D.length}</b><span>en el diccionario</span></a>
      <a class="stat pane" href="#juegos"><span class="si">${GM.icon('juegos')}</span><b>der·die·das</b><span>juegos de artículos</span></a>
    </div>
    ${W.html ? `<div style="margin-top:14px">${W.html}</div>` : ''}
    <div class="row" style="margin:16px 0 10px"><div class="seg" role="tablist" aria-label="Nivel">${[['all', 'Todo'], ['A1', 'A1'], ['A2', 'A2']].map(([k, l]) => `<button data-act="vlv" data-k="${k}" class="${lv === k ? 'on' : ''}">${l}</button>`).join('')}</div><span class="sp"></span><span class="small muted">${cats.length} temas</span></div>
    <div class="cats">${cats.map(({ L, g, gi }) => { const n = g.items.length, l = learnedOf(g); return `<details class="pane cat" data-cat="${L.id}:${gi}"><summary><span class="catn"><b>${esc(g.title)}</b><span class="tiny muted">${L.label} · ${esc(L.title_de)}</span></span><span class="catc"><span class="tiny muted">${l}/${n}</span>${GM.bar(pct(l, n))}</span></summary><div class="catb"></div></details>`; }).join('')}</div>`;
    W.bind();
    $$('details.cat', main).forEach(d => d.addEventListener('toggle', () => {
      if (!d.open) return; const b = d.querySelector('.catb'); if (b.dataset.on) return; b.dataset.on = 1;
      const [lid, gi] = d.dataset.cat.split(':'), g = GM.L[lid].vocab[+gi];
      const miss = g.items.filter(it => !S.srs[it.cid]).length;
      b.innerHTML = `<div class="row" style="margin:4px 0 10px">${miss ? `<button class="btn sm" data-act="vadd" data-c="${d.dataset.cat}">Añadir ${miss} ${miss === 1 ? 'palabra' : 'palabras'} al repaso</button>` : '<span class="chip ok">' + GM.icon('check') + ' Todo el tema está en tu repaso</span>'}<a class="btn ghost sm" href="#leccion-${lid}">Abrir la lección</a></div><div class="vlist">${g.items.map(GM.vItem).join('')}</div>`;
    }));
  }
  GM.viewActs.vlv = b => { lv = b.dataset.k; render(); };
  GM.viewActs.vadd = b => {
    const [lid, gi] = b.dataset.c.split(':'); let n = 0;
    GM.L[lid].vocab[+gi].items.forEach(it => { if (GM.srsAdd(it.cid)) n++; });
    if (n) GM.save('srs');
    b.outerHTML = `<span class="chip ok">${GM.icon('check')} ${n} ${n === 1 ? 'palabra añadida' : 'palabras añadidas'}</span>`;
    GM.toast(n ? `Listo: aparecerán en tu repaso (hasta ${S.settings.newPerDay} nuevas por día).` : 'Ya estaban en tu repaso.');
  };
  render();
};

/* ---------- GRAMÁTICA ---------- */
V.gramatica = main => {
  let lv = 'all';
  const open = (id, k) => { GM._ltab = { id, k }; location.hash = '#leccion-' + id; };
  function render() {
    const ls = GM.C.lessons.filter(L => lv === 'all' || L.level === lv);
    main.innerHTML = `<div class="head"><div><h1>Gramática</h1><p>Cada tema explicado paso a paso en español, con ejemplos y su traducción. Los términos gramaticales se explican la primera vez que aparecen.</p></div></div>
    <div class="grid g3">
      <a class="pane hubc" href="#casos"><span class="si">${GM.icon('casos')}</span><b>Los casos</b><span class="small muted">Nominativ, Akkusativ y Dativ: qué son, cómo cambian los artículos y cuándo se usan.</span></a>
      <a class="pane hubc" href="#verbos"><span class="si">${GM.icon('verbos')}</span><b>Verbos</b><span class="small muted">${Object.keys(GM.V).length} verbos con su conjugación, Partizip II y auxiliar. Separables, reflexivos y modales.</span></a>
      <a class="pane hubc" href="#tutor"><span class="si">${GM.icon('tutor')}</span><b>Pregunta al tutor</b><span class="small muted">${GM.inClaude ? 'Resuelve dudas de gramática con ejemplos.' : 'Disponible cuando abres German Master dentro de Claude.'}</span></a>
    </div>
    <div class="row" style="margin:18px 0 10px"><h2 style="margin:0;flex:1">Temas por lección</h2><div class="seg" role="tablist" aria-label="Nivel">${[['all', 'Todo'], ['A1', 'A1'], ['A2', 'A2']].map(([k, l]) => `<button data-act="glv" data-k="${k}" class="${lv === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="glist">${ls.map(L => `<div class="pane gl"><div class="glh"><span class="chip lv">${L.label}</span><b>${esc(L.title_de)}</b><span class="tiny muted">${esc(L.title_es)}</span></div><ul>${L.sections.map(s => `<li><button class="glink" data-act="gteo" data-id="${L.id}">${esc(s.h)}</button></li>`).join('')}</ul></div>`).join('')}</div>`;
  }
  GM.viewActs.glv = b => { lv = b.dataset.k; render(); };
  GM.viewActs.gteo = b => open(b.dataset.id, 'teoria');
  render();
};

/* ---------- VERBOS ---------- */
const MODALS = ['können', 'müssen', 'dürfen', 'sollen', 'wollen', 'mögen', 'möchten'];
V.verbos = main => {
  let f = 'all', qx = '';
  const list = Object.values(GM.V).sort((a, b) => a.inf.localeCompare(b.inf, 'de'));
  const F = { all: ['Todos', () => true], sep: ['Separables', v => !!v.prefix], refl: ['Reflexivos', v => !!v.refl], sein: ['Perfekt con sein', v => v.aux === 's'], mod: ['Modales', v => MODALS.includes(v.inf)] };
  const nrm = s => String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function rows() {
    const q = nrm(qx.trim());
    const vs = list.filter(F[f][1]).filter(v => !q || nrm(v.inf).includes(q) || nrm(v.es).includes(q));
    return vs.length ? vs.map(v => `<button class="vrow pane" data-act="conj" data-v="${esc(v.inf)}"><span><b class="de">${esc(v.inf)}</b><span class="small muted">${esc(v.es)}</span></span><span class="small de">${esc(v.pres[2])}</span><span class="small de vpp">${v.pp ? (v.aux === 's' ? 'ist ' : 'hat ') + esc(v.pp) : ''}</span></button>`).join('') : '<p class="muted">No hay verbos con ese filtro.</p>';
  }
  main.innerHTML = `<div class="head"><div><h1>Verbos</h1><p>Toca un verbo para ver su conjugación completa: presente, Perfekt (pasado hablado), Präteritum cuando se usa en A1–A2 e imperativo.</p></div></div>
    <div class="pane card" style="margin-bottom:12px"><p class="small" style="margin:0"><b>¿Qué es conjugar?</b> Cambiar la forma del verbo según quién hace la acción: <span class="de">ich lerne</span> (yo aprendo), <span class="de">du lernst</span> (tú aprendes). El <b>Partizip II</b> es la forma que se usa para el pasado con <i>haben</i> o <i>sein</i>: <span class="de">ich habe gelernt</span> (he aprendido / aprendí).</p></div>
    <div class="row" style="margin-bottom:10px"><input class="in" type="search" placeholder="Busca en alemán o español" aria-label="Buscar verbo" data-vq style="flex:1;min-width:200px"></div>
    <div class="seg" role="tablist" aria-label="Tipo de verbo" style="margin-bottom:12px">${Object.entries(F).map(([k, [l]]) => `<button data-act="vf" data-k="${k}" class="${f === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="vhead small muted"><span>Infinitivo</span><span>er/sie/es</span><span>Perfekt</span></div>
    <div class="vrows" data-rows>${rows()}</div>`;
  const R = $('[data-rows]', main);
  $('[data-vq]', main).oninput = e => { qx = e.target.value; R.innerHTML = rows(); };
  GM.viewActs.vf = b => { f = b.dataset.k; $$('[data-act=vf]', main).forEach(x => x.classList.toggle('on', x === b)); R.innerHTML = rows(); };
};

/* ---------- PRÁCTICA ---------- */
V.practicar = main => {
  const S = GM.S, q = GM.srsQueue(), due = q.old.length + q.fresh.length, weak = GM.weakTags(3);
  const open = (id, k) => { GM._ltab = { id, k }; location.hash = '#leccion-' + id; };
  const lrow = L => { const s = S.lessons[L.id], st = GM.lessonState(L.id), cur = L.id === GM.curLesson(); return `<button class="lrow" data-act="pex" data-id="${L.id}"><span class="chip ${st === 'done' ? 'ok' : cur ? 'cur' : ''}">${L.label}</span><span class="lrt"><b>${esc(L.title_de)}</b><span class="tiny muted">${L.exercises.length} ejercicios</span></span><span class="lrs">${st === 'done' ? `<span class="tiny ok">${GM.icon('check')} Aprobada · ${s.best} %</span>` : s && s.best != null ? `<span class="tiny muted">Mejor ${s.best} % · se aprueba con 60 %</span>` : cur ? '<span class="tiny cur">Lección actual</span>' : '<span class="tiny muted">Pendiente</span>'}</span></button>`; };
  main.innerHTML = `<div class="head"><div><h1>Práctica</h1><p>Ejercicios con corrección inmediata y explicación, repaso de lo aprendido, juegos y evaluaciones.</p></div></div>
  <div class="grid g2">
    <a class="pane hubc" href="#practica"><span class="si">${GM.icon('practica')}</span><b>Práctica adaptativa</b><span class="small muted">${weak.length ? 'Tus temas difíciles: ' + esc(weak.map(w => GM.C.tags[w.tag]).filter(Boolean).join(', ')) + '.' : 'Cuando falles ejercicios, aquí practicarás justo eso.'}</span></a>
    <a class="pane hubc" href="#repaso"><span class="si">${GM.icon('repaso')}</span><b>Repaso espaciado</b><span class="small muted">${due ? due + (due === 1 ? ' tarjeta pendiente hoy.' : ' tarjetas pendientes hoy.') : 'Todo al día. Las tarjetas vuelven justo antes de que las olvides.'}</span></a>
    <a class="pane hubc" href="#examenes"><span class="si">${GM.icon('examenes')}</span><b>Exámenes A1 y A2</b><span class="small muted">${GM.P.exams.map(X => { const r = S.exams[X.id]; return esc(X.title) + ': ' + (r ? (r.best >= 60 ? 'aprobado, ' : 'mejor ') + r.best + ' %' : 'sin hacer'); }).join(' · ')}</span></a>
  </div>
  ${['A1', 'A2'].map(lv => `<div class="pane card" style="margin-top:14px"><div class="row"><h3 style="flex:1;margin:0">Evaluaciones de lección · ${lv}</h3><span class="chip lv">${GM.levelPct(lv)} % aprobado</span></div><div class="lrows">${GM.C.lessons.filter(L => L.level === lv).map(lrow).join('')}</div></div>`).join('')}`;
  GM.viewActs.pex = b => open(b.dataset.id, 'ejercicios');
};

/* ---------- ESCUCHAR ---------- */
V.escuchar = main => {
  const S = GM.S, hs = S.skills.hoeren, hp = GM.skillPct('hoeren');
  let lv = 'all', mode = 'de';
  const dl = () => GM.C.lessons.filter(L => lv === 'all' || L.level === lv).flatMap(L => L.dialogs.map((d, di) => ({ L, d, di })));
  const VO = ['buttery', 'airy', 'glassy'];
  function render() {
    const items = dl();
    main.innerHTML = `<div class="head"><div><h1>Escuchar</h1><p>Conversaciones cotidianas en alemán con transcripción y traducción, preguntas de comprensión y entrenamiento de pronunciación.</p></div></div>
    <div class="grid g2">
      <a class="pane hubc" href="#pronunciacion"><span class="si">${GM.icon('pronunciacion')}</span><b>Pronunciación</b><span class="small muted">Alfabeto, Umlauts (ä, ö, ü), ß y los sonidos difíciles para hispanohablantes. Escucha y repite.</span></a>
      <div class="pane hubc"><span class="si">${GM.icon('hoeren')}</span><b>Tu comprensión auditiva</b><span class="small muted">${hs.ok + hs.bad ? `${hp} % de aciertos en ${hs.ok + hs.bad} respuestas.` : 'Todavía sin respuestas. Empieza con una conversación.'}</span></div>
    </div>
    ${GM.cap.audio === 'none' ? '<div class="box note" style="margin-top:14px"><b class="t">Sin audio</b>Este navegador no tiene una voz alemana disponible. Revisa Configuración → Audio.</div>' : ''}
    <div class="row" style="margin:18px 0 10px;gap:10px"><h2 style="margin:0;flex:1">Conversaciones</h2>
      <div class="seg" aria-label="Nivel">${[['all', 'Todo'], ['A1', 'A1'], ['A2', 'A2']].map(([k, l]) => `<button data-act="elv" data-k="${k}" class="${lv === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="seg fit" aria-label="Qué mostrar" style="margin-bottom:12px">${[['audio', 'Solo audio'], ['de', 'Alemán'], ['both', 'Alemán y español']].map(([k, l]) => `<button data-act="emode" data-k="${k}" class="${mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="cats">${items.map(({ L, d, di }) => { const nq = L.exercises.filter(e => e.type === 'listen').length; return `<details class="pane cat" data-dl="${L.id}:${di}"><summary><span class="catn"><b>${esc(d.title)}</b><span class="tiny muted">${L.label} · ${esc(L.title_de)} · ${d.lines.length} frases${nq ? ' · ' + nq + ' preguntas' : ''}</span></span><span class="catc">${GM.icon('hoeren')}</span></summary><div class="catb"></div></details>`; }).join('')}</div>`;
    $$('details[data-dl]', main).forEach(dEl => dEl.addEventListener('toggle', () => { if (dEl.open) fill(dEl); }));
  }
  function fill(dEl) {
    const b = dEl.querySelector('.catb'); const [lid, di] = dEl.dataset.dl.split(':'), L = GM.L[lid], d = L.dialogs[+di];
    const sp = [...new Set(d.lines.map(l => l[0]))], lq = L.exercises.filter(e => e.type === 'listen');
    b.innerHTML = `<div class="row" style="margin:4px 0 10px"><button class="btn sm" data-all>${GM.icon('play')} Escuchar la conversación</button>${lq.length ? `<button class="btn ghost sm" data-q>Preguntas de comprensión (${lq.length})</button>` : ''}</div>
      <div class="dlines ${mode}">${d.lines.map(([w, de, es]) => `<div class="dline"><span class="who">${esc(w)}</span>${GM.aud(de)}<div><div class="de">${esc(de)}</div><div class="es">${esc(es)}</div></div></div>`).join('')}</div><div data-qh style="margin-top:12px"></div>`;
    b.querySelector('[data-all]').onclick = ev => { GM.logAct('escucha', `Escuchaste: ${d.title}`, '#escuchar'); GM.audio.toggle(ev.currentTarget, d.lines.map(l => l[1]).join(' '), { lines: d.lines.map(([w, de]) => ({ text: de, voice: VO[sp.indexOf(w) % 3] })) }); };
    const qb = b.querySelector('[data-q]');
    if (qb) qb.onclick = () => { qb.remove(); GM.Ex.run(b.querySelector('[data-qh]'), lq, { onFinish: sum => { if (sum.total) GM.logAct('escucha', `Comprensión auditiva ${L.label}: ${sum.p} %`, '#escuchar'); return ''; } }); };
  }
  GM.viewActs.elv = btn => { lv = btn.dataset.k; render(); };
  GM.viewActs.emode = btn => { mode = btn.dataset.k; $$('[data-act=emode]', main).forEach(x => x.classList.toggle('on', x === btn)); $$('.dlines', main).forEach(x => { x.classList.remove('audio', 'de', 'both'); x.classList.add(mode); }); };
  render();
};
})();
