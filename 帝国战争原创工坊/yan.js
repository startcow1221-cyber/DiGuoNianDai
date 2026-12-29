// 战国晚期燕，第一轮试画。头盔可从头饰菜单切换，出处与推演见燕国设计。
(()=>{
 const roles={infantry:"蓟城盾卒",cavalry:"辽东轻骑",bastion:"守塞卒",worker:"易水田夫"};
 types.bastion=roles.bastion;
 formations.bastion=[roles.bastion,"shortGe","钩斫",{brace:["据盾守塞",1.2,true]}];
 const helmFor=u=>u.role==="worker"?"wrap":["cap","laced","flat"][u.tier-1];
 const pulse=f=>Math.exp(-(((f-.52)/.17)**2));
 registerNation("YAN",{
  name:"燕军",roles,defaultRole:"infantry",helm:"cap",helmFor,coat:"lamellar",
  helms:{wrap:"折巾",cap:"短札胄",laced:"编札胄",flat:"A 平顶护颈胄",stream:"B 双带高胄"},
  coats:{linen:"交领短衣",lamellar:"编札甲"},
  weapons:{sword:"铁剑",shortGe:"短柲戈",spear:"长叶矛",hoe:"铁锄",none:"空手"},
  twoHanded:["hoe","spear"],catalogX:u=>u.horse?57:62,
  catalogScale:u=>u.horse?.396:.48,scale:u=>u.horse?.85:.94,
  previewOffset:(u,a)=>a==="death"?[0,-47]:[0,0],
  gripFor(u,a,f){
   if(u.weapon==="spear")return [46-(a==="attack"?15*pulse(f):0),0];
   if(u.weapon==="hoe")return [a==="carry"?36:30,0]
  },pose:yanPose,art:yanArt
 });
 for(const [role,name] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
  const labor=role==="worker",horse=role==="cavalry";
  roster.push({id:"YAN_"+role+"_L"+tier,name:"燕 · "+name+" L"+tier,role,side:"YAN",tier,horse,
   beard:false,cape:false,helm:helmFor({role,tier}),weapon:formations[role][1],
   shield:role==="bastion"?"tower":role==="infantry"?"round":"none",
   coat:labor||tier===1&&role!=="bastion"?"linen":"lamellar",cloth:labor?"#496798":"#3053a2",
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
  }else if(u.weapon==="hoe"){
   const work=["mine","build","repair","attack","reap"].includes(a),carry=a==="carry",cut=a==="reap";
   const swing=work?Math.sin((a==="repair"?4:2)*Math.PI*f):0;
   p.chest[2]=(cut?28:carry?17:12)+10*swing-15*hurt;
   p.head[2]-=6;p.arm[2]=-19-10*swing;p.elbow[2]=-61+21*swing;
   p.gear[2]=(carry?86:cut?105:68)+(cut?12:29)*swing+3*wave;
  }else{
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
 function yanArt(g,u,act,f,{path,line,oval,local,grad}){
  const ink="#211e2b",iron=u.armor,ice="#b4ced7",milk="#fff2d4",fur="#b6b4ac",gold="#eaba69",hide="#8d4730";
  const cloth=u.uniform||u.cloth,L=u.tier,top=L===3,wall=u.role==="bastion",farm=u.role==="worker";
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
   const b=u.helm==="stream",a=u.helm==="flat",light=u.helm==="cap",h=b?63:a?52:light?41:47;
   // 甲片逐层向下搭接，额部中央向下伸出，后颈外张。
   if(b)local(-6,-59,5*wave,()=>{
    path("M3-3Q-23-37-67-18L-92-23L-78-8L-95-4Q-62 4-46-7Q-23-15-6 8Z",grad(fur,milk,-94,-7));
    path("M-2 2Q-24-13-43-3L-80 16L-65 17L-69 25Q-47 22-34 10Q-18-1 0 8Z",milk);
    line("M-12-5Q-33-19-63-11M-16 1L-50 11","#c79c65",2);
    path("M-14 2L-10-12L0-15L6 3Z",gold);rivet(-5,-5,4)
   });
   const flare=a?62:light?42:b?47:52,drop=a?38:light?16:b?31:27;
   path(`M-39-23L-15-18L-13 9L-3 ${drop-3}L-${flare-8} ${drop}L-${flare} ${drop-5}Z`,iron);
   for(let j=0;j<(light?2:3);j++){
    const x=-40-(flare-40)*(j+1)/3,y=-12+(drop+12)*(j+1)/(light?2:3);
    path(`M${x+6} ${y-18}L-18 ${y-19}L-11 ${y-2}L${x+3} ${y+1}L${x} ${y-3}Z`,grad(ink,iron,-51,-25));
    line(`M${x+4} ${y-3}l${-x-21} -2`,j===2?gold:ice,2);rivet(-24,y-10,2.3)
   }
   const crown=a?24:b?9:17;
   path(`M-44-8L-42-30L-${crown+5} -${h}H${crown}L38-32L43-12L15-16L-10-12L-22 2Z`,grad("#192133",iron));
   for(let j=-2;j<=2;j++){
    const x=16*j;
    line(`M${j*crown/2-2} -${h-3}L${x} -29`,ink,2.2);
    line(`M${j*crown/2+1} -${h-5}L${x+3} -33`,"#a3bac2",1.5)
   }
   band(`M-${crown+5} -${h}h${2*crown+5}`,a||b?gold:ice,5);
   path("M-44-29Q-2-38 40-29L43-15Q8-23-42-10Z",grad(iron,"#69869d"));
   for(let x=-34;x<40;x+=16){
    const y=-31+Math.abs(x)*.11;
    line(`M${x} ${y}l2 10`,ink,2);rivet(x+8,y+4,2)
   }
   if(a)band("M-36-38Q-1-45 32-39",ice,2);
   band("M-39-11L-15-15Q13-22 41-13",top?gold:ice,4);
   path("M7-22L17-29L27-22L18-4Z",gold);
   path("M14-21L18-24L21-20L18-14Z",iron,null);
   if(a||b){
    path("M-40-8L-19-17L-13-5L-16 11L-6 25L-21 30L-35 14Z",grad("#354055","#778e9b"));
    band("M-17-5L-20 10L-11 24",gold,3);rivet(-28,2,6)
   }
  }
  function backKit(){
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
  function robe(){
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
   if(u.weapon==="sword"){
    band("M0 18V-15",hide,7);
    const len=78+9*L;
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
  return {head,robe,shoulder,leg,backKit,shield,weapon,horse,
   bracer(){band("M-8 6L8 8",cloth,9)},
   fingers(){oval(0,0,9,9,u.skin);line("M-5 2L2 4",hide,1.5)}}
 }
})();
