'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('./physics.js'),M=require('./mapkit.js'),T=require('./assets/three.js'),B=require('./assets/bvh.js');
const drills=require('./lineups.js').lessons;
const V=T.Vector3;
function space(...objects){
  for(const g of objects)g.boundsTree=new B.MeshBVH(g);
  return M.space(T,objects);
}
const floor=()=>new T.BoxGeometry(50,.4,50).translate(0,-.2,0);
const advance=(m,p,n,keys=[])=>{const set=new Set(keys);for(let i=0;i<n;i++)P.walk(m,p,set)};
test('Passos fixos, caminhada, salto, agachamento, quina e parede',()=>{
  const m=space(floor(),new T.BoxGeometry(12,3,.2).translate(0,1.5,-3));
  const a=P.actor(m,[0,0,0],[0,0]),b=P.actor(m,[0,0,0],[0,0]);
  advance(m,a,45,['KeyW']);advance(m,b,45,['KeyW','ShiftLeft']);assert.ok(a.feet.z<b.feet.z);
  advance(m,b,35,['Space']);assert.ok(b.feet.y>.5);
  advance(m,b,120,['KeyX']);assert.ok(b.ground&&b.duck===1);
  advance(m,a,160,['KeyW','KeyD']);assert.ok(a.feet.z>=-2.641&&a.feet.x>1);
});
test('Degraus e rampa contínua',()=>{
  const m=space(floor(),new T.BoxGeometry(6,.25,2).translate(0,.125,-2));
  const a=P.actor(m,[0,0,0],[0,0]);advance(m,a,50,['KeyW']);assert.ok(Math.abs(a.feet.y-.25)<.01);
  const slope=space(floor(),new T.BoxGeometry(4,.1,6).rotateX(.22).translate(0,.56,-3));
  const p=P.actor(slope,[0,.01,0],[0,0]);advance(slope,p,78,['KeyW']);assert.ok(p.feet.y>.55&&p.ground);
});
test('Ricochetes, carga e avaliação identificam configuração incorreta',()=>{
  const m=space(floor(),new T.BoxGeometry(5,7,.3).translate(0,3,-4),new T.BoxGeometry(5,7,.3).translate(0,3,4));
  const shot=P.simulate(m,new V(0,1.6,0),[0,0],'choque',{level:3,banks:2});
  assert.equal(shot.banks.length,2);assert.ok(shot.hit);
  const l={feet:[0,0,0],angle:[0,0],kind:'choque',conf:{level:3,banks:2},target:shot.end.toArray()};
  const r=P.grade(T,l,{feet:new V(),angle:[360,0],kind:l.kind,conf:{level:2}},shot);
  assert.deepEqual(r.wrong,['carga','ricochetes']);assert.equal(r.ok,false);
  assert.deepEqual(P.stats([{impact:1,ok:true},{impact:3,ok:false}]),{rate:50,deviation:1});
});
test('Inventário, arquivos e prévias',()=>{
  const ids=new Set(drills.map(l=>l.id));assert.equal(ids.size,drills.length);
  for(const id of ids)for(const suffix of ['','-end'])assert.ok(fs.statSync('assets/previews/'+id+suffix+'.webp').size>100);
  assert.equal(new Set(drills.map(l=>l.map)).size,13);
});
for(const key of new Set(drills.map(l=>l.map)))test(key+' · apoio e reprodução dos pixels',async()=>{
  const m=await M.load(key);
  assert.equal(await M.load(key),m);
  const rows=drills.filter(l=>l.map===key);
  for(const site of (['haven','lotus'].includes(key)?'ABC':'AB')){
    for(const kind of Object.keys(P.skills))for(const side of ['Ataque','Defesa'])
      assert.ok(rows.some(r=>r.kind===kind&&r.side===side&&r.site===site&&!Object.hasOwn(r,'video')));
  }
  for(const l of rows){
    const p=P.actor(m,l.feet,l.angle);
    advance(m,p,240);
    assert.ok(p.ground&&p.feet.distanceTo(new V(...l.feet))<.03,l.id+' posição '+p.feet.toArray());
    const path=P.simulate(m,P.eye(p),l.angle,l.kind,l.conf);
    const grade=P.grade(T,l,{feet:p.feet,angle:p.look,conf:l.conf,kind:l.kind},path);
    assert.ok(grade.ok,l.id+' '+JSON.stringify(grade));
    if(path.points)assert.ok(path.at(path.time).distanceTo(path.end)<1e-4);
  }
});

test('Noclip atravessa obstáculos, centraliza o alvo e preserva os dados da barreira',()=>{
  const m=space(floor(),new T.BoxGeometry(4,3,.4).translate(0,1.5,-5));
  const camera=new T.PerspectiveCamera();
  camera.position.set(0,1.6,0);
  const path=P.simulate(m,camera.position,[0,-55],'parede');
  const end=path.end.clone(),flight=require('./flight-camera.js')(m,P);
  flight.enter(camera,path);flight.step(new Set(['KeyW']),1);
  assert.equal(flight.position.z,-10);assert.equal(camera.position.z,0);
  assert.ok(flight.focus());assert.deepEqual(path.end,end);
  const delta=end.clone().sub(flight.position).normalize();
  assert.ok(delta.dot(P.direction(T,...flight.look))>.9999);
  flight.step(new Set(['Space','ShiftLeft']),.5);assert.ok(flight.position.y>=16);
  flight.exit();assert.equal(flight.path,null);assert.equal(flight.enabled,false);
  flight.enter(camera,null);assert.equal(flight.focus(),false);
});
test('Sons de habilidades têm sinal, duração limitada e margem antes da saturação',()=>{
  const clip=require('./sound.js');
  let seed=75;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  for(const kind of Object.keys(P.skills)){
    for(const event of ['launch','air','bank','impact','activate','step','land','switch','pull','level']){
      const x=clip(event,kind,2,32000,random);
      const peak=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
      assert.ok(x.length>=1000&&x.length<=70400);
      assert.ok(peak>.004&&peak<.321,kind+' / '+event+' / '+peak);
      assert.equal(Math.abs(x.at(-1)),0);
    }
  }
  assert.notDeepEqual(clip('activate','spot'),clip('activate','choque'));
});
test('Arco aponta à frente com os punhos alinhados do repouso até a carga máxima',()=>{
  const pose=require('./viewmodel.js');
  let separation=0;
  for(let i=0;i<=20;i++){
    const {aim,nock,rest,hold,pull}=pose(T,i/20);
    assert.ok(aim.z<-.91&&rest.z<nock.z);
    assert.ok(nock.distanceTo(rest)>separation);
    separation=nock.distanceTo(rest);
    const tip=nock.clone().addScaledVector(aim,.545*1.13);
    assert.ok(tip.z<rest.z);
    for(const hand of [hold,pull]){
      const arm=hand.wrist.clone().sub(hand.elbow).normalize();
      assert.ok(arm.dot(new V(0,1,0).applyQuaternion(hand.q))>.9999);
      assert.ok(arm.z<0);
    }
    assert.ok(new V(1,0,0).applyQuaternion(hold.q).y>.8);
    assert.ok(new V(-1,0,0).applyQuaternion(pull.q).y>.8);
    if(i===20)assert.ok(aim.z<-.998);
  }
});
