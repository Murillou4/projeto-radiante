'use strict';
// Apenas dados locais. Uma captura por referência e um modelo por variação.
function practiceFile(key,write){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('radiante.capturas',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('pontos');
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      const db=req.result;
      const tx=db.transaction('pontos',write===undefined?'readonly':'readwrite');
      const table=tx.objectStore('pontos');
      const op=write===undefined?table.get(key):write===null?table.delete(key):table.put(write,key);
      tx.oncomplete=()=>resolve(op.result);
      tx.onabort=()=>reject(tx.error);
      db.close();
    };
  });
}

const PracticeArea=(()=>{
  // Para cada sólido, procura o menor retângulo alinhado a uma das arestas
  // horizontais. O desenho preserva as faces e a colisão usa um prisma.
  function solid(points,triangles){
    let h=0,base=Infinity;
    for(const v of points){h=Math.max(h,v.y);base=Math.min(base,v.y)}
    if(h<=.025)return null;
    if(base<-.1||base>.1||h>9)throw Error('Apoie os volumes no piso Y = 0 e limite a altura a 9 m.');
    const angles=new Set([0]);
    for(let i=0;i<triangles.length&&angles.size<32;i+=3){
      for(let j=0;j<3;j++){
        const u=triangles[i+j],v=triangles[i+(j+1)%3];
        if(Math.abs(u.y-v.y)<.001&&Math.hypot(u.x-v.x,u.z-v.z)>.03)
          angles.add(Math.round(Math.atan2(u.z-v.z,u.x-v.x)*1e5)/1e5);
      }
    }
    let best;
    for(const a of angles){
      const c=Math.cos(a),s=Math.sin(a);
      let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
      for(const v of points){
        const u=v.x*c+v.z*s,t=v.z*c-v.x*s;
        x0=Math.min(x0,u);x1=Math.max(x1,u);z0=Math.min(z0,t);z1=Math.max(z1,t);
      }
      const w=Math.max(.04,x1-x0),d=Math.max(.04,z1-z0);
      if(!best||w*d<best.w*best.d-1e-6){
        const u=(x0+x1)/2,t=(z0+z1)/2;
        best={x:u*c-t*s,z:u*s+t*c,w,d,a,h,type:'custom'};
      }
    }
    const c=Math.cos(best.a),s=Math.sin(best.a);
    if(Math.abs(best.x*c+best.z*s)<best.w/2+.3&&Math.abs(best.z*c-best.x*s)<best.d/2+.3)
      throw Error('Deixe a origem livre para o jogador. Separe cada volume em um objeto.');
    const vertices=new Float32Array(triangles.length*3);
    triangles.forEach((p,i)=>{vertices[3*i]=p.x;vertices[3*i+1]=p.y;vertices[3*i+2]=-p.z});
    return {...best,vertices};
  }
  function parse(text){
    if(text.length>4194304)throw Error('O limite é 4 MB.');
    const vertices=[],parts=[];
    let triangles=[],count=0;
    const flush=()=>{
      if(!triangles.length)return;
      const part=solid(new Set(triangles),triangles);
      if(part)parts.push(part);
      if(parts.length>96)throw Error('Use até 96 volumes por área.');
      triangles=[];
    };
    for(const line of text.split(/\r?\n/)){
      const t=line.split('#',1)[0].trim();
      if(!t)continue;
      if(t.length>4096)throw Error('Linha muito longa no OBJ. Triangule as faces.');
      const [op,...tokens]=t.split(/\s+/);
      if(op==='o'||op==='g'){flush();continue}
      if(op==='v'){
        const [x,y,z]=tokens.map(Number);
        if(![x,y,z].every(Number.isFinite)||Math.abs(x)>9||z>5||z< -17||Math.abs(y)>9)
          throw Error('Confira a escala em metros e os limites do pátio.');
        if(vertices.length>=100000)throw Error('Simplifique a área para até 100 mil vértices.');
        vertices.push({x,y,z:-z});
      }
      if(op==='f'){
        const face=tokens.map(tok=>{
          const idx=Number(tok.split('/')[0]);
          const v=Number.isInteger(idx)&&vertices[idx<0?vertices.length+idx:idx-1];
          if(!v)throw Error('Uma face referencia um vértice inválido.');
          return v;
        });
        for(let i=2;i<face.length;i++){
          if(++count>60000)throw Error('Simplifique a área para até 60 mil triângulos.');
          triangles.push(face[0],face[i-1],face[i]);
        }
      }
    }
    flush();
    if(!parts.length)throw Error('Nenhum volume encontrado. Escolha um OBJ com faces acima do piso.');
    return parts;
  }
  async function fromFile(file){
    if(!/\.obj$/i.test(file.name)||file.size>4194304)throw Error('Escolha um arquivo OBJ de até 4 MB.');
    const bytes=await file.arrayBuffer();
    const parts=parse(new TextDecoder().decode(bytes));
    const digest=await crypto.subtle.digest('SHA-256',bytes);
    const id=[...new Uint8Array(digest)].slice(0,12).map(n=>n.toString(16).padStart(2,'0')).join('');
    return {parts,id};
  }
  return {parse,fromFile};
})();
if(typeof module!=='undefined')module.exports=PracticeArea;
