// 任何国家通用的检查，并生成对照图。运行工坊不需要它，检查时需要 Playwright 和 Chrome。
// node 国家检查.cjs <国家代号> --out <输出文件夹> [--people | --buildings] [--sample] [--old <改动前的工坊目录>]
//   --sample  首轮试画，允许兵种和建筑不齐
//   --old     核对其他国家的人物、建筑没有被改动。目录里要有改动前的两个网页
// 两部分互不依赖，可以同时运行 --people 和 --buildings。有问题会列出来，并以失败退出。
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const argv=process.argv.slice(2),nation=argv[0],has=k=>argv.includes(k),value=k=>has(k)?argv[argv.indexOf(k)+1]:'';
const out=path.resolve(value('--out')||path.join(require('node:os').tmpdir(),'国家检查-'+nation)),old=value('--old'),sample=has('--sample');
const order=JSON.parse(fs.readFileSync(path.join(__dirname,'国家顺序.json'),'utf8'));
if(!order.includes(nation))throw Error('用法：node 国家检查.cjs <'+order.join('|')+'> --out <文件夹>');
fs.mkdirSync(out,{recursive:true});
const problems=[],save=(name,url)=>fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'));

// 人物页的绘制代码在模块作用域里，取出来放进测试页。
async function install(p,dir,slot){
 const src=fs.readFileSync(path.join(dir,'帝国战争原创人物工坊.html'),'utf8').split('<script type="module">')[1].split('const $=id=>')[0];
 await p.addScriptTag({content:'(()=>{'+src+'\nwindow.'+slot+'={roster,paint,uniformColors,actionsFor,nations}})()'})
}
function people([side,sample]){
 const {roster,paint,uniformColors,actionsFor,nations}=window.current,bad=[],out={},report=[];
 const units=roster.filter(u=>u.side===side),byId=new Map(roster.map(v=>[v.id,v]));
 const sides=[...nations].filter(([,c])=>!c.sample).map(([id])=>id);
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d',{willReadFrequently:true});
 const label=(g,t,x,y,size=17,col='#402c2b')=>{g.fillStyle=col;g.font='600 '+size+'px system-ui';g.textAlign='center';g.fillText(t,x,y)};
 const board=(w,h)=>{const g=canvas(w,h);g.fillStyle='#f7efdf';g.fillRect(0,0,w,h);return g};
 const sprite=(g,u,x,y,size,id='idle',f=.14)=>{const z=size/(u.horse?290:220);g.save();g.translate(x,y);g.scale(z,z);paint(g,u,id,f,false,'',false);g.restore()};
 const name=u=>nations.get(u.side).roles[u.role]||u.role;
 const roles=[...new Set(units.map(u=>u.role))];
 if(!units.length)return {bad:['没有 '+side+' 的人物'],out,report};
 if(byId.size!==roster.length)bad.push('人物编号重复');
 if(!sample&&(roles.length<15||roles.length>20))bad.push('兵种应有 15～20 种，现在 '+roles.length);
 for(const r of roles)for(const t of [1,2,3])if(!byId.has(side+'_'+r+'_L'+t))bad.push('缺 '+r+' L'+t);

 // 逐帧检查：工坊大图，以及游戏里 192×184 的小图。
 const G=canvas(544,512),S=canvas(192,184);let frames=0,clips=0;
 function scan(g,w,h,limit){
  const a=g.getImageData(0,0,w,h).data;let n=0,edge=0,sum=0;
  for(let y=0,k=3;y<h;y++)for(let x=0;x<w;x++,k+=4)if(a[k]){n++;sum=(sum*31+x*7+y*3+a[k-1])|0;if(a[k]>limit&&(!x||!y||x===w-1||y===h-1))edge++}
  return {n,edge,sum}
 }
 for(const u of units){
  const acts=actionsFor(u);
  for(const k of ['idle','move','attack','hit','death'])if(!acts[k])bad.push(u.id+' 缺动作 '+k);
  for(const [id,[title,duration,loop]] of Object.entries(acts)){
   const n=Math.max(4,Math.round(duration*12)),seen=new Set();clips++;
   for(let j=0;j<n;j++){
    const f=j/(loop?n:n-1);
    G.setTransform(1,0,0,1,0,0);G.clearRect(0,0,544,512);G.translate(263,371);paint(G,u,id,f,false,'',false);
    S.setTransform(1,0,0,1,0,0);S.clearRect(0,0,192,184);S.translate(96,142);S.scale(.36,.36);paint(S,u,id,f);
    const a=scan(G,544,512,0),b=scan(S,192,184,40);frames++;seen.add(a.sum);
    if(!a.n&&!(id==='death'&&j===n-1))bad.push('空图 '+u.id+' '+title+' '+j);
    if(a.edge)bad.push('工坊图触边 '+u.id+' '+title+' '+j);
    if(b.edge>8)bad.push('游戏图触边 '+u.id+' '+title+' '+j+'：'+b.edge+' 像素')
   }
   if(seen.size<2)bad.push('整段静止 '+u.id+' '+title)
  }
 }
 // 换军服：衣料至少占 8%，轮廓不能变。和别国同类比较剪影重合度。
 const P=canvas(480,420);P.translate(200,330);
 const pixels=(u,uniform)=>{P.clearRect(-200,-330,480,420);paint(P,{...u,uniform},'idle',.14,false,'',false);return P.getImageData(0,0,480,420).data};
 const ratio=(a,b,diff)=>{let n=0,all=0;for(let i=3;i<a.length;i+=4){const x=a[i]>30,y=b[i]>30;if(x||y)all++;
  if(diff?x&&Math.abs(a[i-1]-b[i-1])+Math.abs(a[i-2]-b[i-2])+Math.abs(a[i-3]-b[i-3])>60:x&&y)n++}return Math.round(n/all*1000)/10};
 const near=u=>u.horse?(u.weapon==='bow'?['rider','cavalry']:['cavalry','rider']):['bow','cross','repeat','siegeBow'].includes(u.weapon)?['archer','crossbow']:['infantry','pike'];
 const peer=(u,s)=>{for(const r of [u.role,...near(u)])if(byId.has(s+'_'+r+'_L'+u.tier))return byId.get(s+'_'+r+'_L'+u.tier)};
 for(const u of units){
  const blue=pixels(u,uniformColors[0]),raw=pixels(u,''),dyed=ratio(blue,pixels(u,uniformColors[2]),true);
  if(dyed<8)bad.push('换色面积不足 8% '+u.id+'：'+dyed);
  for(const col of uniformColors)if(ratio(raw,pixels(u,col))<99.9)bad.push('换色改变轮廓 '+u.id);
  const alike=sides.filter(s=>s!==side).map(s=>[peer(u,s),s]).filter(([v])=>v).map(([v])=>[v.id,ratio(blue,pixels(v,uniformColors[0]))]).sort((a,b)=>b[1]-a[1])[0];
  if(alike?.[1]>85)bad.push('和别国太像 '+u.id+' ↔ '+alike.join(' ')+'%');
  report.push({人物:u.id,换色:dyed,最像:alike?.[0]||'',重合:alike?.[1]||0})
 }
 // 对照图。
 const rows=Math.ceil(roles.length/2),hero=board(1584,rows*190+20);
 for(const [n,r] of roles.entries())for(const t of [1,2,3]){
  const u=byId.get(side+'_'+r+'_L'+t),x=n%2*792,y=Math.floor(n/2)*190+10;if(!u)continue;
  if(t===1){if(!(n%2)){hero.fillStyle='#eee1cc';hero.fillRect(x,y,792,190)}label(hero,name(u),x+66,y+105,20)}
  sprite(hero,u,x+218+221*(t-1),y+170,u.horse?154:142)
 }
 out['人物总览']=hero.canvas.toDataURL();
 const show=['infantry','archer','cavalry','rider','guard','crossbow','pike','worker'].filter(r=>roles.includes(r)).concat(roles).filter((r,i,a)=>a.indexOf(r)===i).slice(0,8);
 for(const tier of [1,3]){
  const picks=show.slice(0,4),w=92,g=board(60+picks.length*(sides.length*w+16),60+9*96);
  picks.forEach((r,i)=>{
   const left=60+i*(sides.length*w+16);label(g,nations.get(side).roles[r]+' L'+tier,left+sides.length*w/2,22);
   sides.forEach((s,k)=>{const x=left+k*w;if(s===side){g.fillStyle='#ffe2a6';g.fillRect(x,28,w,9*96+30)}
    label(g,nations.get(s).name[0],x+w/2,48,16);
    ['',...uniformColors].forEach((uniform,j)=>{if(!i&&!k){g.fillStyle=uniform||'#b7a98d';g.fillRect(18,90+j*96,24,24)}
     const v=peer(byId.get(side+'_'+r+'_L'+tier),s);if(v)sprite(g,{...v,uniform},x+42,60+j*96+88,v.horse?70:62)})})
  });
  out['八色对照-L'+tier]=g.canvas.toDataURL()
 }
 for(const mode of ['灰度','剪影']){
  const w=150,g=board(sides.length*w,40+show.length*150),m=canvas(sides.length*w,40+show.length*150);
  show.forEach((r,j)=>sides.forEach((s,k)=>{const v=peer(byId.get(side+'_'+r+'_L3'),s);if(v)sprite(m,v,k*w+62,40+j*150+138,v.horse?128:112)}));
  if(mode==='剪影'){m.globalCompositeOperation='source-in';m.fillStyle='#27222b';m.fillRect(0,0,9999,9999)}else g.filter='grayscale(1)';
  g.drawImage(m.canvas,0,0);g.filter='none';sides.forEach((s,k)=>label(g,nations.get(s).name,k*w+70,26,18,s===side?'#b03a1e':'#402c2b'));out['各国'+mode]=g.canvas.toDataURL()
 }
 const tiny=board(roles.length*120+20,3*90+20),grass=tiny;grass.fillStyle='#8f9c62';grass.fillRect(0,0,9999,9999);
 [32,48,64].forEach((z,j)=>roles.forEach((r,i)=>{const u=byId.get(side+'_'+r+'_L3');if(u)sprite(tiny,u,60+i*120,90+j*90,z)}));out['战场大小']=tiny.canvas.toDataURL();
 const act=board(7*190,roles.length*170);
 roles.forEach((r,j)=>{const u=byId.get(side+'_'+r+'_L3');if(!u)return;const extra=Object.keys(actionsFor(u)).filter(k=>!['idle','move','attack','hit','death'].includes(k));
  [['move',.2],['attack',.2],['attack',.5],['hit',.35],[extra[0]||'idle',.35],[extra.at(-1)||'idle',.6],['death',.9]].forEach(([id,f],k)=>sprite(act,u,k*190+(id==='death'?120:78),j*170+(id==='death'?125:152),u.horse?120:108,id,f))});
 out['动作']=act.canvas.toDataURL();
 return {bad,out,report,summary:roles.length+' 种 '+units.length+' 套，'+clips+' 段 '+frames+' 帧',roles:roles.map(r=>r+' '+nations.get(side).roles[r]).join('，')}
}
async function buildings([nation,sample]){
 const bad=[],out={},stages=fields.stage[1],keys=Object.keys(categories),realm=realms[nation],sides=Object.keys(realms);
 if(!realm)return {bad:['没有登记 '+nation+' 的建筑'],out};
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.ceil(w),height:Math.ceil(h)}).getContext('2d',{willReadFrequently:true});
 const board=(w,h,col='#f6eedc')=>{const g=canvas(w,h);g.fillStyle=col;g.fillRect(0,0,w,h);return g};
 const text=(g,t,x,y,size=20)=>{g.fillStyle='#422e36';g.font='600 '+size+'px system-ui';g.textAlign='center';g.fillText(t,x,y)};
 const tile=canvas(480,400),cv=tile.canvas,mine=entries.filter(e=>e.nation===nation);
 const draw=(e,opts={},t=0)=>{paint(cv,e,t,{...defaults(e),shadow:0,...opts});return cv};
 const count=(w,h,g)=>{const a=g.getImageData(0,0,w,h).data;let n=0,edge=0;for(let y=0,k=3;y<h;y++)for(let x=0;x<w;x++,k+=4)if(a[k]){n++;if(!x||!y||x===w-1||y===h-1)edge++}return {n,edge}};
 if(!sample)for(const k of keys)if(!byId.has(nation+'-'+k))bad.push('缺建筑 '+k);
 const hero=board(1400,Math.ceil((mine.length+1)/4)*282),states=board(1660,mine.length*184+45),done=e=>!sample||(()=>{draw(e);return count(480,400,tile).n>400})();
 stages.forEach((s,j)=>text(states,s,230+j*220,32));
 for(const [i,e] of mine.entries()){
  const x=i%4*350,y=Math.floor(i/4)*282;text(hero,e.label,x+175,y+266);text(states,e.label,62,143+i*184,17);
  if(!done(e))continue;
  hero.drawImage(draw(e,{shadow:18}),0,20,480,372,x+9,y-2,332,257);
  const seen=new Set();
  for(const [j,stage] of stages.entries()){
   draw(e,{stage});seen.add(cv.toDataURL());states.drawImage(cv,0,10,480,390,120+j*220,45+i*184,220,179);
   if(stage==='燃烧'){const a=cv.toDataURL();if(draw(e,{stage},.42).toDataURL()===a)bad.push('火焰不动 '+e.label)}
   for(const opts of [{},{size:102,rise:106,body:105,base:110,flip:true}]){
    draw(e,{stage,...opts});const {n,edge}=count(480,400,tile);if(!n)bad.push('空图 '+e.label+stage);if(edge)bad.push('触边 '+e.label+stage)
   }
  }
  if(seen.size!==7)bad.push('状态重复 '+e.label)
 }
 // 攻城器：registerRealm 里的 siege() 用同一套画笔，朝右。
 const siege=siegeFor(nation);
 if(siege){const im=new Image();im.src=siege;await im.decode();const z=Math.min(300/im.width,220/im.height),i=mine.length,x=i%4*350,y=Math.floor(i/4)*282;
  hero.drawImage(im,x+175-im.width*z/2,y+240-im.height*z,im.width*z,im.height*z);text(hero,realm.siegeName||'攻城器',x+175,y+266);out['攻城器']=siege;
  if(im.width<200||im.height<140)bad.push('攻城器太小 '+im.width+'×'+im.height)}
 else if(!sample)bad.push('缺攻城器 siege()');
 out['建筑总览']=hero.canvas.toDataURL();out['建筑七态']=states.canvas.toDataURL();
 const all=board(sides.length*250,keys.length*205+44);
 keys.forEach((k,j)=>sides.forEach((s,i)=>{const e=byId.get(s+'-'+k);if(e)all.drawImage(draw(e),0,18,480,382,i*250,44+j*205,250,199)}));
 const gray=canvas(all.canvas.width,all.canvas.height);gray.filter='grayscale(1)';gray.drawImage(all.canvas,0,0);out['各国建筑-灰度']=gray.canvas.toDataURL();
 sides.forEach((s,i)=>text(all,realms[s].name,i*250+125,30,22));out['各国建筑']=all.canvas.toDataURL();
 // 墙、关门、拒马在游戏里按格拼接。
 const images={};for(const e of mine)if(done(e)){const im=new Image();im.src=imageFor(e,false,true);await im.decode();images[e.key]=im}
 if(images.wall){
  const im=images.wall,g=canvas(im.width,im.height);g.drawImage(im,0,0);const a=g.getImageData(0,0,im.width,im.height).data;let diff=0,hole=0;
  for(let y=0;y<im.height;y++){const l=y*im.width*4,r=l+(im.width-1)*4;if(a[l+3]!==255||a[r+3]!==255)hole++;diff+=Math.abs(a[l]-a[r])}
  if(hole>2)bad.push('墙两端有 '+hole+' 行透明，横排会露缝');if(diff/im.height>7)bad.push('墙两端明暗差 '+(diff/im.height).toFixed(1)+'，横排会看出接缝');
  const scene=board(1200,900,'#b8bb88');
  const place=(k,x,y)=>{const im=images[k];if(!im)return;const ratio=im.width/im.height,scale=({hq:1.35,barracks:1.1,wall:.76,house:.85,trap:.55,barricade:.58})[k]||.94;
   const cap=({hq:190,barracks:166,house:116,wall:126,gate:145,trap:110,barricade:114})[k]||136,w=Math.min(cap,118*scale*ratio),h=k==='wall'?Math.max(w/ratio,101):w/ratio;scene.drawImage(im,x-w/2,y-h,w,h)};
  for(let j=0;j<5;j++)place(j===2?'gate':'wall',80+j*128,150);for(let j=0;j<7;j++)place(j===3?'gate':'wall',800,150+j*96);
  for(let j=0;j<4;j++){place('barricade',80+j*128,240);place('trap',80+j*128,310)}
  ['hq','house','grainvault','goldvault','vault','barracks','rangeCamp','stable','workshop','guild','academy','tower','ballista','beacon','logistics'].forEach((k,j)=>place(k,j<10?110+j%5*140:1000+(j%2)*120,j<10?480+Math.floor(j/5)*180:260+(j-10)*140));
  out['拼接和战场大小']=scene.canvas.toDataURL()
 }
 return {bad,out,summary:Object.keys(images).length+' 座，每座七种状态'+(siege?'，攻城器一台':'')}
}
// 其他国家不能有任何像素变化。
const samePeople=([side])=>{const {previous:a,current:b}=window,now=new Map(b.roster.map(v=>[v.id,v])),bad=[];let n=0;
 const mk=()=>Object.assign(document.createElement('canvas'),{width:544,height:512}).getContext('2d',{willReadFrequently:true}),g=[mk(),mk()];
 for(const u of a.roster.filter(u=>u.side!==side)){const v=now.get(u.id);if(!v){bad.push('少了 '+u.id);continue}
  for(const [id] of Object.entries(a.actionsFor(u)))for(const f of [0,.2,.45,.7,.95]){
   const [x,y]=[[a,u],[b,v]].map(([m,w],i)=>{g[i].setTransform(1,0,0,1,0,0);g[i].clearRect(0,0,544,512);g[i].translate(263,371);m.paint(g[i],w,id,f,false,'',false);return new Uint32Array(g[i].getImageData(0,0,544,512).data.buffer)});
   n++;if(x.some((p,i)=>p!==y[i]))bad.push('变了 '+u.id+' '+id+' '+f)}}
 return {n,bad}};
const sheet=nation=>{const cv=Object.assign(document.createElement('canvas'),{width:480,height:400}),g=cv.getContext('2d',{willReadFrequently:true}),o={};
 for(const e of entries)if(e.nation!==nation)for(const stage of fields.stage[1]){paint(cv,e,.2,{...defaults(e),stage});const a=new Uint32Array(g.getImageData(0,0,480,400).data.buffer);let h=7;for(let i=0;i<a.length;i++)h=(Math.imul(h,31)+a[i])|0;o[e.label+e.id+stage]=h}return o};

(async()=>{
 const before=['帝国战争原创人物工坊.html','建筑工作台.html'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8'));
 require('./build.cjs');
 ['帝国战争原创人物工坊.html','建筑工作台.html'].forEach((f,i)=>{if(fs.readFileSync(path.join(__dirname,f),'utf8')!==before[i])problems.push(f+' 不是最新，已重新生成')});
 const browser=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']});
 const page=async()=>{const p=await browser.newPage();p.on('pageerror',e=>problems.push('页面报错 '+e.message));return p};
 const take=r=>{problems.push(...r.bad);for(const [n,u] of Object.entries(r.out))save(n,u);console.log(r.summary||'',r.roles?'\n'+r.roles:'');if(r.report){fs.writeFileSync(path.join(out,'人物数据.json'),JSON.stringify(r.report,null,1));const top=r.report.slice().sort((a,b)=>b.重合-a.重合).slice(0,5);console.log('和别国最像的五个');console.table(top)}};
 try{await Promise.all([
  !has('--buildings')&&(async()=>{const p=await page();await install(p,__dirname,'current');take(await p.evaluate(people,[nation.toUpperCase(),sample]))})(),
  !has('--buildings')&&old&&(async()=>{const p=await page();await install(p,old,'previous');await install(p,__dirname,'current');const r=await p.evaluate(samePeople,[nation.toUpperCase()]);problems.push(...r.bad.slice(0,20));console.log('其他国家人物核对',r.n,'张，不同',r.bad.length)})(),
  !has('--people')&&(async()=>{const p=await page();await p.goto(pathToFileURL(path.join(__dirname,'建筑工作台.html')).href);take(await p.evaluate(buildings,[nation,sample]));
   if(old){const q=await page();await q.goto(pathToFileURL(path.resolve(old,'建筑工作台.html')).href);const [a,b]=await Promise.all([q.evaluate(sheet,nation),p.evaluate(sheet,nation)]);const k=Object.keys(a),d=k.filter(x=>a[x]!==b[x]);problems.push(...d.map(x=>'变了 '+x));console.log('其他国家建筑核对',k.length,'张，不同',d.length)}
   for(const [width,height] of [[1370,810],[844,390]]){await p.setViewportSize({width,height});await p.click('[data-key=hq]');await p.waitForTimeout(150);await p.screenshot({path:path.join(out,'建筑工坊-'+width+'.png')})}})()
 ])}finally{await browser.close()}
 console.log('对照图在 '+out);
 if(problems.length){console.log('有 '+problems.length+' 个问题：\n'+[...new Set(problems)].slice(0,40).join('\n'));process.exitCode=1}else console.log('全部通过')
})();
