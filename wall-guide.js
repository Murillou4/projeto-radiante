'use strict';
// A referência vem da execução gravada. A prévia do jogador continua independente.
function makeWallGuide(map,l,root){
  const P=Physics,V=map.T.Vector3,s=P.skills.parede;
  const actor=P.actor(map,l.feet,l.angle);actor.duck=l.duck||0;
  const origin=P.eye(actor,l.eyeHeight||P.player.eye);
  const ref=P.simulate(map,origin,l.angle,'parede',l.conf);
  if(!ref)return null;
  const panel=root.querySelector('#px-plan'),canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d');
  const step=panel.querySelector('strong'),action=panel.querySelector('p');
  const yaw=l.angle[0]*P.rad,co=Math.cos(yaw),si=Math.sin(yaw);
  const distance=Math.hypot(l.feet[0]-ref.end.x,l.feet[2]-ref.end.z);
  const meters=distance.toFixed(2).replace('.',',')+' m';
  const base=new V(...l.feet);
  const spin=angle=>((angle+90)%180+180)%180-90;
  const angleError=(look)=>P.direction(map.T,...l.angle).angleTo(P.direction(map.T,...look))/P.rad;
  function instruction(player,conf,preview){
    const turn=spin((l.conf.spin||0)-(conf.spin||0));
    if(player.feet.distanceTo(base)>P.limits.position)return ['Volte ao apoio','Pressione V para voltar ao ponto de partida.'];
    if(Math.abs(turn)>P.limits.angle){
      const key=turn>0?'E':'Q';
      return ['Gire a parede',Math.abs(turn)>84?'Aperte C uma vez para girar 90°.':'Segure '+key+' para girar mais '+Math.round(Math.abs(turn))+'°.'];
    }
    const aim=angleError(player.look);
    if(!preview||aim>=P.limits.wallAim||preview.end.distanceTo(ref.end)>=P.limits.wallImpact){
      const dx=((l.angle[0]-player.look[0]+540)%360)-180,dy=l.angle[1]-player.look[1];
      const hints=[];
      if(Math.abs(dy)>.65)hints.push(dy>0?'cima':'baixo');
      if(Math.abs(dx)>.65)hints.push(dx>0?'a direita':'a esquerda');
      const move=hints.length?'Mova a mira para '+hints.join(' e para ')+'.':'Mire no centro do círculo verde.';
      return ['Mire no chão',move+' O alvo fica a '+meters+' do apoio. '+(l.conf.spin%180?'Mantenha esse giro.':'Não gire a parede.')];
    }
    return ['Parede alinhada','Clique com o botão esquerdo ou aperte F para erguer.',true];
  }
  // Vista no plano XZ. O sentido para a frente da execução gravada fica no topo.
  function plan(player,path,aligned){
    function project(v){
      const x=v.x-ref.end.x,z=v.z-ref.end.z;
      return [x*co+z*si,z*co-x*si];
    }
    const visible=[player.feet,ref.end,...ref.parts,...(path&&!aligned?path.parts:[])].map(project);
    const far=Math.min(...visible.map(p=>p[1])),near=Math.max(...visible.map(p=>p[1]));
    const wide=Math.max(...visible.map(p=>Math.abs(p[0])));
    const scale=Math.min(17,116/(near-far+2.9),111/(wide+1.46)),center=73-(near+far)*scale*.5;
    function point(v){const [x,z]=project(v);return [120+x*scale,center+z*scale]}
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,240,158);
    ctx.lineWidth=1;ctx.strokeStyle='#a3d9f312';ctx.beginPath();
    for(let i=-10;i<=10;i++){
      ctx.moveTo(120+i*scale,0);ctx.lineTo(120+i*scale,158);
      ctx.moveTo(0,center+i*scale);ctx.lineTo(240,center+i*scale);
    }
    ctx.stroke();
    const barrier=(route,ghost)=>{
      ctx.lineWidth=ghost?1.75:1.5;ctx.strokeStyle=ghost?'#ffd08b':'#86ffbd';ctx.fillStyle=ghost?'#ffc27318':'#53e59c50';
      for(const p of route.parts){
        ctx.save();ctx.translate(...point(p));ctx.rotate(route.a-yaw);
        if(ghost)ctx.setLineDash([5,3]);
        const w=s.width*scale-1.5,d=s.depth*scale;
        ctx.fillRect(-w/2,-d/2,w,d);ctx.strokeRect(-w/2,-d/2,w,d);
        ctx.restore();
      }
    };
    barrier(ref,false);if(path&&!aligned)barrier(path,true);
    const dot=(pos,r,color)=>{
      ctx.beginPath();ctx.arc(...point(pos),r,0,2*Math.PI);
      ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#102624';ctx.stroke();
    };
    dot(ref.end,4.5,'#99ffba');
    if(path&&!aligned)dot(path.end,3.7,'#ffc276');
    const [x,y]=point(player.feet);
    ctx.save();ctx.translate(x,y);ctx.rotate(player.look[0]*P.rad-yaw);
    ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();
    ctx.fillStyle='white';ctx.fill();ctx.strokeStyle='#0a151b';ctx.stroke();ctx.restore();
    ctx.font='600 11px Inter, sans-serif';ctx.fillStyle='#ffffff';ctx.textAlign='center';
    ctx.fillText('Você',P.clamp(x,18,222),P.clamp(y+20,15,154));
  }
  // Para paredes próximas aos pés, afasta a câmera até encontrar uma visão desobstruída.
  const focus=ref.end.clone().add(new V(0,s.height*.43,0));
  let cameraPos=origin.clone(),best=-1;
  const forward=ref.a/P.rad;
  for(const turn of [180,153,207,0,27,-27])for(const pitch of [23,43,62]){
    const dir=P.direction(map.T,forward+turn,pitch);
    const d=(map.cast(focus,dir,8,.035)?.distance??8)-.32;
    if(d<2.5)continue;
    const pos=focus.clone().addScaledVector(dir,d);
    let score=d-Math.abs(pitch-23)*.035+(turn===180?1:0);
    for(const b of ref.parts){
      const towards=b.clone().addScaledVector(new V(0,1,0),1.2).sub(pos);
      if(!map.cast(pos,towards.clone().normalize(),towards.length(),.01))score+=1;
    }
    if(score>best){best=score;cameraPos=pos}
  }
  function update(player,conf,preview,model,equipped){
    const info=model?['Parede pronta','Confira a posição dos blocos. Aperte H para voltar à sua mira.',true]:instruction(player,conf,preview);
    if(!model&&info[2]&&!equipped)info[1]='Mantenha a mira enquanto a habilidade é equipada.';
    if(step.textContent!==info[0])step.textContent=info[0];
    if(action.textContent!==info[1])action.textContent=info[1];
    panel.classList.toggle('aligned',!!info[2]);
    plan(model?actor:player,preview,info[2]);
    return !!info[2];
  }
  return {ref,update,view(camera){camera.position.copy(cameraPos);camera.lookAt(focus)}};
}
