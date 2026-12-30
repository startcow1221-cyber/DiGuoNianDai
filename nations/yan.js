troop("bastion","守塞卒","站定减伤 38% · 拒骑",[286,32,42,60,24,1,126,50,1],{shield:true,steady:.62,brace:true,vsHorse:1.95,stopsCharge:true,rush:true,post:true,relic:"shield"});
troop("mason","筑城卒","周围城池每秒修复 6 生命",[118,0,140,74,0,1,95,40,1.4],{act:["tamp",1.4],aura:{mend:[6,12,24]}});
troop("dare","死士","每 9 秒一次突袭重伤",[176,56,33,110,6,1,150,60,.85],{strike:{every:9,x:2.75,clip:["ambush",.86],text:"突袭"},relic:"blade"});

nation("yan",{
 name:"燕国",crest:"燕",era:"战国",leader:"bastion",
 colors:{color:"#2c4a8a",light:"#eaf0f2",cloth:"#3a5c9c",dark:"#14203f",hud:"#2c4a8a"},
 points:["守塞坚阵","筑城修缮","死士突袭","金台养士"],
 help:"燕城防生命多 18%，骑兵生命多 8%。守塞卒站定时减伤 38% 并能拒骑，筑城卒自动修复周围城池，死士每 9 秒一次突袭，伤害 2.75 倍。",
 foe:"qi",online:true,
 bonus:{fort:1.18,hp:{who:"horse",x:1.08}},
 troops:["bastion","mason","dare"],
 units:{worker:"易水田夫",scout:"渔阳候骑",infantry:"蓟城盾卒",swordsman:"蓟门剑卒",pike:"北境矛卒",ge:"武阳戈手",guard:"燕王甲士",cavalry:"辽东轻骑",rider:"辽西骑射",archer:"易水弓手",crossbow:"武阳弩手",medic:"随军医者",drummer:"阵鼓手",siege:"抛石机"},
 buildings:{
  hq:["武阳王宫"],house:["易水田舍"],grainvault:["易水粟仓"],goldvault:["高陌铸钱坊"],
  vault:["郎井陶窑",{desc:"每秒 +0.4 金 +0.3 粮 · 有限",income:{gold:.4,food:.3}}],
  logistics:["武阳河埠",{desc:"全部营地训练加快 12%",drill:{x:1.12}}],
  barracks:["蓟城步营",{desc:"训练步兵、医者、鼓手及筑城卒"}],rangeCamp:["易水射圃"],stable:["渔阳马厩"],
  workshop:["武阳兵坊",{desc:"制造抛石机 · 近战步兵增伤 10%",forge:{who:"foot",x:1.1}}],
  guild:["黄金台",{desc:"士兵获得经验加快 50%",veteran:1.5}],
  academy:["邹衍讲堂"],wall:["北塞夯垣"],gate:["蓟门"],tower:["候楼",{hp:815,cost:{gold:275},desc:"坚固箭楼 · 射程 260",range:260}],ballista:["木弩台"],
  beacon:["辽东障塞",{desc:"视野 470 · 敌近示警 · 周围 230 友军减伤 10%",watch:[470,"障塞"],cover:[230,.9]}],
  barricade:["联木拒马"],trap:["覆草陷坑"]
 },
 tech:{
  atk:{name:"辽东劲弓",desc:"弓弩和骑射增伤 20%",who:["bow","bolt"]},
  def:{name:"五郡备边",desc:"城防建筑受伤减少 20%",who:"fort",guard:.8}
 },
 campaign:["蓟门誓师","易水屯粮","辽东守塞","破关南下","金台决胜"],
 ai:{corps:[["bastion",18],["dare",22],["crossbow",36],["cavalry",38],["rider",44],["guard",50]],aides:[["drummer",45],["mason",60]]}
});
