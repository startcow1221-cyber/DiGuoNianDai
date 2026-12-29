// 汉长安 · 试画。建筑页地址末尾加 ?hanchao=B 预览四出堂。
(()=>{
const planB=typeof location!=="undefined"&&new URLSearchParams(location.search).get("hanchao")==="B";
function draw(key,t){
 const {stage,roof,wood,wall,orn}=o,build=stage==="施工",down=stage==="坍塌",ruin=stage==="废墟";
 const fire=stage==="燃烧",repair=stage==="维修",broken=Math.max(o.damage,stage==="受损"?74:repair?58:fire?42:0);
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
  const n=Math.round(w/24);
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
  if(planB){
   // 圜水、四向渡道及亚形台基。东、西、南三面可见，北堂隐在正中高屋后。
   dot(0,-73,213,deep,99);dot(0,-73,211,stone,97);dot(0,-73,207,"#47848a",94);
   dot(0,-73,184,"#8bc2b6",81);dot(0,-73,179,clay,77);
   for(const s of [-1,1]){
    box(s*194-26,-85,52,31,stone);
    for(let j=0;j<5;j++)line(s*(177+8*j),-84,s*(177+8*j),-56,pale,2);
    for(let j=0;j<4;j++){
     const a=.93-.18*j,X=195*Math.cos(a),Y=-73+87*Math.sin(a);
     line(s*(X-7),Y,s*(X+7),Y,"#bce0c9",2)
    }
   }
   terrace(0,-53,165,31*b,26);terrace(0,-27,98,39*b,21);
   const y=-90-31*b;
   for(const side of [-1,1]){
    const x=side*108;
    for(let j=0;j<5;j++)line(x+side*j*7,-49,x+side*(j-4)*7,-16,"#92674d",1.6)
   }
   hall(0,y,79,99,64,3,.13,true,true);
   for(const s of [-1,1])hall(123*s,-60-31*b,49,44,33,3,.52,true,false);
   hall(0,-35-39*b,75,49,40,3,.49,true,true);
   stair(0,10,25,48+39*b);
   if(!ruin){
    for(const x of [-155,90])rail(x,-56,65,16);
    for(const x of [-84,42])rail(x,-29,42,15)
   }
  }else{
   // 把长轴投向右后方，让台面、殿身和三条独立正脊同时读得出来。
   const base=46*b;
   terrace(72,-116,119,base+15,18);
   hall(80,-146-base,87,53,41,5,.48,true,false);
   terrace(30,-63,152,base+7,24);
   hall(38,-82-base,115,56,40,5,.61,true,true);
   terrace(-22,-4,179,base,26);
   hall(-22,-16-base,145,65,52,7,.65,true,true);
   if(!ruin){
    rail(-187,-base-7,115);rail(28,-base-7,115);
    rail(151,-base-68,28,14)
   }
   stair(-22,7,32,base+19)
  }
 }
 function jar(x,y){
  local(x,y,1,()=>{
   path([[-7,-26],[-13,-18],[-10,-3],[-6,0],[7,0],[12,-14],[10,-22],[6,-26]],"#995237");
   dot(0,-26,9,ink,4);dot(0,-26,6,"#4c261f",2);line(-8,-19,-7,-11,"#e29b5d",3)
  })
 }
 function dwelling(){
  terrace(0,-4,141,13,53);
  hall(-32,-70,83,67,49,3,.83,false,true);
  if(!ruin){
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
  hall(-32,-95,103,76,47,5,.76,false,true);
  if(!ruin){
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
    dot(9,-10,4,deep);dot(10,-11,1,pale);dot(24,7,2,deep);timber(-8,-19,13,12,3);line(13,12,25,0,gold,3)
   });
   if(fire)blaze(29,-48,1);
   if(build)rack(-48,-26,110,82)
  }else debris(-47,-30,90,19);
  box(-151,-36,207,20,wood);timber(-155,-35,60,-35,6,clay);
  for(const x of [-141,-78,-16,46])timber(x,-12,x,-42,7);
  if(orn&&!ruin&&!down)for(let j=0;j<2;j++)local(72+j*25,-20,1,()=>{
   c.rotate(j?.22:-.1);
   for(let i=-2;i<=2;i++)box(i*4,-36,4,34,"#eebb70");
   for(const y of [-29,-11])line(-10,y,13,y,wood,4)
  })
 }
 if(key==="hq")palace();else if(key==="house")dwelling();else if(key==="logistics")post()
}
// core 检查所有键，目录以自有属性枚举。试画只把三座完成品列入目录。
const labels=Object.assign(Object.create(categories),{hq:planB?"四出明堂":"未央前殿",house:"关中里宅",logistics:"悬泉邮"});
const fieldsUsed="roof wood wall body rise window orn";
const options=Object.fromEntries(Object.keys(categories).map(key=>[key,key==="hq"?fieldsUsed+" base":fieldsUsed]));
registerRealm("hanchao",{name:"汉",colors:["#566773","#e1b983","#923426"],ownStages:true,labels,options,draw})
})();
