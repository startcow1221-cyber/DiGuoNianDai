const fs=require("fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const errors=[],files=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("http://localhost/**",async route=>{
  const f=new URL(route.request().url()).pathname.slice(1)||"index.html";
  if(!/^(index\.html|static\/[a-z0-9.-]+)$/.test(f))return route.abort();
  if(f.endsWith(".mp3"))files.push(f);
  if(!f.endsWith(".js"))return route.fulfill({path:"mobile/"+f});
  const body=fs.readFileSync("mobile/"+f,"utf8").replace("function startScore(){","window.checkSound={score,hit:()=>noteMelee(1,-.5),get ac(){return audioCtx},get master(){return mix.gain.value}};function startScore(){");
  await route.fulfill({body,contentType:"application/javascript"});
 });
 await p.goto("http://localhost/");assert.equal(files.length,0);
 await p.tap("#soloSetup");await p.waitForFunction(()=>window.checkSound?.score.tracks.filter(Boolean).length===2);
 await p.tap("#btnStart");await p.waitForSelector("#hud:visible");
 const read=()=>p.evaluate(()=>{const s=window.checkSound;return [s.ac.state,s.master,...s.score.tracks.map(t=>t.gain.gain.value)]});
 await p.waitForTimeout(1100);const calm=await read();assert.equal(calm[0],"running");assert(calm[2]>.22);
 await p.evaluate(()=>{window.pulse=setInterval(checkSound.hit,80)});
 await p.waitForTimeout(950);const clash=await read();assert(clash[3]>.42&&clash[2]<calm[2]);
 await p.evaluate(()=>clearInterval(window.pulse));await p.waitForTimeout(1600);
 const after=await read();assert(after[3]<.02&&after[2]>.22);
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
 await p.waitForTimeout(350);assert((await read())[2]<.02);
 await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
 await p.tap("#resume");await p.waitForTimeout(900);assert((await read())[2]>.2);
 await p.evaluate(()=>{document.getElementById('btnAgainTop').click();document.getElementById('btnAgainTop').click()});
 await p.waitForTimeout(550);assert((await read())[2]>.2);
 await p.tap("#btnSound");await p.waitForTimeout(300);assert((await read())[1]<.01);
 await p.tap("#btnSound");await p.tap("#btnPause");await p.waitForTimeout(400);assert((await read())[2]<.02);
 await p.evaluate(()=>{let e=document.getElementById('musicVolume');e.value=0;e.dispatchEvent(new Event('input'))});
 await p.tap("#resume");await p.waitForTimeout(400);assert((await read())[2]<.02);
 assert.equal(files.length,2);assert.deepEqual(errors,[]);console.log({calm,clash,after,files});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
