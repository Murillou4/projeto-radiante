'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const P=require('./practice.js');

function advance(s,n,keys){
  for(let i=0;i<n;i++)P.tick(s,typeof keys==='function'?keys(i):keys);
}
function ascend(s,crouch){
  const p=s.p;
  p.yaw=Math.atan2(s.target.x,s.target.z);
  while(p.z<s.config.range-1.36 && s.clock<2)P.tick(s,{up:true});
  P.jump(s);
  advance(s,90,i=>({up:i<56,low:crouch&&i>=12&&i<68}));
}
function aimWall(s){
  const {x,z,a}=s.target;
  s.p.yaw=Math.atan2(x,z);
  s.p.pitch=-Math.atan2(P.eye(s),Math.hypot(x,z));
  s.spin=s.p.yaw+a;
}
for(const l of [0,1,2]){
  test('Caixa '+(l+1)+' exige agachar no salto e respeita o tempo até pousar',()=>{
    const attempt=P.create('salto',l);
    ascend(attempt,false);
    assert.equal(attempt.result.ok,false);
    const s=P.create('salto',l);
    ascend(s,true);
    assert.ok(s.result.ok);
    assert.ok(s.p.ground);
    assert.equal(s.p.y,s.crate.h);
    assert.match(s.result.detail,/108 ms/);
  });
  test('Elevação '+(l+1)+' exige a caixa e apoio sob os pés',()=>{
    const s=P.create('caixa',l);
    P.cast(s);assert.equal(s.wall,null);
    ascend(s,true);
    s.p.pitch=-1.42;
    P.cast(s);advance(s,30);
    assert.ok(s.p.y>s.crate.h&&s.p.y<s.crate.h+1.55);
    advance(s,40);
    assert.ok(s.result.ok);
    assert.equal(s.p.y,s.crate.h+1.55);
  });
  test('Gelo '+(l+1)+' tem solução e cai no ponto previsto',()=>{
    const s=P.create('gelo',l);
    const [yaw,pitch]=[[10.5,10.5],[-13,26],[43,48]][l];
    s.p.yaw=yaw*P.rad;s.p.pitch=pitch*P.rad;
    const {q}=P.predict(s);
    P.cast(s);advance(s,350);
    assert.deepEqual(s.impact,q);
    assert.equal(s.impact.bank,l===2);
    assert.ok(s.result.ok);
  });
  test('Passagem '+(l+1)+' confere o centro, os quatro blocos e o giro',()=>{
    for(const angle of [0,25,180]){
      const s=P.create('parede',l);
      aimWall(s);s.spin+=angle*P.rad;
      P.cast(s);advance(s,70);
      assert.equal(s.result.ok,angle!==25);
      if(s.result.ok)assert.equal(s.wall.parts.length,4);
    }
  });
}
test('Placa invertida reflete o gelo e não aceita um arremesso direto',()=>{
  const layout={...P.defaults('gelo',2),bounceX:-4.4,side:-1};
  for(const bank of [true,false]){
    const s=P.create('gelo',2,layout);
    s.p.yaw=(bank?-43:-6.3)*P.rad;
    s.p.pitch=(bank?48:14.5)*P.rad;
    P.cast(s);advance(s,300);
    assert.equal(s.result.ok,bank);
    assert.equal(s.impact.bank,bank);
    assert.ok(Math.hypot(s.impact.x+1,s.impact.z-9)<.65);
  }
});
test('Uma barreira fora dos pés não conta como elevação',()=>{
  const s=P.create('caixa',0);
  ascend(s,true);
  s.p.pitch=-Math.atan2(1.58,1.18);
  P.cast(s);advance(s,80);
  assert.equal(s.result.ok,false);
  assert.equal(s.p.y,1);
});
test('Fora do alcance, nenhuma barreira aparece',()=>{
  const s=P.create('parede');
  s.p.pitch=0;P.cast(s);
  assert.equal(s.wall,null);
  assert.ok(s.hint);
});
test('Curadoria por mapa com links únicos e datas em ordem decrescente',()=>{
  const clips=require('./sage-videos.js');
  assert.equal(new Set(clips.map(c=>c.id)).size,clips.length);
  clips.forEach((c,i)=>{
    assert.match(c.id,/^[A-Za-z0-9_-]{11}$/);
    assert.ok(c.task&&c.author&&c.duration>0);
    if(i>0)assert.ok(c.date<=clips[i-1].date);
    if(c.map==='Corrode')assert.ok(c.date>='2026-10-13');
  });
  for(const map of ['Abyss','Bind','Corrode','Haven','Lotus','Summit','Sunset']){
    for(const type of ['Gelo','Parede']){
      assert.ok(clips.some(c=>c.map===map&&c.type===type&&c.date>='2026-01-01'),map+' '+type);
    }
  }
});
const {parse}=require('./area.js');
const obj=require('node:fs').readFileSync(require('node:path').join(__dirname,'assets/patio-exemplo.obj'),'utf8');
test('Área local mantém os sólidos, o corredor e a colisão da orbe',()=>{
  const area={parts:parse(obj)};
  assert.equal(area.parts.length,4);
  assert.equal(area.parts[0].vertices.length,108);
  const s=P.create('parede',0,undefined,area);
  assert.ok(!s.arena.some(b=>b.type==='pillar'));
  aimWall(s);P.cast(s);advance(s,80);
  assert.ok(s.result.ok);
  const shot=P.create('gelo',0,undefined,area);
  shot.p.yaw=-36*P.rad;shot.p.pitch=.12;
  assert.ok(P.predict(shot).q.bounces>0);
  const walk=P.create('parede',0,undefined,area);
  walk.p.x=3;
  advance(walk,160,{up:true});
  assert.ok(walk.p.z<3.61&&walk.p.z>3.2);
});
test('Área recusa faces inválidas, cenário na origem e escala fora dos limites',()=>{
  assert.throws(()=>parse('f 1 2 3'));
  assert.throws(()=>parse('v 120 4 0'));
  assert.throws(()=>parse('v 0 0 0\nv 0 2 0\nv 0 0 2\nf 1 2 3'));
  assert.throws(()=>parse('mtllib x.mtl\n# Sem malha'));
});
