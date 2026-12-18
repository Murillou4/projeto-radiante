'use strict';
// Para rotas sem coordenadas no manifesto, procura a maior concentração de
// superfícies planas no setor correspondente. As sementes são vértices baricêntricos.
module.exports=function anchors(m,meta,region,allowed){
  const T=m.T,box=meta.clip;
  function center(pattern){
    const i=meta.levels.findIndex(l=>pattern.test(l));
    if(i===-1)return;
    const g=m.geometry[i],idx=g.index,vertex=g.attributes.position;
    const a=new T.Vector3(),b=a.clone(),c=a.clone(),cells=new Map();
    for(let j=0;j<idx.count;j+=3){
      a.fromBufferAttribute(vertex,idx.getX(j));
      b.fromBufferAttribute(vertex,idx.getX(j+1));
      c.fromBufferAttribute(vertex,idx.getX(j+2));
      if(Math.abs(a.y-b.y)>.05||Math.abs(c.y-b.y)>.05||Math.abs(a.y+meta.origin_y)>4.5)continue;
      const area=Math.abs((a.x-b.x)*(c.z-b.z)-(c.x-b.x)*(a.z-b.z))*.5;
      if(area<.035)continue;
      a.add(b).add(c).multiplyScalar(1/3);
      const x=a.z+meta.origin_x,z=meta.origin_z-a.x;
      if(x<box[0]||x>box[3]||z<box[2]||z>box[5])continue;
      const key=[Math.round(a.x/3),Math.round(a.y),Math.round(a.z/3)].join(',');
      if(!cells.has(key))cells.set(key,{point:a.clone(),area:0});
      const cell=cells.get(key);
      cell.area+=Math.min(area,6);
    }
    const flat=Array.from(cells.values());
    for(const cell of flat)cell.score=flat.reduce((s,other)=>s+other.area/(1+cell.point.distanceToSquared(other.point)/49),0);
    for(const {point} of flat.sort((a,b)=>b.score-a.score)){
      const f=m.floor(point.clone().add(new T.Vector3(0,1,0)),1.4);
      if(f&&allowed(f.point)&&Math.abs(f.point.y-point.y)<.22&&f.normal.y>.96&&!m.resolve(f.point.clone().add(new T.Vector3(0,.01,0)),1.8,.32,true))return f.point;
    }
  }
  const site=center(new RegExp('_'+region+'(Site)?$','i'));
  const start=center(new RegExp('_AtkPath_?(To)?'+region+'(Site)?$','i'))||center(/_Atk(Spawn)?$/i);
  if(!site||!start)throw Error('Não há rota no setor '+region);
  return {site,start};
};
