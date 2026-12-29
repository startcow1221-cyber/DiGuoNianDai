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
