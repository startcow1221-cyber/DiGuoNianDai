// 在临时副本运行。可选参数依次为修订前的建筑工作台 HTML、game.js 路径。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const url=file=>pathToFileURL(path.resolve(file)).href;
async function classic(page){
 return page.evaluate(async()=>{
  const cv=document.createElement('canvas');cv.width=480;cv.height=400;
  const ctx=cv.getContext('2d',{willReadFrequently:true}),pixels=[],qi={};
  for(const e of entries.filter(e=>e.nation!=='zhao')){
   for(const stage of fields.stage[1]){
    paint(cv,e,0,{...defaults(e),stage});
    const bytes=ctx.getImageData(0,0,480,400).data;
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
    if(e.nation!=='qi')pixels.push(hash);
    else qi[e.id+'-'+stage]=hash
   }
  }
  return {pixels,qi,legacy:buildingsForGame()}
 })
}
(async()=>{
 // 固定 Canvas 的栅格化后端，避免同一批图在 GPU 与 CPU 间切换。
 const browser=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e));
  const added=['vault','logistics','workshop','guild','barricade','trap'];
  if(process.argv[2]){
   await p.goto(url(process.argv[2]));
   const before=await classic(p);
   await p.goto(url('建筑工作台.html'));
   const after=await classic(p);
   assert.equal(before.pixels.length,266);assert.equal(before.legacy.length,38);
   assert.deepEqual(after.pixels,before.pixels);
   assert([91,133].includes(Object.keys(before.qi).length));
   assert.equal(Object.keys(after.qi).length,133);
   for(const [id,hash] of Object.entries(before.qi))assert.deepEqual(after.qi[id],hash,id);
   console.log('齐国原有画面逐像素一致',Object.keys(before.qi).length);
   assert.equal(after.legacy.length,38);
   before.legacy.forEach((item,i)=>assert(JSON.stringify(item)===JSON.stringify(after.legacy[i]),item.k));
   console.log('秦楚逐像素一致',before.pixels.length,'旧导出一致',before.legacy.length)
  }else await p.goto(url('建筑工作台.html'));
  const initial=['hq','house','grainvault','goldvault','barracks','rangeCamp','stable','academy','wall','gate','tower','ballista','beacon'];
  const keys=initial.concat(added);
  const prefix='建筑对照';
  fs.mkdirSync(prefix,{recursive:true});
  // 可额外指定主程序路径，读取真实开局坐标，绝不执行或改写主程序。
  const base=[['wall',7,7],['wall',7,8],['gate',7,9],['wall',7,10],['wall',7,11],['wall',7,12]];
  let layout=base;
  if(process.argv[3]){
   const src=fs.readFileSync(process.argv[3],'utf8');
   layout=JSON.parse(src.match(/const PLAYER_BASE\s*=\s*(\[[\s\S]*?\]);/)[1]);
   assert.deepEqual(layout.filter(([k])=>['wall','gate'].includes(k)),base);
   assert.match(src,/TW = 128, TH = 96/);
   assert.match(src,/wall:126,gate:145,trap:110,barricade:114/);
   assert.match(src,/wall:\.76,house:\.85,trap:\.55,barricade:\.58/);
   assert.match(src,/Math\.max\(w\/ratio,\(TH\+5\)\*cam\.zoom\)/);
   assert.deepEqual(new Set(layout.map(x=>x[0])),new Set(initial))
  }
  assert.deepEqual(await p.evaluate(()=>entries.filter(e=>e.nation==='qi').map(e=>e.key).sort()),keys.slice().sort());
  const id='qi-hq';
  const original=await p.evaluate(()=>({format,settings:structuredClone(settings)}));
  const edited={...original.settings[id],wood:'#652931',stage:'维修'};
  const previous={format:'ew-buildings-project-v2',settings:{[id]:{...edited,plan:'A'}}};
  // 先用上批完整的 51 项存档校验补齐，再测更早的 A 稿。
  const former=structuredClone(original);
  for(const k of added)delete former.settings['qi-'+k];
  for(const id of Object.keys(former.settings))if(id.startsWith('zhao-'))delete former.settings[id];
  former.settings[id]=edited;
  assert.equal(Object.keys(former.settings).length,51);
  const merged={...original.settings,[id]:edited};
  await p.evaluate(data=>localStorage.setItem(storageKey,JSON.stringify(data)),former);
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>settings),merged);
  await p.click('[data-id=qi-hq]');await p.click('#reset');
  // 旧工程只覆盖同 ID，保留用户在新增类别里的本机修改。
  await p.click('[data-key=trap]');await p.selectOption('#field-stage','受损');
  p.once('dialog',d=>d.accept());
  await p.setInputFiles('#file',{name:'previous.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(former))});
  await p.waitForFunction(()=>!document.querySelector('#file').value);
  assert.deepEqual(await p.evaluate(()=>settings),{...merged,'qi-trap':{...merged['qi-trap'],stage:'受损'}});
  await p.click('#reset');
  assert.deepEqual(await p.evaluate(()=>settings),merged);
  for(const bad of [{...former,format:'v0'},{...former,settings:{'qi-trap':{...edited,stage:'未建'}}},
    {...former,settings:{'qi-wall':edited,'qi-missing':edited}}]){
   await p.setInputFiles('#file',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});
   await p.waitForFunction(()=>!document.querySelector('#file').value);
   assert.deepEqual(await p.evaluate(()=>settings),merged)
  }
  await p.evaluate(data=>localStorage.setItem(storageKey,JSON.stringify(data)),previous);
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>settings['qi-hq']),edited);
  await p.click('[data-id=qi-hq]');assert.equal(await p.locator('#field-plan').count(),0);
  await p.click('#reset');
  p.once('dialog',d=>d.accept());
  await p.setInputFiles('#file',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(previous))});
  await p.waitForFunction(()=>!document.querySelector('#file').value);
  assert.deepEqual(await p.evaluate(()=>settings['qi-hq']),edited);
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#project')]);
  assert.deepEqual(JSON.parse(fs.readFileSync(await d.path())),{...original,settings:{...original.settings,[id]:edited}});
  assert(await p.evaluate(()=>{
   const id='qi-hq',v1='ew-buildings-project-v1';
   const base={...settings[id],roof:'#376366',wall:'#eed4a6',wood:'#844832'};
   const read=(model,version)=>project({format:version,settings:{[id]:{...model}}})[id];
   if(read(base,v1).roof!==defaults(byId.get(id)).roof||read({...base,roof:'#abcdef'},v1).roof!=='#abcdef'||
      read({...base,plan:'B'},format).roof!==base.roof)return false;
   try{read({...base,plan:'C'},format);return false}catch{return true}
  }));
  await p.click('#reset');
  for(const [width,height] of [[1370,810],[844,390],[780,360]]){
   await p.setViewportSize({width,height});
   for(const key of keys){
    await p.click('[data-key="'+key+'"]');
    assert.deepEqual(await p.locator('figure').evaluateAll(nodes=>nodes.map(n=>n.dataset.id)),
     ['qin','chu','qi','zhao'].map(n=>n+'-'+key));
    await p.click('[data-id="qi-'+key+'"]');
    assert.equal(await p.inputValue('#field-stage'),'完工');
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&
     [...document.querySelectorAll('figure,header button')].every(el=>{
      const r=el.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
     })),width+' '+key);
    if(key==='vault')await p.screenshot({path:prefix+'/工作台-'+width+'.png'})
   }
  }
  p.on('console',m=>{if(m.text().startsWith('{"zoom"')||m.text().startsWith('拒马横缆'))console.log(m.text())});
  const images=await p.evaluate(async({keys,layout,added})=>{
   const nations=['qin','qi','chu'],out={};
   const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
   const tile=canvas(480,400),ctx=tile.getContext('2d',{willReadFrequently:true});
   const load=async src=>{const img=new Image();img.src=src;await img.decode();return img};
   function board(name,w,h){
    if(Object.hasOwn(out,name))throw Error('对照图重名 '+name);
    const cv=out[name]=canvas(w,h),g=cv.getContext('2d');
    g.fillStyle='#f8f3e6';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';return g
   }
   function label(g,x,y,str,size=18){
    g.fillStyle='#543621';g.font='600 '+size+'px "PingFang SC",sans-serif';g.fillText(str,x,y)
   }
   function band(g,y,h,i){
    g.fillStyle=i%2?'#eae1ce':'#f8f3e6';g.fillRect(0,y,g.canvas.width,h)
   }
   function draw(e,stage='完工',t=0,extra={}){
    paint(tile,e,t,{...defaults(e),stage,shadow:0,...extra});return tile
   }
   const all=board('齐国十九座',1500,1096),states=board('七态',1840,54+keys.length*193);
   const modes=[['彩色','none'],['灰度','grayscale(1)'],['剪影','brightness(0)']];
   for(const [name] of modes)board(name,1620,Math.ceil(keys.length/2)*202);
   const stages=fields.stage[1],thumbs={};
   for(const [j,s] of stages.entries())label(states,250+j*244,31,s,21);
   for(const [i,key] of keys.entries()){
    const e=byId.get('qi-'+key),seen=new Set();
    const row=Math.floor(i/5),x=(i%5+.5)*(row===3?375:300),y=row*274;
    if(i%5===0)band(all,y,274,row);
    all.drawImage(draw(e),0,0,480,400,x-147,y,294,245);
    label(all,x,y+246,e.label,22);
    const sy=54+i*193;band(states,sy,193,i);label(states,66,sy+98,e.label);
    for(const [j,stage] of stages.entries()){
     states.drawImage(draw(e,stage),0,15,480,380,128+j*244,sy,244,193);
     const frame=tile.toDataURL();seen.add(frame);
     out['七态资源/'+e.id+'/'+stage]=frame;
     if(!j)out[e.id]=imageFor(e);
     if(stage==='燃烧'&&frame===draw(e,stage,.45).toDataURL())throw Error('静止火焰 '+key);
     for(const options of [{},{size:65,rise:75,body:75,base:65},{size:102,rise:106,body:105,base:110,material:'茅草',flip:true,damage:100}]){
      draw(e,stage,0,options);
      const a=ctx.getImageData(0,0,480,400).data;
      let n=0;
      for(let m=3;m<a.length;m+=4)if(a[m]){
       n++;const x=(m>>2)%480,y=Math.floor(m/1920);
       if(!x||x===479||!y||y===399)throw Error('触边 '+key+stage)
      }
      if(!n)throw Error('空图 '+key+stage)
     }
    }
    if(seen.size!==7)throw Error('重复状态 '+key);
    for(const [j,n] of nations.entries()){
     const item=byId.get(n+'-'+key);
     thumbs[item.id]=await load(imageFor(item,false,true));
     for(const [name,filter] of modes){
      const g=out[name].getContext('2d'),xx=(i%2)*810,yy=Math.floor(i/2)*202;
      if(!j){g.fillStyle=(i+Math.floor(i/2))%2?'#eae1ce':'#f8f3e6';g.fillRect(xx,yy,810,202)}
      g.save();g.filter=filter;g.drawImage(draw(item),0,12,480,372,xx+j*270+5,yy,260,202);g.restore()
     }
    }
   }
   const six=board('新增六座',1440,844),revised=board('六座七态',2160,1850);
   band(six,422,422,1);
   for(const [i,key] of added.entries()){
    const e=byId.get('qi-'+key),x=i%3*480,y=Math.floor(i/3)*422;
    six.drawImage(draw(e),x,y);
    label(six,x+240,y+386,e.label,24);
    label(revised,245+i*347,30,e.label,22);
    for(const [j,stage] of stages.entries()){
     if(!i){band(revised,56+j*256,256,j);label(revised,34,184+j*256,stage)}
     revised.drawImage(draw(e,stage),0,19,480,354,71+i*347,56+j*256,347,256)
    }
   }
   // 同步 game.js 的 buildingRect 和 tileCX/tileBY，对透明紧裁图按设计像素绘制。
   function place(g,n,k,x,y,z){
    const im=thumbs[n+'-'+k],ratio=im.width/im.height;
    const scale=({hq:1.35,barracks:1.1,wall:.76,house:.85,trap:.55,barricade:.58})[k]||.94;
    const cap=({hq:190,barracks:166,house:116,wall:126,gate:145,trap:110,barricade:114})[k]||136;
    const w=Math.min(cap,118*scale*ratio)*z,h=k==='wall'?Math.max(w/ratio,101*z):w/ratio;
    g.drawImage(im,x-w/2,y-h,w,h);return {w,h}
   }
   // 先检查素材端面，再按真实格距测量墙缝。游戏的 126 宽上限小于 128 格距。
   const wall=thumbs['qi-wall'],ratio=wall.width/wall.height;
   if(ratio<1.42||ratio>1.5)throw Error('墙紧裁比例 '+ratio);
   out['齐长城紧裁']=wall.src;
   const joins=canvas(wall.width*2,wall.height).getContext('2d',{willReadFrequently:true});
   joins.drawImage(wall,0,0);joins.drawImage(wall,wall.width,0);
   const seam=joins.getImageData(wall.width-1,0,2,wall.height).data;
   for(let i=3;i<seam.length;i+=4)if(seam[i]!==255)throw Error('墙素材横拼有透明缝');
   // 独立验证素材按格宽横铺时是否无缝。此图下排仅用于接入评估，实摆图仍按 126。
   const sample=board('墙宽对照',560,330);
   label(sample,280,29,'现行上限 126　格距 128');
   label(sample,280,192,'按格宽 128 试铺　仅供接入评估');
   for(let i=0;i<4;i++)place(sample,'qi','wall',88+i*128,150,1);
   function testJoins(z){
    const full=canvas(Math.ceil(512*z),Math.ceil(101*z)).getContext('2d',{willReadFrequently:true});
    for(let i=0;i<4;i++)full.drawImage(wall,i*128*z,0,128*z,101*z);
    for(let i=1;i<4;i++){
     const a=full.getImageData(Math.round(i*128*z)-1,0,2,Math.floor(101*z)).data;
     for(let j=3;j<a.length;j+=4)if(a[j]<255)throw Error('素材按格宽横铺断开 '+z)
    }
    if(z===1)sample.drawImage(full.canvas,24,212);
    const sheet=board('城墙拼接'+z,Math.ceil(1040*z),Math.ceil(915*z));
    const grid=canvas(sheet.canvas.width,sheet.canvas.height).getContext('2d',{willReadFrequently:true});
    const section=(title,x,y,points)=>{
     label(sheet,x*z,(y-125)*z,title,Math.round(21*z));
     for(const [dx,dy,k='wall'] of points)place(grid,'qi',k,(x+128*dx)*z,(y+96*dy)*z,z)
    };
    const row=[[0,0],[1,0],[2,0],[3,0]],col=[[0,0],[0,1],[0,2],[0,3]];
    section('横排',98,165,row);
    section('横排夹关',98,380,[[0,0],[1,0],[2,0,'gate'],[3,0]]);
    section('竖排',665,165,col);
    section('竖排夹关',886,165,[[0,0],[0,1,'gate'],[0,2],[0,3]]);
    section('转角',98,590,[[0,0],[0,1],[0,2],[0,3],[1,3],[2,3],[3,3]]);
    // 单独扫描透明画布，避免背景遮住缺口。横排每行允许的最大留白仅为格距差的像素取整。
    let maxGap=0;
    for(let y=Math.ceil(81*z);y<Math.floor(164*z);y++){
     const a=grid.getImageData(Math.ceil(98*z),y,Math.floor(384*z),1).data;
     let run=0;
     for(let i=3;i<a.length;i+=4){
      run=a[i]<128?run+1:0;
      maxGap=Math.max(maxGap,run)
     }
    }
    if(maxGap>Math.ceil((128-126)*z))throw Error('超出格距限制的横向缝隙 '+z+' '+maxGap);
    // 垛口后方也必须连续，检查整条竖排以及转角的三道重叠处。
    for(const x of [98,665]){
     const y=x===98?590:165;
     for(let j=0;j<3;j++){
      const a=grid.getImageData(Math.ceil((x-60)*z),Math.floor((y+j*96-2)*z),Math.floor(120*z),5).data;
      for(let i=3;i<a.length;i+=4)if(a[i]<128)throw Error('竖拼露底 '+z+' '+x+' '+j)
     }
    }
    // 门楼与两翼保持原稿，检测门洞中线和左右土垣处的衔接。
    const column=grid.getImageData(Math.round(886*z),Math.ceil(100*z),1,Math.floor(350*z)).data;
    for(let i=3;i<column.length;i+=4)if(column[i]<128)throw Error('关门纵向断开 '+z);
    const across=grid.getImageData(Math.ceil(98*z),Math.round(349*z),Math.floor(384*z),1).data;
    let gap=0,largest=0;
    for(let i=3;i<across.length;i+=4){gap=across[i]<128?gap+1:0;largest=Math.max(largest,gap)}
    if(largest>Math.ceil(6*z))throw Error('土垣横向断开 '+z+' '+largest);
    sheet.drawImage(grid.canvas,0,0);
    label(sheet,780*z,640*z,'镜头 '+z+' ×',Math.round(26*z));
    label(sheet,780*z,695*z,'格距 128 × 96　墙段 126 × 101',Math.round(21*z));
    label(sheet,780*z,735*z,'横向间隔 '+(2*z)+'　纵向重叠 '+(5*z),Math.round(21*z));
    label(sheet,780*z,775*z,'素材紧裁 '+wall.width+' × '+wall.height,Math.round(21*z));
    return {zoom:z,maxGap,gateGap:largest}
   }
   for(const z of [1,.62]){
    const w=z===1?202:130,h=z===1?176:114;
    const g=board('战场'+z,w*6,h*Math.ceil(keys.length/2));
    for(const [i,k] of keys.entries())for(const [j,n] of nations.entries()){
     const y=Math.floor(i/2)*h,x=i%2*3*w;
     if(!j){g.fillStyle=(i+Math.floor(i/2))%2?'#eae1ce':'#f8f3e6';g.fillRect(x,y,3*w,h)}
     place(g,n,k,x+(j+.5)*w,y+h-8,z)
    }
    console.log(JSON.stringify(testJoins(z)));
    // 在透明画布上检查拒马的横缆贯穿本格，横拼只留格距和宽度上限的差值。
    const rails=canvas(Math.ceil(512*z),Math.ceil(100*z)).getContext('2d',{willReadFrequently:true});
    for(let j=0;j<4;j++)place(rails,'qi','barricade',(64+j*128)*z,90*z,z);
    const mid=rails.getImageData(0,Math.floor(59*z),rails.canvas.width,1).data;
    let run=0,gap=0;
    for(let j=3;j<mid.length;j+=4){run=mid[j]<128?run+1:0;gap=Math.max(gap,run)}
    if(gap>Math.ceil(14*z))throw Error('横缆端部未对齐 '+z+' '+gap);
    console.log('拒马横缆最大间隔',z,gap);
    const field=board('障碍拼摆'+z,Math.ceil(1120*z),Math.ceil(942*z));
    field.fillStyle='#c4c294';field.fillRect(0,0,field.canvas.width,field.canvas.height);
    label(field,560*z,38*z,'镜头 '+z+' ×　格距 128 × 96　按游戏宽度上限绘制',Math.round(24*z));
    for(const [i,k] of ['barricade','trap'].entries()){
     const x=112+i*560;
     const put=(kind,a,b)=>place(field,'qi',kind,(x+128*a)*z,b*z,z);
     label(field,(x+192)*z,95*z,byId.get('qi-'+k).label,Math.round(22*z));
     for(let j=0;j<4;j++){
      const {w,h}=put(k,j,194);
      if(w!==(i?110:114)*z||h>(i?.55:.58)*118*z)throw Error('障碍尺寸 '+k);
      put('wall',j,328);put(k,j,424);
      put(k,0,588+j*96);put('wall',2,588+j*96);put(k,3,588+j*96)
     }
    }
    label(field,560*z,465*z,'横排与城墙前沿',Math.round(20*z));
    label(field,560*z,913*z,'竖排与城墙侧面',Math.round(20*z));
    const cv=canvas(420,650),g2=cv.getContext('2d',{willReadFrequently:true});
    for(const [k,gx,gy] of layout.filter(([,x])=>x===7))place(g2,'qi',k,210,30+(gy-6)*96*z,z);
    for(let y=44;y<30+576*z-3;y++){
     const a=g2.getImageData(110,y,200,1).data;
     let count=0;for(let i=3;i<a.length;i+=4)if(a[i]>190)count++;
     if(count<38*z)throw Error('拼接断开 '+z+' '+y+' '+count)
    }
    const sheet=board('开局防线'+z,Math.ceil(598*z),Math.ceil(660*z));
    sheet.fillStyle='#c4c294';sheet.fillRect(0,0,sheet.canvas.width,sheet.canvas.height);
    sheet.drawImage(cv,92*z-210,33*z-30);
    for(const [k,gx,gy] of layout.slice().sort((a,b)=>a[2]-b[2])){
     if(gx>=6)place(sheet,'qi',k,(250+(gx-6)*128)*z,(48+(gy-7+.85)*96)*z,z)
    }
    const camp=board('开局'+z,Math.ceil(1190*z),Math.ceil(792*z));
    camp.fillStyle='#c4c294';camp.fillRect(0,0,camp.canvas.width,camp.canvas.height);
    for(const [k,gx,gy] of layout.slice().sort((a,b)=>a[2]-b[2]))
     place(camp,'qi',k,(gx+.5)*128*z,(73+(gy-7+.85)*96)*z,z)
   }
   return Object.fromEntries(Object.entries(out).map(([key,v])=>[key,typeof v==='string'?v:v.toDataURL()]))
  },{keys,layout,added});
  assert.deepEqual(errors,[]);
  const assets=Object.keys(images).filter(k=>k.startsWith('七态资源/'));
  assert.equal(assets.length,133);
  for(const z of [1,.62])for(const name of ['城墙拼接','障碍拼摆','开局防线','开局','战场'])assert(images[name+z],name+z);
  for(const [name,uri] of Object.entries(images)){
   const file=path.join(prefix,name+'.png');
   fs.mkdirSync(path.dirname(file),{recursive:true});
   fs.writeFileSync(file,Buffer.from(uri.split(',')[1],'base64'))
  }
  fs.writeFileSync(prefix+'/七态资源/清单.json',JSON.stringify({
   width:480,height:400,anchor:[240,350],nation:'qi',shadow:0,time:0,
   images:assets.map(name=>{const [,id,stage]=name.split('/');return {id,stage,file:id+'/'+stage+'.png'}})
  },null,2));
  console.log('齐国 19 座 133 张七态、燃烧变化、放大镜像、旧方案迁移、三种视口、两档拼接通过')
 }finally{await browser.close()}
})()
