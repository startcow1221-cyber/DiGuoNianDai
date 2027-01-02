troop("shenji","鸟铳手","重甲 1.8 倍 · 慢装填",[118,134,300,57,6,2,270,108,2.15],{gun:true,antiArmor:1.8,breaksShield:true,post:true,relic:"spear"});
troop("guanning","关宁铁骑","骑枪破阵 · 畏拒骑",[560,94,62,129,42,4,445,185,1.4],{horse:true,heavy:true,charge:2.5,breakthrough:5,dash:["charge",.9],hunter:true,relic:"spear"});
troop("sanyan","三眼铳骑","骑马连放三响",[214,46,182,120,10,2,258,98,2.35],{horse:true,gun:true,shots:3,relic:"spear"});
troop("langxian","狼筅手","长筅拦阻 · 打中减速",[206,24,76,62,11,1,112,45,1.2],{hobble:{time:1.5},brace:true,vsHorse:1.6,stopsCharge:true,rush:true,post:true,relic:"spear"});
troop("tengpai","藤牌手","蹲身挡箭 · 箭伤减半",[192,21,40,86,8,1,104,42,.95],{shield:true,block:.45,rush:true,relic:"shield"});

nation("ming",{
 name:"明朝",crest:"明",era:"王朝",leader:"shenji",
 colors:{color:"#b3231f",light:"#ffe39a",cloth:"#a8262a",dark:"#101c33",hud:"#a3211f"},
 points:["鸟铳齐射","三眼连放","狼筅拒骑","鸳鸯结阵"],
 help:"关宁铁骑直线助跑后首击 2.5 倍，可撞散至多 5 名敌军，怕长矛与狼筅。明军近战步兵靠拢时受伤减少 8%。鸟铳手对重甲伤害 1.8 倍，装填需 2.15 秒，三眼铳骑骑马连放三响，狼筅手打中会让敌人减速，藤牌手挡箭最好。攻城用火炮，弹道平直。",
 foe:"qin",online:true,cannon:true,
 formation:.92,
 without:["crossbow"],troops:["shenji","guanning","sanyan","langxian","tengpai"],
 units:{worker:"京畿农夫",scout:"夜不收",infantry:"长牌兵",swordsman:"腰刀手",pike:"长枪手",ge:"镋钯手",guard:"长刀卫",cavalry:"蓟镇刀骑",rider:"弓马手",archer:"步弓手",medic:"随营医士",drummer:"金鼓手",siege:"将军炮"},
 buildings:{
  hq:["奉天殿"],house:["京畿瓦舍"],grainvault:["通州漕仓"],goldvault:["太仓银库"],
  vault:["银作局",{desc:"每秒 +0.55 金 · 有限",income:{gold:.55}}],
  logistics:["张家湾漕埠",{desc:"每秒 +0.4 粮、+0.2 金 · 有限",income:{food:.4,gold:.2}}],
  barracks:["五军营",{desc:"训练步兵、医士、鼓手、狼筅手及藤牌手"}],
  rangeCamp:["神机营",{desc:"训练步弓手和鸟铳手 · 训练加快 12%",drill:{x:1.12,camp:"rangeCamp"}}],
  stable:["边军马厩",{desc:"训练关宁铁骑、轻骑、骑射及三眼铳骑"}],
  workshop:["军器局",{desc:"将军炮攻城 +25% · 火铳增伤 10%",siegeHit:1.25,forge:{who:"gun",x:1.1}}],
  guild:["密云马市",{desc:"训练骑兵便宜 12%",cheap:{who:"horse",gold:.88,food:.88}}],
  academy:["京卫武学"],wall:["蓟镇边墙"],gate:["京城券门"],tower:["京城箭楼"],
  ballista:["城头炮台",{desc:"发炮轰击 · 射程 310 · 范围轰击 · 装填慢",range:310,dmg:68,rate:2.7,gun:true,splash:51,cost:{gold:355}}],
  beacon:["蓟镇空心敌台",{desc:"视野 480 · 敌近示警 · 周围 220 友军减伤 8%",watch:[480,"敌台"],cover:[220,.92]}],
  barricade:["连环拒马"],trap:["覆草陷坑"]
 },
 tech:{
  atk:{name:"神机火药",desc:"火铳和火炮增伤 20%",who:["gun","siege"]},
  def:{name:"布面铁甲",desc:"全军受伤减少 8%",who:"all",guard:.92}
 },
 campaign:["北京誓师","漕运足饷","蓟镇守台","火炮破垒","鸳鸯决胜"],
 ai:{armor:"shenji",corps:[["guanning",28],["shenji",22],["langxian",26],["tengpai",26],["sanyan",34],["cavalry",50],["guard",55]],aides:[["drummer",45]]}
});
