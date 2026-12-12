'use strict';
/* German Master · vistas: inicio, curso, lección, repaso, práctica adaptativa y los casos */
(() => {
const { $, $$, esc, pct, shuffle, today } = GM;
const V = GM.views;
const plural = it => it.art.includes('Pl') ? 'solo plural' : it.pl === '-' ? 'sin plural' : 'die ' + it.pl;
const nounSay = it => it.art.includes('Pl') ? 'die ' + it.w : it.pl === '-' ? it.art + ' ' + it.w : it.art + ' ' + it.w + ', die ' + it.pl;
const artOf = it => it.art.includes('Pl') ? '<span class="art pl">die</span>' : `<span class="art ${GM.artCls(it.art)}">${it.art}</span>`;
GM.nounSay = nounSay;
GM.nounHTML = it => `<span class="dot ${it.art.includes('Pl') ? 'pl' : GM.artCls(it.art)}" aria-hidden="true"></span>${artOf(it)} <span>${esc(it.w)}</span>`;
const daysAgo = n => GM.addDays(today(), -n);
function streak() { let n = 0, d = today(); if (!GM.S.days[d]) d = daysAgo(1); while (GM.S.days[d]) { n++; d = GM.addDays(d, -1); } return n; }
GM.streak = streak;

/* ---------- conjugación (modal) ---------- */
const PERS = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
GM.conjHTML = inf => {
  const v = GM.V[inf]; if (!v) return '<p class="muted">Sin datos de conjugación.</p>';
  const tbl = (title, forms) => `<div class="pane card" style="padding:14px"><h3 style="margin-bottom:8px">${title}</h3><div class="conj">${forms.map((f, i) => `<span>${PERS[i]}</span><b class="de">${esc(f)}</b>`).join('')}</div></div>`;
  const flags = [v.prefix ? `separable: <b>${esc(v.prefix)}-</b> va al final de la frase` : '', v.refl ? 'reflexivo' : ''].filter(Boolean).join(' · ');
  return `<div class="row" style="gap:10px;margin-bottom:6px"><h2 class="de">${esc(v.inf)}</h2>${GM.aud(v.inf)}</div>
    <p style="margin:0">${esc(v.es)} <span class="pr">${esc(v.p)}</span></p>${flags ? `<p class="small muted">${flags}</p>` : ''}
    ${v.pp ? `<p class="small"><b>Partizip II:</b> <span class="de">${esc(v.pp)}</span> · <b>Auxiliar:</b> ${v.aux === 's' ? 'sein' : 'haben'}</p>` : ''}
    <div class="grid g2" style="margin-top:10px">${tbl('Präsens · presente', v.pres)}${v.perf && v.perf.length ? tbl('Perfekt · pasado', v.perf) : ''}${v.prt && v.prt.length ? tbl('Präteritum · pasado (escrito)', v.prt) : ''}
    ${v.imp ? `<div class="pane card" style="padding:14px"><h3 style="margin-bottom:8px">Imperativ · imperativo</h3><div class="conj"><span>du</span><b class="de">${esc(v.imp.du)}</b><span>ihr</span><b class="de">${esc(v.imp.ihr)}</b><span>Sie</span><b class="de">${esc(v.imp.Sie)}</b></div></div>` : ''}</div>
    ${v.note ? `<div class="box note"><b class="t">Nota</b>${esc(v.note)}</div>` : ''}`;
};
GM.acts.conj = b => GM.modal(GM.conjHTML(b.dataset.v));

/* ---------- INICIO ---------- */
const tabFill = id => { const s = GM.lessonState(id); return s === 'done' ? 100 : s === 'started' ? Math.max(18, Math.min(85, GM.lessonPct(id))) : 0; };
GM.tabsHTML = (lv, cur, mini) => {
  const ls = GM.C.lessons.filter(l => l.level === lv);
  return `<div class="tabs" style="grid-template-columns:repeat(${ls.length},minmax(0,1fr))${mini ? ';align-items:stretch' : ''}">${ls.map(l => { const f = mini ? 100 : tabFill(l.id); return `<a class="tabk lc l-${l.id} ${f >= 40 ? 'full' : ''} ${l.id === cur ? 'now' : ''}" href="#leccion-${l.id}" style="--fill:${f}%${mini ? ';height:44px' : ''}" title="${l.label} ${esc(l.title_de)}" aria-label="Lección ${l.label}: ${esc(l.title_de)}${!mini && f === 100 ? ', completada' : ''}"><span>${l.n}</span></a>`; }).join('')}</div>`;
};
/* El panel de inicio está en views4.js */

/* ---------- CURSO ---------- */
V.curso = main => {
  const band = lv => {
    const ls = GM.C.lessons.filter(l => l.level === lv);
    return `<div class="lvlband"><h2>Nivel ${lv}</h2><span class="chip" style="color:var(--${lv.toLowerCase()})">${GM.levelPct(lv)} % completado</span><span class="sp"></span></div>
    <div class="grid g3">${ls.map(l => { const s = GM.lessonState(l.id), b = GM.lessonPct(l.id); return `<a class="pane lcard lc l-${l.id} ${s === 'done' ? 'isdone' : ''} ${l.id === GM.curLesson() ? 'iscur' : ''}" href="#leccion-${l.id}"><div class="band"><b>${l.n}</b><span>${s === 'done' ? 'Completada' : lv}</span></div><h3>${esc(l.title_de)}</h3><p class="es">${esc(l.title_es)}</p><div class="row">${s === 'done' ? `<span class="chip ok">${GM.icon('check')} Aprobada · ${b} %</span>` : l.id === GM.curLesson() ? '<span class="chip cur">Lección actual</span>' : s === 'started' ? '<span class="chip lv">En curso</span>' : '<span class="chip">Pendiente</span>'}<span class="sp"></span>${s === 'started' && GM.S.lessons[l.id].best != null ? `<span class="tiny muted">Mejor: ${b} %</span>` : ''}</div>${GM.bar(s === 'done' ? 100 : b)}</a>`; }).join('')}</div>`;
  };
  main.innerHTML = `<div class="head"><div><h1>Aprender</h1><p>25 lecciones originales de A1 y A2. Cada una trae teoría en español, vocabulario con artículo y plural, diálogo o lectura, pronunciación, ejercicios con solución y un resumen final. Se completa con un 60 % de aciertos.</p></div></div>${band('A1')}${band('A2')}
  <p class="small muted" style="margin-top:20px">El curso llega hasta A2 incluido. El Genitiv, la voz pasiva y las oraciones de relativo pertenecen a B1 y no forman parte de este curso.</p>`;
};

/* ---------- LECCIÓN ---------- */
const letter = i => String.fromCharCode(65 + i);
function block(b) {
  if (b.t === 'p') return `<p>${b.html}</p>`;
  if (b.t === 'table') return `<div class="tbl"><table><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (b.t === 'ex') return `<div class="exs">${b.items.map(([de, pr, es]) => `<div class="exl">${GM.aud(de)}<div><div class="de">${esc(de)}</div>${pr ? `<div class="pr">${esc(pr)}</div>` : ''}<div class="es">${esc(es)}</div></div></div>`).join('')}</div>`;
  if (b.t === 'rule') return `<div class="box rule"><b class="t">Grammatik · regla</b>${b.html}</div>`;
  if (b.t === 'tip') return `<div class="box tip"><b class="t">${GM.icon('bulb')} Lerntipp · consejo</b>${b.html}</div>`;
  if (b.t === 'note') return `<div class="box note"><b class="t">Nota</b>${b.html}</div>`;
  if (b.t === 'err') return `<div class="box err"><b class="t">Errores frecuentes</b>${b.items.map(([w, r, y]) => `<div class="errl"><span class="w">✗ ${esc(w)}</span><span class="r">✓ ${esc(r)}</span><span class="y">${esc(y)}</span></div>`).join('')}</div>`;
  return '';
}
GM.block = block;
const kommHTML = notes => `<div class="komm"><b>KOMMUNIKATION</b><div>${notes.map(([x, y]) => `<div class="it"><b class="de">${esc(x)}</b><span class="es">${esc(y)}</span></div>`).join('')}</div></div>`;
const exLine = it => it.exde ? `<div class="ex"><b>${esc(it.exde)}</b> — ${esc(it.exes)} ${GM.aud(it.exde, 'Escuchar el ejemplo')}</div>` : '';
const vPic = it => { const p = GM.pic(it.w); return p ? `<span class="vpic" aria-hidden="true">${p}</span>` : ''; };
const vAct = (it, say) => `<div class="vact">${GM.assocBtn(it)}${GM.aud(say)}</div>`;
function vItem(it) {
  if (it.k === 'n') return `<div class="vi"><div><span class="w">${vPic(it)}${GM.nounHTML(it)}</span><div class="plu">Plural: ${esc(plural(it))}</div></div><div class="mean">${esc(it.es)}<div class="pr">${esc(it.p)}</div></div>${vAct(it, nounSay(it))}${exLine(it)}${GM.assocHTML(it)}</div>`;
  if (it.k === 'v') { const v = GM.V[it.w] || {}; return `<div class="vi"><div><span class="w">${esc(it.w)}</span><div class="plu">verbo${v.prefix ? ' separable' : ''}${v.refl ? ' reflexivo' : ''}${v.pp ? ', ' + (v.aux === 's' ? 'ist ' : 'hat ') + esc(v.pp) : ''}</div></div><div class="mean">${esc(v.es || '')}<div class="pr">${esc(v.p || '')}</div></div><div class="row vact" style="gap:6px;flex-wrap:nowrap">${GM.assocBtn(it)}${GM.aud(it.w)}<button class="btn ghost sm" data-act="conj" data-v="${esc(it.w)}">Conjugar</button></div>${exLine(it)}${GM.assocHTML(it)}</div>`; }
  return `<div class="vi"><div><span class="w">${vPic(it)}${esc(it.w)}</span></div><div class="mean">${esc(it.es)}<div class="pr">${esc(it.p)}</div></div>${vAct(it, it.w)}${exLine(it)}${GM.assocHTML(it)}</div>`;
}
GM.vItem = vItem;
const VOICES = ['buttery', 'airy', 'glassy', 'rounded'];
const CAN = [[2, '✓', 'Lo sé hacer'], [1, '~', 'Más o menos'], [0, '✗', 'Todavía no']];

V.leccion = (main, id) => {
  const L = GM.L[id];
  if (!L) { main.innerHTML = `<div class="pane card"><h2>Lección no encontrada</h2><a class="btn" href="#curso">Ver el curso</a></div>`; return; }
  if (!GM.S.lessons[id]) { GM.S.lessons[id] = { start: today() }; GM.save(); }
  const hasPath = L.dialogs.length > 0;
  const tabs = (hasPath ? [['ruta', 'Ruta']] : []).concat([['teoria', 'Teoría'], ['vocab', 'Vocabulario']]);
  if (L.dialogs.length || L.readings.length) tabs.push(['dialogo', L.dialogs.length ? (L.readings.length ? 'Diálogo y lectura' : 'Diálogo') : 'Lectura']);
  if (L.pron.length) tabs.push(['pron', 'Pronunciación']);
  tabs.push(['ejercicios', 'Ejercicios'], ['resumen', 'Resumen']);
  const prev = GM.C.lessons[L.idx - 1], next = GM.C.lessons[L.idx + 1];
  const st = GM.lessonState(id), s = GM.S.lessons[id];
  main.innerHTML = `<section class="opener" aria-label="Lección ${L.label}">
      <div class="crumb"><a href="#curso">← Curso</a><span>Nivel ${L.level}</span>${st === 'done' ? `<span class="onk">${GM.icon('check')} Completada, ${s.best} %</span>` : s.best != null ? `<span class="onk">Mejor resultado: ${s.best} %</span>` : ''}</div>
      <div class="num" aria-hidden="true">${L.n}</div>
      <div><div class="word">${L.n ? 'Lektion ' + GM.numDe(L.n) : 'Einstieg'}</div><h1>${esc(L.title_de)}</h1><div class="sub">${esc(L.title_es)}</div></div>
    </section>
    <div class="seg" role="tablist" aria-label="Partes de la lección">${tabs.map(([k, l]) => `<button role="tab" data-act="tab" data-k="${k}">${l}</button>`).join('')}</div>
    <div id="lpanel" style="margin-top:16px"></div>
    <div class="row" style="margin-top:26px">${prev ? `<a class="btn ghost" href="#leccion-${prev.id}">← ${prev.label} ${esc(prev.title_de)}</a>` : ''}<span class="sp"></span>${next ? `<a class="btn ghost" href="#leccion-${next.id}">${next.label} ${esc(next.title_de)} →</a>` : ''}</div>`;
  const panel = $('#lpanel');
  const inSrs = () => L.vocab.every(g => g.items.every(it => GM.S.srs[it.cid]));
  const R = {
    ruta() { GM.renderPath(panel, L, { show: k => { show(k); $('.seg', main).scrollIntoView({ block: 'start', behavior: 'smooth' }); } }); },
    teoria() {
      panel.innerHTML = `<section class="pane sec"><h2>Lernziele <span class="muted small" style="font-weight:500;letter-spacing:0">objetivos</span></h2><p class="small muted" style="margin:0 0 8px">Al terminar esta lección podrás:</p><ul class="goals">${L.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></section>` +
        L.sections.map((s2, i) => `<section class="pane sec"><h2><span class="stag">${L.n}${letter(i)}</span>${esc(s2.h)}</h2>${s2.blocks.map(block).join('')}</section>`).join('') +
        `<div class="row"><button class="btn" data-act="tab" data-k="vocab">Seguir con el vocabulario →</button></div>`;
    },
    vocab() {
      const done = inSrs();
      panel.innerHTML = `<div class="row" style="margin-bottom:12px"><p class="muted small" style="margin:0;flex:1;min-width:220px">Cada sustantivo con su artículo y su plural: <b class="der">der</b> masculino, <b class="das">das</b> neutro, <b class="die">die</b> femenino. Toca el altavoz para escuchar. <span class="mascots">Truco visual: imagina cada sustantivo junto a la mascota de su género, 🦁 <b class="der">der</b> Löwe, 🐈 <b class="die">die</b> Katze y 🐎 <b class="das">das</b> Pferd. Con ${GM.icon('bulb')} creas tu propia asociación.</span></p><button class="btn sm ${done ? 'ghost' : ''}" data-act="addcards" ${done ? 'disabled' : ''}>${done ? 'Ya está en tu repaso' : 'Añadir al repaso espaciado'}</button></div>` +
        L.vocab.map(g => `<section class="pane sec"><h2>${esc(g.title)}</h2><div class="voc">${g.items.map(vItem).join('')}</div></section>`).join('');
    },
    dialogo() {
      panel.innerHTML = L.dialogs.map((d, di) => {
        const sp = [...new Set(d.lines.map(l => l[0]))];
        return `<section class="pane sec"><div class="row" style="margin-bottom:10px"><h2 style="flex:1;margin:0">${esc(d.title)}</h2><button class="btn sm audio-only" data-act="playdlg" data-d="${di}">${GM.icon('play')} Escuchar todo</button><button class="btn ghost sm" data-act="toggleEs">Ocultar traducción</button></div>
        <div class="dl">${d.lines.map(([who, de, es]) => `<div class="bub ${sp.indexOf(who) % 2 ? 'r' : ''}"><div class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><div style="flex:1"><div class="who">${esc(who)}</div><div class="de">${esc(de)}</div><div class="es">${esc(es)}</div></div>${GM.aud(de)}</div></div>`).join('')}</div>
        <div class="rpbar"><span class="small muted">Practica este diálogo con role-play:</span>${sp.map(w => `<button class="btn ghost sm" data-act="rp" data-d="${di}" data-me="${esc(w)}">${GM.icon('sprechen')} Ser ${esc(w)}</button>`).join('')}</div><div data-rphost="${di}"></div>
        ${d.notes && d.notes.length ? kommHTML(d.notes) : ''}</section>`;
      }).join('') + L.readings.map(r => `<section class="pane sec"><div class="row"><h2 style="flex:1;margin:0">${esc(r.title)}</h2><span class="chip">${GM.icon('lesen')} Lectura</span></div>${r.paras.map(pa => `<div class="read row" style="flex-wrap:nowrap;align-items:flex-start"><div style="flex:1">${esc(pa)}</div>${GM.aud(pa)}</div>`).join('')}${r.gloss && r.gloss.length ? `<div class="row" style="margin-top:6px">${r.gloss.map(([a, b]) => `<span class="chip"><b class="de" style="color:var(--ink)">${esc(a)}</b>&nbsp;= ${esc(b)}</span>`).join('')}</div>` : ''}</section>`).join('');
    },
    pron() {
      panel.innerHTML = L.pron.map((s2, si) => `<section class="pane sec"><h2><span class="stag">${GM.icon('sprechen')}</span>${esc(s2.title)}</h2>${s2.paras.map(x => `<p>${x}</p>`).join('')}
        <div class="voc">${s2.words.map(([w, pr, es], wi) => `<div class="vi"><div><span class="w">${esc(w)}</span><div class="pr">${esc(pr)}</div></div><div class="mean">${esc(es)}</div><div class="row" style="gap:6px;flex-wrap:nowrap">${GM.aud(w)}${GM.aud(w, 'Escuchar despacio', true)}<button class="btn ghost sm" data-act="prac" data-s="${si}" data-w="${wi}">Practicar</button></div></div>`).join('')}</div>
        ${s2.say.length ? `<h3 style="margin:16px 0 8px">Frases para practicar</h3><div class="exs">${s2.say.map(([de, pr, es], k) => `<div class="exl">${GM.aud(de)}<div><div class="de">${esc(de)}</div><div class="pr">${esc(pr)}</div><div class="es">${esc(es)}</div><button class="btn ghost sm" style="margin-top:6px" data-act="prac" data-s="${si}" data-y="${k}">Practicar</button></div></div>`).join('')}</div>` : ''}</section>`).join('') +
        `<div class="box note"><b class="t">Sobre la pronunciación escrita</b>La pronunciación entre corchetes es una ayuda aproximada con letras del español: la tilde marca la sílaba fuerte y la vocal doble indica vocal larga. La referencia real es el audio.</div>`;
    },
    ejercicios() {
      const s2 = GM.S.lessons[id] || {};
      panel.innerHTML = `<div class="pane card" data-intro style="margin-bottom:14px"><div class="row"><div style="flex:1;min-width:220px"><h3>${L.exercises.length} ejercicios</h3><p class="small muted" style="margin:0">Con corrección inmediata y explicación. La lección se completa con un 60 % de aciertos.${s2.best != null ? ` Tu mejor resultado: ${s2.best} %.` : ''}</p></div><button class="btn" data-act="startex">${s2.attempts ? 'Empezar otra vez' : 'Empezar'}</button></div></div><div data-exhost></div>`;
    },
    resumen() {
      const s2 = GM.S.lessons[id] || (GM.S.lessons[id] = {}), can = s2.can || {};
      const gram = L.sections.flatMap((sec, i) => sec.blocks.filter(b => b.t === 'table' || b.t === 'rule').map(b => ({ b, h: sec.h, tag: L.n + letter(i) })));
      const notes = L.dialogs.flatMap(d => d.notes || []);
      const cnt = { der: 0, die: 0, das: 0, pl: 0, v: 0, x: 0 };
      L.vocab.forEach(g => g.items.forEach(it => { if (it.k === 'n') cnt[it.art.includes('Pl') ? 'pl' : it.art]++; else cnt[it.k]++; }));
      const done = inSrs(); let lastH = '';
      panel.innerHTML = `<section class="pane sec"><h2>Das kann ich <span class="muted small" style="font-weight:500;letter-spacing:0">lo que ya sé hacer</span></h2>
        <p class="small muted">Evalúate con sinceridad: ✓ lo sé hacer, ~ más o menos, ✗ todavía no. Lo que marques se guarda.</p>
        <div class="can">${L.goals.map((g, i) => `<div class="it"><span>${esc(g)}</span><div class="opts3" role="group" aria-label="${esc(g)}">${CAN.map(([v, t, l]) => `<button data-act="can" data-i="${i}" data-v="${v}" class="${can[i] === v ? 'on' : ''}" aria-pressed="${can[i] === v}" title="${l}" aria-label="${l}">${t}</button>`).join('')}</div></div>`).join('')}</div>
        <div data-cansum style="margin-top:12px"></div></section>
        ${gram.length ? `<section class="pane sec"><h2>Grammatik <span class="muted small" style="font-weight:500;letter-spacing:0">la gramática de la lección</span></h2>${gram.map(t => { const h = t.h !== lastH ? `<h3 style="margin:16px 0 4px;display:flex;align-items:center;gap:8px"><span class="stag" style="height:24px;min-width:34px;font-size:12px">${t.tag}</span>${esc(t.h)}</h3>` : ''; lastH = t.h; return h + block(t.b); }).join('')}</section>` : ''}
        ${notes.length ? `<section class="pane sec"><h2>Kommunikation <span class="muted small" style="font-weight:500;letter-spacing:0">expresiones útiles</span></h2>${kommHTML(notes)}</section>` : ''}
        <section class="pane sec"><h2>Wortschatz <span class="muted small" style="font-weight:500;letter-spacing:0">vocabulario</span></h2><div class="legend">
          <div><span class="dot der"></span><b class="art der">der</b>&nbsp;${cnt.der} masculinos</div><div><span class="dot das"></span><b class="art das">das</b>&nbsp;${cnt.das} neutros</div><div><span class="dot die"></span><b class="art die">die</b>&nbsp;${cnt.die} femeninos</div>
          ${cnt.pl ? `<div><span class="dot pl"></span><b class="art pl">die</b>&nbsp;${cnt.pl} solo en plural</div>` : ''}<div>${GM.icon('schreiben').replace('<svg', '<svg style="width:18px;height:18px"')}&nbsp;${cnt.v} verbos</div><div>${GM.icon('sprechen').replace('<svg', '<svg style="width:18px;height:18px"')}&nbsp;${cnt.x} expresiones</div></div>
          <div class="row" style="margin-top:12px"><button class="btn ghost sm" data-act="tab" data-k="vocab">Ver el vocabulario</button><button class="btn sm ${done ? 'ghost' : ''}" data-act="addcards" ${done ? 'disabled' : ''}>${done ? 'Ya está en tu repaso' : 'Añadir al repaso espaciado'}</button></div></section>`;
      canSum();
    }
  };
  function canSum() {
    const el = panel.querySelector('[data-cansum]'); if (!el) return;
    const can = (GM.S.lessons[id] || {}).can || {}, n = L.goals.length;
    const ok = L.goals.filter((_, i) => can[i] === 2).length, rated = L.goals.filter((_, i) => can[i] != null).length, weak = rated - ok;
    el.innerHTML = !rated ? '' : `<div class="row"><div style="flex:1;min-width:200px"><b>${ok} de ${n} objetivos logrados.</b>${weak ? ` <span class="muted small">Repasa la teoría de lo que marcaste con ~ o ✗ y vuelve a hacer los ejercicios.</span>` : ' <span class="muted small">¡Muy bien! Ya puedes pasar a la siguiente lección.</span>'}</div>${weak ? '<button class="btn ghost sm" data-act="tab" data-k="teoria">Repasar la teoría</button><button class="btn sm" data-act="tab" data-k="ejercicios">Hacer los ejercicios</button>' : next ? `<a class="btn sm" href="#leccion-${next.id}">Siguiente lección →</a>` : ''}</div>`;
  }
  function show(k) {
    GM.audio.stop(); GM._ltab = { id, k };
    $$('.seg button', main).forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-selected', b.dataset.k === k); });
    R[k]();
  }
  GM.viewActs.tab = b => { show(b.dataset.k); if (b.closest('#lpanel')) $('.seg', main).scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  GM.viewActs.can = b => { const s2 = GM.S.lessons[id] || (GM.S.lessons[id] = {}); s2.can = s2.can || {}; const i = +b.dataset.i, v = +b.dataset.v; s2.can[i] = v; GM.save(); b.parentNode.querySelectorAll('button').forEach(x => { const on = +x.dataset.v === v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); canSum(); };
  GM.viewActs.addcards = b => { const n = GM.addLessonCards(L); GM.toast(n ? n + ' tarjetas añadidas a tu repaso.' : 'Ya estaban en tu repaso.'); b.disabled = true; b.textContent = 'Ya está en tu repaso'; b.classList.add('ghost'); };
  GM.viewActs.playdlg = b => { const d = L.dialogs[+b.dataset.d]; const sp = [...new Set(d.lines.map(l => l[0]))]; GM.audio.toggle(b, d.lines.map(l => l[1]).join(' '), { lines: d.lines.map(([w, de]) => ({ text: de, voice: VOICES[sp.indexOf(w) % 4] })) }); };
  GM.viewActs.rp = b => { const di = +b.dataset.d, host = panel.querySelector(`[data-rphost="${di}"]`); b.parentNode.querySelectorAll('[data-me]').forEach(x => x.classList.toggle('on', x === b)); GM.audio.stop(); GM.roleplay(host, L.dialogs[di], b.dataset.me, null); host.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  GM.viewActs.toggleEs = b => { const sec = b.closest('section'); sec.classList.toggle('hide-es'); b.textContent = sec.classList.contains('hide-es') ? 'Mostrar traducción' : 'Ocultar traducción'; };
  GM.viewActs.prac = b => {
    const s2 = L.pron[+b.dataset.s], item = b.dataset.w != null ? s2.words[+b.dataset.w] : s2.say[+b.dataset.y];
    const e = { id: 'p:' + id + ':' + b.dataset.s + ':' + (b.dataset.w != null ? b.dataset.w : 'y' + b.dataset.y), type: 'speak', tags: ['aussprache'], skill: 'sprechen', say: item[0], es: item[2], expl: '' };
    const box = GM.modal('<h2 style="margin-bottom:12px">Practica la pronunciación</h2><div data-host></div>');
    GM.Ex.mount(box.querySelector('[data-host]'), e, {});
  };
  GM.viewActs.startex = () => {
    panel.querySelector('[data-intro]').remove();
    GM.Ex.run(panel.querySelector('[data-exhost]'), L.exercises, {
      onFinish: sum => {
        if (sum.partial || !sum.total) return '';
        const s2 = GM.S.lessons[id] || (GM.S.lessons[id] = {});
        s2.attempts = (s2.attempts || 0) + 1; s2.last = sum.p; s2.best = Math.max(s2.best || 0, sum.p); s2.date = today();
        const passed = sum.p >= 60; if (passed) s2.done = true;
        GM.logAct(passed ? 'aprobada' : 'ejercicios', `${L.label} ${L.title_de}: evaluación ${sum.p} %${passed ? ', aprobada' : ''}`, '#leccion-' + id);
        const n = GM.addLessonCards(L); if (n) GM.toast(n + ' tarjetas nuevas en tu repaso espaciado.');
        return (passed ? '<button class="btn ghost" data-act="tab" data-k="resumen">Ver el resumen</button>' + (next ? `<a class="btn aq" href="#leccion-${next.id}">Siguiente lección →</a>` : '<a class="btn aq" href="#examenes">Ir a los exámenes →</a>') : '<span class="small muted">Necesitas un 60 % para completar la lección.</span>');
      }
    });
  };
  show(GM._ltab && GM._ltab.id === id ? GM._ltab.k : (hasPath ? 'ruta' : 'teoria'));
};

/* ---------- REPASO ESPACIADO ---------- */
V.repaso = main => {
  const S = GM.S, ids = Object.keys(S.srs).filter(GM.srsExists), q = GM.srsQueue();
  const mature = ids.filter(id => S.srs[id].iv >= 21).length;
  const upcoming = ids.map(id => S.srs[id].due).filter(d => d > today()).sort()[0];
  const startedNotIn = GM.C.lessons.filter(l => S.lessons[l.id] && l.vocab.some(g => g.items.some(it => !S.srs[it.cid])));
  const due = q.old.length + q.fresh.length;
  main.innerHTML = `<div class="head"><div><h1>Repaso</h1><p>Las tarjetas vuelven justo antes de que las olvides: si una palabra te cuesta, aparece pronto; si la dominas, cada vez más tarde.</p></div></div>
  <div class="grid g4">
    <div class="pane card"><div class="small muted">Para repasar hoy</div><div class="score" style="font-size:34px">${q.old.length}</div></div>
    <div class="pane card"><div class="small muted">Nuevas hoy</div><div class="score" style="font-size:34px">${q.fresh.length}</div><div class="tiny muted">${q.freshTotal > q.fresh.length ? (q.freshTotal - q.fresh.length) + ' esperan a otro día' : 'Máximo ' + S.settings.newPerDay + ' al día'}</div></div>
    <div class="pane card"><div class="small muted">Tarjetas en total</div><div class="score" style="font-size:34px">${ids.length}</div></div>
    <div class="pane card"><div class="small muted">Consolidadas (21+ días)</div><div class="score" style="font-size:34px">${mature}</div></div>
  </div>
  <div class="pane card" style="margin-top:14px">${!ids.length ? `<h3>Aún no tienes tarjetas</h3><p class="muted">Al terminar los ejercicios de una lección, su vocabulario entra en el repaso. También puedes añadirlo desde la pestaña Vocabulario.</p><a class="btn" href="#curso">Ir al curso</a>`
      : due ? `<h3>${due} ${due === 1 ? 'tarjeta' : 'tarjetas'} para hoy</h3><p class="muted small">Vocabulario (del español al alemán, con artículo) y ejercicios de gramática que fallaste. Evalúate con sinceridad: así el repaso se adapta a ti.</p><button class="btn" data-act="srsStart">Empezar el repaso</button>`
      : `<h3>¡Todo al día!</h3><p class="muted">No tienes tarjetas pendientes. ${upcoming ? 'Próximo repaso: ' + upcoming.split('-').reverse().join('/') + '.' : ''}</p>`}
    ${startedNotIn.length ? `<p class="small muted" style="margin-top:12px">Lecciones empezadas cuyo vocabulario aún no está completo en el repaso: ${startedNotIn.map(l => `<a href="#leccion-${l.id}">${l.label}</a>`).join(', ')}.</p>` : ''}</div>
  <details class="pane card" style="margin-top:14px"><summary><b>¿Cómo funciona?</b></summary><p class="small">Usamos una versión del algoritmo SM-2. Tras ver la respuesta eliges: <b>Otra vez</b> (vuelve hoy), <b>Difícil</b>, <b>Bien</b> o <b>Fácil</b>. Cada botón muestra cuándo volverás a ver la tarjeta. Los ejercicios de gramática se corrigen solos: acierto = «Bien», fallo = «Otra vez».</p></details>`;
  GM.viewActs.srsStart = () => { const q2 = GM.srsQueue(); srsSession(main, shuffle(q2.old).concat(q2.fresh)); };
};
function srsSession(main, list) {
  const S = GM.S; let queue = list.slice(), n = 0, again = new Set(), stats = { ok: 0, bad: 0 };
  main.innerHTML = `<div class="head"><div><div class="kick">Repaso espaciado</div><h1>Sesión de repaso</h1></div><a class="btn ghost" href="#repaso">Terminar</a></div><div class="exwrap"><div class="exhead"><span class="small muted" data-pos></span><div class="bar"><i style="width:0%"></i></div></div><div data-card></div></div>`;
  const host = $('[data-card]', main), pos = $('[data-pos]', main), bar = $('.bar i', main), total = list.length;
  const nextLbl = (c, q) => { if (q < 3) return 'hoy'; const x = GM.srsNext(c, q); return x.iv === 1 ? '1 día' : x.iv + ' días'; };
  const hov = matchMedia('(hover:hover)').matches;
  GM.cleanup = () => { document.onkeydown = null; };
  function grade(id, q, at) { document.onkeydown = null; GM.srsGrade(id, q); if (id.startsWith('v:')) GM.addXP(q >= 3 ? 3 : 1, at); q >= 3 ? stats.ok++ : stats.bad++; if (q < 3 && !again.has(id)) { again.add(id); queue.push(id); } else n++; step(); }
  function gradesHTML(c) { return `<div class="grades">${[[0, 'Otra vez'], [3, 'Difícil'], [4, 'Bien'], [5, 'Fácil']].map(([q, l]) => `<button class="g${q}" data-q="${q}">${l}<small>${nextLbl(c, q)}</small></button>`).join('')}</div>`; }
  function step() {
    document.onkeydown = null;
    pos.textContent = Math.min(n + 1, total) + ' / ' + total; bar.style.width = pct(n, total) + '%';
    if (!queue.length) return end();
    const id = queue.shift(); host.innerHTML = '';
    const lid = id.startsWith('x:') ? (GM.EX[id.slice(2)] || {}).lesson : id.split(':')[1]; host.className = lid ? 'lc l-' + lid : '';
    if (id.startsWith('x:')) {
      const e = GM.EX[id.slice(2)];
      host.insertAdjacentHTML('beforeend', `<p class="small muted" style="margin:0 0 8px">Ejercicio de la lección ${GM.L[e.lesson].label} · ${esc(GM.L[e.lesson].title_de)}</p>`);
      const ctl = GM.Ex.mount(host, e, { onNext: () => grade(id, ctl.result && ctl.result.ok ? 4 : 0) });
      return;
    }
    const { L, it } = GM.vocabById(id), c = S.srs[id];
    const isN = it.k === 'n', v = it.k === 'v' ? GM.V[it.w] || {} : null;
    const es = v ? v.es : it.es, pr = v ? v.p : it.p;
    const kind = isN ? 'sustantivo' : v ? 'verbo' : 'expresión';
    const deHTML = isN ? `<span class="de">${GM.nounHTML(it)}</span>` : `<span class="de">${esc(it.w)}</span>`;
    const say = isN ? nounSay(it) : it.w;
    const recog = !c.seen;
    const artQuiz = !recog && isN && !it.art.includes('Pl');
    const pic = GM.pic(it.w);
    host.innerHTML = `<div class="fcard" data-fc><span class="swh l" aria-hidden="true">Otra vez</span><span class="swh r" aria-hidden="true">Bien</span><span class="swh u" aria-hidden="true">Fácil</span>
      <div class="fc-in"><div class="face" data-front><div class="small muted fmeta">${recog ? 'Palabra nueva · ¿qué significa?' : '¿Cómo se dice en alemán?'} · ${kind} · ${L.label}</div>
        ${!recog && pic ? `<div class="fpic" aria-hidden="true">${pic}</div>` : ''}<div class="front">${recog ? deHTML : esc(es)}</div>${recog ? `<div style="margin-top:8px">${GM.aud(say)}</div>` : ''}
        ${artQuiz ? `<div data-artq style="margin-top:16px"><div class="small muted">Primero, ¿qué artículo lleva?</div><div class="row" style="justify-content:center;margin-top:8px">${['der', 'die', 'das'].map(a => `<button class="btn ghost" data-art="${a}"><b class="${a}">${a}</b></button>`).join('')}</div></div>`
        : `<div style="margin-top:18px"><button class="btn" data-show>Mostrar respuesta</button><div class="tiny muted" style="margin-top:8px">o toca la tarjeta${hov ? ' · barra espaciadora' : ''}</div></div>`}</div>
      <div class="face back" data-back aria-hidden="true"></div></div></div>
      <div class="fhint" data-fhint hidden><span>← Otra vez</span><span>${hov ? 'teclas 1 a 4' : 'desliza la tarjeta'}</span><span>Bien →</span></div><div data-grades></div>`;
    const fc = $('[data-fc]', host), back = $('[data-back]', host);
    let flipped = false, graded = false, artDone = !artQuiz;
    const gr = (q, at) => { if (graded) return; graded = true; grade(id, q, at); };
    const flip = (note = '') => {
      if (flipped || !host.contains(fc)) return; flipped = true;
      back.innerHTML = `${note}${pic ? `<div class="fpic" aria-hidden="true">${pic}</div>` : ''}<div class="front">${recog ? esc(es) : deHTML}</div>${isN ? `<div class="small muted">Plural: ${esc(plural(it))}</div>` : ''}<div class="pr" style="margin-top:4px">${esc(pr || '')}</div>
        <div class="row" style="justify-content:center;margin-top:8px">${GM.aud(say)}${v ? `<button class="btn ghost sm" data-act="conj" data-v="${esc(it.w)}">Conjugar</button>` : ''}${GM.assocBtn(it)}</div>
        ${it.exde ? `<p class="small" style="margin:10px 0 0"><b class="de">${esc(it.exde)}</b><br><span class="muted">${esc(it.exes)}</span></p>` : ''}${GM.assocHTML(it)}`;
      back.removeAttribute('aria-hidden'); $('[data-front]', host).setAttribute('aria-hidden', 'true');
      fc.classList.add('flipped'); GM.fx.flip();
      $('[data-fhint]', host).hidden = false;
      $('[data-grades]', host).innerHTML = gradesHTML(c);
      $$('[data-q]', host).forEach(b => b.onclick = () => gr(+b.dataset.q, b));
      swipe(fc, q => gr(q, null));
    };
    const sb = $('[data-show]', host); if (sb) sb.onclick = () => flip();
    fc.addEventListener('click', e => { if (!flipped && artDone && !e.target.closest('button,a')) flip(); });
    document.onkeydown = e => {
      const t = e.target; if (t && t.closest && t.closest('input,textarea,select,dialog')) return;
      if (!flipped && artDone && (e.key === ' ' || e.key === 'Enter') && !(t && t.closest && t.closest('button,a'))) { e.preventDefault(); flip(); }
      else if (flipped && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); gr([0, 3, 4, 5][+e.key - 1], null); }
    };
    $$('[data-art]', host).forEach(b => b.onclick = () => {
      if (artDone) return; artDone = true;
      const ok = b.dataset.art === it.art, T = S.tags.artikel || (S.tags.artikel = { ok: 0, bad: 0, lb: 0 });
      ok ? T.ok++ : (T.bad++, T.lb = Date.now()); GM.save();
      $$('[data-art]', host).forEach(x => { x.disabled = true; if (x.dataset.art === it.art) x.classList.add('aq'); });
      if (ok) GM.fx.ok(); else { GM.fx.bad(); b.classList.add('shake'); }
      setTimeout(() => flip(`<p class="small fnote ${ok ? 'ok' : 'bad'}">${ok ? 'Artículo correcto' : `El artículo es <b class="${it.art}">${it.art}</b>`}</p>`), 650);
    });
  }
  function swipe(fc, done) {
    let sx = 0, sy = 0, dx = 0, dy = 0, pid = null;
    const sw = k => fc.querySelector('.swh.' + k);
    const stamps = () => { sw('l').style.opacity = Math.max(0, Math.min(1, -dx / 90)); sw('r').style.opacity = Math.max(0, Math.min(1, dx / 90)); sw('u').style.opacity = Math.abs(dx) < 50 ? Math.max(0, Math.min(1, -dy / 90)) : 0; };
    const reset = () => { pid = null; dx = dy = 0; fc.classList.remove('drag'); fc.style.transform = ''; stamps(); };
    fc.onpointerdown = e => { if (e.button > 0 || e.target.closest('button,a,.assoc')) return; pid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = dy = 0; fc.classList.add('drag'); try { fc.setPointerCapture(pid); } catch (er) { } };
    fc.onpointermove = e => { if (e.pointerId !== pid) return; dx = e.clientX - sx; dy = Math.min(0, e.clientY - sy); fc.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 20}deg)`; stamps(); };
    fc.onpointerup = e => {
      if (e.pointerId !== pid) return;
      const q = dx > 90 ? 4 : dx < -90 ? 0 : (dy < -90 && Math.abs(dx) < 50) ? 5 : null;
      if (q == null) return reset();
      pid = null; fc.classList.remove('drag'); fc.classList.add('fly');
      fc.style.transform = q === 5 ? 'translate(0,-110vh)' : `translate(${q === 4 ? 110 : -110}vw,${dy}px) rotate(${q === 4 ? 20 : -20}deg)`; fc.style.opacity = '0';
      setTimeout(() => done(q), 280);
    };
    fc.onpointercancel = reset;
  }
  function end() {
    bar.style.width = '100%'; document.onkeydown = null; if (n) { GM.fx.win(); GM.logAct('repaso', `Repaso: ${n} ${n === 1 ? 'tarjeta' : 'tarjetas'}, ${stats.ok} bien`, '#repaso'); }
    host.innerHTML = `<div class="pane card"><h2>Sesión terminada</h2><p class="muted">Tarjetas repasadas: ${n}. Respuestas buenas: ${stats.ok}, a repetir: ${stats.bad}.</p><div class="row"><a class="btn" href="#repaso">Volver al repaso</a><a class="btn ghost" href="#inicio">Inicio</a></div></div>`;
  }
  step();
}

/* ---------- PRÁCTICA ADAPTATIVA ---------- */
function allEx() { return GM.C.lessons.flatMap(l => l.exercises); }
function pickAdaptive(n = 10) {
  const S = GM.S, weak = GM.weakTags(4), wt = Object.fromEntries(weak.map(w => [w.tag, w.w])), now = Date.now();
  const scored = allEx().map(e => {
    let s = (e.tags || []).reduce((a, t) => a + (wt[t] || 0), 0);
    const r = S.ex[e.id];
    if (r && r.lastOk === false) s += 0.5;
    if (S.lessons[e.lesson]) s += 0.15;
    if (r && r.last && now - r.last < 20 * 3600e3) s -= 0.35;
    if (e.type === 'speak' && !GM.cap.mic) s -= 0.2;
    return { e, s: s + Math.random() * 0.2 };
  }).filter(x => x.s > 0.3).sort((a, b) => b.s - a.s);
  return shuffle(scored.slice(0, n).map(x => x.e));
}
function pickTag(tag, n = 10) {
  const S = GM.S, pool = allEx().filter(e => (e.tags || []).includes(tag));
  const started = pool.filter(e => S.lessons[e.lesson]);
  return shuffle(started.length >= 5 ? started : pool).slice(0, n);
}
function pickMixed(n = 10) {
  const S = GM.S, pool = allEx().filter(e => S.lessons[e.lesson] && e.type !== 'speak');
  return shuffle(pool).slice(0, n);
}
V.practica = main => {
  const S = GM.S, weak = GM.weakTags(6);
  const tags = Object.keys(GM.C.tags).filter(t => allEx().some(e => (e.tags || []).includes(t)));
  main.innerHTML = `<div class="head"><div><h1>Práctica adaptativa</h1><p>Analizamos en qué temas fallas más y te proponemos ejercicios de esos temas, con prioridad para los que fallaste antes.</p></div></div>
  <div class="grid g2">
    <div class="pane card"><h3>Tus temas con más errores</h3>${weak.length ? weak.map(w => { const r = pct(w.bad, w.bad + w.ok); const lid = GM.TAG_LESSON[w.tag]; return `<div style="margin:12px 0"><div class="row"><b style="flex:1">${esc(GM.C.tags[w.tag])}</b><span class="small muted">${w.bad} ${w.bad === 1 ? 'error' : 'errores'} · ${r} % fallos</span></div>${GM.bar(r)}<div class="row" style="margin-top:6px"><button class="btn ghost sm" data-act="ptag" data-t="${w.tag}">Practicar este tema</button>${lid ? `<a class="small" href="#leccion-${lid}">Repasar la teoría (${GM.L[lid].label})</a>` : ''}</div></div>`; }).join('') : '<p class="muted">Todavía no hay errores registrados. Haz los ejercicios de las lecciones y esta sección se adaptará a ti.</p>'}</div>
    <div class="pane card"><h3>Empezar</h3><p class="small muted">10 ejercicios por sesión.</p>
      <div class="grid" style="gap:8px"><button class="btn" data-act="padapt" ${weak.length ? '' : 'disabled'}>Práctica según mis errores</button><button class="btn ghost" data-act="pmix" ${Object.keys(S.lessons).length ? '' : 'disabled'}>Repaso mixto de mis lecciones</button></div>
      <h3 style="margin-top:18px">Practicar un tema concreto</h3><div class="row" style="margin-top:8px">${tags.map(t => `<button class="chip" style="cursor:pointer" data-act="ptag" data-t="${t}">${esc(GM.C.tags[t])}</button>`).join('')}</div></div>
  </div><div data-run style="margin-top:16px"></div>`;
  const runHost = $('[data-run]', main);
  const go = (list, title) => {
    if (!list.length) { GM.toast('No hay ejercicios disponibles para esta selección todavía.'); return; }
    runHost.innerHTML = `<h2 style="margin:8px 0 12px">${esc(title)}</h2><div data-x></div>`;
    GM.Ex.run($('[data-x]', runHost), list, { onFinish: () => '<a class="btn aq" href="#practica">Nueva práctica</a>' });
    runHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  GM.viewActs.padapt = () => go(pickAdaptive(10), 'Práctica según tus errores');
  GM.viewActs.pmix = () => go(pickMixed(10), 'Repaso mixto');
  GM.viewActs.ptag = b => go(pickTag(b.dataset.t, 10), 'Tema: ' + GM.C.tags[b.dataset.t]);
};

/* ---------- LOS CASOS ---------- */
const ART = {
  der: { label: 'Artículo definido', rows: { nom: ['der', 'die', 'das', 'die'], akk: ['den', 'die', 'das', 'die'], dat: ['dem', 'der', 'dem', 'den …n'] } },
  ein: { label: 'Artículo indefinido', rows: { nom: ['ein', 'eine', 'ein', '—'], akk: ['einen', 'eine', 'ein', '—'], dat: ['einem', 'einer', 'einem', '—'] } },
  kein: { label: 'Negación kein', rows: { nom: ['kein', 'keine', 'kein', 'keine'], akk: ['keinen', 'keine', 'kein', 'keine'], dat: ['keinem', 'keiner', 'keinem', 'keinen …n'] } },
  mein: { label: 'Posesivo mein', rows: { nom: ['mein', 'meine', 'mein', 'meine'], akk: ['meinen', 'meine', 'mein', 'meine'], dat: ['meinem', 'meiner', 'meinem', 'meinen …n'] } }
};
const CASES = {
  nom: { name: 'Nominativ', q: 'Wer? Was?', es: '¿Quién? ¿Qué? (sujeto)', fn: 'El sujeto: quien hace la acción. También va después de sein, werden y heißen.', ex: ['Der Mann kauft einen Apfel.', 'El hombre compra una manzana.'] },
  akk: { name: 'Akkusativ', q: 'Wen? Was?', es: '¿A quién? ¿Qué? (complemento directo)', fn: 'Lo que recibe la acción directamente. Va después de verbos como haben, kaufen, sehen, es gibt y de las preposiciones de Akkusativ.', ex: ['Ich sehe den Mann.', 'Veo al hombre.'] },
  dat: { name: 'Dativ', q: 'Wem?', es: '¿A quién? (complemento indirecto)', fn: 'La persona que recibe algo. Va después de verbos como helfen, gefallen, gehören y de las preposiciones de Dativ.', ex: ['Ich gebe dem Mann das Buch.', 'Le doy el libro al hombre.'] }
};
const PRON = [['ich', 'mich', 'mir'], ['du', 'dich', 'dir'], ['er', 'ihn', 'ihm'], ['sie', 'sie', 'ihr'], ['es', 'es', 'ihm'], ['wir', 'uns', 'uns'], ['ihr', 'euch', 'euch'], ['sie', 'sie', 'ihnen'], ['Sie', 'Sie', 'Ihnen']];
const PRON_ES = ['yo', 'tú', 'él', 'ella', 'ello (neutro)', 'nosotros', 'vosotros', 'ellos/ellas', 'usted/ustedes'];
/* Escena de las Wechselpräpositionen: posición del objeto (x, y) y si queda detrás de la caja */
const WP = {
  auf: { obj: 'book', x: 150, y: 186, wo: ['Das Buch liegt {auf dem Tisch}.', 'El libro está sobre la mesa.'], wohin: ['Ich lege das Buch {auf den Tisch}.', 'Pongo el libro sobre la mesa.'] },
  unter: { obj: 'book', x: 150, y: 286, wo: ['Das Buch liegt {unter dem Tisch}.', 'El libro está debajo de la mesa.'], wohin: ['Ich lege das Buch {unter den Tisch}.', 'Pongo el libro debajo de la mesa.'] },
  neben: { obj: 'book', x: 446, y: 286, wo: ['Das Buch liegt {neben dem Regal}.', 'El libro está al lado de la estantería.'], wohin: ['Ich lege das Buch {neben das Regal}.', 'Pongo el libro al lado de la estantería.'] },
  hinter: { obj: 'book', x: 352, y: 226, back: true, wo: ['Das Buch liegt {hinter der Kiste}.', 'El libro está detrás de la caja.'], wohin: ['Ich lege das Buch {hinter die Kiste}.', 'Pongo el libro detrás de la caja.'] },
  vor: { obj: 'book', x: 352, y: 300, wo: ['Das Buch liegt {vor der Kiste}.', 'El libro está delante de la caja.'], wohin: ['Ich lege das Buch {vor die Kiste}.', 'Pongo el libro delante de la caja.'] },
  in: { obj: 'book', x: 352, y: 262, back: true, wo: ['Das Buch liegt {in der Kiste}.', 'El libro está en la caja.'], wohin: ['Ich lege das Buch {in die Kiste}.', 'Pongo el libro en la caja.'] },
  zwischen: { obj: 'book', x: 268, y: 286, wo: ['Das Buch liegt {zwischen dem Tisch und der Kiste}.', 'El libro está entre la mesa y la caja.'], wohin: ['Ich lege das Buch {zwischen den Tisch und die Kiste}.', 'Pongo el libro entre la mesa y la caja.'] },
  an: { obj: 'pic', x: 250, y: 50, wo: ['Das Bild hängt {an der Wand}.', 'El cuadro está colgado en la pared.'], wohin: ['Ich hänge das Bild {an die Wand}.', 'Cuelgo el cuadro en la pared.'] },
  über: { obj: 'lamp', x: 150, y: 96, wo: ['Die Lampe hängt {über dem Tisch}.', 'La lámpara cuelga sobre la mesa.'], wohin: ['Ich hänge die Lampe {über den Tisch}.', 'Cuelgo la lámpara sobre la mesa.'] }
};
const START = { x: 520, y: 30 };
const sceneSVG = () => `<svg class="scene" viewBox="0 0 600 330" role="img" aria-label="Habitación con una mesa, una caja, una estantería y una pared">
  <rect x="0" y="0" width="600" height="300" fill="color-mix(in srgb, var(--k) 8%, transparent)"/>
  <rect x="0" y="300" width="600" height="30" fill="color-mix(in srgb, var(--warm) 16%, transparent)"/>
  <line x1="0" y1="300" x2="600" y2="300" stroke="var(--line)" stroke-width="2"/>
  <text x="14" y="24" font-size="13" fill="var(--muted)">die Wand</text>
  <g id="wp-table"><rect x="60" y="198" width="200" height="12" rx="4" fill="var(--der)" opacity=".85"/><rect x="74" y="210" width="10" height="90" fill="var(--der)" opacity=".7"/><rect x="236" y="210" width="10" height="90" fill="var(--der)" opacity=".7"/><text x="160" y="232" font-size="13" text-anchor="middle" fill="var(--muted)">der Tisch</text></g>
  <g id="wp-shelf"><rect x="500" y="130" width="78" height="170" rx="4" fill="none" stroke="var(--das)" stroke-width="5"/><line x1="500" y1="188" x2="578" y2="188" stroke="var(--das)" stroke-width="4"/><line x1="500" y1="245" x2="578" y2="245" stroke="var(--das)" stroke-width="4"/><text x="539" y="122" font-size="13" text-anchor="middle" fill="var(--muted)">das Regal</text></g>
  <g id="wp-book" class="book"><rect width="46" height="13" rx="2" fill="var(--warm)"/><rect x="3" y="3" width="40" height="2" fill="#fff" opacity=".6"/></g>
  <g id="wp-pic" class="book" opacity="0"><rect width="60" height="46" rx="4" fill="var(--pane2)" stroke="var(--nom)" stroke-width="4"/><path d="M8 38 22 22l10 10 8-8 12 14z" fill="var(--dat)"/></g>
  <g id="wp-lamp" class="book" opacity="0"><line x1="20" y1="-96" x2="20" y2="0" stroke="var(--muted)" stroke-width="2"/><path d="M0 22 L20 0 L40 22 Z" fill="var(--warm)"/></g>
  <g id="wp-box"><rect x="330" y="240" width="90" height="60" rx="4" fill="color-mix(in srgb, var(--die) 70%, var(--pane2))" opacity=".8"/><rect x="330" y="240" width="90" height="8" fill="var(--die)"/><text x="375" y="320" font-size="13" text-anchor="middle" fill="var(--muted)">die Kiste</text></g>
</svg>`;
V.casos = main => {
  const S = GM.S;
  let lv = GM._caseLv || (GM.C.lessons.some(l => l.level === 'A2' && S.lessons[l.id]) ? 'A2' : 'A1');
  let art = 'der', prep = 'auf', mode = 'wo';
  function artSection() {
    const a2 = lv === 'A2', cases = a2 ? ['nom', 'akk', 'dat'] : ['nom', 'akk'], t = ART[art];
    return `<h2 style="margin:0 0 10px">Cómo cambian los artículos</h2>
      <div class="row" style="margin-bottom:6px"><div class="seg">${Object.keys(ART).map(k => `<button data-act="cart" data-k="${k}" class="${k === art ? 'on' : ''}">${k}</button>`).join('')}</div></div>
      <p class="small muted">${t.label}. Lo resaltado cambia respecto al Nominativ.</p>
      <div class="tbl"><table class="stack"><thead><tr><th></th><th class="m">masculino<br><span class="tiny">der Mann</span></th><th class="f">femenino<br><span class="tiny">die Frau</span></th><th class="n">neutro<br><span class="tiny">das Kind</span></th><th class="pl">plural<br><span class="tiny">die Kinder</span></th></tr></thead>
      <tbody>${cases.map(k => `<tr><td><b>${CASES[k].name}</b></td>${t.rows[k].map((f, i) => `<td data-l="${['masculino', 'femenino', 'neutro', 'plural'][i]}"><b class="de ${f !== t.rows.nom[i] ? 'chg' : ''}">${esc(f)}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="box rule"><b class="t">La clave</b>${a2 ? 'En Akkusativ solo cambia el masculino (der → den, ein → einen). En Dativ cambian todos: dem, der, dem y den + -n en el plural (mit den Kindern).' : 'En Akkusativ solo cambia el masculino: der → den, ein → einen, kein → keinen, mein → meinen. Femenino, neutro y plural quedan igual.'}</div>
`;
  }
  function render() {
    GM._caseLv = lv;
    const a2 = lv === 'A2', cases = a2 ? ['nom', 'akk', 'dat'] : ['nom', 'akk'];
    const t = ART[art];
    main.innerHTML = `<div class="head"><div><h1>Los casos</h1><p>En alemán, el artículo cambia según la función de la palabra en la frase. ${a2 ? 'En A2 trabajas tres casos: Nominativ, Akkusativ y Dativ.' : 'En A1 trabajas dos casos: Nominativ y Akkusativ.'}</p></div>
      <div class="seg" role="tablist" aria-label="Nivel"><button data-act="clv" data-l="A1" class="${a2 ? '' : 'on'}">Nivel A1</button><button data-act="clv" data-l="A2" class="${a2 ? 'on' : ''}">Nivel A2</button></div></div>
    <div class="cases3">${['nom', 'akk', 'dat'].map(k => { const c = CASES[k], off = !cases.includes(k); return `<div class="case ${k} ${off ? 'off' : ''}"><div class="small" style="font-weight:700">${c.name}</div><div class="q">${c.q}</div><div class="small muted">${c.es}</div>${off ? '<p class="small" style="margin-top:8px">Se estudia en A2 (lección A2.1).</p>' : `<p class="small" style="margin:8px 0 6px">${c.fn}</p><div class="row" style="flex-wrap:nowrap;gap:8px"><span class="de">${esc(c.ex[0])}</span>${GM.aud(c.ex[0])}</div><div class="small muted">${esc(c.ex[1])}</div>`}</div>`; }).join('')}</div>
    <p class="small muted" style="margin-top:10px">El cuarto caso, el Genitiv, pertenece a B1 y no forma parte de este curso.</p>

    <section class="pane sec" style="margin-top:16px" data-artsec>${artSection()}</section>

    <section class="pane sec"><h2>Pronombres personales</h2>
      <div class="tbl"><table class="stack"><thead><tr><th>Español</th><th>Nominativ</th><th>Akkusativ</th>${a2 ? '<th>Dativ</th>' : ''}</tr></thead><tbody>${PRON.map((r, i) => `<tr><td data-l="Español">${PRON_ES[i]}</td><td data-l="Nominativ"><b class="de">${r[0]}</b></td><td data-l="Akkusativ"><b class="de ${r[1] !== r[0] ? 'chg' : ''}">${r[1]}</b></td>${a2 ? `<td data-l="Dativ"><b class="de chg">${r[2]}</b></td>` : ''}</tr>`).join('')}</tbody></table></div>
      <div class="exs">${(a2 ? [['Kannst du mir helfen?', '¿Me puedes ayudar?'], ['Das Buch gehört ihm.', 'El libro es de él.'], ['Ich rufe dich morgen an.', 'Te llamo mañana.']] : [['Ich sehe ihn.', 'Lo veo.'], ['Liebst du mich?', '¿Me quieres?'], ['Der Tisch? Ich finde ihn schön.', '¿La mesa? La encuentro bonita.']]).map(([d, e2]) => `<div class="exl">${GM.aud(d)}<div><div class="de">${esc(d)}</div><div class="es">${esc(e2)}</div></div></div>`).join('')}</div>
    </section>

    <section class="pane sec"><h2>Preposiciones y caso</h2>${a2 ? `
      <div class="grid g3" style="margin-top:8px">
        <div class="case akk"><b>Siempre Akkusativ</b><p class="de" style="margin:6px 0">durch · für · gegen · ohne · um</p><div class="small">Das Geschenk ist <b>für meinen</b> Bruder.<br><span class="muted">El regalo es para mi hermano.</span></div></div>
        <div class="case dat"><b>Siempre Dativ</b><p class="de" style="margin:6px 0">aus · bei · mit · nach · seit · von · zu</p><div class="small">Ich fahre <b>mit dem</b> Bus.<br><span class="muted">Voy en autobús.</span></div></div>
        <div class="case nom"><b>Dativ o Akkusativ</b><p class="de" style="margin:6px 0">an · auf · hinter · in · neben · über · unter · vor · zwischen</p><div class="small">Wo? → Dativ · Wohin? → Akkusativ</div></div>
      </div>
      <p class="small" style="margin-top:12px"><b>Contracciones frecuentes:</b> zum = zu dem · zur = zu der · im = in dem · ins = in das · am = an dem · ans = an das · beim = bei dem · vom = von dem</p>`
      : `<p>En A1 usas algunas preposiciones como bloques fijos. El sistema completo (qué preposición pide qué caso) se estudia en A2.</p><div class="exs">${[['aus Bolivien', 'de Bolivia (origen)'], ['in Berlin', 'en Berlín'], ['nach Deutschland', 'a Alemania (países y ciudades)'], ['zu Hause', 'en casa'], ['nach Hause', 'a casa'], ['zum Bahnhof', 'a la estación'], ['zur Post', 'a correos'], ['mit dem Bus', 'en autobús']].map(([d, e2]) => `<div class="exl">${GM.aud(d)}<div><b class="de">${esc(d)}</b> <span class="es">— ${esc(e2)}</span></div></div>`).join('')}</div>`}
    </section>

    <section class="pane sec"><h2>Wechselpräpositionen: ¿dónde o adónde?</h2>${a2 ? `
      <p class="small muted">Elige una preposición y cambia entre <b>Wo?</b> (lugar, sin movimiento → Dativ) y <b>Wohin?</b> (dirección, con movimiento → Akkusativ).</p>
      <div class="row" style="margin:8px 0"><div class="seg"><button data-act="cmode" data-m="wo" class="${mode === 'wo' ? 'on' : ''}">Wo? · Dativ</button><button data-act="cmode" data-m="wohin" class="${mode === 'wohin' ? 'on' : ''}">Wohin? · Akkusativ</button></div></div>
      <div class="prepbtns" role="group" aria-label="Preposición">${Object.keys(WP).map(p => `<button data-act="cprep" data-p="${p}" class="${p === prep ? 'on' : ''}">${p}</button>`).join('')}</div>
      ${sceneSVG()}
      <div class="row" style="flex-wrap:nowrap;gap:10px;align-items:flex-start"><div style="flex:1"><div class="sentence" data-sent></div><div class="muted" data-sent-es></div></div><span data-sent-aud></span></div>
      <div class="box tip"><b class="t">Parejas de verbos</b>Wo? (estado): <b>liegen, stehen, hängen, sitzen</b> · Wohin? (acción): <b>legen, stellen, hängen, setzen</b>.</div>`
      : `<p class="muted">Estas preposiciones, que pueden ir con Dativ o con Akkusativ, se estudian en A2 (lección A2.3). Cambia a «Nivel A2» para ver la escena interactiva.</p>`}
    </section>

    <section class="pane sec"><h2>¿Qué caso es?</h2><p class="small muted">Decide el caso de la parte resaltada.</p><div data-trainer></div></section>`;
    if (a2) placeScene(false);
    trainer();
  }
  function placeScene(animate) {
    const d = WP[prep], svg = $('.scene', main); if (!svg) return;
    const [de, es] = d[mode];
    $('[data-sent]', main).innerHTML = esc(de).replace(/\{(.+?)\}/, '<span class="k">$1</span>');
    $('[data-sent-es]', main).textContent = es;
    $('[data-sent-aud]', main).innerHTML = GM.aud(de.replace(/[{}]/g, ''));
    const box = svg.querySelector('#wp-box');
    ['book', 'pic', 'lamp'].forEach(o => {
      const g = svg.querySelector('#wp-' + o); const on = o === d.obj;
      g.setAttribute('opacity', on ? '1' : '0');
      if (!on) return;
      if (d.back) svg.insertBefore(g, box); else svg.appendChild(g);
      const target = `translate(${d.x}px, ${d.y}px)`;
      if (animate && mode === 'wohin' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        g.style.transition = 'none'; g.style.transform = `translate(${START.x}px, ${START.y}px)`;
        g.getBoundingClientRect();
        requestAnimationFrame(() => { g.style.transition = ''; g.style.transform = target; });
      } else { g.style.transition = 'none'; g.style.transform = target; }
    });
  }
  function trainer() {
    const host = $('[data-trainer]', main);
    const items = shuffle(GM.P.cases.filter(c => lv === 'A2' || c.level === 'A1'));
    let i = 0, ok = 0, tot = 0;
    const opts = lv === 'A2' ? ['nom', 'akk', 'dat'] : ['nom', 'akk'];
    const ask = () => {
      const c = items[i % items.length];
      host.innerHTML = `<div class="read" style="font-size:19px">${esc(c.s).replace(/\{(.+?)\}/, '<span class="hl">$1</span>')}</div><div class="row">${opts.map(k => `<button class="btn ghost" data-c="${k}">${CASES[k].name}</button>`).join('')}<span class="sp"></span><span class="small muted">${tot ? `Aciertos: ${ok} de ${tot}` : ''}</span></div><div data-fb></div>`;
      $$('[data-c]', host).forEach(b => b.onclick = () => {
        const good = b.dataset.c === c.case; tot++; if (good) ok++;
        const T = GM.S.tags.kasus || (GM.S.tags.kasus = { ok: 0, bad: 0, lb: 0 }); good ? T.ok++ : (T.bad++, T.lb = Date.now()); GM.S.days[today()] = (GM.S.days[today()] || 0) + 1; GM.save();
        $$('[data-c]', host).forEach(x => { x.disabled = true; if (x.dataset.c === c.case) x.classList.add('aq'); });
        $('[data-fb]', host).innerHTML = `<div class="fb ${good ? 'ok' : 'bad'}"><div class="fbh">${good ? '¡Correcto!' : 'Es ' + CASES[c.case].name}</div><p class="small" style="margin:4px 0 0">${esc(c.expl)}</p><div class="acts"><span class="sp"></span><button class="btn sm" data-n>Siguiente →</button></div></div>`;
        const nb = $('[data-n]', host); nb.onclick = () => { i++; ask(); }; nb.focus({ preventScroll: true });
      });
    };
    ask();
  }
  GM.viewActs.clv = b => { lv = b.dataset.l; render(); };
  GM.viewActs.cart = b => { art = b.dataset.k; $('[data-artsec]', main).innerHTML = artSection(); };
  GM.viewActs.cprep = b => { prep = b.dataset.p; $$('.prepbtns button', main).forEach(x => x.classList.toggle('on', x === b)); placeScene(true); };
  GM.viewActs.cmode = b => { mode = b.dataset.m; $$('[data-act="cmode"]', main).forEach(x => x.classList.toggle('on', x === b)); placeScene(true); };
  render();
};
})();
