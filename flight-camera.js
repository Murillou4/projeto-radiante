'use strict';
// A câmera de inspeção nunca escreve no personagem ou no instantâneo de lançamento.
function flightCamera(map,P) {
  const T=map.T,V=T.Vector3;
  const position=new V(),look=[0,0];
  let path=null,enabled=false;
  function enter(camera,route){
    enabled=true;path=route;
    position.copy(camera.position);
    const d=camera.getWorldDirection(new V());
    look[0]=Math.atan2(d.x,-d.z)/P.rad;
    look[1]=Math.asin(P.clamp(d.y,-1,1))/P.rad;
  }
  function focus(){
    if(!path?.hit)return false;
    const end=path.end;
    // Prefere uma vista oblíqua do lado de chegada, sem paredes entre a câmera e o impacto.
    const incoming=path.at(Math.max(0,path.time-.25)).clone().sub(end);
    const yaw=path.parts?path.a+Math.PI:Math.atan2(incoming.x,-incoming.z);
    let best=-Infinity;
    for(const delta of [0,.7,-.7,1.55,-1.55,2.35,-2.35,Math.PI]){
      for(const pitch of [34,55,76,16,-15,-42]){
        const dir=P.direction(T,(yaw+delta)/P.rad,pitch);
        if(path.normal&&dir.dot(path.normal)<.07)continue;
        const far=path.parts?10:7;
        const distance=(map.cast(end,dir,far,.025)?.distance??far)-.22;
        const score=distance-Math.abs(pitch-42)*.018-Math.abs(delta)*.22;
        if(distance<=.06||score<=best)continue;
        best=score;position.copy(end).addScaledVector(dir,distance);
      }
    }
    if(best===-Infinity)position.copy(end).addScaledVector(path.normal||new V(0,1,0),.8);
    const d=end.clone().sub(position);
    look[0]=Math.atan2(d.x,-d.z)/P.rad;look[1]=Math.atan2(d.y,Math.hypot(d.x,d.z))/P.rad;
    return true;
  }
  function step(keys,dt){
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
    const v=P.direction(T,...look).multiplyScalar(axis('KeyW','KeyS'));
    v.addScaledVector(P.direction(T,look[0]+90,0),axis('KeyD','KeyA'));
    v.y+=Number(keys.has('Space'))-Number(keys.has('KeyX')||keys.has('ControlLeft')||keys.has('ControlRight'));
    const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?32:10;
    position.addScaledVector(v.normalize(),speed*dt);
  }
  return {enter,focus,step,position,look,get enabled(){return enabled},get path(){return path},exit(){enabled=false;path=null}};
}
if(typeof module!=='undefined')module.exports=flightCamera;
