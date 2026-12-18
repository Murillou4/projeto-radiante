'use strict';
// O eixo do vão do A é x=61. A referência é o meio da soleira em cada lado da passagem.
module.exports=function wallAtDoor(map,P,id){
  const attack=id==='ascent-atk-parede';
  if(!attack&&id!=='ascent-def-parede')return null;
  const feet=[61,4,attack?-46:-59],angle=[attack?0:180,-23],conf={spin:0};
  const p=P.actor(map,feet,angle);
  const path=P.simulate(map,P.eye(p),angle,'parede',conf);
  if(path?.parts.length!==4)throw Error('Confira o vão e os blocos no A da Ascent');
  const target=path.end.toArray().map(v=>Math.round(v*1e5)/1e5);
  const from=attack?'Corredor do A':'Ponto A',to='Entrada do A';
  const goal=attack?'Bloqueie a visão de quem está no A para cruzar o corredor.':'Feche a entrada para atrasar o avanço pelo corredor do A.';
  const cues=[
    attack?'Fique de frente para a abertura com a caixa verde ao fundo.':'Fique de frente para a abertura que leva ao corredor.',
    'Mire no chão entre os dois cantos da entrada, a 3,77 m à frente. O centro da barreira fica no meio do vão.',
    'Mantenha a parede de um lado ao outro, sem girar. Clique uma vez. Confira se os dois blocos centrais fecham o vão.'
  ];
  return {feet,angle,conf,target,from,to,name:'Barreira · Entrada do A',goal,cues};
};
