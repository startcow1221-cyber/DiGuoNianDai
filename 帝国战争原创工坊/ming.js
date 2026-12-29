// 北京与蓟镇 · 明。试画时在头饰栏切换长缨和小旗。
(()=>{
const roles={infantry:"长牌兵",cavalry:"蓟镇刀骑",shenji:"鸟铳手",worker:"京畿农夫"};
types.shenji=roles.shenji;
formations.shenji=[roles.shenji,"matchlock","举铳齐放",{sight:["持铳瞄准",1.2,true],load:["搠杖装填",1.8,false]}];
const helmFor=u=>u.role==="worker"?"six":["plain","pearl","tassel"][u.tier-1];
const helms={six:"六合小帽",plain:"分瓣盔",pearl:"珠顶盔",tassel:"长缨盔 A",pennon:"小旗盔 B"};
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const swing=f=>Math.exp(-(((f-.54)/.16)**2));
const barrel=u=>107+u.tier*8;
// 铳身坐标以扳机为原点。装填时右手沿木托前移，左手追随伸出铳口的搠杖。
function lock(u,id,f){
 const ready=id==="sight"?1:id==="attack"?smooth(f/.34)*smooth((1-f)/.28):0;
 const kick=id==="attack"?Math.exp(-(((f-.57)/.064)**2)):0;
 const lift=id==="load"?smooth(f/.29)*smooth((1-f)/.25):0;
 const ram=id==="load"?smooth((f-.28)/.07)*smooth((.77-f)/.09):0;
 const travel=ram*(4+13*(.5+.5*Math.cos((f-.36)*Math.PI*8)));
 const shift=(barrel(u)-40)*lift;
 return {ready,kick,lift,ram,travel,shift,reach:44+7*ready+(40+travel-44)*ram}
}
function gripFor(u,id,f){
 if(u.weapon==="matchlock"){const {reach,ram}=lock(u,id,f);return [reach,-8*ram]}
 if(u.weapon==="hoe")return [id==="carry"?34:id==="reap"?23:32,0]
}
// 两段前臂按目标握点反解。公用骨架用同一个握点与握距解另一只手。
function reach(p,x,y){
 const X=x+22,Y=y+42,d=Math.min(55.99,Math.hypot(X,Y));
 p.arm[2]=(Math.atan2(-X,Y)+Math.acos((d*d+112)/(58*d)))/rad;
 p.elbow[2]=-Math.acos((d*d-1570)/1566)/rad
}
function pose(p,u,id,f){
 const s=Math.sin(f*2*Math.PI),hit=id==="attack"?swing(f):0,run=running(id);
 const hurt=id==="hit"?Math.sin(f*Math.PI):0,fall=id==="death"?smooth(f/.7):0;
 if(!run&&!u.horse){
  p.root[1]+=5;p.leg[2]=27;p.knee[2]=-20;p.far[2]=-28;p.shin[2]=34
 }
 if(u.horse){
  const lean=(id==="dash"?19:run?11:4)+hit*14-9*hurt;
  p.root[0]-=9;p.root[1]-=7;
  p.chest[2]=lean+2*s;p.head[2]=-lean*.72+2*s;
  p.leg[2]=-47;p.knee[2]=73;p.far[2]=-28;p.shin[2]=46;
  p.back[2]=-47+4*s;p.wrist[2]=-42
 }
 if(u.weapon==="sword"){
  const block=id==="guard"?.88+.12*s:id==="bash"?swing(f):0;
  if(u.shield!=="none"){
   p.back[2]=-56-49*block;p.wrist[2]=-24+9*block;
   p.chest[2]+=4;p.head[2]-=5
  }
  const prep=id==="attack"?Math.sin(Math.PI*f)*smooth((.52-f)/.22):0;
  p.arm[2]=(u.horse?25:39)+s*4-103*hit;
  p.elbow[2]=(u.horse?-64:-31)+(u.horse?38:-19)*hit-20*prep;
  p.gear[2]=(u.horse?-58:-71)+s*3+(u.horse?149:177)*hit-10*prep+37*fall
 }
 if(u.weapon==="matchlock"){
  const {ready,kick,lift}=lock(u,id,f);
  p.root[0]-=hit*13+9*kick;
  p.chest[2]=5+ready*7-8*kick+5*lift-8*hurt;
  p.head[2]=-5+ready*3+lift*10;
  reach(p,1+8*ready+19*lift-6*kick,-16-28*ready-11*lift-3*kick);
  p.gear[2]=61+29*ready-9*kick-12*lift+2*s*(1-ready)+17*fall
 }
 if(u.weapon==="hoe"){
  const work=["repair","mine","reap","build"].includes(id);
  const a=work?.5-.5*Math.cos(f*Math.PI*(id==="repair"?4:2)):hit;
  reach(p,3+15*a,-15+a);
  p.gear[2]=id==="carry"?90:id==="reap"?98+35*a:49+4*s+74*a;
  if(work||id==="attack")p.chest[2]=4+25*a
 }
}
registerNation("MING",{name:"明军",roles,defaultRole:"infantry",helm:"plain",helms,helmFor,coat:"jack",
 coats:{jack:"布面甲",gown:"窄袖袄"},weapons:{sword:"腰刀",matchlock:"鸟铳",hoe:"锄",none:"空手"},
 twoHanded:["matchlock","hoe"],
 catalogX:u=>u.horse?62:u.weapon==="matchlock"?50:65,catalogScale:u=>u.horse?.345:.43,
 scale:u=>u.horse?.85:.92,previewOffset:(u,id)=>id==="death"?[0,-45]:[0,0],gripFor,pose,art});
for(const [role,label] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==="worker",horse=role==="cavalry";
 roster.push({id:"MING_"+role+"_L"+tier,name:"明 · "+label+" L"+tier,side:"MING",role,tier,horse,
  weapon:horse?"sword":formations[role][1],helm:helmFor({role,tier}),coat:farm||tier===1?"gown":"jack",
  shield:role==="infantry"?"tower":"none",beard:false,cape:false,cloth:farm?"#aa6039":"#cf3028",
  skin:farm?"#eda972":"#ffca93",armor:["#546172","#354458","#253347"][tier-1],
  horseColor:["#be7246","#93513c","#784235"][tier-1],bones:{},frames:{}})
}
function art(g,u,act,f,{path,line,oval,local,grad,pose}){
 const L=u.tier,armoured=u.coat==="jack",farm=u.role==="worker",rider=u.horse;
 const ink="#2e2025",black="#241d28",blue="#192c4b",trim="#424f6a",steel=u.armor,cloth=u.uniform||u.cloth;
 const brass="#db9949",bright="#ffdf8c",ivory="#fff0c9",hide="#6b382b",tuft="#be2425";
 const wave=Math.sin(f*Math.PI*2),run=running(act),phase=2*Math.PI*f;
 const band=(d,col,w)=>{line(d,ink,w+2.5);line(d,col,w)};
 function nail(x,y,r=1.9){
  oval(x,y,r,r,brass,ink,.9);oval(x-.45*r,y-.42*r,.45*r,.45*r,bright,null)
 }
 function head(){
  if(u.helm==="six"){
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
  const flag=u.helm==="pennon",long=u.helm==="tassel",plain=u.helm==="plain";
  // 下缘外张的整片护项，颊边留出耳前和下颌。
  path(plain?"M-41-15L-23-11L-20 20L-42 18Z":"M-42-20L-20-14L-16 18L-7 35Q-33 41-53 26L-45 9Z",grad(blue,steel,-44,-10));
  if(!plain){
   line("M-43-8L-48 24Q-37 31-16 32",brass,2.7);
   line("M-28-5L-24 20L-18 31",trim,4);
   for(const x of [-40,-30])for(const y of [0,11,22])nail(x,y);
   if(flag)path("M-39 12L-29 15L-23 33L-38 47L-48 38Z",steel)
  }
  if(long)local(-6,-57,wave*(run?5:2),()=>{
   // 低系长缨沿护项后缘分束下垂，露出冠顶和铜质缨座。
   path("M4-4Q-19-5-33 7C-55 24-37 58-74 81L-57 79L-68 94Q-34 83-30 50L-31 70Q-16 51-22 29Q-27 12 4 5Z",grad("#811929",tuft,-62,-37));
   line("M-6 0Q-35 4-39 28T-56 74M-30 21Q-25 55-45 78","#ff6242",2.5);
   path("M-10 2L-12-11L-5-16H6L11-10L9 3Z",brass);
   line("M-8-8H8",bright,3);
   oval(0,-16,5,5,tuft);oval(-2,-18,2,2,"#ffad6a",null)
  });
  if(flag)local(-5,-56,3+wave*3,()=>{
   band("M0 4L-8-34",brass,4);
   path("M-8-31C-23-36-38-19-62-29L-48-13L-67-3Q-50 4-30-3Q-18-10-4-5Z",tuft);
   line("M-10-27Q-25-27-46-22M-7-10Q-25-11-48-5",bright,2);
   path("M-22-24L-15-18L-24-12L-32-16Z",ivory,blue,1);
   nail(-8,-35,4)
  });
  local(0,-12,0,()=>{
   g.scale(1,flag?1.17:plain?.78:1);
   path("M-44-1Q-44-30-25-38L-10-46L1-46Q37-34 40-5L28-2L-21 1Z",grad(blue,steel));
   path("M-6-43Q14-42 27-9L4-7Q4-31-6-43Z","#768395",null);
   for(const d of ["M-6-43Q-33-37-36-5","M-5-44Q-14-35-15-6","M-3-43Q16-35 18-8","M0-42Q32-32 35-8"]){
    band(d,plain?"#97949a":brass,long?4:3);line(d,"#ffefd177",1)
   }
   path("M-19-40L-13-48H2L9-40Q-4-37-19-40Z",brass);
   if(!plain&&!flag&&!long){oval(-5,-51,6,6,brass);oval(-7,-53,2,2,ivory,null)}
  });
  path("M-45-20Q-6-27 40-21L42-11Q3-17-45-8Z",steel);
  line("M-42-16Q4-24 39-17",plain?trim:brass,3);
  for(const x of [-36,-23,-10,31])nail(x,-15-Math.round((x+38)*.051));
  path(flag?"M-10-15L3-25Q33-29 54-17L47-8L29-12L5-12Z":"M-7-14Q19-23 46-15L49-10Q26-14-7-11Z",flag?brass:steel);
  if(flag||long){
   path("M4-23L13-35L24-25L20-14L7-14Z",brass);
   path("M9-24L14-30L19-24L15-19Z","#397679",ink,1)
  }
 }
 function robe(){
  path("M-25-53Q2-60 26-49L23-12L47 29L14 39L3 30L-4 42L-47 31L-26-8Z",cloth);
  path("M-44 25L-7 35L2 21L16 33L43 24L47 31L13 40L3 31L-3 43L-47 32Z",blue);
  line("M-27-5L-33 17M-14-3L-18 24M17 2L24 22","#38182760",3);
  path("M-21-53L6-35L22-53L27-45L-16-8L-23-14L-1-30L-24-44Z",farm?ivory:blue);
  if(armoured){
   path("M-23-53H25L23-5L32 15L12 21L5 5L-4 22L-33 16L-23-5Z",grad(blue,steel));
   line("M-24 13L-6 17L3 0V-49M9 3L14 17L28 12",brass,2);
   for(let j=-43;j<=11;j+=10)for(const x of [-18,-8,11,20])nail(x,j);
   for(const y of [-40,-28,-16])line("M-3 "+y+"h11",bright,2)
  }
  path("M-26-58Q0-51 25-56L24-42Q2-35-25-43Z",cloth);
  line("M-20-49Q1-43 21-49",farm?ivory:brass,2);
  path("M-26-12Q-2-7 25-12L26-2Q0 4-27-2Z",hide);
  path("M-4-10H10V0H-4Z",brass);line("M0-6H6",ink,2);
  if(L>1)for(const x of [-20,-11,18])nail(x,-6,3)
 }
 function shoulder(){
  path("M-14 2Q-15-14 1-14Q16-12 14 6L13 25L-12 26Z",cloth);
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
  path("M-11-5L11-3L10 21L-10 22Z",cloth);
  if(L===3&&!farm){
   path("M-11 1L10 3L9 17L-9 19Z",steel);
   line("M-9 5L9 7M-8 12L8 13",brass,2)
  }
  band("M-8 20L8 20",farm?ivory:blue,4)
 }
 function leg(far){
  path("M-10-5L11-5L8 22L14 25Q25 27 21 35H-10Z",far?black:farm?"#524844":"#33262c");
  line("M-8 32H19",farm?ivory:"#ba8760",2.5);
  band("M-9 2H10",farm?ivory:hide,5);
  if(farm||L>=2)line("M-7 6L7 13L-7 19M8 6L-7 13L7 19",farm?"#b9a687":trim,2);
  if(rider&&!far){band("M-8 12Q-19 29-9 37H15Q21 29 9 17",brass,3);line("M-7 38H15",bright,2)}
 }
 function backKit(){
  if(!farm&&L>=2)local(-20,-48,wave*4,()=>{
   // 从甲领后系出的两幅布巾，骑行时向后舒展。
   if(rider)g.scale(1.32,1.08);
   path("M4 3Q-24-8-47 8Q-64 18-83 9L-71 25L-83 32Q-52 41-27 24L4 21Z",cloth);
   line("M-73 29Q-56 36-25 19",blue,3);
   if(L===3){
    path("M2 7Q-29 9-42 33L-68 48L-49 48L-55 57Q-29 55-15 32L3 27Z",cloth);
    line("M-47 53Q-35 50-26 40",blue,2)
   }
  });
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
  if(u.role==="shenji")local(-34,-12,16,()=>{
   path("M-13-27H13L17 16H-15Z",hide);
   for(let i=0;i<=L;i++)local(-12+i*7,0,0,()=>{
    path("M-3 4V-34H3V4Z","#c08442");line("M-2-31H2M-2-24H2",bright,2)
   });
   band("M-14-12H14",blue,7);
   if(L===3){oval(-8,11,12,10,hide);nail(-8,7,3)}
  })
 }
 function shield(){
  if(u.shield==="round"){oval(0,0,28,32,hide);nail(0,0,8);return}
  g.scale(.8+.08*L,.62+.14*L);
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
   if(act==="attack"&&f>=.47&&f<.98)local(end,-8,0,()=>{
    const v=(f-.47)/.51;
    g.save();g.globalAlpha*=.84*(1-v);
    for(let i=0;i<6;i++){
     const r=5+(i%3+1)*6*v;
     oval(7+i*6+v*36,-v*(31+i*5)+Math.sin(i*7)*11,r,r*.86,i%2?"#ffefd0":"#9d9691",null)
    }
    g.restore();
    if(v<.39){
     path("M0-4L14-13L12-6L39-16L32-5L61 0L28 5L36 14L12 6L15 13L0 4Z","#ff8128","#bd4223",1.5);
     path("M1-3L15-5L13-1L45 0L18 2L22 7L1 3Z","#fff9ba",null)
    }
   })
  }))
 }
 function weapon(){
  if(u.weapon==="matchlock"){gun();return true}
  if(u.weapon==="sword"){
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
    if(L>1)nail(6,-8,6);
    if(L===3){
     path("M-7-7L-17 10L-16 3L-25 13L-22 3L-28 7L-18-9Z",tuft);
     path("M9-10L17-19L28-6L22 1Z",brass);nail(18,-9,3)
    }
   });
   const m=new DOMMatrix();
   for(const [x,y,a] of [pose.root,pose.chest,pose.back,pose.wrist,[0,24,0]])m.translateSelf(x,y).rotateSelf(a);
   band("M111-43Q85 3 "+m.e+" "+(m.f+94-bob),hide,3)
  });
  g.globalAlpha=1
 }
 return {head,robe,shoulder,bracer,leg,backKit,shield,weapon,horse,fingers:gripFor(u,act,f)?fingers:null}
}
})();
