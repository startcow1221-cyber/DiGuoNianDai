// 在临时副本运行，随后执行 node validate.cjs --zhao。
const fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright'),{install,plates,save}=require('./zhao-plates.cjs');
const file=name=>pathToFileURL(process.cwd()+'/'+name+'.html').href;
const ids=['worker','infantry','rider','cavalry','swordsman','pike','ge','guard','archer','crossbow','medic','beaconer','scout','lancer','border','remount'].flatMap(role=>[1,2,3].map(t=>'ZHAO_'+role+'_L'+t));
const keys=['hq','barracks','house','grainvault','goldvault','vault','logistics','rangeCamp','stable','workshop','guild','academy','wall','gate','tower','ballista','beacon','barricade','trap'];
function equipment(){
 const {roster,paint,nations,actionsFor}=window.current,config=nations.get('ZHAO'),make=config.art;
 const c=document.createElement('canvas');c.width=c.height=540;
 const g=c.getContext('2d',{willReadFrequently:true});g.translate(257,365);
 let rear,front,count=0,frames=0;
 config.art=(...args)=>{
  const art=make(...args),{fingers,weapon}=art;
  return {...art,fingers(){rear=g.getTransform();fingers()},weapon(){front=g.getTransform();return weapon()}}
 };
 for(const u of roster.filter(v=>v.side==='ZHAO')){
  for(const [id,[,duration,loop]] of Object.entries(actionsFor(u))){
   if(['hoe','spear','shaft','ge','halberd','cross','lance'].includes(u.weapon))for(let i=0;i<=80;i++){
    const t=i/80;paint(g,u,id,t,false,'',false);
    const m=front.inverse().multiply(rear),[d,offset]=config.gripFor(u,id,t)??[47,0];
    if(Math.hypot(m.e-offset,m.f+d)>.01)throw Error(u.id+id+t);
    count++
   }
   if(u.tier!==3||u.helm!=='fur')continue;
   for(const helm of ['ridge','fur','cheek']){
    const n=Math.ceil(duration*12),seen=new Set();
    for(let j=0;j<n;j++){
     g.clearRect(-257,-365,540,540);paint(g,{...u,helm},id,j/(loop?n:n-1));
     const a=g.getImageData(0,0,540,540).data;
     let pixels=0,sum=0;
     for(let k=3;k<a.length;k+=4)if(a[k]){
      if(k<2160||k>=a.length-2160||k%2160===3||k%2160===2159)throw Error('触边 '+u.id+helm+id);
      pixels++;sum=(sum+k*a[k-1])%100000007
     }
     if(!pixels)throw Error('空图 '+u.id+helm+id);seen.add(sum);frames++
    }
    if(seen.size<2)throw Error('静止 '+u.id+helm+id)
   }
  }
 }
 config.art=make;
 return {grips:count,frames}
}
async function buildings(layout){
 const out={};
 function canvas(w,h){
  const cv=Object.assign(document.createElement('canvas'),{width:Math.ceil(w),height:Math.ceil(h)});
  return cv.getContext('2d',{willReadFrequently:true})
 }
 function board(w,h){
  const g=canvas(w,h);g.fillStyle='#f6eedc';g.fillRect(0,0,w,h);return g
 }
 function text(g,t,x,y){
  g.fillStyle='#422e36';g.font='600 21px system-ui';g.textAlign='center';g.fillText(t,x,y)
 }
 const hero=board(1400,1410),all=board(1200,19*237+50),states=board(1660,19*184+45);
 const stages=fields.stage[1],sides=['qin','chu','qi','zhao'],tile=canvas(480,400),cv=tile.canvas;
 const keys=Object.keys(categories),images={};
 function draw(e,opts={}){
  paint(cv,e,0,{...defaults(e),shadow:0,...opts});return cv
 }
 for(const [j,s] of stages.entries())text(states,s,230+j*220,32);
 for(const [i,key] of keys.entries()){
  const e=byId.get('zhao-'+key),x=i%4*350,y=Math.floor(i/4)*282;
  text(hero,e.label,x+175,y+266);text(states,e.label,62,143+i*184);
  hero.drawImage(draw(e,{shadow:18}),0,20,480,372,x+9,y-2,332,257);
  for(const [k,n] of sides.entries()){
   const other=byId.get(n+'-'+key);
   all.drawImage(draw(other),0,18,480,382,k*300,50+237*i,300,238);
   const img=new Image();img.src=imageFor(other,false,true);await img.decode();images[other.id]=img
  }
  const seen=new Set();
  for(const [j,stage] of stages.entries()){
   draw(e,{stage});
   const img=cv.toDataURL();seen.add(img);out[e.id+'-'+stage]=img;
   if(!j&&img!==imageFor(e))throw Error(e.id+' 默认图不符');
   states.drawImage(cv,0,10,480,390,120+j*220,45+i*184,220,179);
   if(stage==='燃烧'){
    paint(cv,e,.42,{...defaults(e),stage,shadow:0});if(cv.toDataURL()===img)throw Error('火焰静止 '+e.id)
   }
   for(const opts of [{},{size:102,rise:106,body:105,base:110,flip:true}]){
    draw(e,{stage,...opts});
    const a=tile.getImageData(0,0,480,400).data;let count=0;
    for(let k=3;k<a.length;k+=4)if(a[k]){
     if(k<1920||k>=a.length-1920||k%1920===3||k%1920===1919)throw Error(e.id+stage+' 触边');
     count++
    }
    if(!count)throw Error('空图')
   }
  }
  if(seen.size!==7)throw Error(e.id+' 状态重复')
 }
 const gray=board(1200,19*237);gray.filter='grayscale(1)';gray.drawImage(all.canvas,0,-50);
 out['建筑无标识']=gray.canvas.toDataURL();
 for(const [k,n] of sides.entries())text(all,realms[n].name,150+300*k,38);
 out['建筑四国']=all.canvas.toDataURL();out['赵国建筑']=hero.canvas.toDataURL();out['七态']=states.canvas.toDataURL();
 // 墙面首尾完全不透明，逐行比对两侧平均明暗，横向不能有贯穿的光差。
 const wall=images['zhao-wall'],w=wall.width,h=wall.height,wallG=canvas(w,h);
 wallG.drawImage(wall,0,0);const rgba=wallG.getImageData(0,0,w,h).data;
 let contrast=0;
 for(let j=0;j<h;j++){
  const l=j*w*4,r=l+(w-1)*4;
  if(rgba[l+3]!==255||rgba[r+3]!==255)throw Error('墙端透明 '+j);
  contrast+=Math.abs(rgba[l]-rgba[r])
 }
 if(contrast/h>7)throw Error('墙端明暗差 '+contrast/h);
 for(const z of [1,.62]){
  function place(g,k,x,y,n='zhao'){
   const im=images[n+'-'+k],ratio=im.width/im.height;
   const scale=({hq:1.35,barracks:1.1,wall:.76,house:.85,trap:.55,barricade:.58})[k]||.94;
   const cap=({hq:190,barracks:166,house:116,wall:126,gate:145,trap:110,barricade:114})[k]||136;
   const w=Math.min(cap,118*scale*ratio)*z,h=k==='wall'?Math.max(w/ratio,101*z):w/ratio;
   g.drawImage(im,x*z-w/2,y*z-h,w,h);return w
  }
  const g=canvas(1040*z,890*z),scene=board(1040*z,890*z);
  for(let j=0;j<4;j++){
   const x=83+j*128;
   if(place(g,'wall',x,138)!==126*z)throw Error('墙比例');
   place(g,j===2?'gate':'wall',x,308);
   place(g,'wall',620,138+96*j);place(g,j===1?'gate':'wall',864,138+96*j);
   place(g,'wall',83,572+96*j);if(j)place(g,'wall',x,860);
   for(const [i,key] of ['barricade','trap'].entries()){
    if(place(g,key,x,388+76*i)!==(114-4*i)*z)throw Error('障碍宽度 '+key);
    place(g,key,655+i*180,517+96*j)
   }
  }
  const gaps=(x,y,w,h,limit)=>{
   const a=g.getImageData(Math.round(x*z),Math.round(y*z),Math.max(1,Math.floor(w*z)),Math.max(1,Math.floor(h*z))).data;
   let gap=0,largest=0;
   for(let j=3;j<a.length;j+=4){gap=a[j]<128?gap+1:0;largest=Math.max(largest,gap)}
   if(largest>Math.ceil(limit*z))throw Error('拼接 '+[x,y,z,largest]);return largest
  };
  const gap=gaps(83,106,384,1,2);gaps(83,273,384,1,4);
  for(const x of [620,864,83])gaps(x,x===83?497:64,1,352,0);
  // 横缆和墙段的宽度上限分别小于格距 14 和 2。用横缆中部扫描。
  const railGap=gaps(83,369,384,1,14);
  scene.drawImage(g.canvas,0,0);out['拼接'+z]=scene.canvas.toDataURL();
  const camp=board(1200*z,800*z);camp.fillStyle='#b8bb88';camp.fillRect(0,0,1200*z,800*z);
  for(const [k,x,y] of layout.slice().sort((a,b)=>a[2]-b[2]))place(camp,k,(x+.5)*128,73+(y-7+.85)*96);
  out['开局'+z]=camp.canvas.toDataURL();
  const battle=board(1600*z,1690*z);
  for(const [i,k] of keys.entries())for(const [j,n] of sides.entries())place(battle,k,100+i%2*800+j*200,183+Math.floor(i/2)*165,n);
  out['战场建筑'+z]=battle.canvas.toDataURL();
  console.log(JSON.stringify({z,gap,railGap,edge:contrast/h,w,h}))
 }
 return out
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']});
 try{
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(9000);
  p.on('pageerror',e=>{console.error(e);errors.push(e)});
  const download=async id=>{
   const [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);
   return JSON.parse(fs.readFileSync(await d.path()))
  };
  async function upload(data){
   await p.setInputFiles('#file',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
   await p.waitForFunction(()=>!document.querySelector('#file').value)
  }
  async function local(key,data){
   await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,data]);await p.reload()
  }
  async function screens(label){
   for(const [width,height] of [[1370,810],[844,390],[780,360]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(120);
    await p.screenshot({path:label+'-'+width+'.png'});
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&
     [...document.querySelectorAll('header button,figure,#view,[data-n=ZHAO]')].every(e=>{
      const r=e.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
     })))
   }
   await p.setViewportSize({width:1370,height:810})
  }
  if(!process.argv.includes('--buildings')){
  await install(p,'帝国战争原创人物工坊.html','current');await plates(p);
  console.log(await p.evaluate(equipment));
  await p.goto(file('帝国战争原创人物工坊'));
  const db=await download('save');
  assert.equal(new Set(db.list.map(v=>v.id)).size,200);
  assert.deepEqual(db.list.filter(v=>v.side==='ZHAO').map(v=>v.id),ids);
  const earlier=structuredClone(db);
  earlier.list=earlier.list.filter(v=>!ids.slice(12).includes(v.id));
  earlier.id=ids[8];earlier.list.at(-4).uniform='#987654';
  await local('empire.ink.qin.02',earlier);
  const merged=await download('save');
  assert.deepEqual(merged.list.slice(0,164),earlier.list);
  assert.deepEqual(merged.list.slice(164).map(v=>v.id),ids.slice(12));
  db.list=db.list.filter(v=>v.side!=='ZHAO');
  const edit=db.list.at(-1);edit.uniform='#4acbae';edit.frames.attack={arm:[[.4,1,2,3]]};
  db.id='ink_z';db.list.push({...edit,id:db.id,custom:true});
  const verify=async()=>{
   const state=await download('save');assert.equal(state.id,db.id);
   assert.deepEqual(state.list.slice(0,db.list.length),db.list);
   assert.deepEqual(state.list.slice(db.list.length).map(v=>v.id),ids)
  };
  await local('empire.ink.qin.02',db);await verify();
  await p.click('[data-n=ZHAO]');await p.click('#roster button:first-child');await upload(db);await verify();
  await p.click('[data-n=ZHAO]');
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#roster canvas')].filter(cv=>{
   const a=cv.getContext('2d').getImageData(0,0,138,138).data;
   for(let k=3;k<a.length;k+=4)if(a[k]&&(k<552||k>=a.length-552||k%552===3||k%552===551))return true
  }).map(c=>c.parentElement.title)),[]);
  await p.locator('#roster button').nth(8).click();await p.click('[data-t=bind]');await p.waitForSelector('#toast',{state:'hidden'});await screens('赵军工坊');
  fs.mkdirSync('赵军资源',{recursive:true});
  for(const [i,id] of ids.entries()){
   await p.locator('#roster button').nth(i).click();await p.click('#output');await p.selectOption('#size','128');
   const data=await download('pack');assert.equal(data.format,'empire-sprite-v1');assert.equal(data.id,id);
   assert.equal(data.side,'ZHAO');assert.equal('ZHAO_'+data.role+'_L'+data.tier,id);
   assert(data.anchor.length===2&&data.anchor.every(Number.isFinite));
   const extra={worker:['mine','reap','build','repair','carry'],infantry:['guard','bash'],rider:['gallopShot'],cavalry:['dash'],
    swordsman:['stab'],pike:['brace'],ge:['hook'],guard:['breach'],archer:['nock','aim'],crossbow:['load','sight'],
    medic:['dress'],beaconer:['warn'],scout:['look','dash'],lancer:['charge'],border:['withdraw'],remount:['lead']};
   for(const k of ['idle','move','attack','death','hit',...extra[data.role]])assert(data.clips[k]);
   fs.writeFileSync('赵军资源/'+id+'.json',JSON.stringify(data))
  }
  const manifests=ids.map(id=>{
   const {side,role,tier,anchor,cols,rows,size,clips}=JSON.parse(fs.readFileSync('赵军资源/'+id+'.json'));
   return {id,side,role,tier,anchor,cols,rows,size,clips,file:id+'.json'}
  });
  fs.writeFileSync('赵军清单.json',JSON.stringify(manifests,null,2));
  console.log('人物导出通过',ids.length);if(process.argv.includes('--people'))return;
  }
  await p.goto(file('建筑工作台'));
  const previous=await download('project');
  for(const key of keys)delete previous.settings['zhao-'+key];
  assert.equal(Object.keys(previous.settings).length,57);previous.settings['qi-hq'].wood='#885033';
  await local('dw-realms-v2',previous);
  const updated=await download('project');assert.equal(Object.keys(updated.settings).length,76);
  for(const [id,old] of Object.entries(previous.settings))assert.deepEqual(updated.settings[id],old);
  const hq=updated.settings['zhao-hq'],trial={...previous,settings:{...previous.settings,'zhao-hq':{...hq,plan:'B',wall:'#efde90'}}};
  await local('dw-realms-v2',trial);
  await p.click('[data-id=zhao-hq]');assert.equal(await p.locator('#field-plan').count(),0);
  await screens('赵国建筑工坊');
  const restored=await download('project');assert.deepEqual(restored.settings['zhao-hq'],{...hq,wall:'#efde90'});
  await p.click('#reset');p.once('dialog',d=>d.accept());await upload(trial);
  assert.deepEqual(await download('project'),restored);
  trial.settings['zhao-hq'].plan='C';await upload(trial);assert.deepEqual(await download('project'),restored);
  for(const [width,height] of [[1370,810],[844,390],[780,360]]){
   await p.setViewportSize({width,height});
   for(const key of keys){
    await p.click('[data-key="'+key+'"]');
    assert.equal(await p.locator('figure.on').getAttribute('data-id'),'zhao-'+key);
    assert.equal(await p.locator('figure').count(),4);
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&[...document.querySelectorAll('figure')].every(el=>{
     const r=el.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
    })))
   }
  }
  const src=process.argv.find(v=>v.endsWith('game.js'));
  const layout=src?JSON.parse(fs.readFileSync(src,'utf8').match(/const PLAYER_BASE\s*=\s*(\[[\s\S]*?\]);/)[1]):[];
  p.on('console',m=>{if(m.text().startsWith('{"z"'))console.log(m.text())});
  const images=await p.evaluate(buildings,layout);
  if(!src){delete images['开局1'];delete images['开局0.62']}
  const files=Object.keys(images).filter(n=>n.startsWith('zhao-'));assert.equal(files.length,133);
  fs.writeFileSync('赵国建筑清单.json',JSON.stringify({width:480,height:400,anchor:[240,350],files:files.map(n=>n+'.png')},null,2));
  for(const [name,url] of Object.entries(images))save(name,url);
  await p.goto(file('赵国投石车'));
  const [shot]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
  assert.equal(shot.suggestedFilename(),'zhao-catapult.png');
  const downloaded=fs.readFileSync(await shot.path());
  const result=await p.evaluate(async()=>{
   const src=siegePng(),im=new Image();im.src=src;await im.decode();
   const w=im.width,h=im.height;
   const cv=Object.assign(document.createElement('canvas'),{width:w,height:h}),g=cv.getContext('2d');
   g.drawImage(im,0,0);
   const pixels=g.getImageData(0,0,w,h).data;
   let count=0;
   for(let j=0;j<w*h;j++)if(pixels[4*j+3]){
    if(j%w<2||j%w>=w-2||j<2*w||j>=(h-2)*w)throw Error('投石车裁切');
    count++
   }
   if(count<w*h*.15)throw Error('投石车图为空或过小');
   return {src,w,h}
  });
  assert(downloaded.equals(Buffer.from(result.src.split(',')[1],'base64')));
  console.log('投石车导出通过',result.w,result.h);
  assert.deepEqual(errors,[]);console.log('赵国 19 座七态、存档、导入及三档视口通过')
 }finally{await browser.close()}
})()
