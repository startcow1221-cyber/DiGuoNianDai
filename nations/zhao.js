troop("border","诱骑","投矛后撤 · 命中减速",[190,43,166,156,9,2,185,76,1.2],{horse:true,kite:true,hobble:{time:.85},hunter:true,relic:"spear"});
troop("remount","牧马役","周围骑兵加速并恢复生命",[150,0,162,156,0,2,130,60,1.25],{horse:true,act:["lead",1.25],aura:{who:"horse",speed:[1.1,1.13,1.16],heal:[4,8,16]}});
troop("beaconer","候火卒","望得远 · 照出的敌军受伤 +10%",[118,0,135,72,0,1,100,42,1.45],{act:["warn",1.45],sight:420,mark:[230,[1.1,1.14,1.18]]});

nation("zhao",{
 name:"赵国",crest:"赵",era:"战国",leader:"rider",
 colors:{color:"#6a2f63",light:"#ffe0a6",cloth:"#743a6b",dark:"#2b1630",hud:"#6a2f63"},
 points:["胡服骑射","铁骑冲阵","烽火照敌","边市通商"],
 help:"赵骑兵移动快 8%、生命多 15%、伤害高 10%。诱骑投矛后撤并使敌军减速 0.85 秒，牧马役让周围骑兵加速 10%、每秒恢复 4 生命，候火卒照出周围 230 内敌军，使其受伤增加 10%，也能照破埋伏。",
 foe:"qin",online:true,
 bonus:{speed:{who:"horse",x:1.08},hp:{who:"horse",x:1.15},hit:{who:"horse",x:1.1}},
 without:["drummer"],troops:["lancer","border","remount","beaconer"],
 units:{worker:"漳水农夫",infantry:"邯郸盾卒",swordsman:"城门剑士",pike:"漳岸矛手",ge:"边戈卒",guard:"百金士",archer:"雁门弓手",crossbow:"关塞弩手",scout:"代北候骑",rider:"代地骑射",cavalry:"云中突骑",lancer:"上党冲骑",medic:"行医"},
 buildings:{
  hq:["邯郸王宫"],house:["漳水民舍"],grainvault:["代粟仓"],goldvault:["布币市"],
  vault:["北牧场",{income:{food:.5},desc:"每秒 +0.5 粮 · 有限 · 马厩训练加快 20%",drill:{x:1.2,camp:"stable"}}],
  logistics:["辎车院",{desc:"全军移动加快 6%",march:1.06}],
  barracks:["百金营",{desc:"训练步兵、行医及候火卒"}],rangeCamp:["彀士场"],stable:["原阳马厩"],
  workshop:["邯郸铁坊",{desc:"制造投石车 · 骑兵增伤 12%",forge:{who:"horse",x:1.12}}],
  guild:["马市",{desc:"每控制一座桥，每秒 +0.6 金 · 有限",toll:.6}],
  academy:["丛台讲武堂"],wall:["阴山塞垣"],gate:["高阙塞"],tower:["边候楼"],ballista:["塞上弩台"],
  beacon:["代北烽燧",{desc:"视野 460 · 敌近示警 · 周围 220 楼台射速 +15%",watch:[460,"烽燧"],volley:[220,1.15]}],
  barricade:["系木拒马"],trap:["覆草陷坑"]
 },
 tech:{
  atk:{name:"胡服骑射",desc:"骑射诱骑弓手增伤 20%",who:["rider","border","archer"]},
  def:{name:"代北备边",desc:"全部骑兵减伤 12%",who:"horse",guard:.88}
 },
 campaign:["邯郸誓师","漳水屯粮","代北守营","破塞拔楼","龙台决胜"],
 ai:{corps:[["cavalry",24],["border",28],["rider",34],["lancer",38],["crossbow",40],["guard",46]],aides:[["remount",32],["beaconer",38]]}
});
