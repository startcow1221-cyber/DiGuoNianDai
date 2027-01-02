troop("yulin","羽林骑","精锐冲锋 · 破射手",[344,67,50,150,21,2,258,102,1.2],{horse:true,charge:2.3,dash:["charge",.83],hunter:true,relic:"spear"});
troop("dahuang","大黄弩手","远射 · 破重甲",[118,83,304,54,6,2,232,90,1.8],{antiArmor:1.55,breaksShield:true,flat:true,post:true,relic:"arrows"});
troop("tuntian","屯田卒","驻守时每秒产 0.25 粮",[182,24,50,80,10,1,84,32,1],{farm:.25,act:["till",1.4],rush:true,post:true,relic:"spear"});

nation("hanchao",{
 name:"汉朝",crest:"汉",era:"王朝",leader:"yulin",
 colors:{color:"#8c1c2a",light:"#ffe4ab",cloth:"#86202e",dark:"#1f080e",hud:"#8c1c2a"},
 points:["羽林突骑","大黄远射","屯田戍边","平准通马"],
 help:"汉骑兵生命多 10%。羽林骑冲锋伤害 2.1 倍，擅长突袭射手，大黄弩手远射破重甲，屯田卒驻守时会耕作产粮，产量计入有限储备。",
 foe:"qin",online:true,
 bonus:{hp:{who:"horse",x:1.1}},
 troops:["yulin","dahuang","tuntian"],
 units:{worker:"关中田夫",scout:"边郡候骑",infantry:"长安盾卒",swordsman:"环刀卒",pike:"长矛卒",ge:"钩戟卒",guard:"执戟卫",cavalry:"河西轻骑",rider:"六郡骑射",archer:"材官弓手",crossbow:"材官弩手",medic:"军医",drummer:"军鼓卒",siege:"抛石机"},
 buildings:{
  hq:["未央前殿"],house:["关中里宅"],grainvault:["太仓"],goldvault:["五铢钱库"],
  vault:["古荥铁官",{desc:"每秒 +0.4 金 · 有限 · 近战步兵增伤 6%",income:{gold:.4},forge:{who:"foot",x:1.06}}],
  logistics:["悬泉邮",{desc:"全军移动加快 7%",march:1.07}],
  barracks:["北军营",{desc:"训练步兵、军医、鼓卒及屯田卒"}],rangeCamp:["材官射圃"],stable:["太仆厩"],
  workshop:["考工室",{desc:"制造抛石机 · 攻城伤害 +15%",siegeHit:1.15}],
  guild:["平准署",{desc:"训练骑兵便宜 15%",cheap:{who:"horse",gold:.85,food:.85}}],
  academy:["太学"],wall:["长安城垣"],gate:["三道城门"],tower:["塞垣望楼"],ballista:["强弩台"],
  beacon:["河西烽燧",{desc:"视野 500 · 敌近示警 · 周围 220 楼台射速 +12%",watch:[500,"烽燧"],volley:[220,1.12]}],
  barricade:["缚木拒马"],trap:["伏桩陷坑"]
 },
 tech:{
  atk:{name:"材官蹶张",desc:"弩兵和弓手增伤 20%",who:["bolt","archer"]},
  def:{name:"铁札玄甲",desc:"全军受伤减少 8%",who:"all",guard:.92}
 },
 campaign:["长安誓师","铁官足器","河西守塞","破垒开边","封狼居胥"],
 ai:{corps:[["yulin",22],["dahuang",30],["tuntian",24],["cavalry",40],["crossbow",40],["guard",50]],aides:[["drummer",45]]}
});
