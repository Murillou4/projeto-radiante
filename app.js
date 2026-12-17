'use strict';
const $ = (selector) => document.querySelector(selector);
const R = Radiante,
  KEY = 'radiante.v1',
  panel = $('#panel');
const glyphs = {
  target:
    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
  library: '<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M7 2h10m-7 9 5 2.5-5 2.5z"/>',
  chart: '<path d="M3 20v-5m6 5v-9m6 9v-7m6 7V6M3 10l6-5 6 3 6-6"/>',
  settings:
    '<path d="M10 2h4l.7 2.6 2 .9 2.5-1.3 2 3.6-2 2 .1 2.2 2 2-2 3.7-2.7-.7-1.8 1.2-.7 3h-4l-.8-2.8-2-1.2-2.6.8-2-3.8 2-2V10L2.8 8l2-3.6L7.4 5.5l1.9-.9Z"/><circle cx="12" cy="11.8" r="3.3"/>',
  play: '<path d="m6 4 13 8-13 8z" fill="currentColor" stroke-width="1.5"/>',
  refresh: '<path d="M3 11a9 9 0 0 1 15.4-5L21 9m0-6v6h-6M21 13a9 9 0 0 1-15.4 5L3 15m0 6v-6h6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  hand: '<path d="M7 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v8-5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-12 5l-5-7c-.8-1.7 1-3 2.4-1.7L7 14Z"/>',
  brain:
    '<path d="M12 6C12 1 6 1 6 6a4 4 0 0 0-2.5 6.5C1 16 4 19 6 19c1 4 6 3 6 0zm0 0c0-5 6-5 6 0a4 4 0 0 1 2.5 6.5C23 16 20 19 18 19c-1 4-6 3-6 0M6 6c0 1.5 1 2 2 2m10-2c0 1.5-1 2-2 2M6 19q-1-4 2-4m10 4q1-4-2-4m-4-4-2 1m2-1 2 1"/>',
  move: '<path d="M3 8h18l-5-5m5 13H3l5 5"/>',
  swords:
    '<path d="m3 3 4 1 13 13-3 3L4 7Zm13 17 4-4m-1.5 2.5 3 3M14 8l4-4 3-1-1 4-4 4m-6 5-3 4-3-3 4-3m-5 2 5 5m-3-2-3 3"/>',
  scan: '<path d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4m0 8v4a1 1 0 0 1-1 1h-4m-8 0H4a1 1 0 0 1-1-1v-4"/><circle cx="11" cy="11" r="4"/><path d="m14 14 3 3"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  book: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Z M12 6v15"/>',
  save: '<path d="M5 4a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 4v17l-7-5-7 5Z"/>',
  external: '<path d="M14 3h7v7m0-7-11 11m0-10H4a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h15a1 1 0 0 0 1-1v-6"/>',
  find: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  shield: '<path d="m12 2 8 3v7q0 6-8 10-8-4-8-10V5zM9 12h6m-3-3v6"/>',
  flash: '<path d="m14 2-11 12h8l-1 8 11-13h-8Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4"/>',
};
function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${glyphs[name]}</svg>`;
}
function rankIcon(rank) {
  const c = rank.startsWith('Asc')
    ? 135
    : rank.startsWith('Im')
      ? 345
      : rank.startsWith('Rad')
        ? 46
        : 265;
  return `<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style="filter:hue-rotate(${c - 265}deg)"><path d="M16 1 30 15 16 31 2 15Z" fill="#9b71e0"/><path d="m16 3 12 12H4Z" fill="#dfc6ff"/><path d="m4 15 12 13V15" fill="#8658c3"/><path d="m28 15-12 13V15" fill="#6440aa"/><path d="m16 7 8 8-8 9-8-9Z" fill="#a679ec" stroke="#f1deff"/><path d="m12 16 4 4 4-4-4 1Z M16 9l-4 5 8 0Z" fill="#f5e9ff"/></svg>`;
}
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k],
  );
const pad = (n) => String(n).padStart(2, '0');
const stamp = (s) => Math.floor(s / 60) + ':' + pad(s % 60);
const tag = (type, id, body, cl = '') =>
  `<button type="button" class="${cl}" data-do="${type}" data-id="${id}">${body}</button>`;
const btn = (type, body, cl = '') => tag(type, '', body, cl);
const ib = (action, ic, label, id = '') =>
  `<button type="button" class="ib" data-do="${action}" data-id="${id}" aria-label="${label}" title="${label}">${icon(ic)}</button>`;
const box = (title, body, open = false) =>
  `<details ${open ? 'open' : ''}><summary>${title}${icon('down', 17)}</summary><div class="prose">${body}</div></details>`;
const list = (lines) => `<ol>${lines.map((x) => `<li>${x}</li>`).join('')}</ol>`;
const blurb = (title, text, kind = '') =>
  `<div class="blurb ${kind}"><b>${title}</b><p>${text}</p></div>`;
const short = (title, text) => `<p><strong>${title}</strong> · ${text}</p>`;
let state = R.initial(),
  storageOk = true,
  timer,
  activeStep = null,
  backTo = null,
  filter = 'Todos',
  query = '',
  starred = false;
try {
  state = JSON.parse(localStorage.getItem(KEY)) || state;
} catch {
  storageOk = false;
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false;
    toast('Sem armazenamento local. Exporte o registro antes de fechar.');
  }
}
function toast(message) {
  $('#notice').textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => ($('#notice').textContent = ''), 4200);
}
const route = () =>
  ['biblioteca', 'evolucao'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'treino';
function render() {
  const tab = route(),
    profile = state.profile;
  $('#top').innerHTML = `<div class="wrap head">
 <a class="logo" href="#treino"><img src="assets/mark.svg" width="35" alt="">Projeto <span>Radiante</span></a>
 <nav aria-label="Principal">${[
   ['treino', 'target', 'Treino'],
   ['biblioteca', 'library', 'Biblioteca'],
   ['evolucao', 'chart', 'Evolução'],
 ]
   .map(
     ([id, ic, name]) =>
       `<a href="#${id}" ${tab === id ? 'aria-current="page"' : ''}>${icon(ic, 18)}${name}</a>`,
   )
   .join('')}</nav>
 <div class="profile">${btn('profile', rankIcon(profile.rank) + esc(profile.rank), 'rank')}<i></i>${ib('profile', 'settings', 'Configurar perfil')}</div></div>`;
  $('#main').innerHTML = tab === 'treino' ? home() : tab === 'biblioteca' ? library() : historyView();
  $('#footer').innerHTML =
    `<div>${btn('sources', icon('book', 16) + ' Método e fontes')}${btn('hand', icon('shield', 16) + ' Cuidados com a mão')}</div><span>${storageOk ? 'Dados salvos neste navegador' : 'Armazenamento indisponível'}</span>`;
  if (tab === 'biblioteca') grid();
}
function thumbnail(i, large = false) {
  const v = videos[i],
    start = v.times[0][0];
  return `<span class="thumb"><img loading="${large ? 'lazy' : 'eager'}" alt="" src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg"><span class="play">${icon(v.external ? 'external' : 'play', large ? 19 : 14)}</span>${start ? `<small>${stamp(start)}</small>` : ''}</span>`;
}
function row(i) {
  const v = videos[i];
  return tag(
    'video',
    i,
    thumbnail(i) +
      `<span class="vtext"><small>${v.cat}</small><b>${v.name}</b><span>${v.author}${v.external ? ' · YouTube' : ''}</span></span>`,
    'vrow',
  );
}
function home() {
  const { draft: d, focus: f, history: h } = state,
    cur = focuses[f],
    num = pad(h.length + 1);
  const special = state.mode === 'rest' || d.pain;
  const doneStage = (i) =>
    i < d.step &&
    (d.skipped === undefined || i < d.skipped || (!d.pain && i === 5 && d.skipped < 5 && d.step === 6));
  const media = special ? [11, 13, 14] : cur.media;
  return `<section class="hero">
 <div class="copy"><div class="eyebrow">${icon('target', 17)} Foco do ciclo ${num}</div>
 <h1>${special ? 'Treino sem mouse' : R.focusNames[f]}</h1>
 <p>${special ? 'Descanse a mão e pratique uma call com um replay.' : cur.desc}</p>
 <div class="actions">${btn('start', icon('play', 17) + (d.started ? 'Continuar treino' : 'Iniciar treino'), 'primary')}${btn('focus', icon('refresh', 16) + 'Trocar foco', 'ghost')}</div></div>
 </section>
 ${h.length ? `<div class="plan">${icon('flash', 18)}<span><b>${R.levels[state.levels[f]]}</b> · ${special ? 'Descanse a mão. Se a dor voltou ou piorou, procure avaliação.' : h.at(-1).plan.focus === f ? esc(h.at(-1).plan.reason) : 'Você escolheu um novo foco. Observe o mesmo gesto no mata-mata e na ranked.'}</span></div>` : ''}
 <div class="columns"><section>
 <div class="heading"><h2>Etapas do treino</h2><div class="progress"><div class="track">${stages.map((_, i) => `<i class="${doneStage(i) ? 'filled' : ''}"></i>`).join('')}</div>${d.pain ? 'Pausa' : `${stages.filter((_, i) => doneStage(i)).length} de 7`}</div></div>
 <div class="steps">${stages
   .map(([ic, title, desc], i) => {
     const now = i === d.step,
       done = doneStage(i);
     return tag(
       'step',
       i,
       `<span class="stepnum">${done ? icon('check', 17) : pad(i + 1)}</span><span class="ico">${icon(ic, 23)}</span><span class="slabel"><b>${title}</b><span>${desc}</span></span>${now ? `<span class="current">${d.started ? 'Em curso' : 'Começar'}</span>` : ''}${icon('right', 18)}`,
       `step ${now ? 'now' : ''} ${done ? 'done' : ''}`,
     );
   })
   .join('')}</div>
 ${d.started ? `<div class="subactions">${btn('stop', 'Encerrar mais cedo')}${btn('reset', 'Reiniciar ciclo')}</div>` : ''}
 </section>
 <aside><div class="heading"><h2>Vídeos de apoio</h2><a class="more" href="#biblioteca">Ver todos ${icon('arrow', 16)}</a></div>
 <div class="support">${media.map((i) => row(i)).join('')}</div>
 <div class="quick"><h2>Consulta rápida</h2>${[
   ['tactics', 'book', 'Guia de round'],
   ['hand', 'shield', 'Cuidados com a mão'],
   ['sources', 'info', 'Como o treino se adapta'],
 ]
   .map(([a, ic, t]) => btn(a, icon(ic, 18) + t + icon('right', 16), 'quicklink'))
   .join('')}</div></aside></div>`;
}
const libraryOrder = [7, 8, 10, 9, 12, 6, 11, 13, 14, 0, 1, 2, 3, 4, 5].map((i) => videos[i]);
function library() {
  const cats = ['Todos', ...new Set(libraryOrder.map((v) => v.cat))];
  return `<section class="inner"><div class="pagetop"><div><div class="eyebrow">15 vídeos</div><h1>Biblioteca</h1></div><label class="search">${icon('find', 19)}<input type="search" placeholder="Buscar vídeo ou autor" aria-label="Buscar vídeo ou autor" value="${esc(query)}"></label></div>
 <div class="chips">${cats.map((c) => tag('filter', c, c, c === filter ? 'selected' : '')).join('')}${btn('starred', icon('save', 15) + 'Salvos', starred ? 'selected' : '')}</div><div id="vgrid"></div></section>`;
}
function grid() {
  const norm = (t) =>
    t
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const results = libraryOrder.filter(
    (v) =>
      (filter === 'Todos' || v.cat === filter) &&
      (!starred || state.saved.includes(v.i)) &&
      norm([v.name, v.author, v.cat, ...v.times.map((x) => x[1])].join(' ')).includes(
        norm(query.trim()),
      ),
  );
  $('#vgrid').innerHTML = results.length
    ? results
        .map(
          (v) =>
            `<article class="vcard">${tag('video', v.i, thumbnail(v.i, true) + `<span class="vtext"><small>${v.cat}${v.external ? ' • YouTube ↗' : ''}</small><b>${v.name}</b><span>${v.author}</span></span>`)}<div class="pin ${state.saved.includes(v.i) ? 'marked' : ''}">${ib('pin', 'save', state.saved.includes(v.i) ? 'Remover dos salvos' : 'Salvar vídeo', v.i)}</div></article>`,
        )
        .join('')
    : `<div class="empty"><p>${starred ? 'Nenhum vídeo salvo com estes filtros.' : 'Nenhum resultado para essa busca.'}</p>${btn('clear', 'Mostrar todos', 'secondary')}</div>`;
}
