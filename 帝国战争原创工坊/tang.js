// 初唐至盛唐 · 软脚幞头、翻耳兜鍪、明光圆护与三花马。
(()=>{
const roles={infantry:"长安盾兵",xuanjia:"玄甲骑",modao:"陌刀手",worker:"关中田夫",
 tiaodang:"跳荡",swordsman:"横刀手",pike:"长枪手",ge:"钩戟手",guard:"执钺卫",
 archer:"长弓手",crossbow:"伏远弩手",scout:"安西候骑",cavalry:"陇右轻骑",rider:"飞骑射手",medic:"随军医工",drummer:"军鼓手"};
for(const id of ["xuanjia","modao","tiaodang"])types[id]=roles[id];
formations.xuanjia=[roles.xuanjia,"lance","挺槊",{charge:["冲阵",.66,true]}];
formations.modao=[roles.modao,"modao","劈斩",{cleave:["横截",1.12,false]}];
formations.tiaodang=[roles.tiaodang,"sword","抢攻",{rush:["跃进突击",.82,false]}];
const soft=r=>["worker","medic","scout","drummer"].includes(r);
const helmFor=u=>soft(u.role)?"futou":["ear","lotus","fold"][u.tier-1];
const pole=w=>["spear","ge","halberd"].includes(w);
// 同一弦扣位置控制副手和弩弦。先伸手取弦，再沿槽牵至机牙，最后托住弩臂。
function crossState(u,id,f){
 const tip=45+u.tier*5,load=id==="load",shot=id==="attack"&&f>=.55;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const hold=load?clamp(Math.min(f/.22,(.91-f)/.18)):0;
 const notch=load?tip-(tip-12)*clamp((f-.22)/.47):shot?tip:12;
 return {tip,notch,grip:36+(notch-36)*hold,offset:-10*hold,arrow:!shot&&(!load||f>=.82)}
}
function gripFor(u,id,f){
 if(u.weapon==="cross"){const v=crossState(u,id,f);return [v.grip,v.offset]}
 if(u.weapon==="hoe")return [id==="carry"?36:31,0];
 if(u.weapon==="modao")return [46,0];
 if(u.weapon==="lance")return [41,0];
 if(pole(u.weapon))return [u.horse?38:43,0]
}
registerNation("TANG",{name:"唐军",roles,defaultRole:"infantry",helmFor,helm:"ear",coat:"mirror",
 helms:{futou:"软脚幞头",ear:"小折耳胄",lotus:"镶边折耳胄",fold:"翻耳兜鍪"},
 coats:{robe:"圆领袍",mirror:"明光甲"},weapons:{sword:"横刀",lance:"马槊",modao:"陌刀",hoe:"长锄",
  spear:"漆枪",ge:"钩戟",halberd:"长钺",bow:"角弓",cross:"伏远弩",knife:"短刀",herb:"药草",mallet:"鼓槌",none:"空手"},
 twoHanded:["lance","modao","hoe","ge","halberd","spear"],catalogScale:u=>u.horse?.34:pole(u.weapon)||u.weapon==="modao"?.38:.45,
 catalogX:u=>u.horse?56:pole(u.weapon)||u.weapon==="modao"?50:61,scale:u=>u.horse?.85:.92,
 previewOffset:(u,id)=>id==="death"?[0,-42]:[0,0],art,pose,gripFor});
for(const [role,label] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==="worker",heavy=role==="xuanjia",horse=heavy||["scout","cavalry","rider"].includes(role);
 const light=soft(role)||role==="tiaodang"||role==="swordsman"&&tier<3;
 roster.push({id:"TANG_"+role+"_L"+tier,side:"TANG",name:"唐 · "+label+" L"+tier,role,tier,horse,
  weapon:formations[role][1],helm:helmFor({role,tier}),shield:["infantry","tiaodang"].includes(role)?"round":"none",
  coat:light?"robe":"mirror",cape:horse||!light||role==="swordsman",beard:role==="medic"&&tier===3,bones:{},frames:{},
  skin:farm?"#eeb173":"#ffca91",cloth:farm?"#c86332":"#ea5023",
  armor:heavy?"#16191e":farm?"#83502d":["#384659","#24344b","#19253b"][tier-1],
  horseColor:({xuanjia:"#2c2529",rider:"#bd592b",scout:"#dbac72",cavalry:"#923627"})[role]||"#98402d"})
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
  p.gear[2]=(run?43:48)+3*s-21*wind+(power?53:47)*cut;
  if(power){p.root[0]+=16*cut;p.root[1]+=8*cut;p.far[2]-=13*cut}
 }
 if(u.weapon==="sword"&&u.shield==="none"||u.role==="tiaodang"||u.weapon==="knife"){
  const rush=u.role==="tiaodang",hit=id==="rush"||id==="stab"?peak(.56,.15):strike;
  const jump=id==="rush"?Math.sin(Math.PI*f):0,look=id==="look"?Math.sin(Math.PI*f):0;
  p.chest[2]=(rush?17:u.horse?14:4)+2*s+11*hit-16*hurt-16*look;
  p.head[2]-=rush?12:5;
  p.arm[2]=-11+4*s-52*hit;p.elbow[2]=-56+16*hit;
  p.gear[2]=(rush?108:u.horse?58:42)+4*s+(rush?-23:53)*hit;
  p.back[2]=(rush?-70:-24)-106*look-17*hit;p.wrist[2]=-25-31*look;
  if(rush){
   p.root[1]-=jump*18;p.root[0]+=jump*23;
   if(!run){p.leg[2]=41+28*jump;p.far[2]=-39-19*jump;p.shin[2]=32+21*jump}
  }
 }
 if(pole(u.weapon)){
  const strikePole=["hook","breach"].includes(id)?peak(.53,.16):strike,brace=id==="brace";
  const hit=id==="dash"?.85+.1*s:strikePole;
  p.chest[2]=(u.horse?14:6)+10*hit-13*hurt+s*3;
  p.arm[2]=-9-22*hit;p.elbow[2]=-68-9*hit;
  p.gear[2]=(brace?80:u.horse?61:u.weapon==="spear"?58:40)+3*s+(u.weapon==="spear"?(u.horse?21:31):69)*hit;
  if(brace){p.far[2]=-44;p.leg[2]=36;p.root[1]+=6}
 }
 if(u.weapon==="bow"){
  const draw=id==="aim"?f:id==="nock"?-.5*Math.sin(Math.PI*f):firing(id)&&f<.55?Math.min(1,f*2.3):0;
  p.chest[2]=(u.horse?-6:2)+2*s-10*hurt;p.head[2]=u.horse?9:-4;
  p.arm[2]=-24+48*draw;p.elbow[2]=-82-69*draw;
  p.back[2]=-75-7*draw;p.wrist[2]=-22-6*draw
 }
 if(u.weapon==="cross"){
  const load=id==="load"?Math.sin(Math.PI*f):0,aim=id==="sight"?1:strike;
  p.chest[2]=5+2*s-8*hurt;p.head[2]+=9*load;
  p.arm[2]=-16+18*load-8*aim;p.elbow[2]=-68-21*load-13*aim;
  p.gear[2]=75+14*aim+16*load+2*s
 }
 if(u.weapon==="herb"){
  const reach=id==="dress"?Math.sin(Math.PI*f):strike;
  p.chest[2]=11+14*reach-9*hurt;p.head[2]-=6;
  p.arm[2]=-24-24*reach;p.elbow[2]=-54-11*reach;p.gear[2]=47+44*reach+3*s;
  p.back[2]=-43-14*reach;p.wrist[2]=-19-20*reach
 }
 if(u.weapon==="mallet"){
  const hit=id==="roll"?(1-Math.cos(f*4*Math.PI))/2:strike;
  p.chest[2]=2+5*hit-10*hurt;p.arm[2]=-13-9*hit;p.elbow[2]=-95+20*hit;
  p.gear[2]=38+48*hit+2*s;p.back[2]=-30;p.wrist[2]=-39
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
 const heavy=u.role==="xuanjia",rush=u.role==="tiaodang";
 const ink="#271e29",night="#1b2030",jade="#36928d",copper="#9f4c24",gold=heavy?"#72716e":"#efa638",glint=heavy?"#b6b4a9":"#ffe79a",white="#fff6d1",edge=heavy?"#626975":"#95b3bd";
 const beat=f*2*Math.PI,s=Math.sin(beat);
 const band=(d,col,w=5)=>{line(d,ink,w+3);line(d,col,w)};
 const stud=(x,y,r=3)=>{oval(x,y,r,r,gold,ink,1.4);oval(x-.5,y-.9,.53*r,.44*r,glint,null)};
 function mirror(x,y,r){
  const metal=heavy?"#343940":L===1?"#7d8787":"#b28336";
  oval(x,y,r,r,metal,ink,2);
  oval(x,y,r-2.6,r-2.6,metal,heavy?"#727980":L===1?"#505761":"#624423",1.6);
  for(const dir of [-1,1])oval(x+dir*(r-2),y,1,1,ink,null)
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
  // 近侧护耳翻缘。铁叶接满护耳上口，远侧被盔体挡住。
  const k=h==="ear"?0:h==="lotus"?1:2;
  path("M-41-17L-46 22L-32 33L-14 20L-18-17Z",iron);
  line("M-40-3L-41 19L-31 26L-19 19M-33-3L-34 16",gold,2.3);
  path("M-42-11Q-41-43-17-48L-6-53L8-50Q30-46 39-15Z",grad(heavy?"#45464a":"#5c7781",iron));
  path("M-36-19Q-33-43-9-48Q-21-36-16-19ZM-10-24Q-15-43-6-50Q4-44 7-26Z",iron,night);
  line("M-30-26Q-25-39-15-42M-10-26Q-12-39-6-45M0-44Q13-37 16-26",edge,2.4);
  band("M-14-49H4",gold,4);stud(-5,-53-k*1.6,3.4+1.5*k);
  path("M-42-20Q-14-24 3-21L17-29L29-22L38-19Q42-17 39-12Q26-15 17-7Q7-16-37-8Z",gold,ink,2.3);
  line("M-33-16L2-18L16-26L32-17",glint,2);
  if(k>0)path("M10-18L17-26L24-18L17-11Z",jade);
  if(k===2)for(const x of [-8,1,31])stud(x,-18,2.3);
  local(-15,-4,0,()=>{
   g.scale(.87+k*.119,.68+k*.18);
   const rim=heavy?"#524540":"#98502e";
   path("M-29 1Q-39-8-40-20Q-41-28-32-26L-7-20Q1-18 0-9L-1 1Q-12 6-29 1Z",rim,ink,2.4);
   path("M-27-2Q-34-9-35-22L-7-16Q-4-16-4-10L-5-2Q-15 1-27-2Z",iron,night,1.6);
   line("M-32-16L-6-11M-30-10L-7-6",edge,2.1);
   if(k>0)line("M-26-19L-23-3",night,2);
   stud(-9,-3,2+k*.5);if(k===2)stud(-25,-5,2.5)
  })
 }
 // 工坊的外衣层用作腰下后襟，步战垂到膝弯，骑战铺在鞍侧。
 function cape(){
  local(-10,-6,(run?4:1)*s,()=>{
   if(u.horse){
    path("M-6-4Q-38 0-56 18L-66 52Q-28 75 16 49L23 4Z",cloth);
    path("M-14 6L-54 47L-26 31L-44 57L2 46Z","#56183150",null);
    line("M-60 49Q-31 64-1 52M-44 45L-25 26",glint,2.5)
   }else{
    path("M-11 0L-52 37Q-35 48-7 47L7 6Z",cloth);
    path("M-26 21L-38 38L-14 40L0 18Z","#48152f52",null);
    line("M-45 36Q-31 42-15 43",glint,2.4)
   }
  })
 }
 function robe(){
  if(u.cape){
   path("M-15-61H14L26-47L24-8L43 29L10 42L1 20L-12 43L-51 29L-25-10L-28-47Z",cloth);
   line("M-44 25L-14 36L0 10M13 35L36 26",glint,2.7)
  }else{
   path("M-15-61H14L26-47L24-8L38 24L9 32L1 15L-10 33L-44 21L-25-10L-28-47Z",cloth);
   line("M-36 17L-13 25L0 7M13 25L31 20",glint,2.7)
  }
  path("M-25-53Q1-34 22-53L25-44Q5-23-28-45Z",white);
  if(armored){
   path("M-26-45Q2-52 30-44L29-6Q0 1-24-7Z",iron);
   line("M-18-15L0-11L22-15M7-40L6-13",edge,2);
   if(L>1)for(const [x,flip] of [[-7,1],[12,-1]])local(x,-4,0,()=>{
    g.scale(flip,L===3?.89:.72);
    path("M-13-4L6 0L1 28L-25 20Z",iron);
    line("M-16 6L3 12M-19 13L1 19",edge,1.6);line("M-21 18L-2 24",gold,3)
   });
   // 两扇平护片分居甲绊左右，束带横过腹甲。
   band("M5-49V-10",heavy?"#494949":"#8f482b",4);
   line("M-21-13Q4-9 27-14",heavy?edge:gold,3);
   mirror(-9,-29,10+L*.7);mirror(19,-29,10+L*.7);
  }else{
   line("M18-41L6 3M-21-31L-9-21",copper,2.4);
   if(L===3)band("M-22-47L18-7",night,7)
  }
  band("M-23-7Q2-1 24-8",night,7);stud(9,-5,4);
  if(L>1)for(const x of [-14,-5,19])stud(x,-5,2)
 }
 function shoulder(){
  path("M-13-3Q-1-21 13-3L14 19L-15 22Z",cloth);
  if(!armored){
   line("M-12 15L12 13",white,4);
   if(rush&&L>1){
    path("M-18 2Q-14-14 1-12L9-5L8 4L-4 9Z","#83371f");line("M-15 1L-4 6L7 2",gold,2.6);
    if(L===3){path("M-17 6L-21 12L-5 18L9 11L6 5L-5 11Z","#973f24");stud(-4,-4,4)}
   }
   return
  }
  if(L<3){
   path("M-19 10Q-17-17-1-13Q11-12 11 7L-1 14Z",iron);
   line("M-16 7L-3 10L8 6",gold,2.8);
   if(L===2){path("M-16-4L-24 14L-10 21L8 15L8 7L-6 10Z",iron);line("M-20 12L-9 17L4 13",gold,2.5)}
   return
  }
  // 虎口含臂。圆耳退到额后，袖管从上下颌之间露出。
  const bronze=heavy?"#444449":"#bf7024";
  path("M-21 0Q-26 12-15 20Q-7 24 12 15L13-2Z",iron);
  line("M-18 13Q-11 20 9 12",gold,2.4);
  for(const x of [-17,8]){
   oval(x,-11,6.7,7.3,gold,ink,2);
   oval(x,-11.8,3.6,3.8,bronze,null)
  }
  path("M-22 3Q-23-16-6-17Q12-18 14 2Q14 15-3 16Q-20 16-22 3Z",gold,ink,2);
  oval(-3,8,13,8,night,ink,1.4);
  path("M-12 21L-12 12Q-5 5 7 10L10 21Z",cloth,ink,1.6);
  line("M-10 17Q-4 14 8 16",glint,2);
  path("M-18-7Q-12-7-7-2Q-14 2-18-7ZM1-2Q7-8 11-6Q8 2 1-2Z",night,null);
  line("M-9-12L-1-12M-5-11L-5-6M-10-8L0-8",bronze,2);
  oval(-9,4,7,4.7,glint,bronze,1.3);oval(2,4,7,4.7,glint,bronze,1.3);
  path("M-10 0Q-5-3 3 0Q3 4-4 5Q-9 4-10 0Z",night,ink,1);
  path("M-15 6L-11 13L-10 7ZM4 7L6 13L9 5Z",white,ink,1)
 }
 function bracer(){
  path(armored?"M-13-5L13-3L10 18L-10 20Z":"M-11-4L11-3L9 18L-9 20Z",cloth);
  if(armored)path("M-12 6L11 4L10 18L-10 20Z",iron);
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
  if(rush){
   g.scale(.75+L*.13,.75+L*.13);
   oval(0,0,22,23,night,ink,3);oval(0,0,18,19,"#903321",gold,2);
   for(let j=0;j<4;j++)local(0,0,j*90,()=>line("M0-16V-9",gold,3));
   stud(0,0,7);return
  }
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
  if(["cross","bow"].includes(u.weapon))local(-37,-19,u.horse?-39:-30,()=>{
   // 箭箙系在腰间，转体拉弦时仍由皮带相连。
   band("M0-8L21 28",copper,6);
   const w=9+L*2;
   for(let i=0;i<L+2;i++)local(-w+4+i*5,0,i*3-5,()=>{
    band("M0-27V-78",glint,2.5);
    path("M0-69L-5-75V-87L0-82L4-86V-75Z",white,ink,1.4)
   });
   path("M-"+w+"-56h"+(w*2)+"l-2 63h-"+(2*w-4)+"Z","#8a3923");
   band("M-"+w+"-53h"+w*2,gold,5);line("M-5-43V-4",glint,2.3);
   if(L===3)band("M-10-35H10",jade,5)
  });
  if(u.role==="swordsman"||rush)local(-21,-3,-68,()=>{
   band("M0 4V-74",night,10);band("M0-67V-75M0-6V-13",gold,10);
   if(L>1)line("M-4-56H4M-4-49H4",gold,3)
  });
  if(u.role==="scout")local(-47,-40,-43,()=>{
   band("M0 53V-80",copper,6);stud(0,-80,5);
   if(L>1)band("M-13-32H1M-13-5H1",gold,3);
   g.scale(1+.12*(L-1),1);
   path("M-3-77Q-24-73-43-81L-34-61L-53-46Q-16-39-3-50Z",cloth);
   if(L===3)path("M-3-42L-37-30L-3-16Z",cloth);
   line("M-8-69Q-20-65-34-71",glint,3);
   if(L>1)band("M-11-38L-11 2",night,10);
   if(L===3)band("M-11-35V-29M-11-6V0",gold,11)
  });
  if(u.role==="medic")local(-44,-5,-15,()=>{
   band("M10-44L39-29M8-4L30 0",copper,6);
   for(let i=0;i<L+2;i++)local(-24+i*8,-41,i*15-48,()=>{
    path("M0 0Q-16-19-4-32Q13-20 0 0Z",i%2?"#779944":"#476941");
    line("M0-2L-3-21","#cad26e",1.6)
   });
   path("M-31-51H15V6H-31Z","#874624");band("M-34-46H18",gold,6);
   for(let j=0;j<L;j++){line("M-28 "+(-34+14*j)+"h39",glint,2);stud(-10,-29+14*j)}
   if(L===3){oval(-35,-13,9,11,jade);oval(-35,-25,6,7,jade);band("M-39-30H-31",gold,3)}
  });
  if(u.role==="drummer")local(-30,-35,-45,()=>{
   for(let i=0;i<L;i++)local(-i*10,0,i*-9,()=>{
    band("M0 31V-59",copper,4);
    path("M-2-58L-22-50L-4-36Z",cloth);stud(0,-59)
   })
  });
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
 function bow(){
  const arc="M-16-75Q-17-61-6-57Q17-45 0 0Q17 45-6 57Q-17 61-16 75";
  const k=(u.horse?.86:1)*(.78+.1*L);
  g.save();g.scale(1,k);band(arc,"#733620",8);line(arc,gold,2);
  band("M-16-75L-11-61M-16 75L-11 61",glint,5);
  if(L>=2)band("M1-48L4-39M1 48L4 39",jade,7);
  if(L===3)band("M4-29L4-22M4 29L4 22",gold,7);
  g.restore()
 }
 function string(x,y,loose){
  const tip=75*(u.horse?.86:1)*(.78+.1*L);
  line("M-16 "+(-tip)+"L"+(loose?"-16 0":x+" "+y)+"L-16 "+tip,ink,2);
  if(!loose){
   // 箭尾取拉弦手的真实位置，轴线过持弓手上沿。
   local(0,-6,Math.atan2(-6-y,-x)/rad,()=>{
    band("M-"+Math.hypot(x,6+y)+" 0H42",glint,2.5);
    path("M38-6L56 0L38 6Z",edge)
   })
  }
 }
 function kit(){
  if(u.weapon!=="mallet")return;
  local(43,-3,0,()=>{
   g.scale(.78+L*.1,.74+.12*L);
   path("M-27-19Q-34-4-27 17Q0 32 27 17Q34-4 27-19Z","#952e20");
   for(let i=-2;i<=2;i++)line("M"+(i*11)+"-12l5 29l5-30",gold,1.8);
   oval(0,-19,27,11,"#dfba79",ink,2.6);
   line("M-25 15Q0 26 25 15",gold,4);
   if(L>1)for(let j=-2;j<=2;j++)stud(j*11,-5-j*j,2.6);
   if(L===3)path("M-8 5L0-3L8 5L0 14Z",jade)
  })
 }
 function weapon(){
  const kind=u.weapon;
  if(kind==="none")return true;
  if(kind==="bow")return false;
  if(kind==="mallet"){
   band("M0 10V-39",copper,6);oval(0,-40,7,8,gold);return true
  }
  if(kind==="herb"){
   if(act==="dress"){band("M0 5V-30",white,13);line("M-6-20H6M-6-15H6",copper,2)}
   else for(let j=-1;j<=1;j++)local(0,0,j*22,()=>{
    band("M0 0V-24","#618745",3);
    path("M0-17Q-13-35 0-40Q13-31 0-17Z","#7a9f47");
    if(L>1)oval(0,-38,4,5,"#e99829")
   });
   return true
  }
  if(kind==="cross"){
   const {tip,notch,arrow}=crossState(u,act,f),span=54+L*9,end=tip+30;
   band("M-3 29V-"+end,"#a2512b",13);line("M-7 22V-"+end,gold,2);
   path("M-10-21H3L8-13L5-4L-12-5Z",gold);stud(-3,-12);
   band("M4-15Q17-8 9 2",copper,3);
   line("M"+(-span-10)+"-"+tip+"L-10-"+notch+"L"+(span-10)+"-"+tip,night,2.5);
   local(-10,-end,0,()=>{
    g.scale(span/70,1);
    for(const sign of [-1,1])local(0,0,0,()=>{
     g.scale(sign,1);
     path("M0-4Q37-10 51 13Q59 24 71 29L63 34Q37 9 0 8Z",iron);
     line("M3 0Q33-4 49 16",gold,3);band("M59 25L69 30",white,5);
     if(L>1)band("M24-1L22 9",gold,4);
     if(L===3)band("M38 4L35 13",jade,5)
    })
   });
   if(arrow){
    band("M-10-12V-"+(end+16),glint,3);
    local(-10,-end-12,0,()=>path("M-6 1L0-18L6 1Z",edge));
    path("M-10-12L-16-20V-30L-10-23Z",white)
   }
   return true
  }
  if(pole(kind)){
   const axe=kind==="halberd",hook=kind==="ge";
   band("M0 75V-120","#782c20",8);line("M-2 70V-114",gold,2);
   local(0,-111,0,()=>{
    g.scale(.72+.14*L,.72+.12*L);
    if(axe){
     path("M-7-39Q9-24 32-44Q51-16 39 14Q19-3-6-8Z",edge);
     path("M-3-33Q10-20 29-36Q42-14 34 4Q16-7-3-9Z",iron);
     line("M33-37Q44-17 37 8",white,2.6);
     band("M0 1V-40",gold,7);stud(12,-16,5)
    }else{
     path("M0 2L-10-15L0-58L10-15Z","#d2e2df");
     path("M0-51L8-15L0-3Z","#72858f",null);
     if(hook){
      path("M-10-19L17-16L32-31Q40-1 15-3H-10Z",edge);
      line("M3-14L21-11L29-21",white,2);stud(0,-11,4)
     }
    }
    if(L>1)path("M-3 8L-15 39L-4 33L1 45L7 9Z","#bd321e");
    if(L===3)band("M-6 15H6",gold,5);
    band("M-5 4H5",gold,6)
   });
   band("M0 65V75",gold,8);return true
  }
  if(kind==="modao"){
   // 主手为原点，副手在前方 46。木柄贯入铁銎，銎下缚红缨。
   const haft=136+L*6,blade=89+L*6,neck=94+L*3;
   band("M0 "+(haft-neck)+"V-"+neck,"#693029",8);
   line("M-2 "+(haft-neck-2)+"V-"+(neck-3),"#c47c41",1.8);
   for(let y=-62;y<=17;y+=9)line("M-3 "+y+"l6-2",night,2.4);
   band("M0 "+(haft-neck-6)+"v7",iron,8);
   local(0,-neck,0,()=>{
    g.scale(.83+.08*L,blade/104);
    path("M-6 0L-6-87L0-104L6-87L6 0Z","#edf1e9",ink,2.2);
    path("M0-100L4-86V0H0Z","#6f858e",null);
    line("M0-98V-1","#47555e",1.2);
    path("M-6 0H6L5 14H-5Z","#55616b",ink,1.8);
    line("M-3 2V12",edge,1.9);
    path("M-4 14Q-3 25-13 37L-5 32L-6 42Q5 30 4 14Z","#ac2118",ink,1.5);
    line("M-4 16H4M0 20Q0 27-5 33","#f14824",3)
   });return true
  }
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
  if(kind==="knife")g.scale(.83,.58);
  if(rush)g.scale(.95,.79);
  band("M0 21V-18",night,8);
  for(let y=15;y>-18;y-=9)line("M-4 "+y+"l8-4",copper,2);
  band("M0 16V21",gold,10);
  local(0,-18,0,()=>{
   g.scale(.85*(.68+.16*L),.92*(.7+.13*L));
   path("M-8-3L-8-111L6-89L8-3Z","#e8f8f4",ink,2.4);
   path("M-6-103L2-88L2-4H-6Z","#7591a5",null);
   line("M-4-92V-12","#c4dfe1",1.7);
   if(L===3){path("M-7-2V-23L0-16L7-23V-2Z",gold);stud(0,-9,2.6)}
  });
  local(0,-18,0,()=>{
   path("M-13-5H13L10 4H-10Z",gold);
   line("M-9-2H9",glint,2)
  });
  return true
 }
 function fingers(){
  path("M-9 2Q-11-9-5-10H5Q11-8 8 2L4 6L-6 5Z",u.skin,ink,1.7);
  line("M-4-6V-1M1-7V-2","#a45136",1.6)
 }
 function horse(){
  const hide=u.horseColor,shadow=heavy?"#1b1c23":"#4b2830";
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
   if(heavy){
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
   }else{
    band("M43-40Q65-7 78 10L50 30",copper,8);stud(66,0,7);
    if(L===3)band("M39-31L66-8L82-12",gold,4);
    if(L>1)for(let j=0;j<L;j++)local(71-9*j,13+5*j,10,()=>{
     path("M-4 0L-6 13L0 18L6 12L4 0Z",gold);line("M-3 3L3 3",copper,2)
    })
   }
   local(91,-59,run?7*s:4*s,()=>{
    path("M-18-7L-19-32L-5-21L6-33L8-15Q28-10 43 24L38 36L22 37L3 21Q-24 25-18-7Z",hide);
    path("M18 30L36 14Q51 24 37 36L27 38Z","#e2ad77");
    oval(36,24,3,2,ink);line("M29 33L38 31",ink,2);
    band("M-12-12L15 27L35 14",copper,5);stud(16,27,5);
    if(heavy&&L===3){
     path("M-12-18L12-16L32 10L20 18L10 6L-10 8Z",iron);
     line("M-5-10L8-9L24 10",gold,3)
    }
    band("M-14-13L12-13",gold,4);mirror(-9,-10,6);
    oval(10,0,6,5,night,ink,1);oval(12,-1,2,2,white,null)
   });
   line("M107-32Q67 1 27-35",night,4);
   path("M-54-31L28-35L45 18Q29 36 2 29Q-33 43-58 19Z",heavy?"#23262c":"#973825");
   line("M-52 16Q-29 34 0 23Q26 30 39 15",gold,4);
   for(const x of [-42,29])mirror(x,11,7);
   band("M-44-34Q-18-23 22-39",night,12);band("M-42-37Q-14-28 21-42",gold,4)
  })
 }
 return {head,bow,string,kit,cape,robe,shoulder,bracer,leg,shield,backKit,weapon,horse,fingers:gripFor(u,act,f)?fingers:null}
}
})();
