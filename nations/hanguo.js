troop("xizi","溪子弩手","射程最远 · 破重甲",[112,76,350,56,6,2,222,88,1.65],{antiArmor:1.45,breaksShield:true,flat:true,post:true,relic:"arrows"});
troop("juezhang","蹶张士","重矢穿透两人",[140,148,276,42,8,2,285,118,2.8],{antiArmor:1.45,pierce:true,breaksShield:true,flat:true,relic:"arrows"});
troop("smith","冶匠","周围步兵和弩兵攻击 +10%",[115,0,135,72,0,1,108,44,1.4],{act:["forge",1.4],aura:{who:["foot","bolt"],hit:[1.1,1.2,1.4]}});

nation("hanguo",{
 name:"韩国",crest:"韩",era:"战国",leader:"xizi",
 colors:{color:"#5b6b2f",light:"#ffe3a0",cloth:"#6a7c3a",dark:"#28351a",hud:"#56682e"},
 points:["溪子远射","蹶张穿甲","冶匠砺兵","阳翟通商"],
 help:"韩弩兵增伤 8%。溪子弩手射程 350，在弓弩中最远，蹶张士一箭能穿透两人，冶匠让周围步兵和弩兵增伤 10%。",
 foe:"qin",online:true,
 bonus:{hit:{who:"bolt",x:1.08}},
 bolts:true,
 troops:["xizi","juezhang","smith"],
 units:{worker:"阳翟田夫",scout:"成皋候骑",infantry:"新郑盾卒",swordsman:"棠溪剑士",pike:"长矛卒",ge:"铜戈卒",guard:"执戟卫",cavalry:"宜阳轻骑",rider:"游弓骑",archer:"洧水弓手",crossbow:"轻弩卒",medic:"行医",drummer:"军鼓卒",siege:"连弩车"},
 buildings:{
  hq:["新郑王宫"],house:["洧水民舍"],grainvault:["粟仓"],goldvault:["布币库"],
  vault:["后端湾范窑",{desc:"每秒 +0.6 金 · 有限",income:{gold:.6}}],
  logistics:["少府辎车院",{desc:"射场训练加快 25%",drill:{x:1.25,camp:"rangeCamp"}}],
  barracks:["执戟营",{desc:"训练步兵、行医、军鼓卒及冶匠"}],rangeCamp:["溪子射场"],stable:["宜阳马厩"],
  workshop:["仓城冶坊",{desc:"制造连弩车 · 全军增伤 5%",forge:{who:"all",x:1.05}}],
  guild:["阳翟商市",{desc:"每座产业每秒 +0.08 金，最多算 6 座 · 有限",market:.08}],
  academy:["申子学堂"],wall:["新郑城垣"],gate:["郑北门"],tower:["候楼"],
  ballista:["劲弩台",{desc:"高速连射 · 射程 245",range:245}],
  beacon:["成皋烽候",{desc:"视野 450 · 敌近示警 · 周围 240 敌军受伤 +8%",watch:[450,"烽候"],mark:[240,1.08]}],
  barricade:["交木拒马"],trap:["覆草陷坑"]
 },
 tech:{
  atk:{name:"时力距来",desc:"全部弩兵增伤 20%",who:"bolt"},
  def:{name:"申子之术",desc:"弓弩兵受伤减少 15%",who:"ranged",guard:.85}
 },
 campaign:["新郑誓师","范窑足器","成皋固守","劲弩破垒","决胜渡口"],
 ai:{corps:[["crossbow",24],["xizi",26],["juezhang",36],["guard",46],["cavalry",50],["ge",52]],aides:[["smith",30],["drummer",45]]}
});
