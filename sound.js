'use strict';
// Síntese original. As camadas são renderizadas uma vez, com envelopes em segundos.
function trainingClip(event,kind,level=0,rate=32000,random=Math.random){
  const out=new Float32Array(Math.ceil(rate*2.2)),tau=Math.PI*2;
  let last=0;
  const bow=kind==='choque'||kind==='spot',ice=kind==='gelo'||kind==='parede';
  function layer(start,len,amp,attack,fn){
    const n=Math.floor(len*rate),k=Math.round(start*rate),end=Math.min(n,out.length-k);
    for(let i=0;i<end;i++){
      const f=i/n,t=i/rate;
      out[k+i]+=amp*Math.min(1,t/attack)*Math.exp(-4.4*f)*(1-f*f)*fn(t,f);
    }
    last=Math.max(last,k+end);
  }
  function note(hz,to,len,amp,at=0,attack=.003,rough=0){
    let phase=0;
    layer(at,len,amp,attack,(t,f)=>{
      phase+=tau*(to+(hz-to)*Math.exp(-7*f))/rate;
      return Math.sin(phase+rough*Math.sin(phase*2.012)*Math.exp(-15*t));
    });
  }
  // Ruídos de tecido, ar e estilhaços com duas bandas de ruído filtradas.
  function rush(low,high,len,amp,at=0,attack=.005){
    let a=0,b=0;
    const x=1-Math.exp(-tau*low/rate),y=1-Math.exp(-tau*high/rate);
    layer(at,len,amp,attack,()=>{
      const v=random()*2-1;
      a+=x*(v-a);b+=y*(v-b);
      return b-a;
    });
  }
  function snap(at,vol){
    rush(1600,10200,.041,.37*vol,at,.001);
    rush(330,2400,.076,.42*vol,at+.009,.002);
    note(770,421,.044,.13*vol,at,.0008,1);
  }
  function thump(at,vol){
    note(154,48,.36,.44*vol,at,.005,.5);
    rush(40,490,.33,1.18*vol,at,.008);
  }
  function glass(hz,at,vol){
    for(const [j,f] of [1,1.49,2.035,2.7,4.19].entries())
      note(f*hz*1.02,f*hz,1.2-j*.16,.115*vol/(1+j*.45),at+.018*j,.008,.15);
  }
  if(event==='step'||event==='land'){
    const v=event==='land'?.72:.32;
    rush(90,1250,.19,v*.75,0,.004);rush(320,3800,.15,v*.22,.041,.012);
    note(96,53,.22,v*.32,.009,.009,.36);
    for(let i=0;i<6;i++)rush(1000,6500,.035,.048*v,.009+random()*.085,.002);
    if(event==='land')thump(.035,.29);
  }else if(event==='switch'||event==='level'){
    snap(0,.6);snap(.047,.32);
    if(event==='level'){
      const freq=[0,392,494,587][level];
      note(freq*1.05,freq,.26,.076,.012,.004,.25);
      note(freq*2,freq*2.01,.17,.036,.026);
    }
  }else if(event==='pull'){
    rush(350,2900,.55,.25,0,.065);
    for(let i=0;i<10;i++){
      const t=i*.048+i*i*.003;
      rush(900,4600,.054,.081,t,.009);
      note(220+i*21,175+i*20,.08,.033,t,.007,1.1);
    }
    note(136,247,1.2,.077,0,.32,.7);
  }else if(event==='launch'){
    rush(140,1600,.52,.85,.005,.039);
    rush(2100,8500,.33,.2,.02,.037);
    if(bow){
      snap(.002,.95);thump(.014,.5);
      for(const [i,r] of [1,2.009,3.06,4.11,5.26].entries())
        note(324*r,144*r,.46/(1+.31*i),.23/(1+i),.008,.002,.62);
      rush(1200,5600,.28,.24,.052,.037);
    }else if(ice){
      glass(kind==='gelo'?741:494,.015,.86);
      rush(1100,6300,.49,.26,.065,.09);
      if(kind==='parede')for(let j=0;j<9;j++){
        const at=.04+j*.135;
        thump(at,.35);snap(at+.03,.3);glass(410+random()*390,at,.24);
      }
    }else{
      thump(.012,.89);
      note(101,49,.87,.26,.018,.048,2.3);
      note(660,151,.52,.13,.035,.045,.9);
      rush(50,780,.83,1.06,.03,.073);
    }
  }else if(event==='bank'){
    snap(0,1);note(1550,886,.28,.112,.015,.002,.37);
    note(806,430,.18,.13,.004);rush(1900,9900,.26,.19,.018);
    if(ice)glass(967,.015,.72);
  }else if(event==='impact'){
    thump(0,.97);snap(.008,.97);rush(460,2500,.24,.67,.02);
    if(bow)note(335,107,.24,.21,.01,.002,1.3);
  }else if(event==='activate'){
    if(kind==='spot'){
      note(580,924,.78,.143,.008,.018,.24);
      note(1154,1848,.55,.046,.014,.017);
      note(925,925,.91,.069,.16,.026);rush(600,3000,.92,.35,0,.11);
    }else if(kind==='choque'){
      thump(.008,1.32);rush(90,780,.83,1.55);
      for(let i=0;i<23;i++){
        const t=random()**2*.48;
        rush(900,10900,.067,.255,t,.001);note(450+random()*700,124,.083,.082,t,.001,2.5);
      }
    }else if(ice){
      glass(620,0,1.4);glass(932,.09,.85);rush(310,5600,1.25,.34,0,.09);
      for(let i=0;i<16;i++)snap(random()**2*.74,.23);
    }else{rush(220,2080,.58,.77);note(225,61,.59,.34,0,.018,1.72)}
  }else if(event==='air'){
    rush(600,4800,2,.8,0,.08);
  }
  let peak=0;
  for(let i=0;i<last;i++)peak=Math.max(peak,Math.abs(out[i]));
  if(peak>.86)for(let i=0;i<last;i++)out[i]*=.86/peak;
  return out.slice(0,last);
}

function makeTrainingSound(){
  let ctx,bus,master,reverb,flight,variant=0,muted=false;
  const clips=new Map(),active=new Set();
  function volume(value){
    muted=Number(value)===0;
    if(master)master.gain.setTargetAtTime((value/100)**1.45,ctx.currentTime,.018);
  }
  function enable(value){
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();
      bus=ctx.createGain();master=ctx.createGain();
      const limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-12;limiter.knee.value=10;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.14;
      bus.connect(limiter);limiter.connect(master);master.connect(ctx.destination);
      reverb=ctx.createConvolver();
      const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.61),ctx.sampleRate);
      for(let c=0;c<2;c++){
        const data=impulse.getChannelData(c);let v=0;
        for(let i=Math.round(.027*ctx.sampleRate);i<data.length;i++){
          v=.74*v+.26*(Math.random()*2-1);
          data[i]=v*(1-i/data.length)**3;
        }
      }
      reverb.buffer=impulse;
      const wet=ctx.createGain();wet.gain.value=.145;
      bus.connect(reverb).connect(wet).connect(limiter);
      master.gain.value=0;
    }
    volume(value);ctx.resume().catch(()=>{});
  }
  function play(event,kind,where,level=0){
    if(!ctx||muted)return;
    const key=event+'-'+kind+'-'+level+(event==='step'?'-'+(variant++%4):'');
    if(!clips.has(key)){
      const samples=trainingClip(event,kind,level);
      const b=ctx.createBuffer(1,samples.length,32000);b.copyToChannel(samples,0);clips.set(key,b);
    }
    const src=ctx.createBufferSource();
    src.buffer=clips.get(key);src.playbackRate.value=event==='level'||event==='activate'?1:.96+Math.random()*.08;
    const fade=ctx.createGain();src.connect(fade);
    const v={src,event,stop(){
      if(v.stopping)return;
      v.stopping=true;
      fade.gain.setTargetAtTime(0,ctx.currentTime,.004);
      src.stop(ctx.currentTime+.027);
    }};
    if(where){
      const pan=ctx.createPanner();pan.panningModel='equalpower';pan.refDistance=6;pan.rolloffFactor=.38;
      pan.positionX.value=where.x;pan.positionY.value=where.y;pan.positionZ.value=where.z;
      fade.connect(pan).connect(bus);v.pan=pan;
    }else fade.connect(bus);
    if(event==='air')src.loop=true;
    active.add(v);
    src.onended=()=>{active.delete(v);src.disconnect();fade.disconnect();v.pan?.disconnect()};
    src.start();return v;
  }
  function update(camera,shot){
    if(!ctx)return;
    const l=ctx.listener,forward=camera.getWorldDirection(camera.position.clone());
    const up=camera.up.clone().applyQuaternion(camera.quaternion);
    if(l.positionX){
      for(const [key,v] of [['position',camera.position],['forward',forward],['up',up]])
        for(const axis of ['x','y','z'])l[key+axis.toUpperCase()].value=v[axis];
    }
    const moving=shot&&!shot.graded&&!shot.path.parts&&shot.snap.kind!=='escudo';
    if(flight&&(!moving||flight.shot!==shot||muted)){flight.stop();flight=null}
    if(moving&&!muted){
      const p=shot.path.at(shot.age);
      if(!flight){flight=play('air',shot.snap.kind,p);flight.shot=shot}
      const pan=flight.pan;
      pan.positionX.value=p.x;pan.positionY.value=p.y;pan.positionZ.value=p.z;
    }
  }
  function reset(){for(const v of active)v.stop();active.clear();flight=null}
  function cancelPull(){for(const v of active)if(v.event==='pull')v.stop()}
  return {enable,volume,play,update,reset,cancelPull,pause(){ctx?.suspend().catch(()=>{})},
    dispose(){reset();clips.clear();ctx?.close().catch(()=>{})}};
}
if(typeof module!=='undefined')module.exports=trainingClip;
