const BattleArt=(()=>{
// 国家模块在工坊启动前注册。缺省钩子使用通用身体和装备。
const nations=new Map();
function registerNation(id,config){
 if(nations.has(id))throw Error("重复国家 "+id);
 nations.set(id,config)
}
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
 const nationGrip=nations.get(u.side)?.gripFor?.(u,act,f);
 const bow=u.weapon==="bow",pole=!nationGrip&&["spear","halberd","hoe","ge","lance"].includes(u.weapon);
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
 specialize(p,u,act,f);nations.get(u.side)?.pose?.(p,u,act,f);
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
 if(pole||u.weapon==="banner"||nationGrip){
  const a=p.arm[2]*rad,b=a+p.elbow[2]*rad,w=(p.gear[2]-p.chest[2])*rad;
  // 握点以兵器为坐标系，沿杆距离和侧向偏移分别用于握柲、托弩和拉弦。
  const grip=nationGrip?.[0]??(u.weapon==="banner"?34:u.weapon==="hoe"?47:58),offset=nationGrip?.[1]??0;
  const x=-43-29*Math.sin(a)-27*Math.sin(b)+grip*Math.sin(w)+offset*Math.cos(w);
  const y=1+29*Math.cos(a)+27*Math.cos(b)-grip*Math.cos(w)+offset*Math.sin(w);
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
 const level=u.tier||1;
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
 const nation=nations.get(u.side);
 const art=nation?.art?.(g,u,act,f,{path,line,oval,local,grad,backKit,kit,specialWeapon,pose})||{};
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
  if(art.head){art.head();return}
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
    if(art.leg){art.leg(far);return}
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
   if(art.shield){art.shield();return}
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
  if(art.weapon?.())return;
  if(u.weapon==="none"||u.weapon==="bow")return;
  const pole=["spear","halberd","hoe","ge","lance"].includes(u.weapon);
  if(pole){
   path("M-3 80L-3-116L3-116L3 80Z","#8f4830");
   line("M1 72V-115",gold,1);
   if(u.weapon==="hoe")path("M-6-117L31-112L25-98L-6-107Z","#849398");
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
   path("M-4 21H4V-17H-4Z",hair);
   path("M-6-14L-5-88L2-102L7-88L6-14Z","#e6eee5");
   path("M1-98L5-87L4-17L0-17Z","#839ba3",null);
   path("M-16-21Q0-14 15-21L14-12L0-9L-15-12ZM-6 17H6V24H-6Z",gold);
  }
 }
 let bowGrip,supportHand;
 function arm(rear){
  joint(rear?"back":"arm",()=>{
   path("M-10 0L11-4L10 28L-10 29Z",u.uniform||red);
   joint(rear?"wrist":"elbow",()=>{
    path("M-9-2L10-1L8 25L-7 24Z",steel);
    line("M-8 3L9 5M-7 16L9 18",gold,3);
    art.bracer?.(rear);
    function fist(){
     if(rear&&u.weapon==="mallet"&&!art.pairedMallets){
      line("M0 0L-8-29",ink,6);oval(-8,-29,6,6,gold)
     }
     if(rear&&u.weapon==="bow"){
      if(art.bowScale)g.scale(art.bowScale,art.bowScale);
      const m=inv.multiply(g.getTransform());
      local(0,0,-Math.atan2(m.b,m.a)/rad+(art.bowTilt||0),()=>{
       if(art.bow)art.bow();else{
       line("M-10-54Q35-20 0 0Q34 22-10 54",ink,7);
       line("M-10-54Q35-20 0 0Q34 22-10 54",gold,3);
       }
       art.bowTrim?.();
       bowGrip=inv.multiply(g.getTransform());
       
      });
     }else if(rear){shield();if(u.shield!=="none")return}
     else if(u.weapon==="bow"&&bowGrip&&!art.string){
      const hand=inv.multiply(g.getTransform());
      const handInBow=bowGrip.inverse().multiply(hand);
      const x=art.localString?handInBow.e:hand.e-bowGrip.e,y=art.localString?handInBow.f:hand.f-bowGrip.f,loose=firing(act)&&f>.52&&f<.9;
      g.save();g.setTransform(start.multiply(bowGrip));
      line("M-10 -54L"+(loose?"-10 0":x+" "+y)+"L-10 54",hair,1.3);
      if(!loose){line("M"+x+" "+y+"L43 0",hair,2.6);path("M42-4L55 0L42 4Z",steel);art.fire?.()}
      g.restore();
     }
     else if(!bowGrip)joint("gear",()=>{
      const m=inv.multiply(g.getTransform());
      local(0,0,pose.gear[2]-Math.atan2(m.b,m.a)/rad+pose.root[2]+pose.hand[2],weapon);
     });
     if(rear&&art.fingers)supportHand=g.getTransform();
     if(!rear&&supportHand){g.save();g.setTransform(supportHand);art.fingers();g.restore()}
     oval(0,0,9,10,skin);line("M-5 2L-2 5M0 1L3 5","#a85e46",1.2);
    }
    if(rear)local(0,24,0,fist);else joint("hand",fist);
   });
   if(art.shoulder){art.shoulder();return}
   path("M-16 8Q-14-17 4-13Q13-10 15 6L9 16L-14 16Z",grad(shade,steel,-17,9));
   line("M-14 10L12 10M-9 0L10 0",gold,2);
  });
 }
 function horse(){
  const hide=u.horseColor;
  local(0,-98,0,()=>{
   if(act==="death")g.globalAlpha=Math.max(0,1-f/.72);
   const stride=Math.sin(f*2*Math.PI),canter=running(act);
   const swish=canter?14+11*stride:act==="idle"?18*Math.max(0,stride)**2:0;
   local(-56,-12,swish,()=>local(56,12,0,()=>{
    if(art.tail)return art.tail();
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
   if(art.neck)art.neck();else{
    path("M-68 8Q-77-36-26-28L30-24Q59-35 68-78L98-71L83-13Q76 44 20 38L-36 34Q-64 36-68 8",grad(hide,"#663531",-60,75));
    path("M33-34Q41-83 86-88L72-64L57-31Z",hair)
   }
   local(art.horseX??78,art.horseY??-64,canter?stride*7:act==="idle"?3+6*stride:0,()=>{
    path("M-11-5L-12-31L0-20L12-33L12-16Q23-13 39 28L30 39L18 35L4 18L-16 15Z",hide);
    path("M14 26L35 19L41 30L34 40L19 37Z","#e2aa76");
    oval(32,30,3,2,ink);oval(11,1,4,5,hair);oval(12,0,1,2,"white",null);
    line("M-12-8L13 23L34 16M16 27Q-32 54-68 2",hair,4);
    line("M-9-8L14 23L34 16",gold,2);
   });
   hoof(-52,2);hoof(31,3);art.mount?.();
   if(art.blanket)art.blanket();else{
    path("M-46-30L29-30L26 18L-10 29L-48 14Z",red);line("M-43 9L-10 23L22 14",gold,3);
   }
   path("M-34-34Q0-25 27-40L28-23L-36-21Z",hair)
  })
 }
 if(u.horse && !(act==="death"&&f>.72))(art.horse||horse)();
 joint("root",()=>{
  art.backKit?.();
  if(u.cape&&art.cape)art.cape();else if(u.cape)path("M-15-46Q-48-35-61 9L-83 38L-57 29L-60 38Q-34 33-15 8Z",grad(red,"#6a1e27",-55,0));
  leg(true);leg(false);
  joint("chest",()=>{
   arm(true);
   if(art.robe)art.robe();else{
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
   // 长弓与骑弓的上弦从脸后经过。用同一条关节链预取拉弦手的位置。
   if(art.string&&bowGrip)local(...pose.arm,()=>local(...pose.elbow,()=>local(...pose.hand,()=>{
    const hand=bowGrip.inverse().multiply(inv.multiply(g.getTransform()));
    g.setTransform(start.multiply(bowGrip));art.string(hand.e,hand.f,firing(act)&&f>.52&&f<.9)
   })));
   joint("head",()=>{face();art.crest?.()});art.kit?.();art.trim?.();arm(false);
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

// 每行定义兵种、装备、主要动作与额外技能。
const formations={
 worker:["农夫","hoe","挥锄",{mine:["开采",1,true],reap:["收割",1,true],carry:["搬运",1,true],build:["建造",.9,true],repair:["维修",1.2,true]}],
 scout:["斥候","knife","短剑突袭",{look:["瞭望",1.8,true],dash:["疾驰",.6,true]}],
 swordsman:["剑士","sword","挥砍",{stab:["突刺",.69,false]}],
 infantry:["盾剑兵","sword","盾后斩",{guard:["举盾",1.2,true],bash:["盾击",.7,false]}],
 pike:["长矛兵","spear","直刺",{brace:["架矛",1.2,true]}],
 ge:["长戈兵","ge","横扫",{hook:["勾击",1,false]}],
 guard:["重甲兵","halberd","重劈",{breach:["破阵",1,false]}],
 elite:["锐士","blade","突斩",{combo:["连斩",1.1,false]}],
 archer:["弓箭手","bow","放箭",{nock:["取箭",.8,false],aim:["拉弓",1,false]}],
 crossbow:["弩兵","cross","射弩",{load:["装填",1.35,false],sight:["瞄准",1,true]}],
 heavybow:["强弩兵","siegeBow","跪射",{kneel:["跪地架弩",1,false],load:["上弦",1.7,false]}],
 cavalry:["轻骑兵","spear","骑刺",{dash:["突袭",.62,true]}],
 lancer:["重骑兵","lance","冲锋刺击",{charge:["冲锋",.66,true]}],
 rider:["骑射兵","bow","骑射",{gallopShot:["奔射",.85,true]}],
 drummer:["战鼓兵","mallet","击鼓",{roll:["擂鼓",.92,true]}],
 medic:["军医","herb","施药",{dress:["包扎",1.4,true]}]
};
const types=Object.fromEntries(Object.entries(formations).map(([id,v])=>[id,v[0]]));
const weapons={sword:"直剑",knife:"短剑",blade:"锐士剑",spear:"缨枪",ge:"长戈",lance:"骑矛",halberd:"长戟",bow:"角弓",cross:"轻弩",siegeBow:"重弩",hoe:"锄头",mallet:"鼓槌",herb:"药草",none:"空手"};
const ranks=["","新兵","老兵","精锐"];
const roster=[];
for(const [role,[title,weapon]] of Object.entries(formations)){
 for(let tier=1;tier<=3;tier++){
  const heavy=["guard","elite","lancer","heavybow"].includes(role),civil=["worker","medic","drummer"].includes(role);
  const horse=["scout","cavalry","lancer","rider"].includes(role);
  const armor=({worker:["#9c835f","#8a573a","#5d4335"],medic:["#bfc6ac","#91b9a6","#5c9886"],drummer:["#9e5641","#87392c","#69272a"],elite:["#443537","#302b34","#191b29"]})[role]||["#59616a","#364452","#202b39"];
  roster.push({id:"QIN_"+role+"_L"+tier,role,tier,side:"QIN",name:"秦 · "+title+" L"+tier,
   weapon,horse,beard:role==="guard"||role==="medic"&&tier===3,cape:role==="elite"||tier===3&&["scout","lancer","cavalry","guard"].includes(role),
   helm:civil||tier===1&&!heavy?"knot":"qin",coat:civil||tier===1&&!heavy?"fabric":"scale",
   shield:role==="infantry"?(tier===1?"round":"tower"):"none",
   cloth:({worker:"#867342",medic:"#efe1bc",drummer:"#cf5932",scout:"#286867",rider:"#27545a",archer:"#39574d"})[role]||["#913f33","#a32e25","#ce3523"][tier-1],
   armor:armor[tier-1],skin:["#f1b47e","#ffd09c","#e79f6e"][Object.keys(formations).indexOf(role)%3],
   horseColor:({scout:"#c6a379",lancer:"#514247",rider:"#c67c4b"})[role]||"#996140",bones:{},frames:{}});
 }
}
for(const role of ["infantry","pike","archer","cavalry","worker"]){
 const farm=role==="worker",horse=role==="cavalry";
 roster.push({id:"ROME_"+role,name:"罗马 · "+types[role],role,side:"ROME",horse,beard:false,cape:horse,
 helm:farm?"knot":"rome",coat:farm?"fabric":"plate",shield:role==="infantry"?"round":"none",
 weapon:formations[role][1],cloth:"#be382e",armor:farm?"#997453":"#865441",skin:"#efb47d",horseColor:"#a77957",bones:{},frames:{}})
}
function actionsFor(u){
 const row=formations[u.role];
 const duration=({repeater:1.3,banner:1.4,fire:1.06,phoenix:.86,heavybow:1.55,guard:1.1,elite:.62,crossbow:.95,medic:1.3})[u.role]||.78;
 return {...baseClips,attack:[row[2],duration,false],...row[3]};
}
let clips=baseClips;
const running=id=>["move","charge","dash","carry","gallopShot","withdraw"].includes(id);
const firing=id=>["attack","gallopShot"].includes(id);
function specialize(p,u,id,f){
 const r=u.role,cycle=Math.sin(f*Math.PI*2),arc=Math.sin(f*Math.PI),hit=Math.exp(-(((f-.54)/.16)**2));
 const atk=id==="attack";
 if(r==="elite"&&atk)p.chest[2]+=hit*6;
 if(id==="look"){p.head[2]=cycle*12;p.back[2]=-145;p.wrist[2]=-45;p.chest[2]=9}
 if(id==="dash"||id==="charge"){p.chest[2]=17;p.gear[2]=id==="charge"?88:67;p.arm[2]=-22}
 if(id==="stab"||atk&&["pike","cavalry","lancer"].includes(r)){
  p.gear[2]=72+hit*18;p.arm[2]=18-hit*92;p.elbow[2]=-86+hit*70;p.chest[2]=12*hit;
 }
 if(id==="brace"){p.gear[2]=78;p.chest[2]=10;p.root[1]+=8;p.leg[2]=31;p.far[2]=-38}
 if(id==="guard"||id==="bash"){
  const reach=id==="bash"?hit:0;p.back[2]=-92-35*arc;p.wrist[2]=6+37*arc;
  p.root[0]+=reach*25;p.chest[2]=8+reach*15;p.gear[2]=18;
 }
 if(id==="hook"||atk&&r==="ge"){
  p.gear[2]=id==="hook"?54+63*arc:28+113*hit;p.arm[2]=id==="hook"?-53*arc+40*f:26-58*hit
 }
 if(id==="breach"||atk&&r==="guard"){p.gear[2]=42-57*Math.sin(f*6.28)+18*hit;p.chest[2]=19*hit}
 if(id==="combo"){p.gear[2]=65-62*Math.sin(f*12.56);p.arm[2]=-24+38*Math.cos(f*12.56)}
 if(atk&&r==="elite"){p.root[0]+=26*hit;p.gear[2]=38+100*hit}
 if(["build","mine","repair","reap"].includes(id)||atk&&r==="worker"){
  const v=id==="repair"?Math.sin(4*Math.PI*f):cycle;
  p.chest[2]=id==="reap"?38:17+12*v;p.gear[2]=id==="reap"?106+26*v:76+42*v;
  p.arm[2]=-20-20*v;p.elbow[2]=-54+44*v
 }
 if(id==="carry"){p.arm[2]=-35;p.elbow[2]=-82;p.back[2]=-38;p.wrist[2]=-55}
 if(id==="aim"||id==="nock"){p.arm[2]=id==="aim"?-25+f*48:35*arc;p.elbow[2]=-94-45*arc;p.head[2]=6*arc}
 if(["cross","siegeBow"].includes(u.weapon)){
  const crouch=id==="kneel"?f:r==="heavybow"&&["attack","load"].includes(id)?1:0;
  p.root[1]+=crouch*37;p.leg[2]=14+7*crouch;p.knee[2]=-12+90*crouch;p.far[2]=-15-68*crouch;p.shin[2]=12+71*crouch;
  p.arm[2]=-9;p.elbow[2]=-100;p.gear[2]=id==="load"?66+17*arc:id==="move"?58:90-8*hit*Number(atk);
  p.back[2]=-56;p.wrist[2]=-43;
  if(id==="load"){p.back[2]=-104-55*arc;p.wrist[2]=-24-79*arc;p.head[2]=12*arc}
 }
 if(r==="drummer"){
  const beat=id==="roll"?Math.sin(4*f*Math.PI):atk?cycle:0;
  p.arm[2]=-12;p.elbow[2]=-50+beat*32;p.gear[2]=60+beat*39;p.back[2]=-32;p.wrist[2]=-40-beat*36
 }
 if(r==="medic"&&(atk||id==="dress")){
  p.chest[2]=18*arc;p.arm[2]=-24-32*arc;p.elbow[2]=-65+cycle*24;p.back[2]=-56;p.wrist[2]=-34-26*cycle;p.gear[2]=55+cycle*18;
 }
}

const basicHelms={qin:"秦式冠髻",rome:"赤翎铜盔",knot:"束发"};
const basicCoats={scale:"编缀札甲",plate:"叠片铜甲",fabric:"交领布衣"};
const basicWeapons={...weapons};
registerNation("QIN",{name:"秦军",roles:{...types},helms:basicHelms,coats:basicCoats,
 weapons:basicWeapons,helm:"qin",coat:"scale",art:qinArt});
registerNation("ROME",{name:"罗马",sample:true,roles:{...types},helms:basicHelms,coats:basicCoats,
 weapons:basicWeapons,helm:"rome",coat:"plate"});
function qinArt(g,u,act,f,{path,line,oval,local,grad,backKit,kit,specialWeapon}){
 const level=u.tier||1,ink="#302126",gold="#eab869",light="#ffe7a1",bronze="#99603a",hair="#302333",red=u.cloth,steel=u.armor,shine="#ffffff50";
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

 function leg(){
     path("M-11-5L10-5L7 24L-8 24Z","#564b41");
     line("M-9 0L8 4L-7 9L8 14L-7 19","#cfb68f",2.6);
     path("M-9 23L8 22L13 29L22 26L20 35L-10 35Z",hair);
     line("M-8 33H18L21 29","#b48958",2);return
 }
 function shield(){
  if(u.shield==="round")g.scale(.88,.86);
  g.scale(.65+.16*level,.62+.2*level);qinShield()
 }
 function shoulder(){
    if(u.coat==="scale"&&!u.horse){
     path("M-15-8L10-11L16 16L-16 18Z",steel);
     laced(-15,-9,3,level===3?4:3,10,8);
     if(u.role==="guard"){path("M-21-13L9-15L20-1L-20 5Z",steel);line("M-18 1L15-4","#bd4028",3);if(level>=2)laced(-21,4,4,level,10,8)}
    }else{
     path("M-14 14L-11-8Q0-14 10-7L14 14Z",red);
     line("M-13 9L14 9",hair,4);
    }
 }
 function weapon(){
  if(specialWeapon())return true;
  if(u.weapon==="none"||u.weapon==="bow")return false;
  if(["spear","halberd","hoe","ge","lance"].includes(u.weapon)){
   g.scale(1+(level-1)*.1,.84+.065*level);
   path("M-3 80L-3-116L3-116L3 80Z","#8f4830");
   line("M1 72V-115",gold,1);
   if(u.weapon!=="hoe"){
    path("M-5-112L-3-126H3L5-112Z",bronze);
    if(u.weapon!=="ge")path("M0-152L8-127L0-118L-8-127Z","#b6b37b");
    if(["ge","halberd"].includes(u.weapon)){
     path("M-13-117L44-122L27-108L8-107L5-88L-4-90L-4-110H-13Z","#b69b59");
     line("M1-114L33-118M1-110V-94",light,1.8);
    }
    line("M-4-107H5M-4-101H5M-4 62H5","#c53f29",4)
   }else path("M-6-117L31-112L25-98L-6-107Z","#849398");
   path("M-5-114H5V-106H-5ZM-5 75H5V83H-5Z",gold);
  }else{
    path("M-4 18H4V-19H-4Z",hair);oval(0,19,8,3,bronze);
    path("M-7-15L-5-87L0-106L6-87L7-15Z","#ccc285");
    path("M0-103L5-85L6-15H0Z","#7a8a72",null);
    path("M-12-17L0-22L13-17L11-11H-11Z",bronze);
    line("M-3 4H3M-3 10H3",gold,2)
  }
  return true
 }
 function cape(){path("M-14-46L-65-28L-50-29L-73-13L-50-15L-21-36Z",red)}
 return {head:u.role!=="worker"&&u.helm!=="rome"?qinHead:null,crest,robe,leg:u.horse?null:leg,
  shield,shoulder,mount:horseKit,backKit,kit,cape,weapon,bowScale:.83+.09*level}
}

// 楚军独立造型、主动作和技能，沿用原创工坊公共关节。
Object.assign(formations,{
 phoenix:["凤羽卫","blade","凤翼突斩",{dance:["回身连击",1.12,false]}],
 repeater:["连弩兵","repeat","双矢连射",{reload:["换匣",1.22,false]}],
 fire:["火箭兵","bow","火矢齐射",{ignite:["引火",1.1,false],aim:["引弓",.9,false]}],
 banner:["凤旗兵","banner","挥旗",{raise:["举旗",1.25,false],signal:["传令",1.5,true]}]
});
Object.assign(weapons,{repeat:"双矢连弩",banner:"凤旗"});
const chuRoles=["worker","scout","swordsman","infantry","pike","ge","guard","phoenix","archer","crossbow","repeater","fire","cavalry","rider","medic","drummer","banner"];
const chuNames={infantry:"盾剑兵",guard:"重甲兵",phoenix:"凤羽卫",banner:"凤旗兵",repeater:"连弩兵",fire:"火箭兵"};
for(const role of chuRoles){
 const [name,weapon]=formations[role];types[role]=chuNames[role]||name;
 const horse=["scout","cavalry","rider"].includes(role),elite=["phoenix","guard","banner"].includes(role);
 for(let tier=1;tier<=3;tier++){
  roster.push({side:"CHU",role,tier,id:"CHU_"+role+"_L"+tier,name:"楚 · "+types[role]+" L"+tier,
   horse,weapon,beard:role==="guard"||role==="medic"&&tier===3,cape:role==="phoenix"||tier===3&&["cavalry","banner","guard"].includes(role),
   helm:role==="worker"||role==="medic"||tier===1&&!elite?"chuKnot":"chuWing",
   coat:["worker","medic"].includes(role)||tier===1&&!elite?"fabric":"lacquer",
   shield:role==="infantry"?(tier===1?"round":"tower"):"none",
   skin:["#efb27b","#ffce9a","#f2ac76"][chuRoles.indexOf(role)%3],
   armor:({worker:"#95643d",medic:"#296967",drummer:"#642330",guard:"#23202d",phoenix:"#462232"})[role]||["#72372d","#48202a","#261b29"][tier-1],
   cloth:({worker:"#c28c47",scout:"#952d37",medic:"#f0d9a5",rider:"#387576",fire:"#ec531f",archer:"#ac3042"})[role]||["#a83a2c","#cb3523","#dc3721"][tier-1],
   horseColor:({scout:"#c9945e",cavalry:"#8d4231",rider:"#e6c398"})[role]||"#ad6342",bones:{},frames:{}})
 }
}
function chuPose(p,u,id,f){
 const pulse=(at,w)=>Math.exp(-(((f-at)/w)**2)),phase=f*Math.PI*2,s=Math.sin(phase),arc=Math.sin(f*Math.PI);
 if(["spear","halberd","ge"].includes(u.weapon)&&["idle","move","dash"].includes(id))p.gear[2]+=13;
 if(u.weapon==="banner"){
  p.arm[2]=-49+5*s;p.elbow[2]=-51;
  p.gear[2]=id==="attack"?9+23*arc:id==="signal"?16+11*s:id==="raise"?29-24*f:9+3*s;
  // 副手由双臂解算定位到旗杆。
 }
 if(u.weapon==="repeat"){
  const kick=id==="attack"?pulse(.27,.06)+pulse(.53,.06)+pulse(.79,.06):0;
  p.gear[2]=id==="reload"?90-36*arc:88-6*kick;
  p.arm[2]=-11+7*kick;p.elbow[2]=-96;
  p.back[2]=-61-55*(id==="reload"?arc:0);p.wrist[2]=-34-66*(id==="reload"?arc:0);
  p.chest[2]-=kick*6
 }
 if(u.role==="phoenix"&&(id==="attack"||id==="dance")){
  const sweep=id==="dance"?s*2:Math.sin(phase+.35),step=id==="dance"?Math.abs(s):pulse(.51,.18);
  p.root[0]+=step*21;p.root[1]-=step*12;p.chest[2]+=sweep*7;
  p.gear[2]=id==="dance"?60-67*Math.sin(phase*2):55-80*sweep;p.arm[2]=16-58*step
 }
 if(u.role==="fire"&&id==="ignite"){p.head[2]+=15*arc;p.elbow[2]+=45*arc;p.arm[2]-=12*arc}
}
function chuArt(g,u,act,f,{path,line,oval,local,grad,backKit,kit,specialWeapon}){
 const k=u.role,L=u.tier||1,ink="#281724",coal="#301c29",gold="#f2b751",pale="#ffe5a0",jade="#54b8a3",lac=u.armor,red=u.cloth;
 const noble=["phoenix","banner","guard"].includes(k),swift=["archer","rider","scout","fire"].includes(k);
 const wave=Math.sin(f*2*Math.PI);
 function plume(x,y,a,size,fill){
  local(x,y,a,()=>{
   g.scale(size,size);
   path("M0 0Q-11-28-55-54Q-45-32-34-29L-40-30Q-24-7 0 0Z",fill);
   line("M-3-4Q-26-21-47-44",gold,2);
   oval(-32,-33,4,6,gold,ink,1);oval(-32,-33,2,3,jade,null)
  })
 }
 function bird(x,y,size){
  local(x,y,0,()=>{
   g.scale(size,size);
   path("M-5-15Q6-26 12-15L21-11L10-10Q4-4 7 4Q0 23-17 28Q-4 18-6 8Q-30 4-34-19Q-23-7-8-7Q-15-13-17-22Q-6-14-2-13Z",gold,ink,1.8);
   line("M-22-6Q-6 9 1 1Q-5 15-10 18",red,2);
   oval(6,-15,2,2,ink,null);line("M-4 10Q-30 14-31 1Q-33-4-27 1",gold,3)
  })
 }
 function head(){
  const civil=k==="worker"||k==="medic",wing=u.helm==="chuWing";
  path("M-24-19Q-50-32-49 4Q-45 27-65 48Q-38 47-29 28L-30 39Q-13 16-24-19",coal);
  line("M-34-3Q-33 30-52 40","#66404b",2);
  path("M-35-18Q-63-27-84 "+(-6+6*wave)+"Q-55-15-42-4L-76 17Q-57 20-26-6Z",red);
  path("M-34-5Q-48-31-12-43Q23-49 38-20Q12-12-3-25Q-8-15-21-10L-22 7L-29-4Z",coal);
  line("M-29-16Q-15-21-11-36M-5-36Q3-25 24-24","#855248",2);
  oval(-12,-45,15,19,coal);line("M-24-44L1-48",gold,3);
  if(k==="worker"){
   path("M-57-12Q-27-27-6-50Q21-26 53-18Q24-7-57-12Z",grad("#895837","#deae5d"));
   line("M-49-15Q-6-11 49-19",red,3);
   if(L>1)line("M-23-34Q0-31 18-32",coal,4);
   if(L===3)bird(-14,-23,.36);
   return
  }
  if(wing){
   path("M-39-11L-40-47L-25-41L-13-68L5-45L23-51L33-16L0-24Z",grad(ink,lac));
   line("M-37-38L-21-31L-11-57L4-34L22-43L27-20",red,4);
   if(L>1)line("M-31-30Q-14-22-12-47Q-2-28 17-34",gold,2)
  }
  path("M-38-19Q-4-30 37-18L39-12Q7-18-35-8Z",red);
  if(L>1||noble)line("M-34-14Q-7-26 35-16",gold,2);
  if(!civil){
   const n=k==="phoenix"?[0,1,2,4][L]:L===3?3:wing?2:1;
   for(let j=0;j<n;j++)plume(-22,-29,(j*24-36)+(k==="phoenix"&&L<3?16:swift?-9:0)+wave*2,(k==="phoenix"?1.23:noble?.85:.55)+L*.1-j*.11,j===1&&L===3?gold:j===2?coal:red);
   path("M-38-20Q-20-37-10-19L-18-8L-32-4Z",L===3?gold:bronzeTone);
   oval(-23,-17,5,6,jade);
   if(k==="phoenix"){
    path("M-26-18L-14-28L0-16L-6-9L-20-8Z",gold);
    bird(6,-24,.7);line("M-23-9Q-39 16-62 17",gold,3)
   }else if(L===3)bird(4,-26,.43);
  }else{
   line("M-39-43L14-51",gold,3);oval(-38,-43,5,5,jade);
   if(L>1)plume(-25,-37,-28,.55,jade);
   if(L===3)bird(-21,-21,.42)
  }
 }
 const bronzeTone="#b56d35";
 function robe(){
  const hem=u.horse?11:32;
  path("M-22-53L21-51L21-10Q24 1 39 "+hem+"L8 "+(hem-6)+"Q-24 "+(hem+12)+"-48 "+(hem-5)+"L-26-10Z",grad(lac,u.uniform||red));
  line("M-43 "+(hem-4)+"Q-22 "+(hem+7)+" 9 "+(hem-10)+"L35 "+(hem-4),coal,5);
  line("M-43 "+(hem-4)+"Q-22 "+(hem+7)+" 9 "+(hem-10)+"L35 "+(hem-4),gold,1.5);
  if(u.coat!=="fabric")for(let i=0;i<3+Number(L===3);i++){
   const y=-42+i*13;
   path("M-23 "+y+"q23 11 46 0v10l-21 10l-25-10Z",lac);
   line("M-20 "+(y+8)+"l22 9l18-9",i%2?red:gold,1.8);
  }
  path("M-25-52L-12-56L6-40L22-54L26-47L-6-22Z",u.uniform||red);
  line("M-19-52L-6-29L21-51",pale,2);
  path("M-26-9L24-14L27-5L-26 1Z",ink);oval(2,-7,6,5,gold);
  path("M9-7Q14 9 0 35L16 26L22 36L18-5Z",u.uniform||red);
  if(L>=2)bird(14,8,.32);
  if(L===3)line("M-30 11q15-13 17 0q1 9-8 2",gold,2)
 }
 function shoulder(){
  path("M-15 17Q-23 0-13-12L5-15L16 9L2 20Z",lac);
  if(u.coat!=="fabric"||noble){
   for(let i=0;i<(L===3?3:2);i++){
    const y=12-i*7;
    path("M12 "+y+"q-26 7-"+(30+i*5)+"-"+(10+i*3)+"q20 4 27-5Z",i%2?red:lac);
    line("M9 "+(y-2)+"q-16 4-"+(24+i*4)+"-"+(6+i*3),gold,1.6)
   }
  }else line("M-15 8Q-3 18 13 5",red,4);
  if(k==="guard")for(let i=0;i<L;i++)path("M-20 "+(7+i*5)+"q11 8 34 0l-5 8l-24 1Z",lac,gold,1.4);
  if(L===3)oval(-1,1,4,5,jade);
 }
 function shield(){
  if(u.shield==="round")g.scale(.83,.87);
  g.scale(.67+L*.15,.68+L*.17);
  path("M0-47Q13-29 32-32L28 7Q25 34 0 45Q-27 32-29 4L-33-33Q-14-30 0-47Z",L===1?bronzeTone:red);
  path("M0-39Q11-24 27-27Q28 17 0 38Q-26 22-27-27Q-11-23 0-39Z",L===1?"#966237":lac,L===3?gold:ink);
  if(L===1)line("M-15-20L-11 17M0-31V29M13-21L9 14",bronzeTone,3);
  else bird(5,0,.83);
  if(L===3){line("M-22 4Q-10 19 11 9Q23 1 15-2",gold,2);oval(0,-32,4,4,jade)}
 }
 function mount(){
  path("M-68-18L-9-23L25 0L10 42L-34 25L-65 32Z",lac);
  line("M-63 24L-32 19L5 35",gold,3);
  if(L>1)bird(-44,3,.62);
  path("M30-25L45-35L72-16L53 23L34 28Z",red);line("M34-16L51-4L63-16",gold,3);
  if(L===3){bird(50,2,.49);plume(77,-75,-8,.76,red)}
  else if(L===2)plume(77,-73,-16,.52,red)
 }
 function banner(){
  const sway=(act==="signal"?11:5)*wave;
  line("M0 49V-169",ink,7);line("M1 46V-169",gold,2);
  local(-2,-156,0,()=>{
   g.scale(-(.43+L*.19),.45+L*.21);
   path("M0 0Q-39 "+(-14+sway)+" -100 3L-78 18L-109 "+(42+sway)+"Q-73 27-46 46L-74 69Q-24 62 0 46Z",L===3?gold:red);
   path("M-6 6Q-34 "+sway+"-82 6L-64 20L-80 32Q-50 25-19 45L-7 40Z",lac,gold);
   bird(-36,21,.82);
   if(L>1)line("M-5 50Q-46 72-96 "+(60+sway),gold,3);
   if(L===3)plume(0,-3,-27,.6,gold)
  });
  bird(1,-168,.39)
 }
 function weapon(){
 if(u.weapon==="banner"){banner();return true}
  if(u.weapon==="repeat"){
   const phase=act==="attack"?(f*3+.05)%1:0,open=act==="reload"?Math.sin(f*Math.PI):0;
   g.scale(.8+L*.1,.8+L*.1);
   path("M-9 15V-84L7-88V17Z",bronzeTone);
   path("M-38-42Q-29-84 0-70Q29-84 38-42Q15-67 0-60Q-16-66-38-42Z",lac,gold);
   line("M-36-46L0 "+(-13-42*phase)+"L36-46",ink,2);
   if(phase<.76&&!open)for(const x of [-5,5])local(x,0,0,()=>{line("M0-20V-93",pale,3);path("M-3-92L0-103L4-92Z",gold)});
   local(-9-open*17,-28,open*23,()=>{
    path("M-12 9V-34L9-38L11 7Z",red);line("M-7-31V3M-2-31V3",gold,2);
    if(L===3)bird(2,-17,.34)
   });
   return true
  }
  if(["sword","knife","blade"].includes(u.weapon)){
   g.scale(k==="phoenix"?1.38:1,u.weapon==="knife"?.58:.78+L*.1);
   path("M-4 24H4V-16H-4Z",coal);oval(0,24,8,4,gold);
   path("M-9-14L-5-92L0-111L6-91L9-14Z","#98b9a4");
   path("M0-108L6-89L9-15H0Z","#dbd392",null);
   if(L>1)for(let j=0;j<5;j++)line("M-5 "+(-30-j*11)+"l5 5l5-5l-5-5Z","#627b68",1);
   path("M-19-24Q0-9 19-24L13-10L0-6L-13-10Z",gold);oval(0,-13,4,4,jade);
   if(L===3)line("M0 25Q-8 40-26 37",red,4);
   return true
  }
  if(["spear","halberd","ge"].includes(u.weapon)){
   g.scale(1,.82+.07*L);line("M0 74V-122",ink,8);line("M1 74V-122",red,4);
   if(u.weapon!=="ge")path("M-8-122L0-154L9-122L0-111Z","#beceac");
   if(u.weapon!=="spear")path("M-12-125L44-131L26-114L8-113L3-93L-5-96L-3-115L-12-115Z","#c6ba79");
   path("M-3-116Q-34-115-36-84L-19-100L-21-82L1-107Z",red);
   line("M-5-110H5M-6-104H5",gold,3);
   if(L>1)plume(-3,-112,-86,.45,L===3?gold:red);
   return true
  }
  return false
 }
 function fire(){
  if(k!=="fire"||(act==="ignite"&&f<.43))return;
  local(53,0,90,()=>{
   const h=20+4*wave+3*L;if(act==="ignite")g.scale(.3+.7*f,.3+.7*f);
   path("M-5 3Q-14-7-5-16L-4-10L0-"+h+"Q15-3 5 3Z","#e96122","#99291c",1);
   path("M-4 2L1-13L5 2Z",pale,null)
  })
 }
 function trim(){
  if(k==="drummer"){
   local(37,-9,9,()=>{
    g.scale(.76+L*.14,.76+L*.14);
    for(const sign of [-1,1])local(sign*24,-11,0,()=>{
     g.scale(sign,1);path("M-4 12Q9-4 2-18Q4-31 15-21L24-17L11-16Q18 4 2 15Z",coal,gold,1.5);oval(9,-22,1.6,1.6,gold,null)
    });bird(1,8,.4)
   })
  }
  if(k==="medic")bird(28,-1,.24);
 }
 function leg(){
  const hair="#302333",gold="#eab869";
  path("M-9-6L9-7L8 24L18 29L23 24L22 35L-10 35Z",hair);line("M-9 1L8-1M-8 6L8 4",red,3);line("M-9 33L20 33L22 26",gold,1.7);
 }
 function bowTrim(){line("M-10-54L-20-55M-10 54L-20 55",red,5);line("M-6-45Q10-21-2-8",red,2)}
 return {head:u.helm!=="rome"?head:null,robe,shoulder,shield,mount,weapon:()=>weapon()||specialWeapon(),
  fire,trim,backKit,kit,leg,bowTrim,bowScale:.83+.09*L,localString:true}
}
registerNation("CHU",{name:"楚军",roles:Object.fromEntries(chuRoles.map(k=>[k,types[k]])),
 helms:{chuWing:"楚式羽冠",chuKnot:"楚髻发带"},coats:{lacquer:"凤纹漆甲",fabric:"曲裾战袍"},
 helm:"chuWing",coat:"lacquer",weapons:{...weapons},pose:chuPose,art:chuArt,
 scale:u=>u.weapon==="banner" ? .74 : u.horse ? .87 : .89});

// 战国齐。树纹半瓦当转化为弧形护额和盾缘，详见齐国设计.md。
const qiRoles={worker:"淄田农夫",jiji:"技击士",archer:"海隅弓手",cavalry:"淄水轻骑",
 infantry:"闾盾卒",pike:"长铍手",crossbow:"蹶弩手",
 swordsman:"市卫",ge:"钩戈手",guard:"临淄甲卒",shore:"海防射手",scout:"驿骑",rider:"游射骑",
 medic:"随军医工",drummer:"即墨鼓手",porter:"盐运役"};
formations.jiji=["技击士","sword","踏步截击",{stab:["进剑",.69,false],bash:["抵盾",.7,false]}];
formations.shore=[qiRoles.shore,"bow","放箭",formations.archer[3]];
formations.porter=[qiRoles.porter,"staff","递送",{carry:["挑运",1,true],weigh:["称盐",1.4,false]}];
for(const id of ["jiji","shore","porter"])types[id]=qiRoles[id];
const qiService=["scout","medic","drummer","porter"];
registerNation("QI",{name:"齐军",roles:qiRoles,twoHanded:["ge","halberd"],defaultRole:"jiji",helm:"arc",coat:"shell",
 helmFor:u=>qiService.includes(u.role)?(u.tier===3?"hood":"wrap"):u.tier===3?"slats":"arc",
 helms:{wrap:"束巾",arc:"弧额盔",reed:"苇肩折巾"},
 helmsFor(u){
  if(u.tier!==3)return this.helms;
  const options={...this.helms,slats:"叠札胄"};
  if(qiService.includes(u.role))options.hood=u.role==="scout"?"行风帽":"覆巾";
  if(u.role==="jiji"){
   // 旧版 arc 是试稿 A，新选的脊胄单独存键，避免下次载入被当作旧预设。
   delete options.arc;
   options[u.helm==="arc"?"arc":"ridge"]="脊胄";
   options.tie="结缨胄"
  }else if(u.helm!=="arc")delete options.arc;
  return options
 },
 migratePreset(saved,preset){
  // 首两轮的三级默认盔都叫 arc。仅替换仍与原预设一致的样兵，保留席位色。
  if(preset.helm!=="slats"||saved.helm!=="arc")return;
  const old={...preset,helm:"arc"};
  if(Object.keys(saved).every(k=>k==="uniform"||Object.hasOwn(old,k))&&
     Object.keys(old).every(k=>JSON.stringify(saved[k])===JSON.stringify(old[k])))saved.helm="slats"
 },
 coats:{shell:"分片革甲",fabric:"短襦"},
 weapons:{sword:"直剑",knife:"短剑",spear:"骑矛",pi:"长铍",ge:"钩戈",halberd:"戟",bow:"双曲弓",cross:"蹶弩",
  herb:"药草",mallet:"鼓槌",staff:"短杖",hoe:"宽锄",none:"空手"},
 weaponsFor(u){
  return ["shore","rider"].includes(u.role)?{...this.weapons,bow:u.role==="shore"?"长弓":"短弓"}:this.weapons
 },
 gripFor(u,id,f){
  if(u.weapon==="pi")return [52,0];
  if(u.weapon==="ge"||u.weapon==="halberd")return [42,0];
  if(u.weapon!=="cross")return;
  if(id!=="load")return [42,0];
  const {grab,notch}=qiDrawString(u,f);
  return [42+(notch-42)*grab,-14*grab]
 },
 motionNames:{brace:"架铍"},
 catalogX:u=>u.weapon==="pi"?48:u.role==="infantry"?76:["ge","guard"].includes(u.role)?52:65,
 previewOffset(u,id){
  if(["shore","scout","rider","medic","drummer","porter"].includes(u.role))return id==="death"?[0,-54]:[0,0];
  if(["ge","guard"].includes(u.role))return id==="death"?[0,-25]:[-36,0];
  if(u.role==="swordsman")return id==="death"?[0,-57]:[0,0];
  if(!["infantry","pike","crossbow"].includes(u.role))return;
  return id==="death"?[0,-34]:[u.weapon==="pi"?-48:0,0]
 },
 art:qiArt,pose:qiPose,scale:u=>u.horse?.88:.94});
for(const [role,name] of Object.entries(qiRoles)){
 const farm=role==="worker",horse=["cavalry","scout","rider"].includes(role),service=qiService.includes(role);
 for(let tier=1;tier<=3;tier++){
  roster.push({id:"QI_"+role+"_L"+tier,side:"QI",role,tier,name:"齐 · "+name+" L"+tier,
   horse,weapon:role==="pike"?"pi":formations[role][1],beard:false,cape:false,
   helm:farm?"reed":service?(tier===3?"hood":"wrap"):tier===1?"wrap":tier===3?"slats":"arc",
   coat:farm||service||tier===1&&role!=="guard"?"fabric":"shell",
   shield:role==="infantry"?"tower":role==="jiji"?(tier===1?"round":"tower"):"none",
   cloth:farm?"#bf783b":role==="archer"?"#237e82":horse?"#157486":"#126367",
   armor:["#416261","#214b52","#103446"][tier-1],skin:farm?"#eaa76b":"#f9c58c",
   horseColor:["#b46a43","#915035","#d6b284"][tier-1],bones:{},frames:{}})
 }
}
// 压弓时从弩臂移到弦上，挂弦后再回到托臂处。手和弦共用一个进度。
function qiDrawString(u,f){
 const grab=Math.max(0,Math.min(f/.35,1,(.93-f)/.2)),pull=Math.max(0,Math.min(1,(f-.35)/.38));
 const tip=u.tier===3?71:51;
 return {grab,pull,notch:tip-(tip-9)*pull}
}
function qiBeat(id,f,rear){
 if(id==="roll")return (1+(rear?-1:1)*Math.sin(4*Math.PI*f))/2;
 return id==="attack"?Math.exp(-(((f-(rear?.74:.5))/.13)**2)):0
}
function qiPose(p,u,id,f){
 const swing=Math.sin(2*Math.PI*f),hit=Math.exp(-(((f-.53)/.17)**2));
 if(!u.horse&&["idle","guard","attack"].includes(id)){p.leg[2]+=6;p.far[2]-=6}
 if(u.role==="jiji"){
  if(id==="idle"||id==="move"){
   p.back[2]=-72;p.wrist[2]=4;p.arm[2]=4+5*swing;p.elbow[2]=-90;p.gear[2]=38+4*swing
  }
  if(id==="attack"){p.root[0]+=19*hit;p.gear[2]=30+93*hit;p.back[2]=-66+32*hit}
 }
 if(u.weapon==="spear"&&id==="idle")p.gear[2]+=15;
 if(u.weapon==="bow"&&id==="attack"){p.arm[2]+=17*Math.sin(Math.PI*f);p.chest[2]-=6*hit}
 const walk=id==="move",hurt=id==="hit"?Math.sin(Math.PI*f):0,fall=-p.root[2]/86;
 if(u.role==="scout"){
  const dash=id==="dash",cut=id==="attack"?hit:0,look=id==="look";
  p.chest[2]=(look?1:dash?28:walk?21:16)+3*swing-14*hurt+6*cut;
  p.head[2]-=look?0:12;
  p.leg[2]=-48;p.knee[2]=74;
  if(u.weapon==="knife"){
   p.arm[2]=42-104*cut+(dash?10:4)*swing;p.elbow[2]=-38+5*cut;
   p.gear[2]=-91-210*cut+4*swing+64*fall;
   p.back[2]=look?-120:-42;p.wrist[2]=look?-35:-23
  }
 }
 if(u.weapon==="bow"&&["shore","rider"].includes(u.role)){
  const ride=u.role==="rider",aim=id==="aim"?f:firing(id)?Math.sin(Math.PI*f):0;
  const pick=id==="nock"?Math.sin(Math.PI*f):0;
  // 骑射上提持弓臂，前手收向颏下。举弓和拉弦时把箭尾与握把对齐。
  p.chest[2]=(ride?-9:1)+3*aim-6*hurt+2*swing;
  p.back[2]=(ride?-94:-72)-7*aim+2*swing;p.wrist[2]=ride?-21:-31;
  p.arm[2]=(ride?-51-11*aim:-48+3*aim)+92*pick+3*swing;
  p.elbow[2]=(ride?-92-17*aim:-44-63*aim)-60*pick;
  p.head[2]+=(ride?9:0)-4*aim;
  if(ride){p.root[0]=-10-18*fall;p.leg[2]=-16;p.knee[2]=37}
 }
 if(u.role==="medic"&&u.weapon==="herb"){
  const apply=id==="attack"?Math.sin(Math.PI*f):0,bind=id==="dress"?swing:0;
  p.arm[2]=-26-35*apply+12*bind+5*swing;p.elbow[2]=-55+22*bind;
  p.back[2]=-28-30*apply;p.wrist[2]=-29-22*bind;p.gear[2]=32+31*apply+20*bind;
  p.head[2]+=9*apply+3*bind;p.root[1]+=11*apply
 }
 if(u.role==="drummer"&&u.weapon==="mallet"){
  const beat=qiBeat(id,f,false),other=qiBeat(id,f,true);
  p.arm[2]=-5-9*beat;p.elbow[2]=-110+24*beat+5*swing*(1-beat);
  p.back[2]=-64+8*other;p.wrist[2]=-68+12*other;
  p.chest[2]=2+7*beat+2*swing-10*hurt;p.head[2]+=7*beat;p.gear[2]=0
 }
 if(u.role==="porter"){
  const give=id==="attack"?hit:0,weigh=id==="weigh"?Math.sin(Math.PI*f):0;
  const haul=id==="carry"?1:0;
  p.chest[2]=4+4*give-6*weigh-8*hurt+haul*(4+4*swing);
  p.back[2]=-66;p.wrist[2]=-47;
  p.arm[2]=-12-52*give-19*weigh+7*swing;p.elbow[2]=-50+32*give-9*weigh-27*haul;
  p.gear[2]=12+38*give+28*weigh+4*swing+22*haul;p.head[2]+=8*weigh+6*haul;
  p.root[1]+=9*give
 }
 if(u.role==="swordsman"&&u.weapon==="sword"){
  const slash=id==="attack"?hit:0,stab=id==="stab"?hit:0;
  p.arm[2]=-17-56*stab-43*slash+(walk?13:3)*swing;
  p.elbow[2]=-44+24*stab+11*slash;
  p.gear[2]=109-19*stab-70*Math.sin(Math.PI*slash)+9*slash+5*swing-15*hurt;
  p.back[2]=-49+27*(slash+stab)+6*swing;p.wrist[2]=-62;
  p.root[0]+=19*stab+6*slash
 }
 if(u.weapon==="ge"||u.weapon==="halberd"){
  const axe=u.weapon==="ge",attack=id==="attack"?hit:0,hook=id==="hook",rush=id==="breach"?hit:0;
  const reach=hook?Math.exp(-(((f-.39)/.21)**2)):0,haul=hook?Math.exp(-(((f-.7)/.16)**2)):0;
  const beat=attack+reach+rush;
  p.chest[2]=(walk?5:1)+9*beat-7*haul-8*hurt;
  p.arm[2]=-35+14*beat+19*haul+(walk?6:2)*swing;
  p.elbow[2]=-36-24*beat;
  p.gear[2]=(axe?42:34)+(axe?28:33)*attack+32*reach+15*haul+46*rush+3*swing+9*hurt-5*fall;
  p.root[0]+=9*attack+22*(reach+rush)-12*haul;
  if(!walk&&!axe){p.leg[2]=28;p.far[2]=-29;p.knee[2]=-26;p.shin[2]=27;p.root[1]+=3}
 }
 if(u.role==="infantry"&&u.weapon==="sword"){
  // 宽步沉肩，剑向后收在外侧。出击从盾下挑起，盾击只送肩和盾。
  const guard=id==="guard",bash=id==="bash"?hit:0,cut=id==="attack"?hit:0;
  if(!walk){
   p.leg[2]=32+6*bash;p.knee[2]=-28;p.far[2]=-35-8*cut;p.shin[2]=34;p.root[1]+=5
  }
  p.chest[2]+=5*bash;
  p.back[2]=(guard?-104:-60)-32*bash+33*cut+6*hurt+(walk?9:2)*swing;
  p.wrist[2]=-12-105*cut;
  p.arm[2]=69-151*cut+10*hurt+(walk?14:3)*swing-74*fall;
  // 剑尖经过最低点前先屈肘提腕，避免剑身扫入地面。
  p.elbow[2]=-64+52*cut-17*fall-118*Math.sin(Math.PI*cut);
  p.gear[2]=-110-164*cut+(walk?8:3)*swing+15*hurt+75*fall
 }
 if(u.weapon==="pi"){
  const brace=id==="brace",stab=id==="attack"?hit:0,draw=id==="attack"?Math.exp(-(((f-.24)/.13)**2)):0;
  if(brace){p.knee[2]=-30;p.shin[2]=34}
  p.arm[2]=(brace?13:-4)-16*stab+37*draw+(walk?9:3)*swing-21*fall;
  p.elbow[2]=(brace?-85:-69)-9*draw-15*fall;
  p.gear[2]=(brace?82:walk?59:63)+26*stab-5*draw+3*swing-13*hurt-19*fall;
  p.root[0]+=6*stab-5*draw
 }
 if(u.weapon==="cross"){
  // 先抬弩贴肩，离弦后短促回坐。装填时俯身压弓，再抬起已挂弦的弩。
  const aim=id==="sight"?1:id==="attack"?Math.sin(Math.PI*f):0;
  const kick=id==="attack"?Math.exp(-(((f-.59)/.07)**2)):0,load=id==="load"?Math.sin(Math.PI*f):0;
  p.arm[2]=-24-13*aim+17*load+9*kick+(walk?6:2)*swing;
  p.elbow[2]=-83-8*aim-22*load;
  if(id==="load"){
   const {grab,pull}=qiDrawString(u,f),reach=(u.tier===3?37:10)*grab*(1-pull);
   p.arm[2]+=reach;p.elbow[2]-=reach
  }
  p.gear[2]=(walk?87:81)+9*aim+47*load-6*kick+(walk?4:1.6)*swing;
  p.head[2]+=6*aim+10*load;
  p.chest[2]=(walk?7:2)+5*aim+14*load-8*kick-11*hurt;
  p.root[0]=-6*kick-7*hurt-24*fall;
  if(!walk){p.leg[2]=23+14*load;p.knee[2]=-23;p.far[2]=-26-17*load;p.shin[2]=26;p.root[1]+=2+7*load}
 }
}
function qiArt(g,u,act,f,{path,line,oval,local,grad,specialWeapon,pose}){
 const L=u.tier||1,dark="#172e37",rim="#cf8a3d",gold="#ffcd73",bone="#ffe8b6",iron="#b9dad1",
  ink="#29222b",fixed="#17575a",cloth=u.uniform||u.cloth,armor=u.armor,leather="#86462c",jade="#55bfac",
  plate=u.coat==="shell",farm=u.role==="worker",wave=Math.sin(f*Math.PI*2);
 const role=u.role,heavy=role==="guard",axe=role==="ge",watch=role==="swordsman";
 const shore=role==="shore",rider=role==="rider",scout=role==="scout",mounted=rider||scout;
 const medic=role==="medic",drum=role==="drummer",porter=role==="porter";
 let drumFrame,rearGrip;
 function tree(x,y,s){
  local(x,y,0,()=>{
   g.scale(s,s);line("M0 10V-11M0 4L-11-4M0 4L11-4M0-3L-6-9M0-3L6-9",gold,2.7);
   oval(0,-12,2.4,2.4,bone,null)
  })
 }
 // 三级采用叠札胄，技击士另保留两款可选旧盔。盔眉在右，后沿向左压低，侧扣随头转。
 function battleHelm(){
  const B=u.helm==="tie",C=u.helm==="slats";
  if(B)local(-37,-35,4*wave,()=>{
   path("M5 3Q-20-10-54-3L-41 4L-48 10Q-19 6-1 13Z",dark);
   path("M4 4Q-20 2-42 29L-26 22L-21 28Q-13 14 5 13Z",fixed);
   line("M-6 7Q-22 5-38 3",gold,2.5)
  });
  if(C){
   // 后披三层宽札向外放开。
   for(let i=2;i>=0;i--)local(-42-i*6,-14+i*13,-9,()=>{
    path("M-8-8L21-10L29 11L-17 15Z",armor);
    line("M-12 10L24 7",i===2?gold:jade,2.6);
    line("M-2-6L-5 8M11-4L9 8",dark,2)
   })
  }else{
   path(B?"M-44-19L-54 20L-31 26L-21-8Z":"M-44-19Q-50 7-69 24L-38 34L-22 10L-20-16Z",armor);
   line(B?"M-49 13L-32 19":"M-48-3L-29 3M-55 9L-32 16M-61 21L-38 28",jade,3);
   if(!B)line("M-64 23L-40 31",gold,2)
  }
  path(B?"M-45-12L-42-36L-28-51L7-55Q32-52 40-16Z":
   C?"M-47-8L-44-31L-29-48L-7-56L17-53L34-39L41-16Z":
   "M-48-10Q-44-50-12-55Q22-62 40-16Z",grad("#285661",armor));
  if(B){
   path("M-44-27L-25-48L6-51L0-43L-27-33Z",jade);
   line("M3-52Q18-45 21-23",rim,5);
   oval(-40,-32,8,8,leather);oval(-40,-32,4,4,gold)
  }else if(C){
   line("M-43-30Q-9-45 34-35M-30-46Q-7-51 24-45",dark,4);
   line("M-42-32Q-9-47 34-37M-29-48Q-7-53 21-47",jade,1.7);
   line("M-25-39L-20-25M-2-42L2-27M18-40L21-27",dark,2.5);
   for(const x of [-31,-10,11,29])oval(x,-32,2,2,gold,null)
  }else{
   // 前低后高的一道脊，前缘包铜，侧面留出大片深色。
   path("M-49-37L-31-60L-4-63Q19-62 33-28L24-24Q7-54-13-51Z",dark);
   line("M-42-43L-28-56L-6-59Q16-59 30-27",gold,3.4);
   line("M-34-31Q-14-50 8-42",jade,3)
  }
  path("M-44-17L-19-20L-18 11L-25 25L-39 18Z",armor);
  line("M-37-8L-34 14L-26 18",rim,3);
  path("M-48-19Q-10-33 38-24L41-15L25-16L20-12L14-17Q-13-20-48-9Z",dark);
  line("M-45-15Q-5-29 37-20",gold,3);
  oval(-29,-17,10,10,rim);oval(-29,-17,8,8,dark,null);tree(-29,-17,.5)
  if(heavy){
   path("M-42-9L-20-8L-17 21L-30 33L-46 22Z",armor);
   line("M-40-3L-39 18L-30 25L-23 19",gold,3);oval(-30,4,4,4,jade)
  }
 }
 function fieldWrap(){
  // 折巾高束，下垂的苇编护肩避开面部与手臂。
  path("M-43-19Q-46 0-73 29L-55 30L-59 38L-24 27L-20-12Z","#ba803d");
  line("M-41 0L-59 24M-36 3L-48 29M-29 4L-36 26",bone,3);
  path("M-33-32L-65-49L-58-61L-36-63L-9-43Z",fixed);
  line("M-56-53L-26-42L-40-57",bone,2.6);
  path("M-45-12L-40-38L-15-54L12-49Q33-41 38-17L9-23Z",grad(fixed,"#487b70"));
  path("M-45-14Q-16-37 19-36L36-23Q-3-28-42-4Z",bone);
  line("M-37-29L-17-46L7-44",jade,3);
  if(L>=2){
   path("M-43-18L-67-16L-53-6L-59 4L-37-6Z",fixed);
   oval(-39,-15,7,7,rim);oval(-39,-15,3,3,bone,null)
  }
  if(L===3){
   path("M-35-38L-26-50L7-56L19-46L-7-47Z",rim);
   line("M-38-19Q-10-35 24-31",leather,3)
  }
 }
 function rideWrap(cap){
  // 骑行时向后束起，头巾上缘与长护颈连成一片。
  local(-32,-26,4*wave,()=>{
   path("M-3-8Q-13 9-54 18L-46 30L-51 42L-25 37L6 14Z",fixed);
   line("M-12 10L-43 23M-4 17L-40 33",jade,2.8)
  });
  path("M-39-24L-72 27L-50 40L-19 17L-15-19Z",cap?armor:fixed);
  line("M-62 25L-50 32L-30 18",bone,3);
  if(cap){
   path("M-49-13L-44-39L-20-56L8-55L29-44L39-16Z",grad("#29545d",armor));
   line("M-40-30L-16-48L9-48L28-30",jade,3);
   path("M-46-12L-22-17L-20 12L-31 22L-46 15Z",armor);
   line("M-39-6L-37 11L-29 16",rim,3)
  }else{
   path("M-44-10L-51-48L-23-58L12-46L33-30L38-16Z",fixed);
   line("M-45-39L-23-51L7-42M-34-25L-41-44",jade,3)
  }
  path("M-49-15Q-10-36 37-22L40-14Q-4-23-46-6Z",cap?rim:bone);
  oval(-35,-16,7,7,dark);oval(-35,-16,4,4,gold,null)
 }
 function hood(){
  const cover=scout?fixed:role==="medic"?bone:"#bd7a43";
  path("M-47-9Q-50-51-15-57Q25-62 39-18Q4-27-20-15L-24 12L-12 30Q-36 37-65 24Q-48 7-47-9Z",cover);
  path("M-47-15Q-14-36 36-23L42-14Q-3-24-43-5Z",scout?bone:fixed);
  line("M-37-25Q-16-50 13-43M-38-4Q-39 11-48 19L-32 22",scout?jade:leather,3);
  oval(-30,-12,7,7,rim);oval(-30,-12,3,3,bone,null)
 }
 function head(){
  const cap=u.helm==="arc",reed=u.helm==="reed";
  path("M-37-6Q-47-25-16-41Q7-50 36-20L19-18L-9-24L-22 8L-26-3Z",dark);
  if(reed)return fieldWrap();
  if(u.helm==="hood")return hood();
  if(u.helm==="slats"||u.role==="jiji"&&L===3&&["arc","ridge","tie"].includes(u.helm))return battleHelm();
  if((u.role==="cavalry"||mounted)&&L<3)return rideWrap(cap);
  if(shore){
   path("M-42-13L-74 25L-50 41L-25 17L-11-12Z",fixed);
   line("M-64 25L-48 34L-29 15",bone,3)
  }
  local(-35,-17,3*wave,()=>{
   path(L===3?"M-4-6Q-18 21-28 43L-4 49L11 35L14-3Z":"M-4-6L-19 37L7 41L13-5Z",cap?armor:fixed);
   line("M-6 0L-13 30M3 9L0 33",jade,2);
   if(L===3)line("M-22 35L-3 41L7 32",gold,3)
  });
  if(!cap){
   path("M-22-36Q-24-57-6-57Q15-58 14-36Z",dark);
   path("M-38-15Q-28-46-11-45L14-43Q31-37 39-17L2-25Z",fixed);
   line("M-28-23Q-16-39 6-41M-8-23L20-36",jade,3)
  }else{
   path(L===3?"M-48-10Q-48-62-9-69Q28-70 43-19L12-19Z":"M-45-11Q-42-55-6-56Q26-57 42-16Z",grad(dark,armor));
   if(L===3){
    path("M-37-34Q-29-77-4-80Q23-78 32-38L16-34Q-5-72-21-33Z",rim);
    line("M-32-45Q-6-97 24-45",gold,3);
    path("M-25-25Q-9-79 16-24Z",dark);tree(-5,-41,.87)
   }else line("M-30-27Q-19-46-7-47Q9-48 26-28",jade,3);
   path("M-48-16L-22-19L-18 17L-31 27L-45 19Z",armor);
   line("M-38-5L-35 15L-25 10",gold,2.5)
  }
  path("M-49-12Q-15-34 26-25L49-16L43-11Q6-20-47-4Z",cap?rim:bone);
  line("M-41-11Q-5-24 38-16",cap?gold:leather,2.5);
  oval(-26,-16,8,8,dark);oval(-26,-16,5,5,gold,null);oval(-26,-16,2.5,2.5,jade,null)
 }
 function robe(){
  const h=u.horse?13:24;
  if(porter)yoke();
  if(drum||medic||porter){
   path("M-20-46Q-35-38-40-10L-57 19L-33 35L-7 21L18 30L36 24L21-45Z",cloth);
   line("M-49 16L-32 29L-16 20",bone,3);
   if(drum&&L===3){
    path("M-23-57Q-50-59-65-17L-40-20L-34-14L-11-34L21-51Z",fixed);
    line("M-59-23L-42-26L-36-21L-13-43",gold,4)
   }
  }
  if(mounted){
   path(scout?"M-15-39Q-57-45-106-7L-83-1L-96 13L-49 9L-18-13Z":
    "M-25-33L-77-18L-104 16L-66 35L-14 14Z",cloth);
   line(scout?"M-87-9L-53-25L-26-24":"M-94 15L-64 29L-32 18",bone,3)
  }
  if(shore){
   path("M-14-40L-41-23L-60 19L-39 30L-15 15Z",cloth);
   if(L===3){
    path("M-19-60Q-56-57-82-12L-67-16L-72-4L-50-9L-38-6L-13-30Z","#be833f");
    line("M-38-48L-68-19M-31-45L-56-14M-27-40L-43-14",bone,3)
   }
  }
  if(heavy&&L>1){
   path("M-24-44Q-37-38-49-13L-68 17L-43 31L-21 13Z",cloth);
   line("M-60 16L-44 25L-33 15",bone,3);line("M-34-22L-49 11","#0004",3)
  }
  if(heavy||watch||axe){
   path("M-24-22L23-17L41 20L23 32L-6 18L-40 32L-50 18Z",cloth);
   line("M-44 18L-39 26L-17 19M23 26L36 18",bone,3)
  }
  if(u.role==="infantry"){
   // 前后开衩的宽袍，坐低时仍露出两膝。
   path("M-24-36L25-32L26-8L46 19L16 30L-7 19L-33 27L-48 14L-28-10Z",cloth);
   line("M-42 13L-32 21M40 18L22 24",bone,3)
  }
  if(u.role==="pike"&&L===3&&plate){
   path("M-21-36L-45-47L-50-63L-15-53L10-45L41-59L37-40L11-31Z",armor);
   line("M-45-57L-14-47M27-47L36-51",gold,3)
  }
  if(u.horse){
   path("M-21-24Q-49-12-76-18L-88 12L-59 25L-22 17L-8-4Z",cloth);
   line("M-81 9L-58 20L-25 12",bone,3);
   line("M-57-8L-67 8M-38-9L-46 5","#0003",3)
  }
  path("M-23-49H23L21-10L36 "+h+"L7 "+(h+5)+"L0 4L-12 "+(h+6)+"L-37 "+h+"L-23-10Z",cloth);
  line("M-30 "+(h-5)+"l14 4l15 -20M10 "+(h-1)+"l19 -4",bone,3);
  path("M-23-54L-11-56L20-21L12-15Z",bone);
  path("M20-56L29-49L-13-8L-23-15Z",bone);
  if(plate)for(let j=0;j<2;j++)local(0,-40+j*13,0,()=>{
   path("M-24-3Q0 5 24-3L26 9L14 16L0 11L-13 16L-26 9Z",armor);
   line("M-22 6L-13 11L0 6L13 11L22 6",j===0?gold:jade,2)
  });
  if(plate){
   path("M-25-52L-14-58L4-44L22-55L28-48L1-28Z",cloth);
   line("M-21-53L2-33L23-50",bone,2.5)
  }
  path("M-26-12L24-9L26 1L-27-2Z",leather);line("M-24-9L22-6",rim,2);
  oval(8,-6,7,6,gold);oval(8,-6,3,2,dark,null);
  if(medic){
   line("M-29-43L22-2",leather,9);line("M-29-42L20-2",gold,3);
   path("M12-14L36-11L34 9L9 6Z",bone);
   path("M16 2Q18-10 30-7Q28 3 16 2",fixed)
  }
  if(L===3&&!farm)path("M-24-9L-34 10L-22 16L-11-7Z",rim)
  if(watch){
   path("M-22-9L-58 1L-74-6L-64 9L-71 17L-36 7Z",fixed);
   line("M-59 5L-23-5",gold,3);
   if(L>1)line("M0 0L-11 25M4 0L11 23",dark,4);
   if(L===3){
    path("M-26-14L23-11L28 7L-28 4Z",armor);line("M-26 1L25 4",jade,3);
    oval(-2,-5,10,10,gold);oval(-2,-5,5,5,leather)
   }
  }
  if(axe&&L===3){
   path("M-30-57L-4-46L26-57L30-45L-3-33L-32-43Z",dark);
   line("M-29-48L-4-39L25-50",gold,3)
  }
  if(heavy&&L>1)for(const x of [-21,18])local(x,-3,x<0?15:-15,()=>{
   path("M-10 0H10L13 32L1 40L-12 33Z",armor);
   line("M-8 11H9M-9 20H10",jade,2);line("M-9 30L1 36L10 30",gold,3)
  })
 }
 function shoulder(){
  if(heavy&&plate){
   path("M-21-4H14L17 30L-22 27Z",cloth);
   for(let i=L-1;i>=0;i--)local(-i*4,5*i,0,()=>{
    path("M-23 6L-17-12L6-15L18-5L15 10L-7 14Z",i?dark:armor);
    line("M-18 4L-6 10L12 6",i?jade:gold,3)
   });
   tree(-3,-2,.63);return
  }
  if(axe&&L>1){
   path("M-15 0H13L21 33L2 24L-9 38L-23 29Z",cloth);
   line("M-17 27L-11 31L1 20L15 27",bone,3)
  }
  if(!plate){
   path("M-16 14L-13-7Q-2-15 12-8L14 12L-2 18Z",cloth);
   line("M-14 9L-1 13L11 8",bone,4);return
  }
  path("M-16-2L11 0L16 27L-16 30L-22 21Z",cloth);
  line("M-16 24L13 21",bone,2.5);
  for(let j=L-2;j>=0;j--)local(-j*3,j*5-4,0,()=>{
   g.scale(.92,.8);
   path("M-21 5Q-21-14-4-16Q12-16 16 6L0 14Z",grad(armor,dark));
   line("M-18 3L-1 10L13 4",j?jade:gold,3);
   if(!j)tree(-3,-3,.6)
  })
 }
 function leg(far){
  path("M-10-4H9L7 26H-8Z",far?dark:leather);
  line("M-9 2H9M-8 10H8M-8 19H7",farm?bone:jade,3);
  if(u.role==="infantry"&&L===3){
   path("M-13-5L0-11L13-5L11 9L0 15L-12 9Z",armor);
   line("M-10 6L0 11L9 6",gold,3);oval(0,0,4,4,rim)
  }
  path("M-9 21H8L14 26Q26 25 26 33L-11 35Z",dark);line("M-8 32L23 31",rim,2.6)
 }
 function fingers(){
  // 露出包住柲或托住弩臂的指节，位置随副手关节走。
  path("M-8 4Q-11-5-6-7L5-7Q10-5 8 3L5 7H-4Z",u.skin,ink,1.7);
  line("M-3-6L-2-1M2-6L3-1","#ad6746",1.4)
 }
 function bracer(rear){
  if(rear&&(drum||porter))rearGrip=g.getTransform().translate(0,24);
  if(watch&&L===3){
   path("M-11-7H11L8 22L-8 21Z",leather);
   line("M-9-3H9M-7 17H7M-7 2L6 11M7 2L-6 11",gold,2.5)
  }
  if(L<2||!["pike","crossbow"].includes(u.role))return;
  path("M-12-2L11-4L9 20L-8 22Z",u.role==="pike"?fixed:leather);
  line("M-9 2L9 0M-7 18L8 16",gold,3);
  line(u.role==="pike"?"M-5 5L-3 15M3 4L4 14":"M-7 7L7 13M6 6L-6 14",L===3?bone:jade,2.5)
 }
 function wallShield(){
  // 以副手为盾心，弧顶、直壁、平底，与技击士的尖底短盾错开。
  g.rotate(9*rad);g.scale(.9+L*.05,.9+L*.05);
  path("M-40 62V-32A40 36 0 0 1 40-32V62Q0 71-40 62Z",L===3?rim:leather,ink,3);
  path("M-34 56V-31A34 30 0 0 1 34-31V56Q0 64-34 56Z",L===1?"#c88449":grad(fixed,armor));
  if(L===1){
   line("M-20-54V57M-7-59V59M7-59V59M20-54V57",leather,3);
   line("M-32-25H32M-32 35H32",dark,8);
   line("M-32-26H32M-32 34H32",fixed,4)
  }else{
   for(const x of [-24,24]){
    line("M"+x+"-45V49",ink,10);line("M"+x+"-45V49",L===3?rim:leather,6);
    for(const y of [-39,42])oval(x,y,3,3,gold,null)
   }
   line("M-16 21L0 37L16 21M-16 33L0 49L16 33",jade,3);
   if(L===3){
    line("M-38 54V-31A38 34 0 0 1 38-31V54M-36 59Q0 67 36 59",gold,4);
    path("M-16-58L0-63L16-58L0-45Z",rim);oval(0,-55,4,4,bone,null)
   }
  }
  path("M-19 5V-13A19 19 0 0 1 19-13V5L0 20Z",dark,rim,3);
  tree(0,-12,1.45);oval(0,4,7,7,rim);oval(-1,2,3,3,bone,null)
 }
 function shield(){
  if(u.role==="infantry"&&u.shield==="tower")return wallShield();
  const small=u.shield==="round";g.scale(small?.76:1,small?.7:L===3?1.13:.92);
  path("M-33 14V-12A33 33 0 0 1 33-12V14L23 35L0 44L-23 35Z",leather);
  path("M-28 12V-11A28 28 0 0 1 28-11V12L19 30L0 38L-19 30Z",armor);
  line("M-25-8Q-25-36 0-36Q25-36 25-8",gold,3);
  if(L>1){tree(0,-7,1.7);line("M-20 5L0 24L20 5",jade,3)}
  if(L===3)line("M-30-11V14L0 41L30 14V-11",gold,4);
  oval(0,3,8,7,rim);oval(-1,1,4,3,bone,null)
 }
 function backKit(){
  if(medic)local(-46,L===1?-8:-19,L===1?-12+4*wave:-7,()=>{
   if(L===1){
    path("M-18-21L15-26L24 9Q-12 25-20 5Z",leather);
    path("M-20-22L17-25L14-11L-1-4L-18-9Z",bone);oval(-2,-8,4,4,jade)
   }else{
    if(L===3)g.scale(1.2,1.15);
    for(let i=-1;i<=1;i++)local(-8,-29,-26+i*23,()=>path("M0 0Q-12-12 0-30Q11-9 0 0Z",i?jade:fixed));
    path("M-24-34H18V26H-24Z",leather);path("M-28-38H20V-24H-28Z",fixed);
    line("M-19-24V19H12M-24-28H16",gold,3);
    if(L===3)line("M-22-2H16",rim,5);
    for(const y of L===3?[-13,9]:[-4])oval(-5,y,6,4,gold)
   }
  });
  if(watch)local(-15,-9,-111+3*wave,()=>{
   path("M-9 1L-7-94L0-102L8-95L9 1Z",dark);
   line("M-4-12L-3-87",jade,3);line("M-7-92H7M-7-80H7M-8-17H8",gold,5);
   if(L>1)tree(0,-60,.55)
  });
  if(u.weapon==="cross"&&L===3)local(-44,10,-54,()=>{
   for(const x of [-9,0,9])local(x,-24,x*.7,()=>{
    line("M0 0V-28",dark,4);path("M-3-19L-5-34L3-29L4-17Z",bone)
   });
   path("M-16-32H16L12 8L-12 9Z",leather);
   line("M-15-26H15M-12 3H12",gold,4);tree(0,-11,.6)
  });
  if(u.weapon==="bow"&&(shore||rider)){
   const quiver=(x,y,a)=>local(x,y,a,()=>{
    for(const i of [-1,0,1])local(i*8,-31,i*7,()=>{
     line("M0 0V-30",dark,3);path("M-4-21L-5-39L3-33L4-19Z",i?bone:gold)
    });
    path("M-16-43H16L12 4L-10 10Z",leather);line("M-13-37H14M-10 1H10",gold,4);
    if(L>1){path("M-19-45H19L16-29H-16Z",fixed);line("M-17-34H16",jade,2)}
    if(L===3)tree(0,-14,.8)
   });
   if(rider&&L===3)quiver(-47,-35,-65);
   quiver(-39,0,rider?-58:-34);
   // 空弓袋从腰后直垂，用皮色和袋口翻边，避免与衣摆连成尾巴。
   if(shore&&L===3)local(-40,0,-150+3*wave,()=>{
    g.scale(.86,.8);
    path("M-12 0L-13-40Q-12-62-6-72L6-73Q12-60 12-40L12 0Z",leather);
    line("M-11-52H11M-6-67H6",gold,4);
    path("M-15 4L-16-13L15-13L15 4Z",fixed);line("M-14-11H13",gold,3);
    tree(0,-32,.6)
   })
  }else if(u.weapon==="bow")local(-35,-14,-26,()=>{
   for(let j=0;j<=L;j++)local(j*7-12,-16,j*7-12,()=>{
    line("M0 0V-75",dark,3);path("M0-64L-5-76L-4-87L3-78L4-67Z",j%2?gold:bone)
   });
   path("M-16-51H15L9 7H-13Z",leather);line("M-14-45H14M-12-5H9",gold,4);
   if(L===3)tree(-2,-25,.8)
  });
  if(farm&&L===1&&act!=="carry")local(-44,-12,-23,()=>{
   path("M-11-38L11-40L13-6L1 8L-14-4Z",leather);
   line("M-12-31H11M-11-13L12-16",bone,3);
   for(const i of [-1,0,1])local(0,-33,i*23,()=>{
    path("M0 0Q-12-13 0-31Q10-17 0 0Z",i?"#9eac49":"#668740")
   })
  });
  if(farm&&(L>1||act==="carry"))local(-46,-7,-10,()=>{
   if(L===3)for(let i=-2;i<=2;i++)local(i*5,-36,i*13,()=>{
    line("M0 0V-39",leather,3);oval(0,-35,5,15,gold)
   });
   path("M-24-50H20L15 3H-15Z","#cf9046");
   line("M-19-36H18M-18-24H17M-16-12H16M-13-47L-8 0M6-47V0",leather,3)
  })
 }
 function neck(){
  path(rider?"M-68 8Q-77-36-26-28L30-24Q66-24 89-45L117-39L85 11Q76 44 20 38L-36 34Q-64 36-68 8":
   "M-68 8Q-77-36-26-28L30-24Q64-29 83-66L114-57L84 8Q76 44 20 38L-36 34Q-64 36-68 8",
   grad(u.horseColor,"#663531",-60,75));
  path(rider?"M37-24Q56-46 105-49L82-35L55-22Z":"M37-28Q52-64 100-73L82-52L55-31Z",dark)
 }
 function tail(){
  if(mounted){
   path(scout?"M-57-16Q-88-30-119 4L-137 12L-129 19L-146 34Q-113 33-88 12L-60-1Z":
    "M-57-15Q-109-32-114 19Q-117 43-134 59L-107 53L-112 65Q-82 48-88 17Q-87-5-61 0Z",dark);
   line(scout?"M-71-12Q-93-8-120 17":"M-68-9Q-102-11-101 31L-112 48","#506b6a",3);
   line("M-78-15L-74 1",rim,6);return
  }
  path("M-56-18Q-84-41-96-13Q-107 5-94 36L-92 66L-77 51L-74 61Q-65 40-78 10Q-83-8-57-1Z",dark);
  line("M-88 3Q-84 38-87 51","#52706d",3);
  path("M-99-7L-79-5L-79 6L-99 4Z",leather);
  line("M-97-3L-82-1",bone,3)
 }
 function blanket(){
  if(mounted){
   path("M-58-31H25L29 17L-9 36L-59 23Z",rider?fixed:bone);
   line("M-50 19L-10 30L21 16",rider?gold:leather,4);
   if(scout){
    for(let i=0;i<(L>1?2:1);i++)local(-57+i*33,8+i*7,i?8:-9,()=>{
     path("M-18-20H17L20 13Q0 27-20 14Z",leather);
     path("M-19-21L18-23L19-6L1 2L-21-6Z",rim);oval(0,-5,5,5,gold)
    });
    if(L===3)local(-61,-8,-64,()=>{
     path("M-8 10V-48H8V10Z",fixed);line("M-8-46H8M-8-34H8M-8 6H8",gold,5)
    })
   }else if(L>1){
    path("M-2-7L-15 22Q-54 8-89 45L-95 33Q-72-8-2-7Z",leather);
    line("M-82 32Q-60 9-15 11",gold,3)
   }
   return
  }
  path("M-54-30L26-29L25 13L11 22L-34 21L-54 8Z","#e9d6ad");
  line("M-49 6L-32 16H11L21 10",leather,4)
 }
 function mount(){
  if(mounted){
   const breast=rider?"M30-23L56 28L86-25":"M30-26Q57 46 87-38";
   line(breast,dark,12);line(breast,scout?bone:jade,6);
   oval(56,rider?25:7,8,8,rim);oval(56,rider?25:7,4,4,fixed);
   if(rider&&L===3){
    path("M38-21L61-2L92-33L77 4L56 32Z",fixed);line("M47-9L59 11L82-16",gold,4);
    for(const x of [46,59,72])oval(x,7-Math.abs(x-59),4,4,bone)
   }
   return
  }
  line("M-66-7Q-52 23-21 26M30-26L52 21L77-15",dark,9);
  line("M-66-7Q-52 23-21 26M30-26L52 21L77-15",gold,3);
  if(L>1){
   path("M25-27L48 0L75-28L68 3L47 33L25 12Z",leather);
   line("M30 5L47 23L68-5",gold,3);
   for(const x of [-61,-49,47]){path("M"+x+" 13l-6 18l9 9l4-25Z",bone);oval(x,12,6,6,rim)}
  }
  if(L===3){
   path("M-76-20L-43-29L-20 12L-49 30L-72 16Z",leather);
   tree(-58,0,1.2);tree(47,7,.9);oval(48,30,8,9,gold)
  }
 }
 // 两梢、弦与箭都在弓把坐标系内绘制，箭尾取自拉弦手，箭杆经过弓把。
 const bowHeight=shore?95+3*L:34+L,bowEnd=shore?-28:-13;
 function string(x,y,loose){
  const empty=loose||act==="nock"&&f<.6;
  line("M"+bowEnd+" -"+bowHeight+"L"+(empty?bowEnd+" 0":x+" "+y)+"L"+bowEnd+" "+bowHeight,dark,2);
  if(!empty)local(0,0,Math.atan2(-y,-x)/rad,()=>{
   const n=Math.hypot(x,y);
   line("M-"+n+" 0H36",ink,4);line("M-"+n+" 0H36",bone,2);
   path("M35-5L50 0L35 5Z",iron)
  })
 }
 function bow(){
  if(shore||rider){
   for(const sign of [-1,1])local(0,0,0,()=>{
    g.scale(1,sign);
    const arm=shore?"M0 0Q9 42-20 83L-28 "+bowHeight:"M0 0Q17 23-13 "+bowHeight;
    line(arm,ink,9);line(arm,shore?rim:jade,4.5);
    if(L>1)line(shore?"M1 24L-2 39":"M5 12L4 19",fixed,6);
    oval(bowEnd,bowHeight,4,4,L===3?gold:bone)
   });return
  }
  const d="M-10-54Q-11-45 6-40Q24-30 5-7L5 7Q24 30 6 40Q-11 45-10 54";
  line(d,dark,8);line(d,rim,4);line("M-10-54L1-42M-10 54L1 42",bone,4);
  if(L>1)line("M9-36L14-29M9 36L14 29",jade,5);
  if(L===3)line("M-10-54L-6-63M-10 54L-6 63",dark,6)
 }
 function longPi(){
  // 剑形双刃直接接长柲。直身、分棱、短肩，去掉骑矛的叶形刃和缨。
  line("M0 92V-107",ink,9);line("M0 91V-107","#b76935",5);
  line("M0 86V72M0-85V-101",fixed,7);
  line("M-4 88H4M-4-88H4M-4-98H4",gold,4);
  local(0,-103,0,()=>{
   g.scale(L===1?.69:1,[0,.76,.88,1.1][L]);
   path("M-10 0L-9-47L0-67L9-47L10 0L5 4H-5Z",iron,ink,2.8);
   path("M0-61L6-46L7-3L0 0Z",L===1?"#679b91":"#346273",null);
   line("M0-55V-3",bone,L===1?1.5:3);
   if(L>1)line("M-7-14L0-6L7-14",dark,2.5)
  });
  path("M-9-104H9L5-96H-5Z",rim)
 }
 function crossbow(){
  // 以扳机手为原点，前手托在弩臂下。弦从两弰收向铜机，放矢后回弹。
  const shot=act==="attack"&&f>=.53,loading=act==="load";
  const end=L===3?92:72,span=L===3?52:39,tip=end-21;
  const notch=loading?qiDrawString(u,f).notch:shot?tip:9;
  line("M-7 25V-"+end,ink,17);line("M-7 25V-"+end,"#a15a31",12);
  line("M-10 24V-"+end,rim,3);
  path("M-10 17L0 12L7 24L3 32L-12 31Z",leather);
  if(L>1){
   path("M-23-10V-5H-17V1L2 1L7-13L0-18H-16L-17-10Z",rim);
   line("M-11-16H-2L2-11M4-12Q14-9 10 0",gold,3);oval(-5,-10,4,4,dark)
  }
  local(-7,-end,0,()=>{
   g.scale(span/39,1);
   const arc="M-39 21Q-35 20-31 11Q-23-4-8 1L0 4L8 1Q23-4 31 11Q35 20 39 21";
   line(arc,ink,10);line(arc,fixed,6);
   line("M-39 21L-33 15M33 15L39 21",bone,5);
   line("M-12 1L-6 3M6 3L12 1",jade,4);
   path("M-7-4H7V9H-7Z",rim);line("M-5 2H5",gold,3)
  });
  line("M"+(-7-span)+"-"+tip+"L-14-"+notch+"L"+(span-7)+"-"+tip,ink,2.4);
  if(!shot&&(!loading||f>.74)){
   line("M-14-9V-"+(end+15),dark,5);line("M-14-9V-"+(end+15),bone,2.6);
   local(-14,-end-11,0,()=>path("M-6 0L0-14L6 0Z",iron))
  }
 }
 function poleBlade(){
  // 戈援横装，胡沿柲下延。戟在同一柲顶另加直刺，二者均向前出刃。
  const ji=u.weapon==="halberd",neck=ji?105:121;
  line("M0 74V-"+neck,ink,10);line("M0 73V-"+neck,leather,6);
  line("M-1 60V-72",rim,2.5);line("M-4 71H4M-4 62H4",gold,4);
  local(0,-neck,0,()=>{
   if(ji){
    path("M-5 1L-12-22L0-53L12-22L5 1Z",iron,ink,3);
    path("M0-45L9-22L3-3H0Z",fixed,null)
   }
   if(L===3)path(ji?"M-5-6L-25-13L-22 2L-4 9Z":"M-5-6L-31-12L-22 2L-4 9Z",iron);
   const chin=L===1?17:34;
   g.scale(ji&&L<3?.78:1,1);
   path("M-10-6L24-9L62-5L43 6L19 9Q8 11 9 "+chin+"H-4L-5 7H-12Z",iron,ink,3);
   path("M12-3L51-4L27 3L12 5Z",fixed,null);
   line("M-6-5V9M1-4V9",rim,4);
   if(L>1)line("M-4 16H8M-4 26H8",gold,4)
  })
 }
 function yoke(){
  // 中段落在肩窝，系绳从两端铜环垂下。脚步带动重物绕系点摆动。
  const arc="M-106-39Q-54-49 0-44Q58-46 106-39";
  line(arc,ink,10);line(arc,"#cf8a49",6);
  const sway=(running(act)?10:2)*wave+(act==="attack"?8*Math.sin(f*Math.PI):0);
  for(const side of [-1,1])local(side*98,-40,sway-pose.chest[2],()=>{
   oval(0,1,6,7,gold);oval(0,2,3,4,dark,null);
   if(L===1){
    line("M0 2V52",dark,3);
    path("M-10 43L9 42L5 52Q34 88 2 91Q-31 91-5 52Z",bone);
    line("M-7 53H7M-15 76Q-2 83 17 77",leather,4)
   }else{
    line("M-23 57L0 3L23 57",dark,3);
    path("M-22 58L-16 91H16L22 58Z","#c08541");
    line("M-19 70H19M-17 81H17M-9 62L-6 90M9 62L6 90",leather,3);
    path("M-24 57L-10 48L-3 51L8 45L24 57Z",bone);
    if(L===3){
     path("M-26 54Q-4 44 25 52L28 65L12 63L0 67L-26 64Z",fixed);
     line("M-20 57H19M-12 51V63M9 52V64",jade,2);
     line("M-18 63L-14 88H14L18 63",gold,3)
    }else line("M-23 59H23",gold,6)
   }
  });
  if(u.shield==="none"){
   g.save();g.setTransform(rearGrip);fingers();g.restore()
  }
 }
 function mallet(rear){
  // 以鼓面为参照算槌头落点，击鼓时把举槌角收回至零。
  const m=g.getTransform().inverse().multiply(drumFrame).translate(rear?61:36,-10);
  const beat=qiBeat(act,f,rear);
  const angle=Math.atan2(m.f,m.e)/rad-(rear?48:58)*(1-beat)+(rear?0:pose.gear[2]);
  local(0,0,angle,()=>{
   const len=rear?28:26,stick="M-9 0H"+len;
   line(stick,ink,7);line(stick,rim,4);oval(len,0,6,6,bone)
  })
 }
 function drumKit(){
  drumFrame=g.getTransform();
  line("M-15-45L31 8M19-43L68 5",leather,7);
  if(L===3){
   line("M-33-44L15 30H85L76-14",dark,9);
   line("M-33-44L15 30H85L76-14",gold,4)
  }
  local(49,-10,0,()=>{
   if(L===1)g.scale(.78,.8);
   if(L>1)for(const x of [-32,32])oval(x,10,7,8,rim);
   path("M-31 0Q-37 18-28 33Q0 44 28 33Q37 18 31 0Z","#a44731");
   line("M-29 28Q0 39 29 28",gold,4);
   for(const i of [-2,-1,0,1,2])oval(i*12,16-Math.abs(i)*2,3,3,gold);
   if(L===3)tree(0,18,.9);
   oval(0,0,32,11,bone);oval(0,0,26,8,"#eab66a",leather,1.5)
  });
  if(u.weapon==="mallet"){
   g.save();g.setTransform(rearGrip);mallet(true);fingers();g.restore()
  }
 }
 function weapon(){
  if(drum&&u.weapon==="mallet"){mallet(false);return true}
  if(u.weapon==="herb"){
   if(act==="dress"){
    path("M-9-32Q-12-4 16-13L21-1Q-20 7-17-32Z",bone);
    oval(-11,-32,12,8,"#ffefd4");oval(-11,-32,5,3,leather)
   }else{
    for(let i=-1;i<=1;i++)local(0,-3,i*36,()=>{
     path("M0 0Q-17-21 0-42Q18-21 0 0Z",i?"#83bd66":"#389361");
     line("M0 4V-30",fixed,2)
    });
    line("M-8-10H8",bone,5)
   }
   return true
  }
  if(u.weapon==="staff"){
   if(act==="attack"){
    path("M-17-14L-8-20L6-19L19-7L15 9L-14 12Z",bone);
    line("M-12-15L9 9M8-17L-10 7",leather,3);return true
   }
   line("M0 38V-38",dark,9);line("M0 37V-38",rim,5);
   line("M-4 32H4M-4-32H4",gold,5);
   if(L===3){
    oval(0,-43,10,10,gold);oval(0,-43,5,5,dark);
    if(act==="weigh")local(0,-41,-pose.gear[2],()=>{
     line("M0 0V13H36L29 38M36 13L43 38",leather,3);
     path("M23 37H48Q36 56 23 37Z",gold)
    })
   }
   return true
  }
  if(["carry","mine","reap","build","repair"].includes(act))return specialWeapon();
  if(u.weapon==="pi"){longPi();return true}
  if(u.weapon==="ge"||u.weapon==="halberd"){poleBlade();return true}
  if(u.weapon==="cross"){crossbow();return true}
  if(u.weapon==="sword"||u.weapon==="knife"){
   g.scale(1,u.weapon==="knife"?.5+L*.045:.68+L*.1);line("M0 23V-18",dark,9);
   path("M-8-16L-6-71L0-100L8-71L9-16Z",iron);
   path("M0-94L6-70L6-19H0Z","#537e81",null);
   path("M-16-15L-9-23L0-18L10-23L17-15L0-10Z",gold);
   oval(0,21,7,6,rim);oval(0,21,3,3,dark,null);return true
  }
  if(u.weapon==="spear"||u.weapon==="hoe"){
   const hoe=u.weapon==="hoe";
   line("M0 75V-108",ink,8);line("M0 74V-108","#ce8443",4);
   if(hoe)path("M-8-111L32-109L39-87L27-83L-8-102Z",armor);
   else{
    path("M0-153L9-125L5-103H-6L-9-125Z",iron);line("M0-145V-105",dark,2);
    if(L>1)path("M-4-100L-23-83L-14-85L-20-61L3-99Z",fixed);
    if(L===3)line("M-6-84H6M-6-75H6",jade,5)
   }
   line("M-5-105H5M-5-96H5M-5 71H5",gold,4);return true
  }
  return false
 }
 return {head,robe,leg,shield,shoulder,bracer,fingers:["pi","cross","ge","halberd"].includes(u.weapon)?fingers:null,
  kit:drum?drumKit:null,pairedMallets:drum,mount,blanket,tail,backKit,bow,bowScale:shore||rider?1:.88+L*.08,localString:true,weapon,
  neck:mounted?neck:null,horseX:rider?101:scout?98:78,horseY:rider?-36:scout?-55:-64,
  string:shore||rider?string:null,bowTilt:shore||rider?(act==="death"?-72*Math.min(1,f*1.5)**2:rider?8:2):0}
}

// 燕国，平顶编札胄与短双带。史料及推演见燕国设计。
(()=>{
 const roles={infantry:"蓟城盾卒",cavalry:"辽东轻骑",archer:"易水弓手",crossbow:"武阳弩手",
  worker:"易水田夫",swordsman:"蓟门剑卒",pike:"北境矛卒",ge:"武阳戈手",guard:"燕王甲士",
  scout:"渔阳候骑",rider:"辽西骑射",medic:"随军医者",drummer:"阵鼓手",bastion:"守塞卒",mason:"筑城卒",dare:"死士"};
 for(const [key,weapon,verb,extra] of [
  ["bastion","shortGe","钩斫",{brace:["据盾守塞",1.2,true]}],
  ["mason","rammer","挥杵",{tamp:["木杵夯筑",1.4,true]}],
  ["dare","dagger","短刺",{ambush:["突袭",.86,false]}]
 ]){
  types[key]=roles[key];formations[key]=[roles[key],weapon,verb,extra]
 }
 const civilian=r=>["worker","mason","medic","dare"].includes(r);
 const helmFor=u=>civilian(u.role)?"wrap":["cap","laced","flat"][u.tier-1];
 const poles=["shaft","ge","halberd"];
 const drawString=(a,f)=>a==="load"?Math.min(1,f/.24,(1-f)/.23):0;
 const latch=(a,f)=>a==="load"?56-43*Math.max(0,Math.min(1,(f-.24)/.53)):13;
 const pulse=f=>Math.exp(-(((f-.52)/.17)**2));
 registerNation("YAN",{
  name:"燕军",roles,defaultRole:"infantry",helm:"cap",helmFor,coat:"lamellar",
  helms:{wrap:"折巾",cap:"短札胄",laced:"编札胄",flat:"平顶护颈胄"},
  coats:{linen:"交领短衣",lamellar:"编札甲"},
  weapons:{sword:"铁剑",shortGe:"短柲戈",spear:"长叶矛",hoe:"铁锄",rammer:"木杵",
   shaft:"步矛",ge:"铜戈",halberd:"戟",knife:"短剑",dagger:"匕首",bow:"角弓",cross:"木臂弩",herb:"药草",mallet:"鼓槌",none:"空手"},
  twoHanded:["hoe","spear","cross","rammer",...poles],catalogX:u=>u.horse?57:poles.includes(u.weapon)?45:62,
  catalogScale:u=>u.horse?.396:.48,scale:u=>u.horse?.85:.94,
  previewOffset:(u,a)=>a==="death"?[0,-47]:[0,0],
  gripFor(u,a,f){
   if(poles.includes(u.weapon))return [38,0];
   if(u.weapon==="rammer")return [32,0];
   if(u.weapon==="cross")return [40+(latch(a,f)-40)*drawString(a,f),-10*drawString(a,f)];
   if(u.weapon==="spear")return [46-(a==="attack"?15*pulse(f):0),0];
   if(u.weapon==="hoe")return [a==="carry"?36:30,0]
  },pose:yanPose,art:yanArt
 });
 for(const [role,name] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
  const labor=civilian(role),horse=["cavalry","scout","rider"].includes(role);
  roster.push({id:"YAN_"+role+"_L"+tier,name:"燕 · "+name+" L"+tier,role,side:"YAN",tier,horse,
   beard:false,cape:false,helm:helmFor({role,tier}),weapon:role==="pike"?"shaft":formations[role][1],
   shield:role==="bastion"?"tower":role==="infantry"?"round":"none",
   coat:labor||tier===1&&role!=="bastion"&&role!=="guard"?"linen":"lamellar",cloth:labor?"#496798":"#3053a2",
   armor:["#576477","#395070","#263959"][tier-1],skin:labor?"#edac72":"#ffca90",
   horseColor:["#be744c","#8f4a35","#5c4b55"][tier-1],bones:{},frames:{}})
 }
 function yanPose(p,u,a,f){
  const wave=Math.sin(2*Math.PI*f),run=running(a),atk=a==="attack"?pulse(f):0;
  const hurt=a==="hit"?Math.sin(Math.PI*f):0;
  if(u.horse){
   const dash=a==="dash"?1:0;
   p.root[0]+=-10+7*atk;p.root[1]+=6+3*wave;
   p.chest[2]=5+15*atk+13*dash+2*wave-18*hurt;p.head[2]-=6+6*dash;
   p.leg[2]=-28;p.knee[2]=48;p.far[2]=-44;p.shin[2]=62;
   p.arm[2]=-17-46*atk;p.elbow[2]=-53+15*atk;
   p.gear[2]=61+3*wave+18*dash+25*atk;
  }
  const role=u.role,special=Math.sin(Math.PI*f);
  if(u.weapon==="bow"){
   const reach=a==="nock"?special:0,pull=a==="aim"?f:atk;
   p.chest[2]=(u.horse?-10:-4)+6*pull-9*hurt;p.head[2]+=u.horse?11:3;
   p.back[2]=-71-10*pull;p.wrist[2]=-15;
   p.arm[2]=-26+34*pull+72*reach+3*wave;p.elbow[2]=-76-60*pull-47*reach;
   if(u.horse){p.root[0]-=9;p.leg[2]=-40;p.knee[2]=51}
  }else if(u.weapon==="cross"){
   const load=drawString(a,f),aim=a==="sight"?1:0;
   p.chest[2]=7+8*load-8*hurt;p.arm[2]=-18-8*aim+wave*3;p.elbow[2]=-69-10*aim;
   p.gear[2]=79+10*aim+13*atk+14*load+2*wave;p.root[1]+=7*load
  }else if(poles.includes(u.weapon)){
   const br=a==="brace",hook=a==="hook"?special:0,heavy=role==="guard",hit=atk+hook+(a==="breach"?pulse(f):0);
   p.chest[2]=(br?16:5)+10*hit+2*wave-11*hurt;p.head[2]-=5;
   p.arm[2]=-9-35*hit+3*wave;p.elbow[2]=-55+7*hit;
   p.gear[2]=(br?78:heavy?46:role==="ge"?51:57)+3*wave+(role==="pike"?32:58)*hit;
   p.root[0]+=13*hit;
   if(br){p.knee[2]=-31;p.shin[2]=38}
   if(!run&&!br){p.leg[2]=24;p.knee[2]=-22;p.far[2]=-27;p.shin[2]=24}
  }else if(u.weapon==="rammer"){
   const lift=a==="tamp"?Math.sin(Math.PI*f)**2:a==="attack"?atk:0;
   p.gear[2]=(a==="tamp"?0:16+3*wave);
   p.chest[2]=-5-8*lift-8*hurt;p.head[2]+=6;
   if(!run){p.far[2]=1;p.shin[2]=-1}
   p.head[0]=-13;p.arm[2]=-57-21*lift;p.elbow[2]=-19-7*lift;
   p.root[1]+=a==="tamp"?9-12*lift:0
  }else if(role==="scout"||role==="swordsman"||role==="dare"){
   const lunge=(a==="ambush"||a==="stab")?pulse(f):atk,quick=role==="dare";
   p.chest[2]+=(quick?21:role==="scout"?10:2)+lunge*13;
   p.arm[2]=(role==="scout"?35:9)-79*lunge;p.elbow[2]=(role==="scout"?-45:-69)+32*lunge;
   p.back[2]=-47+51*lunge;p.wrist[2]=-43;
   p.gear[2]=(quick?120:role==="scout"?-64:119)+wave*5+(quick?-36:role==="scout"?158:-37)*lunge;
   if(quick){p.head[2]-=15;p.root[0]+=44*lunge;if(!run){p.far[2]=-38;p.shin[2]=38;p.leg[2]=29;p.knee[2]=-29;p.root[1]+=9}}
  }else if(role==="medic"){
   const dress=a==="dress"?special:atk;
   p.chest[2]+=12+6*dress;p.head[2]-=7;
   p.arm[2]=-20-38*dress;p.elbow[2]=-73+14*dress;p.gear[2]=54+42*dress+wave*4
  }else if(role==="drummer"){
   const beat=a==="roll"?Math.sin(4*Math.PI*f):atk?wave:.2*wave;
   p.arm[2]=-8-6*beat;p.elbow[2]=-86-12*beat;p.gear[2]=42+28*beat;
   p.back[2]=-78+6*beat;p.wrist[2]=-24+10*beat
  }else if(u.weapon==="hoe"){
   const work=["mine","build","repair","attack","reap"].includes(a),carry=a==="carry",cut=a==="reap";
   const swing=work?Math.sin((a==="repair"?4:2)*Math.PI*f):0;
   p.chest[2]=(cut?28:carry?17:12)+10*swing-15*hurt;
   p.head[2]-=6;p.arm[2]=-19-10*swing;p.elbow[2]=-61+21*swing;
   p.gear[2]=(carry?86:cut?105:68)+(cut?12:29)*swing+3*wave;
  }else if(!u.horse){
   const wall=u.role==="bastion",cover=a==="guard"?1:0,push=a==="bash"?pulse(f):0,plant=a==="brace"?1:0;
   if(!run){
    p.leg[2]=24+10*plant;p.knee[2]=-24-10*plant;p.far[2]=-24-10*plant;p.shin[2]=26+10*plant;
    p.root[1]+=6+plant*4
   }
   p.back[2]=(wall?-50:-52)-28*cover-32*push+(5-4*u.tier)*plant;
   p.wrist[2]=-26-8*cover-9*push-6*plant;
   p.chest[2]=5+8*plant+11*atk+13*push-14*hurt;p.head[2]-=5;
   p.arm[2]=32-93*atk+4*wave;p.elbow[2]=-39-11*atk;
   p.gear[2]=(wall?-32:-54)+4*wave+(wall?141:168)*atk+10*cover-6*plant
  }
 }
 function yanArt(g,u,act,f,{path,line,oval,local,grad,pose}){
  const ink="#211e2b",iron=u.armor,ice="#b4ced7",milk="#fff2d4",fur="#b6b4ac",gold="#eaba69",hide="#8d4730";
  const cloth=u.uniform||u.cloth,L=u.tier,top=L===3,wall=u.role==="bastion",farm=civilian(u.role);
  const wave=Math.sin(f*Math.PI*2);
  function band(d,col,w){line(d,ink,w+3);line(d,col,w)}
  function rivet(x,y,r=3){oval(x,y,r,r,gold,ink,1.4);oval(x-1,y-1,r*.43,r*.43,milk,null)}
  function head(){
   if(u.helm==="wrap"){
    path("M-39-10Q-42-35-18-41Q17-51 37-16L5-12Z",ink);
    path("M-30-37Q-41-56-17-57L-5-53L-3-40Z","#302a34");
    line("M-31-43L-7-47",gold,4);
    path("M-30-28Q-51-31-76-22L-60-18L-73-9L-37-14Q-63-3-70 15L-55 10L-60 23L-21-9Z",milk);
    path("M-42-29Q-8-37 35-27L40-12Q0-20-33-1L-43-10Z",grad(fur,milk));
    line("M-35-10Q-13-28 26-25M-32-23L-15-19","#9a7861",2);
    if(L>1)path("M-39-27L-24-21L-29-6L-44-11Z",cloth);
    if(top)band("M-48-40L-20-15",hide,4);
    return
   }
   const a=u.helm==="flat",light=u.helm==="cap",h=a?52:light?41:47;
   // 短双带在脑后分垂，盔顶始终保持平截。
   local(-36,-24,4*wave,()=>{
    g.scale(light?.84:a?1.12:1,1);
    path("M2-3Q-19-19-44-7L-57-9L-50-1L-59 6Q-25-3-12 5L-1 10Z",grad(fur,milk,-16,-43));
    path("M-2 0Q-17-3-35 15L-52 19L-42 24L-47 33Q-23 30-13 14L2 9Z",milk);
    line("M-10-2L-36-5M-13 9L-33 22","#b79266",2)
   });
   const flare=a?70:light?50:59,drop=a?23:light?13:18;
   path(`M-39-23L-15-18L-13 9L-3 ${drop-3}L-${flare-8} ${drop}L-${flare} ${drop-5}Z`,iron);
   for(let j=0;j<(light?2:3);j++){
    const x=-40-(flare-40)*(j+1)/3,y=-12+(drop+12)*(j+1)/(light?2:3);
    path(`M${x+6} ${y-18}L-18 ${y-19}L-11 ${y-2}L${x+3} ${y+1}L${x} ${y-3}Z`,grad(ink,iron,-51,-25));
    line(`M${x+4} ${y-3}l${-x-21} -2`,j===2?gold:ice,2);rivet(-24,y-10,2.3)
   }
   const crown=a?24:17;
   path(`M-44-8L-42-30L-${crown+5} -${h}H${crown}L38-32L43-12L15-16L-10-12L-22 2Z`,grad("#192133",iron));
   for(let j=-2;j<=2;j++){
    const x=16*j;
    line(`M${j*crown/2-2} -${h-3}L${x} -29`,ink,2.2);
    line(`M${j*crown/2+1} -${h-5}L${x+3} -33`,"#a3bac2",1.5)
   }
   band(`M-${crown+5} -${h}h${2*crown+5}`,a?gold:ice,5);
   path("M-44-29Q-2-38 40-29L43-15Q8-23-42-10Z",grad(iron,"#69869d"));
   for(let x=-34;x<40;x+=16){
    const y=-31+Math.abs(x)*.11;
    line(`M${x} ${y}l2 10`,ink,2);rivet(x+8,y+4,2)
   }
   rivet(-40,-18,4);
   if(a)band("M-36-38Q-1-45 32-39",ice,2);
   band("M-39-11L-15-15Q13-22 41-13",top?gold:ice,4);
   path("M7-22L17-29L27-22L18-4Z",gold);
   path("M14-21L18-24L21-20L18-14Z",iron,null);
   if(a){
    path("M-40-8L-19-17L-13-5L-16 11L-6 25L-21 30L-35 14Z",grad("#354055","#778e9b"));
    band("M-17-5L-20 10L-11 24",gold,3);rivet(-28,2,6)
   }
  }
  function backKit(){
   if(u.role==="dare"){
    path("M-18-52Q-62-61-86-28L-67-29L-101-7L-46-16L-64 2L-19-8Z",cloth);
    for(let i=1;i<L;i++)local(-41,-7-i*9,-10*i,()=>{band("M-8 0L44 0",ink,8);rivet(-9,0,4)});
    return
   }
   if(u.role==="mason"){
    local(-42,-15,-12,()=>{
     for(let i=0;i<L+1;i++)band("M-18 "+(-i*12)+"h41",i%2?hide:"#bc7b42",11);
     line("M-11 4v-"+(12*L+9)+"M12 4v-"+(12*L+9),milk,4)
    });return
   }
   if(u.role==="medic"){
    local(-44,-25,-10,()=>{
     boxBag(L);
     for(let k=-L;k<=L;k++)local(0,-12-L*9,k*19,()=>path("M0 4Q-16-14 1-25Q12-11 0 4","#75a358"))
    });return
   }
   if(["cross","bow"].includes(u.weapon))local(-55,-35,-24,()=>{
    for(let j=0;j<2+L;j++)local(-9+j*5,-23-j%2*5,0,()=>{
     band("M0 11V-38",gold,3);path("M-3-27L-4-43L4-38L3-23Z",milk)
    });
    path("M-17-29H17L14 24H-12Z",hide);line("M-15-25H15M-11 16H13",gold,5)
   });
   if(u.role==="scout")local(-55,-37,-38,()=>{
    band("M0-32V34",hide,17);band("M-9-28H9M-8 25H8",gold,4);
    if(L>1)path("M-3-37L-39-61L-27-34L-8-27Z",milk)
   });
   if(farm)band("M-50-13L-18-39",hide,6);
   if(!farm){
    path("M-9-50Q-45-52-62-31L-49-32L-71-9L-51-12L-76 14L-47 8L-57 23L-14 5Z",cloth);
    path("M-19-58L-47-55L-40-50L-70-40L-54-37L-66-26L-40-30L-46-19L-20-25Z",grad(fur,milk,-65,-40));
    line("M-40-24L-55-2M-37-15L-48 7","#13172f77",3);
    if(top)path("M-25-5L-59 21L-53 21L-61 32L-21 18Z",cloth);
    return
   }
   local(-46,-20,-12,()=>{
    if(L>1||act==="carry"){
     const h=top?51:36;
     if(top)for(const x of [-14,-2,11])local(x,-37,x,()=>{
      path("M-5 4L-6-21L5-24L6 6Z",hide);line("M-3 1V-17",gold,2)
     });
     path(`M-23 -${h-14}H20L15 25H-14Z`,"#bb793f");
     for(let y=17;y>16-h;y-=8)line(`M-15 ${y}h29`,"#7e412a",2);
     band(`M-24 -${h-13}h45`,gold,6);
     line(`M-12 -${h-8}L-8 22M6 -${h-8}V20`,milk,3)
    }else{
     path("M3-5L14-9Q26 8 17 20H3Q-7 8 3-5",hide);band("M2-4H15",gold,3)
    }
   })
  }
  function boxBag(n){
   path(`M-23 -${14+n*9}H20V27H-23Z`,hide);
   for(let j=0;j<n;j++)line("M-22 "+(-8-j*9)+"h41",gold,3);
   band("M-17 5H15",milk,7);rivet(0,6,5)
  }
  function robe(){
   if(u.role==="guard"){
    path("M-29-38H26L46 24L31 37L6 31L-32 40L-47 27Z",iron);
    for(let x=-32;x<37;x+=12)line(`M${x} 16l3 14`,gold,3)
   }
   path("M-15-68L18-68L16-44H-15Z",u.skin);
   path("M-27-49L-6-55L29-47L23-9L35 21L8 30L-1 20L-20 34L-39 22L-25-7Z",cloth);
   line("M-34 20L-21 27L-4 15M7 22L29 16",milk,3);
   line("M-15-49L12-24M22-44L-20-9",ink,8);line("M-15-49L12-24M22-44L-20-9",milk,4);
   if(u.coat==="lamellar"){
    for(let y=-39;y<-12;y+=12)for(let x=-20;x<23;x+=11)local(x,y,0,()=>{
     path("M0 0H11V12L2 14L0 11Z",iron,ink,1.4);line("M2 2L3 6M8 2L9 6",ice,1.6)
    })
   }
   band("M-24-6Q6-2 24-9",hide,8);rivet(11,-6,6);
   if(!farm)path("M-30-54L1-50L30-56L34-47L29-49L25-40L20-43L13-37L1-42L-12-37L-25-42Z",milk)
  }
  function shoulder(){
   if(farm||L===1&&!wall){path("M-13 12Q-17-13 1-12Q14-12 14 10L5 15Z",cloth);return}
   for(let i=top?2:1;i>=0;i--)local(-i*2,i*8,0,()=>{
    path("M-17 1L-10-9L6-10L14-2L12 6L-15 10Z",grad(iron,"#63748b",-10,8));
    line("M-12 6L10 3",i?ice:gold,2);rivet(-5,-2,2)
   })
  }
  function leg(far){
   path("M-10-4H11L7 23L19 28L21 34H-9Z",far?ink:"#493038");
   line("M-7 31L18 31","#b88153",3);band("M-9 1L10-2",cloth,7);
   if(L>1)line("M-7 5L7 18M7 5L-6 18",top?milk:"#b08c6a",2.6)
  }
  function shield(){
   const tall=u.shield==="tower";
   g.scale(.79+L*.09,(tall?1.12:.8)+L*.1);
   path(tall?"M-32-42H-19L-14-50H14L19-42H32V43L23 48H-26L-32 43Z":
    "M-39-5Q-32-39 0-42Q33-38 39-5L34 6L42 21L14 31L0 42L-14 31L-42 21L-34 6Z",grad("#714032",gold,-26,24),ink,3);
   path(tall?"M-27-36H-16L-10-43H10L15-36H27V41H-27Z":
    "M-32-5Q-27-31 0-36Q26-32 32-5L27 7L33 18L11 25L0 34L-11 25L-33 18L-27 7Z",grad(ink,iron));
   // 半瓦当的对目与额梁移到盾面，保留大块明暗。
   for(const side of [-1,1]){
    g.save();g.scale(side,1);
    path("M2-6L23-20L20-9L8-3L19 2L23 13L8 8L2 13Z",gold);
    oval(13,-4,5,4,ink);oval(12,-5,2,2,milk,null);
    if(L>1){band("M4 22L18 17L21 12",ice,2);rivet(19,-22,2.6)}
    if(top)band("M5-15L10-24L5-30",gold,3);
    if(tall){band("M25-34V37",ice,3);rivet(14,34,3)}
    g.restore()
   }
   path("M-4-17L0-22L5-17L4 9L0 17L-5 9Z",gold);
   rivet(0,2,5)
  }
  function weapon(){
   if(u.weapon==="none")return true;
   const blade=grad("#7694a7","#f6ffff",-6,5);
   if(u.weapon==="bow")return true;
   if(u.weapon==="rammer"){
    band("M0-45V85","#b57742",12);
    path(`M-10 59L-${12+L*3} 90H${12+L*3}L10 59Z`,hide);
    band("M-12 81H12",gold,5);band("M-6-41H6",milk,4)
   }else if(u.weapon==="herb"){
    band("M0 9V-34",hide,8);
    for(let j=-L;j<=L;j++)local(0,-22,20*j,()=>path("M0 1Q-14-15 0-32Q12-15 0 1","#71964b"));
    band("M-8-18H8",milk,7)
   }else if(u.weapon==="mallet"){
    band("M0 7V-36",hide,6);oval(0,-39,7,8,gold)
   }else if(u.weapon==="cross"){
    band("M0 25V-94",hide,13);line("M-4 20V-91",gold,2);
    const w=40+L*7,n=act==="attack"&&f>.5?49:latch(act,f);
    band(`M-${w}-49Q0-82 ${w}-49`,hide,7);
    band(`M-${w}-49L-10 -${n}L${w}-49`,milk,1.6);
    band("M1-13H14L10-5",gold,4);
    if(act!=="load"&&!(act==="attack"&&f>.5)){
     band("M-10-13V-104",milk,3);path("M-16-99L-10-117L-4-99Z",blade)
    }
   }else if(poles.includes(u.weapon)){
    const ge=u.weapon==="ge",shaft=u.weapon==="shaft",len=ge?123:138;
    band(`M0 84V-${len}`,hide,9);line(`M-2 78V-${len}`,gold,2);
    if(!ge){
     path(`M-5-133L-11-144L0 -${160+9*L}L11-144L5-133Z`,blade);
     line(`M0-134V-${156+9*L}`,"#526776",2)
    }
    if(!shaft){
     path(`M-19-126H3L${29+6*L}-116L10-109L5-89H-4V-115H-19Z`,ge?gold:blade);
     line("M2-120L23-117M2-112V-96",hide,2)
    }
    band("M-5-127H5M-5 78H5",gold,5);
    if(top)path("M-3-100L-25-77L-13-82L-14-67L4-98Z",milk)
   }else if(["sword","knife","dagger"].includes(u.weapon)){
    band("M0 18V-15",hide,7);
    const len=(u.weapon==="dagger"?33:u.weapon==="knife"?47:78)+9*L;
    path(`M-7-14V-${len-20}L0 -${len}L7 -${len-20}V-14Z`,blade);
    line(`M0-16V-${len-7}`,"#718699",2);
    path("M-15-19L0-15L15-19L12-11L0-8L-12-11Z",gold);
    rivet(0,18,5)
   }else if(u.weapon==="shortGe"){
    band("M0 31V-108",hide,8);
    path(`M-17-111L0-114L${27+L*6}-109L10-96L7-81L-2-81V-103H-17Z`,blade);
    line("M5-107L26-108M4-96V-88","#56647a",2);
    band("M-5-81H5M-5-101H5M-4 30H4",gold,4)
   }else if(u.weapon==="spear"){
    band("M0 94V-140",hide,8);line("M-2 85V-138",gold,1.5);
    path(`M-5-132L-11-149L0 -${172+L*6}L11-149L5-132Z`,blade);
    line(`M0-135V-${167+L*6}`,"#59708b",2);
    band("M-5-131H5M-4 91H4",gold,5);
    if(L>1)path("M-4-130L-23-109L-13-111L-14-100L3-128Z",milk)
   }else if(act==="carry"){
    // 抬杠两端各把一手，包裹在两手之间。
    path("M-16-27L-4-48H15L16 12H-15Z","#bc7940");
    line("M-14-20L14-30M-14-10L14-18",gold,4);band("M0 9V-44",hide,7)
   }else{
    band("M0 48V-99","#a56239",8);
    const tool={mine:"M-31-91Q-12-119 31-97L10-96L-2-98Z",reap:"M-6-93Q30-122 36-72Q23-99 4-83Z",
     build:"M-16-110H18V-89H-16Z",repair:"M-16-110H18V-89H-16Z"}[act];
    path(tool||`M-6-106L${26+4*L}-102L${23+4*L}-87L-6-96Z`,blade);band("M-5-91H5",gold,4)
   }
   return true
  }
  function horse(){
   const coat=u.horseColor,run=running(act),s=2*Math.PI*f;
   g.save();
   if(act==="death")g.globalAlpha*=Math.max(0,1-f/.72);
   g.translate(-10,-98);
   function limb(x,rear,far,phase){
    const step=run?Math.sin(s+phase):0,lift=run?Math.max(0,Math.cos(s+phase)):0;
    const shade=far?"#493240":coat;
    local(x,11,(rear?far?4:32:far?-32:6)+32*step,()=>{
     path(rear?"M-18-10L18-11L16 10L7 42L-8 42L-9 26Q-26 8-18-10Z":
      "M-15-8L14-14L7 40L-7 40L-13 12Z",shade);
     local(0,37,(rear?far?-23:-14:far?11:2)+lift*(rear?-43:62),()=>{
      path("M-7-4L7-3L5 23L8 40H-8L-5 23Z",shade);
      path("M-6 19L5 22L7 39H-7Z",far?fur:milk);
      local(0,38,run?0:rear?far?19:-18:far?21:-8,()=>{
       path("M-7-2L7-3L16 9H-9Z",ink);line("M-5 2L6 2","#ab8080",2)
      })
     })
    })
   }
   limb(-50,true,true,0);limb(58,false,true,Math.PI);
   local(-67,-15,6*wave,()=>{
    path("M3 0Q-33-23-58-1L-85 7L-70 10L-91 21Q-51 27-29 12L-45 30Q-18 28-9 8L5 18Z",ink);
    line("M-9 2Q-32-6-58 10M-25 13L-41 19","#846267",3)
   });
   path("M-77 9Q-80-35-37-30L18-26Q52-28 75-66L97-39Q89 31 49 39Q3 53-34 32Q-70 40-77 9Z",grad(coat,"#49313b",-43,64));
   path("M27-24Q42-50 71-69L89-64L100-27Q91 17 61 26L33 9Z",coat,null);
   path("M15-28L37-43L23-43L48-58L36-60L72-76L88-66L56-40L43-25L46-39Z",ink);
   line("M48-48L73-66M-69-11Q-63-24-41-20","#ffdfbe66",4);
   limb(-49,true,false,Math.PI);limb(48,false,false,0);
   band("M-67-10Q-56 17-31 24M37-20L47 27M39-23Q65-6 90-9",hide,7);
   path("M-51-28L31-29L26 23L12 34L-8 22L-30 35L-51 20Z",cloth);
   line("M-46 15L-30 25L-9 14L11 25L22 17",milk,4);
   band("M-42-32Q-11-26 27-33",ink,8);
   if(L>1){
    path("M-49-21L-69-20L-62 8L-52 20L-42 9Z",cloth);
    band("M-61-17L-54 10",gold,3);rivet(65,-10,7)
   }
   if(top){
    path("M46-24L55 4L64 18L67 10L78 22L79 11L88 14L89-13Z",milk);
    band("M49-23Q63-10 89-9",gold,4);rivet(68,-12,7)
   }
   local(88,-56,(run?6:2)*wave,()=>{
    path("M-18-4L-23-26L-9-19L-3-31L5-14Q19-13 29 2L51 22L50 34L40 41L26 37L7 22Q-20 24-18-4Z",coat);
    path("M26 25L46 18Q64 37 39 40L28 36Z",fur);
    path("M-18-10L-2-19L21-14L6-8L13-5L-7-2Z",ink);
    oval(12,4,5,5,ink);oval(14,2,2,2,milk,null);oval(44,27,4,3,ink);
    line("M32 34L42 35",ink,2);
    band("M-11-9L23 27L42 15",hide,5);rivet(22,26,5);
    if(top){band("M-11-9L18-12",cloth,8);rivet(7,-11,5)}
    line("M19 28Q-48 42-83-14Q-41 24 18 25",ink,3)
   });
   g.restore()
  }
  function kit(){
   if(u.role!=="drummer")return;
   local(37,-12,5,()=>{
    g.scale(.86+L*.1,.86+L*.1);
    path("M-28-16Q-37 2-27 22Q0 38 27 22Q37 2 28-16Z",hide);
    oval(0,-16,28,12,milk);line("M-27 18Q0 33 27 18",gold,3);
    for(let j=-2;j<=2;j++)rivet(j*11,5-j*j,2);
    if(top)path("M0 5L7 12L0 20L-7 12Z",gold)
   })
  }
  const span=(u.horse?46:55)+5*L;
  function bow(){
   for(const sign of [-1,1]){
    g.save();g.scale(1,sign);
    band(`M0 0Q21 27-5 ${span-8}L-4 ${span}`,hide,7);
    line(`M0 0Q21 27-5 ${span-8}L-4 ${span}`,gold,2);
    if(L>1)line(`M-4 ${span-10}L-4 ${span}`,top?milk:gold,5);
    g.restore()
   }
  }
  function string(x,y,loose){
   line(`M-4 -${span}L${loose?"-4 0":x+" "+y}L-4 ${span}`,ink,2);
   if(!loose){band(`M${x} 0H43`,milk,2);path("M36-6L53 0L36 6Z",ice)}
  }
  // 以两手连线为箭轴，箭尾、弦与前后两只手随动作同步。
  function bowAngle(){
   const hand=(a,b,len)=>{
    const t=pose[a][2]*rad,r=t+pose[b][2]*rad;
    return [pose[a][0]-pose[b][1]*Math.sin(t)-len*Math.sin(r),pose[a][1]+pose[b][1]*Math.cos(t)+len*Math.cos(r)]
   };
   const [x,y]=hand("arm","elbow",27),[X,Y]=hand("back","wrist",24);
   return pose.root[2]+pose.chest[2]+Math.atan2(Y-y,X-x)/rad
  }
  return {pairedMallets:true,head,robe,shoulder,leg,backKit,shield,weapon,horse,kit,bow,string,bowTilt:u.weapon==="bow"?bowAngle():0,
   bracer(){band("M-8 6L8 8",cloth,9)},
   fingers(){
    if(u.weapon==="mallet")local(0,0,
     -pose.back[2]-pose.wrist[2]-112+32*(act==="roll"?Math.sin(4*Math.PI*f):wave*.25),()=>{
     band("M0 6V-28",hide,5);oval(0,-31,6,7,gold)
    });
    oval(0,0,9,9,u.skin);line("M-5 2L2 4",hide,1.5)}}
 }
})();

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

// 两宋 · 毡笠、编札顿项与军器。
(()=>{
const roles={infantry:'禁军刀牌手',cavalry:'钩枪轻骑',tuhuo:'突火枪手',worker:'汴郊田夫',
 shenbi:'神臂弩手',crossbow:'黄桦弩手',zhentian:'震天雷手',guard:'步人甲士',
 pike:'素木枪手',ge:'棹刀手',swordsman:'手刀兵',archer:'步弓手',
 scout:'探马',rider:'弓骑',medic:'随军医者',drummer:'军鼓手'};
types.shenbi=roles.shenbi;
types.zhentian=roles.zhentian;
formations.shenbi=[roles.shenbi,'siegeBow','重弩发矢',{span:['踏蹬上弦',1.8,false],sight:['望准',1.2,true]}];
formations.zhentian=[roles.zhentian,'bomb','掷雷',{lob:['点引投雷',1.5,false]}];
types.tuhuo=roles.tuhuo;
formations.tuhuo=[roles.tuhuo,'tube','喷火',{blaze:['挺枪喷火',1.25,false]}];
const helmFor=u=>u.role==='worker'?'reed':u.role==='guard'?'dou':['shade','rim','li'][u.tier-1];
const cross=w=>w==='siegeBow'||w==='cross';
const poles=['shaft','ge','halberd'];
const clamp=x=>Math.max(0,Math.min(x,1));
function stringAt(id,f){
 if(id==='span')return 38-19*clamp((f-.25)/.49);
 if(id==='load')return 36-17*clamp((f-.18)/.58);
 return id==='attack'&&f>.49?36:19
}
const throwing=id=>id==='lob'||id==='attack';
function gripFor(u,id,f){
 if(cross(u.weapon))return [id==='span'||id==='load'?stringAt(id,f):36,0];
 if(poles.includes(u.weapon))return [36,0];
 if(u.weapon==='bomb'&&(!throwing(id)||f<.29))return [8,27];
 if(u.weapon==='tube')return [35,0];
 if(u.weapon==='spear')return [id==='attack'?40-12*Math.sin(Math.PI*f):39,0];
 if(u.weapon==='hoe')return [id==='carry'?36:id==='reap'?21:30,0]
}
registerNation('SONG',{name:'宋军',roles,defaultRole:'infantry',helm:'li',helmFor,coat:'jia',
 helms:{reed:'箬笠',shade:'行笠',rim:'缘铁笠',li:'毡笠盔',dou:'长顿项盔'},
 coats:{shirt:'短褐',jia:'札甲'},weapons:{sword:'手刀',spear:'钩枪',tube:'突火枪',hoe:'铁锄',shaft:'素木枪',halberd:'长斧',ge:'棹刀',knife:'短刀',
  bow:'角弓',cross:'黄桦弩',siegeBow:'神臂弩',bomb:'震天雷',herb:'药草',mallet:'鼓槌',none:'空手'},
 twoHanded:['spear','tube','hoe','bomb',...poles],catalogX:u=>u.horse?55:cross(u.weapon)||poles.includes(u.weapon)||u.weapon==='tube'?48:63,
 catalogScale:u=>u.horse?.36:poles.includes(u.weapon)?.4:cross(u.weapon)||u.weapon==='tube'?.44:.49,scale:u=>u.horse?.86:.93,
 previewOffset:(u,id)=>id==='death'?[0,-48]:[0,0],art,pose,gripFor});
for(const [role,title] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==='worker',horse=['cavalry','rider','scout'].includes(role);
 roster.push({id:'SONG_'+role+'_L'+tier,name:'宋 · '+title+' L'+tier,side:'SONG',role,tier,horse,
  weapon:role==='pike'?'shaft':formations[role][1],helm:helmFor({role,tier}),coat:farm||role==='medic'?'shirt':'jia',
  shield:role==='infantry'?'tower':'none',beard:false,cape:false,cloth:farm?'#6a8687':'#334254',
  armor:farm?'#786350':['#616773','#435463','#324251'][tier-1],skin:farm?'#e9a66e':'#ffc28a',
  horseColor:['#b36540','#804336','#a4502f'][tier-1],bones:{},frames:{}})
}
function pose(p,u,id,f){
 const s=Math.sin(2*Math.PI*f),pulse=Math.exp(-(((f-.52)/.18)**2)),atk=id==='attack'?pulse:0;
 if(!u.horse&&!running(id)){
  p.root[1]+=6;p.leg[2]=26;p.knee[2]=-17;p.far[2]=-34;p.shin[2]=40
 }
 if(u.horse){
  p.root[0]-=12;p.root[1]+=1;p.chest[2]+=9+2*s;p.head[2]-=9;
  p.leg[2]=-31;p.knee[2]=60;p.far[2]=7;p.shin[2]=20
 }
 if(u.weapon==='sword'&&u.shield!=='none'){
  const push=id==='guard'?1:id==='bash'?pulse:0;
  p.arm[2]=36-87*atk+3*s;p.elbow[2]=-36-5*atk;p.gear[2]=-28+132*atk+4*s;
  p.back[2]=-54-37*push;p.wrist[2]=-19-10*push;p.head[2]-=4;
  if(id==='bash')p.root[0]+=12*push
 }
 if((u.weapon==='sword'&&u.shield==='none')||u.weapon==='knife'){
  const stab=id==='stab'?pulse:atk;
  p.arm[2]=-8-54*stab;p.elbow[2]=-69+31*stab;p.gear[2]=57+s*5+44*stab;
  if(u.horse){p.chest[2]+=8;p.gear[2]=26+75*stab;p.arm[2]+=16}
 }
 if(poles.includes(u.weapon)){
  const swing=id==='hook'||id==='breach'?pulse:atk;
  p.chest[2]=6+6*swing;p.head[2]-=5;
  p.gear[2]=(id==='brace'?84:u.weapon==='shaft'?60:55)+s*3+swing*(u.weapon==='shaft'?30:57);
  p.arm[2]=-6-28*swing;p.elbow[2]=-72+9*swing
 }
 if(u.weapon==='bow'){
  const draw=id==='aim'?f:id==='nock'?-.5*Math.sin(Math.PI*f):firing(id)&&f<.55?Math.sin(Math.PI*f):0;
  p.chest[2]=(u.horse?-4:1)+3*s;p.head[2]=u.horse?12:-2;
  p.arm[2]=-29+39*draw;p.elbow[2]=-76-66*draw;p.back[2]=-62-18*draw;p.wrist[2]=-35+24*draw
 }
 if(cross(u.weapon)){
  const aim=id==='sight'?1:atk;
  p.arm[2]=-38-12*aim;p.elbow[2]=-62-8*aim;p.gear[2]=96-6*aim+2*s;
  p.chest[2]=1+3*s;p.head[2]=-4+6*aim;
  if(id==='span'){
   // 蹬环垂到地面，抬脚越过下沿，手随弦回到机牙。
   const step=clamp(Math.min(f/.23,(1-f)/.16)),lift=Math.sin(Math.PI*clamp(f/.23));
   p.root[1]=-70;p.chest=[0,0,0];p.head=[-9,-89,9+4*s];
   p.arm[2]=-53;p.elbow[2]=-52;p.gear[2]=180;
   p.far[2]=-9-5*step-40*lift;p.shin[2]=14+16*step+67*lift
  }
  if(id==='load'){p.arm[2]=-38;p.elbow[2]=-65;p.gear[2]=98+4*s}
 }
 if(u.weapon==='bomb'){
  const act=throwing(id),wind=act?clamp((f-.29)/.2):0,release=act?clamp((f-.47)/.19):0;
  p.arm[2]=-42+138*wind-197*release;p.elbow[2]=-37+46*wind-5*release;
  if(act&&f>.74){p.arm[2]+=80*(f-.74)/.26;p.elbow[2]-=56*(f-.74)/.26}
  p.chest[2]=4-21*wind+37*release;p.head[2]=-2+10*wind-18*release;
  p.arm[0]+=12*release;p.gear[2]=72*release;
  if(wind){p.back[2]=-50+65*wind+13*s;p.wrist[2]=-32}
 }
 if(u.weapon==='spear'){
  const rush=id==='dash'?.77:atk;
  p.arm[2]=-5-35*rush;p.elbow[2]=-68+8*rush;p.gear[2]=84+10*rush+3*s
 }
 if(u.weapon==='tube'){
  const fire=id==='attack'||id==='blaze',lift=fire?Math.min(1,f*3,(1-f)*4):0;
  const kick=fire?Math.exp(-(((f-.49)/.065)**2)):0;
  if(fire)p.root[0]=5*lift-13*kick;
  p.chest[2]=5+6*lift-11*kick-(id==='hit'?13*Math.sin(f*Math.PI):0);
  p.head[2]-=5;p.arm[2]=-8-26*lift+9*kick;p.elbow[2]=-73-7*lift;
  p.gear[2]=67+21*lift+2*s-6*kick
 }
 if(u.weapon==='mallet'){
  const beat=id==='roll'?Math.sin(4*f*Math.PI):atk?s:0;
  p.arm[2]=-10;p.elbow[2]=-65-12*beat;p.gear[2]=56+16*beat;
  p.back[2]=-67;p.wrist[2]=-39+25*beat
 }
 if(u.weapon==='hoe'){
  const work=['mine','build','repair','attack','reap'].includes(id),carry=id==='carry';
  const swing=id==='repair'?Math.sin(4*Math.PI*f):s;
  p.arm[2]=work?-24-8*swing:-11;p.elbow[2]=work?-56+23*swing:-76;
  p.gear[2]=carry?90:work?(id==='reap'?112:79)+35*swing:60+4*s;
  if(work){p.chest[2]=16+14*swing;p.head[2]=-5+4*s}
 }
}
function art(g,u,id,f,{path,line,oval,local,grad}){
 const n=u.tier,cloth=u.uniform||u.cloth,iron=u.armor,skin=u.skin,farm=u.coat==='shirt';
 const dark='#192635',ink='#302126',pale='#cce4e8',white='#fff4d2',brass='#d7a058',glint='#ffe6a0',brown='#894928';
 const metal=grad(dark,iron),rim=grad('#a96a3a',glint),wave=Math.sin(2*Math.PI*f);
 function stud(x,y,r=3){oval(x,y,r,r,brass,ink,1.2);oval(x-.5,y-.8,r*.55,r*.45,glint,null)}
 function lames(x,y,count,rows){
  local(x,y,0,()=>{for(let j=0;j<rows;j++)for(let i=0;i<count;i++)local(i*8,j*8,0,()=>{
   path('M0 0H8V8L4 10L0 8Z',iron,dark,1.2);
   line('M1 2H6M2 4V6',pale,1);line('M5 5L6 7',brass,1.6)
  })})
 }
 function neckguard(){
  path('M-42-13L-20-14Q-21 16-7 27L-14 40Q-39 36-53 25Q-44 9-42-13Z',metal);
  for(let i=0;i<4;i++)local(-43-i*2,-9+i*9,-8+i*8,()=>lames(0,0,i<2?3:4,1));
  line('M-51 25Q-36 35-14 38L-10 29Q-23 17-21-8',brass,3.6);
  path('M-33-8L-19-11L-14 14L-20 25L-30 17Z',metal);stud(-24,4,4)
 }
 function head(){
  const reed=u.helm==='reed',heavy=u.helm==='li',guard=u.helm==='dou';
  if(!reed)neckguard();
  else{
   path('M-39-15L-19-9L-24 9L-20 32L-39 25L-45 11Z',cloth);
   line('M-22-5Q-19 19 3 32L23 32',brown,2.6)
  }
  function tuft(){
   if(n===1)return;
   local(-3,-48,3*wave,()=>{
    g.scale(n===3?1:.76,n===3?1:.82);
    path('M-7 0Q-16-7-29-1L-23-10L-38-6Q-34-18-22-22L-26-25Q-3-28 6-1Z','#ad2d24');
    line('M-21-14Q-8-20-2-8','#ff8152',3);
    path('M-9-7H6L10 0H-12Z',rim)
   })
  }
  if(guard){
   path('M-44-11Q-44-52-3-53Q37-54 43-16L46-11Q8-19-44-8Z',grad(dark,'#79919a'));
   path('M-51 21L-17 22L-10 49L-39 43L-60 48Z',metal);
   for(let i=0;i<3;i++)local(-49-i*3,20+i*8,5,()=>lames(0,0,4+i,1));
   line('M-43-13Q0-24 44-15M-4-50Q12-40 12-18',brass,4);stud(11,-20,5);tuft();return
  }
  if(!reed){
   local(0,0,-2,()=>{
    g.scale(heavy?1.05:u.helm==='shade'?.86:.96,1);
    path('M-72-22Q-58-17-43-20C-34-34-32-50-5-51Q23-53 36-27Q39-15 72-22Q64-6 25-11L-43-8Q-68-12-72-22Z',grad('#1c2938','#647484'));
    path('M-42-23Q0-32 38-24L45-17L-47-14Z',metal);
    line('M-37-23Q0-29 37-23',heavy?brass:pale,3);
    path('M-72-23Q-57-15-42-18Q5-24 48-18L72-22Q65-3 32-11Q0-15-43-8Q-64-8-72-23Z',dark);
    line('M-71-22Q-60-12-39-16Q2-22 44-16L70-20',heavy?glint:pale,3.5);
    if(n>1)for(let i=-2;i<=2;i++)stud(i*15,-20,2);
    if(heavy){
     path('M0-49Q17-42 22-26L12-26Q10-40 0-49Z',rim);
     oval(18,-22,7,6,brass);oval(18,-22,3,3,'#8c3027')
    }
    tuft()
   });
   return
  }
  local(-2,-12,-3,()=>{
   g.scale(1.04,.86);
   oval(0,0,68,9,'#a26030');
   path('M-69 0Q-40-14-15-39Q0-48 14-39Q40-14 69 0Q0-9-69 0Z',grad('#a26030','#f4cc78',-50,40),ink,2.7);
   for(let i=-5;i<=5;i++)line('M'+(i*2)+' -38L'+(i*11)+' -5',i%2?'#ffffff52':'#20191c66',1.8);
   path('M-69-3Q-5-12 69-3L68 2Q-5-5-68 3Z','#e2ad53');
   line('M-39-19Q-6-25 39-19M-49-13Q0-18 48-13','#9f632c',2);
   if(n>1)path('M-20-34Q0-42 20-34L25-27Q0-32-26-26Z',cloth);
   if(n===3)path('M-23-34Q-49-48-51-34L-40-29L-56-19Q-39-16-23-34Z',cloth)
  })
 }
 function robe(){
  path('M-27-48Q-1-59 25-48L24-11L42 23L12 34L3 17L-5 36L-48 26L-25-12Z',cloth);
  path('M-25-48L-5-31L18-50L25-45L-10-12L-18-14L-9-25L-29-41Z',pale);
  line('M-42 22L-9 31L1 14M11 29L37 20',pale,3);
  if(!farm){
   lames(-20,-39,5,n===1?2:3);
   if(u.role==='guard')for(const s of [-1,1])local(17*s,-4,-13*s,()=>{
    path('M-16 0H16L18 51L0 56L-18 51Z',cloth);
    lames(-12,1,3,5);line('M-15 46L0 51L15 46',brass,3)
   });
   else if(n>1)for(const s of [-1,1])local(13*s,-2,-14*s,()=>lames(-8,0,2,n-1));
   path('M-25-52L-4-43L20-51L29-44L-3-33L-30-43Z',pale);
   line('M-26-45L-3-37L25-46',dark,2)
  }
  path('M-27-14Q0-8 26-14L27-4Q0 1-28-4Z',brown);
  path('M-4-12H10V-2H-4Z',rim);line('M0-7H6',ink,2)
 }
 function shoulder(){
  path('M-14-5Q0-15 13-5L16 21L-16 23Z',cloth);
  if(farm){line('M-12 13L13 12',pale,5);return}
  path('M-19 6Q-15-12 1-11Q14-9 16 6L11 11H-16Z',metal);
  if(n>1)local(-17,4,-6,()=>lames(0,0,4,n-1));
  line('M-17 5Q-3-2 14 4',n===3?brass:pale,3);
  if(n===3)stud(-3,-3,4)
 }
 function bracer(){
  path('M-13-4L12-3L10 19L-9 20Z',cloth);
  path('M-10 12L10 10L9 23L-8 24Z',farm?pale:metal);
  line('M-8 15L9 14M-7 20H8',farm?brown:brass,2)
 }
 function leg(far){
  // 远侧小腿在马腹另一边，遮在障泥后。阵亡离鞍时再露出。
  if(far&&u.horse&&!(id==='death'&&f>.55))return;
  path('M-11-2L10-4L8 28H-9Z',far?dark:cloth);
  line('M-9 3L9 10L-8 16L7 21',pale,2.5);
  if(n>1&&!farm){path('M-9 0L8-4L9 18L-7 21Z',metal);line('M-7 5L7 3M-5 17L7 14',brass,2)}
  path('M-9 21L7 19Q10 29 21 27Q25 36 13 36H-10Z',farm?brown:dark);
  line('M-8 33H14L20 31',farm?glint:pale,2.6);
  if(u.horse&&!far)line('M1 1Q-18 8-12 36H18Q25 20 1 1',brass,3)
 }
 function backKit(){
  if(!farm&&!u.horse&&(n>1||u.role==='guard'))local(-22,-14,4*wave,()=>{
   path('M7 0Q-26 1-53 31L-35 31L-44 47Q-15 44 6 27Z',cloth);
   line('M-35 41L-5 25',pale,2)
  });
  if(u.horse){
   // 马背上飘开的缺胯袍后襟，始终只染骑手衣料。
   local(-21,-33,5*wave,()=>{
    path('M3-4Q-29 7-70 3L-59 20L-79 33Q-48 51-23 42L12 22Z',cloth);
    line('M-66 32Q-38 46-9 29',pale,4)
   })
  }
  if(cross(u.weapon)||u.weapon==='bow')local(-49,-26,u.horse?-35:-24,()=>{
   for(let j=0;j<n+2;j++)local(6*j-13,0,0,()=>{
    line('M0 0V-50',brown,3);path('M0-35L-4-41V-55L3-50V-41Z',pale,ink,1)
   });
   path('M-19-24H17L13 21H-16Z',brown);line('M-17-18H16M-13 14H12',brass,4)
  });
  if(u.role==='medic')local(-46,-27,-11,()=>{
   for(let j=0;j<n;j++)local(0,-j*14,0,()=>{
    path('M-23-6H19V12H-23Z','#a25831');line('M-21-3H18',glint,3);stud(-3,4)
   });
   local(0,-n*14,0,()=>{for(const a of [-40,-8,31])local(0,8,a,()=>path('M0 0Q-12-10 0-26Q10-17 0 0','#5c914e'))})
  });
  if(u.role==='scout')local(-41,-32,-20,()=>{
   path('M-11-34H11L12 18H-10Z',brown);line('M-10-28H9M-9 12H10',brass,4);
   for(let i=0;i<n;i++)local(i*6-7,-30,0,()=>path('M-3 0V-20H3V0Z',white))
  });
  if(u.role==='zhentian'&&n>1)local(-47,-21,-16,()=>{
   for(let j=0;j<n-1;j++)oval(0,-j*22,15,15,metal);
   path('M-17-13H17L16 15H-15Z',brown);line('M-15-8H15',brass,3)
  });
  if(u.role==='worker'&&n>1)local(-43,-18,-13,()=>{
   if(n===3)for(let i=-1;i<=1;i++)local(i*7,-20,i*16,()=>{
    path('M0 2Q-11-19 0-32Q10-16 0 2Z',i?'#89a04b':'#587847');line('M0 2V-19',glint,1.5)
   });
   path('M-20-23L18-21L15 21L-13 19Z','#c59149');
   for(let j=-15;j<19;j+=7)line('M-15 '+j+'h29',brown,2);
   line('M-10-21L-6 17M5-21L7 18',glint,3)
  });
  if(u.role==='tuhuo'&&n>1)local(-38,-19,-20,()=>{
   for(let j=0;j<n-1;j++)local(-j*13,0,0,()=>{
    path('M-6-35H6V15H-6Z','#b97837');line('M-5-30H5M-5-23H5',glint,3)
   });
   path('M-22-11H10V16H-20Z',brown);line('M-21-6H9',brass,3)
  })
 }
 function shield(){
  const small=u.shield==='round';
  g.scale(small?.71:.82+.06*n,small?.65:.69+.11*n);
  path('M-27-47Q-4-56 25-49L31-35L27 53Q-2 59-26 54L-33-34Z',rim);
  path('M-23-42Q0-50 21-43L26-32L22 48Q-2 52-22 48L-27-32Z',metal);
  for(let i=-1;i<=1;i++)line('M'+(i*13)+' -40v85','#101d2e88',2);
  // 幡脚般的细长兽面。外框留出月白卷眉。
  for(const s of [-1,1]){g.save();g.scale(s,1);
   path('M0-10Q6-22 20-25L15-13L22-14L14-3L6-5L0 6Z',pale);
   path('M4-9L17-13Q12-1 4-9Z',brass);
   if(n>1)path('M4 10L20 1L12 25L10 14L3 30Z',rim);
   if(n===3){stud(17,-35);stud(16,41);line('M4-25L14-33',brass,3)}
   g.restore()
  }
  stud(0,4,6)
 }
 function fingers(){
  if(!gripFor(u,id,f))return;
  oval(0,0,9,10,skin);line('M-5 2L-2 5M0 1L3 5','#a85e46',1.4);
  path('M-7-4Q-10-12-2-10L4-7Q6-3 0-3Z',skin,ink,1.2)
 }
 function flame(){
  if(!['attack','blaze'].includes(id)||f<.36||f>.88)return;
  const t=(f-.36)/.52;
  for(let i=0;i<6;i++){
   const q=(i/6+t)%1;
   oval(-6-q*q*47+Math.cos(i*9)*9,-10-q*74,10+q*12,8+q*12,'rgba(84,79,76,'+(.63*(1-q))+')',null)
  }
  if(t>.8)return;
  g.scale(.75+.28*Math.sin(t*14),.57+.53*Math.sin(t*3.9));
  path('M-7 0Q-33-20-22-54L-13-38Q-6-68-21-90Q0-79 6-55L13-67Q29-36 8-2Z','#ec481b','#a13820',1.8);
  path('M-5 0Q-20-22-16-36L-7-25L-7-68Q11-47 5-28L15-39Q17-16 6 0Z','#ffad21',null);
  path('M-4 1Q-9-19-3-39L6-16L5 1Z','#fffac0',null);
  for(let i=1;i<=4;i++)oval(i%2?26:-31,-10-i*14+wave*6,2.5,4,'#ffb026',null)
 }
 function bow(){
  for(const s of [-1,1]){
   g.save();g.scale(1,s);
   path('M-3 2Q-3-12 5-31Q12-42-4-50L-12-64L-4-61Q-3-54 8-49Q21-42 12-25L4 2Z',brown);
   line('M4-4Q13-36 10-40L-4-52',n===3?glint:pale,2);
   if(n>1)line('M-7-55L-11-63',brass,4);
   g.restore()
  }
 }
 const bowSize=(u.horse?.82:.92)+.045*n;
 function string(x,y,loose){
  const slack=id==='nock',release=loose&&!slack;
  line('M-11-62L'+(release?-9:x)+' '+(release?0:y)+'L-11 62',ink,1.7);
  if(!release)local(x,y,Math.atan2(-y,0-x)/rad,()=>{
   line('M0 0H105',brown,3);path('M99-5L115 0L99 5Z',pale);
   path('M0 0L-8-5H8L15 0Z',white)
  })
 }
 function bowgun(){
  const big=u.weapon==='siegeBow',a=big?69+4*n:54+3*n,b=big?64+5*n:31+3*n;
  const hold=stringAt(id,f),shot=id==='attack'&&f>.49;
  const load=id==='span'||id==='load';
  path('M-5 27L-6-'+a+'H6L6 27Z',grad('#83432a','#deb46c',-7,7));
  line('M-4 22H4M-4 16H4',brass,3);
  if(big){
   path('M-7-77L-17-90L-15-102H15L17-90L7-77',null,ink,6);
   path('M-7-77L-17-90L-15-102H15L17-90L7-77',null,'#a5bdc1',3);
   path('M-9 14L-14 20L-9 32H9L14 20L9 14Z',metal);stud(0,22,5)
  }
  for(const s of [-1,1]){
   g.save();g.scale(s,1);
   path([[0,-a+5],[b*.5,-a+4],[b,-36],[b-3,-32],[b*.45,-a+14],[0,-a+15]].map(([x,y],j)=>(j?'L':'M')+x+' '+y).join('')+'Z',big?metal:brown);
   line('M1 '+(8-a)+'L'+b*.48+' '+(8-a)+'L'+b+' -36',big?brass:pale,2);
   line('M'+b+' -36L0 -'+hold,ink,2);
   if(n>1)stud(b*.45,10-a,3);
   g.restore()
  }
  if(!shot&&(!load||f>.87)){
   line('M0-19V-'+(a+5),pale,3);
   path('M-5-'+a+'L0-'+(a+14)+'L5-'+a+'Z','#e7f3eb')
  }
  line('M-7-8H7',brass,4)
 }
 function bomb(){
  const attack=throwing(id);
  if(attack&&f>=.69)return;
  const lit=attack&&f>.16;
  local(0,-16,0,()=>{
   oval(0,0,15+2*n,15+2*n,grad('#141b28','#5e7080',-15,14),ink,2.5);
   path('M-6-12V-19H6V-12Z',brass);
   line('M-10-6Q-5-11 0-10',pale,2);
   if(n>1)line('M-17 2Q0 8 17 1',brass,3);
   if(n===3)stud(0,5,4);
   line('M0-19Q6-27 13-19L17-15',ink,3);
   if(lit){
    local(17,-15,20*wave,()=>{
     path('M-4 3L-9-10L-4-6L-3-22L6-6L9-9L5 3Z','#e3491d');
     oval(0,-3,4,6,'#ffdf45',null)
    })
   }
  });
  if(!attack||f<.29){
   const tip=attack?Math.min(1,f/.16):0;
   line('M30-4L'+(29-12*tip)+' '+(-26-5*tip),brown,5);
   oval(29-12*tip,-26-5*tip,3,4,'#ff8c1f',ink,1)
  }
 }
 function kit(){
  if(u.role==='drummer')local(31,-13,6,()=>{
   g.scale(.79+.12*n,.79+.1*n);
   path('M-27-12Q-32 6-24 22Q0 33 24 22Q34 4 27-12Z','#a33725');
   oval(0,-12,28,12,'#f4daab');
   line('M-25 18Q0 30 25 18',glint,4);
   for(let j=-2;j<=2;j++)stud(11*j,6-j*j,2);
   if(n>1)path('M-8 14L0 7L8 14L0 22Z',brass)
  })
 }
 function weapon(){
  if(u.weapon==='bomb'){bomb();return true}
  if(cross(u.weapon)){bowgun();return true}
  if(poles.includes(u.weapon)){
   const reach=u.weapon==='shaft'?122:101;
   path('M-4 68V-'+reach+'H4V68Z',brown);
   line('M1 66V-'+reach,brass,2);
   local(0,-reach,0,()=>{
    g.scale(.8+n*.12,.72+n*.15);
    path(u.weapon==='shaft'?'M-6 0L-9-15L0-48L9-15L6 0Z':
      u.weapon==='ge'?'M-5 1L-7-53Q19-44 19-26L9-15L8-3Z':
      'M-7 0L-9-18L-20-22L-18-35L-6-30L1-46L8-31Q25-31 32-45Q40-21 34-3Q20-15 6-11L6 0Z',pale);
    line('M0-3V-31','#6f858d',4);
    if(n>1)path('M-6 3Q-26 5-20 35L-13 21L-10 29L0 3Z','#b13822');
    path('M-7-3H7V9H-7Z',rim);if(n===3)stud(0,3,4)
   });return true
  }
  if(u.weapon==='herb'){
   if(id==='dress'){path('M-9-4H9V-30H-9Z',white);oval(0,-30,10,5,pale)}
   else for(let j=-1;j<=1;j++)local(0,-5,j*26,()=>path('M0 0Q-16-18 0-36Q16-20 0 0','#668442'));
   return true
  }
  if(u.weapon==='mallet'){line('M0 6V-37',brown,6);oval(0,-39,8,8,brass);return true}
  if(u.weapon==='sword'||u.weapon==='knife'){
   if(u.weapon==='knife')g.scale(.82,.57);
   g.scale(1,.78+n*.09);
   path('M-4 18V-18H4V18Z',brown);stud(0,18,5);
   path('M-6-14L-12-92Q-2-89 8-71L6-14Z','#eff9f4');
   path('M-5-17L-10-88L1-73L1-17Z','#7694a1',null);
   path('M-14-20Q0-14 15-20L12-11H-12Z',rim);
   return true
  }
  if(u.weapon==='tube'){
   path('M-5 50V-55H5V50Z',brown);line('M2 48V-53',brass,2);
   const len=85+n*10,r=7+n*1.5;
   local(0,-len,0,()=>{
    g.scale(r/11,1);
    path('M-11 0H11V'+(len-16)+'H-11Z',grad('#714322','#ecb653',-10,9));
    line('M-4 3V'+(len-19),glint,2.5);
    for(let k=6;k<len-18;k+=25){
     line('M-12 '+k+'h24',ink,5);line('M-11 '+(k-1)+'h22',brass,2.5)
    }
    if(n>1)path('M-12 1H12V13H-12Z',metal);
    if(n===3){line('M-12 10H12M-11 15H11',brass,2);stud(-5,6,2.5)}
    oval(0,0,12,4,dark,brass,2.6);flame()
   });
   return true
  }
  if(u.weapon==='spear'){
   const tip=-151-6*n;
   path('M-4 89V'+tip+'H4V89Z',brown);line('M1 87V'+tip,brass,2);
   local(0,tip,0,()=>{
    path('M-4 6L-8-8L0-41L8-8L4 6Z',pale);
    path('M0-36L7-8L0 4Z','#657685',null);
    for(const s of n>1?[1,-1]:[1]){g.save();g.scale(s,1);
     path('M3 2Q24 2 16 26Q14 10 3 11Z',pale);g.restore()
    }
    path('M-6 1H6V18H-6Z',rim);
    if(n===3)path('M-4 17Q-23 17-16 49L-10 40L-7 55L0 18Z','#a43b26')
   });
   return true
  }
  if(u.weapon==='hoe'){
   if(id==='carry'){
    path('M-6 12V-48L-35-52L-44-35L-42 7Z','#c08c46');
    line('M-42 4L-9-45M-40-40L-6 1',glint,3);return true
   }
   path('M-4 32V-83H4V32Z','#ac6639');line('M1 28V-80',glint,1.5);
   local(0,-76,0,()=>{
    g.scale(.8+.09*n,1);
    path(id==='mine'?'M-31 11Q-3-24 34 9L4 1H-4Z':
     id==='reap'?'M-5-4Q35-20 29 20Q22-1-5 4Z':
     ['build','repair'].includes(id)?'M-18-10H21V10H-18Z':'M-7-7L32-9L37 10L-7 3Z',iron);
    line('M-4-4L12-5',pale,2)
   });
   return true
  }
  return u.weapon==='none'
 }
 function horse(){
  const coat=u.horseColor,hide=grad(coat,'#592e2b',-60,106),run=running(id),mane='#38272b';
  local(0,-98,0,()=>{
   if(id==='death')g.globalAlpha=Math.max(0,1-f/.72);
   local(-66,-17,run?22+13*wave:wave*6,()=>{
    path('M4 5Q-25-21-36 12Q-47 52-72 58Q-54 67-36 52L-45 65Q-10 57-14 20L8 15Z',mane);
    line('M0 3Q-29-9-32 20Q-35 42-51 53','#855441',3);
    line('M-29 2L-18 14',brass,5)
   });
   function foot(x,far,hind){
    const ph=2*Math.PI*f+(hind===far?0:Math.PI),kick=run?30*Math.sin(ph):hind?far?-15:17:far?16:-18;
    local(x,14,kick,()=>{
     const col=far?'#522e29':coat;
     path('M-15-12Q-17 18-7 42L7 43Q8 18 15-9Z',col);
     local(0,39,run?Math.max(0,Math.cos(ph))*47:hind?-12:9,()=>{
      path('M-7-4Q-3 10-6 33L7 34L6-4Z',col);
      path('M-6 21L6 24L8 36H-7Z',far?'#a89787':'#f1e3c6');
      path('M-7 34L8 33L16 44H-8Z',dark);line('M-4 41H10','#90857a',2)
     })
    })
   }
   foot(-38,true,true);foot(52,true,false);
   path('M-78-2Q-74-45-24-32Q24-20 37-39Q50-82 88-91L101-65Q88-44 88-13Q85 37 32 37Q-31 48-67 23Z',hide);
   path('M-69-12Q-62-32-28-27Q-40-17-69-12','#ffd09b55',null);
   path('M24-31Q33-42 30-47L43-46L38-54Q51-89 83-92L87-77Q67-76 51-28Z',mane);
   line('M45-51Q54-76 74-80','#91604a',3);
   foot(-58,false,true);foot(34,false,false);
   path('M-53-32L28-34L34 19Q-4 45-59 23Z','#263647');
   line('M-53 17Q-12 34 27 14M-51 11Q-14 28 27 8',pale,3);
   path('M-43-39Q-7-28 23-44L28-28L-43-24Z',brown);
   line('M21-28Q59 7 85-5',ink,10);line('M22-30Q58 5 85-7',brass,4);
   if(n>1)for(let j=0;j<n;j++)local(50+j*12,-5+j%2*4,0,()=>{
    path('M-2 0L-7 20H7L2 0Z','#b03d2a');stud(0,0,4)
   });
   local(85,-75,(run?7:3)*wave,()=>{
    path('M-20 14L-15-12L-20-35L-5-21L9-34L10-18Q25-9 42 28Q45 46 26 43Q13 41 5 23Z',coat);
    path('M3-17L16-8L32 29L25 30L12 8Z','#f0dfbd',null);
    path('M17 26L37 19Q54 39 34 46L24 44Z','#d79368');
    oval(37,33,3,2,mane);oval(9,2,5,6,dark);oval(10,0,2,2,white,null);
    line('M-15-12L14 28L37 19M14 29Q-37 63-81 26',ink,5);
    line('M-15-12L14 28L37 19',brass,2.5);stud(14,28,4);
    if(n===3){path('M-12-16L12-20L24-9L2-6Z',dark);stud(8,-13,5)}
   })
  })
 }
 return {head,robe,shoulder,leg,bracer,backKit,shield,fingers,weapon,horse,kit,bow,bowScale:bowSize,string}
}
})();

// 元朝 · 尖顶合瓣盔、耳后环辫、窄袖骑袍。各层甲片与马具不参与军服换色。
(()=>{
 const roles={worker:"大都农户",scout:"探骑",infantry:"汉军刀盾卒",swordsman:"腰刀手",pike:"长枪卒",ge:"长柄刀手",
  guard:"宿卫斧士",cavalry:"轻装刀骑",lancer:"披甲矛骑",rider:"蒙古骑射",archer:"汉军弓手",medic:"军医",
  drummer:"战鼓手",qiexue:"怯薛",chong:"手铳手",huihui:"回回炮匠"};
 for(const [r,weapon,verb,extra] of [
  ["qiexue","lance","挺枪",{charge:["扈从冲锋",.84,true]}],
  ["chong","tube","举铳",{ignite:["引火放铳",1.15,false]}],
  ["huihui","baton","挥杖",{direct:["指挥装填",1.4,true]}]
 ]){types[r]=roles[r];formations[r]=[roles[r],weapon,verb,extra]}
 const tools={infantry:"sabre",swordsman:"sabre",pike:"pike",ge:"glaive",guard:"axe",
  cavalry:"sabre",scout:"knife",lancer:"spear"};
 const poles=["lance","spear","pike","glaive","axe"];
 const civilian=role=>["worker","medic","huihui"].includes(role);
 const helmFor=u=>civilian(u.role)?"square":["leather","rib","spire"][u.tier-1];
 // 以火孔为固定参照。持绳手靠近时铳身仍由另一只手托住。
 const lightAt=(id,f)=>["attack","ignite"].includes(id)?Math.max(0,Math.min(1,(f-.14)/.31,(.74-f)/.19)):0;
 const socket=(id,f)=>[47-13*lightAt(id,f),26-9*lightAt(id,f)];
 function gripFor(u,id,f){
  if(u.weapon==="tube")return socket(id,f);
  if(u.weapon==="hoe")return [32,0];
  if(poles.includes(u.weapon))return [["pike","spear"].includes(u.weapon)?45:39,0]
 }
 registerNation("YUAN",{
  name:"元军",roles,defaultRole:"infantry",helm:"spire",helmFor,coat:"stud",
  helms:{square:"四角幞笠",leather:"尖座皮盔",rib:"合瓣盔",spire:"尖顶垂甲盔"},
  coats:{coat:"窄袖袍",stud:"钉甲",lamella:"铁札甲"},
  weapons:{hoe:"锄",bow:"角弓",lance:"亲卫枪",spear:"翼矛",pike:"长枪",glaive:"长柄刀",axe:"长斧",sabre:"腰刀",knife:"短刀",
   tube:"铜手铳",baton:"号杖",mallet:"鼓槌",herb:"药束",none:"空手"},
  twoHanded:["hoe","tube","bow",...poles],scale:u=>u.horse?.84:.94,
  catalogScale:u=>u.horse?.37:poles.includes(u.weapon)?.41:.46,
  catalogX:u=>u.horse?62:poles.includes(u.weapon)?45:["worker","chong"].includes(u.role)?53:71,
  previewOffset:(u,id)=>id==="death"?[0,-52]:[0,0],gripFor,pose,art
 });
 for(const [role,name] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
  const farm=civilian(role),heavy=role==="qiexue",guard=role==="guard";
  roster.push({side:"YUAN",role,tier,id:"YUAN_"+role+"_L"+tier,name:"元 · "+name+" L"+tier,
   horse:["qiexue","scout","cavalry","lancer","rider"].includes(role),weapon:tools[role]||formations[role][1],
   beard:heavy||role==="medic",cape:false,helm:helmFor({role,tier}),shield:role==="infantry"?"round":"none",
   coat:farm||role==="scout"?"coat":heavy||guard||tier===3?"lamella":"stud",cloth:farm?"#4466a1":"#1755b4",
   armor:farm?"#875134":["#81442c","#454958","#313747"][tier-1],skin:farm?"#eaa66a":"#ffbf7a",
   horseColor:(heavy?["#996044","#69413a","#4f4142"]:role==="lancer"?["#8b6657","#9a8875","#a59d97"]:["#b5673b","#d49357","#dbb88c"])[tier-1],bones:{},frames:{}})
 }
 function pose(p,u,id,f){
  const w=Math.sin(f*2*Math.PI),run=running(id),hurt=id==="hit"?Math.sin(f*Math.PI):0;
  const thrust=Math.exp(-(((f-.5)/.17)**2)),s=firing(id)||id==="charge"?thrust:0;
  if(u.horse){
   p.root[0]-=14;p.root[1]-=3;
   p.leg[2]=-44;p.knee[2]=69;p.far[2]=-12;p.shin[2]=39
  }else if(!run){
   p.leg[2]=31;p.knee[2]=-34;p.far[2]=-22;p.shin[2]=18;p.root[1]+=9
  }
  const r=u.role;
  if(poles.includes(u.weapon)){
   const hit=["hook","breach"].includes(id)?thrust:s,brace=id==="brace";
   p.chest[2]=(u.horse?10:6)+6*run+10*hit-14*hurt;p.head[2]-=7;
   p.arm[2]=-5-31*hit+3*w;p.elbow[2]=-77+8*hit;
   const rest={lance:51,spear:35,glaive:42,pike:34,axe:57}[u.weapon];
   p.gear[2]=brace?82+3*w:id==="charge"?76+14*s+3*w:rest+3*w+(r==="ge"?69:r==="guard"?55:89-rest)*hit;
   if(brace){p.chest[2]=12;p.root[1]+=5;p.leg[2]=42;p.far[2]=-35}
  }else if(u.weapon==="bow"){
   const draw=id==="aim"?f:firing(id)?Math.exp(-(((f-.42)/.19)**2)):0;
   const pick=id==="nock"?Math.sin(Math.PI*Math.min(1,f/.83)):0;
   p.chest[2]=(u.horse?-8:1)-6*draw+3*w-12*hurt;p.head[2]+=u.horse?7:1;
   p.back[2]=-66-15*draw+20*pick;p.wrist[2]=-28-4*draw;
   p.arm[2]=-50+42*draw+3*w+159*pick;p.elbow[2]=-67-91*draw+80*pick
  }else if(u.weapon==="tube"){
   const reach=lightAt(id,f),kick=["attack","ignite"].includes(id)?Math.exp(-(((f-.6)/.075)**2)):0;
   p.chest[2]=6-10*kick-12*hurt;p.head[2]+=5*reach-4*kick;
   p.arm[2]=-9-9*reach;p.elbow[2]=-123+8*reach;
   p.gear[2]=68+20*reach-7*kick+2*w;p.root[0]-=8*kick
  }else if(u.weapon==="baton"){
   const call=id==="direct"?Math.sin(Math.PI*f)**2:s;
   p.chest[2]=8+8*call-12*hurt;p.arm[2]=-6-56*call;p.elbow[2]=-78-12*call;
   p.gear[2]=68+41*call+6*w;p.back[2]=-41-29*call;p.wrist[2]=-43+18*call
  }else if(u.weapon==="mallet"){
   const beat=id==="roll"?Math.sin(4*Math.PI*f):id==="attack"?w:0;
   p.arm[2]=-18-13*beat;p.elbow[2]=-66-19*beat;p.gear[2]=p.chest[2]+67-30*beat;
   p.back[2]=-84+18*beat;p.wrist[2]=-26
  }else if(u.weapon==="herb"){
   const wrap=id==="dress"?w:0;
   p.arm[2]=-13-42*s+24*wrap;p.elbow[2]=-66-10*wrap;
   p.back[2]=-44-22*wrap;p.wrist[2]=-28;p.gear[2]=44+25*wrap+22*s
  }else if((u.weapon==="sabre"&&u.shield==="none")||u.weapon==="knife"){
   const look=id==="look",hit=["stab","dash"].includes(id)?thrust:s;
   p.chest[2]=(r==="scout"?17:6)+11*hit-16*look-10*hurt;p.head[2]-=8;
   p.arm[2]=-13-55*hit+w*5;p.elbow[2]=-65+34*hit;
   p.gear[2]=(r==="scout"?126:r==="cavalry"?63:58)+5*w+(r==="scout"?-42:69)*hit;
   if(!look){p.back[2]=-44+23*hit;p.wrist[2]=-43}
  }else if(u.weapon==="sabre"){
   const bash=id==="bash"?thrust:0,guard=id==="guard"?1:0;
   p.back[2]=-45-32*guard-28*bash;p.wrist[2]=-37-7*guard;
   p.arm[2]=42+4*w-109*s;p.elbow[2]=-52-30*s;
   p.gear[2]=-110+4*w+211*s-58*(id==="death"?f:0)
  }else if(u.weapon==="hoe"){
   const work=["build","repair","attack","mine","reap"].includes(id),v=id==="repair"?Math.sin(4*f*Math.PI):w;
   p.chest[2]=(work?20+12*v:10)-15*hurt;p.head[2]-=p.chest[2]*.6;
   p.arm[2]=work?-16-9*v:-12;p.elbow[2]=work?-65+25*v:-73;
   p.gear[2]=work?(id==="reap"?106+16*v:76+43*v):61+4*w
  }
 }
 function art(g,u,act,f,{path,line,oval,local,grad,pose}){
  const L=u.tier,role=u.role,farm=role==="worker",heavy=role==="qiexue",horseman=u.horse;
  const thick=heavy||role==="guard";
  const cloth=u.uniform||u.cloth,ink="#281b21",hair="#2b2023",hide="#733b27",leather="#b46031",gold="#f2b452",light="#ffe6a1",silver="#aabbbc";
  const iron=grad("#192334",u.armor),rim=grad("#a45524",gold),steel=grad("#738697","#e9f6ee");
  function bind(d,col,w){line(d,ink,w+3);line(d,col,w)}
  function rivet(x,y,r=3){oval(x,y,r,r,gold,ink,1.3);oval(x-r*.25,y-r*.32,r*.43,r*.38,light,null)}
  function plates(x,y,n,col=iron){
   local(x,y,0,()=>{
    for(let j=0;j<n;j++)local(j*10,0,0,()=>{
     path("M0 0H10V11L5 13L0 11Z",col,ink,1.3);
     line("M2 10H7",silver,1.4);line("M3 3L6 5",gold,1.7)
    })
   })
  }
  function braid(x,y,angle){
   local(x,y,angle,()=>{
    const d="M0 0Q-1 18-11 29Q-35 49-42 29Q-47 13-19 14L-6 0";
    bind(d,hair,8);line("M-4 9L-10 6M-12 19L-18 15M-39 21L-34 25M-29 35L-27 40M-10 24L-5 27","#84584a",2.3);
    bind("M-42 26L-38 34",gold,4)
   })
  }
  function head(){
   const hat=u.helm,cap=hat==="square",high=hat==="spire",soft=hat==="leather";
   path("M-33-15Q-19-40 17-26Q37-21 34 5L30 23L8 35L-29 27Q-41 13-33-15Z",hair);
   if(!cap){
    path("M-36-13L-42 10L-53 36L-20 44L-11 25L-17-10Z",soft?hide:iron);
    if(high||heavy){
     for(let i=0;i<3;i++)local(-38-5*i,3+10*i,12,()=>plates(0,0,3));
     bind("M-51 35L-22 41",leather,3)
    }
   }
   path("M-22-13Q0-25 31-14L33 4L37 10L33 14Q33 31 16 34Q-7 37-20 20L-26 6Z",grad("#d87948",u.skin,-25,12));
   path("M-21-8L31-14L32-5L9-4L-9 0L-15 13Z","#873f293b",null);
   oval(-19,10,6,8,u.skin);line("M-22 10Q-17 5-17 14","#ad542e",2);
   path("M-19-10L-14 8L-10-2L-5-10L-1-4L6-11L12-7L21-16Z",hair);
   const shut=act==="death"&&f>.27||act==="hit"&&f<.44||act==="idle"&&f>.85&&f<.91;
   for(const [x,k] of [[2,1],[25,.69]])local(x,8,0,()=>{
    g.scale(k,1);
    if(shut)line("M-8 0Q0 6 7 0",ink,3);
    else{
     path("M-9-3Q1-5 8-2Q9 8 1 8Q-7 8-9-3Z","#fff4d7",ink,1.5);
     oval(2,2,5,6,hair,null);oval(3,5,3,1.6,"#994522",null);oval(.7,0,1.8,1.8,"white",null);
     line("M-10-4L7-2",ink,2.6)
    }
    line(x===2?"M-10-10L7-6":"M-8-6L7-10",ink,3.6)
   });
   line("M14 12L18 16L14 17M-9 18L-4 19","#b9613c",2);
   line("M9 24Q15 22 21 24",ink,2);
   if(u.beard){
    path("M-1 24Q14 16 27 23L30 27L16 23L11 23L-3 29Z",hair,ink,1);
    path("M5 30L15 33L24 29L18 40L11 39Z",hair)
   }
   if(cap){
    // 幞笠的四角和深檐，取《魁本对相四言杂字》图形的近侧面。
    local(0,-12,0,()=>{
     g.scale(1,.87+L*.09);
     path("M-53 0Q-29-13-26-39L-3-48L24-43Q27-22 45-9L14 1L-19-4L-40 4Z",grad("#272331","#584038"));
     path("M-26-39L-3-48L24-43L4-34Z","#87604b");
     path("M-16-39L-3-44L15-42L4-37Z",hair,null);
     line("M4-34Q3-11 14 0M-25-37Q-14-15-19-5","#ba8852",2.7);
     line("M-47 0L-20-9L13-4L39-11",L>1?gold:leather,3);
     if(L>1){bind("M-31-12Q-36 5-46 25",hide,7);rivet(-30,-9,4)}
     if(L===3){bind("M-35-8Q-53-3-58 10",leather,6);bind("M-2-48V-53",hide,5)}
    });
    return
   }
   if(horseman)braid(-22,1,4+4*Math.sin(f*Math.PI*2));
   else bind("M-29 0L-35 27L-22 32",hide,8);
   const tip=high?-67:soft?-48:-54;
   local(0,-12,0,()=>{
    g.scale(1,(-tip-12)/54);
    path("M-39 2Q-39-26-20-37L1-55L18-43Q38-30 39-5L18-3Z",soft?grad(hide,leather):iron);
    for(const d of ["M1-51Q-22-28-21-5","M2-52Q13-33 14-8","M5-50Q32-29 32-10"])
     bind(d,high?gold:soft?"#db9555":silver,high?4:2.4);
    line("M7-39Q18-29 19-14","#fff6d340",4)
   });
   local(1,tip,0,()=>{
    if(soft)g.scale(.82,.8);
    path("M-10 6L-4-1L-3-9H3L5-1L11 6Z",rim);line("M-3-6H3",light,2)
   });
   path("M-41-18Q-8-27 37-23L43-15L10-13L-38-6Z",high?rim:hide);
   line("M-37-10Q-5-17 37-18",soft?leather:light,2);
   for(const x of [-30,-12,30])rivet(x,x<0?-14:-19,2.6);
   if(high){path("M1-17L11-33L22-18L12-9Z",rim);oval(12,-20,4,5,"#317873")}
   if(!soft){bind("M-27-9L-21 13",hide,8);rivet(-24,0,4)}
  }
  function robe(){
   path("M-30-47L-7-56L27-46L23 2L-26 2Z",cloth);
   if(horseman)g.rotate(-pose.chest[2]*rad*.8);
   path("M-26-7L23-9L43 33L15 42L-3 36L-20 42L-45 32Z",cloth);
   if(horseman){
    // 后襟贴鞍，短边止于臀侧，袍褶自腰间散到膝前。
    path("M-22-21L-36-9L-61-3L-65 23Q-39 42-12 39L15 30L20 0Z",cloth);
    line("M-59 20Q-44 30-23 32M-49 0L-50 17M-35-3L-40 21","#2118335e",3);
    line("M-60 22Q-44 32-20 35",light,3)
   }
   for(const x of [-23,-12,0,12,22])line("M"+x+" 1l"+Math.round(x*.44)+" 30","#20123152",2.5);
   line("M-39 29L-21 35L-4 31L15 36L37 29",light,3);
   if(thick){
    // 从裙甲下露出内袍。骑袍下缘在镫上方，前后两幅分别覆于膝外和鞍侧。
    if(heavy){
     path("M-27-15L-66-5L-74 40L-39 58L-11 53L-4 36L8 53L41 48L56 30L28-12Z",cloth);
     line("M-66 36L-38 50L-16 46M14 45L38 40L49 29",light,2.4);
     line("M-50 35L-42-2M-35 42L-28 3M32 35L22 7","#16163d77",2.6)
    }else{
     path("M-25-6L-55 36L-27 48L-9 42L-3 29L9 43L41 46L55 33L19-8Z",cloth);
     line("M-49 34L-25 42L-11 37M12 37L38 40L50 32",light,2.5)
    }
   }
   if(horseman)g.rotate(pose.chest[2]*rad*.8);
   if(u.coat==="lamella"){
    for(let i=0;i<3;i++)plates(-24,-45+10*i,5);
    if(thick)for(const s of [-1,1])local(s*23,-4,-s*15,()=>{
     for(let j=0;j<L;j++)plates(-15,j*9,3);
     bind("M-16 "+(L*9+2)+"h32",leather,4)
    })
   }else if(u.coat==="stud"){
    path("M-23-45H25V-12L-22-9Z",hide);
    for(let j=0;j<3;j++)for(let k=0;k<4;k++)rivet(-17+11*k,-40+j*11,1.8)
   }else bind("M-19-47L10-32M22-47L-14-12",light,4);
   bind("M-26-10Q-1-4 26-11",hide,8);
   path("M3-13L17-14L18-6L4-4Z",rim);
   path("M-28-56L24-57L26-48L10-38L-25-43Z",cloth);
   line("M-22-48L9-42L23-50",light,3);
   if(farm&&L>1)path("M-27-10L-9-7L-11 7L-28 5Z",leather)
  }
  let rearArm=false;
  function shoulder(){
   path("M-14-3Q-1-21 13-6L14 21L-12 23Z",cloth);
   line("M-10 17L11 15",light,2);
   if(u.coat==="coat")return;
   if(!rearArm&&u.weapon==="bow"&&act==="nock"&&f>=.4&&f<.83){
    local(...pose.elbow,()=>local(...pose.hand,()=>{
     const t=(f-.4)/.43;
     g.rotate((-pose.arm[2]-pose.elbow[2]+75*(1-t))*rad);
     bind("M4 0H78",light,2.7);path("M74-5L90 0L74 5Z",silver)
    }))
   }
   if(u.weapon==="bow"&&(firing(act)||act==="aim")){
    const tension=act==="aim"?f:Math.exp(-(((f-.42)/.19)**2));
    g.scale(1-.46*tension,1-.43*tension)
   }
   g.rotate(-pose.arm[2]*rad*.54);
   if(thick){
    path("M-24-8L-33 9L-29 33L-10 43L13 36L20 4L9-11Z",cloth);
    line("M-26 30L-10 38L9 32",light,2);
    g.scale(1.33,1.13)
   }
   for(let j=(thick?L+1:L-1);j>=0;j--)local(-j*1.5,6*j,0,()=>{
    path("M-17 5Q-15-18 3-13Q15-12 16 3Q-2 14-17 9Z",j?iron:u.armor);
    line("M-14 6Q-1 9 13 2",j?silver:gold,2)
   });
   rivet(-3,-5,4)
  }
  function leg(far){
   path("M-11-4L10-7L7 23Q11 30 23 23L22 32L15 35H-10Z",far?hair:hide);
   line("M-8 31H13L21 28M-9-1L8-3",leather,3);
   if(heavy||L===3)bind("M-8 6L8 4M-8 14L7 13",farm?light:gold,2);
   if(horseman)bind("M-10 16Q-16 39 2 38L13 36L14 25",silver,3)
  }
  function shield(){
   g.scale(.82+L*.11,(u.shield==="tower"?1.26:1)*(.93+L*.12));
   oval(0,0,37,37,hide,ink,3);
   for(let i=0;i<6;i++)oval(0,0,33-i*4,33-i*4,i%2?"#9f5127":"#d88d43",ink,1);
   for(let i=0;i<8;i++)local(0,0,i*45,()=>{
    if(L>1&&i%2===0){
     path("M-5-10Q-20-13-12-21Q-8-23-6-21Q0-34 6-21Q15-23 14-16Q12-11 5-10Z",iron,ink,1.6);
     line("M-8-15L0-19L8-15",gold,2)
    }
    if(L===3)rivet(0,-32,3);
    else line("M-2-33L2-30",light,2)
   });
   oval(0,0,13,13,iron);rivet(0,0,8)
  }
  function backKit(){
   if(role==="scout"){
    local(-48,-14,-27,()=>{
     bind("M0 13V-47",hide,16);bind("M-9-46H9M-7 10H7",gold,4);
     if(L>1)bind("M0-48V-63",light,8);
     if(L===3)path("M-4-61L-26-57L-19-48L-5-51Z",leather)
    })
   }
   if(role==="medic"){
    bind("M-50-43L-10-34M-46-30L-13-11",hide,7);
    local(-43,-20,-10,()=>{
     for(let j=0;j<3+L;j++)local(-12+j*4,-26,22*j-55,()=>{
      path("M0 5Q-13-6 0-28Q14-21 0 5Z","#76984b");line("M0 2V-18",light,1.6)
     });
     for(let j=0;j<Math.min(2,L);j++)local(0,j*21,0,()=>{
      path("M-24-26H13V-5H-24Z",hide);bind("M-23-21H11",leather,5);rivet(-8,-17)
     });
     if(L===3)bind("M-26-26V15",light,8)
    })
   }
   if(role==="huihui"){
    bind("M-61-39L-18-33M-51-14L-22-8",hide,7);
    local(-50,-21,-16,()=>{
     bind("M0 35V-58",leather,8);bind("M-19-54H19",hide,18);
     if(L>1)bind("M-14 28V-46",silver,5);
     for(let j=0;j<3;j++)oval(-6,-5,22-5*j,25-5*j,j%2?gold:leather,ink,1.8);
     oval(-6,-5,9,11,hair);
     bind("M-9-29L-2-16M-7 6L-9 23",hide,5);
     if(L===3)bind("M-10 22L-18 35L-30 39",gold,4)
    })
   }
   if(role==="chong"){
    local(-38,-14,-19,()=>{
     bind("M0-8L12 13",hide,7);
     for(let i=0;i<L;i++)local(-11*i,-19+6*i,-12,()=>{
      path("M-6-18H5V-6Q19 18 1 29Q-16 17-6-5Z",hide);
      bind("M-6-16H5M-9 9H7",gold,4)
     })
    })
   }
   if(["swordsman","cavalry","lancer"].includes(role)){
    bind("M-20-7Q-58 1-88 23",hair,10);bind("M-87 17L-82 26M-45-6L-41 5",gold,4);
    if(role==="swordsman"&&L>1)bind("M-28-13L-66-10",hide,7)
   }
   if(role==="guard"){
    local(-43,-27,-16,()=>{
     path("M-15-37H14L19 36H-18Z",iron);plates(-15,-31,3);
     for(let i=0;i<L;i++)plates(-15,-20+i*11,3);
     bind("M-17 32H16",gold,4)
    })
   }

   if(u.weapon==="bow")local(horseman?-49:-38,-14,horseman?-46:-32,()=>{
    for(let j=0;j<2+L-Number(act==="nock"&&f>.4);j++)local(j*6-13,-39-j%2*8,0,()=>{
     bind("M0 22V-31",leather,2);path("M-3-17L-4-33L3-28L3-12Z",light,ink,1.3)
    });
    path("M-19-35H18L12 26H-12Z",hide);bind("M-18-31H18M-12 18H12",leather,5);
    if(L>1)rivet(-3,-22,4)
   });
   if(heavy){
    bind("M-87 14Q-56 10-14-11",hair,10);bind("M-84 10L-82 18M-54 3L-50 11",gold,4)
   }
   if(farm)local(-43,-15,-12,()=>{
    const loaded=act==="carry";
    if(L>1||loaded)for(let j=0;j<(loaded?3:L-1);j++)local(-4*j,-30-14*j,-6,()=>{
     bind("M-26 0H17","#d6a047",14);line("M-25-4H17",light,2);bind("M-13-7V7M6-7V7",hide,3)
    });
    path("M-25-23H18L15 27H-17Z","#b26c34");
    for(let y=-16;y<24;y+=8)line("M-18 "+y+"h31",gold,3);
    bind("M-13-21L-8 25M6-22L5 25",hide,3);bind("M-25-21H19",leather,6)
   })
  }
  const span=(horseman?47:58)+L*6;
  function bow(){
   for(const sign of [-1,1]){
    g.save();g.scale(1,sign);
    const limb="M0 0C0 13 18 22 7 37L-10 "+(span-8)+"L-6 "+span;
    bind(limb,hide,8);line(limb,gold,2.5);
    if(L>1)bind("M-10 "+(span-8)+"L-6 "+span,light,5);
    if(L===3)bind("M6 18L9 25",silver,5);
    g.restore()
   }
  }
  function string(x,y,loose){
   if(act==="nock"&&f<.83)loose=true;
   line("M-6 "+(-span)+"L"+(loose?"-6 0":x+" "+y)+"L-6 "+span,ink,2.5);
   if(!loose){
    bind("M"+x+" "+y+"L40 0",light,2.3);
    path("M37-5L54 0L37 5L40 0Z",steel);
    line("M"+(x+6)+" -3l11 3",leather,3)
   }
  }
  function bowAngle(){
   const end=(a,b,n)=>{
    const t=a[2]*rad,r=t+b[2]*rad;
    return [a[0]-b[1]*Math.sin(t)-n*Math.sin(r),a[1]+b[1]*Math.cos(t)+n*Math.cos(r)]
   };
   const [x,y]=end(pose.arm,pose.elbow,pose.hand[1]),[X,Y]=end(pose.back,pose.wrist,24);
   if(act==="nock"&&f<.83)return -5;
   return pose.root[2]+pose.chest[2]+Math.atan2(Y-y,X-x)/rad
  }
  function kit(){
   if(u.weapon==="mallet"){
    bind("M-20-47L34-10L22-42",hide,6);
    local(45,-3,3,()=>{
     g.scale(.7+.12*L,.78+.09*L);
     path("M-35-17Q-42 1-31 25Q0 36 31 25Q42 3 35-17Z","#a13124");
     for(let j=-2;j<=2;j++)line("M"+(j*13-6)+" -7l6 29l6-29",gold,2);
     bind("M-31 20Q-4 31 31 20",hide,5);
     oval(0,-15,36,13,light);oval(0,-15,27,9,"#df9c57",hide);
     if(L>1)rivet(0,7,6);if(L===3)for(const x of [-24,24])rivet(x,6,4)
    })
   }
  }
  function tube(){
   // 枪身始终对准托手，近手捏住垂绳的末端，亮点移到火孔后才出现短焰。
   const [along,across]=socket(act,f),reach=lightAt(act,f),end=62+L*7;
   local(across,30-along,0,()=>{
    bind("M0 30V-42",hide,11);line("M-2 27V-41",leather,3);
    path("M-7-4Q-15-14-7-27V-"+end+"H7V-27Q15-14 7-4Z",rim);
    bind("M-8-"+end+"H8",leather,6);
    line("M-4-27V-"+(end-5),light,2);
    bind("M-7-3H7M-8-24H8",gold,4);oval(-10,-14,3,3,hair);
    if(L>1)bind("M-8-49H8",hide,4);
    if(L===3)bind("M-7-55H7",gold,4);
    if((act==="attack"||act==="ignite")&&f>=.53&&f<.73)local(0,-end,0,()=>{
     g.scale(1,Math.sin((f-.53)*Math.PI/.2));
     path("M-6 0L-19-30L-5-21L2-53L10-19L21-25L7 0Z","#f8431c",null);
     path("M-5 0L-8-20L0-12L3-33L7 0Z","#ffdf66",null);
     for(let j=0;j<3;j++)oval(-14-j*9,-29-j*14,13+j*4,12,"#95867682",null)
    })
   });
   const x=across-10,y=16-along;
   const tipX=x-13*(1-reach),tipY=y+13*(1-reach);
   bind("M13 23Q27 9 0 0Q-5-11 "+tipX+" "+tipY,light,3.6);
   oval(tipX,tipY,4,4,"#f3491d");oval(tipX,tipY,2,2,light,null)
  }
  function tassel(){
   // 旋回到近似重力方向，根部两侧同时落穗。
   const sway=9*Math.sin(f*Math.PI*2)+(["charge","attack","brace"].includes(act)?19:0);
   for(let j=-3;j<=3;j++)local(j*2.4,10,-pose.gear[2]*.79+sway-j*7,()=>{
    const n=27+L*5-3*Math.abs(j);
    path("M-1 0Q-4 13-2 "+n+"L1 "+(n-1)+"Q1 16 1 0Z",j%2?"#a42621":"#e05028",ink,1);
    line("M0 3Q-3 9 0 16","#ff9461",1.2)
   });
   bind("M-7 9Q0 12 7 9",gold,5)
  }
  function weapon(){
   if(u.weapon==="tube"){tube();return true}
   if(u.weapon==="baton"){
    bind("M0 14V-62",leather,7);
    path("M0-58L-27-54L-34-30L-6-36L0-25Z","#ab3422");
    line("M-6-53L-23-49L-27-36L-6-41",gold,2);
    if(L>1)rivet(-15,-45,5);
    if(L===3)bind("M-1-57L-6-73",gold,4);
    return true
   }
   if(u.weapon==="herb"){
    for(let j=0;j<L+2;j++)local(0,-12,-39+j*21,()=>path("M0 5Q-12-7 1-31Q13-14 0 5Z","#829c42"));
    bind("M0 10V-14",light,11);bind("M-6-10H6",leather,3);return true
   }
   if(u.weapon==="mallet"){
    bind("M0 12V-29",leather,6);oval(0,-29,8,8,hide);line("M-5-29H5",gold,3);return true
   }
   if(u.weapon==="sabre"||u.weapon==="knife"){
    if(u.weapon==="knife")g.scale(.88,.62);
    bind("M0 18V-16",hide,8);rivet(0,18,5);
    local(0,-15,0,()=>{
     g.scale(.8+.11*L,.72+.14*L);
     path("M-6 0Q-6-59-25-83Q4-67 7-2Z",steel);
     line("M3-5Q2-44-18-75",light,2)
    });
    bind("M-12-15Q0-20 13-15",gold,6);return true
   }
   if(!poles.includes(u.weapon)&&u.weapon!=="hoe")return false;
   const tool=u.weapon==="hoe",length=tool?78:({lance:124,spear:115,pike:140,glaive:96,axe:90}[u.weapon]+7*L);
   local(0,-length,0,()=>{
    const d="M0 0V"+(length+(tool?39:79));
    bind(d,hide,8);line(d,"#e4934b",2.4);
    bind("M0 0V13",tool?silver:gold,9);
    if(tool){
     if(act==="repair"||act==="build")path("M-16-9H20V7H-16Z",leather);
     else if(act==="reap")path("M-5 7Q-2-28 39-6Q6-10 5 7Z",steel);
     else if(act==="mine")path("M-22 6Q2-20 34 5L3 1Z",steel);
     else{g.scale(1,.74+L*.14);path("M-5-6L30-9L36 12L22 16L18 4L-5 5Z",steel)}
    }else{
     if(u.weapon==="glaive"){
      g.scale(.8+L*.13,.76+L*.13);
      path("M-7 2Q-22-28-6-72Q-1-41 14-36L11-29L16-22L8 3Z",steel);
      line("M-5-3Q-13-38-7-57",light,3);bind("M-10 1H10",gold,6)
     }else if(u.weapon==="axe"){
      g.scale(.71+L*.14,1);
      path("M-18-22L8-20L32-32Q46-2 29 22L9 6L-13 4Z",steel);
      line("M26-25Q37-2 25 17",silver,4);bind("M0 5V-22",hide,8);
      if(L>1)path("M-5-20L0-44L6-19Z",steel)
     }else{
      g.scale(u.weapon==="spear"?1.4:1,1);
      path("M-5 2L-9-12L0-44L9-12L5 2Z",steel);line("M0-35V-1",ink,2);
      if(u.weapon==="spear"){
       path("M-6 5L-16-11L-13 6L0 12L14 6L16-11L6 5Z",silver);
       if(L>1)bind("M-6 18H6",gold,4)
      }else if(L>1||heavy)tassel();
      if(L===3)bind("M-5 16H5M-4 22H4",gold,4)
     }
    }
   });
   return true
  }
  function horse(){
   const coat=u.horseColor,phase=2*Math.PI*f,run=running(act),w=Math.sin(phase);
   function hoof(x,rear,far,dir){
    const lift=run?Math.max(0,dir*Math.cos(phase)):0;
    local(x,12,(rear?far?-19:15:far?6:-16)+(run?dir*w*36:0),()=>{
     path(rear?"M-22-18Q-21 23-5 38L6 36L20-7Z":"M-15-14L-7 34L7 37L17-11Z",far?hair:coat);
     local(0,32,(rear?far?25:-28:far?-12:29)+lift*48,()=>{
      path("M-7-6L8-3L5 18L8 34L-8 34L-5 20Z",far?hide:coat);
      path("M-7 19L6 13L8 34L-8 34Z",far?"#9b7651":"#f2dec0");
      path("M-8 30L8 29L15 40H-11Z",ink);line("M-6 36H9","#9b7162",2)
     })
    })
   }
   g.save();g.translate(-7,-90);
   if(act==="death")g.globalAlpha=Math.max(0,1-f/.72);
   hoof(-32,true,true,-1);hoof(64,false,true,1);
   local(-74,-19,run?25+8*w:5*w,()=>{
    path("M2 0Q-32-12-40 26C-44 41-47 71-72 77Q-56 82-46 76L-53 86Q-23 78-20 47Q-21 21 7 16Z",hair);
    line("M-7 7Q-29 3-32 38Q-36 59-47 68M-24 39Q-27 65-34 68","#865042",3);
    bind("M-37 17L-19 24",leather,5)
   });
   path("M-88-6Q-82-51-39-41Q-10-31 35-45L74-29Q93 22 48 38Q16 53-48 36Q-93 29-88-6Z",grad(coat,"#63342b",-10,85));
   path("M6-32Q41-69 78-73L100-57Q78-34 74 1L54 21Z",coat);
   path("M7-34L26-58L22-61L48-71L42-76L74-83L92-77L104-56L84-59L67-63L34-41Z",hair);
   line("M32-56L67-72L83-71M43-53L69-66","#865444",3);
   line("M-77-18Q-69-36-44-31","#ffe1aa8c",4);
   hoof(-54,true,false,1);hoof(31,false,false,-1);
   bind("M-81-16Q-59 15-25 13M40-43Q65-18 80-20L40 24",hide,8);
   path("M-59-40L32-42L26 23L-44 26L-60 11Z",role==="lancer"?"#886037":"#703223");
   line("M-54 7L-43 19L20 17L24-27",gold,4);
   if(heavy){
    // 亲卫的马甲由护胸向后接到鞍下和护臀。留出口鼻、眼和腿的活动面。
    path("M-90-20Q-75-47-38-40L19-38L58-65L92-37L79 31L53 48L-62 48L-94 26Z",iron);
    for(let i=0;i<4;i++)local(44,-38+13*i,-10,()=>plates(0,0,4));
    for(let i=0;i<4;i++)plates(-90,-18+12*i,L===1?3:5);
    for(let j=0;j<L;j++)plates(-45,7+j*11,10);
    if(L===3){plates(-80,28,4);plates(53,14,2)}
    bind("M-92 26L-63 46L53 46L78 30",leather,6);
    for(const x of [-65,54])rivet(x,33,6)
   }else if(role==="lancer"){
    path("M36-41L57-55L86-25L67 29L49 24Z",hide);
    for(let j=0;j<L+1;j++)local(52,-34+12*j,10,()=>plates(0,0,2));
    bind("M-81-16L-63 12L-41 19",leather,11);
    if(L>1)bind("M-78-26L-63 15L-59 33",gold,6)
   }else if(role==="scout"){
    bind("M-74-22L-46 3",hide,10);oval(-67,0,15,18,leather);
    if(L>1)bind("M-82-19H-48",light,11)
   }else if(role==="cavalry"){
    bind("M-81-19L-68 7M43-29L76 0",leather,9);
    for(let i=0;i<L;i++)rivet(-71+i*13,7+i*3,5)
   }
   if(L>1&&!heavy)for(const x of [-71,64]){
    rivet(x,5,7);path("M"+x+" 11l-6 16l7 7l6-7Z",leather)
   }
   bind("M-51-53Q-46-23 12-41L19-56",hide,10);
   local(96,-55,5+(run?6:2)*w,()=>{
    path("M-22-10L-27-32L-12-20L-7-36L4-20Q27-17 43 18L40 34L26 39L6 22Q-25 22-22-10Z",coat);
    path("M15 26L40 15Q52 34 31 39L22 37Z","#d5a27d");oval(35,25,3,3,ink);
    line("M25 34L36 34",ink,2);
    path("M-16-18Q6-28 21-12L13-13L20-5L5-10L-10-6Z",hair);
    if(L===3&&heavy){
     path("M-15-16L11-19L28-6L40 14L24 18L14 7L-7 9Z",iron);
     line("M6-16L19-8L33 13",gold,3)
    }
    oval(7,0,6,5,hair);oval(8,-1,2,2,light,null);
    bind("M-12-13L12 24L38 13",hide,5);rivet(13,22,5);
    line("M12 25Q-20 47-74-5",hair,3);
    if(L===3){bind("M-14-16L8-18L22-9",gold,5);rivet(-4,-17,5)}
   });g.restore()
  }
  return {head,kit,robe,shoulder,leg,shield,backKit,horse,weapon,bow,string,bowTilt:u.weapon==="bow"?bowAngle():0,
   bracer(rear){rearArm=rear;bind("M-8 11L8 11",cloth,11);line("M-7 18L7 18",light,2)},
   pairedMallets:true,
   fingers(){
    if(u.weapon==="mallet"){
     const beat=act==="roll"?Math.sin(4*Math.PI*f):act==="attack"?Math.sin(2*Math.PI*f):0;
     local(0,0,-pose.back[2]-pose.wrist[2]+215+29*beat,()=>{
      bind("M0 10V-28",leather,5);oval(0,-28,7,7,hide);line("M-4-28H4",gold,3)
     })
    }
    oval(0,0,9,9,u.skin);line("M-5 2L0 5M-2-2L4 1",hide,1.6)}
  }
 }
})();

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

// 康乾 · 八旗、火器营与索伦骑射。
(()=>{
const roles={worker:'关外庄户',scout:'巡边哨骑',infantry:'旗营刀牌兵',swordsman:'腰刀手',
 pike:'长枪兵',ge:'长柄刀兵',guard:'披甲斧兵',cavalry:'轻装刀骑',lancer:'披甲枪骑',rider:'八旗弓骑',
 archer:'步射手',medic:'随营医士',drummer:'营鼓手',bayala:'巴牙喇',niaoqiang:'鸟枪手',suolun:'索伦骑射'};
for(const role of ['bayala','niaoqiang','suolun'])types[role]=roles[role];
formations.bayala=[roles.bayala,'spear','挺枪',{press:['披甲进击',1.2,false]}];
formations.niaoqiang=[roles.niaoqiang,'matchlock','发铳',{volley:['照准齐放',1.5,false],reload:['装填',1.35,false]}];
formations.suolun=[roles.suolun,'bow','远射',{gallopShot:['驰马远射',1.1,true]}];
const mounted=['scout','cavalry','lancer','rider','suolun'],poles=['spear','lance','halberd','ge'];
function helmFor({role,tier}){
 if(role==='worker')return ['cap','felt','winter'][tier-1];
 if(role==='medic')return ['felt','winter','warm'][tier-1];
 if(tier===3)return 'canopy';
 if(role==='suolun')return tier===1?'fur':'hunt';
 if(tier===2||['bayala','lancer','guard'].includes(role))return 'suika';
 return ['archer','pike','niaoqiang','scout'].includes(role)?'summer':'warm'
}
const loadPhase=(id,f)=>id==='reload'?Math.sin(Math.PI*f):0;
function gripFor(u,id,f){
 if(poles.includes(u.weapon))return [u.weapon==='ge'?34:u.weapon==='halberd'?39:43,0];
 if(u.weapon==='matchlock')return [34+16*loadPhase(id,f),0];
 if(u.weapon==='hoe')return [id==='carry'?37:id==='reap'?22:32,0]
}
registerNation('QING',{name:'清军',roles,defaultRole:'infantry',helm:'canopy',helmFor,coat:'ding',
 helms:{cap:'瓜皮帽',felt:'卷檐毡帽',winter:'护耳皮帽',warm:'红缨暖帽',summer:'缨顶凉帽',fur:'皮帽',hunt:'护耳猎帽',suika:'缨枪铁盔',canopy:'高枪披缨盔'},
 coats:{shirt:'箭袖袍',ding:'布面甲'},weapons:{sword:'腰刀',knife:'短刀',spear:'长枪',lance:'骑枪',halberd:'长斧',ge:'长柄刀',
  bow:'角弓',matchlock:'火绳鸟枪',herb:'药束',mallet:'鼓槌',hoe:'铁锄',none:'空手'},
 twoHanded:[...poles,'hoe','matchlock'],catalogX:u=>u.horse?53:poles.includes(u.weapon)||u.weapon==='matchlock'?44:61,
 catalogScale:u=>u.horse?.35:poles.includes(u.weapon)||u.weapon==='matchlock'?.4:.46,scale:u=>u.horse?.84:.92,
 previewOffset:(u,id)=>id==='death'?[0,-48]:[0,0],art,pose,gripFor});
for(const [role,title] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==='worker',plain=farm||role==='medic'||role==='suolun'||role==='scout'||role==='drummer';
 roster.push({id:'QING_'+role+'_L'+tier,name:'清 · '+title+' L'+tier,side:'QING',role,tier,horse:mounted.includes(role),
  weapon:role==='cavalry'?'sword':formations[role][1],helm:helmFor({role,tier}),coat:plain?'shirt':'ding',shield:role==='infantry'?'round':'none',
  beard:false,cape:false,cloth:farm?'#8d9ca1':role==='medic'?'#eee1c5':'#ffc42e',armor:farm?'#655755':'#254567',skin:farm?'#e9a26a':'#ffc48c',
  horseColor:(role==='suolun'?['#927159','#ad9578','#e7dac7']:['#be7945','#864333','#d6af85'])[tier-1],bones:{},frames:{}})
}
function pose(p,u,id,f){
 const s=Math.sin(2*Math.PI*f),pulse=Math.exp(-(((f-.53)/.16)**2)),atk=id==='attack'?pulse:0;
 if(!u.horse&&!running(id)){
  p.root[1]+=5;p.leg[2]=23;p.knee[2]=-14;p.far[2]=-31;p.shin[2]=34
 }
 if(u.horse){
  p.root[0]-=10;p.leg[2]=-35;p.knee[2]=60;p.far[2]=9;p.shin[2]=18
 }
 if(u.weapon==='sword'||u.weapon==='knife'){
  const guard=id==='guard'?1:id==='bash'?pulse:0;
  if(u.shield!=='none'){
   p.arm[2]=38-91*atk+3*s;p.elbow[2]=-48-9*atk;p.gear[2]=-1+116*atk+2*s;
   p.back[2]=-50-41*guard;p.wrist[2]=-16-13*guard;p.head[2]-=5
  }else{
   const cut=['stab','dash'].includes(id)?pulse:atk;
   p.arm[2]=-9-54*cut;p.elbow[2]=-57+24*cut;p.gear[2]=(u.role==='scout'?63:u.horse?49:53)+s*3+(u.horse?39:61)*cut;
   if(u.horse){p.chest[2]+=9;p.head[2]-=6;p.arm[2]-=9}
   if(id==='look'){p.back[2]=-148;p.wrist[2]=-50;p.chest[2]=-6}
  }
 }
 if(poles.includes(u.weapon)){
  const push=id==='press'?Math.sin(Math.PI*f)**2:['charge','hook','breach'].includes(id)?pulse:atk;
  const sweep=u.weapon==='ge'||u.weapon==='halberd';
  p.arm[2]=-5-29*push;p.elbow[2]=-71+12*push;
  p.gear[2]=(u.horse?62:id==='brace'?82:sweep?47:u.role==='pike'?36:54)+3*s;
  p.gear[2]+=((sweep?116:94)-p.gear[2])*push;
  if(id==='press'){p.root[0]+=24*push;p.chest[2]+=16*push;p.leg[2]+=24*push;p.far[2]-=19*push}
  if(u.horse){p.chest[2]=11+6*push;p.head[2]=-9}
 }
 if(u.weapon==='bow'){
  const draw=id==='aim'?f:id==='nock'?-.5*Math.sin(Math.PI*f):firing(id)&&f<.53?Math.sin(Math.PI*f):0;
  p.chest[2]=(u.role==='suolun'?-10:-3)+3*s;p.head[2]=7-2*s;
  p.arm[2]=-22+20*draw;p.elbow[2]=-82-52*draw;p.back[2]=-65-18*draw;p.wrist[2]=-41+27*draw
 }
 if(u.weapon==='matchlock'){
  const fire=id==='volley'||id==='attack',aim=fire?Math.min(1,f*3,(1-f)*3):0;
  const recoil=fire?Math.exp(-(((f-.53)/.065)**2)):0,load=loadPhase(id,f);
  p.gear[2]=68+21*aim-8*recoil-39*load+2*s;
  p.chest[2]=5+5*aim-9*recoil-4*load;p.head[2]=-5+7*aim;
  p.arm[2]=-19-24*aim+6*recoil-10*load;p.elbow[2]=-69-21*aim+17*load;
  if(fire)p.root[0]=5*aim-14*recoil
 }
 if(u.weapon==='hoe'){
  const work=['mine','build','repair','attack','reap'].includes(id),swing=id==='repair'?Math.sin(4*Math.PI*f):s;
  p.arm[2]=work?-24-8*swing:-11;p.elbow[2]=work?-56+23*swing:-76;
  p.gear[2]=id==='carry'?90:work?(id==='reap'?106:79)+35*swing:60+4*s;
  if(work){p.chest[2]=16+14*swing;p.head[2]=-5+4*s}
 }
}
function art(g,u,id,f,{path,line,oval,local,grad,pose}){
 const n=u.tier,cloth=u.uniform||u.cloth,iron=u.armor,farm=u.role==='worker',plain=u.coat==='shirt',ride=u.horse;
 const heavy=['bayala','guard','lancer'].includes(u.role),hunter=u.role==='suolun',scout=u.role==='scout',cav=u.role==='cavalry',lance=u.role==='lancer';
 const fur='#e0c297',leather='#79432a';
 const navy='#182137',ink='#291e26',red='#ac211c',scarlet='#f64a24',gold='#df9b3f',lit='#ffe798',pale='#e3f0e5',russet='#8a4122';
 const gilt=grad('#b26927',lit,-11,9),steel=grad('#253245','#71869a',-26,25),wave=Math.sin(2*Math.PI*f);
 function pin(x,y,r=2){oval(x,y,r,r,gold,ink,.8);oval(x-.5,y-.5,r*.6,r*.52,lit,null)}
 function studs(x,y,w,h,d=9){for(let i=0;i<w;i++)for(let j=0;j<h;j++)pin(x+i*d,y+j*d,1.7)}
 function mirror(fn){for(const s of [-1,1]){g.save();g.scale(s,1);fn();g.restore()}}
 function braid(){
  local(-31,9,(running(id)?21:8)+wave*(running(id)?12:4),()=>{
   const plait='M0 0C-5 25-35 24-27 56Q-22 75-36 89';
   line(plait,ink,12);line(plait,'#51404a',7);
   for(let j=0;j<12;j++){
    const t=j/12,a=1-t;local(-15*a*a*t-105*a*t*t-27*t*t*t,75*a*a*t+72*a*t*t+56*t*t*t,0,()=>line('M-4-2L1 2L4-1',ink,2.4))
   }
   line('M-31 57l9 5M-30 66l9 5M-32 74l8 4',ink,2.6);
   path('M-37 86Q-38 97-51 102L-42 102L-46 108Q-30 102-31 88Z',ink);
   line('M-39 84l8 5',red,6);line('M-39 82l8 5',gold,2)
  })
 }
 function backKit(){
  local(...pose.chest,()=>local(...pose.head,braid));
  if(farm&&n>1)local(-34,-12,-13,()=>{
   if(n===3)for(let i=0;i<5;i++)local(i*4-9,-11,i*10-18,()=>{
    path('M-3 2L-4-14L0-23L4-15L3 2Z','#e7ab40');line('M0 0V-17',lit,1.6)
   });
   path('M-17-12H15L11 23H-12Z','#ad6a32');line('M-16-9H14M-13 0H12M-12 10H11M-11 18H10','#f8c876',3);
   line('M-10-10L-7 21M0-10V22M10-10L7 21',russet,2)
  })
 }
 function head(){
  const h=u.helm,simple=h==='suika';
  if(h==='summer'){
   path('M-49-11Q-32-26-11-44L6-45L48-14Q15-19-49-6Z','#eac67d');
   for(let j=-3;j<=3;j++)line('M-2-43L'+(13*j)+'-14','#a97241',1.5);
   path('M-3-49Q-22-35-40-22L-23-26L-26-21L-5-28L19-22L16-27L35-22Q5-48-3-49Z',red);
   line('M-5-42L-13-29M1-42L13-30',scarlet,3);pin(-3,-49,5);return
  }
  if(h==='fur'||h==='hunt'){
   path('M-42-7L-41-29Q-28-53 3-48Q26-48 38-24L38-12Z',leather);
   if(h==='hunt')path('M-42-20L-24-14L-15 22L-26 19L-30 26L-44 20L-49 23Z',fur);
   path('M-48-8L-45-26L-36-23L-34-31L-19-27L-10-34L5-29L14-32L19-28L28-30L31-26L42-27L43-10Q8-17-25-6L-44 1Z',fur);
   for(let i=-3;i<=3;i++)line('M'+(11*i)+' -20l-4 6','#ad8057',2);
   if(h==='hunt'){pin(9,-21,5);line('M-3-47L-18-32',gold,3)}return
  }
  if(['cap','felt','winter','warm'].includes(h)){
   path('M-39-8Q-43-44-7-46Q28-49 39-14Z',h==='warm'?red:'#655755');
   for(let i=-2;i<=2;i++)line('M-4-44Q'+(i*13)+'-37 '+(i*17)+'-15',h==='warm'?scarlet:'#9f8071',3);
   if(h==='winter')path('M-40-14L-23-11Q-13 2-23 23L-39 24Q-48 12-40-14Z','#6c4132');
   if(h!=='cap'){
    path('M-44-26Q-21-33 1-26Q33-31 42-25L40-11Q3-17-40 0Z',h==='winter'?'#805239':grad(ink,'#473640'));
    line('M-40-23Q-27-28-5-23M9-23Q23-27 37-23','#a07b5f',3)
   }else path('M-39-17Q2-27 39-18V-10Q-2-16-39-3Z',navy);
   if(h==='warm'){
    path('M-5-44Q-30-43-46-28L-28-33L-32-27L-7-32L-11-26L14-31L30-26L26-32L41-29Q19-47-5-44Z',scarlet);
    line('M-3-44L-16-33M0-43L12-34',red,3)
   }
   pin(-4,-46,farm?3:5);if(n===3)pin(15,-20,4);return
  }
  // 后披、远耳与近耳各有独立的下缘。
  path('M-38-16L-20-8L-17 38Q-40 41-56 28Q-43 9-38-16Z',iron);
  line('M-51 27L-36 33L-20 34',gold,3);studs(-42,16,2,2);
  path('M36-11Q49 5 48 24L30 33L34 17L40 11L35 5Z',iron);
  line('M44 4L45 21L37 26',gold,2);
  path('M-39-14L-17-13Q-21 8-10 24L-25 35L-41 23Z',iron);
  line('M-36-11L-37 21L-25 31L-14 23L-20 6',gold,2.5);
  studs(-31,-4,2,3);pin(-26,21,3);
  path('M-41-9Q-36-38-5-54Q27-43 40-15Z',steel);
  line('M-5-53Q-26-32-23-17M-3-51Q14-34 17-19',gold,3);
  path('M-43-15Q-4-27 39-21L42-11Q-3-15-42-4Z',navy);
  line('M-42-6Q-3-17 40-12',gold,3);studs(-35,-12,3,1);
  path('M0-18Q25-21 44-16L45-12L2-12Z',gilt);
  path('M7-18L3-28L12-25L17-36L23-26L31-30L27-18L17-13Z',gilt);
  oval(17,-23,4,5,red);
  local(-4,-51,0,()=>{
   if(simple)g.scale(heavy&&n===1?.51:.72,heavy&&n===1?.52:.72);
   path('M-16 3L-10-4H-6L-9-12H9L6-4H10L16 3Z',gilt);
   line('M0-8V-45',ink,6);line('M0-8V-45',lit,3);
   // 伞缨向盔碗披散。
   local(0,-39,2*wave,()=>{
    g.scale(1.08,.92);
    path('M0 0C-14 4-11 21-33 39L-21 35L-24 41L-10 35L-13 40L0 35L10 40L9 34L24 40L21 34L32 38C12 18 14 3 0 0Z',red);
    for(let i=-2;i<=2;i++)line('M0 4Q'+(i*4)+' 21 '+(i*10)+' 33',scarlet,3)
   });
   pin(0,-40,4);path('M-3-44L0-54L3-44Z',gilt)
  })
 }
 function robe(){
  path('M-15-70L13-69L15-46L-17-47Z',u.skin);
  if(heavy){
   path(ride?'M-37 6L38 4L60 44L32 56L-2 60L-61 55Z':'M-25 2H25L48 40L10 51L0 42L-9 51L-49 41Z',cloth)
  }
  path(ride?'M-28-13H26L56 41Q13 67-56 51Z':'M-24-14H24L43 39L5 47L-1 38L-7 48L-44 39Z',cloth);
  line(ride?'M-51 47Q9 61 51 39':'M-39 36L-10 43M7 42L38 35',navy,4);
  path('M-27-46Q0-60 27-45L24-5H-25Z',cloth);
  line('M-13-49Q-1-30 22-30V-6',navy,4);
  if(!plain){
   path('M-23-45L-10-53H13L23-46L20-14H-22Z',iron);
   studs(-16,-41,4,3,10);
   if(heavy||n>1){
    mirror(()=>{
     g.scale(.91,heavy?.83:.68);
     path('M3-4L24-8L31 21L5 26Z',iron);
     line('M6 22L27 19',gold,2.5);studs(10,4,2,2)
    });
    path('M-9-17H9L12 9H-12Z',iron);studs(-5,-11,2,2)
   }
   if(heavy){
    path('M-22-8L-9-4L-17 17L-32 11Z',navy);pin(-21,6);
    oval(7,-32,12+n,11+n,gilt);oval(7,-32,8+n,7+n,steel);pin(7,-32,3);
    if(n===3)line('M-13 31L-7 26M12 31L17 26',gold,3)
   }
  }
  path('M-26-15Q1-11 26-16L27-4Q1 3-27-4Z',cloth);
  path('M0-12H12V-3H0Z',gilt);line('M3-8H8',ink,2);
  path('M-23-58L19-58L24-48L6-40L-25-46Z',cloth);
  line('M-20-48L5-43L21-49',navy,2);
  line(ride?'M-28 38L-17 21M7 39L0 18M36 32L25 16':'M-24 30L-15 18M5 34L3 21M26 27L20 17','#69352a42',3);
  if(plain)for(let i=0;i<3;i++)line('M9 '+(-36+i*9)+'h11',ink,2);
  if(hunter){
   path('M-33 2L-21 4L-12 5L24 2L28-3L59 36L61 51L34 56L23 62L14 58L-2 65L-19 59L-29 65L-57 55Z',cloth);
   line('M-50 49L-29 55L-21 51L-7 57L1 52L12 53L20 48L30 50L53 44',leather,10);
   line('M-50 49L-29 55L-21 51L-7 57L1 52L12 53L20 48L30 50L53 44',fur,6);
   path('M-25-47L-39-25L-28-22L-34-13L-13-26L3-18L30-33L24-48L5-39Z',leather);
   line('M-28-31L-17-39L4-32L25-42',fur,7);
   for(let i=0;i<3;i++)line('M'+(21+i*8)+' 41l2 9',leather,3)
  }
  if(u.weapon==='bow')local(ride?-36:-26,ride?1:3,hunter?-57:ride?-36:-26,()=>{
   if(!ride)g.scale(.84,.84);
   if(hunter)g.scale(1.06,1.24);
   for(let i=0;i<2+n;i++)local(-12+i*6,0,i*4-7,()=>{
    line('M0 0V-45',ink,4);line('M0 0V-45',gold,2);
    path('M0-32L-4-39L-4-51L1-46L4-51V-39Z',pale,ink,1)
   });
   path('M-19-25Q-9-17 12-24L18 21Q-2 35-17 22Z',russet);
   line('M-15-20Q-5-14 10-19M-13 19Q-4 24 14 17',gold,3);
   if(n>1){path('M-12-10H10L11 8L0 15L-12 9Z',red);pin(0,1,4)}
  })
 }
 function shoulder(){
  if(hunter){
   path('M-18 13Q-22-13-4-16Q15-18 20 9L15 17L9 13L1 19L-5 15L-13 20Z',cloth);
   line('M-16 13L-12 16L-4 11L2 15L9 10L14 13L18 9',fur,6);
   line('M-12 4L-7 11M-3 1L1 9M8 0L12 6','#ac7943',2);return
  }
  if(plain){path('M-11 13Q-16-9-2-10Q12-12 12 12Z',cloth);line('M-8 7L8 4','#374351',2);return}
  path('M-11 3L13 2L15 25L-11 26Z',cloth);
  if(n===1&&!heavy){path('M-11 12Q-16-9-2-10Q12-12 12 12Z',cloth);return}
  path('M-16 7H15L13 24L-4 27L-16 22Z',cloth);
  if(heavy){
   g.scale(.89+n*.16,.92+n*.09);
   if(n===3)path('M-20 2Q-23 12-26 16L-21 16L-23 21L-14 20L-13 24L-4 20L6 23L16 17L19 9Z','#f5d9a1')
  }
  path('M-19 12Q-19-14 0-13Q13-13 17 9L10 17L-12 18Z',iron);
  line('M-16 11L-10 15L10 14L15 9',gold,3);studs(-10,5,3,1);pin(-4,-4,3);
  if(n===3)path('M-18-1Q-10-20 5-14L12-7L-2-9Z',gilt)
 }
 function bracer(){
  path('M-13-6H13L10 22H-11Z',cloth);
  path('M-12 12H12L14 25Q6 32-11 23Z',cloth);
  if(hunter)line('M-11 8H11',fur,4);
  line('M-9 15H9',farm?'#b5a881':gold,2.5);line('M-8 1L-3 4M8 7L4 9','#6d3c274d',2)
 }
 function leg(far){
  path('M-11-5L10-6L8 21Q19 23 22 30L20 35H-10Z',far?ink:navy);
  line('M-8 32H19','#eccea0',3);line('M-9 5L9 3',farm?'#af8773':gold,3);
  if(heavy&&n>1){path('M-9-5H9L7 18L0 23L-8 17Z',iron);studs(-4,1,2,2)}
  if(ride&&!far){line('M-11-6L-13 31L-8 38H22L24 27L11-3',ink,5);line('M-9 37H22',gold,3)}
 }
 function shield(){
  g.scale(.58+n*.09,.72+n*.105);
  oval(0,0,41,47,russet);oval(0,0,37,43,gilt);oval(0,0,32,38,'#db862d');
  for(let j=0;j<20;j++)local(0,0,18*j,()=>line('M-2-38L2-42',ink,2));
  mirror(()=>{
   path('M1-4Q7-22 27-21L21-12L29-12L16 1L8 2Z',ink);
   path('M6-7Q16-8 22-13Q17 2 6-7Z',lit);oval(14,-7,2,3,ink,null);
   path('M1 6Q16 0 26 5L19 10L26 13L12 16L7 26L3 16Z',pale);
   if(n>1){path('M13 15L20 15L11 31Z',lit);pin(26,23,3)}
   if(n===3){path('M3-23L13-32L7-19L3-16Z',ink);pin(24,-28,3)}
  });
  path('M-8 4Q0 0 8 4L0 12Z',ink);line('M-10 17L0 13L10 17',red,3);
  line('M-7-29H7M-5-23H5M0-28V-14',ink,3)
 }
 function fingers(){
  if(!gripFor(u,id,f)&&u.weapon!=='bow')return;
  oval(0,0,9,10,u.skin);line('M-5 2L-2 5M0 1L3 5','#a85e46',1.4);
  path('M-7-4Q-10-12-2-10L4-7Q6-3 0-3Z',u.skin,ink,1.2)
 }
 function bow(){
  for(const s of [-1,1]){
   g.save();g.scale(1,s);
   path('M-4 1Q-4-10 5-28Q10-40-10-54L-16-73L-8-69Q-6-57 6-51Q21-38 12-26L4 1Z',russet);
   line('M2-6Q14-34 9-41L-7-56',gold,3);
   line('M-6-54L-13-70',n===3?lit:pale,4);
   if(n>1)line('M2-50L-3-44M12-23L6-26',ink,4);
   g.restore()
  }
 }
 function string(x,y,loose){
  line('M-14-70L'+(loose?'-14 0':x+' '+y)+'L-14 70',ink,1.7);
  if(!loose)local(x,y,Math.atan2(-y-8,-x)/rad,()=>{
   line('M0 0H116',ink,3.5);line('M0 0H116',gold,1.5);
   path('M111-5L128 0L111 5Z',pale);
   path('M0 0L-7-5H12L19 0L12 5H-7Z',pale)
  })
 }
 function kit(){
  if(u.role==='medic')local(-31,-16,-9,()=>{
   const h=8+n*6;g.scale(.8+n*.13,1);
   path('M-18-18Q-14-28 6-21L9-12H-18Z',russet);
   for(let j=0;j<n;j++)local(-15+j*8,-18,-7+j*12,()=>{
    path('M-3 0V-13H4V0Z',pale);oval(0,-13,4,2,red)
   });
   path('M-23-16H9V'+h+'H-23Z',leather);
   line('M-23-11H8M-19-14V'+h+'M4-14V'+h,gold,3);
   if(n>1)line('M-21 5H6',gold,2);
   path('M-8 2Q-16-1-15-7Q-8-6-8 2Q-7-7 0-6Q-1 0-8 2Z','#a2c96b')
  });
  if(u.role==='drummer')local(38,-11,-7,()=>{
   g.scale(.81+n*.11,.81+n*.11);
   path('M-27-19Q-34-1-26 19Q0 34 26 19Q32-1 27-19Z',red);
   line('M-25 15Q0 30 25 15M-28-12Q0 3 28-12',gold,3);
   for(let i=-2;i<=2;i++)pin(i*11,8-i*i,2.4);
   oval(0,-19,27,11,'#ffe5ae');oval(0,-19,11,5,'#cb5b32',null);
   if(n>1)for(const s of [-1,1])local(s*21,18,wave*5,()=>{
    path('M-2 0L-5 17L0 14L6 17L2 0Z',n===3?scarlet:gold)
   })
  });
  if(scout||u.role==='swordsman'||cav)local(-22,-3,scout?-17:-48,()=>{
   const len=scout?31:54;
   path('M-7-5H7V'+len+'H-7Z',leather);
   line('M-7 2H7M-7 '+(len-5)+'h14',gold,4);
   if(scout){path('M-10-6H10V2H-10Z',navy);pin(0,11,4)}
  });
  if(scout&&n>=2)local(-44,21,-19,()=>{
   path('M-11-13H10L11 10L1 19L-10 11Z',leather);
   line('M-9-8H9',gold,3);pin(0,4,4)
  });
  if(u.weapon==='matchlock')local(-26,0,13,()=>{
   line('M0 4L-1-13L21-42',russet,5);
   path('M-12-7H12V17L5 24H-8L-13 16Z',leather);
   for(let i=0;i<n;i++)local(i*7-8,-4,0,()=>{line('M0 0V17',ink,6);line('M0 0V13',gold,3)})
  })
 }
 function matchlock(){
  const shot=id==='attack'||id==='volley',load=loadPhase(id,f),len=108+n*8;
  // 以扳机手为原点，枪床向前延伸至托枪手和双叉。
  path('M-6-79H5L9 4Q7 22 19 43L6 49Q-6 21-6 8Z',leather);
  line('M5 4Q3 22 14 40',gold,2);
  path('M-12 0V-'+len+'H-3V0Z',steel);line('M-10-9V-'+len,pale,1.8);
  for(const y of [-14,-53,-78,-len+4])local(-7,y,0,()=>{line('M-6 0H6',ink,6);line('M-5 0H5',gold,3)});
  path('M-11-17H-18L-14-25H-11Z',navy);
  local(-7,-len,0,()=>{
   path('M-5 4L-10 9H-5Z',gold);oval(0,0,6,2,ink);
   if(load>.18){
    const ext=6+35*load*(.55+.45*Math.cos(f*Math.PI*6));
    line('M0 1V-'+ext,ink,5);line('M0 1V-'+ext,gold,2.5);
    oval(0,-ext,4,3,leather)
   }
   if(!shot||f<.46||f>.95)return;
   const t=(f-.46)/.49;
   for(let i=0;i<7;i++){
    const k=(t+i*.057);
    oval(-k*k*34+Math.sin(i*4)*12,-9-42*k+12*Math.cos(i),8+13*t,8+10*t,'rgba(108,100,91,'+(.63*(1-t))+')',null)
   }
   if(t<.36){
    path('M-5 0L-19-26L-6-19L-9-48L2-28L14-38L9-16L19-20L4 0Z',scarlet,'#9b371d');
    path('M-3 0L-8-21L-1-12L1-30L6-11L4 0Z',lit,null)
   }
  });
  local(-10,-10,shot&&f>.46?30:8,()=>{
   g.scale(.71,.83);
   line('M0 0Q-19-7-11-18',ink,5);line('M0 0Q-19-7-11-18',gold,2.5);
   line('M-8-21Q-26-22-19-7T-14 14','#b48655',3);oval(-9,-21,2,3,scarlet,null)
  });
  local(3,-64,load*67,()=>{
   for(const s of [-1,1])local(0,0,s*(n===1?7:14),()=>{
    line('M0 0Q18-3 44 1',ink,7);line('M0 0Q18-3 44 1','#bc773e',4);
    if(n>1)line('M37-2V4',gold,3)
   });
   pin(0,0,4)
  });
  if(n===3){path('M5 38L17 33L22 44L6 51Z',gilt);pin(10,39,2)}
 }
 function weapon(){
  if(u.weapon==='matchlock'){matchlock();return true}
  if(u.weapon==='herb'){
   for(let j=-n;j<=n;j++)local(0,0,j*13,()=>{
    line('M0 9V-26','#5e7738',3);
    path('M0-18Q-12-29-2-42Q8-36 0-18Z',j%2?'#acc959':'#599447');
    line('M0-19L-2-36','#e8d882',1.3)
   });
   if(n===3)for(let j=-1;j<=1;j++)oval(j*6,-27-j*j*5,4,5,red);
   return true
  }
  if(u.weapon==='mallet'){line('M0 9V-34',ink,6);line('M0 9V-34',gold,3);oval(0,-35,7,8,russet);return true}
  if(u.weapon==='ge'||u.weapon==='halberd'){
   path('M-4 65V-114H4V65Z',leather);line('M1 62V-110',gold,2);
   local(0,-106,0,()=>{
    g.scale(.76+n*.11,.78+n*.095);
    if(u.weapon==='ge'){
     path('M-6 0L-7-30L-15-42L-9-41L-19-72Q23-56 18-17L7 1Z',pale);
     path('M-3-4L-3-36L-12-63Q13-46 11-22L5-4Z',steel);
     if(n>1)path('M-6-20Q-23-15-24-32L-14-27L-5-30Z',gilt)
    }else{
     path('M-6 0V-45L0-59L7-45V0Z',steel);
     path('M4-39Q22-26 32-47Q51-18 29-1Q22-16 4-14Z',pale);
     path('M6-33Q21-24 31-37Q37-23 29-11Q23-19 6-18Z',steel);
     if(n>1)path('M-4-32L-25-25L-4-20Z',pale)
    }
    path('M-8-9H8V4H-8Z',gilt);pin(0,-12,4);
    if(n===3)line('M-6 10H6M-6 16H6',gold,3)
   });return true
  }

  if(u.weapon==='sword'||u.weapon==='knife'){
   g.scale(scout?.86:1,(scout?.46:cav?.96:.82)+.09*n);
   path('M-4 23L-5-15H5L4 23Z',russet);pin(0,22,5);
   path('M-5-16Q-7-72-21-106Q0-94 6-16Z',pale);
   path('M-3-19Q-6-71-17-99Q-3-79 1-20Z','#7693a4',null);
   oval(0,-15,14,5,gilt);return true
  }
  if(u.weapon==='spear'||u.weapon==='lance'){
   g.scale(1,(u.role==='pike'?.96:lance?.91:.83)+n*.074);path('M-4 66V-132H4V66Z',russet);line('M1 63V-130',gold,2);
   local(0,-125,0,()=>{
    g.scale(.76+n*.1,.78+n*.1);
    if(lance)mirror(()=>path('M3-7L21-18L14-3L4 0Z',gilt));
    if(u.role==='pike')g.scale(.74,1.1);
    path('M-4 2L-9-14L0-51L9-14L4 2Z',pale);
    path('M0-46L7-14L0-2Z','#537084',null);
    for(let i=-3;i<=3;i++)local(i*1.4,1,-i*8+3*wave,()=>{
     path('M-2 0Q-6 11 0 28Q4 16 2 0Z',i%2?scarlet:red,'#75251a',1)
    });
    path('M-7-5H7V4H-7Z',gilt)
   });return true
  }
  if(u.weapon==='hoe'){
   if(id==='carry'){
    path('M-4 6L-43 6L-51-30Q-49-56-23-51Q6-54 1-31Z','#c58f4a');
    line('M-44-33L-7 0M-44 1L-6-33',lit,3);return true
   }
   path('M-4 34V-89H4V34Z',russet);line('M1 32V-85',gold,2);
   local(0,-82,0,()=>{
    g.scale(.8+.09*n,1);
    path(id==='mine'?'M-35 14Q-9-12 33 8L6 2H-6Z':id==='reap'?'M-4-6Q36-21 36 19Q21-1-4 6Z':
      ['build','repair'].includes(id)?'M-17-11H23V10H-17Z':'M-7-6L34-12L40 7L-6 4Z',steel);
    line('M-2-4L14-5',pale,2)
   });return true
  }
  return u.weapon==='none'
 }
 function horse(){
  const hide=u.horseColor,mane='#39252a',run=running(id);
  local(0,-98,0,()=>{
   if(id==='death')g.globalAlpha=Math.max(0,1-f/.72);
   local(-69,-17,run?22+13*wave:wave*6,()=>{
    path('M8 4Q-29-24-39 18Q-48 63-73 68Q-51 74-37 58L-42 70Q-12 62-17 23Q-14 9 5 14Z',mane);
    line('M0 3Q-25-7-30 23T-55 62','#976247',3);line('M-33 5L-18 13',gold,5)
   });
   function foot(x,far,hind){
    const ph=2*Math.PI*f+(hind===far?0:Math.PI)+(hind?.52:0),kick=run?32*Math.sin(ph):hind?far?-13:16:far?21:-32;
    local(x,14,kick,()=>{
     const col=far?'#663930':hide;
     path(hind?'M-19-18Q-18 12-8 41L7 45Q3 23 12 15L18-9Z':'M-13-12Q-16 15-7 42L7 43Q7 17 14-9Z',col);
     local(0,39,run?Math.max(0,Math.cos(ph))*49:hind?-16:13,()=>{
      path('M-7-4Q-3 10-6 35L7 36L6-4Z',col);
      path('M-5 21L6 23L8 36H-7Z',far?'#a89787':'#f1e3c6');
      path('M-6 34L8 33L16 44H-8Z',navy);line('M-4 41H10','#90857a',2)
     })
    })
   }
   foot(-39,true,true);foot(64,true,false);
   path('M-81-1Q-80-46-32-32Q18-20 40-42Q69-80 105-73L116-51Q91-31 88-9Q84 37 28 38Q-13 44-64 26Q-80 20-81-1Z',grad(hide,'#653729',-30,111));
   path('M-72-12Q-68-32-35-28Q-40-15-72-12','#ffe3ac77',null);
   path('M31-39L42-51L38-58L51-57L51-65Q78-84 102-74L101-63Q74-63 50-31Z',mane);
   line('M52-55Q69-73 87-72','#946147',3);
   foot(-57,false,true);foot(37,false,false);
   path('M-59-28L30-31L37 21Q8 44-61 26Z',red);
   line('M-56 21Q-4 36 31 19M-55 16Q-7 30 30 14',gold,3);
   path('M-45-46Q-21-27 23-45L30-27L-48-24Z',russet);
   line('M26-31Q53 4 85-8',ink,10);line('M26-33Q53 2 85-10',gold,4);
   if(n>1&&!hunter&&!lance)for(let j=0;j<n;j++)local(53+j*13,-9+j%2*3,0,()=>{
    path('M-3 0L-7 21L0 17L7 21L3 0Z',red);pin(0,0,5)
   });
   if(lance){
    path('M-71-17Q-49-30-33-25L-38 28L-64 24Z',iron);
    line('M-66-13L-61 20L-42 24',gold,3);studs(-59,-7,2,3);
    path('M33-29L59-47L84-21L90 11L71 26L37 19Z',iron);
    studs(44,-18,4,4,10);line('M40 13L70 20L84 9',gold,4);
    if(n>1){path('M47-37L66-65L94-68L87-27L77-16Z',iron);studs(65,-42,3,2);line('M52-39L77-22',gold,3)}
   }
   if(hunter){
    path('M-74-20L-32-23L-38 32L-51 26L-59 32L-68 24L-78 27Z',fur);
    line('M-65-16L-61 17L-44 21',leather,4);
    path('M31-24Q55-3 85-19L81 3L71 0L66 9L58 4L50 10L33-3Z',fur);
    line('M34-18L54-7L80-10',russet,4)
   }
   if(scout){
    local(-58,2,-10,()=>{oval(0,0,16,20,leather);line('M-9-15Q0-30 9-15M-13 7H13',gold,3);pin(0,0,4)});
    if(n>1){line('M-68-19L-29-20',ink,16);line('M-68-19L-29-20','#c8a15f',12);line('M-58-25V-13',red,4)}
   }
   if(cav){
    line('M-74 1Q-48 17-34 12',ink,9);line('M-74 1Q-48 17-34 12',gold,4);
    for(let i=0;i<n;i++)local(-68+i*10,6+i*2,0,()=>{path('M0 0L-8 21H4Z',red);pin(0,1,3)})
   }
   local(101,-57,(run?6:3)*wave,()=>{
    path('M-21 13L-15-12L-19-35L-5-22L9-33L11-17Q23-10 43 27Q46 43 29 43Q17 41 4 23Z',hide);
    path('M-12-18L8-22L17-12L8-15L6-8Z',mane);
    path('M4-13L15-8L30 26L24 28L14 8Z',pale,null);
    path('M17 26L37 19Q53 39 34 45L26 44Z','#da9970');
    oval(36,32,3,2,ink);oval(8,2,5,6,ink);oval(10,0,2,2,pale,null);
    line('M-14-13L15 28L37 19M15 29Q-35 57-94 15',ink,5);
    line('M-14-13L15 28L37 19',gold,2.5);pin(15,28,4);
    if(lance&&n===3){
     path('M-15-15L11-19L24-9L33 15L22 20L13 5L10-6L-10-2Z',iron);pin(10,-12,5);pin(23,5,3)
    }else if(n===3){path('M-13-16L11-21L23-9L2-6Z',red);pin(8,-13,5)}
   })
  })
 }
 return {head,robe,kit,bracer,shoulder,leg,backKit,shield,fingers,weapon,horse,bow,bowScale:(hunter?1.13:ride?.78:.92)+.043*n,string}
}
})();

const boxes={
"HANCHAO_archer":{"withdraw":[40,92,92,92],"idle":[40,92,92,96],"move":[40,92,92,96],"attack":[40,88,92,92],"hit":[40,88,88,92],"death":[72,88,120,124],"nock":[40,88,88,92],"aim":[40,88,92,92]},
"HANCHAO_cavalry":{"withdraw":[52,116,108,120],"idle":[56,116,112,120],"move":[56,116,112,120],"attack":[56,112,128,116],"hit":[56,112,112,116],"death":[72,112,124,152],"dash":[56,112,124,116]},
"HANCHAO_crossbow":{"withdraw":[40,92,88,92],"idle":[40,92,88,96],"move":[40,92,84,92],"attack":[40,88,92,92],"hit":[40,88,84,92],"death":[72,88,116,124],"load":[40,92,84,96],"sight":[40,88,88,92]},
"HANCHAO_dahuang":{"withdraw":[40,92,100,100],"idle":[40,92,96,100],"move":[40,92,96,100],"attack":[40,88,100,96],"hit":[40,88,96,96],"death":[72,88,128,124],"load":[40,92,96,104],"pierce":[40,88,96,96]},
"HANCHAO_drummer":{"withdraw":[40,92,76,92],"idle":[40,88,72,92],"move":[40,92,72,96],"attack":[40,88,76,92],"hit":[40,88,72,92],"death":[72,88,104,124],"roll":[40,88,72,92]},
"HANCHAO_ge":{"withdraw":[40,92,92,92],"idle":[40,88,92,92],"move":[40,92,92,96],"attack":[40,88,100,96],"hit":[40,88,88,92],"death":[72,88,120,124],"hook":[40,88,96,100]},
"HANCHAO_guard":{"withdraw":[40,92,92,100],"idle":[40,88,88,96],"move":[40,92,88,96],"attack":[40,88,120,96],"hit":[40,88,88,96],"death":[72,88,120,124],"breach":[40,88,116,96]},
"HANCHAO_infantry":{"withdraw":[60,92,104,92],"idle":[60,88,104,92],"move":[60,92,104,96],"attack":[60,88,120,92],"hit":[60,88,104,92],"death":[72,88,116,124],"guard":[60,88,108,92],"bash":[60,88,120,92]},
"HANCHAO_medic":{"withdraw":[40,88,72,88],"idle":[40,84,72,88],"move":[40,88,72,92],"attack":[40,84,80,88],"hit":[40,84,72,88],"death":[68,84,100,120],"dress":[40,84,76,88]},
"HANCHAO_pike":{"withdraw":[40,92,108,92],"idle":[40,88,108,92],"move":[40,92,108,96],"attack":[40,88,132,92],"hit":[40,88,108,92],"death":[72,96,140,132],"brace":[40,88,120,92]},
"HANCHAO_rider":{"withdraw":[52,116,108,120],"idle":[56,116,112,120],"move":[56,116,112,120],"attack":[56,112,112,116],"hit":[56,112,112,116],"death":[72,112,124,152],"gallopShot":[56,116,112,120]},
"HANCHAO_scout":{"withdraw":[52,116,108,120],"idle":[56,112,112,116],"move":[56,112,112,116],"attack":[56,112,112,116],"hit":[56,108,112,112],"death":[68,108,120,148],"look":[56,112,112,116],"dash":[56,108,112,112]},
"HANCHAO_swordsman":{"withdraw":[40,92,76,92],"idle":[40,88,76,92],"move":[40,92,76,96],"attack":[40,88,100,92],"hit":[40,88,76,92],"death":[72,88,108,124],"stab":[40,88,100,92]},
"HANCHAO_tuntian":{"withdraw":[40,92,80,92],"idle":[40,88,80,92],"move":[40,92,80,96],"attack":[40,88,104,92],"hit":[40,88,80,92],"death":[72,88,112,124],"till":[40,88,84,96]},
"HANCHAO_worker":{"withdraw":[36,88,76,88],"idle":[36,84,76,88],"move":[36,88,76,92],"attack":[36,84,84,92],"hit":[36,84,76,88],"death":[68,84,108,116],"mine":[36,84,80,88],"reap":[36,84,80,92],"carry":[36,88,80,92],"build":[36,84,84,88],"repair":[36,84,84,88]},
"HANCHAO_yulin":{"withdraw":[60,124,116,128],"idle":[60,124,116,128],"move":[60,124,116,128],"attack":[60,124,136,128],"hit":[64,120,120,124],"death":[80,120,136,160],"charge":[60,124,132,128]},
"HANGUO_archer":{"withdraw":[32,88,84,88],"idle":[32,84,84,88],"move":[32,88,84,88],"attack":[32,84,88,88],"hit":[36,84,88,88],"death":[68,84,120,112],"nock":[32,84,84,88],"aim":[32,84,84,88]},
"HANGUO_cavalry":{"withdraw":[56,108,112,112],"idle":[52,108,108,112],"move":[56,108,112,112],"attack":[52,104,128,108],"hit":[52,104,104,108],"death":[68,104,120,132],"dash":[56,108,124,112]},
"HANGUO_crossbow":{"withdraw":[36,88,84,88],"idle":[40,84,88,88],"move":[36,88,84,88],"attack":[36,84,88,88],"hit":[40,84,88,88],"death":[68,84,116,116],"load":[36,88,84,92],"sight":[36,84,84,88]},
"HANGUO_drummer":{"withdraw":[28,88,64,88],"idle":[32,84,64,88],"move":[32,88,64,88],"attack":[32,84,68,88],"hit":[40,84,72,88],"death":[68,84,100,112],"roll":[32,84,64,88]},
"HANGUO_ge":{"withdraw":[28,88,80,88],"idle":[32,84,84,88],"move":[32,88,84,88],"attack":[28,84,88,92],"hit":[36,84,84,88],"death":[68,84,116,108],"hook":[28,84,84,92]},
"HANGUO_guard":{"withdraw":[36,88,96,88],"idle":[36,84,96,88],"move":[36,88,96,88],"attack":[36,84,116,88],"hit":[40,84,96,88],"death":[68,84,124,116],"breach":[36,84,112,88]},
"HANGUO_infantry":{"withdraw":[52,88,96,88],"idle":[52,84,96,88],"move":[52,88,96,88],"attack":[52,84,112,88],"hit":[52,84,96,88],"death":[64,84,108,132],"guard":[56,84,104,88],"bash":[52,84,108,88]},
"HANGUO_juezhang":{"withdraw":[44,88,112,92],"idle":[44,84,108,88],"move":[44,88,108,92],"attack":[44,84,112,88],"hit":[44,84,108,88],"death":[68,84,132,124],"tread":[44,84,96,88],"sight":[44,84,108,88]},
"HANGUO_medic":{"withdraw":[36,88,72,88],"idle":[36,84,68,88],"move":[36,88,72,88],"attack":[36,84,76,88],"hit":[40,84,72,88],"death":[64,84,96,116],"dress":[36,84,72,88]},
"HANGUO_pike":{"withdraw":[28,88,88,88],"idle":[32,84,92,88],"move":[32,88,92,88],"attack":[28,84,108,88],"hit":[36,84,96,88],"death":[68,84,128,108],"brace":[32,84,100,88]},
"HANGUO_rider":{"withdraw":[56,108,108,112],"idle":[52,108,104,112],"move":[56,108,108,112],"attack":[52,108,104,112],"hit":[52,104,104,108],"death":[68,104,120,136],"gallopShot":[56,108,108,112]},
"HANGUO_scout":{"withdraw":[56,108,108,112],"idle":[52,104,104,108],"move":[56,104,108,108],"attack":[52,104,104,108],"hit":[52,104,104,108],"death":[68,104,120,136],"look":[52,108,104,112],"dash":[56,104,108,108]},
"HANGUO_smith":{"withdraw":[36,88,68,88],"idle":[40,84,72,88],"move":[36,88,68,88],"attack":[36,84,76,88],"hit":[40,84,68,88],"death":[68,84,96,120],"forge":[36,84,72,88]},
"HANGUO_swordsman":{"withdraw":[36,88,84,88],"idle":[36,84,84,88],"move":[36,88,84,88],"attack":[36,84,100,88],"hit":[40,84,84,88],"death":[68,84,112,116],"stab":[36,84,96,88]},
"HANGUO_worker":{"withdraw":[36,88,80,88],"idle":[36,84,80,88],"move":[36,88,80,88],"attack":[36,84,80,92],"hit":[36,84,76,88],"death":[64,84,104,116],"mine":[36,84,80,88],"reap":[36,84,76,88],"carry":[36,88,68,92],"build":[36,84,80,88],"repair":[36,84,80,88]},
"HANGUO_xizi":{"withdraw":[36,88,96,88],"idle":[40,84,100,88],"move":[36,88,92,88],"attack":[36,84,100,88],"hit":[40,84,100,88],"death":[68,84,128,116],"load":[36,88,96,92],"sight":[36,84,96,88]},
"MING_archer":{"withdraw":[32,104,88,104],"idle":[36,100,88,104],"move":[32,104,84,108],"attack":[32,100,84,104],"hit":[40,100,92,104],"death":[80,100,132,128],"nock":[32,100,88,104],"aim":[32,100,80,104]},
"MING_cavalry":{"withdraw":[60,128,116,132],"idle":[60,128,116,132],"move":[60,128,116,132],"attack":[60,128,128,132],"hit":[60,124,116,128],"death":[84,124,140,152],"dash":[60,128,116,132]},
"MING_drummer":{"withdraw":[28,104,64,104],"idle":[36,100,68,104],"move":[28,104,60,108],"attack":[40,100,76,104],"hit":[48,100,80,104],"death":[80,100,112,124],"roll":[32,100,64,104]},
"MING_ge":{"withdraw":[28,104,88,104],"idle":[32,100,92,104],"move":[28,104,88,108],"attack":[28,100,108,104],"hit":[40,100,100,104],"death":[80,100,140,124],"hook":[28,100,104,104]},
"MING_guanning":{"withdraw":[60,128,128,132],"idle":[60,124,128,128],"move":[60,124,128,128],"attack":[60,124,152,128],"hit":[60,124,128,128],"death":[84,124,152,164],"charge":[60,124,144,128]},
"MING_guard":{"withdraw":[28,104,84,104],"idle":[32,100,88,104],"move":[28,104,84,108],"attack":[28,100,108,104],"hit":[40,100,92,104],"death":[80,100,132,124],"breach":[28,100,104,104]},
"MING_infantry":{"withdraw":[64,104,108,104],"idle":[64,100,108,104],"move":[64,104,108,108],"attack":[64,100,128,104],"hit":[64,100,104,104],"death":[80,100,120,148],"guard":[64,104,108,108],"bash":[64,100,120,104]},
"MING_langxian":{"withdraw":[28,104,112,104],"idle":[32,100,112,104],"move":[28,104,108,108],"attack":[28,100,128,104],"hit":[40,100,120,104],"death":[80,100,160,124],"sweep":[28,100,124,104]},
"MING_medic":{"withdraw":[36,84,72,84],"idle":[36,84,72,88],"move":[36,84,72,88],"attack":[36,80,76,84],"hit":[36,84,72,88],"death":[64,80,100,112],"dress":[36,80,72,84]},
"MING_pike":{"withdraw":[28,104,88,104],"idle":[32,100,92,104],"move":[28,104,88,108],"attack":[28,100,108,104],"hit":[40,100,96,104],"death":[80,100,136,124],"brace":[28,96,96,100]},
"MING_rider":{"withdraw":[60,128,116,132],"idle":[60,128,116,132],"move":[60,128,116,132],"attack":[60,128,116,132],"hit":[60,124,116,128],"death":[84,124,140,148],"gallopShot":[60,128,116,132]},
"MING_sanyan":{"withdraw":[60,128,116,132],"idle":[60,128,116,132],"move":[60,128,116,132],"attack":[60,128,140,132],"hit":[60,124,116,128],"death":[84,124,140,148],"volley":[60,128,144,132],"club":[60,124,120,128],"load":[60,128,116,132]},
"MING_scout":{"withdraw":[60,128,116,132],"idle":[60,128,116,132],"move":[60,128,116,132],"attack":[60,128,116,132],"hit":[60,128,116,132],"death":[84,124,140,148],"look":[60,124,116,128],"dash":[60,128,116,132]},
"MING_shenji":{"withdraw":[28,104,76,104],"idle":[32,100,80,104],"move":[28,104,76,108],"attack":[28,100,108,104],"hit":[40,100,84,104],"death":[80,100,124,124],"sight":[28,100,88,104],"load":[32,104,76,108]},
"MING_swordsman":{"withdraw":[28,104,72,104],"idle":[36,100,76,104],"move":[28,104,68,108],"attack":[40,100,104,104],"hit":[48,100,88,104],"death":[80,100,120,124],"stab":[32,100,92,104]},
"MING_tengpai":{"withdraw":[64,104,112,104],"idle":[64,100,112,104],"move":[64,104,112,108],"attack":[64,100,128,104],"hit":[64,100,112,104],"death":[80,100,128,148],"crouch":[68,88,120,96]},
"MING_worker":{"withdraw":[36,84,76,84],"idle":[36,80,76,84],"move":[36,84,76,88],"attack":[36,80,84,84],"hit":[40,80,76,84],"death":[64,80,100,112],"mine":[36,80,72,84],"reap":[36,80,72,84],"carry":[36,84,68,88],"build":[36,80,76,84],"repair":[36,80,76,84]},
"QING_archer":{"withdraw":[44,100,104,100],"idle":[44,100,96,104],"move":[52,104,104,108],"attack":[44,100,96,104],"hit":[44,100,96,104],"death":[84,100,136,140],"nock":[44,100,96,104],"aim":[44,100,96,104]},
"QING_bayala":{"withdraw":[44,100,108,100],"idle":[40,100,104,104],"move":[48,104,112,108],"attack":[40,100,124,104],"hit":[36,100,100,104],"death":[84,100,148,136],"press":[36,100,124,104]},
"QING_cavalry":{"withdraw":[64,124,120,128],"idle":[56,124,112,128],"move":[64,124,120,128],"attack":[56,124,124,128],"hit":[56,124,112,128],"death":[84,124,140,152],"dash":[64,120,128,124]},
"QING_drummer":{"withdraw":[44,100,76,100],"idle":[40,100,72,104],"move":[48,104,80,108],"attack":[40,100,76,104],"hit":[36,100,68,104],"death":[84,100,116,136],"roll":[40,100,72,104]},
"QING_ge":{"withdraw":[44,100,100,100],"idle":[40,100,96,104],"move":[48,104,104,108],"attack":[40,100,120,104],"hit":[36,100,88,104],"death":[84,100,136,136],"hook":[40,100,116,104]},
"QING_guard":{"withdraw":[44,100,104,100],"idle":[40,100,100,104],"move":[48,104,108,108],"attack":[40,100,116,108],"hit":[36,100,92,104],"death":[84,100,140,136],"breach":[40,100,112,112]},
"QING_infantry":{"withdraw":[44,100,84,100],"idle":[40,100,84,104],"move":[48,104,88,108],"attack":[36,100,96,104],"hit":[36,100,76,104],"death":[84,100,124,132],"guard":[40,100,84,104],"bash":[36,100,92,104]},
"QING_lancer":{"withdraw":[64,124,132,128],"idle":[56,124,124,128],"move":[64,124,132,128],"attack":[56,124,144,128],"hit":[56,124,124,128],"death":[84,124,152,152],"charge":[64,124,148,128]},
"QING_medic":{"withdraw":[44,84,80,84],"idle":[40,84,72,88],"move":[48,84,80,88],"attack":[40,80,76,84],"hit":[36,80,64,84],"death":[64,80,92,116],"dress":[40,80,76,84]},
"QING_niaoqiang":{"withdraw":[44,100,100,100],"idle":[40,100,96,104],"move":[48,104,104,108],"attack":[44,100,128,104],"hit":[40,100,96,104],"death":[84,100,140,132],"volley":[44,100,128,104],"reload":[36,100,92,104]},
"QING_pike":{"withdraw":[44,100,100,100],"idle":[40,100,96,104],"move":[48,104,104,108],"attack":[40,100,136,104],"hit":[36,100,92,104],"death":[84,104,136,140],"brace":[40,96,124,100]},
"QING_rider":{"withdraw":[64,124,120,128],"idle":[56,124,112,128],"move":[64,124,120,128],"attack":[56,124,112,128],"hit":[56,124,112,128],"death":[84,124,140,164],"gallopShot":[64,124,120,128]},
"QING_scout":{"withdraw":[64,124,120,128],"idle":[56,124,112,128],"move":[64,124,120,128],"attack":[56,124,112,128],"hit":[56,124,112,128],"death":[84,124,140,152],"look":[56,124,112,128],"dash":[64,120,120,124]},
"QING_suolun":{"withdraw":[64,124,128,128],"idle":[56,124,112,128],"move":[64,124,120,128],"attack":[56,124,112,128],"hit":[56,124,112,128],"death":[84,124,140,164],"gallopShot":[64,124,120,128]},
"QING_swordsman":{"withdraw":[44,100,80,100],"idle":[40,100,76,104],"move":[48,104,84,108],"attack":[40,100,104,104],"hit":[36,100,72,104],"death":[84,100,120,136],"stab":[40,100,100,104]},
"QING_worker":{"withdraw":[44,80,88,80],"idle":[40,80,84,84],"move":[48,84,92,88],"attack":[36,80,88,84],"hit":[36,80,80,84],"death":[64,80,108,116],"mine":[36,80,80,84],"reap":[36,80,80,92],"carry":[48,84,80,88],"build":[36,80,80,84],"repair":[40,80,84,84]},
"QI_archer":{"withdraw":[44,84,100,88],"idle":[44,88,96,88],"move":[44,88,96,92],"attack":[44,84,100,84],"hit":[48,84,100,84],"death":[64,84,116,120],"nock":[44,84,96,84],"aim":[44,84,96,84]},
"QI_cavalry":{"withdraw":[48,108,96,112],"idle":[44,108,96,112],"move":[48,108,96,112],"attack":[40,108,116,112],"hit":[40,108,88,112],"death":[68,108,116,140],"dash":[48,108,108,112]},
"QI_crossbow":{"withdraw":[40,84,92,84],"idle":[40,84,92,84],"move":[40,88,92,88],"attack":[44,84,96,84],"hit":[44,84,96,84],"death":[64,84,116,120],"load":[40,84,92,88],"sight":[40,84,92,84]},
"QI_drummer":{"withdraw":[28,84,64,88],"idle":[28,88,64,88],"move":[28,88,64,92],"attack":[28,84,68,84],"hit":[32,84,68,84],"death":[64,84,100,108],"roll":[28,84,64,84]},
"QI_ge":{"withdraw":[28,84,88,88],"idle":[28,88,88,88],"move":[28,88,88,92],"attack":[28,84,96,84],"hit":[32,84,92,84],"death":[64,84,124,108],"hook":[32,84,100,84]},
"QI_guard":{"withdraw":[28,84,80,84],"idle":[28,84,80,84],"move":[28,88,80,92],"attack":[28,84,96,84],"hit":[32,84,84,84],"death":[64,88,116,116],"breach":[28,84,104,84]},
"QI_infantry":{"withdraw":[56,84,104,88],"idle":[56,84,104,84],"move":[60,88,108,92],"attack":[56,84,112,84],"hit":[64,84,108,84],"death":[64,84,108,108],"guard":[56,84,104,84],"bash":[56,84,116,84]},
"QI_jiji":{"withdraw":[28,84,72,88],"idle":[28,88,72,88],"move":[28,88,72,92],"attack":[32,84,84,84],"hit":[32,84,72,84],"death":[64,84,104,108],"stab":[28,84,80,84],"bash":[24,84,80,84]},
"QI_medic":{"withdraw":[36,84,72,88],"idle":[36,88,64,88],"move":[36,88,68,92],"attack":[36,84,76,88],"hit":[40,84,68,84],"death":[64,84,92,116],"dress":[36,84,68,84]},
"QI_pike":{"withdraw":[32,84,96,88],"idle":[36,88,100,88],"move":[36,88,96,92],"attack":[44,84,124,84],"hit":[32,84,96,84],"death":[68,88,132,112],"brace":[40,84,108,88]},
"QI_porter":{"withdraw":[44,84,100,92],"idle":[48,88,100,88],"move":[52,88,104,92],"attack":[52,84,104,88],"hit":[52,84,104,84],"death":[64,84,116,128],"carry":[48,88,104,92],"weigh":[52,84,104,84]},
"QI_rider":{"withdraw":[60,108,116,112],"idle":[60,108,116,112],"move":[60,108,116,112],"attack":[52,108,108,112],"hit":[52,104,108,108],"death":[68,104,124,144],"gallopShot":[60,108,116,112]},
"QI_scout":{"withdraw":[60,108,116,112],"idle":[60,108,116,112],"move":[60,108,116,112],"attack":[56,108,112,112],"hit":[56,108,112,112],"death":[64,104,120,140],"look":[56,108,112,112],"dash":[60,108,116,112]},
"QI_shore":{"withdraw":[36,84,88,96],"idle":[40,88,88,88],"move":[36,88,84,92],"attack":[36,88,88,88],"hit":[40,88,84,88],"death":[68,84,112,116],"nock":[36,88,80,88],"aim":[36,88,84,88]},
"QI_swordsman":{"withdraw":[44,84,88,88],"idle":[44,88,88,88],"move":[44,88,88,92],"attack":[44,84,100,84],"hit":[48,84,88,84],"death":[64,84,104,124],"stab":[44,84,104,84]},
"QI_worker":{"withdraw":[36,92,80,96],"idle":[40,88,80,88],"move":[36,88,80,92],"attack":[36,92,92,100],"hit":[40,88,80,88],"death":[68,88,108,120],"mine":[36,92,72,92],"reap":[36,88,76,88],"carry":[36,88,68,92],"build":[36,92,72,92],"repair":[36,92,72,92]},
"SONG_archer":{"withdraw":[36,92,92,92],"idle":[36,92,92,96],"move":[36,92,92,92],"attack":[36,88,88,92],"hit":[40,88,92,92],"death":[72,88,124,120],"nock":[36,88,92,92],"aim":[36,88,88,92]},
"SONG_cavalry":{"withdraw":[60,112,136,116],"idle":[56,112,132,116],"move":[60,112,136,116],"attack":[56,112,144,116],"hit":[56,112,132,116],"death":[76,112,152,148],"dash":[60,112,144,116]},
"SONG_crossbow":{"withdraw":[36,92,80,92],"idle":[36,92,76,96],"move":[36,92,76,92],"attack":[36,88,80,92],"hit":[40,88,80,92],"death":[72,88,112,120],"load":[36,88,76,92],"sight":[36,92,76,96]},
"SONG_drummer":{"withdraw":[32,92,76,92],"idle":[32,92,68,96],"move":[32,92,68,92],"attack":[36,88,76,92],"hit":[40,88,72,92],"death":[72,88,104,116],"roll":[32,88,64,92]},
"SONG_ge":{"withdraw":[32,92,88,92],"idle":[32,92,88,96],"move":[32,92,88,92],"attack":[32,88,104,92],"hit":[32,88,88,92],"death":[72,88,128,116],"hook":[32,88,104,92]},
"SONG_guard":{"withdraw":[32,92,92,92],"idle":[32,92,92,96],"move":[32,92,92,92],"attack":[32,88,104,92],"hit":[32,88,92,92],"death":[72,88,132,116],"breach":[32,88,100,92]},
"SONG_infantry":{"withdraw":[40,92,84,92],"idle":[40,88,84,92],"move":[40,92,84,92],"attack":[40,88,96,92],"hit":[40,88,80,92],"death":[72,88,112,124],"guard":[40,92,84,96],"bash":[40,88,100,92]},
"SONG_medic":{"withdraw":[32,92,76,92],"idle":[32,92,64,96],"move":[32,92,68,92],"attack":[32,88,80,92],"hit":[40,88,72,92],"death":[72,88,104,116],"dress":[32,88,76,92]},
"SONG_pike":{"withdraw":[32,92,96,92],"idle":[32,92,96,96],"move":[32,92,96,92],"attack":[32,88,112,92],"hit":[32,88,96,92],"death":[72,88,136,116],"brace":[32,88,104,96]},
"SONG_rider":{"withdraw":[60,112,112,116],"idle":[56,116,108,120],"move":[60,116,112,120],"attack":[56,112,108,116],"hit":[56,112,108,116],"death":[76,112,128,148],"gallopShot":[60,116,112,120]},
"SONG_scout":{"withdraw":[60,112,112,116],"idle":[56,112,108,116],"move":[60,112,112,116],"attack":[56,112,108,116],"hit":[56,112,108,116],"death":[76,112,128,148],"look":[56,112,108,116],"dash":[60,112,112,116]},
"SONG_shenbi":{"withdraw":[36,92,88,92],"idle":[36,92,88,96],"move":[36,92,88,92],"attack":[36,88,92,92],"hit":[40,88,92,92],"death":[72,88,124,120],"span":[36,88,80,92],"sight":[36,88,88,92]},
"SONG_swordsman":{"withdraw":[32,92,76,92],"idle":[32,92,68,96],"move":[32,92,68,92],"attack":[36,88,92,92],"hit":[40,88,76,92],"death":[72,88,108,116],"stab":[32,88,84,92]},
"SONG_tuhuo":{"withdraw":[32,92,80,92],"idle":[32,92,80,96],"move":[32,92,80,92],"attack":[36,88,124,92],"hit":[40,88,88,92],"death":[72,88,120,116],"blaze":[36,88,124,92]},
"SONG_worker":{"withdraw":[28,84,72,84],"idle":[32,80,72,84],"move":[28,84,68,84],"attack":[28,80,76,84],"hit":[36,80,76,84],"death":[64,80,104,108],"mine":[32,80,76,84],"reap":[32,80,76,88],"carry":[28,84,60,88],"build":[28,80,72,84],"repair":[28,80,72,84]},
"SONG_zhentian":{"withdraw":[32,92,76,92],"idle":[32,92,68,96],"move":[32,92,68,92],"attack":[36,88,80,92],"hit":[32,88,64,92],"death":[72,88,104,116],"lob":[44,88,88,92]},
"TANG_archer":{"withdraw":[40,88,92,92],"idle":[40,88,88,92],"move":[40,88,88,92],"attack":[40,84,92,88],"hit":[44,84,92,88],"death":[68,84,116,120],"nock":[40,84,88,88],"aim":[40,84,88,88]},
"TANG_cavalry":{"withdraw":[56,108,116,112],"idle":[52,108,112,112],"move":[56,108,116,112],"attack":[52,108,128,112],"hit":[52,108,112,112],"death":[72,108,132,136],"dash":[56,108,128,112]},
"TANG_crossbow":{"withdraw":[40,88,92,88],"idle":[40,84,92,88],"move":[40,88,92,88],"attack":[40,84,96,88],"hit":[44,84,92,88],"death":[68,84,116,120],"load":[40,84,88,88],"sight":[40,84,92,88]},
"TANG_drummer":{"withdraw":[40,88,72,88],"idle":[40,84,72,88],"move":[40,88,72,92],"attack":[40,84,76,88],"hit":[44,84,76,88],"death":[68,84,100,120],"roll":[40,84,72,88]},
"TANG_ge":{"withdraw":[28,88,80,88],"idle":[28,84,80,88],"move":[28,88,80,92],"attack":[28,84,104,88],"hit":[36,84,88,88],"death":[68,88,120,112],"hook":[28,84,104,88]},
"TANG_guard":{"withdraw":[28,88,84,88],"idle":[28,84,84,88],"move":[28,88,84,92],"attack":[28,84,100,88],"hit":[36,84,92,88],"death":[68,84,124,108],"breach":[28,84,96,88]},
"TANG_infantry":{"withdraw":[56,88,100,88],"idle":[56,84,100,88],"move":[56,88,100,92],"attack":[56,84,124,88],"hit":[60,84,104,88],"death":[68,84,112,112],"guard":[60,84,108,88],"bash":[56,84,112,88]},
"TANG_medic":{"withdraw":[44,88,76,88],"idle":[44,84,76,88],"move":[44,88,76,92],"attack":[44,84,84,88],"hit":[44,84,72,88],"death":[64,84,92,124],"dress":[44,84,80,88]},
"TANG_modao":{"withdraw":[28,92,92,92],"idle":[28,84,96,88],"move":[28,92,92,96],"attack":[28,104,120,108],"hit":[36,84,104,88],"death":[68,96,132,120],"cleave":[28,104,120,108]},
"TANG_pike":{"withdraw":[28,88,92,88],"idle":[28,84,92,88],"move":[28,88,92,92],"attack":[28,84,108,88],"hit":[36,84,96,88],"death":[68,84,128,108],"brace":[28,80,96,88]},
"TANG_rider":{"withdraw":[56,108,108,112],"idle":[52,108,104,112],"move":[56,108,108,112],"attack":[52,108,104,112],"hit":[52,108,104,112],"death":[72,108,124,148],"gallopShot":[56,108,108,112]},
"TANG_scout":{"withdraw":[60,108,112,112],"idle":[60,108,112,112],"move":[60,108,112,112],"attack":[60,104,112,108],"hit":[60,104,112,108],"death":[68,104,120,152],"look":[60,108,112,112],"dash":[60,108,112,112]},
"TANG_swordsman":{"withdraw":[40,88,76,88],"idle":[40,84,76,88],"move":[40,88,76,92],"attack":[40,84,108,88],"hit":[40,84,76,88],"death":[68,84,104,120],"stab":[40,84,104,88]},
"TANG_tiaodang":{"withdraw":[40,88,84,88],"idle":[40,84,84,88],"move":[40,88,84,92],"attack":[40,84,100,88],"hit":[40,84,84,88],"death":[64,84,108,120],"rush":[40,88,104,92]},
"TANG_worker":{"withdraw":[44,88,88,88],"idle":[44,84,88,88],"move":[44,88,88,92],"attack":[44,84,92,88],"hit":[44,84,88,88],"death":[64,84,108,124],"mine":[44,84,88,88],"reap":[44,84,84,88],"carry":[44,88,76,92],"build":[44,84,88,88],"repair":[44,84,88,88]},
"TANG_xuanjia":{"withdraw":[56,108,116,112],"idle":[52,108,112,112],"move":[56,108,116,112],"attack":[52,108,136,112],"hit":[52,108,112,112],"death":[72,108,132,136],"charge":[56,108,136,112]},
"WEI_archer":{"withdraw":[32,84,84,88],"idle":[32,80,80,84],"move":[32,84,80,88],"attack":[32,80,88,84],"hit":[36,84,84,88],"death":[60,80,108,108],"nock":[36,80,84,84],"aim":[32,80,84,84]},
"WEI_cangtou":{"withdraw":[28,80,60,84],"idle":[24,80,56,84],"move":[28,80,60,84],"attack":[28,80,72,84],"hit":[28,80,60,84],"death":[60,80,92,100],"rally":[28,84,60,84]},
"WEI_cavalry":{"withdraw":[72,104,128,104],"idle":[60,104,112,104],"move":[72,104,128,104],"attack":[60,104,136,104],"hit":[60,108,112,108],"death":[68,100,120,140],"dash":[72,104,132,104]},
"WEI_crossbow":{"withdraw":[32,84,76,84],"idle":[32,80,76,84],"move":[32,84,76,84],"attack":[32,80,84,84],"hit":[36,84,80,88],"death":[64,80,108,108],"load":[32,80,80,84],"sight":[32,80,80,84]},
"WEI_drummer":{"withdraw":[28,84,68,88],"idle":[24,80,60,84],"move":[28,84,64,88],"attack":[28,80,68,84],"hit":[32,84,64,88],"death":[60,80,92,104],"roll":[24,80,60,84]},
"WEI_fenji":{"withdraw":[60,84,100,88],"idle":[60,80,96,84],"move":[60,80,100,84],"attack":[60,80,136,84],"hit":[64,84,100,88],"death":[64,76,100,116],"onslaught":[60,84,132,84]},
"WEI_ge":{"withdraw":[28,84,80,88],"idle":[28,80,80,84],"move":[28,84,80,88],"attack":[28,80,92,84],"hit":[32,84,84,88],"death":[60,80,112,104],"hook":[28,80,88,84]},
"WEI_guard":{"withdraw":[28,84,80,88],"idle":[28,80,80,84],"move":[28,84,80,88],"attack":[28,80,108,84],"hit":[32,84,84,88],"death":[60,80,112,104],"breach":[28,80,104,84]},
"WEI_infantry":{"withdraw":[56,84,104,88],"idle":[56,80,104,84],"move":[56,84,104,88],"attack":[56,80,112,84],"hit":[56,84,104,88],"death":[64,80,112,132],"guard":[56,84,104,88],"bash":[56,80,116,84]},
"WEI_medic":{"withdraw":[36,84,68,88],"idle":[36,84,68,88],"move":[36,84,68,88],"attack":[36,80,76,84],"hit":[36,80,68,84],"death":[64,80,96,112],"dress":[36,80,72,84]},
"WEI_pike":{"withdraw":[28,88,88,92],"idle":[28,84,88,88],"move":[28,88,88,92],"attack":[28,84,120,88],"hit":[32,84,92,88],"death":[64,92,124,116],"brace":[32,80,112,84]},
"WEI_rider":{"withdraw":[72,104,124,104],"idle":[60,104,112,104],"move":[72,104,124,104],"attack":[60,104,112,104],"hit":[60,104,112,104],"death":[68,104,120,144],"gallopShot":[72,104,124,104]},
"WEI_scout":{"withdraw":[72,104,124,104],"idle":[60,104,112,104],"move":[72,104,124,104],"attack":[60,104,112,104],"hit":[60,104,112,104],"death":[68,100,120,140],"look":[60,104,112,104],"dash":[72,104,124,104]},
"WEI_swordsman":{"withdraw":[28,84,68,88],"idle":[28,80,68,84],"move":[28,84,68,88],"attack":[24,80,80,84],"hit":[28,84,68,88],"death":[60,80,100,104],"stab":[28,80,84,84]},
"WEI_worker":{"withdraw":[36,84,76,88],"idle":[36,84,76,88],"move":[36,84,76,88],"attack":[36,80,84,84],"hit":[36,80,76,84],"death":[64,80,104,112],"mine":[36,80,80,84],"reap":[36,80,80,88],"carry":[36,84,76,88],"build":[36,80,80,84],"repair":[36,80,80,84]},
"WEI_wuzu":{"withdraw":[44,84,96,88],"idle":[44,80,96,80],"move":[44,84,96,88],"attack":[44,80,112,80],"hit":[44,84,96,84],"death":[64,80,116,116],"march":[44,80,96,80]},
"YAN_archer":{"withdraw":[40,88,92,88],"idle":[44,84,92,84],"move":[44,88,92,88],"attack":[44,84,96,84],"hit":[52,84,100,84],"death":[64,84,112,120],"nock":[44,84,92,84],"aim":[44,84,92,84]},
"YAN_bastion":{"withdraw":[44,88,88,92],"idle":[44,84,88,88],"move":[44,84,88,84],"attack":[44,84,104,88],"hit":[48,84,92,88],"death":[64,80,108,120],"brace":[48,80,96,84]},
"YAN_cavalry":{"withdraw":[64,104,132,108],"idle":[64,104,132,108],"move":[64,108,132,112],"attack":[64,104,152,108],"hit":[64,104,128,108],"death":[68,104,132,136],"dash":[64,104,136,108]},
"YAN_crossbow":{"withdraw":[40,88,92,88],"idle":[40,88,92,88],"move":[40,88,92,88],"attack":[40,84,96,84],"hit":[44,84,96,84],"death":[64,84,116,116],"load":[40,88,88,92],"sight":[40,84,92,84]},
"YAN_dare":{"withdraw":[40,88,72,88],"idle":[40,80,72,84],"move":[40,84,76,84],"attack":[40,80,104,84],"hit":[44,80,76,84],"death":[64,80,96,120],"ambush":[40,80,96,84]},
"YAN_drummer":{"withdraw":[32,88,68,88],"idle":[44,84,80,84],"move":[40,88,76,88],"attack":[44,84,84,84],"hit":[48,84,80,84],"death":[64,84,96,116],"roll":[40,84,72,84]},
"YAN_ge":{"withdraw":[32,88,84,88],"idle":[40,84,92,84],"move":[40,84,88,84],"attack":[40,84,108,84],"hit":[48,84,96,84],"death":[64,84,112,116],"hook":[40,84,104,84]},
"YAN_guard":{"withdraw":[32,88,88,88],"idle":[40,84,96,84],"move":[40,84,96,84],"attack":[40,84,128,84],"hit":[48,84,104,84],"death":[64,88,120,120],"breach":[40,84,124,84]},
"YAN_infantry":{"withdraw":[48,88,96,88],"idle":[48,84,96,88],"move":[48,84,96,84],"attack":[48,84,104,88],"hit":[48,84,96,88],"death":[64,80,112,124],"guard":[44,84,92,88],"bash":[48,84,108,88]},
"YAN_mason":{"withdraw":[32,88,64,96],"idle":[40,88,64,92],"move":[40,88,72,88],"attack":[40,84,64,88],"hit":[48,84,72,84],"death":[64,84,88,116],"tamp":[44,84,68,88]},
"YAN_medic":{"withdraw":[32,88,68,88],"idle":[32,88,64,88],"move":[32,84,68,84],"attack":[32,84,76,84],"hit":[32,84,64,84],"death":[64,84,96,108],"dress":[32,84,72,84]},
"YAN_pike":{"withdraw":[32,88,96,88],"idle":[40,84,104,84],"move":[40,84,104,84],"attack":[40,84,132,84],"hit":[48,84,112,84],"death":[64,88,128,120],"brace":[36,84,108,88]},
"YAN_rider":{"withdraw":[64,104,116,108],"idle":[64,104,116,108],"move":[64,104,116,108],"attack":[64,104,116,108],"hit":[64,104,116,108],"death":[72,104,124,148],"gallopShot":[64,108,116,112]},
"YAN_scout":{"withdraw":[64,104,116,108],"idle":[64,104,116,108],"move":[64,104,116,108],"attack":[64,104,116,108],"hit":[64,104,116,108],"death":[68,104,120,148],"look":[64,108,116,112],"dash":[64,104,116,108]},
"YAN_swordsman":{"withdraw":[32,88,68,88],"idle":[40,88,76,88],"move":[36,88,72,88],"attack":[44,84,104,84],"hit":[48,84,84,84],"death":[64,84,100,116],"stab":[40,84,96,84]},
"YAN_worker":{"withdraw":[32,88,80,88],"idle":[36,88,84,88],"move":[32,88,80,88],"attack":[32,84,84,84],"hit":[36,84,84,84],"death":[64,84,112,112],"mine":[32,84,80,84],"reap":[32,84,80,88],"carry":[32,84,64,88],"build":[32,84,84,84],"repair":[32,84,84,84]},
"YUAN_archer":{"withdraw":[36,92,84,92],"idle":[36,88,84,92],"move":[36,92,84,92],"attack":[36,88,88,92],"hit":[40,88,88,92],"death":[72,88,120,124],"nock":[36,88,84,92],"aim":[36,88,84,92]},
"YUAN_cavalry":{"withdraw":[68,116,120,120],"idle":[60,116,112,120],"move":[68,116,120,120],"attack":[60,116,112,120],"hit":[60,116,112,120],"death":[76,116,128,148],"dash":[68,116,120,120]},
"YUAN_chong":{"withdraw":[32,92,80,92],"idle":[32,88,80,92],"move":[32,92,80,92],"attack":[32,88,92,92],"hit":[36,88,80,92],"death":[72,88,116,120],"ignite":[36,88,92,92]},
"YUAN_drummer":{"withdraw":[28,92,68,92],"idle":[24,88,60,92],"move":[28,92,64,92],"attack":[24,88,64,92],"hit":[28,88,64,92],"death":[72,88,108,108],"roll":[24,88,60,92]},
"YUAN_ge":{"withdraw":[28,92,84,92],"idle":[24,88,80,92],"move":[28,92,84,92],"attack":[28,88,112,92],"hit":[28,88,80,92],"death":[72,96,124,120],"hook":[28,88,112,92]},
"YUAN_guard":{"withdraw":[28,92,88,92],"idle":[28,88,88,92],"move":[28,92,88,92],"attack":[28,88,100,92],"hit":[32,88,88,92],"death":[72,88,128,116],"breach":[28,88,96,92]},
"YUAN_huihui":{"withdraw":[36,92,72,92],"idle":[40,88,72,92],"move":[36,92,68,92],"attack":[36,88,80,92],"hit":[40,88,72,92],"death":[72,88,104,124],"direct":[36,88,76,92]},
"YUAN_infantry":{"withdraw":[52,92,96,92],"idle":[56,88,100,96],"move":[56,92,100,96],"attack":[56,88,116,92],"hit":[56,88,100,96],"death":[72,88,116,128],"guard":[56,88,104,96],"bash":[52,88,108,92]},
"YUAN_lancer":{"withdraw":[68,116,120,120],"idle":[60,116,112,120],"move":[68,116,120,120],"attack":[60,116,140,120],"hit":[60,116,112,120],"death":[76,112,128,144],"charge":[68,116,144,120]},
"YUAN_medic":{"withdraw":[36,92,72,92],"idle":[36,88,68,92],"move":[36,92,68,92],"attack":[36,88,72,92],"hit":[36,88,68,92],"death":[72,88,104,120],"dress":[36,88,72,92]},
"YUAN_pike":{"withdraw":[28,100,80,100],"idle":[24,96,76,100],"move":[28,100,80,100],"attack":[24,92,116,96],"hit":[28,96,76,100],"death":[76,96,124,116],"brace":[32,84,112,92]},
"YUAN_qiexue":{"withdraw":[68,116,124,120],"idle":[60,116,116,120],"move":[68,116,124,120],"attack":[60,116,140,120],"hit":[60,116,116,120],"death":[76,112,132,144],"charge":[68,116,144,120]},
"YUAN_rider":{"withdraw":[68,116,120,120],"idle":[60,116,112,120],"move":[68,116,120,120],"attack":[60,116,112,120],"hit":[60,112,112,116],"death":[76,112,128,148],"gallopShot":[68,116,120,120]},
"YUAN_scout":{"withdraw":[68,116,120,120],"idle":[60,116,112,120],"move":[68,116,120,120],"attack":[60,112,112,116],"hit":[60,116,112,120],"death":[76,112,128,144],"look":[60,116,112,120],"dash":[68,116,120,120]},
"YUAN_swordsman":{"withdraw":[40,92,80,92],"idle":[40,88,76,92],"move":[40,92,80,92],"attack":[36,88,96,92],"hit":[40,88,76,92],"death":[72,88,108,124],"stab":[36,88,92,92]},
"YUAN_worker":{"withdraw":[36,92,80,92],"idle":[36,88,80,92],"move":[36,92,80,92],"attack":[36,88,84,92],"hit":[40,88,84,92],"death":[72,88,116,120],"mine":[36,88,76,92],"reap":[36,88,76,96],"carry":[40,92,84,92],"build":[36,88,76,92],"repair":[36,88,76,92]},
"ZHAO_archer":{"withdraw":[40,88,92,88],"idle":[40,88,88,88],"move":[40,88,88,88],"attack":[40,84,92,84],"hit":[40,84,88,84],"death":[64,84,112,116],"nock":[40,84,88,84],"aim":[40,84,88,84]},
"ZHAO_beaconer":{"withdraw":[32,88,76,88],"idle":[32,88,76,88],"move":[32,88,76,88],"attack":[32,108,76,108],"hit":[36,88,76,88],"death":[64,92,104,120],"warn":[32,100,96,100]},
"ZHAO_border":{"withdraw":[56,108,116,112],"idle":[52,104,112,108],"move":[56,104,116,108],"attack":[52,104,112,108],"hit":[52,104,112,108],"death":[64,104,124,144]},
"ZHAO_cavalry":{"withdraw":[56,108,128,112],"idle":[52,104,120,108],"move":[56,104,128,108],"attack":[52,104,140,108],"hit":[52,104,120,108],"death":[60,104,128,136],"dash":[56,104,132,108]},
"ZHAO_crossbow":{"withdraw":[32,88,76,88],"idle":[32,88,76,88],"move":[32,88,76,88],"attack":[32,84,84,84],"hit":[32,84,76,84],"death":[68,84,112,108],"load":[32,84,80,88],"sight":[32,84,80,84]},
"ZHAO_ge":{"withdraw":[28,88,76,88],"idle":[20,88,68,88],"move":[28,88,76,88],"attack":[20,84,88,84],"hit":[28,84,76,84],"death":[68,84,116,100],"hook":[20,84,84,84]},
"ZHAO_guard":{"withdraw":[28,88,76,88],"idle":[24,88,72,88],"move":[28,88,76,88],"attack":[24,84,104,84],"hit":[28,84,76,84],"death":[68,84,116,104],"breach":[24,84,100,84]},
"ZHAO_infantry":{"withdraw":[40,88,84,88],"idle":[40,84,84,84],"move":[40,88,84,88],"attack":[40,84,92,84],"hit":[44,84,88,84],"death":[64,84,108,120],"guard":[40,84,88,84],"bash":[40,84,96,88]},
"ZHAO_lancer":{"withdraw":[56,108,136,112],"idle":[52,108,120,112],"move":[56,108,136,112],"attack":[52,104,144,108],"hit":[52,104,120,108],"death":[64,108,132,144],"charge":[56,104,144,108]},
"ZHAO_medic":{"withdraw":[56,88,88,88],"idle":[56,84,88,88],"move":[56,84,88,84],"attack":[56,80,96,84],"hit":[56,80,84,84],"death":[68,80,96,128],"dress":[56,80,88,84]},
"ZHAO_pike":{"withdraw":[28,88,88,88],"idle":[24,88,84,88],"move":[28,88,88,88],"attack":[20,84,108,84],"hit":[28,84,88,84],"death":[68,84,128,100],"brace":[24,84,92,88]},
"ZHAO_remount":{"withdraw":[56,108,112,112],"idle":[52,108,108,112],"move":[56,108,112,112],"attack":[52,104,108,108],"hit":[52,104,108,108],"death":[64,104,120,132],"lead":[52,104,108,108]},
"ZHAO_rider":{"withdraw":[56,108,112,112],"idle":[52,104,108,108],"move":[56,104,112,108],"attack":[52,104,108,108],"hit":[52,104,108,108],"death":[68,104,120,136],"gallopShot":[56,108,112,112]},
"ZHAO_scout":{"withdraw":[56,108,116,112],"idle":[52,104,112,108],"move":[56,104,116,108],"attack":[52,104,112,108],"hit":[52,104,112,108],"death":[60,100,120,124],"look":[52,104,112,108],"dash":[56,104,116,108]},
"ZHAO_swordsman":{"withdraw":[28,88,76,92],"idle":[20,88,68,92],"move":[28,88,76,92],"attack":[24,84,76,84],"hit":[28,84,72,88],"death":[68,84,116,96],"stab":[20,84,88,84]},
"ZHAO_worker":{"withdraw":[44,84,84,84],"idle":[44,84,88,84],"move":[44,84,88,84],"attack":[44,84,96,88],"hit":[44,84,80,84],"death":[64,84,100,120],"mine":[44,84,92,88],"reap":[44,80,92,92],"carry":[44,84,76,88],"build":[44,84,92,84],"repair":[44,84,92,88]}
};
const models=new Map(roster.filter(v=>v.side!=="ROME").map(v=>[v.id,{v,actions:actionsFor(v)}]));
const frames=new Map();
// Same pixel budget as the original 150 full canvases. Remove transparent
// margins, keeping the world anchor and extra space for long weapons and falls.
const pixelBudget=150*192*184;
let framePixels=0,paintBudget=Infinity,paintFrame=0;
function beginFrame(crowded){
 paintFrame++;
 paintBudget=crowded?4:Infinity;
}
function touch(key,c){
 if(c.usedFrame!==paintFrame){
  c.usedFrame=paintFrame;frames.delete(key);frames.set(key,c);
 }
 return c;
}
// 其他国家每个动作的画面范围由 放进游戏.cjs 量好，写在 人物边界.json。没量过的用整张画布。
function bounds(v,motion){
 const box=boxes[v.side+"_"+v.role]?.[motion];
 if(box)return box;
 if(v.side!=="QIN"&&v.side!=="CHU")return [96,142,192,184];
 const role=v.role,wide=v.horse||role==="banner"||role==="phoenix";
 if(motion==="death")return wide?[88,112,152,160]:[80,104,144,144];
 if(role==="phoenix")return [72,120,144,128];
 if(wide)return [56,120,136,128];
 if(role==="guard")return [56,104,128,112];
 if(role==="pike"&&motion==="attack")return [48,96,128,104];
 if(role==="ge"||role==="swordsman")return [48,96,112,112];
 if(role==="heavybow"||role==="fire")return [48,96,120,104];
 return [48,96,104,104];
}
const withdrawClip=["撤护",.63,true];
function sprite(side,role,tier,motion,elapsed,r=1,team=-1){
 const id=side.toUpperCase()+"_"+role+"_L"+tier;
 const model=models.get(id);if(!model)return;
 const {v,actions}=model;
 if(motion!=="withdraw"&&!Object.hasOwn(actions,motion))motion=motion==="carry"?"move":"idle";
 const [,duration,loop]=motion==="withdraw"?withdrawClip:actions[motion];
 const count=Math.max(4,Math.round(duration*(motion==="idle"?5:12)));
 const progress=Math.max(0,elapsed)/duration;
 const n=loop?Math.floor(progress*count)%count:Math.min(count-1,Math.floor(progress*count));
 // A single closed-eye frame every third breath; share all the other poses.
 const blink=motion==="idle"&&n===count-1&&Math.floor(progress)%3===2;
 const prefix=id+":"+team+":"+motion,base=prefix+(blink?"blink":n);
 // On a resolution drop, keep using larger poses until their normal eviction.
 // Never magnify a lower resolution pose when zooming back in.
 const key=base+(r===1?"":r===.75||frames.has(base+"s")?"s":"xs");
 const hit=frames.get(key);
 if(hit)return touch(key,hit);
 // 同帧大量新动作首次出现时，优先复用同兵种、同队色、同动作的相邻姿势。
 // 首次出现的兵种仍立即绘制。只影响画面，不影响移动、射击或伤害结算。
 if(paintBudget<=0){
  const suffix=key.slice(base.length);
  for(let step=1;step<=3;step++){
   for(const offset of [-step,step]){
    const next=prefix+(loop?(n+offset+count)%count:n+offset)+suffix;
    const pose=frames.get(next);if(pose)return touch(next,pose);
   }
  }
 }
 const start=paintBudget===Infinity?0:performance.now();
 const [left,top,w,h]=bounds(v,motion);
 const c=document.createElement("canvas");c.width=w*r;c.height=h*r;
 c.leftPx=left;c.topPx=top;c.worldWidth=w;c.worldHeight=h;
 const g=c.getContext("2d",{willReadFrequently:true});g.translate(left*r,top*r);g.scale(.36*r,.36*r);
 paint(g,uniformColors[team]?{...v,uniform:uniformColors[team]}:v,motion,blink ? .95 : n/(loop?count:count-1),false,"",false);
 framePixels+=c.width*c.height;
 while(framePixels>pixelBudget){
   const oldest=frames.keys().next().value,old=frames.get(oldest);
   framePixels-=old.width*old.height;frames.delete(oldest);
 }
 if(paintBudget!==Infinity)paintBudget-=performance.now()-start;
 return touch(key,c);
}
function icon(canvas,side,role,tier,team=-1){
 const model=models.get(side.toUpperCase()+"_"+role+"_L"+tier);if(!model)return;
 const g=canvas.getContext("2d");g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
 const s=Math.min(canvas.width/310,canvas.height/(model.v.horse?333:272));
 g.translate(canvas.width*(role==="banner"?.36:.48),canvas.height*.94);g.scale(s,s);paint(g,uniformColors[team]?{...model.v,uniform:uniformColors[team]}:model.v,"idle",.1);
}
const has=(side,role,motion)=>!!models.get(side.toUpperCase()+"_"+role+"_L1")&&Object.hasOwn(models.get(side.toUpperCase()+"_"+role+"_L1").actions,motion);
return {sprite,icon,has,uniformColors,beginFrame};

})();