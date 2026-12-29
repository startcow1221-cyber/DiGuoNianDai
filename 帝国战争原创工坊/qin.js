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

const basicHelms={qin:"秦式冠髻",rome:"赤翎铜盔",knot:"束发"};
const basicCoats={scale:"编缀札甲",plate:"叠片铜甲",fabric:"交领布衣"};
const basicWeapons={...weapons};
registerNation("QIN",{name:"秦军",roles:{...types},helms:basicHelms,coats:basicCoats,
 weapons:basicWeapons,helm:"qin",coat:"scale",art:qinArt});
registerNation("ROME",{name:"罗马",sample:true,roles:{...types},helms:basicHelms,coats:basicCoats,
 weapons:basicWeapons,helm:"rome",coat:"plate"});
function qinArt(g,u,act,f,{path,line,oval,local,grad,backKit,kit,specialWeapon}){
 const level=u.tier||1,ink="#302126",gold="#eab869",light="#ffe7a1",bronze="#99603a",hair="#302333",red=u.cloth,steel=u.armor,shine="#ffffff50";
 function crest(){
  if(u.helm==="knot"){
   if(u.role==="worker"){
    for(let i=0;i<4;i++)oval(-35,-9+6*i,5,5,hair,bronze,1);
    path("M-41-23Q-29-50-5-51Q23-44 44-24L52-16Q3-10-54-14Z","#c79450");
    line("M-49-18Q4-15 48-20",bronze,3);
    for(let i=-2;i<=2;i++)line("M-5-48L"+(i*17)+"-21","#976335");
    if(level>1)path("M-36-30Q0-25 35-29L41-23L-43-24Z",red);
    if(level===3)line("M-47-16L48-18",light,3);
   }else if(["drummer","medic"].includes(u.role)){
    path("M-38-18Q0-25 38-17L39-8Q0-13-39-8Z",red);
    if(level>1)path("M-36-17L-68-28L-57-18L-76-10L-37-10Z",red);
    if(level===3)path("M-37-23L-25-45L6-42L15-21Z",steel);
    if(u.role==="medic")path("M-7-13Q-5-31 8-28Q8-16-7-13","#47956d")
   }
   return
  }
 }
 // 秦俑造型。偏髻、盘辫、骑士系带圆帽、分片缀甲与交领战袍。
 function qinHead(){
  const cord="#bd4028",charcoal="#24232b";
  path("M-38 9Q-53-27-23-40Q10-55 35-24L39-13Q20-18 6-19L-13-15L-20 12L-26 7L-29-3Z",charcoal);
  for(let i=0;i<6;i++)line("M"+(32-i*8)+" "+(-18+i*.35)+"Q"+(8-i*5)+" -36 -24 -36","#64504a",1.6);
  if(u.horse){
   path("M-40-13Q-42-49-6-51Q27-53 39-19L38-14Q10-23-40-9Z",grad("#211f24","#665347"));
   line("M-5-49Q14-42 19-19M-6-49Q-23-36-22-15",charcoal,2);
   path("M-41-18Q-9-28 39-20L41-12Q9-19-42-8Z",level===1?bronze:steel);
   path("M-39-12L-21-17L-23 8L-36 15L-42 7Z",charcoal);
   line("M-30 7Q-12 36 17 35",charcoal,4);
   line("M-30 7Q-12 36 17 35",level===1?bronze:cord,1.5);
   oval(-31,1,5,5,bronze);oval(-31,1,2,2,light,null);
   if(level>1)line("M-40-12Q-8-21 39-15",cord,3);
   if(level===3)for(let i=-2;i<=2;i++)oval(i*14,-20+i*i*.7,2,2,gold,null);
   return
  }
  const cap=["guard","elite"].includes(u.role);
  if(cap){
   path("M-36-10L-46-52L-40-63L-18-57L-6-37L28-28L37-16L-6-20Z",grad("#171d27",steel));
   line("M-38-15L-40-54L-21-49L-13-31",cord,3);
   path("M-40-11Q-13-25 36-20L40-12Q2-17-39-3Z",charcoal);
   if(level>=2)line("M-40-8Q-12-20 36-15",cord,3);
   if(level===3)path("M-39-38L-29-48L-20-38L-29-28Z",gold);
   if(u.role==="guard"){
    path("M-37-4L-20-10L-22 16L-36 19Z",steel);
    line("M-35 3L-23 1M-35 12L-23 9",cord,2);
   }
  }else{
   // 高束发结，两道辫股反向盘绕。
   const bx=u.helm==="knot"?-18:-24;
   local(bx,-45,-14,()=>{
    path("M-14 8Q-24-8-13-22Q-3-29 11-23Q23-11 10 9Z",charcoal);
    for(let i=0;i<4;i++)line("M-14 "+(-15+5*i)+"q14 8 28-1","#74594b",2);
    path("M-16 4L13 0L14 7L-16 11Z",cord);
    line("M-9-21Q1-13 9-23",bronze,2);
    if(level>1){line("M-23-6L22-14",bronze,3);oval(-22,-6,3,3,gold)}
   });
   if(level===3)path("M-34-39L-69-53L-50-39L-75-33L-39-30Z",cord);
   if(u.helm==="qin")path("M-42-19Q-1-30 36-18L38-12Q0-17-40-7Z",level===3?cord:steel);
  }
  for(let i=0;i<6;i++)local(-37-i*.7,-30+6*i,28*(i%2?1:-1),()=>oval(0,0,6,4,charcoal,"#80604b",1.4));
  oval(-40,6,4,4,cord,ink,1);
  if(level>1||cap){
   path("M-27 13Q-8 30 13 32L27 29L21 37L10 40L-6 34Z",charcoal);
   line("M14 18Q9 17 1 22M17 18L26 21",charcoal,2.3)
  }
 }
 function laced(x,y,n,m,w,h){
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const a=x+j*w,b=y+i*h;
   path("M"+a+" "+b+"h"+w+"v"+(h-1)+"l-2 2h-"+(w-4)+"l-2-2Z",i%2?steel:"#353943",ink,1.1);
   line("M"+(a+1)+" "+(b+2)+"h"+(w-3),shine,1);
   if(i)line("M"+(a+2)+" "+(b-2)+"l2 5m1 0l2-5","#db5a37",1.6);
  }
 }
 function robe(){
  const fabric=u.uniform||red;
  const bottom=u.horse?7:29;
  path("M-23-44L23-44L22-9L"+(u.horse?25:35)+" "+bottom+"H-"+(u.horse?25:35)+"L-23-7Z",u.uniform||(u.coat==="fabric"?steel:red));
  line("M-30 "+(bottom-5)+"H31",hair,3);
  path("M-24-51L23-51L20-10L-20-9Z",fabric);
  line("M22-49L-16-12M-19-53L21-16",hair,8);
  line("M22-49L-16-12M-19-53L21-16","#eed5a9",3);
  if(u.coat==="scale"){
   const h=u.horse?3:level===3?6:5;
   laced(-24,-34,level===3?6:4,h,level===3?8:12,9);
   line("M-23-37H23M-24 "+(-32+h*9)+"H24","#8a3328",2);
  }
  if(u.coat==="plate")for(let y=-36;y<0;y+=9)line("M-23 "+y+"h46",bronze,7);
  path("M-27-11H26V-2H-26Z",hair);
  path("M-2-11H13L10-3H-2Z",bronze);line("M2-7H9",gold,2);
  if(level>=2)path("M14-4L23-4L29 28L21 23L19 30Z","#ae3323")
 }
 function qinShield(){
  const rim=level===1?"#aa6a42":"#ab3724";
  path("M-27-29L-13-44L0-36L13-44L27-29L25 33L0 43L-25 33Z",rim);
  path("M-23-27L-13-38L0-30L13-38L23-27L20 29L0 38L-20 29Z",level===1?"#895738":"#222c32");
  line("M0-30V37",bronze,4);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   line("M3-14L16-27L16-16L10-10L16-6L4 5M3 15L15 7L15 24L6 28",level===3?gold:"#ca5634",3);
   if(level===3)line("M6-5L12-1L6 4M8 17L11 21",light,2);
   g.restore()
  }
  oval(0,3,4,6,bronze)
 }
 function horseKit(){
  const heavy=u.role==="lancer";
  if(level>=2||heavy){
   path("M31-25L59-47L75-25L63 17L44 32L22 11Z",heavy?steel:red);
   line("M29 5L43 25L59 14L68-17",gold,3)
  }
  if(heavy||level===3){
   path("M-63-18Q-45-32 8-14L7 19L-19 37L-58 22L-76 11Z",steel);
   for(let i=0;i<4;i++)line("M-63 "+(i*8-13)+"l32 9",gold,1.8);
   path("M58-66L88-82L105-58L90-62L73-43Z",steel);
   line("M65-66L87-76L99-61",gold,3)
  }
  if(heavy&&level===3)path("M-64-6L-18 9L-27 44L-44 32L-68 38Z",steel);
  if(heavy&&level>=2)for(let i=0;i<4;i++)path("M"+(39+6*i)+" "+(-23-4*i)+"l6 0l-2 33l-6 4Z",steel,ink,1)
 }

 function leg(){
     path("M-11-5L10-5L7 24L-8 24Z","#564b41");
     line("M-9 0L8 4L-7 9L8 14L-7 19","#cfb68f",2.6);
     path("M-9 23L8 22L13 29L22 26L20 35L-10 35Z",hair);
     line("M-8 33H18L21 29","#b48958",2);return
 }
 function shield(){
  if(u.shield==="round")g.scale(.88,.86);
  g.scale(.65+.16*level,.62+.2*level);qinShield()
 }
 function shoulder(){
    if(u.coat==="scale"&&!u.horse){
     path("M-15-8L10-11L16 16L-16 18Z",steel);
     laced(-15,-9,3,level===3?4:3,10,8);
     if(u.role==="guard"){path("M-21-13L9-15L20-1L-20 5Z",steel);line("M-18 1L15-4","#bd4028",3);if(level>=2)laced(-21,4,4,level,10,8)}
    }else{
     path("M-14 14L-11-8Q0-14 10-7L14 14Z",red);
     line("M-13 9L14 9",hair,4);
    }
 }
 function weapon(){
  if(specialWeapon())return true;
  if(u.weapon==="none"||u.weapon==="bow")return false;
  if(["spear","halberd","hoe","ge","lance"].includes(u.weapon)){
   g.scale(1+(level-1)*.1,.84+.065*level);
   path("M-3 80L-3-116L3-116L3 80Z","#8f4830");
   line("M1 72V-115",gold,1);
   if(u.weapon!=="hoe"){
    path("M-5-112L-3-126H3L5-112Z",bronze);
    if(u.weapon!=="ge")path("M0-152L8-127L0-118L-8-127Z","#b6b37b");
    if(["ge","halberd"].includes(u.weapon)){
     path("M-13-117L44-122L27-108L8-107L5-88L-4-90L-4-110H-13Z","#b69b59");
     line("M1-114L33-118M1-110V-94",light,1.8);
    }
    line("M-4-107H5M-4-101H5M-4 62H5","#c53f29",4)
   }else path("M-6-117L31-112L25-98L-6-107Z","#849398");
   path("M-5-114H5V-106H-5ZM-5 75H5V83H-5Z",gold);
  }else{
    path("M-4 18H4V-19H-4Z",hair);oval(0,19,8,3,bronze);
    path("M-7-15L-5-87L0-106L6-87L7-15Z","#ccc285");
    path("M0-103L5-85L6-15H0Z","#7a8a72",null);
    path("M-12-17L0-22L13-17L11-11H-11Z",bronze);
    line("M-3 4H3M-3 10H3",gold,2)
  }
  return true
 }
 function cape(){path("M-14-46L-65-28L-50-29L-73-13L-50-15L-21-36Z",red)}
 return {head:u.role!=="worker"&&u.helm!=="rome"?qinHead:null,crest,robe,leg:u.horse?null:leg,
  shield,shoulder,mount:horseKit,backKit,kit,cape,weapon,bowScale:.83+.09*level}
}
