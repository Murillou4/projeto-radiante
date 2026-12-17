'use strict';
// Exercícios em pontos fixos. O ZIP escolhido pelo jogador nunca é enviado.
const MapPractice=(()=>{
  let source;
  const lessons=Lineups.lessons;
  const chosen=()=>lessons.find(x=>x.id===location.hash.split('/')[2])||lessons[0];
  const offline=location.protocol==='file:';
  function page(){
    const l=chosen(),clip=sageClips.find(c=>c.id===l.id);
    const videoUrl='https://www.youtube.com/watch?v='+l.id+'&amp;t='+l.t+'s';
    return `<div class="sg-modes mp-modes">${lessons.map(k=>`<a href="#sage/mapa/${k.id}" ${k===l?'aria-current="page"':''}>${icon(k.kind==='gelo'?'target':'gem',16)}${k.name}</a>`).join('')}</div>
      <div class="sg-layout mp-grid">
       <section class="sg-stage">
        <div class="sg-play" id="mp-view">
          <canvas tabindex="0" aria-label="${l.name}"></canvas>
          <div class="sg-hud" hidden><div class="sg-level">${clip.map} · ${l.site}</div><div id="mp-stats"></div><div class="sg-reticle"></div><i id="mp-dot" hidden></i><div id="mp-msg" role="status"></div></div>
          <div id="mp-door"><p>Verificando o mapa local…</p><button class="primary" hidden></button></div>
          <button class="sg-exit" aria-label="Pausar">Ⅱ</button>
        </div>
        <div class="sg-tools">
          <button id="mp-reset">${icon('refresh',16)} Repetir <kbd>R</kbd></button>
          <label><input type="checkbox" id="mp-guide" checked> Mostrar guia <kbd>G</kbd></label>
          <button id="mp-ref">${icon('scan',16)} Ver referência</button>
          <button id="mp-full" aria-label="Tela cheia">${icon('expand',18)}</button>
        </div>
        <div class="mp-file"><input hidden type="file" accept=".zip,application/zip">
          <button id="mp-open">Selecionar maps.zip</button><span id="mp-origin">O arquivo fica no seu navegador.</span><button id="mp-remove" hidden>Esquecer ZIP</button>
        </div>
       </section>
       <aside class="sg-coach"><div class="eyebrow">Pixel do vídeo · ${clip.map}</div><h2>${l.name.split(' · ')[1]}</h2>
         <ol>${l.cues.map(s=>'<li>'+s+'</li>').join('')}</ol>
         <div id="sg-outcome" aria-live="polite">A posição inicial é fixa para isolar a mira.</div>
         <details><summary>Controles ${icon('down',14)}</summary><p>Mova o mouse ou arraste na cena. Use as setas com Shift para o ajuste fino. G alterna a guia. Clique ou use F para ${l.kind==='parede'?'erguer a parede':'lançar'}. R repete e Esc pausa. ${l.kind==='parede'?'C gira 90°. Q e E ajustam a rotação. A prévia mostra os blocos com apoio.':''} No celular, arraste para mirar e toque para usar.</p></details>
         <a class="sg-pixel-link" href="#sage/${l.kind}/${l.id}">${icon('target',16)} Abrir pátio ajustável</a>
       </aside>
      </div>
      <p class="sg-info">Posição e mira estimadas pelo vídeo. ${l.kind==='gelo'?'A trajetória simula até um quique lateral.':'A elevação e o apoio dos blocos são aproximados.'} O placar mede a repetição no simulador. Confira a jogada em uma personalizada.</p>
      <div class="heading"><h2>Compare com o vídeo</h2><a class="more" href="${videoUrl}" rel="noopener" target="_blank">YouTube ${icon('external',14)}</a></div>
      <div class="mp-compare">${offline?`<a class="mp-watch" href="${videoUrl}" rel="noopener" target="_blank">${icon('play',22)} Assistir a partir de ${stamp(l.t)}</a>`:
        `<iframe loading="lazy" title="${esc(clip.title)}" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${l.id}?start=${l.t}&amp;playsinline=1&amp;rel=0" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`}
      <div><h3>${esc(clip.author)} · ${clip.date.split('-').reverse().join('/')}</h3><p>${esc(clip.title)}</p>
      <button class="secondary" data-sage="video" data-val="${l.id}">Anotar teste no jogo</button></div></div>`;
  }
  async function local(map){
    if(source)return {read:source,manual:true};
    const zip=await practiceFile('maps.zip').catch(()=>null);
    if(zip)return {read:await MapKit.directory(zip,map),manual:true};
    if(!offline)return null;
    // Cada recorte local pertence ao script que o carregou, inclusive ao alternar rapidamente.
    const s=document.createElement('script');
    s.src='mapas-'+map+'.local.js';
    s.decode=str=>Uint8Array.fromBase64?Uint8Array.fromBase64(str):Uint8Array.from(atob(str),c=>c.charCodeAt(0));
    await new Promise(done=>{s.onload=s.onerror=done;document.head.appendChild(s)});
    s.remove();
    if(s.mapFile)return {read:await MapKit.directory(s.mapFile,map),manual:false};
    return null;
  }
  function mount(){
    const l=chosen(),ice=l.kind==='gelo',el=$('#mp-view'),door=$('#mp-door'),begin=door.querySelector('button'),info=door.querySelector('p'),canvas=el.querySelector('canvas'),msg=$('#mp-msg'),guide=$('#mp-guide'),dot=$('#mp-dot'),result=$('#sg-outcome');
    const input=$('.mp-file input'),remove=$('#mp-remove'),origin=$('#mp-origin'),controller=new AbortController();
    const on=(o,e,fn)=>o.addEventListener(e,fn,{signal:controller.signal});
    let dead=false,running=false,ready=false,raf=0,scene,camera,render,chunks,rad,T,shot,ball,pool,panels,previous=0;
    let yaw,pitch,spin,drag,version=0,viewRef=false;
    const held=new Set();
    const record=state.sage.mapScores??={};
    const score=record[l.id]??={hits:0,total:0};
    guide.checked=state.sage.mapGuide!==false;
    const meter=()=>$('#mp-stats').textContent=score.hits+' / '+score.total+' acertos';
    function gate(text,label,fn){
      info.textContent=text;info.hidden=!text;begin.textContent=label;begin.hidden=!label;begin.onclick=fn;door.hidden=false;
    }
    const pick=()=>input.click();
    function missing(text='Carregue o maps.zip para praticar nesta área.'){
      origin.textContent='O arquivo fica no seu navegador.';
      gate(text,'Escolher maps.zip',pick);
    }
    on($('#mp-open'),'click',pick);
    on(input,'change',async()=>{
      const file=input.files[0];input.value='';
      if(!file)return;
      try{
        const read=await MapKit.directory(file,l.map);
        if(dead)return;
        if(!await show(read,true))return;
        source=read;
        try{await practiceFile('maps.zip',file)}
        catch{if(!dead)toast('O pacote ficou disponível só nesta sessão.')}
      }catch(e){if(!dead)toast(e.message)}
    });
    on(remove,'click',async()=>{
      if(!confirm('Remover a cópia do ZIP deste navegador? Seu arquivo original será mantido.'))return;
      try{await practiceFile('maps.zip',null)}catch{toast('Não foi possível excluir a cópia local.');return}
      source=null;if(!dead){pause();version++;clear();remove.hidden=true;openLocal()}
    });
    function clear(){
      ready=false;
      if(scene)scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
      render?.dispose();scene=render=chunks=null;
      el.querySelector('.sg-hud').hidden=true;
    }
    function pause(){
      running=false;held.clear();drag=null;el.classList.remove('playing');
      if(document.pointerLockElement===canvas)document.exitPointerLock();
      if(ready)gate('','Retomar',play);
    }
    function play(){
      if(!ready||dead)return;
      if(viewRef||shot?.done)reset();
      running=true;door.hidden=true;el.classList.add('playing');canvas.focus({preventScroll:true});
      if(!matchMedia('(pointer:coarse)').matches&&canvas.requestPointerLock)
        try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
      if(el.getBoundingClientRect().top<0||el.getBoundingClientRect().bottom>innerHeight)el.scrollIntoView({block:'center'});
    }
    function vec(x,y,z){return new T.Vector3(x,y,z)}
    function look(x,y){camera.rotation.set(y*rad,-x*rad,0,'YXZ')}
    function reset(reference=false){
      if(!ready)return;
      viewRef=reference;shot=null;spin=0;
      [yaw,pitch]=reference?l.angle:l.reset;
      camera.position.set(...l.eye);look(yaw,pitch);
      ball.visible=pool.visible=false;msg.textContent='';
      if(!running)gate('',reference?'Treinar do início':'Iniciar prática',play);
      draw();
    }
    function angleError(){
      const a=(yaw-l.angle[0])*rad,b=pitch*rad,c=l.angle[1]*rad;
      return Math.acos(Practice.clamp(Math.sin(b)*Math.sin(c)+Math.cos(b)*Math.cos(c)*Math.cos(a),-1,1))/rad;
    }
    function wall(){
      const gap=1.6/Math.tan(-pitch*rad),dist=Practice.clamp(gap,0,15);
      const x=l.eye[0]+Math.sin(yaw*rad)*dist,z=l.eye[2]-Math.cos(yaw*rad)*dist,a=(yaw+spin)*rad;
      const parts=[];
      for(let i=-1.5;i<=1.5;i++){
        const u=x+2.6*i*Math.cos(a),v=z+2.6*i*Math.sin(a);
        if(pitch>=0||gap>15||u<38.1||u>48.1||v< -24||v> -15.2||(u>=42&&u<=44&&v<=-22))continue;
        parts.push({x:u,z:v});
      }
      const support=parts.some(b=>Math.abs((b.x-l.eye[0])*Math.cos(a)+(b.z-l.eye[2])*Math.sin(a))<1.31&&Math.abs((b.z-l.eye[2])*Math.cos(a)-(b.x-l.eye[0])*Math.sin(a))<.76);
      const rotation=Math.acos(Math.abs(Math.cos(a)))/rad;
      return {parts,a,support,rotation};
    }
    function grade(ok,detail){
      if(shot.done)return;
      shot.done=true;score.total++;if(ok)score.hits++;
      meter();save();
      const title=ok?'Acerto no simulador':'Ajuste a tentativa';
      result.innerHTML=`<b>${title}</b><p>${detail}</p><small>Desvio da mira · ${Practice.num(shot.error)}°</small>`;
      msg.textContent=title+' · '+Practice.num(shot.error)+'° de desvio · R para repetir';
    }
    function cast(){
      if(!running||shot)return;
      const error=angleError();
      shot={error,age:0,done:false};
      if(ice){
        shot.path=Lineups.launch(chunks,l.eye,yaw,pitch);
        msg.textContent='Seguindo o lançamento';
      }else{
        shot.wall=wall();msg.textContent='Erguendo barreira';
      }
    }
    function draw(){
      if(!ready||dead)return;
      if(!shot)look(yaw,pitch);
      const show=guide.checked&&!shot&&!viewRef;
      dot.hidden=true;
      if(show){
        const [a,b]=l.angle.map(x=>x*rad);
        const p=vec(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b)).add(camera.position);
        camera.updateMatrixWorld();p.project(camera);
        if(p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1){
          dot.hidden=false;dot.style.left=(50+50*p.x)+'%';dot.style.top=(50-50*p.y)+'%';
        }
      }
      if(!ice){
        const w=shot?shot.wall:wall(),height=shot?3*Math.min(1,shot.age/1.35):.16;
        panels.forEach((mesh,i)=>{
          const part=w.parts[i];mesh.visible=!!part;
          if(!part)return;
          mesh.position.set(part.x,6+height/2,part.z);mesh.rotation.y=-w.a;mesh.scale.y=Math.max(.001,height);
          mesh.material.opacity=shot ? .93 : .4;
        });
        if(shot){
          camera.position.y=l.eye[1]+(w.support?height:0);
          const f=Practice.clamp((shot.age-.55)/.95,0,1),t=f*f*(3-2*f);
          look(yaw+(180-yaw)*t,pitch+(-2-pitch)*t);
          if(t===1){
            const ok=w.support&&w.rotation<6&&shot.error<4;
            grade(ok,!w.support?'A base ficou fora dos pés. Abaixe a mira.':w.rotation>=6?'Alinhe a barreira à face da caixa.':ok?'A janela ficou à vista. Confira o ângulo do outro lado na personalizada.':'Você subiu, mas a mira ficou longe da referência.');
          }
        }
      }else if(shot){
        const path=shot.path,f=Math.min(1,shot.age/path.time);
        const q=vec(...path.point(f));ball.visible=f<1;ball.position.copy(q);
        if(f>.14){
          const follow=vec(...path.point(Math.max(0,f-.07)));
          follow.y+=1.25;camera.position.lerpVectors(vec(...l.eye),follow,Math.min(1,(f-.14)*4));
        }
        camera.lookAt(q);
        if(f===1){
          const {distance,floor,ok}=Lineups.assess(l,path,shot.error);
          pool.visible=floor;pool.position.copy(q);pool.position.y+=.05;
          const tip=!path.hit?'A orbe saiu da área carregada.':!floor?'A orbe parou na lateral de um obstáculo.':
            q.y>l.target[1]+3?'A orbe parou acima do alvo.':
            Practice.num(distance)+' m do alvo '+l.spot+'.';
          grade(ok,tip+' '+(ok?'Tente de novo sem a guia.':l.hint));
        }
      }
      render.render(scene,camera);
    }
    function resize(){
      if(!ready||!canvas.clientHeight)return;
      render.setSize(canvas.clientWidth,canvas.clientHeight,false);
      camera.aspect=canvas.clientWidth/canvas.clientHeight;
      camera.fov=2*Math.atan(Math.tan(51.5*rad)/camera.aspect)/rad;camera.updateProjectionMatrix();draw();
    }
    const observer=new ResizeObserver(resize);observer.observe(canvas);
    function frame(now){
      if(dead)return;
      raf=requestAnimationFrame(frame);
      const dt=Math.min(.08,(now-previous)/1000);previous=now;
      if(!ready||!running||shot?.done)return;
      if(panel.open){pause();return}
      if(!shot){
        const speed=held.has('ShiftLeft')||held.has('ShiftRight')?3:28;
        yaw+=(held.has('ArrowRight')-held.has('ArrowLeft'))*dt*speed;
        pitch=Practice.clamp(pitch+(held.has('ArrowUp')-held.has('ArrowDown'))*dt*speed,-89,85);
        spin+=(held.has('KeyE')-held.has('KeyQ'))*dt*speed;
      }else shot.age+=dt;
      draw();
    }
    async function show(read,manual){
      const id=++version;pause();clear();
      remove.hidden=!manual;
      gate('Abrindo a área…','');
      try{
        await loadThree();
        const data=await Lineups.load(read,l,(n,m)=>{
          if(dead||id!==version)throw new Error('Leitura cancelada.');
          info.textContent='Lendo '+l.name+' · '+(n+1)+' / '+m;
        });
        if(dead||id!==version)return;
        chunks=data;T=window.THREE;rad=Practice.rad;
        scene=MapKit.world(T);
        for(const c of chunks)scene.add(MapKit.mesh(c,T));
        camera=new T.PerspectiveCamera(70.53,16/9,.025,170);
        render=new T.WebGLRenderer({canvas,antialias:true});render.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
        const make=(geo,paint)=>{const obj=new T.Mesh(geo,new T.MeshBasicMaterial(paint));scene.add(obj);return obj};
        ball=make(new T.IcosahedronGeometry(.145,2),{color:0x36ffdc});
        pool=make(new T.CircleGeometry(2.3,64),{color:0x2bf5de,transparent:true,opacity:.67});pool.rotation.x=-Math.PI/2;
        panels=ice?[]:Array.from({length:4},()=>make(new T.BoxGeometry(2.57,1,1.5),{color:0x40e5c7,transparent:true}));
        origin.textContent=manual?'ZIP selecionado neste navegador.':'Recorte local carregado.';
        ready=true;el.querySelector('.sg-hud').hidden=false;meter();reset();resize();
        return true;
      }catch(e){if(!dead&&id===version){clear();missing('Não foi possível abrir a área. '+e.message)}}
    }
    const aim=(dx,dy,gain)=>{
      if(!running||shot)return;
      yaw+=dx*gain;pitch=Practice.clamp(pitch-dy*gain,-89,85);
    };
    on(document,'mousemove',e=>{if(document.pointerLockElement===canvas)aim(e.movementX,e.movementY,state.profile.sens*.07*(state.sage.gain||1))});
    on(canvas,'pointerdown',e=>{
      if(!running)return;
      if(shot?.done){reset();return}
      if(document.pointerLockElement===canvas){if(e.button===0)cast();return}
      drag={x:e.clientX,y:e.clientY,total:0};canvas.setPointerCapture(e.pointerId);
    });
    on(canvas,'pointermove',e=>{
      if(!drag)return;
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      drag.x=e.clientX;drag.y=e.clientY;drag.total+=Math.hypot(x,y);aim(x,y,.12);
    });
    on(canvas,'pointerup',()=>{if(drag&&drag.total<5)cast();drag=null});
    on(canvas,'pointercancel',()=>{drag=null});
    on(window,'keydown',e=>{
      if(!running||panel.open||e.altKey||e.metaKey||e.ctrlKey)return;
      if(e.code==='Escape'){pause();return}
      if(!/^(Arrow(Left|Right|Up|Down)|Key[RFCEQG]|Shift(Left|Right))$/.test(e.code))return;
      e.preventDefault();held.add(e.code);
      if(e.repeat)return;
      if(e.code==='KeyR')reset();
      if(e.code==='KeyF')cast();
      if(e.code==='KeyG')guide.click();
      if(e.code==='KeyC')spin+=90;
    });
    on(window,'keyup',e=>held.delete(e.code));
    on(document,'pointerlockchange',()=>{if(running&&document.pointerLockElement!==canvas)pause()});
    on(window,'blur',()=>{if(running)pause()});
    on(el.querySelector('.sg-exit'),'click',pause);
    on($('#mp-reset'),'click',()=>reset());
    on($('#mp-ref'),'click',()=>{if(ready){pause();reset(true)}});
    on(guide,'change',()=>{state.sage.mapGuide=guide.checked;save();draw()});
    on($('#mp-full'),'click',()=>{if(document.fullscreenElement)document.exitFullscreen();else el.requestFullscreen?.().catch(()=>{})});
    raf=requestAnimationFrame(frame);
    async function openLocal(){
      const id=version;
      gate('Verificando o mapa local…','');
      try{
        const file=await local(l.map);
        if(dead||id!==version)return;
        if(!file){missing();return}
        if(file.manual)source=file.read;
        await show(file.read,file.manual);
      }catch(e){
        if(dead||id!==version)return;
        remove.hidden=false;missing(e.message);
      }
    }
    openLocal();
    const stop=()=>{pause();dead=true;controller.abort();observer.disconnect();cancelAnimationFrame(raf);clear()};
    stop.pause=pause;return stop;
  }
  return {page,mount};
})();
