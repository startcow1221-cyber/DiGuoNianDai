// 把工坊里画好的国家放进游戏美术：19 张建筑图、攻城器图，并更新全部人物。
// 用法：node 帝国战争原创工坊/放进游戏.cjs yan wei    需要 Playwright 和 Chrome。规则资料另写在 nations 文件夹。
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const list=process.argv.slice(2),game=path.join(__dirname,'..');
if(!list.length||list.some(n=>['qin','chu'].includes(n)))throw Error('请写国家代号。秦楚的建筑图是原作者的正式图，不在这里覆盖。');
(async()=>{
 require('./build.cjs');
 const browser=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']});
 try{
  const p=await browser.newPage();await p.goto(pathToFileURL(path.join(__dirname,'建筑工作台.html')).href);
  for(const n of list){
   const {images,siege}=await p.evaluate(n=>({images:entries.filter(e=>e.nation===n).map(e=>[e.id,imageFor(e,false,true)]),siege:siegeFor(n)}),n);
   if(images.length!==19)throw Error(n+' 只有 '+images.length+' 座建筑，没有写入。');
   const put=(file,url)=>fs.writeFileSync(path.join(game,'assets',file),Buffer.from(url.split(',')[1],'base64'));
   for(const [id,url] of images)put('kingdoms/'+id+'.png',url);
   if(siege)put('dynasties/'+n+'-catapult.png',siege);
   console.log(n+'：19 座建筑'+(siege?'和攻城器':'，攻城器沿用现有图'))
  }
 }finally{await browser.close()}
 require('./更新游戏人物.cjs')
})();
