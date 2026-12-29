// 初唐至盛唐 · 试画。先用翻耳兜鍪；三级可在头饰栏改选宝焰兜鍪。
(()=>{
const roles={infantry:"长安盾兵",xuanjia:"玄甲骑",modao:"陌刀手",worker:"关中田夫"};
types.xuanjia=roles.xuanjia;
types.modao=roles.modao;
formations.xuanjia=[roles.xuanjia,"lance","挺槊",{charge:["冲阵",.66,true]}];
formations.modao=[roles.modao,"modao","劈斩",{cleave:["截马",1.12,false]}];
const helmFor=u=>u.role==="worker"?"futou":["ear","lotus","wing"][u.tier-1];
function gripFor(u,id,f){
 if(u.weapon==="hoe")return [id==="carry"?36:31,0];
 if(u.weapon==="modao")return [39,0];
 if(u.weapon==="lance")return [41,0]
}
registerNation("TANG",{name:"唐军",roles,defaultRole:"infantry",helmFor,helm:"ear",coat:"mirror",
 helms:{futou:"软脚幞头",ear:"折耳胄",lotus:"莲瓣胄",wing:"翻耳兜鍪 A",flame:"宝焰兜鍪 B"},
 coats:{robe:"圆领袍",mirror:"明光甲"},weapons:{sword:"横刀",lance:"马槊",modao:"陌刀",hoe:"长锄",none:"空手"},
 twoHanded:["lance","modao","hoe"],catalogScale:u=>u.horse?.36:u.weapon==="modao"?.405:.46,
 catalogX:u=>u.horse?59:u.weapon==="modao"?49:63,scale:u=>u.horse?.85:.92,
 previewOffset:(u,id)=>id==="death"?[0,-42]:[0,0],art,pose,gripFor});
for(const [role,label] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==="worker",horse=role==="xuanjia";
 roster.push({id:"TANG_"+role+"_L"+tier,side:"TANG",name:"唐 · "+label+" L"+tier,role,tier,horse,
  weapon:formations[role][1],helm:helmFor({role,tier}),shield:role==="infantry"?"round":"none",
  coat:farm?"robe":"mirror",cape:!farm,beard:false,bones:{},frames:{},
  skin:farm?"#eeb173":"#ffca91",cloth:farm?"#c86332":"#ea5023",armor:farm?"#83502d":["#384659","#24344b","#19253b"][tier-1],
  horseColor:["#b4532e","#82382b","#502832"][tier-1]})
}
function pose(p,u,id,f){
 const s=Math.sin(f*2*Math.PI),run=running(id),hurt=id==="hit"?Math.sin(f*Math.PI):0;
 const peak=(t,w)=>Math.exp(-(((f-t)/w)**2)),strike=id==="attack"?peak(.53,.16):0;
 if(u.horse){
  p.root[0]-=12;p.root[1]+=2;
  p.leg[2]=-47;p.knee[2]=73;p.far[2]=-23;p.shin[2]=58;
  p.head[2]-=8;p.chest[2]=10+(run?7:0)+3*s-15*hurt+10*strike
 }else if(!run){
  p.leg[2]=u.weapon==="modao"?37:23;p.knee[2]=-24;p.far[2]=-28;p.shin[2]=22;
  p.root[1]+=u.weapon==="modao"?8:6
 }
 if(u.weapon==="sword"){
  const raised=id==="guard"?1:0,bash=id==="bash"?peak(.49,.15):0;
  p.back[2]=-49-39*raised-33*bash;p.wrist[2]=-28-16*raised+18*bash;
  p.chest[2]+=4+11*bash;p.head[2]-=5;
  p.arm[2]=38+3*s-96*strike;p.elbow[2]=-35-7*strike;
  p.gear[2]=-51+4*s+160*strike-10*raised
  if(id==="death")p.gear[2]=67
 }
 if(u.weapon==="lance"){
  const thrust=id==="charge"?.84+.12*s:strike;
  p.arm[2]=-1-35*thrust;p.elbow[2]=-82-15*thrust;p.gear[2]=53+3*s+35*thrust
 }
 if(u.weapon==="modao"){
  const power=id==="cleave",cut=power?peak(.61,.18):strike,wind=power?peak(.29,.19):id==="attack"?peak(.23,.16):0;
  p.chest[2]=4+3*s-10*wind+17*cut-12*hurt;
  p.arm[2]=-16-12*cut-34*wind;p.elbow[2]=-62+11*wind-10*cut;
  p.gear[2]=(run?43:48)+3*s-21*wind+(power?71:56)*cut;
  if(power){p.root[0]+=16*cut;p.root[1]+=8*cut;p.far[2]-=13*cut}
 }
 if(u.weapon==="hoe"){
  const work=["attack","build","mine","reap","repair"].includes(id),v=id==="repair"?Math.sin(4*Math.PI*f):s;
  p.chest[2]=work?18+12*v:11+3*s-9*hurt;p.head[2]-=7;
  p.arm[2]=work?-20-13*v:-15;p.elbow[2]=work?-66+3*v:-68;
  p.gear[2]=work?(id==="reap"?106+18*v:81+41*v):id==="carry"?87:49+4*s
 }
}

function art(g,u,act,f,{path,line,oval,local,grad}){
 const L=u.tier,cloth=u.uniform||u.cloth,iron=u.armor,armored=u.coat==="mirror",run=running(act);
 const ink="#271e29",night="#1b2030",jade="#36928d",copper="#9f4c24",gold="#efa638",glint="#ffe79a",white="#fff6d1",edge="#95b3bd";
 const beat=f*2*Math.PI,s=Math.sin(beat);
 const band=(d,col,w=5)=>{line(d,ink,w+3);line(d,col,w)};
 const stud=(x,y,r=3)=>{oval(x,y,r,r,gold,ink,1.4);oval(x-.5,y-.9,.53*r,.44*r,glint,null)};
 function mirror(x,y,r){
  oval(x,y,r,r+1,copper,ink,1.8);oval(x,y-1,r-.7,r,gold,null);
  oval(x,y-1,r-2,r-2,grad(white,"#e38a20",x-r+2,x+r),copper,1.2);
  oval(x-.29*r,y-.49*r,.36*r,.18*r,"#fffdec",null)
 }
 function head(){
  const h=u.helm;
  if(h==="futou"){
   local(-35,-20,run?9*s:3*s,()=>{
    path("M4 1Q-12 9-15 35L-24 40Q-25 15-10-3Z",night);
    path("M2 1Q-9 13-5 49L-15 41Q-20 14-5-5Z","#393344");
    line("M-5 3Q-14 17-11 31","#65556a",2)
   });
   path("M-39-10Q-49-46-32-56Q-15-62-4-51Q14-59 22-45L37-18Q-6-10-39-10Z",grad("#51465a",night));
   line("M-37-34Q-35-54-22-52M-6-48L-3-32M3-47Q13-48 18-38","#776374",2.6);
   path("M-43-24Q-19-19 22-33L40-16Q13-19-30-7L-41-11Z",night);
   line("M-34-13Q-17-22 26-22","#655874",2.5);
   if(L>1){path("M-37-14Q-54-8-52-25L-42-32L-32-22Z",night);stud(-40,-20)}
   return
  }
  const flame=h==="flame",high=h==="wing";
  // 颈甲压在鬓后。翻耳用两面相背的阔叶，顶饰案改垂颊，大幅收窄横向。
  path("M-40-17L-47 24L-33 35L-12 23L-19-17Z",iron);
  line("M-41-3L-42 20L-32 26L-19 20M-33-3L-34 16",gold,2.6);
  if(!flame)local(28,-16,12,()=>{g.scale(-.75,1);ear()});
  path("M-42-11Q-41-43-17-48L-6-55L8-50Q30-46 39-15Z",grad("#5c7781",iron));
  path("M-36-19Q-33-43-9-48Q-21-36-16-19ZM-10-24Q-15-43-6-50Q4-44 7-26Z",iron,night);
  line("M-30-26Q-25-39-15-42M-10-26Q-12-39-6-45M0-44Q13-37 16-26",edge,2.4);
  if(flame){
   path("M-23-44Q-34-60-20-74Q-21-63-15-62Q-19-76-4-91Q-5-76 4-70L9-79Q23-62 12-45L-4-36Z",gold,ink,2.8);
   path("M-14-46Q-22-54-15-61L-10-56L-6-74Q6-64 7-51L-4-42Z",copper);
   path("M-11-48L-5-63L1-49Z",glint,null);
   line("M-23-66Q-24-56-17-51M-7-83L-8-76M12-69Q15-60 10-55",glint,2.4);
   band("M-25-46Q-4-39 15-46",gold,6);
   path("M-14-46L-5-58L4-46L-5-39Z",jade);stud(-5,-48,2.7)
  }else{
   path("M-18-47L-22-56L-11-54L-6-63L0-54L9-57L6-47Z",gold);
   stud(-6,-51,4)
  }
  path("M-42-20Q-14-24 3-21L17-35L29-22L40-20L43-11Q26-15 17-6Q7-16-37-8Z",gold,ink,2.3);
  line("M-33-16L2-18L16-28L32-17",glint,2);
  path("M10-18L17-28L24-18L17-11Z",jade);
  if(!flame)local(-23,-11,-5,ear);
  else{
   path("M-42-21L-13-15Q-19 12-7 23L-19 39L-35 28Z",gold);
   path("M-38-14L-19-11Q-23 10-14 23L-20 30L-30 23Z",iron);
   line("M-29 2L-24 19L-19 21",edge,2);mirror(-29,-9,9)
  }
  function ear(){
   g.scale(high?1:h==="lotus"?.8:.66,high?1:h==="lotus"?.82:.65);
   path("M-1 12Q-25 9-36-11Q-45-30-38-55Q-27-38-13-36Q4-31 5-15Z",gold,ink,2.8);
   path("M-3 5Q-34-4-35-43Q-30-33-17-31Q2-27-3 5Z",iron);
   line("M-30-31Q-27-18-14-11M-19-26L-10-16",edge,2.6);
   if(high)line("M-38-44Q-40-16-23-6",glint,2.5);
   if(h!=="ear")mirror(-8,-4,10);else stud(-8,-5,6)
  }
 }
 function cape(){
  local(-19,-43,run?9+4*s:3*s,()=>{
   if(act==="death")g.scale(.82,.95);else if(u.horse)g.scale(1.36,1.08);else g.scale(.74+L*.1,.89+L*.06);
   path("M9 4Q-17-8-37 19Q-52 41-85 40L-74 48L-94 58Q-55 73-36 60L-43 72Q-10 61 9 37Z",cloth,ink,2.7);
   path("M-84 57Q-41 65-13 28L-38 56Q-58 66-84 57ZM-70 43Q-48 45-22 16Q-43 47-70 43Z","#48152f56",null);
   line("M-80 56Q-61 64-39 55M-36 64Q-18 59-5 46",glint,2.4)
  })
 }
 function robe(){
  path("M-15-61H14L26-47L24-8L38 24L9 32L1 15L-10 33L-44 21L-25-10L-28-47Z",cloth);
  line("M-36 17L-13 25L0 7M13 25L31 20",glint,2.7);
  path("M-25-53Q1-34 22-53L25-44Q5-23-28-45Z",white);
  if(armored){
   path("M-23-42Q2-50 25-43L26-6Q0 1-22-7Z",iron);
   line("M-18-15L0-11L22-15M7-40L6-13",edge,2);
   if(L>1)for(const [x,flip] of [[-7,1],[12,-1]])local(x,-4,0,()=>{
    g.scale(flip,L===3?1:.76);
    path("M-13-4L6 0L1 28L-25 20Z",iron);
    line("M-16 6L3 12M-19 13L1 19",edge,1.6);line("M-21 18L-2 24",gold,3)
   });
   mirror(-4,-30,L===1?9:11);mirror(17,-31,L===1?8:10);
  }else{
   line("M18-41L6 3M-21-31L-9-21",copper,2.4);
   if(L===3)band("M-22-47L18-7",night,7)
  }
  band("M-23-7Q2-1 24-8",night,7);stud(9,-5,4);
  if(L>1)for(const x of [-14,-5,19])stud(x,-5,2)
 }
 function shoulder(){
  path("M-13-3Q-1-21 13-3L14 19L-15 22Z",cloth);
  if(!armored){line("M-12 15L12 13",white,4);return}
  path("M-19 10Q-17-17-1-13Q11-12 11 7L-1 14Z",iron);line("M-16 7L-3 10L8 6",gold,2.8);
  if(L>=2){path("M-16-4L-24 14L-10 21L8 15L8 7L-6 10Z",iron);line("M-20 12L-9 17L4 13",gold,2.5)}
  if(L===3){
   path("M-21 0L-25-15L-15-11Q-6-20 2-12L10-15L8 0L0 10L-13 9Z",gold);
   path("M-20-8L-9-3L-14 0ZM-4-3L5-8L1 0Z",night);
   oval(-7,2,5,3,copper);line("M-12 4L-14 8M-2 4L-1 7",white,2.6)
  }
 }
 function bracer(){
  path("M-11-4L11-3L9 18L-9 20Z",armored?iron:cloth);
  line("M-8 15L8 14",armored?gold:white,3.5);
  if(L===3)line("M-6 1L1 9L7 0",armored?edge:copper,2)
 }
 function leg(far){
  path("M-10-4L10-5L7 22L14 27L23 25Q26 37 13 36H-10L-7 20Z",far?night:"#462735");
  line("M-7 33H17M-8 0L8-2",gold,2.4);
  if(L>=2)line("M-7 6L7 12M-6 14L7 6",armored?edge:"#deb572",2);
  if(u.horse&&!far)band("M-10 12L-13 36Q1 42 21 36L15 25",gold,3)
 }
 function shield(){
  g.scale(.76+.1*L,.77+.1*L);
  oval(0,0,38,46,copper,ink,3);oval(0,-1,34,42,gold);oval(0,-1,30,38,night);
  g.scale(.82,1);
  for(let i=0;i<8;i++)local(0,0,i*45,()=>{
   path("M0-34Q13-20 0-10Q-13-21 0-34Z",L===3?gold:"#a7522a");
   if(L>1)line("M0-28V-17",L===3?glint:gold,3);
   if(L===3)stud(15,-34,2.7)
  });
  mirror(0,0,13)
 }
 function backKit(){
  if(u.role!=="worker")return;
  local(-31,-12,-12,()=>{
   if(L===1){oval(-7,-2,14,18,"#c4883f");band("M-17-14L1-14",night,4);return}
   if(L===3)for(let i=0;i<6;i++)local(-41+i*7,-30,-42+7*i,()=>{
    line("M0 0V-22",copper,3);path("M0-15Q-9-24 0-37Q9-28 0-15Z",gold);
    line("M-2-24L0-31",glint,2)
   });
   path("M-53-34Q-25-44 7-34L0 11Q-18 20-42 10Z","#ce893b");
   for(let j=0;j<4;j++)line("M"+(-47+j*2)+" "+(-24+9*j)+"q21 5 45 0",copper,2);
   band("M-52-33Q-21-28 5-33",glint,5);line("M-37-30L-31 9M-13-28L-15 10",glint,3)
  })
 }
 function weapon(){
  const kind=u.weapon;
  if(kind==="none")return true;
  if(kind==="hoe"){
   if(act==="carry"){
    path("M-15 12V-49L11-52L15 12Z","#be7435");
    band("M-13-41L11-43M-12 3H11",glint,4);return true
   }
   band("M0 23V-82","#ae5a2a",8);line("M-2 20V-80",glint,2);
   local(0,-76,0,()=>{
    g.scale(.8+.15*L,1);
    if(act==="reap")path("M-5-5Q34-20 34 23Q25 0-4 6Z",edge);
    else if(act==="mine")path("M-32 9Q-2-21 34 8Q-2-4-32 9Z",edge);
    else if(["build","repair"].includes(act))path("M-18-9H18V11H-18Z",night);
    else{path("M-5-8L34-15L35 10L-6 4Z",night);line("M30-12L31 7",edge,5)}
    band("M0-6V6",gold,5)
   });return true
  }
  if(kind==="lance"){
   band("M0 89V-97","#753124",8);line("M-2 85V-94",gold,2);
   local(0,-91,0,()=>{
    g.scale(.75+.14*L,.68+.17*L);
    path("M-4 0L-10-24L0-86L10-24L4 0Z","#e3f2ed",ink,2.6);
    path("M0-78L8-24L3-2H0Z","#698498",null);
    line("M0-69V-6",night,1.6);
    path("M-4 5Q-2 25-18 42L-5 39L-9 50Q12 28 4 4Z","#bc321f");
    band("M-5 0H5M-5 9H5",gold,4)
   });
   band("M0 79V90M0-60V-66",gold,8);return true
  }
  const long=kind==="modao",guard=long?56:18;
  band("M0 "+(long?43:21)+"V-"+guard,night,long?10:8);
  for(let y=long?35:15;y>-guard;y-=9)line("M-4 "+y+"l8-4",copper,2);
  band(long?"M0 39V45":"M0 16V21",gold,10);
  local(0,-guard,0,()=>{
   g.scale((long?1.45:.85)*(.68+.16*L),(long?1.22:.92)*(.7+.13*L));
   path("M-8-3L-8-111L6-89L8-3Z","#e8f8f4",ink,2.4);
   path("M-6-103L2-88L2-4H-6Z","#7591a5",null);
   line("M-4-92V-12","#c4dfe1",1.7);
   if(L===3){path("M-7-2V-23L0-16L7-23V-2Z",gold);stud(0,-9,2.6)}
  });
  local(0,-guard,0,()=>{
   path(long?"M-20-8Q0-1 20-8L15 4H-15Z":"M-13-5H13L10 4H-10Z",gold);
   line("M-9-2H9",glint,2)
  });
  return true
 }
 function fingers(){
  path("M-9 2Q-11-9-5-10H5Q11-8 8 2L4 6L-6 5Z",u.skin,ink,1.7);
  line("M-4-6V-1M1-7V-2","#a45136",1.6)
 }
 function horse(){
  const hide=u.horseColor,shadow="#4b2830";
  local(0,-96,0,()=>{
   if(act==="death")g.globalAlpha=Math.max(0,1-f/.72);
   local(-78,-10,run?14+9*s:5*s,()=>{
    path("M6-5Q-28-11-34 19L-42 40L-55 51Q-35 52-29 39L-30 49Q-16 41-19 20Q-20 7 6 9Z",night);
    line("M-26 11Q-23 30-39 43","#795047",3);band("M-31 7L-21 12",gold,4)
   });
   function hoof(x,phase,a,b,far){
    const j=beat+phase,k=far?shadow:hide;
    local(x,14,a+(run?33*Math.sin(j):0),()=>{
     path("M-16-11Q-19 14-7 39L7 41L15-12Z",k);
     local(0,37,b+(run?42*Math.max(0,Math.cos(j)):0),()=>{
      path("M-7-4L8-5L5 24L9 35H-6L-4 21Z",k);
      path("M-5 20L6 24L8 35L-6 36Z","#f5dcac");
      path("M-7 33H9L15 44H-9Z",night);line("M-5 40H10",edge,2)
     })
    })
   }
   hoof(-49,0,-19,7,true);hoof(45,Math.PI,19,-16,true);
   path("M-81 6Q-90-31-51-34Q21-22 37-48Q73-96 107-59Q81-14 83 9Q67 52 2 36Q-69 44-81 6Z",grad(hide,shadow,-70,78));
   path("M24-28Q32-72 89-79L99-50L74 1Z",hide,null);
   // 颈背三墩短鬃，在披甲之上露出。
   for(const [x,y,a] of [[39,-50,-48],[55,-65,-27],[75,-72,-9]])local(x,y,a,()=>{
    path("M-10 3L-10-12Q-3-19 9-15L10 4Z",night);line("M-6-10L-5-4M0-12V-4","#785561",2)
   });
   hoof(-62,Math.PI,25,-21,false);hoof(50,0,-36,60,false);
   path("M33-44L64-57L84-29L87 9L66 34L35 27L21-12Z",iron);
   for(let i=0;i<4;i++)line("M37 "+(-36+i*15)+"q24 13 44 5",edge,2);
   band("M34-40Q46-8 80 14",gold,5);mirror(66,4,9);
   if(L>1){
    path("M-82-9Q-78-32-49-33L-38 23L-71 34L-89 21Z",iron);
    line("M-79-10L-46-16M-82 3L-42-5M-85 15L-43 7",edge,2);
    band("M-85 20L-70 29L-45 20",gold,4);stud(-70,2,5)
   }
   if(L===3){
    path("M31-37Q51-68 81-73L86-39L63-16Z",iron);
    line("M45-44L68-28M56-55L79-39M68-63L83-51",edge,3);band("M33-37Q53-65 80-69",gold,4)
   }
   local(91,-59,run?7*s:4*s,()=>{
    path("M-18-7L-19-32L-5-21L6-33L8-15Q28-10 43 24L38 36L22 37L3 21Q-24 25-18-7Z",hide);
    path("M18 30L36 14Q51 24 37 36L27 38Z","#e2ad77");
    oval(36,24,3,2,ink);line("M29 33L38 31",ink,2);
    band("M-12-12L15 27L35 14",copper,5);stud(16,27,5);
    if(L===3){
     path("M-12-18L12-16L32 10L20 18L10 6L-10 8Z",iron);
     line("M-5-10L8-9L24 10",gold,3)
    }
    band("M-14-13L12-13",gold,4);mirror(-9,-10,6);
    oval(10,0,6,5,night,ink,1);oval(12,-1,2,2,white,null)
   });
   line("M107-32Q67 1 27-35",night,4);
   path("M-54-31L28-35L45 18Q29 36 2 29Q-33 43-58 19Z","#973825");
   line("M-52 16Q-29 34 0 23Q26 30 39 15",gold,4);
   for(const x of [-42,29])mirror(x,11,7);
   band("M-44-34Q-18-23 22-39",night,12);band("M-42-37Q-14-28 21-42",gold,4)
  })
 }
 return {head,cape,robe,shoulder,bracer,leg,shield,backKit,weapon,horse,fingers:gripFor(u,act,f)?fingers:null}
}
})();
