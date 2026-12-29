// 西汉 · 长安三殿、关中官署与河西边塞。
(()=>{
function draw(key,t){
 const {stage,roof,wood,wall,orn}=o,build=stage==="施工",down=stage==="坍塌",ruin=stage==="废墟";
 const fire=stage==="燃烧",repair=stage==="维修",broken=Math.max(o.damage,stage==="受损"?74:repair?58:fire?42:0);
 const lost=down||ruin;
 const pale="#ffe7ad",deep="#311f20",clay="#bd895a",soot="#443133",ash="#66534b",stone="#97846c";
 const beam=tint(wood,26),tile=tint(roof,-39),sky=tint(roof,55),dark=tint(roof,-60);
 function wash(y,h,...cols){
  const v=c.createLinearGradient(0,y,0,y+h);cols.forEach((col,j)=>v.addColorStop(j/(cols.length-1),col));return v
 }
 function timber(x,y,X,Y,w,col=wood){
  line(x,y,X,Y,ink,w+2);line(x,y,X,Y,col,w);line(x-1,y-1,X-1,Y-1,tint(col,52),w*.28)
 }
 function pin(x,y,r=3){
  dot(x,y,r+1,deep);dot(x,y,r,gold);dot(x-.6,y-.8,r*.52,pale)
 }
 function terrace(x,y,w,h,depth=14){
  local(x,y,1,()=>{
   path([[-w,0],[-w+7,-h],[w-7,-h],[w,0]],wash(-h,h,"#85543d",wall,clay));
   for(let j=7;j<h;j+=7){
    line(-w+8,-j,w-8,-j,"#68392469");
    for(let i=-w+16+j%19;i<w-29;i+=28)line(i,-j+2,i+12,-j+2,"#ffefd36e",1.6)
   }
   box(-w,-6,2*w,6,stone);
   for(let i=-w+10;i<w;i+=24)line(i,-6,i,0,deep);
   box(-w+2,-h,2*w-4,6,stone);
   path([[-w+2,-h],[-w+depth,-h-depth],[w-depth,-h-depth],[w-2,-h]],"#e0bd88");
   for(let i=-w+16;i<w-7;i+=17)line(i,-h,i*(1-depth/w),-h-depth,"#9e784e");
   line(-w+4,-h,w-4,-h,pale,2)
  })
 }
 function stair(x,y,w,h){
  for(let i=0,n=Math.ceil(h/5);i<n;i++){
   const r=w+14*i/n,Y=y-h+i*h/n;
   box(x-r,Y,2*r,h/n+1,"#9e8069");line(x-r,Y,x+r,Y,"#ffe3b3",2)
  }
  for(const a of [-1,1])timber(x+a*(w+3),y-h,x+a*(w+18),y+1,7,"#cfb694")
 }
 function rail(x,y,w,h=19){
  const n=Math.max(1,Math.round(w/24));
  for(let i=0;i<=n;i++){
   const X=x+w*i/n;
   timber(X,y,X,y-h,4);if(orn)pin(X,y-h,2)
  }
  timber(x-3,y-h+5,x+w+3,y-h+5,4,beam);line(x,y-6,x+w,y-6,wood,3)
 }
 function bracket(x,y,k){
  local(x,y,k,()=>{
   path([[-6,5],[-9,-2],[9,-2],[6,5]],beam);
   path([[-16,-10],[-12,-4],[-5,1],[5,1],[12,-4],[16,-10],[10,-10],[7,-6],[-7,-6],[-10,-10]],wood);
   for(const a of [-1,1])box(13*a-4,-13,8,5,orn?gold:clay);
   box(-5,-8,10,6,beam);line(-4,-7,4,-7,pale,1.6)
  })
 }
 // 陶瓦垄在檐口等距，在斜脊上逐根截断。正脊、垂脊与檐下阴影分画。
 function canopy(w,h,hip,formal){
  const r=w*hip,k=formal?1:.76,bend=6*k;
  const eave=x=>-bend*(x/w)**4;
  if(build){
   for(let i=-4;i<=4;i++)timber(i*w/4,eave(i*w/4),i*r/4,-h,4,clay);
   timber(-w,0,w,0,6);timber(-r,-h,r,-h,6);timber(-(r+w)/2,-h/2,(r+w)/2,-h/2,4);
   return
  }
  path([[-w,-bend],[-w+14,6],[0,12],[w-14,6],[w,-bend]],deep);
  const face=[[-r,-h],[r,-h],[w,-bend]];
  for(let i=9;i>=-10;i--)face.push([i*w/10,eave(i*w/10)]);
  path(face,wash(-h,h,sky,roof,tint(roof,-18),roof));
  const n=Math.ceil(w/8);
  for(let j=-n+1;j<n;j++){
   const x=w*j/n,y=eave(x),a=Math.max(0,(Math.abs(x)-r)/(w-r));
   const top=-h+(h-bend)*a;
   line(x-1,top,x-1,y,tile,3.8);line(x+1,top,x+1,y,sky,1.6);
   for(let m=10+(j%2)*3;m<h-3;m+=12)if(-m>top)line(x-3,-m,x+1,-m,tile,1.2)
  }
  for(let j=-n;j<n;j++){
   const x=w*j/n,z=w*(j+1)/n;
   line(x,eave(x),z,eave(z),dark,6);line(x,eave(x)-2,z,eave(z)-2,sky,1.5);
   dot(x,eave(x)+1,3.5,dark);dot(x,eave(x)+1,2.15,sky);dot(x,eave(x)+1,1,tile)
  }
  both(()=>{
   timber(r,-h,w,-bend,6,tile);line(r,-h-1,w,-bend-2,sky,2.5);
   if(formal){
    path([[r-9,-h],[r+2,-h-12],[r+9,-h-13],[r+6,-h+4]],tile);
    line(r+4,-h-10,r+2,-h-4,sky,2);
    if(orn)pin(w,-bend,3.5)
   }
  });
  timber(-r-5,-h,r+5,-h,7,tile);line(-r-5,-h-3,r+5,-h-3,sky,2);
  if(formal&&orn)for(const x of [-r,r])pin(x,-h,3)
 }
 function debris(x,y,w,n){
  for(let i=1;i<=n;i++)local(x+Math.sin(5.7*i)*w,y+6*Math.cos(i*8),1,()=>{
   c.rotate(Math.sin(i*7)*.78);
   box(-9,-5,18,9,i%3?roof:clay);
   line(-7,-3,7,-3,i%3?sky:pale,1.6)
  })
 }
 function rack(x,y,w,h){
  local(x,y,1,()=>{
   for(const a of [-1,1])timber(a*w/2,0,a*w/2,-h,5,clay);
   const n=Math.ceil(h/36);
   for(let i=0;i<n;i++){
    const top=-h*(i+1)/n;
    timber(i%2?w/2:-w/2,top,i%2?-w/2:w/2,-h*i/n,3,clay);
    timber(-w/2-6,top,w/2+6,top,5,"#b57941")
   }
  })
 }
 function blaze(x,y,k){
  local(x,y,k,()=>{
   for(let j=0;j<4;j++){
    const v=(j*.25+t*.58)%1;
    dot(13*v+7*Math.cos(t+j),-36-62*v,10+12*v,"rgba(49,36,31,"+(.57-.53*v)+")")
   }
   for(let i=-1;i<=1;i++)local(i*13,0,i===0?1:.68,()=>{
    const h=52+11*Math.sin(t*10+i+x),a=13*Math.cos(t*7+i);
    c.beginPath();c.moveTo(-15,0);c.bezierCurveTo(-26,-24,a,-32,a-6,-h);
    c.bezierCurveTo(a+18,-38,6,-27,14,-32);c.bezierCurveTo(14,-22,29,-1,7,4);
    c.fillStyle=wash(-h,h,"#c73513","#ff691d","#ffbf32");c.fill();
    path([[-6,0],[a*.3,-h*.65],[5,-15],[9,-20],[7,1]],"#fff399",null);
    dot(a-6,-h-7,2,gold)
   })
  })
 }
 // y 为柱脚，w 为柱列总宽的一半，檐口按柱跨外挑。
 function hall(x,y,w,body,rise,n,hip=.6,formal=true,hurt=false){
  local(x,y,1,()=>{
   const h=body*o.body/100,H=rise*o.rise/100,bay=2*w/n,W=w+Math.min(30,bay*.61);
   if(ruin){
    for(let i=0;i<=n;i++)timber(-w+i*bay,0,-w+i*bay,-8-(i%3)*6,7,ash);
    timber(-w*.8,-3,w*.64,-12,9,ash);debris(0,0,w,n*4);return
   }
   box(-w-6,-5,2*w+12,8,stone);
   if(down){
    box(-w,-h*.31,w*2,h*.31,wall);
    for(const a of [-1,1])local(a*w*.43,-h*.27,.5,()=>{
     c.rotate(a*.19);canopy(W,H*.87,hip,formal)
    });
    timber(-w,0,w*.43,-h*.68,10,wood);debris(0,-1,w,n*3);return
   }
   if(!build){
    box(-w,-h,2*w,h,wash(-h,h,deep,tint(wall,-37),wall));
    for(let j=0;j<n;j++){
     const m=-w+bay*(j+.5),door=j===(n-1)/2,d=bay*(door?.39:.32),a=door?-h*.7:-h*.63;
     box(m-d,a,d*2,door?-a:-a*.69,deep);
     if(door){
      for(const s of [-1,1]){
       box(m+s*d*.68-d*.26,a+1,d*.52,-a-1,wood);pin(m+s*d*.56,a*.42,2)
      }
     }else{
      for(let i=1;i<=o.window;i++)line(m-d+i*2*d/(o.window+1),a,m-d+i*2*d/(o.window+1),a*.31,beam,2.5);
      line(m-d,a*.65,m+d,a*.65,clay,1.5);
      if(formal)box(m-d-2,a*.32,2*d+4,3,wood)
     }
    }
    box(-w-3,-h,w*2+6,h*.34,"#23111977",null)
   }
   for(let j=0;j<=n;j++){
    const X=-w+j*bay;
    timber(X,0,X,-h,formal?9:7);
    box(X-6,-6,12,6,stone);
    bracket(X,-h+12,Math.min(1,bay/36))
   }
   timber(-w-12,-h,w+12,-h,8,beam);
   if(!build&&formal&&orn){
    timber(-w-6,-h+16,w+6,-h+16,3,gold);
    for(let j=0;j<n;j++){
     const X=-w+(j+.5)*bay;
     path([[X-9,-h+7],[X,-h+3],[X+9,-h+7],[X,-h+12]],wood);pin(X,-h+7,2)
    }
   }
   local(0,-h-5,1,()=>canopy(W,H,hip,formal));
   if(hurt&&broken&&!build){
    local(-w*.54,-h-5,Math.min(w/86,1)*(.5+broken/140),()=>{
     path([[-28,-24],[-9,-21],[0,-32],[9,-15],[21,-18],[16,2],[23,8],[9,11],[-13,8],[-25,1]],soot);
     timber(-21,-15,10,9,4,clay);timber(7,-12,-11,11,4,wood);
     line(-8,11,2,23,deep,4);line(2,23,-6,38,deep,3)
    });
    debris(-w*.54,0,27,7)
   }
   if(hurt&&(build||repair))rack(-w*.55,1,w*.59,h+H*.62);
   if(fire&&hurt){blaze(-w*.54,-h+3,.98);blaze(w*.27,-12,.82)}
  })
 }
 function palace(){
  const b=o.base/100;
  // 把长轴投向右后方，让台面、殿身和三条独立正脊同时读得出来。
  const base=46*b;
  terrace(72,-116,119,base+15,18);
  hall(80,-146-base,87,53,41,5,.48,true,false);
  terrace(30,-63,152,base+7,24);
  hall(38,-82-base,115,56,40,5,.61,true,true);
  terrace(-22,-4,179,base,26);
  hall(-22,-16-base,145,65,52,7,.65,true,true);
  if(!lost){
   rail(-187,-base-7,115);rail(28,-base-7,115);
   rail(151,-base-68,28,14)
  }
  stair(-22,7,32,base+19)
 }
 function jar(x,y){
  local(x,y,1,()=>{
   path([[-7,-26],[-13,-18],[-10,-3],[-6,0],[7,0],[12,-14],[10,-22],[6,-26]],"#995237");
   dot(0,-26,9,ink,4);dot(0,-26,6,"#4c261f",2);line(-8,-19,-7,-11,"#e29b5d",3)
  })
 }
 function dwelling(){
  terrace(0,-4,141,13,53);
  hall(-32,lost?-32:-70,83,67,49,3,.83,false,true);
  if(!lost){
   box(-139,-64,259,45,wall);timber(-142,-65,120,-65,7,tile);
   for(let i=-130;i<110;i+=12)line(i,-67,i,-63,sky,2);
   box(72,-86,53,63,wall)
  }
  hall(93,-28,34,104,47,1,.22,false,false);
  hall(-33,-12,41,49,27,1,.77,false,false);
  jar(-114,-11);jar(-91,-7);
  if(!ruin&&!down&&orn)for(let i=0;i<3;i++)local(26+i*12,-15,.86,()=>{
   c.rotate((i-1)*.14);
   path([[-6,0],[6,0],[3,-17],[6,-33],[-7,-30],[-3,-15]],"#d89c37");
   line(-4,-16,4,-16,wood,3)
  })
 }
 function post(){
  terrace(0,-5,174,13,45);
  hall(-32,lost?-32:-95,103,76,47,5,.76,false,true);
  if(!lost){
   box(-160,-118,317,87,wall);
   for(let i=0;i<7;i++){
    const y=-108+i*12;line(-158,y,155,y,"#a5684166");
    for(let j=-151+i%2*13;j<150;j+=26)line(j,y-10,j,y,"#9c694749")
   }
   timber(-163,-118,159,-118,7,clay);
   box(86,-107,59,76,deep);box(92,-105,22,74,wood);box(118,-105,22,74,wood);
   pin(107,-65);pin(123,-65);local(116,-110,1,()=>canopy(52,29*o.rise/100,.68,false))
  }
  // 南墙外马厩。省掉内院的次要排屋，留下敞口马槽与传书的木简。
  if(!ruin&&!down){
   box(-141,-91,187,63,deep);
   for(const x of [-141,-78,-16,46])timber(x,-22,x,-96,7);
   local(-47,-95,1,()=>canopy(112,34*o.rise/100,.8,false));
   if(!build&&!fire)for(let i=0;i<3;i++)local(-118+i*61,-47,.86,()=>{
    const hide=["#ad603a","#e7bb77","#82442e"][i];
    path([[-21,22],[-19,-14],[-19,-39],[-8,-33],[0,-23],[7,-39],[14,-18],[31,3],[30,15],[17,17],[2,8],[-1,22]],hide);
    path([[8,10],[24,-3],[30,6],[29,15],[17,17]],"#dcaa72");dot(9,-10,4,deep);dot(10,-11,1,pale);dot(24,7,2,deep);timber(-8,-19,13,12,3);line(13,12,25,0,gold,3)
   });
   if(fire)blaze(29,-48,1);
   if(build)rack(-48,-26,110,82)
  }else{
   if(down){
    path([[-160,-20],[-157,-88],[-116,-78],[-99,-53],[-68,-55],[-35,-29],[31,-35],[66,-56],[87,-48],[111,-64],[155,-70],[159,-20]],clay);
    timber(88,-69,134,-23,9,ash);timber(-150,-79,-73,-26,10,wood);
    for(let i=0;i<4;i++)box(-146+i*18,-61+i*8,28,11,wall)
   }
   debris(-37,-24,106,22);debris(102,-21,38,11)
  }
  if(lost){timber(-141,-14,44,-25,8,ash);debris(-50,-14,82,13)}
  else{
   box(-151,-36,207,20,wood);timber(-155,-35,60,-35,6,clay);
   for(const x of [-141,-78,-16,46])timber(x,-12,x,-42,7)
  }
  if(orn&&!ruin&&!down)for(let j=0;j<2;j++)local(72+j*25,-20,1,()=>{
   c.rotate(j?.22:-.1);
   for(let i=-2;i<=2;i++)box(i*4,-36,4,34,"#eebb70");
   for(const y of [-29,-11])line(-10,y,13,y,wood,4)
  })
 }
 function sack(x,y,k=1){
  local(x,y,k,()=>{
   path([[-16,0],[-20,-11],[-15,-28],[-5,-34],[-11,-42],[9,-41],[5,-35],[17,-24],[19,-7],[12,0]],"#cf9345");
   dot(-4,-17,10,"#efbc6a",12);timber(-8,-34,8,-34,3,wood);line(-10,-8,7,-11,clay,2)
  })
 }
 function coin(x,y,r){
  dot(x,y,r+2,ink);dot(x,y,r,"#c98d39");dot(x,y,r-4,pale);dot(x,y,r-6,"#bf802f");
  box(x-r*.29,y-r*.29,r*.58,r*.58,deep);line(x-r*.3,y-r*.3,x+r*.31,y-r*.3,gold,2)
 }
 function scrolls(x,y,n){
  local(x,y,1,()=>{
   for(let i=0;i<n;i++)box(8*i,-42,8,42,i%2?"#edbc73":"#f5da95");
   for(const h of [-33,-9])line(-1,h,n*8,h,wood,3)
  })
 }
 function wheel(x,y,r){
  dot(x,y,r+2,ink);dot(x,y,r,clay);dot(x,y,r-5,deep);
  for(let i=0;i<8;i++)line(x,y,x+Math.cos(i*Math.PI/4)*(r-4),y+Math.sin(i*Math.PI/4)*(r-4),gold,3);
  pin(x,y,r*.23)
 }
 function storage(){
  // 抬高木仓，前有卸粮坡。钱库以置钱的木匣和方孔钱作标志。
  const grain=key==="grainvault";
  terrace(0,-4,grain?162:147,16,44);
  if(grain){
   for(const a of [-1,1])local(76*a,-23,1,()=>{
    if(!lost){
     for(const x of [-43,0,43])timber(x,0,x,-54,10);
     timber(-54,-45,54,-45,10);timber(-40,-1,37,-43,5,clay)
    }
    hall(0,lost?0:-48,51,74,55,3,.42,false,true)
   });
   if(!lost){
    path([[-92,-68],[-60,-68],[-4,-13],[-53,-13]],"#b37542");
    for(let j=0;j<7;j++)timber(-91+6*j,-65+8*j,-60+8*j,-65+8*j,3,clay);
    if(orn)for(const [x,y] of [[52,-16],[88,-17],[70,-44],[120,-15]])sack(x,y)
   }else debris(0,-13,127,24)
  }else{
   terrace(0,-24,114,39);
   hall(0,-66,96,91,61,3,.64,true,true);
   stair(0,-7,24,60);
   if(!lost&&orn){
    for(const a of [-1,1])local(a*88,-21,1,()=>{
     box(-33,-42,66,42,wood);timber(-37,-41,37,-41,5,beam);
     for(const x of [-22,22])timber(x,-41,x,0,4,gold);
     coin(0,-26,20)
    });
    if(!build)coin(0,-124,22)
   }else if(lost)coin(-83,-20,13)
  }
 }
 function furnace(){
  terrace(0,-4,172,14,46);
  hall(68,lost?-23:-49,70,79,51,3,.65,false,true);
  local(-79,-18,1,()=>{
   const h=ruin?20:down?73:build?122:190;
   path([[-58,0],[-52,-h*.52],[-28,-h],[30,-h],[53,-h*.54],[58,0]],wash(-h,h,ash,clay,"#8c4633"));
   for(let j=12;j<h;j+=14){
    const a=Math.min(52,28+(h-j)*.27);line(-a,-j,a,-j,"#76402d",2);
    for(let i=-a+10+j%18;i<a;i+=25)line(i,-j,i,-j+11,"#92563d",2)
   }
   if(!lost){
    dot(0,-h,33,deep,9);dot(0,-h-2,29,stone,7);dot(0,-h-2,21,deep,5);
    for(const j of [49,94,146])if(j<h)timber(-Math.min(54,30+(h-j)*.24),-j,Math.min(54,30+(h-j)*.24),-j,7,ash);
    box(-24,-39,48,39,deep);if(!build){dot(0,-15,18,"#ee531e",12);dot(-1,-11,14,gold,6);line(-15,-15,-4,-22,pale,3)}
    timber(34,-34,83,-21,15,ash);box(76,-43,36,43,clay);
    if(broken)crack(-6,-h+13,broken/74);
    if(build||repair)rack(-32,0,55,h+3);
    if(fire)blaze(0,-h,1)
   }else debris(0,0,52,13)
  });
  for(let j=0;j<13;j++)local(64+j%5*18,-16-11*Math.floor(j/5),1,()=>{
   path([[-13,0],[-11,-13],[1,-17],[11,-9],[12,0]],j%2?ash:tile);line(-8,-11,2,-14,sky,2)
  })
 }
 function administration(){
  const school=key==="academy",shop=key==="workshop";
  terrace(0,-3,166,16,51);
  if(school){
   terrace(0,-22,137,24);
   hall(0,-50,113,95,56,5,.67,true,true);
   if(!lost){
    for(const x of [-115,40])rail(x,-45,75,23);
    stair(0,-8,24,44);
    if(orn)for(const x of [-107,68]){scrolls(x,-17,6);timber(x-6,-15,x+52,-15,5,wood);pin(x+24,-38,4)}
   }
   return
  }
  hall(shop?-35:0,lost?-27:-63,shop?92:123,shop?83:65,shop?54:45,shop?3:5,shop?.56:.77,false,true);
  if(lost){
   timber(-132,-24,125,-16,10,ash);debris(0,-18,112,18);
   if(shop)wheel(85,-30,24);else sack(-96,-16,.85);
   return
  }
  if(shop){
   // 举木架、车轮、待装车梁。
   for(const x of [62,135])timber(x,-20,x,-183,10);
   timber(48,-183,150,-183,13);timber(63,-147,95,-179,7);timber(135,-147,104,-179,7);
   wheel(97,-168,13);
   for(const x of [86,108])line(x,-168,x,-93,deep,3);
   timber(54,-93,143,-93,13,clay);
   if(orn){
    wheel(89,-51,37);wheel(135,-44,26);
    for(let j=0;j<3;j++)timber(-126,-24-j*13,25,-22-j*13,11,clay);
    for(const x of [-100,-35])timber(x,-55,x,-17,4,deep)
   }
  }else{
   for(const x of [-106,85,123])sack(x,-17);
   box(-75,-45,143,26,wood);timber(-84,-46,77,-46,7,clay);
   timber(0,-44,0,-124,8);timber(-59,-110,56,-115,6);
   for(const a of [-1,1])local(48*a,-72-a*2,1,()=>{
    line(-21,0,0,-40,deep,2);line(21,0,0,-40,deep,2);
    path([[-24,0],[24,0],[15,9],[-15,9]],gold);
    if(orn){if(a===1)coin(0,-10,12);else sack(0,0,.66)}
   });
   pin(0,-113,5)
  }
 }
 function drill(){
  const range=key==="rangeCamp",stable=key==="stable";
  terrace(0,-4,173,14,48);
  if(stable){
   if(lost){
    if(down){
     for(const x of [-127,-58,21,104])timber(x,-18,x+19,-57,8,wood);
     local(-12,-50,.85,()=>{c.rotate(-.12);canopy(165,41,.78,false)});
     timber(-118,-23,74,-76,13,ash)
    }
    timber(-137,-18,120,-27,10,ash);debris(0,-17,143,32);return
   }
   const top=-72-92*o.body/100;
   box(-141,top,282,-top-55,deep);
   for(let j=0;j<5;j++){
    const x=-140+70*j;timber(x,-37,x,top,10);bracket(x,top+10,1)
   }
   local(0,top,1,()=>canopy(170,49*o.rise/100,.77,false));
   if(!fire&&!build)for(const x of [-105,-35,35,105])local(x,-79,1,()=>{
    const color=x>0?"#bf7840":"#85442e";
    path([[-23,26],[-21,-12],[-26,-43],[-8,-27],[4,-42],[13,-21],[28,5],[25,16],[11,18],[0,8],[-1,26]],color);
    path([[-21,-16],[-20,-27],[-6,-24],[5,-31],[12,-18],[-1,-21],[-17,-10]],deep);
    path([[8,10],[23,-3],[28,6],[25,16],[11,18]],"#daaa70");
    dot(5,-11,5,deep);dot(6,-12,1.7,pale);dot(22,6,3,ink);line(17,13,26,11,deep,2);
    timber(-11,-22,11,13,4,wood);line(11,13,24,-1,gold,3);pin(-6,-15)
   });
   if(broken){crack(88,top-25,.71);debris(85,-42,25,8)}
   if(build||repair)rack(78,-30,71,140);
   if(fire){blaze(-60,top,1);blaze(96,-61,1.14)}
   rail(-150,-29,300,29);box(-121,-39,224,21,clay);
   if(orn)for(const x of [116,136])sack(x,-15)
   return
  }
  hall(range?-44:0,lost?-25:-65,range?94:116,77,47,range?3:5,.7,false,true);
  if(lost){debris(0,-16,119,23);timber(-112,-12,107,-32,7,ash);return}
  if(range){
   for(const x of [-108,-15,94])local(x,-18,1,()=>{
    const h=x===94?107:63;
    for(const s of [-1,1])timber(21*s,0,0,-h,6);
    if(!build){
     for(let i=4;i>=1;i--)dot(0,-h,10*i,i===4?ink:i%2?gold:wood);
     if(orn){timber(-6,-h,-39,-h+18,3);line(-35,-h+15,-45,-h+23,pale,5)}
    }
   })
  }else{
   for(const a of [-1,1])local(96*a,-17,1,()=>{
    for(let i=-1;i<=1;i++){
     timber(i*17,0,i*21,-102,5,clay);
     path([[i*21-7,-104],[i*21,-132],[i*21+7,-104]],sky)
    }
    timber(-36,-40,36,-40,8);
    if(orn){
     path([[-26,-51],[-13,-57],[0,-51],[13,-57],[26,-51],[21,-29],[25,-6],[13,-2],[0,-6],[-13,-2],[-25,-6],[-21,-29]],wood);
     timber(0,-49,0,-8,4,gold);line(-17,-47,-11,-37,pale,3);line(17,-10,11,-20,pale,3)
    }
    if(orn)pin(0,-29,8)
   });
   rail(-51,-25,102)
  }
 }
 function crack(x,y,k){
  local(x,y,k,()=>{
   path([[-9,0],[5,21],[-5,33],[9,43],[-4,71],[0,44],[-16,35],[-5,19]],deep,null);
   line(-8,32,11,22,deep,3)
  })
 }
 function rampart(){
  // 把左右接缝放在垛心，夯层、护木和墙脚整段横贯。
  const h=ruin?39:down?92:build?131:202;
  c.save();c.beginPath();c.scale(174/168,1);c.rect(-168,-h-42,336,h+42);c.clip();
  box(-172,-h,344,h,wash(-h,h,clay,wall,clay),null);
  for(let j=10;j<h;j+=11){
   line(-174,-j,174,-j,"#7c422e88",2);
   for(let x=-140+j%20;x<140;x+=41)line(x,-j+3,x+9,-j+3,"#ffdeab9c",2)
  }
  box(-174,-13,348,13,stone,null);
  if(!lost&&!build){
   box(-174,-h+20,348,15,ash,null);
   for(const x of [-126,-42,42,126]){
    timber(x,-h+34,x,-14,8,beam);pin(x,-h+47,4)
   }
   for(let i=-2;i<=2;i++){
    if(broken&&i===0)continue;
    box(i*84-23,-h-39,46,51,wall);box(i*84-26,-h-40,52,8,clay);
    if(Math.abs(i)===2)box(i*84-26,-h-41,52,2,ink,null)
   }
   for(const y of [-h+21,-h+37,-37])timber(-178,y,178,y,5,wood);
   if(orn)for(let i=-2;i<=2;i++)if(i||!broken)box(i*84-5,-h-20,10,20,deep)
  }
  c.restore();
  if(lost){
   if(down){timber(-80,-h+7,27,-30,10,ash);crack(11,-h,1)}
   debris(0,-h+5,129,21);return
  }
  if(broken){crack(-6,-h,broken/46);debris(-24,-7,75,14)}
  if(build||repair)rack(-19,0,156,h+27);
  if(fire){blaze(-51,-h+20,1.1);blaze(96,-h+41,.98)}
 }
 function gateway(){
  const h=ruin?24:down?63:125;
  terrace(0,0,178,h,15);
  if(lost){
   if(down)hall(0,-h,114,60,48,5,.73,true,false);
   debris(0,-h+1,126,22);timber(-76,-h,93,-h+6,11,ash);return
  }
  for(const x of [-101,0,101])local(x,0,1,()=>{
   const w=x?30:39,H=x?79:99;
   box(-w,-H,w*2,H,deep);
   if(!build){
    for(const s of [-1,1]){
     const a=s===1?2:-w+2;
     box(a,-H+4,w-4,H-4,wood);
     for(let j=1;j<=3;j++)timber(a,-H*j/4,a+w-5,-H*j/4,5,beam);
     pin(s*12,-H/2,4)
    }
   }
   timber(-w-8,-H,w+8,-H,8,wood)
  });
  hall(0,-134,128,59,51,5,.7,true,true);
  rail(-157,-126,314,17);
  if(broken)crack(55,-121,.95)
 }
 function highwork(){
  const signal=key==="beacon",engine=key==="ballista",w=signal?82:engine?118:98;
  const h=(signal?190:engine?109:130)*o.base/100;
  const top=ruin?23:down?h*.38:build?h*.74:h;
  path([[-w,0],[-w+25,-top],[w-25,-top],[w,0]],wash(-top,top,clay,wall,clay));
  for(let j=8;j<top;j+=10){
   const r=w-25*j/top-2;line(-r,-j,r,-j,"#77433188",2);
   if(signal)for(let x=-r+6;x<r-8;x+=14)line(x,-j,x+6,-j-2,pale,1)
  }
  box(-w+19,-top-4,2*w-38,8,stone);
  if(lost){
   if(down){
    timber(-w+10,-top-6,w-13,-top-27,12,ash);
    if(!signal&&!engine)local(0,-top-6,.66,()=>{c.rotate(.14);canopy(112,50,.45,false)})
   }
   debris(0,-top+1,w-21,16);debris(0,-7,w,9);return
  }
  if(engine){
   for(const a of [-1,1])timber(a*(w-11),-4,a*(w-34),-top+1,8,wood);
   timber(-w+15,-top+15,w-15,-top+15,8,wood);
   local(0,-top-3,1,()=>{
    timber(-58,0,0,-53,12);timber(58,0,0,-53,12);timber(-39,-48,51,-48,14);
    if(!build){
     timber(-104,-45,119,-96,17);timber(-25,-64,-6,-36,9);
     const bow=new Path2D("M-49-142 Q90-135 90-93 Q90-46-22-23");
     c.strokeStyle=ink;c.lineWidth=15;c.stroke(bow);
     c.strokeStyle=gold;c.lineWidth=9;c.stroke(bow);
     line(-49,-142,-73,-63,deep,4);line(-73,-63,-22,-23,deep,4);
     timber(-76,-62,131,-108,5,clay);path([[114,-113],[158,-115],[121,-98]],sky);pin(12,-73,9)
    }
   })
  }else if(signal){
   for(let i=-2;i<=2;i++)timber(i*14-14,-top,i*13+7,-top-41,9,ash);
   timber(-52,-top-19,51,-top-19,7,clay);
   if(!build&&orn&&!fire)for(let j=0;j<5;j++)dot(7*j-7,-top-43-15*j,13+3*j,"#685c5175",16);
   for(let i=0;i<4;i++)timber(-111+i*7,-4,-94+i*7,-41,6,clay)
  }else{
   hall(0,-top-12,77,77,60,3,.43,false,true);
   timber(-105,-top,105,-top,12);rail(-95,-top-8,190,23)
  }
  if(orn&&!engine){
   for(const x of [15,39])timber(x,0,x-12,-top+8,4,wood);
   for(let j=11;j<top;j+=15)timber(13-12*j/top,-j,41-12*j/top,-j,3,clay)
  }
  if(broken){crack(-27,-top+5,.48+broken/105);debris(-44,-4,35,8)}
  if(build||repair)rack(-34,0,82,top+21);
  if(fire)blaze(-12,-top-13,.93)
 }
 function obstacle(){
  if(key==="trap"){
   path([[-149,-50],[-97,-95],[91,-93],[146,-38],[102,-3],[-104,0]],wall);
   path([[-127,-48],[-91,-79],[90,-77],[120,-41],[88,-13],[-85,-11]],deep);
   if(!lost){
    for(let j=-3;j<=3;j++){
     const x=j*29,y=-25-5*Math.abs(j);
     if(broken&&j===-1)continue;
     timber(x,y,x+5,y-39,8,clay);path([[x-2,y-37],[x+6,y-65],[x+11,y-37]],pale)
    }
    if(!build)for(const x of [-93,-69,58,83])timber(x,-81,x+24,-9,6,wood);
    if(orn)for(let j=-8;j<=8;j++)line(j*14,-13,j*14+7,-29-j%3*4,"#89904a",5)
   }
  }else if(!lost){
   for(let j=-2;j<=2;j++)local(j*66,-6,1,()=>{
    if(broken&&j===0)c.rotate(.74);
    for(const s of [-1,1]){
     if(build&&s===-1)continue;
     timber(30*s,0,-32*s,-129,13,clay);
     path([[-39*s,-123],[-43*s,-156],[-25*s,-130]],pale)
    }
    pin(0,-63,9)
   });
   // 横木连续穿过格边，抵消工坊从左上到右下的整体明暗差。
   function railColor(col){
    const v=c.createLinearGradient(-183,0,183,0);
    v.addColorStop(0,tint(col,-17));v.addColorStop(.48,col);v.addColorStop(1,tint(col,col===ink?10:54));
    return v
   }
   box(-183,-71,366,20,railColor(wood),null);box(-183,-91,366,10,railColor(beam),null);
   const edge=railColor(ink);
   for(const y of [-91,-81,-71,-51])line(-183,y,183,y,edge,2);
   line(-183,-66,183,-66,railColor(clay),3);
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)line(i*66-7+4*j,-94,i*66+1+4*j,-49,gold,3)
  }
  if(lost||broken){
   if(lost&&key==="barricade"){timber(-132,-8,134,-12,9,ash);if(down)timber(-63,-8,51,-59,11,wood)}
   const count=lost?17:5;
   for(let i=0;i<count;i++){
    const x=(lost?122:42)*Math.sin(i*3.6),y=-15-(down?10:5)*Math.abs(Math.sin(i));
    timber(x-22,y,x+24,y-(down?28:8)*Math.abs(Math.cos(i*.9)),8,i%2?ash:clay)
   }
  }
  if(build||repair)rack(-25,0,72,key==="trap"?59:110);
  if(fire){blaze(23,-39,.96);blaze(-70,-43,.79)}
 }
 const drawings={hq:palace,house:dwelling,logistics:post,grainvault:storage,goldvault:storage,
  vault:furnace,workshop:administration,guild:administration,academy:administration,
  barracks:drill,rangeCamp:drill,stable:drill,wall:rampart,gate:gateway,tower:highwork,
  ballista:highwork,beacon:highwork,barricade:obstacle,trap:obstacle};
 drawings[key]()
}
// 右向牵引抛石机，长臂带皮兜，短臂下垂牵索。
function siege(){
 const {wood,roof}=o,oak="#ba7338",light="#ffe2a2",dark="#422920";
 function beam(x,y,X,Y,r,col=oak){
  line(x,y,X,Y,ink,r+4);line(x,y,X,Y,col,r);line(x-2,y-2,X-2,Y-2,light,2)
 }
 function hub(x,y,r){
  dot(x,y,r+2,ink);dot(x,y,r,wood);dot(x,y,r-6,dark);
  for(let i=0;i<10;i++)line(x,y,x+(r-5)*Math.cos(i*.628),y+(r-5)*Math.sin(i*.628),gold,3);
  dot(x,y,10,ink);dot(x,y,7,gold);dot(x,y,3,roof)
 }
 beam(-109,-59,119,-59,17,wood);
 beam(-75,-59,26,-152,12);beam(102,-59,26,-152,12);
 beam(-121,-36,130,-36,18);beam(-68,-36,13,-141,16,wood);beam(94,-36,13,-141,16,wood);
 beam(13,-141,26,-152,21,roof);
 beam(-115,-210,94,-102,12);
 for(let i=0;i<4;i++)line(77+i*5,-111+i*3,76+i*22,-44,dark,4);
 beam(76,-44,142,-44,5,wood);
 beam(-115,-212,-129,-180,3,wood);beam(-115,-212,-83,-183,3,wood);
 dot(-108,-185,17,ink);dot(-108,-185,15,roof);dot(-113,-191,7,"#99a2a1");
 path([[-139,-187],[-109,-176],[-78,-187],[-90,-164],[-122,-164]],wood);
 line(-130,-178,-96,-169,gold,3);
 hub(-84,-31,32);hub(82,-31,32);hub(14,-142,15);
 for(let j=0;j<3;j++)line(-32+j*5,-174+j*3,-39+j*5,-158+j*3,wood,4)
}
const labels={hq:"未央前殿",house:"关中里宅",grainvault:"太仓",goldvault:"五铢钱库",vault:"古荥铁官",
 logistics:"悬泉邮",barracks:"北军营",rangeCamp:"材官射圃",stable:"太仆厩",workshop:"考工室",guild:"平准署",
 academy:"太学",wall:"长安城垣",gate:"三道城门",tower:"塞垣望楼",ballista:"强弩台",beacon:"河西烽燧",
 barricade:"缚木拒马",trap:"伏桩陷坑"};
const hall="roof wood wall rise body window",rich=hall+" orn";
const options={hq:rich+" base",house:rich,grainvault:rich,goldvault:rich,vault:hall,logistics:rich,
 barracks:rich,rangeCamp:rich,stable:"roof wood wall rise body orn",workshop:rich,guild:rich,
 academy:rich,wall:"wood wall orn",gate:rich,tower:rich+" base",ballista:"roof wood wall base",
 beacon:"wood wall base orn",barricade:"wood",trap:"wood wall orn"};
registerRealm("hanchao",{name:"汉",colors:["#626963","#e1b983","#923426"],ownStages:true,labels,options,draw,siege,siegeName:"汉军抛石机"})
})();
