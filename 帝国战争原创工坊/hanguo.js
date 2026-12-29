// 战国韩 · 弩弰形眉带、折尾巾和折角披膊。
(()=>{
const roles={infantry:"新郑盾卒",cavalry:"宜阳轻骑",xizi:"溪子弩手",worker:"阳翟田夫",
 swordsman:"棠溪剑士",pike:"长矛卒",ge:"铜戈卒",guard:"执戟卫",archer:"洧水弓手",crossbow:"轻弩卒",
 scout:"成皋候骑",rider:"游弓骑",medic:"行医",drummer:"军鼓卒",juezhang:"蹶张士",smith:"冶匠"};
types.xizi=roles.xizi;
formations.xizi=[roles.xizi,"cross","远射",{load:["引弦装矢",1.5,false],sight:["望准",1.2,true]}];
types.juezhang=roles.juezhang;
formations.juezhang=[roles.juezhang,"siegeBow","重矢",{tread:["蹶张上弦",1.8,false],sight:["持弩瞄准",1.2,true]}];
types.smith=roles.smith;
formations.smith=[roles.smith,"hammer","挥锤",{forge:["锻打",1.4,true]}];
const support=r=>["worker","smith","medic"].includes(r);
const bowgun=w=>w==="cross"||w==="siegeBow";
const pole=w=>["shaft","ge","halberd"].includes(w);
const hat=u=>support(u.role)?"wrap":["band","shell","fin"][u.tier-1];
function stringState(u,id,f){
 const loading=id==="load"||id==="tread",shot=id==="attack"&&f>=.53;
 const clamp=x=>Math.min(1,Math.max(0,x)),tip=u.weapon==="siegeBow"?54:u.role==="xizi"?58+4*u.tier:39+4*u.tier;
 const hold=loading?clamp(Math.min(f/.26,(.86-f)/.2)):0;
 const draw=loading?clamp((f-.26)/.4):shot?0:1;
 return {hold,tip,nock:tip+(13-tip)*draw,arrow:!shot&&(!loading||f>=.85)}
}
function gripFor(u,id,f){
 if(bowgun(u.weapon)){
  const {hold,nock}=stringState(u,id,f);
  return [41+(nock-41)*hold,-2-12*hold]
 }
 if(pole(u.weapon))return [u.weapon==="ge"?35:44,0];
 if(u.weapon==="spear")return [50-17*(id==="attack"?Math.sin(Math.PI*f):0),0];
 if(u.weapon==="hoe")return [id==="carry"?31:31-4*Math.sin(2*Math.PI*f),0]
}
registerNation("HANGUO",{name:"韩军",roles,defaultRole:"infantry",helm:"band",helmFor:hat,coat:"hide",
 helms:{wrap:"折巾",band:"束髻额带",shell:"革胄",fin:"刃脊胄"},
 coats:{linen:"短褐",hide:"编革甲"},weapons:{sword:"铜剑",spear:"长矛",cross:"木臂弩",siegeBow:"蹶张重弩",bow:"角弓",shaft:"步矛",ge:"铜戈",halberd:"长戟",
  knife:"短剑",herb:"药草",mallet:"鼓槌",hammer:"锻锤",hoe:"铁锄",none:"空手"},
 weaponsFor:u=>u.role==="xizi"?{cross:"溪子弩"}:{},
 twoHanded:["spear","hoe","ge","halberd","shaft"],catalogX:u=>u.horse?58:bowgun(u.weapon)||pole(u.weapon)?51:63,
 catalogScale:u=>u.horse?.375:pole(u.weapon)?.41:bowgun(u.weapon)?.445:.49,
 scale:u=>u.horse?.87:.95,previewOffset:(u,id)=>id==="death"?[0,-45]:[0,0],art,pose,gripFor});
for(const [role,label] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==="worker",horse=["scout","rider","cavalry"].includes(role);
 roster.push({id:"HANGUO_"+role+"_L"+tier,side:"HANGUO",role,tier,name:"韩 · "+label+" L"+tier,horse,
  weapon:role==="pike"?"shaft":formations[role][1],helm:hat({role,tier}),coat:support(role)||tier===1&&role!=="guard"?"linen":"hide",
  shield:role==="infantry"?"tower":"none",beard:false,cape:false,cloth:farm?"#b1792f":"#70823e",
  skin:farm?"#e7a264":"#fac48a",armor:["#605242","#3e4540","#26353a"][tier-1],
  horseColor:["#b96632","#6e3930","#b67948"][tier-1],bones:{},frames:{}})
}
function pose(p,u,id,f){
 const s=Math.sin(2*Math.PI*f),arc=Math.sin(Math.PI*f),run=running(id),hurt=id==="hit"?arc:0;
 const peak=Math.exp(-(((f-.51)/.17)**2)),attack=id==="attack"?peak:0;
 if(!u.horse&&!run){
  p.leg[2]=24;p.knee[2]=-15;p.far[2]=-32;p.shin[2]=36;p.root[1]+=5
 }
 if(u.horse){
  p.root[0]-=9;p.root[1]+=3;
  p.chest[2]=12+4*s+8*attack+(run?8:0)-12*hurt;p.head[2]-=10;
  p.leg[2]=-44;p.knee[2]=77;p.far[2]=-32;p.shin[2]=53
 }
 if(u.weapon==="sword"&&u.shield!=="none"){
  const shove=id==="bash"?peak:0,guard=id==="guard"?1:0;
  p.chest[2]+=6+10*shove;p.head[2]-=7;
  p.back[2]=-52-32*shove-32*guard;p.wrist[2]=-29-8*guard;
  p.arm[2]=34-90*attack+3*s;p.elbow[2]=-24-19*attack;
  p.gear[2]=-46+5*s+151*attack-12*guard
 }
 if(u.weapon==="spear"){
  const thrust=attack+(id==="dash"?.7:0);
  p.arm[2]=1-43*thrust+2*s;p.elbow[2]=-71+12*thrust;
  p.gear[2]=59+33*thrust+3*s
 }
 if(bowgun(u.weapon)){
  const load=id==="load"?arc:0,sight=id==="sight"?1:attack;
  p.chest[2]=3+3*load-7*hurt;p.head[2]+=10*load+3*sight;
  p.root[1]-=load;p.arm[2]=-26-6*sight+2*s+29*load+22*stringState(u,id,f).hold;p.elbow[2]=-62-16*sight-47*load;
  p.gear[2]=(run?78:82)+8*sight+12*load+2*s
 }
 if(u.weapon==="siegeBow"){
  // 竖弩，先抬起前足再压住弓根。主手沿木臂持机，副手随弦扣上移。
  if(id==="tread"){
   const step=Math.min(1,f/.24,(1-f)/.16),lift=Math.max(0,Math.sin(Math.min(f/.24,1)*Math.PI));
   p.chest=[0,0,0];p.head=[-13,-92,5+5*arc];
   p.far[2]=-8-27*step-43*lift;p.shin[2]=14+21*step+61*lift;
   p.arm[2]=-78;p.elbow[2]=-55;p.gear[2]=180;p.root[1]=-71;
  }else{
   p.arm[2]-=9;p.elbow[2]-=10;p.gear[2]=89+s;
   p.leg[2]+=9;p.far[2]-=8
  }
 }
 if(pole(u.weapon)){
  const hit=id==="hook"||id==="breach"?peak:attack;
  p.chest[2]=6+6*hit+2*s-8*hurt;
  p.arm[2]=-6-33*hit;p.elbow[2]=-64+14*hit;
  p.gear[2]=(id==="brace"?80:u.weapon==="ge"?44:u.weapon==="halberd"?52:57)+3*s+(u.weapon==="ge"?67:37)*hit;
  if(id==="brace"){p.leg[2]=37;p.far[2]=-39}
 }
 if(u.weapon==="knife"||u.weapon==="sword"&&u.shield==="none"){
  const stab=id==="stab"?peak:attack,look=id==="look"?arc:0;
  p.arm[2]=-15-46*stab+4*s;p.elbow[2]=-58+15*stab;p.gear[2]=63+36*stab+s*5;
  p.back[2]=-20-103*look;p.wrist[2]=-19-36*look;
  if(u.horse){p.chest[2]+=9-30*look;p.head[2]-=8-16*look}
 }
 if(u.weapon==="bow"){
  const draw=id==="aim"?f:id==="nock"?-arc*.6:firing(id)?Math.sin(Math.PI*Math.min(f,.5))*Number(f<.55):0;
  p.chest[2]=(u.horse?-11:3)+s*2-5*hurt;p.head[2]=u.horse?9:-3;
  p.arm[2]=-25+39*draw+3*s;p.elbow[2]=-76-44*draw;
  p.back[2]=-81-4*draw;p.wrist[2]=-16-7*draw
 }
 if(u.weapon==="herb"){
  const tend=id==="dress"?arc:attack;p.chest[2]=17+9*tend-10*hurt;
  p.arm[2]=-26-26*tend;p.elbow[2]=-64+20*tend;p.gear[2]=49+39*tend+4*s
 }
 if(u.weapon==="hammer"||u.weapon==="mallet"){
  const drum=u.weapon==="mallet",beat=id==="forge"||id==="roll"?(1-Math.cos(4*Math.PI*f))/2:attack;
  p.chest[2]=2+9*beat-10*hurt;p.arm[2]=drum?-5+5*beat:-8-30*beat;p.elbow[2]=drum?-73+20*beat:-85+41*beat;
  p.gear[2]=drum?43+24*beat+2*s:60+67*beat+2*s;
  p.back[2]=drum?-56+26*beat:-41;p.wrist[2]=drum?-64+34*beat:-27
 }
 if(u.weapon==="hoe"){
  const work=["mine","build","repair","reap","attack"].includes(id),v=id==="repair"?Math.sin(4*Math.PI*f):s;
  p.chest[2]=work?21+12*v:10+2*s-13*hurt;p.head[2]-=6;
  p.arm[2]=work?-20-18*v:-14+3*s;p.elbow[2]=work?-60+16*v:-65;
  p.gear[2]=work?(id==="reap"?108+17*v:85+40*v):id==="carry"?90:62+s*4
 }
}
function art(g,u,act,f,{path,line,oval,local,grad}){
 const L=u.tier,farm=u.role==="worker",cloth=u.uniform||u.cloth,iron=u.armor,ink="#302125",dark="#202930";
 const ochre="#da962e",sun="#ffe19a",leather="#884027",bone="#f8e6b7",edge="#9dada9";
 const band=(d,col,w=5)=>{line(d,ink,w+3);line(d,col,w)};
 const boss=(x,y,r=4)=>{oval(x,y,r,r,ochre,ink,1.4);oval(x-.7,y-.9,r*.48,r*.43,sun,null)};
 function head(){
  const h=u.helm,soft=h==="wrap"||h==="band";
  // 两段反折的系带在换色、缩小后仍留出负形。
  local(-34,-14,Math.sin(f*6.28)*(running(act)?12:3),()=>{
   path("M5-8Q-22-8-39-19L-34-7L-44-4Q-23 5 4 0Z",cloth);
   path("M4-3Q-8 9-34 10L-26 15L-31 22Q-5 18 5 3Z",ochre);
   line("M-29-9Q-17-3-4-4",sun,1.7)
  });
  if(soft){
   local(-16,-42,farm?-9:4,()=>{
    path("M-12 7Q-21 1-17-13Q-6-20 9-15Q16-10 13 6Z",ink);
    line("M-11-10Q1-14 7-10M-8-6L5-7","#755247",2);
    band("M-13 0L12-2",ochre,5)
   });
   path("M-39-9Q-38-37-14-40Q20-46 37-17Q13-17-3-27Q-13-13-39-9",dark);
   line("M-31-20Q-24-33-14-34M-21-21L-10-33M-3-35Q16-34 26-24","#796052",2);
   if(support(u.role)){
    path("M-42-11L-35-34L-7-39L31-27L39-14Q3-24-42-7Z",cloth);
    line("M-34-27L-14-32L20-25",sun,2);
    if(L>1)band("M-34-23L-50-34",leather,4);
    if(L===3)path("M-46-18L-41-34L-24-27L-31-13Z",ochre)
   }
  }else{
   path("M-37-8L-45 15L-31 27L-15 18L-17-13Z",iron);
   line("M-38 3L-19 5M-39 13L-18 15",edge,2);boss(-28,-1);
   path("M-42-9Q-41-44-7-48Q30-48 40-13L18-10Z",grad("#60716b",iron));
   line("M-32-19Q-24-42-5-42M-11-22Q-7-38 3-42M17-23L13-38",dark,3);
   line("M-30-22Q-23-39-8-41M-8-24L-1-39",edge,2);
   if(h==="fin"){
    path("M-38-25Q-33-49-13-53L5-53Q22-49 32-23L15-19Q4-41-12-40Z",iron,ink,2.4);
    path("M-30-36Q-15-60 8-49L22-33L16-28Q3-48-30-36Z",edge);
    line("M-22-42Q-10-50 1-48",bone,2.5);
    band("M-41-13L-50 17L-29 26L-17 20",iron,6);
    line("M-43 13L-29 20L-20 16",ochre,2);
    boss(-10,-44,3)
   }
  }
  path("M-44-21Q-19-15-4-21Q24-26 42-15L38-10Q16-17-4-12L-32-7Z",soft?(farm?bone:ochre):ochre);
  line("M-37-18L-21-16L-1-19Q21-23 36-15",sun,2);
  if(!farm){path("M7-18L16-29L24-18L16-11Z",dark);boss(16,-19,3)}
 }
 function robe(){
  path("M-14-67H14L20-49L-16-46Z",cloth);
  path("M-25-49L-6-55L22-49L24-9L35 22L7 27L0 15L-10 28L-43 19L-24-9Z",cloth);
  line("M-36 15L-13 22L-4 8M12 22L28 18",sun,2.4);
  path("M-20-49L-7-53L21-27L16-21Z",bone);
  if(u.role==="guard"){
   path("M-27-14L26-14L29 4L-2 11L-34 2Z",iron);
   for(let i=-2;i<=2;i++)line("M"+(i*11)+"-9v12",edge,2);
   path("M-32-15L-56 12L-37 9L-38 18L-23 2Z",cloth)
  }
  if(u.role==="smith")path("M-13-46H14L23 19L-3 25L-25 16Z",leather);
  if(u.coat==="hide")for(let j=0;j<3;j++)local(0,-40+10*j,0,()=>{
   path("M-22-4L3 1L23-6L21 5L3 11L-22 6Z",iron);
   line("M-19 3L3 8L18 3",j===2?ochre:edge,1.6);
   if(L===3)for(const x of [-8,6,15])line("M"+x+"-1v6",ink,1.5)
  });
  band("M-22-8L4-5L23-9",leather,7);boss(10,-6,5);
  if(L>1)path("M-19-6L-9-6L-15 14L-24 9Z",cloth);
  path("M-30-56L-2-50L21-56L27-45L1-36L-31-43Z",cloth);
  line("M-25-45L1-39L19-46",sun,2)
 }
 function shoulder(){
  path("M-14 12Q-18-14 2-13Q17-13 15 14L0 19Z",cloth);
  if(u.coat==="hide"){
   if(L===3)path("M-17-3L-27 13L-7 17L14 11L10-6Z",iron);
   path("M-21 6Q-14-16 3-14Q14-14 17 5L1 10Z",iron);
   line("M-18 4L1 7L13 3",ochre,3);boss(0,-4,3)
  }else line("M-13 10L0 14L13 10",bone,3)
 }
 function bracer(){
  path("M-10-2L10 1L8 19L-8 20Z",farm||L===1?cloth:iron);
  line("M-8 15L8 14",ochre,3);
  if(L===3)line("M-6 1L4 11M1 1L7 7",sun,1.6)
 }
 let raisedBoot;
 function leg(far){
  if(far&&act==="tread"&&!raisedBoot){raisedBoot=g.getTransform();return}
  path("M-9-5L10-2L8 26L-8 27Z",far?dark:L===1?leather:iron);
  line("M-8 4L9 1M-7 17L8 14",L>1?ochre:edge,2.6);
  if(L===3)line("M-7 5L6 14M7 3L-6 15",bone,1.7);
  path("M-8 23L7 21L13 28L23 26Q25 35 18 36H-9Z",dark);line("M-6 33H18",ochre,2)
 }
 function shield(){
  g.scale(.73+.12*L,.73+.13*L);
  path("M-31-44L-11-49L14-49L32-40L29 31L13 49L0 41L-13 49L-30 31Z",ochre,ink,3);
  path("M-26-40L-9-44L13-44L27-37L24 30L13 42L0 34L-13 42L-25 29Z",iron);
  path("M-23-35Q-17-13 1-15Q20-13 24-35L22-14L8-6L1 17L-6-6L-21-13Z",ochre);
  line("M-22-34Q-14-16 0-19Q16-17 23-34",sun,2);
  if(L>=2)band("M0-41V34",edge,5);
  if(L===3)for(const sign of [-1,1]){g.save();g.scale(sign,1);
   path("M7 30L19 7L26 4L24 28L14 40Z",leather);boss(17,24,3);boss(18,-40,3);g.restore()}
  boss(0,-5,8)
 }
 function backKit(){
  if(act==="forge"&&u.weapon==="hammer")local(61,72,0,()=>{
   path("M-17-30H17L21 0H-22Z",leather);band("M-17-8H18",dark,5);
   path("M-26-41H26L20-27H-21Z",iron);line("M-21-38H22",edge,2);
   band("M-21-43H14","#ed7223",5);
   if(Math.cos(4*Math.PI*f)<-.81){
    for(let i=-2;i<=2;i++)local(0,-44,i*33,()=>line("M0-11V-21",ochre,3))
   }
  });
  if(u.role==="scout")local(-31,-13,-35,()=>{
   band("M0 12V-63",leather,10);
   path("M-4-61L-37-58L-25-49L-36-37L-4-40Z",cloth);
   if(L>1)band("M-7-29H7M-7-21H7",ochre,3)
  });
  if(u.role==="swordsman"||u.role==="guard")local(-32,-8,-49,()=>{
   band("M0 7V-68",dark,11);band("M0-54V-64",ochre,10);
   if(L>1)band("M-6-38H6M-6-29H6",edge,3)
  });
  if(["smith","medic"].includes(u.role))local(-42,-5,-18,()=>{
   const herb=u.role==="medic",w=15+3*L;
   for(let j=0;j<L+1;j++)local(-w+8+j*9,-35,-20+12*j,()=>{
    if(herb)path("M0 4Q-16-12-5-28Q9-15 0 4Z","#789343");
    else{band("M0 0V-32",leather,4);band("M-6-27H7",edge,7)}
   });
   path("M-"+w+"-44h"+2*w+"l-4 48h-"+(2*w-8)+"Z",herb?"#ba844b":dark);
   band("M-"+w+"-42h"+2*w,ochre,5);
   for(let i=0;i<L;i++)line("M-"+(w-3)+" "+(-33+12*i)+"h"+(w*2-6),bone,2);
   if(herb)band("M-7-42L-6 0",leather,5)
  });
  if(bowgun(u.weapon)||u.weapon==="bow")local(-33,-8,u.weapon==="siegeBow"?-65:u.weapon==="bow"?-28:-43,()=>{
   const w=9+2*L;
   for(let i=0;i<L+2;i++)local(-w+4+i*5,0,0,()=>{
    band("M0-30V-69",bone,2);path("M0-64L-3-74L3-72Z",sun,ink,1)
   });
   path("M-"+w+"-53h"+2*w+"l-4 53h-"+(2*w-8)+"Z",leather);
   band("M-"+w+"-49h"+2*w,ochre,4);line("M-7-42V-9",sun,2);
   if(L===3)band("M-12-13H12",ochre,5)
  });
  if(farm&&L>1)band("M-51-41L-13-45M-55-15L-17-7",leather,6);
  if(farm)local(-32,-6,-13,()=>{
   if(L===1){oval(-5,-8,13,16,leather);band("M-15-18L4-18",ochre,4);return}
   if(L===3||act==="carry")for(let i=0;i<4;i++)local(-27+9*i,-37,-18+i*10,()=>{
    path("M-5 0L-5-29L3-34L5 0Z",i%2?leather:"#b77c3f");line("M-2-6L-2-23",sun,1.6)
   });
   path("M-41-46L11-46L5 3L-32 3Z","#ce8e3b");
   for(let j=0;j<5;j++)line("M"+(-37+j)+" "+(-39+j*8)+"h"+(45-j*2),"#7a432d",2);
   band("M-40-46H10",bone,4);band("M-32-45L-25 0M-1-45L-6 0",leather,3)
  })
 }
 function crossbow(){
  const heavy=u.weapon==="siegeBow",light=!heavy&&u.role!=="xizi";
  const {nock,arrow,tip}=stringState(u,act,f),span=heavy?85+5*L:light?38+5*L:60+7*L,end=heavy?114:tip+(light?21:34);
  // 弩身纵轴 -Y，弦扣处与引弦手重合，双梢沿横轴展开。
  const butt=act==="tread"?6:32;
  band("M-6 "+butt+"V-"+end,leather,13);line("M-10 "+(butt-3)+"V-"+end,sun,2.6);
  if(act!=="tread")path("M-14 31L-9 17L3 14L6 25L-1 38L-14 38Z",iron);
  if(L>1||heavy){
   path("M-19-23H0L6-15L4-4L-15-3Z",ochre);boss(-6,-14,5);
   band("M-3-12Q13-10 11 2",ochre,3)
  }
  line("M"+(-7-span)+"-"+tip+"L-14-"+nock+"L"+(span-7)+"-"+tip,ink,3);
  local(-7,-end,0,()=>{
   g.scale(span/74,(end-tip)/34);
   for(const sign of [-1,1]){
    g.save();g.scale(sign,1);
    const limb=light?"M0 0Q47 0 74 34Q33 9 0 10Z":"M0 0Q35-12 54 15Q65 33 74 34L61 35Q34 5 0 11Z";
    path(limb,iron,ink,2.6);
    line("M3 3Q37-5 56 22",ochre,4);line("M4 1Q34-7 50 14",sun,1.5);
    band("M59 23L65 30L74 34",bone,5);
    if(L>1)band("M36-1L31 10",ochre,5);
    if(L===3){path("M8-5L22-7L19 10L10 12Z",leather);boss(15,1,3)}
    g.restore()
   }
   path("M-9-7H10V16H-9Z",ochre);line("M-4-4V12M4-4V12",leather,2)
  });
  if(heavy){
   band("M-18-92H6M-18-83H6",edge,5);
   band("M-20-110H6",ochre,7);
   if(raisedBoot){
    // 复用实际小腿关节，在弓根前层绘制踩弩的脚。
    g.save();g.setTransform(raisedBoot);leg(true);g.restore()
   }
  }
  if(arrow&&act!=="tread"){
   band("M-14-13V-"+(end+17),bone,3);
   local(-14,-end-13,0,()=>{path("M-7 4L0-19L7 4L0 0Z",edge);line("M0-14V-2",bone,2)});
   path("M-14-13L-21-18V-30L-14-25Z",bone)
  }
 }
 function weapon(){
  if(bowgun(u.weapon)){crossbow();return true}
  if(u.weapon==="herb"){
   if(act==="dress"){band("M0 4V-26",bone,12);line("M-5-15H6",leather,3)}
   else for(let i=-1;i<=1;i++)local(0,-5,30*i,()=>path("M0 0Q-13-21 0-37Q12-19 0 0","#749640"));
   return true
  }
  if(u.weapon==="mallet"||u.weapon==="hammer"){
   const smith=u.weapon==="hammer";
   band("M0 11V-43",leather,6);
   if(smith){
    local(0,-43,0,()=>{
     g.scale(.82+.14*L,1);
     path("M-23-9H14L22-6V7L14 10H-23Z",iron);line("M-20-6H14",edge,3);
     band("M-2-9V9",ochre,4)
    })
   }else oval(0,-42,7,8,ochre);
   return true
  }
  if(u.weapon==="sword"||u.weapon==="knife"){
   if(u.weapon==="knife")g.scale(.82,.65);
   band("M0 17V-17",leather,7);boss(0,19,5);
   local(0,-14,0,()=>{g.scale(1,.72+L*.13);
    path("M-7-2L-8-60L0-93L8-60L7-2Z",bone);
    path("M0-88L6-58L5-4H0Z","#8c9991",null);line("M0-81V-6",ink,1.5);
    if(L===3)line("M-5-17L0-23L5-17L0-11Z",leather,2)
   });
   path("M-15-20L0-14L15-20L13-11L0-8L-13-11Z",ochre);return true
  }
  if(pole(u.weapon)){
   const ge=u.weapon==="ge",ji=u.weapon==="halberd";
   band("M0 65V-118",leather,8);line("M-2 61V-112",ochre,2);
   if(!ge)local(0,-114,0,()=>{
    g.scale(.77+.16*L,.7+.16*L);
    path("M0 2L-11-17L0-53L11-17Z",bone);path("M0-46L8-17L0-4Z",edge,null)
   });
   if(ge||ji)local(0,ge?-108:-94,0,()=>{
    g.scale(.76+.15*L,.75+.16*L);
    path("M-16-7L26-7L52 1L21 8L8 7L6 28H-3L-4 5L-17 4Z",edge);
    line("M4-3L42 0L7 2",bone,3);boss(1,0);
    if(L===3)band("M-12-5V4",ochre,5)
   });
   band("M-5-113H5M-5-74H5M-4 59H4",ochre,5);
   if(L>1)path("M-3-72L-12-42L-5-46L4-37L4-72Z",cloth);
   return true
  }
  if(u.weapon==="spear"){
   band("M0 84V-113",leather,7);line("M-2 79V-109",ochre,2);
   band("M0 78V86M0-89V-105",ochre,8);
   local(0,-105,0,()=>{g.scale(.7+.16*L,.64+.18*L);
    path("M0 1L-10-14Q-8-33 0-52Q8-33 10-14Z",bone);
    path("M0-46L8-15L0-6Z",edge,null);line("M0-41V-7",ink,1.6);
    if(L>1)path("M-2 6L6 30L12 24L19 29L5 7Z",cloth);
    if(L===3)band("M-4 13H5M-4 21H5",ochre,4)
   });return true
  }
  if(u.weapon!=="hoe")return false;
  if(act==="carry"){
   path("M-15 12L-15-55H9L10 12Z",leather);
   band("M-13-47H8M-13-8H8",ochre,5);return true
  }
  band("M0 26V-81",leather,7);line("M-2 21V-78",sun,1.6);
  local(0,-76,0,()=>{
   g.scale(.82+.12*L,1);
   if(act==="reap")path("M-3-6Q43-8 32 25Q27 6-4 6Z",edge);
   else if(act==="mine")path("M-32 7Q-4-27 34 6L3-1L-4-1Z",edge);
   else if(["build","repair"].includes(act))path("M-19-12H18L21 9H-21Z",iron);
   else path("M-7-9L34-6L32 13L-6 3Z",edge);
   band("M0-8V8",ochre,6)
  });return true
 }
 function bow(){
  g.scale(u.horse?.82:1,.8+.1*L);
  const arc="M-18-72Q-2-71 5-49Q17-22 0 0Q17 22 5 49Q-2 71-18 72";
  band(arc,leather,7);line(arc,ochre,2);
  if(L>1)band("M-18-72L-10-69M-18 72L-10 69",bone,5);
  if(L===3)band("M5-46L8-38M5 46L8 38",iron,7)
 }
 function string(x,y,loose){
  const h=72,tip=-18;
  line("M"+tip+"-"+h+"L"+(loose?tip+" 0":x+" "+y)+"L"+tip+" "+h,ink,2);
  if(!loose){
   band("M"+x+" "+y+"L43 0",bone,2);
   path("M40-5L57 0L40 5Z",edge)
  }
 }
 function kit(){
  if(u.weapon==="mallet")local(43,-6,0,()=>{
   g.scale(.77+.12*L,.79+.1*L);
   path("M-27-20Q-35 8-25 22Q0 37 25 22Q35 8 27-20Z",leather);
   oval(0,-19,27,11,bone);line("M-27 14Q0 31 27 14",ochre,4);
   for(let i=-2;i<=2;i++)boss(i*11,-4-i*i,2.4);
   if(L===3)path("M-11 6L0 0L11 6L0 16Z",ochre)
  })
 }
 function fingers(){
  path("M-9 2Q-10-9-6-9L5-9Q11-7 8 2L3 6L-4 5Z",u.skin,ink,1.6);
  line("M-4-6V-1M1-7V-2","#a35635",1.5)
 }
 function horse(){
  const hide=u.horseColor,run=running(act),beat=f*2*Math.PI,s=Math.sin(beat);
  local(0,-96,0,()=>{
   if(act==="death")g.globalAlpha=Math.max(0,1-f/.72);
   local(-67,-10,run?12+8*s:3*s,()=>{
    path("M6 5Q-19 8-34 33L-52 47L-44 46L-64 58Q-28 61-18 40L-19 50Q-6 32-6 19L11 12Z",dark);
    line("M-4 8Q-18 37-41 48","#735344",3)
   });
   function limb(x,phase,tilt,bend,far){
    const a=beat+phase;
    local(x,14,run?tilt+32*Math.sin(a):tilt,()=>{
     path("M-15-12Q-15 15-6 39L7 40Q15 5 13-15Z",far?"#683b31":hide);
     local(0,36,bend+(run?41*Math.max(0,Math.cos(a)):0),()=>{
      path("M-7-5L7-4L5 30L10 37L-6 38L-4 24Z",far?"#653c30":hide);
      path("M-5 24L5 21L7 35L-6 35Z",bone);
      path("M-6 32L7 31L13 43H-8Z",dark);line("M-4 39L8 38",edge,1.6)
     })
    })
   }
   limb(-39,0,-23,16,true);limb(48,Math.PI,17,-19,true);
   path("M-72 9Q-89-41-22-29Q44-17 63-60L96-49Q82-17 78 7Q73 34 45 37L-19 33Q-59 42-72 9Z",grad(hide,"#753b30",-71,76));
   path("M24-23Q30-65 77-73L95-63L81-32L64 0Z",hide,null);
   path("M18-25L26-45L20-44L37-62L33-65Q50-77 81-74L66-57L56-61L47-47L40-49L33-31Z",dark);
   line("M32-43L47-61L62-67","#82604e",3);
   local(86,-54,run?8*s:3+3*s,()=>{
    path("M-18-10L-21-30L-6-21L4-32L6-16Q19-14 43 22L39 35L24 39L5 22L-12 21L-19 9",hide);
    path("M17 32L35 14Q52 23 40 35L26 39Z","#deb17c");
    oval(35,25,3,2,ink);line("M29 33L39 31",ink,2);
    oval(9,0,5,5,ink);oval(11,-1,2,2,bone,null);
    band("M-12-13L16 26L34 14",leather,5);boss(16,26,4);
    if(L>1){
     band("M-16-10L14-11",ochre,5);boss(-8,-10,5);
     path("M-9-6L-21 12L-13 9L-8 16L-3-5Z",cloth)
    }
    if(L===3)path("M-8-17L14-14L23 3L16 0L8-7L-10-4Z",iron)
   });
   line("M102-28Q62 4 28-38",ink,3);
   limb(-54,Math.PI,28,-22,false);limb(40,0,-29,34,false);
   band("M42-36Q73-6 74 11L54 26",leather,9);boss(70,5,7);
   if(L>1)for(let i=0;i<3;i++)local(63-6*i,15+i*4,5,()=>path("M-4 0L0 18L5 0Z",ochre));
   path("M-52-29L28-33L39 12L16 21L-9 14L-38 31L-63 16Z",cloth);
   line("M-55 12L-38 23L-10 7L17 14L33 8",sun,3);
   if(L===3){path("M-53-23L-36-20L-32 5L-47 11L-56 4Z",iron);boss(-44,-9,5)}
   band("M-39-33Q-8-23 25-38",leather,11)
  })
 }
 return {head,bow,string,kit,robe,leg,shoulder,bracer,backKit,horse,shield,weapon,
  fingers:pole(u.weapon)||bowgun(u.weapon)||["hoe","spear"].includes(u.weapon)?fingers:null}
}
})();
