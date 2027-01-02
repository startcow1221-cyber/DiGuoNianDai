// 明 · 北京与蓟镇。兵器、盔旗、甲片、马饰固定色，军服露在甲下。
(()=>{
const roles={infantry:"长牌兵",cavalry:"蓟镇刀骑",shenji:"鸟铳手",worker:"京畿农夫",
 guanning:"关宁铁骑",sanyan:"三眼铳骑",langxian:"狼筅手",tengpai:"藤牌手",scout:"夜不收",swordsman:"腰刀手",
 pike:"长枪手",ge:"镋钯手",guard:"长刀卫",rider:"弓马手",archer:"步弓手",medic:"随营医士",drummer:"金鼓手"};
for(const k of ["shenji","sanyan","langxian","tengpai","guanning"])types[k]=roles[k];
formations.shenji=[roles.shenji,"matchlock","举铳齐放",{sight:["持铳瞄准",1.2,true],load:["搠杖装填",1.8,false]}];
formations.guanning=[roles.guanning,"spear","探身刺击",{charge:["压枪突阵",.9,true]}];
formations.sanyan=[roles.sanyan,"triple","三管轮放",{volley:["驰马三响",1.5,false],club:["抡铳击敌",.86,false],load:["收铳装填",1.8,false]}];
formations.langxian=[roles.langxian,"bamboo","出筅",{sweep:["横扫拦阻",1.2,false]}];
formations.tengpai=[roles.tengpai,"sword","藏刀进击",{crouch:["蹲身掩护",1.25,true]}];
const helmFor=u=>u.role==="guanning"?"plume":["worker","medic"].includes(u.role)?"six":["triangle","single","pennon"][u.tier-1];
const helms={plume:"束缨铁盔",six:"六合小帽",triangle:"三角旗盔",single:"单尾旗盔",pennon:"燕尾旗盔"};
const shafts=["bamboo","spear","fork","longDao"];
const mounted=["guanning","scout","cavalry","rider","sanyan"];
const equipped={cavalry:"sword",ge:"fork",guard:"longDao"};
const riding=id=>running(id)||id==="volley";
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const swing=f=>Math.exp(-(((f-.54)/.16)**2));
const barrel=u=>u.weapon==="triple"?113+u.tier*6:107+u.tier*8;
const times=[.215,.465,.715];
const beatAt=(id,f)=>id==="roll"?Math.sin(4*Math.PI*f):id==="attack"?Math.sin(2*Math.PI*f):0;
const tripleKick=f=>Math.max(...times.map(x=>Math.exp(-(((f-x-.045)/.041)**2))));
// 铳身坐标以扳机为原点。装填时右手沿木托前移，左手追随伸出铳口的搠杖。
function lock(u,id,f){
 const three=u.weapon==="triple",salvo=three&&(id==="volley"||id==="attack");
 const ready=salvo?smooth(f/.2)*smooth((1-f)/.17):id==="sight"?1:id==="attack"?smooth(f/.34)*smooth((1-f)/.28):0;
 const kick=salvo?tripleKick(f):id==="attack"?Math.exp(-(((f-.57)/.064)**2)):0;
 const lift=id==="load"?smooth(f/.29)*smooth((1-f)/.25):0;
 const ram=id==="load"?smooth((f-.28)/.07)*smooth((.77-f)/.09):0;
 const travel=ram*(4+13*(.5+.5*Math.cos((f-.36)*Math.PI*8)));
 const shift=(barrel(u)-40)*lift;
 const channel=three?22*smooth((f-.56)/.06)-11*smooth((f-.405)/.06):-8;
 return {ready,kick,lift,ram,travel,shift,channel,reach:44+7*ready+(40+travel-44)*ram}
}
function gripFor(u,id,f){
 if(u.weapon==="matchlock"||u.weapon==="triple"){
  const {reach,ram,channel}=lock(u,id,f);
  return [reach,channel*ram]
 }
 if(shafts.includes(u.weapon))return [u.weapon==="longDao"?29:43,0];
 if(u.weapon==="hoe")return [id==="carry"?34:id==="reap"?23:32,0]
}
// 两段前臂按目标握点反解。公用骨架用同一个握点与握距解另一只手。
function reach(p,x,y){
 const X=x+22,Y=y+42,d=Math.min(55.99,Math.hypot(X,Y));
 p.arm[2]=(Math.atan2(-X,Y)+Math.acos((d*d+112)/(58*d)))/rad;
 p.elbow[2]=-Math.acos((d*d-1570)/1566)/rad
}
function pose(p,u,id,f){
 const s=Math.sin(f*2*Math.PI),hit=id==="attack"?swing(f):0,run=riding(id);
 const hurt=id==="hit"?Math.sin(f*Math.PI):0,fall=id==="death"?smooth(f/.7):0;
 if(!run&&!u.horse){
  p.root[1]+=5;p.leg[2]=27;p.knee[2]=-20;p.far[2]=-28;p.shin[2]=34
 }
 if(u.horse){
  const lean=(u.role==="scout"?9:0)+(id==="dash"?19:run?11:4)+hit*14-9*hurt;
  if(id==="volley")p.root[1]-=5*Math.abs(Math.cos(2*f*Math.PI));
  p.root[0]-=9;p.root[1]-=7;
  p.chest[2]=lean+2*s;p.head[2]=-lean*.72+2*s;
  p.leg[2]=-47;p.knee[2]=73;p.far[2]=-28;p.shin[2]=46;
  p.back[2]=-47+4*s;p.wrist[2]=-42
 }
 if(u.weapon==="sword"){
  const block=id==="crouch"?.52+.08*s:id==="guard"?.88+.12*s:id==="bash"?swing(f):0;
  if(u.shield!=="none"){
   p.back[2]=-56-49*block;p.wrist[2]=-24+9*block;
   p.chest[2]+=4;p.head[2]-=5
  }
  const prep=id==="attack"?Math.sin(Math.PI*f)*smooth((.52-f)/.22):0;
  p.arm[2]=(u.horse?25:39)+s*4-103*hit;
  p.elbow[2]=(u.horse?-64:-31)+(u.horse?38:-19)*hit-20*prep;
  p.gear[2]=(u.horse?-58:-71)+s*3+(u.horse?149:177)*hit-10*prep+37*fall
 }
 if(id==="crouch"){
  p.root[1]+=22+2*s;p.leg[2]=61;p.knee[2]=-39;p.far[2]=-64;p.shin[2]=84;
  p.chest[2]=19;p.head[2]=-14;p.arm[2]=51;p.gear[2]=-87+5*s
 }
 if(u.weapon==="knife"||u.role==="swordsman"&&u.weapon==="sword"){
  const thrust=id==="stab"?swing(f):hit,look=id==="look"?Math.sin(Math.PI*f):0;
  reach(p,2+26*thrust,-14-19*thrust);
  p.gear[2]=(u.horse?70:59)+5*s+(u.horse?25:36)*thrust+12*look;
  p.head[2]-=16*look;p.chest[2]-=21*look
 }
 if(shafts.includes(u.weapon)){
  if(u.role==="guanning"&&u.weapon==="spear"){
   const charge=id==="charge",lunge=charge?1:hit;
   p.chest[2]=6+13*lunge-8*hurt+2*s;p.head[2]=-p.chest[2]*.65;
   p.root[0]+=hit*9;
   reach(p,2+10*lunge,-15-11*lunge);
   p.gear[2]=(charge?86:58+32*hit)+2*s;
   return
  }
  const strike=["hook","breach","sweep"].includes(id)?swing(f):hit;
  const fan=id==="sweep"||id==="hook",cut=u.weapon==="longDao";
  p.chest[2]=6+9*strike-9*hurt;p.head[2]=-5-6*strike;
  p.root[0]+=strike*9;
  reach(p,1+12*strike,-18-9*strike);
  const turn=fan?34*Math.sin(2*Math.PI*(f-.5))*Math.sin(Math.PI*f):0;
  p.gear[2]=(id==="brace"?85:fan?79:cut?59:u.weapon==="bamboo"?65:55)+3*s+turn+strike*(fan?7:cut?45:u.weapon==="bamboo"?26:34)
 }
 if(u.weapon==="bow"){
  const draw=id==="aim"?.85+.13*s:id==="nock"?-.32*Math.sin(f*Math.PI):firing(id)?smooth(f/.4)*smooth((.67-f)/.14):0;
  p.chest[2]=(u.horse?-5:2)+s*2-7*hurt;p.head[2]=u.horse?8:-2;
  p.back[2]=-59-24*draw;p.wrist[2]=-40+22*draw;
  reach(p,16-15*draw,-28-16*draw)
 }
 if(u.role==="medic"){
  p.chest[2]+=10;p.head[2]-=8;
  if(id!=="attack"&&id!=="dress"){
   reach(p,8,-20+4*s);p.gear[2]=45+3*s;
   p.back[2]=-64;p.wrist[2]=-47
  }
 }
 if(u.weapon==="mallet"){
  reach(p,9,-12);p.gear[2]=39+28*beatAt(id,f);
  p.back[2]=-58;p.wrist[2]=-42
 }
 if(u.weapon==="matchlock"||u.weapon==="triple"){
  const {ready,kick,lift}=lock(u,id,f);
  p.root[0]-=hit*13+9*kick;
  p.chest[2]=5+ready*7-8*kick+5*lift-8*hurt;
  p.head[2]=-5+ready*3+lift*10;
  reach(p,1+8*ready+19*lift-6*kick,-16-28*ready-11*lift-3*kick);
  p.gear[2]=61+29*ready-9*kick-12*lift+2*s*(1-ready)+17*fall;
  if(u.weapon==="triple"){
   const club=id==="club"?swing(f):0;
   p.chest[2]+=7*club;p.root[0]+=5*club;
   p.gear[2]+=4*(1-lift);
   if(id==="club")p.gear[2]=56-24*Math.sin(Math.PI*f)+74*club;
   else p.gear[2]-=4*ready;
   reach(p,9+9*club-5*kick+11*lift,-22-22*ready-5*club-5*lift)
  }
 }
 if(u.weapon==="hoe"){
  const work=["repair","mine","reap","build"].includes(id);
  const a=work?.5-.5*Math.cos(f*Math.PI*(id==="repair"?4:2)):hit;
  reach(p,3+15*a,-15+a);
  p.gear[2]=id==="carry"?90:id==="reap"?98+35*a:49+4*s+74*a;
  if(work||id==="attack")p.chest[2]=4+25*a
 }
}
registerNation("MING",{name:"明军",roles,defaultRole:"infantry",helm:"triangle",helms,helmFor,coat:"jack",
 coats:{jack:"布面甲",gown:"窄袖袄"},weapons:{sword:"腰刀",matchlock:"鸟铳",triple:"三眼铳",bamboo:"狼筅",knife:"短刀",
  spear:"长枪",fork:"镋钯",longDao:"双手长刀",bow:"角弓",herb:"药束",mallet:"鼓槌",hoe:"锄",none:"空手"},
 twoHanded:["matchlock","hoe","triple",...shafts],
 catalogX:u=>u.horse?62:shafts.includes(u.weapon)?48:u.weapon==="matchlock"?50:65,
 catalogScale:u=>u.horse?.34:u.weapon==="bamboo"?.37:.43,
 scale:u=>u.horse?.85:.92,previewOffset:(u,id)=>id==="death"?[0,-45]:[0,0],gripFor,pose,art});
for(const [role,label] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==="worker",horse=mounted.includes(role);
 roster.push({id:"MING_"+role+"_L"+tier,name:"明 · "+label+" L"+tier,side:"MING",role,tier,horse,
  weapon:equipped[role]||formations[role][1],helm:helmFor({role,tier}),coat:farm||role==="medic"||tier===1&&role!=="guard"&&role!=="guanning"?"gown":"jack",
  shield:role==="infantry"?"tower":role==="tengpai"?"round":"none",beard:false,cape:false,cloth:farm?"#aa6039":"#cf3028",
  skin:farm?"#eda972":"#ffca93",armor:["#546172","#354458","#253347"][tier-1],
  horseColor:role==="guanning"?["#653531","#493336","#322933"][tier-1]:["#be7246","#93513c","#784235"][tier-1],bones:{},frames:{}})
}
function art(g,u,act,f,{path,line,oval,local,grad,pose}){
 const iron=u.role==="guanning",L=u.tier,armoured=u.coat==="jack",farm=u.role==="worker",rider=u.horse;
 const ink="#2e2025",black="#241d28",blue="#192c4b",trim="#424f6a",steel=u.armor,cloth=u.uniform||u.cloth;
 const brass="#db9949",bright="#ffdf8c",ivory="#fff0c9",hide="#6b382b",tuft="#be2425";
 const wave=Math.sin(f*Math.PI*2),run=riding(act),phase=2*Math.PI*f;
 const band=(d,col,w)=>{line(d,ink,w+2.5);line(d,col,w)};
 function nail(x,y,r=1.9){
  oval(x,y,r,r,brass,ink,.9);oval(x-.45*r,y-.42*r,.45*r,.45*r,bright,null)
 }
 function head(){
  if(u.helm==="six"){
   if(u.role==="medic"){
    path("M-40-14Q-45-45-29-51L-14-55L18-51Q36-47 38-16Z",blue);
    path("M-36-44L16-48L28-43L-8-39Z",trim,null);
    path("M-42-21Q0-30 39-20V-10Q4-17-42-8L-54 15L-63 6L-49-17Z",ivory);
    if(L>1)band("M-36-16L-24-17",brass,4);
    if(L===3)path("M7-19Q10-41 26-40Q23-23 7-19Z","#78a75c");
    return
   }
   if(L>=2){
    path("M-28-22Q-50-22-52 8L-61 33L-38 29L-25 14Z",cloth);
    line("M-39-13Q-48 3-48 20","#ffffff55",3)
   }
   path("M-39-8Q-44-38-8-45Q27-48 38-19L39-11Q3-21-39-8",grad(black,"#51404a"));
   line("M-7-44Q-27-32-23-15M-6-44Q11-41 14-17M-4-44Q27-39 31-16","#8e7670",2);
   oval(-6,-45,6,4,black);
   path("M-40-17Q-6-27 39-19L40-10Q2-16-38-6Z",blue);
   line("M-37-10Q3-19 37-13",L===3?brass:trim,2);
   if(L===3)path("M11-22L20-21L19-12L11-12Z","#9fba98");
   return
  }
  if(u.helm==="plume"){
   // 盔顶束缨随跑动起伏。两重铁护项向后张开，颊侧与眉眼留白。
   path("M-43-16L-22-18L-20 15L-8 38Q-42 45-60 28L-48 9Z",grad(blue,steel));
   for(let j=0;j<3;j++)local(-44,j*11+2,-6,()=>{
    path("M0-6L20-4L24 6L-6 5Z",steel);
    line("M-5 4L22 5",L>1?brass:"#8795a7",2);nail(8,0)
   });
   path("M-47-10Q-50-48-15-63L-6-72L4-63Q38-52 42-12Z",grad("#182640","#718193",-30,25));
   line("M-6-64Q-18-43-16-15M0-61Q24-44 22-18",L>1?brass:"#a8bac5",4);
   path("M-48-18Q6-33 52-14L56-7Q17-17-47-7Z",blue);
   line("M-46-12Q10-25 52-11",brass,3);
   for(const x of [-37,-20,-3,16])nail(x,-16-(x>-30?2:0));
   local(-6,-67,-4+wave*(run?6:3),()=>{
    path("M-8 2L-9-13L-3-18L6-14L7 2Z",brass);
    path("M-6-11Q-31-34-59-13Q-82 9-108-4Q-94 22-66 13L-78 23Q-47 24-32 5Q-19-8-6-4Z",tuft);
    line("M-10-12Q-33-25-62-1Q-77 9-95 4","#ff7440",4);
    if(L>1)path("M-4-16Q-37-45-81-14Q-54-20-48-15Q-29-25-8-10Z",L===3?ivory:"#eb6532");
    nail(-1,-11,5)
   });
   if(L===3){
    path("M-12-33L4-53L20-34L5-15Z",brass);
    path("M-2-35L4-44L11-35L4-26Z","#3b9187")
   }
   return
  }
  const flag=u.helm==="pennon",plain=u.helm==="triangle";
  // 下缘外张的整片护项，颊边留出耳前和下颌。
  path(plain?"M-41-15L-23-11L-20 20L-42 18Z":"M-42-20L-20-14L-16 18L-7 35Q-33 41-53 26L-45 9Z",grad(blue,steel,-44,-10));
  if(!plain){
   line("M-43-8L-48 24Q-37 31-16 32",brass,2.7);
   line("M-28-5L-24 20L-18 31",trim,4);
   for(const x of [-40,-30])for(const y of [0,11,22])nail(x,y);
   if(flag)path("M-39 12L-29 15L-23 33L-38 47L-48 38Z",steel)
  }
  // 顶座固定，旗根随盔，旗尾有独立的上下摆动。
  local(-5,plain?-49:flag?-65:-57,0,()=>{
   const fly=wave*(run?7:3);
   band("M0 4L-6-32",brass,4);
   local(-6,-29,fly,()=>{
    if(plain)path("M0 0Q-16-4-43 9L4 20Z",tuft);
    else if(!flag)path("M0 0Q-18-4-31 4L-55 1L-45 22Q-33 27-18 21L4 22Z",tuft);
    else path("M0 0C-19-4-31 9-59-1L-44 14L-65 28Q-48 34-29 27Q-18 22 4 25Z",tuft);
    line(plain?"M-3 4L-28 9":"M-3 4Q-17 3-38 9M0 18L-33 21",bright,2);
    if(flag)path("M-17 7L-9 13L-18 19L-26 15Z",ivory,blue,1)
   });
   nail(-6,-32,plain?2.6:4)
  });
  local(0,-12,0,()=>{
   g.scale(1,flag?1.17:plain?.78:1);
   path("M-44-1Q-44-30-25-38L-10-46L1-46Q37-34 40-5L28-2L-21 1Z",grad(blue,steel));
   path("M-6-43Q14-42 27-9L4-7Q4-31-6-43Z","#768395",null);
   for(const d of ["M-6-43Q-33-37-36-5","M-5-44Q-14-35-15-6","M-3-43Q16-35 18-8","M0-42Q32-32 35-8"]){
    band(d,plain?"#97949a":brass,flag?4:3);line(d,"#ffefd177",1)
   }
   path("M-19-40L-13-48H2L9-40Q-4-37-19-40Z",brass);
  });
  path("M-45-20Q-6-27 40-21L42-11Q3-17-45-8Z",steel);
  line("M-42-16Q4-24 39-17",plain?trim:brass,3);
  for(const x of [-36,-23,-10,31])nail(x,-15-Math.round((x+38)*.051));
  path("M-6-15Q20-21 38-16L43-10L29-12L-6-12Z",flag?brass:steel);
  if(flag){
   path("M4-23L13-35L24-25L20-14L7-14Z",brass);
   path("M9-24L14-30L19-24L15-19Z","#397679",ink,1)
  }
 }
 function robe(){
  local(0,0,0,()=>{
   g.scale(rider?1.36:1.07,rider?1.22:1.05);
   path("M-26-15L24-15L49 28L15 39L3 31L-5 43L-50 32Z",cloth);
   path("M-47 28L-6 37L2 26L16 34L46 24L50 30L14 41L3 33L-4 44L-50 33Z",blue);
   line("M-29 1L-39 24M-15 1L-21 30M15 1L24 28M26 2L37 23","#38182760",2.5);
   line("M-20 2L-30 25M20 3L30 23","#fff0cd50",2.5)
  });
  path("M-26-51Q2-60 26-49L25-9L-26-9Z",cloth);
  path("M-21-53L6-35L22-53L27-45L-16-8L-23-14L-1-30L-24-44Z",farm?ivory:blue);
  if(armoured){
   path("M-23-53H25L23-6L26 6L11 12L4 4L-3 13L-26 8L-23-5Z",grad(blue,steel));
   line("M-23 5L-6 10L3 0V-49M9 2L14 9L23 5",brass,2);
   for(let j=-43;j<=5;j+=10)for(const x of [-18,-8,11,20])nail(x,j);
   for(const y of [-40,-28,-16])line("M-3 "+y+"h11",bright,2)
  }
  path("M-26-58Q0-51 25-56L24-42Q2-35-25-43Z",cloth);
  line("M-20-49Q1-43 21-49",farm?ivory:brass,2);
  path("M-26-12Q-2-7 25-12L26-2Q0 4-27-2Z",hide);
  path("M-4-10H10V0H-4Z",brass);line("M0-6H6",ink,2);
  if(L>1)for(const x of [-20,-11,18])nail(x,-6,3)
 }
 function shoulder(){
  path("M-17 2Q-15-14 1-14Q16-12 17 6L15 27L-15 28Z",cloth);
  line("M-10 21L11 19",blue,3);
  line("M-9 3L-9 15","#ffffff45",3);
  if(armoured){
   path(L===3?"M-19 9Q-18-18 0-16Q15-14 17 6L9 13L-8 16Z":"M-15 4Q-12-18 4-14L13 3L-2 9Z",steel);
   line("M-12 4L-3 7L11 2",brass,2);
   for(const x of [-8,0,7])nail(x,-3);
   if(L===3)line("M-13 10L-7 13L11 9",bright,2)
  }
 }
 function bracer(){
  path("M-13-5L13-3L11 21L-11 22Z",cloth);
  if(L===3&&armoured){
   path("M-10 5L10 5L9 14L-9 16Z",steel);
   line("M-9 5L9 7M-8 12L8 13",brass,2)
  }
  band("M-8 20L8 20",farm?ivory:blue,4)
 }
 function leg(far){
  path("M-10-5L11-5L8 22L14 25Q25 27 21 35H-10Z",far?black:farm?"#524844":"#33262c");
  line("M-8 32H19",farm?ivory:"#ba8760",2.5);
  band("M-9 2H10",farm?ivory:hide,5);
  if(farm||L>=2)line("M-7 6L7 13L-7 19M8 6L-7 13L7 19",farm?"#b9a687":trim,2);
  if(rider&&!far){band("M-8 12Q-19 29-9 40H15Q21 29 9 17",brass,3);line("M-7 41H15",bright,2)}
 }
 function backKit(){
  if(iron)local(-28,-5,64,()=>{
   path("M-6-28H5L6 83Q6 96-3 98Z",black);
   band("M-9-16H10M-5 85H4",brass,5);band("M-1-31V-19",hide,7)
  });
  if(!farm&&L>=2)local(-22,-48,wave*3,()=>{
   path("M6-4Q-18-9-24 8L-30 23L-19 18L-16 26L2 13Z",cloth);
   line("M-22 11L-12 4",blue,2)
  });
  supplies();
  if(farm)local(-39,-17,-10,()=>{
   if(L>1||act==="carry"){
    for(let i=0;i<(L===3?6:3);i++)local(i*6-14,-25,-38+i*10,()=>{
     band("M0 0V-27","#b58939",2);
     path("M0-18Q-11-28 0-43Q9-30 0-18",bright,hide,1.3)
    });
    path("M-21-33H22L16 11Q0 17-16 11Z","#b67b3f");
    for(let y=-24;y<10;y+=8)line("M-15 "+y+"q14 4 30 0",bright,2);
    line("M-12-30L-9 9M0-28V12M12-30L9 9",hide,3);
    band("M-21-32H21",brass,5);
    if(L===3){
     band("M-17-28Q-31-18-27-8",blue,3);
     oval(-27,-7,6,7,brass);oval(-27,3,10,10,"#cc8833");line("M-29-2L-32 4",bright,2);
     band("M-32-14H-23",hide,3)
    }
   }else{oval(0,6,12,14,"#c1854f");band("M-9-3L8-1",hide,4)}
  });
  if(["shenji","sanyan"].includes(u.role))local(-34,-12,16,()=>{
   path("M-13-27H13L17 16H-15Z",hide);
   for(let i=0;i<=L;i++)local(-12+i*7,0,0,()=>{
    path("M-3 4V-34H3V4Z","#c08442");line("M-2-31H2M-2-24H2",bright,2)
   });
   band("M-14-12H14",blue,7);
   if(L===3){oval(-8,11,12,10,hide);nail(-8,7,3)}
  })
 }
 function shield(){
  if(u.shield==="round"){rattan();return}
  g.scale(.72+.06*L,.79+.13*L);
  path("M-25-45L-23-53L-11-61L14-61L26-51L28 45L17 55H-23Z",hide);
  path("M-19-44L-8-55H11L20-48L21 45L-17 49Z","#493136");
  line("M-16-44L-7-52H9L17-46L18 40L-14 43Z",brass,2);
  for(let x=-10;x<16;x+=8)line("M"+x+"-43v83","#79513c",1.4);
  // 虎面漆纹，不以阵营色或文字识别。
  local(1,-7,0,()=>{
   for(const d of [-1,1]){
    g.save();g.scale(d,1);
    path("M0-19L10-22L15-33L17-16L11-11L17-6L12 10L4 20H0",brass,ink,1.5);
    path("M2-8L14-14L12-5L4-2Z",ivory);oval(7,-7,2,3,ink,null);
    path("M5 8L11 6L8 18Z",ivory,ink,1);
    line("M2-15L7-16M10 2L15 0",ink,2);
    g.restore()
   }
   path("M-6 1H6L0 7Z",black);line("M-3 12H3",ink,2)
  });
  if(L>1)for(const y of [-39,29]){band("M-24 "+y+"h50",steel,6);for(const x of [-17,0,18])nail(x,y,2.6)}
  if(L===3){band("M-22 51L19 49L26 43M-21-50L-10-60H14L24-51",brass,5);nail(1,-50,5)}
 }
 function supplies(){
  if(u.role==="drummer")local(-48,-19,wave*5,()=>{
   band("M-11-12L19-38L34-21",hide,4);
   oval(0,0,20,26,brass);oval(0,0,16,22,"#b97736",bright,2);
   oval(-2,-1,9,12,brass,hide,2);
   line("M-8-3Q-7-10-2-10",bright,2.5);
   if(L>1)for(const y of [-17,17])nail(0,y,2)
  });
  if(u.weapon==="bow")local(-39,-22,-21,()=>{
   for(let j=0;j<L+2;j++)local(j*7-13,-15,(j-2)*5,()=>{
    band("M0 0V-39",brass,2);
    path("M0-24L-4-32L-3-45L4-38L4-30Z",ivory,hide,1)
   });
   path("M-17-28H17L15 24L-14 27Z",hide);
   band("M-16-25H16M-13 18H14",brass,4);nail(0,-12,4)
  });
  if(u.role==="scout")local(-35,-24,-20,()=>{
   band("M0 32V-42",hide,14);
   band("M-7-41H7M-7 29H7",brass,5);
   if(L>1){oval(-10,9,11,13,"#bb7436");nail(-10,3,3)}
   if(L===3)path("M-11-32L-33-18L-21-19L-30-4L-9-16Z",ivory)
  });
  if(u.role==="medic")local(-46,-14,-11,()=>{
   for(let i=-1;i<=1;i++)local(-5+i*7,-20-9*L,30*i,()=>{
    path("M0 3Q-18-12 0-30Q13-13 0 3Z","#578258");line("M0 0V-20","#b7ce77",2)
   });
   for(let i=0;i<L;i++)local(0,3-16*i,0,()=>{
    path("M-22-16H18V0H-22Z","#a45534");
    line("M-21-13H16",bright,2);nail(-3,-7,3)
   });
   band("M-14 4V-"+(L*16)+"M8 4V-"+(L*16),hide,4);
   if(L===3){oval(-24,0,10,12,brass);oval(-24,-12,6,6,brass)}
  });
  if(u.role==="guard")local(-33,-32,-22,()=>{
   band("M0 38V-52",blue,12);
   band("M-6-48H6M-6 28H6",brass,5);
   if(L>1)band("M-6-33H6",brass,5)
  })
 }
 function herbs(){
  if(act==="dress"){
   path("M-10-9L-5-30Q6-36 12-24L9-5Z",ivory);
   line("M-7-15L11-11M-5-20L11-16","#ab8a6d",2)
  }else{
   for(let j=-1;j<=1;j++)local(0,-10,j*33,()=>{
    path("M0 4Q-15-18 1-34Q14-16 0 4Z",j?"#437353":"#82a95b");
    line("M0 0V-23",bright,1.5)
   });
   band("M-8-10H7",ivory,4)
  }
 }
 function kit(){
  if(u.role==="guard"){
   path("M-25-2L-34 17L-17 22L-11 2Z",steel);line("M-27 7L-15 10M-30 14L-18 17",brass,2)
  }
  if(u.role==="drummer")local(42,-13,6,()=>{
   g.scale(.77+.1*L,.77+.1*L);
   path("M-30-13Q-34 2-29 24Q0 39 29 24Q34 0 30-13Z","#a43125");
   oval(0,-13,30,12,ivory);oval(0,-13,23,8,"#deac70",hide,1);
   line("M-27 20Q0 33 27 20",bright,3);
   for(let i=-2;i<=2;i++)nail(i*12,5-1.2*i*i,2);
   if(L>1)path("M-9 17L0 8L9 17L0 25Z",brass);
   if(L===3)for(const x of [-22,22])path("M"+x+" 27l-5 17l6-4l6 3l-4-16Z",tuft)
  })
  if(u.weapon==="mallet")local(...pose.back,()=>local(...pose.wrist,()=>{
   local(0,24,-pose.back[2]-pose.wrist[2]-76+32*beatAt(act,f),()=>{
    mallet();oval(0,0,9,10,u.skin);line("M-4 2L-2 5M1 2L3 5","#a85e46",1.2)
   })
  }))
 }
 function mallet(){
  band("M0 7V-32",hide,5);oval(0,-33,6,7,brass);line("M-3-34H4",bright,2)
 }
 function bow(){
  const b=(rider?54:61)+L*4;
  for(const sign of [-1,1]){
   g.save();g.scale(1,sign);
   band("M0 0Q26 "+(-b*.63)+" -4 "+(9-b)+"L-12 -"+b,hide,7);
   line("M-2 0Q19 "+(-b*.62)+" -6 "+(10-b),bright,2);
   if(L>1)band("M-4 "+(9-b)+"L-12 -"+b,L===3?ivory:brass,4);
   g.restore()
  }
 }
 function string(x,y,loose){
  const b=(rider?54:61)+L*4;
  line("M-12 -"+b+"L"+(loose?"-11 0":x+" "+y)+"L-12 "+b,ink,1.8);
  if(!loose)local(x,y,Math.atan2(-y,-x)/rad,()=>{
   band("M0 0H109","#b57a44",2);
   path("M100-5L118 0L100 5Z","#cedcd9");
   path("M1 0L-8-5H9L17 0Z",ivory,hide,1)
  })
 }
 function rattan(){
  g.scale(.74+.1*L,.81+.1*L);
  oval(0,0,46,46,"#bf7f3c",ink,3);
  for(let i=0;i<12;i++)local(0,0,i*30,()=>line("M0-44V-6",hide,2));
  for(let r=8;r<46;r+=6){
   oval(0,0,r,r,"#00000000",hide,4);
   oval(0,0,r-1,r-1,"#00000000",bright,2)
  }
  for(let i=0;i<(L+1)*4;i++)local(0,0,i*90/(L+1),()=>line("M-3-44L2-38",L===3?blue:hide,3));
  oval(0,0,10,10,hide);nail(0,0,5)
 }
 function polearm(){
  const bamboo=u.weapon==="bamboo",fork=u.weapon==="fork",blade=u.weapon==="longDao";
  const len=iron?137+L*9:bamboo?155+12*L:blade?45:105+11*L;
  band("M0 "+(blade?17:53)+"V-"+len,bamboo?"#827333":hide,blade?9:8);
  line("M-1 "+(blade?13:51)+"V-"+len,bright,1.6);
  band("M-4 "+(blade?15:49)+"h8",brass,5);
  if(bamboo){
   for(let i=0;i<6;i++)band("M-4 "+(30-31*i)+"h8","#9e9c50",3);
   // 保留中轴直竹，枝节逐层向外挑起，筅头和两手之间留一段净杆。
   for(let j=0;j<4+L;j++)for(const sign of [-1,1])local(0,-61-j*16+(sign>0?3:0),0,()=>{
    g.scale(sign,1);
    const span=36+2*L-j*2;
    band("M0 0L"+(span*.7)+"-12L"+span+"-38","#817335",4.5);
    band("M"+(span*.56)+"-10l4-21","#9c9344",3);
    if(j%2===0)band("M"+(span*.76)+"-17l14-8","#b29445",3)
   })
  }
  local(0,-len,0,()=>{
   if(iron){
    path("M-7 5L-10-15L0-47L10-15L6 5Z",grad("#687c93","#f4fbeb",-8,5));
    line("M0-40V-2",ivory,2);
    path("M-6 6Q-22 22-15 47L-8 39L0 55L6 32L13 38Q22 19 6 6Z",tuft);
    line("M-2 13L-6 36M6 12L9 27","#ff7844",2);
    for(let j=0;j<L;j++)band("M-6 "+(6+j*7)+"h12",brass,4);
    return
   }
   if(blade){
    path("M-6 2Q-4-72-22-"+(88+L*12)+"Q6-"+(80+L*11)+" 8 2Z",grad("#78909c","#eff2df",-9,7));
    line("M1-5Q2-59-13-"+(74+8*L),ivory,2);
    oval(0,0,14,5,brass);if(L>1)band("M-5 10H5",brass,4);
    return
   }
   path("M-6 4L-8-9L0-36L8-9L5 4Z","#e3efea");
   path("M0-31L7-8L1 1Z","#83949c",null);
   if(fork)for(const sign of [-1,1]){
    g.save();g.scale(sign,1);
    path("M0 7Q26 0 23-25L28-18Q33 5 0 15Z","#b1c5c3");
    if(L>1)path("M23-5L36-15L28 0Z",brass);
    g.restore()
   }
   if(!bamboo)for(let i=-2;i<=2;i++)local(i*2,6,10*i+3*wave,()=>{
    band("M0 0Q3 9 0 "+(19+L*2),i%2?"#ed5634":tuft,3)
   });
   band("M-6 3H6",brass,5)
  })
 }
 function blast(v){
  if(v<0||v>=1)return;
  g.save();g.globalAlpha*=.9*(1-v);
  for(let i=0;i<6;i++){
   const r=5+(i%3+1)*6*v;
   oval(4+i*6+v*37,-v*(31+i*5)+Math.sin(i*7)*11,r,r*.86,i%2?"#fff1d6":"#817a78",null)
  }
  g.restore();
  if(v<.36){
   path("M0-4L14-13L12-6L39-16L32-5L61 0L28 5L36 14L12 6L15 13L0 4Z","#ff8128","#bd4223",1.5);
   path("M1-3L15-5L13-1L45 0L18 2L22 7L1 3Z","#fff9ba",null)
  }
 }
 function triple(){
  const {shift,travel,channel,ram}=lock(u,act,f),end=barrel(u);
  local(0,0,-90,()=>local(-shift,0,0,()=>{
   band("M-45 0H72",hide,11);line("M-42-2H68",brass,2);
   band("M-42-6V6",brass,5);
   for(const [i,y] of [0,-11,11].entries())local(0,y,0,()=>{
    const x=end-(i?5:0);
    band("M51 0H"+x,steel,10);line("M55-2H"+x,"#91a5a6",2);
    oval(x,0,4.6,6,brass);oval(x+1,0,2.5,4,black,null);
    if(act==="volley"||act==="attack")local(x+4,0,.1,()=>blast((f-times[i])/.27))
   });
   for(const x of [56,79,end-17]){
    band("M"+x+"-17v34",L===1?trim:brass,5);
    if(L===3)nail(x,0,3)
   }
   if(ram)local(end,channel,0,()=>{
    g.globalAlpha*=ram;band("M-6 0H"+(travel+19),brass,4);nail(travel+19,0,3)
   })
  }))
 }

 function gun(){
  const {ram,shift,travel,kick}=lock(u,act,f),end=barrel(u);
  local(0,0,-90,()=>local(-shift,0,0,()=>{
   path("M-30-7L28-7L"+(end-15)+"-4V2L18 5L-6 7L-34 14L-39 11Z",grad("#643322","#b56732",-30,56));
   line("M-32 9L-10 3L"+(end-20)+" 0","#e3a557",2);
   path("M-17-13H"+end+"v9H-17Z","#35404b");
   line("M-15-11H"+end,"#a1b4b7",2);
   for(const x of [28,end-27,end-4])local(x,-8,0,()=>path("M-2-6H2V5H-2Z",brass,ink,1));
   path("M18-13V-21H23L26-13ZM"+(end-15)+"-13l4-6l3 6Z",black);
   oval(1,5,7,7,"#653629",ink,2);
   line("M1 0L-2 7",ink,3);
   path("M-4-6H24L20 2H-6Z",brass);
   nail(19,-2,2);
   local(14,-6,kick*41,()=>{
    band("M0 0Q-8-6-5-15L-12-17",brass,3);
    band("M-15-17Q-25-18-27-7C-41 20-20 32-13 12",ivory,2.6);
    oval(-15,-18,3,3,"#ff6423",ink,1)
   });
   if(!ram)band("M51 6L"+(end-9)+" 5",hide,2.5);
   if(ram)local(end,-8,0,()=>{
    g.globalAlpha*=ram;
    band("M0 0H"+(travel+22),brass,4);nail(travel+22,0,3)
   });
   if(L>1)band("M-31-6L-37 11",brass,4);
   if(L===3)line("M-26 2L-20-2L-15 1",bright,2);
   if(act==="attack")local(end,-8,0,()=>blast((f-.47)/.51))
  }))
 }
 function weapon(){
  if(u.weapon==="matchlock"){gun();return true}
  if(u.weapon==="triple"){triple();return true}
  if(shafts.includes(u.weapon)){polearm();return true}
  if(u.weapon==="herb"){herbs();return true}
  if(u.weapon==="mallet"){mallet();return true}
  if(u.weapon==="sword"||u.weapon==="knife"){
   if(u.weapon==="knife")g.scale(.86,.61);
   g.scale(1,.77+.1*L+(rider?.14:0));
   path("M-5 22L-4-20H4L6 22Z",hide);band("M-6 21H6",brass,5);
   path("M-6-15Q-6-69-21-111Q-3-103 3-71Q8-46 7-15Z",grad("#81969f","#eefbfa",-10,8));
   line("M-1-20Q0-67-14-97","#ffffff",2);
   oval(0,-16,14,4,brass);line("M-9-17H10",bright,2);
   if(L===3){path("M-6-21L-2-31L6-23L7-18H-6Z",brass);nail(0,-22)}
   return true
  }
  if(u.weapon==="hoe"){
   if(act==="carry"){
    local(0,0,-90,()=>{
     path("M-10-14Q15-26 43-10L44 10H-11Z","#cda25b");
     line("M4-15L6 9M31-15L30 9",hide,3)
    });return true
   }
   const len=act==="reap"?47:["mine","build","repair"].includes(act)?67:78+5*L;
   band("M0 28V-"+len,"#a26035",7);line("M1 21V-"+len,bright,1.4);
   local(0,-len,0,()=>{
    path(act==="mine"?"M-28 12Q0-23 29 11L6 2H-8Z":act==="reap"?"M-5-3Q40-16 28 20Q24 0 0 5Z":
     ["build","repair"].includes(act)?"M-18-10H18V9H-18Z":"M-5-5L28-1L38 12L31 19L21 9L-6 5Z",grad(steel,"#acbabc"));
    band("M-4 5H5",brass,3)
   });return true
  }
  return false
 }
 function fingers(){
  path("M-8 3Q-11-9-4-9H5Q10-6 8 4L3 7H-4Z",u.skin,ink,1.6);
  line("M-4-5V2M1-6V1","#af6844",1.4)
 }
 function horse(){
  const coat=u.horseColor,shade="#4e2c2a",bob=run?5*Math.cos(phase*2):wave*1.6;
  if(act==="death")g.globalAlpha*=Math.max(0,1-f/.72);
  local(0,-94+bob,0,()=>{
   local(-75,-15,wave*(run?12:4),()=>{
    path("M9-8Q-26-27-44 4Q-54 26-76 25L-65 33L-75 39Q-43 45-29 24L-34 35Q-9 27-13 8L9 4Z",black);
    line("M-3-7Q-28-10-37 12Q-44 26-57 29","#785141",3);
    band("M-19-10L-12 6",brass,5)
   });
   function hoof(x,a,b,k,far){
    const col=far?shade:coat;
    local(x,10,a+(run?32*Math.sin(phase+k):0),()=>{
     path("M-18-16Q-19 14-9 38L8 38L18-13",col);
     local(0,35,b+(run?43*Math.max(0,Math.cos(phase+k)):0),()=>{
      path("M-9-5Q0-12 9-4L6 24L10 39L-7 40L-5 23Z",col);
      path("M-6 19L7 25L10 39H-7Z",far?"#b5906e":ivory);
      path("M-8 36H11L18 46H-9Z",black);line("M-5 43H12","#826253",2)
     })
    })
   }
   hoof(-51,-19,28,0,true);hoof(56,18,-21,Math.PI,true);
   path("M-86-4Q-88-43-43-39Q17-33 40-63L77-100L99-75Q74-45 84-1Q79 45 12 36L-37 32Q-84 32-86-4Z",grad(coat,shade,-40,68));
   path("M-72 6Q20 26 41-56L84-95L91-73Q69-38 74-12Q59 38-35 28Z",coat,null);
   path("M17-39Q39-99 81-100L98-78L72-75L64-63L62-73L46-50L43-57Z",black);
   line("M40-63L54-81M52-71L66-87","#76514a",3);
   hoof(-62,25,-22,Math.PI,false);hoof(54,-44,68,0,false);
   line("M-75-7Q-73-23-55-24M51-15Q43-29 58-49","#ffe5aa58",5);
   band("M-42-30Q-44-3-80 9M33-39Q53-1 79-5L55 22",hide,8);
   band("M-13-32L-10 36",hide,10);
   for(const [x,y] of [[-68,4],[64,-9],[76,-4]])nail(x,y,5);
   if(L>1)for(const x of [-69,62,73])local(x,x<0?7:x-68,4*wave,()=>{
    path("M0 0L-6 16L0 14L5 18L4 3Z",tuft);nail(0,1,3)
   });
   if(iron){
    // 分片颈甲、护胸和裙甲，马腿保留完整关节。
    for(let i=0;i<3+L;i++)local(66-i*6,-72+i*14,-5,()=>{
     path("M-13-10L18-9L24 7L-20 10Z",grad(trim,blue));
     line("M-19 9L23 6",L>1?brass:"#95a5ad",2.6);nail(9,0,2.4)
    });
    path("M37-37Q62-16 83-25L88 8L64 37L31 23Z",steel);
    line("M39 20L63 31L83 6L81-20",brass,4);
    oval(65,1,13,13,brass);oval(65,1,8,8,blue);nail(65,1,5);
    if(L>=2)for(let i=0;i<3;i++)local(-76+14*i,-24+i*3,9,()=>{
     path("M-7 0H9L13 42L3 52L-8 39Z",steel);
     line("M-7 34L12 34M-7 14L10 14",brass,2);nail(1,6)
    });
    if(L===3)band("M-81-26Q-59-46-41-25",bright,5)
   }
   // 长方鞍鞯配包角、金属镫和络头，马饰保留固定色。
   path("M-52-35Q-4-26 33-38L41 8L-48 12Z",blue);
   line("M-47-26L-43 6L35 2L30-30",brass,3);
   if(L===3){
    for(const x of [-39,-27,19,30])nail(x,-2,3);
    path("M-68-23L-51-31L-49 4L-63 12L-71 7Z",hide);
    line("M-67-18L-62 4L-52-1",brass,3);nail(-60,-14,3)
   }
   band("M-41-44Q-34-25 20-36L27-51",hide,11);
   local(86,-79,3*wave,()=>{
    path("M-18 6L-23-31L-8-21L-5-14L11-34L12-12Q27-4 34 12L53 28Q56 47 39 47L12 31Q-17 29-18 6Z",coat);
    path("M-22-16Q-6-25 13-15L23-4L8-8L8-1L-7-7Z",black);
    path("M15-6L25 0L39 28L31 32Z",ivory,null);
    path("M26 38L44 20Q61 30 49 45L39 47Z","#dcac80");
    oval(44,32,4,3,ink);line("M33 39L44 41",ink,2);
    oval(12,7,6,5,ink);oval(14,5,2,2,ivory,null);
    band("M-9-11L6 24L27 37L43 20",hide,6);nail(26,35,5);
    band("M-13-4L17-10",blue,6);nail(-9,-5,4);
    if(iron){
     path("M-10-12L15-18L35 3L41 18L31 24L21 0L2-2Z",steel);
     line("M-3-11L16-13L33 7L37 17",brass,3);
     if(L===3)path("M-5-14Q-9-34-34-34L-23-27L-35-24L-6-7Z",tuft)
    }
    if(L>1)nail(6,-8,6);
    if(L===3){
     path("M-7-7L-17 10L-16 3L-25 13L-22 3L-28 7L-18-9Z",tuft);
     path("M9-10L17-19L28-6L22 1Z",brass);nail(18,-9,3)
    }
   });
   const m=new DOMMatrix();
   for(const [x,y,a] of [pose.root,pose.chest,pose.back,pose.wrist,[0,24,0]])m.translateSelf(x,y).rotateSelf(a);
   if(["triple","bow"].includes(u.weapon))band("M111-43Q85 5 25-41",hide,3);
   else band("M111-43Q85 3 "+m.e+" "+(m.f+94-bob),hide,3)
  });
  g.globalAlpha=1
 }
 return {head,robe,shoulder,bracer,leg,backKit,shield,weapon,horse,bow,string,kit,pairedMallets:true,fingers:gripFor(u,act,f)?fingers:null}
}
})();
