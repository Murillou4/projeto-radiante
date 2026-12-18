'use strict';
const MapKit=(()=>{
  const isNode=typeof module!=='undefined';
  let last,loading;
  function script(src){
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.onload=()=>{s.remove();resolve(s.packet);delete s.packet};
      s.onerror=()=>{s.remove();reject(Error('Arquivo indisponível: '+src.split('?')[0]))};
      s.src=src;document.head.append(s);
    });
  }
  async function unpack(b64){
    if(isNode){
      const b=require('node:zlib').gunzipSync(Buffer.from(b64,'base64'));
      return b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
    }
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  function decode(buf,T,B){
    const [n,m]=new Uint32Array(buf,0,2),p=new Int32Array(buf,8,3*n),idx=new Uint32Array(buf,8+12*n,m);
    const pos=new Float32Array(3*n);
    for(let a=0;a<3;a++)for(let i=0;i<n;i++)pos[i*3+a]=p[n*a+i]/1000;
    for(let k=1;k<m;k++)idx[k]+=idx[k-1];
    const normal=new Int8Array(buf,8+12*n+4*m,3*n),colors=new Uint8Array(buf,normal.byteOffset+3*n,4*n);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos,3));
    g.setAttribute('normal',new T.BufferAttribute(normal.slice(),3,true));
    g.setAttribute('pigment',new T.BufferAttribute(colors.slice(),4,true));
    g.setIndex(new T.BufferAttribute(idx.slice(),1));
    g.boundsTree=new B.MeshBVH(g,{maxLeafTris:14});
    return g;
  }
  async function build(key,update){
    let packet,T,B;
    if(isNode){
      T=require('./assets/three.js');B=require('./assets/bvh.js');
      packet=JSON.parse(require('node:fs').readFileSync('assets/worlds/'+key+'.js','utf8').slice('document.currentScript.packet='.length).trim().slice(0,-1));
    }else{
      if(!Object.hasOwn(Worlds,key))throw Error('Mapa desconhecido');
      await loadThree();T=THREE;
      if(!window.MeshBVHLib)await script('assets/bvh.js');
      B=MeshBVHLib;
      const src='assets/worlds/'+key+'.js?v='+Worlds[key].hash;
      if(location.protocol==='file:')packet=await script(src);
      else{
        const res=await fetch(src,{cache:'force-cache'});
        if(!res.ok)throw Error('Arquivo indisponível: '+src.split('?')[0]);
        const reader=res.body.getReader(),chunks=[];let total=0;
        for(;;){
          const {done,value}=await reader.read();if(done)break;
          chunks.push(value);total+=value.length;
          update(.35*total/Worlds[key].bytes);
        }
        const raw=await new Blob(chunks).text();
        packet=JSON.parse(raw.slice(raw.indexOf('=')+1,raw.lastIndexOf(';')));
      }
    }
    const geometry=[];
    for(let i=0;i<packet.length;i++){
      update(.35+.65*i/packet.length);
      const data=await unpack(packet[i]);packet[i]=null;
      geometry.push(decode(data,T,B));
      if(!isNode)await new Promise(r=>setTimeout(r,0));
    }
    update(1);
    return space(T,geometry);
  }
  function space(T,geometry){
    const ray=new T.Ray(),box=new T.Box3(),line=new T.Line3(),q=new T.Vector3(),near=new T.Vector3();
    const slope=isNode?require('./physics.js').player.slope:Physics.player.slope;
    const trees=geometry.map(g=>g.boundsTree);
    // Os setores estão todos no referencial original dos GLB.
    function cast(from,dir,far=200,min=.001){
      ray.origin.copy(from);ray.direction.copy(dir);
      let best;
      for(const b of trees){
        if(!ray.intersectsBox(b.geometry.boundingBox))continue;
        const hit=b.raycastFirst(ray,T.DoubleSide,min,far);
        if(hit&&hit.distance<far){best=hit;far=hit.distance}
      }
      if(best){
        best.normal=best.face.normal.clone().normalize();
        if(best.normal.dot(dir)>0)best.normal.negate();
      }
      return best;
    }
    // Cápsula vertical, projetada para fora dos triângulos penetrados.
    function resolve(feet,height,r,check=false){
      line.start.copy(feet);line.start.y+=r;
      line.end.copy(feet);line.end.y+=height-r;
      box.makeEmpty().expandByPoint(line.start).expandByPoint(line.end).expandByScalar(r);
      let blocked=false;
      const query={
        intersectsBounds:b=>b.intersectsBox(box),
        intersectsTriangle:tri=>{
          const d=tri.closestPointToSegment(line,q,near);
          if(d>=r-.00001)return false;
          blocked=true;
          if(check)return true;
          if(d>.000001){
            near.sub(q).divideScalar(d);
            // Apoio em rampa não pode empurrar a cápsula parada ladeira abaixo.
            if(near.y>=slope)near.set(0,(r-d)/near.y,0);
            else near.multiplyScalar(r-d);
          }
          else tri.getNormal(near).multiplyScalar(r);
          line.start.add(near);line.end.add(near);return false;
        }
      };
      for(const b of trees)if(box.intersectsBox(b.geometry.boundingBox)&&b.shapecast(query)&&check)break;
      if(!check){feet.copy(line.start);feet.y-=r}
      return blocked;
    }
    const down=new T.Vector3(0,-1,0);
    return {T,geometry,cast,resolve,floor:(from,max)=>cast(from,down,max)};
  }
  async function load(key,update=()=>{}){
    if(last?.key===key){update(1);return last.map}
    if(loading?.key===key)return loading.promise;
    const previous=loading;
    async function open(){
      if(previous)await previous.promise.catch(()=>{});
      last=null;
      const map=await build(key,update);
      last={key,map};return map;
    }
    const promise=open();loading={key,promise};
    try{return await promise}finally{if(loading?.promise===promise)loading=null}
  }
  return {load,space};
})();
if(typeof module!=='undefined')module.exports=MapKit;
