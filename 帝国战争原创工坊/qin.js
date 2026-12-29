// 每行定义兵种、装备、主要动作与额外技能。
const formations={
 worker:["农夫","hoe","挥锄",{mine:["开采",1,true],reap:["收割",1,true],carry:["搬运",1,true],build:["建造",.9,true],repair:["维修",1.2,true]}],
 scout:["斥候","knife","短剑突袭",{look:["瞭望",1.8,true],dash:["疾驰",.6,true]}],
 swordsman:["剑士","sword","挥砍",{stab:["突刺",.69,false]}],
 infantry:["盾剑兵","sword","盾后斩",{guard:["举盾",1.2,true],bash:["盾击",.7,false]}],
 pike:["长矛兵","spear","直刺",{brace:["架矛",1.2,true]}],
 ge:["长戈兵","ge","横扫",{hook:["勾击",1,false]}],
 guard:["重甲兵","halberd","重劈",{breach:["破阵",1,false]}],
 elite:["锐士","blade","突斩",{combo:["连斩",1.1,false]}],
 archer:["弓箭手","bow","放箭",{nock:["取箭",.8,false],aim:["拉弓",1,false]}],
 crossbow:["弩兵","cross","射弩",{load:["装填",1.35,false],sight:["瞄准",1,true]}],
 heavybow:["强弩兵","siegeBow","跪射",{kneel:["跪地架弩",1,false],load:["上弦",1.7,false]}],
 cavalry:["轻骑兵","spear","骑刺",{dash:["突袭",.62,true]}],
 lancer:["重骑兵","lance","冲锋刺击",{charge:["冲锋",.66,true]}],
 rider:["骑射兵","bow","骑射",{gallopShot:["奔射",.85,true]}],
 drummer:["战鼓兵","mallet","击鼓",{roll:["擂鼓",.92,true]}],
 medic:["军医","herb","施药",{dress:["包扎",1.4,true]}]
};
const types=Object.fromEntries(Object.entries(formations).map(([id,v])=>[id,v[0]]));
const weapons={sword:"直剑",knife:"短剑",blade:"锐士剑",spear:"缨枪",ge:"长戈",lance:"骑矛",halberd:"长戟",bow:"角弓",cross:"轻弩",siegeBow:"重弩",hoe:"锄头",mallet:"鼓槌",herb:"药草",none:"空手"};
const ranks=["","新兵","老兵","精锐"];
const roster=[];
for(const [role,[title,weapon]] of Object.entries(formations)){
 for(let tier=1;tier<=3;tier++){
  const heavy=["guard","elite","lancer","heavybow"].includes(role),civil=["worker","medic","drummer"].includes(role);
  const horse=["scout","cavalry","lancer","rider"].includes(role);
  const armor=({worker:["#9c835f","#8a573a","#5d4335"],medic:["#bfc6ac","#91b9a6","#5c9886"],drummer:["#9e5641","#87392c","#69272a"],elite:["#443537","#302b34","#191b29"]})[role]||["#59616a","#364452","#202b39"];
  roster.push({id:"QIN_"+role+"_L"+tier,role,tier,side:"QIN",name:"秦 · "+title+" L"+tier,
   weapon,horse,beard:role==="guard"||role==="medic"&&tier===3,cape:role==="elite"||tier===3&&["scout","lancer","cavalry","guard"].includes(role),
   helm:civil||tier===1&&!heavy?"knot":"qin",coat:civil||tier===1&&!heavy?"fabric":"scale",
   shield:role==="infantry"?(tier===1?"round":"tower"):"none",
   cloth:({worker:"#867342",medic:"#efe1bc",drummer:"#cf5932",scout:"#286867",rider:"#27545a",archer:"#39574d"})[role]||["#913f33","#a32e25","#ce3523"][tier-1],
   armor:armor[tier-1],skin:["#f1b47e","#ffd09c","#e79f6e"][Object.keys(formations).indexOf(role)%3],
   horseColor:({scout:"#c6a379",lancer:"#514247",rider:"#c67c4b"})[role]||"#996140",bones:{},frames:{}});
 }
}
for(const role of ["infantry","pike","archer","cavalry","worker"]){
 const farm=role==="worker",horse=role==="cavalry";
 roster.push({id:"ROME_"+role,name:"罗马 · "+types[role],role,side:"ROME",horse,beard:false,cape:horse,
 helm:farm?"knot":"rome",coat:farm?"fabric":"plate",shield:role==="infantry"?"round":"none",
 weapon:formations[role][1],cloth:"#be382e",armor:farm?"#997453":"#865441",skin:"#efb47d",horseColor:"#a77957",bones:{},frames:{}})
}
function actionsFor(u){
 const row=formations[u.role];
 const duration=({repeater:1.3,banner:1.4,fire:1.06,phoenix:.86,heavybow:1.55,guard:1.1,elite:.62,crossbow:.95,medic:1.3})[u.role]||.78;
 return {...baseClips,attack:[row[2],duration,false],...row[3]};
}
let clips=baseClips;
const running=id=>["move","charge","dash","carry","gallopShot","withdraw"].includes(id);
const firing=id=>["attack","gallopShot"].includes(id);
function specialize(p,u,id,f){
 const r=u.role,cycle=Math.sin(f*Math.PI*2),arc=Math.sin(f*Math.PI),hit=Math.exp(-(((f-.54)/.16)**2));
 const atk=id==="attack";
 if(r==="elite"&&atk)p.chest[2]+=hit*6;
 if(id==="look"){p.head[2]=cycle*12;p.back[2]=-145;p.wrist[2]=-45;p.chest[2]=9}
 if(id==="dash"||id==="charge"){p.chest[2]=17;p.gear[2]=id==="charge"?88:67;p.arm[2]=-22}
 if(id==="stab"||atk&&["pike","cavalry","lancer"].includes(r)){
  p.gear[2]=72+hit*18;p.arm[2]=18-hit*92;p.elbow[2]=-86+hit*70;p.chest[2]=12*hit;
 }
 if(id==="brace"){p.gear[2]=78;p.chest[2]=10;p.root[1]+=8;p.leg[2]=31;p.far[2]=-38}
 if(id==="guard"||id==="bash"){
  const reach=id==="bash"?hit:0;p.back[2]=-92-35*arc;p.wrist[2]=6+37*arc;
  p.root[0]+=reach*25;p.chest[2]=8+reach*15;p.gear[2]=18;
 }
 if(id==="hook"||atk&&r==="ge"){
  p.gear[2]=id==="hook"?54+63*arc:28+113*hit;p.arm[2]=id==="hook"?-53*arc+40*f:26-58*hit
 }
 if(id==="breach"||atk&&r==="guard"){p.gear[2]=42-57*Math.sin(f*6.28)+18*hit;p.chest[2]=19*hit}
 if(id==="combo"){p.gear[2]=65-62*Math.sin(f*12.56);p.arm[2]=-24+38*Math.cos(f*12.56)}
 if(atk&&r==="elite"){p.root[0]+=26*hit;p.gear[2]=38+100*hit}
 if(["build","mine","repair","reap"].includes(id)||atk&&r==="worker"){
  const v=id==="repair"?Math.sin(4*Math.PI*f):cycle;
  p.chest[2]=id==="reap"?38:17+12*v;p.gear[2]=id==="reap"?106+26*v:76+42*v;
  p.arm[2]=-20-20*v;p.elbow[2]=-54+44*v
 }
 if(id==="carry"){p.arm[2]=-35;p.elbow[2]=-82;p.back[2]=-38;p.wrist[2]=-55}
 if(id==="aim"||id==="nock"){p.arm[2]=id==="aim"?-25+f*48:35*arc;p.elbow[2]=-94-45*arc;p.head[2]=6*arc}
 if(["cross","siegeBow"].includes(u.weapon)){
  const crouch=id==="kneel"?f:r==="heavybow"&&["attack","load"].includes(id)?1:0;
  p.root[1]+=crouch*37;p.leg[2]=14+7*crouch;p.knee[2]=-12+90*crouch;p.far[2]=-15-68*crouch;p.shin[2]=12+71*crouch;
  p.arm[2]=-9;p.elbow[2]=-100;p.gear[2]=id==="load"?66+17*arc:id==="move"?58:90-8*hit*Number(atk);
  p.back[2]=-56;p.wrist[2]=-43;
  if(id==="load"){p.back[2]=-104-55*arc;p.wrist[2]=-24-79*arc;p.head[2]=12*arc}
 }
 if(r==="drummer"){
  const beat=id==="roll"?Math.sin(4*f*Math.PI):atk?cycle:0;
  p.arm[2]=-12;p.elbow[2]=-50+beat*32;p.gear[2]=60+beat*39;p.back[2]=-32;p.wrist[2]=-40-beat*36
 }
 if(r==="medic"&&(atk||id==="dress")){
  p.chest[2]=18*arc;p.arm[2]=-24-32*arc;p.elbow[2]=-65+cycle*24;p.back[2]=-56;p.wrist[2]=-34-26*cycle;p.gear[2]=55+cycle*18;
 }
}
