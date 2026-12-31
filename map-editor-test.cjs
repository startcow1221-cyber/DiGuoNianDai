const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1240,height:740}});p.setDefaultTimeout(20000);
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,300))});
await p.goto(pathToFileURL(path.resolve('地图编辑器.html')).href);await p.waitForTimeout(900);
await p.screenshot({path:'../editor-view.png'});assert.deepEqual(errors,[]);
for(let base of ['双桥河谷','虎牢关','九州逐鹿','七雄争霸','空白草原']){
await p.selectOption('#base',base);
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
assert.equal(await p.inputValue('#weather'),'小雨');assert.deepEqual(errors,[]);
const saved=JSON.parse(require('fs').readFileSync(file,'utf8'));
assert.deepEqual(saved,await p.evaluate(()=>JSON.parse(localStorage.getItem('zhanzhan-map-v1'))));
await p.reload();await p.waitForTimeout(500);
assert(require('fs').statSync(await save('#png')).size>10000);
assert.deepEqual(errors,[]);console.log('OK',i);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
