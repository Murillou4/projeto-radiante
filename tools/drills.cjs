'use strict';
// Exercícios derivados exclusivamente dos mapas do autor. Nenhum ângulo vem do cliente.
const fs=require('node:fs'),path=require('node:path'),P=require('../physics.js'),kit=require('../mapkit.js');
const root=process.argv[2]||path.join(require('node:os').homedir(),'Downloads','maps');
const legacy=require('./legacy.cjs'),rows=[];
const round=v=>Math.round(v*1e5)/1e5,xyz=p=>p.toArray().map(round);
async function generate(map,extra){
  const meta=JSON.parse(fs.readFileSync(path.join(root,map,'manifest.json')));
  const m=await kit.load(map),V=m.T.Vector3;
  const world=([a,b,c])=>new V(meta.origin_z-c,b-meta.origin_y,a-meta.origin_x);
  const region=extra||meta.site_letter;
  const {boxes}=JSON.parse(fs.readFileSync(path.join(root,map,'collision.json')));
  const {points}=JSON.parse(fs.readFileSync(path.join(root,map,'spawn_exclude.json')));
  function allowed(p){
    const x=p.z+meta.origin_x,y=p.y+meta.origin_y,z=meta.origin_z-p.x;
    return boxes.some(b=>b[0]<=x+.1&&b[2]<=z+.1&&b[3]>=x-.1&&b[5]>=z-.1&&Math.abs(b[4]-y)<.42)
      &&!points.some(v=>Math.abs(v[0]-x)<.25&&Math.abs(v[2]-z)<.25&&Math.abs(v[1]-y)<.35);
  }
  const anchors=extra?require('./anchors.cjs')(m,meta,extra,allowed):null;
  const site=anchors?.site||world(meta.site);
  // Centros das maiores faces horizontais jogáveis em AtkPathA e AtkPathB.
  const start=extra?anchors.start:meta.start?world(meta.start):new V(...(map==='ascent'?[47.7,4,-26.5]:[58,1,-65]));
  const choke=!extra&&meta.choke?world(meta.choke):start.clone().lerp(site,.57);
  const entry=(!extra&&meta.start_name)||'Acesso '+region;
  const spots=(origin,max=7)=>{
    const list=[];
    for(let j=0;j<200&&list.length<max;j++){
      const d=.56*Math.sqrt(j),a=j*2.4;
      const v=origin.clone().add(new V(d*Math.cos(a),1.25,d*Math.sin(a)));
      const f=m.floor(v,3.4);
      if(!f||f.normal.y<.96||!allowed(f.point))continue;
      const p=f.point;p.y+=.002;
      if(m.resolve(p,1.8,.32,true))continue;
      if(list.some(q=>p.distanceTo(q)<1.1))continue;
      const test=P.actor(m,xyz(p),[0,0]);
      for(let i=0;i<5;i++)P.walk(m,test,new Set());
      if(test.ground&&test.feet.distanceTo(p)<.025)list.push(test.feet);
    }
    if(!list.length)throw Error('Sem apoio '+map+' '+xyz(origin));
    return list;
  };
  const old=legacy.find(l=>l.map===map);
  if(!extra&&old){
    const feet=spots(new V(...old.eye).sub(new V(0,1.6,0)),4);
    let best;
    for(const f of feet)for(const yaw of [0,-.3,.3,-.7,.7,-1,1])for(const pitch of [0,-.3,.3,-.8,.8,-1.5,1.5]){
      const angle=[old.angle[0]+yaw,old.angle[1]+pitch],path=P.simulate(m,f.clone().add(new V(0,1.6,0)),angle,old.kind);
      if(!path?.hit||!!old.bank!==!!path.banks.length)continue;
      const loss=(old.target?new V(...old.target).distanceTo(path.end):0)+Math.hypot(yaw,pitch)*.2+f.distanceTo(feet[0]);
      if(!best||loss<best.loss)best={loss,f,angle,path};
    }
    if(!best)throw Error(map);
    console.log('vídeo',map,best.loss,xyz(best.f),xyz(best.path.end));
    rows.push({id:old.id,map,site:old.site,kind:old.kind,side:map==='corrode'?'Defesa':'Ataque',angle:best.angle,feet:xyz(best.f),target:old.target||xyz(best.path.end),conf:{},
      name:old.name.split(' · ')[1],video:old.t,from:['Meio','Caixa do A','Entrada do B','Pátio do A'][legacy.indexOf(old)],to:old.spot||'Janela do A',cues:old.cues});
  }
  const attack=spots(start),defend=spots(site),gate=spots(choke);
  for(const side of ['Ataque','Defesa']){
    const atk=side==='Ataque',goal=atk?site:choke,source=atk?attack:defend;
    const from=atk?entry:'Ponto '+region;
    const best={};
    function offer(kind,f,angle,conf,lossFn){
      const path=P.simulate(m,f.clone().add(new V(0,1.6,0)),angle,kind,conf);
      if(!path?.hit||path.banks.length<(conf.banks||0))return;
      if(kind!=='parede'&&Math.hypot(path.end.x-f.x,path.end.z-f.z)<5)return;
      const loss=lossFn(path)+(atk&&gate.includes(f)?6:0);
      if(Number.isFinite(loss)&&(!best[kind]||best[kind].loss>loss))best[kind]={loss,f,angle,conf,path};
    }
    const solve=f=>{
      const v=goal.clone().sub(f),yaw=Math.atan2(v.x,-v.z)/P.rad;
      for(const delta of [0,-8,8,-16,16,-30,30]){
        const a=round(yaw+delta);
        for(const pitch of [-4,0,5,10,16,24,32,42,55,64,70,75,80]){
          const angle=[a,pitch],dist=p=>p.end.distanceTo(goal);
          for(const level of [0,1,2,3]){
            if(level>=2&&pitch>32||level===0&&pitch>75)continue;
            const conf={level,banks:0};
            offer('spot',f,angle,conf,p=>dist(p)+Math.abs(p.end.y-goal.y-4)*1.5+(Math.abs(p.normal.y)>.6?6:0));
            offer('choque',f,angle,conf,p=>dist(p)+Math.abs(p.end.y-goal.y)*2+(p.normal.y<.6?4:0));
            if(Math.abs(delta)>=16&&pitch<=16)offer('choque',f,angle,{level,banks:1},p=>dist(p)+Math.abs(p.end.y-goal.y)*2+(p.normal.y<.6?4:0)-1);
          }
          offer('gelo',f,angle,{},p=>dist(p)+2*Math.abs(p.end.y-goal.y));
        }
        offer('corte',f,[a,0],{},p=>p.end.distanceTo(atk?site:start));
        for(const slow of [true,false])offer('escudo',f,[a,0],{slow},p=>p.end.distanceTo(goal));
      }
    };
    source.forEach(solve);
    if(atk&&['gelo','choque','spot'].some(k=>!best[k]||best[k].loss>14))gate.forEach(solve);
    for(const f of gate){
      const v=(atk?site:start).clone().sub(f),yaw=Math.atan2(v.x,-v.z)/P.rad;
      for(const delta of [0,-20,20,-45,45])for(const spin of [0,90])for(const pitch of [-20,-32,-50,-70])
        offer('parede',f,[round(yaw+delta),pitch],{spin},p=>p.end.distanceTo(choke)+(4-p.parts.length)*4+Math.abs(delta)*.02);
    }
    const added=[];
    for(const [kind,{f,angle,conf,path}] of Object.entries(best)){
      const dist=f.distanceTo(path.end);
      if(kind!=='parede'&&dist<5)continue;
      const labels={spot:'Reconhecimento',choque:'Choque',gelo:'Lentidão',parede:'Barreira',corte:'Debilitação',escudo:'Cobertura móvel'};
      const to=kind==='parede'?'Passagem '+region:path.end.distanceTo(site)<9?'Ponto '+region:path.end.distanceTo(choke)<9?'Entrada '+region:path.end.distanceTo(start)<9?entry:'Rota '+region;
      const id=[map,atk?'atk':'def',kind].join('-')+(extra?'-'+region:'');
      const door=require('./walls.cjs')(m,P,id);
      rows.push({id,map,site:region,kind,side,angle,feet:xyz(f),target:xyz(path.end),conf,
        name:labels[kind]+' · '+to,from:kind==='parede'||gate.includes(f)?'Acesso '+region:from,to,...door});
      added.push(kind+':'+Math.round(dist));
    }
    console.log(map,region,side,added.join(' '));
  }
}
(async()=>{
  for(const f of fs.readdirSync('assets/worlds').filter(x=>x.endsWith('.js'))){
    const map=f.split('.')[0];
    const meta=JSON.parse(fs.readFileSync(path.join(root,map,'manifest.json')));
    await generate(map);
    for(const site of ['A','B','C']){
      if(site===meta.site_letter||!meta.levels.some(l=>new RegExp('_'+site+'(Site)?$','i').test(l)))continue;
      await generate(map,site);
    }
  }
  if(rows.length!==340)throw Error('Catálogo incompleto. Revise as rotas e apoios antes de substituir as lições.');
  fs.writeFileSync('lineups.js',"'use strict';\n// Gerado por tools/drills.cjs\nconst Lineups={lessons:[\n"+rows.map(r=>JSON.stringify(r)).join(',\n')+"\n]};\nif(typeof module!=='undefined')module.exports=Lineups;\n");
})().catch(e=>{console.error(e.message,e.stack.slice(-350));process.exitCode=1});
