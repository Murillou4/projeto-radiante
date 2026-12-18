'use strict';
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const fs=require('fs'),path=require('path'),url=require('url');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage();
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-700))});
    await page.goto(url.pathToFileURL(path.resolve('index.html')).href+'#evolucao');
    for(const src of ['assets/three.js','assets/bvh.js','mapkit.js','lineups.js','physics.js','world-view.js']){
      const sym={'assets/three.js':'THREE','assets/bvh.js':'MeshBVHLib','mapkit.js':'MapKit','lineups.js':'Lineups','physics.js':'Physics','world-view.js':'WorldView'}[src];
      if(await page.evaluate('typeof '+sym+'==="undefined"'))await page.addScriptTag({path:src});
    }
    fs.mkdirSync('assets/previews',{recursive:true});
    const rows=require('../lineups.js').lessons;
    for(const key of new Set(rows.map(l=>l.map))){
      const ids=process.argv.slice(2);
      if(ids.length&&!rows.some(l=>l.map===key&&ids.includes(l.id)))continue;
      const frames=await page.evaluate(async ({key,ids})=>{
        const m=await MapKit.load(key),T=m.T;
        const list=Lineups.lessons.filter(l=>l.map===key&&(!ids.length||ids.includes(l.id)));
        const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
        renderer.setSize(560,315);
        const world=WorldView.sceneFor(m,renderer,new T.Vector3(...list[0].feet));
        const frames=list.flatMap(l=>[[l.id,WorldView.preview(T,renderer,world.scene,l)],[l.id+"-end",WorldView.preview(T,renderer,world.scene,l,m)]]);
        world.dispose();renderer.dispose();renderer.forceContextLoss();
        return frames;
      },{key,ids});
      for(const [id,data] of frames)fs.writeFileSync('assets/previews/'+id+'.webp',Buffer.from(data.split(',')[1],'base64'));
      console.log(key,frames.length);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
