// 赵 · 正殿与外围木构分层。台、阶及院地不随状态漂移。
function zhaoBuilding(key,time){
 const {roof,wood,wall,stage,orn}=o,straw=o.material==='茅草',tile=straw?'#b2874c':roof;
 const hq=key==='hq',house=key==='house',safe=stage==='完工'&&!o.damage;
 const build=stage==='施工',repair=stage==='维修',fire=stage==='燃烧',down=stage==='坍塌',ruin=stage==='废墟',lost=down||ruin;
 const damage=Math.max(o.damage,repair?45:stage==='受损'?70:fire?32:0);
 const coal='#36212a',edge='#ffe0a1',oak='#9c5b35',brick='#ae8669',base=o.base/100,H=o.body/100;
 function wash(y,h,a,b){
  const v=c.createLinearGradient(0,y,0,y+h);v.addColorStop(0,a);v.addColorStop(1,b);return v
 }
 function rod(x,y,a,b,w=7,col=wood){
  line(x,y,a,b,ink,w+2.5);line(x,y,a,b,col,w);line(x-1,y-1,a-1,b-1,tint(col,46),1.6)
 }
 function cloud(x,y,r){
  dot(x,y,r,ink);dot(x,y,r*.83,gold);
  c.beginPath();c.arc(x,y,r*.55,.1,5.4);c.strokeStyle=wood;c.lineWidth=r*.31;c.stroke();dot(x,y,r*.2,wood)
 }
 function terrace(y,w,h,stairs){
  const k=Math.min(12,h*.26),top=y-h;
  path([[-w,y],[-w+k,top],[w-k,top],[w,y]],wash(top,h,'#967258','#d1a477'));
  for(let i=5;i<h;i+=6){
   line(-w+k+1,top+i,w-k-1,top+i,'#53342266');
   for(let j=-w+k+6+i%13;j<w-k-12;j+=27)line(j,top+i+2,j+7,top+i+2,'#ffdf9759',1.5)
  }
  box(-w-2,y-5,w*2+4,7,'#836458');
  box(-w+k-4,top-4,2*(w-k+4),7,brick);
  path([[-w+k-4,top-4],[-w+k+22,top-17],[w-k-22,top-17],[w-k+4,top-4]],'#deb581');
  line(-w+k-2,top-4,w-k+2,top-4,edge,2);
  if(!stairs)return;
  const n=Math.ceil(h/5);
  for(let j=0;j<n;j++){
   const r=stairs+j*2,b=top-5+j*(h+8)/n;
   box(-r,b,r*2,(h+8)/n,'#b59778');line(-r,b,r,b,edge,2)
  }
  both(()=>rod(stairs+5,top-5,stairs+n*2+6,y+3,7,'#c9a07b'))
 }
 function rail(x,y,w,h,chest=false){
  const n=Math.ceil(w/(chest?45:26)),d=w/n;
  for(let i=0;i<=n;i++){
   if(lost&&i%3===0)continue;
   const a=x+i*d;rod(a,y,a,y-h-4,chest?7:4,chest?oak:wood);
   if(!lost)dot(a,y-h-4,chest?4:3,edge,1.6);
   if(i<n&&!lost&&orn&&!chest){
    line(a,y-3,a+d,y-h,wood,3);line(a,y-h,a+d,y-3,wood,3)
   }
  }
  if(!lost)for(const v of [h,h*.35])rod(x,y-v,x+w,y-v,chest?6:4,chest?oak:wood)
 }
 // 四坡屋面。瓦垄向檐口展开，两端斜脊压住侧坡。
 function canopy(y,w,r){
  const h=r*o.rise/100,a=w*.51,b=y-h;
  if(build){
   for(let i=-4;i<=4;i++)rod(i*w/4,y,i*a/4,b,4,oak);
   rod(-a,b,a,b,6);return
  }
  const upper=tint(tile,25),low=tint(tile,-31);
  const eave=x=>y-8*Math.pow(Math.abs(x/w),3);
  const pitch=[[-w,y-8],[-a,b],[a,b],[w,y-8]];
  for(let i=10;i>=-10;i--)pitch.push([i*w/10,eave(i*w/10)]);
  path(pitch,wash(b,h,upper,low),ink,2.4);
  const n=Math.round(w/(straw?4.5:9));
  for(let i=-n+1;i<n;i++){
   const x=i*w/n,t=eave(x),v=i*a/n;
   line(v,b,x,t,low,straw?1.4:3.8);line(v+1,b,x+1,t,straw&&i%3?'#dab370':upper,straw?1:1.8);
   if(!straw){
    dot(x,t,4.4,ink,3.7);dot(x,t-1,3,tint(tile,37),2.3);
    if(orn&&i%4===0)cloud(x,t,4)
   }else line(x,t-6,x+1,t+Math.abs(i*7%5),i%3?'#c69752':'#f5d183',2)
  }
  for(let j=1;j<4;j++)for(let i=-10;i<10;i++){
   const u=j/4;
   line(i*(a+(w-a)*u)/10,b+(eave(i*w/10)-b)*u,(i+1)*(a+(w-a)*u)/10,b+(eave((i+1)*w/10)-b)*u,straw?'#6e442eaa':'#2d1a263d',straw?2:1)
  }
  both(()=>{
   rod(a-2,b,w,y-8,6,upper);
   if(!straw&&orn){box(a-5,b-9,9,12,tile);cloud(a,b-4,5)}
  });
  rod(-a-3,b-1,a+3,b-1,straw?9:7,straw?oak:tile);
  if(straw)for(let j=-a+8;j<a;j+=19)line(j,b-5,j+3,b+4,'#ebc985',3);
 }
 function hall(x,y,w,h,r,bays,open=false,door=false){
  local(x,y,1,()=>{
   const t=-h*H,d=2*w/bays;
   if(!build){
    box(-w,t,2*w,-t,open?coal:wash(t,-t,tint(wall,-74),wall));
    for(let i=0;i<bays;i++){
     const a=-w+d*(i+.5),gate=door&&i===(bays-1)/2;
     const wide=gate?Math.min(.94,o.door*.007)*d:d*.67;
     if(open){box(a-d*.41,t+8,d*.82,-t-10,'#50312b');continue}
     const bottom=gate?0:t*.23;
     box(a-wide/2,t*.81,wide,bottom-t*.81,gate?wood:coal);
     for(let j=1;j<(gate?6:o.window+1);j++){
      const z=a-wide/2+j*wide/(gate?6:o.window+1);
      line(z,t*.79,z,bottom,gate?ink:tint(wood,65),gate&&j===3?3:2)
     }
     if(!gate)line(a-wide/2,t*.45,a+wide/2,t*.45,wood,3);
     else for(const s of [-1,1])cloud(a+s*wide*.17,t*.35,3.6)
    }
    box(-w,t,2*w,14,'#311a255c',null)
   }
   for(let j=0;j<=bays;j++){
    const a=-w+j*d;
    box(a-7,-6,14,7,'#c2a689');rod(a,-6,a,t+2,9);
    box(a-8,t+6,16,6,wood);box(a-12,t+1,24,6,tint(wood,25));
    if(orn)line(a-5,t+11,a+5,t+11,gold,2)
   }
   box(-w-12,t-9,2*w+24,11,coal);
   rod(-w-10,t,w+10,t,10);line(-w-10,t+3,w+10,t+3,gold,2);
   for(let i=0;i<=bays;i++){
    const a=-w+i*d;rod(a-12,t+4,a+12,t+4,4,tint(wood,25));
    if(orn)cloud(a,t+2,4.5)
   }
   canopy(t-5,w+19,r);
   if(!build&&damage&&w>=48){
    const dx=w*(x<0?-.38:.39),q=Math.min(1,w/90)*Math.sqrt(damage/70);
    local(dx,t-2,q,()=>{
     path([[-43,9],[-31,-9],[-34,-18],[-14,-23],[-5,-37],[11,-27],[32,-29],[23,-14],[41,6],[26,14],[9,10],[-9,28],[-20,11]],'#2d1c1a');
     for(const j of [-18,0,18])rod(j,-19,j-7,j===0?16:6,4,'#9b6241')
    });
    heap(dx,-2,34*q,tile)
   }
  })
 }
 function palace(){
  const y=-36*base;
  terrace(1,190,-y,39);
  terrace(y-6,109,51*base,29);
   if(lost){
    wreck(0,y-51*base-12,91,-.22);
    wreck(-138,y-(down?25:11),43,.31);wreck(127,y-(down?20:10),49,-.16);
    wreck(-100,y-7,62,-.12);wreck(110,y-8,63,.26);return
   }
   const floor=y-51*base-14;
   hall(0,floor,81,69,44,3,false,true);
   hall(0,floor-69*H-24*o.rise/100,60,40,43,3);
   if(!build)rail(-65,floor-69*H-24*o.rise/100,130,13);
   for(const s of [-1,1]){
    hall(139*s,y-16,35,53,37,1,true);
    hall(108*s,y-6,58,32,28,3,true);
    rail(s<0?-169:51,y,118,15)
   }
   ignite(0,floor-6,77);ignite(53,floor-69*H+10,56);
   ignite(-108,y-19,51);ignite(148,y-20,38)
 }
 function jar(x,y,s){
  local(x,y,s,()=>{
   path([[-10,-29],[-9,-23],[-17,-17],[-11,-2],[0,0],[12,-2],[16,-18],[8,-23],[10,-29]],'#ac5534');
   dot(0,-29,12,coal,4);line(-12,-16,11,-16,gold,3);line(-11,-12,-8,-6,'#efb777',2)
  })
 }
 function hay(x,y,s){
  local(x,y,s,()=>{
   path([[-24,-2],[-11,-32],[-21,-59],[2,-69],[21,-57],[12,-33],[24,-3],[1,1]],'#c28c42');
   for(let i=-4;i<=4;i++)line(i*4,-5,i*2,-34,i%2?'#ffdc80':'#955326',2);
   for(let i=-4;i<=4;i++)line(i*2,-34,i*4,-52-Math.abs(i*5%10),i%2?'#f5cd6b':'#955326',2);
   rod(-12,-29,12,-30,5,oak)
  })
 }
 function pony(x,y,s,hide){
  local(x,y,s,()=>{
   path([[-29,23],[-27,-21],[-14,-48],[7,-59],[11,-75],[17,-57],[31,-70],[28,-51],[42,-20],[34,-10],[15,-13],[4,-25],[7,25]],hide);
   path([[-31,-15],[-29,-44],[-12,-59],[13,-59],[18,-47],[-4,-45],[-18,-24]],coal);
   path([[18,-52],[26,-48],[33,-25],[25,-26]],edge,null);
   dot(32,-20,11,'#d29969',8);dot(36,-20,2,coal);dot(14,-40,4,ink);dot(15,-41,1.6,edge);
   rod(1,-48,22,-20,3);rod(22,-20,37,-29,3);cloud(22,-20,4)
  })
 }
 function yard(){
  terrace(8,house?157:183,14,0);
  if(house){
   if(!lost){
    hall(19,-43,105,79,59,3,false,true);
    hall(-89,-20,49,53,46,1,false,true);
    box(-60,-33,122,22,wall);rod(-64,-34,65,-34,6,oak);
    for(let j=0;j<4;j++)box(62,-36+j*7,58,9,'#b39676');
    dot(91,-36,30,ink,8);dot(91,-36,26,'#664637',6);
    for(let i=0;i<3;i++)line(72+16*i,-32,72+16*i,-12,ink,1.4);
    for(const x of [65,116])rod(x,-35,x,-90,5,oak);
    rod(58,-85,123,-85,6,oak);line(92,-85,92,-43,ink,3);
    box(86,-62,12,16,tint(wood,34));hay(-104,-7,.94);hay(-68,-8,.72);
    rail(-142,-3,91,20,true);
    jar(41,-6,1.13);jar(15,-7,.75)
    ignite(19,-46,65);ignite(-105,-32,62);ignite(84,-43-72*H,53)
   }else{wreck(27,-16,103,.16);wreck(-91,-17,58,-.37);box(62,-24,58,15,brick);dot(91,-24,29,ink,6);jar(41,-8,.7)}
  }else{
   if(!lost){
    hall(-17,-53,135,94,51,4,true);
    box(-156,-68,279,30,oak);
    for(let i=0;i<18;i++)line(-152+15*i,-66,-152+15*i,-40,ink,1.4);
    rail(-158,-44,280,38,true);
    if(!build){
     if(safe){pony(-119,-78,.78,'#db9758');pony(-33,-76,-.87,'#a85b39')}
     rod(-155,-75,3,-75,8,oak);
     hay(78,-53,1.1);hay(109,-55,.91)
    }
    if(safe){
     path([[4,-6],[-5,-49],[17,-78],[42,-68],[61,-7]],'#a65a33');
     pony(34,-48,1.24,'#d68c45')
    }
    for(const y of [-12,-35]){
     rod(-172,y,-158,y-47,6,oak);rod(166,y,124,y-47,6,oak)
    }
    hay(-117,-7,.89);hay(-150,-6,.69);
    ignite(90,-66,77);ignite(-124,-18,58);ignite(-59,-53-85*H,68)
   }else{wreck(-48,-11,113,-.19);wreck(97,-12,44,.47)}
   rail(-173,-6,107,38,true);rail(-14,-6,182,38,true);
   path([[84,-32],[154,-32],[145,-8],[92,-8]],oak);
   path([[84,-32],[93,-41],[155,-41],[154,-32]],'#859892');
   rod(86,-30,152,-30,4)
  }
 }
 // 火源和坍塌位置由每座建筑传入，屋外设施只落木石。
 function ignite(x,y,h,lit=fire){
  if(!lit)return;
  local(x,y,h/60,()=>{
   const t=4*time+x*.07;
   for(let j=0;j<4;j++)dot(5*j+5*Math.sin(t+j),-47-j*12,11+j*2,'#30232850',14+j*2);
   const glow=c.createRadialGradient(0,-18,1,0,-18,42);
   glow.addColorStop(0,'#ff8413c2');glow.addColorStop(1,'#ff651500');dot(0,-18,42,glow);
   for(const [a,r,b,k] of [[-14,10,40,'#d63b16'],[15,8,34,'#df4019'],[0,15,61,'#ff761d'],[1,9,37,'#ffdc59'],[-4,5,19,'#fff6bc']]){
    const v=Math.sin(t+a),tip=a+v*9;
    c.beginPath();c.moveTo(a-r,-3);c.bezierCurveTo(a-r*1.8,-b*.5,tip+7,-b*.6,tip,-b+6*v);
    c.bezierCurveTo(tip+18,-b*.62,a+r*1.8,-b*.23,a+r,-3);c.quadraticCurveTo(a,7,a-r,-3);c.fillStyle=k;c.fill()
   }
  })
 }
 function heap(x,y,w,col=wood){
  local(x,y,w/35,()=>{
   path([[-34,1],[-23,-10],[-4,-18],[19,-13],[34,0]],'#49322c');
   for(let i=0;i<10;i++)local((i%4-1.5)*15+(i>=8?13:0),-4-Math.floor(i/4)*6,.75,()=>{
    c.rotate(.56*Math.sin(i*13+x));box(-11,-5,22,9,i%3?col:'#6c412b');line(-9,-3,8,-3,tint(col,48),2)
   })
  })
 }
 function wreck(x,y,w,tilt,roofed=true){
  local(x,y,1,()=>{
   const r=down?1:.34;
   path([[-w*.87,1],[-w*.41,-22*r],[0,-29*r],[w*.52,-18*r],[w*.86,1]],'#6c4733');
   for(const i of [-.7,.14,.73])rod(w*i,0,w*i+tilt*23,-(30+23*Math.sin(x+i*6))*r,8,'#56342c');
   if(down&&roofed)local(0,-w*Math.abs(tilt)-6,1,()=>{c.rotate(tilt);canopy(0,w,Math.min(w*.48,34))});
   rod(-w*.89,-6,w*.8,-10-r*19,8,'#6b4133');
   heap(w*.24,-1,w*.42,roofed?tile:wood);heap(-w*.53,1,w*.29,wood)
  })
 }
 const tanWood='#c2874a',woolWood='#dfa765';
 function wheel(x,y,r){
  local(x,y,r/34,()=>{
   for(let j=0;j<5;j++){c.rotate(Math.PI/5);rod(0,-32,0,32,4,oak)}
   for(const [w,col] of [[11,ink],[7,oak],[2,'#dfaa62']]){
    c.beginPath();c.arc(0,0,30,0,7);c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
   cloud(0,0,10)
  })
 }
 // 空场的训练设施均有单独残件，木人保留头、肩、双臂和立柱。
 function training(){
  const field=key==='rangeCamp';
  terrace(5,180,20,0);
  if(!lost)path([[-160,-19],[-142,-61],[146,-61],[161,-19]],'#bb9064');
  if(lost){
   wreck(field?86:-30,-21,field?64:113,field?.23:-.21);
   if(field)for(const x of [-123,-62]){
    dot(x,-22,29,'#704024',13);dot(x,-24,21,'#dcb563',10);dot(x,-25,10,wood,5)
   }else{rod(35,-13,122,-29,13,oak);dot(130,-33,13,oak);rod(80,-38,95,-6,8,oak)}
   return
  }
  if(field){
   hall(91,-56,54,59,42,1,true);
   for(const x of [-122,-39,44]){
    rod(x-19,-15,x,-96,6);rod(x+19,-15,x,-96,6);
    for(const [r,col] of [[41,ink],[38,'#c5984c'],[31,edge],[25,wood],[16,edge],[8,'#ad4023']])dot(x,-84,r,col);
    if(orn)for(let i=0;i<20;i++)dot(x+34*Math.cos(i*.314),-84+34*Math.sin(i*.314),2,'#885532')
   }
   for(let i=0;i<5;i++)rod(103+7*i,-29,95+12*i,-87-(i%3)*7,3,edge);
   box(94,-55,56,33,wood);rod(91,-51,153,-51,5,oak);
   ignite(-123,-59,61);ignite(102,-85,55)
  }else{
   hall(-36,-48,104,78,53,3,false,true);
   for(let j=0;j<5;j++){
    const x=81+16*j;rod(x,-36,x,-137-j%2*15,5,oak);
    path([[x-7,-136-j%2*15],[x,-165-j%2*15],[x+7,-136-j%2*15]],'#acb5b1')
   }
   rod(74,-93,153,-93,8);
   for(const x of [-112,-16,83]){
    rod(x,-17,x,-85,12,oak);rod(x-28,-68,x+28,-68,10,oak);
    rod(x-28,-68,x-34,-52,8,oak);rod(x+28,-68,x+34,-82,8,oak);
    box(x-15,-78,30,42,oak);
    for(const y of [-69,-63,-57,-51])line(x-14,y,x+14,y,edge,3);
    dot(x,-94,15,ink);dot(x,-94,13,'#d39a59');line(x-10,-95,x+10,-95,wood,4);
    rod(x-14,-17,x+14,-17,6)
   }
   ignite(-36,-65,63);ignite(95,-76,49);ignite(-119,-104,55)
  }
 }
 function granary(){
  terrace(5,169,14,0);
  for(const x of [-79,79]){
   for(const a of [-44,0,44])rod(x+a,-12,x+a,-55,10,oak);
   rod(x-67,-51,x+67,-51,10);
   if(lost){wreck(x,-52,68,x<0?-.32:.16);continue}
   hall(x,-57,57,89,45,1,false,true);
   for(let j=0;j<4;j++)rod(x-56,-68-j*19,x+56,-68-j*19,4,oak)
  }
  if(!lost){
   path([[-97,-56],[-62,-56],[-30,-5],[-86,-5]],tanWood);
   for(let j=0;j<6;j++)rod(-95+j*2,-53+j*9,-59+5*j,-53+j*9,4,oak);
   hay(68,-8,.8);hay(118,-8,1.08);ignite(114,-32,65);ignite(-79,-97,83)
  }else{heap(68,-12,47,'#d4a451');heap(-51,-10,29,tanWood)}
 }
 function money(x,y,s){
  local(x,y,s,()=>{
   path([[-8,-35],[8,-35],[8,-22],[26,-15],[28,27],[8,27],[3,6],[-4,6],[-10,27],[-28,27],[-25,-15],[-8,-22]],gold);
   line(-17,-11,-19,19,edge,4);line(16,-11,19,19,edge,4);dot(0,-26,3,coal)
  })
 }
 function market(){
  const horses=key==='guild';
  terrace(5,181,15,0);
  if(!lost)path([[-164,-14],[-154,-52],[145,-52],[167,-14]],'#b28b67');
  if(horses){
   if(lost){wreck(-58,-24,111,.19);rod(70,-14,133,-39,9);money(66,-20,.46);return}
   hall(-57,-50,101,56,41,3,true);
   if(safe){pony(-121,-58,.91,'#bd6841');pony(-43,-59,-.81,'#e3a05c')}
   rail(-158,-22,159,42,true);
   rod(115,-13,115,-177,12);rod(53,-159,149,-159,8);
   for(const x of [69,141]){
    rod(x,-155,x,-133,3,oak);box(x-19,-135,38,60,wood);money(x,-105,.58)
   }
   rod(35,-16,35,-85,9);rod(35,-67,114,-67,7);
   for(let j=0;j<3;j++){
    c.beginPath();c.ellipse(54+j*9,-49,14,24,.2,0,7);c.strokeStyle=gold;c.lineWidth=4;c.stroke()
   }
   ignite(-137,-71,62);ignite(119,-83,47)
  }else{
   for(const x of [-96,96]){
    if(lost){wreck(x,-22,71,x<0?.29:-.19);continue}
    hall(x,-37,64,78,47,2,true);box(x-59,-61,118,37,wood);
    for(let j=0;j<3;j++)jar(x-32+j*31,-61,.75+(j%2)*.28)
   }
   if(lost){money(0,-20,.7);return}
   rod(0,-25,0,-205,10);rod(-44,-194,44,-194,8);
   box(-34,-185,68,82,wood);money(0,-141,1.05);
   rod(-54,-82,54,-82,6,oak);
   for(const x of [-43,43]){
    line(x,-80,x-16,-49,ink,3);line(x,-80,x+16,-49,ink,3);
    path([[x-23,-50],[x+23,-50],[x+13,-40],[x-14,-40]],gold)
   }
   box(-60,-32,120,22,oak);money(-24,-26,.41);
   rod(4,-22,35,-25,5,gold);cloud(41,-26,6);
   ignite(95,-64,67);ignite(-112,-99,54)
  }
 }
 function pasture(){
  terrace(4,179,12,0);
  if(!lost)path([[-165,-11],[-153,-52],[157,-52],[163,-10]],'#b3a461');
  if(lost){wreck(-94,-21,65,-.34);heap(113,-13,39,'#be8c47')}
  else{
   hall(-95,-45,58,61,44,2,true);
   rail(-18,-48,173,48,true);
   for(let i=0;i<3;i++)hay(-130+i*35,-15,i===1?1.46:1);
   ignite(-83,-29,74);ignite(-127,-86,51)
  }
  rail(-163,-8,119,33,true);rail(5,-7,157,33,true);
  if(safe)local(50,-9,.9,()=>{
   dot(-3,-1,64,'#38232946',5);
   // 牧马。鬐甲到腰背稍下凹，肩胸和颈下共用一条曲线。
   const hair='#38212b',hide='#cb6e37',sock='#ffe1aa';
   function shape(d,fill,stroke=ink,w=2.2){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
   }
   // 远侧两腿错开，飞节后突，蹄尖向前。
   shape('M-42-50Q-34-32-31-23L-26-11L-27-5H-18L-22-15L-22-29L-17-46Z','#87412b');
   shape('M23-45Q24-30 38-25L46-11L45-6H54L52-14L46-27L35-48Z','#88422a');
   shape('M-27-8L-20-9L-14-4V-2H-28ZM46-9L52-10L59-5V-2H44Z',hair);
   // 尾根拱起，束结下垂。
   shape('M-43-72C-65-79-72-63-70-46C-69-35-80-29-84-22L-76-25L-77-18Q-54-31-60-45Q-62-62-43-61Z',hair);
   shape('M-67-52Q-66-70-51-70M-64-38Q-63-33-70-28',null,'#995245',2.6);
   shape('M-72-47L-59-45L-60-38L-72-40Z',gold);
   // 近侧前后腿、圆臀、颈背和头部为一个闭合外形。
   shape('M-53-44C-60-63-48-82-29-78Q-3-72 15-81C34-92 42-104 62-96L72-93L81-83L95-66Q98-58 91-55L84-54L70-63Q62-61 57-69L52-71Q43-61 43-54Q43-45 34-39L32-28Q34-23 31-20L29-11L32-6L23-4L23-12L24-22Q22-26 24-30L22-40Q5-32-23-43L-38-30Q-42-23-43-18L-44-10L-41-6L-50-4L-51-11L-48-21L-48-28L-43-35Q-50-36-53-44Z',wash(-90,61,'#ec9550','#b0522b'));
   shape('M-46-37Q-29-51-32-66Q-25-58-29-50Q-5-42 20-46Q12-58 29-68Q19-53 30-42Q5-33-23-44L-39-30L-43-24L-46-28L-41-36Z','#9a442a',null);
   shape('M-47-62Q-41-76-23-72L-35-69ZM19-73Q33-89 50-87L38-83Z','#ffbe73',null);
   shape('M24-18L30-20L28-11L31-5L24-4ZM-49-16L-44-18L-45-10L-42-5L-49-4Z',sock,null);
   shape('M-51-7L-44-8L-38-3V0H-52ZM23-7L31-8L36-2L35 0H22Z',hair);
   // 短鬃、双耳、额白与柔软口鼻。
   c.translate(0,-5);
   shape('M9-76Q28-84 37-93Q51-102 65-92L56-85L45-86L35-80L36-85L21-75L22-79Z',hair);
   shape('M57-89Q52-99 55-109L65-94L77-104L74-88',hide);
   shape('M52-84Q57-97 71-93L82-82L71-83L66-87L59-82Z',hair);
   shape('M72-87L79-79L90-64L85-62L74-77Z',sock,null);
   shape('M83-62L92-64Q103-55 92-50L84-49L79-54Z','#e4a76b');
   dot(70,-75,4.2,hair);dot(71,-76,1.6,'#fff6de');dot(92,-58,2.5,hair,1.8);
   line(84,-53,89,-52,ink,2);
   shape('M34-86Q43-94 52-94',null,'#864546',2);
  })
 }
 function supply(){
  terrace(5,183,16,0);
  if(!lost)box(-97,-54,246,31,tanWood);
  if(lost){wreck(34,-21,123,.19);wheel(-102,down?-37:-26,down?30:20);rod(-76,-25,97,-12,8);return}
  hall(30,-49,118,61,50,3,true);
  for(const x of [60,105])for(let j=0;j<(x===60?2:3);j++){
   box(x,-37-j*25,41,26,tanWood);line(x,-37-j*25,x+41,-11-j*25,wood,4)
  }
  wheel(-122,-54,35);
  for(const a of [-1,1])rod(-114,-61,81,-15+9*a,7,oak);
  path([[-156,-117],[-39,-117],[-54,-56],[-145,-56]],tanWood);
  for(let i=0;i<4;i++)rod(-148+i*31,-114,-142+i*28,-58,5);
  rod(-160,-116,-36,-116,8);rod(-151,-61,-49,-61,9);wheel(-93,-53,49);
  ignite(-98,-91,67);ignite(115,-72,54)
 }
 function forge(){
  terrace(5,179,14,0);
  if(!lost)box(-11,-41,162,24,wood);
  if(lost)wreck(65,-19,94,-.23);
  else hall(71,-38,81,84,41,3,true);
  const h=lost?(down?112:54):183*H;
  local(-79,-9,1,()=>{
   path([[-75,0],[-65,-h*.68],[-43,-h],[42,-h],[62,-h*.62],[72,0]],wash(-h,h,tint(wall,-54),'#7c3f2f'));
   for(let j=1;j<6;j++)rod(-69+j*4,-j*h/6,69-j*4,-j*h/6,4,'#5a3a32');
   dot(0,-h,46,ink,12);dot(0,-h,39,lost?coal:'#eb6c25',8);
   box(-26,-40,52,40,coal);
   if(!lost&&!build){ignite(0,-6,36,true);ignite(0,-h,43,true)}
  });
  if(!lost){
   rod(-19,-39,34,-33,14,'#7d6962');box(31,-55,105,38,oak);
   for(let i=0;i<4;i++)rod(42+i*17,-49,42+i*17,-21,4);
   rod(86,-38,158,-38,5);ignite(79,-51,72);ignite(140,-86,56)
  }
 }
 function school(){
  terrace(1,170,47,34);
  if(lost){wreck(-14,-57,114,-.2);wreck(113,-52,35,.33,false);return}
  hall(0,-64,123,89,50,5,true);
  box(-61,-137,122,59,wall);
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)dot(i*21+j*3,-123+14*j,4,j===1?wood:coal);
  rod(-66,-139,66,-139,5);rod(-66,-80,66,-80,5);
  rail(-150,-48,101,32);rail(49,-48,101,32);
  box(-42,-78,84,13,tanWood);rod(-31,-66,-31,-55,7);rod(31,-66,31,-55,7);
  ignite(-92,-80,67);ignite(13,-128,57)
 }
 // 墙段正对镜头。成图两端均为实心垂直面，边线在裁切框外。
 function rampart(){
  const h=lost?(down?92:36):build?106:186;
  c.save();c.beginPath();c.rect(-135,-h,270,h);c.clip();
  box(-138,-h,276,h,wash(-h,h,tint(wall,-27),tint(wall,-79)));
  for(let j=7;j<h;j+=9){
   line(-138,-j,138,-j,'#552e2666',2);
   for(let x=-114+j%23;x<118;x+=29)line(x,-j+3,x+9,-j+3,'#fff8c353',2)
  }
  for(let j=0;j<3;j++){
   const x0=-135-(j%2)*22.5;
   for(let x=x0;x<135;x+=45)box(x,-15*(j+1),45,15,j===1?'#957665':'#a68870');
  }
  if(!lost){
   box(-138,-h+4,276,35,tint(wall,-46));
   for(let j=-2;j<=2;j++){
    const x=j*54;
    box(x-22,-h,44,33,wall);box(x-23,-h,46,7,tint(wall,18));
    box(x-4,-h+10,8,18,coal);rod(x,-h+42,x,-h+62,8)
   }
   for(const y of [-h+33,-h+54])rod(-145,y,145,y,8);
   if(orn)for(const x of [-81,0,81])cloud(x,-h+45,10)
  }
  if(damage||lost){
   local(-19,-h,1,()=>{
    const d=lost?h*.66:damage*.91;
    path([[-51,-5],[46,-5],[23,d*.51],[7,d*.45],[-9,d],[-18,d*.61],[-31,d*.55]],'#51382d');
    rod(-49,9,9,d*.64,8,'#56332a')
   });
   heap(-22,-5,44,brick)
  }
  if(lost){rod(-111,-h*.87,-51,-19,10);heap(66,-8,47,brick)}
  c.restore();ignite(-50,-h+55,79);ignite(67,-h+43,53)
 }
 function pass(){
  const y=-122*H;
  both(()=>{
   path([[46,0],[46,y],[156,y],[177,0]],wash(y,-y,wall,tint(wall,-52)));
   for(let i=1;i<6;i++)line(54,y*i/6,168-i*3,y*i/6,'#74544688',2);
   box(42,y-9,119,12,wood);box(44,-19,132,19,brick);
   if(!lost){
    rod(50,-4,50,y,11);rod(144,-17,144,y,9);
    for(const x of [82,112])box(x-5,y+19,10,26,coal);
    if(orn)cloud(98,-40,15)
   }
  });
  if(lost){wreck(-95,y-4,65,.28,false);wreck(97,y-4,59,-.2,false);wreck(-14,-14,73,-.14);return}
  box(-44,y,88,-y,coal);
  both(()=>{
   path([[44,y],[21,y+19],[21,-12],[44,0]],wood);
   for(let j=1;j<=3;j++)line(25,j*y/4,43,j*y/4,oak,6)
  });
  rod(-161,y,161,y,12);hall(0,y-11,90,67,55,3,false,true);
  rail(-151,y-4,302,23);ignite(0,y-23,62);ignite(-54,-51,69)
 }
 function tower(){
  terrace(3,123,79,21);
  if(lost){wreck(-7,-87,92,-.18);return}
  hall(0,-84,60,96,40,3,false,true);
  terrace(-84-84*H,91,15,0);
  hall(0,-108-84*H,73,57,52,3,true);
  rail(-85,-101-84*H,170,26);
  for(const x of [-47,0,47])box(x-6,-151-84*H,12,18,coal);
  ignite(-44,-103-84*H,66);ignite(34,-100,57)
 }
 function battery(){
  terrace(2,151,76,36);
  if(lost){wreck(-26,-80,92,.12,false);rod(-98,-83,114,-97,10);return}
  rail(-140,-79,68,26);rail(76,-79,62,26);
  rod(-54,-81,-5,-137,12);rod(46,-81,-5,-137,12);
  local(-9,-133,1,()=>{
   c.rotate(-.36);
   // 转座局部坐标中箭沿 +X，两弓梢同 X，弓弦回到机牙。
   rod(-94,0,110,0,17);
   for(const s of [-1,1]){
    path([[54,0],[42,s*43],[12,s*76],[-4,s*84]],null,ink,13);
    path([[54,0],[42,s*43],[12,s*76],[-4,s*84]],null,oak,9);
    rod(-4,s*84,-73,-9,3,edge);rod(6,s*79,-7,s*84,6,gold)
   }
   rod(-74,-9,123,-9,5,edge);
   path([[112,-20],[146,-9],[112,2]],'#b4bab1');
   box(-79,-18,11,30,wood);cloud(0,0,16)
  });
  if(damage){
   local(-42,-116,damage/70,()=>{
    path([[-13,1],[-2,-15],[2,-6],[11,-12],[2,8],[0,3],[-8,12]],coal);
    rod(-1,2,-32,26,7,'#65392b');heap(-29,39,21,wood)
   })
  }
  ignite(-63,-99,60);ignite(86,-157,51)
 }
 function signal(){
  terrace(0,126,57,22);terrace(-63,81,70,0);
  if(lost){wreck(4,-138,66,-.12,false);heap(-94,-56,24,wood);return}
  for(const x of [-46,46])rod(x,-141,x,-192,9);
  for(let j=0;j<4;j++)rod(-49,-144-j*11,49,-144-j*11,8,oak);
  for(let j=-2;j<=2;j++)rod(j*15,-181,j*18,-201+Math.abs(j*9),6,tanWood);
  hay(-94,-59,.67);hay(94,-59,.77);
  if(!build)ignite(0,-176,fire?86:48,true);
  ignite(-89,-65,56);ignite(80,-64,68);
  if(damage){heap(39,-138,24,wood);rod(12,-162,69,-137,7)}
 }
 function obstacle(){
  if(key==='trap'){
   path([[-152,-49],[-105,-99],[80,-108],[156,-68],[124,-9],[-80,0]],tint(wall,-75));
   path([[-128,-51],[-83,-89],[79,-95],[138,-68],[107,-24],[-63,-15]],coal);
   if(!lost)for(let j=-2;j<=2;j++)local(43*j,-29,1,()=>{
    const h=j===1&&damage?29:61+12*(j%2);
    path([[-10,0],[5,-h],[13,1]],wood);path([[1,-h+18],[5,-h],[9,-h+17]],edge)
   });
   if(!build&&!lost)for(let j=-7;j<=7;j++){
    if(damage&&j>=-2&&j<=2)continue;
    const x=j*18;rod(x-14,-46+Math.abs(j),x+15,-15-Math.abs(j),7,'#c29154');
    rod(x,-86,x+14,-97,6,woolWood)
   }
   if(lost){wreck(-29,-24,70,.12,false);heap(90,-28,30,tanWood)}
   ignite(-93,-26,47);ignite(86,-74,49)
  }else{
   if(lost){wreck(-61,-14,87,.22,false);wreck(79,-12,59,-.37,false);return}
   for(const y of [-32,-60]){box(-178,y-6,356,12,ink,null);box(-178,y-4,356,8,woolWood,null)}
   for(const x of [-119,-39,41,121])local(x,-5,1,()=>{
    for(const s of [-1,1])local(0,0,s,()=>{
     if((damage||build)&&x===41&&s===1)return;
     rod(-29,0,24,-104,15);path([[16,-109],[34,-127],[32,-101]],edge)
    });
    rod(-13,-45,14,-59,8,woolWood);rod(-13,-59,14,-45,6,woolWood)
   });
   if(damage){rod(21,-3,86,-25,11);heap(34,-6,25,wood)}
   ignite(-118,-48,51);ignite(43,-42,69)
  }
 }
 const draw={hq:palace,house:yard,stable:yard,barracks:training,rangeCamp:training,grainvault:granary,
  goldvault:market,guild:market,vault:pasture,logistics:supply,workshop:forge,academy:school,
  wall:rampart,gate:pass,tower,ballista:battery,beacon:signal,barricade:obstacle,trap:obstacle};
 draw[key]();
 if(lost)return;
 // 修架宽度和落脚点随台面及破口调整。障碍物只绑扎，不搭屋架。
 if(key==='barricade'||key==='trap'){
  if(repair||build)for(let i=0;i<4;i++)rod(-55,-6-i*6,37,-11-i*6,5,tanWood)
 }else if(build||repair){
  const [x,y,h]=({hq:[-19,-48,164],stable:[-119,-8,150],house:[-115,-10,104],tower:[-42,-81,161],
   gate:[-68,-122*H,98],beacon:[-51,-66,114],ballista:[-69,-81,81],wall:[-77,-4,175],
   rangeCamp:[52,-25,97],workshop:[35,-19,99],vault:[-157,-12,91]})[key]||[-116,-12,121];
  for(let j=0;j<3;j++){
   const a=x+j*46;
   rod(a,y,a,y-h,5,oak);
   if(j)for(let k=1;k<=3;k++){
    const b=y-k*h/3;
    rod(a-46,b,a,b,5,tanWood);rod(a-46,b+h/3,a,b,3,oak)
   }
  }
  for(let j=0;j<3;j++)rod(x+54,y-j*6,x+112,y-j*6,5,tanWood)
 }
}
registerRealm('zhao',{name:'赵',colors:['#4c4654','#ead1a1','#853d29'],draw:zhaoBuilding,ownStages:true,
  labels:{hq:'邯郸王宫',house:'漳水民舍',stable:'原阳马厩',barracks:'百金营',grainvault:'代粟仓',goldvault:'布币市',
   vault:'北牧场',logistics:'辎车院',rangeCamp:'彀士场',workshop:'邯郸铁坊',guild:'马市',academy:'丛台讲武堂',
   wall:'阴山塞垣',gate:'高阙塞',tower:'边候楼',ballista:'塞上弩台',beacon:'代北烽燧',barricade:'系木拒马',trap:'覆草陷坑'},
 straw:['vault','grainvault'],
 options:{
 hq:'roof wall wood material rise body window door base orn',house:'roof wall wood material rise body window door orn',
 barracks:'roof wall wood material rise body window door orn',grainvault:'roof wall wood material rise body door orn',
 goldvault:'roof wood material rise body orn',vault:'roof wood material rise body orn',stable:'roof wood material rise body orn',
 logistics:'roof wood material rise body orn',workshop:'roof wall wood material rise body orn',guild:'roof wood material rise body orn',
 rangeCamp:'roof wood material rise body orn',academy:'roof wall wood material rise body orn',wall:'wall wood orn',
 gate:'roof wall wood material rise body window door orn',tower:'roof wall wood material rise body window door orn',
 beacon:'wood',ballista:'wood orn',barricade:'wood',trap:'wood wall'
 }});
