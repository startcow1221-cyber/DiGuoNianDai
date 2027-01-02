// 国家资料的公用部分：所有兵种、19 类建筑的基础数值，以及国家登记。
// 每个国家一个文件，按 index.html 里引入的先后排列。游戏代码不认国家名字，只读这里登记的数值和效果。
// 怎么写、每个效果是什么意思，见同一文件夹的 说明.md。
const Troops={},Structures={},Nations={};

// 兵种。数值顺序：生命 攻击 射程 移速 护甲 人口 金 粮 攻击间隔。
// 二、三级的攻击和生命是一级的 2、4 倍，护甲是 1.5、3 倍，由游戏统一换算。
function troop(id,name,trait,[hp,dmg,range,speed,armor,pop,gold,food,atkCd],rules={}){
 if(Troops[id])throw Error("兵种代号重复："+id);
 Troops[id]={name,trait,hp,dmg,range,speed,armor,pop,cost:food?{gold,food}:{gold},atkCd,ranged:dmg>0&&range>100,support:dmg===0,siege:false,...rules};
}
troop("worker","农夫","采集与建造",[80,5,30,82,0,1,50,0,1.1],{gather:9,build:38});
troop("infantry","盾剑兵","举盾挡箭",[170,17,36,69,18,1,75,30,1],{shield:true,rush:true,field:true,post:true,relic:"shield"});
troop("archer","弓箭手","远程压制",[86,16,203,80,2,1,90,35,1.1],{bow:true,ambush:true,rush:true,field:true,post:true,relic:"bow"});
troop("cavalry","轻骑兵","冲锋破射手",[240,34,44,138,12,2,165,65,1.2],{horse:true,charge:1.5,hunter:true,field:true,relic:"spear"});
troop("siege","投石车","架设1.6秒 · 破城",[285,89,370,38,12,3,310,140,3.8],{siege:true,camp:"workshop",relic:"engine"});
troop("scout","斥候","扩大视野",[90,8,32,168,3,1,65,22,.85],{horse:true,sight:475,relic:"blade"});
troop("swordsman","剑士","低成本近战",[100,13,31,93,2,1,48,22,.8],{rush:true,relic:"blade"});
troop("pike","长矛兵","驻守拒骑",[132,23,70,65,8,1,88,38,1],{brace:true,vsHorse:2.25,stopsCharge:true,rush:true,field:true,post:true,relic:"spear"});
troop("ge","长戈兵","横扫邻近敌军",[161,28,55,63,10,1,110,45,1.2],{sweep:[43,.55],stopsCharge:true,relic:"spear"});
troop("guard","重甲兵","高生命前排",[405,32,46,46,45,2,220,95,1.25],{shield:true,heavy:true,rush:true,post:true,relic:"spear"});
troop("crossbow","弩兵","穿盾破重甲",[106,39,244,59,6,1,145,58,1.5],{antiArmor:1.45,breaksShield:true,flat:true,ambush:true,rush:true,field:true,post:true,relic:"arrows"});
troop("rider","骑射兵","高速远射",[174,23,184,144,8,2,205,85,1.05],{horse:true,bow:true,hunter:true,relic:"bow"});
troop("lancer","重骑兵","重装冲锋",[480,78,60,105,34,3,330,145,1.35],{horse:true,charge:1.85,dash:["charge",.66],heavy:true,hunter:true,relic:"spear"});
troop("medic","军医","自动治疗",[85,0,132,78,0,1,120,55,1.35]);
// 辅助兵的加成按一、二、三级列出三个数。
troop("drummer","战鼓兵","周围攻击 +15%",[112,0,138,70,0,1,105,45,1],{act:["roll",1],aura:{hit:[1.15,1.3,1.6]}});

// 各国默认都有的兵种，训练栏按这个顺序排。without 可以去掉，troops 加上本国专属兵。
const commonTroops=["infantry","archer","cavalry","scout","swordsman","pike","ge","guard","crossbow","rider","medic","drummer"];

// 建筑的基础数值。各国必须给名称，可以改任何一项。
function structure(id,cat,hp,cost,desc,rules={}){
 Structures[id]={hp,cat,scale:({hq:1.35,barracks:1.1,wall:.76,house:.85,trap:.55,barricade:.58})[id]||.94,cost,desc,...rules};
}
structure("hq",null,2600,{gold:0},"训练农夫 · 保护王宫",{range:235,dmg:21,rate:1.05});
structure("house","eco",280,{gold:150},"人口容量 +10",{pop:10,timber:true});
structure("grainvault","eco",420,{gold:160},"每秒 +0.4 粮 · 有限",{income:{food:.4}});
structure("goldvault","eco",430,{gold:180},"每秒 +0.4 金 · 有限",{income:{gold:.4}});
structure("vault","eco",360,{gold:195},"本国特色生产");
structure("logistics","eco",375,{gold:230},"本国特色后勤");
structure("barracks","mil",560,{gold:300,food:80},"训练步兵、军医及鼓兵",{timber:true});
structure("rangeCamp","mil",430,{gold:230,food:45},"训练弓弩兵",{timber:true});
structure("stable","mil",460,{gold:250,food:65},"训练斥候与骑兵",{timber:true});
structure("workshop","mil",530,{gold:310,food:90},"制造攻城器",{timber:true});
structure("guild","mil",430,{gold:280},"本国特色军务");
structure("academy","mil",420,{gold:350},"研究军队战法 · 不提升建筑等级");
structure("wall","def",1180,{gold:45},"厚重墙体 · 阻挡通行",{block:true});
structure("gate","def",1280,{gold:165},"阻挡敌军，友军可通行",{block:true});
structure("tower","def",610,{gold:205},"重弩穿透前排 · 射程 260",{range:260,dmg:26,rate:1.25,piercing:true});
structure("ballista","def",450,{gold:245},"高速连射 · 射程 230",{range:230,dmg:11,rate:.36});
structure("beacon","def",320,{gold:160},"敌军接近时预警",{timber:true});
structure("barricade","def",240,{gold:50},"减速来敌，骑兵减速更久",{slowField:true,timber:true});
structure("trap","def",100,{gold:60},"敌军触发后造成 60 伤害",{trap:true});

// 只有建成后才生效、对全国起作用的建筑效果。游戏按名称找到是哪座建筑带来的。
const perkNames=["siegeHit","merit","bounty","burn","drill","forge","march","cheap","veteran","mend"];

// 单机训练栏和联机规则导出共用同一套兵营分配。
function trainingCamp(k){
 const d=Troops[k];
 return k==="worker"?"hq":d.camp||(d.horse?"stable":d.ranged?"rangeCamp":"barracks");
}

function nation(id,data){
 const need=(ok,text)=>{if(!ok)throw Error("nations/"+id+".js："+text)};
 need(!Nations[id],"代号重复");
 for(const k of ["name","crest","era","leader","colors","points","help","buildings","tech","campaign","ai"])need(data[k],"缺少 "+k);
 need(data.points.length===4,"points 要有四个词");need(data.campaign.length===5,"campaign 要有五关");
 const buildings={},perks={};
 for(const k of Object.keys(Structures)){
  const [name,rules]=data.buildings[k]||[];need(name,"缺少建筑 "+k);
  buildings[k]={...Structures[k],...rules,name};
  for(const p of perkNames)if(buildings[k][p])perks[p]=k;
 }
 const troops=[...commonTroops.filter(k=>!data.without?.includes(k)),...data.troops||[],"siege"];
 const corps=[...data.ai.corps,...data.ai.aides].map(v=>v[0]);
 for(const k of [...troops,data.leader,...corps])need(Troops[k],"没有兵种 "+k);
 for(const k of corps)need(troops.includes(k),"ai 里的 "+k+" 不是本国兵种");
 const unitNames=Object.fromEntries(Object.entries(Troops).map(([k,t])=>[k,data.units?.[k]||t.name]));
 Nations[id]={gold:740,food:440,bonus:{},...data,...data.colors,id,buildings,perks,troops,unitNames};
}
