'use strict';
// 先生成 mobile 包。只在回环地址提供测试页面，采样代码不写入游戏。
const assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http');
const {chromium}=require('playwright');
const {WebSocketServer}=require(require.resolve('ws',{paths:[__dirname+'/realtime']}));
const realm=require('./realtime/realm.cjs');
const root=__dirname+'/mobile';
const crowd=process.argv.includes('--crowd');
const population=process.argv.includes('--epic')?1000:300;
const server=http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1);
 if(!/^(index\.html|static\/[a-z0-9.-]+)$/.test(file)||!fs.existsSync(root+'/'+file)){
  res.writeHead(404);res.end();return;
 }
 let data=fs.readFileSync(root+'/'+file);
 if(file.endsWith('.js')){
  data=Buffer.from(data.toString().replace('paintTime=performance.now();',`paintTime=performance.now();
  if(networkBattle?.ready){
   if(${crowd}&&game.units.length>50){
    if(!window.crowdAt){focusOn({x:2700,y:2700});window.crowdAt=paintTime}
    (window.drawn??=[]).push([paintTime,game.units.length]);
   }
   const u=game.units.find(u=>u.side==='player'&&u.k==='infantry');
   const b=game.buildings.find(b=>b.side==='player'&&b.k==='house'&&!b.built);
   (window.trace??=[]).push([paintTime,u?unitBlendXY(u,paintTime):null,b?(typeof siteProgress==='function'?siteProgress(b):b.progress):null,game.time]);
  }`));
 }
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css'})[file.split('.').pop()]||'application/octet-stream');
 res.end(data);
});
const sockets=new WebSocketServer({server,path:'/duo/live'});
let bytes=0,frames=0;
sockets.on('connection',ws=>{
 const send=ws.send.bind(ws);
 let n=0,until=0;
 ws.send=body=>{
  if(body.includes('"fatal"')){send(body);return}
  if(body.includes('"frame"')){bytes+=Buffer.byteLength(body);frames++}
  // 为每个窗口模拟 35–100 ms 下行抖动，保持原始消息顺序。
  const delay=[35,35,45,100,35,55,35,80][n++%8];
  until=Math.max(until,Date.now()+delay);
  setTimeout(()=>{if(ws.readyState===1)send(body)},until-Date.now());
 };
 realm.attach(ws);
});
function metrics(trace,column){
 const end=trace.at(-1)[0]-600;
 const samples=trace.filter(row=>row[column]!=null&&row[0]>end-3000&&row[0]<end);
 assert(samples.length>60);
 const gaps=[];
 let last=samples[0];
 for(const row of samples.slice(1)){
  if(JSON.stringify(row[column])===JSON.stringify(last[column]))continue;
  gaps.push(row[0]-last[0]);last=row;
 }
 return {samples:samples.length,changes:gaps.length,largestGapMs:Math.round(Math.max(...gaps,end-last[0]))};
}
async function test(browser){
 const errors=[];
 async function page(slot){

  const p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  if(process.argv.includes('--compare')){
   const legacy=slot===Number(process.argv.includes('--swap'));
   await p.addInitScript(old=>{
    if(!old)return;
    const original=URLSearchParams.prototype.get;
    URLSearchParams.prototype.get=function(name){
     return name==='terrainRenderer'?'legacy':original.call(this,name);
    };
   },legacy);
  }
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);return p;
 }
 const a=await page(0),b=await page(1);
 await a.goto('http://127.0.0.1:'+server.address().port+'/');
 assert.match(await a.title(),/征战沙场/);
 await a.getByRole('heading',{name:'征战沙场'}).waitFor();
 await a.tap('#homeScreen');
 await a.waitForFunction(()=>!!document.fullscreenElement);
 assert.equal(await a.locator('#homeScreen').textContent(),'退出全屏');
 await a.tap('#homeScreen');
 await a.waitForFunction(()=>!document.fullscreenElement);
 await a.tap('#soloSetup');await a.waitForSelector('#picker:visible');
 await a.selectOption('#soloLevel','hell');
 assert.match(await a.locator('#levelHint').textContent(),/2\.25.*2\.65.*78%/);
 await a.tap('#soloExpand');assert.equal(await a.locator('#soloExpand').getAttribute('aria-expanded'),'true');
 await a.tap('#soloExpand');
 await a.selectOption('#soloLevel','normal');
 await a.tap('#prepBack');await a.tap('#ally');
 await a.getByText('暂无公开房间').waitFor();
 await a.tap('[data-act=create]');await a.waitForSelector('#realm .rHall');
 await a.selectOption('[data-op=spot][data-i="0"]','1');
 await a.waitForSelector('[data-op=spot][data-i="0"] option[value="1"][selected]',{state:'attached'});
 const invitation=a.url();
 a.once('dialog',dialog=>dialog.accept('Test4321'));
 await a.tap('[data-act=setPassword]');
 await a.getByText('密码房 · 修改',{exact:true}).waitFor();
 await b.goto(invitation.split('#')[0]);await b.tap('#ally');
 await b.getByText(/的房间 · 密码房/).waitFor();
 await b.locator('.rPublicRoom button').click();
 await b.fill('#rName','Guest');await b.fill('#rPassword','wrong');await b.tap('#rEnter');
 await b.getByText('请输入正确的房间密码').waitFor();
 await b.fill('#rPassword','Test4321');await b.tap('#rEnter');
 await b.waitForSelector('#realm .rHall');
 await a.selectOption('[data-op=color][data-i="0"]','2');
 await b.waitForSelector('.rSeat[style*="#ffdf36"]');
 assert(await b.locator('[data-op=color][data-i="1"] option[value="2"]').isDisabled());
 await b.selectOption('[data-op=color][data-i="1"]','3');
 await a.waitForSelector('.rSeat[style*="#7fee75"]');
 await b.tap('[data-act=ready]');await a.locator('#realm').getByText('全员就绪',{exact:true}).waitFor();
 if(!crowd){
  await a.selectOption('[data-op=truce]','300');
  await b.waitForFunction(()=>document.querySelector('[data-op=truce]')?.value==='300');
  await a.selectOption('[data-op=victory]','buildings');
  await b.waitForFunction(()=>document.querySelector('[data-op=victory]')?.value==='buildings');
  await b.tap('[data-act=ready]');await a.locator('#realm').getByText('全员就绪',{exact:true}).waitFor();
 }
 await a.tap('[data-act=start]');
 await Promise.all([a,b].map(p=>p.waitForSelector('#btnPause:visible')));
 if(!crowd)await Promise.all([a,b].map(p=>p.waitForFunction(()=>document.querySelector('#supply')?.textContent.startsWith('停战 '))));
 const room=[...realm.rooms.values()][0],me=room.people[0],{x,y}=me.hq;
 if(crowd){
  const {UT}=require('./realtime/realm-rules.json');
  const orders=[];
  for(const [i,p] of room.people.entries()){
   const ids=[],side=i===0?-1:1;
   let left=population-p.pop;
   while(left>0){
    const j=ids.length,k=['infantry','archer','guard','pike','medic','cavalry'][j%6];
    const type=UT[k].pop<=left?k:'infantry',d=UT[type],id=++room.serial;
    room.objects.set(id,{id,p,k:type,d,x:2700+side*(95+Math.floor(j/20)*23),y:2500+j%20*21,hp:d.hp,max:d.hp,base:d.hp,cd:0,tier:1,xp:0,q:[],paid:[]});
    ids.push(id);left-=d.pop;
   }
   orders.push({op:'move',k:'advance',ids,x:2700-side*165,y:2700});
  }
  await until(()=>room.people.every(p=>p.pop===population),'双方达到设定人口');
  room.people.forEach((p,i)=>realm.act(room,p,orders[i]));
  await a.waitForTimeout(7000);
  for(const page of [a,b]){
   const draws=await page.evaluate(()=>window.drawn||[]);
   assert(draws.length>30);
   const gaps=draws.slice(1).map((row,i)=>row[0]-draws[i][0]).sort((x,y)=>x-y);
   const renderer=await page.evaluate(()=>document.querySelector('[data-terrain]')?.dataset.terrain||'legacy');
   console.log({renderer,frames:draws.length,peakUnits:Math.max(...draws.map(x=>x[1])),p95:gaps[Math.floor(gaps.length*.95)],max:gaps.at(-1),bytesPerSnapshot:Math.round(bytes/frames)});
  }
  assert(room.people.some(p=>p.kills>0));
  assert.deepEqual(errors,[]);return;
 }
 realm.act(room,me,{op:'build',ids:[me.units[0].id],x:x+128,y,k:'barracks'});
 async function until(condition,label){
  const deadline=Date.now()+15500;
  while(!condition()){
   assert(Date.now()<deadline,label+' 未在限时内发生');
   await a.waitForTimeout(60);
  }
 }
 await until(()=>me.base.some(b=>b.k==='barracks'&&!b.site),'军营完工');
 const camp=me.base.find(b=>b.k==='barracks'&&!b.site);
 assert(camp);realm.act(room,me,{op:'train',id:camp.id,k:'infantry'});
 await until(()=>me.units.some(u=>u.k==='infantry'),'步兵训练');
 const unit=me.units.find(u=>u.k==='infantry');
 assert(unit);
 frames=bytes=0;
 realm.act(room,me,{op:'build',ids:[me.units[0].id],x:x+128,y:y+160,k:'house'});
 // 农夫完工会返回原矿。等他从矿场赶到民居并真正开工，再同时量取移动和施工的变化。
 const house=me.base.find(b=>b.k==='house');
 assert(house?.site);
 await until(()=>house.hp>1,'农夫到达工地');
 assert(me.units[0].action==='build');
 frames=bytes=0;
 realm.act(room,me,{op:'move',k:'move',ids:[unit.id],x:x+750,y:y+100});
 await a.waitForTimeout(4400);
 const trace=await a.evaluate(()=>window.trace);
 assert(house.hp>house.max*.3);
 await until(()=>!house.site,'民居完工');
 const movement=metrics(trace,1),construction=metrics(trace,2);
 const backwards=trace.filter((v,i)=>i&&v[3]<trace[i-1][3]).length;
 console.log({movement,construction,backwards,framesPerPlayer:frames/2,rawBytesPerPlayer:bytes/2});
 assert.deepEqual(errors,[]);
 assert.equal(backwards,0);
 for(const m of [movement,construction])assert(m.changes>m.samples*.85);
}
server.listen(0,'127.0.0.1',async()=>{
 let browser;
 try{
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  await test(browser);
 }catch(error){console.error(error);process.exitCode=1}
 finally{await browser?.close();sockets.close();server.close()}
});
