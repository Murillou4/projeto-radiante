'use strict';
// Os dedos fazem contato com o arco e a corda. O punho fica no prolongamento do antebraço.
function bowPose(T,draw,shiftX=0,shiftY=0,kick=0,tilt=0){
  const V=T.Vector3,up=new V(0,1,0);
  const position=new V(-.117+.072*draw+shiftX,-.174+.053*draw+shiftY,-.628-.05*draw+.014*kick);
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(0,.485-.369*draw,.263-.126*draw+tilt,'YZX'));
  const local=(x,y,z)=>new V(x,y,z).applyQuaternion(rotation).add(position);
  const nock=local(0,.034,.276+.119*draw),rest=local(.027,.034,0);
  const aim=rest.clone().sub(nock).normalize();
  function grip(side,contact){
    let elbow,shoulder;
    if(side<0){
      shoulder=new V(-.195,-.23,.08);
      const axis=contact.clone().sub(shoulder),length=axis.length();axis.normalize();
      const pole=new V(-1,-.53,.04);
      pole.addScaledVector(axis,-axis.dot(pole)).normalize();
      const along=(length**2+.345**2-.375**2)/(2*length);
      elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,.345**2-along**2)));
    }else{
      // Ao tensionar, o cotovelo de tração recua e converge para o eixo da flecha.
      const rear=new V(.78-.31*draw,-.24+.08*draw,.69+.24*draw).normalize();
      elbow=contact.clone().addScaledVector(rear,.375);
      shoulder=elbow.clone().add(new V(-.077,-.018,.335));
    }
    const forward=contact.clone().sub(elbow).normalize();
    const wrist=contact.clone().addScaledVector(forward,-.092);
    const across=up.clone().applyQuaternion(rotation).multiplyScalar(-side);
    const back=across.clone().cross(forward).normalize();
    across.crossVectors(forward,back);
    const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(across,forward,back));
    return {shoulder,elbow,wrist,q,contact};
  }
  const hold=grip(-1,local(-.03,-.029,-.02));
  const pull=grip(1,nock.clone().add(new V(.034+.066*kick,-.027-.066*kick,.005+.045*kick)));
  return {position,rotation,hold,pull,nock,aim,rest,relaxed:local(0,.034,.095)};
}
if(typeof module!=='undefined')module.exports=bowPose;
// Rig em metros. -Z aponta para a frente, a origem é a câmera.
function makeHands(T,renderer){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.008,3),V=T.Vector3;
  const P=Physics,c=P.clamp,timing=P.timing,up=new V(0,1,0);
  const dir=new T.DirectionalLight(0xffedd8,2.25),rim=new T.DirectionalLight(0xb7d8ff,2.8);
  dir.position.set(-2,4,1);rim.position.set(1,1,-2);
  const light=new T.PointLight(0x62e9ff,.01,.34);
  scene.add(dir,rim,new T.HemisphereLight(0xe4faff,0x8797c1,1.55),light);
  const mat=(color,metalness=.28,roughness=.52)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
  function cloth(color){
    const m=mat(color,.04,.81);
    m.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 fiber;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfiber=position;');
      s.fragmentShader='varying vec3 fiber;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        vec2 w=(fiber.xy+fiber.z*vec2(.47,.22))*1900.;
        float grain=fract(52.982*fract(dot(floor(w),vec2(.06711,.00584))));
        float knit=cos((w.x+w.y)*1.8)*cos((w.x-w.y)*1.8);
        diffuseColor.rgb*=.91+.17*grain+.12*knit;
      `);
    };
    return m;
  }
  const shell=mat(0x24364e,.46),pad=mat(0x425674,.36),edge=mat(0xb4cadd,.61,.29),trim=mat(0xe6aa60,.54,.36);
  const dark=cloth(0x111827),leather=cloth(0x273349),rubber=mat(0x0a101d,.15,.62);
  const glow=new T.MeshBasicMaterial({color:0x9bffff,side:T.DoubleSide}),white=new T.MeshBasicMaterial({color:0xf5feff});
  function mesh(parent,g,material){
    const obj=new T.Mesh(g,material);parent.add(obj);return obj;
  }
  function group(parent){const g=new T.Group();parent.add(g);return g}
  // Seções elípticas e retangulares arredondadas. Todas as peças compartilham o eixo Y.
  function loft(rows,n=16,power=1){
    const pos=[],idx=[],shape=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
    for(let i=0;i<rows.length;i++){
      const [y,w,d,dx=0,dz=0]=rows[i];
      for(let k=0;k<n;k++){
        const a=k*Math.PI*2/n;
        pos.push(dx+w*shape(Math.cos(a)),y,dz+d*shape(Math.sin(a)));
        if(!i)continue;
        const b=(i-1)*n+k,j=(i-1)*n+(k+1)%n;
        idx.push(b,b+n,j,j,b+n,j+n);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
  }
  function between(obj,a,b){
    const d=b.clone().sub(a);
    obj.position.copy(a);obj.scale.y=d.length();obj.quaternion.setFromUnitVectors(up,d.normalize());
  }
  function rod(parent,paint,r){return mesh(parent,loft([[0,r,r],[1,r,r]],8),paint)}
  function piping(parent,paint,r,coords){
    const path=new T.CatmullRomCurve3(coords.map(x=>new V(...x)));
    return mesh(parent,new T.TubeGeometry(path,coords.length*3,r,5),paint);
  }
  function finger(parent,index){
    const thumb=index===4,len=[.078,.085,.081,.067,.074][index],w=[.0118,.012,.0116,.0105,.015][index];
    const rows=[[-.16,.6],[-.08,.98],[0,1.04],[.12,1.02],[.31,.94],[.38,.93],[.4,.89],[.44,.96],
      [.51,.93],[.64,.86],[.69,.84],[.71,.79],[.75,.84],[.82,.84],[.9,.78],[.96,.61],[.992,.34],[1,0]];
    const g=loft(rows.map(([s,k])=>[s*len,k*w,k*w*1.04,0,-Math.max(0,s-.8)*.008]),16,.85);
    const joints=[],weights=[],bones=[];
    for(const [s] of rows){
      const i=s<.57?0:1,mix=c((s-(i?.59:.27))/.25,0,1);
      for(let k=0;k<16;k++){joints.push(i,i+1,0,0);weights.push(1-mix,mix,0,0)}
    }
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    const glove=new T.SkinnedMesh(g,dark);
    for(let i=0;i<3;i++){
      const b=new T.Bone();(bones[i-1]||glove).add(b);b.position.y=[0,.41,.30][i]*len;bones.push(b);
      const l=len*[.32,.215,.205][i];
      const cap=mesh(b,loft([[-.002,0,0],[0,w*.61,w*.35],[.003,w*.88,w*.38],[l*.76,w*.78,w*.35],[l*.95,w*.55,w*.25],[l,0,0]],12,.58),i===2?rubber:leather);
      cap.position.z=w*(.76-i*.075);
      if(i<2)mesh(b,loft([[l-.002,w*.85,w*.91],[l,w*.97,w*(i?.91:1)],[l+.002,w*.86,w*.86]],12),rubber);
    }
    glove.bind(new T.Skeleton(bones));glove.frustumCulled=false;
    glove.position.set(thumb?-.032:(index-1.5)*.022,thumb?.039:.094-[.002,0,.003,.009,0][index],thumb?-.013:0);
    parent.add(glove);
    return {bones,glove};
  }
  function arm(sign){
    const hand=group(scene);
    hand.scale.x=sign;
    mesh(hand,loft([[-.025,0,0],[-.024,.033,.027],[.008,.036,.026],[.03,.041,.025],[.057,.045,.024],[.078,.046,.021],[.091,.043,.017],[.099,.029,.013],[.102,0,0]],24,.72),dark);
    const mound=mesh(hand,new T.SphereGeometry(1,20,12),leather);
    mound.position.set(-.023,.039,-.012);mound.scale.set(.021,.034,.017);mound.rotation.z=.41;
    // Reforço articulado, costura de contorno e dois frisos em V.
    for(const [z,w,m] of [[.019,.041,rubber],[.021,.038,leather],[.023,.033,shell]]){
      const a=mesh(hand,loft([[.006,.013,0],[.013,w*.74,.005],[.024,w*.94,.007],[.062,w,.007],[.076,w*.84,.005],[.083,.015,0]],16,.53),m);
      a.position.z=z;a.rotation.x=-.047;
    }
    for(const side of [-1,1]){
      piping(hand,pad,.00083,[[side*.028,.016,.024],[side*.035,.033,.025],[side*.036,.056,.024],[side*.031,.074,.022]]);
      for(let i=0;i<2;i++){
        const y=.04+i*.011;
        piping(hand,i?glow:trim,i?.0014:.002,[[0,y,.0295],[side*.012,y+.005,.028],[side*.021,y+.012,.027]]);
      }
    }
    for(let i=0;i<4;i++){
      const cap=mesh(hand,new T.SphereGeometry(1,12,8),rubber);
      cap.position.set((i-1.5)*.021,.083-[.002,0,.003,.008][i],.014);
      cap.scale.set(.0102,.013,.007);
    }
    const fingers=Array.from({length:5},(_,i)=>finger(hand,i));
    const forearm=group(scene);
    mesh(forearm,loft([[0,.065,.06],[.25,.068,.059],[.5,.056,.05],[.63,.05,.044],[.68,.052,.047],[.7,.046,.04],
      [.73,.048,.043],[.77,.043,.038],[.82,.042,.037],[.89,.038,.034],[1.055,.035,.029],[1.09,0,0]],24),leather);
    for(const [y,w,len,m] of [[.69,.05,.024,rubber],[.735,.049,.04,shell],[.782,.046,.015,trim],[.8,.045,.12,rubber],[.922,.041,.026,pad],[.95,.04,.017,dark]]){
      mesh(forearm,loft([[y,w*.91,w*.81],[y+.008,w,w*.94],[y+len-.006,w*.98,w*.92],[y+len,w*.91,w*.81]],24),m);
    }
    for(let i=0;i<3;i++){
      const z=.81+i*.037;
      mesh(forearm,loft([[z,.043,.04],[z+.006,.045,.042],[z+.022,.044,.041],[z+.026,.042,.039]],24),i===1?shell:dark);
    }
    const upper=mesh(scene,loft([[0,.09,.085],[1,.068,.061]]),dark);
    function freeArm(wrist){
      const shoulder=new V(sign*.195,-.21,.08),axis=wrist.clone().sub(shoulder),len=axis.length();
      axis.normalize();
      const pole=new V(sign*.6,-1,.25);pole.addScaledVector(axis,-axis.dot(pole)).normalize();
      const offset=(len*len+.34**2-.29**2)/(2*len);
      const elbow=shoulder.clone().addScaledVector(axis,offset).addScaledVector(pole,Math.sqrt(Math.max(0,.34**2-offset**2)));
      return {shoulder,elbow};
    }
    function pose(wrist,rotation,grip,phase,contact){
      const {shoulder,elbow}=contact||freeArm(wrist);
      between(upper,shoulder,elbow);between(forearm,elbow,wrist);
      hand.position.copy(wrist);
      if(contact)hand.quaternion.copy(contact.q);
      else hand.rotation.set(...rotation,'YXZ');
      for(const [i,{bones,glove}] of fingers.entries()){
        const amount=grip+i*.038+Math.sin(phase*2+i)*.024,fold=c(grip,0,1);
        if(i===4){
          if(contact)glove.rotation.set(sign<0?-1.06:-.72,-.36,.11,'ZXY');
          else glove.rotation.set(-.4,.97,.45-.7*fold,'ZXY');
          bones[0].rotation.x=-.18-.37*fold;bones[1].rotation.x=-.22-.45*fold;bones[2].rotation.x=-.19;
        }else{
          glove.rotation.z=contact?(sign>0&&i===0?.085:0):(1.5-i)*(.17-.15*fold);
          bones[0].rotation.x=-amount*(contact?(sign>0?.13:.47):.72);bones[1].rotation.x=-amount*1.35;bones[2].rotation.x=-amount*.84;
        }
      }
    }
    return pose;
  }
  const left=arm(-1),right=arm(1),bow=group(scene),limbs=[],strings=[];
  const gripPaint=cloth(0x342732),cable=mat(0xa1bbc8,.33);
  mesh(bow,loft([[-.108,.022,.021],[-.07,.017,.018],[.044,.016,.017],[.073,.021,.022]]),gripPaint);
  mesh(bow,new T.BoxGeometry(.036,.007,.023),trim).position.set(.016,.026,0);
  for(let j=0;j<14;j++){
    const wrap=mesh(bow,loft([[0,.017,.018],[.001,.018,.019],[.008,.018,.019],[.009,.017,.018]]),dark);
    wrap.position.y=-.081+j*.0095;wrap.rotation.x=-.18;
  }
  for(const side of [-1,1]){
    const limb=group(bow);limb.position.y=side===1?.058:-.09;limb.scale.y=side;
    const profile=[[0,.019,.021,0,0],[.018,.022,.025,0,-.006],[.049,.022,.032,0,-.026],[.105,.017,.026,0,-.07],
      [.148,.016,.022,0,-.079],[.2,.014,.019,0,-.066],[.265,.011,.014,0,-.033],[.353,.009,.012,0,.019],[.398,.007,.009,0,.032],[.43,.004,.006,0,.026],[.439,0,0,0,.024]];
    mesh(limb,loft(profile,12,.53),shell);
    for(const [x,depth,r,m] of [[-.69,.79,.002,trim],[.69,.79,.002,edge],[0,1,.004,rubber],[0,1.115,.0026,glow]]){
      piping(limb,m,r,profile.slice(1,-1).map(([y,w,d,_,z])=>[x*w,y,z+d*depth]));
    }
    mesh(limb,loft([[.023,0,0,0,.021],[.042,.022,.009,0,.018],[.066,.021,.011,0,.009],[.128,.015,.008,0,-.022],[.17,.011,.007,0,-.036],[.19,0,0,0,-.044]],10,.55),pad);
    piping(limb,glow,.0025,[[0,.04,.027],[0,.065,.021],[0,.126,-.013],[0,.174,-.031]]);
    for(const [y,z,w,d,h,m] of [[.003,-.001,.022,.025,.01,trim],[.014,-.004,.023,.03,.013,shell],
      [.023,-.008,.024,.031,.004,glow],[.034,-.012,.025,.036,.014,edge],[.16,-.061,.018,.032,.015,trim],
      [.175,-.063,.017,.027,.01,rubber],[.186,-.067,.016,.025,.004,glow],[.349,.015,.012,.016,.019,trim]]){
      const band=mesh(limb,loft([[0,w*.86,d*.89],[.002,w,d],[h-.002,w,d],[h,w*.86,d*.86]],12,.61),m);
      band.position.set(0,y,z);
    }
    for(const [r,z,m] of [[.019,.018,rubber],[.015,.022,trim],[.012,.024,shell],[.008,.026,glow],[.004,.028,white]]){
      const jewel=mesh(limb,new T.CylinderGeometry(r,r,.005,8),m);
      jewel.rotation.x=1.03;jewel.position.set(0,.063,z);
    }
    limbs.push(limb);strings.push(rod(scene,cable,.00057));
  }
  const arrow=group(scene),head=group(arrow),tail=group(arrow);
  arrow.scale.y=1.13;
  mesh(arrow,loft([[0,.005,.005],[.025,.004,.004],[.45,.004,.004],[.46,.008,.008]],12),shell);
  head.position.y=.45;
  mesh(head,loft([[0,.007,.007],[.012,.012,.012],[.033,.012,.012],[.046,.009,.009],[.094,0,0]],8),edge);
  mesh(head,loft([[.014,.0125,.0125],[.028,.0125,.0125]],8),glow);
  for(let i=0;i<3;i++){
    const a=group(head);a.rotation.y=i*2*Math.PI/3;
    mesh(a,loft([[.005,0,0,.021],[.028,.009,.002,.015],[.056,.005,.002,.011],[.094,0,0]],6),shell);
    piping(a,glow,.00155,[[.019,.011,0],[.021,.028,0],[.014,.053,0],[.001,.091,0]]);
    const vane=mesh(tail,loft([[.009,.002,.014,0,.011],[.039,.002,.013,0,.012],[.088,0,0,0,.002]],6),i?pad:glow);
    vane.rotation.y=i*2*Math.PI/3;
  }
  const energy=rod(arrow,glow,.00125);energy.position.set(0,0,.0042);
  const orb=group(scene),ice=group(orb),prism=group(orb);
  const clockUniform={value:0},tint={value:glow.color};
  const liquid=new T.ShaderMaterial({
    uniforms:{time:clockUniform,tint},
    vertexShader:`varying vec3 n,p,v;
      void main(){p=position*17.; n=normalMatrix*normal;
        vec4 q=modelViewMatrix*vec4(position,1.); v=-q.xyz; gl_Position=projectionMatrix*q;}`,
    fragmentShader:`varying vec3 n,p,v;
      uniform float time; uniform vec3 tint;
      void main(){
        vec3 N=normalize(n),V=normalize(v);
        float facing=abs(dot(N,V)),rim=pow(1.-facing,2.);
        vec3 q=p;
        for(int i=1;i<=4;i++){
          float k=float(i);
          q+=.4/k*sin(q.yzx*(3.+k)+time*.85+q.zxy*2.);
        }
        float vein=abs(sin(q.x*4.+q.z*2.+q.y*3.-time));
        float arc=.022/(.016+vein);
        float caustic=pow(.5+.5*sin(q.y*5.+q.x*4.+time),5.);
        vec3 color=mix(vec3(.005,.022,.095),tint,.14+.21*caustic+.08*q.y);
        color+=tint*(arc*.64+2.8*rim+.32*pow(facing,14.));
        color+=vec3(.85,1.,1.)*(pow(rim,4.)+.9*pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.42,.61,.64)))),44.));
        color+=vec3(.02,.2,.38)*pow(1.-abs(facing-.39),10.);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  mesh(ice,new T.SphereGeometry(.055,56,40),liquid);
  const facets=mat(0x7b61c1,.5,.23);facets.emissive.setHex(0x320574);
  mesh(prism,new T.OctahedronGeometry(.041),glow);
  const petals=[];
  for(let i=0;i<8;i++){
    const piece=group(prism);piece.rotation.y=i*Math.PI/2;piece.scale.y=i<4?1:-1;
    const petal=group(piece);petals.push(petal);
    mesh(petal,loft([[0,0,0,0,.044],[.007,.031,.012,0,.033],[.021,.024,.011,0,.03],[.067,0,0,0,.004]],4),facets);
    piping(petal,glow,.0013,[[0,.006,.045],[0,.02,.041],[0,.061,.009]]);
  }
  const rings=[];
  for(let i=0;i<2;i++){
    const ring=group(orb);
    mesh(ring,new T.TorusGeometry(.066+i*.006,.0007,5,80,Math.PI*1.58),i?white:glow);
    for(let j=0;j<9;j++){
      const a=j*2.4,r=.067+i*.007+(j%3)*.005;
      const shard=mesh(ring,new T.OctahedronGeometry(j%3?.0014:.0035),j%3?white:glow);
      shard.position.set(r*Math.cos(a),r*Math.sin(a),Math.sin(j*7)*.014);
      shard.rotation.z=a;shard.scale.y=2.1;
    }
    rings.push(ring);
  }
  const halo=new T.Sprite(new T.SpriteMaterial({map:softLight(T),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  orb.add(halo);halo.position.z=.057;halo.scale.setScalar(.24);halo.material.opacity=.27;
  let blend=0,clock=0,walk=0,breath=0,load=0,sway=0,bob=0,gesture=0,shift=0,previous='idle';
  function render(p,kind,dt,anim){
    const s=P.skills[kind],pull=s.type==='bow',cast=anim.state==='release';
    const k=1-Math.exp(-dt/timing.blend);
    clock+=dt;
    if(anim.state!==previous){previous=anim.state;gesture=1}
    gesture=Math.max(0,gesture-dt/timing.blend);
    const move=Math.hypot(p.vel.x,p.vel.z);
    walk+=dt*(4+move*1.5);breath+=(move/P.player.run-breath)*k;
    shift+=((p.vel.x*Math.cos(p.look[0]*P.rad)+p.vel.z*Math.sin(p.look[0]*P.rad))*.004-shift)*k;
    const lower=anim.state==='equip'?1-c(anim.age/s.equip,0,1):anim.state==='cancel'?Math.min(1,anim.age/timing.swap):0;
    blend+=(lower-blend)*k;
    load+=((cast?0:anim.charge)-load)*(cast?1-Math.exp(-dt*48):k);
    sway+=(c(anim.dx*.003,-.055,.055)-sway)*k;
    bob+=(c(anim.dy*.003,-.04,.04)-bob)*k;
    const kick=cast?Math.sin(c(anim.age/(pull?timing.recoil:timing.throw),0,1)*Math.PI):0;
    const x=Math.sin(walk)*.018*breath-sway-shift,y=Math.cos(walk*2)*.011*breath+.004*Math.sin(clock*2.4)-.28*blend-bob-.028*p.duck-.009*p.vel.y-.05*p.landing;
    const flip=anim.switching;

    glow.color.setHex(s.color);light.color.copy(glow.color);clockUniform.value=clock;
    light.intensity=.009+.013*load+.016*kick;
    orb.visible=!pull&&(!cast||anim.age>s.recover*.65);
    bow.visible=pull;arrow.visible=pull&&(!cast||anim.age>s.recover*.7);
    for(const str of strings)str.visible=pull;
    if(pull){
      const pose=bowPose(T,load,x,y,kick,.09*flip+.18*blend);
      bow.position.copy(pose.position);bow.quaternion.copy(pose.rotation);
      const {hold,pull:draw,nock,aim}=pose;
      left(hold.wrist,null,1.19,clock,hold);
      right(draw.wrist,null,.94-.66*kick,clock,draw);
      const stringEnd=cast?pose.relaxed:nock;
      for(let i=0;i<2;i++){
        const limb=limbs[i];
        limb.rotation.x=(i?1:-1)*(.26*load-.035*kick);
        const tip=limb.localToWorld(new V(0,.422,.027));
        between(strings[i],tip,stringEnd);
      }
      arrow.position.copy(nock);arrow.quaternion.setFromUnitVectors(up,aim);
      energy.scale.y=.448*(.09+.91*load);
      head.rotation.y=load*2+clock*.4;light.position.copy(bow.position).add(new V(.05,.053,.084));
    }else{
      const wall=s.type==='wall'||s.type==='shield',iso=s.agent==='Iso';
      const center=new V(.187+x-(wall?.105:.065)*kick,-.088+y+(wall?.026:.085)*kick,-.422-.15*kick);
      light.position.copy(center);
      orb.position.copy(center);orb.position.y+=Math.sin(clock*2.8)*.006;
      orb.scale.setScalar(c(cast?(anim.age/s.recover-.65)*3:1,.01,1));
      ice.visible=!iso;prism.visible=iso;prism.rotation.set(.21,clock*1.1,.17+.6*flip);
      petals.forEach(p=>p.position.y=(wall?.012:.002)+.005*(1+Math.sin(3*clock)));
      halo.material.color.copy(glow.color);
      rings.forEach((r,i)=>r.rotation.set(1.02+i*.79+.18*Math.sin(clock+i),.36*Math.sin(clock*.72)+flip,(i?-1:1)*clock*.9));
      right(center.clone().add(new V(.092,-.116,.045)),[1.58,-2.19,-.06-.2*flip],.39-.34*kick+.06*gesture,clock);
      left(new V((wall?-.216:-.24)+x+.04*kick,(wall?-.17:-.194)+y+.08*kick,-.372-.13*kick),
        [wall?-.77:-1.08,-.65,-.37+.3*flip],(wall?.18:.31)-.2*kick,clock);
    }
    camera.aspect=renderer.domElement.width/renderer.domElement.height;camera.updateProjectionMatrix();
    renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=true;
  }
  return {render,dispose(){halo.material.map.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.skeleton?.dispose()})}};
}

function softLight(T){
  const n=96,bytes=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const d=Math.hypot(x-n/2,y-n/2)*2/n;
    bytes.set([255,255,255,Math.round(255*Math.max(0,1-d)**2.8)],4*(x+y*n));
  }
  const t=new T.DataTexture(bytes,n,n);t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
