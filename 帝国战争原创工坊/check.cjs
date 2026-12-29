const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1370,height:810}});p.setDefaultTimeout(4000);
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(e)});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/帝国战争原创人物工坊.html').href);
 await p.click('[data-n=ALL]');const total=await p.locator('#roster button').count();
 await p.click('[data-n=QIN]');assert.equal(await p.locator('#roster button').count(),48);
 await p.selectOption('#kind','heavybow');await p.click('#roster button:nth-child(2)');await p.click('#levels button:last-child');
 await p.selectOption('#motion','attack');await p.click('#time');await p.waitForTimeout(90);
 await p.screenshot({path:'秦军工坊.png'});
 await p.selectOption('#tier','1');assert.equal(await p.locator('#roster button').count(),1);
 await p.click('[data-n=QIN]');await p.click('#clone');await p.click('[data-t=keys]');await p.click('#time');
 await p.locator('#edit input[type=number]').last().fill('15');await p.locator('#edit input[type=number]').last().press('Enter');
 await p.click('#undo');await p.click('#redo');
 async function save(id){
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);return fs.readFileSync(await d.path())}
 const json=await save('save');assert.equal(JSON.parse(json).list.length,total+1);
 await p.reload();await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:json});
 await p.evaluate(()=>localStorage.clear());await p.reload();await p.click("[data-n=QIN]");await p.click('[data-t=bind]');await p.setViewportSize({width:844,height:390});
 await p.click('#roster button');await p.waitForTimeout(120);await p.screenshot({path:'横屏检查.png'});
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),844);
 const sheet=await p.evaluate(async()=>{
  const c=document.createElement('canvas');c.width=1440;c.height=1648;
  const g=c.getContext('2d');g.fillStyle='#f2e9d5';g.fillRect(0,0,c.width,c.height);
  for(let i=0;i<48;i++){
   const button=document.querySelectorAll('#roster button')[i];button.click();
   const time=document.getElementById('time');time.value=0;time.dispatchEvent(new Event('input'));
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const x=(Math.floor(i/24)*3+i%3)*240,y=Math.floor((i%24)/3)*206;
   const cv=document.getElementById('view'),scale=182/cv.height;
   g.save();g.beginPath();g.rect(x,y,240,206);g.clip();
   if(Math.floor(i/3)%2===1){g.fillStyle='#e6dac3';g.fillRect(x,y,240,206)}
   g.drawImage(cv,x+120-cv.width*scale/2,y,cv.width*scale,182);
   g.fillStyle='#273837';g.textAlign='center';g.font='bold 16px Microsoft YaHei';g.fillText(button.title,x+120,y+191);g.restore();
  }
  return c.toDataURL()
 });
 fs.writeFileSync('秦军48套.png',Buffer.from(sheet.split(',')[1],'base64'));
 const compare=await p.evaluate(async()=>{
  const board=document.createElement('canvas');board.width=960;board.height=340;
  const ctx=board.getContext('2d');ctx.fillStyle='#eee6d5';ctx.fillRect(0,0,960,340);
  ctx.filter='grayscale(100%)';
  for(const [i,side] of ["QIN","ROME"].entries()){
   document.querySelector('[data-n='+side+']').click();
   for(const [col,role] of ["盾剑兵","长矛兵","弓箭手","轻骑兵","农夫"].entries()){
    const button=[...document.querySelectorAll("#roster button")].find(b=>b.title.includes(role)&&(i||b.title.endsWith("L2")));
    button.click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const v=document.getElementById("view"),scale=160/v.height;
    ctx.drawImage(v,col*192+96-v.width*scale/2,170*i,v.width*scale,160);
   }
  }
  document.querySelector('[data-n=QIN]').click();return board.toDataURL()
 });
 fs.writeFileSync("无标识对照.png",Buffer.from(compare.split(",")[1],"base64"));
 if(!process.argv.includes('--quick')){
  fs.mkdirSync("秦军资源",{recursive:true});let n=0;
  for(let i=0;i<48;i++){
   await p.locator('#roster button').nth(i).click();
   await p.click('#output');await p.selectOption('#size','128');await p.selectOption('#fps','12');
   const payload=await save('pack'),pack=JSON.parse(payload);
   assert(pack.image.length>10000&&Object.keys(pack.clips).length>=6);n+=Object.keys(pack.clips).length;
   fs.writeFileSync('秦军资源/'+pack.id+'.json',payload)
  }
  console.log('48 packs',n,'clips');
 }
 assert(!errors.length);console.log("OK")
 }finally{await b.close()}
})()

