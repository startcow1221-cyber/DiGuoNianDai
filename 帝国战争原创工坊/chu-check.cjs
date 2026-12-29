const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1370,height:810}});p.setDefaultTimeout(4500);
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(e)});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/帝国战争原创人物工坊.html').href);
 const count=()=>p.locator('#roster button').count();
 assert.equal(await count(),51);await p.waitForTimeout(220);
 await p.screenshot({path:"楚军工坊.png"});
 const save=async id=>{const [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);return fs.readFileSync(await d.path())};
 const db=JSON.parse(await save("save"));assert.equal(db.list.length,104);
 db.list=db.list.filter(i=>i.side!=="CHU");db.id=db.list[0].id;db.list[0].name="旧工程检查";
 await p.setInputFiles("#file",{name:"old.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(db))});
 await p.waitForFunction(()=>document.querySelector("#total").textContent.includes("104"));
 await p.click("[data-n=QIN]");assert.equal(await count(),48);assert.equal(await p.locator("#roster button").first().getAttribute("title"),"旧工程检查");
 await p.click("[data-n=CHU]");await p.selectOption("#tier","3");assert.equal(await count(),17);
 await p.selectOption("#kind","banner");await p.click("#roster button");await p.click("#levels button:first-child");
 await p.selectOption("#motion","signal");await p.click("#clone");await p.click("[data-t=keys]");
 await p.click("#time");await p.locator("#edit input[type=number]").last().fill("13");await p.locator("#edit input[type=number]").last().press("Enter");
 await p.click("#undo");await p.click("#redo");await p.reload();assert((await p.inputValue('#name')).includes("副本"));
 await p.evaluate(()=>localStorage.clear());await p.reload();await p.setViewportSize({width:844,height:390});
 await p.click("[data-t=bind]");await p.waitForTimeout(180);await p.screenshot({path:"楚军横屏.png"});
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),844);
 for(const grey of [false,true]){
 const png=await p.evaluate(async grey=>{
  const c=document.createElement("canvas"),g=c.getContext("2d");
  c.width=grey?1080:1440;c.height=grey?342:1836;g.fillStyle="#f5ead4";g.fillRect(0,0,c.width,c.height);
  if(grey)g.filter="grayscale(100%)";
  const roles=["盾剑兵","长戈兵","重甲兵","骑射兵","战鼓兵","军医"];
  for(let i=0;i<(grey?12:51);i++){
   if(grey&&i%6===0)document.querySelector(i?"[data-n=CHU]":"[data-n=QIN]").click();
   const list=[...document.querySelectorAll("#roster button")];
   const b=grey?list.find(v=>v.title.includes(roles[i%6])&&v.title.endsWith("L3")):list[i];b.click();
   const t=document.querySelector("#time");t.value=50;t.dispatchEvent(new Event("input"));
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const cv=document.querySelector("#view"),h=grey?170:186,scale=h/cv.height;
   const x=grey?(i%6)*180:(Math.floor(i/27)*3+i%3)*240,y=grey?Math.floor(i/6)*171:Math.floor((i%27)/3)*204;
   g.save();g.beginPath();g.rect(x,y,grey?180:240,204);g.clip();
   if(!grey&&Math.floor(i/3)%2===1){g.fillStyle="#e8d9bc";g.fillRect(x,y,240,204)}
   g.drawImage(cv,x+(grey?90:120)-cv.width*scale/2,y,cv.width*scale,h);
   if(!grey){g.fillStyle="#312221";g.font="bold 16px Microsoft YaHei";g.textAlign="center";g.fillText(b.title,x+120,y+191)}
   g.restore();
  }
  if(!grey){g.fillStyle="#863722";g.textAlign="center";g.font="bold 30px KaiTi";g.fillText("楚  ·  十七兵种",1080,1720);g.font="16px Microsoft YaHei";g.fillText("新兵    /    老兵    /    精锐",1080,1760)}
  return c.toDataURL()
 },grey);
 fs.writeFileSync(grey?"秦楚无标识对照.png":"楚军51套.png",Buffer.from(png.split(",")[1],"base64"));
 }
 if(!process.argv.includes("--quick")){
  fs.mkdirSync("楚军资源",{recursive:true});let n=0;
  for(let i=0;i<51;i++){
   if(process.argv.includes("--plumes")&&![7,16].includes(Math.floor(i/3)))continue;
   await p.locator('#roster button').nth(i).click();await p.click('#output');await p.selectOption('#size','128');await p.selectOption('#fps','12');
   const payload=await save('pack'),pack=JSON.parse(payload);
   assert(pack.side==="CHU"&&pack.image.length>10000&&Object.keys(pack.clips).length>=6);n+=Object.keys(pack.clips).length;
   fs.writeFileSync('楚军资源/'+pack.id+'.json',payload)
  }
  console.log(process.argv.includes("--plumes")?"6 packs":"51 packs",n,'clips');
 }
 assert(!errors.length);console.log("OK")
 }finally{await browser.close()}
})()
