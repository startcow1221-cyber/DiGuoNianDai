troop("phoenix","凤羽卫","快速连斩",[284,51,42,116,17,2,225,90,.65],{relic:"blade"});
troop("chuVolley","连弩兵","连发双矢",[128,29,190,85,5,2,212,86,.94],{shots:2,breaksShield:true,flat:true,ambush:true,art:"repeater",relic:"arrows"});
troop("fire","火箭兵","引燃木构",[96,30,221,74,3,1,155,65,1.24],{burns:true,bow:true,ambush:true,relic:"bow"});
troop("banner","凤旗兵","周围减伤 18%",[136,0,142,68,0,1,120,60,1],{act:["signal",1],aura:{ward:[.18,.28,.42]},relic:"banner"});
troop("marine","水军","近河作战增伤 30%",[210,33,63,83,14,1,138,56,1],{camp:"workshop",nearRiver:1.3,art:"pike",relic:"spear"});

nation("chu",{
 name:"楚国",crest:"楚",era:"战国",leader:"phoenix",
 colors:{color:"#9e2526",light:"#ffcc95",cloth:"#a33b26",dark:"#421416",hud:"#994535"},
 points:["林中伏击","火箭烧营","骑射游击","凤旗护军"],
 help:"楚步射林中增伤 25%、减伤 20%，待命 1.5 秒可伏击，出击两秒内首击增伤 60%。凤羽卫擅长快速连斩，骑射推进时射后退避，火箭点燃木构。",
 foe:"qin",online:true,
 bonus:{hit:{who:"bow",x:1.15}},
 woods:{hit:1.25,guard:.8},skirmish:true,lamps:[.415,.33,15],chuStyle:true,
 troops:["phoenix","chuVolley","fire","banner","marine"],
 buildings:{
  hq:["楚王宫"],house:["楚人民居"],
  grainvault:["稻田",{hp:290,income:{food:.48},desc:"每秒 +0.48 粮 · 有限"}],goldvault:["商市",{hp:320}],
  vault:["渔场",{desc:"临河建造 · 每秒 +0.6 粮 · 有限",income:{food:.6},waterside:true}],
  logistics:["药庐",{desc:"每秒为周围 210 内伤兵恢复 4 生命",heal:[210,4]}],
  barracks:["楚卒营"],rangeCamp:["射艺营"],stable:["骑射营"],
  workshop:["水寨",{desc:"临河建造 · 训练水军、投石车，箭守河岸",waterside:true,range:270,dmg:16,rate:1.3}],
  guild:["火油坊",{desc:"强化火箭兵、火箭楼和火油台，灼烧延长 2 秒",burn:4}],
  academy:["百工坊"],
  wall:["木石寨墙",{hp:720,cost:{gold:28},desc:"轻质木寨 · 快速施工",timber:true,quick:1.3}],
  gate:["楚关",{hp:880,cost:{gold:110},timber:true}],
  tower:["火箭楼",{hp:450,dmg:13,rate:1,cost:{gold:155},incendiary:true,piercing:false,timber:true,desc:"点燃目标 · 射程 260"}],
  ballista:["火油台",{hp:360,dmg:19,rate:1.7,splash:52,range:190,incendiary:true,cost:{gold:205},desc:"范围灼烧 · 射程 190"}],
  beacon:["林间伏营",{desc:"周围 145 隐蔽待命步兵，近敌或攻击显形",hide:145}],
  barricade:["拒马"],trap:["陷阱"]
 },
 tech:{
  atk:{name:"引弓术",desc:"弓骑火箭增伤 20%",who:["archer","chuVolley","fire","rider"]},
  def:{name:"轻装疾行",desc:"军队移动加快 12%",speed:1.12}
 },
 campaign:["北桥争渡","江畔积粟","烽火连营","火破城关","凤鸣河谷"],
 ai:{corps:[["fire",36],["phoenix",40],["rider",46],["chuVolley",34],["guard",48],["ge",45],["marine",55]],aides:[["drummer",45],["banner",48]],flank:true}
});
