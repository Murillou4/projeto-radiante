'use strict';


  const lessons=[
    {id:'6tdQbWFi8ro',name:'Bind · Gelo na torre do A',map:'bind',site:'A',kind:'gelo',t:8,
      spot:'na entrada da torre',hint:'Ajuste a mira pelo telhado menor.',
      parts:['Mid','MidPathA','A','Lantern','BathHouse','DefPathA','TPArrivalRooms','Signage'],
      bounds:[67,-17,129,43],eye:[75.26,4.22,-11.28],angle:[134.25,52.21],reset:[151,26],target:[121.6,4,33.3],
      cues:['No meio, encoste nos sacos junto à tina e à parede azul. A prática começa nesse apoio.','Olhe acima do varal, pouco à direita do pico do telhado menor. Compare com o trecho de 8 a 10 s.','Lance parado. Acompanhe a queda na entrada da torre do A.']},
    {id:'tFEGCpY-za8',name:'Corrode · Parede na janela do A',map:'corrode',site:'A',kind:'parede',t:0,
      parts:['ASite','ASiteExterior','Ground','Crystals','AtkPathA','DefPathA','ALink','Mid_Castle'],
      bounds:[29,-36,56,7],eye:[43.44,7.6,-21.4],angle:[0,-76],reset:[-12,-43],
      cues:['No A, fique junto à face da caixa que dá para a janela redonda. Comece perto da borda direita.','Aponte para a base da caixa. Deixe a barreira paralela à face, com o apoio sob os pés.','Erga a parede. A câmera vira para a janela abaixo do ventilador, como no trecho de 2 a 7 s.']},
    {id:'ioX1VJqL6OQ',name:'Sunset · Gelo no fundo do B',map:'sunset',site:'B',kind:'gelo',t:4,
      spot:'junto ao vaso do B',hint:'Confira a quina da antena à direita do letreiro.',bank:true,
      parts:['AtkPathB','AtkPathB_Interior','AtkSpawn','BSite','ConnectorToB','DefPathB','Mid'],
      bounds:[-49,-66,29,3],eye:[-33.6,5.6,-6.32],angle:[48.19,38.9],reset:[38,14],target:[7.1,2,-40.5],
      cues:['No ataque, fique entre o coletor azul e a porta ao lado das escadas.','Olhe para a antena à direita do letreiro do cinema. Use o canto superior da estrutura como no vídeo de 4 a 7 s.','Lance parado. Após tocar a torre, a orbe deve cair entre o pilar e o vaso do B.']},
    {id:'CzrAA3WHlzo',name:'Summit · Gelo na passagem do A',map:'summit',site:'A',kind:'gelo',t:5,
      spot:'atrás das caixas do A',hint:'Use a primeira divisão do muro à direita do arco.',
      parts:['AtkPathA','ASite','AtkSpawn','DefPathA','ALink'],
      bounds:[18,73,98,118],eye:[31.4,3.6,91.3],angle:[91.8,61.4],reset:[80,37],target:[84.4,1,93],
      cues:['No pátio de ataque, fique à direita da coluna central, perto das pedras.','Olhe acima do arco do A. Alinhe a mira com a primeira divisão do muro à direita do pico, como no trecho de 5 a 8 s.','Lance parado. Confira se a orbe cobre a passagem atrás das caixas empilhadas.']}
  ];
module.exports=lessons;
