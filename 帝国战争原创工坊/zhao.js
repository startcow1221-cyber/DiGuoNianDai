// 战国赵。毡檐、耳片、腰盾、低鞍和结尾的依据及推演见赵国设计。
const zhaoRoles={worker:"漳水农夫",infantry:"邯郸盾卒",rider:"代地骑射",cavalry:"云中突骑",
 swordsman:"城门剑士",pike:"漳岸矛手",ge:"边戈卒",guard:"百金士",
 archer:"雁门弓手",crossbow:"关塞弩手",medic:"行医",beaconer:"候火卒",
 scout:"代北候骑",lancer:"上党冲骑",border:"诱骑",remount:"牧马役"};
for(const [id,gear,skill,clips] of [
 ["border","dart","投矛",{withdraw:["佯退",.9,true]}],
 ["remount","switchRod","引马",{lead:["递缰",1.25,false]}],
 ["beaconer","torch","举火",{warn:["传警",1.45,true]}]
]){
 types[id]=zhaoRoles[id];formations[id]=[types[id],gear,skill,clips]
}
const zhaoLight=r=>["medic","scout","remount","beaconer"].includes(r);
function zhaoString(id,f){
 const load=id==="load",grip=load?Math.max(0,Math.min(1,f/.26,(1-f)/.27)):0;
 const slide=load?Math.max(0,Math.min(1,(f-.26)/.47)):1;
 const loose=id==="attack"&&f>.5;
 return {grip,notch:loose?55:55-43*slide,loaded:!loose&&!load||load&&f>.83}
}
const zhaoHat=u=>u.role==="worker"?"felt":zhaoLight(u.role)?(u.tier===3?"hood":"felt"):["felt","leather","fur"][u.tier-1];
registerNation("ZHAO",{
 name:"赵军",roles:zhaoRoles,twoHanded:["shaft","ge","halberd","lance","spear","hoe"],defaultRole:"infantry",helm:"felt",helmFor:zhaoHat,coat:"hide",
 helms:{hood:"风帽",felt:"毡帽",leather:"革帽",fur:"毛缘胄",ridge:"低脊胄",cheek:"护颊胄"},
 coats:{short:"短襟",hide:"革甲"},weapons:{hoe:"铁锄",sword:"直剑",bow:"短弓",spear:"骑矛",shaft:"步矛",ge:"戈",halberd:"戟",
  cross:"臂弩",herb:"药草",torch:"传炬",knife:"短剑",lance:"长骑矛",dart:"投矛",switchRod:"牧杖",none:"空手"},
 catalogX:u=>u.role==="medic"?69:u.weapon==="spear"?56:u.role==="lancer"?54:u.horse?65:["pike","ge","guard"].includes(u.role)?50:60,
 catalogScale:u=>u.role==="lancer"?.37:u.role==="medic"?.435:undefined,
 scale:u=>u.role==="lancer"?.77:u.horse?.87:.97,
 previewOffset:(u,id)=>id==="death"?[0,-48]:[0,0],
 gripFor(u,id,f){
  if(u.weapon==="cross"){
   const {grip,notch}=zhaoString(id,f);
   return [36+(notch-36)*grip,-11*grip]
  }
  if(["shaft","ge","halberd","lance"].includes(u.weapon))return [42,0];
  // 刺出时前握点向后滑，给两肘留出余量。
  if(u.weapon==="spear")return [58-(firing(id)?19*Math.exp(-(((f-.49)/.16)**2)):0),0];
  if(u.weapon==="hoe"&&["attack","mine","build","reap","repair","carry"].includes(id)){
   const swing=Math.sin((id==="repair"?4:2)*Math.PI*f);
   return [id==="carry"?26:30-4*swing,0]
  }
 },
 art:zhaoArt,pose:zhaoPose
});
for(const [role,label] of Object.entries(zhaoRoles))for(let tier=1;tier<=3;tier++){
 const farm=role==="worker",horse=["rider","cavalry","lancer","remount","scout","border"].includes(role);
 roster.push({id:"ZHAO_"+role+"_L"+tier,side:"ZHAO",role,tier,name:"赵 · "+label+" L"+tier,
  horse,weapon:role==="pike"?"shaft":formations[role][1],beard:false,cape:false,helm:zhaoHat({role,tier}),
  coat:farm||zhaoLight(role)||tier===1&&role!=="guard"?"short":"hide",shield:role==="infantry"?"tower":"none",
  cloth:farm?"#c16934":horse?"#902e66":"#81325b",armor:["#80504a","#573746","#39283f"][tier-1],
  skin:farm?"#edab72":"#fac28c",horseColor:["#bd6437","#773831","#d89a57"][tier-1],bones:{},frames:{}})
}
function zhaoPose(p,u,id,f){
 const wave=Math.sin(f*2*Math.PI),run=running(id),fall=-p.root[2]/86;
 const hit=Math.exp(-(((f-.49)/.16)**2)),strike=firing(id)?hit:0,hurt=id==="hit"?Math.sin(f*Math.PI):0;
 const t=Math.sin(Math.PI*f),role=u.role;
 if(u.horse){
  const bow=u.weapon==="bow";
  p.root[0]=(bow?-19:-5)-12*fall-6*hurt;
  p.root[1]+=5+(run?3*wave:0);
  p.chest[2]=(bow?-14+9*strike:20+8*strike+(run?6:0))+3*wave-15*hurt;
  p.head[2]+=bow?11:-15;
  p.leg[2]=bow?-38:-51;p.knee[2]=bow?60:89;
  p.far[2]=-22;p.shin[2]=38;
  if(bow){
   p.back[2]=-97-9*strike;p.wrist[2]=15;
   p.arm[2]=-56+29*strike+4*wave;p.elbow[2]=-82-34*strike;
  }
  if(u.weapon==="spear"){
   p.arm[2]=-6-64*strike;p.elbow[2]=-58+17*strike;
   p.gear[2]=(run?72:66)+22*strike+3*wave;
   if(id==="dash"){p.chest[2]+=9;p.arm[2]-=14;p.gear[2]+=13}
  }
 }else if(u.role==="infantry"){
  if(!run){p.leg[2]=28;p.knee[2]=-30;p.far[2]=-27;p.shin[2]=24;p.root[1]+=4}
  const push=id==="bash"?hit:0,cover=id==="guard"?1:0;
  p.back[2]=-46-34*push-25*cover;p.wrist[2]=-32-8*cover;
  p.arm[2]=32-88*strike+6*wave;p.elbow[2]=-36-14*strike;
  p.gear[2]=-37+161*strike+4*wave+12*push;
  p.chest[2]+=7+8*push;p.head[2]-=6
 }else if(u.role==="worker"&&id==="idle"){
  p.chest[2]=9;p.gear[2]=67+3*wave;p.arm[2]=-11;p.elbow[2]=-67
 }
 if(["shaft","ge","halberd","lance"].includes(u.weapon)){
  const axe=role==="ge",heavy=role==="guard",horse=role==="lancer",hook=id==="hook"?t:0;
  const rush=id==="breach"?hit:0,thrust=strike+hook+rush,brace=id==="brace";
  p.arm[2]=-8-32*thrust+3*wave;p.elbow[2]=-56+6*thrust;
  p.chest[2]=(horse?9:brace?17:6)+thrust*11-10*hurt+2*wave;
  p.gear[2]=(horse?(run?78:53):brace?77:axe?49:heavy?47:54)+wave*3+(heavy?59:axe?54:horse?34:35)*thrust;
  p.root[0]+=horse?4*strike:15*thrust;
  if(id==="charge"){p.chest[2]+=13;p.arm[2]-=21;p.gear[2]+=11}
  if(horse){p.head[2]+=7;p.leg[2]=-34;p.knee[2]=63}
  else if(!run){p.leg[2]=24;p.knee[2]=-20;p.far[2]=-27;p.shin[2]=20}
 }
 if(role==="swordsman"){
  const stab=id==="stab"?hit:0;
  p.chest[2]+=6+13*stab;p.arm[2]=-16-58*stab-51*strike+wave*5;p.elbow[2]=-51+19*stab;
  p.gear[2]=123-36*stab-103*Math.sin(strike*Math.PI)+19*strike+6*wave;
  p.back[2]=-65+45*strike;p.wrist[2]=-67;p.root[0]+=18*stab
 }
 if(role==="archer"){
  const draw=id==="aim"?f:strike,pick=id==="nock"?t:0;
  p.chest[2]=-3+6*draw-10*hurt;p.arm[2]=-52+36*draw+96*pick+wave*4;p.elbow[2]=-63-66*draw-72*pick;
  p.back[2]=-86-11*draw;p.wrist[2]=-9;
  if(!run){p.leg[2]=23;p.far[2]=-26}
 }
 if(u.weapon==="cross"){
  const load=id==="load"?t:0,sight=id==="sight"?1:0;
  p.chest[2]=5+10*load-8*hurt;p.arm[2]=-19-6*sight+wave*3;p.elbow[2]=-65;
  p.gear[2]=76+14*sight+17*strike+23*load+wave*2;p.root[1]+=9*load;
  p.head[2]+=11*load;
  if(!run){p.leg[2]=26;p.far[2]=-26;p.knee[2]=-27;p.shin[2]=23}
 }
 if(role==="beaconer"){
  const call=id==="warn"?1:0;
  p.arm[2]=-30-60*strike-38*call;p.elbow[2]=-41-7*wave;
  p.gear[2]=30-13*strike+call*wave*21;p.back[2]=-20;p.wrist[2]=-46;p.head[2]-=8*strike
 }
 if(role==="medic"){
  const bind=id==="dress"?wave:0;
  p.arm[2]=-22-42*strike+10*bind;p.elbow[2]=-52-14*bind;p.back[2]=-39-16*strike;
  p.wrist[2]=-39-10*bind;p.chest[2]=21+10*strike+2*wave-12*hurt;p.head[2]-=14;
  p.gear[2]=19+wave*9+40*strike;p.root[0]-=8;
  if(!run){p.leg[2]=32;p.knee[2]=-15;p.far[2]=-40;p.shin[2]=31;p.root[1]+=5}
 }
 if(role==="scout"){
  const look=id==="look"?1:0;
  p.chest[2]=29-27*look+3*wave-11*hurt;p.back[2]=-57-82*look;p.wrist[2]=-23;
  p.arm[2]=30-86*strike;p.elbow[2]=-28;p.gear[2]=-100-148*strike+6*wave+82*fall;
  p.leg[2]=-62;p.knee[2]=99;
  if(id==="dash"){p.chest[2]+=10;p.gear[2]+=22}
 }
 if(role==="border"){
  p.chest[2]=-12+26*strike-12*hurt;p.head[2]+=25-12*strike;
  p.arm[2]=74-171*strike+wave*5;p.elbow[2]=-160+148*strike;
  p.gear[2]=-51+140*strike+wave*6;p.back[2]=-49;p.wrist[2]=-25;
  p.leg[2]=-18;p.knee[2]=35
 }
 if(role==="remount"){
  const pass=id==="lead"?t:strike;
  p.chest[2]=2+14*pass+wave*3-10*hurt;p.head[2]+=12;p.arm[2]=-27-38*pass;p.elbow[2]=-49;
  p.gear[2]=35+58*pass+wave*4;p.back[2]=-37-29*pass;p.wrist[2]=-34;
  p.leg[2]=-26;p.knee[2]=35
 }
}
function zhaoArt(g,u,act,f,{path,line,oval,local,grad,pose}){
 const L=u.tier||1,ink="#2b1b29",dark="#312033",leather="#89402b",tan="#bb7140",gold="#e4a344",sun="#ffe29a",
  bone="#ffebc1",wool="#c28a5a",metal="#bdd0d2",armor=u.armor,cloth=u.uniform||u.cloth,
  farm=u.role==="worker",ride=u.horse,plate=u.coat==="hide",wave=Math.sin(2*Math.PI*f);
 const role=u.role,heavy=role==="guard"||role==="lancer";
 function band(d,col,w){line(d,ink,w+3);line(d,col,w)}
 function stud(x,y,r){oval(x,y,r,r,gold,ink,1.6);oval(x-r*.22,y-r*.24,r*.42,r*.42,sun,null)}
 function head(){
  const soft=u.helm==="felt",mid=u.helm==="leather",fur=u.helm==="fur",cheek=u.helm==="cheek";
  if(u.helm==="hood"){
   path("M-40 4Q-59-26-27-49Q5-62 33-31L41-14Q18-22-12-16L-23 0L-19 20L-5 38L-47 36L-62 19Z",grad(dark,leather));
   band("M-10 31L-27 11Q-36-28 39-16",bone,7);
   line("M-44-11L-40 7L-50 19M-36 18L-30 28",wool,3);return
  }
  if(farm&&soft){
   // 垂软帽袋与反折的布边，不戴铜箍或耳甲。
   path("M-41-8Q-44-23-57-16Q-63-38-36-47Q-23-56-3-48Q31-49 38-13Z",grad("#79533b","#daa66b"));
   path("M-39-20Q-56-26-58-15L-49-6Q-36-14-30-8L-31 2Q-52 1-54 25L-64 15Q-63 0-47-4Z","#98663f");
   path("M-45-18Q-16-31 14-23Q43-25 46-11Q12-17-28-5Q-47 1-45-18Z",grad("#b58a5c",bone));
   line("M-44-27Q-25-46-9-42M-18-32Q-6-39 13-35","#edc58d",3);
   line("M-38-13Q-10-21 26-18","#906344",2);
   if(L>1)line("M-52-14Q-48-21-39-15M-54-9L-48-8",bone,4);
   if(L===3)path("M-19-44L0-43L-3-32L-22-34Z","#bf8356","#784b36",1.5);
   return
  }
  const wrap=soft?"#864134":armor;
  // 软帽的折尖往后压，左右两块缘片与眉线贴合。
  if(soft||mid){
   path(soft?"M-41-8Q-46-31-29-43Q-52-52-35-55Q-12-62 9-48Q32-39 39-14Z":
    "M-43-6L-39-35Q-24-57 1-52Q33-47 40-13Z",grad(dark,wrap));
   line(soft?"M-35-50Q-2-50 20-28M-26-42L-13-37":"M-34-31Q-18-44 0-47L17-24",tan,3);
   if(mid)band("M-19-49Q-1-41 5-19",leather,7);
  }else{
   path(cheek?"M-48-8L-42-35L-14-50L11-50L34-33L41-13Z":
    "M-44-7Q-44-49-9-54Q31-56 40-14Z",grad("#241a30",armor));
   if(fur){
    path("M-35-23Q-31-50-7-53Q-15-40-11-23ZM-5-52Q12-41 16-23L32-23Q26-43-5-52",grad(leather,tan),ink,1.6);
    line("M-6-51Q4-38 4-23M-34-23Q-32-39-18-45",gold,2.5);
   }else if(cheek){
    path("M-43-34L-16-51L12-51L35-33L18-37L-12-39Z",grad(tan,gold));
    line("M-11-38L-6-21M12-36L19-19",wool,3)
   }else{
    path("M-36-36Q-16-64 9-55Q33-41 36-24L22-32Q2-50-36-36Z",grad(leather,gold));
    line("M-27-27Q3-42 29-26",wool,3)
   }
  }
  const heavy=fur||soft&&L===3;
  path(heavy?"M-49-11Q-46-28-27-25Q-4-32 19-26Q40-26 44-14L39-9Q7-19-20-7L-45 1Z":
    "M-44-14Q-8-29 39-20L45-12Q11-17-25-6L-44 0Z",heavy?grad(wool,bone):grad(leather,gold));
  if(heavy)line("M-35-18L-27-21L-22-20L-13-24L-6-22L3-25L12-23L20-24L33-20",bone,3);
  else line("M-35-12Q0-24 36-17",sun,2);
  if(soft&&L===1){
   path("M-44-9L-37 9L-42 20L-50 12Z",leather);stud(-35,-7,5);return
  }
  path(cheek?"M-43-11L-19-11L-13 10L2 27L-9 36L-34 26L-48 8Z":
   "M-44-12L-22-11Q-16 10-24 21L-33 33Q-56 24-49 2Z",grad(dark,wrap));
  line(cheek?"M-18-4L-14 13L-5 26L-10 30L-29 22":"M-43-3Q-50 16-33 26L-28 19",heavy?bone:gold,4);
  stud(-32,0,cheek?10:7);
  if(!soft)line("M-26 15Q-12 32 9 34",leather,3)
 }
 function robe(){
  path("M-23-51L20-49L22-13L32 18L8 22L1 10L-7 25L-35 18L-22-15Z",cloth);
  if(ride){
   // 两瓣短襟沿大腿分开，留出膝与靴。
   path("M-21-19Q-39-11-64-11L-55-1L-68 8Q-45 27-19 22L-4 3Z",cloth);
   line("M-61 8Q-41 19-22 17",bone,4);
   path("M-21-12L5 4L-18 19L-39 16Z","#32112845",null)
  }
  if(heavy&&plate&&L>1){
   // 甲片下露出宽幅战袍。重骑后襟分叉，颜色只取自衣料。
   path(ride?"M-17-30Q-56-34-94-8L-73-2L-91 24Q-55 37-20 33L-1 9Z":
    "M-23-23L-55 25L-31 34L-2 38L32 33L26-14Z",cloth);
   line(ride?"M-85 22Q-48 30-25 27":"M-49 22Q-29 33-5 32L26 28",bone,4);
   path("M-26-12L24-13L36 25L7 30L0 14L-7 30L-39 19Z",armor);
   line("M-34 14L-9 22L0 4L9 23L30 19",gold,3);
   for(const k of [-21,-12,13,22])line("M"+k+"-3l"+(k/4)+" 19",tan,3)
  }
  if(plate){
   path("M-25-48L19-45L21-16L-21-10Z",armor);
   for(let y=-39;y<-12;y+=10){
    line("M-20 "+y+"l40-3",ink,2.8);
    for(let i=-14;i<19;i+=10)line("M"+i+" "+y+"l1 4",tan,2)
   }
  }
  band("M-16-50L17-20",cloth,8);
  path("M-27-14L24-17L25-7L-25-3Z",leather);stud(12,-12,5);
  path("M-33-54Q-3-43 24-58L27-46L9-34L-31-39Z",cloth);
  line("M-31-54Q-5-42 23-55",bone,4);
  line("M-28 16L-9 21L-2 10M9 17L27 13",gold,3);
  if(farm){
   path("M-24-6L-37 1L-38 18Q-30 27-18 20L-16 3Z",tan);line("M-36 5L-26 10L-17 5",sun,2)
  }
 }
 function shoulder(){
  path("M-11 26Q-21-8-6-12Q14-17 15 17L10 26Z",cloth);
  line("M-9 19L10 16",bone,3);
  if(heavy&&L>1){
   path("M-14-3L-27 24L-8 31L11 27L6-4Z",cloth);
   path("M-21 0L14-4L14 15L-19 22L-24 16Z",armor);line("M-21 14L10 9",gold,3)
  }
  if(plate){
   path("M-19 3Q-12-21 6-15L17-3L9 8L-16 13Z",grad(dark,armor));
   line("M-15 7L11 0",gold,3);stud(-3,-6,4);
   if(L===3)band("M-18 0Q-11-15 7-12",bone,5)
  }
 }
 function leg(far){
  path("M-11-5L10-6L7 22L16 27Q23 28 22 34L-9 34L-7 19Z",far?dark:grad(dark,leather));
  line("M-8 31L19 31",tan,3);band("M-10 1L10-2",L>1?bone:tan,5);
  if(L===3){line("M-6 8L5 17M5 8L-6 17",gold,2);stud(5,4,3)}
 }
 function shield(){
  const n=u.shield==="round"?1:L;
  g.scale(.84+.08*n,.65+.16*n);
  path("M-30-44L-12-54L0-44L13-54L32-44Q18-4 32 33L2 54L-31 35Q-17 0-30-44Z",grad(tan,gold),ink,3);
  path("M-24-41L-13-47L0-36L14-47L26-41Q13 0 25 31L2 47L-24 32Q-11-2-24-41Z",grad(dark,armor));
  line("M-18-34Q-1-11 17-34M-17 26Q0 9 18 26",wool,3);
  if(n>1)band("M0-37V41",tan,6);
  oval(0,0,17,19,gold);
  line("M12-6Q3-19-8-9Q-18 2-6 10Q6 17 9 5Q11-4 2-4Q-5-4-2 3",dark,4);
  if(n===3)for(const a of [-1,1]){stud(a*21,-39,4);stud(a*19,31,4)}
 }
 function backKit(){
  if(role==="medic")local(-49,-21,-30,()=>{
   band("M-5-17L46-6M-7 4L27 16",leather,8);
   // 草药从背篓一侧探出，叶簇与束带分层。
   const rim=L===1?-22:L===2?-40:-57;
   local(-12,rim,0,()=>{
    band("M-12 14L-11-19M4 24L-1-22","#597235",5);
    path("M-9-4Q-36-8-33-34Q-11-30-9-4Z","#859751");
    path("M-14-13Q-24-29-8-47Q4-30-14-13Z","#a5b957");
    path("M-6-5Q-10-27 11-35Q16-14-6-5Z","#65894c");
    line("M-8-4L-25-23M-12-15L-9-34",bone,2)
   });
   if(L===1)path("M-33-24Q-2-35 12-22L24 10Q-14 34-28 6Z",wool);
   else for(let i=0;i<2;i++){const y=-14-i*26;path("M-29 "+y+"h46v25h-46Z",leather);band("M-30 "+y+"h48",wool,5);stud(-6,y+8,4)}
   if(L===3){band("M-28-56V13",tan,6);band("M-28-51H18",bone,15);oval(-25,-51,8,8,bone);oval(-25,-51,4,4,wool)}
   else line("M-16-23L-9 10",bone,5)
  });
  if(role==="beaconer"&&L===3)local(-41,-25,-23,()=>{
   for(let i=-1;i<=1;i++)band("M"+(11*i)+" 28v-86",tan,10);
   line("M-17-19H17M-17 7H17",bone,6)
  });
  if(role==="border"&&L>1)local(-43,0,-16,()=>{
   for(let j=0;j<L-1;j++)local(j*14,0,j*11,()=>{
    band("M0 0V-98",tan,6);path("M-6-96L0-121L6-96Z",metal)
   });
   path("M-13-53H24L16 4H-8Z",leather);line("M-10-48H22M-8-36H20",gold,4)
  });
  if(role==="crossbow"&&L>1)local(-32,-4,-36,()=>{
   for(let j=0;j<L+1;j++)band("M"+(j*7-13)+"-9v-39",bone,4);
   path("M-19-33H15L12 14H-17Z",leather);line("M-18-27H14",gold,5)
  });
  if(farm&&L>1){
   // 横捆收成，穗头下垂，二级一捆、三级两捆。
   for(let n=0;n<L-1;n++)local(-53,-13-n*28,n?8:-10,()=>{
    path("M-29-12Q-5-7 26-15L29 16Q1 7-28 16Z","#c78d35");
    for(let j=-2;j<=2;j++)line("M-25 "+(j*5)+"Q-4 "+(j*2)+" 26 "+(j*6),j%2?sun:"#98632d",3);
    for(let j=-1;j<=1;j++)local(-20,j*9,-j*17,()=>{
     line("M0 0Q-18-5-27 14",tan,4);
     for(const [a,b] of [[-7,-2],[-13,0],[-18,3],[-21,9],[-24,15]])oval(a,b,6,4,gold,"#7a4625",1.3);
     line("M-20 6L-14 0L-6-3",sun,2.5)
    });
    band("M-6-11V11",leather,8);line("M-7-9V9M-4-9V9",wool,2)
   })
  }
  if(u.weapon==="bow")local(-36,-19,-26,()=>{
   for(let i=0;i<L+2;i++)local((i-1)*6,0,(i-1)*4,()=>{
    band("M0-43V-89",tan,3);path("M0-75L-5-84L-4-98L1-92L6-97L5-81Z",bone)
   });
   path("M-14-63L22-62L12 7L-10 4Z",leather);band("M-14-60L21-59",gold,5);
   if(L>1)line("M-11-49L6-37L18-50M-10-41L6-29L16-42",bone,3)
  })
 }
 function accessory(){
  const w=u.weapon;
  if(["ge","halberd","shaft","lance"].includes(w)){
   const axe=w==="ge",hook=axe||w==="halberd",long=w==="lance";
   const top=(long?142:hook?96:113)+L*6;
   band("M0 "+(long?93:60)+"V-"+top,leather,long?9:7);
   line("M2 55V-"+top,wool,2);
   local(0,-top,0,()=>{
    if(!axe){
     const r=6+2*L,h=long?55:27+L*6;
     path("M0 8L-"+r+"-8L0-"+h+"L"+r+"-8Z",metal);
     path("M0 4V-"+(h-4)+"L"+(r-1)+"-8Z","#596476",null)
    }
    if(hook)local(0,axe?0:13,0,()=>{
     g.scale(.76+L*.17,1);
     path("M-14-5L11-8Q27-8 38 5L20 3L6 10L4 24L-5 22L-5 6L-14 5Z",metal);
     line("M-11 0L12-2L29 1","#5e6c80",3);
     if(L===3)path("M-10-6L-32-4L-13 7Z",metal);
     stud(0,0,5);if(L>1)band("M0 17V34",gold,7)
    });
    if(!hook||L===3)band("M-5 10H5",gold,4);
    if(long)for(let i=0;i<L;i++)path("M-6 "+(12+i*10)+"q-17 1-23 23l16-8l7-6Z",i%2?leather:bone)
   });
   return true
  }
  if(w==="knife"){
   path("M-6-12L-8-57L0-73L8-58L6-12Z",metal);
   line("M0-66V-18","#677489",3);band("M0-12V14",leather,7);band("M-12-12H12",gold,5);return true
  }
  if(w==="cross"){
   // 弩臂的轴线为 -Y，弓梢在同一高度，弦扣随装填手滑动。
   const {notch,loaded}=zhaoString(act,f),r=39+6*L;
   band("M0 "+(13+L*7)+"V-77",leather,12);line("M-3 9V-74",tan,3);
   band("M-"+r+"-55Q-24-72 0-71Q24-72 "+r+"-55",tan,7);
   line("M-"+r+"-55L-11-"+notch+"L"+r+"-55",ink,2.8);
   if(L>=2){path("M-14-17H11V-5H4L0-11H-14Z",gold);stud(0,-12,4)}
   if(loaded){
    band("M-11-12V-91",bone,3);path("M-17-87L-11-102L-5-87Z",metal)
   }
   if(L===3)for(const a of [-1,1])band("M"+(47*a)+"-59l"+(10*a)+" 4",bone,5);
   return true
  }
  if(w==="torch"){
   const y=-64-L*14;
   band("M0 27V"+y,leather,8);
   local(0,y,0,()=>{
    path("M-11-6Q-21-23-11-42L-5-29Q7-39 2-"+(56+Math.round(6*wave))+"Q31-20 11-6Z","#ea5521");
    path("M-5-7Q-11-19 1-33Q13-21 7-5Z",sun,null);
    path("M-16-12H16L8 9H-8Z",L===1?tan:armor);line("M-14-8H14M-8 4H8",gold,4);
    if(L>1)band("M-18-19L-16-6M18-19L16-6",dark,5)
   });return true
  }
  if(w==="herb"){
   const apply=act==="dress";
   if(apply){
    path("M-11-12Q4-2 23-14L35-11L30 0Q14 9-12 5Z",bone);oval(-10,-4,11,9,bone);oval(-11,-4,5,4,tan)
   }else{
    band("M0 12V-32","#526335",4);
    for(const a of [-1,1])local(0,-15,44*a,()=>path("M0 0Q-17-14 0-35Q15-19 0 0Z","#749747"));
    path("M0-19Q-17-34 2-57Q18-43 0-19Z","#a4c35f");line("M0-23L2-48",bone,2)
   }
   return true
  }
  if(w==="dart"){
   if(act==="attack"&&f>.55&&f<.88)return true;
   band("M0 38V-83",tan,6);path("M-7-80L0-106L7-80Z",metal);band("M-4-75H4",bone,5);return true
  }
  if(w==="switchRod"){
   band("M0 24V-69",leather,6);
   band("M0-69Q13-92 26-67Q19-51 6-66",wool,5);
   for(let j=0;j<3;j++)line("M0-15C-36-41-41 26 0 14Q27 7 0-15",j===1?ink:bone,5-j);
   return true
  }
  return false
 }
 function weapon(){
  if(accessory())return true;
  if(u.weapon==="sword"){
   if(role==="swordsman")g.scale(1+.13*L,.78+.11*L);
   path("M-6-13L-8-79L0-107L7-79L6-13Z",metal);
   path("M0-103L6-78L4-13L0-14Z","#596478",null);
   band("M0-17V19",leather,6);path("M-15-19L0-14L15-19L10-9L-11-9Z",gold);stud(0,18,5);return true
  }
  if(u.weapon==="spear"){
   band("M0 85V-154",leather,7);line("M2 81V-150",wool,2);
   g.translate(0,-35);
   for(const y of [-106,-98,107])band("M-3 "+y+"h6",gold,4);
   const h=26+L*6;
   path("M0-112L-"+(5+L*2)+"-125L0-"+(114+h)+"L"+(5+L*2)+"-125Z",metal);
   path("M0-116L0-"+(112+h)+"L"+(4+L*2)+"-125Z","#536072",null);
   if(L>1)band("M-5-113H5",sun,4);return true
  }
  if(u.weapon!=="hoe")return false;
  if(act==="carry"){
   path("M-30-19Q-24-37-7-31L-12-44L11-44L7-33Q31-32 30 8L23 19L-26 18Z",wool);
   line("M-9-33H10M-28 7H26",leather,5);return true
  }
  band("M0 48V-98",tan,7);
  if(act==="reap")path("M-4-94Q51-119 43-66Q29-96-4-83Z",metal);
  else if(act==="mine")path("M-32-85Q-2-113 38-86L4-90L-1-85Z",metal);
  else if(["repair","build"].includes(act))path("M-21-102H21V-82H-21Z",leather);
  else path("M-7-104L31-101L39-81L20-80L18-93L-7-95Z",metal);
  band("M-4-90H4",gold,5);return true
 }
 const span=role==="archer"?64+L*5:51+L*3;
 function bow(){
  for(const sign of [-1,1]){
   g.save();g.scale(1,sign);
   const d="M0 0Q21 24 3 41L-8 "+(span-6)+"L-5 "+span;
   band(d,tan,7);line(d,gold,2.6);
   if(L>1)line("M3 41L-8 "+(span-6),L===3?bone:dark,6);
   g.restore()
  }
 }
 function string(x,y,loose){
  // 箭穿过握把，弓与弦端围绕同一根轴线。手的偏移由下方 bowTilt 同步。
  line("M-5-"+span+"L"+(loose?"-5 0":x+" "+y)+"L-5 "+span,ink,2.5);
  if(!loose){
   band("M"+x+" 0H39",bone,2.6);path("M33-6L51 0L33 6L36 0Z",metal)
  }
 }
 function hand(a,b,dx,dy){
  const t=pose[a][2]*rad,v=t+pose[b][2]*rad;
  return [pose[a][0]-pose[b][1]*Math.sin(t)+dx*Math.cos(v)-dy*Math.sin(v),
   pose[a][1]+pose[b][1]*Math.cos(t)+dx*Math.sin(v)+dy*Math.cos(v)]
 }
 function bowAngle(){
  const a=hand("arm","elbow",pose.hand[0],pose.hand[1]),b=hand("back","wrist",0,24);
  return pose.root[2]+pose.chest[2]+Math.atan2(b[1]-a[1],b[0]-a[0])/rad
 }
 function horse(){
  const hide=u.horseColor,run=running(act),arch=u.weapon==="bow",s=f*Math.PI*2;
  const hx=arch?93:role==="scout"?113:role==="remount"?96:105;
  const hy=arch?-57:role==="scout"?-28:role==="remount"?-64:role==="border"?-50:-38;
  g.save();if(act==="death")g.globalAlpha=Math.max(0,1-f/.72);
  g.translate(-6,-97);
  // 蹄腕与膝分开，前蹄提起。奔行时对角腿交替伸展。
  function limb(x,rear,far,phase){
   const bend=run?Math.sin(s+phase):0,up=run?Math.max(0,Math.cos(s+phase)):0;
   const lift=!run&&!rear&&!far;
   local(x,13,(rear?far?-27:20:far?5:-18)+bend*31,()=>{
    path(rear?"M-18-13Q-23 5-8 30L-9 42L6 43L14 21L16-11Z":
     "M-13-13Q-12 14-6 40L7 40L9 15L17-12Z",far?"#582c31":hide);
    local(0,37,(lift?78:rear?far?31:-10:far?-12:16)+up*51,()=>{
     path("M-7-4L8-2L5 26L8 38L-6 38L-4 23Z",far?"#643632":hide);
     path("M-6 22L5 17L8 38L-7 38Z",far?wool:bone);
     path("M-7 35L7 33L16 45L-9 45Z",ink);
     line("M-5 40L7 39","#76616a",2)
    })
   })
  }
  limb(-52,true,true,0);limb(62,false,true,Math.PI);
  local(-74,-14,5*wave+(run?22:0),()=>{
   path("M7 0Q-25-8-32 18Q-38 30-26 36L-14 30Q-20 15 8 13Z",dark);
   path("M-31 28Q-55 37-44 63L-38 55L-29 64L-18 41L-21 28Z",dark);
   line("M-4 5Q-26 5-26 22M-28 38L-37 53","#946052",3);
   band("M-35 27L-20 34",gold,7)
  });
  path("M-80 4Q-82-32-45-30Q-13-26 12-28Q47-30 65-17Q88 17 56 37L24 44Q-14 51-48 33Q-78 37-80 4Z",grad(hide,"#693533",-50,67));
  path("M20-18Q39 "+(hy-11)+" "+hx+" "+hy+"L"+(hx+8)+" "+(hy+22)+"Q91 20 60 29L36 14Z",hide,null);
  const mane="M21-24Q45 "+(hy-19)+" "+(hx+2)+" "+hy+"L"+(hx-8)+" "+(hy+10)+"Q60 "+(hy+8)+" 42-18L28-12L34-22Z";
  path(mane,dark);line("M39-29Q62 "+(hy-8)+" "+(hx-9)+" "+(hy-4),"#87534a",3);
  line("M"+(hx+6)+" "+(hy+13)+"Q89 23 53 34",ink,3);
  path("M-69-10Q-53-31-34-17Q-58-19-69-10","#ffe6ac66",null);
  limb(-53,true,false,Math.PI);limb(46,false,false,0);
  band("M-69-11Q-64 14-42 24M28-26Q38 4 27 37M52-29Q57 4 80 6",leather,8);
  if(L>1){band("M35 29L68 3",tan,6);stud(66,3,9)}
  if(L===3){path("M63 10L56 29L66 26L75 32L71 10Z",gold);stud(-60,7,7)}
  path("M-48-27L30-24L23 19L-10 36L-51 17Z",bone);
  path("M-44-22L24-21L18 14L-9 28L-45 12Z",armor);line("M-39 8L-10 21L14 11",gold,4);
  band("M-42-29Q-13-21 22-30",dark,9);
  if(role==="lancer"){
   path("M33-42Q58-63 83-49L93-24L79 21L48 35L37 21Z",armor);
   for(let j=0;j<L+1;j++)line("M"+(42+j*10)+"-38l12 55",tan,4);
   band("M39 18L49 33L80 18",gold,6);stud(60,9,7);
   if(L>1){
    path("M-69-23L-46-23L-39 19L-67 35L-83 20Z",armor);
    line("M-76 13L-64 24L-43 12",gold,5)
   }
  }
  if(role==="scout"||role==="remount"){
   const pack=role==="remount";
   if(pack||L>1)local(-58,4,-12,()=>{
    for(let j=0;j<(pack&&L>1?2:1);j++)local(24*j,-2*j,0,()=>{
     path("M-7-18H7L8-9Q21 1 10 16Q0 26-13 15Q-19 1-7-9Z",pack?wool:tan);
     line("M-8-10H7M-12 9Q-2 14 12 9",bone,3)
    })
   });
   if(L===3)local(-57,-26,-9,()=>{
    band("M-25 0H14",pack?bone:leather,pack?22:15);stud(-24,0,7);line("M-15-9V9M5-9V9",tan,5)
   })
  }
  if(role==="border")band("M-71-9Q-61 2-49 3M36-25L58 12",bone,5);
  local(hx,hy,-8+wave*(run?6:3),()=>{
   path("M-16-3L-18-25L-5-16L3-29L10-13Q23-11 46 18L45 32L35 38L21 34L6 20Q-19 21-16-3Z",hide);
   path("M-9-13Q0-20 19-8L30 14L20 11L12 0L2-6Z",bone);
   path("M23 22L41 13Q56 27 37 37L25 34Z",wool);
   oval(40,24,4,2.7,ink);oval(8,3,5,5,ink);oval(9,1,1.8,2,bone,null);
   line("M29 31L40 32",ink,2);
   band("M-12-6L21 25L37 13",leather,5);stud(21,24,4);
   if(L===3){band("M-11-8L16-11",gold,6);stud(1,-9,5)}
   line("M20 27Q-35 45-81-9",dark,4)
  });
  g.restore()
 }
 return {head,robe,leg,shield,shoulder,backKit,weapon,bow,string,horse,
  bowTilt:u.weapon==="bow"?bowAngle():0,
  bracer(){band("M-9 1L9 3",cloth,8);if(L===3)stud(2,10,4)},
  fingers(){oval(0,0,9,9,u.skin);line("M-6 1L3 4",leather,1.5)}
 }
}
