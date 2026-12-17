'use strict';
// Um treino de memória visual por vídeo, ou por exercício livre.
// Posições normalizadas para preservar a referência ao mudar o tamanho da tela.
const PixelTrainer=(()=>{
  async function open(key,title){
    modal('Treinar com minha captura',esc(title),
      `<p class="muted">Escolha uma captura sua sem a mira sobre o ponto. Marque a referência de mira e tente encontrá-la de memória. A imagem fica neste navegador, vinculada a este exercício.</p>
      <div class="px-controls">
        <button class="secondary px-load">Escolher imagem</button>
        <input type="file" hidden accept="image/png,image/jpeg,image/webp">
        <button class="px-redo" hidden>Remarcar</button>
        <button class="px-drop" hidden>Excluir captura</button>
      </div>
      <p role="status" class="px-tell"></p>
      <div class="px-shot" hidden><img alt="Sua captura de referência" draggable="false"><i hidden></i><i hidden></i></div>`,
      '<span class="px-stats">PNG, JPEG ou WebP · Até 12 MB</span><button class="primary px-next" hidden>Outra tentativa</button>','wide px-panel');
    const container=panel.querySelector('.px-shot'),img=container.querySelector('img');
    const [answer,attempt]=container.querySelectorAll('i');
    const find=sel=>panel.querySelector('.px-'+sel);
    const input=panel.querySelector('input[type=file]'),next=find('next'),tell=find('tell'),stats=find('stats'),load=find('load'),redo=find('redo'),drop=find('drop');
    let url,entry,setting,revision=0;
    function release(){if(url)URL.revokeObjectURL(url)}
    panel.addEventListener('close',release,{once:true});
    function mark(el,{x,y}){
      el.style.left=(x*100)+'%';el.style.top=(y*100)+'%';el.hidden=false;
    }
    function prepare(){
      setting=!entry?.target;
      next.hidden=answer.hidden=attempt.hidden=true;
      redo.hidden=drop.hidden=!entry?.target;
      container.hidden=!entry;
      load.textContent=entry?'Trocar imagem':'Escolher imagem';
      tell.textContent=!entry?'':setting?'Clique na imagem para definir o ponto de mira.':'Clique onde você miraria. O alvo aparece depois.';
      stats.textContent=setting?'PNG, JPEG ou WebP · Até 12 MB':'Tentativas · '+entry.count+(entry.count?'   /   Menor erro · '+entry.best+' px':'');
    }
    async function persist(data){
      try{await practiceFile(key,data)}
      catch{toast('O navegador não conseguiu salvar a alteração local.')}
    }
    async function display(data){
      const id=++revision;
      if(!data){release();img.removeAttribute('src');entry=null;prepare();return}
      const newUrl=URL.createObjectURL(data.file);
      const check=new Image();check.src=newUrl;
      try{await check.decode()}catch{URL.revokeObjectURL(newUrl);tell.textContent='Imagem inválida. Escolha outro arquivo.';return}
      if(!container.isConnected||id!==revision){URL.revokeObjectURL(newUrl);return}
      release();url=newUrl;img.src=url;entry=data;prepare();
    }
    load.onclick=()=>input.click();
    input.onchange=()=>{
      const file=input.files[0];input.value='';
      if(!file)return;
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024){
        tell.textContent='Use um PNG, JPEG ou WebP de até 12 MB.';return;
      }
      display({file,count:0});
    };
    drop.onclick=()=>{
      if(!confirm('Excluir a captura e os resultados desta referência?'))return;
      display(null);persist(null);
    };
    redo.onclick=()=>{entry={file:entry.file,count:0};prepare()};
    next.onclick=prepare;
    container.onclick=e=>{
      if(!entry||!next.hidden)return;
      const box=img.getBoundingClientRect();
      const pt={x:(e.clientX-box.left)/box.width,y:(e.clientY-box.top)/box.height};
      if(setting){
        mark(answer,pt);entry.target=pt;
        tell.textContent='Ponto marcado em verde. Oculte a marca e tente de memória.';
        redo.hidden=drop.hidden=false;
        next.textContent='Ocultar e treinar';
      }else{
        const dx=(pt.x-entry.target.x)*img.naturalWidth,dy=(pt.y-entry.target.y)*img.naturalHeight;
        const distance=Math.round(Math.hypot(dx,dy));
        entry.count++;entry.best=Math.min(entry.best??Infinity,distance);
        mark(answer,entry.target);mark(attempt,pt);
        const axis=(v,neg,pos)=>Math.round(Math.abs(v))+' px '+(v<0?neg:pos);
        tell.textContent=distance?'Erro de '+distance+' px na imagem original. Corrija '+[Math.abs(dx)>=.5?axis(dx,'à direita','à esquerda'):'',Math.abs(dy)>=.5?axis(dy,'para baixo','para cima'):''].filter(Boolean).join(' e ')+'.':'Você acertou o ponto marcado.';
        stats.textContent='Verde · alvo   /   Branco · sua tentativa';
        next.textContent='Outra tentativa';
      }
      next.hidden=false;persist(entry);
    };
    load.disabled=true;
    try{const saved=await practiceFile(key);if(container.isConnected&&saved)await display(saved)}
    catch{tell.textContent='O armazenamento local está indisponível. A prática vale só até fechar esta janela.'}
    finally{load.disabled=false}
  }
  return {open};
})();
