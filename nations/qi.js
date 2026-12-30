troop("jiji","技击士","每 6 秒一次重击",[248,48,41,94,17,1,170,70,.8],{strike:{every:6,x:2.25,clip:["bash",.7],text:"技击"},relic:"blade",post:true});
troop("shore","海防射手","长弓远射 · 迟滞骑兵",[96,37,252,76,3,1,155,60,1.3],{hobble:{time:1.15,who:"horse"},relic:"bow",field:true,post:true});
troop("porter","盐运役","周围射手与投石车攻速 +15%",[110,0,130,74,0,1,95,40,1.3],{act:["weigh",1.4],aura:{who:"ranged",rate:[1.15,1.22,1.3]}});

nation("qi",{
 name:"齐国",crest:"齐",era:"战国",leader:"jiji",
 colors:{color:"#176b6b",light:"#ffdf9a",cloth:"#1f7470",dark:"#0b3036",hud:"#1d5a80"},
 points:["技击重击","海防远射","鱼盐富国","斩敌得金"],
 help:"齐技击士每 6 秒一次重击，造成 2.25 倍伤害。海防射手射中骑兵可使其减速，盐运役让周围射手与投石车攻速加快 15%。",
 foe:"qin",online:true,
 bonus:{gather:1.1},
 troops:["jiji","shore","porter"],
 units:{worker:"淄田农夫",swordsman:"市卫",infantry:"闾盾卒",pike:"长铍手",ge:"钩戈手",guard:"临淄甲卒",archer:"海隅弓手",crossbow:"蹶弩手",scout:"驿骑",cavalry:"淄水轻骑",rider:"游射骑",medic:"随军医工",drummer:"即墨鼓手"},
 buildings:{
  hq:["临淄宫"],house:["里坊民舍"],grainvault:["粟廪"],goldvault:["刀币市"],
  vault:["鱼盐场",{income:{food:.6,gold:.2},desc:"每秒 +0.6 粮 +0.2 金 · 有限"}],
  logistics:["转输院",{desc:"全部营地训练加快 15%",drill:{x:1.15}}],
  barracks:["技击场"],rangeCamp:["习射圃"],stable:["淄水马舍"],
  workshop:["铸兵坊",{desc:"制造投石车 · 近战步兵增伤 10%",forge:{who:"foot",x:1.1}}],
  guild:["赏功署",{desc:"每击败 1 名敌军得 8 金",bounty:8}],
  academy:["稷下学宫"],wall:["齐长城"],gate:["穆陵关"],tower:["望海楼"],ballista:["强弩台"],
  beacon:["即墨警鼓",{desc:"视野 400 · 敌近示警 · 周围 200 友军增伤 10%",watch:[400,"警鼓"],rally:[200,1.1]}],
  barricade:["交木拒马"],trap:["覆苇陷坑"]
 },
 tech:{
  atk:{name:"考工弓法",desc:"弓弩海防增伤 20%",who:["archer","crossbow","shore"]},
  def:{name:"稷下兵法",desc:"全军受箭矢伤害减少 15%",who:"all",from:"arrow",guard:.85}
 },
 campaign:["临淄誓师","鱼盐足军","长城坚守","破关东进","稷下定策"],
 ai:{corps:[["jiji",20],["shore",26],["crossbow",36],["guard",44],["cavalry",48],["ge",50]],aides:[["porter",30],["drummer",45]]}
});
