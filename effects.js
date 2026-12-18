'use strict';
function makeEffects(T,scene){
  const P=Physics,S=P.skills,V=T.Vector3,up=new V(0,1,0);
  const group=new T.Group();scene.add(group);
  function obj(geometry,color=0xffffff,opacity=1){
    const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false}));
    group.add(o);return o;
  }
  const ring=(color)=>{const o=obj(new T.RingGeometry(.91,1,56),color);o.rotation.x=-Math.PI/2;return o};
  const start=ring(0x9dffa1),target=ring(0x84faff),wave=ring(0xffffff),flash=obj(new T.SphereGeometry(1,24,14),0xffffff,.14);
  const tip=obj(new T.OctahedronGeometry(.105)),shaft=obj(new T.CylinderGeometry(.013,.015,.64,8));
  const light=new T.PointLight(0xffffff,3,5);group.add(light);
  const walls=Array.from({length:4},()=>obj(new T.BoxGeometry(1,1,1)));

  const field=obj(new T.CircleGeometry(1,72),0x5ee7da,.68);field.rotation.x=-Math.PI/2;
  const phase={value:0},shield={value:false};
  // Distância até os dois centros vizinhos para formar as fissuras no gelo.
  for(const o of [...walls,field]){
    o.material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{phase,shield,ground:{value:o===field}});
      shader.vertexShader='varying vec3 localPoint,face;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nlocalPoint=position;face=normal;');
      shader.fragmentShader=`varying vec3 localPoint,face; uniform float phase; uniform bool shield,ground;
        vec2 seed(vec2 x){return fract(sin(vec2(dot(x,vec2(74.37,92.3)),dot(x,vec2(31.75,57.12))))*1718.2);}
        vec3 frost(vec2 uv){
          vec2 a=fract(uv), b=floor(uv);
          float m=8.,s=8.,k=0.;
          for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
            vec2 v=vec2(float(i),float(j)),r=seed(b+v),d=v+.12+.76*r-a;
            float ds=dot(d,d);
            if(ds<m){s=m;m=ds;k=r.x;}
            else s=min(s,ds);
          }
          return vec3(1.-smoothstep(.002,.036,s-m),k,m);
        }
        `+shader.fragmentShader.replace('#include <color_fragment>',`
        vec2 coord=abs(face.y)>.5?localPoint.xz:(abs(face.x)>.5?localPoint.zy:localPoint.xy);
        float h=ground?1.-length(coord):localPoint.y+.5;
        float edge=ground?pow(length(coord),20.):pow(2.*max(abs(coord.x),abs(coord.y)),24.);
        if(shield){
          vec2 p=coord*vec2(11.,16.);
          p.x+=.5*mod(floor(p.y),2.);
          vec2 d=abs(fract(p)-.5);
          float hex=1.-smoothstep(.0,.06,abs(max(d.x,.5*d.x+.87*d.y)-.44));
          float sweep=pow(.5+.5*cos(13.*h-phase*5.),8.);
          diffuseColor.rgb*=.2+edge+.42*hex+.57*sweep;
          diffuseColor.a*=.38+.3*hex+.65*edge+.35*sweep;
        }else{
          vec2 p=(coord+vec2(.26*coord.y,.09*coord.x))*(ground?12.:4.1);
          vec3 cell=frost(p);
          float vein=cell.x+.22*frost(p*2.7).x;
          float shine=.5+.5*sin(12.*h-phase*2.4+cell.y);
          diffuseColor.rgb=mix(vec3(.016,.055,.27),diffuseColor.rgb,.11+.33*h+.21*cell.y+.11*shine);
          diffuseColor.rgb+=vec3(.5,1.,1.)*(edge*.7+vein*(.21+.5*shine)+cell.z*.26);
          diffuseColor.a*=.73+.15*cell.y+.4*vein+.3*edge;
        }
      `);
    };
  }
  const particles=Array.from({length:32},()=>obj(new T.OctahedronGeometry(.06)));
  const halo=softLight(T);
  const plume=Array.from({length:16},()=>{
    const o=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
    group.add(o);return o;
  });
  const echoes=[ring(),ring()],axis=new V(0,0,1);
  const marker=ring(0xdaff81),ping=ring(0xdaff81),pins=Array.from({length:5},()=>obj(new T.OctahedronGeometry(.105),0xffcc7f));
  for(const o of [marker,ping,...pins]){o.material.depthTest=false;o.renderOrder=5}
  const arcs=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffefa2,transparent:true,depthWrite:false}));
  arcs.geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9*12*6),3));
  arcs.frustumCulled=false;group.add(arcs);
  function electric(origin,r,age){
    const attr=arcs.geometry.attributes.position;
    let n=0;
    for(let i=0;i<9;i++){
      let prev=origin;
      for(let j=1;j<=12;j++){
        const t=i*2.4+Math.sin(i*42+j*74+Math.floor(age*24))*.12;
        const v=new V(Math.cos(t),.52*Math.sin(i*38+j*1.37+age*18),Math.sin(t));
        v.multiplyScalar(r*j/12).add(origin);
        attr.setXYZ(n++,prev.x,prev.y,prev.z);attr.setXYZ(n++,v.x,v.y,v.z);prev=v;
      }
    }
    arcs.visible=true;arcs.material.opacity=1-age/.48;attr.needsUpdate=true;
  }
  const lines=Array.from({length:2},(_,i)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*512),3));
    const line=new T.Line(g,new T.LineBasicMaterial({transparent:true,opacity:i?.99:.68,depthTest:!!i}));
    line.frustumCulled=false;group.add(line);return line;
  });
  function pathLine(i,points,color){
    const line=lines[i],g=line.geometry;
    line.material.color.setHex(color);line.visible=true;
    for(const [j,p] of points.entries())g.attributes.position.setXYZ(j,p.x,p.y,p.z);
    g.setDrawRange(0,points.length);g.attributes.position.needsUpdate=true;
  }
  function blocks(path,s,h,ghost){
    path.parts.forEach((p,i)=>{
      const w=walls[i];w.visible=true;w.position.copy(p);w.position.y+=h/2;
      w.rotation.y=-path.a;w.scale.set(s.width-.025,h,s.depth);
      w.material.color.setHex(s.color);w.material.opacity=ghost?.32:.83;
    });
  }
  function inspect(path,s,clock,shot){
    if(path.points)pathLine(0,path.points,s.color);
    if(path.parts&&!shot)blocks(path,s,s.height,true);
    path.banks.forEach(({point},i)=>{
      pins[i].visible=true;pins[i].position.copy(point);pins[i].rotation.y=clock*3;
    });
    if(!path.hit)return;
    const pulse=(clock*1.22)%1;
    for(const o of [marker,ping]){
      o.visible=true;o.position.copy(path.end);
      o.quaternion.setFromUnitVectors(axis,path.normal||up);
      o.scale.setScalar(o===marker?.38:.38+pulse*.71);
      o.material.opacity=o===marker?.93:.78*(1-pulse);
    }
  }
  // Marcas rentes ao piso para comparar as duas bases sem esconder a entrada.
  const guides=Array.from({length:8},(_,i)=>{
    const color=i<4?0x74ffad:0xffc478;
    const tile=obj(new T.BoxGeometry(1,1,1),color,i<4?.19:.08);
    const wire=new T.LineSegments(new T.EdgesGeometry(tile.geometry),
      new T.LineBasicMaterial({color,depthWrite:false,transparent:true,opacity:.92}));
    group.add(wire);return {tile,wire};
  });
  function footprint(route,offset){
    route.parts.forEach((p,i)=>{
      const {tile,wire}=guides[i+offset];
      for(const o of [tile,wire]){
        o.visible=true;o.position.copy(p);o.position.y+=offset?.054:.13;
        o.rotation.y=-route.a;o.scale.set(S.parede.width-.035,offset?.054:.21,S.parede.depth);
      }
    });
  }
  function draw(l,guide,preview,shot,kind,inspection,clock,reference,aligned,model){
    phase.value=clock;shield.value=kind==='escudo';
    group.children.forEach(o=>o.visible=false);
    if(model){blocks(reference,S.parede,S.parede.height,false);return}
    if(inspection)inspect(inspection,S[kind],clock,shot);
    if(guide){
      start.position.set(...l.feet);start.position.y+=.025;start.scale.setScalar(P.limits.position);start.visible=true;
      target.position.set(...l.target);target.position.y+=.04;target.scale.setScalar(.9);target.visible=true;
      target.material.depthTest=false;
      target.scale.setScalar(reference?.16:.9);
      target.material.color.setHex(reference?0x9effa6:0x84faff);
      if(reference)footprint(reference,0);
    }
    if(preview){
      if(reference&&preview.parts&&!aligned)footprint(preview,4);
      else if(preview.parts)blocks(preview,S[kind],S[kind].height,true);
      else if(guide)pathLine(0,preview.points,S[kind].color);
    }
    if(!shot)return;
    const {path,age,snap}=shot;
    const s=S[snap.kind],endTime=age-path.time,t=Math.min(path.time,age),p=path.at(t);
    const burst=(origin,dt)=>{
      for(const [i,o] of particles.entries()){
        const a=i*2.4,b=2+i%6;
        o.position.copy(origin).add(new V(Math.cos(a)*dt*b,dt*(i%7)-dt*dt*6,Math.sin(a)*dt*b));
        const scale=Math.max(.01,1-dt/P.timing.burst);
        o.visible=true;o.rotation.set(a+dt*7,a,a-dt*8);o.scale.set(scale*.55,scale*(1+i%4),scale*.55);
        o.material.color.setHex(i%4?s.color:0xffffff);
      }
    };
    if(s.type==='wall'){
      if(age<s.duration)blocks(path,s,path.rise,false);
      if(age<s.grow)burst(p.clone().addScaledVector(up,path.rise),age%P.timing.burst);
      if(age>=s.duration&&age<s.duration+P.timing.burst)burst(p.clone().addScaledVector(up,s.height),age-s.duration);
      return;
    }
    if(s.type==='shield'){
      const h=3*P.clamp(Math.min(age/s.grow,(s.duration-age)/s.fade),0,1);
      for(let i=-1;i<=1;i++){
        const o=walls[i+1],a=path.a;
        o.visible=h>0;o.material.color.setHex(s.color);o.material.opacity=.64;
        o.rotation.y=-a-i*.55;o.scale.set(2.1,h,.13);
        o.position.copy(p).add(new V(i*1.94*Math.cos(a)-Math.abs(i)*.54*Math.sin(a),h/2,i*1.94*Math.sin(a)+Math.abs(i)*.54*Math.cos(a)));
      }
      return;
    }
    if(!path.hit&&endTime>=0)return;
    const dt=endTime-(s.delay||0);
    if(dt<.6){
      light.visible=true;light.position.copy(p);light.color.setHex(s.color);
      light.intensity=dt<0?1.2:9*(1-dt/.6);
    }
    if(dt<.55){
      const core=plume[0];core.visible=true;core.position.copy(p);
      core.material.color.setHex(s.color);
      core.scale.setScalar(dt<0?.98:1.4+dt*5);
      core.material.opacity=dt<0?.89:1-dt/.55;
    }
    if(dt<0){
      tip.visible=true;tip.position.copy(p);tip.material.color.setHex(s.color);
      if(s.type==='bow'){
        const v=p.clone().sub(path.at(Math.max(0,t-.01))).normalize();
        shaft.visible=true;shaft.position.copy(p).addScaledVector(v,-.31);
        shaft.quaternion.setFromUnitVectors(up,v);tip.quaternion.copy(shaft.quaternion);tip.scale.set(.6,1.4,.6);
      }else {tip.scale.setScalar(1);tip.rotation.set(t*4,t*6,t*2)}
      if(s.type==='wave'){
        flash.visible=true;flash.material.color.setHex(s.color);flash.position.copy(p);flash.scale.setScalar(s.radius);
        flash.material.opacity=.13;
        const direction=p.clone().sub(path.at(Math.max(0,t-.04))).normalize();
        echoes.forEach((o,i)=>{
          o.visible=true;o.position.copy(p).addScaledVector(direction,-i*.53);
          o.quaternion.setFromUnitVectors(axis,direction);o.scale.setScalar(s.radius*(.89+.1*Math.sin(16*t+i)));
          o.material.color.setHex(s.color);o.material.opacity=.56-i*.23;
        });
      }
      const trail=plume.map((o,i)=>{
        const f=i/plume.length,loc=path.at(Math.max(0,t-f*P.timing.trail));
        if(i&&endTime<0){
          o.visible=true;o.position.copy(loc);o.scale.setScalar(.42-.31*f);
          o.material.opacity=.69*(1-f);o.material.color.setHex(s.color);
        }
        return loc;
      });
      pathLine(1,trail,s.color);
    }
    const bank=path.banks.find(b=>age>b.time&&age-b.time<.32);
    if(bank)burst(bank.point,age-bank.time);
    if(dt<0)return;
    if(snap.kind==='choque'&&dt<.48)electric(p,s.radius*Math.min(1,.1+dt*4),dt);
    if(dt<P.timing.burst)burst(p,dt);
    if(s.type==='orb'&&dt<s.duration){
      field.visible=true;field.position.copy(p);field.position.y+=.03;
      field.scale.setScalar(s.radius*Math.min(1,.1+dt*3));
      field.material.opacity=.73*Math.min(1,s.duration-dt);
    }
    const pulse=s.interval?dt%s.interval:dt;
    if(dt<(s.pulses||1)*(s.interval||1)&&pulse<1){
      if(snap.kind==='spot')echoes.forEach((o,i)=>{
        o.visible=true;o.position.copy(p);o.rotation.set(i*.94,.5+clock*.32,0);
        o.material.color.setHex(s.color);o.material.opacity=.56*(1-pulse);
        o.scale.setScalar(Math.max(.02,s.radius*pulse*(1-i*.19)));
      });
      for(const o of [wave,flash]){
        o.visible=true;o.position.copy(p);o.position.y+=.04;o.material.color.setHex(s.color);
        o.scale.setScalar(Math.max(.03,s.radius*pulse));o.material.opacity=(o===wave?.88:.19)*(1-pulse);
      }
    }
  }

  return {draw,dispose(){halo.dispose();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}};
}
