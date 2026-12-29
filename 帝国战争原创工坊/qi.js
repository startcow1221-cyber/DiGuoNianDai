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
