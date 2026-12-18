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
  // Linha de atraso de Karplus–Strong. Depois de solta, a corda perde os agudos primeiro.
  function string(hz,amp,at){
    const n=Math.round(rate/hz-.5),line=new Float32Array(n);
    let avg=0;
    for(let i=0;i<n;i++){
      const x=i/n;
      line[i]=(x<.21?x/.21:(1-x)/.79)+.095*(random()-.5);
      avg+=line[i]/n;
    }
    for(let i=0;i<n;i++)line[i]-=avg;
    let k=0,prev=0;
    layer(at,.48,amp,.002,()=>{
      const v=line[k];
      line[k]=.477*(v+prev);prev=v;k=(k+1)%n;
      return v;
    });
  }
  function chime(f,at,amp){
    note(f*1.009,f,.69,amp,at,.016);
    note(f*2.02,f*2.016,.45,amp*.32,at+.007,.014);
    note(f*3.12,f*3.11,.29,amp*.14,at+.009,.01);
  }
  function wind(at,len,gain){
    rush(660,2400,len,.32*gain,at,len*.17);
    rush(2100,5400,len*.79,.13*gain,at+len*.095,len*.18);
  }
  if(event==='step'||event==='land'){
    const g=event==='step'?1:1.4;
    rush(180,950,.155,.24*g,0,.018);
    rush(950,3900,.14,.052*g,.021,.025);
    rush(350,1350,.13,.1*g,.058,.013);
  }else if(event==='switch'){
    rush(850,3400,.08,.12,0,.006);
    note(960,818,.095,.034,.014,.006);
  }else if(event==='level'){
    const hz=[440,554,659,830][level]||440;
    note(hz*1.013,hz,.177,.053,0,.009);
    note(hz*2,hz*2,.14,.015,.008,.01);
  }else if(event==='pull'){
    wind(0,.4,.42);
    for(let i=0;i<11;i++){
      const t=i*.066+i*i*.0022;
      rush(730,2700,.105,.072,t,.017);
      note(287+17*i,305+18*i,.122,.013,t,.018,.2);
    }
    note(236,468,1.12,.025,.06,.18);
  }else if(event==='launch'){
    if(bow){
      string(217,.45,0);string(426,.147,.004);
      rush(1100,6300,.084,.16,.003,.006);
      wind(.018,.31,.91);
      note(1390,682,.265,.019,.032,.036);
    }else if(ice){
      wind(0,.43,.73);
      if(kind==='parede'){
        for(let j=0;j<6;j++){
          const at=.04+j*.18;
          wind(at,.47,.42);
          chime([415,494,622,740,830,988][j],at,.043);
        }
      }else{
        chime(739,.018,.065);chime(1108,.078,.039);
      }
    }else{
      wind(0,.5,.9);
      note(336,642,.405,.079,.014,.03,.34);
      note(505,963,.37,.039,.042,.044,.2);
    }
  }else if(event==='bank'){
    rush(1070,5900,.101,.13,0,.004);
    note(1570,1078,.152,.044,.006,.006);
    note(1045,678,.192,.027,.018,.013);
    if(ice)chime(987,.018,.043);
  }else if(event==='impact'){
    if(bow){
      rush(510,2600,.11,.23,.002,.006);
      string(349,.158,.007);
      note(641,405,.112,.04,.006,.003);
    }else if(ice){
      wind(0,.19,.53);chime(1046,.004,.042);
    }else wind(0,.21,.52);
  }else if(event==='activate'){
    if(kind==='spot'){
      note(591,880,.51,.062,0,.031);
      note(888,1320,.46,.02,.013,.026);
      note(880,880,.42,.028,.14,.022);
      wind(0,.7,.3);
    }else if(kind==='choque'){
      wind(.01,.52,.8);
      note(1060,304,.36,.068,.004,.012,1.55);
      note(1590,456,.25,.031,.01,.013,.71);
      for(let i=0;i<8;i++)rush(1600,6550,.043,.054,.03+random()*.19,.003);
    }else if(ice){
      wind(0,.66,.54);chime(830,0,.066);chime(1245,.07,.046);
      chime(1661,.13,.027);
    }else{
      wind(.01,.44,.55);note(635,317,.44,.065,.004,.024,.21);
    }
  }else if(event==='air'){
    wind(0,1.8,.52);wind(.41,1.2,.37);wind(.79,.99,.32);
  }
  // Remove a vibração grave também nas combinações aleatórias de ruído.
  const alpha=1-Math.exp(-tau*152/rate);
  let base=0,peak=0;
  for(let i=0;i<last;i++){
    base+=alpha*(out[i]-base);
    out[i]=(out[i]-base)*Math.min(1,(last-1-i)/(rate*.006));
    peak=Math.max(peak,Math.abs(out[i]));
  }
  if(peak>.32)for(let i=0;i<last;i++)out[i]*=.32/peak;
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
      const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.36),ctx.sampleRate);
      for(let c=0;c<2;c++){
        const data=impulse.getChannelData(c);let v=0;
        for(let i=Math.round(.027*ctx.sampleRate);i<data.length;i++){
          v=.74*v+.26*(Math.random()*2-1);
          data[i]=v*(1-i/data.length)**3;
        }
      }
      reverb.buffer=impulse;
      const wet=ctx.createGain();wet.gain.value=.055;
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
    fade.gain.value=event==='air'?.84:event==='launch'?1.32:1.6;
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
