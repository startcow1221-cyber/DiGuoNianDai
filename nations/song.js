troop("shenbi","神臂弩手","远射 · 破重甲",[114,76,310,52,6,2,236,92,1.8],{antiArmor:1.45,breaksShield:true,flat:true,post:true,relic:"arrows"});
troop("tuhuo","突火枪手","近距喷火 · 烧伤一片",[150,40,132,70,8,1,150,56,1.7],{gun:true,burns:true,splash:54,rush:true,post:true,relic:"spear"});
troop("zhentian","震天雷手","投雷炸开 · 范围伤害",[118,82,194,64,4,2,236,96,2.7],{bomb:true,splash:72,field:true});

nation("song",{
 name:"宋朝",crest:"宋",era:"王朝",leader:"tuhuo",
 colors:{color:"#3c5566",light:"#e2f1f2",cloth:"#5c7f88",dark:"#16252c",hud:"#3c5566"},
 points:["神臂破甲","突火喷焰","震雷轰击","砖城交子"],
 help:"宋城防生命多 15%。床子弩台射程 335，重矢穿过前排，可用投石车从射程外拆除。神臂弩手远射破重甲，突火枪手近距喷火会烧伤一片，尤其克制木构建筑。震天雷爆炸半径 72，投掷间隔 2.7 秒，适合轰击密集阵线。",
 foe:"qin",online:true,
 bonus:{fort:1.15},
 troops:["shenbi","tuhuo","zhentian"],
 units:{worker:"汴郊田夫",scout:"探马",infantry:"禁军刀牌手",swordsman:"手刀兵",pike:"素木枪手",ge:"棹刀手",guard:"步人甲士",cavalry:"钩枪轻骑",rider:"弓骑",archer:"步弓手",crossbow:"黄桦弩手",medic:"随军医者",drummer:"军鼓手",siege:"旋风炮"},
 buildings:{
  hq:["大内正殿"],house:["汴河人家"],grainvault:["常平仓"],goldvault:["钱帛库"],
  vault:["永丰圩田",{desc:"每秒 +0.8 粮 · 有限",income:{food:.8}}],
  logistics:["汴河漕埠",{desc:"每控制一座桥，每秒 +0.6 金 · 有限",toll:.6}],
  barracks:["禁军营",{desc:"训练步兵、医者及鼓手"}],rangeCamp:["弓弩射圃",{desc:"训练弓弩兵和火器兵"}],stable:["军马厩"],
  workshop:["军器监",{desc:"制造旋风炮 · 火器增伤 15%",forge:{who:["gun","zhentian"],x:1.15}}],
  guild:["益州交子务",{desc:"存款每 1000 金，每秒生 0.25 金，最多 0.8 · 有限",interest:[.00025,.8]}],
  academy:["武学"],wall:["包砖城垣"],gate:["里城门"],tower:["守城箭楼"],
  ballista:["床子弩台",{desc:"射程 335 · 重矢穿透两人",range:335,dmg:58,rate:2.05,hp:510,cost:{gold:360},piercing:true}],
  beacon:["望火楼",{desc:"视野 480 · 敌近示警 · 周围 220 友军减伤 8%",watch:[480,"望火楼"],cover:[220,.92]}],
  barricade:["拒马枪"],trap:["覆薪陷坑"]
 },
 tech:{
  atk:{name:"神臂火药",desc:"弩兵和火器增伤 20%",who:["bolt","gun","zhentian"]},
  def:{name:"步人重甲",desc:"近战步兵受伤减少 15%",who:"foot",guard:.85}
 },
 campaign:["汴京誓师","圩田足食","砖城固守","火器破垒","渡河决胜"],
 ai:{corps:[["shenbi",26],["tuhuo",24],["zhentian",32],["crossbow",46],["guard",44],["cavalry",52]],aides:[["drummer",45]]}
});
