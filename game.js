(function () {
"use strict";

// ==================== 配置 ====================
const TW = 128, TH = 96, COLS = 26, ROWS = 16;
const WORLD_W = COLS * TW, WORLD_H = ROWS * TH;

const terrain=riverValley();
const names={worker:"农夫",infantry:"盾剑兵",archer:"弓箭手",cavalry:"轻骑兵",siege:"投石车",scout:"斥候",swordsman:"剑士",pike:"长矛兵",ge:"长戈兵",guard:"重甲兵",elite:"锐士",crossbow:"弩兵",heavybow:"强弩兵",lancer:"重骑兵",rider:"骑射兵",drummer:"战鼓兵",medic:"军医",phoenix:"凤羽卫",chuVolley:"连弩兵",fire:"火箭兵",banner:"凤旗兵",jiji:"技击士",shore:"海防射手",porter:"盐运役",border:"诱骑",remount:"牧马役",beaconer:"候火卒"};
const traits={infantry:"举盾挡箭",archer:"远程压制",cavalry:"冲锋破射手",siege:"架设1.6秒 · 破城",scout:"扩大视野",swordsman:"低成本近战",pike:"驻守拒骑",ge:"横扫邻近敌军",guard:"高生命前排",elite:"近战突击",crossbow:"穿盾破重甲",heavybow:"远射破重甲",lancer:"重装冲锋",rider:"高速远射",drummer:"周围攻击 +15%",medic:"自动治疗",phoenix:"快速连斩",chuVolley:"连发双矢",fire:"引燃木构",banner:"周围减伤 18%",jiji:"每 6 秒一次重击",shore:"长弓远射 · 迟滞骑兵",porter:"周围射手与投石车攻速 +15%",border:"投矛后撤 · 命中减速",remount:"周围骑兵加速并恢复生命",beaconer:"望得远 · 照出的敌军受伤 +10%"};
const FACTIONS={
 qin:{name:"秦国",crest:"秦",color:"#232931",armor:"#353433",light:"#f3d89b",gold:740,food:440,unitNames:names,bonus:{infantryHp:1.15,buildSpeed:1.2}},
 chu:{name:"楚国",crest:"楚",color:"#9e2526",armor:"#8b332c",light:"#ffcc95",gold:740,food:440,unitNames:names,bonus:{archerDmg:1.15}},
 qi:{name:"齐国",crest:"齐",color:"#176b6b",armor:"#1d4a55",light:"#ffdf9a",gold:740,food:440,unitNames:{...names,worker:"淄田农夫",swordsman:"市卫",infantry:"闾盾卒",pike:"长铍手",ge:"钩戈手",guard:"临淄甲卒",archer:"海隅弓手",crossbow:"蹶弩手",scout:"驿骑",cavalry:"淄水轻骑",rider:"游射骑",medic:"随军医工",drummer:"即墨鼓手"},bonus:{gather:1.1}},
 zhao:{name:"赵国",crest:"赵",color:"#6a2f63",armor:"#43233f",light:"#ffe0a6",gold:740,food:440,unitNames:{...names,worker:"漳水农夫",infantry:"邯郸盾卒",swordsman:"城门剑士",pike:"漳岸矛手",ge:"边戈卒",guard:"百金士",archer:"雁门弓手",crossbow:"关塞弩手",scout:"代北候骑",rider:"代地骑射",cavalry:"云中突骑",lancer:"上党冲骑",medic:"行医"},bonus:{horseSpeed:1.08}}
};
const BT={
 goldmine:{name:"金矿",scale:1.05,hp:99999,desc:"金币采集点"},
 granary:{name:"磨坊",scale:.95,hp:99999,desc:"粮食采集点"}
};
// 同一槽位只共用操作逻辑。名称、数值、效果与训练表按所属国家读取。
const buildingsByNation={qin:{},chu:{},qi:{},zhao:{}};
function defineBuilding(k,q,c,hp,gold,cat,desc,common={},qRules={},cRules={}){
 for(const [f,name,rules] of [["qin",q,qRules],["chu",c,cRules]]){
  const d={hp,cat,name,scale:({hq:1.35,barracks:1.1,wall:.76,house:.85,trap:.55,barricade:.58})[k]||.94,cost:{gold},desc,...common,...rules};
  buildingsByNation[f][k]=d;
 }
 BT[k]=buildingsByNation.qin[k];
}
defineBuilding("hq","秦王宫","楚王宫",2600,0,null,"训练农夫 · 保护王宫",{range:235,dmg:21,rate:1.05});
defineBuilding("house","秦人民居","楚人民居",280,150,"eco","人口上限 +5",{pop:5});
defineBuilding("grainvault","官仓","稻田",420,160,"eco","每秒 +2 粮",{income:{food:2}},{},{hp:290,income:{food:2.4},desc:"每秒 +2.4 粮"});
defineBuilding("goldvault","府库","商市",430,180,"eco","每秒 +2 金",{income:{gold:2}},{},{hp:320});
defineBuilding("vault","屯田所","渔场",360,195,"eco","周围 320 农夫采集加快 40%",{income:null},{},{desc:"临河建造 · 每秒 +3 粮",income:{food:3},waterside:true});
defineBuilding("logistics","工役署","药庐",375,230,"eco","周围 320 施工维修快 35%",{},{},{desc:"每秒为周围 210 内伤兵恢复 4 生命"});
defineBuilding("barracks","锐士营","楚卒营",560,300,"mil","训练步兵、军医及鼓兵",{cost:{gold:300,food:80}});
defineBuilding("rangeCamp","强弩署","射艺营",430,230,"mil","训练弓弩兵",{cost:{gold:230,food:45}});
defineBuilding("stable","战马苑","骑射营",460,250,"mil","训练斥候与骑兵",{cost:{gold:250,food:65}});
defineBuilding("workshop","攻城工坊","水寨",530,310,"mil","制造投石车 · 攻城伤害 +20%",{cost:{gold:310,food:90}},{},{desc:"临河建造 · 训练水军、投石车，箭守河岸",waterside:true,range:270,dmg:16,rate:1.3});
defineBuilding("guild","军功府","火油坊",430,280,"mil","每击败 5 人，军队增伤 3%，上限 15%",{},{},{desc:"强化火箭兵、火箭楼和火油台，灼烧延长 2 秒"});
defineBuilding("academy","工官府","百工坊",420,350,"mil","研究军队战法 · 不提升建筑等级");
defineBuilding("wall","夯土长城","木石寨墙",1180,45,"def","厚重墙体 · 阻挡通行",{block:true},{},{hp:720,cost:{gold:28},desc:"轻质木寨 · 快速施工"});
defineBuilding("gate","秦关","楚关",1280,165,"def","阻挡敌军，友军可通行",{block:true},{},{hp:880,cost:{gold:110}});
defineBuilding("tower","重弩楼","火箭楼",610,205,"def","重弩穿透前排 · 射程 260",{range:260,dmg:26,rate:1.25},{piercing:true},{hp:450,dmg:13,rate:1,cost:{gold:155},incendiary:true,desc:"点燃目标 · 射程 260"});
defineBuilding("ballista","连弩台","火油台",450,245,"def","高速连射 · 射程 230",{range:230,dmg:11,rate:.36},{},{hp:360,dmg:19,rate:1.7,splash:52,range:190,incendiary:true,cost:{gold:205},desc:"范围灼烧 · 射程 190"});
defineBuilding("beacon","烽燧台","林间伏营",320,160,"def","视野 485 · 敌军接近时预警",{},{},{desc:"周围 145 隐蔽待命步兵，近敌或攻击显形"});
defineBuilding("barricade","拒马","拒马",240,50,"def","减速来敌，骑兵减速更久",{slowField:true});
defineBuilding("trap","陷阱","陷阱",100,60,"def","敌军触发后造成 60 伤害",{trap:true});
// 齐赵沿用秦国的造价与生命，经济、军务和警戒设施另有效果。
const qiNames={hq:"临淄宫",barracks:"技击场",house:"里坊民舍",grainvault:"粟廪",goldvault:"刀币市",vault:"鱼盐场",logistics:"转输院",rangeCamp:"习射圃",stable:"淄水马舍",workshop:"铸兵坊",guild:"赏功署",academy:"稷下学宫",wall:"齐长城",gate:"穆陵关",tower:"望海楼",ballista:"强弩台",beacon:"即墨警鼓",barricade:"交木拒马",trap:"覆苇陷坑"};
const qiRules={vault:{income:{food:3,gold:1},desc:"每秒 +3 粮 +1 金"},logistics:{desc:"全部营地训练加快 15%"},workshop:{desc:"制造投石车 · 近战步兵增伤 8%"},guild:{desc:"每击败 1 名敌军得 6 金"},beacon:{desc:"视野 400 · 敌近示警 · 周围 200 友军增伤 10%"}};
const zhaoNames={hq:"邯郸王宫",barracks:"百金营",house:"漳水民舍",grainvault:"代粟仓",goldvault:"布币市",vault:"北牧场",logistics:"辎车院",rangeCamp:"彀士场",stable:"原阳马厩",workshop:"邯郸铁坊",guild:"马市",academy:"丛台讲武堂",wall:"阴山塞垣",gate:"高阙塞",tower:"边候楼",ballista:"塞上弩台",beacon:"代北烽燧",barricade:"系木拒马",trap:"覆草陷坑"};
const zhaoRules={barracks:{desc:"训练步兵、行医及候火卒"},vault:{income:{food:2.5},desc:"每秒 +2.5 粮 · 马厩训练加快 20%"},logistics:{desc:"全军移动加快 6%"},workshop:{desc:"制造投石车 · 骑兵增伤 8%"},guild:{desc:"每控制一座桥，每秒 +1.5 金"},beacon:{desc:"视野 460 · 敌近示警 · 周围 220 楼台射速 +15%"}};
for(const [f,titles,rules] of [["qi",qiNames,qiRules],["zhao",zhaoNames,zhaoRules]])
 for(const [k,name] of Object.entries(titles))buildingsByNation[f][k]={...buildingsByNation.qin[k],...rules[k],name};
function spec(k,side="player"){return buildingsByNation[factionOf(side)]?.[k]||BT[k]}
const camps=["barracks","rangeCamp","stable","workshop"];
const production=k=>k==="hq"||camps.includes(k);
function recruits(b){
 if(b.k==="hq")return ["worker"];
 if(!camps.includes(b.k))return [];
 return armyFor(b.side).filter(k=>b.k===(k==="siege"||k==="marine"?"workshop":mounted(k)?"stable":UT[k].ranged?"rangeCamp":"barracks"));
}
const facility=(side,k)=>game.buildings.some(b=>b.side===side&&b.k===k&&b.hp>0&&b.built);
// 烽燧和警鼓看得更远，并在敌军靠近时示警。
const watchtower={qin:[485,"烽燧"],qi:[400,"警鼓"],zhao:[460,"烽燧"]};
const sightOf=b=>b.k==="beacon"&&watchtower[factionOf(b.side)]?.[0]||(b.k==="hq"?405:300);
const nearbySite=(u,k,r)=>game.buildings.some(b=>b.side===u.side&&b.k===k&&b.hp>0&&b.built&&dist(b,u)<r);
const riverGap=(x,y)=>Math.abs(x-terrain.river(y));
function dismantle(b){
 if(!b||b.side!=="player"||b.hp<=0||!game.buildings.includes(b)||b.k==="hq"||game.mission?.id===2&&game.mission.home===b)return false;
 const cost=spec(b.k).cost,ratio=.5*b.hp/b.maxHp;
 let gold=Math.floor((cost.gold||0)*ratio),food=Math.floor((cost.food||0)*ratio);
 for(const k of b.queue){gold+=UT[k].cost.gold||0;food+=UT[k].cost.food||0}
 addRes(b.side,gold,food);b.hp=0;b.dead=true;b.queue=[];b.repeatUnit=null;
 game.ruins.push({k:b.k,x:b.x,y:b.y,side:b.side,progress:b.progress,start:game.time,id:b.id});
 game.buildings=game.buildings.filter(v=>v!==b);
 toast("已拆除 · 退还 "+gold+" 金 "+food+" 粮");return true;
}
function research(side){
 if(factionOf(side)==="qi")return ["考工弓法","稷下兵法","弓弩海防增伤 20%","全军受箭矢伤害减少 15%"];
 if(factionOf(side)==="zhao")return ["胡服骑射","代北备边","骑射诱骑弓手增伤 20%","全部骑兵减伤 12%"];
 return factionOf(side)==="qin"?["强弩机括","行军工法","弩兵增伤 20%","近战步兵减伤 15%"]:["引弓术","轻装疾行","弓骑火箭增伤 20%","军队移动加快 12%"];
}

// 单位定义
const UT = {
  worker:   { hp:80,  dmg:5,  range:30,  speed:82,  pop:1, cost:{gold:50},          atkCd:1.1, gather:9,  build:38, ico:"农" },
  infantry: { hp:150, dmg:17, range:34,  speed:72,  pop:1, cost:{gold:70,food:30},  atkCd:1.0, ico:"步" },
  archer:   { hp:95,  dmg:15, range:195, speed:76,  pop:1, cost:{gold:90,food:35},  atkCd:1.1, ranged:true, ico:"弓" },
  cavalry:  { hp:220, dmg:27, range:40,  speed:118, pop:2, cost:{gold:150,food:60}, atkCd:1.2, ico:"骑" },
  siege:    { hp:230, dmg:65, range:300, speed:54,  pop:3, cost:{gold:235,food:125}, atkCd:3.8, ranged:true, siege:true, ico:"攻" },
};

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
const RESOURCE_NODES = [
  { kind:"gold", gx:5, gy:13 }, { kind:"food", gx:5, gy:7 },
  { kind:"gold", gx:14, gy:12 }, { kind:"food", gx:11, gy:3 },
  { kind:"gold", gx:19, gy:2 }, { kind:"food", gx:20, gy:10 },
  { kind:"gold", gx:14, gy:8 }, { kind:"food", gx:10, gy:8 }
];

// ==================== DOM / 画布 ====================
const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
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
const factionKeys=[...Object.keys(buildingsByNation.qin),"catapult"];
function structureArt(b){
  const faction=b.side==="player"?game.faction:b.side==="enemy"?game.enemy:null;
  return imgs[faction+"-"+b.k]||imgs[b.k];
}
function loadAssets(cb) {
  const all = assetKeys.map(k => ["assets/buildings/" + k + ".png", k])
  ;
  for(const nation of Object.keys(FACTIONS))for(const k of factionKeys){
    const key=nation+"-"+k;
    all.push([(k==="catapult"?"assets/dynasties/":"assets/kingdoms/")+key+".png",key]);
  }
  let left = all.length, done = 0;
  all.forEach(([url, key]) => {
    const im = new Image();
    im.onload = im.onerror = () => {
      imgs[key] = im;
      done++;
      $("loadPct").textContent = Math.round(done / all.length * 100) + "%";
      if (--left === 0) cb();
    };
    im.src = url;
  });
}

// ==================== 工具 ====================
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const tileCX = gx => (gx + 0.5) * TW;
const tileBY = gy => (gy + 0.85) * TH;
const screenToWorld = (sx, sy) => ({ x: (sx - cam.x) / cam.zoom, y: (sy - cam.y) / cam.zoom });

// 本地合成短音效，共享音量、噪声采样和动态压缩。
let mix,noiseSample,volume=.7,quality="auto",fieldWidth=0;
const soundTimers=new Map();
function preferences(save=false){
  try{
    if(save)localStorage.setItem("valley-options",JSON.stringify({volume,soundOn,quality}));
    else{
      const v=JSON.parse(localStorage.getItem("valley-options")||"{}");
      if(typeof v.volume==="number")volume=clamp(v.volume,0,1);
      if(typeof v.soundOn==="boolean")soundOn=v.soundOn;
      if(["auto","low","high"].includes(v.quality))quality=v.quality;
    }
  }catch{}
  $("volume").value=Math.round(volume*100);$("quality").value=quality;
  $("btnSound").textContent=soundOn?"音效开":"音效关";
  $("btnSound").setAttribute("aria-pressed",String(soundOn));
  if(mix)mix.gain.setTargetAtTime(soundOn?volume:0,audioCtx.currentTime,.018);
}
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
    if(audioCtx.state==="suspended")audioCtx.resume().catch(()=>{});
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
  const [gap,...layers]=sounds[key]||sounds.clash;soundTimers.set(key,t+gap);
  for(const [a,b,d,v,k,delay] of layers)burst(a,b,d,v,k,pan,delay);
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
  const f = FACTIONS[factionOf(side)];
  return f.bonus[key] || 1;
}
function nameOfUnit(side, key) {
  const f = FACTIONS[factionOf(side)];
  return f.unitNames[key]||names[key];
}
// 兵种配置顺序：生命、攻击、射程、移速、人口、金、粮、攻击间隔。
const troopStats={
 scout:[86,9,33,154,1,70,25,.85,"斥"],swordsman:[105,14,32,86,1,48,22,.8,"剑"],
 pike:[128,18,58,70,1,80,35,1,"矛"],ge:[138,19,52,67,1,95,45,1.2,"戈"],
 guard:[260,23,48,51,2,165,65,1.25,"甲"],elite:[192,31,38,84,2,170,75,.85,"锐"],
 crossbow:[100,26,215,66,1,115,48,1.5,"弩"],heavybow:[112,56,285,51,2,185,75,2.45,"强"],
 lancer:[355,41,54,95,3,245,112,1.35,"重"],rider:[151,15,175,123,2,180,79,1.05,"骑"],
 drummer:[112,0,138,70,1,105,45,1,"鼓"],medic:[85,0,132,78,1,120,55,1.35,"医"],
 phoenix:[176,26,40,95,2,160,70,.67,"羽"],chuVolley:[103,13,164,72,2,165,64,.94,"连"],
 fire:[88,15,192,71,1,125,56,1.24,"火"],banner:[136,0,142,68,1,120,60,1,"旗"],
 // 齐国三种专属兵。
 jiji:[150,25,36,90,1,120,50,.8,"技"],shore:[92,17,235,72,1,120,48,1.3,"海"],porter:[110,0,130,74,1,95,40,1.3,"运"],
 // 赵国三种专属兵。诱骑与牧马役骑马，候火卒步行。
 border:[150,16,125,126,2,160,68,1.2,"诱"],remount:[150,0,140,122,2,130,60,1.25,"牧"],beaconer:[118,0,135,72,1,100,42,1.45,"火"]
};
for(const [k,[hp,dmg,range,speed,pop,gold,food,atkCd,ico]] of Object.entries(troopStats))

UT[k]={hp,dmg,range,speed,pop,cost:{gold,food},atkCd,ico,ranged:dmg>0&&range>100,support:dmg===0};
UT.marine={...UT.pike,hp:155};names.marine="水军";traits.marine="近河作战增伤 30%";
const armyTypes=["infantry","archer","cavalry","scout","swordsman","pike","ge","guard","crossbow","rider","medic","drummer"];
const specialist={qin:["elite","heavybow","lancer"],chu:["phoenix","chuVolley","fire","banner","marine"],qi:["jiji","shore","porter"],zhao:["lancer","border","remount","beaconer"]};
// 赵国没有鼓兵，传警由候火卒担任。
const absent={zhao:["drummer"]};
const factionOf=side=>side==="player"?game.faction:game.enemy;
const armyFor=side=>[...armyTypes.filter(k=>!absent[factionOf(side)]?.includes(k)),...specialist[factionOf(side)],"siege"];
// 弓弩研修惠及的兵种。
const trainedBy={qin:["crossbow","heavybow"],chu:["archer","chuVolley","fire","rider"],qi:["archer","crossbow","shore"],zhao:["rider","border","archer"]};
const mounted=k=>["cavalry","scout","lancer","rider","border","remount"].includes(k);
// 辅助兵的动作与时长，长动作之间停一拍。
const aid={banner:["signal",1],drummer:["roll",1],porter:["weigh",1.4],remount:["lead",1.25],beaconer:["warn",1.45]};
// 命中后的迟滞时间。
const hobble=(u,t)=>u.k==="shore"&&mounted(t.k)?.9:u.k==="border"?.6:0;
const eyesOf=k=>({scout:475,beaconer:420})[k]||Math.max(242,UT[k].range+74);
const reserved=side=>sideBuildings(side).reduce((n,b)=>n+b.queue.reduce((m,k)=>m+UT[k].pop,0),popUsed(side));
function earn(u,n){
 if(!u||u.hp<=0||u.tier>=3||u.k==="siege")return;
 u.xp+=n;
 if(u.xp>=(u.tier===1?100:300)){
  u.tier++;const hp=Math.round(u.baseHp*(u.tier===2?1.2:1.5));
  u.hp+=hp-u.maxHp;u.maxHp=hp;
  game.effects.push({kind:"ring",x:u.x,y:u.y,r:5,max:32,t:0,dur:.55,color:"#ffd05a"});
 }
}
function animateUnit(u,name,duration){
 u.action=name;u.actionStart=game.time;u.actionEnd=game.time+duration;
}
function support(u){
 if(u.k!=="medic"){
  if(u.cd<=0){const [name,time]=aid[u.k];animateUnit(u,name,time);u.cd=time>1?time+1:1}
  return
 }
 if(u.cd>0)return;
 let best;
 for(const ally of game.units){
  if(ally.side!==u.side||ally.hp<=0||ally.hp>=ally.maxHp||ally.k==="siege"||ally===u||dist(ally,u)>UT.medic.range)continue;
  if(!best||ally.hp/ally.maxHp<best.hp/best.maxHp)best=ally;
 }
 if(best){
  const amount=Math.min(best.maxHp-best.hp,15+u.tier*4);best.hp+=amount;
  if(u.side==="player")row(u.k).healed+=amount;
  earn(u,amount*.5);u.cd=UT.medic.atkCd;u.face=best.x<u.x?-1:1;animateUnit(u,"dress",1.25);
  game.effects.push({kind:"ring",x:best.x,y:best.y-12,r:3,max:19,t:0,dur:.38,color:"#83ffaf"});
 }
}
// 战法只根据实际移动、队友距离和地形生效，不替换玩家下达的命令。
const shockHorse=u=>u.k==="lancer"||u.k==="cavalry";
const timber=b=>["house","barracks","rangeCamp","stable","workshop","barricade","beacon"].includes(b.k)||
 factionOf(b.side)==="chu"&&["wall","gate","tower"].includes(b.k);
const shield=u=>u.k==="infantry"||u.k==="guard";
const ambusher=u=>foot(u)||["archer","fire","chuVolley","crossbow"].includes(u.k);
function formations(){
 if(game.time<(game.formAt||0))return;
 game.formAt=game.time+.2;
 for(const u of game.units){
  if(!ambusher(u)||u.hp<=0)continue;
  const nation=factionOf(u.side),qin=nation==="qin",still=!(u.walkUntil>game.time)&&!u.tactic&&["idle","hold"].includes(u.task);
  const forest=nation==="chu"&&still&&terrain.type(u.x,u.y)==="forest"&&!(u.revealUntil>game.time);
  if(!forest)u.lurkAt=null;
  else if(u.lurkAt==null)u.lurkAt=game.time;
  u.ambush=forest&&game.time-u.lurkAt>=1.5;
  if(u.ambush)u.ambushUntil=game.time+2;
  u.line=false;
  if(qin&&foot(u)){
    const sx=Math.floor(u.x/sectorSize),sy=Math.floor(u.y/sectorSize);
    outer:for(let y=Math.max(0,sy-1);y<=Math.min(sy+1,sectorRows-1);y++)
      for(let x=Math.max(0,sx-1);x<=Math.min(sx+1,sectorCols-1);x++)
        for(const v of sectors[y*sectorCols+x])if(v!==u&&u.side===v.side&&foot(v)&&dist(u,v)<74){u.line=true;break outer}
  }
  u.braced=u.k==="pike"&&still;
 }
}
function clash(u,t,hit){
 if(BT[t.k])return hit;
 if(u.ambush||u.ambushUntil>game.time){
  hit*=1.6;u.flash="伏击";u.flashEnd=game.time+.75;
 }
 if(u.k==="jiji"&&!(u.strikeAt>game.time)){
  u.strikeAt=game.time+6;hit*=1.6;animateUnit(u,"bash",.7);u.flash="技击";u.flashEnd=game.time+.75;
 }
 if(["crossbow","heavybow"].includes(u.k)&&["guard","elite","lancer"].includes(t.k))hit*=1.45;
 if(shockHorse(u)&&UT[t.k].ranged)hit*=1.25;
 if(shockHorse(u)&&u.run>=88&&u.lastRun>game.time-.35&&!(u.chargeAt>game.time)){
  u.run=0;u.chargeAt=game.time+5;
  const stopped=t.k==="pike"||t.k==="ge";
  if(stopped){
   hit*=.6;u.slowT=1.3;
   if(t.braced){damage(u,34,t.side,t);t.flash="拒骑";t.flashEnd=game.time+.75}
  }else{
   hit*=u.k==="lancer"?1.85:1.5;
   u.flash="冲锋";u.flashEnd=game.time+.7;
   const d=dist(u,t)||1,dx=(t.x-u.x)/d,dy=(t.y-u.y)/d;
   for(let i=0;i<(t.line||t.k==="siege"?2:6);i++){
    const x=t.x+dx*4,y=t.y+dy*4;
    if(!nav.free(t.side,x,y))break;
    t.x=x;t.y=y;t.route=null;
   }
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
 if(u.cd>0||u.deployAt>game.time)return;
 u.cd=d.atkCd/(1+.07*(u.tier-1));animateUnit(u,"attack",Math.min(u.cd,1.5));
 const building=!!BT[target.k];
 let hit=d.dmg*mult*(building&&!d.siege ? .48 : 1);
 if(u.k==="pike"&&mounted(target.k))hit*=2.25;
 if(u.k==="fire"&&building)hit*=timber(target)?3:1.6;
 hit=clash(u,target,hit);
 if(ambusher(u)){u.ambush=false;u.ambushUntil=0;u.lurkAt=null;u.revealUntil=game.time+4}
 if(u.hp<=0)return;
 
 if(d.ranged){
  const shots=u.k==="chuVolley"?2:1;
  for(let i=0;i<shots;i++)fireProjectile(u,target,hit,u.side,{siege:d.siege&&building,speed:d.siege?220:380-i*95,slow:hobble(u,target),color:u.k==="fire"?"#ff7a33":u.side==="player"?"#ffe5ac":"#ff8068"});
 }else{
  damage(target,hit,u.side,u);
  if(u.k==="ge")for(const v of game.units)if(v!==target&&v.side!==u.side&&dist(target,v)<43)damage(v,hit*.55,u.side,u);
 }
}

// 山水画式云海，横向叠压的云头和回纹只烘焙一次。
let valleyClouds;
function makeClouds(w,h){
 const paper=document.createElement("canvas");
 paper.width=w;paper.height=h;
 const c=paper.getContext("2d");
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
function newVision(){
 const step=16,w=WORLD_W/step,h=WORLD_H/step;
 const layer=document.createElement("canvas"),scale=6;
 layer.width=w*scale;layer.height=h*scale;
 const pen=layer.getContext("2d"),data=pen.createImageData(layer.width,layer.height),mask=new Uint8Array(w*h);
 const clouds=valleyClouds??=makeClouds(layer.width,layer.height);
 const last=new Uint8Array(mask.length).fill(255),dirty=new Uint8Array(mask.length);
 let next=-1,known=new Map();
 const visible=p=>mask[Math.floor(p.y/step)*w+Math.floor(p.x/step)]===2;
 function refresh(){
  if(game.time<next)return;
  next=game.time+.16;
  for(let i=0;i<mask.length;i++)if(mask[i])mask[i]=1;
  function reveal(o,r){
   if(UT[o.k]&&terrain.type(o.x,o.y)==="forest")r*=.75;
   const cx=o.x/step,cy=o.y/step,R=r/step;
   let count=0;
   for(let y=Math.max(0,Math.floor(cy-R));y<=Math.min(h-1,cy+R);y++){
    const a=Math.sqrt(Math.max(0,R*R-(y-cy)**2));
    for(let x=Math.max(0,Math.floor(cx-a));x<=Math.min(w-1,cx+a);x++){
     const i=y*w+x;if(!mask[i])count++;mask[i]=2;
    }
   }
   if(o.k==="scout"&&o.hp>0){row(o.k).explored+=count;earn(o,count/15)}
  }
  for(const b of game.buildings)if(b.side==="player"&&b.built)reveal(b,sightOf(b));
  for(const u of game.units)if(u.side==="player"&&u.hp>0)reveal(u,eyesOf(u.k));
  for(const p of game.fields)if(p.owner==='player'&&fieldSight(p))reveal(p,fieldSight(p));
  for(const [key,o] of known)if(visible(o))known.delete(key);
  for(const b of game.buildings)if(b.side!=="player"&&visible(b)&&b.hp>0)known.set(b.id,{...b,queue:[]});
  // 仅更新视野变化附近的云边。羽化只在未探索一侧，避免遮挡可见部队。
  let changed=false;
  for(let i=0;i<mask.length;i++){
   if(last[i]===mask[i])continue;
   changed=true;last[i]=mask[i];
   const x=i%w,y=Math.floor(i/w);
   for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
    const a=x+dx,b=y+dy;
    if(a<0||a>=w||b<0||b>=h)continue;
    dirty[b*w+a]=1;
   }
  }
  if(!changed)return;
  const nearby=[];
  for(let i=0;i<dirty.length;i++){
    if(!dirty[i])continue;
    dirty[i]=0;
    const state=mask[i],a=i%w,b=Math.floor(i/w);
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
  pen.putImageData(data,0,0);
 }
 return {refresh,visible,layer,forget:id=>known.delete(id),buildings:()=>[...sideBuildings("player"),...known.values()]};
}
function ignite(u,p){
 if(!p.fire||(!UT[u.k]&&!timber(u))||u.hp<=0)return;
 if(!(u.burnUntil>=game.time))u.burnTick=game.time+1;
 u.burnUntil=game.time+(facility(p.attackerSide,"guild")?4:2)+.06;u.burnSide=p.attackerSide;u.burnSource=p.source;
}
function foot(u){return !!UT[u.k]&&!mounted(u.k)&&u.k!=="worker"&&!UT[u.k].ranged&&!UT[u.k].support}
function hiddenCamp(u){
 return ambusher(u)&&factionOf(u.side)==="chu"&&["idle","hold"].includes(u.task)&&!u.cd&&!u.tactic&&!(u.revealUntil>game.time)&&!u.exposed&&(u.ambush||nearbySite(u,"beacon",145))&&!game.units.some(e=>e.side!==u.side&&e.hp>0&&dist(e,u)<115);
}
function seen(o){return o.side==="player"||(!game.vision||game.vision.visible(o))&&!hiddenCamp(o)}
function drawSoldier(u,x,y,s){
 const moving=u.walkUntil>game.time,age=game.time-u.actionStart;
 let motion="idle",elapsed=game.time+u.id*.037;
 if(u.deadAt!=null){motion="death";elapsed=game.time-u.deadAt}
 else if(u.actionEnd>game.time){motion=u.action;elapsed=age}
 else if(u.hitUntil>game.time){motion="hit";elapsed=.32-(u.hitUntil-game.time)}
 else if(moving)motion=u.carry?"carry":u.feintUntil>game.time?"withdraw":"move";
 else if(u.working)motion=u.working;
 const frame=BattleArt.sprite(factionOf(u.side),u.k==="marine"?"pike":u.k==="chuVolley"?"repeater":u.k,u.tier,motion,elapsed);
 const scale=s*(mounted(u.k) ? .6 : .63);
 if(frame){
  ctx.save();ctx.translate(x,y);ctx.scale((u.face||1)*scale,scale);
  if(u.deadAt!=null)ctx.globalAlpha=Math.min(1,Math.max(0,(1.2-elapsed)*3));
  ctx.drawImage(frame,-96,-142);ctx.restore()
 }
}

function unitRadius(b) {
  return (structureArt(b)?.width ? Math.min(72, 58 * BT[b.k].scale) : 50) * 0.58;
}

// ==================== 初始化 ====================
function makeBuilding(k, gx, gy, side, built) {
  const def=spec(k,side);
  const maxHp=def.hp;
  return { id: ++game.seq, k, gx, gy, side, trap:def.trap, slowField:def.slowField,
    x: tileCX(gx), y: tileBY(gy),
    hp: built ? maxHp : Math.max(1, maxHp * 0.05), maxHp,
    built: !!built, progress: built ? 1 : 0, cd: 0,
    repeatUnit:null, retryAt:0, queue: [], queueTime: 0, triggerCd: 0 };
}
function makeUnit(k, side, x, y) {
  const def = UT[k], b = bonusOf(side, k === "infantry" ? "infantryHp" : "");
  return { id: ++game.seq, k, side, x, y,
    hp: def.hp * b, maxHp: def.hp * b,baseHp:def.hp*b,tier:1,xp:0,
    task: "idle", target: null, tx: null, ty: null,
    cd: 0, carry: 0, carryKind: null, gatherT: 0, slowT: 0, vx: 0, vy: 0, face: 1 };
}
const levels={
 easy:{name:"初战",note:"守军少，反攻晚，适合熟悉地图",raid:130,wave:165,interval:92,raidGap:100,reaction:.8,scout:60},
 normal:{name:"标准",note:"争夺双桥，防守后组织反攻",raid:62,wave:112,interval:66,raidGap:48,reaction:.45,scout:32},
 hard:{name:"百战",note:"侦察更勤，骑兵早袭，反攻更快",raid:38,wave:84,interval:47,raidGap:34,reaction:.3,scout:22}
};
let selectedLevel="normal";
/* 双桥河谷战役。关卡数据与普通遭遇战战绩分别保存。 */
let chapter=-1,preview=0,kit="base";
const ranks=[[0,"新卒"],[60,"伍长"],[150,"什长"],[300,"百夫长"],[520,"校尉"],[850,"都尉"],[1250,"上卿"]];
const paths={
 qin:["南渡先声","屯粮固本","护卫军营","拔除箭楼","玄甲东征"],
 chu:["北桥争渡","江畔积粟","烽火连营","火破城关","凤鸣河谷"],
 qi:["临淄誓师","鱼盐足军","长城坚守","破关东进","稷下定策"],
 zhao:["邯郸誓师","漳水屯粮","代北守营","破塞拔楼","龙台决胜"]
};
const kits=[["base","常规行装",0],["horse","斥候先行 · 额外 1 骑",60],["coin","随军钱粮 · 各加 80",150],["aid","战地救援 · 额外军医",300]];
const stars=n=>"★".repeat(n)+"☆".repeat(3-n);
const tierScore={easy:0,normal:15,hard:35};
const storeKey=f=>"valley-campaign-1-"+f;
const ledger={};
function routeBook(f){
 if(ledger[f])return ledger[f];
 let raw=[];
 try{raw=JSON.parse(localStorage.getItem(storeKey(f)))||[]}catch{}
 return ledger[f]=paths[f].map((_,i)=>{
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
 const bank=f==="qin"?"南桥":"北桥";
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
 $("chapters").innerHTML=book.map((e,i)=>`<button data-stage="${i}" aria-pressed="${i===preview}" ${i&&!book[i-1].stars?"disabled":""}>${i+1}　${paths[f][i]}<small>${i&&!book[i-1].stars?"未解锁":stars(e.stars)}</small></button>`).join("");
 const [story,goal,a,b]=plan(f,preview),entry=book[preview];
 $("brief").innerHTML=`<small>${levels[selectedLevel].name} · 第 ${preview+1} 关</small><h3>${paths[f][preview]}</h3><p>${story}</p><strong>★ ${goal}</strong><div>☆ ${a}<br>☆ ${b}</div><small>${entry.stars?"最高通关难度 "+levels[entry.tier].name+" · 最快 "+clockText(entry.best):"首胜 60 战功 · 额外每星 20 战功"}</small>`;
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
 return [(game.faction==="qin"?"南桥":"北桥")+"供给 "+Math.min(20,Math.floor(m.held))+"/20秒",
   (m.depot?"经济设施已建":"增建经济设施")+" · 交付 "+Math.min(420,row("worker").cargo)+"/420",
   "守营 "+Math.max(0,Math.ceil(210-game.time))+"秒 · "+m.waves+"/3 波",
   "破防 "+breached()+"/3","摧毁敌方王宫"][m.id];
}
function missionTick(dt){
 const m=game.mission;if(!m||gameOver)return;
 let clear=false;
 if(m.id===0){
   const p=game.bridges[game.faction==="qin"?1:0];
   if(p.owner==="player"&&!p.claim&&!p.contested)m.held+=dt;
   clear=m.held>=20;
 }else if(m.id===1){
   m.depot=game.buildings.some(b=>b.id>m.initial&&b.side==="player"&&b.built&&b.hp>0&&["vault","goldvault","grainvault"].includes(b.k));
   clear=m.depot&&row("worker").cargo>=420;
 }else if(m.id===2){
   if(m.home.hp<=0){m.reason="初始军营失守";endGame(false);return}
   if(game.time>=[25,80,138][m.waves]){
     const i=m.waves++,post=game.bridges[(i+(game.faction==="qin"?1:0))%2];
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
 if(clear){m.reason=paths[game.faction][m.id]+" · 目标达成";endGame(true)}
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
 return `<div class="reward">${paths[f][m.id]}　${stars(n)}　最佳 ${stars(e.stars)}</div><div class="advice">${extra.map((pass,i)=>(win&&pass?"★ ":"☆ ")+goals[i+2]).join("　")}<br>${win?(m.id<4?"下一关 · "+paths[f][m.id+1]:"全线通关 · 可重战补星或换阵营"):"重试目标 · "+goals[1]}</div>`;
}

function newRecord(){
  return {fieldGold:0,fieldFood:0,captures:0,saved:0,byType:{},taken:0,bridgeTime:0,both:0,firstContact:null,firstBreach:null,defenseKills:0,repairs:0};
}
function row(k){
  return game.record.byType[k]??={k,count:0,lost:0,damage:0,siege:0,kills:0,healed:0,explored:0,cargo:0,blocked:0,assists:0};
}
function initGame(faction) {
  gameOver = false; paused = false; buildMode = null;
  pointers.clear();drag.active=false;lastTap=null;
  nav=battlefieldNav(WORLD_W,WORLD_H,terrain);
  activeTab="build"; groups={}; mode=""; append=false; lastGroup=null;
  $("btnPause").textContent="暂停";
  $("result").style.display = "none";
  // 战役沿用固定对手，遭遇战由玩家选择。
  const enemy = chapter<0 ? foeFor(faction) : usualFoe(faction);
  game = {
    faction, enemy, level:selectedLevel,rules:levels[selectedLevel],record:newRecord(),seq: 0, time: 0, aiThink: 0,
    player: FACTIONS[faction].gold, playerFood: FACTIONS[faction].food,
    enemyGold: FACTIONS[enemy].gold, enemyFood: FACTIONS[enemy].food,
    buildings: [], units: [],fallen:[],ruins:[], projectiles: [], effects: [],
    atkLv: 0, defLv: 0, enemyAtkLv: 0, enemyDefLv: 0,
    defense:{player:{until:0,ready:0},enemy:{until:0,ready:0}},
    fields:frontier(),bridges:terrain.bridges.map((y,i)=>({x:terrain.river(y),y,name:i?"南桥":"北桥",owner:null,claim:null,progress:0,contested:false})),
    selection: [], kills: 0, losses: 0, demolished:0, lostBuildings:0
  };
  PLAYER_BASE.forEach(([k,gx,gy]) => game.buildings.push(makeBuilding(k,gx,gy,"player",true)));
  ENEMY_BASE.forEach(([k,gx,gy]) => game.buildings.push(makeBuilding(k,gx,gy,"enemy",true)));
  for(const b of game.buildings)b.frontline=["gate","tower","ballista"].includes(b.k);
  RESOURCE_NODES.forEach(n => game.buildings.push({
    id: ++game.seq, k: n.kind === "gold" ? "goldmine" : "granary", gx: n.gx, gy: n.gy,
    side: "neutral", node: n.kind, x: tileCX(n.gx), y: tileBY(n.gy), hp: 99999, maxHp: 99999, built: true, progress: 1
  }));
  for (let i = 0; i < 5; i++) {
    const w = makeUnit("worker", "player", tileCX(4) + (i-2)*24, tileBY(12) + (i%2)*18);
    game.units.push(w);row("worker").count++;
    const e = makeUnit("worker", "enemy", tileCX(21) + (i-2)*24, tileBY(7) + (i%2)*18);
    game.units.push(e);
  }
  assignIdleWorkers("player"); assignIdleWorkers("enemy");setupStory();
  if(typeof BattleArt!=="undefined"){game.vision=newVision();game.vision.refresh()}
  refreshUI();
}

// ==================== 查询 ====================
const sideBuildings = side => game.buildings.filter(b => b.side === side);
const sideUnits = side => game.units.filter(u => u.side === side);
function popUsed(side) { return sideUnits(side).reduce((s,u) => s + UT[u.k].pop, 0); }
function popCap(side) {
  return sideBuildings(side).filter(b => b.built).reduce((s,b) => s + (BT[b.k].pop || (b.k === "hq" ? 10 : 0)), 0);
}
function hqOf(side) { return sideBuildings(side).find(b => b.k === "hq"); }
function atTile(gx, gy) {
  return game.buildings.find(b => b.gx === gx && b.gy === gy);
}
function canPlace(k,gx,gy,side="player"){
 if(k&&(!spec(k,side)?.cat||spec(k,side).waterside&&riverGap(tileCX(gx),tileBY(gy))>365))return false;
  if (gx < 0 || gy < 0 || gx >= COLS || gy >= ROWS) return false;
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
function assignIdleWorkers(side) {
  const workers = sideUnits(side).filter(u => u.k === "worker" && (u.task === "idle"));
  const nodes = game.buildings.filter(b => b.node);
  workers.forEach((u, i) => {
    const kind = (i % 5 < 3) ? "gold" : "food";
    const pool = nodes.filter(n => n.node === kind);
    if (!pool.length) return;
    pool.sort((a,b) => Math.hypot(a.x-u.x,a.y-u.y) - Math.hypot(b.x-u.x,b.y-u.y));
    u.task = "gather"; u.target = pool[0]; u.tx = pool[0].x; u.ty = pool[0].y + 22;
  });
}
let nav,groups,mode="",append=false,lastGroup;
function execute(u,order){
  u.guardPost=null;u.escape=null;u.pursuit=null;u.tactic=null;u.nextAssist=0;
  u.route=null;u.lane=order.lane;u.marchSpeed=order.speed;
  u.contact=null;
  u.task=order.task; u.target=order.target||null;
  u.tx=order.x;u.ty=order.y;
  if(order.task==="patrol")u.origin={x:u.x,y:u.y};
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
  if(!next&&u.returnNode?.hp>0){
    execute(u,{task:"gather",target:u.returnNode});u.returnNode=null;return;
  }
  execute(u,next||{task:"idle"});
}
function signal(x,y,color="#f0d393"){
  game.effects.push({kind:"ring",x,y,r:6,max:34,t:0,dur:.45,color});
  beep(520,.05,.025);
}
function cmdMove(units,x,y,task="move",add=false){
  if(!units.length)return;
  nav.sync(game.buildings);
  const bridge=terrain.type(x,y)==="bridge",n=units.length;
  const cx=units.reduce((a,u)=>a+u.x,0)/n,cy=units.reduce((a,u)=>a+u.y,0)/n;
  const angle=bridge?(x<cx?Math.PI:0):Math.atan2(y-cy,x-cx);
  const fx=Math.cos(angle),fy=Math.sin(angle);
  const across=u=>u.y*fx-u.x*fy;
  const rank=u=>UT[u.k].support?4:UT[u.k].ranged?3:mounted(u.k)?2:["guard","infantry"].includes(u.k)?0:1;
  const width=bridge?Math.min(4,n):Math.min(n,Math.ceil(Math.sqrt(n*1.5)));
  const rows=Math.ceil(n/width),pace=Math.min(...units.map(u=>UT[u.k].speed));
  const list=[...units].sort((a,b)=>rank(a)-rank(b)||(b.x-a.x)*fx+(b.y-a.y)*fy);
  if(bridge)y=terrain.bridges.find(v=>Math.abs(v-y)<64);
  const occupied=new Set();
  const bank=Math.sign(x-terrain.river(y));
  const open=(a,b)=>nav.free(units[0].side,a,b)&&
    (bridge||terrain.type(x,y)==="water"||Math.sign(a-terrain.river(b))===bank)&&
    !occupied.has(Math.floor(a/20)+256*Math.floor(b/20));
  for(let row=0;row<rows;row++){
    const line=list.slice(row*width,(row+1)*width).sort((a,b)=>across(a)-across(b));
    line.forEach((u,i)=>{
      const depth=((rows-1)/2-row)*26,offset=(i-(line.length-1)/2)*26;
      const a=clamp(x+fx*depth-fy*offset,8,WORLD_W-8),b=clamp(y+fy*depth+fx*offset,8,WORLD_H-8);
      let tx=a,ty=b;
      // 避开墙体、山石和已分配的落点。
      if(!open(a,b)){
        search:for(let rad=20;rad<=360;rad+=20)for(let k=0;k<rad/3;k++){
          const t=k*6*Math.PI/rad,px=a+rad*Math.cos(t),py=b+rad*Math.sin(t);
          if(open(px,py)){tx=px;ty=py;break search}
        }
      }
      occupied.add(Math.floor(tx/20)+256*Math.floor(ty/20));
      issue(u,{task,x:tx,y:ty,lane:(row*width+i)%4,speed:n>1?pace:undefined},add);
    });
  }
  if(units[0]?.side==="player"){
    if(task==="advance")game.guided=true;
    const advice={water:"河水不可通行 · 请点对岸自动寻桥",rock:"山脊不可通行 · 部队将靠近山脚",forest:"林中行军减速约 29% · 视野缩小 25%",bridge:"桥面可通行 · 无法建造"};
    const tip=advice[terrain.type(x,y)];if(tip)toast(tip);
  }
  if(units[0]?.side==="player")signal(x,y,task==="advance"?"#ff8060":"#f0d393");
}
function cmdAttack(units,target,add=false){
  units.forEach((u,i)=>issue(u,{task:"attack",target,lane:i%4},add));
  if(units[0]?.side==="player")signal(target.x,target.y,"#ef624a");
}
function cmdGather(workers,target,add=false){
  workers.forEach(u=>issue(u,{task:"gather",target},add));
  signal(target.x,target.y);
}
function dispatchWorkers(b,workers,add){
  if(!workers.length)return toast("请先在王宫训练农夫");
  for(const w of workers)issue(w,{task:b.built?"repair":"build",target:b},add);
  signal(b.x,b.y,"#9fe798");
  toast(workers.length+" 名农夫"+(b.built?"前往维修 · 每 10 生命消耗 1 金":"前往施工"));
}
function queueBuild(k, gx, gy, side) {
  const def=spec(k,side);
  if(!def?.cat)return false;
  if(def.waterside&&riverGap(tileCX(gx),tileBY(gy))>365){if(side==="player")toast("请选择临河的开阔草地");return false}
  if (!canAfford(side, def.cost)) { if (side === "player") toast("资源不足"); return false; }
  if (!canPlace(k, gx, gy,side)||side==="player"&&game.vision&&!game.vision.visible({x:tileCX(gx),y:tileBY(gy)})) { if (side === "player") toast(terrain.buildable(tileCX(gx),tileBY(gy))?"此处无法建造":"请在开阔草地上建造"); return false; }
  pay(side, def.cost);
  const b = makeBuilding(k, gx, gy, side, false);
  game.ruins=game.ruins.filter(v=>v.x!==b.x||v.y!==b.y);
  game.buildings.push(b);
  // 指派最近空闲/任意农夫施工
  const ws = sideUnits(side).filter(u => u.k === "worker"&&u.hp>0);
  if (ws.length) {
    ws.sort((a,c) => Math.hypot(a.x-b.x,a.y-b.y) - Math.hypot(c.x-b.x,c.y-b.y));
    const w = ws.find(u => u.task === "idle" || u.task === "move") || ws.find(u=>u.task==="gather") || ws[0];
    issue(w,{task:"build",target:b},["build","repair"].includes(w.task));
  }
  if (side === "player") { beep(440, 0.08, 0.04); toast("开始建造 " + def.name); }
  return true;
}
const drill=b=>{
  const f=factionOf(b.side);
  if(f==="qi")return b.k!=="hq"&&facility(b.side,"logistics")?1.15:1;
  return f==="zhao"&&b.k==="stable"&&facility(b.side,"vault")?1.2:1;
};
const reinforcement=b=>drill(b)*(game.defense[b.side].until>game.time&&["infantry","archer","pike","swordsman","crossbow","guard"].includes(b.queue[0])?1.5:1);
const trainSeconds=k=>k==="scout"?3.5:k==="worker"?5:k==="siege"?13:3.9+UT[k].pop*1.3;
function queueUnit(k, b) {
  const def = UT[k], side = b.side, pUsed = reserved(side);
  if(!def||!b.built||b.hp<=0||!recruits(b).includes(k))return false;
  if (pUsed + def.pop > popCap(side)) { if (side === "player") toast("人口不足，请先建造民居"); return false; }
  if (!canAfford(side, def.cost)) { if (side === "player") toast("资源不足"); return false; }

  pay(side, def.cost);
  b.queue.push(k);
  if (side === "player"&&!b.repeatUnit) beep(560, 0.06, 0.03);
  return true;
}
const techCost={atk:{gold:300,food:80},def:{gold:260}};
function doUpgrade(b,kind){
 if(!b?.built||b.hp<=0||b.k!=="academy"||!techCost[kind])return false;
 const side=b.side,key=side==="player"?kind+"Lv":kind==="atk"?"enemyAtkLv":"enemyDefLv";
 if(game[key]||!canAfford(side,techCost[kind]))return false;
 pay(side,techCost[kind]);game[key]=1;
 if(side==="player")toast(research(side)[kind==="atk"?0:1]+" · 研修完成");return true;
}

// ==================== 更新逻辑 ====================
// 城防随开局防线损毁而变化，后建塔楼不能无限叠加。
function protection(side){
  let n=0;
  for(const b of game.buildings)if(b.side===side&&b.frontline&&b.built&&b.hp>0)n++;
  return n*.14;
}
function damage(target, amount, attackerSide,source) {
  if(BT[target.k]&&source?.k==="siege"&&factionOf(attackerSide)==="qin"&&facility(attackerSide,"workshop"))amount*=1.2;
  if(target.line)amount*=.9;
  if(ambusher(target)&&factionOf(target.side)==="chu"&&terrain.type(target.x,target.y)==="forest")amount*=.8;
  if(foot(target)&&factionOf(target.side)==="qin"&&(target.side==="player"?game.defLv:game.enemyDefLv))amount*=.85;
  if(UT[target.k]&&source&&UT[source.k]?.ranged&&!UT[source.k].siege&&factionOf(target.side)==="qi"&&(target.side==="player"?game.defLv:game.enemyDefLv))amount*=.85;
  if(mounted(target.k)&&factionOf(target.side)==="zhao"&&(target.side==="player"?game.defLv:game.enemyDefLv))amount*=.88;
  if(target.exposed&&attackerSide!==target.side)amount*=1.1;
  if(target.k==="hq")amount*=1-protection(target.side)*(source?.k==="siege" ? .45:1);
  if (gameOver||target.hp<=0)return;
  game.record.firstContact??=game.time;
  if(UT[target.k]&&source&&UT[source.k]&&source.side!==target.side){
    target.attackedBy=source;target.attackedAt=game.time;
  }
  if(target.protectedBy?.hp>0&&target.side==="player")row("banner").blocked+=Math.min(target.hp,amount)-Math.min(target.hp,amount*.82);
  if(target.protectedBy?.hp>0){earn(target.protectedBy,amount*.18);amount*=.82;}
  if(target.side==="player"&&attackerSide==="enemy"&&(!game.alarm||game.time>=game.alarm.until||BT[target.k]&&!game.alarm.base)){
    game.alarm={x:target.x,y:target.y,base:!!BT[target.k],until:game.time+7};
    cue("alarm");
  }
  if(game.effects.length<200&&seen(target)){
    const shield=target.k==="infantry"||target.k==="guard";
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
  target.hp -= amount;
  if(UT[target.k])target.hitUntil=game.time+.32;
  if (target.hp <= 0) {
    if(target.side==="enemy"&&target.frontline)game.record.firstBreach??=game.time;
    if(game.effects.length<200)game.effects.push({kind:"death",x:target.x,y:target.y,t:0,dur:.55,side:target.side});
    if(UT[target.k]){
      if(attackerSide!==target.side&&factionOf(attackerSide)==="qi"&&facility(attackerSide,"guild"))addRes(attackerSide,6,0);
      if(target.side==="player")row(target.k).lost++;
      else if(own){
        row(source.k).kills++;
        if(source.drum?.hp>0)row("drummer").assists++;
      }else if(attackerSide==="player")game.record.defenseKills++;
    }
    if(BT[target.k]&&seen(target)){
      cue("collapse",target);
      game.ruins.push({k:target.k,x:target.x,y:target.y,side:target.side,progress:target.progress,start:game.time,id:target.id});
      game.vision?.forget(target.id);
      if(target.k==="hq"){focusOn(target);limitCamera()}
    }
    if(UT[target.k]&&target.k!=="siege"){target.deadAt=game.time;game.fallen.push(target)}
    if(source&&source.side!==target.side){earn(source,UT[target.k]?50:75);earn(source.drum,25)}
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
const usualFoe=f=>f==="qin"?"chu":"qin";
let selectedFoe=new URLSearchParams(location.search).get("enemy");
const foeFor=f=>Object.hasOwn(FACTIONS,selectedFoe)&&selectedFoe!==f?selectedFoe:usualFoe(f);
function foeView(){
  const foe=foeFor(selectedFaction);
  $("foes").innerHTML="<span>对手</span>"+Object.entries(FACTIONS).filter(([f])=>f!==selectedFaction)
    .map(([f,v])=>`<button data-foe="${f}" aria-pressed="${f===foe}">${v.name}</button>`).join("");
}
$("foes").addEventListener("click",e=>{
  const key=e.target.closest("[data-foe]")?.dataset.foe;
  if(key){selectedFoe=key;foeView()}
});
function levelView(){
  foeView();
  const history=career(selectedFaction,selectedLevel);
  $("levelHint").textContent=levels[selectedLevel].note+(history.played?" · "+history.wins+"胜/"+history.played+"局":"");
  document.querySelectorAll("[data-level]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.level===selectedLevel)));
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
    ["百战扬名","百战难度获胜",+(win&&game.level==="hard"),1],
    ["踏勘山河","斥候探明新区域（格）",r.byType.scout?.explored||0,2200],
    ["寸土必争","成功占领或夺回桥梁",r.taken,2],
    ["坚城劲弩","城防设施击败敌方单位",r.defenseKills,12]
  ];
  const past=career(game.faction,game.level),elapsed=Math.floor(game.time);
  const fastest=win&&(!past.best||elapsed<past.best);
  const collected=awards.reduce((bits,a,i)=>a[2]>=a[3]?bits|(1<<i):bits,0);
  const next={played:past.played+1,wins:past.wins+Number(win),best:fastest?elapsed:past.best,medals:past.medals|collected};
  let stored=true;
  try{localStorage.setItem(reportKey(game.faction,game.level),JSON.stringify(next))}catch{stored=false}
  const earned=awards.filter((a,i)=>collected&(1<<i));
  const first=awards.filter((a,i)=>(collected&~past.medals)&(1<<i));
  $("match").textContent=FACTIONS[game.faction].name+" · "+game.rules.name+" · "+clockText(elapsed);
  $("career").innerHTML=stored?`本阵营本难度 · ${next.wins}胜 / ${next.played}局<br>${next.best?(fastest&&past.best?"刷新纪录 ":"最快胜利 ")+clockText(next.best):"尚未取得首胜"}`:"本局战绩未能保存";
  const missionSummary=game.mission?settleStory(win):"";
  const detail=u=>[u.cargo&&"交付 "+u.cargo+" 资源",u.k==="worker"&&r.repairs&&"维修 "+Math.round(r.repairs),
    u.healed&&"治疗 "+Math.round(u.healed),u.explored&&"探明 "+u.explored+" 格",u.blocked&&"减伤 "+Math.round(u.blocked),u.assists&&"助攻 "+u.assists].filter(Boolean).join(" · ");
  const challenge=!win?(game.lostBuildings>=3?"先留守军护住城门，击退进攻再渡河。":!r.taken?"派斥候驻桥 8 秒，争取持续补给。":!r.firstBreach?"用盾剑兵掩护投石车，先拆外围塔楼。":"调集第二梯队，接替攻城部队。"):
    game.level!=="hard"?"试试"+(game.level==="easy"?"标准":"百战")+"难度，防范更早的骑兵偷袭。":r.both<30?"同时控制南北桥，累计供给 30 秒。":"守住全部建筑，再争取更快的胜利。";
  const stat=(k,v)=>`<div><b>${v}</b><small>${k}</small></div>`;
  const overview=`<div class="totals">${stat("击败单位",game.kills)}${stat("损失单位",game.losses)}${stat("摧毁建筑",game.demolished)}${stat("损失建筑",game.lostBuildings)}</div>
    <div class="recap"><strong>${game.mission?.reason||(win?"敌方":"我方")+"王宫陷落"}</strong>　首次交锋 ${clockText(r.firstContact)}<br>
    ${r.firstBreach!=null?"首次破防 "+clockText(r.firstBreach):"未摧毁敌方初始防线"} · 夺桥 ${r.taken} 次<br>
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
$("levels").addEventListener("click",e=>{
  const key=e.target.closest("[data-level]")?.dataset.level;
  if(!key)return;
  selectedLevel=key;levelView();
  try{localStorage.setItem("valley-level",key)}catch{}
});
$("reportTabs").addEventListener("click",e=>{
  const key=e.target.closest("[data-page]")?.dataset.page;if(key)reportTab(key);
});
function endGame(win) {
  if (gameOver) return;
  gameOver = true;
  if(game.mission&&!game.mission.reason)game.mission.reason=(win?"敌方":"我方")+"王宫陷落";
  $("resultTitle").textContent = game.mission?(win?(chapter===4?"全线告捷":"战役告捷"):"此役失利"):win ? "大获全胜" : "国破城亡";
  if(window.document)showReport(win);
  clearTimeout(toastTimer);$("toast").style.display="none";
  game.finalScene=1.65;
  beep(win ? 660 : 180, 0.4, 0.06, win ? "triangle" : "sawtooth");
}
// 每次兵种更新复用分区；搜索边缘多留一帧最大移动距离。
const sectorSize=192,sectorCols=Math.ceil(WORLD_W/sectorSize),sectorRows=Math.ceil(WORLD_H/sectorSize);
const sectors=Array.from({length:sectorCols*sectorRows},()=>[]);
function indexTroops(){
  for(const list of sectors)list.length=0;
  for(const u of game.units){
    const i=Math.floor(u.y/sectorSize)*sectorCols+Math.floor(u.x/sectorSize);
    if(u.hp>0&&sectors[i])sectors[i].push(u);
  }
}
function nearestEnemyUnit(u,range,combatOnly=false){
  let best=null,bd=range*range;
  const pad=range+10;
  const x0=Math.max(0,Math.floor((u.x-pad)/sectorSize)),x1=Math.min(sectorCols-1,Math.floor((u.x+pad)/sectorSize));
  const y0=Math.max(0,Math.floor((u.y-pad)/sectorSize)),y1=Math.min(sectorRows-1,Math.floor((u.y+pad)/sectorSize));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    for(const e of sectors[y*sectorCols+x]){
      if(e.side===u.side||e.hp<=0||combatOnly&&(e.k==="worker"||UT[e.k].support))continue;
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
  if(!stone)cue("bow",from);
  const ox=from.x,oy=from.y-(BT[from.k]?30:14);
  const span=Math.hypot(to.x-ox,to.y-oy);
  game.projectiles.push({ox,oy,stone,fire:from.k==="fire"||spec(from.k,attackerSide)?.incendiary,pierce:spec(from.k,attackerSide)?.piercing,
    arc:Math.min(stone?125:66,span*(stone ? .4:["crossbow","heavybow","chuVolley","ballista"].includes(from.k) ? .085:.23)),
    x: from.x, y: from.y - (from.k && BT[from.k] ? 30 : 14),
    tx: to.x, ty: to.y - (to.k && BT[to.k] ? 18 : 10),
    speed: opts.speed || 340, dmg, attackerSide, source:UT[from.k]?from:null,release:game.time,
    splash: opts.splash || 0, siege: !!opts.siege, slow: opts.slow || 0,
    color: opts.color || "#f0d393", target: to });
}
function applyHit(p) {
  const t = p.target;
  if(game.vision?.visible(p)&&quality!=="low"&&terrain.type(p.x,p.y)!=="water"){
    const marks=game.marks??=[];
    if(marks.length>=65)marks.shift();
    marks.push({x:p.x,y:p.y,start:game.time,stone:p.stone,fire:p.fire,angle:Math.atan2(p.oy-p.y,p.ox-p.x)});
  }
  if(p.stone)cue("stone",p);
  if(p.stone&&seen(p)&&game.effects.length<230){
    game.effects.push({kind:"crash",x:p.tx,y:p.ty,t:0,dur:.72});
    game.effects.push({kind:"boom",x:p.tx,y:p.ty-8,r:8,max:29,t:0,dur:.24});
  }
  const mainDmg = (p.siege && t.k && BT[t.k]) ? p.dmg * 2.3 : p.dmg;
  if (t && t.hp > 0 && Math.hypot(t.x - p.x, t.y - p.y) < 90){
    const block=shield(t)&&!p.stone&&!p.pierce&&!p.splash&&!["crossbow","heavybow","chuVolley"].includes(p.source?.k);
    if(block){t.shieldUntil=game.time+.4;t.blockDir=p.ox<t.x?-1:1}
    if(block){t.shieldUntil=game.time+.45;t.blockDir=p.ox<t.x?-1:1;game.effects.push({kind:"impact",x:t.x,y:t.y-18,t:0,dur:.22,shield:true,angle:p.ox<t.x?Math.PI:0})}
    damage(t,mainDmg*(block?(t.line ? .5 : .65):1),p.attackerSide,p.source);ignite(t,p);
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

// 赵国的骑兵特长、换马和辎车。
function pace(u){
  const horse=mounted(u.k);
  return (horse?bonusOf(u.side,"horseSpeed")*(u.remount?1.1:1):1)*(u.k!=="worker"&&game.haste?.[u.side]?1.06:1);
}
function moveUnit(u,x,y,dt){
  const oldX=u.x,oldY=u.y;
  const marching=x===u.tx&&y===u.ty&&u.marchSpeed&&terrain.type(u.x,u.y)!=="bridge";
  const speed=marching?Math.min(UT[u.k].speed,u.marchSpeed*1.08):UT[u.k].speed;
  const done=nav.move(u,x,y,speed*(factionOf(u.side)==="chu"&&u.k!=="worker"&&(u.side==="player"?game.defLv:game.enemyDefLv)?1.12:1)*pace(u)*(u.slowT>0 ? .45 : 1)*dt);
  if(shockHorse(u)&&(u.x!==oldX||u.y!==oldY)){
    const dx=u.x-oldX,dy=u.y-oldY,len=Math.hypot(dx,dy);
    const straight=u.lastRun>game.time-.35&&dx*u.runX+dy*u.runY>len*.75;
    u.run=u.slowT>0?0:(straight?u.run:0)+len;
    u.runX=dx/len;u.runY=dy/len;u.lastRun=game.time;
  }
  if(mounted(u.k)&&(u.x!==oldX||u.y!==oldY)&&game.time>=(u.hoofAt||0)){
    u.hoofAt=game.time+.135;cue("hoof",u);
    if(game.effects.length<125&&seen(u)&&terrain.type(u.x,u.y)!=="bridge")
      game.effects.push({kind:"dust",x:u.x-10*u.vx,y:u.y-8*u.vy,t:0,dur:.48,vx:u.vx,vy:u.vy,phase:u.id+game.time*9});
  }
  if(u.k==="siege"&&(oldX!==u.x||oldY!==u.y)){u.deployAt=game.time+1.6;u.siegeDustAt=0;u.movingSiege=true}
  if(!done)u.walkUntil=game.time+.08;return done;
}
function reach(def,t){return def.range+(BT[t.k]?.block?60:BT[t.k]?34:0)}
// 近战按目标保留环形站位，目标移动时跟随，死亡或换令后释放。
function engage(u,t,dt,mult){
  const def=UT[u.k],range=reach(def,t),d=dist(u,t);
  if(def.ranged||u.task==="hold"||d>range+110){
    if(d<=range){
      fight(u,t,mult);
      // 骑射保持射距，警戒和手动指定目标时不自行后撤。
      if((u.k==="border"||u.k==="rider"&&factionOf(u.side)==="chu")&&["advance","patrol"].includes(u.task)&&
          foot(t)&&d>1&&d<125&&u.cd>.45&&terrain.type(u.x,u.y)==="grass"){
        const x=u.x+(u.x-t.x)*36/d,y=u.y+(u.y-t.y)*36/d;
        if(nav.free(u.side,x,y)&&terrain.type(x,y)==="grass"){if(u.k==="border")u.feintUntil=game.time+.1;moveUnit(u,x,y,dt)}
      }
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
      const dest=u.task==="gather"&&u.carry>=10?hqOf(u.side):u.target;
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
  const combat=u=>u.k!=="worker"&&!UT[u.k].support&&!UT[u.k].siege;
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
          const d=dist(u,foe)+(rear(u)&&vulnerable?75:0)-(u.k==="pike"&&mounted(foe.k)?90:0);
          if(d<cost){best=u;cost=d}
        }
        if(!best)break;
        assign(best,ally.k==="worker"?"救援":vulnerable?"护卫":"策应",foe,4.5);
        counts.set(foe,n+1);
      }
    }
    for(const u of available){
      if(u.tactic||!["cavalry","lancer"].includes(u.k)||u.hp<u.maxHp*.5)continue;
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
        for(const e of enemies)if(e.k==="pike"||e.k==="ge")gap=Math.min(gap,dist(e,p),dist(e,target));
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
  nav.sync(game.buildings);
  nav.separate(game.units);indexTroops();contacts.clear();
  formations();coordinate();
  game.ruins=game.ruins.filter(b=>game.time-b.start<32);
  game.fallen=game.fallen.filter(u=>game.time-u.deadAt<1.2);
  const aura={banner:"protectedBy",drummer:"drum",porter:"supply",remount:"remount"};
  const buffs=game.units.filter(u=>u.hp>0&&aura[u.k]);
  const torches=game.units.filter(u=>u.hp>0&&u.k==="beaconer");
  const alarms=game.buildings.filter(b=>b.k==="beacon"&&b.built&&b.hp>0&&factionOf(b.side)==="qi");
  for(const u of game.units){
    u.working=null;u.protectedBy=u.drum=u.supply=u.remount=null;
    u.exposed=torches.some(b=>b.side!==u.side&&dist(b,u)<230);
    u.rallied=alarms.some(b=>b.side===u.side&&dist(b,u)<200);
    for(const b of buffs)if(b.side===u.side&&dist(u,b)<UT[b.k].range)u[aura[b.k]]=b;
  }
  const merit={},smithy={};
  for(const side of ["player","enemy"])merit[side]=factionOf(side)==="qin"&&facility(side,"guild")?1+.03*Math.min(5,Math.floor((side==="player"?game.kills:game.losses)/5)):1;
  game.haste={};
  for(const side of ["player","enemy"]){
    const f=factionOf(side);
    // 齐国铸兵坊惠及步战，赵国铁坊惠及骑兵。
    smithy[side]=["qi","zhao"].includes(f)&&facility(side,"workshop")&&(f==="qi"?foot:u=>mounted(u.k));
    game.haste[side]=f==="zhao"&&facility(side,"logistics");
  }
  for (const u of game.units) {
    if (u.hp <= 0) continue;
    u.cd = Math.max(0, u.cd - dt*(u.supply&&UT[u.k].ranged?1.15:1));
    u.slowT = Math.max(0, u.slowT - dt);
    const def = UT[u.k];
    fireTick(u);if(u.hp<=0)continue
    if(u.remount&&mounted(u.k))u.hp=Math.min(u.maxHp,u.hp+2*dt);
    const nation=factionOf(u.side),qin=nation==="qin";
    const trained=(u.side==="player"?game.atkLv:game.enemyAtkLv)&&trainedBy[nation].includes(u.k);
    const myAtkMult=merit[u.side]*(trained?1.2:1)*(u.k==="marine"&&riverGap(u.x,u.y)<365?1.3:1)*(smithy[u.side]&&smithy[u.side](u)?1.08:1);
    let dmgMult=myAtkMult*(u.drum?1.15:1)*(u.rallied?1.1:1)*[1,1,1.15,1.35][u.tier];
    if(nation==="chu"&&ambusher(u)&&terrain.type(u.x,u.y)==="forest")dmgMult*=1.25;
    if(["archer","rider","fire"].includes(u.k))dmgMult*=bonusOf(u.side,"archerDmg");
    // 陷阱触发
    if (u.k !== "worker") {
      for (const b of game.buildings) {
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
      const node = u.target;
      if (!node || node.hp <= 0) { assignIdleWorkers(u.side); u.task = "idle"; continue; }
      const store = sideBuildings(u.side).filter(b => b.built && ["hq","goldvault","grainvault","vault"].includes(b.k))
        .sort((a,b) => Math.hypot(a.x-u.x,a.y-u.y) - Math.hypot(b.x-u.x,b.y-u.y))[0];
      if (u.carry >= 10) {
        if (store && dist(u,store)<62) {
          if(u.side==="player")row("worker").cargo+=u.carry;
          addRes(u.side, u.carryKind === "gold" ? u.carry : 0, u.carryKind === "food" ? u.carry : 0);
          earn(u,5);u.carry = 0;
        } else if(store) moveUnit(u,store.x,store.y+40,dt);
      } else {
        if (dist(u,node)<62) {
          u.working=node.node==="gold"?"mine":"reap";u.gatherT += dt*bonusOf(u.side,"gather")*(qin&&nearbySite(u,"vault",320)?1.4:1);
          if (u.gatherT >= 1.0) { u.gatherT = 0; u.carry = 10; u.carryKind = node.node; }
        } else moveUnit(u, node.x, node.y + 40, dt);
      }
      continue;
    }
    if(u.task==="repair"){
      const b=u.target;
      if(!b||b.hp<=0||b.hp>=b.maxHp||b.side!==u.side){finish(u);continue}
      if(dist(u,b)>91){moveUnit(u,b.x,b.y,dt);continue}
      u.face=b.x<u.x?-1:1;
      const amount=Math.min(24*dt*(qin&&nearbySite(b,"logistics",320)?1.35:1),b.maxHp-b.hp,getGold(u.side)*10);
      if(amount<=0){if(!u.waitGold&&u.side==="player")toast("维修等待金币");u.waitGold=true;continue}
      u.waitGold=false;u.working="repair";cue("hammer",u);b.repaired=game.time;
      if(u.side==="player")game.record.repairs+=amount;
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
        const delta=Math.min(1-b.progress,def.build*(qin&&nearbySite(b,"logistics",320)?1.35:1)*(nation==="chu"&&b.k==="wall"?1.3:1)*bonusOf(u.side,"buildSpeed")*dt/Math.max(180,b.maxHp/4));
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
      if(u.task==="attack"){
        const dest=u.target;
        if(dest?.hp>0){
          support(u);
          if(dist(u,dest)>115)moveUnit(u,dest.x,dest.y,dt);
          continue;
        }
        finish(u);continue;
      }
      if(u.task!=="move")support(u);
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
      }else finish(u);
    }
  }
  game.units = game.units.filter(u => u.hp > 0);
  game.buildings = game.buildings.filter(b => !b.dead && b.hp > 0 || b.node);
}

// 野外目标独立于农夫采集点。问号只给出位置，双方分别记录最后一次目击。
const fieldKinds={
 mine:["金脉","goldmine","每秒 +2 金"],
 food:["粮仓","grainvault","每秒 +2 粮"],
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
 if(!supplied(p))return 0;
 if(p.kind!=="watch")return 132;
 const bridge=game.bridges[p.y<WORLD_H/2?0:1];
 return supplied(bridge)&&bridge.owner===p.owner?640:465;
}
function fieldTick(dt){
 const r=game.record;
 for(const p of game.fields){
  if(p.done&&p.spent)continue;
  let left=false,right=false;
  if(!p.done)for(const u of game.units){
   if(u.hp<=0||u.k==="worker"||UT[u.k].support||Math.abs(u.x-p.x)>98||dist(u,p)>98)continue;
   if(u.side==="player")left=true;else right=true;
  }
  const eye=left||game.vision?.visible(p)||p.owner==="player";
  if(eye){
   if(!p.found&&!p.done&&game.time>2)toast("发现"+p.name+" · 驻留 "+p.duration+" 秒 · "+p.bonus);
   p.found=true;p.lastOwner=p.owner;p.spent=!!p.done;
  }
  if(right){p.scanned=true;p.report=p.owner;p.empty=!!p.done}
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
    if(mine){r.captures++;toast(p.name+" · "+p.bonus)}
    else if(lost)toast((p.y<WORLD_H/2?"北线":"南线")+p.name+"失守 · 可反夺");
   }
  }else if(!p.contested){p.claim=null;p.progress=0;p.full=false}
  if(supplied(p)){
   const gold=p.kind==="mine"?2*dt:0,food=p.kind==="food"?2*dt:0;
   addRes(p.owner,gold,food);
   if(p.owner==="player"){r.fieldGold+=gold;r.fieldFood+=food}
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
  const im=imgs[p.art],h=70*s,w=h*im.width/im.height;
  if(im.width)ctx.drawImage(im,-w/2-40*s,-h-9*s,w,h);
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
  if(game.bridges.every(p=>p.owner==="player"&&!p.contested&&!p.claim))game.record.both+=dt;
  for(const p of game.bridges){
    let left=false,right=false;
    for(const u of game.units){
      if(u.hp<=0||u.k==="worker"||UT[u.k].support||dist(u,p)>158)continue;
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
        if(claim==="player")game.record.taken++;
        p.owner=claim;p.claim=null;p.progress=0;
        toast(p.name+(claim==="player"?"已占领 · 每秒 +1.5金 +1粮":"补给被敌军夺取"),p);
      }
    }else if(!p.contested){
      p.progress=Math.max(0,p.progress-dt*2);
      if(!p.progress)p.claim=null;
    }
    if(p.owner&&!p.contested&&!p.claim){
      if(p.owner==="player")game.record.bridgeTime+=dt;
      addRes(p.owner,1.5*dt,dt);
    }
  }
}
function updateBuildings(dt) {
  fieldTick(dt);bridgeSupply(dt);

  for (const b of game.buildings) {
    if (b.side === "neutral"||b.hp<=0) continue;
    fireTick(b);if(b.hp<=0)continue;
    const def=spec(b.k,b.side);
    if(b.built&&(b.k==="logistics"||b.k==="beacon")&&game.time>=(b.pulse||0)){
      b.pulse=game.time+1;
      if(b.k==="logistics"&&factionOf(b.side)==="chu"){
        for(const u of game.units)if(u.side===b.side&&u.hp>0&&u.k!=="siege"&&dist(b,u)<=210)u.hp=Math.min(u.maxHp,u.hp+4);
      }
      const watch=b.k==="beacon"&&watchtower[factionOf(b.side)];
      if(watch&&b.side==="player"&&game.units.some(u=>u.side==="enemy"&&u.hp>0&&dist(b,u)<watch[0]&&seen(u))&&game.time>=(b.warn||0)){
        b.warn=game.time+15;toast(watch[1]+"示警 · 敌军靠近");game.alarm={x:b.x,y:b.y,until:game.time+6,field:watch[1]}
      }
    }
    if(b.built&&b.k==="guild"&&factionOf(b.side)==="zhao")addRes(b.side,1.5*dt*game.bridges.filter(p=>p.owner===b.side&&!p.contested&&!p.claim).length,0);
    // 被动收入
    if (b.built && def.income) {
      addRes(b.side, (def.income.gold || 0) * dt, (def.income.food || 0) * dt);
    }
    // 训练队列
    // 手动队列优先，空闲时只支付下一名的费用。
    if(b.built&&b.hp>0&&b.repeatUnit&&!b.queue.length&&game.time>=b.retryAt){
      const d=UT[b.repeatUnit];
      b.retryAt=game.time+.4;
      if(canAfford(b.side,d.cost)&&reserved(b.side)+d.pop<=popCap(b.side))
        queueUnit(b.repeatUnit,b);
    }
    if (b.built && b.queue.length) {
      b.queueTime += dt*reinforcement(b);
      const need = trainSeconds(b.queue[0]);
      if (b.queueTime >= need) {
        b.queueTime = 0;
        const k = b.queue.shift();
        const p = spawnPos(b);
        const u = makeUnit(k, b.side, p.x, p.y);
        game.units.push(u);
        if(b.side==="player")row(k).count++;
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
          b.cd = def.rate/(factionOf(b.side)==="zhao"&&nearbySite(b,"beacon",220)?1.15:1);
          const mult = bonusOf(b.side, "siegeDmg");
          fireProjectile(b, foe, def.dmg * mult, b.side, {
            splash: def.splash, siege: def.siege, slow: def.slow,
            speed: def.siege ? 210 : 420,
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
  return side==="player"?seen(o):!!game.command?.visible.has(o.id)&&!hiddenCamp(o);
}
function observeBattle(){
  const a=game.command??={visible:new Set(),memory:new Map(),nextRaid:game.rules.raid,nextWave:game.rules.wave,
    nextScout:0,production:0,route:0,pressure:[0,0]};
  const eyes=[];
  for(const o of [...sideUnits("enemy"),...sideBuildings("enemy")]){
    if(o.hp<=0||BT[o.k]&&!o.built)continue;
    let radius=BT[o.k]?sightOf(o):
      eyesOf(o.k);
    if(UT[o.k]&&terrain.type(o.x,o.y)==="forest")radius*=.75;
    eyes.push({x:o.x,y:o.y,r2:radius*radius});
  }
  for(const p of game.fields)if(p.owner==='enemy'&&fieldSight(p))eyes.push({x:p.x,y:p.y,r2:fieldSight(p)**2});
  const spotted=o=>eyes.some(v=>(v.x-o.x)**2+(v.y-o.y)**2<=v.r2);
  for(const p of game.fields)if(spotted(p)){p.scanned=true;p.report=p.owner;p.empty=p.done}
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
function aiThink() {
  const S = "enemy";
  const gold = game.enemyGold, food = game.enemyFood;
  const hq = hqOf(S); if (!hq || gameOver) return;
  // 农夫维护
  const workers = sideUnits(S).filter(u => u.k === "worker");
  if (workers.length < 6 && hq.queue.length < 2 && popUsed(S) + 1 <= popCap(S) && gold >= 50) queueUnit("worker", hq);
  if (workers.some(w => w.task === "idle")) assignIdleWorkers(S);
  // 人口房
  const cap = popCap(S);
  if (reserved(S) >= cap - 2 && gold >= 150 && !sideBuildings(S).some(b=>b.k==="house"&&!b.built)) {
    const t = findFreeTile(hq.gx + 1, hq.gy, S);
    if (t) queueBuild("house", t[0], t[1], S);
  }
  // 军营 / 防御 / 投石机
  const bs = sideBuildings(S);
  const availableCamps=bs.filter(b=>camps.includes(b.k)&&b.built&&b.hp>0&&b.queue.length<2).sort((a,b)=>a.queue.length-b.queue.length);
  const academy=bs.find(b=>b.built&&b.k==="academy");
  
  // 施工农夫阵亡后，补派一人接手，避免未完工项目占满两个工位。
  for(const b of bs)if(!b.built&&b.hp>0&&!workers.some(w=>w.target===b||w.orders?.some(o=>o.target===b)||w.escape)){
    const w=workers.find(w=>w.hp>0&&w.task==="gather"&&!w.carry);
    if(w)issue(w,{task:"build",target:b},false);
  }
  let saving=false;
  if(workers.length&&game.time>=(game.expandAt||0)&&bs.filter(b=>!b.built).length<2){
    const plan=[...ENEMY_BASE.map(([k,x,y])=>[k,x,y,0]),["workshop",game.enemy==="chu"?14:20,7,50],["logistics",19,4,78],["vault",game.enemy==="chu"?14:22,3,100],["guild",21,6,120],["beacon",16,6,145],["barricade",16,4,160],["trap",16,7,170]];
    for(const [k,x,y,start] of plan){
      if(k==="hq"||game.time<start||bs.filter(b=>b.k===k).length>=(start?1:ENEMY_BASE.filter(v=>v[0]===k).length))continue;
      const tile=canPlace(k,x,y,S)?[x,y]:findFreeTile(x,y,S,k);
      if(!tile)continue;
      if(queueBuild(k,...tile,S))game.expandAt=game.time+16;
      else saving=true;
      break;
    }
  }

  const a=observeBattle(),now=game.time;
  const army=sideUnits(S).filter(u=>u.k!=="worker"&&u.hp>0);
  const known=[...a.memory.values()],visible=sideUnits("player").filter(u=>a.visible.has(u.id));
  const observed=known.filter(m=>UT[m.k]&&m.k!=="worker");
  const posts=terrain.bridges.map(y=>({x:terrain.river(y)+140,y}));
  a.pressure=posts.map(p=>observed.reduce((n,m)=>n+(dist(p,m)<420?UT[m.k].pop:0),0));
  const weak=a.pressure[0]===a.pressure[1]?a.route%2:a.pressure[0]<a.pressure[1]?0:1;
  const intruder=visible.filter(v=>v.k!=="worker"&&dist(v,hq)<570).sort((v,w)=>dist(v,hq)-dist(w,hq))[0];
  const siegeThreat=visible.filter(v=>v.k==="siege"&&dist(v,hq)<1010)
    .sort((v,w)=>dist(v,hq)-dist(w,hq))[0];
  if(intruder){
    a.lastDefense=now;a.defending=true;
  }else if(a.defending&&now-a.lastDefense>8){
    a.defending=false;a.counterUntil=now+40;a.nextWave=now+(game.level==="easy"?20:game.level==="hard"?2:5);
  }
  const counter=now<a.counterUntil;
  if(!saving&&!intruder&&academy&&now>215&&army.length>=6&&!game.enemyAtkLv){
    saving=!doUpgrade(academy,game.enemyDefLv?"atk":"def");
  }
  if(!intruder&&now>80&&now>=(a.repairAt||0)&&gold>165){
    const site=bs.filter(b=>b.built&&b.hp>0&&b.hp<b.maxHp*.72).sort((b,c)=>b.hp/b.maxHp-c.hp/c.maxHp)[0];
    const w=workers.find(u=>u.task==="gather"&&!u.carry);
    if(site&&w&&!workers.some(u=>u.task==="repair")){
      issue(w,{task:"repair",target:site},false);a.repairAt=now+25;
    }
  }
  // 只根据目击的兵种与工事调整训练，保留斥候、骑兵和攻城名额。
  if(availableCamps.length&&(!saving||intruder||army.length<4)&&(game.level!=="easy"||now>=(a.recruitAt||0))){
    const roster=army.map(u=>u.k).concat(bs.flatMap(b=>b.queue));
    const count=k=>roster.filter(v=>v===k).length;
    const pool=game.enemy==="qin"
      ?["infantry","heavybow","pike","elite","lancer","medic","siege","guard","drummer","crossbow"]
      :game.enemy==="zhao"?["cavalry","rider","pike","border","infantry","beaconer","lancer","archer","remount","medic","crossbow","guard"]
      :game.enemy==="qi"?["jiji","shore","pike","crossbow","porter","cavalry","infantry","medic","jiji","guard","drummer","shore"]:["phoenix","rider","fire","pike","banner","medic","chuVolley","marine","cavalry","archer"];
    const picks=[];
    if(siegeThreat&&!count("cavalry")&&army.length>=3)picks.push("cavalry");
    if(intruder&&count("infantry")<2)picks.push("infantry");
    if(!count("scout")&&now>=a.nextScout&&!intruder)picks.push("scout");
    const horse=observed.filter(v=>mounted(v.k)).length;
    const bows=observed.filter(v=>UT[v.k].ranged).length;
    const heavy=observed.filter(v=>["guard","infantry"].includes(v.k)).length;
    if(horse>count("pike"))picks.push("pike");
    if(bows>count("infantry"))picks.push("infantry");
    if(heavy>count("crossbow")+count("heavybow"))picks.push(game.enemy==="qin"?"heavybow":"crossbow");
    if(game.enemy==="chu"&&known.some(m=>BT[m.k]&&timber(m))&&count("fire")<2)picks.push("fire");
    if(bows>count("lancer")+count("cavalry"))picks.push(game.enemy==="qin"?"lancer":"cavalry");
    if(facility(S,"workshop")&&army.length>=4&&!count("siege"))picks.unshift("siege");
    if(game.enemy==="chu"&&facility(S,"workshop")&&!count("marine"))picks.push("marine");
    if(army.length>=5&&count("siege")<(now>240?2:1)&&known.some(m=>BT[m.k]?.block||BT[m.k]?.dmg))picks.push("siege");
    if(army.length>=4&&!count("medic"))picks.push("medic");
    if(count("cavalry")<2&&army.length>=3)picks.push("cavalry");
    const choice=[...picks,pool[a.production%pool.length],...pool].find(k=>availableCamps.some(b=>recruits(b).includes(k))&&reserved(S)+UT[k].pop<=cap);
    const bar=availableCamps.find(b=>recruits(b).includes(choice));
    if(bar&&canAfford(S,UT[choice].cost)&&queueUnit(choice,bar)){
      a.recruitAt=now+8;
      if(choice==="scout")a.nextScout=now+game.rules.scout;
      a.production++;
    }
  }
  // 初战给新手留出探索时间，第一处奖励到手后再展开野外竞赛。
  const contestFields=game.level!=="easy"||game.record.captures>0;
  const reserve={x:hq.x-175,y:hq.y+110};
  const power=u=>UT[u.k].support?0:UT[u.k].pop*(.25+.75*u.hp/u.maxHp);
  const ready=[];
  for(const u of army){
    if(u.role==="assault"&&u.task!=="idle")continue;
    if(u.role==="rest"){
      if(u.task==="move"&&dist(u,reserve)>80)continue;
      if(!intruder&&now<u.until){if(u.task==="idle")issue(u,{task:"hold"},false);continue}
      u.role=null;
    }
    const nearby=visible.filter(v=>v.k!=="worker"&&dist(u,v)<235);
    const danger=nearby.reduce((n,v)=>n+power(v),0);
    const friends=danger?army.reduce((n,v)=>n+(dist(v,u)<240?power(v):0),0):0;
    if(dist(u,hq)>350&&((u.hp<u.maxHp*.3&&now>=(u.rallyUntil||0))||danger>friends*1.8+1)){
      u.rallyUntil=now+75;
      u.role="rest";u.until=now+18;cmdMove([u],reserve.x,reserve.y);continue;
    }
    if(game.level!=="easy"&&siegeThreat&&["cavalry","lancer","rider"].includes(u.k)&&dist(u,siegeThreat)<760&&u.hp>u.maxHp*.4){
      if(u.task!=="attack"||u.target!==siegeThreat)cmdAttack([u],siegeThreat);
      u.role="defend";continue;
    }
    if(intruder&&dist(u,hq)<950){
      if(u.task!=="attack"||u.target!==intruder)cmdAttack([u],intruder);
      u.role="defend";continue;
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
      const victim=visible.find(v=>v.k==="worker"&&dist(v,u)<330);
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
  if(intruder){
    const relief=ready.filter(u=>dist(u,hq)>=950);
    if(relief.length){
      cmdMove(relief,reserve.x,reserve.y,"move");
      for(const u of relief){u.role="rest";u.until=now+5}
    }
    return;
  }
  const take=(filter,n)=>ready.filter(filter).slice(0,n).map(u=>ready.splice(ready.indexOf(u),1)[0]);
  if(contestFields&&!counter&&ready.length>=5&&now>=(a.nextField??(game.level==="hard"?68:110))){
    const target=game.fields.find(p=>p.report==="player"&&!p.empty);
    const team=take(u=>["infantry","archer","pike","cavalry","crossbow"].includes(u.k),target?2:1);
    if(team.length){
      if(target){
        for(const u of team){u.role="field";u.site=target;u.until=now+38}
        cmdMove(team,target.x,target.y,"advance");
      }else{
        const cover=terrain.woods[weak?3:1];
        team[0].role="ambush";team[0].until=now+35;
        cmdMove(team,cover[0],cover[1]);
      }
      a.nextField=now+(game.level==="hard"?42:72);
    }
  }
  const farm=known.filter(m=>m.k==="worker"&&m.x<1600).sort((v,w)=>w.time-v.time)[0];
  if(farm&&now>=a.nextRaid&&ready.length>=3){
    const raiders=take(u=>mounted(u.k)&&!UT[u.k].support,game.level==="easy"?1:game.level==="hard"?3:2);
    if(raiders.length){
      const via=posts[weak];
      for(const u of raiders){u.role="raid";u.until=now+38}
      cmdMove(raiders,via.x-310,via.y);
      cmdMove(raiders,farm.x,farm.y,"move",true);
      a.nextRaid=now+game.rules.raidGap;
    }
  }
  // 桥头留防，优先补充受到威胁的渡口。
  for(const lane of [1-weak,weak]){
    const held=army.filter(u=>u.role==="post"&&u.laneId===lane).length;
    const need=(counter?0:a.pressure[lane]>0&&game.level!=="easy"?2:army.length>=4?1:0)-held;
    if(need<=0||ready.length<=2)continue;
    const guards=take(u=>["infantry","pike","guard","archer","crossbow"].includes(u.k),need);
    for(const u of guards){u.role="post";u.laneId=lane;u.until=now+32}
    if(game.enemy==="chu"&&lane===1&&!a.pressure[lane])cmdMove(guards,1938,1230,"move");
    else cmdMove(guards,posts[lane].x-38,posts[lane].y,"advance");
  }
  const objective=known.find(m=>m.k==="hq")||known.find(m=>BT[m.k]);
  if(now>=a.nextWave&&ready.filter(u=>!UT[u.k].support).length>=(counter?3:6)){
    const via=posts[weak],goal=objective||{x:730,y:weak?1260:720};
    for(const u of ready){u.role="wave";u.until=now+72}
    cmdMove(ready,via.x-310,via.y,"advance");
    cmdMove(ready,goal.x,goal.y,"advance",true);
    a.nextWave=now+game.rules.interval;a.counterUntil=0;
  }
}

// ==================== 渲染 ====================
let landscape;
function drawValleyLife(){
  const t=game.time,z=cam.zoom,light=quality==="low"||game.units.length>135;
  const left=-cam.x/z,right=left+fieldWidth/z,top=-cam.y/z,bottom=top+H/z;
  ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(z,z);ctx.lineCap="round";
  function line(x,y,a,b,ink,width){
    ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
  }
  function spot(x,y,w,h,ink){
    ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,6.284);ctx.fill();
  }
  if(right>1490&&left<1840){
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
  if(!light)for(let j=0;j<3;j++){
    const x=((t*76+310+j*1050)%(WORLD_W+300))-120;
    if(x<left-40||x>right+110)continue;
    for(let i=-2;i<=2;i++){
      const u=x-34*Math.abs(i),y=975-j*310+i*21+35*Math.sin(u*.006+t*.32);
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
  for(const m of game.marks||[]){
    const age=t-m.start;if(age>25||m.x<left||m.x>right||m.y<top||m.y>bottom)continue;
    ctx.globalAlpha=Math.min(1,(25-age)/6);
    if(m.fire)for(let i=0;i<8;i++)spot(m.x+Math.sin(i*7)*10,m.y+Math.cos(i*4)*5,9,5,"#43261b42");
    if(m.stone){
      spot(m.x,m.y,21,11,"#3c261668");spot(m.x,m.y,14,7,"#2b221a6b");
    }else{
      const dx=11*Math.cos(m.angle),dy=-9+4*Math.sin(m.angle);
      line(m.x,m.y,m.x+dx,m.y+dy,"#513722",1.6);
      line(m.x+dx*.75,m.y+dy*.75,m.x+dx,m.y+dy,"#f5e1b9",2.6);
    }
  }
  ctx.restore();
}
function drawGround(){
  landscape??=paintValley(terrain,WORLD_W,WORLD_H);
  ctx.drawImage(landscape,cam.x,cam.y,WORLD_W*cam.zoom,WORLD_H*cam.zoom);
  drawValleyLife();
  if(!buildMode)return;
  ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
  ctx.strokeStyle="#fff1c455";ctx.lineWidth=1.5;
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)ctx.strokeRect(x*TW,y*TH,TW,TH);
  ctx.restore();
}

function buildingRect(b) {
  const im = structureArt(b);
  let h = 118 * BT[b.k].scale * cam.zoom;
  const ratio = im && im.width ? im.width / im.height : 1;
  const cap=({hq:190,barracks:166,house:116,wall:128,gate:145,trap:110,barricade:114})[b.k]||136;
  const w = Math.min((b.side==="neutral"?190:cap)*cam.zoom,h*ratio);
  if(b.side!=="neutral")h=b.k==="wall"?Math.max(w/ratio,(TH+5)*cam.zoom):w/ratio;
  const cx = cam.x + b.x * cam.zoom, by = cam.y + b.y * cam.zoom;
  return { x: cx - w/2, y: by - h, w, h, cx, by };
}
function flagOf(side) {
  return FACTIONS[factionOf(side)];
}
function drawFlag(b, r) {
  const f = flagOf(b.side), fx = r.cx, fy = r.y - 6*cam.zoom, fh = 20*cam.zoom, fw = 26*cam.zoom;
  ctx.save();
  ctx.strokeStyle = "#3a2b1c"; ctx.lineWidth = 2*cam.zoom;
  ctx.beginPath(); ctx.moveTo(fx,fy); ctx.lineTo(fx,fy-fh); ctx.stroke();
  const wind=Math.sin(game.time*4+b.x*.02)*fh*.19;
  ctx.beginPath();ctx.moveTo(fx,fy-fh);
  ctx.quadraticCurveTo(fx+fw*.6,fy-fh-wind*.5,fx+fw,fy-fh+wind);
  ctx.lineTo(fx+fw*.91,fy-fh*.67+wind);ctx.lineTo(fx+fw,fy-fh*.35+wind);
  ctx.quadraticCurveTo(fx+fw*.6,fy-fh*.35-wind*.5,fx,fy-fh*.35);ctx.closePath();
  ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle=f.light;ctx.lineWidth=cam.zoom;ctx.stroke();
  ctx.fillStyle = f.light;
  ctx.font = `bold ${Math.max(7,9*cam.zoom)}px "Microsoft YaHei",sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(f.crest.slice(0,4), fx+1+fw/2, fy-fh+fh*0.33);
  ctx.restore();
}
function drawSite(b,r,im){
  const p=b.progress,w=r.w,h=r.h,z=cam.zoom;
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
  if(t<1.6)for(let i=0;i<12;i++){
    const f=t/1.6;
    puff(Math.cos(i*4)*r.w*f*.86,-f*(15+i%5*10)*z,(6+f*26)*z,i%2?"#b29b7e":"#84745f",.65*Math.sin(Math.PI*f));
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
   ctx.save();ctx.translate(x,-21);ctx.rotate(.12*Math.sin(t*2+b.id+i));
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
      const n=quality==="low"?4:9;
      for(let i=0;i<n;i++){
        const a=(i/n+game.time*.21+rnd(b.id))%1;
        ctx.fillStyle="rgba(250,242,213,"+(.32*(1-a))+")";
        ctx.beginPath();ctx.arc(w*.36+35*a+Math.sin(a*8+game.time)*6*a,-r.h/cam.zoom*.76-a*78,4+13*a,0,6.284);ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.fillStyle = "rgba(20,35,10,.26)";
  ctx.beginPath(); ctx.ellipse(r.cx, r.by - 2, r.w*0.42, r.h*0.085, 0, 0, Math.PI*2); ctx.fill();
  const hit=game.time-b.struck;
  if(hit<.22&&seen(b))ctx.translate(Math.sin(hit*88)*3*cam.zoom*(1-hit/.22),0);
  if(!b.built)drawSite(b,r,im);
  else if (im && im.width) {
    ctx.drawImage(im, r.x, r.y, r.w, r.h);
    ctx.globalAlpha = 1;
  } else { ctx.fillStyle = "#c8b28a"; ctx.fillRect(r.x, r.y, r.w, r.h); }
  courtyard(b,r);
  if(b.built&&b.side!=="neutral"&&["hq","barracks","tower"].includes(b.k))drawFlag(b,r);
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
  if(b.k==="hq"&&seen(b)){
    ctx.save();ctx.textAlign="center";ctx.font="bold 12px sans-serif";
    ctx.fillStyle="#151a19e6";ctx.fillRect(r.cx-41,r.y-49*cam.zoom-10,82,19);
    ctx.fillStyle="#ffda91";ctx.fillText("城防 −"+Math.round(protection(b.side)*100)+"%",r.cx,r.y-49*cam.zoom+4);ctx.restore();
  }
  if(b.built&&b.side!=="neutral"&&b.hp>0&&(b.hp<b.maxHp*.65||b.burnUntil>game.time)&&seen(b)&&r.cx>-140&&r.cx<W+140&&r.by>0&&r.by<H+260)
    drawBurning(b,r);
  // 建造进度条
  if (!b.built) {
    const bw = 46*cam.zoom, bx = r.cx - bw/2, by = r.by + 4*cam.zoom;
    ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(bx, by, bw, 5*cam.zoom);
    ctx.fillStyle = "#f0d393"; ctx.fillRect(bx, by, bw*b.progress, 5*cam.zoom);
  }
  // 血条
  if (b.built && b.side !== "neutral" && (b.hp < b.maxHp || game.selection.includes(b))) {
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

function drawUnit(u) {
  const s = cam.zoom, x = cam.x + u.x*s, y = cam.y + u.y*s;
  const f = flagOf(u.side), sel = game.selection.includes(u);
  ctx.save();
  ctx.fillStyle = "rgba(15,28,8,.3)";
  ctx.beginPath(); ctx.ellipse(x, y, 11*s, 4.5*s, 0, 0, Math.PI*2); ctx.fill();
  if (sel) { ctx.strokeStyle = "#f6dc9f"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, 13*s, 6*s, 0, 0, Math.PI*2); ctx.stroke(); }
  if(x<-105||x>W+105||y<-60||y>H+110){ctx.restore();return}
  if(u.hp>0&&(u.line||u.ambush||u.braced||u.exposed)){
    ctx.strokeStyle=u.exposed?"#ffa04a":u.ambush?"#a8f18c":u.braced?"#fff3ae":"#abd6ff";ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,12*s,5*s,0,.18,Math.PI-.18);ctx.stroke();
  }
  if(u.k==="siege"){
    const im = structureArt({side:u.side,k:"catapult"});
    if (im && im.width) { const h = 44*s, w = h*im.width/im.height; ctx.drawImage(im, x-w/2, y-h, w, h); }
  } else {
    const recoil=Math.max(0,(u.hitUntil||0)-game.time-.18)/.14;
    drawSoldier(u,x-(u.face||1)*recoil*4*s,y,s);
  }
  if(u.hp>0){
    ctx.translate(x,y);ctx.scale(s,s);
    if(u.shieldUntil>game.time){
      ctx.save();ctx.scale(u.blockDir,1);ctx.translate(13,-26);
      ctx.fillStyle="#47362a";ctx.strokeStyle="#ffe091";ctx.lineWidth=2;
      ctx.globalAlpha=.8;ctx.beginPath();ctx.moveTo(-6,-12);ctx.lineTo(6,-10);ctx.lineTo(5,8);ctx.lineTo(0,14);ctx.lineTo(-6,8);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle="#ffdc73";ctx.fillRect(-2,-3,5,6);ctx.restore();
    }
    if(u.braced&&u.task==="hold"){
      ctx.save();ctx.scale(u.face||1,1);ctx.strokeStyle="#805128";ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(29,-24);ctx.stroke();
      ctx.fillStyle="#f5efd2";ctx.beginPath();ctx.moveTo(25,-27);ctx.lineTo(39,-28);ctx.lineTo(27,-20);ctx.fill();ctx.restore();
    }
    if(u.burnUntil>game.time){
      ctx.fillStyle="#ff7028";ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(-12,-26-4*Math.sin(game.time*19));ctx.lineTo(0,-16);ctx.lineTo(4,-32);ctx.lineTo(8,-9);ctx.fill();
    }
    if(u.flashEnd>game.time){
      ctx.font="bold "+Math.max(14,12/s)+"px KaiTi";ctx.textAlign="center";ctx.lineWidth=3;
      ctx.strokeStyle="#3f2113";ctx.fillStyle="#ffe18a";
      const top=(mounted(u.k)?-80:-65)-12*(game.time+.75-u.flashEnd);
      ctx.strokeText(u.flash,0,top);ctx.fillText(u.flash,0,top);
    }
  }
  ctx.restore();
  if(u.deadAt!=null)return;
  // 血条
  if (u.hp < u.maxHp || sel) {
    const bw = 22*s, bx = x - bw/2, by = y - (mounted(u.k)?70:57)*s;
    if(u.tier>1){ctx.fillStyle="#ffdc76";ctx.font="bold 11px sans-serif";ctx.fillText("★".repeat(u.tier-1),bx,by-2)}
    ctx.fillStyle = "rgba(0,0,0,.65)"; ctx.fillRect(bx, by, bw, 3.5*s);
    ctx.fillStyle = u.side === "player" ? "#8ed06a" : "#e05a44";
    ctx.fillRect(bx, by, bw*clamp(u.hp/u.maxHp,0,1), 3.5*s);
  }
}

function drawEffects() {
  for (const e of game.effects) {
    if(e.kind==="dust"||!seen(e))continue;
    const p = e.t / e.dur, x = cam.x + e.x*cam.zoom, y = cam.y + e.y*cam.zoom;
    ctx.save();
    if(e.kind==="crash"){
      ctx.translate(x,y);ctx.scale(cam.zoom,cam.zoom);
      ctx.strokeStyle="#f6d8a1";ctx.lineWidth=4*(1-p);ctx.globalAlpha=1-p;
      ctx.beginPath();ctx.ellipse(0,5,9+36*p,4+16*p,0,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<10;i++){
        const a=i*2.4,d=(23+i%4*7)*p;
        puff(Math.cos(a)*d,Math.sin(a)*d*.45,5+9*p,"#d5b588",.48*(1-p));
        puff(Math.cos(a)*d,Math.sin(a)*d*.45-105*p*(1-p),2+i%3,"#524537",1-p);
      }
    }else if(e.kind==="impact"){
      ctx.translate(x,y);ctx.scale(cam.zoom,cam.zoom);ctx.globalAlpha=1-p;
      for(let i=0;i<(e.shield?8:5);i++){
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
    if(e.kind!=="dust"||!seen(e))continue;
    const t=e.t/e.dur;
    for(let i=0;i<3;i++){
      const x=e.x-e.vx*t*14+Math.sin(e.phase+i*2)*(4+t*9);
      puff(x,e.y-e.vy*t*14-t*(6+i*4),3+t*(6+i*2),i?"#ecd6a0":"#9b714c",.43*(1-t));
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
  for(const p of game.projectiles){
    if(!seen(p))continue;
    const dx=p.tx-p.ox,dy=p.ty-p.oy;
    const t=Math.min(1,Math.hypot(p.x-p.ox,p.y-p.oy)/Math.max(1,Math.hypot(dx,dy)));
    const z=4*p.arc*t*(1-t),s=cam.zoom;
    ctx.save();ctx.translate(cam.x+p.x*s,cam.y+p.y*s);ctx.scale(s,s);
    puff(0,9,p.stone?6:2,"#282010",.22);ctx.globalAlpha=1;
    ctx.translate(0,-z);ctx.rotate(Math.atan2(dy-4*p.arc*(1-2*t),dx));
    if(p.stone){
      puff(0,0,8,"#342f28",1);puff(-1,-1,6,"#817768",1);puff(-2,-3,3,"#beb090",1);
    }else{
      ctx.fillStyle="#38271a";ctx.fillRect(-21,-1.7,23,3.4);
      ctx.fillStyle=p.color;ctx.fillRect(-23,-1,23,2);
      ctx.fillRect(-22,-3,6,6);
      ctx.fillStyle="#f6ead1";ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-3.6);ctx.lineTo(-3,3.6);ctx.fill();
      if(p.fire){
        puff(-5,0,9,"#ff5615",.48);puff(-2,0,4,"#ffed84",1);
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
 const recent=game.projectiles.filter(p=>!p.stone&&p.release!=null&&game.time-p.release<.11);
 if(!recent.length)return;ctx.save();ctx.lineCap="round";
 for(const p of recent){if(!seen(p))continue;const k=Math.min(1,(game.time-p.release)/.11),x=cam.x+p.ox*cam.zoom,y=cam.y+(p.oy-8)*cam.zoom;
  ctx.globalAlpha=.26*(1-k);ctx.strokeStyle=p.fire?"#ffba68":"#f5edd7";ctx.lineWidth=1.2*cam.zoom;ctx.beginPath();ctx.moveTo(x-6*cam.zoom,y);ctx.lineTo(x+(p.tx-p.ox)*.035,y+(p.ty-p.oy)*.035);ctx.stroke()}ctx.restore();
}
function render() {
  ctx.clearRect(0, 0, W, H);
  drawGround();drawFields();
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
  for(const list of [game.fallen,game.units])for(const u of list)if(inView(u)&&seen(u))items.push(u);
  items.sort((a,b)=>a.y-b.y);
  for(const o of items)BT[o.k]?drawBuilding(o):drawUnit(o);
  if(!gameOver){drawOrders();drawVolleyWakes();drawProjectiles();drawEffects()}ctx.drawImage(game.vision.layer,cam.x,cam.y,WORLD_W*cam.zoom,WORLD_H*cam.zoom); drawBuildPreview(); drawSelectionBox();
  if(!game.nextMini||game.time>=game.nextMini||miniDrag||drag.active||pinch&&pointers.size>1){
    drawMini();game.nextMini=game.time+(quality==="low" ? .15:.08);
  }
}
function drawMini() {
  const sx = mini.width / WORLD_W, sy = mini.height / WORLD_H;
  mctx.drawImage(landscape,0,0,mini.width,mini.height);
  mctx.fillStyle="#0a353b6b";mctx.fillRect(0,0,mini.width,mini.height);
  for (const b of game.vision.buildings()) {
    mctx.fillStyle = b.node ? (b.node === "gold" ? "#f5d24e" : "#e3b877") :
      (b.side === "player" ? "#6fd3f5" : (b.side === "enemy" ? "#f05a44" : "#888"));
    const w = (b.k === "hq" ? 7 : 4), h = (b.k === "hq" ? 5 : 3);
    mctx.fillRect(b.x*sx - w/2, b.y*sy - h/2, w, h);
  }
  for (const u of game.units) {
    if(!seen(u))continue;
    mctx.fillStyle = u.side === "player" ? "#bff0ff" : "#ff9b88";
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
    const post=game.bridges.find(b=>b.y===y);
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
      else if(!bar){action="camp";label="第一步 · 前往军营"}
      else if(activeTab==="train"&&!bar.queue.length){action="train";label="训练盾剑兵 · 70金 30粮"}
    }
  }
  if(filled&&!game.selection.length&&!mode&&!buildMode){action="house";label="人口已满 · 建民居"}
  if(buildMode&&game.site){
    const {gx,gy}=game.site;
    action="place";
    label=!game.vision.visible({x:tileCX(gx),y:tileBY(gy)})?"超出视野 · 请重新选址":
      !canPlace(buildMode,gx,gy)?(spec(buildMode).waterside?"请选临河空地":"位置受阻 · 请重新选址"):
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
      game.site=null;if(!append)buildMode=null;
    }
    refreshUI();
  }
  else if(action==="train"&&producer()){queueUnit("infantry",producer());refreshUI()}
  else if(action==="house"){select([]);buildMode="house";game.touchBuild=matchMedia("(pointer:coarse)").matches;toast("在视野内的空地上点选位置");refreshUI()}
  else if(action)command(action);
});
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
  const supplies=game.bridges.filter(p=>p.owner==="player"&&!p.contested&&!p.claim).length;
  $("supply").textContent=supplies?"桥运 +"+(supplies*1.5)+"金 +"+supplies+"粮/秒":"驻桥 8 秒夺补给";
  const f = FACTIONS[game.faction];
  $("hudFaction").textContent = f.name;
  $("hudFaction").style.color = f.light; $("hudFaction").style.borderColor = f.color;

  const sel = game.selection.filter(o => o.hp > 0);
  game.selection = sel;
  syncCommands();updateGuide();
  const info = $("selInfo");
  let summary;
  if(sel.length>1&&sel.every(u=>UT[u.k])){
    const health=sel.reduce((v,u)=>v+u.hp,0)/sel.reduce((v,u)=>v+u.maxHp,0);
    const queued=sel[0].orders?.length||0;
    const back=sel.filter(u=>UT[u.k].ranged).length,aid=sel.filter(u=>UT[u.k].support).length;
    summary=`<div class="title">已选 ${sel.length} 人 · ${Math.round(health*100)}%${queued?" +"+queued:""}</div><div class="sub">近战 ${sel.length-back-aid}　远程 ${back}　支援 ${aid}</div><div class="hpbar"><i style="width:${health*100}%"></i></div>`;
  }else if (!sel.length) {
    summary = `<div class="title">战场指挥</div><div class="sub">驻桥 8 秒 · 每秒增收 1.5金 1粮</div>
      <div class="desc">派斥候夺桥。先拆城门与塔楼，削弱王宫防御。</div>`;
  } else {
    const label={move:"移动",advance:"推进",hold:"警戒",patrol:"巡逻",attack:"攻击",build:"施工",repair:"维修",gather:"采集",idle:"待命"};
    const o = sel[0], multi = sel.length > 1 ? ` <span style="color:#a89a82;font-size:11px">等 ${sel.length} 个单位</span>` : "";
    const isB = !!BT[o.k], nm = isB ? spec(o.k,o.side).name : nameOfUnit(o.side, o.k);
    const dsc=isB?spec(o.k,o.side).desc:traits[o.k]||"采集、建造";
    const cover=o.ambush?"伏 · ":o.braced?"拒 · ":o.line?"阵 · ":o.tactic?o.tactic.kind+" · ":o.escape?"避险 · ":o.guardPost?.returning?"归队 · ":o.guardPost?.foe?.hp>0?"迎敌 · ":!isB&&terrain.type(o.x,o.y)==="forest"?"林中 · ":"";
    summary = `<div class="title">${cover}${nm}${isB||o.k==="siege"?"":" Lv."+o.tier}${multi}</div>
      <div class="sub">${isB||o.k==="siege"?"我方":o.tier===3?"精锐":Math.floor(o.xp)+"/"+(o.tier===1?100:300)+"经验"} · ${o.k==="hq"?"减伤"+Math.round(protection(o.side)*100)+"%":isB&&!o.built?"施工 "+Math.floor(o.progress*100)+"%":isB&&game.time-o.repaired<.25?"维修中":label[o.task]||"生命"}${o.orders?.length?" +"+o.orders.length:""} · ${Math.ceil(o.hp)}/${Math.ceil(o.maxHp)}</div>
      <div class="desc">${dsc}</div>
      <div class="hpbar"><i style="width:${clamp(o.hp/o.maxHp*100,0,100)}%"></i></div>`;
  }
  if(info._summary!==summary){
    const u=sel.length===1&&UT[sel[0].k]&&sel[0].k!=="siege"?sel[0]:null;
    const portrait=u&&(info.querySelector(".portrait")||document.createElement("canvas"));
    info.innerHTML=summary;info._summary=summary;
    if(u){
      const key=game.faction+"-"+u.k+"-"+u.tier;
      if(portrait.dataset.unit!==key){
        portrait.width=portrait.height=92;portrait.className="portrait";portrait.dataset.unit=key;
        const frame=document.createElement("canvas");frame.width=frame.height=92;
        BattleArt.icon(frame,game.faction,u.k==="marine"?"pike":u.k==="chuVolley"?"repeater":u.k,u.tier);
        portrait.getContext("2d").drawImage(frame,15,5,62,62,0,0,92,92);
      }
      info.prepend(portrait);
    }
  }
  const body = $("panelBody"); 
  if (activeTab === "build") {
    const groups = { eco:"经济", mil:"军事设施", def:"城防与警戒" };
    let html = "";
    for (const [cat, label] of Object.entries(groups)) {
      html += `<div class="section-title">${label}</div>`;
      for (const k of Object.keys(BT)) {
        const d = spec(k); if (d.cat !== cat) continue;
        const afford = canAfford("player", d.cost);
        html += `<div class="item ${buildMode === k ? "active":""} ${afford ? "":"disabled"}" data-act="build" data-k="${k}" title="${d.desc}">
          <img data-structure="${k}"><div class="txt"><div class="nm">${d.name}</div><div class="skill">${d.desc}</div><div class="cost">${fmtCost(d.cost)}</div></div></div>`;
      }
    }
    if(body._html!==html||body._nation!==game.faction){
      body.innerHTML=html;body._html=html;body._nation=game.faction;
      for(const icon of body.querySelectorAll("[data-structure]"))icon.src=imgs[game.faction+"-"+icon.dataset.structure].src;
    }
  } else if (activeTab === "train") {
    const prod = sel.filter(o => o.built && o.side === "player" && production(o.k));
    if (!prod.length) { body._html=null; body.innerHTML = `<div class="section-title">训练</div><div class="queue">选中我方王宫或军营后可训练单位。</div>`; }
    else {
      const b=prod[0],allowed=recruits(b);
      let html='<div class="trainingBar"><div class="queue"></div><button id="undoTrain">撤回</button></div>';
      if(camps.includes(b.k))html+='<button id="repeatTrain" aria-pressed="'+!!b.repeatUnit+'"></button>';
      for (const k of allowed) {
        const d = UT[k], ok = canAfford("player", d.cost) && reserved("player")+d.pop <= popCap("player");
        html += `<div class="item ${ok ? "":"disabled"}" data-act="train" data-k="${k}" data-id="${b.id}">
          ${k==="siege"?'<div class="ico">攻</div>':'<canvas class="soldier" width="92" height="92"></canvas>'}<div class="txt"><div class="nm">${nameOfUnit("player",k)}</div><div class="skill">${traits[k]||"采集与建造"}</div>
          <div class="cost">${fmtCost(d.cost)}</div><span class="unitPop" title="人口">♟${d.pop}</span></div></div>`;
      }

      if(body._html!==html){body.innerHTML=html;body._html=html;for(const c of body.querySelectorAll(".soldier"))BattleArt.icon(c,game.faction,c.parentElement.dataset.k==="marine"?"pike":c.parentElement.dataset.k==="chuVolley"?"repeater":c.parentElement.dataset.k,1)}
      const first=b.queue[0],undo=body.querySelector("#undoTrain");
      const seconds=first?Math.ceil((trainSeconds(first)-b.queueTime)/reinforcement(b)):0;
      const queue=body.querySelector(".queue");
      queue.textContent=first?nameOfUnit("player",first)+" · "+seconds+"秒\n"+(reinforcement(b)>1?"加速训练":"训练中")+"　共"+b.queue.length+"人":"队列空闲";
      queue.style.setProperty("--trained",first?Math.min(100,100*b.queueTime/trainSeconds(first))+"%":"0%");
      const repeat=body.querySelector("#repeatTrain");
      if(repeat){
        const k=b.repeatUnit,d=UT[k];
        const wait=k&&!first?(reserved("player")+d.pop>popCap("player")?"等人口":!canAfford("player",d.cost)?"等钱粮":"准备中"):"";
        repeat.textContent=b.choosingRepeat?"请选择兵种 · 点此取消":k?"停连训 · "+nameOfUnit("player",k)+(wait?" · "+wait:""):first?"连续训练"+nameOfUnit("player",b.queue.at(-1)):"连训 · 点此再选兵种";
      }
      undo.disabled=!first;
      undo.textContent=first?"撤回\n"+nameOfUnit("player",b.queue.at(-1)):"撤回";

    }
  } else {
    body._html=null; const ac = sel.find(o => o.built && o.side === "player" && o.k === "academy");
    const labels=research("player");
    body.innerHTML=ac?["atk","def"].map((k,i)=>{
      const done=game[k+"Lv"],cost=techCost[k];
      return '<div class="item '+(done||!canAfford("player",cost)?"disabled":"")+'" data-act="upg" data-id="'+ac.id+'" data-k="'+k+'"><div class="txt"><div class="nm">'+labels[i]+'</div><div class="skill">'+labels[i+2]+'</div><div class="cost">'+(done?"已研修":fmtCost(cost))+'</div></div></div>'
    }).join(""):"请选择"+spec("academy").name;
  }
}


function getObj(id) { return game.buildings.find(b => b.id === id) || game.units.find(u => u.id === id); }

// ==================== 交互 ====================
function resize(keep=false) {
  const center=keep&&fieldWidth>0?screenToWorld(fieldWidth/2,H/2+18):null;
  dpr = Math.min(quality==="high"?2:quality==="low"?1:1.5,window.devicePixelRatio || 1);
  fieldWidth=Math.max(1,window.innerWidth-($("panel").classList.contains("folded")?0:$("panel").offsetWidth));
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W*dpr); canvas.height = Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(game){if(center)focusOn(center);else resetCam();limitCamera();game.nextMini=0;render()}
}
function foldPanel(fold){
  $("panel").classList.toggle("folded",fold);
  $("fold").setAttribute("aria-expanded",String(!fold));
  $("fold").title=$("fold").textContent=fold?"展开军令栏":"收起军令栏";
  if(!fold&&$("toast").textContent.startsWith("军令栏已收起"))$("toast").style.display="none";
}
$("fold").addEventListener("click",()=>{
  if(!started||paused||gameOver)return;
  const fold=!$("panel").classList.contains("folded");
  foldPanel(fold);resize(true);
  if(fold)toast("军令栏已收起 · 再点可展开");
});
function resetCam() {
  cam.zoom = clamp((W - 250) / 1550, 0.62, 1.05);
  focusOn({x:620,y:1020});
}
window.addEventListener("resize", () => { if (started&&window.innerWidth>=window.innerHeight) resize(true); });

function pickAt(wx, wy) {
  // 单位优先
  let best = null, bd = Math.max(22,21/cam.zoom);
  for (const u of game.units) {
    if (u.hp <= 0||!seen(u)) continue;
    const d = Math.hypot(u.x - wx, u.y - 20 - wy);
    if (d < bd) { bd = d; best = u; }
  }
  if (best) return best;
  for (let i = game.buildings.length - 1; i >= 0; i--) {
    const b = game.buildings[i], r = buildingRect(b);if(!seen(b))continue;
    const sx=cam.x+wx*cam.zoom, sy=cam.y+wy*cam.zoom;
    if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.by) return b;
  }
  return null;
}

document.querySelectorAll(".card").forEach(c => c.addEventListener("click", () => {
  document.querySelectorAll(".card").forEach(x => x.classList.remove("selected"));
  c.classList.add("selected"); selectedFaction = c.dataset.faction;levelView();
}));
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
 for(const id of ["hud","miniWrap","panel","toast","result","hint"])$(id).style.display="none";
 for(const id of ["alarm","tools","saved","objective"])$(id).hidden=true;
 $("start").style.display="flex";levelView();openStory(stage);
}
$("leaveStory").addEventListener("click",returnToBook);
$("objective").addEventListener("click",()=>{
 const m=game.mission;if(!m)return;
 const point=[game.bridges[game.faction==="qin"?1:0],hqOf("player"),m.home,{x:2320,y:535},{x:2850,y:535}][m.id];
 focusOn(point);limitCamera();toast(plan(game.faction,m.id)[1]);
});
function prepareBattle(){
  foldPanel(false);
  initGame(selectedFaction);resize();
  const m=game.mission;
  $("leaveStory").hidden=!m;
  $("missionHelp").textContent=m?[paths[game.faction][m.id],...plan(game.faction,m.id).slice(1),"攻破敌方王宫也可获胜"].join(" · "):"双桥河谷 · 摧毁敌方王宫获胜";
  $("btnAgain").textContent="再来一局";$("changeSide").textContent="换阵营 / 难度";
  toast(m?plan(game.faction,m.id)[1]:spec("stable").name+"训练斥候 · 点移动，再点小地图问号");
}
$("btnStart").addEventListener("click",()=>{chapter=-1;beginBattle()});
function beginBattle(){
  $("start").style.display = "none";
  $("hud").style.display = "flex";
  $("panel").style.display = "flex";
  $("miniWrap").style.display = "block";
  $("hint").style.display = "block";
  unlockAudio();started = true;
  prepareBattle();
}
function restart(preFaction) {
  if (preFaction) { selectedFaction = preFaction; document.querySelectorAll(".card").forEach(x => x.classList.toggle("selected", x.dataset.faction === preFaction)); }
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
  if(restartTimer){clearTimeout(restartTimer);restartTimer=null;$("btnAgainTop").textContent="重开";restart();return}
  $("btnAgainTop").textContent="确认";toast("再次点击重开本局");
  restartTimer=setTimeout(()=>{restartTimer=null;$("btnAgainTop").textContent="重开"},3000);
});
function pauseBattle(value){
  if(!started||gameOver)return;
  paused=value;const menu=$("breakMenu");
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
document.addEventListener("visibilitychange",()=>{if(document.hidden&&!paused)pauseBattle(true)});
$("btnSound").addEventListener("click",()=>{
  soundOn=!soundOn;if(soundOn&&!volume)volume=.7;unlockAudio();preferences(true);beep(510,.1,.04);
});
$("volume").addEventListener("input",e=>{
  volume=Number(e.target.value)/100;soundOn=volume>0;unlockAudio();preferences(true);
});
$("volume").addEventListener("change",()=>beep(560,.14,.08));
$("quality").addEventListener("change",e=>{quality=e.target.value;preferences(true);resize(true)});
$("changeSide").addEventListener("click",()=>game.mission?returnToBook():location.replace(location.href.split("?")[0]));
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
  if(e.target.id==="repeatTrain"){
    const b=producer();if(!b||!camps.includes(b.k))return;
    if(b.repeatUnit){b.repeatUnit=null;toast("已关闭连训 · 保留已排队的士兵")}
    else if(b.queue.length){b.repeatUnit=b.queue.at(-1);b.retryAt=0;toast("队列结束后连续训练"+nameOfUnit("player",b.repeatUnit))}
    else {b.choosingRepeat=!b.choosingRepeat;toast(b.choosingRepeat?"点选要连续训练的兵种":"已取消")}
    refreshUI();return;
  }
  if(e.target.id==="undoTrain"){
    const b=producer();if(!b?.queue.length)return;
    const k=b.queue.pop(),cost=UT[k].cost;
    if(!b.queue.length){b.queueTime=0;b.repeatUnit=null;}
    addRes("player",cost.gold||0,cost.food||0);
    toast("已撤回"+nameOfUnit("player",k)+" · 资源已退回");refreshUI();return;
  }
  const it = e.target.closest(".item"); if (!it) return;
  if(it.classList.contains("disabled")&&it.dataset.act==="build")return toast("资源不足");
  const act = it.dataset.act, k = it.dataset.k;
  if (act === "build") {
    mode="";
    game.site=null;game.touchBuild=matchMedia("(pointer:coarse)").matches;
    buildMode = buildMode === k ? null : k;
    if(buildMode&&game.touchBuild)toast(spec(k).waterside?"临河建造 · 先派斥候照亮河岸":"点空地预览 · 可重新选址");
    canvas.classList.toggle("building", !!buildMode);
    refreshUI();
  } else if (act === "train") {
    const b=getObj(Number(it.dataset.id));
    if(!b||b.hp<=0)return;
    if(b.choosingRepeat){
      b.choosingRepeat=false;b.repeatUnit=k;b.retryAt=0;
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
function syncCommands(){
  $("tools").hidden=false;
  $("alarm").hidden=gameOver||!(game.alarm?.until>game.time);
  $("alarm").textContent=(game.alarm?.field||(game.alarm?.base?"城防":"部队"))+"遇袭 · 查看";
  $("commands").hidden=!troops().length;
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
  if(game.selection[0])game.selection[0].confirmUntil=0;
  if(list.length&&$("panel").classList.contains("folded")){
    foldPanel(false);resize(true);
  }
  const old=producer();if(old)old.choosingRepeat=false;
  if(list.length)cue("select");
  game.selection=list;mode="";buildMode=null;
  if(producer())activeTab="train";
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
    if(!bases.length){select([]);return toast("请在建造栏选择军营，点空地建造")}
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
    select(army);toast("已选 "+army.length+" 人 · 双击全军定位前锋");return;
  }
  if(key==="home"){focusOn(hqOf("player"));limitCamera();mode=""}
  else if(key==="append"){append=!append;toast(append?"追加指令已开启":"追加指令已关闭")}
  else if(key==="idle"||key==="hold"){
    troops().forEach(u=>issue(u,{task:key},false));mode="";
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
      cue("select");
    }else if(queueBuild(buildMode,Math.floor(p.x/TW),Math.floor(p.y/TH),"player")&&!add)buildMode=null;
  }else if(mode==="rally"&&producer()){
    producer().rally=p;signal(p.x,p.y);mode="";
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
  if(!drag.active)return;
  if(Math.hypot(x-drag.sx,y-drag.sy)>(e.pointerType==="touch"?10:6))drag.moved=true;
  if(drag.moved&&drag.mode==="pan"){cam.x+=x-drag.ex;cam.y+=y-drag.ey;limitCamera()}
  drag.ex=x;drag.ey=y;
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(pointers.delete(e.pointerId))drag.active=false;
};
canvas.onpointerup=e=>{
  pointers.delete(e.pointerId);
  if(!drag.active||gameOver)return;
  drag.active=false;
  if(!drag.moved){if(e.button!==1)tap(e);return}
  if(drag.mode==="select"){
    const inside=sideUnits("player").filter(u=>{
      const x=cam.x+u.x*cam.zoom,y=cam.y+(u.y-12)*cam.zoom;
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
 paused=true;miniDrag=null;drag.active=false;pointers.clear();
 const r=game.record,sites=game.fields;
 $("fieldCount").textContent="探明 "+sites.filter(p=>p.found).length+"/10 · "+Math.floor(r.fieldGold)+" 金 "+Math.floor(r.fieldFood)+" 粮";
 $("dispatch").disabled=!expedition().length||!!buildMode;
 $("dispatch").setAttribute("aria-pressed","false");
 $("dispatch").textContent="派兵前往";
 $("fieldTip").textContent=$("dispatch").disabled?"点据点查看位置。选中战斗兵后，可在这里派兵探索。":"点据点查看位置，或先点「派兵前往」再选目标。";
 $("fieldList").innerHTML=sites.map((p,i)=>{
   const info=p.spent?"已结束":!p.found?"待探索":p.lastOwner==="player"?(p.claim||p.contested?"告急":"我方"):p.lastOwner?"敌方":"中立";
   const detail=p.spent?"奖励已领取":!p.found?"派兵探查":p.kind==="watch"?"同占桥可扩视野":p.duration+" 秒 · "+p.bonus;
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
  const p=miniPosition(e);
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
    producer().rally=p;signal(p.x,p.y);mode="";refreshUI();
  }else {focusOn(p);limitCamera();if(field)toast(field.found?field.name+" · "+field.bonus:"选兵后点移动，再点问号探索")}
};
function drawOrders(){
  const selected=troops(),u=selected[0],b=producer(),from=u||b;
  if(!from)return;
  const pts=u?[{x:u.tx,y:u.ty,target:u.target},...(u.orders||[])]:[b.rally];
  ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom);
  if(selected.length>1){
    ctx.lineWidth=1.5/cam.zoom;
    for(const member of selected){
      if(!["advance","move","patrol"].includes(member.task))continue;
      ctx.strokeStyle=UT[member.k].support?"#a2efbe":UT[member.k].ranged?"#aee4ff":"#ffe39e";
      ctx.beginPath();ctx.ellipse(member.tx,member.ty,7,4,0,0,2*Math.PI);ctx.stroke();
    }
  }
  ctx.strokeStyle="#ffe29b";ctx.lineWidth=2/cam.zoom;ctx.setLineDash([7,6]);
  let prev=from;
  for(const order of pts){
    const p=order?.target||order;
    if(!Number.isFinite(p?.x)||order?.target&&!seen(p))continue;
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
  const dt = Math.min(0.05, (now - lastT)/1000); lastT = now;
  if (started && game && !paused && !gameOver && W>=H) {
    game.time += dt;game.vision.refresh();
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
    if (game.aiThink >= game.rules.reaction) { game.aiThink = 0; aiThink(); }
    uiTimer += dt;
    if (uiTimer >= 0.25) { uiTimer = 0; refreshUI(); }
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

// 启动
try{const key=localStorage.getItem("valley-level");if(Object.hasOwn(levels,key))selectedLevel=key}catch{}
levelView();
preferences();
$("loading").style.display="flex";
loadAssets(() => {
  landscape??=paintValley(terrain,WORLD_W,WORLD_H);
  $("loading").style.display = "none";
  const auto = new URLSearchParams(location.search).get("autostart");
  if (Object.hasOwn(FACTIONS,auto)) {
    selectedFaction = auto;
    document.querySelectorAll(".card").forEach(x => x.classList.toggle("selected", x.dataset.faction === auto));
    $("btnStart").click();
  }
});
requestAnimationFrame(loop);
})();
