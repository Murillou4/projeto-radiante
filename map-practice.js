'use strict';
const MapPractice=(()=>{
  const P=Physics,S=P.skills;
  const agents={Sova:['Iniciador','M3 20 20 3M16 3h5v5M4 5Q17 7 19 20L4 5ZM2 17l4 1 1 4'],
    Sage:['Sentinela','M12 2 3 12l9 10 9-10L12 2ZM3 12h18M12 2 8 12l4 10 4-10Z'],
    Iso:['Duelista','M3 7 12 2l9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M8 5l9 5v9']};
  const maps=Object.keys(Worlds),title=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const f={agent:'Sova',map:'ascent',side:'',kind:'',region:'',q:'',tab:'Todos'};
  const store=()=>state.pixels??={saved:[],log:[],own:[],prefs:{}};
  const all=()=>[...store().own,...Lineups.lessons];
  const src=l=>l.preview||'assets/previews/'+l.id+'.webp';
  const label=l=>l.preview?'Meu pixel':l.video!=null?'Com vídeo':'Simulador';
  const star=id=>store().saved.includes(id);
  const favorite=id=>`<button class="px-save" type="button" aria-label="${star(id)?'Remover dos favoritos':'Favoritar'}" aria-pressed="${star(id)}" data-star="${id}">${icon('save',18)}</button>`;
  function config(l){
    const c=l.conf;
    switch(S[l.kind].type){
      case 'bow':return `${c.level||0}/3 de carga · ${c.banks||0}× ricochete`;
      case 'wall':return c.spin%180?`Giro de ${Math.round(c.spin)}°`:'Sem girar';
      case 'orb':return l.map==='sunset'&&l.video!=null?'Um quique lateral':'Lançamento parado';
      case 'wave':return 'Trajeto em linha reta';
      case 'shield':return c.slow?'Avanço lento':'Avanço normal';
    }
  }
  function wallLine(l){
    const spin=Math.abs((l.conf.spin||0)%180);
    if(!spin)return 'De um lado ao outro · sem girar';
    if(spin===90)return 'Na direção da mira · C uma vez';
    return 'Gire '+Math.round(spin)+'° com Q ou E';
  }
  const goal=l=>l.goal||({
    spot:'Revele quem segura a passagem. Procure uma superfície com visão da rota.',
    choque:'Pressione a posição marcada para tirar o adversário da cobertura.',
    gelo:'Atrase a rotação com a área de lentidão no chão.',
    parede:'Feche a linha de visão da passagem com os blocos da barreira.',
    corte:'Atravesse a cobertura para debilitar quem está na rota.',
    escudo:'Cubra o avanço pelo corredor com a proteção móvel.'
  })[l.kind];
  function cues(l){
    const s=S[l.kind];
    return l.cues||[`Pare em ${l.from}. Confira o apoio no modo guiado.${l.duck?' Agache antes de executar.':''}`,
      `Direcione a mira para ${l.to}. Use a referência do círculo e a prévia da trajetória.`,
      s.type==='bow'?`Botão direito para os ricochetes. Segure o esquerdo e solte com ${l.conf.level||0} de 3 barras.`:
      s.type==='wall'?wallLine(l)+'. Encaixe os blocos na marca verde do piso e clique uma vez.':
      s.type==='shield'?'Escolha a velocidade com o botão direito. Clique para avançar.':'Clique para lançar sem mover os pés.'];
  }
  const diff=l=>l.conf.banks||l.conf.spin||l.id==='ioX1VJqL6OQ'?'Avançado':Math.abs(l.angle[1])>40||l.conf.level?'Intermediário':'Básico';
  const card=l=>{
    const a=`#pixels/${l.id}`,recent=store().log.find(x=>x.id===l.id);
    return `<article class="px-card">
      <a href="${a}" class="px-preview"><img loading="lazy" alt="Vista de ${esc(l.from)}" src="${esc(src(l))}">
        <span class="px-side ${l.side==='Ataque'?'atk':''}">${icon(l.side==='Ataque'?'swords':'shield',14)}${l.side}</span>
        <b>${title(l.map)} <i>/</i> ${esc(l.site)}</b></a>${favorite(l.id)}
      ${l.preview?'':`<button class="px-target" data-target="${l.id}" aria-pressed="false">${icon('target',14)} Ver destino</button>`}
      <div class="px-body"><small>${S[l.kind].name} <i>·</i> ${diff(l)}${l.video!=null?' · Com vídeo':''}</small>
        <h3><a href="${a}">${esc(l.name)}</a></h3>
        <p>${esc(l.from)} ${icon('arrow',14)} ${esc(l.to)}</p>
        <div class="px-last"><span>${esc(config(l))}</span><a href="${a}">Praticar em 3D ${icon('right',16)}</a></div>
        ${recent?`<small>Último treino · ${new Date(recent.date).toLocaleDateString('pt-BR')} · ${recent.ok?'Acerto':'Rever'}</small>`:''}
      </div></article>`;
  };
  let current,stop;
  function page(){
    const id=location.hash.split('/').at(-1);
    current=all().find(l=>l.id===id);
    if(current){f.agent=S[current.kind].agent;f.map=current.map;return room(current)}
    if(location.hash.startsWith('#sage/')){f.agent='Sage';f.map='bind';f.kind=''}
    return `<section id="px"><header class="px-title"><div><div class="eyebrow">${icon('target',16)} Campo de treino</div><h1>Pixels 3D</h1></div>
      <div><a href="#sage">Pátio da Sage</a><a href="#sage/videos">${icon('library',16)} Vídeos</a></div></header>
      <div class="px-agents">${Object.entries(agents).map(([k,[role,d]])=>`<button data-agent="${k}"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="${d}"/></svg><span><b>${k}</b><small>${role}</small></span>${icon('check',18)}</button>`).join('')}</div>
      <div class="px-tools"><div id="px-tabs">${['Todos','Favoritos','Histórico','Meus pixels'].map(t=>`<button data-tab="${t}">${t}</button>`).join('')}</div>
      <label>${icon('find',17)}<input type="search" aria-label="Buscar pixels" placeholder="Buscar pixel ou região" value="${esc(f.q)}"></label></div>
      <div class="px-layout"><aside id="px-maps"></aside><section><div id="px-filters"></div><div id="px-list"></div></section></div>
      <p class="px-note">Exercícios calculados nos modelos locais. Física em calibração. As lições com vídeo têm referência externa. Confirme a execução em uma personalizada.</p></section>`;
  }
  function refresh(){
    const root=$('#px'),h=store();
    root.dataset.active=f.agent;
    for(const b of root.querySelectorAll('[data-agent],[data-tab]'))b.setAttribute('aria-pressed',b.dataset.agent===f.agent||b.dataset.tab===f.tab);
    const pool=all().filter(l=>S[l.kind].agent===f.agent);
    const fold=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const valid=l=>(!f.side||l.side===f.side)&&(!f.kind||l.kind===f.kind)&&(!f.region||l.to===f.region)
      &&(f.tab!=='Favoritos'||star(l.id))&&(f.tab!=='Meus pixels'||l.preview)
      &&(f.tab!=='Histórico'||h.log.some(r=>r.id===l.id))
      &&fold([title(l.map),l.name,l.from,l.to,l.side,S[l.kind].name,S[l.kind].short,label(l)].join(' ')).includes(fold(f.q.trim()));
    const matches=pool.filter(valid),list=matches.filter(l=>!f.map||f.map===l.map);
    $('#px-maps').innerHTML=`<h3>Mapas</h3>${['',...maps].map(k=>`<button data-map="${k}" aria-pressed="${f.map===k}">${k?`<img alt="" src="${esc(src(pool.find(l=>l.map===k)))}">`:icon('levels',18)}${k?title(k):'Todos os mapas'}<small>${matches.filter(l=>!k||l.map===k).length}</small></button>`).join('')}`;
    const select=(name,label,arr)=>`<select aria-label="${label}" data-filter="${name}"><option value="">${label}</option>${arr.map(([k,t])=>`<option value="${esc(k)}" ${f[name]===k?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
    const regional=pool.filter(l=>!f.map||f.map===l.map);
    const free=regional.find(l=>(!f.kind||l.kind===f.kind)&&(!f.side||l.side===f.side))||regional[0];
    $('#px-filters').innerHTML=`<div class="px-sub"><h2>${f.map?title(f.map):'Todos os mapas'} <small>${list.length} ${list.length===1?'pixel':'pixels'}</small></h2><a class="px-free" href="#pixels/livre/${free.id}">${icon('move',15)} Explorar em 3D</a></div>
      <div class="px-selectors"><div>${['','Ataque','Defesa'].map(side=>`<button aria-pressed="${f.side===side}" data-side="${side}">${side||'Ambos'}</button>`).join('')}</div>
      ${select('kind','Habilidades',Object.entries(S).filter(([,s])=>s.agent===f.agent).map(([k,s])=>[k,s.short]))}
      ${select('region','Regiões',[...new Set(regional.map(l=>l.to))].map(t=>[t,t]))}
      <button data-clear aria-label="Limpar filtros" title="Limpar filtros">${icon('refresh',16)}</button></div>`;
    if(f.tab==='Histórico')list.sort((a,b)=>h.log.findIndex(r=>r.id===a.id)-h.log.findIndex(r=>r.id===b.id));
    else list.sort((a,b)=>a.map.localeCompare(b.map)||a.side.localeCompare(b.side)||a.site.localeCompare(b.site));
    const history=f.tab==='Histórico'?`<details class="px-log" open><summary>Tentativas recentes ${icon('down',16)}</summary>${h.log.filter(r=>list.some(l=>l.id===r.id)).slice(0,20).map(r=>`<a href="#pixels/${r.id}">${esc(list.find(l=>l.id===r.id).name)} · ${new Date(r.date).toLocaleString('pt-BR')} <b>${r.ok?'Acerto':'Rever'} · ${r.impact==null?'Sem impacto':r.impact.toFixed(2)+' m'}</b></a>`).join('')}</details>`:'';
    $('#px-list').innerHTML=list.length?history+`<div class="px-grid">${list.map(card).join('')}</div>`:`<div class="px-empty">${icon('find',24)}<h3>Nenhum pixel nesta seleção</h3><p>${f.tab==='Meus pixels'?'Explore em 3D e salve um lançamento com a tecla P.':'Confira os mapas, o agente e os filtros.'}</p><button class="secondary" data-clear>Ver todos os pixels</button></div>`;
  }
  function room(l){
    const s=S[l.kind],m=title(l.map);
    return `<section id="px-room" data-active="${s.agent}"><header class="px-sub"><a href="#pixels">‹ &nbsp; Pixels 3D</a><span>${s.agent} &nbsp; / &nbsp; ${m} &nbsp; / &nbsp; ${l.side} &nbsp; / &nbsp; ${s.short}</span>${favorite(l.id)}</header>
      <div class="px-stage" id="px-stage">
        <canvas tabindex="0" aria-label="Prática em primeira pessoa em ${m}"></canvas>
        <div class="px-hud"><div id="px-head"></div><div id="px-score"></div><div id="px-dot"></div><div id="px-aim"></div>
          <div id="px-hint"></div><div id="px-feedback" role="status"></div><div id="px-bow"></div>
          <div id="px-flight"></div><div id="px-beacon" hidden></div>
          <aside id="px-plan" hidden><small>Vista de cima</small><canvas width="480" height="316" aria-label="Posição dos blocos, da mira e do jogador"></canvas>
          <div class="px-legend"><span>Alvo</span><span>Sua prévia</span></div>
          <strong></strong><p></p></aside></div>
        <div id="px-door"><div class="px-launch">
          <small>${m} &nbsp; / &nbsp; ${l.side} &nbsp; / &nbsp; ${label(l)} · ${diff(l)}</small>
          <h2>${esc(l.name)}</h2><p>${esc(l.from)} ${icon('arrow',15)} ${esc(l.to)}</p>
          <div id="px-modes">${['Demonstração','Guiado','Prática','Livre'].map((v,i)=>`<button data-mode="${i}">${v}</button>`).join('')}</div>
          ${l.kind==='parede'?`<div id="px-task"><b>${esc(goal(l))}</b><span>${esc(wallLine(l))}</span><button data-action="model" disabled>H · Ver a parede pronta</button></div>`:''}
          <p id="px-desc"></p><div id="px-load"><progress max="1" value="0"></progress><span>Preparando ${m}…</span></div>
          <button class="primary" hidden id="px-go">Iniciar</button>
          <div class="px-actions"><button data-action="prefs">${icon('settings',16)} Ajustes</button><button data-action="full">${icon('expand',16)} Tela cheia</button><a href="#pixels">Sair</a></div>
          <div class="px-air"><button data-action="fly" disabled>N · Noclip</button><button data-action="landing" disabled>B · Ver queda</button></div>
          <div id="px-options" hidden></div><form id="px-new" hidden></form>
        </div></div>
        <button id="px-pause" data-action="pause" title="Pausar (Esc)">Ⅱ</button>
      </div>
      <div class="px-bottom"><b>${s.name} · ${esc(config(l))}</b><div><button data-action="reset">${icon('refresh',15)} Repetir (R)</button><button data-action="full">${icon('expand',16)} Tela cheia</button></div></div>
      <div class="px-instructions"><div><h3>Objetivo</h3><p>${esc(goal(l))}</p>
      <small>${label(l)} · Física em calibração</small>
      ${l.video!=null?`<a href="https://www.youtube.com/watch?v=${l.id}&amp;t=${l.video}s" target="_blank" rel="noopener">Vídeo de referência ↗</a>`:''}
      <a href="https://lineupsvalorant.com/?map=${m}&amp;agent=${s.agent}" target="_blank" rel="noopener">Referências da comunidade ↗</a>
      ${s.agent==='Sova'?`<a href="https://lineupsvalorant.com/?id=${l.kind==='spot'?280:4901}" target="_blank" rel="noopener">${l.kind==='spot'?'Exemplo externo · Spot com duas barras':'Exemplo externo · Choque com dois ricochetes'} ↗</a>`:''}</div>
      <div><h3>Execução</h3><ol>${cues(l).map(t=>`<li>${esc(t)}</li>`).join('')}</ol></div>
      <div><h3>Controles</h3><p>WASD move, Shift anda, Ctrl ou X agacha e Espaço pula. Mouse ou setas miram. Clique ou F usa. Direito ou C configura. Q e E ajustam a barreira. Z cancela, G alterna a trajetória guiada e R reinicia. No livre, 1 e 2 trocam a habilidade e P salva o último pixel. Esc pausa.</p><p><b>N</b> ativa o noclip e volta ao jogador. <b>B</b> mostra a queda. Use WASD para voar, Espaço para subir, X para descer e Shift para acelerar.</p></div></div></section>`;
  }
  function clear(){
    Object.assign(f,{q:'',side:'',kind:'',region:'',map:'',tab:'Todos'});
    $('#px input').value='';
  }
  function mount(){
    const root=$('#px')||$('#px-room');
    if(!root)return;
    if(current)stop=Simulation.start(root,current,store(),config);
    else{
      refresh();
      root.addEventListener('input',e=>{if(e.target.matches('input')){f.q=e.target.value;refresh()}});
      root.addEventListener('change',e=>{const name=e.target.dataset.filter;if(name){f[name]=e.target.value;refresh()}});
    }
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      const d=b.dataset;
      if(d.target){
        const show=b.getAttribute('aria-pressed')!=='true';
        const shot=b.closest('article').querySelector('.px-preview'),img=shot.querySelector('img');
        const lesson=all().find(l=>l.id===d.target);
        img.src=show?'assets/previews/'+d.target+'-end.webp':src(lesson);
        img.alt=show?'Destino em '+lesson.to:'Vista de '+lesson.from;
        shot.classList.toggle('endpoint',show);
        b.setAttribute('aria-pressed',show);
        b.innerHTML=icon('target',14)+(show?' Ver origem':' Ver destino');
        return;
      }
      if(d.star){
        const h=store();h.saved=star(d.star)?h.saved.filter(id=>id!==d.star):[d.star,...h.saved];save();
        if(current){b.outerHTML=favorite(d.star);return}
      }
      if(current)return;
      if('clear'in d)clear();
      if('agent'in d){f.agent=d.agent;f.kind='';f.region=''}
      if('tab'in d){clear();f.tab=d.tab}
      if('map'in d){f.map=d.map;f.region=''}
      if('side'in d)f.side=d.side;
      refresh();
    });
  }
  function dispose(){stop?.();stop=null}
  return {page,mount,dispose};
})();
