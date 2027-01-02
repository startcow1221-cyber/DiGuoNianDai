'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http'),realm=require('./realtime/realm.cjs');
const {WebSocketServer}=require('ws');
const proof=process.argv.includes('--ores');
const server=http.createServer((req,res)=>{
 const f=req.url==='/'?'index.html':req.url.slice(1);
 if(!/^(index\.html|static\/[a-z0-9.-]+)$/.test(f))return res.writeHead(404).end();
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css'})[f.split('.').pop()]||'application/octet-stream');
 let body=fs.readFileSync('mobile/'+f);
 if(f.endsWith('.js'))body=body.toString().replace('paintTime=performance.now();','window.oreView=z=>{cam.zoom=z;focusOn({x:493,y:644});limitCamera()};window.sample=[terrain.custom?.name,game.time,game.units.length,terrain.type(1600,640),terrain.custom?.season,terrain.custom?.weather];paintTime=performance.now();');
 res.end(body)
});
const sockets=new WebSocketServer({server,path:'/duo/live'});sockets.on('connection',realm.attach);
const item=(k,x,y,rest={})=>({k,x,y,s:1,r:0,...rest});
const d={base:'空白草原',version:1,name:'春水',season:'春景',weather:'阵雨',power:35,items:[item('出生点',480,680),item('出生点',2780,680),item('河流',1600,0,{points:[[0,0],[0,1536]]}),item('石桥',1600,900),item('阔叶',500,500),item('金矿',700,680,{amount:13479}),item('麦田',500,930,{amount:4000}),item('银矿',2500,680,{amount:3500}),item('麦田',2700,940,{amount:4700}),item('鹿',570,531),item('鹿',620,553),item('野兔',720,514),item('鸟群',587,473)]};
if(proof){
 d.weather='晴朗';
 d.items.splice(5,1,item('金矿',320,600,{amount:13479}),item('银矿',668,740,{amount:12000}),item('铜矿',643,585,{amount:8000}));
}
const upload={name:'map.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))};
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const url='http://127.0.0.1:'+server.address().port+'/',errors=[];
 async function page(){
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(12000);
  p.on('console',m=>{if(m.text().includes('realm tick'))console.log(m.text())});p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,300))});
  p.on('dialog',e=>{console.log(e.message());e.dismiss()});
  await p.goto(url);return p
 }
 async function load(p,selector){
  const file=p.waitForEvent('filechooser');await p.selectOption(selector,'import');await (await file).setFiles(upload)
 }
 async function check(p,name){
  await p.waitForFunction(n=>window.sample?.[0]===n&&sample[1]>.5&&sample[2]>=5,name);
  if(name==='春水')assert.deepEqual(await p.evaluate(()=>sample.slice(4)),['春景',proof?'晴朗':'阵雨']);
  console.log(await p.evaluate(()=>sample))
 }
 try{
  for(const name of ['春水','七雄争霸','虎牢关','九州逐鹿']){
   const p=await page();await p.tap('#soloSetup');
   if(name==='春水'){await load(p,'#soloField');await p.waitForFunction(()=>document.getElementById('soloField').value==='own')}
   else await p.selectOption('#soloField',name);
   await p.tap('#btnStart');await check(p,name);
   if(proof){
    await p.waitForTimeout(2600);
    for(const z of [1.08,.49]){
     await p.evaluate(z=>window.oreView(z),z);await p.waitForTimeout(600);
     await p.screenshot({path:require('path').join(require('os').tmpdir(),'ores-'+z+'.png')})
    }
    assert.deepEqual(errors,[]);return
   }
   await p.close()
  }
  const a=await page(),g=await page();
  await a.tap('#ally');await a.tap('[data-act=create]');await a.waitForSelector('#realm .rHall');
  await load(a,'[data-op=field]');await a.waitForSelector('#sceneTitle');
  await g.tap('#ally');await g.locator('.rPublicRoom button').click();await g.fill('#rName','Guest');await g.tap('#rEnter');
  await g.waitForSelector('#sceneTitle');await g.tap('[data-act=ready]');await a.waitForTimeout(300);await a.tap('[data-act=start]');
  await Promise.all([a,g].map(p=>check(p,d.name)));
  const r=[...realm.rooms.values()][0];assert.equal(r.land.type(1600,640),'water');assert.equal(r.land.type(1600,900),'bridge');assert.equal(r.mines.length,4);
  assert.deepEqual(errors,[]);console.log('OK')
 }catch(e){console.error(e);process.exitCode=1}
 finally{await b.close();sockets.close();server.close()}
});
