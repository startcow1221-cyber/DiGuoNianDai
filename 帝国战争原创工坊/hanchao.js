// 西汉中期 · 长安与河西。三级编片铁胄垂短缨，鹖尾限羽林二、三级。
(()=>{
const roles={infantry:"长安盾卒",cavalry:"河西轻骑",yulin:"羽林骑",worker:"关中田夫",
 dahuang:"大黄弩手",tuntian:"屯田卒",swordsman:"环刀卒",pike:"长矛卒",ge:"钩戟卒",guard:"执戟卫",
 archer:"材官弓手",crossbow:"材官弩手",scout:"边郡候骑",rider:"六郡骑射",medic:"军医",drummer:"军鼓卒"};
for(const role of ["yulin","dahuang","tuntian"])types[role]=roles[role];
formations.yulin=[roles.yulin,"halberd","探戟",{charge:["驰戟突阵",.83,true]}];
formations.dahuang=[roles.dahuang,"siegeBow","发重矢",{load:["张弦装矢",1.6,false],pierce:["望山校射",1.2,true]}];
formations.tuntian=[roles.tuntian,"hoe","短戟迎敌",{till:["耕作",1.4,true]}];
const feathers=u=>u.role==="yulin"&&u.tier>=2;
const helmFor=u=>feathers(u)?"he":["worker","medic"].includes(u.role)?"ze":u.role==="guard"&&u.tier===1?"iron":["cap","iron","tuft"][u.tier-1];
const helms={ze:"裹巾",cap:"小武冠",iron:"编片铁胄",tuft:"垂缨兜鍪"};
const pole=w=>["spear","halberd","hoe","footSpear","ge"].includes(w);
const bolt=w=>w==="cross"||w==="siegeBow";
function trigger(u,id,f){
 const heavy=u.weapon==="siegeBow",loading=id==="load",shot=id==="attack"&&f>.52;
 const reach=(heavy?54:38)+3*u.tier;
 const catchString=loading?Math.min(1,f/.21,(1-f)/.19):0;
 const travel=loading?Math.max(0,Math.min(1,(f-.21)/.50)):shot?0:1;
 return {reach,catchString,nock:reach+(12-reach)*travel,ready:!shot&&(!loading||f>.86)}
}
function gripFor(u,id,f){
 if(bolt(u.weapon)){
  const {nock,catchString}=trigger(u,id,f);
  return [39+(nock-39)*catchString,5-17*catchString]
 }
 if(pole(u.weapon))return [u.weapon==="hoe"?31:(u.role==="guard"?37:40)-8*(id==="hook"||id==="attack"?Math.sin(Math.PI*f):0),0]
}
registerNation("HANCHAO",{name:"汉军",roles,defaultRole:"infantry",helm:"cap",helmFor,coat:"lamellar",
 helms,helmsFor:u=>feathers(u)?{...helms,he:"双鹖武冠"}:helms,
 coats:{linen:"交领短衣",lamellar:"铁札甲"},weapons:{sword:"环首刀",spear:"骑矛",halberd:"铁戟",hoe:"铁锄",footSpear:"长矛",ge:"钩戟",
  bow:"角弓",cross:"木臂弩",siegeBow:"大黄弩",knife:"短环刀",mallet:"鼓槌",herb:"药束",none:"空手"},
 twoHanded:["spear","halberd","hoe","footSpear","ge"],catalogX:u=>u.horse?62:pole(u.weapon)||bolt(u.weapon)?51:66,
 catalogScale:u=>u.horse?.382:u.weapon==="footSpear"?.375:pole(u.weapon)||bolt(u.weapon)||u.weapon==="bow"?.424:.48,
 scale:u=>u.horse?.86:.94,previewOffset:(u,id)=>id==="death"?[0,-48]:[0,0],gripFor,pose,art});
for(const [role,label] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==="worker",horse=["cavalry","yulin","rider","scout"].includes(role);
 roster.push({id:"HANCHAO_"+role+"_L"+tier,name:"汉 · "+label+" L"+tier,side:"HANCHAO",role,tier,horse,
  weapon:role==="pike"?"footSpear":formations[role][1],helm:helmFor({role,tier}),coat:farm||role==="medic"||["cavalry","rider","scout","archer","tuntian","drummer"].includes(role)&&tier===1?"linen":"lamellar",
  shield:role==="infantry"?"tower":"none",beard:false,cape:false,cloth:farm?"#ae6032":"#b52929",
  skin:farm?"#e8a067":"#ffc98f",armor:["#4a5257","#33414d","#242e3a"][tier-1],
  horseColor:role==="yulin"?["#a45732","#693330","#733927"][tier-1]:["#cf8751","#965134","#c57842"][tier-1],
  bones:{},frames:{}})
}
function pose(p,u,id,f){
 const s=Math.sin(f*2*Math.PI),hit=Math.exp(-(((f-.54)/.16)**2)),strike=id==="attack"?hit:0;
 const hurt=id==="hit"?Math.sin(f*Math.PI):0,run=running(id),guard=id==="guard"?1:id==="bash"?hit:0;
 if(!u.horse&&!run){
  p.root[1]+=6;p.leg[2]=29;p.knee[2]=-19;p.far[2]=-34;p.shin[2]=39
 }
 if(u.horse){
  const rush=id==="charge"||id==="dash",lean=u.role==="yulin"?2:12;
  p.root[0]-=7;p.root[1]-=4;
  p.chest[2]=lean+2*s+11*strike+(rush?16:run?7:0)-15*hurt;
  p.head[2]-=lean*.68+(rush?10:0);p.leg[2]=-42;p.knee[2]=73;p.far[2]=-33;p.shin[2]=58
 }
 if(u.role==="scout"&&u.horse)p.chest[2]+=13+5*s;
 if(u.weapon==="sword"&&u.shield!=="none"){
  p.chest[2]+=5;p.head[2]-=5;
  p.arm[2]=37+4*s-94*strike;p.elbow[2]=-23-12*strike;
  p.back[2]=-55-47*guard;p.wrist[2]=-25+8*guard;
  p.gear[2]=-65+4*s+178*strike-13*guard+(id==="death"?57*f:0)
 }else if(u.weapon==="sword"||u.weapon==="knife"){
  const stab=id==="stab"?hit:strike,look=id==="look"?Math.sin(Math.PI*f):0;
  p.arm[2]=-11-58*stab+3*s;p.elbow[2]=-60+38*stab;
  p.gear[2]=(u.horse?72:47)+(u.horse?26:46)*stab+5*s;
  p.back[2]=-30-118*look;p.wrist[2]=-27-38*look;
  if(u.horse){p.chest[2]-=32*look;p.head[2]-=12+7*look}
 }
 if(pole(u.weapon)&&u.weapon!=="hoe"){
  const idle=({spear:51,halberd:u.horse?38:35,ge:48,footSpear:54})[u.weapon];
  const thrust=id==="charge"||id==="dash"?.84:id==="hook"||id==="breach"?hit:strike;
  if(!u.horse){p.chest[2]=4+9*thrust-8*hurt+2*s;p.head[2]-=4}
  if(id==="brace"){p.leg[2]=39;p.far[2]=-42;p.gear[2]=81+2*s}
  else p.gear[2]=idle+((u.weapon==="ge"?122:95)-idle)*thrust+3*s;
  p.arm[2]=-4-29*thrust+3*s;p.elbow[2]=-68+12*thrust
 }
 if(u.weapon==="hoe"){
  const combat=u.role==="tuntian"&&id==="attack";
  const dig=["mine","build","repair","attack","reap","till"].includes(id),v=id==="repair"?Math.sin(4*Math.PI*f):s;
  p.chest[2]=dig?20+13*v:7+2*s-13*hurt;p.head[2]-=6;
  p.arm[2]=dig?-20-13*v:-14+4*s;p.elbow[2]=dig?-59+8*v:-68;
  p.gear[2]=dig?(id==="reap"?110+17*v:83+42*v):id==="carry"?91:45+3*s;
  if(combat){p.gear[2]=45+56*hit;p.arm[2]=-14-31*hit;p.chest[2]=7+13*hit}
 }
 if(bolt(u.weapon)){
  const ready=id==="sight"||id==="pierce"?1:strike,load=id==="load"?Math.sin(f*Math.PI):0;
  const {catchString}=trigger(u,id,f);
  p.chest[2]=4+3*load-8*hurt;p.head[2]+=7*load+4*ready;
  p.arm[2]=-29-4*ready+17*load+16*catchString+2*s;
  p.elbow[2]=-65-18*ready-34*load;
  p.gear[2]=87+3*ready+8*load+1.6*s
 }
 if(u.weapon==="bow"){
  const pull=id==="aim"?f:firing(id)&&f<.55?Math.sin(Math.PI*f):0,reach=id==="nock"?Math.sin(Math.PI*f):0;
  p.chest[2]=(u.horse?-9:4)+2*s-10*hurt;p.head[2]=u.horse?9:0;
  p.arm[2]=-28+46*pull+67*reach;p.elbow[2]=-77-52*pull-26*reach;
  p.back[2]=-74-13*pull;p.wrist[2]=-15+5*pull
 }
 if(u.weapon==="herb"){
  const tend=id==="dress"?Math.sin(Math.PI*f):strike;
  p.chest[2]=14+14*tend-9*hurt;p.arm[2]=-12-38*tend;p.elbow[2]=-68+13*tend;
  p.back[2]=-42-13*tend;p.wrist[2]=-35+8*s;p.gear[2]=44+48*tend+4*s
 }
 if(u.weapon==="mallet"){
  const beat=id==="roll"?(1-Math.cos(4*Math.PI*f))/2:strike;
  p.arm[2]=-8-17*beat;p.elbow[2]=-98+9*beat;
  p.gear[2]=45+50*beat+3*s;p.back[2]=-56+8*s;p.wrist[2]=-67+24*beat
 }
}
function art(g,u,act,f,{path,line,oval,local,grad,pose}){
 const L=u.tier,farm=u.role==="worker",guard=u.role==="yulin",armored=u.coat==="lamellar";
 const cloth=u.uniform||u.cloth,iron=u.armor,ink="#281c22",black="#17212f",red="#a52420",gold="#e5a044";
 const cream="#ffe4ab",steel="#91a5b0",leather="#753a2c",beat=f*2*Math.PI,wave=Math.sin(beat),run=running(act);
 const band=(d,col,w)=>{line(d,ink,w+3);line(d,col,w)};
 const stud=(x,y,r=3)=>{oval(x,y,r,r,gold,ink,1.3);oval(x-.6,y-1,r*.53,r*.48,cream,null)};
 function head(){
  const h=u.helm==="he"&&!feathers(u)?helmFor(u):u.helm;
  if(h==="ze"||h==="cap"||h==="he"){
   // 裹巾收在脑后。武冠以前低后高的斜梁和向下搭耳为骨架。
   path("M-39-6Q-49-35-21-42Q12-53 37-18L12-21L-12-16L-24-1Z",black);
   line("M-33-16Q-31-31-15-36M-26-15L-12-31M-9-35Q10-35 24-24","#6a5450",2);
   if(h==="ze"){
    path("M-32-20L-55-25L-48-13L-58-3L-38-7L-34 1Z",cloth);
    path("M-40-16Q-41-46-16-47L18-37L35-20L-4-24Z",grad("#554139","#29212a"));
    line("M-32-30L-16-42L8-35M-18-32L1-35","#a58260",2);
    if(L>1)path("M-38-24Q-47-47-38-55Q-22-65-8-55L-12-44Z",cloth);
    if(L>1)line("M-38-46L-31-53L-18-55M-34-38L-20-44","#4b252456",2.7);
    if(L===3)band("M-37-40L-19-51L10-35",cream,3)
   }else{
    const tall=h==="he";
    local(0,-18,0,()=>{
     if(!tall)g.scale(.95,.68);
     path("M-36-2L-43-40L-16-49L12-30L33-2L-7 4Z",grad("#202331","#4e4848"));
     path("M-42-40L-15-49L12-30L-13-25Z","#555363");
     line("M-38-37L-14-24L5-4M-13-24L11-30",gold,3);
     line("M-31-28L-13-17L-5-6","#99826c",2);
     if(tall)stud(-13,-24,5)
    });
    path("M-39-17L-20-24L-18 1L-31 12L-41 6Z",black);
    line("M-37-10L-35 3L-30 5L-23 0",gold,2);
    band("M-29 6Q-18 29 4 33",leather,3)
   }
   path("M-42-22Q-1-31 38-20L38-12Q3-17-41-8Z",cloth);
   line("M-38-12Q4-22 36-15",cream,2);
   if(h==="he"){
    // 直长尾翎并向后掠，不作凤翼形侧冠。
    for(const i of [0,1])local(i?-28:11,i?-20:-26,(i?-16:3)+wave*2,()=>{
     if(L===2)g.scale(.73,.77);
     path("M3 1Q-14-39-73-64Q-80-52-63-39L-56-39L-59-35Q-29-23-3 3Z",i?"#674336":black);
     line("M-3-1Q-31-38-69-57",cream,2);
     line("M-52-51L-56-39M-39-42L-42-32M-24-31L-28-23",gold,4);
     stud(0,0,6)
    })
   }else if(h==="cap")stud(-31,-15,5);
   return
  }
  path("M-43-9Q-44-51-6-53Q31-53 41-16L34-12L-16-14L-27 5Z",grad("#222733","#687886"));
  // 弧形长铁片收向小顶片，侧后用短札层叠包颊护颈。
  line("M-35-15Q-33-37-12-50M-16-16Q-13-41-5-51M4-16Q6-38 0-51M26-17Q20-41 6-50",ink,3.2);
  line("M-31-24Q-26-39-15-45M-12-26Q-9-43-5-48M8-27Q9-38 4-46M28-23L21-36","#a3b4bb",2.7);
  oval(-5,-51,11,4,iron);line("M-12-53H2",steel,2);
  path("M-43-17L-13-22L-15 12L-4 28L-22 38L-43 34L-47 9Z",black);
  for(let j=0;j<3;j++)local(-44,-10+j*13,-5,()=>{
   row(0,0,3,1.05);if(j===2)row(27,0,1)
  });
  band("M-43 31L-23 34L-9 28L-17 11L-16-13",h==="tuft"?gold:steel,3);
  path("M-44-21Q3-30 42-21L42-12Q6-17-43-8Z",iron);
  line("M-40-12Q3-21 40-15",h==="tuft"?gold:steel,3);
  for(const x of [-36,-21,-5,11,27])stud(x,-17+Math.abs(x)*.067,2);
  stud(-29,-2,5);
  if(h==="tuft"){
   local(-8,-52,0,()=>{
    path("M-6-13L6-13L7 1H-7Z",gold);line("M-4-8H4",cream,2);
    local(0,-10,wave*(run?5:2),()=>{
     path("M4-2Q-31-19-45 9L-54 35L-44 28L-46 40L-33 27L-34 34Q-29 23-28 13Q-24-3 2 3Z",red,ink,2.6);
     line("M-6-3Q-34-9-42 23","#f76a3a",3);
     line("M-11-5Q-29-8-37 7","#ffb668",1.8)
    })
   });
   path("M4-21L14-37L24-21L14-12Z",gold);stud(14,-22,4)
  }
 }
 function row(x,y,count,scale=1){
  local(x,y,0,()=>{
   g.scale(scale,scale);
   for(let i=0;i<count;i++)local(i*9,0,0,()=>{
    path("M0 0H9V10Q5 15 0 10Z",iron,ink,1.3);
    line("M2 3V9L4 10",steel,1.3);line("M4 3L7 4","#d98b4c",1.7)
   })
  })
 }
 function robe(){
  path("M-18-59L20-60L27-43L23-12L42 29L8 38L0 16L-12 36L-44 27L-23-14L-27-42Z",cloth);
  line("M-37 23L-13 30L-4 12M12 31L36 25",cream,3);
  path("M-25-15L-21 16L-13 1L-9 23L3-8Z","#380f1c55",null);
  band("M21-51L-17-14",black,8);band("M-22-53L18-24",cream,7);
  if(farm&&(L>1||act==="carry"))band("M-25-44L-13-54L-8-51L-16-21",leather,5);
  if(armored){
   path("M-24-49L-9-45L-6-36H15L17-46L25-48L24-8H-24Z",iron);
   line("M-21-47L-11-44L-8-35H15L20-45",gold,2);
   for(let j=0;j<3;j++)row(-22,-34+j*9,5);
   if(L===3||u.role==="guard")row(-25,0,5,1.08);
   if(u.role==="guard"&&L>1){row(-26,10,6);if(L===3)row(-30,20,7)}
  }
  band("M-25-9Q-2-4 25-9",leather,8);
  path("M0-11H14L16-4L4 0H0Z",gold);line("M4-7H11",cream,2);
  if(farm&&L>1){oval(-24,6,10,12,"#976033");band("M-32-1L-20-2",cream,3)}
 }
 function shoulder(){
  path("M-16 17Q-22-12-2-14Q14-17 16 14L10 22L-12 23Z",cloth);
  line("M-14 16L11 16",cream,2);
  if(armored&&L>1){
   path("M-20 2Q-11-19 6-12Q14-11 16 2Z",iron);
   row(-19,0,4);if(L===3)row(-17,9,4,.92);
   stud(-3,-5,3.6)
  }
 }
 function bracer(){
  path("M-13-5L11-6L12 17L8 23L-10 20Z",cloth);
  band("M-10 16L10 18",farm?cream:leather,5);
  if(!farm&&L>1)line("M-8 9L8 5M-9 3L7 12",cream,2)
 }
 function leg(far){
  path("M-11-5L12-3L8 26L-8 29Z",far?black:farm?"#9d7550":leather);
  band("M-9 2L10 1",farm?cream:iron,5);
  if(L>1)line("M-7 6L7 17M8 5L-7 17",cream,2);
  path("M-9 20L9 20L15 28L23 24Q28 35 16 36L-10 35Z",black);
  line("M-7 32L16 33L22 30",gold,2)
 }
 function backKit(){
  if(!u.horse&&!farm)local(-14,-9,wave*(run?11:2),()=>{
   path("M-6-12Q-29 7-71 5L-59 24L-80 40Q-32 50 6 21Z",cloth);
   line("M-66 37Q-29 39-10 21",cream,3);line("M-43 17L-20 10","#380f1c66",3)
  });
  if(u.horse){
   local(-14,-16,wave*(run?6:2),()=>{
    path("M7-36Q-30-32-49-12Q-76 12-105 4L-88 20L-99 27Q-64 44-35 26L-47 38Q-16 34 4 6Z",cloth);
    path("M-10-23Q-37 25-87 17Q-45 37-10 10Z","#360b194a",null);
    line("M-91 26Q-61 34-36 20M-35 30L-13 16",cream,3)
   })
  }
  if(u.weapon==="bow"||bolt(u.weapon))local(-42,-26,-21,()=>{
   const large=u.weapon==="siegeBow";
   if(large)g.scale(1.22,1.12);
   for(let i=0;i<L+2;i++)local(i*7-17,-29-7*(i%2),i*5-8,()=>{
    band("M0 11V-20",gold,2);path("M-4-31L4-28L3-13L0-10L-4-16Z",large?gold:cream)
   });
   path("M-25-26H15L12 25L-17 32Z",leather);band("M-24-23H15",gold,5);
   line("M-18 17L11 11M-13-16V8",cream,3);stud(2,-9)
  });
  if(u.role==="tuntian")local(-42,-28,-32,()=>{
   band("M0 37V-58",leather,6);
   if(act==="attack")path("M-5-60L27-59L28-46L-5-52Z",steel);
   else path("M-6-58L0-84L5-65L21-70L12-58L4-57L0-41Z",steel);
   band("M0-51V-44",gold,6);
   if(L>1)for(let i=-1;i<=1;i++)local(i*7,3,i*14,()=>{
    band("M0 23V-14",gold,3);oval(0,-14,5,15,"#e6ab39");line("M0-23V-9",cream,2)
   })
  });
  if(u.role==="guard"){
   path("M-30-49L-55-29L-46 5L-33 15L-26-2Z",iron);
   for(let i=0;i<L+1;i++)row(-50,-31+10*i,3);
   band("M-52-33L-24-47",gold,5)
  }
  if(u.role==="scout")local(-59,-13,-18,()=>{
   band("M0 7V-49",leather,14);band("M-6-48H6M-6-36H6",gold,4);
   if(L>1){oval(-5,12,15,16,"#d69452");band("M-18 5L6 17",leather,4)}
   if(L===3){band("M8-17L-31-20",cream,11);stud(-30,-20,6)}
  });
  if(u.role==="medic")local(-46,-27,-10,()=>{
   for(let i=-2;i<=2;i++)local(6*i,-21,26*i,()=>{
    path("M0 4Q-16-8 0-31Q13-16 0 4Z",i%2?"#608535":"#a8b345");line("M0-17V2",cream,1.8)
   });
   path("M-22-22H18V24H-21Z",leather);band("M-23-20H17M-19 13H16",gold,4);
   if(L>1)for(let i=0;i<5;i++)band("M"+(i*6-19)+"-10v21",cream,3);
   if(L===3){band("M-26-28H11",cream,12);stud(-26,-28,6)}
  });
  if(farm&&(L>1||act==="carry"))local(-42,-17,-13,()=>{
   if(L===3||act==="carry")for(let j=-2;j<3;j++)local(j*6,-15,j*12,()=>{
    band("M0 4V-30",gold,3);oval(0,-29,4,13,"#f4ba49");line("M0-37V-24",cream,1.7)
   });
   path("M-23-24H18L15 16Q0 24-17 17Z","#b97330");band("M-23-23H18",gold,6);
   line("M-17-11H14M-16-2H14M-15 7H12M-9-18L-7 13M2-19V14",cream,2.3);
   band("M6-21L12-31L46-12M16 10L42-4",leather,4)
  })
 }
 function shield(){
  if(u.shield==="round"){oval(0,0,30,33,iron);stud(0,0,9);return}
  g.scale(.72+.13*L,.70+.14*L);
  const outline="M0-42Q-19-64-32-42Q-21-2-31 39Q-17 58 0 41Q17 58 31 39Q21-2 32-42Q19-64 0-42Z";
  path(outline,black,ink,3.6);
  g.scale(.86,.89);path(outline,red,gold,3);
  for(const sign of [-1,1])local(0,0,sign===1?0:180,()=>{
   path("M0 0Q-28-9-13-30Q-4-38 0-24Q-10-30-8-19Q-6-10 13-8L4-1Z",black);
   line("M-17-12Q-26-35-9-39",cream,2.5);
   if(L>1)stud(16,-31,4);
   if(L===3)path("M5-46L21-50L28-40L17-40Z",gold)
  });
  if(L>1)band("M0-37V37",gold,4);
  stud(0,0,L===3?11:7)
 }
 // 弓梢、扣弦点同属弓把坐标。用两只手的实际位置决定箭轴。
 function tilt(){
  function tip(a,b,reach){
   const A=a[2]*rad,B=A+b[2]*rad;
   return [a[0]-b[1]*Math.sin(A)-reach*Math.sin(B),a[1]+b[1]*Math.cos(A)+reach*Math.cos(B)]
  }
  const [x,y]=tip(pose.arm,pose.elbow,pose.hand[1]),[X,Y]=tip(pose.back,pose.wrist,24);
  return pose.root[2]+pose.chest[2]+Math.atan2(Y-y,X-x)/rad
 }
 const span=(u.horse?44:56)+6*L;
 function bow(){
  for(const side of [-1,1]){
   g.save();g.scale(1,side*span/70);
   const limb="M0 0Q17 26 6 42L-11 60L-9 70";
   band(limb,leather,7);line(limb,gold,2.5);
   if(L>1)band("M-9 57L-11 60L-9 70",cream,5);
   if(L===3)band("M8 21L9 32",red,7);
   g.restore()
  }
 }
 function string(x,y,loose){
  const rest=loose||act==="nock"&&f<.58;
  line("M-9 "+(-span)+"L"+(rest?"-9 0":x+" "+y)+"L-9 "+span,ink,2);
  if(!rest){
   band("M"+x+" "+y+"L42 0",cream,2);
   path("M37-6L55 0L37 6Z",steel)
  }
 }
 function crossbow(){
  const heavy=u.weapon==="siegeBow",{reach,nock,ready}=trigger(u,act,f);
  // 横转后 x 沿箭槽，y 指向地面。弦扣和副手共用 trigger。
  local(0,0,-90,()=>{
   const H=(heavy?78:45)+6*L,F=reach+(heavy?34:19),oak=heavy?"#e6a12d":leather;
   path("M-29-7H"+F+"V6L18 9L-30 14Z",oak,ink,3);
   line("M-23-3H"+F,heavy?cream:gold,3);
   path("M-5 2H15L11 20H6V10H-5Z",iron);stud(9,2,4);
   band("M9-8V-21",gold,4);
   for(const a of [-1,1]){
    g.save();g.translate(F,0);g.scale(1,H*a/80);
    const limb=heavy?"M0 0Q3 33-17 48L-37 68L-34 80":"M0 0Q3 38-10 50L-19 80";
    band(limb,oak,heavy?12:8);line(limb,heavy?cream:gold,3);
    if(heavy){band("M-16 47L-21 52",red,11);band("M-36 68L-34 80",iron,7)}
    if(L>1)band("M0 13L-2 24",iron,7);
    if(L===3)stud(-5,32,4);
    g.restore()
   }
   line("M"+reach+" "+(-H)+"L"+nock+" -12L"+reach+" "+H,ink,2.6);
   if(ready){
    band("M12-12H"+(F+16),cream,heavy?4:2);
    local(F+13,-12,0,()=>path("M-2-6L18 0L-2 6Z",steel))
   }
  })
 }
 function kit(){
  if(u.weapon==="mallet")local(46,-8,0,()=>{
   g.scale(.75+.12*L,.8+.1*L);
   path("M-29-13L-27 18Q0 33 27 18L29-13Z",red);
   band("M-27 14Q0 26 27 14",gold,4);
   oval(0,-13,29,12,cream);oval(0,-13,14,6,"#ce924d");
   for(let j=-2;j<=2;j++)stud(j*11,5-j*j,2.5);
   if(L>1)line("M-17 6L-7 15L0 9L7 15L17 6",black,3);
   if(L===3)stud(0,12,5)
  })
 }
 function weapon(){
  if(bolt(u.weapon)){crossbow();return true}
  if(u.weapon==="bow")return true;
  if(u.weapon==="herb"){
   band("M0 9V-27",leather,7);
   for(let i=-1;i<=1;i++)local(0,-15,i*35,()=>path("M0 2Q-14-13 0-32Q13-12 0 2Z",i?"#75903c":"#b7c569"));
   band("M-5-13H6",cream,6);return true
  }
  if(u.weapon==="mallet"){
   band("M0 9V-41",leather,6);oval(0,-42,7,9,gold);
   if(L>1)line("M-5-39L5-39",red,3);return true
  }

  if(u.weapon==="none")return true;
  if(u.weapon==="sword"||u.weapon==="knife"){
   if(u.weapon==="knife")g.scale(.86,.61);
   band("M0 21V-18",leather,8);
   line("M0 18A7 8 0 1 0 1 18Z",ink,6);line("M0 18A7 8 0 1 0 1 18Z",gold,3);
   local(0,-13,0,()=>{
    g.scale(1,.79+L*.135);
    path("M-6 0L-6-83L5-67L7 0Z",grad("#75949e","#ecf5dc",-6,6),ink,2.7);
    line("M-3-70L-2-6",cream,2)
   });
   band("M-9-14H9",gold,5);return true
  }
  const short=u.role==="tuntian"&&act==="attack",tool=u.weapon==="hoe"&&!short,ji=u.weapon==="halberd"||short;
  if(short)g.scale(1,.69);
  if(u.weapon==="footSpear")g.scale(1,1.22);
  if(u.role==="guard")g.scale(1.23,1.02);
  band(tool?"M0 27V-88":ji?"M0 93V-123":"M0 80V-111","#a5552c",7);
  line(tool?"M-1 24V-86":ji?"M-1 90V-119":"M-1 77V-107","#f1b463",1.6);
  local(0,tool?-86:ji?-119:-108,0,()=>{
   g.scale(.7+.15*L,.74+.13*L);
   if(tool){
    if(act==="reap")path("M-5-6Q22-19 39 14Q22-2-5 4Z",steel);
    else if(act==="build"||act==="repair")path("M-18-10H20V10H-18Z",leather);
    else if(act==="mine")path("M-26 4Q2-18 31 6L3 0Z",steel);
    else path("M-8-6L31-4L28 15L-6 4Z",steel);
   }else{
    if(u.weapon==="ge"){
     path("M-17-11L37-14L26-2L10 0L6 24H-4V1L-17-2Z",steel);
     line("M7-6L29-10",cream,3);band("M0 10V18",gold,6);return
    }
    if(ji){
     path("M-11-9L34-14L26-4L9 1L7 18H-4V0L-11-2Z",steel);
     line("M6-5L25-9",cream,2)
    }
    if(u.weapon==="footSpear"){path("M-6 0L-8-36L0-57L8-36L6 0Z",steel);line("M0-48V-5",cream,2)}
    else path("M-5 0L-10-14L0-48L9-14L5 0Z",steel,ink,2.6);
    path("M0-40L6-14L1-4Z","#f5f5dd",null);
    if(L>1)band("M0 13V23",red,7);
    if(ji&&L===3)band("M0 29V37",gold,6)
   }
   band("M0-3V7",gold,7)
  });return true
 }
 function fingers(){
  path("M-8 1Q-10-8-5-9H5Q10-8 9 2L4 6H-4Z",u.skin,ink,1.5);
  line("M-3-6V0M2-6V0","#ad6343",1.5)
 }
 function horse(){
  const coat=u.horseColor,shadow="#572e27",motion=run?wave*6:wave*2;
  local(guard?0:6,-96,0,()=>{
   if(act==="death")g.globalAlpha=Math.max(0,1-f/.72);
   if(!guard)g.scale(.94,.99);
   local(-70,-8,motion-6,()=>{
    path("M8-7Q-16-26-36-7Q-62 11-83-4L-70 14L-82 17Q-45 31-24 10L-32 24Q-4 13-3 2L9 6Z",black);
    line("M-6-7Q-16-13-32 0Q-54 18-71 10","#805c4a",3)
   });
   function legAt(x,phase,a,b,far){
    const step=phase+beat,col=far?shadow:coat;
    local(x,12,a+(run?29*Math.sin(step):0),()=>{
     path("M-16-13Q-20 14-8 38L8 39Q8 17 17-11Z",col);
     local(0,36,b+(run?47*Math.max(0,Math.cos(step)):0),()=>{
      path("M-8-3Q0-10 8-4L5 26L9 36L-6 38L-5 22Z",col);
      path("M-5 23L6 18L9 35L-7 36Z",far?"#b28b64":cream);
      path("M-7 33L8 32L17 44H-9Z",black);
      line("M-5 40H11",steel,2)
     })
    })
   }
   legAt(-47,0,-18,19,true);legAt(guard?62:47,Math.PI,guard?-8:19,guard?6:-13,true);
   path("M-78 5Q-89-45-32-34Q25-21 45-64L75-86L95-66Q80-19 80 4Q76 42 28 37L-25 34Q-70 40-78 5Z",grad(coat,shadow,-63,87));
   path("M-56 21Q-8 25 21-5Q38-18 47-60L78-83L90-62Q67-37 66 4Q36 41-56 21Z",coat,null);
   path("M25-35Q32-66 61-85L83-86L71-72L56-68L56-60L43-53L41-37Z",black);
   line("M34-51L47-60M47-69L58-73","#695044",3);
   line("M-70-7Q-65-25-48-23M56-43Q49-20 58-9","#ffe09c66",5);
   legAt(-57,Math.PI,28,-23,false);legAt(guard?48:56,0,guard?-68:-35,guard?113:43,false);
   band("M-57-28Q-48-9-75 4M38-32Q54 1 75 5L51 26",leather,7);
   stud(68,8,6);
   if(guard){
    path("M44-20Q46-2 71 4L58 19Q34 11 31-8Z",leather);
    line("M39-14Q46 4 64 7",gold,3);stud(48,2,5)
   }
   if(L>1)for(let i=0;i<L;i++)local(68-i*7,14+i*4,motion,()=>{
    path("M-4 0L4 0L6 13L-6 14Z",red);line("M-4 10H4",gold,2)
   });
   local(85,-67,motion,()=>{
    path("M-19-7L-26-34L-11-26L-4-15L6-34L10-16Q21-11 29 5L52 25Q57 42 42 45L15 28Q-11 31-19 10Z",coat);
    path("M-19-10Q-11-23 10-16L20-6L9-8L13-1L-2-8Z",black);
    path("M27 36L44 19Q59 26 52 40L44 45Z","#d7a171");
    oval(45,29,4,2.6,ink);line("M36 37L47 40",ink,2);
    oval(13,4,6,5,ink);oval(15,2,2,2,cream,null);
    band("M-9-10L10 26L27 36L42 18",leather,5);stud(26,34,4);
    if(L>1){band("M-11-5L16-9",red,5);stud(-8,-4,5)}
    if(L===3){
     path("M-9-4L-21 15L-15 13L-12 22L-5 3Z",red);
     stud(5,-7,5);band("M-5 1L-3 12",gold,3)
    }
   });
   line("M111-33Q77-3 34-47",ink,3);
   // 两端浑圆的低鞍垫和腹带。马具固定用色，与骑手袍裾分层。
   band("M-16-28L-13 33",leather,9);
   path("M-48-29Q-8-20 33-33L38 2Q-1 22-49 1Z","#36546a");
   line("M-44-3Q-13 12 34-2",gold,3);
   band("M-39-33Q-3-24 27-38",leather,11)
  })
 }
 return {head,kit,bow,string,bowTilt:u.weapon==="bow"?tilt():0,robe,leg,shoulder,bracer,horse,backKit,weapon,shield,fingers:pole(u.weapon)||bolt(u.weapon)?fingers:null}
}
})();
