'use strict';
const Lineups=(()=>{
  const rad=Math.PI/180;
  const lessons=[
    {id:'6tdQbWFi8ro',name:'Bind · Gelo na torre do A',map:'bind',site:'A',kind:'gelo',t:8,
      spot:'na entrada da torre',hint:'Ajuste a mira pelo telhado menor.',
      parts:['Mid','MidPathA','A','Lantern','BathHouse','DefPathA','TPArrivalRooms','Signage'],
      bounds:[67,-17,129,43],eye:[75.26,4.22,-11.28],angle:[134.25,52.21],reset:[151,26],target:[121.6,4,33.3],
      cues:['No meio, encoste nos sacos junto à tina e à parede azul. A prática começa nesse apoio.','Olhe acima do varal, pouco à direita do pico do telhado menor. Compare com o trecho de 8 a 10 s.','Lance parado. Acompanhe a queda na entrada da torre do A.']},
    {id:'tFEGCpY-za8',name:'Corrode · Parede na janela do A',map:'corrode',site:'A',kind:'parede',t:0,
      parts:['ASite','ASiteExterior','Ground','Crystals','AtkPathA','DefPathA','ALink','Mid_Castle'],
      bounds:[29,-36,56,7],eye:[43.44,7.6,-21.4],angle:[0,-76],reset:[-12,-43],
      cues:['No A, fique junto à face da caixa que dá para a janela redonda. Comece perto da borda direita.','Aponte para a base da caixa. Deixe a barreira paralela à face, com o apoio sob os pés.','Erga a parede. A câmera vira para a janela abaixo do ventilador, como no trecho de 2 a 7 s.']},
    {id:'ioX1VJqL6OQ',name:'Sunset · Gelo no fundo do B',map:'sunset',site:'B',kind:'gelo',t:4,
      spot:'junto ao vaso do B',hint:'Confira a quina da antena à direita do letreiro.',bank:true,
      parts:['AtkPathB','AtkPathB_Interior','AtkSpawn','BSite','ConnectorToB','DefPathB','Mid'],
      bounds:[-49,-66,29,3],eye:[-33.6,5.6,-6.32],angle:[48.19,38.9],reset:[38,14],target:[7.1,2,-40.5],
      cues:['No ataque, fique entre o coletor azul e a porta ao lado das escadas.','Olhe para a antena à direita do letreiro do cinema. Use o canto superior da estrutura como no vídeo de 4 a 7 s.','Lance parado. Após tocar a torre, a orbe deve cair entre o pilar e o vaso do B.']},
    {id:'CzrAA3WHlzo',name:'Summit · Gelo na passagem do A',map:'summit',site:'A',kind:'gelo',t:5,
      spot:'atrás das caixas do A',hint:'Use a primeira divisão do muro à direita do arco.',
      parts:['AtkPathA','ASite','AtkSpawn','DefPathA','ALink'],
      bounds:[18,73,98,118],eye:[31.4,3.6,91.3],angle:[91.8,61.4],reset:[80,37],target:[84.4,1,93],
      cues:['No pátio de ataque, fique à direita da coluna central, perto das pedras.','Olhe acima do arco do A. Alinhe a mira com a primeira divisão do muro à direita do pico, como no trecho de 5 a 8 s.','Lance parado. Confira se a orbe cobre a passagem atrás das caixas empilhadas.']}
  ];
  // Interseção de um trecho da parábola com o corte vertical de cada triângulo.
  function flight(chunks,start,vx,vy,vz,gravity){
    const [x,y,z]=start,speed=Math.hypot(vx,vz),dx=vx/speed,dz=vz/speed;
    const slope=vy/speed,g=.5*gravity/(speed*speed);
    const point=d=>[x+dx*d,y+d*(slope-g*d),z+dz*d];
    let surface,nearest=95;
    function segment(u,v,w,h){
      if(u>w){segment(w,h,u,v);return}
      if(u>=nearest||w<=.04)return;
      if(w-u<1e-6){
        const cy=y+u*(slope-g*u);
        if(cy>=Math.min(v,h)&&cy<=Math.max(v,h))nearest=u;
        return;
      }
      const m=(h-v)/(w-u),k=slope-m,c=y-v+m*u,disc=k*k+4*g*c;
      if(disc<0)return;
      const delta=Math.sqrt(disc);
      for(const t of [(k-delta)/(2*g),(k+delta)/(2*g)]){
        if(t<.04||t>=nearest||t<u-1e-6||t>w+1e-6)continue;
        nearest=t;
      }
    }
    const cut=new Float64Array(4);
    for(const {position:p} of chunks){
      for(let i=0;i<p.length;i+=9){
        const a=(p[i]-x)*dz-(p[i+2]-z)*dx,b=(p[i+3]-x)*dz-(p[i+5]-z)*dx,c=(p[i+6]-x)*dz-(p[i+8]-z)*dx;
        if((a<0&&b<0&&c<0)||(a>=0&&b>=0&&c>=0))continue;
        let n=0;
        for(let e=0;e<3;e++){
          const q=e===0?a:e===1?b:c,r=e===0?b:e===1?c:a;
          if((q<0)===(r<0))continue;
          const f=q/(q-r),j=i+3*e,l=i+3*((e+1)%3);
          cut[n++]=(p[j]-x+(p[l]-p[j])*f)*dx+(p[j+2]-z+(p[l+2]-p[j+2])*f)*dz;
          cut[n++]=p[j+1]+(p[l+1]-p[j+1])*f;
        }
        if(n===4){
          const old=nearest;segment(...cut);
          if(nearest<old){
            const A=p[i+3]-p[i],B=p[i+4]-p[i+1],C=p[i+5]-p[i+2],D=p[i+6]-p[i],E=p[i+7]-p[i+1],F=p[i+8]-p[i+2];
            const N=[B*F-C*E,C*D-A*F,A*E-B*D],size=Math.hypot(...N);
            if(size)surface=N.map(v=>v/size);
            else nearest=old;
          }
        }
      }
    }
    const hit=!!surface,normal=hit?Math.abs(surface[1]):0;
    const distance=hit?nearest:Math.min(90,Math.max(.1,(slope+Math.sqrt(slope*slope+4*g*Math.max(0,y+3)))/(2*g)));
    return {surface,point:t=>point(distance*t),end:point(distance),time:distance/speed,hit,normal};
  }
  function launch(chunks,start,yaw,pitch,gravity=11.9){
    const a=yaw*rad,b=Math.min(89,pitch+5)*rad,speed=29*Math.cos(b);
    const vx=speed*Math.sin(a),vy=29*Math.sin(b),vz=-speed*Math.cos(a);
    const first=flight(chunks,start,vx,vy,vz,gravity);
    if(!first.hit||first.normal>.05)return first;
    // Um toque lateral. A perda horizontal é uma aproximação do exercício.
    const [nx,,nz]=first.surface,proj=(vx*nx+vz*nz)/(nx*nx+nz*nz);
    const tangent=.05,restitution=.18;
    const after=flight(chunks,first.end,tangent*(vx-proj*nx)-restitution*proj*nx,
      vy-gravity*first.time,tangent*(vz-proj*nz)-restitution*proj*nz,gravity);
    const time=first.time+after.time;
    return {...after,time,bounce:first.end,point(t){
      const elapsed=t*time;
      return elapsed<=first.time?first.point(elapsed/first.time):after.point((elapsed-first.time)/after.time);
    }};
  }
  function assess(l,path,error){
    const distance=Math.hypot(...path.end.map((v,i)=>v-l.target[i]));
    const floor=path.hit&&path.normal>.68;
    const ok=floor&&distance<2.2&&error<1.1&&!!path.bounce===!!l.bank;
    return {distance,floor,ok};
  }
  async function load(read,l,update=()=>{}){
    const meta=JSON.parse(new TextDecoder().decode(await read(l.map+'/manifest.json')));
    const parts=meta.levels.filter(name=>l.parts.some(part=>name===meta.map+'_Art_'+part||name===meta.map+'_'+part));
    if(parts.length!==l.parts.length)throw Error('Versão do mapa incompatível com esta referência.');
    const chunks=[];
    for(const [i,name] of parts.entries()){
      update(i,parts.length);
      const data=MapKit.block(await read(l.map+'/'+name+'.glb'),l.bounds);
      if(data)chunks.push(data);
    }
    if(!chunks.length)throw Error('Nenhuma geometria encontrada nesta área.');
    return chunks;
  }
  return {lessons,launch,assess,load};
})();
if(typeof module!=='undefined')module.exports=Lineups;



