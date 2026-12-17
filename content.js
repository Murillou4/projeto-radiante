'use strict';
// id, título no YouTube, autor, título de consulta, categoria, pontos de entrada, aplicação prática.
const videos = [
  [
    'Hp3237YI1aQ',
    'Fisioterapeuta Ensina Como Ajustar Seu Escritório para Trabalhar Sem Dores no Corpo',
    'Kelwin Juan',
    'Posição do teclado e do mouse',
    'Ergonomia',
    [[228, 'Ajuste da mesa']],
    'Aproxime o mouse. Confira se o ombro relaxa sem dobrar o punho para o lado.',
  ],
  [
    'degYaAE0Ehs',
    'Esports Healthcare: Gamer Warm-up',
    'Esports Healthcare',
    'Aquecimento dos dedos',
    'Mobilidade',
    [
      [41, 'Toques leves'],
      [99, 'Abrir os dedos'],
    ],
    'Escolha apenas um gesto confortável, sem apertar nem forçar a amplitude. Pare se doer.',
  ],
  [
    'FDooBV2Q-VM',
    'Finger hook exercise',
    'NHS inform',
    'Movimento de gancho',
    'Mobilidade',
    [[0, 'Demonstração']],
    'Observe as articulações. Se estiver confortável, dobre levemente os dedos sem fechar o punho à força.',
  ],
  [
    '86zutdfALBM',
    'Exercícios para alongar, fortalecer e relaxar punhos, dedos e mãos - Você Bonita (18/05/2022)',
    'Walkiria Brunetti · Gazeta Lab',
    'Mobilidade e força das mãos',
    'Fortalecimento',
    [[0, 'Demonstração']],
    'Separe movimentos livres dos resistidos. Confira com o profissional quais foram liberados.',
  ],
  [
    'EixQUZBLers',
    'Best Hand and Wrist Exercises for Gamers [April 2020] | Esports Physical Therapist | 1HP',
    '1HP',
    'Fortalecimento para gamers',
    'Fortalecimento',
    [[266, 'Dedos e mão']],
    'Use como referência para conversar sobre contato e recuperação, sem copiar a carga do vídeo.',
  ],
  [
    'DWGOiXpZPJM',
    'Hand strengthening exercises (English)',
    'NewYork-Presbyterian',
    'Exercícios com massa terapêutica',
    'Fortalecimento',
    [[0, 'Massa terapêutica']],
    'Só use massa se esse movimento e essa resistência fizerem parte da sua orientação clínica.',
  ],
  [
    'GhLLZ5voWTc',
    'Faça o inimigo ERRAR: os 2 segredos para ganhar CLUTCHS | AULAS DO MANITO | SAADHAK',
    'Saadhak',
    'Como ganhar clutches',
    'Mental',
    [
      [45, 'Manter a calma'],
      [162, 'Leitura de um 1x4'],
    ],
    'Pause antes do duelo. Diga em voz alta qual contato dá para isolar e qual informação falta.',
  ],
  [
    'vL55-Q6uF1s',
    'Como TER uma MIRA INSANA no Valorant (de forma certa)',
    'Hiro',
    'Mira calma e microajuste',
    'Mira',
    [
      [193, 'Mira calma'],
      [413, 'Microajuste'],
    ],
    'Alterne um alvo já alinhado com outro fora da mira. Observe se você inventa uma correção quando já está na cabeça.',
  ],
  [
    '3t4ozI4m9Eo',
    'Give Me 4 Minutes and Youll Master Target vs Crosshair',
    'Shotty',
    'Alvo ou retícula?',
    'Mira',
    [[123, 'Foco visual no estande']],
    'Localize a cabeça e use a retícula como referência. Veja se o primeiro tiro deixa de sair antes de confirmar o alvo.',
  ],
  [
    '6mA1dQJVKgM',
    'QUANDO VOCÊ DEVE ATIRAR AGACHADO? | Valorant Dicas',
    'O Professor',
    'Quando atirar agachado',
    'Movimento',
    [[0, 'Escolha do agachamento']],
    'Pause ao início de um spray. Você ainda tinha rota de fuga ou já precisava sustentar o duelo?',
  ],
  [
    'M3etPGgVIC4',
    'O guia de MOVIMENTAÇÃO no Valorant que eu queria ter tido antes',
    'Valk',
    'Movimento e precisão',
    'Movimento',
    [
      [95, 'Gráfico de tiro'],
      [331, 'Exercício no estande'],
    ],
    'Compare um tiro de rifle em movimento com outro após a parada. Procure o erro de movimento no gráfico.',
  ],
  [
    'MvRq_JKKQqU',
    'Mandando Bala Ep. 6 // Como dar Calls - Celinett // VALORANT',
    'Celinett · VALORANT Brasil',
    'Como passar uma call útil',
    'Comunicação',
    [[0, 'Calls']],
    'Observe um contato. Fale só o lugar, o que viu e sua próxima ação.',
  ],
  [
    'H4IcyUD_AcA',
    'Dicas de concentração com o Boostio | SHOT//CALLERS Ep. 1 | #VCTAmericas',
    'Boostio',
    'Concentração sob pressão',
    'Mental',
    [[0, 'Concentração']],
    'Prepare uma frase para a compra. Durante o contato, volte a uma única pista visual.',
  ],
  [
    'aK0r13fQvmQ',
    'Olhei o radar 28 VEZES em um round (e você deveria também)| AULAS DO MANITO | SAADHAK',
    'Saadhak',
    'Quando olhar o minimapa',
    'Decisão',
    [
      [136, 'Janela segura'],
      [255, 'Round comentado'],
    ],
    'Pause atrás da cobertura. Qual aliado consegue trocar sua eliminação se você sair agora?',
  ],
  [
    'ClZ6CDntavA',
    'RADIANTE ANALISANDO UM ASCENDENTE!!',
    'FRTTT',
    'Análise de um Ascendente',
    'Decisão',
    [[0, 'Revisão de round']],
    'Escolha um duelo ganho e um perdido. Identifique a primeira decisão que poderia repetir ou mudar.',
  ],
].map(([id, title, author, name, cat, times, task], i) => ({
  id,
  title,
  author,
  name,
  cat,
  times,
  task,
  i,
  external: i === 8,
}));

// A ordem de exibição é independente dos índices já salvos no dispositivo.
const collections = [
  {
    slug: 'ascendente',
    name: 'Projeto Ascendente',
    subtitle: 'VALORANT',
    items: ['GhLLZ5voWTc', 'vL55-Q6uF1s', '3t4ozI4m9Eo', '6mA1dQJVKgM', 'M3etPGgVIC4', 'MvRq_JKKQqU', 'H4IcyUD_AcA', 'aK0r13fQvmQ', 'ClZ6CDntavA'],
  },
  {
    slug: 'mao',
    name: 'Mão do mouse',
    subtitle: 'Mobilidade e fortalecimento',
    items: ['Hp3237YI1aQ', 'degYaAE0Ehs', 'FDooBV2Q-VM', '86zutdfALBM', 'EixQUZBLers', 'DWGOiXpZPJM'],
  },
].map((c) => ({ ...c, items: c.items.map(id => videos.find(v => v.id === id)) }));

const focuses = [
  {
    desc: 'Localize a cabeça antes de clicar, mesmo sob pressão.',
    cue: 'Vejo a cabeça.',
    measure: 'O primeiro clique veio depois de localizar a cabeça, sem uma correção desnecessária?',
    drill:
      'Alterne entre um bot já na mira e outro logo ao lado. Se a cabeça está alinhada, dispare sem esperar. Se está fora, veja o destino, ajuste uma vez e só então clique.',
    easy: 'Comece com dois bots próximos e imóveis. Faça um ajuste curto de cada vez.',
    variant:
      'Varie a distância entre os bots e o lado de onde abre. Mantenha o olhar no ponto de contato.',
    dm: 'Pegue o rifle e limpe uma quina por vez. Identifique a cabeça antes do primeiro clique. Se errar, use a cobertura para recuperar a precisão.',
    media: [7, 8, 12],
  },
  {
    desc: 'Termine o passo antes de soltar o primeiro disparo.',
    cue: 'Parou, atira.',
    measure: 'O primeiro disparo saiu sem erro de movimento?',
    drill:
      'Com um rifle, ande para o lado, solte a tecla, espere estabilizar e dispare uma bala. Alterne os lados e confira o gráfico de erro de disparo.',
    easy: 'Use só uma direção e um bot parado. Separe o fim do passo do clique.',
    variant: 'Alterne passos curtos e longos saindo de trás da parede, sem antecipar o disparo.',
    dm: 'Espreite um ângulo por vez. Confira a parada no primeiro disparo com o gráfico de erro de tiro, em segurança.',
    media: [10, 7, 9],
  },
  {
    desc: 'Escolha entre sair da linha de tiro e sustentar o spray.',
    cue: 'Tenho saída?',
    measure: 'Depois da primeira rajada, saí da linha ou sustentei o spray de propósito?',
    drill:
      'Com rifle, solte duas balas, dê um passo lateral e pare. Espere a precisão voltar antes de uma nova rajada. Use a borda da parede como abrigo.',
    easy: 'Treine apenas uma rajada curta seguida de um passo para a cobertura.',
    variant:
      'Alterne uma linha longa com fuga e uma distância curta sem saída. Decida antes da abertura se vai sair ou sustentar.',
    dm: 'Escolha antes do contato se há saída. Em troca média ou longa, intercale rajadas e passos. Em contato muito próximo, sustente se sair for mais perigoso.',
    media: [9, 10, 7],
  },
  {
    desc: 'Abra um ângulo de cada vez com uma rota para recuar.',
    cue: 'Uma linha.',
    measure: 'Ao me expor, isolei uma linha de tiro com cobertura disponível?',
    drill:
      'Atrás de uma quina, escolha um bot. Abra só o suficiente para enxergá-lo. Dê um disparo e volte. Confira quantos outros bots poderiam ter visto você.',
    easy: 'Escolha uma caixa e repita a saída pelo mesmo lado, isolando um bot.',
    variant:
      'Mude o lado e a distância da caixa. Compare quanto do corpo fica exposto para enxergar o alvo.',
    dm: 'Entre pela borda da cobertura. Limpe um ângulo por vez e recue se aparecer outro adversário. Observe a exposição antes do tiro.',
    media: [13, 6, 14],
  },
];
const stages = [
  ['hand', 'Mão e postura', 'Confira a pegada e solte a tensão.'],
  ['brain', 'Preparação mental', 'Escolha uma resposta para a pressão.'],
  ['target', 'Estande de tiro', 'Isole o gesto em cinco tentativas.'],
  ['move', 'Mata-mata', 'Observe o foco em cinco contatos.'],
  ['swords', 'Ranked', 'Leve uma só dica para o duelo.'],
  ['scan', 'Revisão de duelos', 'Revise três contatos, incluindo um ganho.'],
  ['refresh', 'Recuperação', 'Confira a mão e ajuste o próximo ciclo.'],
];
const agents = {
  Sage: [
    'Entre logo atrás de quem abre para conseguir a troca. Quando o espaço estiver limpo, use a parede para cortar uma linha que ameaça o plant. Avise antes de bloquear uma passagem.',
    'Defina para onde recuar. Se confirmar a entrada, use slow para atrasar o avanço e volte para uma linha que um aliado cobre. Cure só protegido.',
    'Em 4x2, segure o cruzado com seu aliado. Se um cair, o outro precisa ver o mesmo contato. Evite sair sozinho atrás de uma eliminação.',
    'Saia do ponto de plant para uma cobertura com visão da spike ou do avanço rival. Combine quem olha cada lado e use o slow na rota de retomada, sem prender o aliado.',
    'Em 1x2, confira spike, tempo e último som confirmado. Use a parede para separar duas linhas, procure um 1x1 e mude de posição se revelar onde está.',
  ],
  Iso: [
    'Combine a entrada com quem vai trocar. Avise antes de lançar a vulnerabilidade pela parede e saia junto, sem atingir seu aliado.',
    'Espere uma pista de avanço, combine a vulnerabilidade e abra em dupla. Se o parceiro recuar, feche o ângulo.',
    'Troque junto. Evite gastar a vantagem num duelo isolado sem apoio.',
    'Segure a linha do aliado e guarde a vulnerabilidade para o avanço confirmado da retomada.',
    'Separe os contatos usando cobertura. Considere a ultimate só se a posição de retorno e o tempo da spike permitirem.',
  ],
  Sova: [
    'Avise onde vai reconhecer. Lance a flecha protegido e siga seu aliado com a arma pronta para a troca.',
    'Use reconhecimento na entrada ao ouvir avanço. Diga o que revelou. Uma flecha destruída não confirma quantos passaram.',
    'Use informação para fechar uma rota sem dar um duelo gratuito. Fique em alcance de troca.',
    'Combine quem protege seu corpo antes de usar o drone. Se ninguém puder cobrir, priorize a arma e a linha da spike.',
    'Faça o reconhecimento de uma posição segura. Use a informação para separar um contato e reposicione depois de revelar sua origem.',
  ],
};
const scenarios = ['Ataque', 'Defesa', 'Vantagem numérica', 'Pós-plant', 'Clutch'];
const refs = [
  [
    'Riot Games',
    'Guia de VALORANT',
    'https://playvalorant.com/pt-br/news/announcements/beginners-guide/',
  ],
  [
    'Riot Games',
    'Movimento e precisão de tiro',
    'https://playvalorant.com/pt-br/news/game-updates/notas-da-atualizacao-3-0-do-valorant/',
  ],
  [
    'NRG · mada / ZOWIE',
    'Estande, mata-mata e revisão profissional',
    'https://www.youtube.com/watch?v=eLI0Csg58wE&t=229s',
  ],
  ['Chua et al.', 'Foco da atenção na aprendizagem motora', 'https://pubmed.ncbi.nlm.nih.gov/34843301/'],
  [
    'Rupprecht et al.',
    'Rotinas antes da execução no esporte',
    'https://doi.org/10.1080/1750984X.2021.1944271',
  ],
  [
    'Psychology of Sport and Exercise',
    'Intervenções sob pressão competitiva',
    'https://pubmed.ncbi.nlm.nih.gov/41951087/',
  ],
  [
    'CCOHS',
    'Escolha e uso do mouse',
    'https://www.ccohs.ca/oshanswers/ergonomics/office/mouse/mouse_selection.html',
  ],
  ['NHS', 'Dor nos dedos e sinais de alerta', 'https://www.nhs.uk/symptoms/hand-pain/finger-pain/'],
  [
    'NHS inform',
    'Movimentos de mão e dedos',
    'https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-wrist-hand-and-finger-problems',
  ],
  [
    'Cambridge University Hospitals',
    'Resistência com massa terapêutica',
    'https://www.cuh.nhs.uk/patient-information/hand-therapy-theraputty-finger-strengthening-exercises/',
  ],
];
