'use strict';
const Radiante = (() => {
  const levels = ['Base', 'Variação', 'Pressão'];
  const focusNames = [
    'Primeiro tiro calmo',
    'Parar antes do tiro',
    'Rajada e saída',
    'Duelo com cobertura',
  ];
  const errors = ['Mira', 'Movimento', 'Decisão', 'Pressão'];
  function initial() {
    return {
      profile: { rank: 'Diamante 2', peak: 'Diamante 3', agent: 'Sage', dpi: 1600, sens: 0.175 },
      levels: [0, 0, 0, 0],
      focus: 0,
      history: [],
      draft: blank(),
      saved: [],
      mode: 'normal',
    };
  }
  function blank() {
    return {
      step: 0,
      started: false,
      dm: null,
      ranked: null,
      error: null,
      review: '',
      pain: false,
      hand: null,
    };
  }
  function recommend(s) {
    const { draft: d, focus: f, levels: lv, history: h } = s;
    const prev = h.at(-1);
    const same = prev && prev.f === f && prev.level === lv[f];
    const out = (focus, level, mode, reason) => ({ focus, level, mode, reason });
    if (d.pain || d.hand === 'Dor')
      return out(
        f,
        lv[f],
        'rest',
        'Pause o mouse e procure avaliação. Enquanto isso, pratique uma call em voz alta com um replay.',
      );
    if (d.hand === 'Tensa')
      return out(
        f,
        lv[f],
        'easy',
        'Antes de retomar, solte a mão e confira os pontos de contato. Se continuar tensa, encerre.',
      );
    if (d.dm !== null && d.dm >= 4 && d.ranked !== null && d.ranked < 2)
      return out(
        f,
        lv[f],
        'bridge',
        'Funcionou no mata-mata, mas faltou na ranked. Ensaie um primeiro contato com cobertura e uma rota de saída. Mantenha a mesma dica, sem somar partidas.',
      );
    if (d.ranked === null)
      return out(
        f,
        lv[f],
        d.dm !== null && d.dm < 3 ? 'easy' : 'normal',
        'Faltou uma amostra de ranked. Mantenha o nível e observe o mesmo comportamento quando decidir jogar.',
      );
    if (d.ranked < 2 || (d.dm !== null && d.dm < 4)) {
      if (d.error === 3)
        return out(
          f,
          lv[f],
          'bridge',
          'Você marcou pressão. Simule um round com uma única chance de abrir o ângulo e combine a troca antes de sair.',
        );
      const suggested = [0, f === 2 ? 2 : 1, 3][d.error] ?? f;
      if (suggested !== f)
        return out(
          suggested,
          lv[suggested],
          'easy',
          'Teste uma correção para a dificuldade que você marcou. A causa ainda é uma hipótese.',
        );
      return out(
        f,
        Math.max(0, lv[f] - 1),
        'easy',
        'Simplifique o cenário. Use um ângulo previsível e só aumente a dificuldade quando o gesto aparecer na ranked.',
      );
    }
    if (d.dm === null)
      return out(
        f,
        lv[f],
        'normal',
        'O gesto apareceu na ranked. Falta a amostra do mata-mata para comparar os dois contextos.',
      );
    if (same && prev.dm >= 4 && prev.ranked >= 2 && prev.hand === 'Confortável' && !prev.pain) {
      if (lv[f] < 2)
        return out(
          f,
          lv[f] + 1,
          'normal',
          'O gesto apareceu nas duas últimas amostras de ranked e mata-mata. Varie uma condição e mantenha o volume.',
        );
      const next = (f + 1) % focusNames.length;
      return out(
        next,
        lv[next],
        'normal',
        'Você repetiu o gesto sob pressão. Mantenha essa habilidade no jogo e teste o próximo fundamento.',
      );
    }
    return out(
      f,
      lv[f],
      'normal',
      'Boa transferência nesta amostra. Repita o foco em outro ciclo antes de aumentar a dificuldade.',
    );
  }
  function finish(s) {
    const plan = recommend(s);
    const f = s.focus;
    s.history.push({ ...s.draft, f, level: s.levels[f], agent: s.profile.agent, plan, morning: null });
    s.focus = plan.focus;
    s.levels[plan.focus] = plan.level;
    s.mode = plan.mode;
    s.draft = blank();
    return s;
  }
  return { levels, focusNames, errors, blank, initial, recommend, finish };
})();
if (typeof module !== 'undefined') module.exports = Radiante;
