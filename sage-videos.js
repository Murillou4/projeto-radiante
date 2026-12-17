'use strict';
// Curadoria manual em 17/12/2026. Datas de publicação do YouTube.
const sageClips = [
  {
    "id": "T5nmqXHM3Fc",
    "map": "Lotus",
    "type": "Parede",
    "label": "Paredes para surpreender",
    "task": "Escolha uma parede e encontre uma saída antes de subir. Do outro lado, tente enxergar seus pés.",
    "date": "2026-12-16",
    "author": "Default Sage",
    "title": "OUTPLAY YOUR OPPONENTS WITH THESE SAGE WALLS ON LOTUS! #valorant #val...",
    "duration": 308
  },
  {
    "id": "R9qLGj_fR44",
    "map": "Bind",
    "type": "Parede",
    "label": "Erro de posicionamento",
    "task": "Antes da explicação, tente identificar qual passagem ou linha de tiro pode continuar aberta. Teste a correção.",
    "date": "2026-12-15",
    "author": "Letebra",
    "title": "Este es EL PEOR MURO de Sage en VALORANT 💀 #valorant #sage #bind #valoranttips #muro",
    "duration": 74
  },
  {
    "id": "tFEGCpY-za8",
    "map": "Corrode",
    "type": "Parede",
    "label": "Pontos A e B",
    "task": "Compare o ângulo com a rota de retomada. Teste se a parede deixa o aliado passar pelo fundo.",
    "date": "2026-12-04",
    "author": "Sonions",
    "title": "sage walls on corrode a and b site",
    "duration": 64
  },
  {
    "id": "QbkuRvkDpW4",
    "map": "Summit",
    "type": "Parede",
    "label": "Elevação e surpresa",
    "task": "Confira exatamente onde a parede começa e o que você enxerga ao subir. Identifique uma saída segura.",
    "date": "2026-11-25",
    "author": "Default Sage",
    "title": "USEFUL SAGE WALL TO USE ON SUMMIT!",
    "duration": 43
  },
  {
    "id": "YzN4tJSBP_A",
    "map": "Abyss",
    "type": "Parede",
    "label": "Ângulos de elevação",
    "task": "Confira o apoio e por onde descer. Escolha uma parede que permita voltar à cobertura sem arriscar a queda.",
    "date": "2026-11-20",
    "author": "Default Sage",
    "title": "SAGE WALLS THAT I USE ON ABYSS UPDATED!",
    "duration": 498
  },
  {
    "id": "vwYrLrqrivc",
    "map": "Corrode",
    "type": "Parede",
    "label": "Parte baixa do meio",
    "task": "Reproduza a orientação e confira se todas as partes necessárias têm apoio. Veja o ângulo do adversário.",
    "date": "2026-11-20",
    "author": "VALORANT Lab",
    "title": "Godly SAGE WALL(Barrier Orb) for Mid Bottom on Corrode【 VALORANT 】",
    "duration": 74
  },
  {
    "id": "6w-hSsYzrY8",
    "map": "Corrode",
    "type": "Gelo",
    "label": "Ligação do A",
    "task": "Pause antes do arremesso para identificar o ponto exato da mira. Confira a área atingida na ligação.",
    "date": "2026-11-06",
    "author": "Valor Clips",
    "title": "Master this BROKEN Sage Slow Orb lineup for Corrode A Link! 🤯💀",
    "duration": 6
  },
  {
    "id": "N0Ubo8_f1pc",
    "map": "Corrode",
    "type": "Gelo",
    "label": "B principal",
    "task": "Escolha a referência de saída, lance parado e olhe a cobertura da entrada pelo outro lado.",
    "date": "2026-10-28",
    "author": "TKREUZgaming",
    "title": "VALORANT - CORRODE SAGE SLOW LINEUP B MAIN  #valorant #gaming #valorantclips #twitch",
    "duration": 22
  },
  {
    "id": "k2vilEtKXZ0",
    "map": "Bind",
    "type": "Gelo",
    "label": "A principal",
    "task": "Identifique o ponto de apoio e o detalhe de mira. Confira se a entrada inteira fica coberta.",
    "date": "2026-10-22",
    "author": "TKREUZgaming",
    "title": "VALORANT - BIND SAGE SLOW LINEUP A MAIN  #valorant #gaming #valorantclips #twitch",
    "duration": 22
  },
  {
    "id": "6tdQbWFi8ro",
    "map": "Bind",
    "type": "Gelo",
    "label": "Ataque ao A",
    "task": "Confira se o gelo atinge a defesa sem fechar a passagem do primeiro jogador do seu time.",
    "date": "2026-10-21",
    "author": "Lightios",
    "title": "Sage Slow Orb Site A - Attacking - Bind Guide (Valorant)",
    "duration": 18
  },
  {
    "id": "ryeDGrvYtJ0",
    "map": "Sunset",
    "type": "Parede",
    "label": "Partida de nAts",
    "task": "Escolha uma rodada e compare o momento em que a parede sobe com o avanço da dupla.",
    "date": "2026-10-20",
    "author": "Valorant DAILY",
    "title": "NATS' SUNSET SAGE WALLS ARE ACTUALLY ILLEGAL!",
    "duration": 2298
  },
  {
    "id": "f7xaAWfmZzg",
    "map": "Técnica",
    "type": "Salto",
    "label": "Crouch jump",
    "task": "Observe a sequência de salto e agachamento. Teste primeiro em uma caixa sem usar utilidade.",
    "date": "2026-10-17",
    "author": "stiks",
    "title": "Crouch jumps are overpowered #valorant",
    "duration": 47
  },
  {
    "id": "stGO6s68Nrg",
    "map": "Corrode",
    "type": "Parede",
    "label": "Leitura de round com Grim",
    "task": "Observe o momento do uso. Anote o que o time controla antes de expor uma posição elevada.",
    "date": "2026-10-16",
    "author": "GrimLIVE",
    "title": "corrode has new walls…",
    "duration": 1311
  },
  {
    "id": "yslXom-sqw0",
    "map": "Bind",
    "type": "Parede",
    "label": "Decisões em partida",
    "task": "Selecione um round. Compare a vantagem da elevação com o risco de ficar sem rota de fuga.",
    "date": "2026-10-14",
    "author": "GrimLIVE",
    "title": "bind has the best walls...",
    "duration": 1219
  },
  {
    "id": "ioX1VJqL6OQ",
    "map": "Sunset",
    "type": "Gelo",
    "label": "Entrada dividida no B",
    "task": "Confira se a orbe isola uma linha da defesa sem atrasar a segunda frente de ataque.",
    "date": "2026-10-07",
    "author": "Xive",
    "title": "Sunset Attack Sage B Split Slow Orb by PRX d4v41",
    "duration": 21
  },
  {
    "id": "Be_D9V0ZVfU",
    "map": "Summit",
    "type": "Gelo",
    "label": "Ataque ao A · ligação e caverna",
    "task": "Escolha um destino por vez. Compare a linha de saída e o eixo vertical dos dois lançamentos.",
    "date": "2026-10-04",
    "author": "Cr4yzE",
    "title": "Summit | ATK Sage A Execute Link and Cave Slow Orb Lineups",
    "duration": 46
  },
  {
    "id": "baz-CQrRNKw",
    "map": "Summit",
    "type": "Parede",
    "label": "Defesa do B",
    "task": "Observe qual segmento sustenta a elevação. Teste se a cobertura ainda funciona se ele quebrar.",
    "date": "2026-10-03",
    "author": "Default Sage",
    "title": "USEFUL SAGE WALL THAT I USE TO DEFEND SUMMIT B SITE",
    "duration": 54
  },
  {
    "id": "CzrAA3WHlzo",
    "map": "Summit",
    "type": "Gelo",
    "label": "Execução no A",
    "task": "Observe como o lançamento se encaixa na entrada da equipe e qual linha ele atrasa.",
    "date": "2026-09-27",
    "author": "Xive",
    "title": "Summit Sage A Execute Slow Orb by T1 Munchkin",
    "duration": 22
  },
  {
    "id": "5k1auMHgcpk",
    "map": "Lotus",
    "type": "Gelo",
    "label": "C principal",
    "task": "Confira onde a orbe cai e se sobra uma faixa livre para passar. Evite travar o avanço da sua dupla.",
    "date": "2026-09-22",
    "author": "TKREUZgaming",
    "title": "VALORANT - LOTUS SAGE SLOW LINEUP C MAIN  #valorant #gaming #twitch #funny #valorantlineups",
    "duration": 20
  },
  {
    "id": "HQDcovq1yXM",
    "map": "Abyss",
    "type": "Gelo",
    "label": "Entrada do A",
    "task": "Anote a quina dos pés e a referência vertical. Confira se a orbe fica na passagem ou escapa pela borda.",
    "date": "2026-09-17",
    "author": "TKREUZgaming",
    "title": "VALORANT - ABYSS SAGE SLOW LINEUP A SITE  #valorant #gaming #valorantclips #twitch #funny",
    "duration": 24
  },
  {
    "id": "omVyYrHjQDs",
    "map": "Haven",
    "type": "Parede",
    "label": "Paredes defensivas",
    "task": "Escolha uma entrada. Avise a intenção e veja se a barreira separa os contatos sem impedir sua rotação.",
    "date": "2026-08-31",
    "author": "Twigz",
    "title": "These are my favorite defensive sage walls I like to use on haven #valorant #valorantclips",
    "duration": 40
  },
  {
    "id": "vT3CGUhN20U",
    "map": "Haven",
    "type": "Gelo",
    "label": "Ataque ao A",
    "task": "O guia é compartilhado por vários agentes. Teste com a orbe da Sage e confirme o pouso antes de usar o pixel.",
    "date": "2026-08-28",
    "author": "Lightios",
    "title": "Viper, Brimstone, Sage, Vyse, Miks, Clove, Harbor - Haven Guide (Valorant)",
    "duration": 14
  },
  {
    "id": "dwbKnrhMt7I",
    "map": "Haven",
    "type": "Parede",
    "label": "Ângulo no A",
    "task": "Repita o alinhamento da barreira. Antes de subir, verifique quais linhas veem sua cabeça.",
    "date": "2026-08-26",
    "author": "Koli is Live",
    "title": "Sage wall lineup in haven A site........ #valorant #gaming #shortvideo",
    "duration": 26
  },
  {
    "id": "zCvbSKOKVg4",
    "map": "Summit",
    "type": "Parede",
    "label": "Guia de paredes do Grim",
    "task": "Selecione só uma parede do guia. Repita a colocação de frente e depois chegando pela lateral.",
    "date": "2026-08-26",
    "author": "GrimLIVE",
    "title": "How to Sage Wall on Summit",
    "duration": 691
  },
  {
    "id": "OWQwaUDu5SU",
    "map": "Sunset",
    "type": "Parede",
    "label": "Guia de paredes do Grim",
    "task": "Teste uma barreira com alguém do outro lado. Procure a primeira fresta e corrija o giro.",
    "date": "2026-07-11",
    "author": "GrimLIVE",
    "title": "How to Sage Wall on Sunset",
    "duration": 752
  },
  {
    "id": "LUz3YYsFWPc",
    "map": "Lotus",
    "type": "Parede",
    "label": "Guia após a reforma",
    "task": "Compare a quina de apoio com a versão atual. Se mudou, descarte a referência e teste outra.",
    "date": "2026-03-18",
    "author": "Sinfy",
    "title": "UPDATED Sage Wall Guide for NEW LOTUS: All New Walls After Rework",
    "duration": 375
  },
  {
    "id": "jE1klJnre04",
    "map": "Técnica",
    "type": "Salto",
    "label": "Elevação com parede",
    "task": "Observe os pés em relação à borda e o momento da ativação. Confira no patch atual se a posição ainda aceita a barreira.",
    "date": "2025-02-28",
    "author": "Tips For Gamers",
    "title": "How to Sage Wall Jump Boost in Valorant!",
    "duration": 143
  },
  {
    "id": "iTxG6FmAtx4",
    "map": "Técnica",
    "type": "Salto",
    "label": "Salto e parede com teclas na tela",
    "task": "Use a sequência de comandos como referência. Trata-se de um vídeo antigo. Verifique a execução em uma personalizada.",
    "date": "2023-01-12",
    "author": "Colas Quick Classes",
    "title": "How to Long Wall and Jump Wall as Sage (Grim walls with keyboard inputs)",
    "duration": 89
  }
];
if(typeof module!=='undefined')module.exports=sageClips;
