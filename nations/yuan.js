troop("qiexue","怯薛","亲卫重骑 · 不受迟滞",[450,78,54,128,34,3,314,136,1.25],{horse:true,heavy:true,charge:2,dash:["charge",.84],steadfast:true,relic:"spear"});
troop("chong","手铳手","近距轰击 · 破重甲",[150,97,163,66,8,1,182,70,1.95],{gun:true,antiArmor:1.7,breaksShield:true,rush:true,post:true,relic:"spear"});
troop("huihui","回回炮匠","周围攻城器攻速 +25%",[122,0,140,72,0,1,112,46,1.4],{act:["direct",1.4],aura:{who:"siege",rate:[1.25,1.35,1.5]}});

nation("yuan",{
 name:"元朝",crest:"元",era:"王朝",leader:"qiexue",
 colors:{color:"#1c4c92",light:"#ffe0a6",cloth:"#20529a",dark:"#0c1a33",hud:"#1c4c92"},
 points:["怯薛冲阵","骑射游走","手铳破甲","回回巨炮"],
 help:"元骑兵移动加快 6%，骑射手伤害多 25%，射完会后撤。怯薛重甲冲阵，不会被减速，手铳手对重甲伤害 1.7 倍，但射程只有 163，回回炮匠站在攻城器旁边，会让它们打得更快。",
 foe:"qin",online:true,
 bonus:{speed:{who:"horse",x:1.06},hit:{who:"rider",x:1.25}},skirmish:true,
 without:["crossbow"],troops:["lancer","qiexue","chong","huihui"],
 units:{worker:"大都农户",scout:"探骑",infantry:"汉军刀盾卒",swordsman:"腰刀手",pike:"长枪卒",ge:"长柄刀手",guard:"宿卫斧士",cavalry:"轻装刀骑",lancer:"披甲矛骑",rider:"蒙古骑射",archer:"汉军弓手",medic:"军医",drummer:"战鼓手",siege:"回回炮"},
 buildings:{
  hq:["大都宫阙"],house:["大都小院"],grainvault:["常平义仓"],goldvault:["金银库"],
  vault:["通惠河闸",{desc:"每秒 +0.4 粮、+0.25 金 · 有限",income:{food:.4,gold:.25}}],
  logistics:["站赤驿院",{desc:"全军移动加快 8%",march:1.08}],
  barracks:["宿卫营",{desc:"训练步兵、军医、鼓手及回回炮匠"}],rangeCamp:["角弓射圃",{desc:"训练弓手和手铳手"}],
  stable:["牧马厩",{desc:"训练轻骑、骑射、矛骑及怯薛"}],
  workshop:["回回炮作坊",{desc:"制造回回炮 · 攻城伤害 +20%",siegeHit:1.2}],
  guild:["交钞铺",{desc:"全军训练少花 6% 金",cheap:{who:"all",gold:.94,food:1}}],
  academy:["简仪台"],wall:["大都土城"],gate:["大都城门"],tower:["城上箭楼"],ballista:["守城弩台"],
  beacon:["齐政鼓楼",{desc:"视野 460 · 击鼓示警 · 周围 220 友军增伤 6%",watch:[460,"鼓楼"],rally:[220,1.06]}],
  barricade:["交木拒马"],trap:["覆草陷坑"]
 },
 tech:{
  atk:{name:"角弓劲射",desc:"骑兵和弓手增伤 20%",who:["horse","archer"]},
  def:{name:"宿卫札甲",desc:"骑兵和近战步兵受伤减少 10%",who:["horse","foot"],guard:.9}
 },
 campaign:["大都誓师","通惠漕粮","站赤传警","回回破城","铁骑决胜"],
 ai:{armor:"chong",corps:[["qiexue",24],["chong",20],["rider",34],["lancer",50],["cavalry",44],["guard",60]],aides:[["drummer",45],["huihui",60]]}
});
