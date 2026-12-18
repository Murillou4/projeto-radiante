'use strict';
const Simulation=(()=>{
  const P=Physics,S=P.skills,dt=P.player.dt,rad=P.rad;
  const modes=['Demonstração','Guiado','Prática','Livre'];
  const desc=[
    'Veja a posição, a mira, o preparo e o trajeto. R reproduz de novo.',
    'Alinhe a mira com o círculo verde. G alterna a trajetória e V volta ao apoio.',
    'Execute de memória. A avaliação aparece depois do impacto.',
    'Explore com WASD. Troque de habilidade com 1 ou 2 e salve o lançamento com P.'
  ];
  const num=v=>v.toFixed(2).replace('.',',');
  const wrap=a=>((a+180)%360+360)%360-180;
  function start(root,l,store,config){
    const q=id=>root.querySelector('#px-'+id);
    const stage=q('stage'),canvas=stage.querySelector('canvas'),go=q('go'),options=q('options'),form=q('new');
    const controller=new AbortController(),on=(o,k,fn)=>o.addEventListener(k,fn,{signal:controller.signal});
    const keys=new Set(),prefs=store.prefs;
    const skills=Object.keys(S).filter(k=>S[k].agent===S[l.kind].agent);
    const anim={dx:0,dy:0,state:'equip',age:0,charge:0,switching:0};
    let m,T,camera,renderer,world,hands,fx,p,shot,last,kind=l.kind,conf={},nextKind,fly,audio;
    let mode=location.hash.includes('/livre/')?3:1,active=false,dead=false,ready=false,started=false;
    let wallGuide,model=false;
    let clock=0,then=0,acc=0,raf=0,trajectory=true,drag,cache,demoDone=false,tipUntil=0,camY,oldLevel=0,approach,stepAt=0;
    const guided=()=>mode===1||mode===0;
    const height=()=>mode===0?l.eyeHeight||P.player.eye:prefs.height||l.eyeHeight||P.player.eye;
    const sensitivity=()=>prefs.sens||Number(state.profile.sens)||.175;
    const scoreRows=()=>store.log.filter(r=>r.id===l.id);
    const stats=()=>{
      const rows=scoreRows(),a=P.stats(rows);
      const old=state.sage?.mapScores?.[l.id];
      q('score').textContent=mode===3?'Livre · P salva':mode===0?'Demonstração':`${a.rate}% · ${rows.length} tentativas${old?.total?' · Anteriores '+old.hits+'/'+old.total:''}`;
      return a;
    };
    function stateOf(name){
      if(anim.state==='charge'&&name!=='charge')audio?.cancelPull();
      anim.state=name;anim.age=0;
      if(name!=='charge')anim.charge=0;
    }
    function tip(text,time=2){
      q('feedback').textContent=text;tipUntil=clock+time;
    }
    function choose(i){
      if(mode!==i){started=false;mode=i;last=null}
      for(const b of q('modes').children)b.setAttribute('aria-pressed',+b.dataset.mode===mode);
      q('desc').textContent=i===1&&l.kind==='parede'?'Mire no círculo verde do piso. A base laranja mostra onde a sua parede vai ficar. Clique quando as duas coincidirem.':desc[i];
      if(q('task'))q('task').hidden=i!==1;
      go.textContent=started?'Continuar':i===0?'Ver demonstração':i===3?'Explorar mapa':'Iniciar treino';
      form.hidden=true;
      flightMenu();
    }
    function flightMenu(){
      const example=root.querySelector('[data-action="model"]');
      if(example){
        example.disabled=!ready||!wallGuide;
        example.textContent=started&&model?'H · Voltar à mira':'H · Ver a parede pronta';
      }
      const btn=root.querySelector('[data-action="fly"]');
      const viewing=started&&fly?.enabled;
      btn.disabled=!ready;
      btn.textContent=viewing?'N · Voltar ao jogador':'N · Noclip';
      const landing=root.querySelector('[data-action="landing"]');
      landing.disabled=!ready||(!(started&&shot?.path.hit)&&(mode===2||mode===0));
      landing.textContent=(started?kind:l.kind)==='parede'?'B · Ver sua base':'B · Ver queda';
    }
    function toggleModel(){
      if(mode!==1||!wallGuide)return;
      fly.exit();keys.clear();drag=null;model=!model;
    }
    function inspect(focus=false){
      if(!active)return;
      model=false;
      if(fly.enabled&&!focus){fly.exit();keys.clear();drag=null;return}
      if(!fly.enabled){
        const path=shot?.path||([1,3].includes(mode)?P.simulate(m,P.eye(p,height()),p.look,kind,conf):null);
        if(focus&&!path?.hit){tip('Sem destino. Lance uma habilidade que atinja o mapa.');return}
        fly.enter(camera,path);
        if(anim.state==='charge'){stateOf('idle');conf.level=0}
      }
      if(focus&&!fly.focus())tip('Sem impacto para mostrar.');
      keys.clear();drag=null;
    }
    function prefsUI(){
      const numbers=[['sens','Sensibilidade',.01,4,.001,sensitivity()],['height','Altura dos olhos (m)',1.2,2,.01,height()],['fov','FOV horizontal (°)',70,120,1,103],['size','Tamanho da mira',3,32,1,12]];
      options.innerHTML=numbers.map(([k,n,min,max,step,v])=>`<label>${n}<input type="number" min="${min}" max="${max}" step="${step}" name="${k}" value="${prefs[k]??v}"></label>`).join('')+
        `<label>Cor da mira<input name="ret" type="color" value="${prefs.ret||'#ffffff'}"></label>
        <label>Som <output id="px-volume">${prefs.volume??65}%</output><input name="volume" type="range" min="0" max="100" value="${prefs.volume??65}"></label>
        <button class="secondary" data-action="defaults">Restaurar</button>`;
    }
    function resize(){
      if(!renderer||dead)return;
      const w=stage.clientWidth,h=stage.clientHeight;
      camera.aspect=w/h;
      camera.fov=2*Math.atan(Math.tan((prefs.fov||103)*rad/2)/camera.aspect)/rad;
      camera.updateProjectionMatrix();
      renderer.setSize(w,h,false);
      stage.style.setProperty('--ret',prefs.ret||'#ffffff');
      stage.style.setProperty('--size',(prefs.size||12)+'px');
      if(ready&&!active)draw(0);
    }
    // Amostra a linha de aproximação com a mesma cápsula do jogador.
    function approachPoint(){
      const origin=new T.Vector3(...l.feet);
      for(const delta of [180,90,-90,0]){
        const step=P.direction(T,l.angle[0]+delta,0);
        let point=origin.clone();
        for(let i=1;i<=9;i++){
          const high=origin.clone().addScaledVector(step,.18*i);high.y+=.24;
          const f=m.floor(high,.36);
          if(!f||Math.abs(f.point.y-origin.y)>.05||m.resolve(f.point,1.8,.25,true))break;
          point=f.point;
        }
        if(point.distanceTo(origin)>.65)return point;
      }
      return origin;
    }
    function reset(restart=true){
      model=false;
      fly.exit();audio.reset();
      keys.clear();shot=null;last=null;cache=null;clock=0;acc=0;demoDone=false;tipUntil=0;nextKind=null;
      if(mode!==3||!started)kind=l.kind;
      conf={banks:0,spin:0,slow:false,level:0};
      const look=[l.angle[0]-12,P.clamp(l.angle[1]-.42*l.angle[1]+5,-70,48)];
      if(mode===0)look[1]=-65;
      p=P.actor(m,l.feet,look);
      if(mode===0){approach=approachPoint();p.feet.copy(approach)}
      stepAt=0;
      if(mode===0&&l.duck)p.duck=1;
      camY=p.feet.y;
      anim.dx=anim.dy=anim.switching=0;
      stateOf(restart?'equip':'idle');stats();
      q('feedback').textContent='';q('aim').hidden=true;
      q('hint').textContent='';
    }
    function play(){
      if(dead||!ready||active)return;
      if(!started)reset();
      options.hidden=form.hidden=true;
      audio.enable(prefs.volume??65);active=true;started=true;
      stage.classList.add('live');resize();canvas.focus({preventScroll:true});
      try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
      then=performance.now();raf=requestAnimationFrame(frame);
    }
    function pause(){
      if(!active)return;
      active=false;keys.clear();drag=null;cancelAnimationFrame(raf);
      audio.pause();
      if(anim.state==='charge'){stateOf('idle');conf.level=0}
      stage.classList.remove('live');
      if(document.pointerLockElement===canvas)document.exitPointerLock();
      choose(mode);resize();
    }
    function adjust(dx,dy){
      if(fly.enabled){
        fly.look[0]=wrap(fly.look[0]+dx);fly.look[1]=P.clamp(fly.look[1]-dy,-89,89);return;
      }
      if(!active||mode===0||model)return;
      anim.dx+=dx;anim.dy+=dy;
      if(keys.has('turn')&&S[kind].type==='wall'){conf.spin=wrap(conf.spin+dx);return}
      p.look[0]=wrap(p.look[0]+dx);p.look[1]=P.clamp(p.look[1]-dy,-89,89);
    }
    function change(){
      if(mode===0||fly.enabled||model)return;
      if(kind==='parede')conf.spin=wrap(conf.spin+90);
      else if(kind==='escudo')conf.slow=!conf.slow;
      else if(S[kind].type==='bow')conf.banks=(conf.banks+1)%(S[kind].maxBanks+1);
      anim.switching=1;audio.play('switch',kind);
    }
    function begin(){
      if(!active||fly.enabled||model||mode===0||anim.state!=='idle'||shot&&!shot.graded)return;
      if(S[kind].type==='bow'){
        stateOf('charge');oldLevel=0;conf.level=0;audio.play('pull',kind);
      }else launch();
    }
    function release(){if(active&&mode!==0&&anim.state==='charge')launch()}
    function launch(){
      const start=P.eye(p,height());
      const snap={feet:p.feet.clone(),angle:[...p.look],conf:{...conf},kind,eyeHeight:height(),duck:p.duck};
      const path=P.simulate(m,start,snap.angle,kind,conf);
      if(!path){
        if(mode===3)tip('Sem apoio. Mire no piso livre dentro do alcance.');
        else if(mode===0)tip('Apoio indisponível nesta referência.');
        else evaluate(snap,null);
        return;
      }
      shot={path,snap,age:0,graded:false,bank:0,pulses:0};last=null;
      tipUntil=0;q('feedback').textContent='';
      stateOf('release');
      audio.play('launch',kind,start);
      if(fly.enabled)fly.enter(camera,path);
    }
    function evaluate(snap,path){
      const r=P.grade(T,l,snap,path);
      store.log.unshift({...r,id:l.id,date:Date.now(),mode:modes[mode]});
      store.log.length=Math.min(500,store.log.length);save();
      const a=stats();
      if(wallGuide){
        const correction=r.position>P.limits.position?'Volte ao apoio com V.':
          r.wrong.includes('rotação')?((l.conf.spin||0)%180?'Gire a parede até coincidir com a base verde.':'Mantenha a orientação inicial, sem girar.'):
          !path?'Mire no piso livre, dentro do alcance.':'Aponte para o centro do círculo verde no piso.';
        q('feedback').innerHTML=r.ok?'<b>Parede correta</b> · R para repetir':
          '<b>Ajuste a parede</b><br>'+correction+'<br>R para tentar de novo'+(mode===1?' · H para ver o exemplo':'');
        tipUntil=clock+6;return;
      }
      q('feedback').innerHTML=`<b>${r.ok?'Acerto no simulador':'Ajuste a tentativa'}</b> · ${a.rate}% de acerto<br>
        Posição ${num(r.position)} m &nbsp; Mira ${num(r.aim)}° &nbsp; ${r.impact===null?'Sem impacto':'Impacto '+num(r.impact)+' m'}<br>
        ${r.wrong.length?'Corrija '+r.wrong.join(', '):'Configuração correta'}${a.deviation===null?'':' · Desvio padrão '+num(a.deviation)+' m'} · R repete`;
      tipUntil=clock+6;
    }
    function advanceShot(){
      const {path,snap}=shot,s=S[snap.kind];
      shot.age+=dt;
      const t=shot.age-path.time;
      if(path.parts){
        path.rise=s.height*Math.min(1,shot.age/s.grow);path.lifting=t<0;
      }
      while(shot.bank<path.banks.length&&shot.age>=path.banks[shot.bank].time)
        audio.play('bank',snap.kind,path.banks[shot.bank++].point);
      if(t<0)return;
      if(!shot.graded){
        shot.graded=true;
        if(path.hit&&s.delay)audio.play('impact',snap.kind,path.end);
        if(mode===3){
          if(path.hit){last={...snap,target:path.end.toArray()};tip('Trajeto registrado · P salva o pixel · R reinicia',4)}
          else tip('Sem impacto no mapa. Tente outro ângulo.');
        }else if(mode===0)tip('Demonstração concluída · R repete · Esc abre os modos',7);
        else evaluate(snap,path);
      }
      if(path.hit&&shot.pulses<(s.pulses||1)&&t>=(s.delay||0)+shot.pulses*(s.interval||0)){
        audio.play('activate',snap.kind,path.end);shot.pulses++;
      }
    }
    function demo(){
      const s=S[kind],a=P.timing,turn=P.clamp((clock-a.approach)/a.turn,0,1),f=turn*turn*(3-2*turn);
      const pos=P.clamp(clock/a.approach,0,1);
      const old=p.feet.clone();
      p.feet.copy(approach).lerp(new T.Vector3(...l.feet),pos*pos*(3-2*pos));
      p.vel.subVectors(p.feet,old).divideScalar(dt);
      p.look=[l.angle[0]-12*(1-f),-65+(l.angle[1]+65)*f];
      const elapsed=clock-a.approach-a.turn;
      if(elapsed<0||demoDone)return;
      Object.assign(conf,l.conf);
      if(s.type==='bow'){
        if(anim.state!=='charge'){stateOf('charge');audio.play('pull',kind)}
        const duration=s.charge[l.conf.level||0];
        anim.charge=Math.min(duration,elapsed);
        conf.level=s.charge.filter(t=>t<=anim.charge).length-1;
        if(elapsed<duration+a.settle)return;
      }else if(elapsed<a.settle)return;
      demoDone=true;launch();
    }
    function tick(){
      if(model)return;
      clock+=dt;anim.age+=dt;anim.switching=Math.max(0,anim.switching-dt/P.timing.adjust);
      const s=S[kind];
      if(anim.state==='equip'&&anim.age>=s.equip)stateOf('idle');
      if(anim.state==='release'&&anim.age>=s.recover){stateOf('equip');conf.level=0}
      if(anim.state==='cancel'&&anim.age>=P.timing.swap){
        if(nextKind){kind=nextKind;nextKind=null;conf={};shot=null}
        conf.level=0;stateOf('equip');
      }
      if(fly.enabled){
        fly.step(keys,dt);
        adjust((+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*55,(+keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*55);
      }
      if(mode===0)demo();
      else if(!fly.enabled){
        if(anim.state==='charge'){
          anim.charge=Math.min(1,anim.age);
          conf.level=s.charge.filter(t=>t<=anim.charge).length-1;
          if(conf.level!==oldLevel){oldLevel=conf.level;audio.play('level',kind,null,oldLevel)}
        }
        const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
        const speed=keys.has('ShiftLeft')?3:36;
        adjust(axis('ArrowRight','ArrowLeft')*dt*speed,axis('ArrowDown','ArrowUp')*dt*speed);
        if(kind==='parede')conf.spin=wrap((conf.spin||0)+axis('KeyE','KeyQ')*dt*55);
        const wall=shot?.path.parts&&shot.age<S.parede.duration?shot.path:null;
        const slow=shot?.snap.kind==='gelo'&&shot.path.hit&&shot.age>shot.path.time+S.gelo.delay&&shot.age<shot.path.time+S.gelo.delay+S.gelo.duration&&p.feet.distanceTo(shot.path.end)<S.gelo.radius;
        const ground=p.ground;
        P.walk(m,p,keys,height(),wall,slow);
        if(!ground&&p.ground)audio.play('land',kind,p.feet);
        if(p.ground&&clock>=stepAt&&Math.hypot(p.vel.x,p.vel.z)>P.player.walk+.2){
          stepAt=clock+P.timing.footstep;audio.play('step',kind,p.feet);
        }
        if(p.feet.y<l.feet[1]-18){reset(false);tip('Você saiu do mapa. De volta ao apoio.')}
      }
      if(shot)advanceShot();
      if(clock>tipUntil&&q('feedback').textContent)q('feedback').textContent='';
    }
    function draw(delta){
      const s=S[kind],pos=P.eye(p,height());
      camera.position.copy(pos);
      camY=p.ground?camY+(p.feet.y-camY)*(1-Math.exp(-delta*26)):p.feet.y;
      camera.position.y+=camY-p.feet.y;
      WorldView.look(camera,p.look);
      const following=mode===0&&shot;
      if(following&&!shot.path.parts){
        const path=shot.path,t=Math.min(shot.age,path.time),to=path.at(t);
        camera.position.copy(path.at(Math.max(0,t-P.timing.follow)));
        if(t>.005)camera.lookAt(to);
      }
      if(fly.enabled){camera.position.copy(fly.position);WorldView.look(camera,fly.look)}
      if(model)wallGuide.view(camera);
      const guide=guided()&&!shot&&!fly.enabled&&!model;
      let preview=null;
      if(!fly.enabled&&!model&&((guide&&trajectory)||(s.type==='wall'&&!shot))){
        const key=[kind,...pos.toArray(),...p.look,conf.level,conf.banks,conf.spin,conf.slow].join('/');
        if(key!==cache?.key)cache={key,path:P.simulate(m,pos,p.look,kind,conf)};
        preview=cache.path;
      }
      const coaching=!!wallGuide&&mode===1&&(guide||model);
      q('plan').hidden=!coaching;
      const equipped=anim.state==='idle';
      const aligned=coaching&&wallGuide.update(p,conf,preview,model,equipped);
      fx.draw(l,guide,preview,shot,kind,fly.path,clock,coaching?wallGuide.ref:null,aligned,model);
      audio.update(camera,shot);
      renderer.render(world.scene,camera);
      if(!following&&!fly.enabled&&!model)hands.render(p,kind,delta,anim);
      anim.dx=anim.dy=0;
      const show=mode===1&&!shot&&!fly.enabled&&!model;
      q('aim').hidden=!show;q('dot').hidden=!!following||fly.enabled||model;
      q('feedback').hidden=model;
      const distance=p.feet.distanceTo(new T.Vector3(...l.feet));
      if(show){
        const ref=P.direction(T,...l.angle).add(camera.position).project(camera);
        q('aim').style.left=P.clamp(ref.z>1?(wrap(l.angle[0]-p.look[0])>0?98:2):50+50*ref.x,2,98)+'%';
        q('aim').style.top=P.clamp(ref.z>1?50:50-50*ref.y,3,97)+'%';
      }
      const text=(id,msg)=>{const el=q(id);if(el.textContent!==msg)el.textContent=msg};
      text('head',(model?'Exemplo':fly.enabled?'Noclip':modes[mode])+'  /  '+s.name);
      const beacon=q('beacon'),landing=fly.path?.hit;
      q('bow').hidden=fly.enabled||coaching;
      q('flight').hidden=model;
      beacon.hidden=!landing;
      const destination=kind==='parede'?'sua base':'queda';
      text('flight',fly.enabled?'N  Voltar'+(landing?'    B  Centralizar '+destination:''):'N  Noclip'+(shot?.path.hit||mode===1||mode===3?'    B  Ver '+destination:''));
      if(landing){
        const point=fly.path.end.clone().project(camera);
        const behind=point.z>1;
        beacon.style.left=P.clamp(50+(behind?-50:50)*point.x,8,92)+'%';
        beacon.style.top=P.clamp(behind?89:50-50*point.y,12,89)+'%';
        const time=shot?Math.max(0,shot.path.time-shot.age):fly.path.time;
        text('beacon',(behind?'Atrás':!shot?'Previsão':time?'Queda':'Impacto')+' · '+num(camera.position.distanceTo(fly.path.end))+' m'+(time?' · '+num(time)+' s':''));
      }
      if(fly.enabled){text('hint','WASD voar · Espaço subir · X descer · Shift acelerar');return}
      if(coaching){
        q('aim').dataset.label=aligned?(equipped?'Clique para erguer':'Equipando…'):'Mire aqui';
        text('hint',model?'H  Voltar à minha mira':(l.goal||'Encaixe a parede na marca verde.')+'   ·   H  Ver parede pronta');
        return;
      }
      delete q('aim').dataset.label;
      const actual=config({kind,conf});
      const msg=mode===0?(shot?'Trajetória e ativação':clock<P.timing.approach?'Apoio em '+l.from:'Alinhe a mira · '+config(l)):
        show?(distance>P.limits.position?'Volte '+num(distance)+' m ao apoio · V reposiciona':
          (l.duck&&p.duck<.9?'Agache · ':'')+'Alinhe o centro ao círculo verde · '+config(l)+' · G trajetória'):
        mode===3?'1 / 2 habilidade · P salvar · R reiniciar · Esc pausar':'';
      text('hint',wallGuide&&mode===1&&shot?'R  Repetir   ·   H  Comparar com a parede correta':msg);
      if(s.type==='bow'){
        const target=q('bow');
        if(!target.querySelector('meter'))target.innerHTML='<meter min="0" max="1"></meter><span></span>';
        target.firstChild.value=anim.charge;
        target.lastChild.textContent=anim.state==='equip'?'Equipando…':actual;
      }else text('bow',anim.state==='equip'?'Equipando…':actual);
    }
    function frame(now){
      if(!active||dead)return;
      const delta=Math.min(.25,(now-then)/1000);then=now;acc+=delta;
      while(acc>=dt){tick();acc-=dt}
      draw(delta);raf=requestAnimationFrame(frame);
    }
    function edit(){
      if(mode!==3||!last){tip('No modo livre, espere o impacto antes de salvar.');return}
      pause();form.hidden=false;
      form.innerHTML=`<label>Nome do pixel<input required name="name" maxlength="60" placeholder="Ex. Cobertura na entrada"></label>
        <label>Lado<select name="side">${[l.side,l.side==='Ataque'?'Defesa':'Ataque'].map(t=>'<option>'+t+'</option>').join('')}</select></label>
        <label>Região<input required name="site" value="${esc(l.site)}" maxlength="24"></label>
        <label>Origem<input required name="from" maxlength="35" value="${esc(l.from)}"></label>
        <label>Destino<input required name="to" maxlength="35" value="${esc(l.to)}"></label>
        <label>Objetivo ou instrução<input name="goal" maxlength="150"></label>
        <button class="primary">Salvar pixel</button><button type="button" data-action="cancel">Cancelar</button>`;
      form.querySelector('input').focus();form.scrollIntoView({block:'nearest'});
    }
    on(form,'submit',e=>{
      e.preventDefault();if(!last)return;
      const data=Object.fromEntries(new FormData(form));
      const item={...data,id:'meu-'+Date.now(),map:l.map,feet:last.feet.toArray(),angle:last.angle,conf:last.conf,
        kind:last.kind,target:last.target,eyeHeight:last.eyeHeight,duck:last.duck};
      const shotCanvas=document.createElement('canvas');
      shotCanvas.width=400;shotCanvas.height=225;
      camera.position.set(...item.feet);camera.position.y+=item.eyeHeight-item.duck*P.player.crouch;
      WorldView.look(camera,item.angle);renderer.render(world.scene,camera);
      shotCanvas.getContext('2d').drawImage(canvas,0,0,400,225);
      item.preview=shotCanvas.toDataURL('image/webp',.7);
      store.own.unshift(item);save();
      if(!storageOk){store.own.shift();return}
      form.hidden=true;last=null;
      if(document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{});
      location.hash='#pixels/'+item.id;toast('Pixel salvo em Meus pixels.');
    });
    on(root,'click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b===go){play();return}
      if(b.dataset.mode!==undefined){choose(Number(b.dataset.mode));return}
      switch(b.dataset.action){
        case 'model':play();toggleModel();break;
        case 'fly':case 'landing':play();inspect(b.dataset.action==='landing');break;
        case 'full':
          if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
          else stage.requestFullscreen?.().catch(()=>toast('Tela cheia indisponível.'));
          break;
        case 'prefs':options.hidden=!options.hidden;if(!options.hidden){prefsUI();options.scrollIntoView({block:'nearest'})}break;
        case 'defaults':for(const k of Object.keys(prefs))delete prefs[k];audio?.volume(65);save();prefsUI();resize();break;
        case 'pause':pause();break;
        case 'reset':if(ready){reset(false);if(!active)play()}break;
        case 'cancel':form.hidden=true;break;
      }
    });
    on(options,'input',e=>{
      if(e.target.name==='volume'){q('volume').textContent=e.target.value+'%';audio?.volume(+e.target.value)}
    });
    on(options,'change',e=>{
      const input=e.target;
      if(input.type==='color')prefs.ret=input.value;
      else if(input.value) prefs[input.name]=P.clamp(+input.value,+input.min,+input.max);
      prefsUI();save();resize();
    });
    on(document,'keydown',e=>{
      if(!active&&e.code==='KeyH'&&ready&&mode===1&&wallGuide&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&
        !e.target.closest('input,textarea,select,[contenteditable]')){
        e.preventDefault();play();toggleModel();return;
      }
      if(!active)return;
      const k=e.code;
      if(k==='Escape'){pause();return}
      if(!/^(Key[WASDFREGCQVZXPNBH]|Digit[12]|Arrow\w+|Space|Shift\w+|Control\w+)$/.test(k))return;
      e.preventDefault();if(e.repeat)return;
      keys.add(k);
      if(k==='KeyR'){reset(false);return}
      if(k==='KeyH'){toggleModel();return}
      if(model)return;
      if(k==='KeyN'||k==='KeyB'){inspect(k==='KeyB');return}
      if(fly.enabled)return;
      if(mode===0)return;
      if(k==='KeyV'&&mode===1){p.feet.set(...l.feet);p.vel.set(0,0,0);camY=p.feet.y}
      if(k==='KeyF')begin();
      if(k==='KeyC')change();
      if(k==='KeyZ'){stateOf('cancel');nextKind=null}
      if(k==='KeyG'&&mode===1)trajectory=!trajectory;
      if(k==='KeyP'&&mode===3)edit();
      if(k.startsWith('Digit')&&mode===3){
        nextKind=skills[Number(k.at(-1))-1];stateOf('cancel');
      }
    });
    on(document,'keyup',e=>{keys.delete(e.code);if(e.code==='KeyF')release()});
    on(canvas,'contextmenu',e=>e.preventDefault());
    on(canvas,'pointerdown',e=>{
      if(!active||model)return;
      if(e.button===2){
        if(kind==='parede')keys.add('turn');else change();
        return;
      }
      if(e.button!==0)return;
      if(document.pointerLockElement===canvas)begin();
      else drag={x:e.clientX,y:e.clientY,moved:false};
    });
    on(document,'pointerup',e=>{
      if(e.button===2){keys.delete('turn');return}
      if(e.button!==0)return;
      if(drag&&!drag.moved)begin();
      drag=null;release();
    });
    on(document,'mousemove',e=>{
      if(!active)return;
      if(document.pointerLockElement===canvas){
        const gain=P.player.sensitivity*sensitivity();
        adjust(e.movementX*gain,e.movementY*gain);
      }else if(drag){
        adjust((e.clientX-drag.x)*.14,(e.clientY-drag.y)*.14);
        drag={x:e.clientX,y:e.clientY,moved:true};
      }
    });
    on(document,'pointerlockchange',()=>{if(document.pointerLockElement!==canvas&&active)pause()});
    on(window,'blur',pause);
    const observer=new ResizeObserver(resize);observer.observe(stage);
    choose(mode);
    stage.style.backgroundImage='url("'+(l.preview||'assets/previews/'+l.id+'.webp')+'")';
    async function init(){
      try{
        m=await MapKit.load(l.map,x=>{
          if(dead)return;
          q('load').querySelector('progress').value=x;
          q('load').querySelector('span').textContent=(x<.35?'Carregando mapa':'Preparando colisões')+' · '+Math.round(x*100)+'%';
        });
        if(dead)return;
        T=m.T;renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
        renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.25));
        world=WorldView.sceneFor(m,renderer,new T.Vector3(...l.feet));
        camera=new T.PerspectiveCamera(70,1,.04,290);
        hands=makeHands(T,renderer);fx=makeEffects(T,world.scene);fly=flightCamera(m,P);audio=makeTrainingSound();
        if(l.kind==='parede')wallGuide=makeWallGuide(m,l,root);
        reset();ready=true;resize();
        flightMenu();
        q('load').hidden=true;go.hidden=false;
      }catch(err){
        if(dead)return;
        console.error(err);
        q('load').textContent='Não foi possível abrir o 3D. '+err.message;
        const retry=document.createElement('button');
        retry.textContent='Tentar novamente';retry.className='secondary';retry.onclick=render;q('load').append(retry);
      }
    }
    init();
    return ()=>{
      dead=true;active=false;controller.abort();cancelAnimationFrame(raf);observer.disconnect();
      if(document.pointerLockElement===canvas)document.exitPointerLock();
      hands?.dispose();fx?.dispose();audio?.dispose();world?.dispose();renderer?.dispose();renderer?.forceContextLoss();
    };
  }
  return {start};
})();
