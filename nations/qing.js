troop("bayala","巴牙喇","精锐重甲 · 每 7 秒一次进击",[364,52,58,68,30,2,204,84,1.1],{heavy:true,strike:{every:7,x:2.3,clip:["press",1.2],text:"进击"},rush:true,relic:"spear"});
troop("niaoqiang","鸟枪手","超远射 · 慢装填",[116,121,338,55,6,2,256,98,2.05],{gun:true,antiArmor:1.6,breaksShield:true,post:true,relic:"spear"});
troop("suolun","索伦骑射","骑射更远 · 射完后撤",[176,38,224,134,6,2,206,90,1.35],{horse:true,bow:true,kite:true,relic:"bow"});

nation("qing",{
 name:"清朝",crest:"清",era:"王朝",leader:"bayala",
 colors:{color:"#c4860f",light:"#fff4cf",cloth:"#c78c18",dark:"#14203a",hud:"#a8720c"},
 points:["护军进击","鸟枪破甲","索伦远射","红衣巨炮"],
 help:"清弓手和骑射手伤害多 12%。巴牙喇披重甲，每 7 秒打出 2.3 倍重击。鸟枪手射程 338，专破重甲，装填需 2.05 秒，索伦骑射比一般骑射手射得更远，射完就退。攻城用火炮，弹道平直。",
 foe:"qin",online:true,cannon:true,
 bonus:{hit:{who:["archer","rider","suolun"],x:1.12}},
 without:["crossbow"],troops:["lancer","bayala","niaoqiang","suolun"],
 units:{worker:"关外庄户",scout:"巡边哨骑",infantry:"旗营刀牌兵",swordsman:"腰刀手",pike:"长枪兵",ge:"长柄刀兵",guard:"披甲斧兵",cavalry:"轻装刀骑",lancer:"披甲枪骑",rider:"八旗弓骑",archer:"步射手",medic:"随营医士",drummer:"营鼓手",siege:"红衣炮"},
 buildings:{
  hq:["盛京大政殿"],house:["关外口袋房"],grainvault:["京仓仓廒"],goldvault:["户部银库"],
  vault:["南苑鹿场",{desc:"每秒 +0.75 粮 · 有限",income:{food:.75}}],
  logistics:["通州漕埠",{desc:"粮饷充足 · 全军训练加快 10%",drill:{x:1.1}}],
  barracks:["旗营帐阵",{desc:"训练步兵、医士、鼓手及巴牙喇"}],rangeCamp:["鸟枪操场",{desc:"训练步射手和鸟枪手"}],
  stable:["上驷院马厩",{desc:"训练轻骑、枪骑、弓骑及索伦骑射"}],
  workshop:["铸炮作坊",{desc:"制造红衣炮 · 攻城伤害 +40%",siegeHit:1.4}],
  guild:["八旗议事亭",{desc:"每击败一人得 5 金",bounty:5}],
  academy:["射殿",{desc:"研究科技 · 士兵获得经验 +20%",veteran:1.2}],
  wall:["京师砖城"],gate:["正阳门"],tower:["城垣箭楼"],
  ballista:["城防炮台",{desc:"发炮轰击 · 射程 265 · 炸伤一片",range:265,dmg:38,rate:1.65,gun:true,splash:36,muzzle:[62,48]}],
  beacon:["边卡瞭台",{desc:"视野 500 · 敌近示警 · 周围 220 楼台射速 +12%",watch:[500,"瞭台"],volley:[220,1.12]}],
  barricade:["营前拒马"],trap:["覆草陷坑"]
 },
 tech:{
  atk:{name:"弓马火器",desc:"弓手、骑射和鸟枪增伤 20%",who:["archer","rider","suolun","gun"]},
  def:{name:"铜钉棉甲",desc:"近战步兵和骑兵受伤减少 10%",who:["foot","horse"],guard:.9}
 },
 campaign:["盛京誓师","南苑储粮","边卡守台","红衣破垒","木兰决胜"],
 ai:{armor:"niaoqiang",corps:[["bayala",26],["niaoqiang",24],["suolun",30],["lancer",50],["cavalry",50]],aides:[["drummer",45]]}
});
