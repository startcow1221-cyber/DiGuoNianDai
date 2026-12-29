const uniformColors=['#287dcc','#cd3934','#dfaa25','#399754','#8955be','#de7023','#cb5393','#e7e8da'];
// 原创角色绘制。以双足中点为原点，单位为设计像素，角度使用度。
const baseClips={idle:["待机",1.8,true],move:["行军",.84,true],attack:["出击",.78,false],hit:["受击",.46,false],death:["阵亡",1.12,false]};
const joints={root:"重心",chest:"上身",head:"头部",arm:"前肩",elbow:"前肘",hand:"手腕",back:"后肩",wrist:"后肘",leg:"前髋",knee:"前膝",far:"后髋",shin:"后膝",gear:"兵器"};
const rad=Math.PI/180;
function poseFor(u,act,f){
 const cycle=f*Math.PI*2,s=Math.sin(cycle),c=Math.cos(cycle),run=running(act),riding=u.horse;
 const swing=run&&!riding?s:0;
 const pulse=(center,width)=>Math.exp(-(((f-center)/width)**2));
 const wind=firing(act)?pulse(.23,.16):0, strike=firing(act)?pulse(.54,.14):0;
 const hurt=act==="hit"?Math.sin(Math.PI*f):0,fall=act==="death"?Math.min(1,f*1.5)**2:0;
 const bob=run?Math.abs(c)*(riding?6:5):0;
 const bow=u.weapon==="bow",pole=["spear","halberd","hoe","ge","lance"].includes(u.weapon);
 const p={
 root:[-24*fall+12*strike-7*hurt,(riding?-137:-77)-bob+fall*(riding?125:65),-86*fall],
 chest:[0,-1.6*s,run?7:1+11*strike-9*wind-11*hurt],
 head:[0,-89,-3+2*s-6*strike-12*hurt],
 arm:[-22,-42,13-24*swing-42*strike-15*wind],elbow:[0,29,bow?-92:-75-39*wind+9*strike],hand:[0,27,0],
 back:[21,-43,-38+20*swing+32*strike],wrist:[0,26,-37-22*wind],
 leg:[-12,0,riding?-33:13+32*swing],knee:[0,33,riding?52:-12-35*Math.max(0,-c)*(run?1:0)],
 far:[12,0,riding?-25:-13-32*swing],shin:[0,33,riding?46:12-35*Math.max(0,c)*(run?1:0)],
 gear:[0,0,(pole?48:52)+strike*(pole?39:61)-wind*55+3*s]
 };
 if(bow){
  p.arm[2]=-29+wind*34;p.elbow[2]=-67-wind*25;
  p.back[2]=-72;p.wrist[2]=-32
 }
 // 双手握杆时，依据前手位置及枪杆朝向求后臂两节角度。
 specialize(p,u,act,f);if(u.side==="CHU")chuPose(p,u,act,f);
 // Adjust the torso and weapon before solving the two-handed grip.
 if(act==="idle"||act==="brace"||act==="guard"){
  p.chest[1]-=2.8*s;
  p.chest[2]+=1.7*c;
  p.head[2]+=2.8*s;
  if(act==="idle"&&!riding){
   p.root[0]+=2.6*c;
   p.arm[2]+=3*c;
   if(pole)p.gear[2]-=8+5*c;
  }
 }
 if(act==="move"&&!riding){
  p.chest[2]+=2.6*s;
  if(pole&&u.weapon!=="hoe")p.gear[2]-=15+5*c;
 }
 if(act==="withdraw"){
  p.chest[2]=riding?21:18+4*s;
  p.head[2]=-5-8*Math.max(0,c);
  if(!riding){p.leg[2]+=8*s;p.far[2]-=8*s}
  if(pole)p.gear[2]=30+9*s;
 }
 if(pole||u.weapon==="banner"){
  const a=p.arm[2]*rad,b=a+p.elbow[2]*rad,w=(p.gear[2]-p.chest[2])*rad;
  const grip=u.weapon==="banner"?34:u.weapon==="hoe"?47:58;
  const x=-43-29*Math.sin(a)-27*Math.sin(b)+grip*Math.sin(w);
  const y=1+29*Math.cos(a)+27*Math.cos(b)-grip*Math.cos(w);
  const d=Math.min(50,Math.max(2.1,Math.hypot(x,y)));
  p.back[2]=(Math.atan2(-x,y)+Math.acos(Math.min(1,(d*d+100)/(52*d))))/rad;
  p.wrist[2]=-Math.acos(Math.max(-1,Math.min(1,(d*d-1252)/1248)))/rad;
 }
 for(const k of Object.keys(joints)){
  if(!u.bones[k]&&!u.frames[act]?.[k])continue;
  const base=u.bones[k]||[0,0,0], keys=u.frames[act]?.[k]||[];
  const next=keys.findIndex(a=>a[0]>=f);
  const a=next<0?keys.at(-1):keys[next-1],b=keys[next];
  const t=(f-(a?.[0]||0))/Math.max(.00001,(b?.[0]??1)-(a?.[0]||0)),v=t*t*(3-2*t);
  for(let i=0;i<3;i++)p[k][i]+=base[i]+(a?.[i+1]||0)*(1-v)+(b?.[i+1]||0)*v;
 }
 return p;
}
// Reuse outlines shared by armour, clothing and equipment; dynamic paths
// such as bowstrings must not grow the cache for the life of the editor.
const outlineCache=new Map();
function paint(g,u,act,f,debug=false,chosen="",captureJoints=true){
 const ink="#302126",gold="#eab869",light="#ffe7a1",bronze="#99603a",hair="#302333",skin=u.skin,red=u.cloth,steel=u.armor,shade="#172335",shine="#ffffff50";
 const level=u.tier||1,qin=u.side==="QIN";
 const pose=poseFor(u,act,f),points={},matrix={};
 const start=g.getTransform(),inv=start.inverse();
 const path=(d,fill,line=ink,w=2)=>{
  let p=outlineCache.get(d);
  if(!p){
   p=new Path2D(d);
   if(outlineCache.size<1024&&!debug&&!d.includes("."))outlineCache.set(d,p);
  }
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(p)}
 };
 const line=(d,color=ink,w=1.6)=>path(d,null,color,w);
 const oval=(x,y,a,b,color,edge=ink,w=2)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=color;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}};
 function local(x,y,deg,fn){g.save();g.translate(x,y);g.rotate(deg*rad);fn();g.restore()}
 function joint(k,fn){
  if(!captureJoints&&!debug){local(...pose[k],fn);return}
  matrix[k]=inv.multiply(g.getTransform());
  local(...pose[k],()=>{const m=inv.multiply(g.getTransform());points[k]=[m.e,m.f];fn()})
 }
 const grad=(a,b,x=-30,y=30)=>{const z=g.createLinearGradient(x,0,y,10);z.addColorStop(0,a);z.addColorStop(1,b);return z};
 g.save();g.lineJoin=g.lineCap="round";
  const chu=u.side==="CHU"?chuArt(g,u,act,f,{path,line,oval,local,grad}):null;
 function crest(){
  if(u.helm==="knot"){
   if(u.role==="worker"){
    for(let i=0;i<4;i++)oval(-35,-9+6*i,5,5,hair,bronze,1);
    path("M-41-23Q-29-50-5-51Q23-44 44-24L52-16Q3-10-54-14Z","#c79450");
    line("M-49-18Q4-15 48-20",bronze,3);
    for(let i=-2;i<=2;i++)line("M-5-48L"+(i*17)+"-21","#976335");
    if(level>1)path("M-36-30Q0-25 35-29L41-23L-43-24Z",red);
    if(level===3)line("M-47-16L48-18",light,3);
   }else if(["drummer","medic"].includes(u.role)){
    path("M-38-18Q0-25 38-17L39-8Q0-13-39-8Z",red);
    if(level>1)path("M-36-17L-68-28L-57-18L-76-10L-37-10Z",red);
    if(level===3)path("M-37-23L-25-45L6-42L15-21Z",steel);
    if(u.role==="medic")path("M-7-13Q-5-31 8-28Q8-16-7-13","#47956d")
   }
   return
  }
 }
 // 秦俑造型。偏髻、盘辫、骑士系带圆帽、分片缀甲与交领战袍。
 function qinHead(){
  const cord="#bd4028",charcoal="#24232b";
  path("M-38 9Q-53-27-23-40Q10-55 35-24L39-13Q20-18 6-19L-13-15L-20 12L-26 7L-29-3Z",charcoal);
  for(let i=0;i<6;i++)line("M"+(32-i*8)+" "+(-18+i*.35)+"Q"+(8-i*5)+" -36 -24 -36","#64504a",1.6);
  if(u.horse){
   path("M-40-13Q-42-49-6-51Q27-53 39-19L38-14Q10-23-40-9Z",grad("#211f24","#665347"));
   line("M-5-49Q14-42 19-19M-6-49Q-23-36-22-15",charcoal,2);
   path("M-41-18Q-9-28 39-20L41-12Q9-19-42-8Z",level===1?bronze:steel);
   path("M-39-12L-21-17L-23 8L-36 15L-42 7Z",charcoal);
   line("M-30 7Q-12 36 17 35",charcoal,4);
   line("M-30 7Q-12 36 17 35",level===1?bronze:cord,1.5);
   oval(-31,1,5,5,bronze);oval(-31,1,2,2,light,null);
   if(level>1)line("M-40-12Q-8-21 39-15",cord,3);
   if(level===3)for(let i=-2;i<=2;i++)oval(i*14,-20+i*i*.7,2,2,gold,null);
   return
  }
  const cap=["guard","elite"].includes(u.role);
  if(cap){
   path("M-36-10L-46-52L-40-63L-18-57L-6-37L28-28L37-16L-6-20Z",grad("#171d27",steel));
   line("M-38-15L-40-54L-21-49L-13-31",cord,3);
   path("M-40-11Q-13-25 36-20L40-12Q2-17-39-3Z",charcoal);
   if(level>=2)line("M-40-8Q-12-20 36-15",cord,3);
   if(level===3)path("M-39-38L-29-48L-20-38L-29-28Z",gold);
   if(u.role==="guard"){
    path("M-37-4L-20-10L-22 16L-36 19Z",steel);
    line("M-35 3L-23 1M-35 12L-23 9",cord,2);
   }
  }else{
   // 高束发结，两道辫股反向盘绕。
   const bx=u.helm==="knot"?-18:-24;
   local(bx,-45,-14,()=>{
    path("M-14 8Q-24-8-13-22Q-3-29 11-23Q23-11 10 9Z",charcoal);
    for(let i=0;i<4;i++)line("M-14 "+(-15+5*i)+"q14 8 28-1","#74594b",2);
    path("M-16 4L13 0L14 7L-16 11Z",cord);
    line("M-9-21Q1-13 9-23",bronze,2);
    if(level>1){line("M-23-6L22-14",bronze,3);oval(-22,-6,3,3,gold)}
   });
   if(level===3)path("M-34-39L-69-53L-50-39L-75-33L-39-30Z",cord);
   if(u.helm==="qin")path("M-42-19Q-1-30 36-18L38-12Q0-17-40-7Z",level===3?cord:steel);
  }
  for(let i=0;i<6;i++)local(-37-i*.7,-30+6*i,28*(i%2?1:-1),()=>oval(0,0,6,4,charcoal,"#80604b",1.4));
  oval(-40,6,4,4,cord,ink,1);
  if(level>1||cap){
   path("M-27 13Q-8 30 13 32L27 29L21 37L10 40L-6 34Z",charcoal);
   line("M14 18Q9 17 1 22M17 18L26 21",charcoal,2.3)
  }
 }
 function laced(x,y,n,m,w,h){
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const a=x+j*w,b=y+i*h;
   path("M"+a+" "+b+"h"+w+"v"+(h-1)+"l-2 2h-"+(w-4)+"l-2-2Z",i%2?steel:"#353943",ink,1.1);
   line("M"+(a+1)+" "+(b+2)+"h"+(w-3),shine,1);
   if(i)line("M"+(a+2)+" "+(b-2)+"l2 5m1 0l2-5","#db5a37",1.6);
  }
 }
 function robe(){
  const fabric=u.uniform||red;
  const bottom=u.horse?7:29;
  path("M-23-44L23-44L22-9L"+(u.horse?25:35)+" "+bottom+"H-"+(u.horse?25:35)+"L-23-7Z",u.uniform||(u.coat==="fabric"?steel:red));
  line("M-30 "+(bottom-5)+"H31",hair,3);
  path("M-24-51L23-51L20-10L-20-9Z",fabric);
  line("M22-49L-16-12M-19-53L21-16",hair,8);
  line("M22-49L-16-12M-19-53L21-16","#eed5a9",3);
  if(u.coat==="scale"){
   const h=u.horse?3:level===3?6:5;
   laced(-24,-34,level===3?6:4,h,level===3?8:12,9);
   line("M-23-37H23M-24 "+(-32+h*9)+"H24","#8a3328",2);
  }
  if(u.coat==="plate")for(let y=-36;y<0;y+=9)line("M-23 "+y+"h46",bronze,7);
  path("M-27-11H26V-2H-26Z",hair);
  path("M-2-11H13L10-3H-2Z",bronze);line("M2-7H9",gold,2);
  if(level>=2)path("M14-4L23-4L29 28L21 23L19 30Z","#ae3323")
 }
 function qinShield(){
  const rim=level===1?"#aa6a42":"#ab3724";
  path("M-27-29L-13-44L0-36L13-44L27-29L25 33L0 43L-25 33Z",rim);
  path("M-23-27L-13-38L0-30L13-38L23-27L20 29L0 38L-20 29Z",level===1?"#895738":"#222c32");
  line("M0-30V37",bronze,4);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   line("M3-14L16-27L16-16L10-10L16-6L4 5M3 15L15 7L15 24L6 28",level===3?gold:"#ca5634",3);
   if(level===3)line("M6-5L12-1L6 4M8 17L11 21",light,2);
   g.restore()
  }
  oval(0,3,4,6,bronze)
 }
 function horseKit(){
  const heavy=u.role==="lancer";
  if(level>=2||heavy){
   path("M31-25L59-47L75-25L63 17L44 32L22 11Z",heavy?steel:red);
   line("M29 5L43 25L59 14L68-17",gold,3)
  }
  if(heavy||level===3){
   path("M-63-18Q-45-32 8-14L7 19L-19 37L-58 22L-76 11Z",steel);
   for(let i=0;i<4;i++)line("M-63 "+(i*8-13)+"l32 9",gold,1.8);
   path("M58-66L88-82L105-58L90-62L73-43Z",steel);
   line("M65-66L87-76L99-61",gold,3)
  }
  if(heavy&&level===3)path("M-64-6L-18 9L-27 44L-44 32L-68 38Z",steel);
  if(heavy&&level>=2)for(let i=0;i<4;i++)path("M"+(39+6*i)+" "+(-23-4*i)+"l6 0l-2 33l-6 4Z",steel,ink,1)
 }
 function backKit(){
  if(["bow","cross","siegeBow","repeat"].includes(u.weapon)){
   local(-32,-36,-23,()=>{
    for(let i=0;i<level+2;i++){const x=i*4-8;line("M"+x+" 0v-56",bronze,2);path("M"+x+"-52l-3-10l6 2Z",light)}
    path("M-11-34H11L8 17H-9Z",hair);line("M-11-31H10M-9 10H8",gold,3);
   })
  }
  if(u.role==="worker"&&level===3){path("M-52-62L-58-75L-40-82L-36-73Z",steel)}
  if(u.role==="scout"){
   path("M-32-32L-78-61L-67-45L-85-47L-36-23Z",red);
   if(level>=2)path("M-28-50L-65-34L-58-27L-28-40Z",gold)
  }
  if(["medic","worker"].includes(u.role)){
   if(level>1||u.role==="medic"||act==="carry"){
    path("M-53-47L-25-48L-20-4L-54-2Z",u.role==="medic"?"#845337":"#b88345");
    line("M-53-35H-24M-48-45V-5M-34-46V-5",gold,2);
    if(level===3||act==="carry")for(let i=0;i<3;i++)line("M"+(-50+i*8)+"-48l-10-24",bronze,6)
   }
   if(u.role==="medic")for(let i=-1;i<=1;i++)local(-42,-44,i*26,()=>path("M0 0Q-11-10 0-25Q10-12 0 0","#60a16b"))
  }
 }
 function kit(){
  
  
  if(u.role==="medic"){
   path("M-19-44L-8-44L26-4L19 0Z","#ece5c3");
   path("M14-13H38V9H14Z","#ece1b2");path("M19 4Q16-10 31-9Q31 3 19 4","#377d59")
  }
  if(u.role==="drummer")local(37,-9,9,()=>{
   g.scale(.76+level*.14,.76+level*.14);
   path("M-25-15Q-32 7-24 21Q0 34 25 20Q32 4 26-15Z",red);
   oval(0,-15,27,11,"#ffdda1");line("M-25 16Q0 28 26 15",gold,4);
   for(let i=-2;i<=2;i++)oval(i*11,-2-Math.abs(i)*2,2,2,gold,ink,1);
   if(level===3)path("M0 1L9 10L0 18L-9 10Z",gold)
  })
 }
 function specialWeapon(){
  const k=u.weapon;
  if(act==="carry"){path("M-12-42H31L38-8L-12 0Z","#ba894e");line("M-7-39L31-9M26-39L-6-5",bronze,3);return true}
  if(["build","repair","mine"].includes(act)){
   line("M0 9V-57",bronze,7);
   path(act==="mine"?"M-27-50Q0-78 30-50L5-56L-4-56Z":"M-16-68H18V-49H-16Z",steel);return true
  }
  if(act==="reap"){line("M0 7V-42",bronze,7);path("M-4-41Q40-56 28-19Q21-41 1-33Z","#c6d3cb");return true}
  if(k==="mallet"){line("M0 0V-41",bronze,6);oval(0,-41,7,7,gold);return true}
  if(k==="herb"){
   if(act==="dress"){path("M-6-26H7V-3H-6Z",light);oval(0,-28,7,4,"#fff0cc")}
   else for(let a=-1;a<=1;a++)local(0,-3,a*34,()=>path("M0 0Q-13-10 0-31Q13-12 0 0","#68ac6e"));
   return true
  }
  if(k==="cross"||k==="siegeBow"){
   const big=k==="siegeBow",shot=act==="attack"&&f>.53;
   g.scale((big?1.14:.88)+level*.06,(big?1.15:.82)+level*.07);
   path("M-6 19L-5-79L4-84L7 19Z",bronze);
   path("M-34-48Q-24-80 0-68Q24-80 34-48L22-60L0-58L-22-60Z",steel);
   line("M-33-49L0 "+(shot?-53:act==="load"?-52+f*43:-9)+"L33-49",ink,2);
   if(!shot){line("M0-10V-97",light,3);path("M-5-93L0-107L5-93Z","#cedfe2")}
   if(big)line("M-34-41L0-54L34-41",gold,4);
   line("M-6-23H6M-5-17H6",gold,3);return true
  }
  if(k==="blade"){g.scale(1.35,1.08);path("M-4-16L-2-95L4-110L9-26Z",gold)}
  if(k==="knife")g.scale(.84,.61);
  if(k==="sword")g.scale(.74+level*.12,.68+level*.13);
  return false
 }

 function face(){
  // 侧转脸，深浅两层发束，眼白、瞳仁和眉弓分开。
  path("M-35 8Q-47-29-16-39Q15-49 34-22L35 9L21 24L-19 28Z",hair);
  path("M-21-22Q15-39 34-13L36 5L40 11L36 14Q36 31 17 34Q-9 35-24 16L-29-2Z",grad("#cb7448",skin,-30,1),ink,2.5);
  path("M-23-14Q4-4 36-12L35-22L-18-26Z","#70312246",null);
  path("M-25 0Q-40-9-36 7Q-34 17-23 14",skin);
  line("M-31 7Q-29 1-26 8","#a25a3f");
  path("M-32-16Q-16-30 10-23Q0-14-14-10L-19 10L-24 6L-26-3Z",hair);
  const blink=act==="death"&&f>.28||act==="hit"&&f<.4||act==="idle"&&f>.92&&f<.98;
  for(const [x,scale] of [[4,1],[29,.64]])local(x,4,0,()=>{
   g.scale(scale,1);
   if(!blink){
    path("M-9-3Q-2-5 7-1Q8 9 0 9Q-7 8-9-3","#fff6dc",ink,1.3);
    oval(2,2,4.8,6,"#3c2524",ink,1);oval(3,1,2.8,4,ink,null);oval(1,-1,1.5,1.5,"#fff",null);
   }else line("M-8 2Q0 6 7 2",ink,2.5);
   line("M-10-4L7-1",ink,2.2);
   line(scale===1?"M-12-11Q-3-9 8-5":"M-9-6L6-11",hair,3.5);
  });
  path("M19 6L23 13L18 14","#c9794d",null);line("M18 14L22 13","#995138",1);
  oval(-4,15,7,3,"#d4553948",null);
  line("M9 23Q15 20 23 22",ink,1.9);
  if(u.beard){
   path("M-18 13Q-6 28 10 29L26 27L30 22Q30 40 12 47L13 42L3 45Q-13 35-18 13",hair);
   path("M16 18Q4 16 0 24L15 21L27 23Q24 17 16 18",hair,ink,1);
   line("M2 33L9 39M16 33L15 40","#936349");
  }
  if(chu&&u.helm!=="rome"){chu.head();return}
  if(qin&&u.role!=="worker"&&u.helm!=="rome"){qinHead();return}
  if(u.helm==="knot"){
   oval(-15,-42,17,13,hair);path("M-31-39L0-43L1-37L-30-32Z",gold);
   path("M-36-4Q-44-35-12-39Q25-46 39-17Q12-16 1-23Q-8-12-36-4",hair);
   line("M-30-16Q-21-30-1-32M-21-15Q-6-22 0-28M9-30Q22-29 29-22","#73504a",2);
   path("M-37-16Q-4-24 36-16L38-9Q-3-16-36-7Z",red);
  }else if(u.helm==="rome"){
   path("M-27-32Q-28-54 2-57L7-37Z",gold);
   path("M-55-33Q-46-80 22-68L30-47Q-8-57-39-26Z",red);
   for(let i=0;i<6;i++)line("M"+(-45+i*12)+" "+(-46-i*4+Math.max(0,i-3)*5)+"l4 9",shine,2);
   path("M-46 0L-40-12Q-36-48 0-47Q33-48 39-18L44-11L-25-9L-34 2Z",grad(bronze,gold));
   path("M-35-15Q-2-22 42-15L44-9Q3-14-32-8Z",light);
   path("M-35-7L-13-9L-11 14L-3 23L-13 32L-34 15Z",gold);
   line("M-28-2L-26 13L-13 24",bronze,3);oval(-23,0,4,4,light);
  }else{
   path("M-35-14Q-40-42-8-49Q24-48 37-21L39-12L-32-5Z",grad(shade,steel));
   path("M-6-45Q-34-61-65-32L-46-37L-56-27Q-28-42-8-38Z",red);
   path("M-14-43L-9-55L-1-55L4-45L27-23L14-20Z",gold);
   path("M-36-18Q-3-27 39-19L43-12L-32-9Z",steel);
   line("M-34-11Q5-19 41-13",gold,3);
   path("M-39-13L-20-11L-15 14L-6 26L-33 30L-45 24Z",steel);
   for(let y=-4;y<24;y+=9){line("M-38 "+y+"l19 2",shade,3);oval(-31,y+4,1.6,1.6,gold,null)}
   path("M12-18L21-27L27-17L20-10Z",gold);oval(20,-18,2,3,red,null);
  }
 }
 function leg(far){
  joint(far?"far":"leg",()=>{
   path("M-11-3Q-15 17-9 36L9 36Q15 11 11-4Z",far?shade:steel);
   joint(far?"shin":"knee",()=>{
    if(chu){path("M-9-6L9-7L8 24L18 29L23 24L22 35L-10 35Z",hair);line("M-9 1L8-1M-8 6L8 4",red,3);line("M-9 33L20 33L22 26",gold,1.7);return}
    if(qin&&!u.horse){
     path("M-11-5L10-5L7 24L-8 24Z","#564b41");
     line("M-9 0L8 4L-7 9L8 14L-7 19","#cfb68f",2.6);
     path("M-9 23L8 22L13 29L22 26L20 35L-10 35Z",hair);
     line("M-8 33H18L21 29","#b48958",2);return
    }
    path("M-9-1L10-3L7 27L-7 28Z",hair);
    path("M-9 3L9 0L8 16L-7 19Z",steel);
    line("M-8 6L9 3M-7 13L8 10",gold,2);
    path("M-8 22L7 21L12 28Q23 28 21 35L-9 35Z",hair);line("M-7 32L19 32",bronze,2);
    oval(0,0,10,7,far?shade:steel);line("M-6-2L5-4",shine);
   })
  })
 }
 function shield(){
  if(u.shield==="none")return;
  const m=inv.multiply(g.getTransform());
  local(2,3,-Math.atan2(m.b,m.a)/rad-7+pose.root[2],()=>{
   if(chu){if(u.shield==="round")g.scale(.83,.87);chu.shield();return}
   if(qin){if(u.shield==="round")g.scale(.88,.86);g.scale(.65+.16*level,.62+.2*level);qinShield();return}
   if(u.shield==="round"){
    oval(0,0,30,36,gold);oval(0,0,25,31,red);
    for(let i=0;i<8;i++)local(0,0,i*45,()=>path("M0-24L5-10L0-6L-4-10Z",gold,ink,1));
    oval(0,0,9,10,steel);oval(-2,-3,3,4,shine,null)
   }else{
    path("M-23-34L0-42L25-35L28 23L4 42L-23 28Z",gold);
    path("M-19-30L0-36L20-31L23 20L3 35L-18 24Z",u.helm==="rome"?red:steel);
    path("M-14-22L0-12L15-24L7-5L18 5L8 3L2 24L-6 3L-15 8L-7-5Z",gold);
    oval(1,-1,7,8,bronze);oval(0,-3,4,4,light,null);
   }
  })
 }
 function weapon(){
  if(chu&&chu.weapon())return;
  if((qin||chu)&&specialWeapon())return;
  if(u.weapon==="none"||u.weapon==="bow")return;
  const pole=["spear","halberd","hoe","ge","lance"].includes(u.weapon);
  if(pole){
   if(qin)g.scale(1+(level-1)*.1,.84+.065*level);
   path("M-3 80L-3-116L3-116L3 80Z","#8f4830");
   line("M1 72V-115",gold,1);
   if(qin&&u.weapon!=="hoe"){
    path("M-5-112L-3-126H3L5-112Z",bronze);
    if(u.weapon!=="ge")path("M0-152L8-127L0-118L-8-127Z","#b6b37b");
    if(["ge","halberd"].includes(u.weapon)){
     path("M-13-117L44-122L27-108L8-107L5-88L-4-90L-4-110H-13Z","#b69b59");
     line("M1-114L33-118M1-110V-94",light,1.8);
    }
    line("M-4-107H5M-4-101H5M-4 62H5","#c53f29",4)
   }else if(u.weapon==="hoe")path("M-6-117L31-112L25-98L-6-107Z","#849398");
   else{
    path("M0-148L9-119L0-109L-8-119Z","#e1f3ec");
    path("M0-144L6-119L0-113Z","#769098",null);
    path("M-4-112Q-23-117-32-92L-15-102L-18-94L3-108Z",red);
    if(u.weapon==="ge")path("M-3-113L40-109L19-98L22-105L-14-105Z",gold);
    if(u.weapon==="lance")path("M-6-110L-46-101L-23-96L-43-83L-2-92Z",red);
    if(u.weapon==="halberd")path("M0-114Q23-109 22-130Q37-109 18-87L18-103L0-106Z","#d6e5dc");
   }
   path("M-5-114H5V-106H-5ZM-5 75H5V83H-5Z",gold);
  }else{
   if(qin){
    path("M-4 18H4V-19H-4Z",hair);oval(0,19,8,3,bronze);
    path("M-7-15L-5-87L0-106L6-87L7-15Z","#ccc285");
    path("M0-103L5-85L6-15H0Z","#7a8a72",null);
    path("M-12-17L0-22L13-17L11-11H-11Z",bronze);
    line("M-3 4H3M-3 10H3",gold,2);return
   }
   path("M-4 21H4V-17H-4Z",hair);
   path("M-6-14L-5-88L2-102L7-88L6-14Z","#e6eee5");
   path("M1-98L5-87L4-17L0-17Z","#839ba3",null);
   path("M-16-21Q0-14 15-21L14-12L0-9L-15-12ZM-6 17H6V24H-6Z",gold);
  }
 }
 let bowGrip;
 function arm(rear){
  joint(rear?"back":"arm",()=>{
   path("M-10 0L11-4L10 28L-10 29Z",u.uniform||red);
   joint(rear?"wrist":"elbow",()=>{
    path("M-9-2L10-1L8 25L-7 24Z",steel);
    line("M-8 3L9 5M-7 16L9 18",gold,3);
    function fist(){
     if(rear&&u.weapon==="mallet"){
      line("M0 0L-8-29",ink,6);oval(-8,-29,6,6,gold)
     }
     if(rear&&u.weapon==="bow"){
      if(qin||chu)g.scale(.83+.09*level,.83+.09*level);
      const m=inv.multiply(g.getTransform());
      local(0,0,-Math.atan2(m.b,m.a)/rad,()=>{
       line("M-10-54Q35-20 0 0Q34 22-10 54",ink,7);
       line("M-10-54Q35-20 0 0Q34 22-10 54",gold,3);
       if(chu){line("M-10-54L-20-55M-10 54L-20 55",red,5);line("M-6-45Q10-21-2-8",red,2)}
       bowGrip=inv.multiply(g.getTransform());
       
      });
     }else if(rear){shield();if(u.shield!=="none")return}
     else if(u.weapon==="bow"&&bowGrip){
      const hand=inv.multiply(g.getTransform());
      const handInBow=bowGrip.inverse().multiply(hand);
      const x=chu?handInBow.e:hand.e-bowGrip.e,y=chu?handInBow.f:hand.f-bowGrip.f,loose=firing(act)&&f>.52&&f<.9;
      g.save();g.setTransform(start.multiply(bowGrip));
      line("M-10 -54L"+(loose?"-10 0":x+" "+y)+"L-10 54",hair,1.3);
      if(!loose){line("M"+x+" "+y+"L43 0",hair,2.6);path("M42-4L55 0L42 4Z",steel);chu?.fire()}
      g.restore();
     }
     else joint("gear",()=>{
      const m=inv.multiply(g.getTransform());
      local(0,0,pose.gear[2]-Math.atan2(m.b,m.a)/rad+pose.root[2]+pose.hand[2],weapon);
     });
     oval(0,0,9,10,skin);line("M-5 2L-2 5M0 1L3 5","#a85e46",1.2);
    }
    if(rear)local(0,24,0,fist);else joint("hand",fist);
   });
   if(chu){chu.shoulder();return}
   if(qin){
    if(u.coat==="scale"&&!u.horse){
     path("M-15-8L10-11L16 16L-16 18Z",steel);
     laced(-15,-9,3,level===3?4:3,10,8);
     if(u.role==="guard"){path("M-21-13L9-15L20-1L-20 5Z",steel);line("M-18 1L15-4","#bd4028",3);if(level>=2)laced(-21,4,4,level,10,8)}
    }else{
     path("M-14 14L-11-8Q0-14 10-7L14 14Z",red);
     line("M-13 9L14 9",hair,4);
    }
    return;
   }
   path("M-16 8Q-14-17 4-13Q13-10 15 6L9 16L-14 16Z",grad(shade,steel,-17,9));
   line("M-14 10L12 10M-9 0L10 0",gold,2);
   if(qin&&level===3)path("M-17 3L-14-9L0-16L15-7L17 0L1-6Z",gold);
  });
 }
 function horse(){
  const hide=u.horseColor;
  local(0,-98,0,()=>{
   if(act==="death")g.globalAlpha=Math.max(0,1-f/.72);
   const stride=Math.sin(f*2*Math.PI),canter=running(act);
   const swish=canter?14+11*stride:act==="idle"?18*Math.max(0,stride)**2:0;
   local(-56,-12,swish,()=>local(56,12,0,()=>{
    path("M-52-16Q-95-37-107 24L-122 43Q-91 39-80 16L-83 34Q-65 26-62 1Z",hair)
   }));
   function hoof(x,index){
    const phase=f*2*Math.PI+index*Math.PI*.59,canter=running(act);
    local(x,16,canter?Math.sin(phase)*30:0,()=>{
     path("M-14-10Q-14 22-5 42L8 40L12-6Z",hide);
     local(0,37,canter?Math.max(0,Math.cos(phase))*42:0,()=>{
      path("M-7-6L7-4L6 37L-4 37Z",hide);
      path("M-6 31L7 31L14 43L-7 43Z",hair);line("M-5 29L7 29",gold,4);
     });
    })
   }
   hoof(-36,0);hoof(49,1);
   path("M-68 8Q-77-36-26-28L30-24Q59-35 68-78L98-71L83-13Q76 44 20 38L-36 34Q-64 36-68 8",grad(hide,"#663531",-60,75));
   path("M33-34Q41-83 86-88L72-64L57-31Z",hair);
   local(78,-64,canter?stride*7:act==="idle"?3+6*stride:0,()=>{
    path("M-11-5L-12-31L0-20L12-33L12-16Q23-13 39 28L30 39L18 35L4 18L-16 15Z",hide);
    path("M14 26L35 19L41 30L34 40L19 37Z","#e2aa76");
    oval(32,30,3,2,ink);oval(11,1,4,5,hair);oval(12,0,1,2,"white",null);
    line("M-12-8L13 23L34 16M16 27Q-32 54-68 2",hair,4);
    line("M-9-8L14 23L34 16",gold,2);
   });
   hoof(-52,2);hoof(31,3);if(qin)horseKit();else if(chu)chu.mount();
   path("M-46-30L29-30L26 18L-10 29L-48 14Z",red);line("M-43 9L-10 23L22 14",gold,3);
   path("M-34-34Q0-25 27-40L28-23L-36-21Z",hair)
  })
 }
 if(u.horse && !(act==="death"&&f>.72))horse();
 joint("root",()=>{
  if(qin||chu)backKit();
  if(qin&&u.cape)path("M-14-46L-65-28L-50-29L-73-13L-50-15L-21-36Z",red);else if(u.cape)path("M-15-46Q-48-35-61 9L-83 38L-57 29L-60 38Q-34 33-15 8Z",grad(red,"#6a1e27",-55,0));
  leg(true);leg(false);
  joint("chest",()=>{
   arm(true);
   if(chu)chu.robe();else if(qin)robe();else{
   path("M-26-47Q0-62 26-45L21-9L31 19L5 25L0 17L-6 25L-32 18L-22-11Z",grad(shade,steel));
   if(u.coat==="scale"){
    for(let y=-41;y<=10;y+=11)for(let x=-19;x<20;x+=10){
     path("M"+x+" "+y+"h9v7l-4 3l-5-3Z",steel,ink,1);
     oval(x+4,y+3,1,1,gold,null);
    }
   }else if(u.coat==="plate"){
    for(let y=-40;y<=10;y+=10)path("M-22 "+y+"q20 9 44 0v8q-22 9-44 0Z",grad(bronze,gold),ink,1.4);
   }else line("M-21-50L19-20M19-50L-18-13",red,6);
   path("M-25-11Q0-5 24-11L25-1L-26 0Z",hair);
   path("M-6-10H9V0H-6Z",gold);line("M-2-6H5",bronze,2);
   path("M-22-57L21-55L22-47L4-38L-23-45Z",red);
   }
   joint("head",()=>{face();if(qin)crest()});if(qin||chu)kit();chu?.trim();arm(false);
  })
 });
 g.restore();
 if(debug){
  for(const [k,[x,y]] of Object.entries(points)){
   line("M"+matrix[k].e+" "+matrix[k].f+"L"+x+" "+y,"#6affee",1);
   oval(x,y,k===chosen?5:3,k===chosen?5:3,k===chosen?"#ffb546":"#43e6d4","#153b3d",1);
  }
 }
 return {points,matrix};
}
