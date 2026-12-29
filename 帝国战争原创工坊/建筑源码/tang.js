// 长安 · 含元殿双阁、深灰瓦、厚脊鱼尾与朱柱。
(()=>{
const room="roof wall wood rise body window orn",shed="roof wood rise body orn";
registerRealm("tang",{name:"唐",colors:["#3e3e40","#eed6ac","#ad3723"],draw,ownStages:true,siege,siegeName:"抛车",
 labels:{hq:"大明宫",house:"长安坊宅",grainvault:"含嘉仓",goldvault:"通宝库",vault:"郑白渠水碾",logistics:"关中驿",
  barracks:"折冲府营",rangeCamp:"弓弩教场",stable:"陇右马厩",workshop:"军器监",guild:"西市绢行",academy:"国子监",
  wall:"长安城垣",gate:"明德门",tower:"戍楼",ballista:"伏远弩台",beacon:"安西烽堠",barricade:"连桩拒马",trap:"覆席陷坑"},
 options:{hq:room+" base",house:room+" door",grainvault:shed,goldvault:room,vault:room,logistics:room,
  barracks:shed,rangeCamp:shed,stable:shed,workshop:shed,guild:shed,academy:room,wall:"wall wood orn",gate:room,
  tower:shed,ballista:"wood wall orn",beacon:"wood wall",barricade:"wood",trap:"wood wall"}});

function draw(key,time){
 const {wood,roof,wall,stage,orn}=o,build=stage==="施工",repair=stage==="维修",fire=stage==="燃烧";
 const down=stage==="坍塌",lost=stage==="废墟",wreck=down||lost;
 const damage=Math.max(o.damage,repair?43:fire?58:stage==="受损"?80:0);
 const house=key==="house";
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
  curve("M-13 2Q-5-2-8-9L-16-16Q-5-22 5-16Q14-11 11 2Z",tint(roof,5),dark,2.3);
  curve("M-11-15Q0-14 5-4M-4-16Q6-13 8-5M-5-8L0-4",null,tint(roof,72),1.8);
  line(-11,0,10,0,tint(roof,60),2.4)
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
    line(-x,-z*(1-a),x,-z*(1-a),"#20202244",.85)
   }
   both(()=>{
    const e=[[r,-z],[r+(w-r)*.44,-z*.48],[w,-lift]];
    path(e,null,dark,7);path(e,null,tint(roof,24),4);path(e,null,"#c4c3c2",1.2)
   });
   path(edge,null,dark,8*k+3);path(edge,null,grand&&orn?jade:tint(roof,-10),5*k+2);
   for(let i=-n;i<=n;i++){
    const x=i*w/n;
    dot(x,lip(x)+2,2.6*k+1,dark);dot(x,lip(x)+1.6,1.8*k+.5,grand&&orn?"#76b7a1":"#a8a8aa")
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
 // 按建筑、状态与每堆的位置固定散落形态，重画同一帧时不抖动。
 let pile=0;
 function debris(x,y,v){
  pile++;
  let seed=(key.charCodeAt(0)*813+key.length*2731+Math.round(x*19+y*31)+pile*437+(lost?167:0))>>>0;
  const pick=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const n=(lost?5:7)+Math.floor(pick()*6),span=21+pick()*21,center=12*pick()-6;
  local(x,y,v,()=>{
   dot(center,4,span+5,"#3b202954",4+pick()*4);
   for(let j=0;j<n;j++){
    const dx=center+(pick()+pick()-1)*span,dy=pick()*9-4,stick=j===1||pick()<.17;
    const len=stick?13+pick()*13:4+pick()*8,h=stick?2.7:2+pick()*3;
    local(dx,dy,.68+pick()*.57,()=>{
     c.rotate((pick()-.5)*(stick?.78:2.6));
     if(stick){
      path([[-len,-h],[len-5,-h],[len,0],[len-3,h],[-len,h]],j===1?wood:pine);
      line(1-len,-1,len-4,-1,sun,1.4)
     }else{
      path([[-len,-h],[len-3,-h],[len,h-2],[2,h+1],[-len+1,h]],pick()<.3?slate:roof);
      line(2-len,1-h,len-4,1-h,edgeTone,1.6)
     }
    })
   }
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
     beam(p,0,p+(j%3-1)*5,-(lost?4:11+(j%3)*10),6)
    }
    if(down)local(-w*.09,-9,.71,()=>{c.rotate(-.07);tiles(0,w,r*.61,false)});
    debris(-w*.52,-4,w/161);debris(w*.06,1,w/193);debris(w*.46,-7,w/145);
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
  // 左右构件均收进公用明暗层的 420 像素宽度，避免东阁出现垂直截线。
  c.scale(.9,.92);
  // 含元殿：将复道折向观者，主殿前留出两阁之间的空庭。
   const y=-82*level;
   terrace(-41,156,-y-41,54);hall(0,y-19,151,90,55,11);
   path([[-101,-39],[101,-39],[102,-23],[-102,-23]],"#e6c496");
   line(-102,-23,102,-23,stone,4);
   both(()=>{
    if(!wreck)rail(0,y,76,4);
    local(81,y,1,()=>{
     path([[22,0],[51,-y-4],[22,-y-41]],"#936848");
     path([[0,0],[22,0],[51,-y-4],[19,-y-4]],stone);
     for(let j=1;j<6;j++)line(19*j/6,-y*j/6,22+29*j/6,-y*j/6,"#946448",1.6);
     beam(0,0,19,-y-4,4,light);beam(22,0,51,-y-4,4,light)
    });
    if(!wreck)local(98,y-6,1,()=>{
     c.transform(1,.52,0,1,0,0);
     hall(34,0,51,50,22,3,"loft");
     rail(-4,1,75,4)
    });
    local(175,0,1,()=>{
     terrace(-4,48,32*level,27);
     hall(0,-10-32*level,54,58,25,3,"loft");
     if(!wreck)hall(0,-63-32*level,51,58,30,3);
     if(!wreck)rail(-40,-59-32*level,80,4)
    })
   });
   // 发掘只见左右龙尾道，南壁中段连续包砖。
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
 const pine="#98512a",straw="#dda64d",slate="#5e5e61";
 function ring(x,y,r,col,h=r){
  dot(x,y,r+1.6,dark,h+1.6);dot(x,y,r,col,h)
 }
 function fracture(x,y,size){
  if(!damage)return;
  local(x,y,size*damage/70,()=>{
   path([[-14,0],[4,17],[-2,26],[8,54],[-11,26],[-6,18],[-21,0]],shadow,null);
   line(-2,23,16,12,shadow,2.4)
  })
 }
 function sack(x,y,v=1){
  local(x,y,v,()=>{
   curve("M-10-38H9L6-32Q26-10 13-2Q0 4-15-1Q-24-8-6-32Z",straw);
   line(-8,-31,8,-31,pine,4);curve("M-4-25Q-12-14-11-8M5-17L8-7",null,sun,2.4)
  })
 }
 function pennant(x,y,v=1){
  local(x,y,v,()=>{
   beam(0,0,0,-120,5,pine);ring(0,-122,5,gold);
   curve("M2-115Q21-105 49-113L37-91L49-72Q28-67 2-76Z",wood);
   if(orn){line(6,-106,34,-103,sun,2);ring(19,-91,8,gold);dot(19,-91,4,wood)}
  })
 }
 function wheel(x,y,r,paddles=false){
  local(x,y,r/60,()=>{
   ring(0,0,57,"#72402a");ring(0,0,49,paddles?"#39545a":"#553627");
   for(let i=0;i<12;i++)local(0,0,1,()=>{
    c.rotate(i*Math.PI/6);beam(0,0,0,-52,5,pine);
    if(paddles){box(-10,-66,21,11,"#c57f45");line(-9,-64,8,-64,sun,2)}
   });
   ring(0,0,13,pine);ring(0,0,7,gold);dot(0,0,3,dark)
  })
 }
 function grain(){
  // 开口圆窖露出木壁与席衬，后设通风仓棚。
  terrace(0,155,8,95);hall(-12,-75,126,68,40,3,"stall");
  if(!wreck&&!build)for(let j=0;j<5;j++)sack(-94+j*42,-71,1.33-j%2*.3);
  for(const [x,y,r] of [[-64,-38,63],[66,-30,58]])local(x,y,r/60,()=>{
   ring(0,0,60,"#8b592f",23);ring(0,-8,58,straw,23);
   ring(0,-8,50,shadow,18);
   for(let j=-4;j<=4;j++)line(j*10,-23+j*j*.4,j*10,-10,pine,6);
   if(!wreck&&!build){
    ring(0,-11,46,"#d89126",14);
    for(let j=-6;j<=6;j++)dot(j*6,-14+Math.cos(2*j)*5,3,sun,1.6)
   }
   if(wreck)debris(0,-4,1);
   else if(build)beam(-49,-8,38,5,7,pine);
   else if(damage&&x<0)fracture(-16,-8,.53)
  })
 }
 function treasury(){
  terrace(0,134,36,50);hall(0,-53,141,90,51,3,"home");stair(0,4,20,41);
  if(wreck){debris(72,-5,.68);return}
  if(build)return;
  both(()=>{
   box(52,-73,63,36,"#6d3020");box(49,-80,69,12,wood);
   for(const x of [61,105])box(x,-81,6,43,gold);
   for(let j=0;j<3;j++)box(61+j*12,-30,30,24,pine)
  });
  for(const [x,y,r] of [[-84,-42,35],[82,-39,30],[106,-25,19]]){
   ring(x,y,r,"#855221");ring(x+2,y-3,r-2,gold);
   ring(x+2,y-3,r-7,"#c9892d");box(x-r*.27+2,y-r*.27-3,r*.54,r*.54,dark);
   line(x-r*.25,y-r*.27-3,x+r*.25,y-r*.27-3,sun,3)
  }
 }
 function mill(){
  terrace(-9,161,20,54);hall(-49,-48,112,82,46,3,"home");
  path([[-7,-35],[159,-35],[185,-4],[162,6],[2,6]],"#477c80");
  for(let j=0;j<5;j++)line(16+j*30,-21+j%2*9,36+j*30,-23+j%2*9,"#a3d9b5",3);
  if(wreck){wheel(83,-13,22);debris(51,-12,.82);return}
  for(const x of [39,128])beam(x,-26,x,-123,11,pine);
  beam(28,-118,147,-118,11);
  if(build)return;
  wheel(86,-81,66,true);
  beam(86,-81,43,-20,8,pine);beam(86,-81,128,-20,8,pine);ring(86,-81,8,gold);
  for(let i=0;i<2;i++){
   box(-117,-45-16*i,86,20,slate);ring(-74,-46-16*i,43,"#a2987d",12)
  }
  beam(-74,-62,-74,-85,8,pine);sack(-133,-12);sack(-107,-11,.76)
 }
 function horseBust(x,y,v,lightHorse=false){
  local(x,y,v,()=>{
   const color=lightHorse?"#e5ab68":"#994423";
   curve("M-32 0Q-36-46-10-72L24-56L15-38L10 0Z",color);
   for(let j=0;j<3;j++)local(-31+8*j,-39-j*12,1,()=>{c.rotate(.38);box(-9,-10,16,15,dark)});
   curve("M-12-59L-15-88L0-76L12-89L13-70Q30-57 42-33L32-20L1-32L-14-40Z",color);
   ring(13,-58,5,dark);dot(14,-60,1.7,light);ring(32,-32,4,dark);
   beam(-8,-68,17,-28,4);beam(17,-28,36,-42,4);ring(17,-28,5,gold);
   curve("M17-28Q3-8-22-16",null,dark,3)
  })
 }
 function post(){
  terrace(0,166,11,82);hall(34,-64,129,80,42,3,"home");
  if(wreck){wheel(-95,-24,21);debris(50,-10,.85);return}
  if(build){scaffold(-84,-10,59,74);return}
  if(!fire)horseBust(90,-24,1.04,true);
  box(46,-31,84,24,pine);beam(51,-11,126,-11,4,stone);
  beam(42,-27,138,-27,7);for(const x of [46,130])beam(x,-8,x,-47,7);
  pennant(-145,-20,1.16);
  beam(-83,-50,42,-8,8,pine);box(-131,-74,119,43,pine);
  beam(-135,-75,-8,-75,7);
  for(let j=0;j<4;j++){
   const x=-118+j*28;
   box(x,-100,21,23,stone);line(x+11,-100,x+11,-76,wood,4)
  }
  wheel(-78,-40,39)
 }
 function stable(){
  terrace(0,174,10,76);hall(0,-58,178,113,47,5,"stall");
  if(wreck){debris(30,-11,1);beam(-89,-22,8,-13,7,pine);return}
  for(let j=-2;j<=2;j++){
   const x=j*55;
   if(!fire&&!build&&j%2===0)horseBust(x,-45,1.02,j===0);
   beam(x,-8,x,-70,9,pine)
  }
  beam(-133,-41,133,-41,9,pine);beam(-133,-21,133,-21,6,pine);
  if(!build){
   path([[-64,-35],[64,-35],[57,-10],[-57,-10]],"#8d4f2b");
   beam(-67,-36,67,-36,6,stone);sack(137,-8,1.12)
  }
 }
 function academy(){
  terrace(0,175,16,80);hall(0,-70,158,88,56,5,"home");
  if(wreck){debris(0,-17,1.14);return}
  both(()=>{rail(68,-21,87,4);if(!build)jar(133,-26,1.22)});
  stair(0,3,27,31);
  if(build)return;
  // 摊卷置于讲案，左右两列席位。
  for(const x of [-92,92])for(let i=0;i<2;i++){
   box(x-28,-65+18*i,56,13,straw);line(x-23,-59+18*i,x+24,-59+18*i,sun,2)
  }
  for(const x of [-41,41])beam(x,-31,x,-73,7);
  beam(-56,-70,56,-70,10,pine);
  path([[-36,-108],[36,-108],[42,-73],[-42,-73]],light);
  both(()=>{beam(36,-108,42,-73,8,straw);for(let j=0;j<3;j++)line(7+11*j,-101,7+11*j,-81,dark,2)})
 }
 function target(x,y,v){
  local(x,y,v,()=>{
   both(()=>beam(4,-51,26,0,7,pine));
   for(const [r,col] of [[36,straw],[29,wood],[21,light],[13,wood],[5,gold]])ring(0,-61,r,col);
   if(orn){line(1,-61,43,-86,dark,4);line(33,-80,43,-86,light,5)}
  })
 }
 function rack(x,y,v){
  local(x,y,v,()=>{
   for(let j=-2;j<=2;j++){
    const a=j*22;beam(a,-7,a,-81,5,pine);
    path([[a-7,-82],[a,-108],[a+7,-82],[a,-76]],"#b0bcbb");line(a,-99,a,-82,slate,1.8);
    if(orn)path([[a-2,-76],[a-15,-58],[a-2,-61]],wood)
   }
   for(const j of [-1,1])beam(57*j,0,57*j,-66,8);
   beam(-62,-55,62,-55,8);beam(-62,-14,62,-14,6)
  })
 }
 function yard(){
  const range=key==="rangeCamp";
  terrace(0,171,12,88);
  if(range){
   hall(-78,-71,68,71,34,3,"stall");
   hall(78,-71,68,71,34,3,"stall")
  }else hall(0,-76,146,86,53,5,"stall");
  if(wreck){debris(-68,-15,1);debris(85,-15,1.1);return}
  if(build){scaffold(26,-19,68,49);return}
  if(range){
   pennant(0,-64,1.29);
   target(-94,-24,.99);target(94,-24,.99);target(0,-16,1.22);
  }else{
   local(-82,-19,-.97,()=>pennant(0,0,1.24));pennant(82,-19,1.24);
   rack(0,-19,.99);
   for(const j of [-1,1]){
    ring(j*89,-45,29,wood);ring(j*89,-45,24,dark);ring(j*89,-45,14,gold);
    ring(j*89,-45,7,wood)
   }
  }
 }
 function arsenal(){
  terrace(0,166,14,64);hall(-41,-56,132,94,45,3,"stall");
  local(96,-18,1,()=>{
   const top=lost?-14:down?-57:build?-125:-196;
   path([[-51,0],[-42,Math.max(-38,top)],[-22,top],[22,top],[49,0]],wash(top,-top,"#592e24","#ad6946"));
   for(let y=-13;y>top;y-=13)line(-46-y*.13,y,45+y*.13,y,"#502b20",1.6);
   if(!wreck){
    box(-28,top-6,56,13,slate);box(-32,-51,64,53,dark);
    if(!build){
     curve("M-19-3Q-26-18-14-35L-8-19L3-45Q23-31 21-4Z","#ec5a19",null);
     dot(3,-11,13,"#ffcf46",9)
    }
   }
  });
  if(wreck){debris(78,-18,1.1);return}
  if(build)return;
  rack(-92,-22,.89);
  box(-22,-49,52,38,pine);beam(-34,-49,40,-49,12,slate);
  beam(-7,-56,26,-96,6,pine);beam(14,-104,38,-86,14,slate)
 }
 function wallSection(){
  // 跨越截线画实心通带，两端不描竖线。垛口、破口和架木只占中间。
  const h=lost?28:down?92:build?144:216;
  c.save();c.beginPath();c.rect(-180,-255,360,255);c.clip();
  box(-183,-h,366,h,wash(-h,h,tint(wall,-58),tint(wall,-13)),null);
  for(let j=6;j<h;j+=12){
   line(-183,-j,183,-j,"#76523a77",1.8);
   for(let i=-148+(j%5)*7;i<130;i+=54)line(i,-j-4,i+16,-j-4,"#ffe4b47a",2)
  }
  box(-183,-13,366,13,"#795442",null);
  if(!wreck&&!build){
   box(-183,-h,366,33,"#c89061",null);
   box(-183,-h+32,366,12,"#794631",null);
   for(let i=-3;i<=3;i++){
    const x=i*60;
    if(damage&&i===-1)continue;
    box(x-19,-h-34,38,54,tint(wall,-22));box(x-22,-h-39,44,9,slate);
    box(x-4,-h-20,8,19,dark);line(x-15,-h-25,x-15,-h+14,sun,2)
   }
   for(let i=-3;i<=2;i++){
    const x=i*60+30;
    beam(x,-h+42,x,-15,9);if(orn)ring(x,-h+58,5,gold)
   }
   box(-183,-h+47,366,7,wood,null)
  }
  c.restore();
  if(wreck){
   for(const [x,v] of [[-129,.79],[-67,.92],[-13,.57],[26,1.13],[112,.87]])debris(x,-h+4,v);
   if(down)beam(-88,-100,58,-87,10,pine);
   return
  }
  if(damage){fracture(-62,-h,1.84);debris(-57,-6,1)}
  if(build||repair)scaffold(-71,0,60,h+3)
 }
 function gate(){
  const h=lost?22:down?64:build?91:121;
  terrace(0,197,h,35);
  if(wreck){debris(-81,-h,1.4);debris(92,-h,1.35);return}
  for(let j=-2;j<=2;j++){
   const x=j*68;
   box(x-23,-h+23,46,h-23,shadow);
   if(!build&&j){
    box(x-20,-h+28,40,h-30,"#782719");line(x,-h+28,x,-3,dark,3);
    for(let i=0;i<4;i++)for(const side of [-1,1])dot(x+side*11,-h+40+i*21,2,gold)
   }
   beam(x-26,-h+23,x+26,-h+23,8);
   for(const side of [-1,1])beam(x+24*side,-2,x+24*side,-h+23,6)
  }
  hall(0,-h-14,205,78,60,7,"home");
  if(!build)rail(-173,-h,346,14);
  fracture(-104,-h,1.1);
  if(repair)scaffold(-81,-4,51,h+18)
 }
 function crossEngine(x,y,v){
  local(x,y,v,()=>{
   // 机牙在左，弩臂横向承矢。弦向后扣在机牙，两端系在右侧弓梢。
   beam(-101,1,69,1,17,pine);beam(-87,-7,63,-7,5,slate);
   beam(-73,7,-85,28,9,pine);
   ring(-71,0,8,slate);beam(-71,-1,-71,-12,4,slate);
   const limb="M22-64Q39-65 56-32Q69-8 65 0Q69 8 56 32Q39 65 22 64";
   curve(limb,null,shadow,12);curve(limb,null,wood,7);
   for(const dir of [-1,1])beam(21,dir*64,31,dir*62,5,stone);
   path([[21,-64],[-71,-9],[21,64]],null,shadow,3.5);
   beam(-70,-9,101,-9,4,sun);
   path([[98,-17],[123,-9],[98,0]],"#a6b5b3");
   if(orn)ring(63,0,8,gold)
  })
 }
 function watch(){
  const engine=key==="ballista",height=lost?16:down?45:engine?84:37;
  terrace(0,engine?121:93,height,36);
  if(wreck){debris(0,-height,1.8);if(down)beam(-60,-height-5,36,-height-29,10,pine);return}
  if(engine){
   both(()=>beam(28,-height,0,-height-43,12));
   beam(0,-height-33,0,-height-70,21,pine);
   beam(-18,-height-45,18,-height-45,7,slate);
   beam(-28,-height-64,28,-height-64,9,wood);
   if(!build)crossEngine(0,-height-72,1.16);
   fracture(-64,-height,.86)
  }else{
   both(()=>{
    beam(62,-height,49,-176,14);
    beam(57,-height,-45,-156,7,pine)
   });
   beam(-74,-149,74,-149,12);
   hall(0,-150,106,75,49,3,"loft");
   if(!build)rail(-78,-148,156,8);
   if(damage){beam(54,-128,62,-115,5,shadow);fracture(-48,-37,.6)}
  }
  if(build||repair)scaffold(-32,-4,45,151)
 }
 function beacon(){
  const h=lost?19:down?66:build?112:169;
  path([[-99,0],[-66,-h],[66,-h],[99,0]],wash(-h,h,tint(wall,-43),"#ae7550"));
  for(let j=0;j<h;j+=11)line(-96+32*j/h,-j,96-32*j/h,-j,"#794d2e7a",2);
  if(wreck){debris(0,-h,1.2);debris(-67,-6,1);return}
  box(-65,-h-14,130,16,slate);beam(-70,-h,70,-h,10,pine);
  if(!build){
   box(-20,-68,40,68,dark);beam(-27,-70,27,-70,7);
   for(let i=-1;i<=1;i++)box(i*44-6,-126,12,24,dark);
   for(let i=-3;i<=3;i++)beam(i*11,-h-13,i*9+13,-h-40,8,pine);
   beam(-43,-h-17,46,-h-17,6,wood);
   for(let j=0;j<6;j++)dot(13+5*j+Math.sin(j*2)*8,-h-53-15*j,12+3*j,"#5344378a",18);
   for(let j=0;j<5;j++)beam(-119+j*8,-4,-88+j*6,-72,7,pine);
   fracture(-32,-h,.96)
  }
  if(build||repair)scaffold(-49,-4,47,h)
 }
 function stake(x,y,a,v){
  local(x,y,v,()=>{
   c.rotate(a);path([[-7,0],[-7,-86],[0,-110],[7,-86],[7,0]],wood);
   path([[-7,-86],[0,-110],[7,-86]],sun);line(-3,-84,-3,-5,"#d59b5d",2)
  })
 }
 function barrier(){
  if(wreck){
   for(const [x,r,a] of [[-125,.94,-.14],[-58,.7,.24],[-13,1.08,-.19],[47,.88,.08],[123,1.2,.24]]){
    local(x,-9,r,()=>{
     c.rotate(a);beam(-29,0,24,down?-33:-7,10,pine);
     if(x!==-58)beam(-16,down?-28:-9,26,0,8,wood)
    })
   }
   return
  }
  for(let j=-2;j<=2;j++){
   const x=j*68;
   stake(x+22,-5,-.49,1.04);
   if(!build&&(!damage||j!==-1))stake(x-22,-5,.49,1.04)
  }
  // 公共明暗层从左上到右下渐暗，在横木两端补偿，以便连续拼接。
  function across(a,b){
   const g=c.createLinearGradient(-170,0,170,0);
   g.addColorStop(0,a);g.addColorStop(.28,a);g.addColorStop(.92,b);g.addColorStop(1,b);return g
  }
  for(const y of [-54,-36]){
   box(-170,y,340,12,across(dark,"#573e43"),null);box(-170,y+2,340,8,across(pine,"#e28344"),null);
   for(let j=-2;j<=2;j++)for(const a of [-4,4])line(68*j+a-2,y,68*j+a+2,y+12,sun,3)
  }
  if(damage)beam(-83,-8,-32,-10,8,wood);
  if(repair)scaffold(-63,-3,39,84)
 }
 function pit(){
  path([[-143,-50],[-95,-95],[95,-95],[143,-50],[102,0],[-97,0]],wall);
  path([[-130,-50],[-90,-83],[90,-83],[130,-50],[94,-11],[-92,-11]],shadow);
  if(wreck){
   for(const [x,y,r,a] of [[-79,-43,30,.42],[-32,-50,19,-.54],[3,-39,25,.25],[56,-55,34,-.19],[89,-36,18,.69]]){
    ring(x,y,r,tint(wall,-72),r*.59);
    if(down)stake(x,y+7,a,r/82);
    beam(x-r*.78,y+a*18,x+r*.7,y-a*18,6,pine)
   }
   debris(-38,-36,.72);debris(52,-49,.91)
   return
  }
  for(let j=-3;j<=3;j++)stake(j*28,-37,.05*j,.5);
  if(!build){
   for(let j=0;j<6;j++){
    const left=-126+Math.abs(j-3)*11;
    beam(left,-21-j*10,damage?-50:-7+j*4,-21-j*10,8,straw)
   }
   line(-71,-81,-89,-15,pine,4);line(-31,-79,-47,-18,pine,4);
   if(damage)stake(-65,-18,1.3,.52)
  }
  if(repair)scaffold(-70,-21,38,45)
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
 const drawByKey={hq:palace,house:home,guild:market,grainvault:grain,goldvault:treasury,vault:mill,logistics:post,
  barracks:yard,rangeCamp:yard,stable,workshop:arsenal,academy,wall:wallSection,gate,tower:watch,ballista:watch,
  beacon,barricade:barrier,trap:pit};
 drawByKey[key]();
 if(fire){
  const sources={
   hq:[[-63,-143,1],[163,-96,1.06],[-162,-63,.76]],house:[[-68,-110,.93],[36,-50,.81],[98,-17,.67]],
   guild:[[-91,-122,1],[28,-71,1.18],[109,-59,.89]],grainvault:[[-62,-109,1],[62,-47,.91],[-65,-47,.8]],
   goldvault:[[-64,-131,1],[30,-68,.96]],vault:[[-84,-115,1],[68,-86,.87]],
   logistics:[[-17,-133,.99],[-86,-56,.87],[96,-36,.77]],barracks:[[45,-84,.98],[-81,-142,.89]],
   rangeCamp:[[-114,-113,.82],[83,-68,1.06],[5,-33,.82]],stable:[[-73,-141,1.1],[76,-104,1],[16,-38,.9]],
   workshop:[[-94,-108,.96],[87,-70,1.2]],academy:[[-77,-139,1.1],[42,-65,.8]],
   wall:[[-70,-193,.82],[32,-144,1]],gate:[[-65,-195,.82],[72,-122,1.06]],
   tower:[[-34,-198,.92],[39,-83,.87]],ballista:[[-46,-161,.93],[44,-137,.86]],
   beacon:[[-24,-177,1],[10,-57,.93]],barricade:[[-89,-43,.73],[26,-43,.97],[97,-51,.75]],trap:[[-62,-45,.78],[16,-48,.66]]
  };
  for(const p of sources[key])blaze(...p)
 }
}
// 人力抛车：左后长梢悬石窠，右前短梢分系曳索，缩短车身以容纳在工坊紧裁画幅。
function siege(){
 const timber="#95522d",dark="#35232a",light="#ffdfa2";
 const beam=(x,y,X,Y,w,col=timber)=>{
  line(x,y,X,Y,dark,w+3);line(x,y,X,Y,col,w);line(x-1,y-2,X-1,Y-2,light,w*.18)
 };
 function wheel(x,y){
  dot(x,y,34,dark);dot(x,y,31,timber);dot(x,y,24,dark);
  for(let j=0;j<8;j++)line(x,y,x+25*Math.sin(j*.7854),y+25*Math.cos(j*.7854),gold,4);
  dot(x,y,11,o.wood);dot(x,y,6,gold)
 }
 beam(-107,-48,126,-48,15);beam(96,-47,27,-137,13);beam(-58,-48,27,-137,12);
 beam(-134,-214,102,-91,14);
 for(let i=0;i<5;i++)beam(102-4*i,-91-i*2,145-i*9,-24,3,"#c2894b");
 for(const x of [-126,-118,-88,-78,82,93])beam(x+3,-95-(102-x)*.52,x-3,-85-(102-x)*.52,4,o.wood);
 beam(101,-34,27,-141,14);beam(-69,-34,27,-141,14);
 beam(27,-41,27,-145,11);beam(-109,-33,121,-33,19);
 beam(-42,-74,75,-74,8,o.wood);
 dot(27,-134,14,dark);dot(27,-134,11,gold);dot(27,-134,6,o.wood);
 wheel(-66,-34);wheel(76,-34);
 line(-127,-209,-91,-130,dark,4);line(-136,-213,-144,-131,dark,4);
 dot(-118,-134,20,dark);dot(-118,-134,17,"#6d6c68");dot(-123,-141,7,"#a39c86",4);
 path([[-89,-134],[-111,-127],[-147,-135],[-137,-114],[-111,-111],[-96,-116]],"#854127");
 line(-99,-121,-135,-120,gold,3)
}
})();
