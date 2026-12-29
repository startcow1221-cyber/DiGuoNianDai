// 战国魏。盔顶横梁、叠片方肩和武卒负装的取舍见魏国设计。
(()=>{
 const roles={infantry:"大梁盾卒",cavalry:"河东轻骑",wuzu:"魏武卒",worker:"安邑农夫",
  cangtou:"苍头",fenji:"奋击",swordsman:"梁城剑卒",pike:"河内矛手",ge:"长戈卒",guard:"宫卫戟士",
  archer:"邺城弓手",crossbow:"大梁弩士",rider:"河西骑射",scout:"西河候骑",medic:"军中医工",drummer:"阵鼓手"};
 for(const [r,gear,skill,clips] of [
  ["wuzu","ge","推戈",{march:["负重疾行",.94,true]}],
  ["cangtou","knife","短剑扑击",{rally:["结队奔进",.72,true]}],
  ["fenji","breaker","挥剑",{onslaught:["冲阵突袭",.82,false]}]
 ]){
  types[r]=roles[r];formations[r]=[types[r],gear,skill,clips]
 }
 const helmFor=u=>u.role==="cangtou"?"scarf":["worker","medic"].includes(u.role)?"wrap":["hide","band","flat"][u.tier-1];
 const poles=["ge","spear","halberd","longshaft"];
 function pull(id,f){
  const load=id==="load",caught=load?Math.min(1,f/.2,(1-f)/.27):0;
  const notch=load?52-39*Math.max(0,Math.min(1,(f-.2)/.53)):id==="attack"&&f>.52?52:13;
  return {notch,caught,bolt:load?f>.85:notch===13}
 }
 registerNation("WEI",{
  name:"魏军",roles,defaultRole:"infantry",helm:"flat",helmFor,coat:"plates",
  helms:{wrap:"束巾",hide:"革胄",band:"束额胄",flat:"铜眉扁胄",scarf:"青巾"},
  coats:{coat:"布衣",plates:"编甲"},twoHanded:["hoe",...poles,"cross","bow"],
  weapons:{hoe:"锄",ge:"长戈",spear:"骑矛",sword:"直剑",knife:"短剑",breaker:"阔剑",longshaft:"步矛",
   halberd:"长戟",bow:"角弓",cross:"臂弩",herb:"药束",mallet:"鼓槌",none:"空手"},
  scale:u=>u.horse?.82:.96,catalogX:u=>u.horse?65:u.role==="fenji"?88:u.role==="infantry"?77:53,
  catalogScale:u=>u.horse?.37:u.role==="pike"?.40:poles.includes(u.weapon)?.435:.48,previewOffset:(u,id)=>id==="death"?[0,-56]:[0,0],
  gripFor(u,id,f){
   if(u.weapon==="hoe")return [30,0];
   if(poles.includes(u.weapon))return [44-14*strike(id,f),0];
   if(u.weapon==="cross"){
    const {caught,notch}=pull(id,f);
    return [35+(notch-35)*caught,-12*caught]
   }
  },pose,art
 });
 for(const [role,label] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
  const farm=role==="worker",light=farm||role==="cangtou"||role==="medic";
  roster.push({side:"WEI",role,tier,id:"WEI_"+role+"_L"+tier,name:"魏 · "+label+" L"+tier,
   horse:["cavalry","rider","scout"].includes(role),weapon:role==="pike"?"longshaft":formations[role][1],beard:role==="medic"&&tier>1,cape:false,
   helm:helmFor({role,tier}),coat:light?"coat":"plates",shield:role==="infantry"?"tower":"none",
   cloth:farm?"#518564":"#12705c",armor:farm?"#835539":["#515450","#35494a","#243a40"][tier-1],
   skin:farm?"#efad70":"#ffc88c",horseColor:["#ba6241","#7c4738","#45404a"][tier-1],bones:{},frames:{}})
 }
 function strike(id,f){return ["attack","hook","breach","stab","onslaught","gallopShot"].includes(id)?Math.exp(-(((f-.54)/.17)**2)):0}
 function pose(p,u,id,f){
  const wave=Math.sin(2*Math.PI*f),s=strike(id,f),march=["march","rally","onslaught"].includes(id),run=running(id)||march;
  const hurt=id==="hit"?Math.sin(Math.PI*f):0;
  if(!u.horse){
   if(march){
    p.leg[2]=16+42*wave;p.knee[2]=-19-36*Math.max(0,-Math.cos(f*2*Math.PI));
    p.far[2]=-16-42*wave;p.shin[2]=15-36*Math.max(0,Math.cos(f*2*Math.PI));
    p.root[1]-=6*Math.abs(wave)
   }else if(!run){
    const width=u.role==="wuzu"?32:u.role==="worker"?19:26;
    p.leg[2]=width;p.knee[2]=-width+5;p.far[2]=-width;p.shin[2]=width-4;p.root[1]+=4
   }
  }
  if(u.horse){
   p.root[0]-=15;p.chest[2]=8+10*s+6*run+wave*2-14*hurt;p.head[2]-=6;
   p.leg[2]=-38;p.knee[2]=60;p.far[2]=-15;p.shin[2]=27
  }
  if(u.weapon==="bow"){
   const draw=id==="aim"?f:s,nock=id==="nock"?Math.sin(f*Math.PI):0;
   p.chest[2]=(u.horse?-10:0)+6*draw-9*hurt;
   p.head[2]+=u.horse?9:2;
   p.back[2]=-80-12*draw;p.wrist[2]=-17+9*draw;
   p.arm[2]=-50+32*draw+166*nock+wave*3;p.elbow[2]=-62-74*draw+102*nock
  }else if(u.weapon==="cross"){
   const load=id==="load"?Math.sin(f*Math.PI):0;
   p.chest[2]=5+10*load-9*hurt;p.arm[2]=-22+3*wave;p.elbow[2]=-64;
   p.gear[2]=74+(id==="sight"?16:0)+16*s+22*load+wave*2;
   p.head[2]+=9*load;p.root[1]+=9*load
  }else if(u.shield!=="none"){
   const bash=id==="bash"?Math.exp(-(((f-.54)/.17)**2)):0,guard=id==="guard"?1:0;
   p.back[2]=-57-21*guard-23*bash;p.wrist[2]=-32-10*guard;
   p.arm[2]=54+wave*4-112*s;p.elbow[2]=-49-12*s;
   p.gear[2]=-120+wave*5+239*s+(id==="death"?65*f:0)+10*bash;p.chest[2]+=4+5*bash-4*guard
  }else if(poles.includes(u.weapon)){
   if(!u.horse){p.chest[2]=(march?21:8)+9*s+wave*2-14*hurt;p.head[2]-=march?15:5}
   p.arm[2]=5-48*s+wave*4;p.elbow[2]=-69+8*s;
   p.gear[2]=(u.horse?(run?65:47):march?56:49)+wave*3+(u.horse?35:52)*s;
   if(id==="dash")p.arm[2]-=16;
   if(u.role==="pike")p.gear[2]=id==="brace"?82+wave*2:48+41*s+wave*4;
   if(u.role==="guard"){p.gear[2]=52+58*s+wave*3;p.root[0]+=14*s}
   if(u.role==="ge")p.gear[2]=55+59*s+wave*5
  }else if(["knife","sword","breaker"].includes(u.weapon)){
   const rush=u.role==="fenji",scout=u.role==="scout",look=id==="look"?1:0;
   p.chest[2]+=(rush?16:scout?12:6)+s*7-14*look;p.head[2]-=rush?12:4;
   p.arm[2]=(rush?44:scout?24:-23)-s*(rush||scout?107:32)+4*wave;p.elbow[2]=rush||scout?-50:-46;
   p.gear[2]=rush?-72+184*s+wave*5+(id==="death"?56*f:0):scout?52+60*s+wave*3:129-38*s-72*Math.sin(Math.PI*s)+wave*5;
   if(!look){p.back[2]=-50+25*s;p.wrist[2]=-57}
   if(rush){p.root[0]+=s*24;p.back[2]=-42+81*s;p.wrist[2]=-57+45*s}
  }else if(u.weapon==="herb"){
   const bind=id==="dress"?wave:0;
   p.chest[2]+=11+4*bind;p.arm[2]=-17-45*s+19*bind;p.elbow[2]=-63+13*bind;
   p.back[2]=-46+14*bind;p.wrist[2]=-28;p.gear[2]=29+48*s+12*bind
  }else if(u.weapon==="mallet"){
   const beat=id==="roll"?Math.sin(f*4*Math.PI):s*2-1;
   p.arm[2]=-42+beat*15;p.elbow[2]=-61;p.gear[2]=p.chest[2]+65+beat*20;
   p.back[2]=-58;p.wrist[2]=18
  }else if(u.weapon==="hoe"){
   const swing=id==="repair"?Math.sin(f*4*Math.PI):wave;
   const work=["mine","build","reap","repair","attack"].includes(id);
   p.chest[2]=(work?21+10*swing:run?16:9)-13*hurt;
   p.arm[2]=work?-23-12*swing:-8;p.elbow[2]=work?-58+30*swing:-65;
   p.gear[2]=work?(id==="reap"?108+18*swing:77+44*swing):65+wave*4;
   p.head[2]-=p.chest[2]*.58
  }
 }
 function art(g,u,act,f,{path,line,oval,local,grad,pose}){
  const role=u.role,L=u.tier,heavy=u.role==="wuzu",cloth=u.uniform||u.cloth,armor=u.armor,plain=u.coat==="coat";
  const ink="#261d24",jade="#142e32",sky="#8ca7a0",copper="#ce7541",sun="#ffce7b",pale="#ffe4ae",hide="#71372a",hair="#30232a";
  const metal=grad("#753924","#f7ab5a"),iron=grad(jade,armor);
  function strip(d,col,w){line(d,ink,w+3);line(d,col,w)}
  function boss(x,y,r){
   oval(x,y,r,r,copper,ink,1.6);oval(x-.6,y-.9,r*.64,r*.63,sun,null);oval(x,y,r*.3,r*.3,hide,null)
  }
  function lamella(x,y,w,n){
   local(x,y,0,()=>{
    for(let i=0;i<n;i++)local(i*w,0,0,()=>{
     g.scale(w/12,1);
     path("M0 0H12V11L2 12L0 10Z",iron,ink,1.25);
     line("M2 9H10",sky,1.3);line("M3 2L5 5M8 2L10 5",copper,1.9)
    })
   })
  }
  function head(){
   const hat=u.helm,wrap=hat==="wrap"||hat==="scarf",rich=hat==="flat";
   if(!wrap){
    path("M-34-15L32-11L38 18L26 34L-28 32L-37 21Z",jade);
    line("M29 4L35 21L26 28",copper,3)
   }
   path("M-33-7Q-29-27 8-26Q38-25 34 1L33 14Q31 33 8 36Q-16 35-27 21Z",hair);
   path("M-20-10Q3-21 31-11L33 5L37 11L33 14Q32 31 14 34Q-4 36-17 23L-23 19L-25 7Z",grad("#e18c5b",u.skin,-23,11));
   path("M-18-13L32-14L32-4L8-2L-11 0L-16 15Z","#8c45294a",null);
   oval(-19,11,6,8,u.skin);line("M-22 10Q-18 5-17 13","#b0563c",2);
   for(const [x,w] of [[2,1],[25,.72]])local(x,7,0,()=>{
    g.scale(w,1);
    if(act==="death"&&f>.28||act==="hit"&&f<.4||act==="idle"&&f>.92&&f<.98){
     line("M-9 1Q-2 6 6 1",ink,3);return
    }
    path("M-9-3Q-4-6 7-3Q9 9 0 9Q-8 9-9-3Z","#fff3cd",ink,1.5);
    oval(2,2,5.2,6.8,hair,null);oval(3,4,3.5,2,"#8a4929",null);
    oval(.5,0,1.8,2,"#ffffff",null);
    line("M-9-3L7-3",ink,2.6);
    line(x===2?"M-11-10Q-9-11 8-6":"M-8-6L7-10",ink,3.8)
   });
   line("M16 11L18 16L15 17","#b96442",1.8);line("M9 24Q14 22 20 24",ink,2.3);
   line("M-10 18L-4 19","#dc8053",2.7);
   if(u.beard)path("M-10 27L12 34L26 28L18 42L13 40L9 45L-5 37Z",hair);
   if(hat==="scarf"){
    path("M-35-8Q-46-41-17-45Q21-53 37-18L34-11L-22-6L-30 9Z","#1c4855");
    path("M-38-20L-6-26L29-23L36-14L-32-8Z","#418585");
    line("M-32-12L25-19","#a3cfb2",2);
    path("M-34-16L-55-23L-48-10L-65 6L-44 4L-36-5Z","#24515b");
    if(L>1)path("M-34-12L-41 11L-52 18L-40 20L-28 7Z","#478080");
    if(L===3){strip("M-31-17L-44-30L-19-35","#36666e",8);boss(-33,-15,5)}
    return
   }
   if(wrap){
    path("M-30-23Q-28-37-5-38Q19-42 32-20L-8-9Z",hair);
    local(-14,-34,-8,()=>{
     oval(0,-7,13,10,hair);line("M-9-8Q-4-15 6-12","#725046",2);strip("M-9 0H9",copper,5)
    });
    path("M-34-15L-49-20L-43-9L-56 3L-42 3L-28-9Z",u.cloth);
    path("M-37-23L18-28L34-21L35-12L-32-5Z",u.cloth);
    line("M-30-9L25-17",pale,2);
    if(L>1)path("M-34-25L-43-17L-36-5L-24-9L-26-21Z",u.cloth);
    if(L===3){strip("M-35-18L-48 0L-38 23",u.cloth,9);line("M-17-17L-5-20",sun,4)}
    return
   }
   // 后护颈收向下颌，宽眉梁悬挑，铜片压在顶板边缘。
   for(let i=0;i<(rich?3:hat==="band"?2:1);i++)local(-30+i,1+i*10,0,()=>{
    path("M-10-10L10-7L12 7L-9 9Z",armor);line("M-7 6L10 4",i?copper:sky,2)
   });
   path("M-43-14L-40-35L-31-43L30-43L39-33L42-14Z",iron);
   line("M-28-32L-31-18M28-33L32-20",sky,2);
   if(rich){
    path("M-49-31L-44-44L39-44L46-32L39-28L-40-27Z",armor);
    line("M-43-30L41-31",copper,3);line("M-40-41H36",sky,2);
    strip("M10-39L13-17",copper,7)
   }
   path(rich?"M-48-20L42-23L61-18L60-13L9-11L-48-8Z":"M-44-20L39-22L52-13L9-10L-44-7Z",hat==="hide"?hide:metal);
   line(rich?"M-44-16L43-19L56-16":"M-41-15L40-18",hat==="hide"?copper:sun,2.4);
   if(hat!=="hide"){
    path("M-34-9L-13-11L-12 8L-7 26L-19 35L-32 27Z",iron);
    line("M-16-7L-16 9L-11 25L-20 30",copper,3);boss(-24,2,5)
   }
   if(rich){
    path("M1-19L13-30L26-20L14-7Z",copper);path("M7-19L13-25L20-19L14-13Z",sun);
    for(const x of [-31,-14,32])oval(x,-14,2,2,ink,null)
   }
  }
  function robe(){
   path("M-29-48Q0-62 28-49L25-9L40 22L14 31L2 24L-8 32L-39 26L-25-10Z",cloth);
   line("M-33 21L-10 27L-1 20L12 26L34 19",plain?pale:jade,3);
   if(!plain){
    // 衣摆从腰带下分出。骑者后幅沿马背铺开，武卒两幅垂在腿甲外。
    if(u.horse){
     path("M-16-25Q-53-10-96-17L-113 20L-94 18L-89 38L-47 34L-19 20L4-6Z",cloth);
     line("M-89 10Q-51 15-31 1","#14232a60",3);line("M-78 26L-50 22",sun,2)
    }else{
     path("M-24-14L-56 29L-24 46L-2 40L0 18L9 40L37 45L54 23L23-13Z",cloth);
     line("M-47 28L-24 39L-8 34M15 32L34 37L44 25",sun,2);
     line("M-23 33L-15 12M29 32L23 9","#14232a66",3)
    }
    for(let j=0;j<3;j++)lamella(-24,-45+j*11,12,4);
    for(const side of [-1,1])local(16*side,-3,-side*9,()=>{
     lamella(-13,0,13,2);if(heavy||L>1)lamella(-14,10,14,2);
     if(heavy)path("M-14 18H14L17 33L-16 32Z",cloth);
     if(heavy&&L===3)line("M-14 29H14",sun,2.5)
    })
   }else{
    strip("M-15-50L16-23M18-48L-13-13",pale,5);
    if(L>1)path("M-24-7H-5V8L-21 12Z",hide)
   }
   if(role==="fenji"||role==="swordsman"){
    strip("M-18-48L21-10",hide,7);boss(10,-20,4);
    if(role==="fenji"&&L>1)strip("M20-43L-16-10",copper,5)
   }
   strip("M-23-9L1-6L25-10",hide,8);boss(8,-8,5);
   path("M-27-57L24-58L26-47L9-37L-24-44Z",cloth);
   line("M-18-48L9-41L24-49",plain?pale:copper,2.5)
  }
  function shoulder(){
   if(plain){path("M-14 17L-16-3Q-11-15 4-11L14-5L13 17Z",cloth);line("M-12 13H11",pale,3);return}
   path("M-14 4H11L17 27L-17 30Z",cloth);
   // 上缘横平，方甲片只随上臂轻转，挥动时露出袖口。
   g.rotate(-pose.arm[2]*rad*.62);
   g.scale(heavy?1.22:role==="guard"?1.1:1,1);
   for(let i=heavy?L+1:L;i>0;i--)local(0,(i-1)*6,0,()=>{
    path("M-23-9H13L14 8H-26Z",iron);line("M-23 5H12",i===1?copper:sky,2);
    line("M-17-3V3M-10-3V3",copper,2)
   });
   path("M-25-5L-22-14H11L15-5Z",metal);
   line("M-19-11H9",sun,2);boss(-4,-5,4)
  }
  function leg(far){
   path("M-10-5H10L8 26L-8 28Z",far?hair:plain?"#b48355":armor);
   line("M-8 5L8 10M-8 17L8 12",plain?pale:copper,3);
   if(!plain&&(L===3||heavy))path("M-10-5L5-9L12-5L9 11L0 16L-10 10Z",iron);
   path("M-10 21L8 19L12 26Q24 26 22 35H-10Z",hair);
   line("M-8 32H19",plain?"#d9a464":"#93644d",2.5)
  }
  function shield(){
   if(u.shield==="round"){oval(0,0,31,35,u.cloth);boss(0,0,12);return}
   g.scale([.92,1.06,1.16][L-1],[.93,1.08,1.22][L-1]);
   path("M-32-45L-20-55L18-55L32-43V42L18 53H-21L-32 43Z",metal,ink,3);
   path("M-27-42L-18-50H16L27-40V40L16 48H-18L-27 40Z",u.cloth);
   path("M-26-40L0-23L26-41V-22L8-6L25 12V37L0 21L-26 38V13L-9-5L-26-23Z",jade);
   strip("M0-50V48",copper,7);line("M2-45V45",sun,2);
   if(L>1)for(const y of [-1,1]){g.save();g.scale(1,y);line("M-22 29L0 13L22 29",copper,4);g.restore()}
   if(L===3)for(const x of [-20,20])for(const y of [-40,39])boss(x,y,4);
   boss(0,-3,L===3?14:10)
  }
  function backKit(){
   if(["bow","cross"].includes(u.weapon)){
    local(-39,-21,u.horse?-34:-19,()=>{
     for(let i=0;i<2+L;i++)local(-13+i*6,-42-i%2*7,0,()=>{
      strip("M0 20V-21",hide,2);
      path("M-3-13L-4-26L3-21L3-9Z",u.weapon==="bow"?pale:copper)
     });
     path("M-20-40H20L14 24H-13Z",jade);strip("M-19-35H19M-12 17H13",copper,5);
     if(L>1)boss(-5,-19,6)
    })
   }
   if(role==="fenji"){
    local(-23,-6,23,()=>{
     strip("M-66 0H22",jade,12);strip("M-66-5V5M-24-6V6",copper,4);
     if(L>1)strip("M-46-5V5",sun,4)
    })
   }
   if(role==="scout")local(-52,-48,-24,()=>{
    strip("M0 32V-17",hide,16);strip("M-8-16H8",copper,5);
    if(L>1){strip("M0-14V-42",copper,6);path("M-2-42L-27-35L-16-25L-26-17L-2-21Z",jade)}
    if(L===3)boss(0,0,6)
   });
   if(role==="medic")local(-40,-25,-8,()=>{
    strip("M-7-18L31-21M-9-2L27 4",hide,7);
    for(let j=0;j<L+2;j++)local(-12+6*j,-24,j*22-52,()=>{
     path("M0 6Q-17-12 1-36Q16-16 0 6Z","#729548");line("M0 3V-24",pale,1.8)
    });
    for(let j=0;j<1+(L>1);j++)local(0,j*22-15,0,()=>{
     path("M-23-12H14V13H-23Z",hide);strip("M-24-7H13",copper,4);boss(-7,-3,4)
    });
    if(L===3)strip("M-28-15V18",pale,9)
   });
   if(role==="guard")strip("M-31-24L-57 27",jade,12);
   if(heavy){
    // 斜背木臂弩，弓梢沿背侧展开。粮囊在箭箙下，剑贴左腰。
    local(-59,-50,-21,()=>{
     strip("M0 57V-69",hide,9);line("M2 46V-68",copper,2);
     strip("M-33-33Q-29-67 0-62Q27-72 40-48",jade,6);
     line("M-33-33L0 7L40-48",pale,2);boss(0,6,5);
     strip("M-5-58H5",copper,4);line("M-28-45Q-15-63-5-61",sky,2)
    });
    local(-43,-33,-10,()=>{
     for(let i=0;i<L+2;i++)local(i*6-13,-43-i%2*8,0,()=>{
      strip("M0 13V-18",copper,2);path("M-3-13L-3-27L3-21L3-8Z",pale)
     });
     path("M-25-33L12-32L9 28L-19 31Z",u.cloth);line("M-24-26H10M-18 18H9",copper,5)
    });
    path("M-65-24L-47-27L-30-21L-28 4Q-43 19-73 10L-77-9Z",u.cloth);
    line("M-62-22L-64 10M-42-24L-44 9",pale,3);
    strip("M-77 25L-12-8",hair,8);strip("M-40 0L-31 15",copper,5);
    strip("M-76 22L-73 28",copper,4);
    if(L>1)local(-64,-23,-8,()=>{
     strip("M-12 0H25","#b97d47",13);oval(-11,0,7,7,sun);
     line("M-12-3Q-7 0-12 3",hide,2);strip("M-2-6V6",pale,3);
     if(L===3){strip("M-16 25L-14 8L0 10L2 25",hide,6);boss(-7,24,8)}
    })
   }
   if(u.role==="worker"){
    local(-40,-19,-9,()=>{
     if(L>1||act==="carry")for(let j=0;j<(L===3||act==="carry"?3:2);j++)local(-j*5,-23-j*12,0,()=>{
      strip("M-21 0H14","#b6773b",11);line("M-18-3H12",sun,2);strip("M-12-5V6",pale,3)
     });
     path("M-23-21H17L13 24L-16 22Z","#af7038");
     line("M-20-13H15M-19-5H14M-17 4H13M-16 12H12",sun,3);
     strip("M-11-20L-8 22M6-19L5 21",hide,3);strip("M-24-20H18",copper,6)
    })
   }
  }
  // 弓把与拉弦手决定弓身朝向，弦扣随手走。弩的副手依同一个扣弦坐标求解。
  const span=(u.horse?45:58)+L*5;
  function bow(){
   for(const sign of [-1,1]){
    g.save();g.scale(1,sign);
    const d="M0 0Q19 25 6 39L-7 "+(span-7)+"L-5 "+span;
    strip(d,hide,8);line(d,copper,3);
    if(L>1)strip("M-7 "+(span-7)+"L-5 "+span,pale,5);
    if(L===3)boss(8,32,4);
    g.restore()
   }
  }
  function string(x,y,loose){
   const pick=act==="nock"&&f<.53;
   line("M-5 "+(-span)+"L"+(loose||pick?"-5 0":x+" "+y)+"L-5 "+span,ink,2.5);
   if(!loose&&!pick){
    strip("M"+x+" "+y+"L43 0",pale,2.5);
    path("M37-5L54 0L37 5Z",sky);
    if(L>1)line("M"+(x+6)+" -3l10 3",copper,3)
   }
  }
  function bowTilt(){
   const vector=(a,b,end)=>{
    const arm=pose[a],elbow=pose[b],t=arm[2]*rad,k=t+elbow[2]*rad;
    return [arm[0]-elbow[1]*Math.sin(t)-end*Math.sin(k),arm[1]+elbow[1]*Math.cos(t)+end*Math.cos(k)]
   };
   const [x,y]=vector("arm","elbow",pose.hand[1]),[X,Y]=vector("back","wrist",24);
   return pose.chest[2]+pose.root[2]+Math.atan2(Y-y,X-x)/rad
  }
  function kit(){
   if(role!=="drummer")return;
   strip("M-16-47L32-10L23-44",hide,6);
   local(42,-3,8,()=>{
    g.scale(.85+L*.09,.85+L*.09);
    path("M-32-15Q-42 1-29 23Q1 34 29 23Q39 4 32-15Z","#a03925");
    strip("M-30 19Q0 31 30 19",copper,6);
    for(let j=-2;j<=2;j++)line("M"+(j*12-6)+" -9l6 29l6-29",sun,2);
    oval(0,-14,34,14,pale);oval(0,-14,25,9,"#e1ac68",hide);
    if(L>1)boss(0,7,7);
    if(L===3)for(const a of [-23,23])boss(a,6,4)
   })
  }
  function weapon(){
   if(u.weapon==="cross"){
    const {notch,bolt}=pull(act,f),w=35+7*L;
    strip("M0 27V-76",hide,13);line("M-3 23V-75",copper,3);
    strip("M-"+w+"-52Q0-89 "+w+"-52",jade,8);
    line("M-"+w+"-52L-12-"+notch+"L"+w+"-52",ink,2.6);
    strip("M-12-10H9L11 0",copper,6);boss(0,-12,5);
    if(L>1)strip("M-3 16H4",sun,4);
    if(L===3)for(const a of [-1,1])boss(w*a,-52,4);
    if(bolt){strip("M-12-13V-89",pale,3);path("M-18-85L-12-102L-6-85Z",sky)}
    return true
   }
   if(u.weapon==="mallet"){
    strip("M0 12V-31",copper,6);oval(0,-32,7,9,hide);line("M-5-31H5",sun,3);return true
   }
   if(u.weapon==="herb"){
    strip("M0 12V-24",pale,9);
    for(let i=0;i<L+1;i++)local(0,-17,(i-L*.5)*29,()=>path("M0 1Q-12-7 0-28Q13-12 0 1Z","#72994e"));
    strip("M-5-12H5",sun,5);return true
   }
   if(["sword","knife","breaker"].includes(u.weapon)){
    g.scale(u.weapon==="breaker"?1.5:1,u.weapon==="knife"?.66:u.weapon==="breaker"?1.21:1);
    strip("M0 20V-16",hide,8);boss(0,21,5);
    local(0,-15,0,()=>{
     g.scale(1,.79+L*.1);
     path("M-7 0L-6-60L0-80L7-60L7 0Z","#eaf2d9");
     path("M0-75L6-59V0H0Z","#77999a",null)
    });
    path("M-14-19L0-22L14-19L11-11L0-13L-12-11Z",metal);return true
   }
   if(!poles.includes(u.weapon)&&u.weapon!=="hoe")return false;
   const farm=u.weapon==="hoe",end=farm?76:u.weapon==="longshaft"?138+6*L:108+5*L;
   local(0,-end,0,()=>{
    const len=end+(farm?40:72);
    strip("M0 0V"+len,"#9c502c",7);line("M1 3V"+len,"#ffb868",1.5);
    strip("M0 0V12",copper,9);
    if(farm){
     if(["build","repair"].includes(act))path("M-13-10H19V7H-13Z",metal);
     else if(act==="reap")path("M-5 4Q5-30 37-5Q9-10 4 8Z",sky);
     else{g.scale(1,L*.17+.62);path("M-6-6L27-10L34 9L27 16L18 4L-5 6Z",grad("#537479","#e4ecd5"));line("M29 9L25 13",pale,2)}
    }else if(u.weapon==="ge"||u.weapon==="halberd"){
     if(u.weapon==="halberd"){
      path("M-7-7L0-45L9-11L3 0H-5Z","#d8e4de");
      if(L>1)path("M-4 21L30 29L4 37L-4 33Z",sky)
     }
     g.scale(.72+L*.13,1);
     path("M-17-7L4-10L47-1L33 6L12 7L7 22L-2 23L-3 4L-18 3Z","#b3c9bf");
     path("M5-8L45-1L4 0Z",pale,null);line("M8 3L32 3","#567278",2);
     strip("M-4 3H6M-4 13H6",copper,3);
     if(L>1)strip("M-4 20H4",sun,3)
    }else{
     g.scale(.65+L*.16,.6+L*.18);
     path("M0-44Q6-29 10-13L4 1H-4L-10-13Z","#dce9df");path("M0-39L9-13L3-1H0Z","#739099",null);
     if(L>1)line("M-6 9H6M-5 15H5",pale,3)
    }
   });return true
  }
  function horse(){
   const coat=u.horseColor,phase=2*Math.PI*f,run=running(act),wave=Math.sin(phase);
   function limb(x,rear,far,sign){
    const lift=run?Math.max(0,sign*Math.cos(phase)):0;
    local(x,8,(rear?far?-24:25:far?-19:11)+(run?sign*wave*32:0),()=>{
     path(rear?"M-21-13Q-26 11-8 39L6 45L17-5Z":"M-15-9Q-13 12-7 40H7L14-6Z",far?hair:coat);
     local(0,38,(rear?far?22:-24:far?6:-8)+lift*54,()=>{
      path("M-7-5L8-3L5 22L9 39L-7 39L-5 19Z",far?"#452a28":coat);
      path("M-6 25L6 19L8 39H-7Z",far?"#ad8464":"#efd09b");
      path("M-7 38L8 35L17 45L-10 46Z",ink);line("M-4 42H8","#946458",2)
     })
    })
   }
   g.save();if(act==="death")g.globalAlpha=Math.max(0,1-f/.72);
   g.translate(-5,-101);
   limb(-60,true,true,1);limb(51,false,true,-1);
   local(-73,-16,run?32+9*wave:6*wave,()=>{
    path("M7 4Q-28-17-40 14C-52 36-32 54-68 85L-50 81L-52 89Q-19 81-15 47Q-20 22 4 16Z",hair);
    line("M-7 5Q-35 1-30 38Q-28 63-46 76M-37 30Q-34 56-46 62","#805347",3)
   });
   path("M-86 1Q-86-42-42-34Q-1-25 34-35L68-29Q97-4 63 32Q33 58-23 39L-58 35Q-85 34-86 1Z",grad(coat,"#512f2c",-60,66));
   path("M13-25Q28-43 66-63L62-70L103-69L121-50L86-8L66 21Z",coat);
   path("M18-27L34-50L30-54L56-66L53-72L89-80L110-65L77-59L55-48L44-47L28-28Z",hair);
   line("M39-49L69-64L89-68","#926357",3);line("M-73-13Q-60-29-39-23","#ffdbad66",4);
   limb(-54,true,false,-1);limb(48,false,false,1);
   strip("M-77-11Q-58 21-28 23M32-31Q45 0 20 39M53-43L85-15",hide,8);
   if(L>1){strip("M40 19L83-15",copper,5);boss(60,3,8)}
   if(L===3){strip("M-65-24L-67 8",sun,5);boss(-65,9,7);boss(78,-11,6)}
   path("M-59-31L35-33L31 19L18 34L-44 35L-57 27Z",u.cloth);
   line("M-52 20L-42 28L17 27L26 16",sun,4);
   strip("M-51-32Q-21-26 18-34",hair,8);
   local(100,-54,9+(run?5:2)*wave,()=>{
    path("M-17-3L-21-30L-7-19L-3-34L6-17Q25-14 42 21L38 37L22 41L6 23Q-23 22-17-3Z",coat);
    path("M15 27L39 19Q49 36 32 41L22 39Z","#d39f79");oval(35,28,3,3,ink);
    line("M25 36L34 36",ink,2);oval(9,-1,6,5,hair);oval(10,-2,2,2,pale,null);
    strip("M-10-12L14 25L36 15",hide,5);boss(14,24,5);
    line("M15 27Q-23 46-65-8",hair,4);
    if(L===3){strip("M-13-13L11-15L23-7",copper,7);boss(0,-14,5)}
   });g.restore()
  }
  return {head,robe,shoulder,leg,backKit,weapon,shield,horse,kit,bow,string,pairedMallets:true,
   bowTilt:u.weapon==="bow"?bowTilt():0,
   bracer(){strip("M-8 11L8 12",cloth,10);if(!plain&&L>1)line("M-7 18H8",copper,3)},
   fingers(){oval(0,0,9,9,u.skin);line("M-5 1L2 4M-2-2L5 1",hide,1.4)}
  }
 }
})();
