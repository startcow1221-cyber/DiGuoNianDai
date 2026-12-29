troop("wuzu","魏武卒","重甲前锋 · 不受迟滞",[392,48,44,66,38,2,226,92,1.1],{heavy:true,steadfast:true,rush:true,post:true,relic:"spear"});
troop("cangtou","苍头","便宜 · 同伴越多打得越狠",[106,14,32,94,2,1,46,18,.8],{swarm:[70,.06,3],rush:true,relic:"blade"});
troop("fenji","奋击","每 7 秒一次冲阵重击",[210,50,42,98,11,2,186,76,.9],{strike:{every:7,x:1.9,clip:["onslaught",.82],text:"奋击"},relic:"blade"});

nation("wei",{
 name:"魏国",crest:"魏",era:"战国",leader:"wuzu",
 colors:{color:"#7c4a22",light:"#ffe6b4",cloth:"#92602f",dark:"#2b180c",hud:"#7c4a22"},
 points:["武卒重装","苍头成群","奋击破阵","平籴足食"],
 help:"魏盾兵、重甲兵和武卒生命多 8%。武卒不受迟滞，苍头便宜，身边同伴越多打得越狠，奋击每 7 秒一次冲阵，伤害 1.9 倍。",
 foe:"qin",online:true,
 bonus:{hp:{who:["infantry","guard","wuzu"],x:1.08}},
 troops:["wuzu","cangtou","fenji"],
 units:{worker:"安邑农夫",scout:"西河候骑",infantry:"大梁盾卒",swordsman:"梁城剑卒",pike:"河内矛手",ge:"长戈卒",guard:"宫卫戟士",cavalry:"河东轻骑",rider:"河西骑射",archer:"邺城弓手",crossbow:"大梁弩士",medic:"军中医工",drummer:"阵鼓手",siege:"四轮抛石车"},
 buildings:{
  hq:["大梁王宫"],house:["河东民舍"],grainvault:["河内粟仓"],goldvault:["布币府"],
  vault:["引漳渠首",{desc:"每秒 +0.75 粮 · 有限",income:{food:.75}}],
  logistics:["武卒辎重营",{desc:"校场训练加快 25%",drill:{x:1.25,camp:"barracks"}}],
  barracks:["武卒校场",{desc:"训练步兵、医工及鼓手"}],rangeCamp:["弓弩圃"],stable:["河东马厩"],
  workshop:["安邑铸坊",{desc:"制造抛石车 · 盾兵重甲武卒增伤 10%",forge:{who:["infantry","guard","wuzu"],x:1.1}}],
  guild:["平籴仓",{desc:"训练士兵少花 30% 粮食",cheap:{who:"all",food:.7}}],
  academy:["西河讲堂"],wall:["大梁城垣"],gate:["夷门"],tower:["城上候楼"],ballista:["转射弩台"],
  beacon:["西河烽候",{desc:"视野 460 · 敌近示警 · 周围 200 友军增伤 8%",watch:[460,"烽候"],rally:[200,1.08]}],
  barricade:["联木拒马"],trap:["伏桩坑"]
 },
 tech:{
  atk:{name:"西河练兵",desc:"武卒奋击苍头剑士增伤 20%",who:["wuzu","fenji","cangtou","swordsman"]},
  def:{name:"三属之甲",desc:"盾兵重甲武卒减伤 18%",who:["infantry","guard","wuzu"],guard:.82}
 },
 campaign:["大梁誓师","引漳屯粮","西河守营","武卒破关","河渡决胜"],
 ai:{corps:[["cangtou",10],["wuzu",26],["fenji",32],["crossbow",38],["guard",52],["cavalry",50]],aides:[["drummer",45]]}
});
