troop("xuanjia","玄甲骑","具装重骑 · 突阵",[500,86,50,126,38,3,348,148,1.3],{horse:true,heavy:true,charge:2.25,dash:["charge",.66],relic:"spear"});
troop("modao","陌刀手","横扫一片 · 克骑兵",[268,47,60,60,16,2,216,92,1.6],{vsHorse:2,sweep:[60,.64],stopsCharge:true,rush:true,post:true,relic:"blade"});
troop("tiaodang","跳荡","每 8 秒一次先登重击",[146,29,40,100,6,1,130,52,.9],{strike:{every:8,x:2,clip:["rush",.82],text:"先登"},relic:"blade"});

nation("tang",{
 name:"唐朝",crest:"唐",era:"王朝",leader:"xuanjia",
 colors:{color:"#d2471c",light:"#ffe7ae",cloth:"#c8481f",dark:"#3a130a",hud:"#b83c18"},
 points:["玄甲冲阵","陌刀如墙","跳荡先登","丝路通商"],
 help:"唐骑兵伤害多 6%。玄甲骑冲锋伤害 2.25 倍，重甲怕强弩和火铳。陌刀手横扫敌阵，对骑兵伤害翻倍，跳荡跑得快，每隔几秒打出一次重击。",
 foe:"qin",online:true,
 bonus:{hit:{who:"horse",x:1.06}},
 troops:["xuanjia","modao","tiaodang"],
 units:{worker:"关中田夫",scout:"安西候骑",infantry:"长安盾兵",swordsman:"横刀手",pike:"长枪手",ge:"钩戟手",guard:"执钺卫",cavalry:"陇右轻骑",rider:"飞骑射手",archer:"长弓手",crossbow:"伏远弩手",medic:"随军医工",drummer:"军鼓手",siege:"抛车"},
 buildings:{
  hq:["大明宫"],house:["长安坊宅"],grainvault:["含嘉仓"],goldvault:["通宝库"],
  vault:["郑白渠水碾",{desc:"每秒 +0.5 粮 · 有限 · 周围农夫采集快 12%",income:{food:.5},gatherNear:[220,1.12]}],
  logistics:["关中驿",{desc:"全军移动加快 6%",march:1.06}],
  barracks:["折冲府营",{desc:"训练步兵、医工、鼓手、陌刀手及跳荡"}],rangeCamp:["弓弩教场"],stable:["陇右马厩",{desc:"训练轻骑、骑射及玄甲骑"}],
  workshop:["军器监",{desc:"制造抛车 · 陌刀、横刀和跳荡增伤 8%",forge:{who:["modao","swordsman","tiaodang"],x:1.08}}],
  guild:["西市绢行",{desc:"每座产业每秒 +0.1 金，最多算 6 座 · 有限",market:.1}],
  academy:["国子监",{desc:"研究科技 · 士兵获得经验 +20%",veteran:1.2}],
  wall:["长安城垣"],gate:["明德门"],tower:["戍楼"],ballista:["伏远弩台"],
  beacon:["安西烽堠",{desc:"视野 520 · 敌近示警 · 周围 220 友军增伤 6%",watch:[520,"烽堠"],rally:[220,1.06]}],
  barricade:["连桩拒马"],trap:["覆席陷坑"]
 },
 tech:{
  atk:{name:"百炼横刀",desc:"近战步兵增伤 20%",who:"foot"},
  def:{name:"明光铠",desc:"近战步兵和骑兵受伤减少 10%",who:["foot","horse"],guard:.9}
 },
 campaign:["长安誓师","渠碾丰粮","安西守堠","先登破垒","直捣王城"],
 ai:{corps:[["xuanjia",30],["modao",22],["tiaodang",28],["cavalry",42],["crossbow",44],["guard",50]],aides:[["drummer",45]]}
});
