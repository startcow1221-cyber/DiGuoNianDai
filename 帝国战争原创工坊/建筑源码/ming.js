// 明 · 北京宫城、京营与蓟镇。城防取包砖券门、灰瓦铺房与空心敌台。
(()=>{
const labels={hq:"奉天殿",barracks:"五军营",house:"京畿瓦舍",grainvault:"通州漕仓",goldvault:"太仓银库",
 vault:"银作局",logistics:"张家湾漕埠",rangeCamp:"神机营",stable:"边军马厩",workshop:"军器局",
 guild:"密云马市",academy:"京卫武学",wall:"蓟镇边墙",gate:"京城券门",tower:"京城箭楼",
 ballista:"城头炮台",beacon:"蓟镇空心敌台",barricade:"连环拒马",trap:"覆草陷坑"};
const hall="roof wood wall rise body",ornate=hall+" orn",rooms=ornate+" window";
const options={hq:rooms+" base",barracks:ornate,house:rooms,grainvault:ornate,goldvault:rooms,
 vault:ornate,logistics:ornate,rangeCamp:ornate,stable:ornate,workshop:ornate,
 guild:ornate,academy:rooms,wall:"wall orn",gate:rooms,tower:ornate,ballista:"wall wood orn",beacon:ornate,
 barricade:"wood orn",trap:"wood orn"};
const realm={name:"明",colors:["#666568","#ded1b4","#a62f23"],labels,options,draw,ownStages:true,siege,siegeName:"车载将军炮"};
registerRealm("ming",realm);
function draw(key,t){
 const {stage,wood,wall,orn}=o,imperial=key==="hq",tower=key==="beacon";
 const roof=imperial&&o.roof===realm.colors[0]?"#e79a23":o.roof;
 const build=stage==="施工",fallen=stage==="坍塌",ruin=stage==="废墟",fire=stage==="燃烧",repair=stage==="维修";
 const lost=fallen||ruin,damage=Math.max(o.damage,stage==="受损"?78:fire?45:repair?54:0);
 const pale="#fff3ca",jade="#23575a",azure="#25394a",dark="#301f24",sill="#988679",chalk="#f1e6cf";
 const rise=o.rise/100,body=o.body/100;
 function shade(y,h,...cols){
  const a=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>a.addColorStop(i/(cols.length-1),v));return a
 }
 function timber(x,y,X,Y,w,color=wood){
  line(x,y,X,Y,ink,w+2);line(x,y,X,Y,color,w);line(x-1,y-1,X-1,Y-1,tint(color,46),w*.25)
 }
 function pin(x,y,r=2.5){
  dot(x,y,r+1,ink);dot(x,y,r,gold);dot(x-1,y-1,r*.5,pale)
 }
 function curve(d,fill,stroke=ink,w=1.5){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function scaffold(x,y,w,h){
  for(let i=0;i<=2;i++)timber(x+i*w/2,y,x+i*w/2,y-h,5,"#c68c52");
  for(let j=0;j<Math.floor(h/34);j++){
   const Y=y-12-j*34;
   timber(x-7,Y,x+w+7,Y,5,"#bc7a40");
   timber(x,Y,x+w/2,Y-30,3,"#cda261");timber(x+w/2,Y-30,x+w,Y,3,"#cda261");
   for(let i=0;i<=2;i++)line(x+i*w/2-3,Y-4,x+i*w/2+4,Y+3,dark,3)
  }
  for(let j=0;j<3;j++)timber(x+10+j*3,y-j*6,x+w+16,y-j*6,5,"#cc9351")
 }
 function flame(x,y,k){
  local(x,y,k,()=>{
   for(let j=0;j<5;j++){
    const v=(t*.76+j*.2)%1;
    dot(15*v+Math.sin(6*v)*9,-23-v*73,13+v*13,"#281e235e",16+v*9)
   }
   for(let i=-1;i<=1;i++)local(i*12,Math.abs(i)*3,i?.67:1,()=>{
    const z=Math.sin(8*t+3*i+x),a=-73+13*z;
    curve('M-12 1Q-25-9-11-44L-7-31Q7-48 '+(z*13)+' '+a+'Q23-42 12-28L19-35Q26 1 4 5Z',"#e74312","#8f3020",1);
    curve('M-8 1Q-15-11-4-29L0-21L'+(z*7)+' '+(a*.64)+'Q23-1 5 2Z',"#ffb11b",null);
    dot(0,-6,6,pale,10)
   })
  })
 }
 // 瓦陇向正脊收束。r 为正脊半长。阔檐下另画椽头和阴影。
 function tiles(y,w,r,h,kind){
  const hip=kind==="hip",apron=kind==="apron",court=hip||apron;
  local(0,y,1,()=>{
   h*=rise;
   const bend=court?14:5,edge=x=>-bend*(Math.abs(x)/w)**5;
   const amber=tint(roof,53),deep=tint(roof,-60),glint=court?"#ffe094":"#b3afa4";
   const eave=(v)=>Array.from({length:41},(_,i)=>{const x=w*(i-20)/20;return [x,edge(x)+v]});
   path([...eave(0),[w-17,6],[w-29,13],[-w+29,13],[-w+17,6]],dark);
   path([...eave(0),...eave(5).reverse()],deep);
   const ridge=r;
   const slope=(x,start,a)=>[start+(x-start)*a,-h+(h+edge(x))*(a*(1.45-.45*a))];
   const start=x=>ridge*Math.max(-1,Math.min(1,x/(w-(court?31:0))));
   const side=(x)=>Array.from({length:13},(_,i)=>slope(x,start(x),i/12));
   path([...side(-w).reverse(),...side(w),...eave(0).reverse()],shade(-h,h,deep,roof,amber,roof));
   if(court)both(()=>path([...side(w-31),...side(w).reverse()],deep,null));
   for(let i=1;i<7;i++){
    const row=eave(0).map(([x])=>slope(x,start(x),i/7));
    path(row,null,"#481f1638",1)
   }
   const n=Math.floor(w/(court?6:7));
   for(let j=-n+1;j<n;j++){
    const x=w*j/n,a=side(x);
    path(a,null,"#331d296b",2.1);path(a.map(([X,Y])=>[X+1.4,Y]),null,glint,1);
    dot(x,edge(x)+2,2.6,ink);dot(x,edge(x)+1,1.9,amber)
   }
   if(court)both(()=>{
    const a=side(w-28);
    path(a,null,deep,7);path(a,null,amber,4);path(a,null,glint,1.2);
    if(orn)for(let j=0;j<(apron?3:5);j++){
     const [x,y]=slope(w-25,start(w-25),.93-j*(apron?.13:.07));
     local(x,y,.82,()=>{curve("M-5 0L-6-7L-2-4L1-10L5-9L4-5L7-3L4-2V2Z",amber,ink,1);dot(2,-7,1,dark)})
    }
    curve("M"+(w-19)+" -7l17 -13l5 -1l-5 11l-14 7Z",amber)
   });
   if(!apron){
    box(-r,-h-7,2*r,9,deep);line(-r,-h-6,r,-h-6,glint,3);
    if(hip)both(()=>local(r,-h,1,()=>{
     // 吻口上下颚夹住正脊，背部翻起，钝尾再卷回脊内。
     curve("M-19-8L-17-13L-5-15Q4-18 1-22Q-4-26-7-20L-15-22Q-14-32 0-31Q15-30 14-15L18-6L15 5H-17L-20 0H-7L-6-7Z",shade(-29,33,amber,roof,deep));
     curve("M-12-25Q2-36 8-21Q12-12 3-10L10-1M-14 1H5",null,glint,2.6);
     pin(-3,-11,3);dot(-4,-11,1.7,dark);
    }));
    else both(()=>box(r-5,-h-11,9,13,tint(roof,-21)))
   }
  })
 }
 function bracket(x,y,k){
  local(x,y,k,()=>{
   path([[-4,1],[-7,-6],[-13,-7],[-15,-12],[15,-12],[13,-7],[7,-6],[4,1]],jade);
   box(-6,-5,12,6,azure);box(-12,-12,6,6,jade);box(6,-12,6,6,jade);
   line(-12,-10,11,-10,"#83afa1",2);pin(0,-4,2)
  })
 }
 function facade(y,w,h,n,court){
  const step=2*w/n;
  local(0,y,1,()=>{
   box(-w,-h,w*2,h,shade(-h,h,dark,tint(wood,-37),wood));
   for(let i=0;i<n;i++)local(-w+step*(i+.5),0,1,()=>{
    const open=i===Math.floor(n/2),a=step*.5-5;
    if(!court&&!open)box(-a-2,-h+8,2*a+4,h-8,wall);
    box(-a,-h+13,a*2,h-(open?16:27),open?dark:court?"#422730":"#817968");
    if(open){
     box(-a+5,-h+20,2*a-10,h-24,"#241921");
     line(-a+4,-h+16,-a+4,-4,gold,2);
     if(court)both(()=>{for(let j=0;j<3;j++)pin(a-3,-13-j*10,1.3)})
    }else{
     const H=h-34;
     for(let j=1;j<o.window;j++)line(-a+j*2*a/o.window,-h+14,-a+j*2*a/o.window,-20,court?gold:"#e2c297",1.5);
     for(let j=1;j<=3;j++)line(-a,-h+13+j*H/3,a,-h+13+j*H/3,court?gold:"#e2c297",1.4);
     if(court){box(-a,-20,a*2,16,wood);if(orn)pin(0,-12,3)}
    }
   });
   box(-w-6,-h,2*w+12,12,court?azure:wood);
   for(let j=0;j<=n;j++){
    const x=-w+j*step;
    box(x-4,-h+7,9,h-7,tint(wood,-16));line(x-1,-h+8,x-1,-5,tint(wood,42),3);
    box(x-6,-5,13,6,court?chalk:sill);
    if(court){
     bracket(x,-h+5,1);
     line(x-4,-h+1,x+4,-h+1,gold,2);
     if(j<n){bracket(x+step/2,-h+3,.73);line(x+7,-h+8,x+step-6,-h+8,gold,1.5)}
    }
   }
   box(-w-5,-h+5,2*w+10,15,"#24141e45",null);
   if(court&&orn){
    box(-14,-h,28,17,dark);box(-12,-h+2,24,13,jade);
    for(const x of [-6,0,6])pin(x,-h+8,1.7)
   }
  })
 }
 function rails(a,b,y){
  const n=Math.ceil((b-a)/21);
  box(a,y-12,b-a,10,"#c3b9a9");line(a,y-12,b,y-12,pale,3);
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/n;
   box(x-2.5,y-17,5,18,chalk);dot(x,y-18,3,ink);dot(x,y-18,2.2,pale)
  }
 }
 function podium(H){
  for(let i=0;i<3;i++){
   const w=202-i*15,y=-i*H/3,h=H/3;
   path([[-w,y],[-w+4,y-h],[w-4,y-h],[w,y]],shade(y-h,h,sill,wall,"#a39b90"));
   box(-w,y-5,w*2,5,"#b7ad9f");
   path([[-w,y-h],[w,y-h],[w-14,y-h-13],[-w+14,y-h-13]],chalk);
   line(-w,y-h,w,y-h,pale,3);
   for(let x=-w+10;x<w;x+=18)line(x,y-h+3,x,y-6,"#887a72",1.5);
   for(const sign of [-1,1])local(0,0,sign,()=>{
    if(!lost)rails(54+i*2,w-3,y-h);
    else{
     if(fallen||i===0)rails(w-29-i*7,w-5,y-h);
     if(i!==(sign>0?1:2))rails(69,85+i*9,y-h);
     timber(99,y-h-3,133+i*3,y-h-5,6,sill);
     if(sign>0)timber(w-52,y-h-9,w-32,y-h-3,5,chalk)
    }
   })
  }
  for(let j=0;j<15;j++){
   const y=-H-10+j*(H+14)/15,w=46+1.28*j;
   box(-w,y,2*w,(H+14)/15+1,sill);line(-w,y,w,y,chalk,2.6)
  }
  path([[-14,-H-11],[14,-H-11],[23,5],[-23,5]],"#d5cbba");
  local(0,0,1,()=>{
   c.scale(1,H/75);
   curve("M-11-2C16-15 17-20-1-28S-11-49 3-52Q16-56 6-68L-2-64L-8-69L-5-60",null,"#998978",4);
   curve("M-9-3C18-17 14-21 1-27S-10-46 4-51Q17-55 7-67",null,pale,2);
   curve("M-9-15Q-18-18-8-21L-1-18M13-39Q1-35 6-43L11-44M-13-57L-9-54",null,"#a39487",2)
  });
  for(let j=0;j<5;j++)dot((j%2?1:-1)*8,-8-H*j*.18,4,pale,2);
  both(()=>{
   timber(46,-H-12,66,5,6,chalk);timber(14,-H-10,23,4,4,chalk);
   if(!lost&&!build&&orn)local(174,-H-9,.74,()=>{
    box(-14,-6,28,6,sill);curve("M-11-7Q-20-13-13-26H13Q20-13 11-7Z",jade);
    box(-16,-29,32,5,"#917449");pin(0,-18,4)
   })
  })
 }
 function rubble(y,w,k){
  local(0,y,1,()=>{
   const pieces=fallen?6:3;
   for(let j=0;j<pieces;j++){
    const s=j%2?1:-1,x=s*(j*.11+.12)*w;
    timber(x-29,0,x+24,-(fallen?40:12),8,wood);
    local(x,0,k,()=>{
     path([[-39,0],[-22,fallen?-35:-12],[24,fallen?-27:-7],[42,0]],roof);
     for(let i=-2;i<=2;i++)line(i*9,-2,i*8+1,fallen?-26:-6,tint(roof,55),3)
    })
   }
   for(let j=0;j<38;j++){
    const X=Math.sin(j*7)*w,Y=4-Math.abs(Math.cos(j)*7);
    path([[X-9,Y],[X-8,Y-7],[X+2,Y-10],[X+10,Y-1]],j%3===0?roof:j%3===1?sill:dark,ink,1)
   }
  })
 }
 function fracture(x,y,z){
  if(!damage)return;
  local(x,y,z*damage/74,()=>{
   curve("M-30 0L-22-13L-13-10L-8-31L4-26L12-41L15-21L27-19L21-7L33 2L12 1L1 14L-14 4Z",dark);
   curve("M-6-1L-14-18M9-7L14-28M-3 7L7-15",null,"#986048",4);
   curve("M-17 1L-23 12L-13 13L-26 30M17 4L15 16L25 23",null,dark,3)
  })
 }
 function frame(y,w,h){
  for(let x=-w;x<=w;x+=w/3)timber(x,y,x,y-h,8,wood);
  timber(-w-12,y-h,w+12,y-h,10);
  for(const s of [-1,1])timber(s*w,y-h,s*w*.5,y-h-29,7);
  timber(-w*.5,y-h-29,w*.5,y-h-29,7);
  scaffold(-w-5,y,w*.8,h+14)
 }
 function palace(){
  const H=75*o.base/100,y=-H-13,h=61*body,w=158;
  podium(H);
  if(lost){
   if(fallen)for(let x=-w+12;x<w;x+=42)timber(x,y,x-16,y-38+25*Math.sin(x),10);
   rubble(y+2,w,1);return
  }
  if(build){frame(y,w,h+42);return}
  facade(y,w,h,11,true);
  const e=y-h-17;
  {
   const upper=e-35*rise-28*body;
   box(-140,upper-1,280,e-upper+3,wood);
   for(let i=-4;i<=4;i++){
    box(i*30-11,upper+6,22,24,dark);
    line(i*30,upper+7,i*30,upper+24,gold,2);
    bracket(i*30,upper+23,.9)
   }
   tiles(e,204,141,36,"apron");
   tiles(upper,178,92,59,"hip")
  }
  fracture(-74,e,1.2);
  if(damage)local(-81,y+4,.63,()=>rubble(0,39,1));
  if(repair)scaffold(-w+6,y,86,h+32);
  if(fire){flame(-85,e+9,1.13);flame(54,y-15,.95);flame(92,e,1)}
 }
 function brick(x,y,w,h,col){
  box(x,y,w,h,col);
  for(let j=0;j*10<h;j++){
   const Y=y+j*10;
   line(x,Y,x+w,Y,"#35293594",1.5);
   line(x,Y+1,x+w,Y+1,"#fcf1cd61",1);
   for(let i=12+12*(j%2);i<w;i+=24)line(x+i,Y,x+i,Math.min(y+h,Y+10),"#4437389e",1.3)
  }
 }
 function house(){
  const h=76*body,y=-47,e=y-h;
  path([[-168,0],[-136,-85],[118,-85],[172,0]],"#b79a70");
  for(let j=0;j<4;j++)line(-126,-j*12,124,-j*12,"#81684b",1);
  brick(-118,y,204,14,sill);
  if(lost){
   if(fallen)brick(-111,y-37,89,37,wall);
   rubble(y,96,.8)
  }else if(build)frame(y,104,67);
  else{
   local(-16,0,1,()=>{
    facade(y,96,h,3,false);
    tiles(e-4,117,103,54,"gable");
    brick(-107,y-14,72,14,"#827770");brick(35,y-14,72,14,"#827770");
    for(let i=0;i<3;i++)box(-29-i*3,y+5*i,58+6*i,5,"#b3a28a")
   });
   fracture(-78,e,1);
   if(repair)scaffold(-116,y+4,82,h+27);
   if(fire){flame(-74,e+1,.96);flame(-12,y,.72)}
  }
  brick(-153,lost?-14:-40,lost?65:181,lost?14:40,"#897e72");
  if(lost){rubble(-3,73,.5);return}
  box(-156,-43,187,7,roof);
  for(let i=-151;i<30;i+=8)dot(i,-40,3,tint(roof,30));
  box(32,-56,88,56,dark);box(40,-49,71,48,wood);line(76,-49,76,-2,dark,3);
  for(const x of [67,84])pin(x,-23,4);
  brick(120,-40,38,40,"#897e72");
  local(76,0,1,()=>tiles(-55,58,47,25,"gable"));
  if(orn){
   for(const x of [-128,-98])local(x,-3,x===-128?.92:.73,()=>{
    for(let i=0;i<5;i++){
     const a=(i-2)*12;
     curve("M0-15Q"+a+"-24 "+a+" "+(-70+Math.abs(a))+"Q"+(a+14)+"-42 0-15Z",i%2?"#677a3d":"#959440")
    }
    curve("M-12-24Q-25-16-12-1H12Q25-16 12-24Z","#a55336");
    box(-14,-29,28,6,"#d37c49")
   })
  }
 }
 function post(){
  const top=-60-107*body;
  path([[-137,0],[-115,-65],[115,-65],[137,0]],shade(-65,65,"#756962","#999083","#665e59"));
  for(let j=0;j<4;j++)brick(-130+j*5,-14-j*14,260-j*10,14,j%2?"#999184":"#847c76");
  if(lost){
   if(fallen){
    brick(-113,-102,205,46,"#807976");brick(-113,-126,87,24,"#857e77");
    brick(78,-86,31,30,"#827975")
   }else brick(-103,-73,104,17,sill);
   rubble(-54,106,.93);rubble(-4,94,.55);return
  }
  const y=build?top+48:top;
  brick(-114,y,228,-y-55,tint(wall,-75));
  box(-116,-61,232,9,"#5c524c");line(-114,-58,115,-58,"#b8ada1",2);
  if(build){scaffold(-98,-56,141,125);return}
  for(let i=-1;i<=1;i++)local(i*69,top+80*body,1,()=>{
   c.scale(1,body);
   curve("M-23 0V-36A23 23 0 0 1 23-36V0Z","#b8afa0");
   for(let i=0;i<=8;i++){
    const a=i*Math.PI/8;
    line(16*Math.cos(a),-36-16*Math.sin(a),23*Math.cos(a),-36-23*Math.sin(a),dark)
   }
   curve("M-16 0V-36A16 16 0 0 1 16-36V0Z",dark);

   box(-24,-3,48,6,"#74665b")
  });
  box(-120,top-7,240,14,"#736965");
  path([[-120,top-7],[-95,top-41],[95,top-41],[120,top-7]],"#9e9082");
  local(0,top,1,()=>{
   box(-69,-74,138,53,"#978a77");
   for(const x of [-51,0,51])box(x-10,-60,20,32,dark);
   for(const x of [-68,-25,25,68])timber(x,-72,x,-20,6);
   tiles(-74,92,66,40,"gable");
   for(let i=-3;i<=3;i++){
    brick(i*35-14,-35,28,28,"#928980");
    box(i*35-15,-39,30,6,"#615956");
    if(orn)box(i*35-4,-26,8,11,dark)
   }
   line(-118,-6,118,-6,"#c4bba6",3)
  });
  fracture(-61,top-6,1);
  if(damage)rubble(-5,45,.42);
  if(repair)scaffold(-109,-10,93,-top+21);
  if(fire){flame(-54,top-12,1.1);flame(37,top-49,.98);flame(68,top+72,.75)}
 }
 // 各院的堂屋、仓房、工棚。地坪在所有状态下保留。
 function court(w){
  path([[-w,0],[-w+28,-86],[w-28,-86],[w,0]],shade(-86,86,"#83705a",wall,"#ba9776"));
  for(let i=1;i<6;i++)line(-w+i*5,-i*13,w-i*5,-i*13,"#62433366",1.4);
  for(let j=-3;j<=3;j++)line(j*w/4,0,j*w/5,-82,"#79523569");
  box(-w,-6,2*w,7,sill)
 }
 function hallAt(x,y,w,h,slope,n,kind){
  local(x,y,1,()=>{
   h*=body;
   const closed=kind==="store",open=kind==="shed",fine=kind==="school";
   if(lost){
    brick(-w,-(fallen?26:10),w*.84,fallen?26:10,sill);
    if(fallen){
     timber(-w+7,0,-w-5,-36,9);
     timber(w-9,0,w-35,-47,9)
    }
    rubble(0,w,.7);return
   }
   if(build){frame(0,w,h*.85);return}
   if(closed||open){
    box(-w,-h,2*w,h,shade(-h,h,dark,open?"#50352b":"#c89964",open?"#77533a":"#9f7046"));
    if(closed)for(let j=1;j<8;j++)line(-w,-h*j/8,w,-h*j/8,"#684530",2);
    for(let j=0;j<=n;j++){
     const X=w*(2*j/n-1);
     timber(X,0,X,-h,9);
     if(j===n)continue;
     if(open){
      timber(X,-h+24,X+21,-h,6);timber(X+2*w/n,-h+24,X+2*w/n-21,-h,6)
     }else{
      const a=X+w/n;
      box(a-12,-h+21,24,13,dark);
      for(let k=-1;k<=1;k++)line(a+k*6,-h+21,a+k*6,-h+34,wood,3)
     }
    }
    timber(-w-10,-h,w+10,-h,9)
   }else facade(0,w,h,n,fine);
   tiles(-h-(fine?17:8),w+21,w-8,slope,"gable");
   box(-w-5,-6,w*2+10,8,sill);line(-w-4,-6,w+5,-6,chalk,2)
  })
 }
 function sack(x,y,k=1){
  local(x,y,k,()=>{
   curve("M-17 0Q-28-15-6-34L-10-43L9-42L6-34Q30-12 16 0Z","#ce9956");
   timber(-8,-35,8,-35,3,wood);curve("M-10-10Q-8-21-2-25",null,pale,3)
  })
 }
 function silver(x,y,k=1){
  local(x,y,k,()=>{
   curve("M-23-18Q0-9 23-18L15-1Q0 5-15-1Z","#a3a7ab");
   curve("M-22-18Q0-26 22-18Q1-8-22-18Z","#faf2d8");
   line(-10,-9,7,-7,pale,2)
  })
 }
 function cases(x,y,col){
  local(x,y,1,()=>{
   box(-26,-32,52,32,col);box(-28,-36,56,11,wood);
   for(const a of [-18,18])box(a-2,-34,5,32,dark);
   pin(0,-22,4)
  })
 }
 function smith(x,y,high){
  local(x,y,1,()=>{
   if(!lost){
    if(high){
     brick(-18,-151,36,83,"#855038");box(-22,-158,44,9,sill);
     for(let i=0;i<3;i++)dot(7*i,-164-i*14,10+i*2,"#453f3d75")
    }
    path([[-45,0],[-35,-59],[-22,-84],[22,-84],[35,-59],[45,0]],"#98563b");
    for(let i=1;i<5;i++)line(-42+i*3,-16*i,42-i*3,-16*i,"#5d382c",2);
    curve("M-22-2V-32Q0-59 22-32V-2Z",dark);
    curve("M-16-4Q-21-17-9-25L-5-15L2-32L9-16L15-24L16-4Z","#ec6315");
    dot(0,-10,9,"#ffd04e",6);box(-30,-87,60,7,dark)
   }else brick(-40,-22,80,22,sill)
  })
 }
 function horseHead(x,y,k){
  local(x,y,k,()=>{
   curve("M-26 0Q-30-35-10-56L1-61L-5-78L8-69L15-79L17-57L37-27Q33-15 19-20L1-31L0 0Z","#9b5334");
   curve("M-27-15L-34-21Q-24-74 14-61L6-53L0-57L-12-43Z",dark);
   dot(13,-50,4,dark);dot(14,-51,1.6,pale);dot(30,-25,3,ink);
   timber(-4,-56,14,-26,4);timber(14,-26,28,-40,4);pin(13,-29,3)
  })
 }
 function rail(x,y,w){
  for(let i=0;i<=4;i++)timber(x+w*i/4,y,x+w*i/4,y-42,7);
  for(const v of [9,29])timber(x-5,y-v,x+w+5,y-v,7,"#93502f")
 }
 function rack(x,y,guns){
  local(x,y,1,()=>{
   for(const a of [-36,36])timber(a,0,a,-62,7);
   timber(-43,-53,43,-53,8);
   for(let i=-2;i<=2;i++)local(i*15,-4,1,()=>{
    c.rotate(guns?.21:-.13);
    timber(0,0,0,-92,5,"#814429");
    if(guns){
     timber(2,-23,2,-101,6,azure);line(-2,-80,6,-80,gold,4);
     box(-6,-7,10,11,wood)
    }else{
     path([[-6,-93],[0,-119],[6,-93],[0,-87]],"#c3cbc8");
     for(let j=-1;j<=1;j++)line(j*2,-91,j*5,-74,wood,3)
    }
   });
   timber(-43,-19,43,-19,6)
  })
 }
 function pennant(x,y,k){
  local(x,y,k,()=>{
   timber(0,0,0,-160,5);pin(0,-164,5);
   curve("M-3-156Q-34-167-65-144L-48-128L-67-109Q-30-127-3-115Z",wood);
   curve("M-9-148L-45-144M-10-122L-42-126",null,gold,3);
   path([[-26,-145],[-16,-135],[-26,-126],[-36,-135]],pale)
  })
 }
 function wheel(x,y,r){
  local(x,y,r/30,()=>{
   dot(0,0,32,dark);dot(0,0,28,"#9c582d");dot(0,0,23,dark);
   for(let i=0;i<8;i++)local(0,0,1,()=>{
    c.rotate(i*Math.PI/4);timber(0,0,0,-24,3,"#b98246")
   });
   pin(0,0,6)
  })
 }
 function yard(){
  const dock=key==="logistics",grain=key==="grainvault",mint=key==="vault",forge=key==="workshop";
  const horse=key==="stable",market=key==="guild",range=key==="rangeCamp",school=key==="academy";
  const bank=key==="goldvault",camp=key==="barracks";
  const w=dock?186:school||grain?169:158;
  court(w);
  if(dock){
   path([[-w,0],[-w+12,-34],[w-12,-34],[w,0]],"#507273");
   for(let j=0;j<15;j++)line(-170+j*22,-7-j%3*9,-153+j*22,-7-j%3*9,"#abc2ac",2);
   hallAt(-49,-67,73,62,39,2,"shed")
  }
  if(grain){
   brick(-143,-71,286,36,sill);
   for(const sign of [-1,1])hallAt(sign*74,-71,57,77,53,2,"store")
  }
  if(bank){
   brick(-130,-58,260,46,sill);
   hallAt(0,-58,110,88,62,3,"office")
  }
  if(mint||forge)hallAt(mint?43:-46,-49,75,forge?103:67,forge?48:39,2,"shed");
  if(camp)hallAt(0,-65,96,79,58,3,"shed");
  if(range)hallAt(-39,-57,87,75,46,3,"shed");
  if(market){
   hallAt(-54,-64,72,60,45,2,"shed");
   hallAt(85,-38,44,65,29,1,"store")
  }
  if(horse)hallAt(0,-45,119,87,41,4,"shed");
  if(school){
   brick(-133,-64,266,39,sill);
   hallAt(0,-64,115,75,63,5,"school")
  }
  if(lost){
   if(mint||forge)smith(mint?-83:87,-12,forge);
   if(dock)timber(-83,-6,86,-10,10,hideColor);
   if(horse||market)timber(-106,-7,38,-13,7,wood);
   if(grain)sack(-71,-9,.9);
   if(forge)wheel(-68,-19,19);
   if(bank)silver(72,-12);
   for(let j=0;j<(fallen?11:6);j++){
    const X=Math.sin(5*j)*111;
    timber(X-16,-8,X+21,-10-(fallen?22:7)*Math.abs(Math.sin(j)),7,j%3?sill:wood)
   }
   return
  }
  if(build){scaffold(23,-8,88,85);return}
  if(grain){
   for(let j=0;j<8;j++)box(-28-j*2,-71+8*j,56+j*4,8,"#b98655");
   for(const x of [-108,-78,76,108])sack(x,-10,1.27);
   if(orn)for(const x of [-96,91])sack(x,-49,1)
  }
  if(bank){
   box(-32,-129,64,72,wood);
   for(let i=-2;i<=2;i++)for(let j=0;j<4;j++)pin(i*12,-68-j*16,2.5);
   timber(0,-128,0,-60,4,dark);
   for(let i=0;i<7;i++)box(-39-i*2,-57+i*8,78+i*4,8,"#bcb19d");
   for(const x of [-93,93]){cases(x,-8,wood);if(orn)silver(x,-44,.82)}
  }
  if(mint||forge){
   smith(mint?-84:87,-15,forge);
   if(mint){
    for(let i=0;i<4;i++)box(-13,-17-i*11,104,12,"#8d5837");
    silver(11,-50,1);silver(65,-50,1);
    if(orn){silver(35,-69,1);cases(119,-7,wood)}
   }else{
    timber(-94,-30,12,-30,17,wood);
    timber(-114,-56,14,-67,29,azure);
    for(let i=0;i<5;i++)timber(-104+i*24,-71-i*2,-102+i*24,-42-i*2,5,gold);
    wheel(-87,-34,32);wheel(-9,-33,28);
    if(orn)for(let i=0;i<3;i++)dot(28+i*15,-13,8,dark)
   }
  }
  if(dock){
   for(let i=0;i<3;i++)sack(-115+i*34,-47,1.2);
   for(const x of [-146,146])timber(x,-3,x,-65,9,hideColor);
   timber(59,-15,59,-176,6,hideColor);
   curve("M61-170Q113-130 109-61H61Z","#e1bf85");
   for(let j=0;j<4;j++)line(62,-72-j*22,105-j*j*3,-72-j*22,hideColor,2);
   curve("M-64-48Q20-25 142-52L116-13Q23-4-43-11Z","#88432d");
   curve("M-53-39Q44-23 135-46",null,gold,4);
   if(orn){cases(6,-38,hideColor);sack(37,-38,.9)}
  }
  if(horse||market){
   if(horse){
    for(let j=-1;j<=1;j++)horseHead(j*73,-37,.95);
    rail(-127,-13,254);
    if(orn)for(let j=0;j<3;j++)sack(-61+j*20,-4,.68)
   }else{
    horseHead(-86,-21,1.14);rail(-132,-7,99);
    cases(27,-8,hideColor);cases(86,-8,wood);
    if(orn){
     for(let j=0;j<4;j++)timber(7,-49-j*8,52,-49-j*8,7,[wood,azure,chalk,wood][j]);
     dot(95,-95,24,dark);dot(95,-95,21,gold);box(88,-102,14,14,dark)
    }
   }
  }
  if(camp||range){
   rack(camp?70:-72,-11,range);
   if(camp){
    for(const x of [-98,-55]){
     timber(x,-7,x,-87,12,hideColor);timber(x-21,-59,x+21,-59,8,hideColor);
     dot(x,-88,12,"#b87a3c");box(x-12,-71,24,42,wood);pin(x,-51,6)
    }
    if(orn)pennant(-116,-38,1)
   }else{
    cases(1,-6,wood);
    for(let j=0;j<2;j++){
     const X=71+j*49;
     timber(X,-8,X,-96,7);
     for(const r of [25,18,10,4])dot(X,-81,r,r===25?dark:r===18?chalk:r===10?wood:gold)
    }
    if(orn)pennant(127,-56,.92)
   }
  }
  if(school){
   both(()=>rails(49,127,-32));
   for(let i=0;i<5;i++)box(-30-i*3,-63+10*i,60+i*6,10,sill);
   box(-63,-61,126,51,wood);box(-56,-56,112,36,"#d9b97d");
   if(orn)for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)dot(19*i,-48+j*10,3,i*j%2?wood:dark);
   for(const x of [-60,59])timber(x,-7,x,-64,6,hideColor)
  }
  if(damage){
   const x=forge||range?-52:grain?-80:mint?66:-47;
   fracture(x,dock?-133:school||grain||camp?-154:bank?-147:market?-125:-119,.98);
   local(x,-8,.48,()=>rubble(0,45,.6));
   if(repair)scaffold(x-40,-12,86,155)
  }
  if(fire){flame(mint?75:-61,-112,.98);flame(range?-15:51,dock?-37:-47,.78)}
 }
 function battlement(x,y,n,pitch,w){
  for(let i=0;i<n;i++)local(x+i*pitch,y,1,()=>{
   brick(-w/2,-30,w,30,tint(wall,-69));box(-w/2-1,-34,w+2,6,"#766e68");
   if(orn)box(-4,-24,8,14,dark)
  })
 }
 function rampart(){
  // 两端均截在实垛中央，整行砖以 24 为周期，在同一像素列相接。
  const H=ruin?32:fallen?68:build?102:176;
  c.save();c.beginPath();c.rect(-192,-260,384,260);c.clip();
  brick(-204,-H,408,H+1,tint(wall,-86));
  brick(-204,-27,408,28,"#7e746b");
  if(!lost&&!build){
   box(-204,-H,408,22,tint(wall,-71));
   box(-204,-H+19,408,7,"#665b54");
   battlement(-192,-H,9,48,32);
   if(orn)for(let j=-3;j<=3;j++)box(j*48-6,-H+45,12,9,dark)
  }
  if(lost){
   if(fallen)for(const x of [-169,86])brick(x,-108,71,40,tint(wall,-70));
   for(let j=0;j<17;j++){
    const X=-165+j*20,Y=-H-3*Math.abs(Math.sin(j));
    path([[X-10,Y+5],[X-7,Y-9],[X+11,Y-4],[X+13,Y+5]],sill)
   }
  }
  if(build||repair)scaffold(-91,-4,163,H+16);
  if(damage&&!lost)fracture(69,-H+18,1.51);
  c.restore();
  if(fire){flame(63,-H+23,1.12);flame(-67,-H+48,.91)}
 }
 function defense(){
  const gate=key==="gate",gun=key==="ballista",w=gate?165:gun?144:125;
  const H=lost?fallen?67:29:gun?87:gate?111:119;
  brick(-w,-H,2*w,H,tint(wall,-78));
  brick(-w-6,-25,2*w+12,25,"#847873");
  box(-w-5,-H-5,2*w+10,10,sill);
  if(lost){
   if(fallen)brick(-w,-H-32,w*.8,32,"#807b72");
   if(gate)box(-33,-H+10,66,H-10,dark);
   if(gun)timber(-55,-H-10,41,-H-24,22,dark);
   rubble(-H,w-10,.91);rubble(-6,w-14,.5);return
  }
  if(build){frame(-H,w*.66,55);return}
  if(gate){
   curve("M-58 0V-40A58 58 0 0 1 58-40V0Z","#bfb5a0");
   for(let i=0;i<=12;i++){
    const a=i*Math.PI/12;
    line(45*Math.cos(a),-40-45*Math.sin(a),58*Math.cos(a),-40-58*Math.sin(a),dark,2)
   }
   curve("M-46 0V-40A46 46 0 0 1 46-40V0Z",dark);
   both(()=>{
    path([[2,0],[2,-76],[25,-69],[39,-43],[39,0]],wood);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)pin(8+11*i,-10-13*j,2.2);
    pin(12,-37,5)
   });
   battlement(-150,-H,2,28,21);battlement(122,-H,2,28,21);
   const h=62*body;
   facade(-H-7,99,h,5,true);
   box(-83,-H-h-59,166,49,wood);
   for(let i=-3;i<=3;i++)box(i*23-7,-H-h-55,14,27,dark);
   tiles(-H-h-21,148,85,26,"apron");tiles(-H-h-70,125,78,44,"gable")
  }else if(gun){
   brick(-w,-H-15,2*w,24,sill);
   for(const sign of [-1,1])battlement(sign*118,-H-10,1,52,45);
   local(-4,-H-17,.71,()=>cannon(false));
   for(let j=0;j<3;j++)dot(-114+j*21,-H-20,10,dark)
  }else{
   const h=95*body;
   brick(-96,-H-h,192,h,tint(wall,-65));
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
    const x=i*35,y=-H-h+12+26*j;
    box(x-9,y,18,16,dark);line(x-10,y+17,x+9,y+17,chalk,2)
   }
   timber(-103,-H-h,103,-H-h,8,wood);
   tiles(-H-h-5,129,84,52,"gable");
   battlement(-108,-H,7,36,26);
   if(orn)for(let i=-2;i<=2;i++)box(i*42-6,-H+28,12,20,dark)
  }
  if(damage){fracture(-76,gun?-78:-H-5,1.04);local(-61,-4,.54,()=>rubble(0,55,.6))}
  if(repair)scaffold(-120,-7,98,H+58);
  if(fire){flame(-65,-H+4,1.08);flame(51,gun?-109:-H-75,.91)}
 }
 function obstacle(){
  if(key==="barricade"){
   for(let i=-2;i<=2;i++)local(i*68,0,1,()=>{
    if(lost){
     timber(-30,-7,27,-13,12,wood);
     if(fallen||i%2)timber(-28,-6,12,fallen?-48:-21,10,hideColor);
     return
    }
    for(const sign of [-1,1])local(0,0,sign,()=>{
     const k=build&&i%2?64:damage&&i===1?49:101;
     timber(-29,-4,k*.42,-k,14,wood);
     path([[k*.42-9,-k+4],[k*.42+8,-k+8],[k*.42+14,-k-20]],orn?azure:"#d9b16b")
    })
   });
   if(!lost)for(const y of [-33,-60]){
    // 尖头留在横木两端以内，紧裁后相邻两格横木等高相接。
    box(-198,y-6,396,12,ink,null);box(-198,y-5,396,10,hideColor,null);
    line(-198,y-2,198,y-2,tint(hideColor,46),2);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)line(i*68+j*5-3,y-8,i*68+j*5+2,y+8,gold,3)
   }
  }else{
   path([[-165,-12],[-119,-90],[119,-90],[165,-12],[104,0],[-124,0]],"#8e693d");
   path([[-142,-16],[-109,-79],[108,-79],[139,-16]],lost?"#66533f":dark);
   if(!lost)for(let i=-4;i<=4;i++){
    const y=damage&&i===1?-27:-53-(i%2===0?15:0);
    timber(i*28,-17,i*26,y,9,wood);path([[i*26-6,y],[i*26+6,y],[i*26+2,y-16]],"#dfba74")
   }
   if(!build)for(let i=0;i<23;i++){
    const x=-142+13*i,y=-10-5*Math.sin(i);
    timber(x,y,x+17,y-(lost?6:damage?15:24),7,orn?"#ac9e49":"#b19352")
   }
   if(fallen)timber(-86,-18,96,-54,12,wood)
  }
  if(build||repair)scaffold(-74,-6,111,87);
  if(fire){flame(61,-27,.96);flame(-35,-32,.71)}
 }
 const hideColor="#87482e";
 if(imperial)palace();
 else if(tower)post();
 else if(key==="house")house();
 else if(key==="wall")rampart();
 else if(["gate","tower","ballista"].includes(key))defense();
 else if(["trap","barricade"].includes(key))obstacle();
 else yard()
}
// 低卧木厢包住炮腹，箍带跨过厢板。两轮以错位侧视画出，炮台另用座架。
function cannon(mobile){
 const metal="#303844",edge="#78808a",coal="#211d25",beam="#82482b",shine="#efc273";
 function bar(x,y,X,Y,w,col){
  line(x,y,X,Y,ink,w+3);line(x,y,X,Y,col,w);line(x,y-2,X,Y-2,"#ffffff4d",2)
 }
 function hub(x,y){
  local(x,y,1,()=>{
   dot(0,0,50,ink);dot(0,0,47,metal);dot(0,0,42,beam);dot(0,0,36,coal);
   for(let j=0;j<12;j++)local(0,0,1,()=>{
    c.rotate(j*Math.PI/6);
    bar(0,0,0,-38,5,"#bf7643");dot(0,-44,2,gold)
   });
   dot(0,0,15,ink);dot(0,0,12,gold);dot(0,0,8,metal);dot(-2,-3,3,edge)
  })
 }
 if(mobile){
  hub(48,-75);bar(-24,-54,47,-75,21,beam);
  bar(-137,-20,-47,-87,12,beam);bar(-122,-10,-44,-70,9,beam)
 }else{
  box(-122,-22,217,22,beam);box(-99,-46,179,22,beam);
  bar(-85,-17,-47,-87,14,beam);bar(51,-19,25,-81,14,beam);
  bar(-80,-44,65,-65,14,o.wood)
 }
 local(-4,mobile?-121:-86,1,()=>{
  c.rotate(mobile?-.39:-.32);
  path([[-105,-20],[-90,-34],[-47,-36],[79,-25],[134,-28],[134,26],[69,23],[-64,36],[-99,29]],metal);
  path([[-95,-22],[-60,-30],[121,-21],[121,-11],[-89,-12]],edge,null);
  path([[-104,4],[124,9],[124,22],[-81,31]],coal,null);
  bar(-112,-9,-103,16,10,metal);
  for(const [x,r] of [[-90,35],[-68,38],[-40,37],[-5,34],[36,31],[76,28],[113,30]]){
   box(x-5,-r,10,2*r,metal);
   line(x-3,-r+1,x-3,r-1,edge,3);line(x-5,-r+2,x+4,-r+2,"#b4b6a7",3)
  }
  local(135,0,.54,()=>{
   dot(0,0,29,ink,55);dot(0,0,26,edge,53);dot(2,0,20,coal,42);dot(6,-2,15,"#0d0e14",36)
  });
  box(-112,13,192,30,o.wood);box(-116,37,200,10,beam);
  for(const x of [-91,-54,-16,24,64]){
   box(x-5,-1,10,48,metal);dot(x,28,3,shine);line(x-3,1,x-3,40,edge,2)
  }
  for(let j=0;j<2;j++)bar(-84,19+j*9,65,19+j*9,2,"#561f19");
  if(mobile||o.orn){
   dot(-53,-7,11,ink);dot(-53,-7,9,gold);dot(-53,-7,6,metal);
   path([[-64,-8],[-73,-18],[-72,1],[-57,8]],gold)
  }
 });
 if(mobile){
  bar(-85,-52,70,-86,18,beam);
  for(const x of [-85,73]){
   bar(x,-74,x-21,-14,6,metal);bar(x-35,-10,x-10,-15,7,metal);
   path([[x-38,-9],[x-45,-24],[x-26,-13]],metal)
  }
  hub(-22,-51)
 }
}
function siege(){cannon(true)}
})();
