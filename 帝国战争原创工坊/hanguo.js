// 战国韩 · 弩弰形眉带、折尾巾和折角披膊。首轮可在头饰栏切换 A / B。
(()=>{
const roles={infantry:"新郑盾卒",cavalry:"宜阳轻骑",xizi:"溪子弩手",worker:"阳翟田夫"};
types.xizi=roles.xizi;
formations.xizi=[roles.xizi,"cross","远射",{load:["引弦装矢",1.5,false],sight:["望准",1.2,true]}];
const hat=u=>u.role==="worker"?"wrap":["band","shell","fin"][u.tier-1];
function stringState(u,id,f){
 const loading=id==="load",shot=id==="attack"&&f>=.53;
 const clamp=x=>Math.min(1,Math.max(0,x)),tip=58+4*u.tier;
 const hold=loading?clamp(Math.min(f/.26,(.86-f)/.2)):0;
 const draw=loading?clamp((f-.26)/.4):shot?0:1;
 return {hold,tip,nock:tip+(13-tip)*draw,arrow:!shot&&(!loading||f>=.85)}
}
function gripFor(u,id,f){
 if(u.weapon==="cross"){
  const {hold,nock}=stringState(u,id,f);
  return [41+(nock-41)*hold,-2-12*hold]
 }
 if(u.weapon==="spear")return [50-17*(id==="attack"?Math.sin(Math.PI*f):0),0];
 if(u.weapon==="hoe")return [id==="carry"?31:31-4*Math.sin(2*Math.PI*f),0]
}
registerNation("HANGUO",{name:"韩军",roles,defaultRole:"infantry",helm:"band",helmFor:hat,coat:"hide",
 helms:{wrap:"折巾",band:"束髻额带",shell:"革胄",fin:"A 刃脊胄",wing:"B 广檐胄"},
 coats:{linen:"短褐",hide:"编革甲"},weapons:{sword:"铜剑",spear:"长矛",cross:"溪子弩",hoe:"铁锄",none:"空手"},
 twoHanded:["spear","hoe"],catalogX:u=>u.horse?57:u.weapon==="cross"?51:63,
 catalogScale:u=>u.horse?.385:u.weapon==="cross"?.46:.49,
 scale:u=>u.horse?.87:.95,previewOffset:(u,id)=>id==="death"?[0,-45]:[0,0],art,pose,gripFor});
for(const [role,label] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==="worker",horse=role==="cavalry";
 roster.push({id:"HANGUO_"+role+"_L"+tier,side:"HANGUO",role,tier,name:"韩 · "+label+" L"+tier,horse,
  weapon:formations[role][1],helm:hat({role,tier}),coat:farm||tier===1?"linen":"hide",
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
 if(u.weapon==="sword"){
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
 if(u.weapon==="cross"){
  const load=id==="load"?arc:0,sight=id==="sight"?1:attack;
  p.chest[2]=3+3*load-7*hurt;p.head[2]+=10*load+3*sight;
  p.root[1]-=load;p.arm[2]=-26-6*sight+2*s+29*load+22*stringState(u,id,f).hold;p.elbow[2]=-62-16*sight-47*load;
  p.gear[2]=(run?78:82)+8*sight+12*load+2*s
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
  const h=u.helm,soft=h==="wrap"||h==="band",wing=h==="wing";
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
   if(farm){
    path("M-42-11L-35-34L-7-39L31-27L39-14Q3-24-42-7Z",cloth);
    line("M-34-27L-14-32L20-25",sun,2);
    if(L>1)band("M-34-23L-50-34",leather,4);
    if(L===3)path("M-46-18L-41-34L-24-27L-31-13Z",ochre)
   }
  }else{
   path("M-37-8L-45 15L-31 27L-15 18L-17-13Z",iron);
   if(wing){
    for(let i=2;i>=0;i--)local(-30,-5+i*11,0,()=>{
     path("M-15-6L10-3L15 11L-28 7Z",iron);line("M-22 5L10 8",ochre,2);boss(-8,2,2)
    })
   }else{
    line("M-38 3L-19 5M-39 13L-18 15",edge,2);boss(-28,-1)
   }
   path(wing?"M-46-10Q-45-44-18-47L13-47Q34-42 41-16L37-10Z":"M-42-9Q-41-44-7-48Q30-48 40-13L18-10Z",grad("#60716b",iron));
   line("M-32-19Q-24-42-5-42M-11-22Q-7-38 3-42M17-23L13-38",dark,3);
   line("M-30-22Q-23-39-8-41M-8-24L-1-39",edge,2);
   if(h==="fin"){
    path("M-34-32L-49-42L-25-46L-37-68Q9-65 22-44L32-21L14-19Q4-43-34-32Z",dark,ink,3);
    path("M-34-65Q9-61 21-39L27-23L19-23Q10-48-24-47Z",ochre);
    line("M-29-62Q5-57 14-43",sun,3);
    path("M-12-45L-4-53L7-43L-1-35Z",iron);boss(-3,-44,3)
   }
   if(wing){
    band("M-23-44L13-44",ochre,5);
    path("M-65-26Q-26-19 5-25L41-22L54-14L24-10L-24-9L-53-11Z",iron);
    line("M-59-22L-48-16L-12-18M25-19L45-16",sun,2.5)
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
 function leg(far){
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
  if(u.weapon==="cross")local(-33,-8,-43,()=>{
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
  const {nock,arrow,tip}=stringState(u,act,f),span=60+7*L,end=tip+34;
  // 弩身纵轴 -Y，弦扣处与引弦手重合，双梢沿横轴展开。
  band("M-6 32V-"+end,leather,13);line("M-10 29V-"+end,sun,2.6);
  path("M-14 31L-9 17L3 14L6 25L-1 38L-14 38Z",iron);
  if(L>1){
   path("M-19-23H0L6-15L4-4L-15-3Z",ochre);boss(-6,-14,5);
   band("M-3-12Q13-10 11 2",ochre,3)
  }
  line("M"+(-7-span)+"-"+tip+"L-14-"+nock+"L"+(span-7)+"-"+tip,ink,3);
  local(-7,-end,0,()=>{
   g.scale(span/74,1);
   for(const sign of [-1,1]){
    g.save();g.scale(sign,1);
    const limb="M0 0Q35-12 54 15Q65 33 74 34L61 35Q34 5 0 11Z";
    path(limb,iron,ink,2.6);
    line("M3 3Q37-5 56 22",ochre,4);line("M4 1Q34-7 50 14",sun,1.5);
    band("M59 23L65 30L74 34",bone,5);
    if(L>1)band("M36-1L31 10",ochre,5);
    if(L===3){path("M8-5L22-7L19 10L10 12Z",leather);boss(15,1,3)}
    g.restore()
   }
   path("M-9-7H10V16H-9Z",ochre);line("M-4-4V12M4-4V12",leather,2)
  });
  if(arrow){
   band("M-14-13V-"+(end+17),bone,3);
   local(-14,-end-13,0,()=>{path("M-7 4L0-19L7 4L0 0Z",edge);line("M0-14V-2",bone,2)});
   path("M-14-13L-21-18V-30L-14-25Z",bone)
  }
 }
 function weapon(){
  if(u.weapon==="cross"){crossbow();return true}
  if(u.weapon==="sword"){
   band("M0 17V-17",leather,7);boss(0,19,5);
   local(0,-14,0,()=>{g.scale(1,.72+L*.13);
    path("M-7-2L-8-60L0-93L8-60L7-2Z",bone);
    path("M0-88L6-58L5-4H0Z","#8c9991",null);line("M0-81V-6",ink,1.5);
    if(L===3)line("M-5-17L0-23L5-17L0-11Z",leather,2)
   });
   path("M-15-20L0-14L15-20L13-11L0-8L-13-11Z",ochre);return true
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
 return {head,robe,leg,shoulder,bracer,backKit,horse,shield,weapon,
  fingers:["hoe","spear","cross"].includes(u.weapon)?fingers:null}
}
})();
