// 至元至至正，第一轮。三级切换在工坊的头饰栏，甲与袍缘分色。
(()=>{
 const roles={infantry:"汉军刀盾卒",rider:"蒙古骑射",qiexue:"怯薛",worker:"大都农户"};
 types.qiexue=roles.qiexue;
 formations.qiexue=[roles.qiexue,"lance","挺枪",{charge:["扈从冲锋",.84,true]}];
 const helmFor=u=>u.role==="worker"?"clothCap":["leather","rib","spire"][u.tier-1];
 registerNation("YUAN",{
  name:"元军",roles,defaultRole:"infantry",helm:"spire",helmFor,coat:"stud",
  helms:{clothCap:"垂结便帽",leather:"皮盔",rib:"合瓣盔",spire:"A 尖顶垂甲盔",brow:"B 双棱眉庇盔"},
  coats:{coat:"窄袖袍",stud:"钉甲",lamella:"铁札甲"},
  weapons:{hoe:"锄",bow:"角弓",lance:"长枪",sabre:"腰刀",none:"空手"},
  twoHanded:["hoe","lance","bow"],scale:u=>u.horse?.84:.94,
  catalogScale:u=>u.horse?.37:.46,catalogX:u=>u.horse?62:u.role==="worker"?57:71,
  previewOffset:(u,id)=>id==="death"?[0,-52]:[0,0],
  gripFor:u=>u.weapon==="hoe"?[32,0]:u.weapon==="lance"?[39,0]:undefined,pose,art
 });
 for(const [role,name] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
  const farm=role==="worker",heavy=role==="qiexue";
  roster.push({side:"YUAN",role,tier,id:"YUAN_"+role+"_L"+tier,name:"元 · "+name+" L"+tier,
   horse:heavy||role==="rider",weapon:role==="infantry"?"sabre":formations[role][1],
   beard:heavy,cape:false,helm:helmFor({role,tier}),shield:role==="infantry"?"round":"none",
   coat:farm?"coat":heavy||tier===3?"lamella":"stud",cloth:farm?"#4466a1":"#1755b4",
   armor:farm?"#875134":["#81442c","#454958","#313747"][tier-1],skin:farm?"#eaa66a":"#ffbf7a",
   horseColor:(heavy?["#996044","#69413a","#4f4142"]:["#b5673b","#d49357","#dbb88c"])[tier-1],bones:{},frames:{}})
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
  if(u.weapon==="lance"){
   p.chest[2]=10+6*run+10*s-14*hurt;p.head[2]-=9;
   p.arm[2]=-5-31*s+3*w;p.elbow[2]=-77+8*s;
   p.gear[2]=(id==="charge"?76:51)+w*3+(id==="charge"?14:38)*s
  }else if(u.weapon==="bow"){
   const draw=firing(id)?Math.exp(-(((f-.42)/.19)**2)):0;
   p.chest[2]=-8-6*draw+3*w-12*hurt;p.head[2]+=7;
   p.back[2]=-66-15*draw;p.wrist[2]=-28-4*draw;
   p.arm[2]=-50+42*draw+3*w;p.elbow[2]=-67-91*draw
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
  const L=u.tier,farm=u.role==="worker",heavy=u.role==="qiexue",horseman=u.horse;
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
   const hat=u.helm,cap=hat==="clothCap",high=hat==="spire",visor=hat==="brow",soft=hat==="leather";
   path("M-33-15Q-19-40 17-26Q37-21 34 5L30 23L8 35L-29 27Q-41 13-33-15Z",hair);
   if(!cap){
    path("M-36-13L-42 10L-53 36L-20 44L-11 25L-17-10Z",soft?hide:iron);
    if(high||heavy){
     for(let i=0;i<3;i++)local(-38-5*i,3+10*i,12,()=>plates(0,0,3));
     bind("M-51 35L-22 41",leather,3)
    }
    if(visor)path("M-38-13Q-41 5-63 27L-44 29L-50 38L-19 32L-19-13Z",hide)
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
    path("M-37-10Q-41-44-3-44Q28-44 36-15L-8-11Z",grad(hair,"#52403b"));
    bind("M-36-11Q-11-21 34-17",hide,7);
    path("M-32-15Q-46-8-47 20L-36 33L-28 19L-24-10Z",hair);
    if(L>1){bind("M-31-11Q-44 2-55 24",hide,9);rivet(-31,-9,5)}
    if(L===3){bind("M-39-5Q-63 0-66 14",hide,8);bind("M-3-43Q5-37 6-21",leather,4);oval(-3,-44,6,4,gold)}
    return
   }
   if(horseman)braid(-22,1,4+4*Math.sin(f*Math.PI*2));
   else bind("M-29 0L-35 27L-22 32",hide,8);
   if(visor){
    path("M-40-12Q-41-46-12-49Q22-54 36-19L27-13Z",iron);
    path("M-36-21Q-11-29 8-49L28-28L45-19L24-14L6-37L-18-15Z",rim);
    line("M-24-22L7-45L29-23",light,2);
    path("M-38-22L10-27L36-24L46-15L27-17L12-11L-6-17L-37-10Z",iron);
    line("M-34-14L-6-20L12-14L28-20L41-18",gold,3);
    path("M-32-13L-14-15L-11 8L-6 20L-16 29L-29 21Z",iron);
    line("M-15-8L-14 7L-10 20L-16 25",gold,3);rivet(-22,1,5)
   }else{
    const tip=high?-67:soft?-43:-54;
    local(0,-12,0,()=>{
     g.scale(1,(-tip-12)/54);
     path("M-39 2Q-39-26-20-37L1-55L18-43Q38-30 39-5L18-3Z",soft?grad(hide,leather):iron);
     for(const d of ["M1-51Q-22-28-21-5","M2-52Q13-33 14-8","M5-50Q32-29 32-10"])
      bind(d,high?gold:soft?"#db9555":silver,high?4:2.4);
     line("M7-39Q18-29 19-14","#fff6d340",4)
    });
    if(!soft)local(1,tip,0,()=>{
     path("M-10 6L-4-1L-3-9H3L5-1L11 6Z",rim);line("M-3-6H3",light,2)
    });
    path("M-41-18Q-8-27 37-23L43-15L10-13L-38-6Z",high?rim:hide);
    line("M-37-10Q-5-17 37-18",soft?leather:light,2);
    for(const x of [-30,-12,30])rivet(x,x<0?-14:-19,2.6);
    if(high){path("M1-17L11-33L22-18L12-9Z",rim);oval(12,-20,4,5,"#317873")}
    if(!soft){bind("M-27-9L-21 13",hide,8);rivet(-24,0,4)}
   }
  }
  function robe(){
   path("M-30-47L-7-56L27-46L23-9L43 33L15 42L-3 36L-20 42L-45 32L-26-6Z",cloth);
   if(horseman){
    // 侧开骑袍，后片铺过鞍后，翻出的皮里和鞍毯保留本色。
    path("M-17-37Q-47-6-96-14L-117 22L-95 25L-93 41Q-53 54-12 19L2-8Z",cloth);
    line("M-106 17L-89 20L-86 35Q-54 42-26 22",light,3);
    line("M-83 10Q-68 13-35 0M-60 27L-28 9","#10103066",3)
   }
   for(const x of [-23,-12,0,12,22])line("M"+x+" 1l"+Math.round(x*.44)+" 30","#20123152",2.5);
   line("M-39 29L-21 35L-4 31L15 36L37 29",light,3);
   if(u.coat==="lamella"){
    for(let i=0;i<3;i++)plates(-24,-45+10*i,5);
    if(heavy)for(const s of [-1,1])local(s*19,-4,-s*11,()=>{
     plates(-14,0,3);if(L>1)plates(-14,10,3)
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
  function shoulder(){
   path("M-14-3Q-1-21 13-6L14 21L-12 23Z",cloth);
   line("M-10 17L11 15",light,2);
   if(u.coat==="coat")return;
   g.rotate(-pose.arm[2]*rad*.54);
   for(let j=(heavy?L:L-1);j>=0;j--)local(-j*1.5,6*j,0,()=>{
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
   if(u.weapon==="bow")local(-49,-14,-46,()=>{
    for(let j=0;j<2+L;j++)local(j*6-13,-39-j%2*8,0,()=>{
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
  const span=47+L*6;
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
   return pose.root[2]+pose.chest[2]+Math.atan2(Y-y,X-x)/rad
  }
  function weapon(){
   if(u.weapon==="sabre"){
    bind("M0 18V-16",hide,8);rivet(0,18,5);
    local(0,-15,0,()=>{
     g.scale(.8+.11*L,.72+.14*L);
     path("M-6 0Q-6-59-25-83Q4-67 7-2Z",steel);
     line("M3-5Q2-44-18-75",light,2)
    });
    bind("M-12-15Q0-20 13-15",gold,6);return true
   }
   if(!["lance","hoe"].includes(u.weapon))return false;
   const tool=u.weapon==="hoe",length=tool?78:125+7*L;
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
     path("M-5 2L-9-12L0-44L9-12L5 2Z",steel);line("M0-35V-1",ink,2);
     if(L>1)path("M-3 10Q-23 23-14 53L-9 43L-7 50L-4 28L3 10Z","#a63724");
     if(L===3)bind("M-5 14H5M-4 21H4",gold,4)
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
   hoof(-54,true,false,1);hoof(42,false,false,-1);
   bind("M-81-16Q-59 15-25 13M40-43Q65-18 80-20L40 24",hide,8);
   if(heavy){
    path("M28-41L56-53L83-15L75 21L54 32L36 20Z",iron);
    for(let i=0;i<3;i++)local(47,-25+13*i,-13,()=>plates(0,0,3));
    if(L>1){path("M-85-21L-43-36L-35 13L-70 26L-88 11Z",iron);
     for(let i=0;i<3;i++)local(-85,-17+11*i,-8,()=>plates(0,0,4))}
   }
   if(L>1)for(const x of [-71,64]){
    rivet(x,5,7);path("M"+x+" 11l-6 16l7 7l6-7Z",leather)
   }
   path("M-59-40L32-42L26 23L-44 26L-60 11Z","#703223");
   line("M-54 7L-43 19L20 17L24-27",gold,4);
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
  return {head,robe,shoulder,leg,shield,backKit,horse,weapon,bow,string,bowTilt:u.weapon==="bow"?bowAngle():0,
   bracer(){bind("M-8 11L8 11",cloth,11);line("M-7 18L7 18",light,2)},
   fingers(){oval(0,0,9,9,u.skin);line("M-5 2L0 5M-2-2L4 1",hide,1.6)}
  }
 }
})();
