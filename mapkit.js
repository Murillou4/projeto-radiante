'use strict';
// Leitura por intervalos. Nenhum caminho interno do ZIP é gravado em disco.
const MapKit=(()=>{
  const utf=new TextDecoder();
  async function directory(file,map='bind'){
    const tail=new DataView(await file.slice(-65557).arrayBuffer());
    let k=tail.byteLength-22;
    while(k>=0&&tail.getUint32(k,true)!==0x06054b50)k--;
    if(k<0)throw Error('ZIP inválido.');
    const at=tail.getUint32(k+16,true),length=tail.getUint32(k+12,true);
    if(length>2000000)throw Error('O índice do pacote é grande demais.');
    const index=new DataView(await file.slice(at,at+length).arrayBuffer());
    const files=new Map();
    for(let p=0;p+46<=length;){
      if(index.getUint32(p,true)!==0x02014b50)throw Error('Índice do ZIP inválido.');
      const u=i=>index.getUint16(p+i,true),v=i=>index.getUint32(p+i,true);
      const key=utf.decode(new Uint8Array(index.buffer,p+46,u(28)));
      files.set(key,{method:u(10),size:v(20),raw:v(24),offset:v(42)});
      p+=46+u(28)+u(30)+u(32);
    }
    if(!files.has('maps/'+map+'/manifest.json'))throw Error('Confira se o ZIP contém a pasta maps/'+map+' na raiz.');
    return async path=>{
      const e=files.get('maps/'+path);
      if(!e||e.raw>84000000||e.size>84000000)throw Error('Setor ausente ou incompatível. Confira o pacote.');
      const header=new DataView(await file.slice(e.offset,e.offset+30).arrayBuffer());
      const pos=e.offset+30+header.getUint16(26,true)+header.getUint16(28,true);
      const chunk=file.slice(pos,pos+e.size);
      if(!e.method)return chunk.arrayBuffer();
      if(e.method!==8)throw Error('Compressão desconhecida.');
      const reader=chunk.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      const data=new Uint8Array(e.raw);
      let n=0;
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        if(n+value.length>e.raw){reader.cancel();throw Error('Setor inválido.')}
        data.set(value,n);n+=value.length;
      }
      if(n!==e.raw)throw Error('Setor incompleto.');
      return data.buffer;
    };
  }
  function block(buf,bounds){
    const dv=new DataView(buf),end=20+dv.getUint32(12,true),j=JSON.parse(utf.decode(new Uint8Array(buf,20,end-20)));
    const list=[];
    const [x0,z0,x1,z1]=bounds;
    function read(i){
      const a=j.accessors[i],v=j.bufferViews[a.bufferView];
      const A={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
      return new A(buf,end+8+(v.byteOffset||0)+(a.byteOffset||0),v.byteLength/A.BYTES_PER_ELEMENT);
    }
    for(const p of j.meshes[0].primitives){
      const {min,max}=j.accessors[p.attributes.POSITION],mat=j.materials[p.material];
      if(max[0]<x0||max[2]<z0||min[0]>x1||min[2]>z1||/decal|foliage|^grass_|invisible|skydome/i.test(mat.name))continue;
      const pos=read(p.attributes.POSITION),norm=read(p.attributes.NORMAL),idx=read(p.indices);
      const kept=[];
      for(let i=0;i<idx.length;i+=3){
        const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
        if(Math.max(pos[a],pos[b],pos[c])<x0||Math.min(pos[a],pos[b],pos[c])>x1||
          Math.max(pos[a+2],pos[b+2],pos[c+2])<z0||Math.min(pos[a+2],pos[b+2],pos[c+2])>z1)continue;
        kept.push(idx[i],idx[i+1],idx[i+2]);
      }
      if(kept.length)list.push({pos,norm,idx:kept,rgb:mat.extras?.vt_color||[.58,.59,.6]});
    }
    let n=0;
    for(const piece of list)n+=piece.idx.length;
    if(!n)return;
    const position=new Float32Array(n*3),normal=new Int8Array(n*3),color=new Uint8Array(n*3);
    let i=0;
    for(const {pos,norm,idx,rgb} of list){
      const paint=rgb.map(q=>Math.min(255,Math.max(7,Math.round(Math.pow(q,1.8)*244))));
      for(const k of idx){
        for(let j=0;j<3;j++,i++){
          position[i]=pos[k*3+j];normal[i]=Math.round(127*norm[k*3+j]);color[i]=paint[j];
        }
      }
    }
    return {position,normal,color};
  }
  function mesh(data,T){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(data.position,3));
    geo.setAttribute('normal',new T.BufferAttribute(data.normal,3,true));
    geo.setAttribute('color',new T.BufferAttribute(data.color,3,true));
    const obj=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    return obj;
  }
  function world(T){
    const scene=new T.Scene();
    scene.background=new T.Color(0xbadceb);
    const sun=new T.DirectionalLight(0xfff1db,1.68);sun.position.set(-5,12,4);
    scene.add(new T.HemisphereLight(0xfffbef,0xd6cdce,2.22),sun);
    return scene;
  }
  return {directory,block,mesh,world};
})();
if(typeof module!=='undefined')module.exports=MapKit;
