'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(__dirname+'/game.js','utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const c={clamp:(x,min,max)=>Math.max(min,Math.min(max,x)),guest:()=>true,duo:{},gameOver:false};
vm.runInNewContext(part('function receiveClock(','function drawSite(')+part('function unitBlendXY(','// Keep cloth'),c);
for(const guest of [true,false]){
 const clock=c.duo.playback={};c.networkBattle=guest?null:clock;
 let old=new Map(),u,b,prev=-1,progress=-1,index=0,changed=0,all=0;
 // 10 Hz 带抖动并偶尔合包，画面以 60 Hz 播放。
 const arrival=[0,15,33,0,0,80,10,0,120,20,0,5];
 for(let f=0;f<=720;f++){
  const now=f*1000/60;
  while(index*100+arrival[index%arrival.length]<=now){
   const t=index/10,reset=c.receiveClock(clock,t,now);
   const pos={id:2,k:'infantry',x:100+70*t,y:0},site={id:4,k:'house',progress:Math.min(1,t/10),built:t>=10};
   if(guest){
    c.guestMotion({time:t,units:[pos],buildings:[site]},clock,old,reset);
    u=pos;b=site;old.set(2,u);old.set(4,b);
   }else{
    u??={samples:[]};b??={};Object.assign(u,pos);Object.assign(b,site);
    c.rememberSample(u.samples,t,u.x,u.y);c.sampleSite(b,clock,t,b.progress,b.built);
   }
   index++;
  }
  c.advanceClock(clock,1/60);
  const [x]=c.unitBlendXY(u,now),p=c.siteProgress(b);
  assert(x>=prev-1e-8&&x<=u.x+1e-8&&p>=progress-1e-8&&p<=b.progress+1e-8);
  if(f>60&&f<580){all++;if(x>prev&&p>progress)changed++}
  prev=x;progress=p;
 }
 assert.equal(progress,1);assert(changed/all>.95);
 for(let i=0;i<90;i++)c.advanceClock(clock,1/60);
 assert.equal(clock.cursor,clock.latest);
 assert(c.receiveClock(clock,15,15400));assert(c.receiveClock(clock,0,15500));
 const newborn={id:2,k:'infantry',x:33,y:20},site={id:4,k:'house',built:false,progress:.02};
 c.guestMotion({time:0,units:[newborn],buildings:[site]},clock,old,true);
 assert.equal(c.unitBlendXY(newborn,15500)[0],33);assert.equal(c.siteProgress(site),.02);
 console.log(guest?'guest':'room','smooth steps',changed,all);
}
