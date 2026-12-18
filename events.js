'use strict';
function historyView() {
  const h = state.history,
    last = h.at(-1),
    next = state.focus;
  const score = (x, k) => (x[k] === null ? '—' : x[k] + '/' + (k === 'dm' ? 5 : 3));
  const entries = h.map((x, i) => ({ x, i })).reverse();
  const byFocus = h.filter(
    (x) =>
      x.f === next && x.level === state.levels[next] && x.dm !== null && x.ranked !== null && !x.pain,
  );
  const recent = byFocus.slice(-5);
  return `<section class="inner"><div class="pagetop"><div><div class="eyebrow">Diamante → Ascendente → Imortal → Radiante</div><h1>Evolução</h1></div>
 ${last ? btn('export', icon('download', 17) + 'Exportar registro', 'secondary') : ''}</div>
 <div class="stats">${blurb('Ciclo ' + pad(h.length + 1) + ' · ' + R.focusNames[next], last ? esc(last.plan.reason) : 'Comece com um foco e compare o que funciona no mata-mata com o que aparece na ranked.')}
 ${blurb('Nível atual · ' + R.levels[state.levels[next]], 'Elo atual · ' + esc(state.profile.rank) + '<br>Pico · ' + esc(state.profile.peak))}</div>
 ${
   recent.length
     ? `<section class="compare"><h2>Transferência para a ranked</h2><p>Até cinco ciclos com o foco e o nível atuais. Cada marca representa uma execução.</p>
 ${entries
   .filter(({ x }) => recent.includes(x))
   .map(
     ({ x, i }) =>
       `<div><b>Ciclo ${pad(i + 1)}</b>${['dm', 'ranked'].map((k) => `<span>${k === 'dm' ? 'Mata-mata' : 'Ranked'} <span class="dots">${Array.from({ length: k === 'dm' ? 5 : 3 }, (_, j) => `<i class="${j < x[k] ? 'filled' : ''}"></i>`).join('')}</span>${score(x, k)}</span>`).join('')}</div>`,
   )
   .join('')}</section>`
     : ''
 }
 <h2>Histórico de ciclos</h2>
 ${
   h.length
     ? entries
         .map(({ x, i }) =>
           box(
             `<span class="logrow"><small>${pad(i + 1)}</small><b>${R.focusNames[x.f]}</b><span>Mata-mata ${score(x, 'dm')}</span><span>Ranked ${score(x, 'ranked')}</span><span>Mão · ${esc(x.hand)}</span></span>`,
             short(esc(x.agent) + ' · ' + R.levels[x.level], R.errors[x.error] ?? 'Causa incerta') +
               (x.review ? `<p>${esc(x.review)}</p>` : '') +
               short('Ajuste', esc(x.plan.reason)) +
               `<h3>Como estava a mão na manhã seguinte?</h3><div class="chips">${['Bem', 'Igual', 'Pior'].map((k) => tag('morning', i + '-' + k, k, x.morning === k ? 'selected' : '')).join('')}</div><div class="response">${morningText(x)}</div>`,
           ),
         )
         .join('')
     : `<div class="empty">${icon('chart', 32)}<p>Seu primeiro registro aparece aqui ao concluir o ciclo.</p><a href="#treino" class="primary">Ir para o treino ${icon('arrow', 18)}</a></div>`
 }</section>`;
}
function morningText(x) {
  return x.morning === 'Pior' || (x.morning === 'Igual' && x.hand === 'Dor')
    ? blurb(
        'Pause a atividade que provoca dor',
        'Não avance a carga. Como a dor voltou ou persistiu, procure avaliação antes de usar resistência.',
        'alert',
      )
    : '';
}
function openStep(i) {
  const d = state.draft,
    current = i === d.step;
  if (current && !d.started) {
    d.started = true;
    save();
    render();
  }
  activeStep = i;
  backTo = null;
  let control = '';
  if (!current) control = tag('step', d.step, 'Voltar à etapa atual ' + icon('arrow', 16), 'primary');
  else if (i === 6)
    control = `<button class="primary" data-do="finish" ${d.hand ? '' : 'disabled'}>Salvar e concluir ${icon('check', 18)}</button>`;
  else
    control = btn(
      'continue',
      (i === 0 ? 'Mão confortável' : i === 4 ? 'Ir para revisão' : 'Próxima etapa') + icon('arrow', 17),
      'primary',
    );
  const alt = i === 0 ? 'Sem mouse' : i === 6 ? 'Voltar' : 'Pausar';
  const left = current ? btn(i === 6 ? 'previous' : i === 0 ? 'pain' : 'pause', alt, 'secondary') : '';
  modal(
    stages[i][1],
    `${current ? 'Etapa' : 'Consulta'} ${pad(i + 1)} / 07`,
    guideStage(i),
    left + control,
  );
  if (i > d.step || d.pain)
    panel
      .querySelectorAll('.metric button,[data-do=error],[data-do=comfort],#review')
      .forEach((el) => (el.disabled = true));
}
function painGuide() {
  modal(
    'Pausa sem mouse',
    'Alternativa de treino',
    blurb(
      'Interrompa o que provoca dor',
      'Deixe a mão em repouso e não force movimentos. Se a dor se repete, agende uma avaliação antes de usar resistência.',
      'alert',
    ) +
      list([
        'Observe um round em vídeo. Pause mentalmente na primeira informação nova.',
        'Fale em voz alta o local, a quantidade que realmente viu e a próxima ação.',
        'Exemplo de call curta — “Dois B, vou recuar”. Se só ouviu um barulho, diga “barulho B, não vi quantos”.',
      ]) +
      row(11) +
      safety(),
    btn('tension', 'Só tensão', 'secondary') + btn('recordPain', 'Registrar dor', 'primary'),
  );
}
function stopChoices() {
  modal(
    'Como quer pausar?',
    'Seu progresso fica salvo',
    `<div class="choices">${btn('close', 'Continuar depois ' + icon('right'))}${btn('pain', 'Dor ou tensão na mão ' + icon('right'))}${btn('stop', 'Encerrar e revisar agora ' + icon('right'))}</div>`,
  );
}
function updateOptions(el) {
  el.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('selected', b === el));
}
function resetLibrary() {
  filter = 'Todos';
  starred = false;
  query = '';
}
function changePage() {
  resetLibrary();
  if (panel.open) closePanel();
  render();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', changePage);
panel.addEventListener('close', () => {
  if (!panel.open) {
    panel.innerHTML = '';
    activeStep = null;
    backTo = null;
  }
});
panel.addEventListener('click', (e) => {
  if (e.target === panel) {
    const a = panel.getBoundingClientRect();
    if (e.clientX < a.left || e.clientX > a.right || e.clientY < a.top || e.clientY > a.bottom)
      closePanel();
  }
});
document.addEventListener('input', (e) => {
  if (route() === 'biblioteca' && e.target.type === 'search') {
    query = e.target.value;
    grid();
  }
  if (e.target.id === 'review') {
    state.draft.review = e.target.value;
    save();
  }
});
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#biblioteca"]');
  if (link && link.hash === location.hash) changePage();
  const el = e.target.closest('button[data-do]');
  if (!el) return;
  const { do: a, id } = el.dataset,
    n = Number(id),
    d = state.draft;
  switch (a) {
    case 'close':
      closePanel();
      break;
    case 'start':
      openStep(d.step);
      break;
    case 'step':
      openStep(n);
      break;
    case 'continue':
      if (d.step === 0 && state.mode === 'rest') state.mode = 'easy';
      d.step = Math.min(d.step + 1, 6);
      save();
      render();
      openStep(d.step);
      break;
    case 'previous':
      if (d.pain || d.step !== 6) {
        closePanel();
        break;
      }
      d.step = 5;
      save();
      render();
      openStep(5);
      break;
    case 'focus':
      chooseFocus();
      break;
    case 'pick':
      if (n !== state.focus) {
        state.focus = n;
        state.draft = R.blank();
        if (state.mode !== 'rest') state.mode = 'normal';
        save();
        render();
      }
      closePanel();
      break;
    case 'pause':
      stopChoices();
      break;
    case 'pain':
      painGuide();
      break;
    case 'recordPain':
    case 'tension':
      d.skipped ??= d.step;
      d.pain = a === 'recordPain';
      d.hand = d.pain ? 'Dor' : 'Tensa';
      d.step = 6;
      save();
      render();
      openStep(6);
      break;
    case 'stop':
      if (d.step < 5) d.skipped ??= d.step;
      d.step = d.pain || d.step === 6 ? 6 : 5;
      save();
      render();
      openStep(d.step);
      break;
    case 'reset':
      modal(
        'Reiniciar este ciclo?',
        'Treino em andamento',
        '<p>As etapas e amostras desta volta serão descartadas. Os ciclos já salvos serão mantidos.</p>',
        btn('close', 'Cancelar', 'secondary') + btn('confirmReset', 'Reiniciar', 'primary'),
      );
      break;
    case 'confirmReset':
      state.draft = R.blank();
      save();
      closePanel();
      render();
      break;
    case 'profile':
      setProfile();
      break;
    case 'dm':
    case 'ranked':
    case 'error':
      d[a] = id === 'none' || (a === 'error' && n === 4) ? null : n;
      updateOptions(el);
      save();
      break;
    case 'comfort':
      d.hand = id;
      save();
      openStep(6);
      break;
    case 'finish':
      if (!d.hand || d.step !== 6) return;
      R.finish(state);
      save();
      render();
      modal(
        'Ciclo ' + pad(state.history.length) + ' salvo',
        'Próximo passo',
        blurb(
          R.focusNames[state.focus] + ' · ' + R.levels[state.levels[state.focus]],
          state.history.at(-1).plan.reason,
        ) +
          `<p>Ao retomar, comece pela checagem da mão. Na manhã seguinte, você pode completar o registro em Evolução.</p>`,
        btn('history', 'Ver evolução', 'secondary') + btn('close', 'Concluir', 'primary'),
      );
      window.scrollTo(0, 0);
      break;
    case 'history':
      closePanel();
      location.hash = 'evolucao';
      break;
    case 'morning': {
      const [index, value] = id.split('-'),
        item = state.history[index];
      item.morning = value;
      if (Number(index) === state.history.length - 1 && !d.started)
        state.mode = morningText(item) ? 'rest' : item.plan.mode;
      updateOptions(el);
      el.parentElement.nextElementSibling.innerHTML = morningText(item);
      save();
      break;
    }
    case 'filter':
      if (id === 'Todos') resetLibrary();
      else filter = id;
      render();
      break;
    case 'starred':
      starred = !starred;
      render();
      break;
    case 'clear':
      resetLibrary();
      render();
      break;
    case 'video':
      if (panel.open) {
        const title = $('#panelTitle').textContent;
        if (title === 'Cuidados com a mão') backTo = health;
        else if (title === 'Pausa sem mouse') backTo = painGuide;
        else if (activeStep !== null) backTo = () => openStep(activeStep);
      }
      showVideo(n);
      break;
    case 'seek':
      showVideo(...id.split('-').map(Number));
      break;
    case 'back':
      if (backTo) backTo();
      else if (activeStep !== null) openStep(activeStep);
      else closePanel();
      break;
    case 'pin':
      state.saved = state.saved.includes(n) ? state.saved.filter((k) => k !== n) : [...state.saved, n];
      save();
      if (panel.open) el.innerHTML = icon('save', 17) + (state.saved.includes(n) ? 'Salvo' : 'Salvar');
      if (route() === 'biblioteca') grid();
      break;
    case 'tactics':
      tactics();
      break;
    case 'hand':
      health();
      break;
    case 'agent':
      tactics(id);
      break;
    case 'sources':
      sources();
      break;
    case 'export': {
      const link = document.createElement('a');
      const data = state.history.map((x, i) => ({
        ciclo: i + 1,
        agente: x.agent,
        foco: R.focusNames[x.f],
        nivel: R.levels[x.level],
        acertosEmCinco: x.dm,
        acertosEmTres: x.ranked,
        hipotese: R.errors[x.error] ?? null,
        observacao: x.review,
        mao: x.hand,
        manhaSeguinte: x.morning,
        ajuste: x.plan.reason,
      }));
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
      );
      link.download = 'radiante-registro.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 2000);
      break;
    }
  }
});
render();
