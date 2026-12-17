'use strict';
// Pátio original. As coordenadas de treino são espelhadas no eixo Z da câmera.
function createCourt(canvas, s) {
  const T=window.THREE;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio||1));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.025,150);
  const light=new T.DirectionalLight(0xffedd1,2.3);
  light.position.set(-9,16,3);light.target.position.set(0,0,-7);
  Object.assign(light.shadow.camera,{left:-15,right:15,bottom:-14,top:15,near:.1,far:55});
  light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.025;
  scene.add(light,light.target,new T.HemisphereLight(0xe6fbff,0x898fa0,1.65));
  scene.background=new T.Color(0x90cdd4);
  scene.fog=new T.FogExp2(0xc9e1df,.028);
  const boxGeom=new T.BoxGeometry(),materials=new Map(),textures=[];
  const mint=0x82ffe0, lime=0xc2ff72, navy=0x24394a, stone=0xb0bcba, steel=0x496275, orange=0xff874f;
  const mat=(color,basic=false)=>{
    if(typeof color==='object')return color;
    const k=color+':'+basic;
    if(!materials.has(k))materials.set(k,basic?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
    return materials.get(k);
  };
  function mesh(geo,m,x,y,z,parent=scene){
    const o=new T.Mesh(geo,mat(m));o.position.set(x,y,-z);parent.add(o);return o;
  }
  function block(x,y,z,w,h,d,color,a=0,shadow=false,parent=scene){
    const o=mesh(boxGeom,color,x,y,z,parent);o.scale.set(w,h,d);o.rotation.y=a;
    o.receiveShadow=true;o.castShadow=shadow;return o;
  }
  function ring(x,y,z,r,t,c){
    const m=mesh(new T.RingGeometry(r-t,r,72),mat(c,true),x,y,z);
    m.rotation.x=-Math.PI/2;return m;
  }
  function decal(text,x,y,z,w,h,color='#eaf7f8',floor=false){
    const c=document.createElement('canvas');c.width=768;c.height=192;
    const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='900 160px Arial';ctx.fillText(text,384,104,745);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
    const material=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
    const o=mesh(new T.PlaneGeometry(w,h),material,x,y,z);
    if(floor)o.rotation.x=-Math.PI/2;
  }
  const sky=new T.Mesh(new T.SphereGeometry(104,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v; void main(){
      vec3 d=normalize(v); float f=smoothstep(0.,.62,d.y);
      vec3 c=mix(vec3(1.,.89,.71),vec3(.22,.63,.78),f);
      float r=distance(d,normalize(vec3(.52,.29,-1.)));
      c+=vec3(.32,.18,.085)*exp(-6.*r)+vec3(.7,.6,.5)*(1.-smoothstep(.062,.066,r));
      gl_FragColor=vec4(c,1.);}`,
  }));
  scene.add(sky);
  let seed=741;const random=()=>((seed=(seed*16807)%2147483647)/2147483647);
  // Relevo atrás dos limites do pátio.
  const hill=new T.ConeGeometry(1,1,6),pine=new T.ConeGeometry(1,1,7);
  for(let j=0;j<42;j++){
    const angle=j*.95,d=39+random()*26,h=12+random()*26;
    const m=mesh(hill,[0x446175,0x65839a,0x708998][j%3],d*Math.sin(angle),h/2-4,d*Math.cos(angle));
    m.scale.set(6+random()*11,h,8+random()*8);m.rotation.z=random()*.58-.29;
  }
  for(let j=0;j<38;j++){
    const a=j*.86,d=19+random()*7,h=4+random()*5;
    const x=d*Math.sin(a),z=d*Math.cos(a);
    block(x,2,z,.25,4,.25,0x43504f);
    for(let k=0;k<3;k++)mesh(pine,[0x184955,0x23605e,0x2b736e][k],x,h*(.48+k*.16),z).scale.set(1.75-k*.32,h*.5,1.75-k*.32);
  }
  block(0,-.22,6,19,.44,23,0x788b97);
  for(let j=-5;j<=17;j++){
    block(0,.003,j,18,.005,.019,0x556977);
    if(j>=-9&&j<=9)block(j,.003,6,.019,.005,22,0x556977);
  }
  for(let side of [-1,1]){
    const x=side*7.6;
    block(x,.01,6,.11,.012,22,0xf9c084);
    block(x+side*.14,.01,6,.03,.012,22,0xf9c084);
    for(let i=0;i<6;i++){
      const z=-3+4*i;
      block(side*8.94,1.5,z,.2,2.85,3.9,i%2?steel:stone);
      block(side*8.8,1.55,z-1.95,.4,3.12,.19,navy,0,true);
      block(side*8.78,2.56,z,.08,.15,3.8,mat(mint,true));
      block(side*8.82,.34,z,.12,.68,4,navy);
      for(let k=0;k<5;k++)block(x+side*.75,.02,z-1.5+k*.28,.5,.01,.1,0xf3cb9c,.56);
    }
    const z=13;
    block(side*6.9,3,z,3.6,6,4,stone,0,true);
    block(side*6.9,5.83,z,4, .35,4.5,navy,0,true);
    block(side*6.9,4.8,10.95,3.6,.9,.12,steel);
    for(let j=0;j<7;j++)block(side*6.9-1.45+j*.5,4.8,10.87,.05,1,.07,navy);
    block(side*5.63,2.5,10.91,.47,3.14,.22,0xf79563);
    block(side*6.9,6.37,z,3.36,.7,3.25,steel);
    for(let k=0;k<3;k++)block(side*6.9,6.15+k*.19,11.3,2.7,.09,.12,navy);
    block(side*6.9,7.42,z,.09,1.58,.09,navy);
    block(side*6.9,8.24,z,.15,.12,.15,mat(orange,true));
  }
  block(0,1.9,16.95,9,3.8,.28,steel);
  block(0,3.88,16.95,9.3,.18,.72,navy);
  for(let side of [-1,1]){
    block(side*2.6,1.62,16.69,1.55,3.3,.4,navy);
    block(side*2.6,1.68,16.46,.09,2.33,.07,mat(mint,true));
  }
  decal('R  /  0'+(s.level+1),0,2.13,16.78,3.06,.86);
  for(let j=0;j<6;j++)block(0,.35+j*.21,16.77,2.98,.038,.06,navy);
  let shade=0;
  const modelShades=[0x4c8989,0x758d9e,0xb6ad90,0x576776];
  for(const b of s.arena){
    const {x,z,w,d,h,a,type}=b;
    if(type==='tower')continue;
    if(type==='custom'){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.BufferAttribute(b.vertices,3));
      geometry.computeVertexNormals();
      const paint=new T.MeshLambertMaterial({color:modelShades[shade++%4],side:T.DoubleSide});
      const object=mesh(geometry,paint,0,0,0);
      object.castShadow=object.receiveShadow=true;
      continue;
    }
    const main=type==='reflect'?0xd86536:type==='pillar'?0x687d89:type==='crate'?0x278584:navy;
    block(x,h/2,z,w,h,d,main,a,true);
    if(type==='edge')continue;
    block(x,h+.012,z,w+.025,.026,d+.025,navy,a);
    block(x,h+.03,z,w-.16,.016,d-.16,type==='crate'?0x398683:steel,a);
    if(type==='pillar'){
      block(x,h*.8,z,w+.02,.12,d+.035,mat(mint,true),a);
      block(x,.16,z,w+.04,.32,d+.05,navy,a);
    }
    if(type==='reflect')for(let i=1;i<6;i++)block(x-Math.sign(x)*.265,i*.8,z,.045,.07,d,mat(0xffc378,true));
    if(type!=='crate')continue;
    for(let k of [-1,1]){
      for(let r of [-1,1]){
        block(x+k*(w/2-.095),h/2,z+r*(d/2-.042),.2,h+.06,.15,navy);
        block(x+k*(w/2-.095),h*.78,z+r*(d/2-.04),.21,.125,.17,mat(lime,true));
      }
      for(let y of [.092,h-.095])block(x,y,z+k*d/2,w-.09,.13,.066,navy);
      block(x+k*(w/2-.28),h+.045,z,.06,.015,d-.4,mat(mint,true));
      for(let j=0;j<4;j++)block(x+k*(w/2-.4),.35+j*.094,z-d/2-.01,.23,.04,.022,navy);
    }
    block(x,h*.49,z-d/2-.02,1.02,h*.57,.05,0x1b4f5a);
    decal('0'+(s.level+1),x,h*.49,z-d/2-.05,.9,.45,'#ceff86');
    ring(x,h+.055,z,.52,.035,mint);
    ring(x,h+.06,z,.14,.02,mint);
  }
  const target=s.target;
  const helper=new T.Group();scene.add(helper);
  if(s.jump){
    const z=s.config.range-1.38;
    block(s.config.side*.6,.012,z,2,.01,.075,mat(lime,true),0,false,helper);
    for(let k of [-1,1])block(s.config.side*.56+k*.14,.015,z-.38,.34,.012,.056,mat(lime,true),-k*.58,false,helper);
  }
  if(s.mode==='parede'){
    for(let off of [-.36,.36])block(target.x-off*Math.sin(target.a),.025,target.z+off*Math.cos(target.a),4,.02,.05,mat(lime,true),target.a);
    ring(target.x,.03,target.z,.26,.05,lime);
  }
  if(s.mode==='gelo'){
    const radius=[.9,.72,.65][s.level];
    for(const size of [radius,radius*.61,radius*.24])ring(target.x,.021,target.z,size,.045,lime);
    const lightbeam=new T.MeshBasicMaterial({color:lime,opacity:.14,transparent:true,depthWrite:false,side:T.DoubleSide});
    mesh(new T.CylinderGeometry(radius,radius,1.1,48,1,true),lightbeam,target.x,.56,target.z);
    const mark=mesh(new T.OctahedronGeometry(.19),mat(lime,true),target.x,1.37,target.z);
    mark.scale.y=1.36;
  }
  const glass=(c,a)=>new T.MeshBasicMaterial({color:c,opacity:a,transparent:true,depthWrite:false});
  const ghost=glass(0x70ffd2,.33),ice=mat(0x45c9c2);
  const walls=Array.from({length:4},()=>{
    const g=new T.Group();scene.add(g);
    const body=block(0,.5,0,.974,1,.814,ice,0,false,g);
    for(const x of [-.45,.45])block(x,.5,0,.026,.94,.825,mat(0xadfff0,true),0,false,g);
    block(0,.988,0,.976,.025,.84,mat(mint,true),0,false,g);
    return {g,body};
  });
  const dotGeo=new T.IcosahedronGeometry(.046,1);
  const dots=Array.from({length:48},()=>mesh(dotGeo,mat(0xfff7a6,true),0,0,0));
  const ball=mesh(new T.IcosahedronGeometry(.127,1),mat(0x65ffdf,true),0,0,0);
  const puddle=new T.Group();scene.add(puddle);
  const field=mesh(new T.CircleGeometry(1.45,64),glass(0x26d8ee,.55),0,0,0,puddle);field.rotation.x=-Math.PI/2;
  for(let j=0;j<35;j++){
    const a=j*.86,r=.18+random()*1.15;
    const chip=mesh(dotGeo,j%2?mint:0x1aaccc,Math.cos(a)*r, .06,Math.sin(a)*r,puddle);
    chip.scale.set(1.25,1+random()*3.2,1.25);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!(w&&h))return;
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=Practice.clamp(2*Math.atan(Math.tan(51.5*Practice.rad)/camera.aspect)/Practice.rad,52,95);
    camera.updateProjectionMatrix();
  }
  resize();
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  function draw(state,guide) {
    const p=state.p;
    camera.position.set(p.x,Practice.eye(state),-p.z);
    camera.rotation.set(p.pitch,-p.yaw,0,'YXZ');
    helper.visible=guide;
    const w=state.wall||((state.mode==='parede'||(state.mode==='caixa'&&state.boxReached))&&guide?Practice.previewWall(state):null);
    walls.forEach(({g,body},i)=>{
      const b=w&&w.parts[i];
      g.visible=Boolean(b&&w.valid);
      if(!g.visible)return;
      g.position.set(b.x,w.base+.042,-b.z);g.rotation.y=b.a;
      g.scale.y=state.wall?Math.max(.01,b.h-w.base):.53;
      body.material=state.wall?ice:ghost;
      body.castShadow=!!state.wall;
    });
    const arc=guide&&state.mode==='gelo'&&!state.projectile&&!state.result?Practice.predict(state).points:[];
    dots.forEach((d,i)=>{
      const q=arc[i];d.visible=!!q&&i>0;
      if(q){d.position.set(q.x,q.y+.04,-q.z);d.scale.setScalar(.48+i*.022)}
    });
    ball.visible=!!state.projectile;
    if(ball.visible){const q=state.projectile;ball.position.set(q.x,q.y,-q.z)}
    puddle.visible=!!state.impact&&state.clock<state.slowUntil;
    if(puddle.visible){const q=state.impact;puddle.position.set(q.x,q.y+.035,-q.z);puddle.scale.setScalar(Math.min(1,.1+(state.clock-state.result.at)*4))}
    renderer.render(scene,camera);
  }
  function dispose(){
    observer.disconnect();
    const geometries=new Set(),mats=new Set([...materials.values(),ghost,ice]);
    scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)mats.add(o.material)});
    [...geometries,...mats,...textures].forEach(x=>x.dispose());
    light.shadow.dispose();renderer.dispose();
  }
  return {draw,dispose};
}
