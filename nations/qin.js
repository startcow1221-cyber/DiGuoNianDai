troop("elite","锐士","重甲突击",[322,63,43,89,29,2,240,100,.85],{heavy:true,relic:"blade"});
troop("heavybow","强弩兵","对重甲 1.65 倍",[133,124,326,44,8,2,270,112,2.45],{antiArmor:1.65,breaksShield:true,flat:true,relic:"arrows"});

nation("qin",{
 name:"秦国",crest:"秦",era:"战国",leader:"elite",
 colors:{color:"#232931",light:"#f3d89b",cloth:"#284049",dark:"#0d171e",hud:"#22655e"},
 points:["步兵靠拢","结阵减伤","强弩破甲","重骑冲锋"],
 help:"秦步兵相距 74 以内减伤 10%。锐士披甲突击，强弩对重甲造成 1.65 倍伤害，军功府随击败人数增伤。",
 foe:"chu",online:true,south:true,
 bonus:{hp:{who:"infantry",x:1.15},buildSpeed:1.2},
 formation:.9,lamps:[.449,.37,12],straightFlag:true,
 troops:["elite","heavybow","lancer"],
 buildings:{
  hq:["秦王宫"],house:["秦人民居"],grainvault:["官仓"],goldvault:["府库"],
  vault:["屯田所",{desc:"周围 320 农夫采集加快 40%",gatherNear:[320,1.4]}],
  logistics:["工役署",{desc:"周围 320 施工维修快 35%",buildNear:[320,1.35]}],
  barracks:["锐士营"],rangeCamp:["强弩署"],stable:["战马苑"],
  workshop:["攻城工坊",{desc:"制造投石车 · 攻城伤害 +20%",siegeHit:1.2}],
  guild:["军功府",{desc:"每击败 5 人，军队增伤 3%，上限 15%",merit:[5,.03,5]}],
  academy:["工官府"],wall:["夯土长城"],gate:["秦关"],tower:["重弩楼"],ballista:["连弩台"],
  beacon:["烽燧台",{desc:"视野 485 · 敌军接近时预警",watch:[485,"烽燧"]}],
  barricade:["拒马"],trap:["陷阱"]
 },
 tech:{
  atk:{name:"强弩机括",desc:"弩兵增伤 20%",who:["crossbow","heavybow"]},
  def:{name:"行军工法",desc:"近战步兵减伤 15%",who:"foot",guard:.85}
 },
 campaign:["南渡先声","屯粮固本","护卫军营","拔除箭楼","玄甲东征"],
 ai:{corps:[["heavybow",36],["elite",40],["lancer",46],["crossbow",34],["guard",48],["ge",45]],aides:[["drummer",45]]}
});
