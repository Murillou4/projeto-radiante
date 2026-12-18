'use strict';
// Build privado. A página final lê scripts locais, inclusive em file://.
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib');
const root=process.argv[2]||path.join(require('node:os').homedir(),'Downloads','maps');
const dest='assets/worlds';
fs.mkdirSync(dest,{recursive:true});
fs.copyFileSync(path.join(root,'README.txt'),dest+'/AUTHOR.txt');
function pack(file){
  const buf=fs.readFileSync(file),end=20+buf.readUInt32LE(12);
  const j=JSON.parse(buf.toString('utf8',20,end));
  if(j.nodes.length!==1||j.nodes[0].matrix||j.meshes.length!==1)throw Error(file);
  const read=i=>{
    const a=j.accessors[i],v=j.bufferViews[a.bufferView];
    const A={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
    if(v.byteStride)throw Error(file);
    return new A(buf.buffer,buf.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*({VEC3:3,SCALAR:1}[a.type]));
  };
  const parts=[];
  for(const p of j.meshes[0].primitives){
    const mat=j.materials[p.material];
    if(/decal|foliage|^grass_|invisible|skydome|skybox|collider/i.test(mat.name))continue;
    const rgb=(mat.extras?.vt_color||mat.pbrMetallicRoughness?.baseColorFactor||[.58,.59,.6]).slice(0,3);
    const style=/wood|plank|timber/i.test(mat.name)?1:/stone|brick|pavement|tile/i.test(mat.name)?2:/metal|steel|pipe/i.test(mat.name)?3:0;
    parts.push({pos:read(p.attributes.POSITION),norm:read(p.attributes.NORMAL),idx:read(p.indices),
      color:rgb.map(q=>Math.min(255,Math.max(4,Math.round(q**1.95*244)))),style});
  }
  const n=parts.reduce((a,p)=>a+p.pos.length/3,0),m=parts.reduce((a,p)=>a+p.idx.length,0);
  if(!m)return;
  // Eixos separados em milímetros. Índices diferenciais, normais e pigmentos de 8 bits.
  const data=Buffer.alloc(8+12*n+4*m+7*n);
  data.writeUInt32LE(n);data.writeUInt32LE(m,4);
  const pos=new Int32Array(data.buffer,8,n*3),idx=new Int32Array(data.buffer,8+12*n,m);
  const normal=new Int8Array(data.buffer,8+12*n+4*m,n*3),color=new Uint8Array(data.buffer,normal.byteOffset+n*3,n*4);
  let start=0,k=0,last=0;
  for(const p of parts){
    for(let i=0;i<p.pos.length/3;i++){
      for(let a=0;a<3;a++){
        pos[a*n+start+i]=Math.round(p.pos[i*3+a]*1000);
        normal[(start+i)*3+a]=Math.round(p.norm[i*3+a]*127);
        color[(start+i)*4+a]=p.color[a];
      }
      color[(start+i)*4+3]=p.style;
    }
    for(const v of p.idx){idx[k++]=start+v-last;last=start+v}
    start+=p.pos.length/3;
  }
  return {tris:m/3,blob:z.gzipSync(data,{level:5}).toString('base64')};
}
const maps={};
for(const dir of fs.readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory())){
  const key=dir.name,folder=path.join(root,key),meta=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json')));
  const chunks=[];let tris=0;
  for(const name of meta.levels){
    const part=pack(path.join(folder,name+'.glb'));
    if(part){chunks.push(part.blob);tris+=part.tris}
  }
  const code='document.currentScript.packet='+JSON.stringify(chunks)+';\n';
  fs.writeFileSync(dest+'/'+key+'.js',code);
  const hash=require('node:crypto').createHash('sha256').update(code).digest('hex').slice(0,12);
  maps[key]={hash,bytes:code.length,tris,sectors:chunks.length};
  console.log(key,maps[key]);
}
fs.writeFileSync('worlds.js',"'use strict';\nconst Worlds="+JSON.stringify(maps,null,2)+";\n");
