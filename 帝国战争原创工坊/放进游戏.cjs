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
  // 量每个动作的画面范围，游戏按它裁小缓存图。秦楚沿用原来的范围。
  const q=await browser.newPage(),src=fs.readFileSync(path.join(__dirname,'帝国战争原创人物工坊.html'),'utf8').split('<script type="module">')[1].split('const $=id=>')[0];
  await q.addScriptTag({content:'(()=>{'+src+'\nwindow.people={roster,paint,actionsFor}})()'});
  const file=path.join(__dirname,'人物边界.json'),boxes=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
  for(const n of list){
   const own=await q.evaluate(side=>{
    const {roster,paint,actionsFor}=window.people,out={},cv=Object.assign(document.createElement('canvas'),{width:288,height:264}),g=cv.getContext('2d',{willReadFrequently:true});
    for(const v of roster.filter(v=>v.side===side)){
     const acts={withdraw:['',.63,true],...actionsFor(v)};
     for(const [id,[,time,loop]] of Object.entries(acts)){
      const n=Math.max(4,Math.round((id==='withdraw'?.63:time)*(id==='idle'?5:12))),box=(out[v.side+'_'+v.role]??={})[id]??=[999,999,0,0];
      for(let j=0;j<=n;j++){
       const f=j===n?.95:j/(loop||id==='withdraw'?n:n-1);if(j===n&&id!=='idle')continue;
       g.resetTransform();g.clearRect(0,0,288,264);g.translate(144,190);g.scale(.36,.36);paint(g,v,id,f,false,'',false);
       const a=g.getImageData(0,0,288,264).data;
       for(let y=0,k=3;y<264;y++)for(let x=0;x<288;x++,k+=4)if(a[k]>8){box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y)}
      }
     }
    }
    // 换成 [左边距,上边距,宽,高]，留两像素，凑成 4 的倍数。
    for(const acts of Object.values(out))for(const [id,[l,t,r,b]] of Object.entries(acts)){
     const left=Math.ceil((144-l+2)/4)*4,top=Math.ceil((190-t+2)/4)*4;
     acts[id]=[left,top,Math.ceil((left+r-144+3)/4)*4,Math.ceil((top+b-190+3)/4)*4];
    }
    return out
   },n.toUpperCase());
   for(const key of Object.keys(boxes))if(key.startsWith(n.toUpperCase()+'_'))delete boxes[key];
   Object.assign(boxes,own)
  }
  fs.writeFileSync(file,'{\n'+Object.keys(boxes).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(boxes[k])).join(',\n')+'\n}\n')
 }finally{await browser.close()}
 require('../battle-art.cjs')
})();
