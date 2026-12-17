'use strict';
let threeReady;
function loadThree(){
  if(window.THREE)return Promise.resolve();
  if(threeReady)return threeReady;
  threeReady=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='assets/three.js';script.onload=resolve;script.onerror=()=>{threeReady=null;reject(new Error('Falha ao carregar 3D'))};
    document.head.appendChild(script);
  });
  return threeReady;
}
function setupLab(root,mode,lesson,clip,store) {
  const P=Practice,wrap=$('#sg-play'),canvas=wrap.querySelector('canvas'),door=$('#sg-door');
  const startButton=door.querySelector('button'),outcome=$('#sg-outcome'),message=$('#sg-message');
  const editor=$('.sg-editor'),select=$('#sg-lvl'),guide=$('#sg-guide');
  const controller=new AbortController(),on=(el,ev,fn,opts={})=>el.addEventListener(ev,fn,{...opts,signal:controller.signal});
  const touch=matchMedia('(pointer: coarse)').matches;
  const keymap={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ControlLeft:'low',ControlRight:'low',ShiftLeft:'low',ShiftRight:'low',
    ArrowLeft:'turnL',ArrowRight:'turnR',ArrowUp:'lookU',ArrowDown:'lookD',KeyQ:'spinL',KeyE:'spinR'};
  const isWall=mode==='caixa'||mode==='parede',baseKey=(clip?.id||'livre')+':'+mode;
  let level=Number(store[baseKey]||0),layout,layoutKey,s,view,dirty=true,active=false,disposed=false,raf=0,last=0,banked=0;
  let area=null,request=0;
  let keys={},drag=null,rotate=false,everStarted=false,recorded=false,score;
  const down=new Set(),pointers=new Map();
  select.value=String(level);
  guide.checked=store.guide!==false;
  function meter(){
    $('#sg-stats').textContent=score.wins+' / '+score.total+' acertos';
  }
  function logResult(){
    if(!s.result||recorded)return;
    recorded=true;
    score.total++;if(s.result.ok)score.wins++;
    score.row=s.result.ok?score.row+1:0;
    score.best=Math.max(score.row,score.best);
    score.last=s.result.detail;
    save();meter();
    outcome.innerHTML=`<b>${s.result.ok?'Acerto':'Ajuste'}</b><p>${s.result.detail}</p><small>Melhor sequência · ${score.best}</small>`;
  }
  function reset(){
    s=P.create(mode,level,layout,area);recorded=false;dirty=true;keys={};down.clear();pointers.clear();
    message.className='';
    const side=layout.bounceX<0?'esquerda':'direita';
    outcome.innerHTML=`<b>${layout.bank?'Quicar na placa laranja':lesson.levels[level]}</b><p>${layout.bank?'Bata primeiro na placa à '+side+'. A orbe precisa cair no círculo.':lesson.cue}</p><small>Melhor sequência · ${score.best}</small>`;
    $('#sg-level').textContent=(area?'Área local':'Pátio 0'+(level+1))+(store.layouts[layoutKey]?' · Ajustado':'');
    meter();
  }
  const models=mode==='gelo'||mode==='parede';
  async function loadLayout(){
    const ticket=++request;
    startButton.disabled=true;
    const key=baseKey+':'+level;
    let local=null;
    if(models){
      try{local=await practiceFile('obj:'+key)}catch{}
    }
    if(disposed||ticket!==request)return;
    area=local;
    configure();
    if(view)startButton.disabled=false;
  }
  function configure(){
    layoutKey=baseKey+':'+level;
    layout=store.layouts[layoutKey]||P.defaults(mode,level);
    const scoreKey=layoutKey+':'+JSON.stringify(layout)+(area?':'+area.id:'');
    score=store.scores[scoreKey]??={total:0,wins:0,row:0,best:0};
    reset();
    if(view){view.dispose();view=createCourt(canvas,s)}
    editor.hidden=true;
  }
  function modelPanel(){
    return '<details class="sg-model"><summary>Área 3D própria (.obj) '+icon('down',15)+'</summary>'+
      '<p>Use um modelo seu ou autorizado. Ele substitui os obstáculos desta variação e fica neste navegador. A placa de quique é opcional. Ajuste o alvo para um ponto livre.</p>'+
      '<p>Em metros, Y para cima, −Z à frente. Pés em (0, 0, 0). Limites de X entre −9 e 9 e Z entre −17 e 5. Use um objeto por bloco apoiado no chão. A colisão usa um prisma por objeto, sem vãos internos. Sem texturas. Máximo de 4 MB.</p>'+
      '<div class="sg-links"><a href="assets/patio-exemplo.obj" download>Baixar exemplo</a>'+
      '<button type="button" class="secondary sg-import">'+(area?'Trocar área':'Importar OBJ')+'</button>'+
      (area?'<button type="button" class="sg-remove">Remover área</button>':'')+
      '</div><input hidden type="file" accept=".obj"><p role="status"></p></details>';
  }
  function modelEvents(){
    const file=editor.querySelector('[type=file]'),report=editor.querySelector('[role=status]');
    const upload=editor.querySelector('.sg-import'),remove=editor.querySelector('.sg-remove');
    const key=layoutKey;
    upload.onclick=()=>file.click();
    async function change(source){
      upload.disabled=true;
      if(remove)remove.disabled=true;
      try{
        const model=source?await PracticeArea.fromFile(source):null;
        if(disposed||!file.isConnected||key!==layoutKey)return;
        try{await practiceFile('obj:'+key,model)}
        catch{throw Error('O navegador não conseguiu salvar a área. Confira o espaço e o acesso ao armazenamento local.')}
        if(disposed||key!==layoutKey)return;
        area=model;configure();
        toast(model?'Área local carregada. Confira a posição do alvo.':'Pátio restaurado.');
      }catch(err){report.textContent=err.message}
      finally{upload.disabled=false;if(remove)remove.disabled=false;file.value=''}
    }
    file.onchange=()=>{if(file.files.length)change(file.files[0])};
    if(remove)remove.onclick=()=>{if(confirm('Remover a área 3D desta variação?'))change(null)};
  }
  function edit(){
    pause();
    editor.hidden=!editor.hidden;
    if(editor.hidden)return;
    const limits={
      range:['Distância',s.jump?3:mode==='gelo'?4:3,mode==='gelo'?11:6,.1],
      side:['Deslocamento lateral',-2.5,2.5,.1],
      height:[s.jump?'Altura da caixa':'Altura do obstáculo',s.jump?.91:0,s.jump?1.15:2.1,.01],
      width:['Largura da caixa',2,4,.1],
      angle:['Giro do alvo',-90,90,5],
      corner:['Quina lateral',-3,3,.1],
      bounceX:['Distância até a placa',3.4,5,.1]
    };
    const field=(k)=>{
      const [title,min,max,step]=limits[k];
      return `<label>${title}<span><input name="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${k==='bounceX'?Math.abs(layout[k]):layout[k]}"><output></output></span></label>`;
    };
    editor.innerHTML=`<h3>Ajustar cenário</h3><p>Use medidas aproximadas. O ajuste fica salvo para esta variação${clip?' deste vídeo':''}.</p>
      <form>${Object.keys(layout).filter(k=>limits[k]&&!(area&&['height','corner'].includes(k))).map(field).join('')}
      ${'bank' in layout?`<label class="sg-bank"><input name="bank" type="checkbox" ${layout.bank?'checked':''}> Exigir quique na placa</label>
      <label class="sg-bank"><input name="mirror" type="checkbox" ${layout.bounceX<0?'checked':''}> Placa à esquerda</label>
      <p>Se a distância ficar grande demais para o lançamento, avance com W ou aproxime o alvo.</p>`:''}
      ${!area&&'corner' in layout?'<p>A quina prolonga o pilar esquerdo com valores negativos ou o direito com positivos. Use zero para retirar.</p>':''}
      <div class="sg-links"><button type="button" class="secondary" data-sage="defaults">Restaurar</button><button class="primary">Aplicar</button></div></form>${models?modelPanel():''}`;
    if(models)modelEvents();
    const form=editor.querySelector('form');
    const display=()=>form.querySelectorAll('[type=range]').forEach(r=>{
      r.nextElementSibling.textContent=Number(r.value).toLocaleString('pt-BR')+(r.name==='angle'?'°':' m');
    });
    form.oninput=display;display();
    form.onsubmit=e=>{
      e.preventDefault();
      const custom={};
      for(const k of Object.keys(layout)){
        const el=form.elements.namedItem(k);
        custom[k]=!el?layout[k]:el.type==='checkbox'?el.checked:el.valueAsNumber;
      }
      if(form.elements.namedItem('mirror')?.checked)custom.bounceX*=-1;
      store.layouts[layoutKey]=custom;save();configure();
    };
  }
  function pause(){
    if(disposed)return;
    active=false;keys={};rotate=false;drag=null;down.clear();pointers.clear();
    wrap.classList.remove('playing');
    if(document.pointerLockElement===canvas)document.exitPointerLock();
    if(everStarted)startButton.innerHTML=icon('play',16)+'Retomar';
    dirty=true;
  }
  function play(){
    if(!view||disposed)return;
    active=true;everStarted=true;wrap.classList.add('playing');
    editor.hidden=true;canvas.focus({preventScroll:true});
    const r=wrap.getBoundingClientRect();
    if(r.top<0||r.bottom>innerHeight)wrap.scrollIntoView({block:'center'});
    if(!touch&&canvas.requestPointerLock){
      try{canvas.requestPointerLock()?.catch(()=>{dirty=true})}catch{dirty=true}
    }
    last=0;dirty=true;
  }
  function activate(cmd){
    if(cmd==='reset'){reset();return}
    if(!active)return;
    if(cmd==='jump')P.jump(s);
    if(cmd==='cast')P.cast(s);
    if(cmd==='rotate'&&isWall)s.spin+=Math.PI/2;
    dirty=true;
  }
  function handleClick(e){
    const b=e.target.closest('[data-sage]');if(!b)return;
    const cmd=b.dataset.sage;
    if(cmd==='start')play();
    if(cmd==='pause')pause();
    if(cmd==='edit')edit();
    if(cmd==='defaults'){delete store.layouts[layoutKey];save();configure()}
    if(cmd==='full'){
      if(!document.fullscreenElement&&wrap.requestFullscreen)wrap.requestFullscreen().catch(()=>toast('Tela cheia indisponível neste navegador.'));
      else if(document.fullscreenElement)document.exitFullscreen();
    }
    if(cmd==='reset'||cmd==='rotate'||cmd==='cast')activate(cmd);
  }
  function press(e){
    if(!active||panel.open||e.metaKey||e.altKey)return;
    if(e.code==='Escape'){pause();return}
    if(!keymap[e.code]&&!['Space','KeyC','KeyF','KeyR'].includes(e.code))return;
    e.preventDefault();
    if(e.repeat||down.has(e.code))return;
    down.add(e.code);
    if(keymap[e.code])keys[keymap[e.code]]=true;
    else activate({Space:'jump',KeyC:'rotate',KeyF:'cast',KeyR:'reset'}[e.code]);
  }
  function release(e){
    down.delete(e.code);if(keymap[e.code])keys[keymap[e.code]]=false;
  }
  function mouse(dx,dy,speed){
    if(!active)return;
    if(isWall&&rotate)s.spin+=dx*speed*2;
    else P.aim(s,dx*speed,-dy*speed);
    if(Math.abs(dx)+Math.abs(dy)>1)s.hint='';
  }
  on(document,'mousemove',e=>{
    if(document.pointerLockElement===canvas)mouse(e.movementX,e.movementY,state.profile.sens*.07*P.rad*(store.gain||1));
  });
  on(canvas,'pointerdown',e=>{
    if(!active){play();return}
    if(e.button===2)rotate=true;
    if(document.pointerLockElement===canvas){
      if(e.button===0)activate('cast');return;
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,n:0};canvas.setPointerCapture(e.pointerId);
  });
  on(canvas,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId||document.pointerLockElement===canvas)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    mouse(dx,dy,.004*(store.gain||1));
    drag.x=e.clientX;drag.y=e.clientY;drag.n+=Math.hypot(dx,dy);
  });
  function releasePointer(e){
    if(drag?.id===e.pointerId){
      if(e.type==='pointerup'&&drag.n<6&&e.button===0)activate('cast');drag=null;
    }
    if(e.button===2)rotate=false;
    const held=pointers.get(e.pointerId);
    if(held){keys[held]=false;pointers.delete(e.pointerId)}
  }
  on(wrap,'pointerdown',e=>{
    const b=e.target.closest('.sg-touch button');if(!b)return;
    if(b.dataset.sage==='hold'){
      const k=b.dataset.val;keys[k]=true;pointers.set(e.pointerId,k);b.setPointerCapture(e.pointerId);
    }
    if(b.dataset.sage==='jump')activate('jump');
  });
  on(window,'pointerup',releasePointer);on(window,'pointercancel',releasePointer);
  on(canvas,'contextmenu',e=>e.preventDefault());
  on(window,'keydown',press);on(window,'keyup',release);
  on(window,'blur',pause);
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  on(document,'pointerlockchange',()=>{if(document.pointerLockElement!==canvas&&active)pause()});
  on(document,'fullscreenchange',()=>{dirty=true});
  on(select,'change',()=>{pause();level=Number(select.value);store[baseKey]=level;save();editor.hidden=true;loadLayout()});
  on(guide,'change',()=>{store.guide=guide.checked;save();dirty=true});
  const gain=$('#sg-gain'),displayGain=()=>$('#sg-mult').textContent=gain.value.replace('.',',')+'×';
  displayGain();on(gain,'input',()=>{store.gain=Number(gain.value);displayGain();save()});
  on(root,'click',handleClick);
  on(panel,'click',e=>{if(e.target.closest('a')?.hash===location.hash)closePanel()});
  const observer=new ResizeObserver(()=>{dirty=true});observer.observe(canvas);
  function hud(){
    let text='';
    if(s.result){
      const {headline,detail,ok}=s.result;
      message.className=ok?'hit':'miss';
      text=`<b>${headline}</b><span>${detail}</span><small>R · Repetir</small>`;
    }else if(active){
      if(s.hint)text=s.hint;
      else if(s.wall)text='Erguendo barreira…';
      else if(s.projectile)text='Orbe em movimento…';
      else if(s.boxReached)text='Solte W · Mire nos pés · Clique para subir';
      else if(s.jump)text=s.launch?(s.p.low?'Continue agachado até pousar':'Ctrl ou Shift · Agachar'):
        guide.checked&&Math.abs(s.config.range-s.p.z-1.38)<.65?'Pule agora · Segure Shift ou Ctrl no ar':'W · Avançar  Espaço · Saltar  Shift ou Ctrl · Agachar';
      else if(isWall)text=(!P.previewWall(s).valid?'Ajuste a mira no chão':('Giro '+Math.round(((s.spin-s.p.yaw)/P.rad%180+180)%180)+'°'))+' · C para girar · Clique para usar';
      else text=(layout.bank?'Rebata na placa laranja':'Acerte o círculo')+' · Clique para lançar';
      if(!touch&&!document.pointerLockElement)text+='<small>Arraste para mirar · Esc para pausar</small>';
    }
    if(text!==message.innerHTML)message.innerHTML=text;
  }
  function frame(now){
    if(disposed)return;
    raf=requestAnimationFrame(frame);
    if(!view||(!active&&!dirty))return;
    if(panel.open&&active)pause();
    if(active){
      banked+=Math.min(.1,Math.max(0,(now-(last||now))/1000));
      while(banked>=P.dt){
        const delta=P.dt*1.15;
        P.aim(s,delta*(!!keys.turnR-!!keys.turnL),delta*(!!keys.lookU-!!keys.lookD));
        if(isWall)s.spin+=delta*(!!keys.spinR-!!keys.spinL);
        P.tick(s,keys);banked-=P.dt;
      }
      logResult();
    }
    last=now;dirty=false;hud();view.draw(s,guide.checked);
  }
  Promise.all([loadLayout(),loadThree()]).then(()=>{
    if(disposed)return;
    view=createCourt(canvas,s);startButton.disabled=false;raf=requestAnimationFrame(frame);
  }).catch(()=>{
    if(!disposed)door.innerHTML='<p>Não foi possível iniciar o 3D. Confira se o WebGL está ativo e recarregue a página. <a href="#sage/videos">Ver vídeos</a></p>';
  });
  function stop(){
    pause();disposed=true;observer.disconnect();controller.abort();cancelAnimationFrame(raf);view?.dispose();
  }
  stop.pause=pause;
  return stop;
}
