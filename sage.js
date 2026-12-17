'use strict';
const Sage = (() => {
  const patch='13.11', maps=['Abyss','Bind','Corrode','Haven','Lotus','Summit','Sunset','Técnica'];
  const modes={
    salto:{name:'Crouch jump',ic:'move',title:'Suba na caixa',levels:['Salto reto','Ajuste lateral','Caixa alta'],
      steps:['Alinhe a caixa e avance com W.','Salte com Espaço na faixa verde. Segure Shift ou Ctrl ainda na subida.','Solte W no topo. Levante depois de pousar.'],cue:'Aterrisse na caixa sem usar a parede.'},
    caixa:{name:'Parede na caixa',ic:'gem',title:'Ganhe altura',levels:['Caixa larga','Borda lateral','Apoio estreito'],
      steps:['Avance com W, pule com Espaço e segure Shift ou Ctrl. Solte W ao chegar.','Fique no centro e olhe para os pés. Deixe a faixa da barreira passar sob você.','Clique para erguer a parede. Suba junto, sem andar para fora dela.'],cue:'Pouse na caixa e suba com a barreira.'},
    gelo:{name:'Pixel de gelo',ic:'target',title:'Acerte o centro',levels:['Lançamento direto','Por cima da caixa','Um quique'],
      steps:['Use a marca verde como destino. Mantenha os pés no mesmo lugar.','Mova a mira para ajustar a parábola. Clique para lançar.','Veja o erro em metros. Use R para repetir e retire a guia quando acertar.'],cue:'Faça a orbe cair dentro do círculo.'},
    parede:{name:'Pixel de parede',ic:'scan',title:'Feche a passagem',levels:['Frontal','Giro de 90°','Diagonal'],
      steps:['Olhe para o chão entre os pilares. Centralize a prévia na faixa verde.','Use C para girar 90°. Para ajustar o ângulo, segure o botão direito e mova o mouse ou use Q e E.','Clique para erguer os quatro segmentos. Corrija o centro e o giro.'],cue:'Encaixe os quatro blocos na faixa.'},
  };
  const names=['Pendente','Funcionou','Rever pixel'];
  const path=()=>location.hash.slice(1).split('/');
  const currentClip=()=>sageClips.find(c=>c.id===path()[2]);
  const currentMap=()=>maps.find(m=>slug(m)===path()[2]);
  const slug=t=>t==='Técnica'?'tecnica':t.toLowerCase();
  const locate=i=>sageClips.find(c=>c.id===i);
  const action=(op,text,value='',cls='')=>`<button type="button" class="${cls}" data-sage="${op}" data-val="${value}">${text}</button>`;
  let type='Todos',review=false,stop=null;
  const shelf=()=>state.sage??={notes:{},scores:{},layouts:{}};
  const note=c=>shelf().notes[c.id]||{};
  const status=c=>note(c).patch===patch?note(c).state||0:note(c).state?2:0;
  const date=t=>t.split('-').reverse().join('/');
  function page(){
    const clips=path()[1]==='videos',map=path()[1]==='mapa';
    return `<section class="sage-page">
      <div class="sage-top"><div><div class="eyebrow">${icon('gem',16)} Sentinela</div><h1>Sage</h1></div>
      <div class="sg-tabs">
        <a href="#sage" ${!clips&&!map?'aria-current="page"':''}>${icon('target',17)} Treino 3D</a>
        <a href="#sage/mapa" ${map?'aria-current="page"':''}>${icon('gem',17)} Pixels no mapa</a>
        <a href="#sage/videos" ${clips?'aria-current="page"':''}>${icon('library',17)} Vídeos por mapa <small>${sageClips.length}</small></a>
      </div></div>
      ${clips?videoLibrary():map?MapPractice.page():court()}
    </section>`;
  }
  function clipCard(c){
    return `<article class="sg-card">
      <button data-sage="video" data-val="${c.id}" aria-label="Assistir · ${esc(c.title)}">
        <span class="thumb"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${c.id}/mqdefault.jpg"><span class="play">${icon('play',17)}</span><small>${stamp(c.duration)}</small></span>
        <span class="vtext"><small>${c.map} · ${c.type}</small><b>${esc(c.label)}</b>
        <span>${esc(c.author)} · ${date(c.date)}</span></span>
      </button>
      ${Lineups.lessons.some(l=>l.id===c.id)?`<a href="#sage/mapa/${c.id}" class="mp-badge">Treinar no mapa ↗</a>`:''}
      ${status(c)?`<span class="sg-state s${status(c)}">${names[status(c)]}</span>`:''}
    </article>`;
  }
  function videoLibrary(){
    const map=currentMap();
    return `<div class="sg-meta"><span>Competitivo · Ato 6 · Atualização ${patch}</span><a href="https://playvalorant.com/pt-br/news/game-updates/valorant-patch-notes-13-08/" target="_blank" rel="noopener">Rotação conferida em 17/12/2026 ${icon('external',14)}</a></div>
      <div class="sg-maps">${['Todos',...maps].map(m=>`<a href="#sage/videos${m==='Todos'?'':'/'+slug(m)}" ${(map||'Todos')===m?'aria-current="page"':''}>${m}</a>`).join('')}</div>
      <div class="chips" id="sg-filters">
        ${['Todos','Parede','Gelo','Salto'].filter(t=>t==='Todos'||!map||sageClips.some(c=>c.type===t&&c.map===map)).map(t=>action('type',t==='Todos'?'Tudo':t,t,type===t?'selected':'')).join('')}
        ${action('review',icon('save',15)+'Rever pixel','',review?'selected':'')}
        <small id="sg-count"></small>
      </div>
      <p class="sg-info">Ordem de publicação, do mais recente ao mais antigo. Abra um vídeo para anotar o pixel e registrar seu teste em uma personalizada. ${map==='Corrode'?'Os vídeos de Corrode foram publicados após a mudança de rotas da 13.08.':''}</p>
      <div class="video-grid" id="sg-results"></div>
      <p class="sg-info">Seleção manual. A data de publicação não garante que o pixel funciona nesta versão. Os tutoriais de salto mais antigos são referências de movimento. <a target="_blank" rel="noopener" href="https://playvalorant.com/pt-br/news/game-updates/valorant-patch-notes-13-11/">Notas da 13.11 ↗</a></p>`;
  }
  function updateLibrary(){
    const map=currentMap();
    const entries=sageClips.filter(c=>(!map||map===c.map)&&(type==='Todos'||type===c.type)&&(!review||status(c)===2));
    $('#sg-results').innerHTML=entries.map(clipCard).join('')||`<div class="empty">Nenhum vídeo marcado para revisão neste filtro. ${action('clear','Limpar filtros','','secondary')}</div>`;
    $('#sg-count').textContent=entries.length+' vídeo'+(entries.length===1?'':'s');
    document.querySelectorAll('#sg-filters button').forEach(b=>{
      const on=b.dataset.sage==='type'?type===b.dataset.val:review;
      b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on);
    });
  }
  function video(c){
    if(!c)return;
    const memo=note(c),matched=Lineups.lessons.some(l=>l.id===c.id);
    const drill=c.type==='Gelo'?'gelo':c.type==='Parede'?'parede':c.id==='f7xaAWfmZzg'?'salto':'caixa';
    const link=(m,title)=>`<a class="primary" href="#sage/${m}/${c.id}">${title} ${icon('arrow',15)}</a>`;
    modal(esc(c.label),c.map+' · '+c.type+' · '+date(c.date),
     `<iframe title="${esc(c.title)}" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${c.id}?autoplay=1&amp;playsinline=1&amp;rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <p class="original-title">${esc(c.author)} · ${esc(c.title)}</p>
      ${c.date<'2026'?blurb('Tutorial anterior a 2026','Use apenas a sequência de teclas como referência. Confira o posicionamento no jogo.','alert'):''}
      ${blurb('Teste em uma personalizada',esc(c.task))}
      <div class="sg-note"><h3>Meu teste no jogo · ${patch}</h3><div class="chips">
      ${names.map((label,i)=>action('mark',label,i,i===status(c)?'selected':'')).join('')}</div>
      <label>Anotação local<textarea maxlength="550" rows="3" placeholder="Onde ficar, onde mirar e qual passagem cobriu…">${esc(memo.text||'')}</textarea></label>
      <p class="muted">${matched?'O treino no mapa usa seu maps.zip. Posição e mira estimadas pelo vídeo.':'O pátio é genérico. Ajuste a geometria no editor.'} Os resultados do simulador não marcam o pixel como validado.</p>
      ${action('pixel',icon('target',16)+' Treinar com minha captura',c.id,'secondary')}</div>`,
      `<a href="https://www.youtube.com/watch?v=${c.id}" target="_blank" rel="noopener" class="more">YouTube ${icon('external',15)}</a>
      <div class="sg-links">${matched?link('mapa','Treinar no mapa'):drill==='parede'?`<a href="#sage/caixa/${c.id}" class="secondary">Na caixa</a>`:''}${matched?'':link(drill,'Treinar em 3D')}</div>`,'wide sg-modal');
    const noteEl=$('.sg-note');
    const persist=()=>{shelf().notes[c.id]={state:Number(noteEl.querySelector('.selected').dataset.val),text:noteEl.querySelector('textarea').value,patch};save();if($('#sg-results'))updateLibrary()};
    noteEl.addEventListener('input',persist);
    noteEl.addEventListener('click',e=>{
      if(e.target.closest('[data-sage="pixel"]')){PixelTrainer.open(c.id,c.map+' · '+c.label);return}
      const b=e.target.closest('button[data-sage="mark"]');
      if(!b)return;
      updateOptions(b);persist();
    });
  }
  function modeId(){return Object.hasOwn(modes,path()[1])?path()[1]:'salto'}
  function court(){
    const mode=modeId(),m=modes[mode],c=currentClip();
    const isWall=mode==='parede'||mode==='caixa';
    const related=sageClips.filter(v=>mode==='salto'||mode==='caixa'?v.type==='Salto':v.type===(isWall?'Parede':'Gelo')).slice(0,3);
    return `<div class="sg-modes">${Object.entries(modes).map(([id,item])=>`<a href="#sage/${id}" ${mode===id?'aria-current="page"':''}>${icon(item.ic,17)}${item.name}</a>`).join('')}</div>
    ${c?`<div class="sg-ref"><div><b>${c.map} · ${esc(c.label)}</b> <span>${esc(note(c).text||c.task)}</span></div>${action('video',icon('play',16)+' Ver vídeo',c.id,'secondary')}</div>`:''}
    <div class="sg-layout">
     <section class="sg-stage">
      <div class="sg-play" id="sg-play">
        <canvas tabindex="0" aria-label="Cenário tridimensional de treino"></canvas>
        <div class="sg-hud">
          <div class="sg-level" id="sg-level">Pátio 01</div>
          <div id="sg-stats"></div>
          <div class="sg-reticle"></div>
          <div id="sg-message" aria-live="polite"></div>
        </div>
        <div id="sg-door">${action('start',icon('play',17)+'Iniciar prática','','primary')}</div>
        <div class="sg-touch">
          <div class="sg-pad">${['left','up','down','right'].map((k,i)=>action('hold',['←','↑','↓','→'][i],k)).join('')}</div>
          <div>${action('hold','Agachar','low')}${action('jump','Pular')}${isWall?action('rotate','Girar'):''}${mode!=='salto'?action('cast','Usar'):''}${action('reset','↻')}</div>
        </div>
        <button class="sg-exit" data-sage="pause" aria-label="Pausar">Ⅱ</button>
      </div>
      <div class="sg-tools">
        ${action('reset',icon('refresh',16)+'Repetir <kbd>R</kbd>')}
        <label><input type="checkbox" id="sg-guide" checked> Guia visual</label>
        ${action('edit',icon('levels',16)+'Ajustar cenário')}
        <button data-sage="full" aria-label="Tela cheia" title="Tela cheia">${icon('expand',18)}</button>
      </div>
      <div class="sg-editor" hidden></div>
     </section>
     <aside class="sg-coach">
       <div class="eyebrow">Objetivo</div><h2>${m.title}</h2>
       <label class="difficulty">Variação<select id="sg-lvl">${m.levels.map((t,i)=>`<option value="${i}">0${i+1} · ${t}</option>`).join('')}</select></label>
       <ol>${m.steps.map(x=>`<li>${x}</li>`).join('')}</ol>
       <div id="sg-outcome"></div>
       <details><summary>Controles e sensibilidade ${icon('down',15)}</summary>
        <p>WASD para mover. Mire com o mouse ou as setas. Use Espaço para pular e Shift ou Ctrl para agachar. Prefira Shift para evitar o atalho Ctrl + W do navegador. Clique ou pressione F para usar a habilidade. C gira a parede. Q e E fazem o ajuste fino. R reinicia e Esc pausa.</p>
        <p>Sem captura do cursor, arraste para mirar. No celular, toque e segure as setas e deslize no cenário. A mira usa a sensibilidade do perfil como ponto de partida.</p>
        <label>Multiplicador do mouse <output id="sg-mult"></output><input id="sg-gain" type="range" min=".5" max="5" step=".1" value="${shelf().gain||1}"></label>
       </details>
       ${action('pixel',icon('target',16)+' Treinar com minha captura','','sg-pixel-link')}
     </aside>
    </div>
    <div class="sg-info sg-caveat">${icon('info',16)}<span>Simulação independente com escala e física aproximadas. Valide o pixel em uma personalizada. Se sentir dor, pare e reveja os vídeos.</span></div>
    <div class="heading"><h2>Referências em vídeo</h2><a class="more" href="#sage/videos">Ver os ${sageClips.length} ${icon('arrow',16)}</a></div>
    <div class="video-grid">${related.map(clipCard).join('')}</div>`;
  }
  function mount(){
    const root=$('.sage-page');
    if(!root)return;
    shelf();
    if($('#mp-view'))stop=MapPractice.mount();
    else if($('#sg-results')){type='Todos';review=false;updateLibrary()}
    else stop=setupLab(root,modeId(),modes[modeId()],currentClip(),shelf());
    root.addEventListener('click',e=>{
      const b=e.target.closest('[data-sage]');
      if(!b)return;
      const {sage:op,val}=b.dataset;
      if(op==='type'){type=val;updateLibrary()}
      if(op==='review'){review=!review;updateLibrary()}
      if(op==='clear'){review=false;type='Todos';updateLibrary()}
      if(op==='video'){stop?.pause();video(locate(val))}
      if(op==='pixel'){
        stop?.pause();
        const c=currentClip();
        PixelTrainer.open(c?.id||'livre-'+modeId(),c?c.map+' · '+c.label:modes[modeId()].name);
      }
    });
  }
  function dispose(){stop?.();stop=null}
  return {page,mount,dispose};
})();
