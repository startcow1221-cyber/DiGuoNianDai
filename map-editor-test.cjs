const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1240,height:740}});p.setDefaultTimeout(20000);
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,300))});
await p.goto(pathToFileURL(path.resolve('地图编辑器.html')).href);await p.waitForTimeout(900);
await p.screenshot({path:'../editor-view.png'});
assert.deepEqual(await p.evaluate(()=>{
 const h=mapHabitat({items:[{k:'湖泊',x:150,y:150,r:0,s:1},{k:'河流',x:500,y:0,s:1,r:0,points:[[0,0],[0,600]]}]});
 return [h.wet(150,150),h.wet(500,40),h.wet(300,150),...h.travel({k:'野兔',x:283,y:150,s:1,r:0})]
}),[true,true,false,0,30]);
assert.deepEqual(await p.evaluate(()=>{
 const canvas=document.createElement('canvas');canvas.width=500;canvas.height=320;
 const g=canvas.getContext('2d'),doc={items:[{k:'村落',x:250,y:140,s:1,r:0}]};
 const paint=()=>{g.clearRect(0,0,500,320);mapBrush(g,doc).ecology(500,320);return canvas.toDataURL()};
 const a=paint(),b=paint();
 doc.items.push({k:'阔叶',x:385,y:174,s:1,r:0});
 paint();
 return [a===b,g.getImageData(115,174,1,1).data[3]>0,doc.items.length]
}),[true,true,2]);
// Observe two grazing deer and a roost through a whole cycle, then simulate a passing patrol.
assert.deepEqual(await p.evaluate(()=>{
 const item=(k,x,y)=>({k,x,y,s:1,r:0});
 const deer=item('鹿',545,201),calf=item('鹿',557,243),birds=item('鸟群',660,71);
 const doc={base:'空白草原',items:[item('湖泊',212,205),deer,calf,birds,item('松树',627,116)]};
 const h=mapHabitat(doc),f=mapFauna(doc,null,h);
 let drink=false,rest=false,wet=false,leak=false;
 const patrol=[{x:470,y:200,hp:10,k:'spear'}];
 for(let i=0;i<=260;i++){
  const t=i*.1;f.observe(t,patrol,()=>false);
  const a=f.pose(deer,t),b=f.pose(calf,t);
  drink||=a.drinking&&b.drinking;rest||=f.pose(birds,t).rest>.95;
  wet||=h.wet(a.x,a.y)||h.wet(b.x,b.y);leak||=a.alarm||b.alarm
 }
 f.observe(27,patrol,()=>true);const alarm=f.pose(deer,27).alarm;
 f.observe(34,[],()=>true);
 return [drink,rest,wet,leak,alarm,f.pose(deer,34).alarm]
}),[true,true,false,false,true,false]);
for(const season of ['春景','夏景','秋景','冬景','原景']){
 await p.selectOption('#season',season);
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('zhanzhan-map-v1')).season),season)
}
assert.deepEqual(await p.evaluate(()=>{
 const g=document.createElement('canvas').getContext('2d'),b=mapBrush(g,{weather:'阵雨',power:100,items:[]});
 return [0,14,28,40,56].map(t=>[b.sky(t).rain,Math.round(b.sky(t).wet*100)])
}),[[0,0],[1,100],[0,93],[0,50],[0,0]]);
for(const k of ['阵雨','飘雪','薄雾','雷雨','晴朗']){await p.selectOption('#weather',k);await p.waitForTimeout(100)}
assert.deepEqual(errors,[]);
for(let base of ['双桥河谷','虎牢关','九州逐鹿','七雄争霸','空白草原']){
await p.selectOption('#base',base);
await p.selectOption('#season','秋景');
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('zhanzhan-map-v1')).season),'秋景');
if(base!=='空白草原'){
 await p.click('#play');
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('battle-map-v1'))?.base),base)
}if(base==='七雄争霸'){assert.match(await p.locator('#list').innerText(),/洛邑/);await p.selectOption('#list',await p.locator('#list option').filter({hasText:'洛邑'}).getAttribute('value'));await p.click('#remove');assert.equal(await p.locator('#list option').filter({hasText:'洛邑'}).count(),0);await p.click('#undo');assert.equal(await p.locator('#list option').filter({hasText:'洛邑'}).count(),1)}await p.waitForTimeout(150);assert.deepEqual(errors,[])}
const box=await p.locator('#map').boundingBox();
let i=0;
for(let el of (await p.locator('#tools button').all()).slice(3)){
 await el.click();let x=box.x+100+i%6*100,y=box.y+220+Math.floor(i/6)*65;
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+33,y+16,{steps:3});await p.mouse.up();i++;
}
await p.selectOption('#weather','小雨');await p.click('#undo');assert.equal(await p.inputValue('#weather'),'晴朗');await p.click('#redo');
const save=async id=>{let promise=p.waitForEvent('download');await p.click(id);return (await promise).path()};
const file=await save('#save');console.log('json saved');
await p.selectOption('#base','洛邑示例');await p.setInputFiles('#file',file);await p.waitForFunction(()=>document.getElementById('hint').textContent==='地图已载入');
assert.equal(await p.inputValue('#season'),'秋景');assert.equal(await p.inputValue('#weather'),'小雨');assert.deepEqual(errors,[]);
const saved=JSON.parse(require('fs').readFileSync(file,'utf8'));
assert.deepEqual(saved,await p.evaluate(()=>JSON.parse(localStorage.getItem('zhanzhan-map-v1'))));
await p.reload();await p.waitForTimeout(500);
assert(require('fs').statSync(await save('#png')).size>10000);
assert.deepEqual(errors,[]);console.log('OK',i);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
