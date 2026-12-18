'use strict';
const WorldView=(()=>{
  function sceneFor(map,renderer,focus,shadows=true){
    const T=map.T,scene=new T.Scene();
    scene.background=new T.Color(0xb6d7ec);
    scene.fog=new T.FogExp2(0xc1daef,.007);
    const sun=new T.DirectionalLight(0xffeed9,2.1);
    sun.target.position.copy(focus);
    sun.position.copy(focus).add(new T.Vector3(-36,68,31));
    scene.add(new T.HemisphereLight(0xe7f4ff,0xe8c1ac,1.87),sun,sun.target);
    if(shadows){
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=T.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
      sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
      Object.assign(sun.shadow.camera,{top:60,bottom:-60,left:-60,right:60,near:.5,far:180});
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.normalBias=.055;sun.shadow.bias=-.00012;
    }
    const material=new T.MeshLambertMaterial({side:T.DoubleSide});
    // Textura triplanar gerada no espaço do modelo, sem depender das imagens ausentes.
    material.onBeforeCompile=s=>{
      s.vertexShader='attribute vec4 pigment; varying vec3 wp; varying vec3 wn; varying vec4 paint;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nwp=position; wn=normal; paint=pigment;');
      s.fragmentShader=`varying vec3 wp; varying vec3 wn; varying vec4 paint;
        float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
        `+s.fragmentShader.replace('#include <color_fragment>',`
          vec3 axis=abs(wn);
          vec2 tc=axis.y>.65?wp.xz:vec2(axis.x>axis.z?wp.z:wp.x,wp.y);
          float id=paint.w*255.;
          float detail=.98+.045*grain(floor(tc*85.));
          if(id>.5 && id<1.5){
            detail+=.045*sin(tc.y*48.+sin(tc.x*5.)+sin(tc.y*33.));
          }else if(id>1.5 && id<2.5){
            vec2 tile=tc*vec2(1.4,2.8);
            tile.x+=.5*mod(floor(tile.y),2.);
            vec2 edge=abs(fract(tile)-.5);
            detail+=.055*grain(floor(tile))-.12*smoothstep(.475,.5,max(edge.x,edge.y));
          }else if(id>2.5){detail+=.06*sin(tc.x*2.+tc.y);}
          diffuseColor.rgb=paint.rgb*detail;
        `);
    };
    for(const g of map.geometry){
      const obj=new T.Mesh(g,material);obj.castShadow=obj.receiveShadow=shadows;
      scene.add(obj);
    }
    return {scene,dispose(){sun.shadow.dispose();material.dispose();map.geometry.forEach(g=>g.dispose())}};
  }
  const look=(camera,[a,b])=>camera.rotation.set(b*Physics.rad,-a*Physics.rad,0,'YXZ');
  function preview(T,renderer,scene,l,map){
    const camera=new T.PerspectiveCamera(60,16/9,.045,260);
    camera.position.set(...l.feet);camera.position.y+=l.eyeHeight||Physics.player.eye;
    look(camera,[l.angle[0],Math.min(14,Math.max(-22,l.angle[1]*.35))]);
    if(map){
      const path=Physics.simulate(map,camera.position,l.angle,l.kind,l.conf);
      const to=new T.Vector3(...l.target);
      let pos=path.parts?camera.position.clone():path.at(Math.max(.02,path.time-.22));
      if(path.parts)pos.y+=1.7;
      const delta=pos.clone().sub(to),length=delta.length();
      const clip=map.cast(to,delta.normalize(),length,.06);
      if(clip)pos.copy(to).addScaledVector(delta,clip.distance*.89);
      camera.position.copy(pos);camera.lookAt(to);
    }
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL('image/webp',.85);
  }
  return {sceneFor,look,preview};
})();
