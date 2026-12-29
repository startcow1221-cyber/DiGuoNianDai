// 长安 · 试画。王宫暂取含元殿布局，改 palace 为 B 可看麟德殿布局。
(()=>{
const fields="roof wall wood rise body window orn";
const realm={name:"唐",colors:["#48596a","#f4d5a2","#b53d24"],draw,palace:"A",
 labels:{hq:"大明宫",house:"长安坊宅",guild:"西市绢行"},
 options:{hq:fields+" base",house:fields+" door",guild:"roof wood rise body orn"}};
// 登记器在 ownStages 为真时要求十九座齐全。试画仅登记三项，再启用本国七态。
registerRealm("tang",realm);
realm.ownStages=true;

function draw(key,time){
 const {wood,roof,wall,stage,orn}=o,build=stage==="施工",repair=stage==="维修",fire=stage==="燃烧";
 const down=stage==="坍塌",lost=stage==="废墟",wreck=down||lost;
 const damage=Math.max(o.damage,repair?43:fire?58:stage==="受损"?80:0);
 const hq=key==="hq",house=key==="house",triple=(o.palace||realm.palace)==="B";
 const dark="#35232a",shadow="#281e26",sun="#ffe5ad",light="#fff0c6",jade="#308877",stone="#c9ab87";
 const level=o.base/100,H=o.body/100,R=o.rise/100;
 function wash(y,h,a,b){
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function beam(x,y,X,Y,w,col=wood){
  line(x,y,X,Y,dark,w+2.7);line(x,y,X,Y,col,w);line(x-1,y-1,X-1,Y-1,tint(col,39),w*.23)
 }
 function curve(d,fill,stroke=dark,w=1.8){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function terrace(y,w,h,d){
  const top=y-h;
  path([[-w,y],[-w+6,top],[w-6,top],[w,y]],wash(top,h,"#83543f",stone));
  for(let j=6;j<h-3;j+=8){
   line(-w+6,top+j,w-6,top+j,"#5a392960");
   for(let i=-w+13+j%16;i<w-13;i+=26)line(i,top+j,i,top+j-6,"#69432e75")
  }
  box(-w,y-4,2*w,6,"#9e795d");box(-w+1,top,2*w-2,6,stone);
  path([[-w+1,top],[-w+1+d*.54,top-d],[w-1-d*.54,top-d],[w-1,top]],"#eacda3");
  for(let i=1;i<d/10;i++)line(-w+2+5.4*i,top-i*10,w-2-5.4*i,top-i*10,"#bb906c",1);
  for(let j=-w+8;j<w-6;j+=20)line(j,top,j*(w-d*.54-2)/w,top-d,"#bb906c");
  line(-w+2,top,w-2,top,light,2.7)
 }
 function stair(x,y,w,h){
  const n=Math.ceil(h/6);
  for(let j=0;j<n;j++){
   const b=y-h+j*h/n,r=w+10*j/n;
   box(x-r,b,r*2,h/n+1,"#a87b5a");line(x-r,b,x+r,b,light,2.6)
  }
  local(x,y,1,()=>both(()=>beam(w,-h,w+12,0,6,stone)))
 }
 function rail(x,y,w,n){
  box(x,y-12,w,9,"#784035");
  for(let j=0;j<=n;j++){
   const a=x+j*w/n;
   if(j<n){line(a,y-10,a+w/n,y-3,gold,1.8);line(a,y-3,a+w/n,y-10,gold,1.8)}
   beam(a,y-1,a,y-17,4);dot(a,y-18,2.6,sun)
  }
  beam(x-2,y-13,x+w+2,y-13,3)
 }
 // 鸱尾顶部向内回卷，不画龙吻、走兽。下方接正脊脊筒。
 function tail(){
  curve("M-11 2Q-1-4-4-15Q-6-23-17-25Q3-30 9-15Q13-4 7 3Z",tint(roof,-14),dark,2.3);
  curve("M-7-23Q8-20 6-5M0-14L5-12M0-9L6-7",null,tint(roof,58),2.2);
  line(-8,-1,8,-1,gold,2)
 }
 function tiles(y,w,h,grand){
  const r=w*(w>100?.63:.54),z=h*R,k=Math.min(1,w/140),lift=10*k;
  local(0,y,1,()=>{
   const lip=x=>-lift*Math.pow(Math.abs(x/w),5);
   const edge=[];
   for(let i=0;i<=40;i++){const x=w*(i/20-1);edge.push([x,lip(x)])}
   path([...edge,[w-12,8-lift*.7],[w-30,11],[-w+30,11],[-w+12,8-lift*.7]],shadow);
   // 两侧斜脊稍弯，檐线只在梢间起翘。
   const outline=[[-r,-z],[r,-z],[r+(w-r)*.44,-z*.48],[w,-lift],...edge.reverse(),[-r-(w-r)*.44,-z*.48]];
   path(outline,wash(-z,z,tint(roof,-26),tint(roof,18)),dark,2);
   const n=Math.ceil(w/7);
   for(let i=1-n;i<n;i++){
    const x=w*i/n,t=r*i/n;
    line(t,-z,x,lip(x),tint(roof,-29),3);
    line(t-1,-z+1,x-1,lip(x)-1,tint(roof,42),1.8)
   }
   for(let i=1;i<5;i++){
    const a=i/5,x=r+(w-r)*a*.86;
    line(-x,-z*(1-a),x,-z*(1-a),"#13253244",.85)
   }
   both(()=>{
    const e=[[r,-z],[r+(w-r)*.44,-z*.48],[w,-lift]];
    path(e,null,dark,7);path(e,null,tint(roof,24),4);path(e,null,"#c2c5b4",1.2)
   });
   path(edge,null,dark,8*k+3);path(edge,null,grand&&orn?jade:tint(roof,-10),5*k+2);
   for(let i=-n;i<=n;i++){
    const x=i*w/n;
    dot(x,lip(x)+2,2.6*k+1,dark);dot(x,lip(x)+1.6,1.8*k+.5,grand&&orn?"#76b7a1":"#a0b2b2")
   }
   beam(-r-4,-z,r+4,-z,6,tint(roof,12));
   if(grand&&orn)both(()=>local(r,-z,Math.max(.52,k),tail))
  })
 }
 function bracket(x,y,v){
  local(x,y,v,()=>{
   box(-6,-6,12,8,wood);
   path([[-13,-11],[-7,-11],[-5,-8],[5,-8],[7,-11],[13,-11],[10,-4],[-10,-4]],wood);
   box(-17,-16,34,5,wood);box(-5,-18,10,12,"#7a3123");
   box(-3,-12,6,5,orn?gold:wood);
   line(-9,-6,-5,-6,sun,2);line(5,-6,9,-6,sun,2);
   line(-15,-14,14,-14,sun,1.5)
  })
 }
 function scaffold(x,y,w,h){
  local(x,y,1,()=>{
   for(let j=0;j<=2;j++)beam(w*(j-1),0,w*(j-1),-h,5,"#bc8043");
   for(let j=0;j<4;j++)beam(-w-5,-j*h/4,w+5,-j*h/4,4,stone);
   beam(-w,0,w,-h*.77,4,stone);beam(-w,-h*.77,w,0,4,stone)
  })
 }
 function debris(x,y,v){
  local(x,y,v,()=>{
   for(let j=-5;j<=5;j++)local(j*7,Math.sin(j*5)*6,1,()=>{
    c.rotate(j*4);box(-10,-4,20,8,j%3?roof:wood);line(-9,-2,8,-2,j%3?edgeTone:sun,1.2)
   })
  })
 }
 const edgeTone=tint(roof,43);
 function hall(x,y,w,h,r,bays,kind="palace"){
  const grand=kind==="palace",open=kind==="stall"||kind==="loft";
  const a=w*(grand?.775:.73),step=2*a/bays,height=h*H,top=-height,unit=Math.min(1.3,step/28,height/60);
  local(x,y,1,()=>{
   if(wreck){
    for(let j=0;j<=bays;j+=2){
     const p=j*step-a;
     beam(p,0,p+(j%3-1)*5,-(lost?5:15+(j%3)*14),6)
    }
    if(down)local(-w*.16,-height*.26,.74,()=>{c.rotate(-.18);tiles(0,w,r*.7,false)});
    for(let j=-1;j<=1;j++)debris(j*w*.48,-2,w/154);
    return
   }
   if(!build){
    box(-a,top,2*a,height,open?dark:wall);
    box(-a,top,2*a,Math.min(29,height*.32),shadow);
    for(let j=0;j<bays;j++){
     const x=-a+step*(j+.5),door=j===(bays-1)/2||grand&&bays>5&&Math.abs(j-(bays-1)/2)<=1;
     if(open){
      box(x-step*.38,top+6,step*.76,height-7,wash(top,height,shadow,"#7d3925"));
      continue
     }
     const width=step*(door?(house?.63*o.door/100:.84):.69),ht=height*(door?.67:.44);
     local(x,-ht-(door?0:height*.17),1,()=>{
      box(-width/2,0,width,ht,door?"#79251d":dark);
      if(door){
       line(0,1,0,ht,dark,2);
       for(const dir of [-1,1]){
        line(dir*width*.36,1,dir*width*.36,ht,wood,2);
        dot(dir*width*.13,ht*.59,Math.max(1,width*.056),sun)
       }
       line(-width/2,ht-3,width/2,ht-3,wood,3)
      }else{
       const count=o.window+(w<100?0:1);
       for(let i=1;i<=count;i++)line(width*(i/(count+1)-.5),2,width*(i/(count+1)-.5),ht-1,sun,Math.min(3,width/(count+1)*.53));
       box(-width*.56,ht-1,width*1.12,3,wood)
      }
     })
    }
    box(-a,top,2*a,height*.52,wash(top,height*.52,"#160e1cdd","#1e132000"),null)
   }
   for(let j=0;j<=bays;j++){
    const p=-a+j*step;
    beam(p,-2,p,top,Math.max(5,10*unit));box(p-6*unit,-4,12*unit,5,stone);
    bracket(p,top+11+16*unit,unit)
   }
   beam(-a-5,top+11,a+5,top+11,5);
   if(build){
    beam(-w,top,w,top,5);beam(-w*.62,top-r,w*.62,top-r,4);
    for(let i=-3;i<=3;i++)beam(w*i/3,top,w*i/5,top-r,4);
    if(w>90)scaffold(-a*.55,2,w*.32,height+9);
    return
   }
   tiles(top,w,r,grand);
   if(damage>0&&w>65){
    local(-w*.4,top-r*R*.21,Math.max(.12,damage/77)*Math.min(1,w/112),()=>{
     path([[-30,-9],[-13,-6],[-5,-17],[6,-8],[22,-11],[15,6],[29,11],[10,15],[4,32],[-5,16],[-19,22],[-14,3]],shadow);
     beam(-17,-8,-8,11,4,"#835039");beam(7,3,19,-9,3,stone)
    });
    debris(-w*.38,0,.59);
    if(repair)scaffold(-w*.4,4,w*.25,height+r*.56)
   }
  })
 }
 function palace(){
  if(triple){
   // 麟德殿：同一长台上，顺着中轴连续排布三座九间殿。
   const y=-32*level;
   // 前后错开投影，露出西面侧壁与通长廊，避免将三殿误读为一楼三重檐。
   path([[-205,y-151],[-125,y],[-125,0],[-205,-151]],"#b18c69");
   path([[-205,y-151],[80,y-151],[209,y],[-125,y]],"#debc8e");
   for(let i=1;i<4;i++)line(-205,y-151-i*y/4,-125,y-i*y/4,"#825940",1.5);
   beam(-205,y-151,-125,y,4,stone);
   if(!wreck)for(let j=0;j<3;j++)local(-158+34*j,y-138+50*j,1,()=>{
    c.transform(1,1.47,0,1,0,0);
    if(!build)box(0,-59,34,59,"#b38364");
    for(let k=0;k<3;k++)beam(16*k,0,16*k,-59,6);
    beam(-5,-59,36,-59,9,roof)
   });
   hall(-52,y-126,137,66,44,9);
   hall(-7,y-71,151,70,45,9);
   hall(41,y-16,170,79,50,9);
   local(42,0,1,()=>{
    terrace(0,167,-y,10);
    both(()=>rail(61,y,99,5));
    stair(0,5,43,7-y);
    path([[-12,y],[12,y],[20,5],[-20,5]],stone);
    line(0,y+3,0,1,light,3)
   });
   if(!wreck)local(-191,y-141,1,()=>{
    const dx=70,dy=127;
    if(!build)path([[0,0],[dx,dy],[dx,dy-40],[0,-40]],dark);
    for(let i=0;i<=5;i++)beam(i*14,i*dy/5,i*14,i*dy/5-39,6);
    beam(0,-37,dx,dy-37,5);
    if(!build){
     path([[-9,-40],[5,-56],[dx+9,dy-56],[dx+15,dy-40],[dx-9,dy-40]],roof);
     for(let i=0;i<=18;i++)line(5+i*dx/18,-56+i*dy/18,-8+i*dx/18,-40+i*dy/18,edgeTone,1.9);
     beam(-9,-40,dx-9,dy-40,4,roof);beam(5,-56,dx+9,dy-56,5,roof);
     line(-1,-7,dx,dy-7,gold,3)
    }
   })
  }else{
   // 含元殿：将复道折向观者，主殿前留出两阁之间的空庭。
   const y=-82*level;
   terrace(-41,156,-y-41,54);hall(0,y-19,151,90,55,11);
   path([[-101,-39],[101,-39],[102,-23],[-102,-23]],"#e6c496");
   line(-102,-23,102,-23,stone,4);
   both(()=>{
    rail(0,y,76,4);
    local(81,y,1,()=>{
     path([[22,0],[51,-y-4],[22,-y-41]],"#936848");
     path([[0,0],[22,0],[51,-y-4],[19,-y-4]],stone);
     for(let j=1;j<6;j++)line(19*j/6,-y*j/6,22+29*j/6,-y*j/6,"#946448",1.6);
     beam(0,0,19,-y-4,4,light);beam(22,0,51,-y-4,4,light)
    });
    local(98,y-6,1,()=>{
     c.transform(1,.52,0,1,0,0);
     hall(34,0,51,50,22,3,"loft");
     rail(-4,1,75,4)
    });
    local(175,0,1,()=>{
     terrace(-4,48,32*level,27);
     hall(0,-10-32*level,54,58,25,3,"loft");
     hall(0,-63-32*level,51,58,30,3);
     if(!wreck)rail(-40,-59-32*level,80,4)
    })
   });
   // 发掘只见左右龙尾道，南壁中段连续包砖。
  }
 }
 function jar(x,y,v){
  local(x,y,v,()=>{
   curve("M-8-28H8Q6-23 12-19Q22-14 10 0H-9Q-20-13-11-20Q-6-23-8-28Z","#b66032");
   dot(0,-28,9,dark,3);dot(0,-28,5,"#76381f",1.5);
   curve("M-9-18Q-13-14-9-8",null,sun,2.6)
  })
 }
 function home(){
  terrace(0,146,10,62);
  hall(-11,-55,142,91,49,3,"home");
  if(!wreck)stair(-11,-35,20,20);
  for(const [x,w] of [[-147,111],[36,111]])local(x,-11,1,()=>{
   const h=lost?8:down?19:43;
   box(0,-h,w,h,wall);box(0,-8,w,8,"#9d7860");
   beam(-2,-h,w+2,-h,7,roof);for(let j=0;j<w;j+=7)dot(j,-h+2,2,tint(roof,48))
  });
  if(!wreck){
   hall(0,-5,54,53,22,1,"gate");
   if(!build){
    jar(90,-3,1.1);jar(116,-2,.77);
    for(let i=0;i<3;i++)beam(-117+i*9,-6,-109+i*9,-40,6,"#b47a41")
   }
  }else{jar(93,-4,.79);debris(-48,-6,1);debris(24,-6,.79)}
 }
 function camel(){
  const hide="#cc7937",shade="#94502d";
  for(const [x,a] of [[-25,10],[28,-9],[-40,-6],[17,6]]){
   path([[x-8,-61],[x+7,-61],[x+a,-30],[x+a+3,-7],[x+a+11,-1],[x+a+9,1],[x+a-4,0],[x+a-6,-31]],x===-25||x===28?shade:hide)
  }
  curve("M-43-46Q-61-70-37-87Q-36-120-24-118Q-11-111-7-88Q3-112 12-115Q23-120 28-90Q43-74 49-92Q51-130 66-137L71-149L77-140Q89-140 101-124L96-117L75-121Q69-110 73-90Q76-49 41-51Q22-38-43-46Z",hide,dark,2.5);
  curve("M-45-78Q-56-66-57-39M55-96Q55-126 66-130M88-125L99-122",null,shade,4);
  curve("M80-121Q76-90 62-76L60-86L53-80L54-99L65-111L68-124Z",shade);
  curve("M-45-48Q-41-61-43-72M26-53Q45-55 53-67M-36-97Q-26-124-21-108",null,"#f1ad56",3);
  dot(79,-132,3,dark);dot(80,-133,1,light);
  curve("M92-132L85-120Q60-63 24-69",null,dark,3);
  box(-37,-88,61,41,wood);box(-32,-86,51,32,gold);
  box(-29,-82,45,25,"#315967");beam(-33,-86,22,-86,7,light);
  for(const x of [-24,9])beam(x,-92,x,-48,4,"#803522");
  dot(-8,-68,8,gold);dot(-8,-68,4,wood);line(-26,-53,9,-53,light,2)
 }
 function market(){
  terrace(0,174,11,73);
  hall(0,-58,182,104,55,5,"stall");
  if(wreck){jar(-118,-8,.9);debris(-58,-12,1);debris(89,-21,1);return}
  if(build){scaffold(87,-23,46,95);return}
  for(let j=-2;j<=2;j++)local(53*j,-60,1,()=>{
   const color=[jade,"#ad3a24","#d9872b","#596798","#b3322c"][j+2];
   box(-19,-76,38,55,color);line(-13,-71,-13,-28,sun,2);line(13,-71,13,-28,sun,2);
   path([[-9,-48],[0,-59],[9,-48],[0,-37]],sun);
   dot(0,-48,4,color);beam(-19,-76,19,-76,5,stone)
  });
  box(-137,-81,275,31,wood);beam(-143,-83,144,-83,8,stone);
  for(let j=0;j<5;j++)local(-129+j*22,-53,1,()=>{
   box(-9,-35,19,33,[stone,jade,wood,gold,light][j]);dot(0,-35,10,dark,5);dot(0,-35,6,sun,3)
  });
  jar(-132,-10,1.27);jar(-99,-8,.86);
  if(!fire)local(41,-4,.96,camel)
 }
 function blaze(x,y,v){
  local(x,y,v,()=>{
   for(let j=-2;j<=2;j++)local(j*9,Math.sin(j*5)*6,1,()=>{
    const z=time*7+j*3;
    c.rotate(.18*Math.sin(z));c.scale(1,.9+.24*Math.sin(z+j));
    dot(8,-66,14,"#35232a66",20);dot(-3,-87,12,"#342a3544",14);
    curve("M-8 1Q-23-11-12-37L-7-28Q3-43-2-62Q17-47 9-27L16-35Q24-13 10 0Z","#ef4921",null);
    curve("M-6 2Q-13-8-2-21L0-13L6-34Q15-11 6 2Z","#ffda45",null)
   })
  })
 }
 if(hq)palace();else if(house)home();else market();
 if(fire){
  const spots=hq?(triple?[[-76,-154,.98],[59,-86,1.1],[2,-56,.8]]:[[-63,-143,1],[163,-96,1.06],[-162,-63,.76]]):
   house?[[-68,-110,.93],[36,-50,.81],[98,-17,.67]]:[[-91,-122,1],[28,-71,1.18],[109,-59,.89]];
  for(const p of spots)blaze(...p)
 }
}
})();
