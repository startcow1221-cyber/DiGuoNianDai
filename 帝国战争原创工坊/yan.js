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
