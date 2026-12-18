'use strict';
const Physics=(()=>{
  // Metros, segundos, graus. Referências e parâmetros experimentais em TREINO-3D.md.
  const player={dt:1/120,eye:1.6,head:.18,radius:.26,crouch:.49,step:.34,slope:.68,
    run:6.75,walk:3.6,low:2.1,accel:32,air:15,jump:5.55,gravity:17.6,duckSpeed:5,sensitivity:.07};
  const bolt={type:'bow',agent:'Sova',equip:.8,recover:.7,charge:[0,.333,.667,1],maxBanks:2,
    speed:[18,29,41.25,41.25],scale:[.30,.45,.30,.15],baseGravity:11.9/.45};
  const skills={
    spot:{...bolt,name:'Flecha rastreadora',short:'Spot',radius:30,delay:.667,pulses:2,interval:1.6,color:0x57f1ff},
    choque:{...bolt,name:'Flecha de choque',short:'Choque',radius:4,delay:.4,color:0xffba61},
    gelo:{type:'orb',agent:'Sage',name:'Orbe de lentidão',short:'Gelo',equip:.5,recover:.4,delay:.5,
      speed:29,gravity:11.9,lift:5,restitution:.18,tangent:.05,radius:4.5,duration:7,slow:.5,color:0x63ffe0},
    parede:{type:'wall',agent:'Sage',name:'Orbe de barreira',short:'Barreira',equip:.8,recover:.7,
      width:2.6,depth:1.5,height:3,range:15,grow:1.35,duration:40,color:0x8ffaff},
    corte:{type:'wave',agent:'Iso',name:'Centelha debilitante',short:'Debilitação',equip:.8,recover:.5,
      speed:22.5,duration:1.55,radius:3,color:0xc68aff},
    escudo:{type:'shield',agent:'Iso',name:'Contingência',short:'Contingência',equip:.8,recover:.5,
      range:27.5,offset:5,grow:.4,duration:5.4,fade:.4,color:0xab97ff}
  };
  const limits={flight:12,segment:1/30,position:.45,aim:1.1,wallAim:4,angle:6,impact:2.2,wallImpact:.75};
  const timing={turn:1.35,approach:.72,settle:.6,release:.14,swap:.25,blend:.12,trail:.24,burst:.8,
    recoil:.26,throw:.43,adjust:.34,follow:.145,footstep:.32};
  const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function direction(T,yaw,pitch){
    const a=yaw*rad,b=pitch*rad;
    return new T.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));
  }
  function flight(m,from,[yaw,pitch],skill,conf={}){
    const s=skills[skill],orb=s.type==='orb',level=conf.level||0;
    const speed=orb?s.speed:s.speed[level],gravity=orb?s.gravity:s.baseGravity*s.scale[level];
    const v=direction(m.T,yaw,clamp(pitch+(s.lift||0),-89.95,89.95)).multiplyScalar(speed);
    const points=[from.clone()],times=[0],banks=[],dir=new m.T.Vector3();
    let t=0,hit=false,normal=null,p=from.clone();
    while(t<limits.flight){
      let dt=limits.segment;
      dir.copy(v);dir.y-=gravity*dt*.5;
      const length=dir.length()*dt;
      const impact=m.cast(p,dir.normalize(),length);
      if(impact)dt*=impact.distance/length;
      p.addScaledVector(v,dt);p.y-=gravity*dt*dt*.5;v.y-=gravity*dt;t+=dt;
      if(impact)p.copy(impact.point);
      points.push(p.clone());times.push(t);
      if(!impact)continue;
      normal=impact.normal;
      if(orb?normal.y>=player.slope:banks.length>=(conf.banks||0)){hit=true;break}
      if(orb){
        if(banks.length>=5)break;
        const y=v.y;
        v.addScaledVector(normal,-v.dot(normal)*(1+s.restitution/s.tangent)).multiplyScalar(s.tangent);
        if(Math.abs(normal.y)<.05)v.y=y;
      }else v.reflect(normal);
      banks.push({time:t,point:p.clone()});p.addScaledVector(normal,.004);
    }
    function at(time){
      const i=Math.max(1,Math.min(times.length-1,Math.floor(time/limits.segment)+1));
      let j=i;
      while(j<times.length-1&&times[j]<time)j++;
      return points[j-1].clone().lerp(points[j],clamp((time-times[j-1])/(times[j]-times[j-1]),0,1));
    }
    return {hit,normal,end:points.at(-1),time:t,points,banks,at};
  }
  function wall(m,from,[yaw,pitch],skill,conf={}){
    const s=skills[skill],a=(yaw+(conf.spin||0))*rad;
    const hit=m.cast(from,direction(m.T,yaw,pitch),s.range);
    if(!hit||hit.normal.y<player.slope)return null;
    const parts=[];
    for(const i of [-1.5,-.5,.5,1.5]){
      const center=hit.point.clone();center.x+=Math.cos(a)*s.width*i;center.z+=Math.sin(a)*s.width*i;
      center.y+=player.step;
      const floor=m.floor(center,2*player.step+.05);
      if(!floor||floor.normal.y<player.slope)continue;
      if(m.cast(floor.point,new m.T.Vector3(0,1,0),s.height,.04))continue;
      parts.push(floor.point);
    }
    if(!parts.length)return null;
    return {end:hit.point,a,parts,time:s.grow,hit:true,banks:[],at:()=>hit.point};
  }
  function straight(m,from,[yaw,pitch],skill,conf={}){
    const s=skills[skill],shield=s.type==='shield',v=direction(m.T,yaw,shield?0:pitch);
    const time=shield?s.duration-s.fade:s.duration;
    const point=t=>{
      const d=shield?s.offset+s.range*(conf.slow?.5:1)*t/time:s.speed*t;
      const p=from.clone().addScaledVector(v,d);
      if(shield)p.y=m.floor(p,12)?.point.y??from.y-player.eye;
      return p;
    };
    const points=Array.from({length:51},(_,i)=>point(i*time/50));
    return {end:points.at(-1),points,time,banks:[],hit:true,a:yaw*rad,at:t=>{
      const f=clamp(t/time,0,1)*50,i=Math.min(49,Math.floor(f));
      return points[i].clone().lerp(points[i+1],f-i);
    }};
  }
  const behaviors={bow:flight,orb:flight,wall,shield:straight,wave:straight};
  const simulate=(m,from,look,k,c)=>behaviors[skills[k].type](m,from,look,k,c);
  function actor(m,feet,look){
    return {feet:new m.T.Vector3(...feet),look:[...look],vel:new m.T.Vector3(),ground:true,duck:0,landing:0};
  }
  function eye(p,height=player.eye){const v=p.feet.clone();v.y+=height-player.crouch*p.duck;return v}
  function walk(m,p,keys,height=player.eye,barrier=null,slow=false){
    const c=player,dt=c.dt,v=p.vel,r=c.radius,f=p.feet;
    const duck=keys.has('ControlLeft')||keys.has('KeyX')||keys.has('ControlRight');
    const h=()=>height+c.head-c.crouch*p.duck;
    if(duck)p.duck=Math.min(1,p.duck+c.duckSpeed*dt);
    else if(p.duck>0&&!m.resolve(f,h()+c.crouch*c.duckSpeed*dt,r-.005,true))p.duck=Math.max(0,p.duck-c.duckSpeed*dt);
    const x=+keys.has('KeyD')-keys.has('KeyA'),z=+keys.has('KeyW')-keys.has('KeyS'),a=p.look[0]*rad;
    const speed=(duck?c.low:keys.has('ShiftLeft')||keys.has('ShiftRight')?c.walk:c.run)*(slow?skills.gelo.slow:1)/Math.max(1,Math.hypot(x,z));
    const gain=(p.ground?c.accel:c.air)*dt;
    v.x+=clamp((x*Math.cos(a)+z*Math.sin(a))*speed-v.x,-gain,gain);
    v.z+=clamp((x*Math.sin(a)-z*Math.cos(a))*speed-v.z,-gain,gain);
    if(p.ground&&keys.delete('Space')){v.y=c.jump;p.ground=false}
    p.landing=Math.max(0,p.landing-dt*5);
    const old=f.clone();
    if(!p.ground)v.y-=c.gravity*dt;
    f.addScaledVector(v,dt);
    // Busca apoio à frente antes da resolução lateral, inclusive em degraus e rampas.
    const front=f.clone(),lift=p.ground?c.step:.025;
    front.y+=lift;
    if(p.ground&&v.lengthSq())front.addScaledVector(v,r*.84/v.length());
    const support=m.floor(front,lift+(p.ground?c.step:.04));
    if(p.ground&&support?.normal.y>=c.slope&&support.point.y>f.y)f.y=support.point.y;
    m.resolve(f,h(),r);
    let floor=m.floor(new m.T.Vector3(f.x,f.y+.09,f.z),.09+(p.ground?c.step:.07));
    let base=floor?.normal.y>=c.slope?floor.point.y:-Infinity;
    if(barrier){
      const {parts,a,rise}=barrier,cs=Math.cos(a),sn=Math.sin(a);
      for(const b of parts){
        const local=o=>[(o.x-b.x)*cs+(o.z-b.z)*sn,(o.z-b.z)*cs-(o.x-b.x)*sn];
        const [u,w]=local(f),s=skills.parede,top=b.y+rise;
        if(Math.abs(u)>s.width/2+r||Math.abs(w)>s.depth/2+r||f.y+h()<b.y)continue;
        if(old.y>=top-.12||barrier.lifting&&Math.abs(w)<s.depth/2)base=Math.max(base,top);
        else if(f.y<top){f.x=old.x;f.z=old.z}
      }
    }
    if(v.y>0&&f.y<old.y+v.y*dt-.001)v.y=0;
    if(v.y<=0&&base>=f.y-(p.ground?c.step:.05)){
      if(!p.ground)p.landing=clamp(-v.y/c.jump,0,1);
      f.y=Math.max(base,f.y-.045);v.y=0;p.ground=true;
    }else p.ground=false;
    if(f.y>old.y+c.step+.02&&p.ground&&!barrier)f.copy(old);
  }
  function grade(T,l,snap,path){
    const wall=l.kind==='parede',d=limits;
    const position=new T.Vector3(...l.feet).distanceTo(snap.feet);
    const aim=direction(T,...l.angle).angleTo(direction(T,...snap.angle))/rad;
    const impact=path?.hit?path.end.distanceTo(new T.Vector3(...l.target)):null;
    const wrong=[];
    if(snap.kind!==l.kind)wrong.push('habilidade');
    if((snap.conf.level||0)!==(l.conf.level||0))wrong.push('carga');
    if((snap.conf.banks||0)!==(l.conf.banks||0))wrong.push('ricochetes');
    if(!!snap.conf.slow!==!!l.conf.slow)wrong.push('velocidade');
    if(wall&&Math.acos(Math.abs(Math.cos(((snap.conf.spin||0)-(l.conf.spin||0))*rad)))>d.angle*rad)wrong.push('rotação');
    const ok=impact!==null&&impact<(wall?d.wallImpact:d.impact)&&aim<(wall?d.wallAim:d.aim)&&position<d.position&&!wrong.length;
    return {position,aim,impact,wrong,ok};
  }
  function stats(rows){
    const pts=rows.filter(x=>x.impact!==null),mean=pts.reduce((a,x)=>a+x.impact,0)/pts.length;
    return {rate:rows.length?Math.round(100*rows.filter(x=>x.ok).length/rows.length):0,
      deviation:pts.length<2?null:Math.sqrt(pts.reduce((a,x)=>a+(x.impact-mean)**2,0)/pts.length)};
  }
  return {player,skills,limits,timing,rad,clamp,direction,simulate,actor,eye,walk,grade,stats};
})();
if(typeof module!=='undefined')module.exports=Physics;
