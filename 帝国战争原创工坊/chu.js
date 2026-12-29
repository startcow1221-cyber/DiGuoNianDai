// 楚军独立造型、主动作和技能，沿用原创工坊公共关节。
Object.assign(formations,{
 phoenix:["凤羽卫","blade","凤翼突斩",{dance:["回身连击",1.12,false]}],
 repeater:["连弩兵","repeat","双矢连射",{reload:["换匣",1.22,false]}],
 fire:["火箭兵","bow","火矢齐射",{ignite:["引火",1.1,false],aim:["引弓",.9,false]}],
 banner:["凤旗兵","banner","挥旗",{raise:["举旗",1.25,false],signal:["传令",1.5,true]}]
});
Object.assign(weapons,{repeat:"双矢连弩",banner:"凤旗"});
const chuRoles=["worker","scout","swordsman","infantry","pike","ge","guard","phoenix","archer","crossbow","repeater","fire","cavalry","rider","medic","drummer","banner"];
const chuNames={infantry:"盾剑兵",guard:"重甲兵",phoenix:"凤羽卫",banner:"凤旗兵",repeater:"连弩兵",fire:"火箭兵"};
for(const role of chuRoles){
 const [name,weapon]=formations[role];types[role]=chuNames[role]||name;
 const horse=["scout","cavalry","rider"].includes(role),elite=["phoenix","guard","banner"].includes(role);
 for(let tier=1;tier<=3;tier++){
  roster.push({side:"CHU",role,tier,id:"CHU_"+role+"_L"+tier,name:"楚 · "+types[role]+" L"+tier,
   horse,weapon,beard:role==="guard"||role==="medic"&&tier===3,cape:role==="phoenix"||tier===3&&["cavalry","banner","guard"].includes(role),
   helm:role==="worker"||role==="medic"||tier===1&&!elite?"chuKnot":"chuWing",
   coat:["worker","medic"].includes(role)||tier===1&&!elite?"fabric":"lacquer",
   shield:role==="infantry"?(tier===1?"round":"tower"):"none",
   skin:["#efb27b","#ffce9a","#f2ac76"][chuRoles.indexOf(role)%3],
   armor:({worker:"#95643d",medic:"#296967",drummer:"#642330",guard:"#23202d",phoenix:"#462232"})[role]||["#72372d","#48202a","#261b29"][tier-1],
   cloth:({worker:"#c28c47",scout:"#952d37",medic:"#f0d9a5",rider:"#387576",fire:"#ec531f",archer:"#ac3042"})[role]||["#a83a2c","#cb3523","#dc3721"][tier-1],
   horseColor:({scout:"#c9945e",cavalry:"#8d4231",rider:"#e6c398"})[role]||"#ad6342",bones:{},frames:{}})
 }
}
function chuPose(p,u,id,f){
 const pulse=(at,w)=>Math.exp(-(((f-at)/w)**2)),phase=f*Math.PI*2,s=Math.sin(phase),arc=Math.sin(f*Math.PI);
 if(["spear","halberd","ge"].includes(u.weapon)&&["idle","move","dash"].includes(id))p.gear[2]+=13;
 if(u.weapon==="banner"){
  p.arm[2]=-49+5*s;p.elbow[2]=-51;
  p.gear[2]=id==="attack"?9+23*arc:id==="signal"?16+11*s:id==="raise"?29-24*f:9+3*s;
  // 副手由双臂解算定位到旗杆。
 }
 if(u.weapon==="repeat"){
  const kick=id==="attack"?pulse(.27,.06)+pulse(.53,.06)+pulse(.79,.06):0;
  p.gear[2]=id==="reload"?90-36*arc:88-6*kick;
  p.arm[2]=-11+7*kick;p.elbow[2]=-96;
  p.back[2]=-61-55*(id==="reload"?arc:0);p.wrist[2]=-34-66*(id==="reload"?arc:0);
  p.chest[2]-=kick*6
 }
 if(u.role==="phoenix"&&(id==="attack"||id==="dance")){
  const sweep=id==="dance"?s*2:Math.sin(phase+.35),step=id==="dance"?Math.abs(s):pulse(.51,.18);
  p.root[0]+=step*21;p.root[1]-=step*12;p.chest[2]+=sweep*7;
  p.gear[2]=id==="dance"?60-67*Math.sin(phase*2):55-80*sweep;p.arm[2]=16-58*step
 }
 if(u.role==="fire"&&id==="ignite"){p.head[2]+=15*arc;p.elbow[2]+=45*arc;p.arm[2]-=12*arc}
}
function chuArt(g,u,act,f,{path,line,oval,local,grad,backKit,kit,specialWeapon}){
 const k=u.role,L=u.tier||1,ink="#281724",coal="#301c29",gold="#f2b751",pale="#ffe5a0",jade="#54b8a3",lac=u.armor,red=u.cloth;
 const noble=["phoenix","banner","guard"].includes(k),swift=["archer","rider","scout","fire"].includes(k);
 const wave=Math.sin(f*2*Math.PI);
 function plume(x,y,a,size,fill){
  local(x,y,a,()=>{
   g.scale(size,size);
   path("M0 0Q-11-28-55-54Q-45-32-34-29L-40-30Q-24-7 0 0Z",fill);
   line("M-3-4Q-26-21-47-44",gold,2);
   oval(-32,-33,4,6,gold,ink,1);oval(-32,-33,2,3,jade,null)
  })
 }
 function bird(x,y,size){
  local(x,y,0,()=>{
   g.scale(size,size);
   path("M-5-15Q6-26 12-15L21-11L10-10Q4-4 7 4Q0 23-17 28Q-4 18-6 8Q-30 4-34-19Q-23-7-8-7Q-15-13-17-22Q-6-14-2-13Z",gold,ink,1.8);
   line("M-22-6Q-6 9 1 1Q-5 15-10 18",red,2);
   oval(6,-15,2,2,ink,null);line("M-4 10Q-30 14-31 1Q-33-4-27 1",gold,3)
  })
 }
 function head(){
  const civil=k==="worker"||k==="medic",wing=u.helm==="chuWing";
  path("M-24-19Q-50-32-49 4Q-45 27-65 48Q-38 47-29 28L-30 39Q-13 16-24-19",coal);
  line("M-34-3Q-33 30-52 40","#66404b",2);
  path("M-35-18Q-63-27-84 "+(-6+6*wave)+"Q-55-15-42-4L-76 17Q-57 20-26-6Z",red);
  path("M-34-5Q-48-31-12-43Q23-49 38-20Q12-12-3-25Q-8-15-21-10L-22 7L-29-4Z",coal);
  line("M-29-16Q-15-21-11-36M-5-36Q3-25 24-24","#855248",2);
  oval(-12,-45,15,19,coal);line("M-24-44L1-48",gold,3);
  if(k==="worker"){
   path("M-57-12Q-27-27-6-50Q21-26 53-18Q24-7-57-12Z",grad("#895837","#deae5d"));
   line("M-49-15Q-6-11 49-19",red,3);
   if(L>1)line("M-23-34Q0-31 18-32",coal,4);
   if(L===3)bird(-14,-23,.36);
   return
  }
  if(wing){
   path("M-39-11L-40-47L-25-41L-13-68L5-45L23-51L33-16L0-24Z",grad(ink,lac));
   line("M-37-38L-21-31L-11-57L4-34L22-43L27-20",red,4);
   if(L>1)line("M-31-30Q-14-22-12-47Q-2-28 17-34",gold,2)
  }
  path("M-38-19Q-4-30 37-18L39-12Q7-18-35-8Z",red);
  if(L>1||noble)line("M-34-14Q-7-26 35-16",gold,2);
  if(!civil){
   const n=k==="phoenix"?[0,1,2,4][L]:L===3?3:wing?2:1;
   for(let j=0;j<n;j++)plume(-22,-29,(j*24-36)+(k==="phoenix"&&L<3?16:swift?-9:0)+wave*2,(k==="phoenix"?1.23:noble?.85:.55)+L*.1-j*.11,j===1&&L===3?gold:j===2?coal:red);
   path("M-38-20Q-20-37-10-19L-18-8L-32-4Z",L===3?gold:bronzeTone);
   oval(-23,-17,5,6,jade);
   if(k==="phoenix"){
    path("M-26-18L-14-28L0-16L-6-9L-20-8Z",gold);
    bird(6,-24,.7);line("M-23-9Q-39 16-62 17",gold,3)
   }else if(L===3)bird(4,-26,.43);
  }else{
   line("M-39-43L14-51",gold,3);oval(-38,-43,5,5,jade);
   if(L>1)plume(-25,-37,-28,.55,jade);
   if(L===3)bird(-21,-21,.42)
  }
 }
 const bronzeTone="#b56d35";
 function robe(){
  const hem=u.horse?11:32;
  path("M-22-53L21-51L21-10Q24 1 39 "+hem+"L8 "+(hem-6)+"Q-24 "+(hem+12)+"-48 "+(hem-5)+"L-26-10Z",grad(lac,u.uniform||red));
  line("M-43 "+(hem-4)+"Q-22 "+(hem+7)+" 9 "+(hem-10)+"L35 "+(hem-4),coal,5);
  line("M-43 "+(hem-4)+"Q-22 "+(hem+7)+" 9 "+(hem-10)+"L35 "+(hem-4),gold,1.5);
  if(u.coat!=="fabric")for(let i=0;i<3+Number(L===3);i++){
   const y=-42+i*13;
   path("M-23 "+y+"q23 11 46 0v10l-21 10l-25-10Z",lac);
   line("M-20 "+(y+8)+"l22 9l18-9",i%2?red:gold,1.8);
  }
  path("M-25-52L-12-56L6-40L22-54L26-47L-6-22Z",u.uniform||red);
  line("M-19-52L-6-29L21-51",pale,2);
  path("M-26-9L24-14L27-5L-26 1Z",ink);oval(2,-7,6,5,gold);
  path("M9-7Q14 9 0 35L16 26L22 36L18-5Z",u.uniform||red);
  if(L>=2)bird(14,8,.32);
  if(L===3)line("M-30 11q15-13 17 0q1 9-8 2",gold,2)
 }
 function shoulder(){
  path("M-15 17Q-23 0-13-12L5-15L16 9L2 20Z",lac);
  if(u.coat!=="fabric"||noble){
   for(let i=0;i<(L===3?3:2);i++){
    const y=12-i*7;
    path("M12 "+y+"q-26 7-"+(30+i*5)+"-"+(10+i*3)+"q20 4 27-5Z",i%2?red:lac);
    line("M9 "+(y-2)+"q-16 4-"+(24+i*4)+"-"+(6+i*3),gold,1.6)
   }
  }else line("M-15 8Q-3 18 13 5",red,4);
  if(k==="guard")for(let i=0;i<L;i++)path("M-20 "+(7+i*5)+"q11 8 34 0l-5 8l-24 1Z",lac,gold,1.4);
  if(L===3)oval(-1,1,4,5,jade);
 }
 function shield(){
  if(u.shield==="round")g.scale(.83,.87);
  g.scale(.67+L*.15,.68+L*.17);
  path("M0-47Q13-29 32-32L28 7Q25 34 0 45Q-27 32-29 4L-33-33Q-14-30 0-47Z",L===1?bronzeTone:red);
  path("M0-39Q11-24 27-27Q28 17 0 38Q-26 22-27-27Q-11-23 0-39Z",L===1?"#966237":lac,L===3?gold:ink);
  if(L===1)line("M-15-20L-11 17M0-31V29M13-21L9 14",bronzeTone,3);
  else bird(5,0,.83);
  if(L===3){line("M-22 4Q-10 19 11 9Q23 1 15-2",gold,2);oval(0,-32,4,4,jade)}
 }
 function mount(){
  path("M-68-18L-9-23L25 0L10 42L-34 25L-65 32Z",lac);
  line("M-63 24L-32 19L5 35",gold,3);
  if(L>1)bird(-44,3,.62);
  path("M30-25L45-35L72-16L53 23L34 28Z",red);line("M34-16L51-4L63-16",gold,3);
  if(L===3){bird(50,2,.49);plume(77,-75,-8,.76,red)}
  else if(L===2)plume(77,-73,-16,.52,red)
 }
 function banner(){
  const sway=(act==="signal"?11:5)*wave;
  line("M0 49V-169",ink,7);line("M1 46V-169",gold,2);
  local(-2,-156,0,()=>{
   g.scale(-(.43+L*.19),.45+L*.21);
   path("M0 0Q-39 "+(-14+sway)+" -100 3L-78 18L-109 "+(42+sway)+"Q-73 27-46 46L-74 69Q-24 62 0 46Z",L===3?gold:red);
   path("M-6 6Q-34 "+sway+"-82 6L-64 20L-80 32Q-50 25-19 45L-7 40Z",lac,gold);
   bird(-36,21,.82);
   if(L>1)line("M-5 50Q-46 72-96 "+(60+sway),gold,3);
   if(L===3)plume(0,-3,-27,.6,gold)
  });
  bird(1,-168,.39)
 }
 function weapon(){
 if(u.weapon==="banner"){banner();return true}
  if(u.weapon==="repeat"){
   const phase=act==="attack"?(f*3+.05)%1:0,open=act==="reload"?Math.sin(f*Math.PI):0;
   g.scale(.8+L*.1,.8+L*.1);
   path("M-9 15V-84L7-88V17Z",bronzeTone);
   path("M-38-42Q-29-84 0-70Q29-84 38-42Q15-67 0-60Q-16-66-38-42Z",lac,gold);
   line("M-36-46L0 "+(-13-42*phase)+"L36-46",ink,2);
   if(phase<.76&&!open)for(const x of [-5,5])local(x,0,0,()=>{line("M0-20V-93",pale,3);path("M-3-92L0-103L4-92Z",gold)});
   local(-9-open*17,-28,open*23,()=>{
    path("M-12 9V-34L9-38L11 7Z",red);line("M-7-31V3M-2-31V3",gold,2);
    if(L===3)bird(2,-17,.34)
   });
   return true
  }
  if(["sword","knife","blade"].includes(u.weapon)){
   g.scale(k==="phoenix"?1.38:1,u.weapon==="knife"?.58:.78+L*.1);
   path("M-4 24H4V-16H-4Z",coal);oval(0,24,8,4,gold);
   path("M-9-14L-5-92L0-111L6-91L9-14Z","#98b9a4");
   path("M0-108L6-89L9-15H0Z","#dbd392",null);
   if(L>1)for(let j=0;j<5;j++)line("M-5 "+(-30-j*11)+"l5 5l5-5l-5-5Z","#627b68",1);
   path("M-19-24Q0-9 19-24L13-10L0-6L-13-10Z",gold);oval(0,-13,4,4,jade);
   if(L===3)line("M0 25Q-8 40-26 37",red,4);
   return true
  }
  if(["spear","halberd","ge"].includes(u.weapon)){
   g.scale(1,.82+.07*L);line("M0 74V-122",ink,8);line("M1 74V-122",red,4);
   if(u.weapon!=="ge")path("M-8-122L0-154L9-122L0-111Z","#beceac");
   if(u.weapon!=="spear")path("M-12-125L44-131L26-114L8-113L3-93L-5-96L-3-115L-12-115Z","#c6ba79");
   path("M-3-116Q-34-115-36-84L-19-100L-21-82L1-107Z",red);
   line("M-5-110H5M-6-104H5",gold,3);
   if(L>1)plume(-3,-112,-86,.45,L===3?gold:red);
   return true
  }
  return false
 }
 function fire(){
  if(k!=="fire"||(act==="ignite"&&f<.43))return;
  local(53,0,90,()=>{
   const h=20+4*wave+3*L;if(act==="ignite")g.scale(.3+.7*f,.3+.7*f);
   path("M-5 3Q-14-7-5-16L-4-10L0-"+h+"Q15-3 5 3Z","#e96122","#99291c",1);
   path("M-4 2L1-13L5 2Z",pale,null)
  })
 }
 function trim(){
  if(k==="drummer"){
   local(37,-9,9,()=>{
    g.scale(.76+L*.14,.76+L*.14);
    for(const sign of [-1,1])local(sign*24,-11,0,()=>{
     g.scale(sign,1);path("M-4 12Q9-4 2-18Q4-31 15-21L24-17L11-16Q18 4 2 15Z",coal,gold,1.5);oval(9,-22,1.6,1.6,gold,null)
    });bird(1,8,.4)
   })
  }
  if(k==="medic")bird(28,-1,.24);
 }
 function leg(){
  const hair="#302333",gold="#eab869";
  path("M-9-6L9-7L8 24L18 29L23 24L22 35L-10 35Z",hair);line("M-9 1L8-1M-8 6L8 4",red,3);line("M-9 33L20 33L22 26",gold,1.7);
 }
 function bowTrim(){line("M-10-54L-20-55M-10 54L-20 55",red,5);line("M-6-45Q10-21-2-8",red,2)}
 return {head:u.helm!=="rome"?head:null,robe,shoulder,shield,mount,weapon:()=>weapon()||specialWeapon(),
  fire,trim,backKit,kit,leg,bowTrim,bowScale:.83+.09*L,localString:true}
}
registerNation("CHU",{name:"楚军",roles:Object.fromEntries(chuRoles.map(k=>[k,types[k]])),
 helms:{chuWing:"楚式羽冠",chuKnot:"楚髻发带"},coats:{lacquer:"凤纹漆甲",fabric:"曲裾战袍"},
 helm:"chuWing",coat:"lacquer",weapons:{...weapons},pose:chuPose,art:chuArt,
 scale:u=>u.weapon==="banner" ? .74 : u.horse ? .87 : .89});
