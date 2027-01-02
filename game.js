(function () {
"use strict";

// ==================== 配置 ====================
const TW = 128, TH = 96, COLS = 26, ROWS = 16;
let WORLD_W = COLS * TW, WORLD_H = ROWS * TH;

let terrain=riverValley();
let networkBattle=null;
// 国家、兵种和建筑的资料都在 nations 文件夹，这里只读取。
const FACTIONS=Nations,UT=Troops;
const BT={
 goldmine:{name:"金矿",scale:1.05,hp:99999,desc:"金币采集点"},
 granary:{name:"磨坊",scale:.95,hp:99999,desc:"粮食采集点"}
};
for(const k of Object.keys(Structures))BT[k]=Nations.qin.buildings[k];
function spec(k,side="player"){return nationOf(side)?.buildings[k]||BT[k]}
const camps=["barracks","rangeCamp","stable","workshop"];
const production=k=>k==="hq"||camps.includes(k);
function recruits(b){
 if(b.k==="hq")return ["worker"];
 if(!camps.includes(b.k))return [];
 return armyFor(b.side).filter(k=>b.k===trainingCamp(k));
}
const facility=(side,k)=>game.buildings.some(b=>b.side===side&&b.k===k&&b.hp>0&&b.built);
// 全国生效的建筑效果，例如训练加快、斩敌得金。对应建筑建成后才有。
function perk(side,name){
 const k=nationOf(side).perks[name];
 return k&&facility(side,k)?spec(k,side)[name]:0;
}
const sightOf=b=>spec(b.k,b.side).watch?.[0]||(b.k==="hq"?405:300);
// 某座建筑对周围的加成，写作 [范围,倍数]。
const near=(o,k,name)=>{const e=spec(k,o.side)[name];return e&&nearbySite(o,k,e[0])?e[1]:1};
const nearbySite=(u,k,r)=>game.buildings.some(b=>b.side===u.side&&b.k===k&&b.hp>0&&b.built&&dist(b,u)<r);
const riverGap=(x,y)=>Math.abs(x-terrain.river(y));
function dismantle(b,side="player"){
  if(sendAlly("remove",{id:b.id}))return true;
 if(!b||b.side!==side||b.hp<=0||!game.buildings.includes(b)||b.k==="hq"||game.mission?.id===2&&game.mission.home===b)return false;
 const cost=spec(b.k).cost,ratio=.5*b.hp/b.maxHp;
 let gold=Math.floor((cost.gold||0)*ratio),food=Math.floor((cost.food||0)*ratio);
 for(const k of b.queue){const c=costOf(b.side,k);gold+=c.gold||0;food+=c.food||0}
 addRes(b.side,gold,food);b.hp=0;b.dead=true;b.queue=[];b.repeatUnit=null;
 game.ruins.push({k:b.k,x:b.x,y:b.y,side:b.side,progress:b.progress,start:game.time,id:b.id});
 game.buildings=game.buildings.filter(v=>v!==b);
 if(side==="player")toast("已拆除 · 退还 "+gold+" 金 "+food+" 粮");return true;
}
const techOn=(side,k)=>game[side==="player"?k+"Lv":k==="atk"?"enemyAtkLv":"enemyDefLv"];

// 初始基地布局
const PLAYER_BASE = [
  ["hq",3,10], ["house",1,9], ["house",1,12],
  ["goldvault",2,13], ["grainvault",2,8],
  ["barracks",6,9], ["rangeCamp",3,8], ["stable",6,11], ["academy",4,7],
  ["wall",7,7], ["wall",7,8], ["gate",7,9], ["wall",7,10], ["wall",7,11], ["wall",7,12],
  ["tower",8,8], ["tower",8,11], ["ballista",8,10], ["beacon",6,7]
];
const ENEMY_BASE = [
  ["hq",22,5], ["house",24,5], ["house",24,3],
  ["goldvault",23,2], ["grainvault",23,7],
  ["barracks",19,5], ["rangeCamp",20,6], ["stable",21,4], ["academy",21,8],
  ["wall",18,3], ["wall",18,4], ["gate",18,5], ["wall",18,6], ["wall",18,7],
  ["tower",17,4], ["tower",17,7], ["ballista",17,5]
];
// 每个点由两军共享，储量以可入库的金或粮计。绕开山脊、渡口及战役城墙。
const deposits={
 copper:{name:"铜矿",load:16,stock:8000,color:"#ffb67c"},
 silver:{name:"银矿",load:40,stock:12000,color:"#c3eaff"},
 gold:{name:"金矿",load:80,stock:16000,color:"#ffda56"},
 grain:{name:"麦田",load:8,stock:4800,color:"#d4eb87"},
 harvest:{name:"丰田",load:24,stock:7200,color:"#d4eb87"}
};
const RESOURCE_NODES=[
 ["copper",5,11],["grain",4,9],["silver",8,4],["harvest",8,13],["gold",11,9],["harvest",10,4]
].flatMap(([ore,x,y])=>[[x,y],[25-x,15-y]].map(([gx,gy])=>({ore,gx,gy,kind:ore==="grain"||ore==="harvest"?"food":"gold"})));

// ==================== DOM / 画布 ====================
const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
canvas.addEventListener?.("contextrestored",()=>{if(started&&game){sizeBattleCanvas();miniTerrain=null;game.nextMini=0}});
const mini = document.getElementById("minimap"), mctx = mini.getContext("2d");
const $ = id => document.getElementById(id);
const imgs = {};
let W = 0, H = 0, dpr = 1;
let selectedFaction = "qin", started = false, paused = false, gameOver = false, soundOn = true;
let cam = { x: 0, y: 0, zoom: 1 };
let game = null;
let mouse = { x: 0, y: 0, wx: 0, wy: 0 };
let drag = { active: false, mode: "none", sx: 0, sy: 0, ex: 0, ey: 0, moved: false, lastX: 0, lastY: 0 };
let buildMode = null, activeTab = "build", uiTimer = 0, toastTimer = null;
let audioCtx = null;

// ==================== 资源加载 ====================
const assetKeys = ["goldmine","granary","grainvault","academy","house","beacon"];
const factionKeys=[...Object.keys(Structures),"catapult"];
function structureArt(b){
  const faction=b.nation||(b.side==="player"?game.faction:b.side==="enemy"?game.enemy:null);
  return imgs[faction+"-"+b.k]||imgs[b.k];
}
// 公用图打开页面就载入，各国建筑图到开局前才载入，国家再多也不变慢。手机版打成分包，路径写在 artPacks。
const artPacks=window.artPacks||null,stocked=new Set();
let artFailure=null,preparing=Promise.resolve();
const bundle=id=>id==="shared"?assetKeys.map(k=>["assets/buildings/"+k+".png",k]):
 factionKeys.map(k=>[(k==="catapult"?"assets/dynasties/":"assets/kingdoms/")+id+"-"+k+".png",id+"-"+k]);
const rivals=()=>[selectedFaction,chapter<0?foeFor(selectedFaction):usualFoe(selectedFaction)];
const artFor=nations=>stocked.has("shared")&&!!landscape&&nations.every(n=>stocked.has(n));
function loadPicture(url,key){
 return new Promise((resolve,reject)=>{
   const im=new Image();
   im.decoding="async";
   im.onload=()=>{imgs[key]=im;resolve()};
   im.onerror=()=>reject(Error("图片不可用 "+key));
   im.src=url;
 });
}
function progress(n){
 $("loadPct").textContent=n+"%";
 $("artProgress").textContent="整备战场 · "+n+"%";
}
async function unpackArt(url,originals,report){
 const controller=new AbortController();
 let timer;
 function watchdog(){clearTimeout(timer);timer=setTimeout(()=>controller.abort(),20000)}
 try{
   watchdog();
   const res=await fetch(url,{signal:controller.signal,cache:artFailure?"reload":"default"});
   if(!res.ok)throw Error("资源包下载失败");
   const total=Number(res.headers.get("Content-Length"));
   let bytes;
   if(res.body&&total>0&&total<10000000&&!res.headers.get("Content-Encoding")){
     bytes=new Uint8Array(total);
     const reader=res.body.getReader();let pos=0;
     while(true){
       const {value,done}=await reader.read();if(done)break;
       bytes.set(value,pos);pos+=value.length;watchdog();report(.85*pos/total);
     }
     if(pos!==total)throw Error("资源包不完整");
   }else bytes=new Uint8Array(await res.arrayBuffer());
   clearTimeout(timer);
   const end=bytes.indexOf(10);
   if(end<1||end>8192)throw Error("资源包头部无效");
   const sizes=JSON.parse(new TextDecoder().decode(bytes.subarray(0,end)));
   const keys=Object.keys(sizes);
   if(keys.length!==originals.length||!originals.every(([,key])=>Number.isInteger(sizes[key])&&sizes[key]>0))throw Error("资源版本不匹配");
   let pos=end+1;
   const urls=keys.map(key=>{
     const chunk=bytes.subarray(pos,pos+sizes[key]);
     pos+=sizes[key];
     return [URL.createObjectURL(new Blob([chunk],{type:"image/webp"})),key];
   });
   try{
     if(pos!==bytes.length)throw Error("资源包长度无效");
     const pending={};
     for(let i=0;i<urls.length;i+=6){
       await Promise.all(urls.slice(i,i+6).map(async ([url,key])=>{
          const im=new Image();im.decoding="async";im.src=url;await im.decode();pending[key]=im;
       }));
       report(.85+.15*Math.min(i+6,urls.length)/urls.length);
     }
     Object.assign(imgs,pending);
   }catch(err){for(const [url] of urls)URL.revokeObjectURL(url);throw err}
 }finally{clearTimeout(timer)}
}
async function stock(nations){
 const wanted=["shared",...nations].filter((n,i,a)=>!stocked.has(n)&&a.indexOf(n)===i);
 if(!wanted.length&&landscape)return;
 progress(0);$("retryArt").hidden=true;$("artProgress").hidden=false;
 try{
   for(const [i,id] of wanted.entries()){
     const list=bundle(id),report=k=>progress(Math.floor(99*(i+k)/wanted.length));
     if(artPacks)await unpackArt(artPacks[id],list,report);
     else{let done=0;await Promise.all(list.map(async ([url,key])=>{await loadPicture(url,key);report(++done/list.length)}))}
     stocked.add(id);
   }
   // Let the menu paint before the one-time terrain rasterization.
   await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
   landscape??=paintValley(terrain,WORLD_W,WORLD_H);
   artFailure=null;progress(100);$("artProgress").hidden=true;
 }catch(error){
   artFailure=error;
   $("artProgress").textContent="战场资源加载失败";
   $("loadPct").textContent="网络中断，请重试";
   $("retryArt").hidden=false;
   console.warn(error.message);
 }
}
// 逐批排队，不会重复下载。
function prepareArt(nations=rivals()){return preparing=preparing.then(()=>stock(nations))}
// 开新局时丢掉用不到的国家图，省手机内存。
function trimArt(keep){
 for(const n of [...stocked])if(n!=="shared"&&!keep.includes(n)){
   stocked.delete(n);
   for(const [,key] of bundle(n)){if(imgs[key]?.src.startsWith("blob:"))URL.revokeObjectURL(imgs[key].src);delete imgs[key]}
 }
}
let queuedStart=null;
function whenReady(action,nations=rivals()){
 if(artFor(nations)){action();return}
 queuedStart=[action,nations];
 $("loading").style.display="flex";
 prepareArt(nations).then(()=>{
   if(!artFor(nations)||!queuedStart)return;
   $("loading").style.display="none";
   const [resume]=queuedStart;queuedStart=null;resume();
 });
}
$("retryArt").onclick=()=>queuedStart?whenReady(...queuedStart):prepareArt();
$("cancelLoad").onclick=()=>{if(duo?.recovering){dropSeat();duo=null}queuedStart=null;$("loading").style.display="none"};
// ==================== 工具 ====================
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const tileCX = gx => (gx + 0.5) * TW;
const tileBY = gy => (gy + 0.85) * TH;
const screenToWorld = (sx, sy) => ({ x: (sx - cam.x) / cam.zoom, y: (sy - cam.y) / cam.zoom });

// 本地合成短音效，共享音量、噪声采样和动态压缩。
let mix,noiseSample,volume=.7,musicVolume=.45,quality="auto",fieldWidth=0;
const soundTimers=new Map();
function preferences(save=false){
  try{
    if(save)localStorage.setItem("valley-options",JSON.stringify({volume,musicVolume,soundOn,quality}));
    else{
      const v=JSON.parse(localStorage.getItem("valley-options")||"{}");
      if(typeof v.musicVolume==="number")musicVolume=clamp(v.musicVolume,0,1);
      if(typeof v.volume==="number")volume=clamp(v.volume,0,1);
      if(typeof v.soundOn==="boolean")soundOn=v.soundOn;
      if(["auto","low","high"].includes(v.quality))quality=v.quality;
    }
  }catch{}
  $("musicVolume").value=Math.round(musicVolume*100);
  $("volume").value=Math.round(volume*100);$("quality").value=quality;
  $("btnSound").textContent=soundOn?"声音开":"声音关";
  $("btnSound").setAttribute("aria-pressed",String(soundOn));
  if(mix)mix.gain.setTargetAtTime(soundOn?volume:0,audioCtx.currentTime,.018);
}
// One shared pair of loops. Only revealed actors from the local render list feed the mix.
const score={tracks:[],pending:[],retry:[],owner:null,last:-1,weight:0,timer:0};
function startScore(){
  if(!mix||!soundOn||!volume)return;
  if(!score.timer)score.timer=setInterval(updateScore,125);
  ["valley","melee"].forEach((name,i)=>{
    if(score.tracks[i]||score.pending[i]||performance.now()<score.retry[i]||(!i&&!musicVolume))return;
    score.pending[i]=true;
    fetch(window.scoreFiles?.[name]||"assets/audio/"+name+".mp3").then(r=>{
      if(!r.ok)throw Error("audio "+r.status);
      return r.arrayBuffer();
    }).then(data=>audioCtx.decodeAudioData(data)).then(buffer=>{
      const src=audioCtx.createBufferSource(),gain=audioCtx.createGain();
      src.buffer=buffer;src.loop=true;gain.gain.value=0;src.connect(gain);
      let pan;
      if(i&&audioCtx.createStereoPanner){
        pan=audioCtx.createStereoPanner();gain.connect(pan);pan.connect(mix);
      }else gain.connect(mix);
      src.start();score.tracks[i]={src,gain,pan};updateScore();
    }).catch(()=>{score.retry[i]=performance.now()+10000})
      .finally(()=>{score.pending[i]=false});
  });
}
function updateScore(){
  if(!mix)return;
  const now=audioCtx.currentTime;
  const audible=soundOn&&volume&&!document.hidden&&!paused&&!duo?.remotePaused&&!duo?.recovering;
  if(score.owner!==game||!started||gameOver||document.hidden)score.owner=null;
  const weight=audible&&started&&game&&!gameOver&&game===score.owner&&now-score.last<.5 ? score.weight : 0;
  const [bg,crowd]=score.tracks;
  if(bg)bg.gain.gain.setTargetAtTime(audible ? musicVolume*(.74-.44*weight) : 0,now,audible ? .32 : .035);
  if(crowd)crowd.gain.gain.setTargetAtTime(.6*weight,now,audible ? .19 : .035);
}
function noteMelee(weight,pan){
  score.owner=game;score.last=audioCtx.currentTime;score.weight=weight;
  const track=score.tracks[1];
  if(track?.pan)track.pan.pan.setTargetAtTime(pan,score.last,.14);
  return !!track;
}
document.addEventListener("visibilitychange",updateScore);
document.addEventListener("click",()=>{if(!mix||audioCtx.state!=="running"||!score.tracks[0]||!score.tracks[1])unlockAudio()},{capture:true});
function unlockAudio(){
  if(!soundOn)return;
  try{
    if(!audioCtx){
      audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      mix=audioCtx.createGain();mix.gain.value=volume;
      const compressor=audioCtx.createDynamicsCompressor();
      mix.connect(compressor);compressor.connect(audioCtx.destination);
      noiseSample=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate);
      const data=noiseSample.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    if(audioCtx.state!=="running")audioCtx.resume().catch(()=>{});
    startScore();
  }catch{}
}
function burst(start,end,duration,gain,kind="sine",pan=0,delay=0){
  if(!mix||!soundOn||volume===0)return;
  const ac=audioCtx,t=ac.currentTime+delay,g=ac.createGain();
  let node,control;
  if(kind==="noise"){
    node=ac.createBufferSource();node.buffer=noiseSample;
    const filter=ac.createBiquadFilter();filter.type="bandpass";filter.Q.value=.8;
    control=filter.frequency;node.connect(filter);filter.connect(g);
  }else{
    node=ac.createOscillator();node.type=kind;control=node.frequency;node.connect(g);
  }
  control.setValueAtTime(start,t);control.exponentialRampToValueAtTime(end,t+duration);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.006);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  if(pan&&ac.createStereoPanner){
    const side=ac.createStereoPanner();side.pan.value=pan;g.connect(side);side.connect(mix);
  }else g.connect(mix);
  node.start(t);node.stop(t+duration+.01);
}
function beep(freq,dur,vol,type){burst(freq,freq*.91,dur,vol,type||"sine")}
const sounds={
 volley:[.35,[610,110,.42,.13,"noise"],[1480,520,.21,.08,"noise",.12]],
 charge:[.65,[92,43,.42,.12,"sine"],[180,56,.34,.11,"noise",.05],[340,100,.3,.065,"noise",.19]],
 rally:[3.8,[135,72,.42,.095,"sine"],[196,98,.49,.077,"sine",.24],[261,131,.55,.061,"sine",.51]],
 bow:[.11,[3100,680,.21,.095,"noise"],[710,220,.08,.038,"triangle"]],
 clash:[.14,[3600,940,.14,.14,"noise"],[1720,1480,.19,.044],[830,680,.1,.035]],
 hoof:[.18,[124,58,.11,.1],[710,180,.09,.11,"noise"],[145,68,.1,.08,"sine",.085]],
 gun:[.07,[2400,150,.16,.16,"noise"],[190,55,.17,.13,"triangle"]],
 stone:[.29,[116,33,.52,.26],[980,92,.56,.27,"noise"]],
 collapse:[.55,[169,36,.84,.26],[1300,80,.91,.31,"noise"],[580,100,.56,.18,"noise",.18]],
 hammer:[.34,[1140,340,.11,.1,"noise"],[490,235,.09,.055,"triangle"]],
 alarm:[1.2,[255,355,.34,.105,"triangle"],[255,355,.34,.11,"triangle",.28]],
 select:[.09,[460,325,.075,.045,"triangle"]]
};
function cue(key,o){
  if(!mix||!soundOn||paused||!volume)return;
  const t=audioCtx.currentTime;
  if(t<(soundTimers.get(key)||0))return;
  let pan=0;
  if(o){
    const x=cam.x+o.x*cam.zoom,y=cam.y+o.y*cam.zoom;
    if(x<0||x>fieldWidth||y<0||y>H||!seen(o))return;
    pan=clamp(x/Math.max(1,fieldWidth)*1.6-.8,-.8,.8);
  }
  const [gap,...layers]=sounds[key]||sounds.clash;
  // A crowded melee needs space between the closest impacts. Stagger the
  // metal, string and hoof transients without touching combat timing.
  const varied=key==="clash"||key==="bow"||key==="hoof";
  const crowd=varied&&(armyEars.get(game)?.busyUntil||0)>game.time;
  const noise=varied?rnd(t*17+(o?.id||0)):0;
  const pitch=varied ? .82+.31*noise : 1;
  const level=varied?(.7+.3*rnd(t+12))*(crowd ? .58 : 1):1;
  soundTimers.set(key,t+gap*(crowd?1.23+noise:1+.34*noise));
  for(const [a,b,d,v,k,delay] of layers)burst(a*pitch,b*pitch,d,v*level,k,pan,delay);
}
// Local soundscape. Only the units already revealed and drawn on this device count.
const armyEars=new WeakMap();
let armyCry;
function armyCall(){
  // A small, reusable crowd sample. Offset breaths and noisy pulses pass through two
  // vocal resonances. No speech, scheduled beat, external audio or gameplay RNG.
  if(armyCry)return armyCry;
  const hz=16000,clip=audioCtx.createBuffer(1,hz*.78,hz),out=clip.getChannelData(0);
  for(let j=0;j<8;j++){
    const start=Math.floor(hz*.17*rnd(j+832)),length=Math.floor(hz*(.33+.26*rnd(j+833)));
    const pitch=137+76*rnd(j+43),scale=.86+.23*rnd(j+108);
    const a=1.938*Math.cos(6.283*727*scale/hz),b=1.89*Math.cos(6.283*1230*scale/hz);
    let phase=0,seed=913+j,f=0,g=0,h=0,k=0;
    for(let i=0;i<length;i++){
      const t=i/length;
      seed=Math.imul(seed,1664525)+1013904223|0;
      const air=seed/2147483648;
      phase+=pitch*(1.11-.32*t+.11*air)/hz;
      const pulse=(phase>=1?1:0)+air*(.09+.12*t);
      if(phase>=1)phase--;
      const lo=pulse+a*f-.939*g,hi=pulse+b*h-.893*k;
      g=f;f=lo;k=h;h=hi;
      out[start+i]+=(lo-g+.58*(hi-k))*.042*Math.min(t*8,1,(1-t)*2.2);
    }
  }
  return armyCry=clip;
}
function armyWash(call,pan,level,water=false,delay=0){
  const ac=audioCtx,t=ac.currentTime+delay,src=ac.createBufferSource(),g=ac.createGain();
  const rate=.91+.21*rnd(game.time+14+delay*13);
  src.playbackRate.value=rate;
  src.buffer=call?armyCall():noiseSample;
  if(call)src.connect(g);
  else{
    const filter=ac.createBiquadFilter();filter.type="bandpass";filter.Q.value=.72;
    filter.frequency.setValueAtTime(water?1780:630,t);
    filter.frequency.exponentialRampToValueAtTime(water?900:280,t+.78);
    src.connect(filter);filter.connect(g);
  }
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(level,t+(call ? .06 : .32));
  g.gain.linearRampToValueAtTime(0,t+src.buffer.duration/rate);
  if(ac.createStereoPanner){
    const side=ac.createStereoPanner();side.pan.value=pan;g.connect(side);side.connect(mix);
  }else g.connect(mix);
  src.start(t);
}
function updateArmySound(actors){
  if(!mix||!noiseSample||!soundOn||!volume||paused||gameOver||document.hidden||
     audioCtx.state!=="running"||duo?.remotePaused||duo?.recovering)return;
  const t=game.time,low=quality==="low";
  let s=armyEars.get(game);
  if(!s){s={scan:0,step:0,call:0,breeze:t+2};armyEars.set(game,s)}
  if(t<s.scan)return;
  s.scan=t+(low ? .18 : .1);
  let clash=0,boots=0,cx=0,bx=0;
  for(const u of actors){
    if(!UT[u.k]||u.k==="worker"||u.hp<=0||u.deadAt!=null)continue;
    const x=cam.x+u.x*cam.zoom,y=cam.y+u.y*cam.zoom;
    if(x<0||x>fieldWidth||y<0||y>H)continue;
    if((u.action==="attack"&&u.actionEnd>t&&t-u.actionStart<.65)||u.hitUntil>t){
      clash++;cx+=x;
    }else if(u.walkUntil>t&&!mounted(u.k)&&u.k!=="siege"){
      boots++;bx+=x;
    }
  }
  if(clash||boots>=4)s.breeze=t+2;
  // One shared cadence per visible fight, independent of total army size.
  if(clash>=5){
    s.busyUntil=t+.65;
    const intensity=clamp((clash-5)/23,0,1),near=clamp(cam.zoom,.42,1);
    const pan=cx/clash/fieldWidth*1.3-.65;
    const recorded=noteMelee((.32+.68*intensity)*near,pan);
    if(!recorded&&t>=s.call){
      s.call=t+(1.85+1.25*rnd(t+36))*(1-.65*intensity);
      armyWash(true,pan,near*(.39+.23*intensity));
      if(!low&&clash>=14)armyWash(true,clamp(pan+.34*rnd(t+27)-.17,-1,1),near*.24,false,.19);
    }
    if(t>=(s.shield||0)){
      s.shield=t+(low ? .68 : .43)+.22*rnd(t+74)-.19*intensity;
      const side=clamp(pan+.5*rnd(t+88)-.25,-1,1);
      burst(154+35*rnd(t),62,.31,.11*near,"sine",side);
      burst(680,127,.22,.105*near,"noise",side);
      if(!low&&clash>=12)burst(2300+910*rnd(t+4),1220,.16,.046*near,"triangle",side,.087);
    }
  }else if(boots>=4&&clash<3&&t>=s.step){
    const pan=bx/boots/fieldWidth*1.3-.65;
    s.step=t+.34+.06*rnd(t);
    burst(325,105,.22,.12,"noise",pan);
    if(!low)burst(1050,370,.19,.064,"noise",pan,.025+.04*rnd(t+1));
  }else if(!low&&t>=s.breeze){
    const p=screenToWorld(fieldWidth/2,H/2),water=riverGap(p.x,p.y)*cam.zoom<fieldWidth*.4;
    s.breeze=t+(water?3:5)+rnd(t+83)*3;
    const pan=water ? clamp((terrain.river(p.y)-p.x)*cam.zoom/fieldWidth,-.4,.4) : rnd(t)-.5;
    armyWash(false,pan,water ? .055 : .07,water);
  }
}

function toast(msg,bridge=null) {
  if(game)game.noticeBridge=bridge;
  const el = $("toast"); el.textContent = msg; el.style.display = "block";
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.style.display = "none", 2400);
}
function fmtCost(c) {
  const a = [];
  if (c.gold) a.push(`<span>${c.gold}</span>金`);
  if (c.food) a.push(`<span>${c.food}</span>粮`);
  return a.join(" · ") || "免费";
}
function getGold(side) { return side === "player" ? game.player : game.enemyGold; }
function getFood(side) { return side === "player" ? game.playerFood : game.enemyFood; }
function addRes(side, gold, food) {
  if (side === "player") { game.player += gold; game.playerFood += food; }
  else { game.enemyGold += gold; game.enemyFood += food; }
}
function canAfford(side, cost) {
  return getGold(side) >= (cost.gold || 0) && getFood(side) >= (cost.food || 0);
}
function pay(side, cost) {
  addRes(side, -(cost.gold || 0), -(cost.food || 0));
}
function bonusOf(side, key) {
  return nationOf(side).bonus[key] || 1;
}
function nameOfUnit(side, key) {
  return nationOf(side).unitNames[key];
}
const factionOf=side=>side==="player"?game.faction:game.enemy;
const nationOf=side=>FACTIONS[factionOf(side)];
const armyFor=side=>nationOf(side).troops;
const mounted=k=>!!UT[k]?.horse;
// 效果作用于哪些兵：下面这些类别，或兵种代号，也可以混着列成数组。fort 是城防建筑。
const kinds={all:u=>!!UT[u.k],foot,horse:u=>mounted(u.k),ranged:u=>!!UT[u.k]?.ranged,siege:u=>u.k==="siege",
 bow:u=>!!UT[u.k]?.bow,bolt:u=>!!UT[u.k]?.flat&&!UT[u.k].gun,gun:u=>!!UT[u.k]?.gun,fort:u=>!!BT[u.k]&&spec(u.k,u.side).cat==="def"};
const fits=(u,who="all")=>Array.isArray(who)?who.some(w=>fits(u,w)):kinds[who]?kinds[who](u):who===u.k;
// 数值写成三个数时，按一、二、三级取。
const byTier=(v,u)=>Array.isArray(v)?v[u.tier-1]:v;
// 本国特长，写作 {who,x}。
const gift=(u,key)=>{const g=nationOf(u.side).bonus[key];return g&&fits(u,g.who)?g.x:1};
// 训练花费，有的国家某类兵更便宜。
function costOf(side,k){
 const c=UT[k].cost,p=perk(side,"cheap");
 const cost=p&&fits({k,side},p.who)?{gold:Math.round((c.gold||0)*(p.gold||1)),food:Math.round((c.food||0)*(p.food||1))}:c;
 if(k!=="worker"&&hellBonus(side))return {gold:Math.round(cost.gold*.78),food:Math.round((cost.food||0)*.78)};
 return cost;
}
// 命中后的迟滞时间。
const hobble=(u,t)=>{const h=UT[u.k].hobble;return h&&fits(t,h.who)?h.time:0};
const eyesOf=k=>UT[k].sight||Math.max(242,UT[k].range+74);
// 身边辅助兵的加成。同一种辅助兵不叠加。
const aided=(u,key)=>(u.helpers||[]).reduce((x,b)=>{const a=UT[b.k].aura;return a[key]&&fits(u,a.who)?x*byTier(a[key],b):x},1);
const tactics=window.MarchFormation,morale=window.BattleMorale;
const rankPower=u=>u.k==="worker"?1:1<<(u.tier-1);
const armorOf=u=>(UT[u.k]?.armor||0)*[0,1,1.5,3][u.tier];
const reserved=side=>sideBuildings(side).reduce((n,b)=>n+b.queue.reduce((m,k)=>m+UT[k].pop,0),popUsed(side));
function earn(u,n){
 if(!u||u.hp<=0||u.tier>=3||u.k==="siege")return;
 u.xp+=n*(perk(u.side,"veteran")||1);
 if(u.xp>=(u.tier===1?100:300)){
  u.tier++;const hp=Math.round(u.baseHp*(u.k==="worker"?(u.tier===2?1.2:1.5):rankPower(u)));
  u.hp+=hp-u.maxHp;u.maxHp=hp;
  game.effects.push({kind:"ring",x:u.x,y:u.y,r:5,max:32,t:0,dur:.55,color:"#ffd05a"});
 }
}
function animateUnit(u,name,duration){
 u.action=name;u.actionStart=game.time;u.actionEnd=game.time+duration;
}
function support(u){
 if(u.k!=="medic"){
  if(u.cd<=0){const [name,time]=UT[u.k].act;animateUnit(u,name,time);u.cd=time>1?time+1:1}
  return
 }
 if(u.cd>0)return;
 let best;
 for(const ally of sectorsNear(u)){
  if(ally.side!==u.side||ally.hp<=0||ally.hp>=ally.maxHp||ally.k==="siege"||ally===u||dist(ally,u)>UT.medic.range)continue;
  if(!best||tactics.triage(ally,ally.maxHp)<tactics.triage(best,best.maxHp))best=ally;
 }
 if(best){
  const amount=tactics.heal(u,best,best.maxHp);best.hp+=amount;
  if(u.side==="player")row(u.k).healed+=amount;else if(duel())rivalRow(u.k).healed+=amount;
  earn(u,amount*.5);u.cd=UT.medic.atkCd;u.face=best.x<u.x?-1:1;animateUnit(u,"dress",1.25);
  healingPulse(u,best,amount);
 }
}
// 战法只根据实际移动、队友距离和地形生效，不替换玩家下达的命令。
const timber=b=>!!spec(b.k,b.side).timber;
const shield=u=>!!UT[u.k]?.shield;
const ambusher=u=>foot(u)||!!UT[u.k]?.ambush;
// 同侧、相邻分区内的友军。
function sectorsNear(u){
 const sx=Math.floor(u.x/sectorSize),sy=Math.floor(u.y/sectorSize),list=[];
 for(let y=Math.max(0,sy-1);y<=Math.min(sy+1,sectorRows-1);y++)for(let x=Math.max(0,sx-1);x<=Math.min(sx+1,sectorCols-1);x++)
  list.push(...sectors[u.side][y*sectorCols+x]);
 return list;
}
function formations(){
 if(game.time<(game.formAt||0))return;
 game.formAt=game.time+.2;
 for(const u of game.units){
  if(!ambusher(u)||u.hp<=0)continue;
  const nation=nationOf(u.side),still=!(u.walkUntil>game.time)&&!u.tactic&&["idle","hold"].includes(u.task);
  const forest=nation.woods&&still&&terrain.type(u.x,u.y)==="forest"&&!(u.revealUntil>game.time);
  if(!forest)u.lurkAt=null;
  else if(u.lurkAt==null)u.lurkAt=game.time;
  u.ambush=forest&&game.time-u.lurkAt>=1.5;
  if(u.ambush)u.ambushUntil=game.time+2;
  u.line=0;
  if(nation.formation&&foot(u)){
    const sx=Math.floor(u.x/sectorSize),sy=Math.floor(u.y/sectorSize);
    outer:for(let y=Math.max(0,sy-1);y<=Math.min(sy+1,sectorRows-1);y++)
      for(let x=Math.max(0,sx-1);x<=Math.min(sx+1,sectorCols-1);x++)
        for(const v of sectors[u.side][y*sectorCols+x])if(v!==u&&foot(v)&&dist(u,v)<74){u.line=nation.formation;break outer}
  }
  u.braced=!u.routing&&!!UT[u.k].brace&&still;
  u.steady=still&&UT[u.k].steady||0;
  const swarm=UT[u.k].swarm;
  if(swarm)u.swarm=1+swarm[1]*Math.min(swarm[2],sectorsNear(u).reduce((n,v)=>n+(v!==u&&v.k===u.k&&dist(u,v)<swarm[0]),0));
 }
}
function clash(u,t,hit){
 if(BT[t.k])return hit;
 if(u.ambush||u.ambushUntil>game.time){
  hit*=1.6;u.flash="伏击";u.flashEnd=game.time+.75;
 }
 const d=UT[u.k],blow=d.strike;
 if(blow&&!(u.strikeAt>game.time)){
  u.strikeAt=game.time+blow.every;hit*=blow.x;animateUnit(u,...blow.clip);u.flash=blow.text;u.flashEnd=game.time+.75;
 }
 if(d.antiArmor&&UT[t.k].heavy)hit*=d.antiArmor;
 if(d.charge&&UT[t.k].ranged)hit*=1.25;
 const impact=d.charge&&Cavalry.strike(u,t,UT,game.time,(radius,visit)=>{
   for(const v of sectorsNear(t))if(v.side!==u.side)visit(v);
 },v=>v.braced);
 if(impact){
  const stopped=!!impact.shield,direction=Math.atan2(t.y-u.y,t.x-u.x);
  leaveTrace("tracks",u.x-23*Math.cos(direction),u.y-23*Math.sin(direction),direction);
  if(game.effects.length<190)game.effects.push({kind:"rush",x:t.x,y:t.y,t:0,dur:.5,angle:direction,stopped});
  if(stopped){
   hit*=.6;u.slowT=1.3;
   const v=impact.shield;
   if(impact.braced){damage(u,34*rankPower(v),v.side,v);v.flash="拒骑";v.flashEnd=game.time+.75}
  }else{
   hit*=d.charge*(u.tier===3?1.2:1);
   u.flash=d.breakthrough?"破阵":"冲锋";u.flashEnd=game.time+.7;
  }
 }
 return hit;
}
function fireTick(o){
 if(o.burnUntil>=game.time&&game.time>=o.burnTick){
   o.burnTick++;
   damage(o,BT[o.k]?9:5,o.burnSide,o.burnSource);
 }
}
function fight(u,target,mult){
 const d=UT[u.k];
 u.face=target.x<u.x?-1:1;
 if(u.cd>0||u.deployAt>game.time||tactics.volley(u,factionOf(u.side),game.time))return;
 u.cd=d.atkCd/(1+.07*(u.tier-1));animateUnit(u,"attack",Math.min(u.cd,1.5));
 const building=!!BT[target.k];
 let hit=d.dmg*mult*(building&&!d.siege ? .48 : 1);
 if(d.vsHorse&&mounted(target.k))hit*=d.vsHorse*(u.tier===3?1.25:1);
 if(d.burns&&building)hit*=timber(target)?3:1.6;
 hit=clash(u,target,hit);
 if(ambusher(u)){u.ambush=false;u.ambushUntil=0;u.lurkAt=null;u.revealUntil=game.time+4}
 if(u.hp<=0)return;
 
 if(d.ranged){
  const shots=d.shots||1;
  for(let i=0;i<shots;i++)fireProjectile(u,target,hit,u.side,{siege:d.siege&&building,splash:d.splash,slow:hobble(u,target),speed:d.siege?220:d.gun?900-i*140:d.bomb?260:380-i*95,color:d.burns?"#ff7a33":u.side==="player"?"#ffe5ac":"#ff8068"});
 }else{
  damage(target,hit,u.side,u);
  const slow=hobble(u,target);if(slow)target.slowT=Math.max(target.slowT||0,slow);
  if(d.sweep)for(const v of game.units)if(v!==target&&v.side!==u.side&&dist(target,v)<d.sweep[0])damage(v,hit*d.sweep[1],u.side,u);
 }
}

// 山水画式云海，横向叠压的云头和回纹只烘焙一次。
let valleyClouds;
function makeClouds(w,h){
 const paper=document.createElement("canvas");
 paper.width=w;paper.height=h;
 const c=paper.getContext("2d",{willReadFrequently:true});
 if(!c.createLinearGradient)return new Uint8ClampedArray(w*h*4).fill(255);
 let seed=1703;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 c.fillStyle="#d0ded9";c.fillRect(0,0,w,h);
 for(let y=-15;y<h+34;y+=24+rand()*15){
  const path=new Path2D(),curls=[];
  let x=-60,base=y+rand()*18;
  path.moveTo(x,base);
  while(x<w+60){
   const r=7+rand()*32,end=y+rand()*18+10*Math.sin(x/56+y);
   const top=(base+end)*.5-r*(.32+rand()*.64);
   path.bezierCurveTo(x+r*.22,top+3,x+r*1.78,top-5,x+2*r,end);
   if(r>23&&rand()<.65)curls.push([x+r,top*.7+(base+end)*.15+6,r*.74]);
   x+=2*r;base=end;
  }
  path.lineTo(x,h+60);path.lineTo(-60,h+60);path.closePath();
  const g=c.createLinearGradient(0,y-16,0,y+26);
  g.addColorStop(0,"#fffdf1");g.addColorStop(.48,"#f6f5e9");g.addColorStop(1,"#d1ded7");
  c.fillStyle=g;c.fill(path);
  c.lineWidth=1.6;c.strokeStyle="#b6c6bd";c.stroke(path);
  c.save();c.translate(0,1.2);c.lineWidth=1.6;c.strokeStyle="#fffef4";c.stroke(path);c.restore();
  c.save();c.clip(path);
  for(const [a,b,r] of curls){
   c.save();c.translate(a,b);c.scale(r/25,r/25);
   c.beginPath();c.moveTo(-27,13);c.bezierCurveTo(-14,13,12,17,10,4);
   c.bezierCurveTo(9,-5,-6,-4,-5,4);c.bezierCurveTo(-4,10,4,8,3,4);
   c.strokeStyle="#d0dad0";c.lineWidth=1.2;c.stroke();
   c.translate(0,1.4);c.strokeStyle="#fffff6";c.stroke();c.restore();
  }
  c.restore();
 }
 return c.getImageData(0,0,w,h).data;
}
// 以 16 世界像素为一格记录视野，已见过的建筑保留侦察时的快照。
function newVision(side="player"){
 const step=networkBattle&&WORLD_W>4000?32:16,w=Math.ceil(WORLD_W/step),h=Math.ceil(WORLD_H/step);
 // The other commander's visibility is used for simulation, never drawn here.
 const layer=side==="player"?document.createElement("canvas"):null,scale=6;
 const mask=new Uint8Array(w*h);
 let pen,data,clouds;
 if(layer){
   layer.width=w*scale;layer.height=h*scale;
   pen=layer.getContext("2d",{willReadFrequently:true});data=pen.createImageData(layer.width,layer.height);
   clouds=valleyClouds??=makeClouds(layer.width,layer.height);
 }
 const last=new Uint8Array(mask.length).fill(255),dirty=new Uint8Array(mask.length);
 let next=-1,known=new Map();
 const visible=p=>mask[Math.floor(p.y/step)*w+Math.floor(p.x/step)]===2;
 function refresh(){
  if(game.time<next)return;
  next=game.time+.16;
  for(let i=0;i<mask.length;i++)if(mask[i])mask[i]=1;
  function reveal(o,r){
   if(!networkBattle&&UT[o.k]&&terrain.type(o.x,o.y)==="forest")r*=.75;
   const cx=o.x/step,cy=o.y/step,R=r/step;
   const scout=!networkBattle&&o.k==="scout"&&o.hp>0&&!guest();
   let count=0;
   for(let y=Math.max(0,Math.floor(cy-R));y<=Math.min(h-1,cy+R);y++){
    const a=Math.sqrt(Math.max(0,R*R-(y-cy)**2));
    const start=y*w+Math.max(0,Math.floor(cx-a)),end=y*w+Math.min(w,Math.floor(cx+a)+1);
    if(scout)for(let i=start;i<end;i++)if(!mask[i])count++;
    mask.fill(2,start,end);
   }
   if(scout){(side==="player"?row(o.k):rivalRow(o.k)).explored+=count;earn(o,count/15)}
  }
  if(networkBattle){
   for(const u of [...game.units,...game.buildings])if(u.side==="player"||u.allied)reveal(u,u.k==="scout"||u.k==="beacon"?585:Math.max(380,UT[u.k]?.sight||0,(UT[u.k]?.range||0)+80));
  }else for(const b of game.buildings)if(b.side===side&&b.built)reveal(b,sightOf(b));
  for(const u of game.units)if(u.side===side&&u.hp>0)reveal(u,u.k==="scout"?475:Math.max(242,UT[u.k].range+74));
  for(const p of game.fields)if(p.owner===side&&fieldSight(p))reveal(p,fieldSight(p));
  for(const b of game.buildings)if(b.node&&visible(b))(b.discovered??={})[side]=true;
  if(side==="enemy")return;
  for(const [key,o] of known)if(visible(o))known.delete(key);
  for(const b of game.buildings)if(b.side!=="player"&&visible(b)&&b.hp>0)known.set(b.id,{...b,queue:[]});
  // 仅更新视野变化附近的云边。羽化只在未探索一侧，避免遮挡可见部队。
  let changed=false;
  for(let i=0;i<mask.length;i++){
   if(last[i]===mask[i])continue;
    const previous=last[i];
    changed=true;last[i]=mask[i];dirty[i]=1;
    // Only previously unexplored terrain changes the surrounding feather.
    if(previous!==0)continue;
   const x=i%w,y=Math.floor(i/w);
   for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
    const a=x+dx,b=y+dy;
    if(a<0||a>=w||b<0||b>=h)continue;
    if(!mask[b*w+a])dirty[b*w+a]=1;
   }
  }
  if(!changed)return;
  const nearby=[];
  let left=w,right=0,top=h,bottom=0;
  for(let i=0;i<dirty.length;i++){
    if(!dirty[i])continue;
    dirty[i]=0;
    const state=mask[i],a=i%w,b=Math.floor(i/w);
    left=Math.min(left,a);right=Math.max(right,a);
    top=Math.min(top,b);bottom=Math.max(bottom,b);
    // 用周围已探明格的中心计算软边，消去方格台阶。
    nearby.length=0;
    if(!state)for(let y=Math.max(0,b-3);y<=Math.min(h-1,b+3);y++)
      for(let x=Math.max(0,a-3);x<=Math.min(w-1,a+3);x++)
        if(mask[y*w+x])nearby.push((x-a)*scale+2.5,(y-b)*scale+2.5);
    for(let sy=0;sy<scale;sy++)for(let sx=0;sx<scale;sx++){
     const j=((b*scale+sy)*layer.width+a*scale+sx)*4,p=data.data;
     if(state===2){p[j+3]=0;continue}
     if(state===1){p[j]=14;p[j+1]=26;p[j+2]=27;p[j+3]=146;continue}
     let d=324;
     for(let k=0;k<nearby.length;k+=2)d=Math.min(d,(nearby[k]-sx)**2+(nearby[k+1]-sy)**2);
     const t=Math.min(1,(Math.sqrt(d)-2.5)/(6+(255-clouds[j])*.17));
     p[j]=clouds[j];p[j+1]=clouds[j+1];p[j+2]=clouds[j+2];p[j+3]=255*t*t*(3-2*t);
    }
  }
  pen.putImageData(data,0,0,left*scale,top*scale,(right-left+1)*scale,(bottom-top+1)*scale);
 }
 function save(){return {map:btoa(String.fromCharCode(...mask)),known:[...known]}}
 function restore(v){
   if(!v)return;
   const raw=atob(v.map);
   for(let i=0;i<mask.length;i++)mask[i]=raw.charCodeAt(i)?1:0;
   known=new Map(v.known);next=-1;last.fill(255);refresh();
 }
 return {refresh,visible,layer,save,restore,forget:id=>known.delete(id),buildings:()=>networkBattle?game.buildings:[...sideBuildings("player"),...known.values()]};
}
function ignite(u,p){
 if(!p.fire||(!UT[u.k]&&!timber(u))||u.hp<=0)return;
 if(!(u.burnUntil>=game.time))u.burnTick=game.time+1;
 u.burnUntil=game.time+(perk(p.attackerSide,"burn")||2)+.06;u.burnSide=p.attackerSide;u.burnSource=p.source;
}
function foot(u){return !!UT[u.k]&&!mounted(u.k)&&u.k!=="worker"&&!UT[u.k].ranged&&!UT[u.k].support}
function hiddenCamp(u){
 return ambusher(u)&&nationOf(u.side).woods&&!u.exposed&&["idle","hold"].includes(u.task)&&!u.cd&&!u.tactic&&!(u.revealUntil>game.time)&&(u.ambush||nearbySite(u,"beacon",spec("beacon",u.side).hide||0))&&!game.units.some(e=>e.side!==u.side&&e.hp>0&&dist(e,u)<115);
}
function seen(o){if(networkBattle)return true;return o.side==="player"||(!game.vision||game.vision.visible(o))&&!hiddenCamp(o)}
// Transient poses are local to this camera. No state is attached to simulation units.
function withdrawing(u){
 return u.routing||u.feintUntil>game.time||u.tactic?.kind==="撤护"||u.role==="rest"&&u.task==="move"&&u.rallyUntil>game.time||
   u.k==="worker"&&u.escape?.goal;
}
function stepPhase(u){
 const retreat=withdrawing(u),ranked=!retreat&&u.marchSpeed&&u.lane!=null;
 const offset=ranked?u.lane*.044+u.id%3*.015:u.id*.319;
 const speed=ranked?u.marchSpeed:UT[u.k].speed;
 const cycle=retreat ? .61 : ranked?clamp(46/speed,.65,.94):mounted(u.k) ? .66 : u.carry ? .89 : .78;
 return (game.time/(u.slowT>0?cycle*1.52:cycle)+offset)%1;
}
let spriteScale=1;
const poses=(u,motion)=>BattleArt.has(u.nation||factionOf(u.side),UT[u.k].art||u.k,motion);
function drawSoldier(u,x,y,s){
 const t=game.time,moving=u.walkUntil>t,phase=t+u.id*.731;
 let motion="idle",elapsed=phase;
 if(u.deadAt!=null){motion="death";elapsed=t-u.deadAt}
 else if(u.actionEnd>t&&!(moving&&UT[u.k].support)){motion=u.action;elapsed=t-u.actionStart}
 else if(u.hitUntil>t){motion="hit";elapsed=.32-(u.hitUntil-t)}
 else if(moving){
   const cycle=stepPhase(u);
   if(withdrawing(u)){motion="withdraw";elapsed=cycle*.63}
   else if(UT[u.k].charge&&u.run>64&&!(u.chargeAt>t)&&u.task!=="move"){
     const [name,time]=UT[u.k].dash||["dash",.62];
     if(poses(u,name)){motion=name;elapsed=cycle*time}else{motion="move";elapsed=cycle*.84}
   }else{motion=u.carry?"carry":"move";elapsed=cycle*(u.carry?1:.84)}
 }else if(u.working)motion=u.working;
 else if((u.braced||u.steady)&&u.task==="hold"&&poses(u,"brace"))motion="brace";
 else if(shield(u)&&poses(u,"guard")&&(u.task==="hold"||u.shieldUntil>t||u.line&&phase%6<1.2))motion="guard";
 else if(u.k==="scout"&&phase%7.2<1.8&&poses(u,"look"))motion="look";
 // Share animation samples in dense fights while keeping movement interpolated.
 if(leanEffects&&previousBodies>=110)elapsed=Math.floor(elapsed*8)/8;
 const frame=BattleArt.sprite(u.nation||factionOf(u.side),UT[u.k].art||u.k,u.tier,motion,elapsed,spriteScale,u.uniformIndex??u.teamIndex);
 const scale=s*(mounted(u.k) ? .6 : .63);
 if(frame){
  if(u.face!==-1&&u.deadAt==null){
   ctx.drawImage(frame,x-frame.leftPx*scale,y-frame.topPx*scale,frame.worldWidth*scale,frame.worldHeight*scale);
   return;
  }
  ctx.save();ctx.translate(x,y);ctx.scale((u.face||1)*scale,scale);
  if(u.deadAt!=null)ctx.globalAlpha=Math.min(1,Math.max(0,(1.2-elapsed)*3));
  ctx.drawImage(frame,-frame.leftPx,-frame.topPx,frame.worldWidth,frame.worldHeight);ctx.restore()
 }
}

// When the palace falls the outcome is already final. Plan a short run for
// nearby survivors, constrained by gates, buildings, water and cliffs.
let routView;
function planRout(palace){
 const paths=new Map();
 routView={world:game,at:game.time,paths};
 if(reduceBattleMotion?.matches)return;
 nav.sync(game.vision.buildings().filter(b=>b.id!==palace.id));
 for(const u of game.units){
   if(u.side!==palace.side||u.hp<=0||u.k==="siege"||!seen(u)||dist(u,palace)>370)continue;
   const base=Math.atan2(u.y-palace.y,u.x-palace.x)+(rnd(u.id)-.5)*.64;
   let best;
   for(const turn of [0,.55,-.55,1.1,-1.1]){
     const dx=Math.cos(base+turn),dy=Math.sin(base+turn);
     let length=0;
     for(let d=6;d<=180;d+=6){
       const x=u.x+dx*d,y=u.y+dy*d;
       if(!nav.free(u.side,x,y)||!game.vision.visible({x,y}))break;
       length=d;
     }
     if(!best||length>best.length)best={dx,dy,length};
     if(length>=132)break;
   }
   if(best.length>=24)paths.set(u.id,{...best,delay:.13+rnd(u.id+31)*.44,speed:(mounted(u.k)?112:74)*(1+rnd(u.id+13)*.24)});
 }
}
function finaleUnit(u){
 const path=routView?.world===game&&routView.paths.get(u.id);
 if(!path)return u;
 const t=game.time-routView.at-path.delay;
 if(t<=0)return u;
 const {dx,dy,length,speed}=path,d=Math.min(length,speed*t*Math.min(1,t/.2));
 return {...u,x:u.x+dx*d,y:u.y+dy*d,face:dx<0?-1:1,blend:null,actionEnd:0,hitUntil:0,working:null,
    vx:dx,vy:dy,routing:true,walkUntil:d<length?game.time+.1:0,task:"idle",line:false,braced:false,ambush:false,flashEnd:0};
}

// A standard marks a compact body of troops. Keep its anchor through a turn
// or a network snapshot. It cannot be selected and grants no buffs.
let standards;
function muster(items){
 if(standards?.world!==game)standards={world:game,next:0};
 if(game.time<standards.next)return;
 standards.next=game.time+.32;
 for(const side of networkBattle?networkBattle.room.people.map(p=>p.i):["player","enemy"]){
   const ranks=items.filter(u=>(u.teamIndex??u.side)===side&&UT[u.k]&&u.hp>0&&!u.ambush&&u.k!=="worker"&&u.k!=="siege"&&!withdrawing(u));
   const prev=standards[side];standards[side]=null;
   if(ranks.length<6||ranks.some(u=>u.k==="banner")||gameOver)continue;
   const guard=ranks.filter(u=>u.k==="guard"||u.k==="infantry"||u.k==="pike"||u.k==="ge");
   if(!guard.length)continue;
   const cx=ranks.reduce((s,u)=>s+u.x,0)/ranks.length,cy=ranks.reduce((s,u)=>s+u.y,0)/ranks.length;
   const score=u=>Math.abs(u.y-cy+92)+Math.abs(u.x-cx)*.55+
     Math.max(0,144-cam.y-u.y*cam.zoom)*2;
   const anchor=guard.find(u=>u.id===prev&&Math.abs(u.x-cx)<210&&Math.abs(u.y-cy)<170)||
     guard.reduce((a,b)=>score(a)<score(b)?a:b);
   let count=0;
   for(const u of ranks)if(dist(u,anchor)<152&&++count>=6){standards[side]=anchor.id;break}
 }
}
function drawFootfall(u,x,y,z){
 if(quality==="low"||reduceBattleMotion?.matches||u.hp<=0)return;
  if(leanEffects&&u.id%(previousBodies>180?7:3)&&!withdrawing(u))return;
 const gathering=u.working==="mine"||u.working==="reap";
 if(gathering){
   const t=(game.time+u.id*.731+.42)%1;
   if(t>.44)return;
   const f=t/.44;
   ctx.save();ctx.translate(x,y);ctx.scale(z*(u.face||1),z);ctx.globalAlpha=1-f;
   for(let i=0;i<4;i++){
     ctx.fillStyle=i%2?"#ffdc7d":u.working==="mine"?"#fff6c4":"#9d6732";
     ctx.fillRect(12+(i-1)*9*f,-4-f*(1-f)*(46+i*8),1.8,3.2)
   }
   ctx.restore();return;
 }
 if(!(u.walkUntil>game.time)||mounted(u.k)||u.k==="siege"||u.k==="worker"&&!withdrawing(u))return;
 const t=stepPhase(u)*2%1;
 if(t>.78||terrain.type(u.x,u.y)==="bridge")return;
 const dx=u.vx||0,dy=u.vy||0,rush=withdrawing(u);
 ctx.save();ctx.translate(x,y);ctx.scale(z,z);
 mist(-dx*(4+16*t),-dy*(4+16*t)-6*t,(rush?9:5)+8*t,0,(rush ? .65 : .42)*(1-t));
 if(rush||u.id%3===0){
   ctx.fillStyle="#755439";ctx.globalAlpha=.66*(1-t);
   ctx.fillRect(-dx*24*t,-dy*24*t-38*t*(1-t),2.5,1.6);
 }
 ctx.restore();
}

// Touch targets follow the last painted guest frame, even if a new snapshot
// arrived after it. Orders and combat still use the original unit objects.
const shownTroops=new Map();
let paintTime=0;
function unitBlendXY(u,now){
  const clock=visualClock();
  return clock&&u.samples&&!gameOver?sampleAt(u.samples,clock.cursor):[u.x,u.y];
}
// Keep cloth and poles behind every soldier, rank star and health bar.
function drawStandards(items){
 if(gameOver)return;
 for(const u of items){
   if(u.id!==standards[u.teamIndex??u.side]||u.hp<=0||u.ambush||withdrawing(u))continue;
   const [bx,by]=unitBlendXY(u,paintTime);
   const z=cam.zoom,x=cam.x+bx*z,y=cam.y+by*z;
   const walking=u.walkUntil>game.time,step=walking?Math.sin(2*Math.PI*stepPhase(u)):0;
   silk(u.side,x-u.face*9*z,y-(17+step*1.8)*z,39,21,67,u.x,u.y,walking?-.095*u.face+.03*step:0,u);
 }
}

function unitRadius(b) {
  return (structureArt(b)?.width ? Math.min(72, 58 * BT[b.k].scale) : 50) * 0.58;
}

// ==================== 初始化 ====================
function makeBuilding(k, gx, gy, side, built) {
  const def=spec(k,side);
  const maxHp=def.cat==="def"?Math.round(def.hp*bonusOf(side,"fort")):def.hp;
  return { id: ++game.seq, k, gx, gy, side, trap:def.trap, slowField:def.slowField,
    x: tileCX(gx), y: tileBY(gy),
    hp: built ? maxHp : Math.max(1, maxHp * 0.05), maxHp,
    built: !!built, progress: built ? 1 : 0, cd: 0,
    repeatUnit:null, retryAt:0, queue: [], queueTime: 0, triggerCd: 0 };
}
function makeUnit(k, side, x, y) {
  const def = UT[k], b = gift({k,side},"hp");
  return { id: ++game.seq, k, side, x, y,
    hp: def.hp * b, maxHp: def.hp * b,baseHp:def.hp*b,tier:1,xp:0,
    task: "idle", target: null, tx: null, ty: null,
    cd: 0, carry: 0, carryKind: null, gatherT: 0, slowT: 0, vx: 0, vy: 0, face: 1 };
}
const levels={
 easy:{name:"简单",note:"稳守发展 · 最多集结100兵，进攻较晚",target:100,workers:14,jobs:2,camps:2,margin:7,buildGap:4,trainGap:2.8,survey:65,siege:2,raid:210,wave:225,interval:100,raidGap:110,reaction:.9,scout:65},
 normal:{name:"普通",note:"争矿控桥 · 最多集结180兵，伺机反攻",target:180,workers:22,jobs:3,camps:4,margin:12,buildGap:2.5,trainGap:1.1,survey:43,siege:4,raid:105,wave:138,interval:65,raidGap:55,reaction:.5,scout:34},
 hard:{name:"困难",note:"同等资源与工时 · 双路进攻、争夺资源",target:300,workers:36,jobs:7,camps:10,margin:30,buildGap:1,trainGap:.4,survey:16,siege:7,raid:40,wave:62,interval:29,raidGap:29,reaction:.3,scout:19},
 hell:{name:"地狱",note:"电脑开局 +450 金/+180 粮 · 训练 ×2.25 · 每趟运量 ×2.65 · 战斗兵费用 78%",target:420,workers:44,jobs:8,camps:12,margin:40,buildGap:.65,trainGap:.25,survey:10,siege:10,raid:28,wave:42,interval:24,raidGap:18,reaction:.25,scout:12}
};
let selectedLevel="normal",soloRich=1;
/* 双桥河谷战役。关卡数据与普通遭遇战战绩分别保存。 */
let chapter=-1,preview=0,kit="base";
const ranks=[[0,"新卒"],[60,"伍长"],[150,"什长"],[300,"百夫长"],[520,"校尉"],[850,"都尉"],[1250,"上卿"]];
const kits=[["base","常规行装",0],["horse","斥候先行 · 额外 1 骑",60],["coin","随军钱粮 · 各加 80",150],["aid","战地救援 · 额外军医",300]];
const stars=n=>"★".repeat(n)+"☆".repeat(3-n);
const tierScore={easy:0,normal:15,hard:35,hell:55};
const storeKey=f=>"valley-campaign-1-"+f;
const ledger={};
function routeBook(f){
 if(ledger[f])return ledger[f];
 let raw=[];
 try{raw=JSON.parse(localStorage.getItem(storeKey(f)))||[]}catch{}
 return ledger[f]=FACTIONS[f].campaign.map((_,i)=>{
   const entry=raw?.[i];
   return {stars:[1,2,3].includes(entry?.stars)?entry.stars:0,
    tier:Object.hasOwn(tierScore,entry?.tier)?entry.tier:"easy",
    best:Number.isSafeInteger(entry?.best)&&entry.best>0?entry.best:0};
 });
}
function merit(){
 return Object.keys(FACTIONS).flatMap(routeBook).reduce((sum,e)=>sum+(e.stars?40+20*e.stars+tierScore[e.tier]:0),0);
}
function rankOf(score){return ranks.filter(r=>r[0]<=score).at(-1)[1]}
function plan(f,i){
 const bank=FACTIONS[f].south?"南桥":"北桥";
 return [
  ["选全军，点推进，再点小地图上的"+bank+"。驻守 8 秒占领。",bank+"正常供给累计 20 秒","90 秒内取胜","损失不超过 2 人"],
  ["军粮将尽。保护农夫，修建新的粮食或金钱设施。","增建一座产金、产粮或采集设施，农夫累计交付 420 资源","150 秒内取胜","没有农夫阵亡"],
  ["敌军将分三波进攻，保住开局军营和王宫。","守住初始军营 210 秒","军营剩余生命至少 70%","击败至少 10 个单位"],
  ["掩护攻城器械，在敌方外围撕开缺口。","摧毁初始关门、守楼、防台中的 3 座","420 秒内取胜","损失不超过 18 人"],
  ["两军主力会战。控制渡口，向敌方腹地推进。","摧毁敌方王宫","同时获得双桥补给累计 15 秒","己方王宫剩余生命至少 80%"]
 ][i];
}
function storyView(){
 const f=selectedFaction,book=routeBook(f),score=merit(),next=ranks.find(r=>r[0]>score);
 $("storyTitle").textContent=FACTIONS[f].name+" · 双桥河谷　"+book.reduce((n,b)=>n+b.stars,0)+"/15 ★";
 $("rankDetail").textContent=rankOf(score)+" · "+score+" 战功"+(next?"　距"+next[1]+"还差 "+(next[0]-score):"　最高军衔");
 $("chapters").innerHTML=book.map((e,i)=>`<button data-stage="${i}" aria-pressed="${i===preview}" ${i&&!book[i-1].stars?"disabled":""}>${i+1}　${FACTIONS[f].campaign[i]}<small>${i&&!book[i-1].stars?"未解锁":stars(e.stars)}</small></button>`).join("");
 const [story,goal,a,b]=plan(f,preview),entry=book[preview];
 $("brief").innerHTML=`<small>${levels[selectedLevel].name} · 第 ${preview+1} 关 · 对阵${FACTIONS[usualFoe(f)].name}</small><h3>${FACTIONS[f].campaign[preview]}</h3><p>${story}</p><strong>★ ${goal}</strong><div>☆ ${a}<br>☆ ${b}</div><small>${entry.stars?"最高通关难度 "+levels[entry.tier].name+" · 最快 "+clockText(entry.best):"首胜 60 战功 · 额外每星 20 战功"}</small>`;
 $("supplyChoice").innerHTML=kits.map(([id,label,need])=>`<option value="${id}" ${need>score?"disabled":""}>${label}${need>score?"（"+need+" 战功）":""}</option>`).join("");
 $("supplyChoice").value=kit;
 $("launch").textContent=entry.stars?"重战本关":"出征";
}
function openStory(i){
 const first=routeBook(selectedFaction).findIndex(b=>!b.stars);
 preview=i??(first<0?4:first);
 storyView();if(!$("campaign").open)$("campaign").showModal();
}
function setupStory(){
 if(chapter<0)return;
 const home=sideBuildings("player").find(b=>b.k==="barracks");
 game.mission={id:chapter,home,held:0,waves:0,initial:game.seq,reason:""};
 if(kit==="coin")addRes("player",80,80);
 const party=chapter===0?["scout","infantry","archer"]:[];
 if(kit==="horse")party.push("scout");
 if(kit==="aid")party.push("medic");
 party.forEach((k,i)=>{
   const u=makeUnit(k,"player",home.x-55+i*40,home.y+58);
   game.units.push(u);row(k).count++;
 });
}
function breached(){return 4-game.buildings.filter(b=>b.frontline&&b.side==="enemy"&&b.hp>0).length}
function missionText(){
 const m=game.mission;
 if(!m)return "";
 return [(FACTIONS[game.faction].south?"南桥":"北桥")+"供给 "+Math.min(20,Math.floor(m.held))+"/20秒",
   (m.depot?"经济设施已建":"增建经济设施")+" · 交付 "+Math.min(420,row("worker").cargo)+"/420",
   "守营 "+Math.max(0,Math.ceil(210-game.time))+"秒 · "+m.waves+"/3 波",
   "破防 "+breached()+"/3","摧毁敌方王宫"][m.id];
}
function missionTick(dt){
 const m=game.mission;if(!m||gameOver)return;
 let clear=false;
 if(m.id===0){
   const p=game.bridges[FACTIONS[game.faction].south?1:0];
   if(p.owner==="player"&&!p.claim&&!p.contested)m.held+=dt;
   clear=m.held>=20;
 }else if(m.id===1){
   m.depot=game.buildings.some(b=>b.id>m.initial&&b.side==="player"&&b.built&&b.hp>0&&["vault","goldvault","grainvault"].includes(b.k));
   clear=m.depot&&row("worker").cargo>=420;
 }else if(m.id===2){
   if(m.home.hp<=0){m.reason="初始军营失守";endGame(false);return}
   if(game.time>=[25,80,138][m.waves]){
     const i=m.waves++,post=game.bridges[(i+(FACTIONS[game.faction].south?1:0))%2];
     const squad=sideUnits("enemy").filter(u=>u.k!=="worker"&&u.hp>0&&u.role!=="assault");
     if(squad.length){
       for(const u of squad)u.role="assault";
       cmdMove(squad,post.x-180,post.y,"advance");
       cmdMove(squad,m.home.x,m.home.y,"advance",true);
       toast("第 "+m.waves+" 波 · "+post.name+"方向来袭");
     }
   }
   clear=game.time>=210;
 }else if(m.id===3)clear=breached()>=3;
 if(clear){m.reason=FACTIONS[game.faction].campaign[m.id]+" · 目标达成";endGame(true)}
}
function settleStory(win){
 const m=game.mission,f=game.faction,book=routeBook(f),e=book[m.id],before=merit();
 const goals=plan(f,m.id),extra=[
   [game.time<=90,game.losses<=2],
   [game.time<=150,!row("worker").lost],
   [m.home.hp>=m.home.maxHp*.7,game.kills>=10],
   [game.time<=420,game.losses<=18],
   [game.record.both>=15,hqOf("player")?.hp>=hqOf("player")?.maxHp*.8]
 ][m.id];
 const n=win?1+extra.filter(Boolean).length:0;
 let stored=true;
 if(win){
   e.stars=Math.max(n,e.stars);
   if(tierScore[game.level]>tierScore[e.tier])e.tier=game.level;
   e.best=Math.min(e.best||Infinity,Math.floor(game.time));
   try{localStorage.setItem(storeKey(f),JSON.stringify(book))}catch{stored=false}
 }
 const score=merit();
 m.won=win;
 $("career").innerHTML=stars(n)+" · 战功 +"+(score-before)+"<br>"+(score>before&&rankOf(before)!==rankOf(score)?"晋升 ":"")+rankOf(score)+" · "+score+" 战功"+(stored?"":"<br>仅本次会话有效");
 const unlock=kits.find(([,label,need])=>before<need&&score>=need);
 if(unlock)$("career").innerHTML+="<br>战役地图已解锁 · "+unlock[1].split(" · ")[0];
 $("btnAgain").textContent=!win?"重试本关":m.id<4?"下一关":"重战决战";
 $("changeSide").textContent="战役地图";
 return `<div class="reward">${FACTIONS[f].campaign[m.id]}　${stars(n)}　最佳 ${stars(e.stars)}</div><div class="advice">${extra.map((pass,i)=>(win&&pass?"★ ":"☆ ")+goals[i+2]).join("　")}<br>${win?(m.id<4?"下一关 · "+FACTIONS[f].campaign[m.id+1]:"全线通关 · 可重战补星或换阵营"):"重试目标 · "+goals[1]}</div>`;
}

function newRecord(){
  return {fieldGold:0,fieldFood:0,captures:0,saved:0,byType:{},taken:0,bridgeTime:0,both:0,firstContact:null,firstBreach:null,defenseKills:0,repairs:0};
}
function row(k){
  return game.record.byType[k]??={k,count:0,lost:0,damage:0,siege:0,kills:0,healed:0,explored:0,cargo:0,blocked:0,assists:0};
}
// 自由对局的两边共用同一套起步资源。战役保留剧情编制。
const opening={gold:1000,food:440,workers:5};
function initGame(faction) {
  routView=null;standards=null;
  gameOver = false; paused = false; buildMode = null;
  pointers.clear();drag.active=false;lastTap=null;
  nav=battlefieldNav(WORLD_W,WORLD_H,terrain);
  activeTab="build"; groups={}; mode=""; append=false; lastGroup=null;
  $("btnPause").textContent="暂停";
  $("result").style.display = "none";
  // 战役沿用固定对手，其他对局由玩家选择。
  const enemy = chapter<0 ? foeFor(faction) : usualFoe(faction);
  game = {
    faction, enemy, level:selectedLevel,rules:levels[selectedLevel],record:newRecord(),seq: 0, time: 0, aiThink: 0,
    player: FACTIONS[faction].gold, playerFood: FACTIONS[faction].food,
    enemyGold: FACTIONS[enemy].gold, enemyFood: FACTIONS[enemy].food,
    buildings: [], units: [],fallen:[],ruins:[],traces:[], projectiles: [], effects: [],
    atkLv: 0, defLv: 0, enemyAtkLv: 0, enemyDefLv: 0,
    defense:{player:{until:0,ready:0},enemy:{until:0,ready:0}},
    reserves:{player:{gold:1800,food:1800},enemy:{gold:1800,food:1800}},fields:frontier(),bridges:terrain.bridges.map((y,i)=>({x:terrain.river(y),y,name:i?"南桥":"北桥",supply:600,owner:null,claim:null,progress:0,contested:false})),
    selection: [], kills: 0, losses: 0, demolished:0, lostBuildings:0
  };
  if(chapter<0){
    game.player=game.enemyGold=opening.gold;
    game.playerFood=game.enemyFood=opening.food;
    if(!duo&&!networkBattle){
      game.player=game.enemyGold=Math.round(opening.gold*soloRich);
      game.playerFood=game.enemyFood=Math.round(opening.food*soloRich);
    }
    if(selectedLevel==="hell"&&!duo&&!networkBattle){game.enemyGold+=450;game.enemyFood+=180}
  }
  for(const [side,layout] of [["player",PLAYER_BASE],["enemy",ENEMY_BASE]]){
    for(const [k,gx,gy] of layout){
      if(chapter<0&&k!=="hq")continue;
      game.buildings.push(makeBuilding(k,gx,gy,side,true));
    }
  }
  if(duel()){
    game.rival=newRecord();rivalRow("worker").count=opening.workers;
    if(!guest())game.eastVision=newVision("enemy");
  }
  for(const b of game.buildings)b.frontline=["gate","tower","ballista"].includes(b.k);
  RESOURCE_NODES.forEach(n => game.buildings.push({
    id: ++game.seq, k: n.kind === "gold" ? "goldmine" : "granary", gx: n.gx, gy: n.gy,
    ore:n.ore,stock:deposits[n.ore].stock,side: "neutral", node: n.kind, x: tileCX(n.gx), y: tileBY(n.gy), hp: 99999, maxHp: 99999, built: true, progress: 1
  }));
  for (let i = 0; i < opening.workers; i++) {
    const w = makeUnit("worker", "player", tileCX(4) + (i-2)*24, tileBY(12) + (i%2)*18);
    game.units.push(w);row("worker").count++;
    const e = makeUnit("worker", "enemy", tileCX(21) - (i-2)*24, tileBY(3) - (i%2)*18);
    game.units.push(e);
  }
  assignIdleWorkers("player"); assignIdleWorkers("enemy");setupStory();
  if(typeof BattleArt!=="undefined"){game.vision=newVision();if(!guest())game.vision.refresh();game.eastVision?.refresh()}
  refreshUI();
}

// ==================== 查询 ====================
const sideBuildings = side => game.buildings.filter(b => b.side === side);
const sideUnits = side => game.units.filter(u => u.side === side);
function popUsed(side) { return sideUnits(side).reduce((s,u) => s + UT[u.k].pop, 0); }
function popCap(side) {
  if(networkBattle&&side==="player")return networkBattle.cap;
  return sideBuildings(side).filter(b => b.built).reduce((s,b) => s + (BT[b.k].pop || (b.k === "hq" ? 10 : 0)), 0);
}
function hqOf(side) { return sideBuildings(side).find(b => b.k === "hq"); }
function atTile(gx, gy) {
  return game.buildings.find(b => b.gx === gx && b.gy === gy);
}
function canPlace(k,gx,gy,side="player"){
 if(networkBattle){
  const x=tileCX(gx),y=tileBY(gy);
  return x>=90&&x<=WORLD_W-90&&y>=90&&y<=WORLD_H-90&&terrain.buildable(x,y)&&
   !game.fields.some(v=>Math.hypot(x-v.x,y-v.y)<106)&&(terrain.roads||!spec(k)?.waterside||riverGap(x,y)<=365)&&
   game.buildings.some(b=>b.side==="player"&&b.built&&Math.hypot(b.x-x,b.y-y)<510)&&
   !game.buildings.some(b=>b.node?Math.hypot(b.x-x,b.y-y)<118:Math.abs(b.x-x)<120&&Math.abs(b.y-y)<90);
 }
 if(k&&(!spec(k,side)?.cat||spec(k,side).waterside&&riverGap(tileCX(gx),tileBY(gy))>365))return false;
  if (gx < 0 || gy < 0 || gx >= WORLD_W/TW || gy >= WORLD_H/TH) return false;
  if (game.fields.some(p=>Math.hypot(p.x-tileCX(gx),p.y-tileBY(gy))<106)||atTile(gx, gy)||!terrain.buildable(tileCX(gx),tileBY(gy))) return false;
  return true;
}
function findFreeTile(cx,cy,side,k=null){
  let best = null, bd = 1e9;
  for (let gy = 1; gy < ROWS-1; gy++) for (let gx = 1; gx < COLS-1; gx++) {
    if(!canPlace(k,gx,gy,side)||side==="enemy"&&tileCX(gx)<terrain.river(tileBY(gy)))continue;
    const d = Math.hypot(gx - cx, gy - cy);
    if (d < bd && d < 7) { bd = d; best = [gx, gy]; }
  }
  return best;
}
function spawnPos(b) {
  for (let i = 0; i < 12; i++) {
    const a = i * 0.9, x = b.x + Math.cos(a) * (34 + i * 4), y = b.y + 24 + Math.sin(a) * 14;
    if (x > 20 && y > 20 && x < WORLD_W - 20 && y < WORLD_H - 20) return { x, y };
  }
  return { x: b.x, y: b.y + 30 };
}

// ==================== 命令 ====================
function nextDeposit(u,kind,allowCrossing=false){
  let best=null,nearest=Infinity;
  for(const b of game.buildings){
    if(!b.node||b.node!==kind||b.stock<=0||b.hp<=0)continue;
    const home=b.ore==="copper"||b.ore==="grain";
    if((!home||allowCrossing)&&!b.discovered?.[u.side])continue;
    if(!allowCrossing&&(b.x-terrain.river(b.y))*(u.x-terrain.river(u.y))<0)continue;
    const d=dist(u,b);
    if(d<nearest){best=b;nearest=d}
  }
  return best;
}
function assignIdleWorkers(side) {
  const workers=sideUnits(side).filter(u=>u.k==="worker");
  let miners=workers.filter(u=>u.task==="gather"&&u.target?.node==="gold").length;
  for(const u of workers){
    if(u.task!=="idle")continue;
    const kind=u.carryKind||(miners<Math.ceil(workers.length*.6)?"gold":"food");
    const b=nextDeposit(u,kind)||nextDeposit(u,kind==="gold"?"food":"gold");
    if(b){execute(u,{task:"gather",target:b});if(b.node==="gold")miners++}
  }
}
let nav,groups,mode="",append=false,lastGroup;
function execute(u,order){
  if(u.routing)morale.command(u,order.task,game.time);
  u.guardPost=null;u.escape=null;u.pursuit=null;u.tactic=null;u.evade=null;u.nextAssist=0;
  u.route=null;u.lane=order.lane;u.marchSpeed=order.speed;u.squad=order.squad;
  u.contact=null;
  u.task=order.task; u.target=order.target||null;
  u.tx=order.x;u.ty=order.y;
  u.origin=order.task==="patrol"?order.back||{x:u.x,y:u.y}:null;
}
function issue(u,order,add){
  if(add&&["move","advance","attack","build","repair","patrol"].includes(u.task)){
    (u.orders??=[]).push(order);return;
  }
  if(u.k==="worker"){
    if(["repair","build"].includes(order.task)){
      if(u.task==="gather")u.returnNode=u.target;
    }else u.returnNode=null;
  }
  u.orders=[];execute(u,order);
}
function finish(u){
  const next=u.orders?.shift();
  if(next&&next.task!=="build"&&next.task!=="repair")u.returnNode=null;
  if(!next&&u.k==="worker"&&(u.task==="build"||u.task==="repair")){
    const previous=u.returnNode;
    u.returnNode=null;
    let target=previous;
    if(!target||target.hp<=0||target.stock<=0){
      const kind=previous?.node||u.carryKind;
      // 优先在本岸寻找同类资源，本岸枯竭后只使用已经探明的对岸资源。
      for(const cross of [false,true]){
        const gold=nextDeposit(u,"gold",cross),food=nextDeposit(u,"food",cross);
        target=kind==="food"?food||gold:kind==="gold"?gold||food:
          gold&&food&&dist(u,food)<dist(u,gold)?food:gold||food;
        if(target)break;
      }
      u.gatherT=0;
    }
    if(target||u.carry)return execute(u,{task:"gather",target});
  }
  execute(u,next||{task:"idle"});
}
function signal(x,y,color="#f0d393"){
  game.effects.push({kind:"ring",x,y,r:6,max:34,t:0,dur:.45,color});
  beep(520,.05,.025);
}
function cmdMove(units,x,y,task="move",add=false){
  if(sendAlly("move",{ids:troopIds(units),x,y,k:task,add})){signal(x,y);return}
  if(!units.length)return;
  nav.sync(game.buildings);
  if(terrain.type(x,y)==="bridge")y=terrain.bridges.find(v=>Math.abs(v-y)<64)??y;
  const slots=MarchController.plan(factionOf(units[0].side),units,UT,{x,y},{
    add,patrol:task==="patrol",free:(a,b,u,dest)=>{
      if(!nav.free(u.side,a,b))return false;
      const tile=terrain.type(dest.x,dest.y);
      return tile==="water"||tile==="bridge"||Math.sign(a-terrain.river(b))===Math.sign(dest.x-terrain.river(dest.y));
    }
  });
  units.forEach((u,i)=>issue(u,{task,...slots[i]},add));
  if(units[0]?.side==="player"){
    if(task==="advance")game.guided=true;
    const advice={water:"河水不可通行 · 请点对岸自动寻桥",rock:"山脊不可通行 · 部队将靠近山脚",forest:"林中行军减速约 29% · 视野缩小 25%",bridge:"桥面可通行 · 无法建造"};
    const tip=advice[terrain.type(x,y)];if(tip)toast(tip);
  }
  if(units[0]?.side==="player")signal(x,y,task==="advance"?"#ff8060":"#f0d393");
}
function cmdAttack(units,target,add=false){
  if(sendAlly("attack",{ids:troopIds(units),id:target.id,add}))return;
  if(!units.length)return;
  const slots=MarchController.plan(factionOf(units[0].side),units,UT,target,{add,attack:true});
  units.forEach((u,i)=>issue(u,{task:"attack",target,lane:slots[i].lane,squad:slots[i].squad,speed:slots[i].speed},add));
  if(units[0]?.side==="player")signal(target.x,target.y,"#ef624a");
}
function cmdGather(workers,target,add=false){
  if(!workers.length)return;
  if(target.stock<=0){if(workers[0]?.side==="player")toast("此处已采尽，请选择新资源点");return}
  if(workers[0]?.side==="player"&&target.ore){
    const d=deposits[target.ore];toast(d.name+" · 每车 "+d.load+(target.node==="gold"?" 金":" 粮")+" · 剩余 "+target.stock);
  }
  if(sendAlly("gather",{ids:troopIds(workers),id:target.id,add}))return;
  target=getObj(target.id);if(!target?.node)return;
  workers.forEach(u=>issue(u,{task:"gather",target},add));
  signal(target.x,target.y);
}
function dispatchWorkers(b,workers,add){
  if(sendAlly("repair",{id:b.id,ids:troopIds(workers),add}))return;
  if(!workers.length)return toast("请先在王宫训练农夫");
  for(const w of workers)issue(w,{task:b.built?"repair":"build",target:b},add);
  signal(b.x,b.y,"#9fe798");
  toast(workers.length+" 名农夫"+(b.built?"前往维修 · 每 10 生命消耗 1 金":"前往施工"));
}
function queueBuild(k, gx, gy, side,assigned=null) {
  const crew=assigned||(side==="player"&&workerSelection()?troops():[]);
  if(networkBattle&&(!canPlace(k,gx,gy)||!game.vision.visible({x:tileCX(gx),y:tileBY(gy)}))){toast("此处无法建造，请重新选址");return false}
  if(sendAlly("build",{k,x:gx,y:gy,ids:crew.map(u=>u.id)}))return true;
  const def=spec(k,side);
  if(!def?.cat)return false;
  if(def.waterside&&riverGap(tileCX(gx),tileBY(gy))>365){if(side==="player")toast("请选择临河的开阔草地");return false}
  if (!canAfford(side, def.cost)) { if (side === "player") toast("资源不足"); return false; }
  if (!canPlace(k, gx, gy,side)||side==="player"&&game.vision&&!game.vision.visible({x:tileCX(gx),y:tileBY(gy)})) { if (side === "player") toast(terrain.buildable(tileCX(gx),tileBY(gy))?"此处无法建造":"请在开阔草地上建造"); return false; }
  pay(side, def.cost);
  const b = makeBuilding(k, gx, gy, side, false);
  game.ruins=game.ruins.filter(v=>v.x!==b.x||v.y!==b.y);
  if(game.traces)game.traces=game.traces.filter(m=>Math.abs(m.x-b.x)>TW*.5||Math.abs(m.y-b.y+17)>TH*.5);
  if(!game.mission)b.frontline=["gate","tower","ballista"].includes(k);
  game.buildings.push(b);
  // 指派最近空闲/任意农夫施工
  const ws = crew.length?crew.slice():sideUnits(side).filter(u => u.k === "worker"&&u.hp>0);
  if (ws.length) {
    ws.sort((a,c) => Math.hypot(a.x-b.x,a.y-b.y) - Math.hypot(c.x-b.x,c.y-b.y));
    const w = ws.find(u => u.task === "idle" || u.task === "move") || ws.find(u=>u.task==="gather") || ws[0];
    issue(w,{task:"build",target:b},["build","repair"].includes(w.task));
  }
  if (side === "player") { beep(440, 0.08, 0.04); toast("开始建造 " + def.name); }
  return true;
}
const drill=b=>{
  const d=b.k!=="hq"&&perk(b.side,"drill");
  return d&&(!d.camp||d.camp===b.k)?d.x:1;
};
const advancedAI=()=>game.level==="hard"||game.level==="hell";
const hellBonus=side=>side==="enemy"&&game.level==="hell"&&!networkBattle&&!duo&&!game.mission;
const aiTrainRate=side=>hellBonus(side)?2.25:1;
const aiLoadRate=side=>hellBonus(side)?2.65:1;
const reinforcement=b=>networkBattle?drill(b):drill(b)*(game.defense[b.side].until>game.time&&UT[b.queue[0]]?.rush?1.5:1);
const trainSeconds=k=>k==="scout"?3.5:k==="worker"?5:k==="siege"?13:3.9+UT[k].pop*1.3;
function queueUnit(k, b) {
  if(sendAlly("train",{id:b.id,k}))return true;
  const def = UT[k], side = b.side, pUsed = reserved(side);
  if(!def||!b.built||b.hp<=0||!recruits(b).includes(k))return false;
  if (pUsed + def.pop > popCap(side)) { if (side === "player") toast("人口不足，请先建造民居"); return false; }
  const cost=costOf(side,k);
  if (!canAfford(side, cost)) { if (side === "player") toast("资源不足"); return false; }

  pay(side, cost);
  b.queue.push(k);
  if (side === "player"&&!b.repeatUnit) beep(560, 0.06, 0.03);
  return true;
}
const techCost={atk:{gold:300,food:80},def:{gold:260}};
function doUpgrade(b,kind){
  if(sendAlly("tech",{id:b.id,k:kind}))return true;
 if(!b?.built||b.hp<=0||b.k!=="academy"||!techCost[kind])return false;
 const side=b.side,key=side==="player"?kind+"Lv":kind==="atk"?"enemyAtkLv":"enemyDefLv";
 if(game[key]||!canAfford(side,techCost[kind]))return false;
 pay(side,techCost[kind]);game[key]=1;
 if(side==="player")toast(nationOf(side).tech[kind].name+" · 研修完成");return true;
}

// ==================== 更新逻辑 ====================
// 自由对局允许自建城防保护王宫，最多计算四座。战役只计算原有防线。
function protection(side){
  let n=0;
  for(const b of game.buildings)if(b.side===side&&b.frontline&&b.built&&b.hp>0)n++;
  return Math.min(n,4)*.14;
}
function damage(target, amount, attackerSide,source) {
  if(BT[target.k]&&source?.k==="siege")amount*=perk(attackerSide,"siegeHit")||1;
  if(UT[target.k]?.armor)amount*=100/(100+armorOf(target));
  if(target.drill)amount*=target.drill.guard;
  if(target.line)amount*=target.line;
  if(target.steady)amount*=target.steady;
  if(target.covered)amount*=target.covered;
  if(target.side!=="neutral"){
    const nation=nationOf(target.side),drilled=nation.tech.def;
    if(nation.woods&&ambusher(target)&&terrain.type(target.x,target.y)==="forest")amount*=nation.woods.guard;
    const arrow=source&&UT[source.k]?.ranged&&!UT[source.k].siege;
    if(drilled.guard&&techOn(target.side,"def")&&(drilled.from!=="arrow"||arrow)&&fits(target,drilled.who))amount*=drilled.guard;
  }
  if(target.exposed&&attackerSide!==target.side)amount*=target.exposed;
  if(target.k==="hq")amount*=1-protection(target.side)*(source?.k==="siege" ? .45:1);
  if (gameOver||target.hp<=0)return;
  game.record.firstContact??=game.time;
  if(duel())game.rival.firstContact??=game.time;
  if(UT[target.k]&&source&&UT[source.k]&&source.side!==target.side){
    target.attackedBy=source;target.attackedAt=game.time;
  }
  for(const b of target.helpers||[]){
    const {ward,who}=UT[b.k].aura;if(!ward||b.hp<=0||!fits(target,who))continue;
    const blocked=amount*byTier(ward,b);
    if(target.side==="player")row(b.k).blocked+=Math.min(target.hp,amount)-Math.min(target.hp,amount-blocked);
    earn(b,blocked);amount-=blocked;
  }
  if(target.side==="player"&&attackerSide==="enemy"&&(!game.alarm||game.time>=game.alarm.until||BT[target.k]&&!game.alarm.base)){
    game.alarm={x:target.x,y:target.y,base:!!BT[target.k],until:game.time+7};
    cue("alarm");
  }
  if(game.effects.length<200&&battleVisible(target)){
    const shield=!!UT[target.k]?.shield;
    game.effects.push({kind:"impact",x:target.x,y:target.y-(BT[target.k]?28:mounted(target.k)?31:18),
      t:0,dur:.24,shield,angle:source?Math.atan2(source.y-target.y,source.x-target.x):target.id});
  }
  if(BT[target.k]){
    target.struck=game.time;
    if(target.frontline||target.k==="hq"||target.k==="barracks"){
      const defense=game.defense[target.side];
      if(game.time>=defense.ready){
        defense.until=game.time+25;defense.ready=game.time+100;
        if(target.side==="player")toast("城防告急 · 25秒内步兵增援加速");
      }
    }
  }
  if(source&&!UT[source.k]?.ranged)cue("clash",target);
  if(source?.side==="player"&&UT[source.k]?.ranged&&target.hp>0){
    target.hitUntil=game.time+.32;
    cue("clash",target);
  }
  const own=source?.side==="player"&&target.side==="enemy";
  if(own)row(source.k)[BT[target.k]?"siege":"damage"]+=Math.min(target.hp,amount);
  if(duel()&&target.side==="enemy"&&attackerSide==="player"){
    if(!game.eastAlarm||game.eastAlarm.until<=game.time||BT[target.k]&&!game.eastAlarm.base)
      game.eastAlarm={x:target.x,y:target.y,base:!!BT[target.k],until:game.time+7};
    if(target.hp<=amount&&UT[target.k])rivalRow(target.k).lost++;
  }
  if(duel()&&target.side==="player"&&attackerSide==="enemy"){
    if(source?.k)rivalRow(source.k)[BT[target.k]?"siege":"damage"]+=Math.min(target.hp,amount);
    if(target.hp<=amount&&UT[target.k]){
      if(UT[source?.k])rivalRow(source.k).kills++;else game.rival.defenseKills++;
    }
    if(target.hp<=amount&&target.frontline)game.rival.firstBreach??=game.time;
  }
  target.hp=Math.max(0,target.hp-amount);
  if(UT[target.k])target.hitUntil=game.time+.32;
  if (target.hp <= 0) {
    recordLoss(target);
    if(morale.eligible(target,UT)){
      for(const v of sectorsNear(target))morale.casualty(v,target,UT);
    }
    if(target.side==="enemy"&&target.frontline)game.record.firstBreach??=game.time;
    if(game.effects.length<200)game.effects.push({kind:"death",x:target.x,y:target.y,t:0,dur:.55,side:target.side});
    if(UT[target.k]){
      if(attackerSide!==target.side)addRes(attackerSide,perk(attackerSide,"bounty"),0);
      if(target.side==="player")row(target.k).lost++;
      else if(own){
        row(source.k).kills++;
        for(const b of source.helpers||[])if(UT[b.k].aura.hit&&b.hp>0)row(b.k).assists++;
      }else if(attackerSide==="player")game.record.defenseKills++;
    }
    if(BT[target.k]&&battleVisible(target)){
      cue("collapse",target);
      game.ruins.push({k:target.k,x:target.x,y:target.y,side:target.side,progress:target.progress,start:game.time,id:target.id});
      game.vision?.forget(target.id);
      if(target.k==="hq"){focusOn(target);limitCamera()}
    }
    if(UT[target.k]&&target.k!=="siege"){target.deadAt=game.time;game.fallen.push(target)}
    if(source&&source.side!==target.side){earn(source,UT[target.k]?50:75);for(const b of source.helpers||[])if(UT[b.k].aura.hit)earn(b,25)}
    game.effects.push({ kind:"boom", x:target.x, y:target.y - (target.k && BT[target.k] ? 26 : 10), r: 6, max: target.k && BT[target.k] ? 42 : 22, t:0, dur:0.45 });
    if (target.side === "enemy" && attackerSide === "player") game[BT[target.k]?"demolished":"kills"]++;
    if (target.side === "player" && attackerSide === "enemy") game[BT[target.k]?"lostBuildings":"losses"]++;
    if(game.mission?.id===2&&target===game.mission.home){game.mission.reason="初始军营失守";endGame(false)}
    if (target.k && BT[target.k] && target.k === "hq") endGame(target.side === "enemy");
  }
}
const clockText=t=>t==null?"未达成":Math.floor(t/60)+"分"+String(Math.floor(t%60)).padStart(2,"0")+"秒";
const careerKey=(f,l)=>"valley-record-1-"+f+"-"+l;
const reportKey=(f,l)=>game?.mission?careerKey(f,l)+"-stage-"+game.mission.id:careerKey(f,l);
function career(f,l){
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(reportKey(f,l)))||{}}catch{}
  const num=v=>Number.isSafeInteger(v)&&v>=0?v:0;
  return {wins:num(saved.wins),played:num(saved.played),best:num(saved.best),medals:num(saved.medals)};
}
// 遭遇战对手。网址可用 ?enemy= 指定，没选或选到本国时用默认对手。
const usualFoe=f=>FACTIONS[f].foe;
let selectedFoe=new URLSearchParams(location.search).get("enemy");
const foeFor=f=>Object.hasOwn(FACTIONS,selectedFoe)&&selectedFoe!==f?selectedFoe:usualFoe(f);
// 点大旗决定正在选哪一方，再点下面的印章选国。选到对方已选的国家就互换。
let slot="me";
function choose(id,side=slot){
  const foe=foeFor(selectedFaction);
  if(side==="me"){selectedFoe=id===foe?selectedFaction:foe;selectedFaction=id}
  else{if(id===selectedFaction)selectedFaction=foe;selectedFoe=id}
  levelView();
}
function pickerView(){
  for(const [selectId,canvasId,id] of [["soloMe","soloMeArt",selectedFaction],["soloFoe","soloFoeArt",foeFor(selectedFaction)]]){
    const select=$(selectId),canvas=$(canvasId);
    if(!select.options.length)for(const f of Object.values(FACTIONS))select.add(new Option(f.name,f.id));
    select.value=id;
    if(canvas.dataset.nation!==id){
      const f=FACTIONS[id];canvas.dataset.nation=id;
      BattleArt.icon(canvas,id,UT[f.leader].art||f.leader,3);
    }
  }
}
$("soloMe").onchange=e=>choose(e.target.value,"me");
$("soloFoe").onchange=e=>choose(e.target.value,"foe");
$("soloRich").onchange=e=>{soloRich=Number(e.target.value)};
function levelView(){
  if(typeof BattleArt!=="undefined")pickerView();
  const history=career(selectedFaction,selectedLevel);
  $("levelHint").classList.toggle("bonusDetails",selectedLevel==="hell");
  $("levelHint").textContent=levels[selectedLevel].note+(history.played?" · "+history.wins+"胜/"+history.played+"局":"");
  $("soloLevel").value=selectedLevel;
}
function reportTab(key){
  const body=$("resultDesc");
  body.innerHTML=game.pages[key];body.scrollTop=0;
  for(const b of document.querySelectorAll("[data-page]"))b.setAttribute("aria-pressed",String(b.dataset.page===key));
}
function showReport(win){
  const r=game.record,rows=Object.values(r.byType).sort((a,b)=>b.damage+b.siege-a.damage-a.siege);
  const top=rows[0],healing=Math.floor(r.byType.medic?.healed||0);
  const siege=Math.floor(rows.reduce((v,u)=>v+u.siege,0));
  const awards=[
    ["初露锋芒","赢得本局",+win,1],
    ["双桥在握","同时取得两桥补给（秒）",Math.floor(r.both),30],
    ["破城先锋","部队对建筑造成伤害",siege,3500],
    ["妙手回春","军医恢复生命",healing,500],
    ["以少胜多","获胜，击败至少 10 人且不少于损失两倍",win?game.kills:0,Math.max(10,game.losses*2)],
    ["固若金汤","获胜且未损失建筑",+(win&&!game.lostBuildings),1],
    ["百战扬名","困难或地狱难度获胜",+(win&&advancedAI()),1],
    ["踏勘山河","斥候探明新区域（格）",r.byType.scout?.explored||0,2200],
    ["寸土必争","成功占领或夺回桥梁",r.taken,2],
    ["坚城劲弩","城防设施击败敌方单位",r.defenseKills,12]
  ];
  const past=career(game.faction,duel()?"duel":game.level),elapsed=game.finishedAt??Math.floor(game.time);
  const fastest=win&&(!past.best||elapsed<past.best);
  const collected=awards.reduce((bits,a,i)=>a[2]>=a[3]?bits|(1<<i):bits,0);
  const next={played:past.played+1,wins:past.wins+Number(win),best:fastest?elapsed:past.best,medals:past.medals|collected};
  let stored=true;
  try{localStorage.setItem(reportKey(game.faction,duel()?"duel":game.level),JSON.stringify(next))}catch{stored=false}
  const earned=awards.filter((a,i)=>collected&(1<<i));
  const first=awards.filter((a,i)=>(collected&~past.medals)&(1<<i));
  $("match").textContent=FACTIONS[game.faction].name+" · "+game.rules.name+" · "+clockText(elapsed);
  $("career").innerHTML=stored?`${duel()?"本阵营对战":"本阵营本难度"} · ${next.wins}胜 / ${next.played}局<br>${next.best?(fastest&&past.best?"刷新纪录 ":"最快胜利 ")+clockText(next.best):"尚未取得首胜"}`:"本局战绩未能保存";
  const missionSummary=game.mission?settleStory(win):"";
  const detail=u=>[u.cargo&&"交付 "+u.cargo+" 资源",u.k==="worker"&&r.repairs&&"维修 "+Math.round(r.repairs),
    u.healed&&"治疗 "+Math.round(u.healed),u.explored&&"探明 "+u.explored+" 格",u.blocked&&"减伤 "+Math.round(u.blocked),u.assists&&"助攻 "+u.assists].filter(Boolean).join(" · ");
  const challenge=duel()?"再战双桥河谷，争夺两桥补给。":!win?(game.lostBuildings>=3?"先留守军护住城门，击退进攻再渡河。":!r.taken?"派斥候驻桥 8 秒，争取持续补给。":!r.firstBreach?"用盾剑兵掩护投石车，先拆外围塔楼。":"调集第二梯队，接替攻城部队。"):
    !advancedAI()?"试试"+(game.level==="easy"?"普通":"困难")+"难度，防范更早的骑兵偷袭。":r.both<30?"同时控制南北桥，累计供给 30 秒。":"守住全部建筑，再争取更快的胜利。";
  const stat=(k,v)=>`<div><b>${v}</b><small>${k}</small></div>`;
  const overview=`<div class="totals">${stat("击败单位",game.kills)}${stat("损失单位",game.losses)}${stat("摧毁建筑",game.demolished)}${stat("损失建筑",game.lostBuildings)}</div>
    <div class="recap"><strong>${game.mission?.reason||(win?"敌方":"我方")+"王宫陷落"}</strong>　首次交锋 ${clockText(r.firstContact)}<br>
    ${r.firstBreach!=null?"首次破防 "+clockText(r.firstBreach):"未击破敌方城防"} · 夺桥 ${r.taken} 次<br>
    野外得手 ${r.captures} 次 · ${Math.floor(r.fieldGold)} 金 ${Math.floor(r.fieldFood)} 粮 · 救援 ${r.saved} 人<br>
    桥运收入　${Math.floor(r.bridgeTime*1.5)} 金　${Math.floor(r.bridgeTime)} 粮<br>
    ${top&&top.damage+top.siege>0?"伤害最高　"+nameOfUnit("player",top.k)+" · "+Math.round(top.damage+top.siege):"城防击败 "+r.defenseKills+" 个单位"}</div>
    <div class="reward">${first.length?"新荣誉　"+first.map(a=>a[0]).join(" · "):earned.length?"本局荣誉　"+earned.map(a=>a[0]).join(" · "):"本局未获得荣誉"}</div>
    ${missionSummary||`<div class="advice">下一局　${challenge}</div>`}`;
  const units=`<div class="ledger"><div class="ledgerHead"><span>兵种</span><span>出战/损失</span><span>击败</span><span>对兵</span><span>攻城</span></div>`+
    rows.map(u=>`<div><span>${nameOfUnit("player",u.k)}</span><span>${u.count}/${u.lost}</span><span>${u.kills}</span><span>${Math.round(u.damage)}</span><span>${Math.round(u.siege)}</span></div>${detail(u)?"<small>"+detail(u)+"</small>":""}`).join("")+
    `</div><div class="advice">城防另计 · 击败 ${r.defenseKills} 个单位。对兵与攻城按实际扣除的生命计算。</div>`;
  const honors=`<div class="collection">本局获得 ${earned.length} 项　·　累计解锁 ${awards.filter((_,i)=>next.medals&(1<<i)).length} / ${awards.length}</div>`+awards.map(([title,goal,value,target],i)=>{
    const have=collected&(1<<i),prior=past.medals&(1<<i);
    return `<div class="medal ${have?"won":""}" style="order:${have?0:1}"><b>${have?"◆":"◇"}　${title}</b><em>${have?(prior?"再次获得":"首次获得"):prior?"曾获":"未获得"}</em><small>${goal}${target>1?" · "+value+"/"+target:""}</small></div>`;
  }).join("");
  game.pages={overview,units,honors:`<div class="honorList">${honors}</div>`};reportTab("overview");
}
$("soloLevel").addEventListener("change",e=>{
  const key=e.currentTarget.value;
  if(!Object.hasOwn(levels,key))return;
  selectedLevel=key;levelView();
  try{localStorage.setItem("valley-level",key)}catch{}
});
$("reportTabs").addEventListener("click",e=>{
  const key=e.target.closest("[data-page]")?.dataset.page;if(key)reportTab(key);
});
function endGame(win) {
  if (gameOver) return;
  gameOver = true;
  if(duo?.live){dropSeat();$("netWait").hidden=true;duo.next=0}
  // Freeze the report clock before the collapse animation advances game.time.
  game.finishedAt??=Math.floor(game.time);
  if(duo){duo.win=win;$("netBadge").hidden=true}
  if(game.mission&&!game.mission.reason)game.mission.reason=(win?"敌方":"我方")+"王宫陷落";
  $("resultTitle").textContent = game.mission?(win?(chapter===4?"全线告捷":"战役告捷"):"此役失利"):win ? "大获全胜" : "国破城亡";
  if(window.document)showReport(win);
  clearTimeout(toastTimer);$("toast").style.display="none";
  const palace=game.ruins.find(b=>b.k==="hq"&&game.time-b.start<.5&&seen(b));
  if(palace){focusOn(palace);limitCamera();planRout(palace)}
  game.finalScene=palace?2.25:1.65;
  beep(win ? 660 : 180, 0.4, 0.06, win ? "triangle" : "sawtooth");
}
// 每次兵种更新复用分区；搜索边缘多留一帧最大移动距离。
const sectorSize=192,sectorCols=Math.ceil(WORLD_W/sectorSize),sectorRows=Math.ceil(WORLD_H/sectorSize);
const sectorGrid=()=>Array.from({length:sectorCols*sectorRows},()=>[]);
const sectors={player:sectorGrid(),enemy:sectorGrid()};
function indexTroops(){
  for(const grid of [sectors.player,sectors.enemy])for(const list of grid)if(list.length)list.length=0;
  for(const u of game.units){
    const i=Math.floor(u.y/sectorSize)*sectorCols+Math.floor(u.x/sectorSize);
    if(u.hp>0)sectors[u.side][i]?.push(u);
  }
}
function nearestEnemyUnit(u,range,combatOnly=false){
  const opponents=u.side==="player"?sectors.enemy:sectors.player;
  let best=null,bd=range*range;
  const pad=range+10;
  const x0=Math.max(0,Math.floor((u.x-pad)/sectorSize)),x1=Math.min(sectorCols-1,Math.floor((u.x+pad)/sectorSize));
  const y0=Math.max(0,Math.floor((u.y-pad)/sectorSize)),y1=Math.min(sectorRows-1,Math.floor((u.y+pad)/sectorSize));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    for(const e of opponents[y*sectorCols+x]){
      if(e.hp<=0||combatOnly&&(e.k==="worker"||UT[e.k].support))continue;
      const d=(e.x-u.x)**2+(e.y-u.y)**2;
      if(d<bd&&canSee(u.side,e)){bd=d;best=e}
    }
  }
  return best;
}
function nearestEnemyBuilding(u,range){
  let best=null,bd=range*range;
  for(const b of game.buildings){
    if(b.side===u.side||b.side==="neutral"||b.hp<=0)continue;
    const d=(b.x-u.x)**2+(b.y-u.y)**2;
    if(d<bd&&canSee(u.side,b)){bd=d;best=b}
  }
  return best;
}
function fireProjectile(from, to, dmg, attackerSide, opts) {
  opts = opts || {};
  const stone=from.k==="siege"||opts.siege;
 if(from.k==="siege"&&from.deployAt>game.time)return;
  const ox=from.x,oy=from.y-(BT[from.k]?30:14);
  const span=Math.hypot(to.x-ox,to.y-oy);
  // 火器：铳和炮有硝烟，弹道平直；震天雷抛出去炸开。
  const nation=FACTIONS[from.nation]||nationOf(attackerSide);
  const type=UT[from.k]||nation.buildings[from.k]||{},cannon=stone&&nation.cannon,gun=type.gun||cannon,bomb=type.bomb,bolt=stone&&nation.bolts;
  if(gun||!stone)cue(gun?"gun":"bow",from);
  const muzzle=gun&&!stone&&BT[from.k]&&(type.muzzle||[44,70]),lift=muzzle?muzzle[1]:0; // 炮台的炮口高出地面，只影响画面
  if(from.k==="ballista")from.aim=to.x<from.x?-1:1;
  if(gun&&game.effects.length<200)game.effects.push({kind:"smoke",x:muzzle?ox+muzzle[0]*from.aim:ox+(to.x-ox)/(span||1)*20,y:muzzle?oy-lift:oy+(to.y-oy)/(span||1)*14,vx:(to.x-ox)/(span||1),vy:(to.y-oy)/(span||1),max:cannon||BT[from.k]?2:1,t:0,dur:.6});
  if(cannon)opts.speed=520;
  if(bolt)opts.speed=430;
  game.projectiles.push({ox,oy,stone,gun,bomb,bolt,lift,fire:type.burns||type.incendiary,pierce:type.pierce||type.piercing,
    arc:gun?Math.min(18,span*.05):bolt?Math.min(34,span*.1):Math.min(stone?125:66,span*(stone ? .4:type.flat||from.k==="ballista" ? .085:.23)),
    x: from.x, y: from.y - (from.k && BT[from.k] ? 30 : 14),
    tx: to.x, ty: to.y - (to.k && BT[to.k] ? 18 : 10),
    speed: opts.speed || 340, dmg, attackerSide, source:UT[from.k]?from:null,release:game.time,
    blocked:opts.blocked,splash: opts.splash || 0, siege: !!opts.siege, slow: opts.slow || 0,
    color: opts.color || "#f0d393", target: to });
}
function applyHit(p) {
  if(networkBattle){
   const blast=p.stone||p.bomb;
   if(blast)cue("stone",p);
   if(game.effects.length<230)game.effects.push({kind:blast?"crash":"impact",shield:p.blocked,x:p.x,y:p.y-10,t:0,dur:blast?.72:.22,angle:Math.atan2(p.y-p.oy,p.x-p.ox)});
   return;
  }
  const t = p.target;
  if(p.stone)leaveTrace("crater",p.x,p.y);
  else{
    const direction=Math.atan2(p.oy-p.y,p.ox-p.x);
    leaveTrace("arrows",p.x,p.y,direction);
    if(p.fire)leaveTrace("ash",p.x,p.y);
  }
  if(p.stone)cue("stone",p);
  if(p.stone&&battleVisible(p)&&game.effects.length<230){
    game.effects.push({kind:"crash",x:p.tx,y:p.ty,t:0,dur:.72});
    game.effects.push({kind:"boom",x:p.tx,y:p.ty-8,r:8,max:29,t:0,dur:.24});
  }
  if(p.bomb){
    cue("stone",p);leaveTrace("ash",p.x,p.y);
    if(battleVisible(p)&&game.effects.length<230){
      game.effects.push({kind:"boom",x:p.tx,y:p.ty-6,r:6,max:p.splash||26,t:0,dur:.3});
      game.effects.push({kind:"crash",x:p.tx,y:p.ty,t:0,dur:.5});
    }
  }
  const mainDmg = (p.siege && t.k && BT[t.k]) ? p.dmg * 2.3 : p.dmg;
  if (t && t.hp > 0 && Math.hypot(t.x - p.x, t.y - p.y) < 90){
    const block=shield(t)&&!p.stone&&!p.pierce&&!p.splash&&!UT[p.source?.k]?.breaksShield;
    if(block){t.shieldUntil=game.time+.45;t.blockDir=p.ox<t.x?-1:1;game.effects.push({kind:"impact",x:t.x,y:t.y-18,t:0,dur:.22,shield:true,angle:p.ox<t.x?Math.PI:0})}
    damage(t,mainDmg*(block?(t.line ? .5 : UT[t.k].block||.65):1),p.attackerSide,p.source);ignite(t,p);
    if(p.pierce){
      const dx=p.tx-p.ox,dy=p.ty-p.oy,d=Math.hypot(dx,dy)||1;
      const rear=game.units.find(v=>v.hp>0&&v.side===t.side&&v!==t&&dist(t,v)<105&&(v.x-t.x)*dx+(v.y-t.y)*dy>0&&Math.abs((v.x-t.x)*dy-(v.y-t.y)*dx)<22*d);
      if(rear)damage(rear,p.dmg*.65,p.attackerSide);
    }
  }
  if (p.splash) {
    const cx = t ? t.x : p.x, cy = t ? t.y : p.y;
    game.units.filter(u => u.side !== p.attackerSide && u.hp > 0)
      .forEach(u => { if (Math.hypot(u.x-cx, u.y-cy) <= p.splash) { ignite(u,p);damage(u, p.dmg * 0.6, p.attackerSide,p.source); if (p.slow) u.slowT = p.slow; } });
  } else if (p.slow && t && t.k && UT[t.k]) t.slowT = p.slow;
}

function pace(u){
  return (u.drill?.speed||1)*gift(u,"speed")*aided(u,"speed")*(u.k!=="worker"&&game.haste?.[u.side]||1);
}
function moveUnit(u,x,y,dt){
  const oldX=u.x,oldY=u.y;
  const marching=u.squad&&terrain.type(u.x,u.y)!=="bridge"&&
    (x===u.tx&&y===u.ty||u.task==="attack"&&u.target&&dist(u,u.target)>UT[u.k].range+110);
  const speed=marching?MarchController.pace(u.squad,game.time,UT[u.k].speed):UT[u.k].speed;
  if(marching&&u.task==="attack"&&x===u.target.x&&y===u.target.y){
    const wing=MarchController.approach(u.squad,u.target,UT[u.k].range);
    if(nav.free(u.side,wing.x,wing.y)){x=wing.x;y=wing.y}
  }
  const done=nav.move(u,x,y,speed*(!marching&&UT[u.k].charge&&u.task!=="move"?Cavalry.sprint(u,game.time):1)*(u.k!=="worker"&&techOn(u.side,"def")&&nationOf(u.side).tech.def.speed||1)*pace(u)*(u.slowT>0&&!UT[u.k].steadfast ? .45 : 1)*dt);
  if(UT[u.k].charge)Cavalry.run(u,u.x-oldX,u.y-oldY,game.time,u.slowT>0);
  if(mounted(u.k)&&(u.x!==oldX||u.y!==oldY)&&game.time>=(u.hoofAt||0)){
    u.hoofAt=game.time+.135;cue("hoof",u);
    if(game.effects.length<125&&battleVisible(u)&&terrain.type(u.x,u.y)!=="bridge")
      game.effects.push({kind:"dust",x:u.x-10*u.vx,y:u.y-8*u.vy,t:0,dur:.48,vx:u.vx,vy:u.vy,phase:u.id+game.time*9});
  }
  if(u.k==="siege"&&(oldX!==u.x||oldY!==u.y)){u.deployAt=game.time+1.6;u.siegeDustAt=0;u.movingSiege=true}
  if(!done)u.walkUntil=game.time+.08;return done;
}
function reach(def,t){return def.range+(BT[t.k]?.block?60:BT[t.k]?34:0)}
// 近战按目标保留环形站位，目标移动时跟随，死亡或换令后释放。
function evadeThreat(u,t,dt){
  if(!t||!["idle","advance","patrol"].includes(u.task)||terrain.type(u.x,u.y)==="bridge")return false;
  const p=u.evade?.until>game.time?u.evade:tactics.evade(u,t,UT[u.k],game.time,u.task,
    (x,y)=>nav.free(u.side,x,y)&&terrain.type(x,y)!=="bridge");
  if(!p||dist(u,p)<8)return false;
  moveUnit(u,p.x,p.y,dt);return true;
}
function engage(u,t,dt,mult){
  const def=UT[u.k],range=reach(def,t),d=dist(u,t);
  if(def.ranged||u.task==="hold"||d>range+110){
    if(d<=range){
      fight(u,t,mult);
      if(def.ranged&&foot(t)&&evadeThreat(u,t,dt)&&def.kite)u.feintUntil=game.time+.1;
    }
    else if(u.task!=="hold")moveUnit(u,t.x,t.y,dt);
    return;
  }
  const radius=range-4,count=Math.max(6,Math.floor(2*Math.PI*radius/21));
  const start=Math.round(Math.atan2(u.y-t.y,u.x-t.x)*count/(2*Math.PI));
  let spots=contacts.get(t);
  if(!spots){spots=[];contacts.set(t,spots)}
  let choice;
  for(let j=-1;j<count;j++){
    if(j===-1&&u.contact?.target!==t.id)continue;
    const a=j===-1?u.contact.angle:(start+(j%2?1:-1)*Math.ceil(j/2))*2*Math.PI/count;
    const x=t.x+radius*Math.cos(a),y=t.y+radius*Math.sin(a);
    if(!nav.free(u.side,x,y)||spots.some(p=>(p.x-x)**2+(p.y-y)**2<18**2))continue;
    choice={x,y,angle:a,target:t.id};spots.push(choice);break;
  }
  u.contact=choice;
  if(d<=range)fight(u,t,mult);
  if(choice&&(d>range||dist(u,choice)>5)){
    if(d>range&&u.route?.path.length===0)u.route=null;
    const a=Math.atan2(u.y-t.y,u.x-t.x);
    const delta=Math.atan2(Math.sin(choice.angle-a),Math.cos(choice.angle-a));
    if(Math.abs(delta)>1.1&&d<radius+45){
      const next=a+Math.sign(delta)*.85;
      const x=t.x+(radius+8)*Math.cos(next),y=t.y+(radius+8)*Math.sin(next);
      if(nav.free(u.side,x,y)){moveUnit(u,x,y,dt);return}
    }
    moveUnit(u,choice.x,choice.y,dt);
  }
  else if(!choice&&d>range+21)moveUnit(u,t.x,t.y,dt);
}
const contacts=new Map();
// 临时避险不改任务、货物及后续命令。每隔一小段时间重新评估逃生方向。
function avoidRaid(u,dt){
  if(u.task==="move"||u.task==="attack")return false;
  const now=game.time;
  if(now>=(u.riskAt||0)){
    u.riskAt=now+.25;
    const threat=nearestEnemyUnit(u,245,true);
    if(threat){
      const base=hqOf(u.side);
      let best=-Infinity,goal=null;
      const danger=game.units.filter(e=>e.side!==u.side&&e.hp>0&&e.k!=="worker"&&!UT[e.k].support&&dist(e,u)<410&&canSee(u.side,e));
      for(const r of [150,64,28])for(let i=0;i<12;i++){
        const dx=r*Math.cos(i*Math.PI/6),dy=r*Math.sin(i*Math.PI/6);
        const p={x:u.x+dx,y:u.y+dy};
        if(!nav.free(u.side,p.x,p.y)||!nav.free(u.side,u.x+dx*.5,u.y+dy*.5))continue;
        let safe=Infinity;
        for(const e of danger)safe=Math.min(safe,dist(p,e)-Math.min(140,UT[e.k].range*.5));
        const score=safe-(base?dist(p,base)*.38:0);
        if(score>best){best=score;goal=p}
      }
      u.escape={goal,until:now+2.5};
    }else if(u.escape&&now>=u.escape.until){
      // 危险仍在工地或回程路线上时，不反复冲回去。
      const dest=u.task==="gather"&&u.carry>0?hqOf(u.side):u.target;
      const blocked=dest?.hp>0&&game.units.some(e=>e.side!==u.side&&e.hp>0&&e.k!=="worker"&&!UT[e.k].support&&canSee(u.side,e)&&dist(e,dest)<235);
      if(!blocked){u.escape=null;u.route=null}
    }
  }
  if(!u.escape)return false;
  const p=u.escape.goal;
  if(p&&moveUnit(u,p.x,p.y,dt))u.escape.goal=null;
  return true;
}
// 待命守军以接敌前的位置为驻地。追击只计算离开射程的时间。
function defendPost(u,dt,mult){
  const def=UT[u.k],range=def.range,horse=mounted(u.k);
  const radius=def.ranged?Math.max(260,range+55):horse?285:240;
  const leash=def.ranged?110:horse?340:235;
  const post=u.guardPost??={x:u.x,y:u.y,chase:0};
  const close=nearestEnemyUnit(u,range+.1,true)||nearestEnemyUnit(u,range+.1);
  if(close){post.foe=close;post.chase=0;engage(u,close,dt,mult);return}
  if(!post.returning){
    let e=post.foe;
    if(!e||e.hp<=0||!canSee(u.side,e)){
      e=nearestEnemyUnit(u,post.rest>game.time?110:radius,true)||nearestEnemyUnit(u,120);
      post.chase=0;
    }
    if(e&&canSee(u.side,e)){
      const across=(post.x-terrain.river(post.y))*(e.x-terrain.river(e.y))<0;
      if(dist(post,e)<=leash+range&&dist(u,post)<leash&&post.chase<(horse?3:3.6)&&
        (!across||def.ranged||terrain.type(e.x,e.y)==="bridge"||terrain.type(post.x,post.y)==="bridge")){
        post.foe=e;post.chase+=dt;engage(u,e,dt,mult);return;
      }
    }
    post.foe=null;
    if(dist(u,post)>24)post.returning=true;
    else if(e)post.rest=game.time+2;
  }
  if(post.returning&&(dist(u,post)<18||moveUnit(u,post.x,post.y,dt))){
    post.returning=false;post.chase=0;post.rest=game.time+2;
  }
}
// 临时战术不写入命令队列。两军分别从可见情报中选人，先救险再侧击。
function coordinate(){
  const now=game.time;
  if(now<(game.nextCoordination||0))return;
  game.nextCoordination=now+.35;
  const bank=p=>Math.sign(p.x-terrain.river(p.y));
  const combat=u=>!u.routing&&u.k!=="worker"&&!UT[u.k].support&&!UT[u.k].siege;
  const rear=u=>UT[u.k].ranged||UT[u.k].support||UT[u.k].siege;
  const ready=u=>combat(u)&&!u.tactic&&!u.guardPost?.returning&&!(u.nextAssist>now)&&
    ["idle","advance","patrol"].includes(u.task)&&terrain.type(u.x,u.y)!=="bridge";
  function assign(u,kind,goal,duration,via){
    if(u.task==="idle")u.guardPost??={x:u.x,y:u.y,chase:0};
    u.tactic={kind,goal,via,until:now+duration,x:u.x,y:u.y};
    u.route=null;u.contact=null;
  }
  for(const side of ["player","enemy"]){
    const allies=game.units.filter(u=>u.hp>0&&u.side===side);
    const enemies=game.units.filter(e=>e.hp>0&&e.side!==side&&canSee(side,e));
    if(!enemies.length)continue;
    const fighters=allies.filter(combat);
    // 仅在后方有接应、退路能拉开距离时脱离，低血量不循环触发。
    for(const u of fighters){
      if(u.hp>u.maxHp*.55)u.withdrew=false;
      if(u.hp>u.maxHp*.23||u.withdrew||!["idle","advance","patrol"].includes(u.task)||now-u.attackedAt>3||!u.attackedBy)continue;
      const e=nearestEnemyUnit(u,255,true);
      if(!e)continue;
      let point,score=-Infinity;
      for(const a of allies){
        if(a===u||a.hp<a.maxHp*.45||bank(a)!==bank(u)||dist(a,u)>240||dist(a,e)<dist(u,e)+48)continue;
        if(a.k!=="medic"&&!combat(a))continue;
        const value=(a.k==="medic"?200:0)+dist(a,e)-dist(u,a)*.5;
        if(value>score){score=value;point={x:a.x,y:a.y}}
      }
      if(point){assign(u,"撤护",point,4);u.withdrew=true}
    }
    const available=fighters.filter(u=>ready(u)&&u.hp>u.maxHp*.3);
    if(!available.length)continue;
    const counts=new Map();
    for(const u of allies)if(u.tactic?.goal.id)counts.set(u.tactic.goal,(counts.get(u.tactic.goal)||0)+1);
    const urgent=a=>a.k==="worker"||rear(a)||a.tactic?.kind==="撤护";
    for(const ally of allies.sort((a,b)=>Number(urgent(b))-Number(urgent(a)))){
      if(ally.attackedBy&&now-ally.attackedAt>3)ally.attackedBy=null;
      const vulnerable=urgent(ally);
      const hit=ally.attackedBy;
      let foe=hit?.hp>0&&canSee(side,hit)&&dist(ally,hit)<300?hit:null;
      if(!foe&&vulnerable)foe=nearestEnemyUnit(ally,ally.k==="worker"?205:125,true);
      if(!foe||foe.k==="worker")continue;
      const limit=vulnerable?2:1;
      for(let n=counts.get(foe)||0;n<limit;n++){
        let best,cost=Infinity;
        for(const u of available){
          if(u===ally||u.tactic||bank(u)!==bank(foe)||dist(u,ally)>300||dist(u,foe)>320)continue;
          if(u.task!=="idle"&&dist(u,foe)>225)continue;
          if(u.guardPost&&dist(u.guardPost,foe)>330)continue;
          const d=dist(u,foe)+(rear(u)&&vulnerable?75:0)-(UT[u.k].vsHorse&&mounted(foe.k)?110:0)-(vulnerable&&UT[u.k].shield?65:0);
          if(d<cost){best=u;cost=d}
        }
        if(!best)break;
        assign(best,ally.k==="worker"?"救援":vulnerable?"护卫":"策应",foe,4.5);
        counts.set(foe,n+1);
      }
    }
    for(const u of available){
      if(u.tactic||!UT[u.k].charge||u.hp<u.maxHp*.5)continue;
      const front=nearestEnemyUnit(u,180,true);
      if(!front||rear(front)||!fighters.some(a=>a!==u&&!mounted(a.k)&&!rear(a)&&dist(a,front)<145))continue;
      let target,range=300;
      for(const e of enemies){
        if(!rear(e)||bank(e)!==bank(u)||dist(e,u)>=range||(counts.get(e)||0)>=2)continue;
        target=e;range=dist(e,u);
      }
      if(!target||range<60)continue;
      const dx=(target.x-u.x)/range,dy=(target.y-u.y)/range;
      let via,clearance=0;
      for(const sign of [-1,1]){
        const p={x:u.x+dx*range*.46-dy*sign*92,y:u.y+dy*range*.46+dx*sign*92};
        if(!nav.free(side,p.x,p.y)||bank(p)!==bank(u))continue;
        let gap=dist(p,front);
        for(const e of enemies)if(UT[e.k].stopsCharge)gap=Math.min(gap,dist(e,p),dist(e,target));
        if(gap>78&&gap>clearance){via=p;clearance=gap}
      }
      if(via){assign(u,"侧击",target,5,via);counts.set(target,(counts.get(target)||0)+1)}
    }
  }
}
function tacticalStep(u,dt,mult){
  const t=u.tactic,e=t.goal,retreat=t.kind==="撤护";
  if(game.time>=t.until||(!retreat&&(e.hp<=0||!canSee(u.side,e)||dist(t,e)>350||
     (t.x-terrain.river(t.y))*(e.x-terrain.river(e.y))<0))||
     (retreat&&u.hp>=u.maxHp*.55)){
    u.tactic=null;u.nextAssist=game.time+2;u.route=null;u.contact=null;
    if(u.guardPost){u.guardPost.foe=null;u.guardPost.returning=true}
    return false;
  }
  if(retreat){
    if(dist(u,e)>26)moveUnit(u,e.x,e.y,dt);
    else {const threat=nearestEnemyUnit(u,UT[u.k].range,true);if(threat)fight(u,threat,mult)}
  }else if(t.via){
    if(dist(u,t.via)<22||moveUnit(u,t.via.x,t.via.y,dt))t.via=null;
  }else engage(u,e,dt,mult);
  return true;
}
function updateUnits(dt) {
  cleanTraces();
  const hazards=game.buildings.filter(b=>b.trap||b.slowField);
  nav.sync(game.buildings);
  nav.separate(game.units,UT);indexTroops();contacts.clear();
  formations();
  const homes={player:hqOf("player"),enemy:hqOf("enemy")};
  for(const u of game.units){
    if(u.checkMoraleAt>game.time+.00001&&!(u.routing&&u.routUntil<=game.time))continue;
    morale.update(u,game.time,u.task,UT,visit=>{
      const sx=Math.floor(u.x/sectorSize),sy=Math.floor(u.y/sectorSize);
      for(let j=Math.max(0,sy-1);j<=Math.min(sectorRows-1,sy+1);j++){
        for(let i=Math.max(0,sx-1);i<=Math.min(sectorCols-1,sx+1);i++){
          const cell=j*sectorCols+i;
          for(const v of sectors[u.side][cell])visit(v,true);
          for(const v of sectors[u.side==="player"?"enemy":"player"][cell]){
            if((u.x-v.x)**2+(u.y-v.y)**2<=morale.radius**2&&canSee(u.side,v))visit(v,false);
          }
        }
      }
    },homes[u.side],(x,y)=>nav.free(u.side,x,y));
  }
  for(const u of game.units)if(u.hp>0&&u.k!=="worker"&&!(u.drillAt>game.time)){
    tactics.drill(u,factionOf(u.side),UT,visit=>{
      for(const v of sectorsNear(u))if((u.x-v.x)**2+(u.y-v.y)**2<=104**2)visit(v);
    },game.time);
  }
  coordinate();
  game.ruins=game.ruins.filter(b=>game.time-b.start<32);
  game.fallen=game.fallen.filter(u=>game.time-u.deadAt<1.2);
  const helpers=game.units.filter(u=>u.hp>0&&!u.routing&&UT[u.k].aura);
  const torches=game.units.filter(u=>u.hp>0&&UT[u.k].mark);
  const def=b=>spec(b.k,b.side),posts=game.buildings.filter(b=>b.side!=="neutral"&&b.built&&b.hp>0&&(def(b).rally||def(b).mark||def(b).cover));
  for(const u of game.units){
    u.working=null;u.helpers=null;
    const seenBy=torches.find(b=>b.side!==u.side&&dist(b,u)<UT[b.k].mark[0]);
    const glare=!seenBy&&posts.find(b=>b.side!==u.side&&def(b).mark&&dist(b,u)<def(b).mark[0]);
    u.exposed=seenBy?byTier(UT[seenBy.k].mark[1],seenBy):glare?def(glare).mark[1]:0;
    const shelter=posts.find(b=>b.side===u.side&&def(b).cover&&dist(b,u)<def(b).cover[0]);
    u.covered=shelter?def(shelter).cover[1]:0;
    const drum=posts.find(b=>b.side===u.side&&def(b).rally&&dist(b,u)<def(b).rally[0]);
    u.rallied=drum?def(drum).rally[1]:1;
    for(const b of helpers)if(b.side===u.side&&dist(u,b)<UT[b.k].range){
      const l=u.helpers??=[],i=l.findIndex(v=>v.k===b.k);
      if(i<0)l.push(b);else l[i]=b;
    }
  }
  const merit={},forge={};game.haste={};
  for(const side of ["player","enemy"]){
    const m=perk(side,"merit");
    merit[side]=m?1+m[1]*Math.min(m[2],Math.floor((side==="player"?game.kills:game.losses)/m[0])):1;
    forge[side]=perk(side,"forge");game.haste[side]=perk(side,"march");
  }
  for (const u of game.units) {
    if (u.hp <= 0) continue;
    u.cd = Math.max(0, u.cd - dt*aided(u,"rate")*(u.drill?.rate||1));
    u.slowT = Math.max(0, u.slowT - dt);
    const def = UT[u.k];
    fireTick(u);if(u.hp<=0)continue
    if(u.recoilStep&&Cavalry.reel(u,dt,(x,y)=>nav.free(u.side,x,y)))continue;
    for(const b of u.helpers||[]){const a=UT[b.k].aura;if(a.heal&&fits(u,a.who))u.hp=Math.min(u.maxHp,u.hp+byTier(a.heal,b)*dt)}
    if(u.routing){
      const p=u.retreatPoint;
      if(p&&dist(u,p)>9)moveUnit(u,p.x,p.y,dt);
      u.run=0;continue;
    }
    const nation=nationOf(u.side);
    const trained=techOn(u.side,"atk")&&fits(u,nation.tech.atk.who);
    const f=forge[u.side],myAtkMult=merit[u.side]*(trained?1.2:1)*(def.nearRiver&&riverGap(u.x,u.y)<365?def.nearRiver:1)*(f&&fits(u,f.who)?f.x:1);
    let dmgMult=myAtkMult*aided(u,"hit")*u.rallied*rankPower(u)*(u.swarm||1);
    if(nation.woods&&ambusher(u)&&terrain.type(u.x,u.y)==="forest")dmgMult*=nation.woods.hit;
    dmgMult*=gift(u,"hit")*(u.drill?.hit||1)*morale.attack(u);
    if(def.farm&&["idle","hold"].includes(u.task)&&!(u.walkUntil>game.time)&&!u.tactic){draw(u.side,"food",def.farm*dt);u.working=def.act?.[0]||null}
    // 陷阱触发
    if (u.k !== "worker") {
      for (const b of hazards) {
        if (b.side === u.side || !b.built) continue;
        if (b.trap && Math.hypot(u.x - b.x, u.y - b.y) < 28) { damage(u, 60, b.side); b.hp = 0; b.dead = true; break; }
        if (b.slowField && Math.hypot(u.x - b.x, u.y - b.y) < 36) u.slowT = Math.max(u.slowT, mounted(u.k)?1.5:.5);
      }
    }
    if (u.hp <= 0) continue;

    if(u.tactic&&tacticalStep(u,dt,dmgMult))continue;
    if(u.k==="worker"&&avoidRaid(u,dt))continue;
    // 采集
    if (u.task === "gather") {
      let node=u.target;
      if(!u.carry&&(!node||node.stock<=0)){
        const fresh=nextDeposit(u,node?.node);
        if(!fresh){finish(u);continue}
        execute(u,{task:"gather",target:fresh});node=fresh;
      }
      if (u.carry>0) {
        let store,range=Infinity;
        for(const b of game.buildings){
          if(b.hp<=0||b.side!==u.side||!b.built||!["hq","goldvault","grainvault","vault"].includes(b.k))continue;
          const d=dist(u,b);
          if(d<range){range=d;store=b}
        }
        if (store && dist(u,store)<62) {
          if(u.side==="player")row("worker").cargo+=u.carry;else if(duel())rivalRow("worker").cargo+=u.carry;
          addRes(u.side, u.carryKind === "gold" ? u.carry : 0, u.carryKind === "food" ? u.carry : 0);
          earn(u,5);u.carry=0;u.carryKind=null;u.cargoOre=null;
        } else if(store) moveUnit(u,store.x,store.y+(u.y<store.y?-44:44),dt);
      } else {
        if (dist(u,node)<62) {
          u.working=node.node==="gold"?"mine":"reap";u.gatherT += dt*bonusOf(u.side,"gather")*near(u,"vault","gatherNear");
          if (u.gatherT >= 1.0) { 
            u.gatherT=0;u.carry=Math.min(node.stock,deposits[node.ore].load*aiLoadRate(u.side));u.carryKind=node.node;
            u.cargoOre=node.ore;node.stock-=u.carry;
            if(!node.stock){
              u.flash="采尽";u.flashEnd=game.time+2;
              if(u.side==="player")toast(deposits[node.ore].name+"已采尽 · "+(nextDeposit(u,node.node)?"转往下一处":"请探索新产地"));
            }
           }
        } else moveUnit(u,node.x,node.y+(u.y<node.y?-44:44),dt);
      }
      continue;
    }
    if(u.task==="repair"){
      const b=u.target;
      if(!b||b.hp<=0||b.hp>=b.maxHp||b.side!==u.side){finish(u);continue}
      if(dist(u,b)>91){moveUnit(u,b.x,b.y,dt);continue}
      u.face=b.x<u.x?-1:1;
      const amount=Math.min(24*dt*near(b,"logistics","buildNear"),b.maxHp-b.hp,getGold(u.side)*10);
      if(amount<=0){if(!u.waitGold&&u.side==="player")toast("维修等待金币");u.waitGold=true;continue}
      u.waitGold=false;u.working="repair";cue("hammer",u);b.repaired=game.time;
      if(u.side==="player")game.record.repairs+=amount;else if(duel())game.rival.repairs+=amount;
      pay(u.side,{gold:amount/10});b.hp=Math.min(b.maxHp,b.hp+amount);
      if(b.hp>=b.maxHp){earn(u,10);finish(u);if(u.side==="player")toast(spec(b.k,b.side).name+" 已修复")}
      continue;
    }
    // 施工
    if (u.task === "build") {
      const b = u.target;
      if (!b || b.hp <= 0 || b.built) { finish(u); continue; }
      if (Math.hypot(u.x - b.x, u.y - (b.y + 24)) < 38) {
        u.working="build";cue("hammer",u);u.face=b.x<u.x?-1:1;b.worked=game.time;
        const delta=Math.min(1-b.progress,def.build*near(b,"logistics","buildNear")*(spec(b.k,b.side).quick||1)*bonusOf(u.side,"buildSpeed")*dt/Math.max(180,b.maxHp/4));
        b.progress+=delta;b.hp=Math.min(b.maxHp,b.hp+.95*b.maxHp*delta);
        if(b.progress>=1){
          earn(u,35);b.built=true;b.progress=1;
          game.effects.push({kind:"ring",x:b.x,y:b.y,r:18,max:80,t:0,dur:.65,color:"#ffde88"});
          if(b.maxHp-b.hp<.001)b.hp=b.maxHp;
          finish(u);
          if (b.side === "player") { beep(620, 0.1, 0.035); toast(spec(b.k,b.side).name + " 建造完成"); }
        }
      } else moveUnit(u, b.x, b.y + 24, dt);
      continue;
    }
    if(u.task==="attack"&&u.target&&!canSee(u.side,u.target)){finish(u);continue}
    if(def.support){
      if(u.task!=="move"||u.k==="medic")support(u);
      if(u.k==="medic"&&u.task!=="move"&&evadeThreat(u,nearestEnemyUnit(u,98,true),dt))continue;
      const attack=u.task==="attack";
      if(attack&&!(u.target?.hp>0)){finish(u);continue}
      if(attack||u.squad&&u.task!=="move"){
        const foe=attack?u.target:nearestEnemyUnit(u,275)||nearestEnemyBuilding(u,250);
        const guard=MarchController.escort(u.squad,game.time,foe,attack);
        if(guard){
          if(guard.stop)finish(u);
          else if(dist(u,guard)>17)moveUnit(u,guard.x,guard.y,dt);
          continue;
        }
      }
    }
    // 攻击指定目标
    if (u.task === "attack" && u.target && u.target.hp > 0) {
      engage(u,u.target,dt,dmgMult);
      continue;
    }
    if (u.task === "attack") {finish(u);continue;}
    // 普通移动不追敌
    if (!def.support&&u.k !== "worker" && u.task!=="move") {
      if(u.task==="idle"&&!def.siege){defendPost(u,dt,dmgMult);continue}
      const aggro = u.task==="hold"?def.range+0.1:def.ranged ? def.range + 70 : 140;
      const foe = def.siege
        ? (nearestEnemyBuilding(u, u.task==="hold"?def.range+34:aggro) || nearestEnemyUnit(u, aggro))
        : (nearestEnemyUnit(u, aggro) || (["advance","patrol","hold"].includes(u.task) ? nearestEnemyBuilding(u, u.task==="hold"?def.range+34:aggro) : null));
      if (foe) {
        if(!def.siege&&UT[foe.k]&&["advance","patrol"].includes(u.task)&&dist(u,foe)>def.range){
          const chase=u.pursuit??={x:u.x,y:u.y,start:game.time};
          if(game.time-chase.start<3.5&&dist(u,chase)<(mounted(u.k)?320:215)){
            engage(u,foe,dt,dmgMult);continue;
          }
          // 目标持续拉扯时沿原路线前进，不打断巡逻或追加命令。
        }else{
          u.pursuit=null;engage(u,foe,dt,dmgMult);continue;
        }
      }else u.pursuit=null;
    }
    if (["move","advance","patrol"].includes(u.task) && moveUnit(u,u.tx,u.ty,dt)){
      if(u.task==="patrol"&&!u.orders?.length){
        [u.tx,u.origin.x]=[u.origin.x,u.tx];[u.ty,u.origin.y]=[u.origin.y,u.ty];
        [u.squad,u.origin.squad]=[u.origin.squad,u.squad];[u.lane,u.origin.lane]=[u.origin.lane,u.lane];
      }else finish(u);
    }
  }
  game.units = game.units.filter(u => u.hp > 0);
  game.buildings = game.buildings.filter(b => !b.dead && b.hp > 0 || b.node);
}

// 野外目标独立于农夫采集点。问号只给出位置，双方分别记录最后一次目击。
const fieldKinds={
 mine:["金脉","goldmine","共 1200 金 · 每秒 +2"],
 food:["粮仓","grainvault","共 1200 粮 · 每秒 +2"],
 watch:["望楼","beacon","照亮渡口周边"],
 relic:["遗迹","academy","一次 +120 金、60 粮"],
 camp:["流民营","house","救援 1 名农夫"]
};
function frontier(){
 const sites=[];
 for(const [kind,x,y] of [["mine",1050,205],["food",1360,1416],["watch",1460,550],["relic",1500,112],["camp",1010,1435]]){
  for(const flip of [false,true]){
   const [name,art,bonus]=fieldKinds[kind];
   const landmark={mine:"山麓",food:"河湾",watch:"桥畔",camp:"林外",relic:"古道"}[kind];
   sites.push({kind,name,art,bonus,landmark,x:flip?WORLD_W-x:x,y:flip?WORLD_H-y:y,
     duration:kind==="camp"||kind==="relic"?3:6,owner:null,claim:null,progress:0});
  }
 }
 return sites;
}
const supplied=p=>p.owner&&!p.claim&&!p.contested;
function fieldSight(p){
 if(p.done||!supplied(p))return 0;
 if(p.kind!=="watch")return 132;
 const bridge=game.bridges[p.y<WORLD_H/2?0:1];
 return bridge&&supplied(bridge)&&bridge.owner===p.owner?640:465;
}
function fieldTick(dt){
 const r=game.record;
 for(const p of game.fields){
  if(p.done&&p.spent)continue;
  let left=false,right=false;
  if(!p.done)for(const u of game.units){
   if(u.hp<=0||u.routing||u.k==="worker"||UT[u.k].support||Math.abs(u.x-p.x)>98||dist(u,p)>98)continue;
   if(u.side==="player")left=true;else right=true;
  }
  const eye=left||game.vision?.visible(p)||p.owner==="player";
  if(eye){
   if(!p.found&&!p.done&&game.time>2)toast("发现"+p.name+" · 驻留 "+p.duration+" 秒 · "+p.bonus);
   p.found=true;p.lastOwner=p.owner;p.spent=!!p.done;
  }
  if(right||game.eastVision?.visible(p)){p.scanned=true;p.report=p.owner;p.empty=!!p.done}
  if(p.done)continue;
  if(p.owner==="player"&&right&&!p.claim&&!p.contested){
    toast((p.y<WORLD_H/2?"北线":"南线")+p.name+"遇袭 · 增援可保住据点");
    if(!game.alarm?.base||game.alarm.until<=game.time)game.alarm={x:p.x,y:p.y,field:p.name,until:game.time+6};
  }
  p.contested=left&&right;
  const side=left===right?null:left?"player":"enemy";
  if(side&&side!==p.owner){
   if(p.claim!==side){p.claim=side;p.progress=0}
   p.progress+=dt;
   if(p.progress+1e-7>=p.duration){
    const mine=side==="player",lost=p.owner==="player";
    if(p.kind==="camp"&&reserved(side)>=popCap(side)){
     if(mine&&!p.full)toast("人口已满 · 建民居后再救援");
     p.full=true;p.progress=p.duration;continue;
    }
    p.done=p.duration===3;
    if(p.kind==="camp"){
     const u=makeUnit("worker",side,p.x,p.y);
     game.units.push(u);assignIdleWorkers(side);
     if(mine){row("worker").count++;r.saved++}
    }
    if(p.kind==="relic"){
     addRes(side,120,60);
     if(mine){r.fieldGold+=120;r.fieldFood+=60}
    }
    p.owner=p.done?null:side;p.claim=null;p.progress=0;
    if(mine||lost||eye){p.lastOwner=p.owner;p.spent=p.done}
    if(!mine||p.report==="enemy"){p.report=p.owner;p.empty=p.done}
    if(!mine&&duel()){game.rival.captures++;if(p.kind==="camp"){rivalRow("worker").count++;game.rival.saved++}if(p.kind==="relic"){game.rival.fieldGold+=120;game.rival.fieldFood+=60}}
    if(mine){r.captures++;toast(p.name+" · "+p.bonus)}
    else if(lost)toast((p.y<WORLD_H/2?"北线":"南线")+p.name+"失守 · 可反夺");
   }
  }else if(!p.contested){p.claim=null;p.progress=0;p.full=false}
  if(supplied(p)){
   const amount=Math.min(p.reserve??1200,2*dt);
   const gold=p.kind==="mine"?amount:0,food=p.kind==="food"?amount:0;
   if(gold||food){
     p.reserve=(p.reserve??1200)-amount;
     if(!p.reserve){p.done=true;p.spent=true;p.empty=true}
   }
   addRes(p.owner,gold,food);
   if(p.owner==="enemy"&&duel()){game.rival.fieldGold+=gold;game.rival.fieldFood+=food}
   if(p.owner==="player"){r.fieldGold+=gold;r.fieldFood+=food}
   if(p.done)p.owner=null;
  }
 }
}
function drawFields(){
 for(const p of game.fields){
  if(!p.found||p.spent)continue;
  const x=cam.x+p.x*cam.zoom,y=cam.y+p.y*cam.zoom,s=cam.zoom;
  if(x<-90||x>fieldWidth+90||y<-44||y>H+130)continue;
  const live=game.vision.visible(p)||p.owner==="player";
  const color=p.lastOwner==="player"?"#a5efcd":p.lastOwner?"#ff987d":"#ffdf91";
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.arc(0,0,98*s,0,Math.PI*2);
  ctx.fillStyle="#553d1829";ctx.fill();ctx.strokeStyle=color;ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([]);
  const im=imgs[p.art],h=terrain.tiger&&p.kind==="watch"?157*s:70*s,w=h*im.width/im.height;
  if(im.width&&!(terrain.tiger&&p.kind==="watch"))ctx.drawImage(im,-w/2-40*s,-h-9*s,w,h);
  const label=p.name+" · "+(!live?"旧报":p.contested?"争夺中":p.claim?
    (p.progress>=p.duration?"人口满":(p.claim==="player"?"我":"敌")+Math.ceil(p.duration-p.progress)+"秒"):
    p.lastOwner==="player"?(fieldSight(p)===640?"联防":"我军"):p.lastOwner?"敌军":p.duration+"秒");
  ctx.translate(0,-h-20);ctx.font="bold 12px sans-serif";ctx.textAlign="center";
  const width=ctx.measureText(label).width+18;
  ctx.fillStyle="#19261fef";ctx.fillRect(-width/2,-12,width,24);
  ctx.fillStyle=color;ctx.fillText(label,0,4);
  if(live&&p.claim){ctx.fillStyle=p.claim==="player"?"#a5efcd":"#ff987d";ctx.fillRect(-width/2,10,width*p.progress/p.duration,3)}
  ctx.restore();
 }
}

function bridgeSupply(dt){
  if(duel()&&game.bridges.every(p=>p.owner==="enemy"&&!p.contested&&!p.claim))game.rival.both+=dt;
  if(game.bridges.every(p=>p.owner==="player"&&!p.contested&&!p.claim))game.record.both+=dt;
  for(const p of game.bridges){
    let left=false,right=false;
    for(const u of game.units){
      if(u.hp<=0||u.routing||u.k==="worker"||UT[u.k].support||dist(u,p)>158)continue;
      if(u.side==="player")left=true;else right=true;
      if(left&&right)break;
    }
    p.contested=left&&right;
    const claim=left===right?null:left?"player":"enemy";
    if(game.noticeBridge===p&&(p.contested||claim&&claim!==p.owner)){
      $("toast").style.display="none";game.noticeBridge=null;
    }
    if(claim&&claim!==p.owner){
      if(p.claim!==claim){p.claim=claim;p.progress=0}
      p.progress+=dt;
      if(p.progress>=8){
        if(claim==="player")game.record.taken++;else if(duel())game.rival.taken++;
        p.owner=claim;p.claim=null;p.progress=0;
        toast(p.name+(claim==="player"?(p.supply>0?"已占领 · 剩余 "+Math.ceil(p.supply)+" 秒补给":"已占领 · 补给已尽"):"补给被敌军夺取"),p);
      }
    }else if(!p.contested){
      p.progress=Math.max(0,p.progress-dt*2);
      if(!p.progress)p.claim=null;
    }
    if(p.owner&&!p.contested&&!p.claim){
      const paid=Math.min(p.supply,dt);
      p.supply-=paid;
      if(p.owner==="player")game.record.bridgeTime+=paid;else if(duel())game.rival.bridgeTime+=paid;
      addRes(p.owner,1.5*paid,paid);
    }
  }
}
// 被动收入共用一份有限储备，取完为止。
function draw(side,kind,amount){
  const pool=game.reserves[side],value=Math.min(pool[kind],amount);
  pool[kind]-=value;addRes(side,kind==="gold"?value:0,kind==="food"?value:0);
}
function updateBuildings(dt) {
  fieldTick(dt);bridgeSupply(dt);
  const menders=game.units.filter(u=>u.hp>0&&UT[u.k].aura?.mend);

  for (const b of game.buildings) {
    if (b.side === "neutral"||b.hp<=0) continue;
    fireTick(b);if(b.hp<=0)continue;
    const def=spec(b.k,b.side);
    if(b.built&&(b.k==="logistics"||b.k==="beacon")&&game.time>=(b.pulse||0)){
      b.pulse=game.time+1;
      if(def.heal)for(const u of game.units)if(u.side===b.side&&u.hp>0&&u.k!=="siege"&&dist(b,u)<=def.heal[0])u.hp=Math.min(u.maxHp,u.hp+def.heal[1]);
      const watch=def.watch;
      if(watch&&b.side==="player"&&game.units.some(u=>u.side==="enemy"&&u.hp>0&&dist(b,u)<watch[0]&&seen(u))&&game.time>=(b.warn||0)){
        b.warn=game.time+15;toast(watch[1]+"示警 · 敌军靠近");game.alarm={x:b.x,y:b.y,until:game.time+6,field:watch[1]}
      }
    }
    if(b.built){
      // 筑城卒和本国后勤修缮城防。
      const wright=menders.find(u=>u.side===b.side&&dist(u,b)<UT[u.k].range);
      const mend=(wright?byTier(UT[wright.k].aura.mend,wright):0)+(def.cat==="def"?perk(b.side,"mend"):0);
      if(mend&&b.hp<b.maxHp&&!b.trap)b.hp=Math.min(b.maxHp,b.hp+mend*dt);
      // 被动收入。商市按产业、关市按控制的桥、钱庄按存款生利，都从有限储备里出。
      if(def.income?.gold)draw(b.side,"gold",def.income.gold*dt);
      if(def.income?.food)draw(b.side,"food",def.income.food*dt);
      if(def.market)draw(b.side,"gold",def.market*dt*Math.min(6,game.buildings.filter(v=>v.side===b.side&&v.built&&v.hp>0&&spec(v.k,v.side).cat==="eco").length));
      if(def.toll)draw(b.side,"gold",def.toll*dt*game.bridges.filter(p=>p.owner===b.side&&!p.contested&&!p.claim).length);
      if(def.interest)draw(b.side,"gold",Math.min(def.interest[1],getGold(b.side)*def.interest[0])*dt);
    }
    // 训练队列
    // 手动队列优先，空闲时只支付下一名的费用。
    if(b.built&&b.hp>0&&b.repeatUnit&&!b.queue.length&&game.time>=b.retryAt){
      const d=UT[b.repeatUnit];
      b.retryAt=game.time+.4;
      if(canAfford(b.side,costOf(b.side,b.repeatUnit))&&reserved(b.side)+d.pop<=popCap(b.side))
        queueUnit(b.repeatUnit,b);
    }
    if (b.built && b.queue.length) {
      b.queueTime += dt*reinforcement(b)*aiTrainRate(b.side);
      const need = trainSeconds(b.queue[0]);
      if (b.queueTime >= need) {
        b.queueTime = 0;
        const k = b.queue.shift();
        const p = spawnPos(b);
        const u = makeUnit(k, b.side, p.x, p.y);
        game.units.push(u);
        if(b.side==="player")row(k).count++;else if(duel())rivalRow(k).count++;
        if(b.rally)issue(u,{task:"move",...b.rally});
        else if(k==="worker")assignIdleWorkers(b.side);
        if (b.side === "player"&&!b.repeatUnit&&!mode&&!buildMode) { beep(520, 0.07, 0.03); toast(nameOfUnit("player", k) + " 训练完成"); }
      }
    }
    // 防御塔 / 投石机
    if (b.built && def.range && def.dmg) {
      b.cd = Math.max(0, (b.cd || 0) - dt);
      if (b.cd <= 0) {
        let foe = null, bd = def.range;
        if (def.siege) {
          foe = game.buildings.filter(o => o.side !== b.side && o.side !== "neutral" && o.built && o.hp > 0 && canSee(b.side,o))
            .sort((a,c) => Math.hypot(a.x-b.x,a.y-b.y) - Math.hypot(c.x-b.x,c.y-b.y))[0];
          if (foe && Math.hypot(foe.x-b.x,foe.y-b.y) > def.range) foe = null;
        } else {
          for (const u of game.units) {
            if (u.side === b.side || u.hp <= 0 || !canSee(b.side,u)) continue;
            const d = Math.hypot(u.x-b.x,u.y-b.y);
            if (d < bd) { bd = d; foe = u; }
          }
        }
        if (foe) {
          b.cd = def.rate/near(b,"beacon","volley");
          const mult = bonusOf(b.side, "siegeDmg");
          fireProjectile(b, foe, def.dmg * mult, b.side, {
            splash: def.splash, siege: def.siege, slow: def.slow,
            speed: def.siege ? 210 : def.gun ? 900 : 420,
            color: def.magic ? "#9ad7f0" : (def.siege ? "#c8a878" : (b.side === "player" ? "#f3d89b" : "#e07b64"))
          });
        }
      }
    }
  }
}

function updateProjectiles(dt) {
  for (const p of game.projectiles) {
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
    const step = p.speed * dt;
    if (d <= step + 4) { p.x = p.tx; p.y = p.ty; applyHit(p); p.done = true; }
    else { p.x += dx / d * step; p.y += dy / d * step; }
  }
  game.projectiles = game.projectiles.filter(p => !p.done);
  for (const e of game.effects) { e.t += dt; if (e.t >= e.dur) e.done = true; }
  game.effects = game.effects.filter(e => !e.done);
}

// ==================== AI ====================
function canSee(side,o){
  return side==="player"?seen(o):(game.eastVision?game.eastVision.visible(o):!!game.command?.visible.has(o.id))&&!hiddenCamp(o);
}
function observeBattle(){
  const a=game.command??={visible:new Set(),memory:new Map(),nextRaid:game.rules.raid,nextWave:game.rules.wave,
    nextScout:0,production:0,route:0,pressure:[0,0]};
  const eyes=[];
  for(const o of [...sideUnits("enemy"),...sideBuildings("enemy")]){
    if(o.hp<=0||BT[o.k]&&!o.built)continue;
    let radius=BT[o.k]?sightOf(o):eyesOf(o.k);
    if(UT[o.k]&&terrain.type(o.x,o.y)==="forest")radius*=.75;
    eyes.push({x:o.x,y:o.y,r2:radius*radius});
  }
  for(const p of game.fields)if(p.owner==='enemy'&&fieldSight(p))eyes.push({x:p.x,y:p.y,r2:fieldSight(p)**2});
  const spotted=o=>eyes.some(v=>(v.x-o.x)**2+(v.y-o.y)**2<=v.r2);
  for(const p of game.fields)if(spotted(p)){p.scanned=true;p.report=p.owner;p.empty=p.done}
  for(const b of game.buildings)if(b.node&&spotted(b))(b.discovered??={}).enemy=true;
  a.visible.clear();
  for(const o of [...sideUnits("player"),...sideBuildings("player")]){
    if(o.hp<=0||!spotted(o)||hiddenCamp(o))continue;
    a.visible.add(o.id);
    a.memory.set(o.id,{k:o.k,x:o.x,y:o.y,time:game.time});
  }
  for(const [id,m] of a.memory){
    if(!a.visible.has(id)&&(spotted(m)||game.time-m.time>(BT[m.k]?120:m.k==="worker"?22:14)))a.memory.delete(id);
  }
  return a;
}
// 只改变电脑的决策。建造和训练与玩家共用资源、人口、工时及军营限制。
function mobilize(a,hq,workers,army,bs,observed,intruder){
  const r=game.rules,now=game.time,S="enemy",hard=advancedAI();
  const count=k=>bs.filter(b=>b.k===k).length;
  const pop=reserved(S),cap=popCap(S),queued=bs.flatMap(b=>b.queue);
  const jobs=bs.filter(b=>!b.built);
  const safe=w=>!w.escape&&!w.carry&&(w.task==="gather"||w.task==="idle");
  for(const site of jobs){
    if(workers.some(w=>w.target===site||w.orders?.some(o=>o.target===site)))continue;
    const w=workers.filter(safe).sort((v,w)=>dist(v,site)-dist(w,site))[0];
    if(w)issue(w,{task:"build",target:site},false);
  }
  if(workers.some(w=>w.task==="idle"))assignIdleWorkers(S);
  if(workers.length+hq.queue.length<r.workers&&!hq.queue.length&&pop<cap&&
    (workers.length<8||count("barracks")||game.enemyGold>350))queueUnit("worker",hq);

  // 侦察资源区。没有目击时只派人去查看，不读取该地库存。
  const controlsCrossing=hard&&game.bridges.some(p=>p.owner===S&&!p.claim&&!p.contested);
  const nodes=game.buildings.filter(b=>b.node&&(b.x>1664||controlsCrossing)&&b.discovered?.enemy&&b.stock>0);
  const gold=nodes.filter(b=>b.node==="gold"),food=nodes.filter(b=>b.node==="food");
  const safeNode=b=>!observed.some(m=>m.time>now-9&&dist(m,b)<270);
  if(now>=(a.surveyAt??r.survey)&&workers.length>=6){
    const route=[[15,11],[14,6],[17,2],[17,11]];
    const goal=route.find(([x,y])=>!game.buildings.some(b=>b.gx===x&&b.gy===y&&b.node&&b.discovered?.enemy));
    const w=workers.find(safe);
    if(goal&&w&&!intruder&&!workers.some(v=>v.surveyUntil>now&&v.task==="move")){
      w.surveyUntil=now+23;
      cmdMove([w],tileCX(goal[0])+75,tileBY(goal[1])+42);
      a.surveyAt=now+14;
    }else if(!goal)a.surveyAt=Number.MAX_SAFE_INTEGER;
  }
  const stores=bs.filter(b=>b.built&&["hq","goldvault","grainvault","vault"].includes(b.k));
  if(now>=(a.assignAt||0)){
    a.assignAt=now+2;
    if(controlsCrossing){
      for(const w of workers)if(w.task==="idle"&&!w.escape){
        const node=nextDeposit(w,game.enemyFood<450?"food":"gold",true);
        if(node&&safeNode(node))issue(w,{task:"gather",target:node},false);
      }
    }
    const gathering=workers.filter(w=>w.task==="gather"&&!w.escape);
    const wanted=Math.max(1,Math.ceil(gathering.length*(game.enemyFood<450 ? .46 : game.enemyFood>1400 ? .18 : .31)));
    let farmers=gathering.filter(w=>w.target?.node==="food").length;
    const loads=new Map();
    for(const w of gathering)loads.set(w.target,(loads.get(w.target)||0)+1);
    const rates=new Map(nodes.map(n=>[n,safeNode(n)?deposits[n.ore].load/(85+Math.min(...stores.map(b=>dist(b,n)))):0]));
    for(const w of gathering){
      if(w.carry||w.working||w.nextMine>now)continue;
      const was=w.target?.node==="food";
      const useFood=was?farmers<=wanted:farmers<wanted;
      let best=null,score=0;
      for(const n of useFood?food:gold){
        const value=rates.get(n)/(1+.15*(loads.get(n)||0))*(n===w.target?1.4:1);
        if(value>score){score=value;best=n}
      }
      if(best&&best!==w.target){
        farmers+=Number(useFood)-Number(was);
        loads.set(w.target,loads.get(w.target)-1);loads.set(best,(loads.get(best)||0)+1);
        issue(w,{task:"gather",target:best},false);w.nextMine=now+18;
      }
    }
  }
  // 提前留出人口，外围仓库随勘探结果安排。按缺口扩建，允许同时施工。
  let reserve=0;
  const pending=cap+jobs.filter(b=>b.k==="house").reduce((total,b)=>total+spec(b.k,S).pop,0);
  const needHouse=pending-pop<Math.min(army.length<6?3:r.margin,Math.max(0,r.target-army.length+1));
  const plan=[];
  const want=(k,x,y,n=1)=>{if(count(k)<n)plan.push([k,x,y])};
  if(needHouse)plan.push(["house",23,7]);
  want("barracks",19,5);
  for(const n of nodes.filter(n=>n.ore!=="copper"&&n.ore!=="grain"&&safeNode(n)).sort((a,b)=>deposits[b.ore].load-deposits[a.ore].load)){
    if(!bs.some(b=>["goldvault","grainvault","vault"].includes(b.k)&&dist(n,b)<350))
      plan.push([n.node==="food"?"grainvault":"goldvault",n.gx,n.gy]);
  }
  want("rangeCamp",20,6);
  if((hard&&army.length>=3)||(game.level==="normal"&&army.length>=6))want("barracks",19,8,2);
  if(!hard||army.length>=7)want("stable",21,4);
  want("goldvault",20,3);
  if(army.length>=3||intruder)want("tower",17,4);
  if(army.length>=5){
    want("workshop",spec("workshop",S).waterside?14:20,7);
    want("barracks",19,8,Math.min(r.camps,2+Math.floor(army.length/(hard?16:34))));
    want("academy",21,8);
    want("grainvault",23,7);
    want("logistics",19,4);
    want("tower",17,7,2);
    want("ballista",17,5);
    want("gate",18,5);
    want("guild",21,6);
    want("beacon",16,6);
    want("vault",spec("vault",S).waterside?14:22,3);
    want("trap",16,7);want("barricade",16,4);
    if(army.length>15)want("rangeCamp",19,9,Math.min(hard?5:3,r.camps-1));
    for(const [k,x,y] of ENEMY_BASE)if(k==="wall"&&canPlace(k,x,y,S))plan.push([k,x,y]);
  }
  if(workers.length&&jobs.length<r.jobs&&now>=(a.buildAt||0)){
    for(const [k,x,y] of plan){
      const cost=spec(k,S).cost;
      if(!canAfford(S,cost)){
        if(k==="house"||k==="barracks"&&!count("barracks")){reserve=cost.gold;break}
        continue;
      }
      if(game.level!=="easy"&&!intruder&&army.length<(hard?10:8)&&game.enemyGold<cost.gold+105&&!["house","barracks","rangeCamp"].includes(k))continue;
      const pos=aiPlot(k,x,y);
      if(pos&&atTile(x,y)?.node&&Math.hypot((x-pos[0])*TW,(y-pos[1])*TH)>=350)continue;
      if(!pos)continue;
      if(queueBuild(k,...pos,S)){a.buildAt=now+r.buildGap;break}
    }
  }
  if(needHouse)reserve=Math.max(reserve,150);
  if(!intruder&&army.length>=8&&bs.some(b=>b.k==="academy"&&b.built)&&!game.enemyAtkLv){
    const key=game.enemyDefLv?"atk":"def";
    if(game.enemyGold>=reserve+techCost[key].gold)doUpgrade(bs.find(b=>b.k==="academy"&&b.built),key);
    else if(army.length>=(hard?24:15))reserve+=techCost[key].gold;
  }
  if(now<(a.trainAt||0)||army.length+queued.filter(k=>k!=="worker").length>=r.target)return;
  const roster=army.map(u=>u.k).concat(queued),counts={};
  for(const k of roster)counts[k]=(counts[k]||0)+1;
  const num=k=>counts[k]||0,{ai}=nationOf(S);
  const horses=observed.filter(m=>mounted(m.k)).length,bows=observed.filter(m=>UT[m.k].ranged).length;
  const heavy=observed.filter(m=>UT[m.k].heavy||UT[m.k].shield).length;
  let slots=cap-reserved(S),left=r.target-roster.filter(k=>k!=="worker").length;
  const bars=bs.filter(b=>b.built&&camps.includes(b.k)&&!b.queue.length);
  // 精锐按编制补充，预留攻城、医疗和反骑兵名额。后期以低价步兵守线。
  for(const b of bars.sort((v,w)=>(v.k==="workshop"?-1:0)-(w.k==="workshop"?-1:0))){
    if(!left||slots<1)break;
    const n=army.length,needs=[];
    const add=(k,limit)=>{if(num(k)<limit)needs.push(k)};
    if(now>=a.nextScout)add("scout",1);
    if(n>=5)add("siege",Math.min(r.siege,1+Math.floor(n/40)));
    if(game.level!=="easy"){
      add("pike",Math.ceil(horses*1.2));add(ai.armor||"crossbow",Math.ceil(heavy*.75));
      add("cavalry",Math.ceil(bows*.5));add("infantry",Math.ceil(bows*.7));
    }
    if(hard&&n>=4)for(const [k,per] of ai.corps)add(k,Math.ceil(n/per));
    add("infantry",2+n*.08);add("pike",1+n*.06);add("archer",2+n*.12);
    if(n>=4)add("medic",Math.ceil(n/29));
    if(n>=8)for(const [k,per] of ai.aides)add(k,Math.ceil(n/per));
    add("cavalry",1+n*.018);
    if(!hard&&n>=6&&n<114){
      for(const [k,per] of ai.corps)add(k,Math.ceil(n/per));
    }
    needs.push("swordsman");
    const pool=recruits(b);
    const choice=needs.find(k=>pool.includes(k)&&UT[k].pop<=slots&&canAfford(S,costOf(S,k))&&
      game.enemyGold-costOf(S,k).gold>=(intruder||army.length<2?0:reserve));
    if(choice&&queueUnit(choice,b)){
      counts[choice]=num(choice)+1;slots-=UT[choice].pop;left--;
      if(choice==="scout")a.nextScout=now+r.scout;
      a.trainAt=now+r.trainGap;
      if(game.level==="easy")break;
    }
  }
}
function aiPlot(k,x,y){
  let best,score=Infinity;
  for(let gy=0;gy<ROWS-1;gy++)for(let gx=14;gx<COLS;gx++){
    const d=Math.abs(gx-x)+Math.abs(gy-y);
    if(k!=="house"&&d>4)continue;
    const cost=k==="house"?Math.abs(gx-24)+Math.abs(gy-6)*.45+(gx>=17&&gx<=21&&gy>=3&&gy<=9?16:0):d;
    if(cost>=score||!canPlace(k,gx,gy,"enemy"))continue;
    best=[gx,gy];score=cost;
  }
  return best;
}
function aiThink() {
  const S="enemy",hq=hqOf(S);if(!hq||gameOver||duel())return;
  const gold=game.enemyGold,bs=sideBuildings(S),all=sideUnits(S);
  const workers=all.filter(u=>u.k==="worker"),army=all.filter(u=>u.k!=="worker");
  const a=observeBattle(),now=game.time;
  const known=[...a.memory.values()],visible=sideUnits("player").filter(u=>a.visible.has(u.id));
  const observed=known.filter(m=>UT[m.k]&&m.k!=="worker");
  const posts=terrain.bridges.map(y=>({x:terrain.river(y)+140,y}));
  const hard=advancedAI(),hell=game.level==="hell",easy=game.level==="easy";
  a.pressure=posts.map(p=>known.reduce((n,m)=>n+(dist(p,m)<520?(UT[m.k]?.pop||0)+(BT[m.k]?.dmg?5:0):0),0));
  const weak=a.pressure[0]===a.pressure[1]?a.route%2:a.pressure[0]<a.pressure[1]?0:1;
  const threats=visible.filter(v=>v.k!=="worker"&&(dist(v,hq)<570||
    hard&&v.x>terrain.river(v.y)&&workers.some(w=>dist(w,v)<235)));
  threats.sort((v,w)=>dist(v,hq)-dist(w,hq));
  const intruder=threats[0];
  const siegeThreat=visible.filter(v=>v.k==="siege"&&dist(v,hq)<1010)
    .sort((v,w)=>dist(v,hq)-dist(w,hq))[0];
  if(intruder){
    a.lastDefense=now;a.defending=true;
  }else if(a.defending&&now-a.lastDefense>8){
    a.defending=false;a.counterUntil=now+40;a.nextWave=now+(game.level==="easy"?20:hard?2:5);
  }
  const counter=now<a.counterUntil;
  mobilize(a,hq,workers,army,bs,observed,intruder);
  if((!intruder||hard)&&now>60&&now>=(a.repairAt||0)&&gold>120){
    const site=bs.filter(b=>b.built&&b.hp>0&&b.hp<b.maxHp*.72).sort((b,c)=>b.hp/b.maxHp-c.hp/c.maxHp)[0];
    const w=workers.find(u=>u.task==="gather"&&!u.carry&&!u.escape);
    if(site&&w&&!workers.some(u=>u.task==="repair")){
      issue(w,{task:"repair",target:site},false);a.repairAt=now+(hard?7:25);
    }
  }
  // 初战给新手留出探索时间，第一处奖励到手后再展开野外竞赛。
  const contestFields=game.level!=="easy"||game.record.captures>0;
  const reserve={x:hq.x-175,y:hq.y+110};
  const power=u=>UT[u.k].support?0:rankPower(u)*UT[u.k].pop*(.25+.75*u.hp/u.maxHp);
  // 少量骚扰只派就近的机动部队。大军压境时回调远征军。
  const crisis=intruder&&(hq.hp<hq.maxHp*.6||threats.length>Math.max(4,army.length*.32));
  const defenders=new Set(intruder?army.filter(u=>!UT[u.k].support&&u.k!=="siege")
    .sort((v,w)=>dist(v,intruder)-dist(w,intruder)).slice(0,crisis?army.length:3+threats.length*2):[]);
  const ready=[];
  const forces=new Map();
  for(const list of [army,visible])for(const v of list){
    if(v.k==="worker")continue;
    const key=Math.floor(v.x/200)+32*Math.floor(v.y/200);
    if(!forces.has(key))forces.set(key,{enemy:0,player:0});
    forces.get(key)[v.side]+=power(v);
  }
  const priority=hard?sideBuildings("player").filter(b=>a.visible.has(b.id)&&["tower","ballista","gate","hq"].includes(b.k))
    .sort((b,c)=>Number(b.k==="hq")-Number(c.k==="hq")):[];
  for(const u of army){
    if(u.role==="assault"&&u.task!=="idle"&&!crisis)continue;
    if(u.role==="rest"){
      if(u.task==="move"&&dist(u,reserve)>80)continue;
      if(!intruder&&now<u.until){if(u.task==="idle")issue(u,{task:"hold"},false);continue}
      u.role=null;
    }
    let danger=0,friends=0;
    const key=Math.floor(u.x/200)+32*Math.floor(u.y/200);
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const group=forces.get(key+j*32+i);
      if(group){danger+=group.player;friends+=group.enemy}
    }
    if(dist(u,hq)>350&&((u.hp<u.maxHp*.3&&now>=(u.rallyUntil||0))||danger>friends*1.8+1)){
      u.rallyUntil=now+75;
      u.role="rest";u.until=now+18;cmdMove([u],reserve.x,reserve.y);continue;
    }
    if(!crisis&&game.level!=="easy"&&siegeThreat&&UT[u.k].hunter&&dist(u,siegeThreat)<760&&u.hp>u.maxHp*.4){
      if(u.task!=="attack"||u.target!==siegeThreat)cmdAttack([u],siegeThreat);
      u.role="defend";continue;
    }
    if(defenders.has(u)){
      const target=threats.find(v=>dist(u,v)<UT[u.k].range+50&&
        (mounted(u.k)?UT[v.k].ranged:UT[u.k].brace?mounted(v.k):true))||intruder;
      if(u.task!=="attack"||u.target!==target)cmdAttack([u],target);
      u.role="defend";continue;
    }
    if(hard&&u.k==="siege"){
      const fort=priority.find(b=>dist(u,b)<UT.siege.range+45);
      if(fort){
        if(u.target!==fort)cmdAttack([u],fort);
        continue;
      }
    }
    if(u.role==="field"&&now<u.until&&!u.site.empty&&u.site.report!=="enemy"){
      if(u.task==="idle"&&dist(u,u.site)>98)cmdMove([u],u.site.x,u.site.y,"advance");
      continue;
    }
    if(u.role==="ambush"&&now<u.until){
      const victim=visible.find(v=>dist(v,u)<220&&v.k!=="worker");
      if(victim){cmdAttack([u],victim);u.role="raid";u.until=now+10}
      else if(u.task==="idle")issue(u,{task:"hold"},false);
      continue;
    }
    if(u.k==="scout"){
      if(contestFields&&!intruder&&now>=(a.exploreAt??(game.level==="easy"?90:45))&&u.role!=="raid"){
        const site=game.fields.filter(p=>!p.empty&&p.report!=="enemy"&&!army.some(v=>v!==u&&v.role==="field"&&v.site===p&&now<v.until))
          .sort((p,q)=>dist(p,u)-dist(q,u))[0];
        if(site){
          u.role="field";u.site=site;u.until=now+31;a.exploreAt=now+(game.level==="easy"?52:29);
          cmdMove([u],site.x,site.y);continue;
        }
      }
      if(u.task==="idle"||u.task==="hold"||u.role!=="scout"){
        const lane=a.route++%2,bridge=posts[lane];
        u.role="scout";
        cmdMove([u],bridge.x,bridge.y);
        cmdMove([u],bridge.x-350,bridge.y,"move",true);
        cmdMove([u],lane?650:740,lane?1360:510,"move",true);
        cmdMove([u],lane?430:580,1000,"move",true);
        cmdMove([u],reserve.x,reserve.y,"move",true);
      }
      continue;
    }
    if(u.role==="raid"&&now<u.until){
      const victim=visible.filter(v=>v.k==="worker"&&dist(v,u)<330).sort((v,w)=>(w.carry||0)-(v.carry||0)||dist(v,u)-dist(w,u))[0];
      if(victim&&u.target!==victim)cmdAttack([u],victim);
      else if(!victim&&u.task==="idle")cmdMove([u],reserve.x,reserve.y);
      continue;
    }
    if(u.role==="wave"&&now<u.until&&u.task!=="idle")continue;
    if(u.role==="post"&&now<u.until){
      if(u.task==="idle")issue(u,{task:"hold"},false);
      continue;
    }
    u.role=null;ready.push(u);
  }
  if(crisis)return;
  const take=(filter,n)=>ready.filter(filter).slice(0,n).map(u=>ready.splice(ready.indexOf(u),1)[0]);
  if(contestFields&&!counter&&ready.length>=5&&now>=(a.nextField??(hell?22:hard?33:110))){
    const active=army.filter(u=>u.role==="field"&&u.until>now);
    const targets=game.fields.filter(p=>p.scanned&&!p.empty&&p.report!=="enemy"&&!active.some(u=>u.site===p));
    const target=hard?targets.sort((p,q)=>{
      const score=p=>Number(p.report==="player")*6+Number(p.kind==="mine"||p.kind==="food")*4-dist(hq,p)/550;
      return score(q)-score(p);
    })[0]:game.fields.find(p=>p.report==="player"&&!p.empty);
    const team=take(u=>UT[u.k].field||hard&&target&&!UT[u.k].support&&u.k!=="siege",target?(hard?Math.min(8,2+Math.floor(army.length/18)):2):1);
    if(team.length){
      if(target){
        for(const u of team){u.role="field";u.site=target;u.until=now+38}
        cmdMove(team,target.x,target.y,"advance");
      }else{
        const cover=terrain.woods[weak?3:1];
        team[0].role="ambush";team[0].until=now+35;
        cmdMove(team,cover[0],cover[1]);
      }
      a.nextField=now+(hell?14:hard?22:72);
    }
  }
  const farm=known.filter(m=>m.k==="worker"&&m.x<1600).sort((v,w)=>w.time-v.time||w.x-v.x)[0];
  if((farm||hard&&known.some(m=>m.k==="goldvault"||m.k==="grainvault"))&&now>=a.nextRaid&&ready.length>=3){
    const raiders=take(u=>mounted(u.k)&&!UT[u.k].support,game.level==="easy"?1:hard?Math.min(hell?18:12,3+Math.floor(army.length/(hell?11:17))):2);
    if(raiders.length){
      const via=posts[weak],target=farm||known.find(m=>m.k==="goldvault"||m.k==="grainvault");
      for(const u of raiders){u.role="raid";u.until=now+38}
      cmdMove(raiders,via.x-310,via.y);
      cmdMove(raiders,target.x,target.y,"advance",true);
      a.nextRaid=now+game.rules.raidGap;
    }
  }
  // 桥头留防，优先补充受到威胁的渡口。
  for(const lane of [1-weak,weak]){
    const held=army.filter(u=>u.role==="post"&&u.laneId===lane).length;
    const guardSize=Math.min(hard?(army.length<18?2:7):easy?1:4,Math.floor(army.length/10)+(a.pressure[lane]&&!easy?2:0));
    const need=(counter?0:Math.max(guardSize,army.length>=4?1:0))-held;
    if(need<=0||ready.length<=2)continue;
    const guards=take(u=>UT[u.k].post,need);
    if(!guards.length)continue;
    for(const u of guards){u.role="post";u.laneId=lane;u.until=now+32}
    if(!hard&&nationOf(S).ai.flank&&lane===1&&!a.pressure[lane])cmdMove(guards,1938,1230,"move");
    else cmdMove(guards,posts[lane].x-38,posts[lane].y,"advance");
  }
  const objective=known.find(m=>m.k==="hq")||known.find(m=>BT[m.k]);
  const strength=ready.filter(u=>!UT[u.k].support).length;
  if(now>=a.nextWave&&strength>=(counter?3:hell?4:hard?5:easy?10:8)){
    const goal=objective||{x:565,y:1010};
    // 防止两桥同时塞满。侧翼骑兵迂回，主力分队推进，后队携带攻城器械。
    function march(group,lane,dest,flank){
      const via=posts[lane];
      for(let i=0;i<group.length;i+=18){
        const team=group.slice(i,i+18);
        for(const u of team){u.role="wave";u.until=now+90;u.laneId=lane}
        cmdMove(team,via.x-300,via.y,flank?"move":"advance");
        const spread=hard?((i/18)%5-2)*52:0;
        cmdMove(team,dest.x,dest.y+spread,"advance",true);
      }
    }
    if(hard&&strength>=14){
      const flank=take(u=>mounted(u.k)||u.k==="elite"||u.k==="phoenix"||u.k==="swordsman",Math.floor(strength*.26));
      if(flank.length)march(flank,1-weak,farm||known.find(m=>camps.includes(m.k))||goal,true);
    }
    const max=easy?12:hell?360:hard?280:30;
    const n=Math.min(max,Math.ceil(ready.length*(counter ? .95 : hard ? .82 : .68)));
    const team=take(u=>!UT[u.k].support&&u.k!=="siege",Math.max(3,n-Math.floor(n*.18)));
    // 不让整列投石车压低主力步速，另派盾兵护卫。
    const detachment=hard&&team.length>=7&&team.some(u=>shield(u)||UT[u.k].brace)&&ready.some(u=>u.k==="siege");
    if(detachment){
      const escort=team.filter(u=>shield(u)||UT[u.k].brace).slice(0,3);
      for(const u of escort)team.splice(team.indexOf(u),1);
      march([...escort,...take(u=>u.k==="siege",Math.ceil(n/13))],weak,goal,false);
    }
    team.push(...take(u=>u.k==="siege",detachment?0:Math.ceil(n/13)),...take(u=>UT[u.k].support,Math.ceil(n/9)));
    march(team,weak,goal,false);
    a.nextWave=now+(hard&&army.length>=65?(hell?32:46):game.rules.interval);a.counterUntil=0;
  }
}

// ==================== 渲染 ====================
let landscape;
// Battle traces are cosmetic world data. Their density, placement and expiry
// never depend on either camera, the host's detail setting or the gameplay RNG.
const traceKinds=["churn","tracks","crater","ash","breach","arrows","shield","spear","bow","blade","engine","banner"];
const traceLife={churn:265,tracks:80,crater:205,ash:230,breach:310,arrows:85,
                 shield:165,spear:165,bow:165,blade:165,engine:245,banner:245};
const traceFamily={churn:0,tracks:0,crater:1,ash:1,breach:2,arrows:3,shield:4,spear:4,bow:4,blade:4,engine:5,banner:5};
const traceLimits=[36,40,16,34,56,16];
function leaveTrace(kind,x,y,angle=0,chu=false){
  x=Math.round(x);y=Math.round(y);
  if(x<0||x>=WORLD_W||y<0||y>=WORLD_H||terrain.type(x,y)==="water")return;
  const list=game.traces??=[],family=traceFamily[kind],t=game.time;
  const radius=({churn:52,tracks:40,crater:33,ash:40,breach:12,arrows:34,banner:95,engine:40})[kind]||30;
  let oldest=-1,count=0;
  for(let i=list.length-1;i>=0;i--){
    const m=list[i];
    if(traceFamily[m.kind]!==family)continue;
    count++;
    if(oldest<0||list[oldest].start>m.start)oldest=i;
    const dx=x-m.x,dy=y-m.y;
    if(Math.abs(dx)>=radius||Math.abs(dy)>=radius||dx*dx+dy*dy>=radius*radius)continue;
    if((m.kind!==kind&&family!==4)||(kind==="banner"&&m.chu!==chu))continue;
    // Coalesce concentrated hits. Do not restart a fallen weapon's fade-in.
    if(family===4||family===5)return;
    if(kind==="churn"&&m.chu!==chu)continue;
    if(t-m.start>30)m.count=0;
    m.count=Math.min(8,m.count+1);m.start=t;
    return m;
  }
  if(count>=traceLimits[family])list.splice(oldest,1);
  const m={kind,x,y,start:t,angle:Math.round(angle*32),chu,count:1};
  list.push(m);
  return m;
}
function recordLoss(u){
  if(u.side==="neutral")return;
  const chu=!!nationOf(u.side).chuStyle;
  if(BT[u.k]){
    if(u.progress>.24)leaveTrace("breach",u.x,u.y,0,chu);
    return;
  }
  if(!UT[u.k]||u.k==="worker")return;
  const angle=(rnd(u.id+195)-.5)*1.48;
  const dirt=leaveTrace("churn",u.x,u.y,0,chu);
  const kind=UT[u.k].relic;
  if(kind){
    const large=kind==="engine"||kind==="banner";
    const dx=(rnd(u.id+317)-.5)*12,dy=(rnd(u.id+118)-.5)*10;
    const shift=terrain.type(u.x+dx,u.y+dy)===terrain.type(u.x,u.y);
    leaveTrace(kind,u.x+(shift?dx:0),u.y+(shift?dy:0),large?angle*.48:angle,chu);
  }
  // A broken formation leaves a standard, even if its standard was off camera.
  if(dirt?.count===6)leaveTrace("banner",dirt.x,dirt.y-17,angle*.55,chu);
}
function cleanTraces(){
  if(!game.traces||game.time<(game.sweepAt||0))return;
  game.sweepAt=game.time+1;
  game.traces=game.traces.filter(m=>game.time-m.start<traceLife[m.kind]);
}
function visibleTraces(vision){
  if(!vision)return [];
  const rows=[];
  for(const m of game.traces||[]){
    if(!vision.visible(m)||game.time-m.start>=traceLife[m.kind])continue;
    rows.push([m.x,m.y,Math.round(m.start*100),traceKinds.indexOf(m.kind),m.angle,m.chu?1:0,m.count]);
  }
  return rows;
}
function unpackTraces(rows){
  return rows.map(([x,y,t,k,angle,chu,count])=>({x,y,start:t/100,kind:traceKinds[k],angle,chu:!!chu,count}));
}

// Local, top-down wreckage sprites. Bake once with the origin at the centre.
function paintRelic(g,kind,chu,seed){
  const ink="#30211b",iron="#30373a",rim="#84502d",wood="#b17542",gold="#e4ac58",
    red="#aa3924",cloth=chu?red:iron,edge=chu?"#daca86":"#d2d9c9",metal=chu?"#809e89":"#718381";
  function path(d,fill,stroke=ink,w=1.25){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
  }
  const line=(d,c=ink,w=1.2)=>path(d,null,c,w);
  function oval(x,y,a,b,c){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill();
  }
  function pole(d,w,c){
    line(d,ink,w+1.8);line(d,c,w);
    g.save();g.translate(0,-w*.26);line(d,"#f4ca807f",w*.28);g.restore();
  }
  function emblem(){
    if(chu){
      path("M-7-4Q-4 0-1-1L-3-5L1-3Q3-7 5-4L8-3L5-2Q4 4-4 6Q-1 4-1 2Q-6 1-7-4Z",gold,null);
      oval(3.2,-3.6,.65,.55,ink);
    }else{
      line("M0-6V6M-2-4L-6-2L-3 0L-6 2L-2 4M2-4L6-2L3 0L6 2L2 4",gold,1.6);
      path("M0-3L2 0L0 3L-2 0Z",red,ink,.7);
    }
  }
  function hilt(){
    pole("M-18 0H-9",3,iron);
    line("M-18-2V2M-14-1L-15 1",gold,1.6);
    path(chu?"M-7-6Q-10 0-7 6L-11 4L-12 0L-11-4Z":"M-11-5H-8V5H-11Z",gold);
    path("M-8-2.8L4-2L2-.5L5 .5L3 2L-8 2.7Z",metal);
    path("M-8-2.3L3-1.7L1 0H-8Z",edge,null);
  }
  g.save();g.lineJoin="round";g.lineCap="round";
  if(seed&1)g.scale(-1,1);
  const large=kind==="engine"||kind==="banner";
  oval(0,3,large?29:19,large?10:6,"#321c1454");
  oval(-2,4,large?23:14,large?7:4,"#2d1f1966");
  if(kind==="shield"){
    g.save();g.translate(-2,1);g.rotate(.5);hilt();g.restore();
    path("M10 4L13 7L11 7L20 12L14 5Z",edge);
    g.save();g.translate(4,-1);g.rotate(-.29);
    const face=chu?"M0-11Q3-7 12-8L10 1L5 2L9 4Q6 8 0 11Q-10 7-11 0L-12-8Q-5-7 0-11Z":
      "M-11-7L-6-11L0-8L6-11L11-7V-1L6 1L11 2V7L0 10L-10 7Z";
    g.save();g.translate(0,2);path(face,"#583327");g.restore();
    path(face,chu?red:rim);g.scale(.84,.8);path(face,chu?"#512226":iron,gold,1);
    emblem();line("M10 0L4 2L3 5L-1 4L-5 10",ink,2);line("M10 .7L5 2.5L4 5",wood,.85);
    g.restore();
  }else if(kind==="spear"){
    pole("M-20 7L-4 1",3,wood);
    line("M-7 1L-3-1M-6 3L-3 3",gold,1);
    pole("M0-1L12-5",3,chu?red:rim);
    path("M10-4Q8 0 3 1L6 1L1 5L8 3L12-3Z",red,ink,.8);
    path("M8-7L21-9L13-2L10-2Z",metal);
    path("M9-6L20-8.6L11-4Z",edge,null);
    line("M7-5L9-2",gold,1.7);
    if(chu)path("M10-4L13 3L16 6L15-3Z",edge);
    else path("M-21 8L-17 4L-15 8Z",iron);
    line("M-3 6L1 5M0 9L4 7",rim,1.4);
  }else if(kind==="bow"){
    line("M-17-5Q-7 6 2-1L12 2L19-2","#54352a",1.1);
    pole("M-20-6Q-16-4-13-8Q-8-12-2-7",2.8,chu?red:rim);
    pole("M2-6Q9-11 13-7Q18-1 20-4",2.6,chu?red:rim);
    line("M-5-7L-4-10M6-6L5-9",gold,1.5);
    for(let i=0;i<3;i++){
      const y=i*3;pole("M4 3L"+(16-i*1.6)+" "+(y-2),.9,wood);
      line("M12 "+y+"l5 -1",edge,1.8);
    }
    path("M-14 4L4-2L6 6L-11 11Z",cloth);
    line("M-11 4L-9 9M2 0L4 6",gold,1.6);
    line("M-8 5L0 2",wood,1);
  }else if(kind==="blade"){
    path("M-11 6L15-10L19-6L-8 10Z",cloth);
    line("M-7 5L-5 7M13-7L15-4",gold,2.4);
    line("M-4 4L11-5",rim,1);
    g.save();g.rotate(.36);hilt();g.restore();
    path("M9 1L20 9L8 6L10 5L7 4Z",metal);
    path("M9 2L19 8L9 4Z",edge,null);
  }else if(kind==="banner"){
    pole("M-30 13L-15 7M-10 3L12-12",3.3,chu?red:rim);
    path("M8-13L18-16L13-9Z",gold);
    // A slack, torn fly; the two tails lie flat rather than waving like a live marker.
    path(chu?"M-10 1L6-10Q11-4 20-7L13-2L29-1L19 4L12 3L17 6L9 7L20 13L6 12L1 7L2 12L-7 8Z":
      "M-10 2L6-10L22-5L18-2L24 1L18 3L24 5L16 10L12 7L11 12L5 13L-8 8Z",cloth);
    path("M-8 4Q4 0 16 9L8 10L5 8L1 9Z","#190f195f",null);
    line("M-8 3L6-8L14-6M-6 6L2 9",gold,1.5);
    line("M-1 9L-9 14L-16 13M13-9Q19-13 23-10L30-11",ink,3.4);
    line("M-1 9L-9 14L-16 13M13-9Q19-13 23-10L30-11",chu?red:gold,1.8);
    g.save();g.translate(4,1);g.rotate(-.32);g.scale(1.18,1);emblem();g.restore();
    line("M16-2L10 0L14 1",ink,1.4);oval(9,5,1.2,1,ink);
  }else if(kind==="engine"){
    const beam=chu?"#98351e":"#925d34";
    if(chu){
      pole("M-23 11L3-9M-17-7L18 13",4,beam);
      path("M-18 2L-29-12L-19-9L-16-2Z",red);
    }else{
      path("M-24 0L4-5L21-1L17 9L-20 13Z",wood);
      line("M-21 5L15 0M-20 9L17 4",rim,2.5);
    }
    pole("M-24 2L-5-2M1-2L19-6",5,beam);
    pole("M-13 3L-5-11L1-3M-5-11L6 5",3.5,beam);
    pole("M-23 9L-7-10M-2-14L10-16",3,wood);
    line("M10-16Q12-7 22-7",ink,1.8);
    oval(23,-5,7,6,ink);oval(23,-6,6,5,"#5a5344");oval(21,-8,2.3,1.5,"#a99c78");
    for(const x of [-13,14]){
      const y=x<0?4:8;oval(x,y,8,6,ink);oval(x,y-1,6,4.5,rim);
      line("M"+(x-4)+" "+(y-3)+"l8 4m-4 1v-6",gold,1.5);oval(x,y-1,2,2,ink);
    }
    line("M19 7L28 5M22 12L26 11M-7 13L1 11",rim,2.3);
  }
  g.restore();
}

// These small stamps are shared across battles. No canvas or pixel buffer is
// stored in game, a saved seat, or a multiplayer frame.
const traceStamps=new Map();
function groundStamp(g,kind,variant,deck){
  let i=variant*523+61;
  const r=(a,b)=>a+(b-a)*rnd(++i);
  function oval(x,y,w,h,color,a=0){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill();
  }
  function line(x,y,u,v,color,w){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  function stain(rx,ry,ink){
    g.save();g.scale(rx,ry);
    const wash=g.createRadialGradient(0,0,.1,0,0,1);
    wash.addColorStop(0,ink+"da");wash.addColorStop(.53,ink+"96");wash.addColorStop(1,ink+"00");
    oval(0,0,1,1,wash);g.restore();
  }
  function gravel(n,rx,ry){
    for(let j=0;j<n;j++){
      const a=r(0,6.28),d=r(.38,1),x=rx*Math.cos(a)*d,y=ry*Math.sin(a)*d,w=r(1.1,3.3);
      oval(x,y,w,w*.62,"#35271d99",a*.12);
      line(x-w*.7,y-.6,x+w*.35,y-w*.34,"#cfac788e",1.1)
    }
  }
  g.lineCap="round";
  if(kind==="arrows"){
    for(let n=0;n<=variant;n++){
      const x=r(-10,8),y=r(-5,6),dx=r(8,17),dy=r(-15,-6);
      line(x,y,x+dx,y+2,"#3925125e",1.9);
      line(x,y,x+dx,y+dy,"#362313",2);
      line(x,y-1,x+dx,y+dy-1,"#bc874b",.8);
      line(x+dx*.7,y+dy*.7,x+dx,y+dy,"#f4dfaf",2.6);
    }
  }else if(kind==="tracks"){
    for(let j=0;j<6;j++){
      const x=j*13-34,y=(j%2?4:-4)+r(-2,2);
      g.beginPath();g.ellipse(x,y,4,3,0,-1.95,1.95);g.lineWidth=2.2;g.strokeStyle="#523a2899";g.stroke();
      line(x-6,y+2,x+1,y+3,"#efd69585",1.1)
    }
  }else if(kind==="churn"){
    stain(51,32,deck?"#594635":"#825534");
    for(let j=0;j<38;j++){
      const a=r(0,6.28),d=Math.sqrt(r(0,1)),x=Math.cos(a)*d*43,y=Math.sin(a)*d*23;
      oval(x,y,r(2,9),r(.9,3.4),j%3?"#58372445":"#dbc08f64",r(-.72,.72));
      if(j%4===0)line(x,y,x+r(4,10),y-3,"#412d2270",1.4);
    }
  }else if(kind==="crater"){
    stain(43,28,"#503626");
    if(deck===2){
      for(let j=0;j<10;j++){
        const x=r(-11,11),y=r(-12,7);
        line(x,y,x+r(-4,5),y+r(9,17),"#422818",3);
        line(x-1,y,x+2,y+5,"#e3b770",1.5)
      }
    }else{
      if(!deck){
        oval(0,3,22,11,"#c6a36d");oval(0,1,21,11,"#785436");
        oval(0,-1,17,8,"#372718");oval(1,2,13,5,"#594635");
      }
      for(let j=0;j<8;j++){
        const a=j*.785+r(-.23,.23),x=19*Math.cos(a),y=11*Math.sin(a);
        line(x*(deck?0:.8),y*(deck?0:.8),x,y,"#35271ede",1.7);
        line(x,y,1.45*x+r(-6,6),1.6*y,"#422a1e9e",1.3)
      }
    }
    gravel(24,37,20);
    oval(3,-3,8,6,"#393430");oval(2,-5,6.5,4,"#716556");line(-2,-6,3,-8,"#b29973",1.9);
  }else{
    const ruin=kind==="breach",rx=ruin?71:37,ry=ruin?35:23;
    stain(rx,ry,"#35261e");
    for(let j=0;j<52;j++){
      const a=r(0,6.28),d=Math.sqrt(r(.01,1)),x=Math.cos(a)*rx*.77*d,y=Math.sin(a)*ry*.72*d;
      oval(x,y,r(3,11),r(1.4,5),j%6?"#2a211b6c":"#99857174",r(-.5,.5))
    }
    gravel(ruin?39:17,rx*.92,ry*.87);
    if(ruin){
      for(let j=0;j<17;j++){
        const x=r(-47,42),y=r(-17,18);
        g.save();g.translate(x,y);g.rotate(r(-.85,.85));
        g.fillStyle="#35291f";g.fillRect(-8,0,15,7);
        g.fillStyle=j%3?"#726253":"#8c4b32";g.fillRect(-8,-2,14,5);
        g.fillStyle="#baa17a";g.fillRect(-8,-2,14,1.3);g.restore();
      }
      for(const sign of [-1,1]){
        const x=sign*32;
        line(x,10,x+sign*3,-17,"#291f18",7);line(x,10,x+sign*3,-17,"#72503a",2);
        line(x,9,-sign*8,-6,"#39251a",5);line(x,7,-sign*8,-8,"#9a623b",1.6);
      }
    }
  }
}
function traceStamp(m,deck,seed){
  const relic=traceFamily[m.kind]>=4;
  const variant=m.kind==="arrows"?Math.min(m.count,3)-1:relic?seed%2:seed%3;
  const key=m.kind+(relic?Number(m.chu):deck)+":"+variant;
  let tile=traceStamps.get(key);
  if(tile)return tile;
  const c=document.createElement("canvas"),size=m.kind==="breach"?160:relic?72:112;
  c.width=size*2;c.height=(relic?48:size*.7)*2;
  const g=c.getContext("2d");g.translate(c.width*.5,c.height*.5);g.scale(2,2);
  if(relic)paintRelic(g,m.kind,m.chu,variant);
  else groundStamp(g,m.kind,variant,deck);
  traceStamps.set(key,c);return c;
}
function drawCinders(m,age,seed){
  const big=m.kind==="breach",span=big?55:m.kind==="engine"?28:20;
  if(age>=span||quality==="low"||reduceBattleMotion?.matches)return;
  const fade=(1-age/span)*Math.min(1,age*2),gust=valleyWind(m.x,m.y);
  for(let i=0;i<(big?3:1);i++){
    const x=(i-1)*(big?21:0),cycle=game.time*(big ? .26 : .39)+seed*.018+i*.37;
    for(let j=0;j<5;j++){
      const p=(cycle+j/5)%1;
      const sx=x+p*(10+gust*29)+Math.sin(p*7+seed+i)*4,sy=-5-p*(big?91:61);
      const r=6+p*(big?24:17),a=fade*Math.sin(Math.PI*p);
      mist(sx,sy,r,1,a*.66);
      mist(sx-3,sy-4,r*.91,0,a*(.21+p*.48));
    }
    const glow=fade*fade*(.76+.24*Math.sin(game.time*5+i*8));
    mist(x,0,17,2,glow*.89);
    ctx.globalAlpha=glow;ctx.fillStyle="#ffae45";
    for(let k=0;k<4;k++)ctx.fillRect(x+Math.sin(seed+k*7)*10,Math.cos(k*12.9+seed)*5,3,1.7);
  }
}
function drawAftermath(left,top,right,bottom){
  if(!game.traces?.length)return;
  const smoke=[];
  // Draw everything below troops, life bars, command lines and placement grids.
  for(let layer=0;layer<3;layer++)for(const m of game.traces){
    const age=game.time-m.start,ttl=traceLife[m.kind],family=traceFamily[m.kind];
    if((family===5?2:family>=3?1:0)!==layer||age>=ttl||age<0||m.x<left-96||m.x>right+96||m.y<top-65||m.y>bottom+104)continue;
    if(!game.vision.visible(m))continue;
    const gap=riverGap(m.x,m.y),bridgeY=gap<137?terrain.bridges.find(y=>Math.abs(m.y-y)<64):null;
    const deck=bridgeY==null?0:bridgeY===terrain.bridges[0]?1:2;
    const seed=m.x*13+m.y*7,stamp=traceStamp(m,deck,seed);
    const fade=Math.min(1,(ttl-age)/Math.min(38,ttl*.28));
    const appear=family===4||m.kind==="banner"?clamp((age-.53)/.54,0,1):m.count>1?1:Math.min(1,age*5);
    if(appear<=0)continue;
    ctx.save();
    if(deck){
      ctx.beginPath();ctx.rect(m.x-102,bridgeY-62,204,124);ctx.clip();
    }else if(gap<175){
      const bank=terrain.river(m.y)+(m.x<terrain.river(m.y)?-80:80);
      ctx.beginPath();ctx.rect(m.x<bank?bank-212:bank,m.y-80,212,160);ctx.clip();
    }
    ctx.translate(m.x,m.y);
    const angle=m.angle/32;
    if(m.kind==="arrows")ctx.scale(Math.cos(angle)<0?-1:1,1);
    else ctx.rotate(angle);
    const scale=family<=1?Math.min(1.42,.93+.075*m.count):1;
    const weather=age/ttl;
    const opacity=[.63,.78,.94,.83,.96,.98][family]*(1-weather*.3)*(deck&&family<=1 ? .84 : 1);
    ctx.globalAlpha=opacity*appear*fade*(buildMode ? .48 : 1);
    const w=stamp.width*.5*scale,h=stamp.height*.5*scale;
    ctx.drawImage(stamp,-w/2,-h/2,w,h);
    ctx.restore();
    if(age<55&&(m.kind==="ash"||m.kind==="breach"||m.kind==="engine"))smoke.push(m);
  }
  ctx.save();
  for(let i=Math.max(0,smoke.length-10);i<smoke.length;i++){
    const m=smoke[i];ctx.save();ctx.translate(m.x,m.y);
    drawCinders(m,game.time-m.start,m.x*13+m.y*7);ctx.restore();
  }
  ctx.restore();
}

function drawValleyLife(view){
 const {ctx,cam,game,fieldWidth,H,terrain,WORLD_W,WORLD_H}=view;
  const t=game.time,z=cam.zoom,light=quality==="low"||game.units.length>135;
  const left=-cam.x/z,right=left+fieldWidth/z,top=-cam.y/z,bottom=top+H/z;
  ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(z,z);ctx.lineCap="round";
  function line(x,y,a,b,ink,width){
    ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
  }
  function spot(x,y,w,h,ink){
    ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,6.284);ctx.fill();
  }
  if(!light)drawBreeze(left,top,right,bottom,view);
  if(!terrain.roads&&terrain.river&&right>1490&&left<1840){
    // 桥墩的碎影和回流，避开实际通行面。
    for(const y of terrain.bridges){
      if(y+144<top||y-80>bottom)continue;
      const stone=y===terrain.bridges[0],x=terrain.river(y);
      for(const a of stone?[-69,0,69]:[-48,0,48]){
        for(let i=0;i<(light?4:11);i++){
          const f=(i/11+t*.32)%1,u=x+a+11*Math.sin(i*13.7+t*2+a),v=y+91+f*46;
          ctx.globalAlpha=(1-f)*.41;
          line(u-10+f*5,v,u+7-f*6,v+1,stone?"#9db7a6":"#715844",2);
          if(i%2===0)line(u-13,v+3,u-4,v+3,"#ddf5d8",1.5);
        }
      }
      ctx.globalAlpha=1;
    }
    for(let i=0;i<204;i+=light?3:1){
      const y=(rnd(i+80)*WORLD_H+t*(12+i%11))%WORLD_H;
      if(y<top-18||y>bottom+6||terrain.bridges.some(b=>Math.abs(b-y)<82))continue;
      const x=terrain.river(y)+116*(rnd(i+312)-.5),f=Math.sin(t*2+i);
      ctx.globalAlpha=.35+.25*f;
      line(x,y,x+2*f,y+8+f*4,"#cefff3",1.5);
      if(i%3===0)line(x-6,y,x+6,y-1,"#ffefbf",2);
    }
    ctx.globalAlpha=1;
    for(let y=Math.max(0,Math.floor(top/32)*32);y<bottom+32;y+=32){
      if(terrain.bridges.some(b=>Math.abs(b-y)<87))continue;
      const x=terrain.river(y)+(rnd(y+2)>.5?93:-93);
      for(let j=-2;j<=2;j++){
        const dx=j*5+4*Math.sin(t*1.8+y),dy=18-Math.abs(j)*4;
        line(x+j*3,y,x+dx,y-dy,"#576b39",2);
        if(!j)line(x+dx,y-dy,x+dx+1,y-dy-6,"#dbc07d",3);
      }
    }
  }
  if(!light)for(const [x,y,w,h] of terrain.woods){
    if(x+w<left||x-w>right||y+h<top||y-h-70>bottom)continue;
    for(let i=0;i<48;i++){
      const a=i*2.4,d=Math.sqrt(i/48),u=x+Math.cos(a)*w*d,v=y+Math.sin(a)*h*d-33;
      const gust=Math.sin(t*1.8+u*.021+v*.013);
      for(let k=-1;k<=1;k++)line(u+k*4,v,u+4+k*6+gust*4,v-5+k*2,"#c1c9698c",3);
      if(i%5===0){
        const f=(t*.22+rnd(i+5))%1;
        ctx.globalAlpha=Math.sin(f*Math.PI);
        spot(u+f*37+gust*9,v+f*60,3,1.6,"#e3b557");ctx.globalAlpha=1;
      }
    }
  }
  // 鸟群沿河谷飞过，影子先于建筑和士兵绘制。
  if(!light)for(let j=0;j<(terrain.roads?Math.ceil(WORLD_H/510):3);j++){
    const x=((t*76+310+j*1050)%(WORLD_W+300))-120;
    if(x<left-40||x>right+110)continue;
    for(let i=-2;i<=2;i++){
      const u=x-34*Math.abs(i),y=(terrain.roads?240+j*510:975-j*310)+i*21+35*Math.sin(u*.006+t*.32);
      const flap=Math.sin(t*8+i)*6;
      spot(u+29,y+87,7,2.5,"#33281933");
      ctx.fillStyle="#37342c";ctx.beginPath();
      ctx.moveTo(u-6,y-3);ctx.lineTo(u+3,y-1);ctx.lineTo(u+6,y);
      ctx.lineTo(u+2,y+1);ctx.lineTo(u-6,y+3);ctx.lineTo(u-4,y);ctx.fill();
      for(const side of [-1,1]){
        ctx.beginPath();ctx.moveTo(u+2,y);
        ctx.quadraticCurveTo(u+5,y+side*5,u-4+flap,y+side*10);
        ctx.quadraticCurveTo(u,y+side*4,u-3,y);ctx.fill();
      }
    }
  }
  if(game.traces?.length)drawAftermath(left,top,right,bottom);
  ctx.restore();
}
function drawMapLayer(layer){
  // Copy only the visible source rectangle on large mobile maps.
  const sx=Math.max(0,-cam.x/cam.zoom),sy=Math.max(0,-cam.y/cam.zoom);
  const sw=Math.min(WORLD_W-sx,fieldWidth/cam.zoom),sh=Math.min(WORLD_H-sy,H/cam.zoom);
  if(sw>0&&sh>0)ctx.drawImage(layer,sx*layer.width/WORLD_W,sy*layer.height/WORLD_H,sw*layer.width/WORLD_W,sh*layer.height/WORLD_H,
    Math.max(0,cam.x),Math.max(0,cam.y),sw*cam.zoom,sh*cam.zoom);
}
const groundRenderer=window.createGroundRenderer(canvas);
function drawGround(){
  landscape??=paintValley(terrain,WORLD_W,WORLD_H);
  if(!groundRenderer.draw(landscape,cam,WORLD_W,WORLD_H,ctx,quality))drawMapLayer(landscape);
  if(!terrain.animate&&typeof mapBrush==='function'&&terrain.woods?.length){
   terrain.windBrush??=mapBrush(ctx,{weather:'晴朗',base:terrain.tiger?'虎牢关':'',power:0});
   ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
   terrain.windBrush.wind(terrain.woods,game.time,cam,fieldWidth,H,quality==='low'||game.units.length>135);ctx.restore()
  }
  if(terrain.animate){
   ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
   terrain.animate(ctx,cam,fieldWidth,H,game.time,quality==='low',game.units,seen);ctx.restore()
  }
  drawValleyLife({ctx,cam,game,fieldWidth,H,terrain,WORLD_W,WORLD_H});if(terrain.seven)sevenLife(ctx,cam,game,fieldWidth,H,terrain);else if(terrain.tiger)autumnLife(ctx,cam,game,fieldWidth,H,terrain);
  if(!buildMode)return;
  ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
  ctx.strokeStyle="#fff1c455";ctx.lineWidth=1.5;
  for(let y=0;y<WORLD_H/TH;y++)for(let x=0;x<WORLD_W/TW;x++)ctx.strokeRect(x*TW,y*TH,TW,TH);
  ctx.restore();
}

function buildingRect(b) {
  const im = structureArt(b);
  let h = 118 * BT[b.k].scale * cam.zoom;
  const ratio = im && im.width ? im.width / im.height : 1;
  const cap=({hq:190,barracks:166,house:116,wall:126,gate:145,trap:110,barricade:114})[b.k]||136;
  const w = Math.min((b.side==="neutral"?190:cap)*cam.zoom,h*ratio);
  if(b.side!=="neutral")h=b.k==="wall"?Math.max(w/ratio,(TH+5)*cam.zoom):w/ratio;
  const cx = cam.x + b.x * cam.zoom, by = cam.y + b.y * cam.zoom;
  return { x: cx - w/2, y: by - h, w, h, cx, by };
}
function flagOf(side) {
  return nationOf(side);
}
// Wind travels east across the valley. Sample it in world space so camera
// movement never changes a fold, smoke trail or tuft of grass.
function valleyWind(x,y,time){
 const t=reduceBattleMotion?.matches?0:time??game.time;
 return .56+.28*Math.sin(t*1.35-x*.009-y*.003)+.15*Math.sin(t*2.27-x*.017+y*.004);
}
function silk(side,x,y,w,h,staff,wx,wy,lean=0,owner){
 const f=owner?.teamColor?{...FACTIONS[owner.nation],color:owner.teamColor}:flagOf(side),qin=!FACTIONS[owner?.nation||factionOf(side)].chuStyle,g=valleyWind(wx,wy);
 const t=reduceBattleMotion?.matches?0:game.time;
 const phase=t*5.3-wx*.026+wy*.009,wind=(.13+.15*g)*h;
 ctx.save();ctx.translate(x,y);ctx.scale(cam.zoom,cam.zoom);ctx.rotate(lean);
 ctx.fillStyle="#482a1c";ctx.fillRect(-1.7,-staff-4,3.4,staff+4);
 ctx.fillStyle="#d9a956";ctx.fillRect(-1.1,-staff-4,1,staff+3);
 ctx.translate(0,-staff);
 ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(3,-4);ctx.lineTo(0,-1);ctx.lineTo(-3,-4);ctx.closePath();
 ctx.fillStyle="#ffe092";ctx.fill();ctx.strokeStyle="#683b20";ctx.lineWidth=.85;ctx.stroke();
 const width=w*(.83+.16*g),bend=k=>k*(wind*Math.sin(phase-k*5.6)+h*(.21-.17*g));
 // Two curved hems and contrasting fold shadows. Qin has a straight cut,
 // Chu a forked fly with long, separately moving streamers.
 const a=bend(.32),b=bend(.69),c=bend(1);
 ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(width*.32,a,width*.69,b,width,c);
 if(!qin)ctx.lineTo(width*.77,h*.51+b);
 ctx.lineTo(width,h+c);ctx.bezierCurveTo(width*.69,h+b,width*.32,h+a,0,h);ctx.closePath();
 ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle="#44261e";ctx.lineWidth=2.6;ctx.stroke();
 ctx.strokeStyle=f.light;ctx.lineWidth=1.25;ctx.stroke();
 ctx.save();ctx.clip();
 ctx.fillStyle=qin?"#b8753e":"#542131";ctx.fillRect(1,0,3,h);
 for(let i=1;i<4;i++){
   const k=i*.25,edge=width*k;
   ctx.fillStyle=i===2?"#ffedb327":"#230e193d";
   ctx.beginPath();ctx.moveTo(edge-3,-h*.4);ctx.lineTo(edge+3,-h*.4);
   ctx.lineTo(edge+2+g*3,h*1.5);ctx.lineTo(edge-2,h*1.5);ctx.fill();
 }
 ctx.fillStyle=f.light;ctx.font="900 "+Math.round(h*.81)+"px KaiTi,serif";
 ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.fillText(f.crest,width*.44,h*.52+a*.5);ctx.restore();
 if(!qin){
   for(let i=0;i<2;i++){
     const yy=i?h-1:1;
     ctx.strokeStyle=i?"#ac3324":"#e49548";ctx.lineWidth=i?2:1.6;
     ctx.beginPath();ctx.moveTo(width-1,yy+c);
     ctx.quadraticCurveTo(width*1.13,yy+c+Math.cos(phase)*6,width*(1.3-i*.09),yy+3+wind*Math.cos(phase-i));
     ctx.stroke();
   }
 }else{
   ctx.fillStyle="#c3954b";ctx.fillRect(4,0,1,h);
   ctx.beginPath();ctx.moveTo(width*.81,b+2);ctx.lineTo(width*.81,h-2+b);
   ctx.lineWidth=1;ctx.stroke();
 }
 ctx.restore();
}
function drawFlag(b,r){
 const king=b.k==="hq";
 silk(b.side,r.cx,r.y-2*cam.zoom,king?52:36,king?27:19,king?38:29,b.x,b.y,0,b);
}
function drawBreeze(left,top,right,bottom,{ctx,cam,game,terrain}){
 if(reduceBattleMotion?.matches||quality==="low"||cam.zoom<.51)return;
 const t=game.time;
 // The brush is cached. Soft patches of sunlight cross the grass, not the UI.
 const period=890;
 for(let j=Math.floor(top/325);j<=Math.ceil(bottom/325);j++){
   const vx=(t*31+420*rnd(j+719))%period;
   for(let x=vx+Math.floor((left-vx)/period)*period;x<right+260;x+=period){
     ctx.save();ctx.translate(x,j*325+85);ctx.scale(1.8,.8);
     mist(0,0,174,3,.115,ctx);mist(58,35,125,3,.058,ctx);ctx.restore();
   }
 }
 const pitch=96;
 ctx.save();ctx.lineWidth=1.4;
 for(let i=Math.floor((left-100)/pitch);i<=right/pitch;i++){
   for(let j=Math.floor((top-80)/pitch);j<=(bottom+60)/pitch;j++){
     const seed=i+137*j+13,x=(i+rnd(seed))*pitch,y=(j+rnd(seed+318))*pitch;
     if(terrain.type(x,y)!=="grass"||rnd(seed+31)<.18)continue;
     const g=valleyWind(x,y,t),lx=g*8-2,ly=8-g*2;
     ctx.globalAlpha=.78;
     for(let n=-1;n<=1;n++){
       ctx.strokeStyle=n===1?"#e8d88d":"#667840";
       ctx.beginPath();ctx.moveTo(x+n*2,y);ctx.quadraticCurveTo(x+n*2,y-ly*.62,x+n*4+lx,y-ly+Math.abs(n)*2);ctx.stroke()
     }
     if(seed%3)continue;
     const p=(t*(.15+.09*rnd(seed+45))+rnd(seed+72))%1;
     const sx=x+80*p,sy=y+19*p+7*Math.sin(p*6+seed);
     ctx.globalAlpha=.85*Math.sin(Math.PI*p);
     ctx.fillStyle=seed%2?"#ffeca7":"#bd7e2d";
     ctx.beginPath();ctx.ellipse(sx,sy,3.8,1.6,Math.sin(seed+p*8),0,6.29);ctx.fill()
   }
 }
 ctx.restore();
}

// A handful of sparrows by the supply cart. Only visible soldiers can spook them.
const roosts=new WeakMap();
function drawSparrows(items){
 if(quality==="low"||reduceBattleMotion?.matches||cam.zoom<.5||gameOver)return;
 let roost=roosts.get(game);
 if(!roost){roost=new Map();roosts.set(game,roost)}
 const t=game.time;
 for(const b of items){
   if(b.k!=="hq"||!b.built||!seen(b))continue;
   const cx=b.x+79,cy=b.y+38;
   let state=roost.get(b.id);
   if(!state){state={flight:-20,next:6+rnd(b.id)*4};roost.set(b.id,state)}
   if(t-state.flight>2.7){
     const danger=items.some(u=>UT[u.k]&&u.hp>0&&u.k!=="worker"&&
        Math.abs(u.x-cx)<116&&Math.abs(u.y-cy)<94);
     if(danger&&t-state.flight<5.5)state.flight=t-3;
     else if(danger||t>=state.next){
       state.flight=t;state.next=t+15+9*rnd(b.id+t);
     }
   }
   const age=t-state.flight;
   if(age>2.6&&age<5.5)continue;
   ctx.save();ctx.translate(cam.x+cx*cam.zoom,cam.y+cy*cam.zoom);ctx.scale(cam.zoom,cam.zoom);
   for(let i=0;i<4;i++){
     const beat=t*2.6+i*3.7,hop=Math.max(0,Math.sin(beat))**5;
     const a=age-i*.12,up=a>=0&&a<2.6,down=a>=5.4&&a<7.8;
     const f=up?a/2.6:down?(7.8-a)/2.4:0;
     if(a>=2.6&&a<5.4)continue;
     const z=f*(106+i*13),x=(i-1.5)*15+Math.sin(beat*.33)*7+f*(105+i*22),y=i%2*11-25*f;
     ctx.save();ctx.translate(x,y);ctx.globalAlpha=clamp((1-f)*3,0,1);
     ctx.fillStyle="#37241d45";ctx.beginPath();ctx.ellipse(1,1,6,2,0,0,6.284);ctx.fill();
     ctx.translate(0,-4-hop*3-z);ctx.scale(up?1:down?-1:i%2?1:-1,1);
     ctx.fillStyle="#493832";ctx.beginPath();ctx.moveTo(-10,-4);ctx.lineTo(4,-2);ctx.lineTo(3,2);ctx.lineTo(-4,2);ctx.fill();
     ctx.fillStyle="#e6cd92";ctx.fillRect(-3,0,6,2);
     const peck=f===0&&Math.cos(beat*2)>.6?3:0;
     ctx.fillStyle="#322529";ctx.beginPath();ctx.arc(4,peck-2,2.8,0,6.284);ctx.fill();
     ctx.fillStyle="#edaa42";ctx.fillRect(6,peck-2,2,1.6);
     if(f>0){
       const wing=Math.sin(t*19+i*2)*9;
       ctx.fillStyle="#362928";ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(-8,wing);ctx.lineTo(3,-1);ctx.fill();
     }
     ctx.restore()
   }
   ctx.restore()
 }
}

// Light the pairs of existing braziers. The two original facades have
// different plinth heights and spacing; their flame tips follow the wind.
function drawGateLights(b,r){
 if(b.k!=="hq"||!b.built||b.hp<b.maxHp*.65||!seen(b))return;
 const lamps=FACTIONS[b.nation||factionOf(b.side)]?.lamps;if(!lamps)return;
 const z=cam.zoom,g=valleyWind(b.x,b.y);
 const t=quality==="low"||reduceBattleMotion?.matches?0:game.time;
 ctx.save();ctx.translate(r.cx,r.by);
 for(const side of [-1,1]){
   ctx.save();ctx.translate(side*r.w*lamps[0],-r.h*lamps[1]);ctx.scale(z,z);
   const h=lamps[2]+2*Math.sin(t*12+b.id+side)+Math.sin(t*17+side*9);
   mist(0,-5,24,2,.62+Math.sin(t*8+side)*.09);
   ctx.globalAlpha=1;
   ctx.fillStyle="#642e1b";ctx.fillRect(-6,-1,12,3);
   ctx.fillStyle="#ff8421";
   ctx.beginPath();ctx.moveTo(-5,-1);ctx.quadraticCurveTo(-7,-7,g*7-2,-h-2);
   ctx.quadraticCurveTo(3,-8,5,-1);ctx.closePath();ctx.fill();
   ctx.fillStyle="#fff5a5";ctx.beginPath();ctx.moveTo(-3,-1);ctx.lineTo(g*3,-h*.75);ctx.lineTo(3,-1);ctx.fill();
   if(t){
     const k=(t*1.3+b.id+side*.21)%1;ctx.globalAlpha=1-k;
     ctx.fillRect(k*(g*9+1),-h-9*k,1.5,2.2)
   }
   ctx.restore()
 }
 ctx.restore();
}
// 坐标、施工高度和进度条共用一个播放时钟。指令和胜负始终使用服务器的最新值。
// 以服务器时间为准。包成批到达时只延长播放余量，不倒放、不预判撞墙或完工。
function receiveClock(c,t,now,reset=false){
 const dt=t-c.latest,wall=(now-c.received)/1000;
 if(reset||!Number.isFinite(c.cursor)||dt<0||wall>.9||t-c.cursor>.85){
   c.cursor=t-.115;c.tick=.1;c.jitter=0;
   c.received=now;c.latest=t;
   return true;
 }
 if(dt>0){
   if(dt>=.055)c.tick+=.18*(clamp(dt,.075,.20)-c.tick);
   c.jitter=Math.max(c.jitter*.91,clamp(wall-dt,0,.16));
   c.received=now;c.latest=t;
 }
 return false;
}
function advanceClock(c,dt){
 const left=c.latest-c.cursor;
 if(left<=0)return;
 const buffer=c.tick*1.15+.028+c.jitter;
 const pace=clamp(1+(left-buffer)*2.5,.80,1.22);
 // 快用完样本时逐渐减速。断线时只走到最后一个已确认的位置。
 const tail=left<.06?Math.max(.12,left/.06):1;
 c.cursor+=Math.min(left,clamp(dt,0,.09)*pace*tail);
}
function sampleAt(samples,t){
 while(samples.length>2&&samples[1][0]<=t)samples.shift();
 const [a,b]=samples;
 if(!b)return [a[1],a[2]];
 const f=clamp((t-a[0])/(b[0]-a[0]),0,1);
 return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
}
function rememberSample(samples,t,x,y){
 if(samples.length&&samples.at(-1)[0]>=t)samples.pop();
 const a=samples.at(-1),b=samples.at(-2);
 if(b&&a[1]===x&&a[2]===y&&b[1]===x&&b[2]===y){a[0]=t;return}
 samples.push([t,x,y]);
 if(samples.length>12)samples.shift();
}
function visualClock(){
 return networkBattle||(guest()&&duo.playback);
}
function siteProgress(b){
 const c=visualClock();
 return c&&b.samples?sampleAt(b.samples,c.cursor)[0]:b.progress;
}
function sampleSite(b,c,t,progress,built){
 if(!built){
   rememberSample(b.samples??=[],t,progress,0);
   b.finishTime=null;
 }else if(b.samples){
   if(b.finishTime==null){b.finishTime=t;rememberSample(b.samples,t,1,0)}
   if(c.cursor>=b.finishTime)b.samples=null;
 }
}
function guestMotion(s,clock,previous,reset){
 const t=s.time;
 for(const u of s.units){
   const p=previous.get(u.id);
   if(!reset&&p&&p.k===u.k&&Math.hypot(p.x-u.x,p.y-u.y)<72)u.samples=p.samples;
   rememberSample(u.samples??=[],t,u.x,u.y);
 }
 for(const b of s.buildings){
   const p=previous.get(b.id);
   if(!reset&&p&&p.k===b.k){b.samples=p.samples;b.finishTime=p.finishTime}
   sampleSite(b,clock,t,b.progress,b.built);
 }
}
function drawSite(b,r,im){
  const p=siteProgress(b),w=r.w,h=r.h,z=cam.zoom;
  ctx.save();ctx.translate(r.cx,r.by);
  function beam(x,y,a,d){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,d);
    ctx.strokeStyle="#51331f";ctx.lineWidth=5*z;ctx.stroke();
    ctx.strokeStyle="#d3a363";ctx.lineWidth=2*z;ctx.stroke();
  }
  ctx.fillStyle="#836745";ctx.fillRect(-w*.45,-h*.17,w*.9,h*.19);
  for(let i=0;i<8;i++){
    ctx.fillStyle=i%2?"#aa9572":"#bda985";
    ctx.fillRect(-w*.45+i*w*.112,-h*.09,w*.108,h*.085);
  }
  if(p>.12&&im?.width){
    ctx.save();ctx.beginPath();ctx.rect(-w/2,-h*(p-.12)/.88,w,h);ctx.clip();
    ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();
  }
  const top=-h*(.18+.7*Math.min(1,p*1.65));
  if(p>.08){
    ctx.globalAlpha=Math.min(1,(1-p)*7);
    for(let i=-1;i<=1;i++)beam(i*w*.4,0,i*w*.4,top);
    for(let i=0;i<3;i++)beam(-w*.46,top*(1-i*.38),w*.46,top*(1-i*.38));
    beam(-w*.4,0,0,top);beam(0,top,w*.4,0);
    ctx.globalAlpha=1;
  }
  if(game.time-b.worked<.15){
    const f=game.time*3%1;
    for(let i=0;i<5;i++)puff((i-2)*f*9*z,-h*.08-42*z*f*(1-f),2*z,"#ffe9a1",1-f);
  }
  ctx.restore();
}
function drawRuin(b){
  const t=game.time-b.start,r=buildingRect(b),im=structureArt(b),z=cam.zoom;
  if(r.cx<-180||r.cx>W+180||r.by<0||r.by>H+220)return;
  ctx.save();ctx.translate(r.cx,r.by);
  const fade=clamp((32-t)/8,0,1);
  if(t>1){
    ctx.save();ctx.globalAlpha=fade;
    for(let i=0;i<12;i++){
      ctx.fillStyle="#34261740";ctx.beginPath();
      ctx.ellipse(Math.cos(i*9)*r.w*.27,Math.sin(i*5)*10*z,r.w*.21,9*z,0,0,6.29);ctx.fill()
    }
    for(let i=0;i<5;i++){
      ctx.fillStyle=i%2?"#624430":"#483628";
      ctx.fillRect((i-2)*r.w*.14,-(8+i*3)*z,5*z,(9+i*3)*z);
    }
    ctx.restore();
  }
  if(t<1.2&&im?.width){
    for(let i=0;i<9;i++){
      const k=clamp((t-.04*(i*7%9))/.85,0,1),a=i/9;
      ctx.save();ctx.beginPath();ctx.rect(-r.w,-r.h*Math.max(.15,b.progress),2*r.w,r.h);ctx.clip();
      ctx.translate((a-.5)*r.w+(i-4)*k*3*z,r.h*k*k);
      ctx.rotate((i%2?1:-1)*k*.38);
      ctx.drawImage(im,a*im.width,0,im.width/9,im.height,0,-r.h,r.w/9+1,r.h);ctx.restore();
    }
  }
  for(let i=0;i<23;i++){
    const a=i*2.4+b.id,k=Math.min(1,t*(1+i%4*.26)),x=Math.cos(a)*r.w*(.16+i%5*.08)*k;
    const y=Math.sin(a)*r.h*.09*k-4*k*(1-k)*(20+i%7*5)*z;
    ctx.save();ctx.translate(x,y);ctx.rotate(a*k);ctx.globalAlpha=fade;
    ctx.fillStyle=["#645442","#917559","#463932"][i%3];ctx.fillRect(-6*z,-3*z,(i%3?11:23)*z,6*z);
    ctx.fillStyle="#b79a70";ctx.fillRect(-6*z,-3*z,9*z,1.6*z);ctx.restore();
  }
  if(t<2.25){
    ctx.scale(z,z);
    const size=r.w/z,life=t/2.25,fade=Math.sin(Math.PI*life);
    for(let i=0;i<(quality==="low"?6:16);i++){
      const k=clamp((t-.05*(i%7))/1.9,0,1),dir=i%2?1:-1;
      const x=dir*size*(.08+.045*(i%6)+k*.49);
      mist(x,-k*(14+i%4*14),15+39*k,0,.87*Math.sin(Math.PI*k));
      mist(x*.46+22*k,-k*(65+i%5*22),12+36*k,1,.7*Math.sin(Math.PI*k));
    }
    if(quality!=="low")for(let i=0;i<35;i++){
      const k=(life+i*.317)%1,x=size*.39*Math.sin(i*73)+k*28;
      mist(x,-k*105,7,2,fade*(1-k));
      ctx.fillStyle=i%2?"#ffab32":"#fff1a1";ctx.fillRect(x,-k*105,2,5);
    }
  }
  ctx.restore();
}
// 院落随建筑出现，不生成可选单位或碰撞。
function courtyard(b,r){
 if(!b.built||b.hp<b.maxHp*.65||!seen(b)||!["house","grainvault","hq","stable"].includes(b.k))return;
 const z=cam.zoom,w=r.w/z/2,t=quality==="low"||game.units.length>135?0:game.time;
 ctx.save();ctx.translate(r.cx,r.by);ctx.scale(z,z);ctx.lineCap="round";
 const line=(x,y,a,d,color,n=2)=>{ctx.strokeStyle=color;ctx.lineWidth=n;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,d);ctx.stroke()};
 const dot=(x,y,a,d,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,d,0,0,Math.PI*2);ctx.fill()};
 const box=(x,y,a,d,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,a,d)};
 const wood="#553823",light="#d7a95f";
 if(b.k==="house"){
  ctx.translate(-w*.9,9);
  for(const x of [-17,19])line(x,0,x,-25,wood,2.8);
  line(-17,-21,19,-21,wood,1.4);
  for(let i=0;i<3;i++){
   const x=i*11-14;
   ctx.save();ctx.translate(x,-21);ctx.rotate(-.29*valleyWind(b.x,b.y)+.12*Math.sin(t*2+b.id+i));
   box(0,0,9,13,["#eadbb5","#647e83","#b85c40"][i]);box(0,10,9,1,"#fff1cd");ctx.restore()
  }
 }else if(b.k==="stable"){
  // 马厩边低头吃草的小马。
  ctx.translate(-w*.6+4*Math.sin(t*.45),13);
  dot(0,0,24,5,"#32271255");
  for(const x of [-11,-7,7,11])line(x,-13,x+1,0,"#432819",3);
  line(13,-17,19+2*Math.sin(t*2),-5,wood,4);
  dot(0,-16,16,8,"#713d24");dot(-2,-18,13,5,"#995b33");
  ctx.translate(-11,-18);ctx.rotate(.48+.38*Math.sin(t*1.4));
  line(0,0,-8,-10,"#5f3523",9);dot(-11,-10,8,5,"#8d5435");
  dot(-11,-11,1.4,1.4,"#181516");line(-7,-13,-6,-18,wood,3);line(-15,-13,-16,-7,light);
 }else{
  ctx.translate(w*.65,10);dot(0,0,27,5,"#47341d60");
  line(-13,-9,-35,-3,wood,3);
  box(-17,-15,34,10,wood);
  for(let i=0;i<5;i++){const x=i*6-12,y=-17-i%2*4;dot(x,y,7,6,"#75522e");dot(x,y-1,6,5,"#d7af64");line(x-3,y-5,x+2,y-5,wood,1)}
  box(-17,-13,34,5,"#a86832");box(-18,-15,36,2,light);
  for(const x of [-12,12]){
    dot(x,-5,7,7,wood);dot(x,-5,5,5,light);dot(x,-5,3,3,wood);line(x,-10,x,0,light,1.5);
  }
 }
 ctx.restore();
}
let mineBrush,noticeBounds;
function drawDeposit(b,r){
  const d=deposits[b.ore];
  if(!d)return;
  const dry=!b.stock,mine=b.node==="gold";
  const tiny=compactLabels||cam.zoom<.65;
  const label=d.name+(dry?" · 采尽":tiny?"":" "+b.stock);
  ctx.save();
  ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
  const w=Math.ceil(ctx.measureText(label).width)+14;
  const top=mine?r.by-62*cam.zoom-12:r.by-r.h+9;
  if(r.by<34||r.cx<0||r.cx>fieldWidth){ctx.restore();return}
  let x=clamp(r.cx,w/2+2,fieldWidth-w/2-2),y=Math.max(44,top);
  if(noticeBounds&&y+11>noticeBounds.top&&y-11<noticeBounds.bottom&&
     x+w/2>noticeBounds.left&&x-w/2<noticeBounds.right){
    y=noticeBounds.bottom+12;
  }
  // If the HUD occupies the space above the seam, label its outer shoulder.
  if(mine&&y>r.by-38*cam.zoom){
    const offset=48*cam.zoom+w/2;
    x=clamp(x+(x>fieldWidth/2?-offset:offset),w/2+2,fieldWidth-w/2-2);
    if(noticeBounds&&y<noticeBounds.bottom+12&&x+w/2>noticeBounds.left&&x-w/2<noticeBounds.right)y=noticeBounds.bottom+12;
  }
  ctx.translate(x,y);
  ctx.fillStyle="rgba(23,35,32,.88)";ctx.beginPath();ctx.roundRect(-w/2,-10,w,20,5);ctx.fill();
  ctx.fillStyle=dry?"#b5aba0":d.color;ctx.fillText(label,0,0);
  if(!dry)ctx.fillRect(-w/2+4,8,(w-8)*Math.min(1,b.stock/d.stock),2);
  ctx.restore();
}
// 弩台、炮台朝最近一次射击的方向。没开过火就朝战场中间。
function aimSide(b){return b.aim||(b.x>WORLD_W/2?-1:1)}
function drawBuilding(b) {
  const r = buildingRect(b), im = structureArt(b);
  ctx.save();
  if(b.built&&["house","hq","barracks","grainvault","academy"].includes(b.k)){
    ctx.save();ctx.translate(r.cx,r.by);ctx.scale(cam.zoom,cam.zoom);
    const w=r.w/cam.zoom*.5;
    ctx.fillStyle="#a3804b75";ctx.beginPath();ctx.ellipse(0,-5,w+15,22,0,0,6.284);ctx.fill();
    for(let i=0;i<5;i++){
      ctx.fillStyle=i%2?"#b4986e":"#c1a67d";ctx.fillRect(-13+i%2*3,i*4-3,24,3);
    }
    ctx.fillStyle="#573922";ctx.fillRect(-w-12,-13,24,3);
    for(let j=0;j<3;j++)ctx.fillRect(-w-11+j*10,-19,3,19);
    ctx.fillStyle="#56381f";ctx.fillRect(w-6,-12,13,12);
    ctx.fillStyle="#ad7844";ctx.fillRect(w-5,-10,11,9);
    ctx.fillStyle="#d3a15f";ctx.fillRect(w-6,-13,13,3);
    ctx.fillStyle="#5c4229";for(const dx of [-4,4])ctx.fillRect(w+dx,-13,1.5,12);
    if(b.hp>b.maxHp*.72&&seen(b)&&["house","hq","grainvault"].includes(b.k)){
      const n=quality==="low"?4:9,drift=19+32*valleyWind(b.x,b.y);
      for(let i=0;i<n;i++){
        const a=(i/n+game.time*.21+rnd(b.id))%1;
        ctx.fillStyle="rgba(250,242,213,"+(.32*(1-a))+")";
        ctx.beginPath();ctx.arc(w*.36+drift*a+Math.sin(a*8+game.time)*6*a,-r.h/cam.zoom*.76-a*78,4+13*a,0,6.284);ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.fillStyle = "rgba(20,35,10,.26)";
  ctx.beginPath(); ctx.ellipse(r.cx, r.by - 2, r.w*0.42, r.h*0.085, 0, 0, Math.PI*2); ctx.fill();
  const hit=game.time-b.struck;
  if(hit<.22&&seen(b))ctx.translate(Math.sin(hit*88)*3*cam.zoom*(1-hit/.22),0);
  const assembling=!b.built||!!(b.samples&&siteProgress(b)<1);
  if(assembling)drawSite(b,r,im);
  else if(b.node==="gold"&&deposits[b.ore]&&typeof mapBrush==="function"){
    mineBrush??=mapBrush(ctx,{});
    if(!b.stock)ctx.globalAlpha=.42;
    mineBrush.draw({k:deposits[b.ore].name,x:r.cx,y:r.by,s:cam.zoom*1.12,r:0,variant:Math.abs(Math.round(b.x+b.y))%4},0);
    ctx.globalAlpha=1;
  }
  else if (im && im.width) {
    if(b.node&&b.stock===0)ctx.globalAlpha=.42;
    if(b.k==="ballista"&&aimSide(b)<0){ctx.save();ctx.translate(r.x*2+r.w,0);ctx.scale(-1,1);ctx.drawImage(im, r.x, r.y, r.w, r.h);ctx.restore()}
    else ctx.drawImage(im, r.x, r.y, r.w, r.h);
    ctx.globalAlpha = 1;
  } else { ctx.fillStyle = "#c8b28a"; ctx.fillRect(r.x, r.y, r.w, r.h); }
  if(!assembling){courtyard(b,r);drawGateLights(b,r)}
  if(b.node)drawDeposit(b,r);
  if(!assembling&&b.side!=="neutral"&&["hq","barracks","tower"].includes(b.k))drawFlag(b,r);
  if(b.built&&b.hp<b.maxHp*.72){
    if(["wall","gate","tower","ballista"].includes(b.k)){
      ctx.fillStyle="#37251e70";for(let j=0;j<9;j++)ctx.fillRect(r.x+r.w*rnd(j+b.id),r.by-r.h*rnd(j+9)*.6,5*cam.zoom,4*cam.zoom);
    }
    ctx.save();ctx.translate(r.cx,r.by);ctx.scale(r.w,r.h);
    ctx.strokeStyle="#352519cc";ctx.lineWidth=.018;
    for(let i=0;i<(b.hp<b.maxHp*.35?2:1);i++){
      ctx.beginPath();ctx.moveTo(-.17,-.48);ctx.lineTo(-.09,-.35);ctx.lineTo(-.16,-.32);ctx.lineTo(-.08,-.16);ctx.stroke();ctx.scale(-1,1);
    }
    ctx.restore();
  }
  if(b.built&&game.time-b.repaired<.2&&seen(b)){
    ctx.save();ctx.fillStyle="#affe91";
    for(let i=0;i<3;i++){
      const f=(game.time*1.25+i/3)%1,x=r.cx+(i-1)*r.w*.23,y=r.by-r.h*(.2+.52*f);
      ctx.globalAlpha=1-f;ctx.fillRect(x-5,y-1,10,3);ctx.fillRect(x-1,y-5,3,10);
    }
    ctx.restore();
  }
  if(b.k==="hq"&&seen(b)&&protection(b.side)>0){
    ctx.save();ctx.textAlign="center";ctx.font="bold 12px sans-serif";
    ctx.fillStyle="#151a19e6";ctx.fillRect(r.cx-41,r.y-54*cam.zoom-18,82,19);
    ctx.fillStyle="#ffda91";ctx.fillText("城防 −"+Math.round(protection(b.side)*100)+"%",r.cx,r.y-54*cam.zoom-4);ctx.restore();
  }
  if(b.built&&b.side!=="neutral"&&b.hp>0&&(b.hp<b.maxHp*.65||b.burnUntil>game.time)&&seen(b)&&r.cx>-140&&r.cx<W+140&&r.by>0&&r.by<H+260)
    drawBurning(b,r);
  // 建造进度条
  if (assembling) {
    const bw = 46*cam.zoom, bx = r.cx - bw/2, by = r.by + 4*cam.zoom;
    ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(bx, by, bw, 5*cam.zoom);
    ctx.fillStyle = "#f0d393"; ctx.fillRect(bx, by, bw*siteProgress(b), 5*cam.zoom);
  }
  // 血条
  if (!assembling && b.side !== "neutral" && (b.hp < b.maxHp || game.selection.includes(b))) {
    const bw = 44*cam.zoom, bx = r.cx - bw/2, by = r.y - 8*cam.zoom;

    ctx.fillStyle = "rgba(0,0,0,.65)"; ctx.fillRect(bx, by, bw, 5*cam.zoom);
    ctx.fillStyle = b.side === "player" ? "#8ed06a" : "#e05a44";
    ctx.fillRect(bx, by, bw * clamp(b.hp/b.maxHp,0,1), 5*cam.zoom);
  }
  if (game.selection.includes(b)) {
    ctx.strokeStyle = "#f6dc9f"; ctx.lineWidth = 2;
    ctx.strokeRect(r.x-3, r.y-3, r.w+6, r.h+6);
  }
  ctx.restore();
}

// Space out short callouts that would otherwise overlap in a melee.
const callouts=[];
function fitsCallout(x,y){
  if(!compactLabels)return true;
  for(let i=0;i<callouts.length;i+=2){
    if(Math.abs(callouts[i]-x)<42&&Math.abs(callouts[i+1]-y)<19)return false;
  }
  callouts.push(x,y);return true;
}
const troopShadow=document.createElement("canvas");
troopShadow.width=44;troopShadow.height=18;
{
 const c=troopShadow.getContext("2d");
 c.fillStyle="rgba(15,28,8,.3)";c.beginPath();c.ellipse(22,9,22,9,0,0,Math.PI*2);c.fill();
}
function drawUnit(u) {
  const pos=shownTroops.get(u.id)||u,px=pos.x,py=pos.y;
  const s=cam.zoom,x=cam.x+px*s,y=cam.y+py*s;
  if(x<-85*s||x>fieldWidth+85*s||y<-38*s||y>H+105*s)return;
  const sel = selectedActors ? selectedActors.has(u) : game.selection.includes(u);
  ctx.save();
  if(!leanEffects||previousBodies<240||sel)ctx.drawImage(troopShadow,x-11*s,y-4.5*s,22*s,9*s);
  if (sel) { ctx.strokeStyle = "#f6dc9f"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, 13*s, 6*s, 0, 0, Math.PI*2); ctx.stroke(); }
  if(u.k==="worker"&&u.carry&&u.hp>0){
    ctx.save();ctx.translate(x,y);ctx.scale((u.face||1)*s,s);
    ctx.fillStyle="#50301e";ctx.fillRect(-31,-12,27,3);
    ctx.fillStyle=deposits[u.cargoOre]?.color||"#f2d883";ctx.fillRect(-29,-18,15,7);
    ctx.fillStyle="#906034";ctx.fillRect(-32,-14,21,6);
    ctx.fillStyle="#432f22";ctx.beginPath();ctx.arc(-22,-5,6,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#dcb773";ctx.fillRect(-24,-7,4,4);ctx.restore();
  }
  drawFootfall(u,x,y,s);
  if(u.hp>0&&(u.line||u.ambush||u.braced||u.exposed)){
    ctx.strokeStyle=u.exposed?"#ffa04a":u.ambush?"#a8f18c":u.braced?"#fff3ae":"#abd6ff";ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,12*s,5*s,0,.18,Math.PI-.18);ctx.stroke();
  }
  if(u.k==="siege"){
    const im = structureArt({side:u.side,k:"catapult",nation:u.nation});
    if (im && im.width) { const h = 44*s, w = h*im.width/im.height; ctx.save();ctx.translate(x,y);ctx.scale(u.face||1,1);ctx.drawImage(im, -w/2, -h, w, h);ctx.restore(); }
  } else {
    const recoil=Math.max(0,(u.hitUntil||0)-game.time-.18)/.14;
    drawSoldier(u,x-(u.face||1)*recoil*4*s,y,s);
  }
  if(u.hp>0&&(u.shieldUntil>game.time||u.burnUntil>game.time||u.flashEnd>game.time)){
    ctx.translate(x,y);ctx.scale(s,s);
    if(u.shieldUntil>game.time){
      ctx.save();ctx.scale(u.blockDir,1);ctx.translate(13,-26);
      ctx.fillStyle="#47362a";ctx.strokeStyle="#ffe091";ctx.lineWidth=2;
      ctx.globalAlpha=.8;ctx.beginPath();ctx.moveTo(-6,-12);ctx.lineTo(6,-10);ctx.lineTo(5,8);ctx.lineTo(0,14);ctx.lineTo(-6,8);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle="#ffdc73";ctx.fillRect(-2,-3,5,6);ctx.restore();
    }
    if(u.burnUntil>game.time){
      ctx.fillStyle="#ff7028";ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(-12,-26-4*Math.sin(game.time*19));ctx.lineTo(0,-16);ctx.lineTo(4,-32);ctx.lineTo(8,-9);ctx.fill();
    }
    if(u.flashEnd>game.time&&fitsCallout(x,y-(mounted(u.k)?80:65)*s)){
      ctx.font="bold "+Math.max(14,12/s)+"px KaiTi";ctx.textAlign="center";ctx.lineWidth=3;
      ctx.strokeStyle="#3f2113";ctx.fillStyle="#ffe18a";
      const top=(mounted(u.k)?-80:-65)-12*(game.time+.75-u.flashEnd);
      ctx.strokeText(u.flash,0,top);ctx.fillText(u.flash,0,top);
    }
  }
  ctx.restore();
  if(u.deadAt!=null)return;
  if(u.routing&&u.hp>0){
    // 低垂的断旗与金色军功章分列两侧。
    ctx.save();ctx.translate(x+12*s,y-(mounted(u.k)?78:65)*s);
    ctx.strokeStyle="#47261e";ctx.fillStyle="#ff8965";ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(0,-6);ctx.lineTo(10,-3);
    ctx.lineTo(6,0);ctx.lineTo(9,4);ctx.lineTo(0,2);ctx.fill();ctx.stroke();ctx.restore();
  }
  // 血条
  const grouped=compactLabels&&!(sel&&game.selection.length===1);
  const bw=22*s,bx=x-bw/2,by=y-(mounted(u.k)?70:57)*s;
  const bar=u.hp<u.maxHp||sel&&!grouped;
  if(bar){
    ctx.fillStyle = "rgba(0,0,0,.65)"; ctx.fillRect(bx, by, bw, 3.5*s);
    ctx.fillStyle = u.side === "player" ? "#8ed06a" : "#e05a44";
    ctx.fillRect(bx, by, bw*clamp(u.hp/u.maxHp,0,1), 3.5*s);
  }
  // 满血老兵也能辨认。密集队列使用小徽记，避开血条。
  if(u.hp>0&&(u.tier===3||u.tier===2)){
    const size=u.tier===3?(grouped?11:clamp(15*s,14,20)):(grouped?9:12);
    const left=x-size/2;
    const top=by-size-1;
    visibleBadges.push(u.tier,Math.round(left),Math.round(top),size);
  }
}

// 两张透明小图跨帧复用。三级为朱绶、鎏金圆章和浮雕星纹。
const rankBadges=[],visibleBadges=[];
function rankBadge(tier){
  if(rankBadges[tier])return rankBadges[tier];
  const icon=document.createElement("canvas");icon.width=icon.height=64;
  const c=icon.getContext("2d");
  c.scale(2,2);c.lineJoin="round";
  function paint(fill,edge,width){
    c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=width;c.stroke();
  }
  function star(y,r){
    c.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.48:r;
      c.lineTo(16+Math.cos(a)*d,y+Math.sin(a)*d);
    }
    c.closePath();paint("#fff3a2","#63300d",r>10?2.4:1.4);
  }
  if(tier===2)star(16,14);
  else{
    for(const dir of [-1,1]){
      c.save();c.translate(16,0);c.scale(dir,1);c.beginPath();
      c.moveTo(0,18);c.lineTo(9,15);c.lineTo(13,29);c.lineTo(7,27);c.lineTo(3,31);c.closePath();
      paint("#dc4025","#481d10",1.8);c.restore();
    }
    const gold=c.createLinearGradient(0,1,0,25);
    gold.addColorStop(0,"#fffac2");gold.addColorStop(.5,"#ffcd36");gold.addColorStop(1,"#ab5709");
    c.beginPath();c.arc(16,13,12,0,Math.PI*2);paint(gold,"#4d280c",2);
    c.beginPath();c.arc(16,13,9,0,Math.PI*2);paint("#c67c0c","#fff196",1.6);
    star(13,8);
  }
  return rankBadges[tier]=icon;
}

// Local battle presentation. Only the short rush event travels with the shared frame.
function battleVisible(o){return seen(o)||game.eastVision?.visible(o)}
const fxBrush=[],reduceBattleMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
function mist(x,y,r,tint,opacity,target=ctx){
  if(opacity<=0)return;
  if(!fxBrush[tint]){
    const tile=document.createElement("canvas");tile.width=tile.height=80;
    const c=tile.getContext("2d"),g=c.createRadialGradient(40,40,0,40,40,40);
    const color=["#e6c78e","#493c33","#ff7420","#ffed9e"][tint];
    g.addColorStop(0,color);g.addColorStop(.43,color+"bc");g.addColorStop(1,color+"00");
    c.fillStyle=g;c.fillRect(0,0,80,80);fxBrush[tint]=tile;
  }
  target.globalAlpha=opacity;target.drawImage(fxBrush[tint],x-r,y-r,r*2,r*2);
}
function fxInView(o){
  const x=cam.x+o.x*cam.zoom,y=cam.y+o.y*cam.zoom;
  return x>-65&&x<fieldWidth+65&&y>-45&&y<H+160&&seen(o)
}
let lastPulseWorld,lastPulseTime;
function battlePulse(){
  const fresh=game!==lastPulseWorld||game.time!==lastPulseTime;
  lastPulseWorld=game;lastPulseTime=game.time;
  let kick=0,arrows=0;
  if(!gameOver){
    if(fresh)for(const p of game.projectiles)
      if(!p.stone&&game.time-p.release<.2&&fxInView(p)&&++arrows===4){cue("volley",p);break}
    for(const e of game.effects){
      if(e.t>.3||e.kind==="dust"||!fxInView(e))continue;
      if(e.kind==="rush"||e.kind==="crash"){
        if(fresh&&e.t<.14)cue(e.kind==="rush"?"charge":"stone",e);
        kick=Math.max(kick,(e.kind==="rush"?1.9:3.3)*(1-e.t/.3)**2);
      }else if(fresh&&guest()&&e.t<.11&&e.kind==="impact")cue("clash",e);
    }
  }
  for(const b of game.ruins){
    const age=game.time-b.start;
    if(age>1.2||!fxInView(b))continue;
    if(fresh&&age<.18)cue("collapse",b);
    kick=Math.max(kick,(b.k==="hq"?4:2.5)*Math.max(0,1-Math.abs(age-.62)*2.5));
  }
  impactLight=0;
  if(kick&&!buildMode&&quality!=="low"&&!reduceBattleMotion?.matches&&!pointers.size){
    impactLight=Math.min(.38,kick*.1);
    ctx.translate(kick*Math.sin(game.time*67),kick*Math.cos(game.time*49));
  }
}
function healingPulse(medic,patient,amount){
  if(!(amount>0)||game.effects.length>=230)return;
  for(const u of [medic,patient]){
    game.effects.push({kind:"heal",actorId:u.id,x:u.x,y:u.y,t:0,dur:.84,amount:u===patient?amount:0});
  }
}
// 每帧只跟随仍在屏幕上的可见人物，不对兵种原画染色。
const healActors=new Map();
function drawHealing(e){
  const u=healActors.get(e.actorId);
  if(!u)return;
  const pos=shownTroops.get(u.id)||u,s=cam.zoom;
  const x=cam.x+pos.x*s,y=cam.y+pos.y*s;
  const p=clamp(e.t/e.dur,0,1),still=reduceBattleMotion?.matches;
  const rise=still?.4:1-(1-p)**2,alpha=Math.min(1,(1-p)*2.4);
  const patient=e.amount>0;
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.globalAlpha=alpha;
  const radius=patient?13+7*rise:10+15*rise;
  ctx.beginPath();ctx.ellipse(0,0,radius,radius*.42,0,0,2*Math.PI);
  ctx.strokeStyle="#10553a";ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle="#72ffab";ctx.lineWidth=1.7;ctx.stroke();
  if(!patient){
    // 施救者的光点从两侧汇聚到持药的手。
    const hand=(u.face||1)*15;
    if(!leanEffects)for(let i=0;i<5;i++){
      const a=i*2.4+rise*3;
      ctx.fillStyle="#91ffad";ctx.beginPath();
      ctx.arc(hand*rise+Math.cos(a)*18*(1-rise),-5-22*rise+Math.sin(a)*7,1.8,0,Math.PI*2);ctx.fill();
    }
    ctx.translate(hand,-26);ctx.fillStyle="rgba(13,185,91,.45)";
    ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#caffb8";ctx.fillRect(-6,-1.6,12,3.2);ctx.fillRect(-1.6,-6,3.2,12);
  }else{
    for(let i=0;i<(leanEffects?1:3);i++){
      const a=(i%2?-1:1)*(12+i*2),b=-10-i*9-rise*19;
      ctx.fillStyle="#096040";ctx.fillRect(a-4,b-2,8,4);ctx.fillRect(a-2,b-4,4,8);
      ctx.fillStyle="#99ffb2";ctx.fillRect(a-3,b-1,6,2);ctx.fillRect(a-1,b-3,2,6);
    }
    const top=-(mounted(u.k)?77:65)-rise*14-(u.tier>1?20/s:0);
    if(!leanEffects&&fitsCallout(x,y+top*s)){
      const text="+"+Math.max(1,Math.round(e.amount));
      ctx.font="bold "+Math.max(14,12/s)+"px sans-serif";ctx.textAlign="center";
      ctx.strokeStyle="#083e29";ctx.lineWidth=3;ctx.strokeText(text,0,top);
      ctx.fillStyle="#9dffad";ctx.fillText(text,0,top);
    }
  }
  ctx.restore();
}
function drawEffects() {
  let hits=0;
  for (const e of game.effects) {
    if(e.kind==="heal"){drawHealing(e);continue}
    if(e.kind==="dust"||!fxInView(e))continue;
    if(leanEffects&&e.kind==="impact"&&!e.shield&&++hits>28)continue;
    const p = e.t / e.dur, x = cam.x + e.x*cam.zoom, y = cam.y + e.y*cam.zoom;
    ctx.save();
    if(e.kind==="rush"){
      ctx.translate(x,y);ctx.scale(cam.zoom,cam.zoom);
      const dx=Math.cos(e.angle)*(e.stopped?-1:1),dy=Math.sin(e.angle)*(e.stopped?-1:1);
      for(let i=0;i<9;i+=leanEffects?2:1){
        const d=(20+i*6)*p,side=Math.sin(i*17)*p*35;
        mist(dx*d-dy*side,dy*d+dx*side-5*p,10+16*p,0,.65*(1-p));
      }
      // 冲阵缺口向两侧展开，受阻时回弹。
      ctx.save();ctx.rotate(e.angle);ctx.globalAlpha=.8*(1-p);
      ctx.strokeStyle=e.stopped?"#c1f5ff":"#ffe1a1";ctx.lineWidth=3*(1-p)+.5;
      for(const sign of [-1,1]){
        ctx.beginPath();ctx.moveTo(-14,0);
        ctx.quadraticCurveTo(8,sign*10,(e.stopped?-1:1)*(29+25*p),sign*(10+34*p));ctx.stroke();
      }
      ctx.restore();
      ctx.translate(0,-20);ctx.rotate(e.angle+(e.stopped?Math.PI:0));
      mist(0,0,34,3,.95*(1-p)**3);
      ctx.fillStyle=e.stopped?"#fff6c2":"#ffba51";ctx.globalAlpha=1-p;
      for(let i=-3;i<=3;i++){
        ctx.save();ctx.rotate(i*.36);const d=(28+12*Math.cos(i*9))*p;
        ctx.beginPath();ctx.moveTo(d,-2);ctx.lineTo(d+25*(1-p),0);ctx.lineTo(d,2);ctx.fill();ctx.restore()
      }
    }else if(e.kind==="smoke"){
      ctx.translate(x,y);ctx.scale(cam.zoom,cam.zoom);const k=e.max>1?1.9:1;
      if(p<.22){mist(0,0,17*k,3,.95);puff(e.vx*7*k,e.vy*7*k,4*k,"#fff0b0",1)}
      for(let i=0;i<4;i++)puff(e.vx*(6+i*9)*k*(.4+p),e.vy*(6+i*9)*k*(.4+p)-9*p,(4+i*1.5+9*p)*k,i%2?"#d9d4c8":"#a9a397",.5*(1-p));
    }else if(e.kind==="crash"){
      ctx.translate(x,y);ctx.scale(cam.zoom,cam.zoom);
      if(p<.4){
        const heat=1-p/.4;
        mist(0,0,46+42*p,2,heat);
        puff(0,-7,10+30*p,"#fff2a0",heat*.92);
        if(!leanEffects)for(let i=0;i<7;i++){
          const a=i*2.4,r=(23+i*10)*Math.sqrt(p);
          puff(Math.cos(a)*r,Math.sin(a)*r*.56-24*p,2.3,"#ffaf3b",heat);
        }
      }
      mist(0,0,54,3,.85*(1-p)**5);
      ctx.strokeStyle="#f6d8a1";ctx.lineWidth=4*(1-p);ctx.globalAlpha=1-p;
      ctx.beginPath();ctx.ellipse(0,5,10+65*Math.sqrt(p),5+27*Math.sqrt(p),0,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<10;i+=leanEffects?2:1){
        const a=i*2.4,d=(23+i%4*7)*p;
        mist(Math.cos(a)*d,Math.sin(a)*d*.45,10+22*p,0,.74*(1-p));
        mist(Math.cos(a)*d*.55,Math.sin(a)*d*.3-58*p,8+19*p,1,.47*(1-p));
        puff(Math.cos(a)*d,Math.sin(a)*d*.45-105*p*(1-p),2+i%3,"#524537",1-p);
      }
    }else if(e.kind==="impact"){
      ctx.translate(x,y);ctx.scale(cam.zoom,cam.zoom);ctx.globalAlpha=1-p;
      if(e.shield){
        ctx.beginPath();ctx.arc(0,0,12+p*12,e.angle+2.05,e.angle+4.23);
        ctx.strokeStyle="#fff4b5";ctx.lineWidth=3.8-3*p;ctx.stroke();
      }
      if(quality!=="low"){
        if(!leanEffects)mist(0,0,26,e.shield?3:2,.91*(1-p)**2);
        ctx.globalAlpha=(1-p)**2;ctx.fillStyle="#fffbd5";
        ctx.save();ctx.rotate(e.angle-.7);
        ctx.beginPath();ctx.moveTo(-21,0);ctx.lineTo(-2,-2);ctx.lineTo(0,-11);ctx.lineTo(2,-2);
        ctx.lineTo(21,0);ctx.lineTo(2,2);ctx.lineTo(0,11);ctx.lineTo(-2,2);ctx.fill();ctx.restore();
        ctx.globalAlpha=1-p;
      }
      for(let i=0;i<(e.shield?8:5);i+=leanEffects?2:1){
        const a=e.angle+(i-3)*.69,d=(10+i%3*6)*p;
        ctx.strokeStyle=i%2?"#fff7c4":e.shield?"#ffbf4b":"#ff7842";
        ctx.lineWidth=2.5*(1-p)+.6;ctx.beginPath();
        ctx.moveTo(Math.cos(a)*d,Math.sin(a)*d+9*p*p);
        ctx.lineTo(Math.cos(a)*(d+8),Math.sin(a)*(d+8)+9*p*p);ctx.stroke();
      }
    }else if(e.kind==="boom"){
      ctx.translate(x,y);ctx.scale(cam.zoom,cam.zoom);ctx.globalAlpha=(1-p)*.7;
      ctx.fillStyle="#e9b66c";ctx.beginPath();ctx.ellipse(0,4,7+e.max*p,3+e.max*p*.32,0,0,Math.PI*2);ctx.fill();
    }else if (e.kind === "ring") {
      ctx.strokeStyle = e.color; ctx.globalAlpha = 1-p; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, y, (e.r+(e.max-e.r)*p)*cam.zoom, (e.r+(e.max-e.r)*p)*0.6*cam.zoom, 0, 0, Math.PI*2); ctx.stroke();
    } else if (e.kind === "boom" || e.kind === "spark") {
      ctx.fillStyle = e.kind === "boom" ? "rgba(255,150,60,.75)" : e.color;
      ctx.globalAlpha = 1-p;
      ctx.beginPath(); ctx.arc(x, y, (e.r+(e.max-e.r)*p)*cam.zoom, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }
}
function puff(x,y,r,color,alpha){
  ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function drawDust(){
  ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
  for(const e of game.effects){
    if(e.kind!=="dust"||!fxInView(e))continue;
    const t=e.t/e.dur;
    for(let i=leanEffects?1:0;i<3;i++){
      const x=e.x-e.vx*t*14+Math.sin(e.phase+i*2)*(4+t*9);
      mist(x-e.vx*t*17,e.y-e.vy*t*26-t*(6+i*6),7+t*(13+i*4),i?0:1,.64*(1-t));
    }
  }
  ctx.restore();
}
function drawBurning(b,r){
  const hp=b.hp/b.maxHp,n=hp<.24?3:hp<.45?2:1;
  ctx.save();ctx.translate(r.cx,r.by-r.h*.48);ctx.scale(cam.zoom,cam.zoom);
  for(let i=0;i<n;i++){
    const x=[0,-.21,.22][i]*r.w/cam.zoom,y=i?8:0,time=game.time+b.id*.7+i*.43;
    for(let j=0;j<6;j++){
      const f=(time*.64+j/6)%1;
      puff(x+f*19+Math.sin(time*3+j)*4,y-12-75*f,5+14*f,hp<.45?"#302c27":"#655c50",.51*(1-f));
    }
    if(hp>=.5&&!(b.burnUntil>game.time))continue;
    const h=(hp<.24?37:24)+6*Math.sin(time*15),lean=7*Math.sin(time*10);
    puff(x,y-9,22,"#ff7920",.23);
    ctx.globalAlpha=.95;
    for(const [s,color] of [[1,"#da4518"],[.75,"#ff961c"],[.43,"#fff09a"]]){
      ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-12*s,y);
      ctx.quadraticCurveTo(x-15*s,y-h*s*.5,x+lean*s,y-h*s);
      ctx.bezierCurveTo(x-3*s,y-h*s*.44,x+19*s,y-h*s*.31,x+9*s,y);
      ctx.quadraticCurveTo(x,y+7*s,x-12*s,y);ctx.fill();
    }
    const t=time*1.6%1;puff(x+12*t,y-h*t-12,1.8,"#ffdc73",1-t);
  }
  ctx.restore();
}
function drawProjectiles(){
  const crowded=game.projectiles.length>64;
  for(const p of game.projectiles){
    if(!fxInView(p))continue;
    const dx=p.tx-p.ox,dy=p.ty-p.oy;
    const t=Math.min(1,Math.hypot(p.x-p.ox,p.y-p.oy)/Math.max(1,Math.hypot(dx,dy)));
    const z=4*p.arc*t*(1-t)+(p.lift||0)*(1-t),s=cam.zoom;
    ctx.save();ctx.translate(cam.x+p.x*s,cam.y+p.y*s);ctx.scale(s,s);
    puff(0,9,p.stone?6:2,"#282010",.22);ctx.globalAlpha=1;
    // 铳弹和炮弹太快，只画弹丸；震天雷带火星。
    if(p.gun||p.bomb){
      ctx.translate(0,-z);
      if(p.bomb){ctx.save();ctx.rotate(t*8);puff(-5,-5,3,"#ffb53d",1);mist(-6,-6,9,3,.8);ctx.restore()}
      puff(0,0,p.stone?6:p.bomb?5:2.6,"#26221f",1);puff(-1,-1,p.stone?3:p.bomb?2.4:1.1,"#8d8578",1);
      ctx.restore();continue;
    }
    if(quality!=="low"&&(!crowded||p.fire||p.stone)){
      const span=Math.min(t,(p.stone?84:p.fire?89:69)/Math.max(1,Math.hypot(dx,dy)));
      let x0=0,y0=-z;
      const segments=leanEffects?3:6;
      for(let j=1;j<=segments;j++){
        const i=j*6/segments,u=t-span*i/6,x=(u-t)*dx,y=(u-t)*dy-4*p.arc*u*(1-u),a=1-i/7;
        if(p.stone)mist(x,y,6+i*1.7,0,a*.49);
        else{
          if(p.fire)mist(x,y,14-i,2,a*.86);
          ctx.globalAlpha=a*.91;ctx.strokeStyle=p.fire?(i<3?"#ffef8a":"#ff7524"):"#fff5cb";
          ctx.lineWidth=(p.fire?5:2.2)*a+.25;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke();
        }
        x0=x;y0=y;
      }
    }
    ctx.globalAlpha=1;
    ctx.translate(0,-z);ctx.rotate(Math.atan2(dy-4*p.arc*(1-2*t),dx));
    if(p.bolt){
      // 弩车的大箭：粗杆、铁镞、三片尾羽。
      ctx.fillStyle="#38271a";ctx.fillRect(-34,-2.6,38,5.2);ctx.fillStyle="#b9773f";ctx.fillRect(-33,-1.5,36,3);
      ctx.fillStyle="#f0dcae";ctx.fillRect(-35,-5,10,3);ctx.fillRect(-35,2,10,3);
      ctx.fillStyle="#26221f";ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(1,-6);ctx.lineTo(4,0);ctx.lineTo(1,6);ctx.fill();
      ctx.fillStyle="#c9d0cd";ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(3,-3.6);ctx.lineTo(5,0);ctx.lineTo(3,3.6);ctx.fill();
    }else if(p.stone){
      ctx.rotate(t*9);ctx.fillStyle="#382f27";ctx.beginPath();ctx.moveTo(-10,-3);ctx.lineTo(-4,-10);
      ctx.lineTo(6,-8);ctx.lineTo(11,2);ctx.lineTo(4,10);ctx.lineTo(-8,7);ctx.fill();
      ctx.scale(.76,.76);ctx.fillStyle="#887964";ctx.fill();ctx.fillStyle="#ddd0ae";ctx.fillRect(-4,-7,8,3);
    }else{
      if(!leanEffects&&quality!=="low"){
        ctx.fillStyle="rgba(255,235,171,.42)";ctx.beginPath();
        ctx.moveTo(-46,0);ctx.lineTo(-6,-1.6);ctx.lineTo(-6,1.6);ctx.fill();
      }
      ctx.fillStyle="#38271a";ctx.fillRect(-21,-1.7,23,3.4);
      ctx.fillStyle=p.color;ctx.fillRect(-23,-1,23,2);
      ctx.fillRect(-22,-3,6,6);
      ctx.fillStyle="#f6ead1";ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-3.6);ctx.lineTo(-3,3.6);ctx.fill();
      if(p.fire){
        mist(-5,0,21,2,.86);puff(-2,0,4,"#ffed84",1);
        ctx.fillStyle="#ff8b28";ctx.fillRect(-29,-1.5,24,3);
      }
    }
    ctx.restore();
  }
}
function drawBuildPreview() {
  if (!buildMode) return;
  if(game.touchBuild&&!game.site)return;
  const gx = game.site?.gx??Math.floor(mouse.wx / TW), gy = game.site?.gy??Math.floor(mouse.wy / TH);
  const ok = canPlace(buildMode, gx, gy) && game.vision.visible({x:tileCX(gx),y:tileBY(gy)}) && canAfford("player", spec(buildMode).cost);
  const b = { k: buildMode, gx, gy, x: tileCX(gx), y: tileBY(gy), side: "player" };
  const r = buildingRect(b), im = structureArt(b);
  ctx.save();
  ctx.globalAlpha = 0.65;
  if (im && im.width) ctx.drawImage(im, r.x, r.y, r.w, r.h);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = ok ? "#6fd36a" : "#e05a44";
  ctx.fillRect(cam.x + gx*TW*cam.zoom, cam.y + gy*TH*cam.zoom, TW*cam.zoom, TH*cam.zoom);
  ctx.globalAlpha=1;ctx.lineWidth=2;ctx.strokeStyle=ok?"#dcffac":"#ff9676";
  ctx.strokeRect(cam.x+gx*TW*cam.zoom,cam.y+gy*TH*cam.zoom,TW*cam.zoom,TH*cam.zoom);
  ctx.restore();
}
function drawSelectionBox() {
  if (!drag.active || drag.mode !== "select" || !drag.moved) return;
  ctx.save();
  ctx.fillStyle = "rgba(240,211,147,.12)";
  ctx.strokeStyle = "#f0d393"; ctx.lineWidth = 1;
  ctx.fillRect(drag.sx, drag.sy, drag.ex-drag.sx, drag.ey-drag.sy);
  ctx.strokeRect(drag.sx, drag.sy, drag.ex-drag.sx, drag.ey-drag.sy);
  ctx.restore();
}
function drawVolleyWakes(){
 if(leanEffects&&game.projectiles.length>48)return;
 const recent=game.projectiles.filter(p=>!p.stone&&!p.gun&&!p.bomb&&p.release!=null&&game.time-p.release<.11);
 if(!recent.length)return;ctx.save();ctx.lineCap="round";
 for(const p of recent){if(!seen(p))continue;const k=Math.min(1,(game.time-p.release)/.11),x=cam.x+p.ox*cam.zoom,y=cam.y+(p.oy-8)*cam.zoom;
  ctx.globalAlpha=.26*(1-k);ctx.strokeStyle=p.fire?"#ffba68":"#f5edd7";ctx.lineWidth=1.2*cam.zoom;ctx.beginPath();ctx.moveTo(x-6*cam.zoom,y);ctx.lineTo(x+(p.tx-p.ox)*.035,y+(p.ty-p.oy)*.035);ctx.stroke()}ctx.restore();
}
let selectedActors=null,compactLabels=false,leanEffects=false;
// Only the battlefield changes resolution. The HUD, tap positions, camera
// and the simulation stay in CSS pixels and world coordinates.
let crowdResolution=false,lastDrawAt=0,slowCrowdMs=0,quietMs=0,previousBodies=0;
function adjustBattleResolution(now){
  const gap=now-lastDrawAt;
  lastDrawAt=now;
  if(quality!=="auto"||window.devicePixelRatio<=1.2)return;
  if(gap<=0||gap>350||paused||document.hidden){
    slowCrowdMs=quietMs=0;return;
  }
  if(!crowdResolution){
    // Do not react to one long frame, e.g. entering the map or a single pinch.
    slowCrowdMs=previousBodies<60?0:Math.max(0,slowCrowdMs+(gap>=36?Math.min(gap,100):-gap*1.5));
    if(slowCrowdMs<650)return;
  }else{
    quietMs=previousBodies<38?quietMs+gap:0;
    if(quietMs<2300)return;
  }
  crowdResolution=!crowdResolution;
  slowCrowdMs=quietMs=0;
  sizeBattleCanvas();
}
// 光照只铺在战场，军衔和指令保持原色。缓存半分辨率光场，不逐帧模糊。
let fieldLight,impactLight=0;
function lightField(){
  if(quality==="low"||fieldWidth<1||H<1)return;
  const w=Math.ceil(fieldWidth/2),h=Math.ceil(H/2);
  if(!fieldLight||fieldLight.width!==w||fieldLight.height!==h){
    const c=fieldLight=document.createElement("canvas");
    c.width=w;c.height=h;
    const g=c.getContext("2d");
    const sun=g.createLinearGradient(0,0,w*.38,h*.85);
    sun.addColorStop(0,"#ffe3a050");sun.addColorStop(.58,"#ffd17b10");sun.addColorStop(1,"#17355929");
    g.fillStyle=sun;g.fillRect(0,0,w,h);
    g.save();g.scale(w,h);
    const edge=g.createRadialGradient(.48,.49,.22,.48,.49,.74);
    edge.addColorStop(0,"#071d3000");edge.addColorStop(1,"#071d306b");
    g.fillStyle=edge;g.fillRect(0,0,1,1);g.restore();
    const rays=g.createLinearGradient(0,0,w*.65,-w*.27);
    for(const [t,a] of [[0,0],[.09,13],[.115,2],[.16,24],[.3,0],[.34,8],[.37,0],[1,0]])
      rays.addColorStop(t,"rgba(255,235,174,"+a/255+")");
    g.fillStyle=rays;g.fillRect(0,0,w,h);
  }
  ctx.save();
  ctx.globalAlpha=1-impactLight;
  ctx.drawImage(fieldLight,0,0,fieldWidth,H);
  ctx.restore();
}
// Use the back of the mine mouth for sorting so workers stay visible at the entrance.
function battleDepth(o){return (shownTroops.get(o.id)||o).y-(o.node==="gold"?22:0)}
function castShadows(items){
  if(leanEffects)return;
  ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
  ctx.fillStyle="#10223842";ctx.beginPath();
  for(const u of items){
    if(u.hp<=0)continue;
    const p=shownTroops.get(u.id)||u,b=BT[u.k];
    if(b&&(terrain.tiger||u.node||!u.built))continue;
    const r=b?(u.k==="hq"?75:36):mounted(u.k)?23:16;
    const x=p.x+r*.65,y=p.y+r*.26;
    ctx.moveTo(x+r*Math.cos(.38),y+r*Math.sin(.38));
    ctx.ellipse(x,y,r,r*(b?.38:.29),.38,0,Math.PI*2);
  }
  ctx.fill();ctx.restore();
}
function render() {
  if(mobileView()){
    const label=cam.zoom>.72?"全景":"近景";
    if($("cameraMode").textContent!==label)$("cameraMode").textContent=label;
  }
  paintTime=performance.now();
  adjustBattleResolution(paintTime);
  if(shownTroops.size)shownTroops.clear();
  // Hysteresis prevents switching cache sizes repeatedly during a pinch.
  const pixelsPerTexel=cam.zoom*dpr*.63;
  if(quality==="high"||pixelsPerTexel>=(spriteScale===1?.78:.91))spriteScale=1;
  else if(pixelsPerTexel<(spriteScale===.625?.71:.64))spriteScale=.625;
  else spriteScale=.75;
  selectedActors=game.selection.length>8?new Set(game.selection):null;
  ctx.clearRect(0, 0, W, H);
  ctx.save();battlePulse();drawGround();drawFields();
  for(const p of game.bridges){
    const x=cam.x+p.x*cam.zoom,y=cam.y+(p.y-86)*cam.zoom;
    if(x<-60||x>fieldWidth+60)continue;
    ctx.save();ctx.fillStyle="#16201dec";ctx.fillRect(x-58,y-12,116,24);
    ctx.font="bold 12px sans-serif";ctx.textAlign="center";
    const colorSide=p.claim||p.owner;ctx.fillStyle=p.contested?"#ffce88":colorSide==="player"?"#b5f398":colorSide?"#ff9a82":"#f8e6bc";
    ctx.fillText(p.name+" · "+(p.contested?"争夺":p.claim?(p.claim==="player"?"我方还需":"敌方还需")+Math.ceil(8-p.progress)+"秒":p.owner==="player"?"我军":p.owner?"敌军":"中立"),x,y+4);
    ctx.restore();
  }
  for(const ruin of game.ruins)if(seen(ruin))drawRuin(ruin);
  drawDust();
  const left=-cam.x/cam.zoom-135,right=(fieldWidth-cam.x)/cam.zoom+135;
  const top=-cam.y/cam.zoom-65,bottom=(H-cam.y)/cam.zoom+270;
  const inView=o=>o.x>left&&o.x<right&&o.y>top&&o.y<bottom;
  const items=game.vision.buildings().filter(b=>b.hp>0&&inView(b));
  if(terrain.tiger){
   ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
   ctx.fillStyle='#342a2136';
   for(const b of items){
    const s=b.k==='hq'?1.3:b.k==='wall'||b.k==='trap'?.52:.87;
    ctx.beginPath();ctx.ellipse(b.x+19*s,b.y+5*s,62*s,17*s,.14,0,Math.PI*2);ctx.fill()
   }
   ctx.restore()
  }
  const buildingCount=items.length;
  for(const list of [game.fallen,game.units])for(const u of list)if(inView(u)&&seen(u))items.push(gameOver&&u.hp>0?finaleUnit(u):u);
  healActors.clear();
  if(game.effects.some(e=>e.kind==="heal")){
    for(let i=buildingCount;i<items.length;i++)if(items[i].hp>0)healActors.set(items[i].id,items[i]);
  }
  const bodies=items.length-buildingCount;
  BattleArt.beginFrame(bodies>=110&&quality!=="high");
  previousBodies=bodies;
  compactLabels=bodies>=40&&cam.zoom<1.13;
  leanEffects=quality==="low"||quality==="auto"&&(bodies>=72||bodies>=40&&pointers.size>0);
  callouts.length=0;
  muster(items);updateArmySound(items);
  const march=terrain.tiger&&!gameOver?marchScene(game,terrain,items,paintTime/1000,u=>unitBlendXY(u,paintTime),mounted,leanEffects,reduceBattleMotion?.matches):null;
  if(march)marchGround(ctx,cam,march);
  if(terrain.tiger)fordWake(ctx,items,cam,game.time,terrain,leanEffects);
  drawSparrows(items);drawStandards(items);
  if(networkBattle||guest()){
    for(let i=buildingCount;i<items.length;i++){
      const u=items[i];
      if(u.deadAt!=null||!u.samples)continue;
      const [x,y]=unitBlendXY(u,paintTime);
      if(u.hp>0)shownTroops.set(u.id,{x,y});
    }
    items.sort((a,b)=>battleDepth(a)-battleDepth(b));
  }else items.sort((a,b)=>(a.y-(a.node==="gold"?22:0))-(b.y-(b.node==="gold"?22:0)));
  castShadows(items);
  visibleBadges.length=0;
  const notice=$("toast");
  noticeBounds=notice.style.display==="block"?notice.getBoundingClientRect():null;
  for(const o of items)BT[o.k]?drawBuilding(o):drawUnit(o);
  lightField();
  // 前排绘制完再画军衔，避免后排徽记被挡。
  for(let i=0;i<visibleBadges.length;i+=4){
    const size=visibleBadges[i+3];
    ctx.drawImage(rankBadge(visibleBadges[i]),visibleBadges[i+1],visibleBadges[i+2],size,size);
  }
  if(march)marchFlight(ctx,cam,march);
  selectedActors=null;
  if(!gameOver){drawOrders();drawVolleyWakes();drawProjectiles();drawEffects()}drawMapLayer(game.vision.layer);ctx.restore(); drawBuildPreview(); drawSelectionBox();
  if(!game.nextMini||game.time>=game.nextMini||miniDrag||drag.active||pinch&&pointers.size>1){
    drawMini();game.nextMini=game.time+(quality==="low" ? .15:.08);
  }
}
let miniTerrain;
function drawMini() {
  const sx = mini.width / WORLD_W, sy = mini.height / WORLD_H;
  if(!miniTerrain||miniTerrain.width!==mini.width||miniTerrain.height!==mini.height){
    miniTerrain=document.createElement("canvas");miniTerrain.width=mini.width;miniTerrain.height=mini.height;
    const g=miniTerrain.getContext("2d",{willReadFrequently:true});
    g.drawImage(landscape,0,0,mini.width,mini.height);
    g.fillStyle="#0a353b6b";g.fillRect(0,0,mini.width,mini.height);
  }
  mctx.drawImage(miniTerrain,0,0);
  for (const b of game.vision.buildings()) {
    if(b.node&&b.stock===0)continue;
    mctx.fillStyle = b.teamColor || (b.node ? (deposits[b.ore]?.color||"#e3b877") :
      (b.side === "player" ? "#6fd3f5" : (b.side === "enemy" ? "#f05a44" : "#888")));
    const w = (b.k === "hq" ? 7 : 4), h = (b.k === "hq" ? 5 : 3);
    mctx.fillRect(b.x*sx - w/2, b.y*sy - h/2, w, h);
  }
  for (const u of game.units) {
    if(!seen(u))continue;
    mctx.fillStyle = u.teamColor || (u.side === "player" ? "#bff0ff" : "#ff9b88");
    mctx.fillRect(u.x*sx - 1, u.y*sy - 1, 2, 2);
  }
  mctx.globalAlpha=.45;mctx.drawImage(game.vision.layer,0,0,mini.width,mini.height);mctx.globalAlpha=1;
  mctx.save();mctx.font="bold 12px sans-serif";mctx.textAlign="center";
  for(const p of game.fields){
    if(p.spent)continue;
    const x=Math.round(p.x*sx),y=Math.round(p.y*sy);
    mctx.fillStyle="#14221f";mctx.beginPath();mctx.arc(x,y,7,0,Math.PI*2);mctx.fill();
    mctx.fillStyle=p.lastOwner==="player"?"#88ffbf":p.lastOwner?"#ff917b":"#ffde86";
    mctx.fillText(p.found?p.name[0]:"?",x,y+4);
  }
  mctx.restore();
  for(const y of terrain.bridges){
    const x=terrain.river(y)*sx;
    const post=game.bridges.find(b=>b.y===y)||{};
    mctx.fillStyle=post.contested||post.claim?"#ffffff":post.owner==="player"?"#6fffa6":post.owner?"#ff715e":"#ffdb8a";mctx.fillRect(x-7,y*sy-2,14,4);
  }
  const u=troops()[0];
  if(u?.route?.path.length){
    mctx.strokeStyle="#ffec9e";mctx.lineWidth=2;mctx.beginPath();mctx.moveTo(u.x*sx,u.y*sy);
    for(let i=u.route.path.length-1;i>=0;i--){const p=u.route.path[i];mctx.lineTo(p.x*sx,p.y*sy)}
    mctx.stroke();
  }
  if(game.alarm?.until>game.time){
    mctx.strokeStyle="#ff654e";mctx.lineWidth=3;mctx.beginPath();
    mctx.arc(game.alarm.x*sx,game.alarm.y*sy,6+4*Math.sin(game.time*6),0,2*Math.PI);mctx.stroke();
  }
  const vx = -cam.x/cam.zoom*sx, vy = -cam.y/cam.zoom*sy;
  mctx.strokeStyle = "#e0fff5"; mctx.lineWidth = 2;
  mctx.strokeRect(vx, vy, (fieldWidth)/cam.zoom*sx, H/cam.zoom*sy);
}

// ==================== UI ====================
function updateGuide(){
  const army=sideUnits("player").filter(u=>u.hp>0&&u.k!=="worker");
  const filled=reserved("player")>=popCap("player");
  $("pop").classList.toggle("full",filled);
  const armyKey=document.querySelector('#tools [data-order="army"]');
  armyKey.textContent=army.length?"全军"+army.length:"全军";
  const guide=$("guide"),bar=producer(),units=troops();
  let action="",label="";
  if(!buildMode){game.site=null;game.touchBuild=false}
  if(!game.guided&&!mode&&!buildMode&&!(game.alarm?.until>game.time)&&activeTab!=="tech"){
    if(units.some(u=>u.k!=="worker")){action="advance";label="推进 · 沿途自动迎敌"}
    else if(!game.selection.length||bar?.k==="barracks"){
      if(army.length){action="army";label="选中全军 · "+army.length+" 人"}
      else if(!bar){
        const own=sideBuildings("player").filter(b=>b.hp>0);
        const has=k=>own.some(b=>b.k===k);
        if(own.some(b=>b.built&&camps.includes(b.k))){action="camp";label="前往军营 · 训练士兵"}
        else if(!game.mission&&!own.some(b=>camps.includes(b.k))){
          const k=!has("goldvault")?"goldvault":!has("grainvault")?"grainvault":"barracks";
          if(canAfford("player",spec(k).cost)){action=k;label="建造"+spec(k).name+" · "+spec(k).cost.gold+"金"+(spec(k).cost.food?" "+spec(k).cost.food+"粮":"")}
        }
      }
      else if(activeTab==="train"&&!bar.queue.length){action="train";label="训练盾剑兵 · 70金 30粮"}
    }
  }
  if(filled&&!game.selection.length&&!mode&&!buildMode){action="house";label="人口已满 · 建民居"}
  if(buildMode&&game.site){
    const {gx,gy}=game.site;
    action="place";
    label=!game.vision.visible({x:tileCX(gx),y:tileBY(gy)})?"超出视野 · 请重新选址":
      !canPlace(buildMode,gx,gy)?(spec(buildMode).waterside&&!terrain.roads?"请选临河空地":"位置受阻 · 请重新选址"):
      !canAfford("player",spec(buildMode).cost)?"等待资源":"确认建造 · "+spec(buildMode).name;
  }
  guide.hidden=!action;guide.dataset.action=action;guide.textContent=label;
  $("miniWrap").classList.toggle("targeting",["advance","move","patrol","rally"].includes(mode));
  document.querySelector('#tools [data-order="camp"]').classList.toggle("nextAction",action==="camp");
  armyKey.classList.toggle("nextAction",action==="army");
}
$("guide").addEventListener("click",()=>{
  const action=$("guide").dataset.action;
  if(action==="place"&&buildMode&&game.site){
    if(queueBuild(buildMode,game.site.gx,game.site.gy,"player")){
      game.site=null;if(!append){buildMode=null;if(mobileView())toggleDrawer(true)}
    }
    refreshUI();
  }
  else if(action==="train"&&producer()){queueUnit("infantry",producer());refreshUI()}
  else if(["house","goldvault","grainvault","barracks"].includes(action)){select([]);buildMode=action;canvas.classList.add("building");game.touchBuild=matchMedia("(pointer:coarse)").matches;toast("在视野内的空地上点选位置");refreshUI()}
  else if(action)command(action);
});
function unitDetails(o){
  const d=UT[o.k];
  if(o.k==="worker")return o.carry?"运送 "+o.carry+(o.cargoOre==="grain"||o.cargoOre==="harvest"?" 粮":" 金")+" · 入库后到账":"选中农夫点矿或麦田 · 铜16 银40 金80 田8/24";
  if(d.aura){
    const a=d.aura,who=({horse:"骑兵",ranged:"射手与攻城器",siege:"攻城器",foot:"步兵"})[a.who]||"友军",up=v=>"+"+Math.round((byTier(v,o)-1)*100)+"%";
    return "周围"+who+[a.hit&&"攻击 "+up(a.hit),a.rate&&"攻速 "+up(a.rate),a.speed&&"移速 "+up(a.speed),a.heal&&"每秒恢复 "+byTier(a.heal,o),
      a.ward&&"减伤 "+Math.round(byTier(a.ward,o)*100)+"%",a.mend&&"城池每秒修复 "+byTier(a.mend,o)].filter(Boolean).join("，");
  }
  if(d.mark)return "照见周围敌军，使其受伤 +"+Math.round((byTier(d.mark[1],o)-1)*100)+"%";
  if(o.k==="medic")return "每次治疗 "+19*rankPower(o)+" 生命";
  return "攻"+d.dmg*rankPower(o)+" 防"+armorOf(o)+" 射"+d.range+" 速"+d.speed;
}
$("selInfo").addEventListener("click",()=>{
  if(game?.selection.length!==1)return;
  const o=game.selection[0];
  if(UT[o.k])toast(unitDetails(o));
  else if(spec(o.k,o.side)?.income){
    const gold=!!spec(o.k,o.side).income.gold;
    toast("全城建筑合计还可产出 "+Math.ceil(game.reserves.player[gold?"gold":"food"])+(gold?" 金":" 粮"));
  }
});
function moraleBar(sel){
  let total=0,count=0,flee=0,encircled=0,rally=0,relief=0,vets=0,shock=0;
  for(const u of sel){
    if(u.side!=="player"||!morale.eligible(u,UT))continue;
    count++;total+=u.morale??morale.base;
    if(u.routing)flee++;
    else if(u.moraleCause===3||u.moraleCause===5)encircled++;
    else if(u.moraleCause===7)relief++;
    else if(u.moraleCause===2)rally++;
    else if(u.moraleCause===4)shock++;
    else if(u.moraleCause===6)vets++;
  }
  if(!count)return "";
  const n=Math.round(total/count),cause=flee?"溃退"+(count>1?flee:""):relief?"援至":rally?"重整":encircled?"受围":shock?"折损":n<40?"动摇":n>=90?"高昂":vets?"老兵":"稳定";
  const color=flee||n<40?"#ff987e":encircled||n<60?"#ffce77":"#8de0cb";
  return '<div class="moraleLine" style="--spirit:'+color+'"><span>士气 '+n+'</span><i><b style="width:'+n+'%"></b></i>'+cause+'</div>';
}
function refreshUI() {
  if (!game) return;
  $("objective").hidden=!game.mission||gameOver;
  if(game.mission)$("objective").textContent=missionText();
  $("gold").textContent = Math.floor(game.player);
  $("food").textContent = Math.floor(game.playerFood);
  const used=popUsed("player"),pending=reserved("player")-used;
  $("pop").textContent = used+(pending?"+"+pending:"")+"/"+popCap("player");
  const m = Math.floor(game.time/60), s = Math.floor(game.time%60);
  const found=game.fields.filter(p=>p.found).length+"/"+game.fields.length;
  if($("mapCount").textContent!==found)$("mapCount").textContent=found;
  $("clock").textContent = String(m).padStart(2,"0") + ":" + String(s).padStart(2,"0");
  const supplies=game.bridges.filter(p=>p.supply>0&&p.owner==="player"&&!p.contested&&!p.claim).length;
  const remaining=Math.max(0,(networkBattle?.room?.opts.truce||0)-Math.floor(networkBattle?.latest||0));
  const ceasefire=remaining?"停战 "+Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0"):"";
  $("supply").textContent=ceasefire||(networkBattle&&!game.bridges.length?(terrain.tiger?"虎牢关":terrain.seven?"七雄争霸":"九州逐鹿"):supplies?"桥运 +"+(supplies*1.5)+"金 +"+supplies+"粮/秒":game.bridges.some(p=>p.supply>0)?"驻桥 8 秒夺补给":"桥运补给已尽");
  const f = FACTIONS[game.faction];
  $("hudFaction").textContent = f.name;
  $("hudFaction").style.color = f.light; $("hudFaction").style.borderColor = f.color;$("hudFaction").style.background=f.hud;

  const sel = game.selection.filter(o => o.hp > 0);
  game.selection = sel;
  syncCommands();updateGuide();
  const info = $("selInfo");
  let summary;
  if(workerSelection()){
    const u=sel[0],d=deposits[u.target?.ore];
    const work=u.escape?"避险":u.carry?"运回 "+u.carry+(["grain","harvest"].includes(u.cargoOre)?"粮":"金"):
      u.task==="gather"?(d?.name||"采集"):({move:"移动",repair:"维修",build:"施工"})[u.task]||"待命";
    summary='<div class="title">农夫 · '+sel.length+'人</div><div class="sub">'+
      (sel.length===1?work+" · "+Math.ceil(u.hp)+"/"+Math.ceil(u.maxHp):"运货 "+sel.filter(w=>w.carry).length+" · 待命 "+sel.filter(w=>w.task==="idle").length)+'</div>';
  }else if(sel.length>1&&sel.every(u=>UT[u.k])){
    const health=sel.reduce((v,u)=>v+u.hp,0)/sel.reduce((v,u)=>v+u.maxHp,0);
    const queued=sel[0].orders?.length||0;
    const back=sel.filter(u=>UT[u.k].ranged).length,aid=sel.filter(u=>UT[u.k].support).length;
    summary=`<div class="title">${window.MarchFormation.title(game.faction)} · ${sel.length}人 · ${Math.round(health*100)}%${queued?" +"+queued:""}</div><div class="sub">${tactics.benefits[game.faction]||""} · 近${sel.length-back-aid} 远${back} 援${aid}</div><div class="hpbar"><i style="width:${health*100}%"></i></div>`;
  }else if (!sel.length) {
    summary = `<div class="title">战场指挥</div><div class="sub">${networkBattle?"点选单位下令 · 双指缩放":"桥运限时 600 秒 · 每秒 1.5金 1粮"}</div>
      <div class="desc">点农夫再点矿。铜16、银40、金80，建仓缩短运距。</div>`;
  } else {
    const label={move:"移动",advance:"推进",hold:"警戒",patrol:"巡逻",attack:"攻击",build:"施工",repair:"维修",gather:"采集",idle:"待命"};
    const o = sel[0], multi = sel.length > 1 ? ` <span style="color:#a89a82;font-size:11px">等 ${sel.length} 个单位</span>` : "";
    const isB = !!BT[o.k], nm = isB ? spec(o.k,o.side).name : nameOfUnit(o.side, o.k);
    const dsc=isB?spec(o.k,o.side).desc:unitDetails(o);
    const cover=o.ambush?"伏 · ":o.steady?"守 · ":o.braced?"拒 · ":o.line?"阵 · ":o.tactic?o.tactic.kind+" · ":o.escape?"避险 · ":o.guardPost?.returning?"归队 · ":o.guardPost?.foe?.hp>0?"迎敌 · ":!isB&&terrain.type(o.x,o.y)==="forest"?"林中 · ":"";
    summary = `<div class="title">${cover}${nm}${isB||o.k==="siege"?"":" Lv."+o.tier}${multi}</div>
      <div class="sub">${isB||o.k==="siege"?"我方":o.tier===3?tactics.veteran(o.k,UT[o.k])||"精锐":Math.floor(o.xp)+"/"+(o.tier===1?100:300)+"经验"} · ${o.k==="hq"?"减伤"+Math.round(protection(o.side)*100)+"%":isB&&!o.built?"施工 "+Math.floor(o.progress*100)+"%":isB&&game.time-o.repaired<.25?"维修中":label[o.task]||"生命"}${o.orders?.length?" +"+o.orders.length:""} · ${Math.ceil(o.hp)}/${Math.ceil(o.maxHp)}</div>
      <div class="desc">${dsc}</div>
      <div class="hpbar"><i style="width:${clamp(o.hp/o.maxHp*100,0,100)}%"></i></div>`;
  }
  if(sel.length)summary+=moraleBar(sel);
  if(info._summary!==summary){
    const u=sel.length===1&&UT[sel[0].k]&&sel[0].k!=="siege"?sel[0]:null;
    const portrait=u&&(info.querySelector(".portrait")||document.createElement("canvas"));
    info.innerHTML=summary;info._summary=summary;
    if(u){
      const key=game.faction+"-"+u.k+"-"+u.tier+"-"+(u.uniformIndex??u.teamIndex);
      if(portrait.dataset.unit!==key){
        portrait.width=portrait.height=92;portrait.className="portrait";portrait.dataset.unit=key;
        const frame=document.createElement("canvas");frame.width=frame.height=92;
        BattleArt.icon(frame,game.faction,UT[u.k].art||u.k,u.tier,u.uniformIndex??u.teamIndex);
        portrait.getContext("2d").drawImage(frame,15,5,62,62,0,0,92,92);
      }
      info.prepend(portrait);
    }
  }
  const body = $("panelBody");
  if(activeTab==="gather"||activeTab==="fix"){workPanel(body);return}
  if (activeTab === "build") {
    const groups = { eco:"经济", mil:"军事设施", def:"城防与警戒" };
    let html = "";
    for (const [cat, label] of Object.entries(groups)) {
      html += `<div class="section-title">${label}</div>`;
      for (const k of Object.keys(BT)) {
        const d = spec(k); if (d.cat !== cat) continue;
        const detail=terrain.roads&&d.waterside?d.desc.replace("临河建造 · ","").replace("箭守河岸","箭守营地"):d.desc;
        const afford = canAfford("player", d.cost);
        html += `<div class="item ${buildMode === k ? "active":""} ${afford ? "":"disabled"}" data-act="build" data-k="${k}" title="${detail}">
          <img data-structure="${k}"><div class="txt"><div class="nm">${d.name}</div><div class="skill">${detail}</div><div class="cost">${fmtCost(d.cost)}</div></div></div>`;
      }
    }
    if(body._html!==html||body._nation!==game.faction){
      body.innerHTML=html;body._html=html;body._nation=game.faction;
      for(const icon of body.querySelectorAll("[data-structure]")){const im=imgs[game.faction+"-"+icon.dataset.structure];if(im)icon.src=im.src}
    }
  } else if (activeTab === "train") {
    const prod = sel.filter(o => o.built && o.side === "player" && production(o.k));
    if (!prod.length) { body._html=null; body.innerHTML = `<div class="section-title">训练</div><div class="queue">选中我方王宫或军营后可训练单位。</div>`; }
    else {
      const b=prod[0],allowed=recruits(b);
      let html='<div class="trainingBar"><div class="queue"></div><button id="undoTrain">撤回</button></div>';
      if(camps.includes(b.k))html+='<button id="repeatTrain" aria-pressed="'+!!b.repeatUnit+'"></button>';
      for (const k of allowed) {
        const d = UT[k], price = costOf("player",k), ok = canAfford("player", price) && reserved("player")+d.pop <= popCap("player");
        html += `<div class="item ${ok ? "":"disabled"}" data-act="train" data-k="${k}" data-id="${b.id}">
          ${k==="siege"?'<div class="ico">攻</div>':'<canvas class="soldier" width="92" height="92"></canvas>'}<div class="txt"><div class="nm">${nameOfUnit("player",k)}</div><div class="skill">${UT[k].trait}</div>
          <div class="cost">${fmtCost(price)}</div><span class="unitPop" title="人口">♟${d.pop}</span></div></div>`;
      }

      if(body._html!==html){body.innerHTML=html;body._html=html;for(const c of body.querySelectorAll(".soldier"))BattleArt.icon(c,game.faction,UT[c.parentElement.dataset.k].art||c.parentElement.dataset.k,1,networkBattle?.seat)}
      const first=b.queue[0],undo=body.querySelector("#undoTrain");
      const seconds=first?Math.ceil((trainSeconds(first)-b.queueTime)/reinforcement(b)):0;
      const queue=body.querySelector(".queue");
      queue.textContent=first?nameOfUnit("player",first)+" · "+seconds+"秒\n"+(reinforcement(b)>1?"加速训练":"训练中")+"　共"+b.queue.length+"人":"队列空闲";
      if(networkBattle){networkBattle.training=b;networkBattle.queueBar=queue}
      queue.style.setProperty("--trained",first?Math.min(100,100*b.queueTime/trainSeconds(first))+"%":"0%");
      const repeat=body.querySelector("#repeatTrain");
      if(repeat){
        const k=b.repeatUnit,d=UT[k];
        const wait=k&&!first?(reserved("player")+d.pop>popCap("player")?"等人口":!canAfford("player",costOf("player",k))?"等钱粮":"准备中"):"";
        repeat.textContent=b.choosingRepeat?"请选择兵种 · 点此取消":k?"停连训 · "+nameOfUnit("player",k)+(wait?" · "+wait:""):first?"连续训练"+nameOfUnit("player",b.queue.at(-1)):"连训 · 点此再选兵种";
      }
      undo.disabled=!first;
      undo.textContent=first?"撤回\n"+nameOfUnit("player",b.queue.at(-1)):"撤回";

    }
  } else {
    body._html=null; const ac = sel.find(o => o.built && o.side === "player" && o.k === "academy");
    const {tech}=nationOf("player");
    body.innerHTML=ac?["atk","def"].map((k,i)=>{
      const done=game[k+"Lv"],cost=techCost[k];
      return '<div class="item '+(done||!canAfford("player",cost)?"disabled":"")+'" data-act="upg" data-id="'+ac.id+'" data-k="'+k+'"><div class="txt"><div class="nm">'+tech[k].name+'</div><div class="skill">'+tech[k].desc+'</div><div class="cost">'+(done?"已研修":fmtCost(cost))+'</div></div></div>'
    }).join(""):"请选择"+spec("academy").name;
  }
}


function getObj(id) { return game.buildings.find(b => b.id === id) || game.units.find(u => u.id === id); }

// ==================== 交互 ====================
function sizeBattleCanvas(){
  dpr=Math.min(quality==="high"?2:quality==="low"?1:crowdResolution?1.2:1.5,window.devicePixelRatio||1);
  canvas.style.width=fieldWidth+"px";
  canvas.width=Math.round(fieldWidth*dpr);canvas.height=Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function resize(keep=false,anchor=false) {
  const center=keep&&fieldWidth>0?screenToWorld(fieldWidth/2,H/2+18):null;
  fieldWidth=Math.max(1,window.innerWidth-($("panel").classList.contains("folded")?0:$("panel").offsetWidth));
  W = window.innerWidth; H = window.innerHeight;
  crowdResolution=false;
  previousBodies=slowCrowdMs=quietMs=lastDrawAt=0;
  sizeBattleCanvas();
  if(game){if(center){if(!anchor)focusOn(center)}else resetCam();limitCamera();game.nextMini=0;render()}
}
const landscapePhone=window.matchMedia?.("(orientation:landscape) and (max-height:600px) and (pointer:coarse)");
const mobileView=()=>!!landscapePhone?.matches;
function setMapLarge(large){
  $("miniWrap").classList.toggle("expanded",large);
  mini.setAttribute("aria-label",large?"点地图定位并收起":"小地图，点按放大");
}
function toggleDrawer(fold){
  if($("panel").classList.contains("folded")===fold)return;
  foldPanel(fold);resize(true,mobileView());
}
$("quickBuild").onclick=()=>{
  if(paused||gameOver)return;
  setMapLarge(false);
  if(troops().length||buildMode)toggleDrawer(false);
  else {select([]);toggleDrawer(false);$("panelBody").scrollTop=0}
};
let overviewReturn=null;
$("cameraMode").onclick=()=>{
  const p=screenToWorld(fieldWidth/2,H/2+18),wide=cam.zoom>.72;
  const oldZoom=cam.zoom;
  const back=!wide&&overviewReturn&&overviewReturn.x===cam.x&&overviewReturn.y===cam.y&&overviewReturn.zoom===cam.zoom;
  cam.zoom=wide ? clamp((H-35)/720,.4,.62) : back?overviewReturn.oldZoom:1.08;
  focusOn(back?overviewReturn.p:p);limitCamera();
  overviewReturn=wide?{...cam,p,oldZoom}:null;
};
function syncScreen(){
 const full=!!(document.fullscreenElement||document.webkitFullscreenElement);
 const b=$("screenMode");
 b.title=full?"退出全屏":"全屏";b.setAttribute("aria-label",b.title);
 b.setAttribute("aria-pressed",String(full));
 const home=$("homeScreen");
 home.textContent=full?"退出全屏":"横屏全屏";
 home.setAttribute("aria-pressed",String(full));
}
for(const name of ["fullscreenchange","webkitfullscreenchange"])document.addEventListener(name,syncScreen);
let screenNoticeTimer;
function screenNotice(message){
 if($("start").style.display==="none")return toast(message);
 const notice=$("homeScreenNotice");
 notice.textContent=message;notice.hidden=false;
 clearTimeout(screenNoticeTimer);
 screenNoticeTimer=setTimeout(()=>{notice.hidden=true},5000);
}
async function toggleScreen(){
 const root=document.documentElement;
 try{
   if(document.fullscreenElement||document.webkitFullscreenElement)
     await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else if(root.requestFullscreen||root.webkitRequestFullscreen){
     await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
     if(matchMedia("(pointer:coarse)").matches){
       try{await screen.orientation?.lock?.("landscape")}catch{}
       if(matchMedia("(orientation:portrait)").matches)screenNotice("请将手机转到横屏");
     }
   }else return screenNotice("此浏览器不支持网页全屏，可尝试添加到主屏幕");
   syncScreen();
 }catch{screenNotice("浏览器未允许全屏，可继续横屏游玩")}
}
$("screenMode").onclick=$("homeScreen").onclick=toggleScreen;
function foldPanel(fold){
  $("panel").classList.toggle("folded",fold);
  $("quickBuild").hidden=!fold||gameOver;
  $("fold").setAttribute("aria-expanded",String(!fold));
  $("fold").title=$("fold").textContent=fold?"展开军令栏":"收起军令栏";
  if(!fold&&$("toast").textContent.startsWith("军令栏已收起"))$("toast").style.display="none";
}
$("fold").addEventListener("click",()=>{
  if(!started||paused||gameOver)return;
  const fold=!$("panel").classList.contains("folded");
  toggleDrawer(fold);
  if(fold&&!mobileView())toast("军令栏已收起 · 再点可展开");
});
function resetCam() {
  cam.zoom = clamp((W - 250) / 1550, 0.62, 1.05);
  if(mobileView()){
    cam.zoom=clamp(H/435,.7,.98);
    const h=hqOf("player");
    if(h){focusOn({x:h.x+(h.x>WORLD_W/2?-145:145),y:h.y-60});return}
  }
  focusOn({x:620,y:1020});
}
window.addEventListener("resize", () => { if (started&&window.innerWidth>=window.innerHeight) resize(true); });

function pickAt(wx, wy) {
  // 单位优先
  let best = null, bd = Math.max(22,21/cam.zoom);
  for (const u of game.units) {
    if (u.hp <= 0||!seen(u)) continue;
    const p=shownTroops.get(u.id)||u;
    const d = Math.hypot(p.x - wx, p.y - 20 - wy);
    if (d < bd) { bd = d; best = u; }
  }
  if (best) return best;
  for (let i = game.buildings.length - 1; i >= 0; i--) {
    const b = game.buildings[i], r = buildingRect(b);if(!seen(b))continue;
    const sx=cam.x+wx*cam.zoom, sy=cam.y+wy*cam.zoom;
    if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.by) return b;
  }
  for(const b of game.vision.buildings())if(b.node){
    const r=buildingRect(b),sx=cam.x+wx*cam.zoom,sy=cam.y+wy*cam.zoom;
    if(Math.abs(sx-r.cx)<=r.w/2&&sy>=r.y&&sy<=r.by)return b;
  }
  return null;
}

$("story").addEventListener("click",()=>openStory());
$("backStart").addEventListener("click",()=>$("campaign").close());
$("chapters").addEventListener("click",e=>{
 const b=e.target.closest("[data-stage]");if(!b||b.disabled)return;
 preview=Number(b.dataset.stage);storyView();
});
$("supplyChoice").addEventListener("change",e=>kit=e.target.value);
$("launch").addEventListener("click",()=>{
 if(preview&&!routeBook(selectedFaction)[preview-1].stars)return;
 chapter=preview;$("campaign").close();beginBattle();
});
function returnToBook(){
 const stage=chapter;
 if($("breakMenu").open)$("breakMenu").close();
 started=false;paused=false;gameOver=false;game=null;chapter=-1;
 routView=null;standards=null;lastPulseWorld=null;
 for(const id of ["hud","miniWrap","panel","toast","result","hint"])$(id).style.display="none";
 for(const id of ["alarm","tools","saved","objective"])$(id).hidden=true;
 $("start").style.display="flex";levelView();openStory(stage);
}
$("leaveStory").addEventListener("click",returnToBook);
$("objective").addEventListener("click",()=>{
 const m=game.mission;if(!m)return;
 const point=[game.bridges[FACTIONS[game.faction].south?1:0],hqOf("player"),m.home,{x:2320,y:535},{x:2850,y:535}][m.id];
 focusOn(point);limitCamera();toast(plan(game.faction,m.id)[1]);
});
function prepareBattle(){
  overviewReturn=null;
  setMapLarge(false);foldPanel(mobileView());
  initGame(selectedFaction);resize();
  const m=game.mission;
  $("leaveStory").hidden=!m;
  $("nationHelp").textContent=nationOf("player").help+nationOf("enemy").help;
  $("missionHelp").textContent=m?[FACTIONS[game.faction].campaign[m.id],...plan(game.faction,m.id).slice(1),"攻破敌方王宫也可获胜"].join(" · "):"双桥河谷 · 摧毁敌方王宫获胜";
  $("btnAgain").textContent="再来一局";$("changeSide").textContent="换阵营 / 难度";
  toast(m?plan(game.faction,m.id)[1]:"农夫正在采集 · 点建造栏，自选位置发展城池");
}
$("soloSetup").onclick=()=>{
 $("start").classList.remove("homeMenu");
 const map=$("soloMap");
 if(!map.dataset.painted){
   const art=landscape||paintValley(terrain,WORLD_W,WORLD_H,300/WORLD_W);
   const ctx=map.getContext("2d");
   ctx.drawImage(art,0,0,map.width,map.height);
   ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 15px system-ui";
   [PLAYER_BASE,ENEMY_BASE].forEach((layout,i)=>{
     const [,gx,gy]=layout[0],x=tileCX(gx)*map.width/WORLD_W,y=tileBY(gy)*map.height/WORLD_H;
     ctx.beginPath();ctx.arc(x,y,12,0,2*Math.PI);
     ctx.fillStyle=i?"#ff645e":"#52caff";ctx.fill();ctx.strokeStyle="#17312f";ctx.lineWidth=2;ctx.stroke();
     ctx.fillStyle="#102820";ctx.fillText(String(i+1),x,y);
   });
   map.dataset.painted="true";
 }
 $("soloMe").focus();
};
$("soloExpand").onclick=()=>{
 const expanded=$("soloRules").classList.toggle("mapOpen");
 $("soloExpand").setAttribute("aria-expanded",String(expanded));
 $("soloExpand").textContent=expanded?"收起":"放大";
};
$("prepBack").onclick=()=>{
 if($("soloRules").classList.contains("mapOpen"))$("soloExpand").click();
 $("start").classList.add("homeMenu");$("soloSetup").focus();
};
$("btnStart").addEventListener("click",()=>{chapter=-1;beginBattle()});
function beginBattle(){
  unlockAudio();
  if(!artFor(rivals()))return whenReady(beginBattle);
  trimArt(rivals());openBattle();
}
// 联机时由房间直接开局，缺的图随后补上。
function openBattle(){
  $("start").style.display = "none";
  $("hud").style.display = "flex";
  $("panel").style.display = "flex";
  $("miniWrap").style.display = "block";
  $("hint").style.display = "block";
  unlockAudio();started = true;
  prepareBattle();
}
function restart() {
 if(duo){if(!guest())startDuo(duo,{faction:selectedFaction,level:selectedLevel,round:duo.round+1});return}
  $("result").style.display = "none";
  if (!started) { $("start").style.display = "flex"; return; }
  prepareBattle();
}
$("btnAgain").addEventListener("click", () => {
 if(game.mission?.won&&chapter<4)chapter++;
 restart();
});
let restartTimer;
$("btnAgainTop").addEventListener("click", () => {
  if(networkBattle)return networkBattle.leave();
  if(duo){if(confirm("退出本次双人游戏？"))exitBattle();return}
  if(restartTimer){clearTimeout(restartTimer);restartTimer=null;$("btnAgainTop").textContent="重开";restart();return}
  $("btnAgainTop").textContent="确认";toast("再次点击重开本局");
  restartTimer=setTimeout(()=>{restartTimer=null;$("btnAgainTop").textContent="重开"},3000);
});
function pauseBattle(value){
  if(networkBattle)return networkBattle.dip();
  if(!started||gameOver)return;
  paused=value;if(duo?.live)announce(duo);const menu=$("breakMenu");
  $("btnPause").textContent=value?"继续":"暂停";
  if(value){
    pointers.clear();drag.active=false;miniDrag=null;
    if(!menu.open)menu.showModal();
  }else{
    menu.close();unlockAudio();lastT=performance.now();
  }
}
$("btnPause").addEventListener("click",()=>pauseBattle(!paused));
$("resume").addEventListener("click",()=>pauseBattle(false));
$("breakMenu").addEventListener("cancel",e=>{e.preventDefault();pauseBattle(false)});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&!paused&&!duo?.live&&!networkBattle)pauseBattle(true)});
$("btnSound").addEventListener("click",()=>{
  soundOn=!soundOn;if(soundOn&&!volume)volume=.7;unlockAudio();preferences(true);beep(510,.1,.04);
});
$("musicVolume").addEventListener("input",e=>{
  musicVolume=Number(e.target.value)/100;unlockAudio();preferences(true);updateScore();
});
$("volume").addEventListener("input",e=>{
  volume=Number(e.target.value)/100;soundOn=volume>0;unlockAudio();preferences(true);
});
$("volume").addEventListener("change",()=>beep(560,.14,.08));
$("quality").addEventListener("change",e=>{quality=e.target.value;preferences(true);resize(true)});
$("changeSide").addEventListener("click",()=>game.mission?returnToBook():exitBattle());
$("tabs").addEventListener("click", e => {
  const t = e.target.closest(".tab"); if (!t) return;
  if(game.selection[0])game.selection[0].confirmUntil=0;
  const old=producer();if(old)old.choosingRepeat=false;
  buildMode=null;mode="";$("panelBody").scrollTop=0;
  if(t.dataset.tab==="train"&&!old)return command("camp");
  if(t.dataset.tab==="tech"){
    const academy=sideBuildings("player").find(b=>b.k==="academy"&&b.built&&b.hp>0);
    if(!academy){toast("先建造"+spec("academy").name);select([]);return}
    select([academy]);focusOn(academy);limitCamera();return;
  }
  document.querySelectorAll(".tab").forEach(x => x.classList.remove("active"));
  t.classList.add("active"); activeTab = t.dataset.tab; refreshUI();
});
$("panelBody").addEventListener("click", e => {
  const job=e.target.closest("[data-site]");
  if(job&&workerSelection()){
    const id=Number(job.dataset.site);
    const b=activeTab==="fix"?getObj(id):game.vision.buildings().find(v=>v.id===id);
    if(!b||job.disabled)return;
    mode="";buildMode=null;append=false;
    if(b.node)cmdGather(troops(),b);
    else if(b.side==="player"&&BT[b.k])dispatchWorkers(b,troops(),false);
    if(mobileView())toggleDrawer(true);
    refreshUI();return;
  }
  if(e.target.id==="repeatTrain"){
    const b=producer();if(!b||!camps.includes(b.k))return;
    if(b.repeatUnit){sendAlly("repeat",{id:b.id,k:null});b.repeatUnit=null;toast("已关闭连训 · 保留已排队的士兵")}
    else if(b.queue.length){b.repeatUnit=b.queue.at(-1);sendAlly("repeat",{id:b.id,k:b.repeatUnit});b.retryAt=0;toast("队列结束后连续训练"+nameOfUnit("player",b.repeatUnit))}
    else {b.choosingRepeat=!b.choosingRepeat;toast(b.choosingRepeat?"点选要连续训练的兵种":"已取消")}
    refreshUI();return;
  }
  if(e.target.id==="undoTrain"){
    const b=producer();if(!b?.queue.length)return;
    const k=b.queue.at(-1);if(sendAlly("undo",{id:b.id})){toast("已请求撤回");return}undoRecruit(b);
    toast("已撤回"+nameOfUnit("player",k)+" · 资源已退回");refreshUI();return;
  }
  const it = e.target.closest(".item"); if (!it) return;
  if(it.classList.contains("disabled")&&it.dataset.act==="build")return toast("资源不足");
  const act = it.dataset.act, k = it.dataset.k;
  if (act === "build") {
    mode="";
    game.site=null;game.touchBuild=matchMedia("(pointer:coarse)").matches;
    buildMode = buildMode === k ? null : k;
    if(buildMode&&game.touchBuild)toast(spec(k).waterside&&!terrain.roads?"临河建造 · 先派斥候照亮河岸":"点空地预览 · 可重新选址");
    canvas.classList.toggle("building", !!buildMode);
    refreshUI();
  } else if (act === "train") {
    const b=getObj(Number(it.dataset.id));
    if(!b||b.hp<=0)return;
    if(b.choosingRepeat){
      sendAlly("repeat",{id:b.id,k});b.choosingRepeat=false;b.repeatUnit=k;b.retryAt=0;
      toast("已开启连训 · "+nameOfUnit("player",k));
    }else queueUnit(k,b);
    refreshUI();
  } else if (act === "upg") {
    doUpgrade(getObj(Number(it.dataset.id)), k);
    refreshUI();
  }
});

const troops=()=>game.selection.filter(u=>UT[u.k]&&u.hp>0);
const producer=()=>game.selection.find(b=>b.built&&b.hp>0&&production(b.k));
const pointers=new Map();
let pinch,lastTap;
function focusOn(o){
  cam.x=(fieldWidth)/2-o.x*cam.zoom;
  cam.y=H/2+18-o.y*cam.zoom;
}
function limitCamera(){
  const w=fieldWidth;
  cam.zoom=Math.max(cam.zoom,w/WORLD_W,H/WORLD_H);
  cam.x=clamp(cam.x,w-WORLD_W*cam.zoom,0);
  cam.y=clamp(cam.y,H-WORLD_H*cam.zoom,40);
}
function workerSelection(){
  return game.selection.length>0&&game.selection.every(u=>u.side==="player"&&u.k==="worker"&&u.hp>0);
}
function workPanel(body){
  const repair=activeTab==="fix";
  const sites=repair?sideBuildings("player").filter(b=>b.hp>0&&(!b.built||b.hp<b.maxHp)):
    game.vision.buildings().filter(b=>b.node&&deposits[b.ore]);
  const home=hqOf("player");
  if(home)sites.sort((a,b)=>dist(a,home)-dist(b,home));
  const key=activeTab+":"+sites.map(b=>b.id).join(",");
  if(body._html!==key){
    body._html=key;
    body.innerHTML='<div class="laborList"><div class="laborHint"></div>'+
      sites.map(b=>'<button class="laborSite" data-site="'+b.id+'"><b></b><small></small></button>').join("")+
      '<div style="display:flex;gap:4px"><button data-order="move">移动</button><button data-order="idle">停工</button></div></div>';
  }
  const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
  set(body.querySelector(".laborHint"),repair?(sites.length?"点选派工 · 每金修10生命":"暂无待修建筑"):sites.length?"点选派工 · 运回后入库":"派人探索矿藏和粮田");
  const crew=troops();
  body.querySelectorAll(".laborSite").forEach((btn,i)=>{
    const b=sites[i],d=deposits[b.ore],dry=!repair&&!b.stock;
    const assigned=crew.filter(u=>u.target?.id===b.id).length;
    const known=repair||game.vision.visible(b);
    const place=home&&b.x!==home.x?(b.x>WORLD_W/2?"东":"西")+(b.y>WORLD_H/2?"南":"北"):"";
    const name=repair?spec(b.k,b.side).name:d.name;
    btn.disabled=dry;btn.classList.toggle("working",!!assigned);
    set(btn.firstChild,name+" · "+place+(assigned?"  ✓"+assigned:""));
    set(btn.lastChild,repair?(b.built?"维修 "+Math.ceil(b.hp)+"/"+b.maxHp:"续建 "+Math.floor(b.progress*100)+"%"):
      dry?"已采尽":"每车"+d.load+(b.node==="gold"?"金":"粮")+" · "+(known?"余":"上次余")+b.stock);
  });
}
function syncCommands(){
  const labor=workerSelection();
  if(!labor&&(activeTab==="gather"||activeTab==="fix"))activeTab="build";
  if($("tabs").dataset.crew!==String(labor)){
    $("tabs").dataset.crew=String(labor);
    const choices=labor?[["gather","采集"],["build","建造"],["fix","维修"]]:[["build","建造"],["train","出兵"],["tech","科技"]];
    $("tabs").querySelectorAll(".tab").forEach((el,i)=>{el.dataset.tab=choices[i][0];el.textContent=choices[i][1]});
  }
  $("quickBuild").textContent=buildMode?"选址":labor?"派工":troops().length?"军令":"建造";
  $("quickBuild").hidden=gameOver||!$("panel").classList.contains("folded");
  $("tools").hidden=false;
  const alert=game.alarm;
  const ax=cam.x+alert?.x*cam.zoom,ay=cam.y+alert?.y*cam.zoom;
  const inFocus=ax>45&&ax<fieldWidth-45&&ay>86&&ay<H-68&&(ax>195||ay<H-160);
  // Preserve the minimap pulse, base/field alerts and the jump to a distant fight.
  $("alarm").hidden=gameOver||!(alert?.until>game.time)||inFocus&&!alert.base&&!alert.field;
  $("alarm").textContent=(game.alarm?.field||(game.alarm?.base?"城防":"部队"))+"遇袭 · 查看";
  $("commands").hidden=labor||!troops().length;
  $("saved").hidden=!!troops().length||![1,2,3].some(n=>groups[n]?.some(u=>u.hp>0));
  const site=game.selection[0];
  const work=$("workSite"),remove=$("dismantle");
  remove.hidden=activeTab==="train"||!(site?.side==="player"&&site.hp>0&&spec(site.k)?.cat&&!(game.mission?.id===2&&game.mission.home===site));
  if(!remove.hidden)remove.textContent=site.confirmUntil>game.time?"再次点击确认拆除":"拆除 · 按耐久返还最多一半";
  work.hidden=!(site&&BT[site.k]&&site.side==="player"&&site.hp>0&&(!site.built||site.hp<site.maxHp));
  if(!work.hidden)work.textContent=site.built?"派工维修 · 1金/10生命":"加派农夫施工";
  $("rally").hidden=!producer();
  for(const b of document.querySelectorAll("[data-order]")){
    const key=b.dataset.order;
    b.classList.toggle("lit",key===mode||(key==="append"&&append)||!!groups[key]?.some(u=>u.hp>0));
  }
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===activeTab));
  canvas.classList.toggle("building",!!mode||!!buildMode);
}
function select(list){
  if(mobileView()&&!list.length)toggleDrawer(true);
  if(game.selection[0])game.selection[0].confirmUntil=0;
  if(list.length&&$("panel").classList.contains("folded")){
    toggleDrawer(false);
    if(mobileView()&&list.length===1){
      const right=cam.x+list[0].x*cam.zoom;
      if(right>fieldWidth-38){cam.x-=right-fieldWidth+80;limitCamera()}
    }
  }
  const old=producer();if(old)old.choosingRepeat=false;
  if(list.length)cue("select");
  game.selection=list;mode="";buildMode=null;
  if(workerSelection()){activeTab="gather";$("panelBody").scrollTop=0}
  else if(producer())activeTab="train";
  else if(list[0]?.k==="academy")activeTab="tech";
  else activeTab="build";
  refreshUI();
}
function group(n,save){
  if(save){
    if(!troops().length)return toast("先选中部队");
    groups[n]=troops();toast("第 "+n+" 队 · "+groups[n].length+" 人");mode="";lastGroup=null;
  }else{
    const list=groups[n]?.filter(u=>u.hp>0);
    if(!list?.length)return toast("先点编队，再点队号保存");
    select(list);
    if(lastGroup?.n===n&&performance.now()-lastGroup.t<450)focusOn(list[0]);
    lastGroup={n,t:performance.now()};
  }
  refreshUI();
}
function command(key){
  if(!started||gameOver||paused)return;
  if(/^[1-9]$/.test(key))return group(key,mode==="save");
  buildMode=null;
  if(key==="cancel"){append=false;return select([])}
  if(key==="alarm"&&!game.alarm)return;
  if(key==="alarm"&&game.alarm){
    focusOn(game.alarm);limitCamera();game.alarm.until=0;mode="";refreshUI();return;
  }
  if(key==="dismantle"&&!$("dismantle").hidden){
    const site=game.selection[0];if(!site)return;
    if(site.confirmUntil>game.time){if(dismantle(site))select([])}
    else{site.confirmUntil=game.time+3;syncCommands()}return;
  }
  if(key==="workSite"){
    const b=game.selection[0];if(!b||b.hp<=0||!BT[b.k])return;
    const ws=sideUnits("player").filter(w=>w.k==="worker"&&w.hp>0&&w.target!==b&&!["build","repair"].includes(w.task)).sort((a,c)=>dist(a,b)-dist(c,b));
    if(!ws.length)return toast("暂无可调派的农夫");
    dispatchWorkers(b,[ws[0]],false);return;
  }
  if(key==="camp"){
    const bases=sideBuildings("player").filter(b=>camps.includes(b.k)&&b.built&&b.hp>0);
    if(!bases.length){
      const site=sideBuildings("player").find(b=>camps.includes(b.k)&&!b.built&&b.hp>0);
      if(site){select([site]);focusOn(site);limitCamera();return toast(spec(site.k).name+"施工中")}
      select([]);if(!canAfford("player",spec("barracks").cost))return toast("建造"+spec("barracks").name+"需要 300 金、80 粮");
      buildMode="barracks";game.touchBuild=matchMedia("(pointer:coarse)").matches;canvas.classList.add("building");refreshUI();
      if(mobileView())toggleDrawer(false);
      return toast("点空地建造"+spec("barracks").name);
    }
    const b=bases[(bases.indexOf(producer())+1)%bases.length];
  select([b]);$("panelBody").scrollTop=0;focusOn(b);limitCamera();return;
  }
  if(key==="army"){
    const army=sideUnits("player").filter(u=>u.k!=="worker"&&u.hp>0);
    if(!army.length)return toast("点军营训练第一支部队");
    if(game.armyTap&&performance.now()-game.armyTap<500){
      const front=army.reduce((a,b)=>b.x>a.x?b:a);
      focusOn(front);limitCamera();game.armyTap=0;
    }else game.armyTap=performance.now();
    select(army);
    const title=window.MarchFormation.title(game.faction);
    toast(army.length>1?`全军 ${army.length} 人 · 移动时自动排${title}`:"已选 1 人 · 双击全军定位前锋");return;
  }
  if(key==="home"){if(mobileView())select([]);focusOn(hqOf("player"));limitCamera();mode=""}
  else if(key==="append"){append=!append;toast(append?"追加指令已开启":"追加指令已关闭")}
  else if(key==="idle"||key==="hold"){
    if(!sendAlly("stop",{ids:troopIds(troops()),k:key}))troops().forEach(u=>issue(u,{task:key},false));mode="";
    toast(key==="hold"?"原地警戒":"已停止");
  }else{
    if(key==="rally"?!producer():key!=="box"&&!troops().length)return toast("请先选择对应单位");
    mode=mode===key?"":key;
    if(mode)toast(({box:"拖动框选部队",advance:"点地面 · 沿途攻击",patrol:"点选巡逻终点",rally:"点选新兵集结点",save:"点队号保存当前部队",move:"点选目的地"})[mode]);
  }
  refreshUI();
}
document.addEventListener("pointerup",e=>{
  const b=e.target.closest("[data-order]");
  if(b&&b.id!=="dismantle"&&e.button===0&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))command(b.dataset.order);
});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-order]");
  if(b&&(b.id==="dismantle"||e.detail===0))command(b.dataset.order);
});
function point(e){
  const x=e.clientX,y=e.clientY,p=screenToWorld(x,y);
  Object.assign(mouse,{x,y,wx:p.x,wy:p.y});return p;
}
function tap(e){
  const p=point(e),o=pickAt(p.x,p.y),units=troops(),add=append||e.shiftKey;
  const right=e.button===2,touch=e.pointerType!=="mouse";
  if(right&&(buildMode||mode)){buildMode=null;mode="";refreshUI();return}
  if(buildMode){
    if(touch){
      game.touchBuild=true;game.site={gx:Math.floor(p.x/TW),gy:Math.floor(p.y/TH)};
      if(mobileView())toggleDrawer(false);
      cue("select");
    }else if(queueBuild(buildMode,Math.floor(p.x/TW),Math.floor(p.y/TH),"player")&&!add)buildMode=null;
  }else if(mode==="rally"&&producer()){
    if(!sendAlly("rally",{id:producer().id,x:p.x,y:p.y}))producer().rally=p;signal(p.x,p.y);mode="";
  }else if(["advance","patrol","move"].includes(mode)){
    cmdMove(units,p.x,p.y,mode,add);mode="";
  }else if(o?.side==="player"&&BT[o.k]&&o.hp>0&&(!o.built||o.hp<o.maxHp)&&units.some(u=>u.k==="worker")){
    dispatchWorkers(o,units.filter(u=>u.k==="worker"),add);
  }else if(!right&&o?.side==="player"){
    const same=lastTap?.id===o.id&&performance.now()-lastTap.t<380;
    lastTap={id:o.id,t:performance.now()};
    if(same&&UT[o.k])select(sideUnits("player").filter(u=>{
      const x=cam.x+u.x*cam.zoom,y=cam.y+u.y*cam.zoom;
      return u.k===o.k&&x>=0&&x<fieldWidth&&y>=0&&y<H;
    }));
    else select(e.shiftKey?[...new Set([...game.selection,o])]:[o]);
    return;
  }else if(o?.node&&deposits[o.ore]&&!units.length){
    const d=deposits[o.ore];
    toast(d.name+(o.stock?" · 每车 "+d.load+(o.node==="gold"?" 金":" 粮")+" · 剩余 "+o.stock+" · 选农夫采集":"已采尽"));return;
  }else if((right||touch)&&units.length){
    if(o?.side==="enemy")cmdAttack(units,o,add);
    else if(o?.node&&units.some(u=>u.k==="worker"))cmdGather(units.filter(u=>u.k==="worker"),o,add);
    else cmdMove(units,p.x,p.y,"move",add);
  }else if(!right)select([]);
  refreshUI();
}
function pair(){
  const [a,b]=pointers.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
  if(!started||gameOver)return;
  if($("miniWrap").classList.contains("expanded")){setMapLarge(false);return}
  canvas.setPointerCapture(e.pointerId);point(e);
  const sx=e.clientX,sy=e.clientY;
  pointers.set(e.pointerId,{x:sx,y:sy});
  if(pointers.size>1){pinch=pair();drag.active=false;return}
  drag={active:true,sx,sy,ex:sx,ey:sy,moved:false,
    mode:mode==="box"||e.pointerType==="mouse"&&e.button===0&&!buildMode?"select":"pan"};
};
canvas.onpointermove=e=>{
  point(e);
  if(!pointers.has(e.pointerId))return;
  const x=e.clientX,y=e.clientY;
  pointers.set(e.pointerId,{x,y});
  if(pointers.size>=2){
    const mid=pair(),p=screenToWorld(pinch.x,pinch.y);
    cam.zoom=clamp(cam.zoom*mid.d/pinch.d,.4,1.8);
    cam.x=mid.x-p.x*cam.zoom;cam.y=mid.y-p.y*cam.zoom;
    pinch=mid;limitCamera();return;
  }
  moveDrag(e);
};
function moveDrag(e){
  if(!drag.active)return;
  const x=e.clientX,y=e.clientY;
  if(!drag.moved){
    if(Math.hypot(x-drag.sx,y-drag.sy)<=(e.pointerType==="touch"?10:6))return;
    drag.moved=true;
  }
  if(drag.mode==="pan"){cam.x+=x-drag.ex;cam.y+=y-drag.ey;limitCamera()}
  drag.ex=x;drag.ey=y;
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(pointers.delete(e.pointerId))drag.active=false;
};
canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||!drag.active||gameOver)return;
  moveDrag(e);
  drag.active=false;
  if(!drag.moved){if(e.button!==1)tap(e);return}
  if(drag.mode==="select"){
    const inside=sideUnits("player").filter(u=>{
      const p=shownTroops.get(u.id)||u;
      const x=cam.x+p.x*cam.zoom,y=cam.y+(p.y-12)*cam.zoom;
      return (x-drag.sx)*(x-drag.ex)<=0&&(y-drag.sy)*(y-drag.ey)<=0;
    });
    select(e.shiftKey?[...new Set([...troops(),...inside])]:inside);
  }
};
canvas.onwheel=e=>{
  e.preventDefault();
  const p=point(e);
  cam.zoom=clamp(cam.zoom*(e.deltaY<0?1.1:.91),.4,1.8);
  cam.x=e.clientX-p.x*cam.zoom;cam.y=e.clientY-p.y*cam.zoom;limitCamera();
};
window.addEventListener("keydown",e=>{
  if(!started||gameOver||e.repeat||paused)return;
  if(/^[1-9]$/.test(e.key)){e.preventDefault();return group(e.key,e.ctrlKey)}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==="Space"){e.preventDefault();return $("btnPause").click()}
  if(e.code==="KeyR")return resetCam();
  const key={KeyH:"home",Escape:"cancel",KeyG:"hold",KeyP:"patrol",KeyA:"advance",KeyF:"rally",KeyS:"idle"}[e.code];
  if(key)command(key);
});
let miniDrag=null;
const expedition=()=>troops().filter(u=>u.k!=="worker"&&!UT[u.k].support);
$("explore").addEventListener("click",()=>{
 if(!started||paused||gameOver)return;
 paused=!networkBattle;miniDrag=null;drag.active=false;pointers.clear();
 const r=game.record,sites=game.fields;
 $("fieldCount").textContent="探明 "+sites.filter(p=>p.found).length+"/"+sites.length+" · "+Math.floor(r.fieldGold)+" 金 "+Math.floor(r.fieldFood)+" 粮";
 $("dispatch").disabled=!expedition().length||!!buildMode;
 $("dispatch").setAttribute("aria-pressed","false");
 $("dispatch").textContent="派兵前往";
 $("fieldTip").textContent=$("dispatch").disabled?"点据点查看位置。选中战斗兵后，可在这里派兵探索。":"点据点查看位置，或先点「派兵前往」再选目标。";
 $("fieldList").innerHTML=sites.map((p,i)=>{
   const info=p.spent?"已结束":!p.found?"待探索":p.lastOwner==="player"?(p.claim||p.contested?"告急":"我方"):p.lastOwner?"敌方":"中立";
   const detail=p.spent?"奖励已领取":!p.found?"派兵探查":terrain.tiger||terrain.seven?p.bonus:p.kind==="watch"?"同占桥可扩视野":p.duration+" 秒 · "+p.bonus;
   return '<button data-field="'+i+'"><b>'+ (p.x<WORLD_W/2?"西":"东")+(p.y<WORLD_H/2?"北":"南")+' · '+(p.found?p.name:p.landmark)+'</b><span>'+info+'</span><small>'+detail+'</small></button>';
 }).join("");
 $("fieldBook").showModal();
});
$("dispatch").addEventListener("click",()=>{
 const on=$("dispatch").getAttribute("aria-pressed")!=="true";
 $("dispatch").setAttribute("aria-pressed",String(on));
 $("fieldTip").textContent=on?"点目标派出 "+troops().length+" 人，途中自动迎敌。再次点派兵可取消。":"点据点查看位置。";
});
function closeFields(){
 $("fieldBook").close();paused=false;lastT=performance.now();
}
$("closeFields").addEventListener("click",closeFields);
$("fieldBook").addEventListener("cancel",e=>{e.preventDefault();closeFields()});
$("fieldList").addEventListener("click",e=>{
 const button=e.target.closest("[data-field]");if(!button)return;
 const p=game.fields[Number(button.dataset.field)];
 const send=$("dispatch").getAttribute("aria-pressed")==="true";
 if(send&&p.spent){$("fieldTip").textContent="这里已经搜完了，请另选目标。";return}
 closeFields();focusOn(p);limitCamera();
 if(send){cmdMove(troops(),p.x,p.y,"advance",append);mode="";refreshUI()}
 signal(p.x,p.y);
 toast((send?"已派兵 · ":"")+(p.found?p.name+" · "+(p.spent?"已结束":p.bonus):"未知地点 · 战斗兵驻留可探索"));
});
function miniPosition(e){
  const r=mini.getBoundingClientRect();
  return {x:clamp((e.clientX-r.left)/r.width*WORLD_W,8,WORLD_W-8),y:clamp((e.clientY-r.top)/r.height*WORLD_H,8,WORLD_H-8)};
}
mini.onpointerdown=e=>{
  if(!started||gameOver||paused||e.button!==0||miniDrag)return;
  mini.setPointerCapture(e.pointerId);
  miniDrag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
};
mini.onpointermove=e=>{
  if(miniDrag?.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-miniDrag.x,e.clientY-miniDrag.y)>7)miniDrag.moved=true;
  if(miniDrag.moved){focusOn(miniPosition(e));limitCamera()}
};
mini.onpointercancel=mini.onlostpointercapture=e=>{if(miniDrag?.id===e.pointerId)miniDrag=null};
mini.onpointerup=e=>{
  if(miniDrag?.id!==e.pointerId)return;
  const moved=miniDrag.moved;miniDrag=null;
  if(moved||gameOver||paused)return;
  if(mobileView()&&!["advance","move","patrol","rally"].includes(mode)&&!$("miniWrap").classList.contains("expanded")){
    setMapLarge(true);return;
  }
  const p=miniPosition(e);
  setMapLarge(false);
  for(const y of terrain.bridges)if(Math.abs(p.y-y)<92&&Math.abs(p.x-terrain.river(y))<108){
    p.y=y;p.x=terrain.river(y);break;
  }
  const field=terrain.type(p.x,p.y)==="bridge"?null:game.fields.find(v=>!v.spent&&dist(v,p)<107);
  if(field){p.x=field.x;p.y=field.y}
  if(["advance","move","patrol"].includes(mode)&&troops().length){
    const order=mode;
    cmdMove(troops(),p.x,p.y,order,append||e.shiftKey);mode="";refreshUI();
    if(field)toast(field.found?field.name+" · "+field.bonus:"已派兵探查 · 抵达后驻留");
    else if(terrain.type(p.x,p.y)==="grass")toast((p.y<WORLD_H/2?"北线":"南线")+" · "+({advance:"推进",move:"移动",patrol:"巡逻"})[order]+"指令已下达");
  }else if(mode==="rally"&&producer()){
    if(!sendAlly("rally",{id:producer().id,x:p.x,y:p.y}))producer().rally=p;signal(p.x,p.y);mode="";refreshUI();
  }else {focusOn(p);limitCamera();if(field)toast(field.found?field.name+" · "+field.bonus:"选兵后点移动，再点问号探索")}
};
function drawOrders(){
  const selected=troops(),u=selected[0],b=producer(),from=u||b;
  if(!from)return;
  const pts=u?[{x:u.tx,y:u.ty,target:u.target},...(u.orders||[])]:[b.rally];
  ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
  if(selected.length>1){
    ctx.lineWidth=1.5/cam.zoom;
    const stride=leanEffects?Math.max(1,Math.ceil(selected.length/160)):1;
    for(let i=0;i<selected.length;i+=stride){
      const member=selected[i];
      if(!["advance","move","patrol"].includes(member.task)||!Number.isFinite(member.tx)||!Number.isFinite(member.ty))continue;
      ctx.strokeStyle=UT[member.k].support?"#a2efbe":UT[member.k].ranged?"#aee4ff":"#ffe39e";
      ctx.beginPath();ctx.ellipse(member.tx,member.ty,7,4,0,0,2*Math.PI);ctx.stroke();
    }
  }
  ctx.strokeStyle="#ffe29b";ctx.lineWidth=2/cam.zoom;ctx.setLineDash([7,6]);
  let prev=shownTroops.get(from.id)||from;
  for(const order of pts){
    const target=order?.target||order;
    if(!Number.isFinite(target?.x)||order?.target&&!seen(target))continue;
    const p=shownTroops.get(target.id)||target;
    ctx.beginPath();ctx.moveTo(prev.x,prev.y);
    const route=order===pts[0]?u?.route:null;
    if(route?.path.length&&Math.hypot(route.x-p.x,route.y-p.y)<12){
      for(let i=route.path.length-1;i>=0;i--)ctx.lineTo(route.path[i].x,route.path[i].y);
    }else ctx.lineTo(p.x,p.y);
    ctx.stroke();
    ctx.fillStyle="#ffd878";ctx.fillRect(p.x-5,p.y-5,10,10);prev=p;
  }
  ctx.restore();
}
// ==================== 主循环 ====================
let lastT = performance.now();
function loop(now) {
  const elapsed=Math.max(0,(now-lastT)/1000),dt=Math.min(.05,elapsed);lastT=now;
  if(networkBattle){
    if(!document.hidden&&W>=H&&networkBattle.ready){
     const net=networkBattle;
     advanceClock(net,elapsed);
     game.time=Math.min(net.latest+.12,game.time+dt*clamp(1+(net.latest-game.time)*1.5,.9,1.1));
     updateProjectiles(dt);
     game.fallen=game.fallen.filter(u=>game.time-u.deadAt<1.2);
     game.ruins=game.ruins.filter(b=>game.time-b.start<8);
     if(quality!=="low"||!game.lastPaint||now-game.lastPaint>=32){
      const b=net.training;
      if(b?.queue[0]&&net.queueBar?.isConnected&&b.trainingSamples){
       const seconds=sampleAt(b.trainingSamples,net.cursor)[0];
       net.queueBar.style.setProperty("--trained",Math.min(100,seconds*100/trainSeconds(b.queue[0]))+"%");
      }
      render();game.lastPaint=now;
     }
    }
    requestAnimationFrame(loop);return;
  }
  if (started && game && !paused && !gameOver && W>=H && !guest() && (!duo||duo.online&&(!duo.live||!document.hidden&&!duo.remotePaused&&!duo.recovering))) {
    game.time += dt;game.vision.refresh();game.eastVision?.refresh();
    if(game.time>=(game.nextWarning||0)){
      const approaching=game.units.filter(u=>u.side==="enemy"&&u.hp>0&&u.k!=="worker"&&u.x<terrain.river(u.y)&&seen(u));
      if(approaching.length>=3){
        const north=approaching.filter(u=>u.y<WORLD_H/2).length;
        cue("alarm");toast((north>approaching.length/2?"北线":"南线")+"发现敌军 · 已渡河");
        game.nextWarning=game.time+26;
      }else game.nextWarning=game.time+.5;
    }
    updateUnits(dt);
    updateBuildings(dt);
    updateProjectiles(dt);missionTick(dt);
    game.aiThink += dt;
    if (!duel() && game.aiThink >= game.rules.reaction) { game.aiThink = 0; aiThink(); }
    uiTimer += dt;
    if (uiTimer >= 0.25) { uiTimer = 0; refreshUI(); }
  } else if (started && game && !paused && !gameOver && W>=H && guest()) {
    if(duo.playback)advanceClock(duo.playback,elapsed);
    game.time += dt;
  }
  if(gameOver&&game?.finalScene>0&&W>=H){
    game.time+=dt;game.finalScene-=dt;
    if(game.finalScene<=0){refreshUI();$("result").style.display="flex"}
  }
  if(started&&game&&W>=H&&!paused&&(!gameOver||game.finalScene>0)){
    if(quality!=="low"||!game.lastPaint||now-game.lastPaint>=32){
      render();game.lastPaint=now;
    }
  }
  requestAnimationFrame(loop);
}

// Two commanders share a single simulation. Selection, camera and input stay local.
let duo=null;
const duel=()=>!!duo?.duel;
const reverseSide=s=>s==="player"?"enemy":s==="enemy"?"player":s;
function rivalRow(k){
 return game.rival.byType[k]??={k,count:0,lost:0,damage:0,siege:0,kills:0,healed:0,explored:0,cargo:0,blocked:0,assists:0};
}
const guest=()=>duo?.role==="guest";
function sendAlly(op,data={}){
 if(networkBattle){sharedControls.order(op,data);return true}
 if(!guest())return false;
 if(!duo.online||duo.remotePaused||paused||gameOver||duo.pending.length>=32){
   toast("暂时无法下令");return true;
 }
 duo.pending.push([++duo.seq,{op,round:duo.round,...data}]);
 if(duo.live){postOrders(duo);saveSeat(duo,true)}
 return true;
}
const troopIds=units=>units.map(u=>u.id);
function allyOrder(o){
 if(!o||!started||paused||gameOver)return false;
 const side=duel()?"enemy":"player";
 const b=getObj(o.id), own=b?.side===side&&b.hp>0&&game.buildings.includes(b);
 const ids=new Set(Array.isArray(o.ids)?o.ids:[]);
 const units=game.units.filter(u=>ids.has(u.id)&&u.side===side&&u.hp>0);
 const workers=units.filter(u=>u.k==="worker"),add=o.add===true;
 const point=Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.x>=0&&o.x<WORLD_W&&o.y>=0&&o.y<WORLD_H;
 const k=o.k;
 if(k!=null&&typeof k!=="string")return false;
 switch(o.op){
 case "move":if(point&&["move","patrol","advance"].includes(k))cmdMove(units,o.x,o.y,k,add);break;
 case "attack":if(b?.side===reverseSide(side)&&b.hp>0&&canSee(side,b))cmdAttack(units,b,add);break;
 case "gather":if(b?.node&&(canSee(side,b)||b.discovered?.[side]))cmdGather(workers,b,add);break;
 case "repair":if(own&&workers.length)dispatchWorkers(b,workers,add);break;
 case "stop":if(k==="idle"||k==="hold")units.forEach(u=>issue(u,{task:k},false));break;
 case "build":if(typeof k==="string"&&Object.hasOwn(BT,k)&&Number.isInteger(o.x)&&Number.isInteger(o.y)&&o.x>=0&&o.x<COLS&&o.y>=0&&o.y<ROWS)return (!duel()||game.eastVision.visible({x:tileCX(o.x),y:tileBY(o.y)}))&&queueBuild(k,o.x,o.y,side,workers);break;
 case "train":if(own&&recruits(b).includes(k))return queueUnit(k,b);break;
 case "tech":if(own&&["atk","def"].includes(k))return doUpgrade(b,k);break;
 case "rally":if(own&&production(b.k)&&point)b.rally={x:o.x,y:o.y};break;
 case "repeat":if(own&&camps.includes(b.k)&&(k===null||recruits(b).includes(k))){b.repeatUnit=k;b.retryAt=0}break;
 case "undo":if(own&&b.queue.length)undoRecruit(b);break;
 case "remove":if(own)return dismantle(b,side);break;
 }
}
function undoRecruit(b){
 const k=b.queue.pop(),cost=UT[k].cost;
 if(!b.queue.length){b.queueTime=0;b.repeatUnit=null}
 addRes(b.side,cost.gold||0,cost.food||0);
}
// Live protocol 2. Only visual state and local command previews cross the wire.
// The simulation, path search, AI links and object graphs stay on the host.
const unitCols=("x y hp face walkUntil hitUntil action actionStart actionEnd task tx ty line ambush braced steady exposed feintUntil shieldUntil blockDir burnUntil chargeAt run slowT carry working tier xp marchSpeed lane flash flashEnd deadAt routing role rallyUntil revealUntil cd k side maxHp tactic target orders guardPost vx vy cargoOre morale moraleCause").split(" ");
const arrowCols="x y ox oy tx ty arc stone gun bomb bolt fire color release attackerSide".split(" ");
const effectCols="kind x y t dur angle shield stopped r max color vx vy phase actorId amount".split(" ");
const positionCols=new Set(["x","y","ox","oy","tx","ty","arc"]);
function packVisual(o,cols){
 const row=cols.map(k=>{
   const v=o[k];
   if(positionCols.has(k))return Math.round(v*4);
   if(k==="attackerSide"&&duel())return reverseSide(v);
   return rounded(v);
 });
 while(row.length&&row[row.length-1]==null)row.pop();
 return row;
}
function visualFrom(row,cols){
 const o={};
 for(let i=0;i<row.length;i++)if(row[i]!=null)o[cols[i]]=positionCols.has(cols[i])?row[i]/4:row[i];
 return o;
}
const rounded=v=>typeof v==="number"&&!Number.isInteger(v)?Math.round(v*1000)/1000:v;
function unitRow(u){
 const own=!duel()||u.side==="enemy";
 const values=new Array(unitCols.length);
 for(let i=0;i<unitCols.length;i++){
   const k=unitCols[i];
   let v=u[k];
   if(k==="morale"||k==="moraleCause")v=own&&v!=null?Math.round(v):null;
   if(i<2)v=Math.round(v*8);
   if(k==="walkUntil")v=v>game.time?1:null;
   if(k==="vx"||k==="vy")v=Math.round((v||0)*8)||null;
   if(k==="cd"||k==="slowT")v=v>0?1:null;
   if(k==="run")v=v>64?65:null;
   if(k==="side"&&duel())v=reverseSide(v);
   if(k==="tactic")v=v?.kind;
   if(k==="guardPost")v=v?.returning?1:v?.foe?.hp>0?2:0;
   if(k==="target")v=own?v?.id:null;
   if(k==="orders")v=own&&v?.length?JSON.stringify(v.map(o=>[rounded(o.x),rounded(o.y),o.target?.id])):null;
   values[i]=rounded(v)??null;
 }
 return values;
}
function packLive(d,data){
 const t=performance.now(),last=d.txBase;
 const full=!last||last.round!==d.round||t-last.at>3000||gameOver;
 const base=full?null:last;
 const next={round:d.round,at:full?t:last.at,seq:(d.frameSeq||0)+1,rows:new Map(),blocks:{}};
 const rows=[],gone=[];
 for(const list of [data.units,data.fallen])for(const u of list){
   if(list===data.units&&u.hp<=0)continue;
   const row=unitRow(u),prior=base?.rows.get(u.id);
   next.rows.set(u.id,row);
   const patch=[u.id,0,0];
   for(let i=0;i<row.length;i++){
     if(row[i]===(prior?prior[i]:null))continue;
     patch[i<24?1:2]|=1<<(i<24?i:i-24);
     patch.push(row[i]);
   }
   if(patch.length>3)rows.push(patch);
 }
 if(base)for(const id of base.rows.keys())if(!next.rows.has(id))gone.push(id);
 const arrows=data.projectiles.map(p=>packVisual(p,arrowCols));
 const fx=data.effects.filter(e=>e.kind!=="death").map(e=>packVisual(e,effectCols));
 delete data.units;delete data.fallen;delete data.projectiles;delete data.effects;
 const frame=copyFrame(data);
 for(const k of ["buildings","fields","bridges","record","traceRows","ruins","defense"]){
   const key=JSON.stringify(frame[k]);
   next.blocks[k]=key;
   if(base&&base.blocks[k]===key)delete frame[k];
 }
 d.txBase=next;d.frameSeq=next.seq;
 frame.sync={seq:next.seq,base:base?.seq||0,rows,gone,fx,arrows};
 return frame;
}
function unpackLive(d,s){
 const frame=s.frame,packet=frame.sync;
 if(!packet){d.rxBase=null;return true}
 const prev=d.rxBase;
 if(packet.base&&(!prev||prev.round!==s.round||packet.base!==prev.seq))return false;
 const rows=packet.base?new Map(prev.rows):new Map(),blocks={};
 for(const k of ["buildings","fields","bridges","record","traceRows","ruins","defense"]){
   if(!Object.hasOwn(frame,k))frame[k]=prev.blocks[k];
   blocks[k]=frame[k];
 }
 for(const id of packet.gone)rows.delete(id);
 for(const patch of packet.rows){
   const id=patch[0],values=rows.get(id)?.slice()||new Array(unitCols.length).fill(null);
   let j=3;
   for(let i=0;i<values.length;i++)if(patch[i<24?1:2]&(1<<(i<24?i:i-24)))values[i]=patch[j++];
   rows.set(id,values);
 }
 // Local blending and selection must never mutate the next patch's basis.
 const byId=new Map(frame.buildings.map(b=>[b.id,b]));
 function hydrate(id,row){
   const u={id};
   for(let i=0;i<row.length;i++)if(row[i]!=null)u[unitCols[i]]=row[i];
   u.x/=8;u.y/=8;u.vx=(u.vx||0)/8;u.vy=(u.vy||0)/8;
   if(u.walkUntil)u.walkUntil=frame.time+.14;
   if(u.tactic)u.tactic={kind:u.tactic};
   if(u.guardPost)u.guardPost=u.guardPost===1?{returning:true}:{foe:{hp:1}};
   byId.set(id,u);return u;
 }
 frame.units=[];frame.fallen=[];
 for(const [id,row] of rows){
   const u=hydrate(id,row);
   (u.deadAt==null?frame.units:frame.fallen).push(u);
 }
 for(const u of frame.units){
   if(u.target)u.target=byId.get(u.target);
   if(u.orders)u.orders=JSON.parse(u.orders).map(([x,y,id])=>({x,y,target:byId.get(id)}));
 }
 frame.projectiles=packet.arrows.map(row=>visualFrom(row,arrowCols));
 frame.effects=packet.fx.map(row=>visualFrom(row,effectCols));
 delete frame.sync;
 d.rxBase={seq:packet.seq,round:s.round,rows,blocks};
 if(!packet.base)d.requestedAt=null;
 return true;
}
function sharedFrame(stream){
 const data={reserves:{player:game.reserves[duel()?"enemy":"player"]}};
 for(const k of ["time","finishedAt","player","playerFood","atkLv","defLv","defense","fields","bridges","record","kills","losses","demolished","lostBuildings","units","buildings","fallen","effects","projectiles","ruins","alarm"])data[k]=game[k];
 // Never send the other commander's unseen impact locations.
 data.traceRows=visibleTraces(duel()?game.eastVision:game.vision);
 if(duel()){
   const visible=o=>o.side==="enemy"||canSee("enemy",o);
   Object.assign(data,{
     player:game.enemyGold,playerFood:game.enemyFood,atkLv:game.enemyAtkLv,defLv:game.enemyDefLv,
     defense:{player:game.defense.enemy,enemy:game.defense.player},alarm:game.eastAlarm||null,
     record:game.rival,kills:game.losses,losses:game.kills,demolished:game.lostBuildings,lostBuildings:game.demolished,
     fields:game.fields.map(p=>({...p,found:!!p.scanned,spent:!!p.empty,lastOwner:p.report})),
     buildings:game.buildings.filter(visible).map(b=>b.side==="player"?{...b,queue:[],repeatUnit:null,rally:null}:b),
     units:game.units.filter(visible),fallen:game.fallen.filter(visible),ruins:game.ruins.filter(visible),
     effects:game.effects.filter(e=>game.eastVision.visible(e)),projectiles:game.projectiles.filter(visible)
   });
 }
 return stream?packLive(stream,data):copyFrame(data);
}
function copyFrame(data){
 const objects=new Set([...game.units,...game.buildings,...game.fallen]);
 return JSON.parse(JSON.stringify(data,function(k,v){
   if(duel()&&typeof v==="string")return reverseSide(v);
   if(k==="discovered")return;
   if(k==="firstContact"&&typeof v==="number")return Math.floor(v);
   if(["route","escape","confirmUntil","choosingRepeat","site","squad"].includes(k))return;
   if(v&&typeof v==="object"){
     if(k==="target"&&v.id)return {id:v.id,x:v.x,y:v.y};
     if(objects.has(v)&&!Array.isArray(this))return {id:v.id,x:v.x,y:v.y,k:v.k,side:duel()?reverseSide(v.side):v.side};
   }
   return typeof v==="number"&&!Number.isInteger(v)?Math.round(v*1000)/1000:v;
 }));
}
function readFrame(s){
 if(gameOver)return;
 const selected=game.selection.map(a=>a.id),old=game.selection[0],now=performance.now();
 const fresh=!duo.lastFrame||(duo.lastRound!=null&&duo.lastRound!==s.round)||now-duo.lastFrame>900;
 duo.lastFrame=now;duo.lastRound=s.round;
 const clock=duo.playback??={};
 const reset=receiveClock(clock,s.frame.time,now,fresh||s.paused||duo.wasPaused);
 duo.wasPaused=s.paused;
 if(!s.paused){
   const previous=new Map();
   if(!reset){
    for(const u of game.units)previous.set(u.id,u);
    for(const b of game.buildings)previous.set(b.id,b);
   }
   guestMotion(s.frame,clock,previous,reset);
 }
 const {traceRows,...rest}=s.frame;
 const {time:authTime,...state}=rest;
 Object.assign(game,state);
 if(!guest()||reset||paused||!Number.isFinite(game.time))game.time=authTime;
 else if(Math.abs(game.time-authTime)>0.4)game.time=authTime;
 game.traces=unpackTraces(traceRows||[]);
 if(selected.length>8){
   const objects=new Map([...game.units,...game.buildings].map(o=>[o.id,o]));
   game.selection=selected.map(id=>objects.get(id)).filter(a=>a&&a.hp>0);
 }else game.selection=selected.map(getObj).filter(a=>a&&a.hp>0);
 if(old&&old.id===game.selection[0]?.id){
   game.selection[0].choosingRepeat=old.choosingRepeat;
   game.selection[0].confirmUntil=old.confirmUntil;
 }
 game.vision.refresh();
 if(s.reject>duo.reject){duo.reject=s.reject;toast("军令未执行，请检查资源、人口或位置")}
 if(s.win!=null&&!gameOver){if(paused)pauseBattle(false);endGame(s.win)}
 if(!paused&&(!duo.paint||performance.now()-duo.paint>220)){refreshUI();duo.paint=performance.now()}
}
function startDuo(d,s){
 if(guest())d.duel=!!s.duel;
 if(guest()&&duel()){selectedFaction=s.enemy||usualFoe(s.faction);selectedFoe=s.faction}
 else{selectedFaction=s.faction;if(s.enemy)selectedFoe=s.enemy}
 selectedLevel=duel()?"normal":s.level;chapter=-1;
 trimArt(rivals());prepareArt();
 if(!started)openBattle();else prepareBattle();
 d.round=s.round;d.win=null;d.next=0;d.saved=0;d.paint=0;
 $("btnAgain").disabled=guest();
 if(duel()){
   game.rules={...game.rules,name:"好友对战"};
   $("missionHelp").textContent="好友对战 · 摧毁对方王宫获胜";
   toast(FACTIONS[game.faction].name+"出战 · 攻破"+FACTIONS[game.enemy].name+"王宫");
   if(s.frame){Object.assign(game,s.frame);if(mobileView())resetCam();else focusOn(hqOf("player"));limitCamera()}
 }
 $("btnAgain").textContent=guest()?"等待房主再战":"再战一局";
 $("changeSide").textContent=duel()?"退出对战":"退出同盟";
 $("btnAgainTop").textContent="退出";
 $("netBadge").hidden=false;
}
// Mobile relay: seat tokens and host checkpoints never leave the tab except for authentication.
const liveOrigin=location.origin==="https://warlong.cyou"||location.origin==="http://127.0.0.1:18782";
const resumeKey="valley-live-v1";
function dropSeat(){try{sessionStorage.removeItem(resumeKey)}catch{}}
// Preserve cyclic references (builder -> site, attack targets, effects) without canvas or path caches.
function encodeBattle(){
 const ids=new Map(),nodes=[],collections=[];
 function encode(v){
  if(!v||typeof v!=="object")return v;
  if(ids.has(v))return {ref:ids.get(v)};
  const id=nodes.length,node=Array.isArray(v)?[]:{};
  nodes.push(node);ids.set(v,id);
  if(v instanceof Map||v instanceof Set){
    collections.push([id,v instanceof Map?"map":"set"]);
    node.entries=encode(Array.from(v));
    return {ref:id};
  }
  for(const k of Object.keys(v)){
    if(k==="route"||k==="vision"||k==="eastVision"||k==="lastPaint"||k==="pages"||k==="selection")continue;
    if(typeof v[k]!=="function")node[k]=encode(v[k]);
  }
  return {ref:id};
 }
 encode(game);
 return {nodes,collections};
}
function decodeBattle({nodes,collections}){
 const entries=collections.map(([id,kind])=>{
   const index=nodes[id].entries.ref;
   nodes[id]=kind==="map"?new Map():new Set();
   return [id,index];
 });
 for(const node of nodes)for(const k of Object.keys(node)){
  const v=node[k];if(v&&typeof v==="object"&&Number.isInteger(v.ref))node[k]=nodes[v.ref];
 }
 for(const [id,index] of entries){
   const target=nodes[id];
   for(const value of nodes[index])if(target instanceof Map)target.set(...value);else target.add(value);
 }
 return nodes[0];
}
function saveSeat(d,force=false){
 if(!d.live||!d.code||d.closed||!started||gameOver)return;
 if(!force&&performance.now()-d.saved<1800)return;
 d.saved=performance.now();
 const info={code:d.code,token:d.token,role:d.role,duel:d.duel,seq:d.seq,pending:d.pending,
  ack:d.ack,round:d.round,reject:d.reject,faction:game.faction,enemy:game.enemy,level:game.level,at:Date.now()};
 try{
  info.camera=cam;
  info.economy=1;info.fog=game.vision.save();
  if(!guest()){info.world=encodeBattle();info.east=game.eastVision?.save()}
  sessionStorage.setItem(resumeKey,JSON.stringify(info));
 }catch{if(!d.noSave){d.noSave=true;toast("本机存储不足，请保持页面打开")}}
}
function restoreSeat(){
 if(!liveOrigin)return false;
 let v;
 try{v=JSON.parse(sessionStorage.getItem(resumeKey))}catch{return false}
 if(!v||v.economy!==1||Date.now()-v.at>180000||location.hash&&location.hash.slice(6)!==v.code)return false;
 const d=duo={...v,live:true,online:false,saved:0,last:Date.now(),recovering:true};
 delete d.world;delete d.fog;delete d.east;
 whenReady(()=>{
  if(d!==duo)return;
  try{
   if(d.role==="host"){
     startDuo(d,v);
     const saved=decodeBattle(v.world);
     game={...saved,selection:[],vision:newVision()};
     if(d.duel)game.eastVision=newVision("enemy");
     game.vision.restore(v.fog);game.eastVision?.restore(v.east);
     nav.sync(game.buildings);indexTroops();refreshUI();
   }else{
     d.restoreFog=v.fog;
     $("start").style.display="none";
   }
   Object.assign(cam,v.camera);limitCamera();
   connectLive(d);
  }catch{dropSeat();location.replace(location.pathname)}
 });
 return true;
}
function wire(d,msg){
 if(d.ws?.readyState!==WebSocket.OPEN||d.closed)return false;
 try{d.ws.send(JSON.stringify(msg));return true}catch{return false}
}
function liveStatus(d){
 const blocked=(!d.online||d.remotePaused||d.recovering)&&!gameOver;
 const show=blocked&&(started||d.recovering);
 $("netWait").hidden=!show;
 if(show){
   $("netText").textContent=d.error||(d.recovering?"正在恢复战局":d.remotePaused&&d.online?"对方已暂停":d.ready?"等待对方重连":"网络中断，正在重连");
   $("netDetail").textContent=d.error?"请返回菜单重新开局":d.remotePaused&&d.online?"双方准备好后继续":"保留席位 3 分钟 · 请勿关闭本页";
 }
 if(!started||gameOver)return;
 const badge=$("netBadge");
 const label=duel()?"对战 · "+FACTIONS[game.enemy].crest:guest()?"同盟 · 副将":"同盟 · 主将";
 const ms=d.stalled?" · 同步中":d.rtt==null?"":" "+Math.round(d.rtt)+"ms";
 if(badge.textContent!==label+ms)badge.textContent=label+ms;
 badge.classList.toggle("slow",d.stalled||d.rtt>250);
}
function leaveLive(d,notify=true){
 if(!d?.live)return;
 if(notify)wire(d,{type:"leave"});
 d.closed=true;clearTimeout(d.retry);clearInterval(d.pump);clearTimeout(d.handshake);
 d.ws?.close();dropSeat();$("netWait").hidden=true;
}
function exitBattle(){leaveLive(duo);location.replace(location.pathname)}
$("netExit").onclick=()=>{if(duo?.error||confirm("退出本局并返回菜单？"))exitBattle()};
function away(){return document.hidden||W<H||paused}
function announce(d){
 const value=away();
 if(d.ready&&d.away!==value){d.away=value;wire(d,{type:"away",value})}
}
function postOrders(d){
 if(d.ready&&d.online&&d.pending.length&&!d.remotePaused&&!away()){
   wire(d,{type:"orders",orders:d.pending});d.sentOrder=performance.now();
 }
}
function askForFrame(d,t){
 // Keep the last valid base. A late, ordered delta can still be applied before
 // the replacement arrives. A missing predecessor is checked by unpackLive.
 if(t-(d.requestedAt??-2000)<1500)return;
 d.requestedAt=t;
 wire(d,{type:"sync",reset:true});
}
function sendBattleFrame(d,t){
 const slow=d.rtt>320||d.delivery>330||d.ws.bufferedAmount>24000;
 const gap=gameOver||away()||d.remotePaused?600:slow?160:d.delivery>190||game.units.length>=450?110:80;
 d.next=t+gap;
 if(d.remotePaused&&!gameOver)return;
 // Limit outstanding data even when the relay still answers heartbeats.
 if(d.compact&&d.unconfirmed.size>=4&&!gameOver)return;
 const state=outgoing(d,d.compact?d:null);
 if(!wire(d,{type:"state",ack:d.ack,state})){d.txBase=null;return}
 if(d.compact)d.unconfirmed.set(d.frameSeq,t);
}
function liveTick(d){
 if(duo!==d||d.closed)return;
 const t=performance.now();
 if(!d.ready)return;
 if(t-d.received>4700){disconnectLive(d);return}
 announce(d);
 const stalled=!!(d.compact&&d.online&&started&&!gameOver&&!d.remotePaused&&!away()&&
   (guest()?t-d.lastState>650:d.unconfirmed.size>=3&&t-d.lastConfirm>650));
 if(stalled!==d.stalled){d.stalled=stalled;liveStatus(d)}
 if(t-d.ping>=1300){d.ping=t;wire(d,{type:"ping",time:t})}
 if(d.online&&started){
   if(guest()){
     if(t-d.sentOrder>650)postOrders(d);
     if(d.compact&&!away()&&!d.remotePaused&&!gameOver&&t-d.lastState>1050){
       askForFrame(d,t);
       if(t-d.lastState>4100){disconnectLive(d);return}
     }
   }else if(t>=d.next&&d.ws.bufferedAmount<65536){
     sendBattleFrame(d,t);
   }
   saveSeat(d);
 }
}
function disconnectLive(d){
 if(d!==duo||d.closed||d.retry)return;
 d.ready=false;d.online=false;
 clearTimeout(d.handshake);
 const socket=d.ws;d.ws=null;socket?.close();
 liveStatus(d);
 const delay=Math.min(4000,350*2**Math.min(d.failures++,4));
 if(!started&&!d.recovering&&d.failures>=4){
   leaveLive(d,false);duo=null;$("roomForm").hidden=false;$("invitation").hidden=true;
   $("roomStatus").textContent="连接失败，请检查网络后重试";return;
 }
 d.retry=setTimeout(()=>{d.retry=null;connectLive(d)},delay);
}
function connectLive(d){
 if(d!==duo||d.closed)return;
 d.live=true;d.failures??=0;d.saved??=0;d.ready=false;d.online=false;
 d.pump??=setInterval(()=>liveTick(d),40);
 liveStatus(d);
 if(!started&&!d.recovering)$("roomStatus").textContent=d.code&&d.role==="host"?"等待好友加入":"正在连接…";
 const ws=d.ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+"/duo/live");
 d.handshake=setTimeout(()=>{if(d.ws===ws)disconnectLive(d)},6500);
 ws.onopen=()=>{if(d.ws===ws){d.away=away();wire(d,{type:"join",protocol:2,code:d.code,role:d.role,token:d.token,away:d.away})}};
 ws.onclose=()=>{if(d.ws===ws)disconnectLive(d)};
 ws.onmessage=event=>{
   if(d.ws!==ws||d!==duo||d.closed)return;
   let m;
   try{m=JSON.parse(event.data)}catch{disconnectLive(d);return}
   d.received=performance.now();
   if(m.type==="error"){
     d.online=false;d.error=m.message;leaveLive(d,false);
     if(!started&&!d.recovering){duo=null;$("roomStatus").textContent=m.message;$("roomForm").hidden=false;$("invitation").hidden=true}
     else liveStatus(d);
     return;
   }
   if(m.type==="ready"){
     clearTimeout(d.handshake);d.ready=true;d.failures=0;d.code=m.code;d.next=0;d.sentOrder=0;
     d.ping=performance.now();wire(d,{type:"ping",time:d.ping});
     if(d.role==="host"&&!started)showInvite(d);
   }
   if(m.type==="pong"){const t=performance.now()-m.time;d.rtt=d.rtt==null?t:.7*d.rtt+.3*t}
   if(m.type==="peer"){
     d.compact=m.protocol===2;d.txBase=d.rxBase=null;
     d.unconfirmed=new Map();d.lastState=d.lastConfirm=d.received;d.delivery=0;d.requestedAt=null;d.stalled=false;
     d.remotePaused=m.away;d.online=m.online;
     if(!guest()&&d.online){
       if(!started){$("pact").close();startDuo(d,{faction:selectedFaction,level:selectedLevel,round:1})}
       d.recovering=false;d.next=0;saveSeat(d,true);liveTick(d);
     }else if(guest()&&d.online)postOrders(d);
   }
   if(m.type==="sync"&&!guest()&&d.compact){
     if(m.reset){
       d.txBase=null;d.unconfirmed.clear();d.next=0;d.lastConfirm=d.received;
     }else if(d.unconfirmed.has(m.seq)){
       const elapsed=d.received-d.unconfirmed.get(m.seq);
       d.delivery=d.delivery ? .7*d.delivery+.3*elapsed:elapsed;
       d.lastConfirm=d.received;
       for(const seq of d.unconfirmed.keys())if(seq<=m.seq)d.unconfirmed.delete(seq);
     }
     return;
   }
   if(m.type==="orders"&&!guest()&&d.online&&Array.isArray(m.orders)){
     applyOrders(d,m.orders);
     saveSeat(d,true);d.next=0;liveTick(d);
   }
   if(m.type==="state"&&guest()&&m.state?.frame){
     const s=m.state;
     if(!Object.hasOwn(FACTIONS,s.faction)||!Object.hasOwn(levels,s.level)||s.round<d.round)return;
     if(!unpackLive(d,s)){askForFrame(d,d.received);return}
     d.lastState=d.received;d.stalled=false;
     const first=!started||s.round!==d.round;
     if(first){
       if(paused)pauseBattle(false);
       $("pact").close();startDuo(d,s);
       if(d.restoreFog){game.vision.restore(d.restoreFog);Object.assign(cam,d.camera);limitCamera();d.restoreFog=null}
     }
     const prev=d.pending.length;
     d.pending=d.pending.filter(([n])=>n>m.ack);
     d.remotePaused=s.paused;d.recovering=false;
     if(prev!==d.pending.length)d.paint=0;
     readFrame(s);
     if(d.rxBase)wire(d,{type:"sync",seq:d.rxBase.seq});
     if(first||prev!==d.pending.length)saveSeat(d,true);
   }
   liveStatus(d);
 };
}
function wakeLive(){
 const d=duo;if(!d?.live||d.closed)return;
 if(d.retry){clearTimeout(d.retry);d.retry=null;connectLive(d)}
 else if(d.ready){announce(d);d.next=0;liveTick(d)}
}
window.addEventListener("offline",()=>{if(duo?.live)disconnectLive(duo)});
window.addEventListener("online",wakeLive);
window.addEventListener("pagehide",()=>{if(duo?.live){saveSeat(duo,true);wire(duo,{type:"away",value:true});duo.away=true}});
window.addEventListener("pageshow",wakeLive);
document.addEventListener("visibilitychange",()=>{
 if(!duo?.live)return;
 if(document.hidden){saveSeat(duo,true);announce(duo)}else wakeLive();
});
function outgoing(d,stream=null){
 return {duel:duel(),faction:selectedFaction,enemy:foeFor(selectedFaction),level:selectedLevel,round:d.round,paused:away(),
   win:duel()&&d.win!=null?!d.win:d.win,reject:d.reject,frame:started?sharedFrame(stream):null};
}
function applyOrders(d,orders){
 for(const item of orders){
   if(!Array.isArray(item))continue;
   const [n,order]=item;
   if(n!==d.ack+1)continue;
   d.ack=n;if(order?.round!=null&&order.round!==d.round)continue;
   try{if(allyOrder(order)===false)d.reject++}catch{d.reject++}
 }
}
function showInvite(d){
 const link=invitation(d.code);
 d.codeOnly=link.startsWith("https://warlong.cyou/")&&location.protocol!=="https:";
 $("roomLink").value=d.codeOnly?d.code:link;
 $("copyRoom").textContent=d.codeOnly?"复制口令":"复制邀请";
 $("invitation").hidden=false;
 $("roomStatus").textContent="口令 "+d.code+" · 等待好友加入";
}

async function relay(body){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),6000);
 try{
   const res=await fetch("/duo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:ctrl.signal});
   if(!res.ok)throw Error("服务不可用");
   return await res.json();
 }finally{clearTimeout(timeout)}
}
async function syncDuo(d){
 if(duo!==d)return;
 try{
   const host=d.role==="host";
   const body={code:d.code,token:d.token};
   if(host&&d.code){
     body.ack=d.ack;
     body.state=outgoing(d);
   }else if(!host)body.orders=d.pending;
   const r=await relay(body);
   if(duo!==d)return;
   if(r.error){
     if(started){if(!gameOver){$("netBadge").textContent=r.error;toast(r.error+" · 请退出重建")}d.online=false;return}
     duo=null;$("roomStatus").textContent=r.error;$("roomForm").hidden=false;return;
   }
   d.last=Date.now();
   if(r.code){
     d.code=r.code;
     showInvite(d);
   }
   d.online=!!r.online;
   if(host){
     if(!started&&d.online){$("pact").close();startDuo(d,{faction:selectedFaction,level:selectedLevel,round:1})}
     applyOrders(d,r.orders||[]);
   }else{
     d.pending=d.pending.filter(([n])=>n>r.ack);
     const s=r.state;
     if(s?.frame&&Object.hasOwn(FACTIONS,s.faction)&&Object.hasOwn(levels,s.level)){
       if(!started||d.round!==s.round){if(paused)pauseBattle(false);$("pact").close();startDuo(d,s)}
       d.remotePaused=s.paused;
       readFrame(s);
     }
   }
 }catch(err){
   if(Date.now()-d.last>3500)d.online=false;
   if(!started){$("roomStatus").textContent="连接失败，请使用双人服务器地址";$("roomForm").hidden=false;duo=null;return}
   if(!(err instanceof TypeError&&err.message==="Failed to fetch"))console.warn(err);
 }
 if(duo!==d)return;
 if(started&&!gameOver)$("netBadge").textContent=!d.online?"连接中断 · 等待重连":d.remotePaused?"房主已暂停":duel()?"对战 · "+FACTIONS[game.enemy].name:guest()?"同盟 · 副将":"同盟 · 主将";
 setTimeout(()=>syncDuo(d),started&&!gameOver?105:500);
}
function invitation(code){
 const host=location.hostname;
 const local=/^(localhost|127[.]|192[.]168[.]|10[.]|172[.](1[6-9]|2[0-9]|3[01])[.])/.test(host);
 const origin=local?location.origin+location.pathname:"https://warlong.cyou/";
 return origin+(duel()?"#duel=":"#ally=")+code;
}
function enterRoom(host,pvp=false){
 if(duo)return;
 const code=$("joinCode").value.trim().toLowerCase();
 if(!host&&!/^[a-f0-9]{12}$/.test(code))return $("roomStatus").textContent="请填写完整的 12 位口令";
 unlockAudio();
 if(!artFor(rivals())){
   $("pact").close();
   whenReady(()=>{$("pact").showModal();enterRoom(host,pvp)});
   return;
 }
 $("roomForm").hidden=true;$("roomStatus").textContent="正在连接…";
 const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
 duo={duel:pvp,role:host?"host":"guest",code:host?null:code,token,seq:0,pending:[],ack:0,round:0,reject:0,last:Date.now()};
 if(liveOrigin)connectLive(duo);else syncDuo(duo);
}
function showPact(){
 $("duelRoom").hidden=false;$("createRoom").hidden=false;$("roomTitle").textContent="联机对战";
 $("roomForm").hidden=false;$("invitation").hidden=true;$("roomStatus").textContent="";
 $("pactInfo").textContent=FACTIONS[selectedFaction].name+"出战 · 好友对战时对方领"+FACTIONS[foeFor(selectedFaction)].name+"，同盟时合力迎敌";
 $("pact").showModal();
}
$("ally").onclick=showPact;
$("duelRoom").onclick=()=>enterRoom(true,true);
$("createRoom").onclick=()=>enterRoom(true);
$("joinRoom").onclick=()=>enterRoom(false);
$("closeRoom").onclick=()=>$("pact").close();
$("pact").onclose=()=>{if(!started&&!$("pact").open&&!duo?.recovering){leaveLive(duo);duo=null}};
$("copyRoom").onclick=async()=>{
 const input=$("roomLink");input.select();
 try{await navigator.clipboard.writeText(input.value)}
 catch{if(!document.execCommand("copy"))return $("roomStatus").textContent="请长按选中内容复制"}
 $("roomStatus").textContent=duo.codeOnly?"口令已复制 · 请好友在联机对战中输入":"邀请链接已复制 · 口令 "+duo.code;
};

// 启动
// 联机只接收权威快照；军令栏、触控、选择、绘制都沿用本地战场。
const sharedControls={
 begin(options){
  const backup={WORLD_W,WORLD_H,terrain,landscape,valleyClouds,selectedFaction};
  chapter=-1;selectedFaction=options.nation;
  prepareArt(options.nations).then(()=>{if(networkBattle?.nations===options.nations)trimArt(options.nations)});openBattle();
  networkBattle={...options,backup,entities:new Map()};
  WORLD_W=options.width;WORLD_H=options.height;
  terrain=options.terrain;
  if(terrain.custom){
   landscape=mapLayer(terrain,WORLD_W,WORLD_H,Math.min(.85,3200/WORLD_W));valleyClouds=null;
   if(terrain.roads){terrain.bridges=[];terrain.river=()=>-10000}
  }else if(terrain.roads){
   terrain.bridges=[];terrain.river=()=>-10000;
   if(!terrain.tiger&&!terrain.seven)terrain.buildable=()=>true;
   landscape=paintValley(terrain,WORLD_W,WORLD_H,Math.min(.75,3200/WORLD_W));
   valleyClouds=null;
  }
  if(terrain.roads){
   game.bridges=[];
   game.fields=terrain.custom&&!terrain.seven&&!terrain.tiger?terrain.custom.items.filter(o=>o.k==='烽台').map(o=>({kind:'watch',x:o.x,y:o.y,duration:6,landmark:'烽台',art:'beacon',bonus:'占领获得视野'})):terrain.seven?terrain.posts.map(v=>({...v,landmark:"王畿",art:"beacon",bonus:"占领获得视野"})):terrain.tiger?terrain.sites.map(v=>({...v,art:fieldKinds[v.kind][1],bonus:v.kind==='food'?'共300金600粮':v.kind==='watch'?'破门驻守8秒 · 农夫驻关耗资修复':'120金60粮',landmark:'虎牢'})):Array.from({length:8},(_,i)=>{
    const a=(i+.5)*Math.PI/4,kind=i%2?'food':'mine', [name,art,bonus]=fieldKinds[kind];
    return {kind,name,art,bonus,landmark:"古道",duration:6,x:Math.round(WORLD_W*(.5+.153*Math.cos(a))),y:Math.round(WORLD_H*(.5+.153*Math.sin(a)))};
   });
  }
  game.selection=[];game.units=[];game.buildings=[];
  game.vision=newVision();miniTerrain=null;
  document.body.classList.add("realmPlaying");
  $("btnAgainTop").textContent="退出";$("btnPause").textContent="外交";
  $("btnPause").title="外交与结盟";$("btnAgainTop").title="退出";
  $("panelBody")._html=null;
 },
 end(){
  if(!networkBattle)return;
  ({WORLD_W,WORLD_H,terrain,landscape,valleyClouds,selectedFaction}=networkBattle.backup);
  networkBattle=null;miniTerrain=null;started=paused=gameOver=false;game=null;
  pointers.clear();groups={};buildMode=null;drag.active=false;shownTroops.clear();
  document.body.classList.remove("realmPlaying");
  for(const id of ["hud","miniWrap","panel","toast","result","hint"])$(id).style.display="none";
  for(const id of ["alarm","tools","saved","objective","quickBuild"])$(id).hidden=true;
  $("start").style.display="flex";$("btnAgainTop").textContent="重开";$("btnPause").textContent="暂停";
  $("btnPause").title="暂停";$("btnAgainTop").title="重开";if($("fieldBook").open)$("fieldBook").close();
  $("panelBody")._html=null;canvas.classList.remove("building");levelView();
 },
 sync(f,room){
  const net=networkBattle,old=net.entities,next=new Map(),me=room.people[net.seat],now=performance.now();
  net.room=room;net.cap=f.cap;if((room.result||me.dead)&&$("fieldBook").open)closeFields();
  const time=f.t/10;
  if(receiveClock(net,time,now,!net.ready)){
   game.time=time;
   for(const u of old.values()){u.samples=null;u.trainingSamples=null;u.finishTime=null}
  }
  Object.assign(game,{player:f.gold,playerFood:f.food,atkLv:f.atk||0,defLv:f.def||0,kills:f.kills,units:[],buildings:[]});
  if(f.pool)game.reserves.player={gold:f.pool[0],food:f.pool[1]};
  for(const [n,ore,x,y,stock] of f.mines){
   const b=old.get(-n)||{id:-n,ore,x,y,side:"neutral",hp:99999,maxHp:99999,queue:[],built:true,progress:1};
   b.node=ore==="grain"||ore==="harvest"?"food":"gold";b.k=b.node==="food"?"granary":"goldmine";b.stock=stock;
   next.set(-n,b);game.buildings.push(b);
  }
  for(const row of f.objects){
   const [id,i,k,x,y,hp,maxHp,tier,action,face]=row;
   const p=room.people[i],side=i===net.seat?"player":"enemy";
   const u=old.get(id)||{id,k,side,x,y,hp,cd:0,orders:[],queue:[]};
   if(u.hp>hp){
    u.hitUntil=time+.32;
    if(side==="player")game.alarm={x,y,base:!!BT[k],until:time+5};
   }
   if(UT[k]){
    const elapsed=time-(u.samples?.at(-1)?.[0]??time);
    if(elapsed>0&&(x!==u.x||y!==u.y)){
     const dist=Math.hypot(x-u.x,y-u.y);
     u.walkUntil=time+.18;u.vx=(x-u.x)/dist;u.vy=(y-u.y)/dist;
     if(dist>Math.max(72,elapsed*360))u.samples=null;
    }else u.vx=u.vy=0;
    rememberSample(u.samples??=[],time,x,y);
   }else sampleSite(u,net,time,hp/maxHp,action!=="site");
   Object.assign(u,{x,y,hp,maxHp,tier,face,nation:p.nation,teamIndex:i,uniformIndex:p.color??i,teamColor:net.col(i),allied:p.team!=="N"&&p.team===me.team});
   if(BT[k]){
    if(row[11]!==u.queue[0]||row[12]<u.queueTime)u.trainingSamples=null;
    if(row[11]){
     rememberSample(u.trainingSamples??=[],time,row[12],0);
    }
    Object.assign(u,{gx:Math.floor(x/TW),gy:Math.floor(y/TH),built:action!=="site",progress:action==="site"?hp/maxHp:1,
     queue:row[13]||[],queueTime:row[12]||0,repeatUnit:row[14],rally:row[15],frontline:["gate","tower","ballista"].includes(k)});
    game.buildings.push(u);
   }else{
    u.routing=action==="rout";u.morale=row[18];u.moraleCause=row[19];
    if(UT[k].charge)u.run=action==="charging"?88:0;
    if(action==="dress"){u.action="dress";u.actionStart=time;u.actionEnd=time+1.25}
    const act=UT[k].act;
    if(act&&action==="idle"&&!(u.actionEnd>time)){u.action=act[0];u.actionStart=time;u.actionEnd=time+act[1]}
    Object.assign(u,{carry:row[11]||0,xp:row[12]||0,task:row[13]||"idle",tx:row[14],ty:row[15],
     targetId:row[16]||-row[10],orders:row[17]?.map(([x,y])=>({x,y})),working:["mine","reap","build"].includes(action)?action:null});
    game.units.push(u);
   }
   next.set(id,u);
  }
  for(const u of game.units){u.target=next.get(u.targetId);if(u.target?.ore)u.cargoOre=u.target.ore;if(u.working==="build"&&u.target){u.target.worked=time;if(u.target.built)u.working="repair";cue("hammer",u)}}
  for(const [id,u] of old)if(!next.has(id)){
   u.hp=0;
   if(u.side==="player"&&UT[u.k]){u.deadAt=time;game.fallen.push(u)}
   if(u.side==="player"&&BT[u.k])game.ruins.push({...u,start:time});
  }
  net.entities=next;
  game.vision.refresh();
  if(f.postIncome)[game.record.fieldGold,game.record.fieldFood]=f.postIncome;
  const sideFor=i=>i==null?null:i===me.i?"player":"enemy";
  [...game.fields,...game.bridges].forEach((p,index)=>{
   if(!index&&terrain.tiger)game.fort=f.fort;const state=f.posts?.[index];if(!state)return;
   const [owner,claim,progress,contested,spent]=state;
   if(p.kind&&!game.vision.visible(p)&&owner!==me.i&&p.owner!=="player")return;
   p.found=true;p.owner=p.lastOwner=sideFor(owner);p.claim=sideFor(claim);p.progress=progress/10;
   p.contested=!!contested;p.spent=p.done=!!spent;if(!p.kind&&spent)p.supply=0;
  });
  for(const [id,targetId,x,y,motion,rush,blocked] of f.effects){
   const u=next.get(id);if(!u)continue;
   if(motion==="dress"){
    const patient=next.get(targetId);
    if(patient&&u.k==="medic"){
     u.action="dress";u.actionStart=time;u.actionEnd=time+1.25;
     healingPulse(u,patient,rush);
    }
    continue;
   }
   if(rush){
    u.flash=rush<0?"受阻":UT[u.k]?.breakthrough?"破阵":"冲锋";u.flashEnd=time+.7;
    if(game.effects.length<190)game.effects.push({kind:"rush",x,y,t:0,dur:.5,angle:Math.atan2(y-u.y,x-u.x),stopped:rush<0});
   }
   const ranged=BT[u.k]||UT[u.k]?.ranged||u.k==="siege";
   u.action=motion||"attack";u.actionStart=time;u.actionEnd=time+(motion&&UT[u.k]?.strike?.clip[0]===motion?UT[u.k].strike.clip[1]:.42);
   if(ranged){
    const d=UT[u.k]||FACTIONS[u.nation].buildings[u.k];
    for(let shot=0;shot<(d.shots||1);shot++)fireProjectile(u,{x,y},0,u.side,{blocked,speed:d.gun?900-shot*140:d.bomb?260:u.k==="siege"?430:660-shot*95});
   }else{
    cue("clash",u);
    game.effects.push({kind:"impact",x,y:y-18,t:0,dur:.22,angle:Math.atan2(y-u.y,x-u.x)});
   }
  }
  if(!net.ready){net.ready=true;resetCam();focusOn(hqOf("player")||{x:WORLD_W/2,y:WORLD_H/2});limitCamera();toast("点农夫采集 · 点右上角外交结盟")}
  if(!net.uiAt||now>=net.uiAt||room.result){net.uiAt=now+150;refreshUI()}
 },
 order(op,data){
  const m={...data,op:({stop:"halt",repair:"fix",undo:"cancel"})[op]||op};
  if(op==="build"){m.x=tileCX(data.x);m.y=tileBY(data.y)}
  if(op==="gather")m.id=-m.id;
  if(op==="attack"&&networkBattle.entities.get(data.id)?.allied)return toast("不能攻击盟友");
  networkBattle.send(m);
 }
};
if(typeof mountRealm==="function")mountRealm({controls:sharedControls,valley:{width:WORLD_W,height:WORLD_H,terrain,paint:()=>landscape??=paintValley(terrain,WORLD_W,WORLD_H),
  starts:[PLAYER_BASE,ENEMY_BASE].map(([[,x,y]])=>[tileCX(x)/WORLD_W,tileBY(y)/WORLD_H]),life:drawValleyLife},whenReady,prepareArt,artFor,imgs,deposits,nations:Object.fromEntries(Object.values(FACTIONS).filter(f=>f.online).map(f=>[f.id,f])),faction:()=>FACTIONS[selectedFaction].online?selectedFaction:"qin",
 openPair(nation,code,pvp){
  if(selectedFaction!==nation)choose(nation,"me");
  showPact();$("joinCode").value=code;
  $("roomTitle").textContent=code?"加入好友房间":pvp?"好友对战 · 1v1":"双人同盟";
  $("pactInfo").textContent=code?"正在连接好友":FACTIONS[nation].name+(pvp?"出战 · 双方各领一国":"出战 · 合力迎敌");
  enterRoom(!code,pvp);
 }});
try{const key=localStorage.getItem("valley-level");if(Object.hasOwn(levels,key))selectedLevel=key}catch{}
levelView();
preferences();
prepareArt();
(()=>{

  $("loading").style.display = "none";
  if(/^#realm=/.test(location.hash)||restoreSeat())return;
  if(/^#(ally|duel)=[0-9a-f]{12}$/.test(location.hash)){
    const inviteDuel=location.hash.startsWith("#duel=");
    showPact();$("joinCode").value=location.hash.slice(6);
    $("duelRoom").hidden=$("createRoom").hidden=true;
    $("pactInfo").textContent=inviteDuel?"正在加入好友的对战房间 · 双方各领一国":"正在加入好友的同盟房间";
    $("roomStatus").textContent="正在连接好友房间…";
    requestAnimationFrame(()=>{if(!$("pact").open||duo)return;$("pact").close();enterRoom(false,inviteDuel)});
    return;
  }
  const auto = new URLSearchParams(location.search).get("autostart");
  if (Object.hasOwn(FACTIONS,auto)) {
    selectedFaction = auto;
    levelView();
    $("btnStart").click();
  }
})();
requestAnimationFrame(loop);
})();
