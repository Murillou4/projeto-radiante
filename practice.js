'use strict';
// Espaço de treino em metros. X para direita, Z para frente, Y para cima.
// Ajustes próprios para praticar coordenação. Não são constantes do jogo.
const Practice = (() => {
  const dt = 1 / 120, rad = Math.PI / 180;
  const {sin, cos, abs, hypot, atan2, PI} = Math;
  const clamp = (x,a,b) => Math.max(a, Math.min(b,x));
  const num = x => Math.abs(x).toFixed(2).replace('.', ',');
  const rect = (x,z,w,d,h,a=0,type='box') => ({x,z,w,d,h,a,type});
  const local = (b,x,z) => [(x-b.x)*cos(b.a)+(z-b.z)*sin(b.a), (z-b.z)*cos(b.a)-(x-b.x)*sin(b.a)];
  function inside(b,x,z,r=0) {
    const [u,v] = local(b,x,z);
    return abs(u) < b.w/2+r && abs(v) < b.d/2+r;
  }
  function defaults(mode,level=0) {
    const l = level;
    if(mode==='gelo') return {range:[8,11,9][l],side:[1.5,-2.5,1][l],height:[0,1.55,0][l],bank:l===2,bounceX:4.4};
    if(mode==='parede') return {range:[4,5.5,4.5][l],side:[0,-1.4,1.3][l],angle:[0,90,30][l],corner:[0,1.5,-2][l]};
    return {range:[3.5,4,4.5][l],side:[0,0.6,-0.9][l],height:[1,1.07,1.13][l],width:[3,2.5,2][l]};
  }
  function create(mode,level=0,config=defaults(mode,level),area=null) {
    const jump = mode==='salto'|| mode==='caixa';
    const {range:z,side:x,height:h,width:w,bank,angle}=config;
    const arena=[rect(-9.2,6,.4,24,3,0,'edge'),rect(9.2,6,.4,24,3,0,'edge'),rect(0,-5.2,18,.4,3,0,'edge'),rect(0,17.2,18,.4,3,0,'edge')];
    for(const k of [-1,1])arena.push(rect(k*6.9,13,3.6,4,6,0,'tower'));
    let target,crate;
    if(jump){
      crate=rect(x,z+1.25,w,2.5,h,0,'crate');
      arena.push(crate);
      target={x,z:z+1.12,y:h,a:0};
    }else if(mode==='gelo'){
      target={x,z,y:0,a:0};
      if(h>0)arena.push(rect(x*.5,z*.5,3.4,.58,h,0,'screen'));
      if(bank){
        const side=config.bounceX??4.4;
        arena.push(rect(side+Math.sign(side)*.25,5.3,.5,9.5,5,0,'reflect'));
      }
    }else{
      const a=angle*rad;
      target={x,z,y:0,a};
      for(const k of [-1,1])arena.push(rect(x+k*3.17*cos(a),z+k*3.17*sin(a),2.4,.76,2.75,a,'pillar'));
      if(config.corner){
        const u=Math.sign(config.corner)*2.32,v=.38+abs(config.corner)/2;
        arena.push(rect(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),.7,abs(config.corner),2.75,a,'pillar'));
      }
    }
    if(area&&!jump){
      for(let i=arena.length-1;i>=0;i--)if(['screen','pillar'].includes(arena[i].type))arena.splice(i,1);
      arena.push(...area.parts);
    }
    const obj={
      mode,level,config,arena,target,crate,jump,
      p:{x:0,z:0,y:0,vx:0,vz:0,vy:0,yaw:0,pitch:jump?-.16:mode==='parede'?-.28:-.035,ground:true,tuck:0,low:false},
      launch:null,airTime:0,ctrlTime:null,boxReached:false,projectile:null,impact:null,wall:null,slowUntil:0,
      spin:0,result:null,clock:0,
    };
    return obj;
  }
  function eye(s) {
    const p=s.p;
    return p.y+1.58-(p.ground&&p.low?.49:0);
  }
  function aim(s,dx,dy) {
    s.p.yaw+=dx;
    s.p.pitch=clamp(s.p.pitch+dy,-1.54,1.43);
  }
  function finish(s,ok,headline,detail) {
    if(!s.result)s.result={ok,headline,detail,at:s.clock};
  }
  function jump(s) {
    const p=s.p;
    if(!p.ground||s.projectile)return;
    p.vy=5.55;p.ground=false;s.airTime=0;s.ctrlTime=null;
    s.launch={x:p.x,z:p.z,y:p.y};
  }
  function floorAt(s,x,z,r){
    let h=0;
    for(const b of s.arena)if(inside(b,x,z,r))h=Math.max(h,b.h);
    if(s.wall)for(const b of s.wall.parts)if(inside(b,x,z,r))h=Math.max(h,b.h);
    return h;
  }
  function walk(s,keys) {
    const p=s.p;
    const crouch=!!keys.low;
    p.low=crouch;
    if(!p.ground&&s.launch){
      s.airTime+=dt;
      if(crouch&&s.ctrlTime===null)s.ctrlTime=s.airTime;
    }
    const tuck=(!p.ground&&crouch)?.325:0;
    const slide=Number(!!keys.right)-Number(!!keys.left),front=Number(!!keys.up)-Number(!!keys.down);
    const slow=s.impact&&s.clock<s.slowUntil&&hypot(s.impact.x-p.x,s.impact.z-p.z)<1.45;
    const speed=(slow?1.65:p.ground&&crouch?2.1:4.8)/Math.max(1,hypot(slide,front));
    const vx=(front*sin(p.yaw)+slide*cos(p.yaw))*speed,vz=(front*cos(p.yaw)-slide*sin(p.yaw))*speed;
    const gain=p.ground?32:15;
    p.vx+=clamp(vx-p.vx,-gain*dt,gain*dt);
    p.vz+=clamp(vz-p.vz,-gain*dt,gain*dt);
    const tryX=p.x+p.vx*dt, tryZ=p.z+p.vz*dt;
    const feet=p.y+tuck;
    if(floorAt(s,tryX,p.z,.19)<=feet+.002)p.x=tryX;
    else p.vx=0;
    if(floorAt(s,p.x,tryZ,.19)<=feet+.002)p.z=tryZ;
    const support=floorAt(s,p.x,p.z,.184);
    if(p.ground&&support<p.y-.005){p.ground=false;s.launch=null}
    if(!p.ground){
      p.vy-=17.6*dt;
      p.y+=p.vy*dt;
      if(p.y+tuck<=support && (p.vy<=0||support>p.y+.01)){
        p.y=support;p.ground=true;p.vy=0;
        if(s.jump && s.launch && !s.boxReached && !s.result){
          const box=s.crate;
          const ms=s.ctrlTime===null?'Sem agachar':'Agachou após '+Math.round(s.ctrlTime*1000)+' ms';
          if(abs(support-box.h)<.001&&inside(box,p.x,p.z,.19)){
            s.boxReached=true;s.jumpInfo=ms;s.hint='';
            if(s.mode==='salto')finish(s,true,'Pouso na caixa',ms+'. Solte o agachamento e repita sem a guia.');
          }else{
            const offset=box.z-box.d/2-s.launch.z;
            const why=abs(p.x-box.x)>box.w/2+.2?'Corrija a direção antes de saltar.':s.ctrlTime===null?'Segure Ctrl durante a subida.':offset>2.25?'Salte mais perto da caixa.':'Segure W e mantenha Ctrl até passar da borda.';
            finish(s,false,'Faltou altura ou alcance',ms+'. '+why);
          }
        }
        s.launch=null;
      }
    }
    if(s.boxReached&&!s.wall&&s.mode==='caixa'&&p.ground&&p.y<.1)finish(s,false,'Você desceu da caixa','Solte W logo ao chegar ao topo.');
  }
  function shot(s) {
    const p=s.p,c=cos(p.pitch);
    return {x:p.x,y:eye(s),z:p.z,vx:13*c*sin(p.yaw),vy:13*sin(p.pitch),vz:13*c*cos(p.yaw),bounces:0,bank:false,t:0};
  }
  // Mesmo integrador na prévia e na tentativa. As faces verticais desviam a orbe.
  function advance(q,arena){
    const old={x:q.x,z:q.z},r=.085;
    q.vy-=15*dt;q.t+=dt;q.y+=q.vy*dt;
    q.x+=q.vx*dt;q.z+=q.vz*dt;
    if(q.y<=r){q.y=0;return true}
    for(const b of arena){
      if(q.y>b.h+r||!inside(b,q.x,q.z,r))continue;
      if(q.y-q.vy*dt>=b.h+r-.0001&&q.vy<0){q.y=b.h;return true}
      const [u]=local(b,old.x,old.z);
      const normal=abs(u)>=b.w/2+r-.00001?b.a:b.a+PI/2;
      const projection=q.vx*cos(normal)+q.vz*sin(normal);
      q.vx-=1.8*projection*cos(normal);q.vz-=1.8*projection*sin(normal);
      q.x=old.x;q.z=old.z;q.bounces++;if(b.type==='reflect')q.bank=true;
      if(q.bounces>6)return true;
    }
    return q.t>4;
  }
  function predict(s){
    const q=shot(s),points=[];
    for(let i=0;i<500;i++){
      const end=advance(q,s.arena);
      if(i%6===0||end)points.push({x:q.x,y:q.y,z:q.z});
      if(end)break;
    }
    return {q,points};
  }
  function gradeIce(s,q){
    s.impact=q;s.slowUntil=s.clock+5;s.projectile=null;
    const dx=q.x-s.target.x,dz=q.z-s.target.z,dist=hypot(dx,dz,q.y);
    const bankOK=!s.config.bank||q.bank;
    const ok=dist<=[.9,.72,.65][s.level]&&bankOK;
    const correction=!bankOK?'Use a placa laranja para o quique.':q.y>.1?'A orbe parou em cima do obstáculo. Aumente o arco.':abs(dx)>abs(dz)?(dx>0?'Corrija para a esquerda.':'Corrija para a direita.'):(dz>0?'O lançamento passou do alvo.':'Faltou alcance até o alvo.');
    finish(s,ok,ok?'Gelo no alvo':'Ajuste o pixel',num(dist)+' m do centro · '+q.bounces+' quique(s). '+(ok?'Repita sem a parábola.':correction));
  }
  function previewWall(s){
    const p=s.p, high=s.mode==='caixa',base=high?s.crate.h:0;
    const distance=(eye(s)-base)/Math.tan(-p.pitch);
    const inRange=p.pitch<-.01&&distance>0&&distance<=8;
    const len=inRange?distance:8;
    const x=p.x+sin(p.yaw)*len,z=p.z+cos(p.yaw)*len;
    const a=-p.yaw+s.spin;
    const parts=[];
    for(const n of [-1.5,-.5,.5,1.5]){
      const bx=x+n*cos(a),bz=z+n*sin(a);
      if(high&&!inside(s.crate,bx,bz))continue;
      if(!high&&(abs(bx)>9||bz>17||bz< -5||s.arena.some(b=>inside(b,bx,bz))))continue;
      parts.push({...rect(bx,bz,.996,.82,base+1.55,a,'panel'),base});
    }
    const supported=parts.length>=2&&(!high||inside(s.crate,x,z));
    const lift=parts.some(b=>inside(b,p.x,p.z,.12));
    return {x,z,base,a,parts,lift,valid:inRange&&supported,inRange};
  }
  function cast(s){
    if(s.result||s.wall||s.projectile||s.mode==='salto')return;
    if(s.mode==='gelo'){s.projectile=shot(s);return}
    const w=previewWall(s);
    if(s.mode==='caixa'&&!s.boxReached){s.hint='Primeiro pouse na caixa usando Espaço e Ctrl.';return}
    if(!w.valid){s.hint=w.inRange?'Falta apoio. Mire no centro da superfície.':'Abaixe a mira até enxergar a prévia.';return}
    s.hint='';
    s.wall={...w,progress:0,parts:w.parts.map(b=>({...b,h:w.base}))};
  }
  function grow(s){
    const w=s.wall,p=s.p;
    if(!w||w.progress>=1)return;
    const old=w.base+1.55*w.progress;
    w.progress= Math.min(1,w.progress+dt/.48);
    const y=w.base+1.55*w.progress;
    for(const b of w.parts)b.h=y;
    if(w.parts.some(b=>inside(b,p.x,p.z,.19))&&p.y<=y&&p.y>=old-.03){
      p.y=y;p.ground=true;p.vy=0;s.launch=null;
    }
    if(w.progress<1)return;
    if(s.mode==='caixa'){
      const ok=p.y>=y-.01&&w.parts.some(b=>inside(b,p.x,p.z,.19));
      finish(s,ok,ok?'Elevação concluída':'A parede subiu sem você',ok?s.jumpInfo+'. Você ficou sobre a barreira.':'Olhe mais para baixo. A base deve passar sob seus pés.');
    }else{
      const dist=hypot(w.x-s.target.x,w.z-s.target.z);
      const angle=Math.acos(clamp(abs(cos(w.a-s.target.a)),0,1))/rad;
      const ok=dist<=[.54,.38,.30][s.level]&&angle<=[12,8,5][s.level]&&w.parts.length===4;
      finish(s,ok,ok?'Passagem fechada':'Ajuste a barreira',num(dist)+' m do centro · giro com '+Math.round(angle)+'° de erro. '+(ok?'Repita sem a prévia.':angle>5?'Gire a parede até acompanhar a faixa.':w.parts.length<4?'Um bloco ficou sem apoio.':'Centralize na faixa do chão.'));
    }
  }
  function tick(s,keys={}){
    s.clock+=dt;
    grow(s);walk(s,keys);
    if(s.projectile&&advance(s.projectile,s.arena))gradeIce(s,s.projectile);
  }
  return {dt,rad,clamp,num,defaults,create,aim,eye,jump,tick,predict,previewWall,cast,inside};
})();
if(typeof module!=='undefined')module.exports=Practice;
