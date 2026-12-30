'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const sharp=require('sharp');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const mode of ['canvas','gpu']){
   const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
   await page.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width"><body style="margin:0"><canvas id="game" width="844" height="390" style="position:relative;width:844px;height:100%"></canvas>'}));
   await page.goto('http://localhost/?terrainRenderer='+mode);
   await page.addScriptTag({path:'ground-renderer.js'});
   await page.evaluate(()=>{
    const front=document.querySelector('#game'),ctx=front.getContext('2d');
    const renderer=window.createGroundRenderer(front);
    const im=document.createElement('canvas');im.width=1024;im.height=512;
    const g=im.getContext('2d');
    g.fillStyle='red';g.fillRect(0,0,1024,512);
    g.fillStyle='blue';g.fillRect(512,256,512,256);
    window.draw=(x,y,zoom,swap=false)=>{
     const src=swap?document.createElement('canvas'):im;
     if(swap){const t=src.getContext('2d');t.fillStyle='lime';t.fillRect(0,0,300,150)}
     if(!renderer.draw(src,{x,y,zoom},1024,512,ctx,'auto'))throw Error('failed');
     return document.querySelector('[data-terrain]').dataset.terrain;
    };
   });
   async function check(x,y,rgb){
    const buf=await sharp(await page.screenshot()).raw().toBuffer();
    const start=(y*844+x)*3;
    assert.deepEqual([...buf.slice(start,start+3)],rgb);
   }
   const backend=await page.evaluate(()=>draw(0,0,1));
   console.log(mode,backend);
   if(mode==='canvas'||process.argv.includes('--require-gpu'))assert.equal(backend,mode==='gpu'?'webgl2':'canvas');
   await check(500,300,[255,0,0]);await check(520,300,[0,0,255]);
   const repeats=await page.evaluate(()=>{
    const layer=document.querySelector('[data-terrain]');
    const gpu=layer.dataset.terrain==='webgl2';
    const context=layer.getContext(gpu?'webgl2':'2d'),name=gpu?'drawArrays':'drawImage';
    const original=context[name];let count=0;
    context[name]=function(...args){count++;return original.apply(this,args)};
    for(let i=0;i<80;i++)draw(0,0,1);
    context[name]=original;
    return count;
   });
   assert.equal(repeats,0);
   await check(520,300,[0,0,255]);
   await page.evaluate(()=>draw(-600,-300,2));await check(450,240,[0,0,255]);await check(400,240,[255,0,0]);
   await page.evaluate(()=>draw(0,0,1,true));await check(480,310,[0,255,0]);
   if(backend==='webgl2'){
    await page.evaluate(()=>document.querySelector('[data-terrain]').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await page.waitForFunction(()=>!document.querySelector('[data-terrain]'));
    assert.equal(await page.evaluate(()=>draw(0,0,1)),'canvas');
    await check(520,300,[0,0,255]);
   }
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
