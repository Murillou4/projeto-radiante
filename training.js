'use strict';
function modal(title, eyebrow, content, foot = '', kind = '') {
  panel.className = kind;
  panel.innerHTML = `<header><div><div class="eyebrow">${eyebrow}</div><h2 id="panelTitle">${title}</h2></div>${ib('close', 'close', 'Fechar')}</header><div class="body">${content}</div>${foot ? `<div class="bar">${foot}</div>` : ''}`;
  if (!panel.open) panel.showModal();
  panel.querySelector('.body').scrollTop = 0;
  panel.querySelector('[data-do=close]').focus({ preventScroll: true });
}
function closePanel() {
  panel.close();
  activeStep = null;
  backTo = null;
}
function showVideo(i, part = 0) {
  const v = videos[i],
    t = v.times[part][0],
    url = `https://www.youtube.com/watch?v=${v.id}&t=${t}s`;
  const link = `<a class="more" target="_blank" rel="noopener" href="${url}">Abrir no YouTube · ${stamp(t)} ${icon('external', 15)}</a>`;
  modal(
    esc(v.name),
    `${v.cat} · ${v.author}`,
    `${v.cat === 'Fortalecimento' ? blurb('Só com orientação profissional', 'Se a dor é recorrente, procure avaliação antes de usar resistência.', 'alert') : ''}
 ${
   v.external
     ? `<a href="${url}" target="_blank" rel="noopener" class="external-video">${thumbnail(i, true)}</a><p>O canal restringiu a incorporação. O trecho abre no YouTube em ${stamp(t)}.</p>`
     : `<div class="video-frame pending"><span class="loader" role="status">Carregando vídeo…</span><iframe referrerpolicy="strict-origin-when-cross-origin" title="${esc(v.name)}" src="https://www.youtube-nocookie.com/embed/${v.id}?start=${t}&amp;autoplay=1&amp;rel=0&amp;playsinline=1" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
 }
 <div class="chips">${v.times.map(([time, label], j) => tag('seek', i + '-' + j, stamp(time) + ' · ' + label, part === j ? 'selected' : '')).join('')}</div>
 ${blurb('Teste na prática', v.task)}<p class="original-title">YouTube · ${esc(v.title)}</p>`,
    `${backTo ? btn('back', 'Voltar ao guia', 'secondary') : btn('pin', icon('save', 17) + (state.saved.includes(i) ? 'Salvo' : 'Salvar'), 'secondary').replace('data-id=""', `data-id="${i}"`)}${link}`,
    'wide',
  );
  const frame = panel.querySelector('iframe');
  if (frame)
    frame.addEventListener(
      'load',
      () => {
        const wrapper = frame.closest('.video-frame');
        wrapper.classList.remove('pending');
        wrapper.querySelector('.loader').remove();
      },
      { once: true },
    );
}
function setProfile() {
  const p = state.profile,
    ranks = [
      'Diamante 1',
      'Diamante 2',
      'Diamante 3',
      'Ascendente 1',
      'Ascendente 2',
      'Ascendente 3',
      'Imortal 1',
      'Imortal 2',
      'Imortal 3',
      'Radiante',
    ];
  const sel = (id, label, options) =>
    `<label>${label}<select name="${id}">${options.map((o) => `<option ${o === p[id] ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  modal(
    'Perfil de treino',
    'Preferências',
    `<form id="profileForm" class="fields">
 ${sel('agent', 'Agente', Object.keys(agents))}
 <div class="pair">${sel('rank', 'Elo atual', ranks)}${sel('peak', 'Pico', ranks)}</div>
 <div class="pair"><label>DPI<input name="dpi" type="number" required min="1" max="100000" value="${p.dpi}"></label><label>Sensibilidade<input name="sens" type="text" inputmode="decimal" required pattern="[0-9]+([.,][0-9]+)?" value="${String(p.sens).replace('.', ',')}"></label></div>
 <p id="edpi"></p>
 ${blurb('Rumo ao Radiante', 'O primeiro marco é o Ascendente. Atualize seu elo manualmente quando mudar. A dificuldade do treino acompanha suas ações em jogo.')}
 <p class="muted">Perfil, salvos e registros ficam neste navegador. Limpar os dados do site apaga o histórico. O YouTube recebe solicitações ao carregar capas e vídeos.</p></form>`,
    `<button class="primary" form="profileForm">Salvar perfil</button>`,
  );
  const form = $('#profileForm'),
    edpi = () => Number(form.dpi.value) * Number(form.sens.value.replace(',', '.'));
  form.oninput = () => {
    form.sens.setCustomValidity('');
    $('#edpi').textContent =
      (edpi() > 0 ? edpi().toLocaleString('pt-BR') : '—') +
      ' eDPI · mantenha a configuração estável para comparar os ciclos.';
  };
  form.oninput();
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!Number.isFinite(edpi()) || edpi() <= 0) {
      form.sens.setCustomValidity('Use uma sensibilidade maior que zero.');
      form.sens.reportValidity();
      return;
    }
    state.profile = {
      ...Object.fromEntries(new FormData(form)),
      dpi: Number(form.dpi.value),
      sens: Number(form.sens.value.replace(',', '.')),
    };
    save();
    closePanel();
    render();
    toast('Perfil salvo.');
  };
}
function chooseFocus() {
  const busy = state.draft.started;
  modal(
    'Escolha um foco',
    'Uma prioridade por ciclo',
    `<p>${busy ? 'Trocar de foco reinicia as etapas e descarta as amostras deste ciclo. Seu histórico fica salvo.' : 'O mesmo comportamento vai do estande à ranked.'}</p>
 <div class="choices">${focuses.map((q, i) => tag('pick', i, `<span><b>${R.focusNames[i]}</b><span>${q.desc}</span></span>${i === state.focus ? icon('check') : icon('right')}`, i === state.focus ? 'selected' : '')).join('')}</div>`,
  );
}
function safety() {
  return blurb(
    'Quando procurar atendimento',
    'Dor recorrente, piora, formigamento ou dificuldade nas atividades pedem avaliação. Procure atendimento urgente se houver dor intensa, mudança de cor ou formato, incapacidade de segurar objetos ou mover o dedo, ou perda de sensibilidade após lesão.',
    'alert',
  );
}
function health() {
  modal(
    'Cuidados com a mão',
    'Aquecimento e recuperação',
    blurb(
      'Se doer, pare a atividade',
      'Solte o mouse. Você pode assistir a um round e narrar uma call na primeira janela segura. Dor na unha ou na articulação pode ter causas diferentes. Evite se autodiagnosticar.',
      'alert',
    ) +
      box(
        'Contato e mobilidade sem resistência',
        list([
          'Antes de tocar no mouse, confira as laterais das unhas e as articulações, em especial do médio e do mindinho. Observe sensibilidade, pele e inchaço. Se houver dor, pare.',
          'Aproxime o mouse do teclado. Deixe os ombros baixos, o antebraço apoiado e o punho alinhado. Veja se algum dedo raspa no mousepad ou aperta a lateral.',
          'Se estiver confortável, abra e feche a mão suavemente ou toque cada dedo no polegar, sem apertar. Pare se incomodar. Entre blocos, tire a mão do mouse e reavalie.',
        ]) +
          row(0) +
          row(1) +
          row(2),
        true,
      ) +
      box(
        'Fortalecimento com orientação profissional',
        short(
          'Fora do ciclo',
          'Se a dor volta, procure avaliação antes de qualquer resistência. Os vídeos são referências para conversar com o profissional.',
        ) +
          list([
            'Use apenas o movimento, a carga, a amplitude e a quantidade liberados. Por exemplo, se foi liberada uma compressão de massa, posicione a mão como demonstrado na consulta, comprima devagar e solte com controle. Pare ao sentir dor.',
            'Respeite o intervalo de recuperação prescrito, inclusive se jogar de novo. Observe a região depois e na manhã seguinte. Registre como ficou na aba Evolução.',
            'Só avance dentro do plano profissional se a execução estiver confortável e sem piora posterior. Se houver aumento de dor, limitação ou inchaço, interrompa e reveja a orientação antes de retomar.',
          ]) +
          row(3) +
          row(4) +
          row(5),
      ) +
      safety(),
    btn('sources', 'Consultar referências', 'secondary'),
  );
}
function calls() {
  return (
    short('Na compra', 'Diga a intenção. “Vou fechar o meio.”') +
    short(
      'No contato',
      'Jogue o duelo. Em segurança, diga local e quantidade confirmada. “Dois B, dei slow, vou recuar.”',
    ) +
    short(
      'Ao perder visão',
      'Delimite a dúvida. “Quebraram a parede, não vi quantos.” Se não der para falar, pingue quando estiver protegido.',
    ) +
    short(
      'Depois de morrer',
      'Passe o último local confirmado uma vez. Evite narrar hipóteses durante o clutch de quem ficou.',
    )
  );
}
function example() {
  return `<p>Na defesa de B, você pensa “esse cara é muito melhor”. Solta o ar e responde “outro ângulo, com troca”. Avisa “vou segurar B, troca comigo?”.</p>
 <p>Você vê dois, erra a primeira bala e volta para trás da caixa. A mira perde a precisão. Você solta o clique e espera em cobertura, em vez de agachar no susto.</p>
 <p>Protegido, joga o slow na passagem. “Dois B, dei slow, vou recuar.” Muda de posição para cruzar com o aliado e olha o minimapa quando ele cobre a entrada. Você ganhou tempo para a rotação, mesmo errando o tiro.</p>`;
}
function tactical(agent = state.profile.agent) {
  return (
    `<div class="chips">${Object.keys(agents)
      .map((a) => tag('agent', a, a, agent === a ? 'selected' : ''))
      .join('')}</div>` +
    blurb(
      'Antes de abrir',
      'Ache sua cobertura e combine quem troca. O aliado precisa ver o mesmo adversário logo após você, sem os dois ficarem empilhados. Leia o minimapa protegido, quando alguém segura a linha.',
    ) +
    scenarios.map((s, i) => box(s, `<p>${agents[agent][i]}</p>`, i === 0)).join('') +
    box('Calls em três janelas', calls()) +
    box('Round de Sage · do nervosismo à call', example())
  );
}
function tactics(agent) {
  modal(
    'Guia de round',
    'Decisão e comunicação',
    tactical(agent),
    activeStep !== null ? btn('back', 'Voltar ao treino', 'secondary') : '',
  );
}
function sources() {
  modal(
    'Método e fontes',
    'Projeto Radiante',
    blurb(
      'O que conta como evolução',
      'Compare quantas vezes você executou o mesmo comportamento. Um duelo ganho no reflexo pode valer zero. Um duelo perdido com uma boa decisão pode valer um.',
    ) +
      box(
        'Como a próxima volta é escolhida',
        list([
          'Observe os primeiros cinco contatos comparáveis no mata-mata e revise três duelos de uma ranked. Marque uma execução por contato. Sem amostra completa, deixe o campo em branco.',
          'Com 4 de 5 no mata-mata e 2 de 3 na ranked em dois ciclos seguidos no mesmo nível e foco, passe de Base para Variação e depois Pressão. Ao consolidar Pressão, rode o foco. Cada fundamento guarda o próprio nível.',
          'Com 4 ou 5 no mata-mata e até 1 na ranked, treine a transição com cobertura, uma abertura e troca combinada. Se a base falhar, simplifique a tarefa ou isole o erro apontado.',
          'Dor interrompe a atividade. Tensão pede um ajuste antes de testar de novo. Nenhuma pausa, amostra incompleta ou registro de dor aumenta a dificuldade.',
        ]) +
          `<p>Esses cortes organizam a prática. São escolhas do projeto, sem validação específica para VALORANT. Uma amostra pequena serve para formular hipóteses. Observe se o padrão se repete.</p>`,
        true,
      ) +
      box(
        'O que a pesquisa sustenta',
        short(
          'Aprendizagem motora',
          'Estudos sobre foco externo investigam a atenção no efeito da ação. Usamos uma única dica voltada ao alvo. Esses estudos não determinam onde todo jogador deve fixar os olhos.',
        ) +
          short(
            'Psicologia do esporte',
            'Rotinas curtas e prática sob pressão inspiram o ritual e a simulação de uma oportunidade. O efeito varia conforme a tarefa e a pessoa.',
          ) +
          short(
            'Prática profissional',
            'A separação entre estande, mata-mata e revisão aparece no treino demonstrado por mada, da NRG. Os volumes e as decisões aqui são adaptações.',
          ) +
          short(
            'Saúde',
            'As orientações gerais apoiam conforto, pausas e encaminhamento. Um profissional avalia a causa e pode prescrever resistência.',
          ),
      ) +
      `<h3>Referências</h3>${refs.map(([a, t, url]) => `<a class="ref" href="${url}" target="_blank" rel="noopener"><span><b>${t}</b><small>${a}</small></span>${icon('external', 16)}</a>`).join('')}<p class="muted">Projeto independente de fãs, sem vínculo com a Riot Games. VALORANT e seus personagens pertencem à Riot Games.</p>`,
  );
}
function metric(field, n) {
  const v = state.draft[field];
  return `<div class="metric"><b>${field === 'dm' ? 'Mata-mata' : 'Ranked'} · execuções em ${n} contatos</b>
 <div class="chips">${Array.from({ length: n + 1 }, (_, i) => tag(field, i, i, i === v ? 'selected' : '')).join('')}${tag(field, 'none', 'Sem amostra', v === null ? 'selected' : '')}</div></div>`;
}
function guideStage(i) {
  const f = state.focus,
    focus = focuses[f],
    p = state.profile,
    d = state.draft,
    level = state.levels[f],
    mode = state.mode;
  const exampleCall = {
    Sage: 'Vou fechar o meio.',
    Iso: 'Vou abrir, troca comigo?',
    Sova: 'Vou flechar o fundo, segura minha saída.',
  }[p.agent];
  const variation =
    mode === 'easy'
      ? focus.easy
      : level === 0
        ? focus.drill
        : focus.variant +
          (level === 2
            ? ' Dê a si mesmo uma abertura por alvo. Se errar, recue e recomece da cobertura.'
            : '');
  const extra =
    mode === 'bridge'
      ? blurb(
          'Do treino ao round',
          'No lugar de repetir o mata-mata, ensaie o primeiro contato de um round. Escolha uma quina, diga sua intenção, abra uma vez e recue. Combine a troca com um aliado antes da ranked.',
        )
      : '';
  switch (i) {
    case 0:
      return (
        blurb(
          'Antes do mouse',
          'Abra a mão sem forçar. Confira as unhas, os lados dos dedos e a articulação do mindinho. Se já estiver doendo, deixe o mouse de lado.',
        ) +
        list([
          'Se estiver confortável, encoste o polegar em cada dedo uma vez, sem pressionar. Abra e solte a mão devagar. Interrompa se doer.',
          'Aproxime o mouse, relaxe os ombros e alinhe o punho. Veja se a lateral do médio ou do mindinho está pressionada.',
          'Segure só o suficiente para mover o mouse. Na compra, solte a mão e compare a pressão dos dedos ao pegar de novo. Se a tensão voltar, ajuste o ponto de contato.',
        ]) +
        short(
          'Siga',
          'Avance com a mão confortável e sem dor. Se a tensão persistir, escolha a opção sem mouse.',
        ) +
        box(
          'Dor recorrente e sinais de alerta',
          safety() +
            short(
              'Fortalecimento',
              'Procure avaliação antes de utilizar resistência. O bloco separado está em Cuidados com a mão.',
            ),
        ) +
        box('Ver ajustes em vídeo', row(0) + row(1))
      );
    case 1:
      return (
        blurb('Uma dica durante o duelo', '“' + focus.cue + '”') +
        list([
          'Na compra, solte o ar sem forçar. Tire a mão do mouse por um instante e solte os ombros. Planeje uma cobertura e um aliado para a troca.',
          '“Esse cara é muito melhor.” Responda “outro ângulo, com troca”. Escolha de onde sair e avise o time.',
          'Errou? Volte à cobertura se puder, solte o clique e respire. Passe um fato confirmado. Antes da próxima exposição, recupere a mesma dica.',
        ]) +
        short(
          'Siga',
          'Diga a dica e a saída em voz alta. Se travar, reduza a “cobertura” e simule o recuo. Se ainda estiver acelerado, pause antes de entrar na fila.',
        ) +
        box('Exemplo de um round de Sage', example()) +
        box('Vídeos de apoio', row(12) + row(6))
      );
    case 2:
      return (
        blurb(R.focusNames[f] + ' · ' + R.levels[level], variation) +
        short(
          'Faça cinco tentativas',
          'Equipe Vandal ou Phantom. Use bots imóveis e uma quina. Mantenha a pré-mira na altura provável da cabeça antes de se expor.',
        ) +
        short('Conte uma execução se a resposta for sim', focus.measure) +
        short(
          'Quando avançar',
          'Com 4 de 5, leve o gesto ao mata-mata. Abaixo disso, repita uma vez de forma mais simples. ' +
            focus.easy +
            ' Se a qualidade continuar caindo, encerre.',
        ) +
        box(
          'Como corrigir cada erro',
          short(
            'Pré-mira baixa',
            'Cubra a visão com uma parede. Escolha a altura da cabeça e abra em cinco bots. Conte quantas vezes dispensou ajuste vertical.',
          ) +
            short(
              'Olhar preso na retícula',
              'Alterne alvos próximos e distantes. Busque a cabeça e perceba a retícula como referência. Conte os cliques feitos após identificar o alvo.',
            ) +
            short(
              'Microajuste em excesso',
              'Comece na cabeça ou pouco ao lado. Atire direto quando alinhado. Caso contrário, desloque só a diferença. Conte os acertos sem passar e voltar.',
            ) +
            short(
              'Tiro andando',
              'Ative o gráfico de erro de disparo nas estatísticas de vídeo. Compare uma bala andando com uma parado. Conte as paradas sem erro de movimento.',
            ) +
            short(
              'Precisão ainda baixa',
              'Observe na parede como duas rajadas seguidas se espalham. Espere o recuo se recuperar antes da segunda. Conte quantas voltaram ao ponto escolhido.',
            ),
        ) +
        box('Demonstrações', row(focus.media[0]) + row(focus.media[1]))
      );
    case 3:
      return (
        blurb('Só uma prioridade', focus.dm) +
        extra +
        short(
          'Observe cinco duelos frontais',
          'Ignore spawns pelas costas. Conte o comportamento, mesmo quando morrer. ' + focus.measure,
        ) +
        metric('dm', 5) +
        short(
          'Próximo passo',
          'Com 4 ou 5, teste na ranked se quiser. Abaixo disso, simplifique uma abertura no estande. Se continuar apressado, vá à revisão sem jogar outra partida.',
        ) +
        box(
          'Rajada, strafe, spray ou recuo?',
          short(
            'Média ou longa distância',
            'Com rifle, pare, dê um tiro ou uma rajada curta e mova-se lateralmente durante a recuperação. Volte a parar antes da próxima rajada.',
          ) +
            short(
              'Perto e sem rota',
              'Se precisar terminar a troca, sustente o spray controlado. Agachar pode ser uma escolha aqui se você aceitar perder mobilidade.',
            ) +
            short(
              'Teste do agachamento',
              'Você decidiu sustentar antes de abaixar? Se abaixou no susto mesmo podendo sair, marque como reflexo. Na próxima abertura, planeje a saída lateral.',
            ) +
            short(
              'Em desvantagem',
              'Se dois ângulos se abrirem ou o primeiro tiro falhar com cobertura à mão, recue. Não entregue a mesma linha de graça.',
            ),
        ) +
        box('Vídeos de apoio', row(9) + row(10))
      );
    case 4:
      return (
        blurb('No contato, só isto', '“' + focus.cue + '”') +
        extra +
        short(
          'Na compra · ' + p.agent,
          '“' + exampleCall + '” Combine a troca, escolha a linha e planeje a fuga.',
        ) +
        short(
          'Depois do contato',
          'Assim que estiver protegido, informe o que viu. Confira o minimapa com a linha coberta. Se a pressão subir, mude o ângulo com apoio.',
        ) +
        short(
          'Saída',
          'Leve três contatos de uma partida para a revisão. Se não jogar ou faltar uma amostra, pode seguir sem pontuar.',
        ) +
        box('Decisões de ' + p.agent, scenarios.map((s, j) => short(s, agents[p.agent][j])).join('')) +
        box('Calls que cabem no round', calls()) +
        box('Exemplo de Sage', example()) +
        box('Vídeos de apoio', row(11) + row(13) + row(6))
      );
    case 5:
      return (
        blurb('Reveja três duelos de uma ranked', focus.measure) +
        `<p>Inclua um ganho se houver. Pare o replay antes do contato e depois do primeiro tiro. Marque um ponto por execução observável. Sem replay, trate a lembrança como hipótese. Se não souber, deixe sem amostra.</p>` +
        metric('ranked', 3) +
        `<h3>O que mais interferiu?</h3><div class="chips">${[...R.errors, 'Incerto'].map((x, j) => tag('error', j, x, (d.error ?? 4) === j ? 'selected' : '')).join('')}</div>` +
        box(
          'Como distinguir os erros',
          short('Mira', 'A arma já estava precisa, mas a retícula não estava na cabeça.') +
            short(
              'Movimento',
              'O gráfico mostra erro de movimento ou você agachou antes de escolher a troca.',
            ) +
            short(
              'Decisão',
              'Dois inimigos conseguiam atirar em você ou o aliado não tinha linha para a troca.',
            ) +
            short(
              'Pressão',
              'Você percebeu que acelerou ou prendeu a respiração. O vídeo sozinho não mostra seu estado mental.',
            ),
        ) +
        `<label>Uma observação opcional<input id="review" maxlength="140" placeholder="Ex. Abri o meio sem ter quem trocasse." value="${esc(d.review)}"></label>` +
        box('Treinar revisão', row(14))
      );
    case 6:
      return (
        `<p>Tire a mão do mouse e deixe os dedos descansarem. Observe a lateral das unhas e a articulação do mindinho. Confira de novo na manhã seguinte em Evolução.</p>
 <h3>Como ficou sua mão?</h3><div class="chips">${(d.pain ? ['Dor'] : ['Confortável', 'Tensa', 'Dor']).map((x) => tag('comfort', x, x, x === d.hand ? 'selected' : '')).join('')}</div>` +
        (d.hand === 'Dor' ? safety() : '') +
        (d.hand
          ? blurb('Próximo ciclo · ' + R.focusNames[R.recommend(state).focus], R.recommend(state).reason)
          : `<p>Escolha como ficou sua mão para ver o próximo passo.</p>`) +
        short(
          'Registro de jogo',
          `Mata-mata ${d.dm ?? '—'}/5 · Ranked ${d.ranked ?? '—'}/3 · ${R.errors[d.error] ?? 'Sem causa marcada'}`,
        ) +
        `<p class="muted">A recuperação é separada do fortalecimento. Recomece apenas quando estiver confortável.</p>`
      );
  }
}
