// 明 · 北京宫城与蓟镇。试画时以 o.plan = "B" 或 realm.plan = "B" 切换华盖殿。
(()=>{
const labels={hq:"奉天殿",house:"京畿瓦舍",beacon:"蓟镇空心敌台"};
const options={hq:"roof wood wall rise body base window orn",house:"roof wood wall rise body window orn",beacon:"roof wood wall rise body orn"};
// 第一轮只登记有作品的三项。完整国家的 ownStages 登记检查要求十九项齐备。
const realm={name:"明",colors:["#666568","#ded1b4","#a62f23"],labels,options,draw,plan:"A"};
registerRealm("ming",realm);
realm.ownStages=true;
function draw(key,t){
 const {stage,wood,wall,orn}=o,imperial=key==="hq",tower=key==="beacon",square=(o.plan||realm.plan)==="B";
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
 // 瓦陇向正脊收束。r 为正脊半长，零为四角攒尖。阔檐下另画椽头和阴影。
 function tiles(y,w,r,h,kind){
  const hip=kind==="hip",top=kind==="point",apron=kind==="apron",court=hip||top||apron;
  local(0,y,1,()=>{
   h*=rise;
   const bend=court?14:5,edge=x=>-bend*(Math.abs(x)/w)**5;
   const amber=tint(roof,53),deep=tint(roof,-60),glint=court?"#ffe094":"#b3afa4";
   const eave=(v)=>Array.from({length:41},(_,i)=>{const x=w*(i-20)/20;return [x,edge(x)+v]});
   path([...eave(0),[w-17,6],[w-29,13],[-w+29,13],[-w+17,6]],dark);
   path([...eave(0),...eave(5).reverse()],deep);
   const ridge=top?1:r;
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
   if(top){
    local(0,-h,1,()=>{
     box(-15,-5,30,9,deep);box(-12,-10,24,6,amber);
     curve("M-8-10Q-17-23-5-29L0-38L5-29Q17-22 8-10Z",shade(-32,21,"#fff2ae",roof,deep));
     dot(-3,-22,3,pale,5);pin(0,-37,3)
    })
   }else if(!apron){
    box(-r,-h-7,2*r,9,deep);line(-r,-h-6,r,-h-6,glint,3);
    if(hip)both(()=>local(r,-h,1,()=>{
     curve("M-17 1L-16-8L-8-11Q8-14 4-29Q21-19 12-4L20 0L16 6H0L-3 1Z",shade(-25,29,amber,roof,deep));
     curve("M-11-5Q12-6 9-20M0-5L12 1",null,glint,2);pin(-5,-8)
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
   const w=(square?178:202)-i*15,y=-i*H/3,h=H/3;
   path([[-w,y],[-w+4,y-h],[w-4,y-h],[w,y]],shade(y-h,h,sill,wall,"#a39b90"));
   box(-w,y-5,w*2,5,"#b7ad9f");
   path([[-w,y-h],[w,y-h],[w-14,y-h-13],[-w+14,y-h-13]],chalk);
   line(-w,y-h,w,y-h,pale,3);
   for(let x=-w+10;x<w;x+=18)line(x,y-h+3,x,y-6,"#887a72",1.5);
   both(()=>{if(!lost||i===0)rails(54+i*2,w-3,y-h);else rails(w-35,w-3,y-h)})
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
   if(!lost&&!build&&orn)local(square?121:174,-H-9,.74,()=>{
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
  const H=75*o.base/100,y=-H-13,h=(square?85:61)*body,w=square?109:158;
  podium(H);
  if(lost){
   if(fallen)for(let x=-w+12;x<w;x+=42)timber(x,y,x-16,y-38+25*Math.sin(x),10);
   rubble(y+2,w,1);return
  }
  if(build){frame(y,w,h+42);if(square)both(()=>timber(w*.5,y-h-71,0,y-h-115,6));return}
  facade(y,w,h,square?5:11,true);
  const e=y-h-17;
  if(square)tiles(e,157,0,90,"point");
  else{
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
   curve("M-11-4V-35Q-9-47 2-46L-5-33V-4Z","#5f5450",null);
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
 if(imperial)palace();else if(tower)post();else house()
}
})();
