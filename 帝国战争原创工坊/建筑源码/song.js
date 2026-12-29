// 两宋 · 重檐歇山与前抱厦，灰瓦，宫殿用绿琉璃剪边。
(()=>{
function draw(key,time){
 const {wood,wall,roof,stage,orn}=o,palace=key==='hq',house=key==='house';
 const build=stage==='施工',repair=stage==='维修',fire=stage==='燃烧',down=stage==='坍塌',ruin=stage==='废墟';
 const damage=Math.max(o.damage,repair?45:stage==='受损'?80:fire?32:0);
 const stone='#b7ada0',snow='#f9e6bc',pit='#231e23',deep='#55302a',jade='#28746a',mint='#94c7a5';
 const W=key==='wall'?192:palace?188:house?122:key==='tower'||key==='beacon'?92:151,H=o.body/100,R=o.rise/100,D=o.door/100;
 const base=(palace?26:house?10:15)*o.base/100,y=-base-14;
 function wash(top,bottom,a,b){
  const v=c.createLinearGradient(0,top,0,bottom);v.addColorStop(0,a);v.addColorStop(1,b);return v
 }
 function beam(x,y,a,b,w,col=wood){
  line(x,y,a,b,ink,w+2.6);line(x,y,a,b,col,w);line(x-1,y-1,a-1,b-1,tint(col,43),w*.25)
 }
 function pin(x,y,r=3){dot(x,y,r+1,ink);dot(x,y,r,gold);dot(x-.5,y-1,r*.58,snow)}
 function deck(){
  const top=-base;
  path([[-W,0],[-W+6,top],[W-6,top],[W,0]],wash(top,0,'#776963',stone));
  for(let j=0;j<base-4;j+=10){
   const w=W-6+j/base*6;
   line(-w,top+j,w,top+j,'#59443c',1);
   for(let x=-w+8+j%20;x<w-2;x+=24){
    line(x,top+j,x,Math.min(0,top+j+10),'#674f46');
    line(x+2,top+j+2,Math.min(w,x+21),top+j+2,'#ffedc457',1.5)
   }
  }
  box(-W,-6,2*W,7,'#85756b');
  box(-W-2,top-6,2*W+4,10,stone);
  path([[-W-2,top-6],[-W+21,top-27],[W-21,top-27],[W+2,top-6]],'#dcc39d');
  for(let i=-W+20;i<W;i+=23)line(i,top-7,i*.9,top-26,'#a99277',1.2);
  line(-W,top-6,W,top-6,snow,2.5)
 }
 function stairs(x,w){
  const steps=Math.ceil((base+10)/7);
  for(let j=0;j<steps;j++){
   const b=y+4+j*(base+16)/steps,a=w+14*j/steps;
   box(x-a,b,2*a,7,'#a69486');line(x-a,b,x+a,b,snow,3)
  }
  for(const s of [-1,1])beam(x+s*w,y+3,x+s*(w+16),4,8,stone)
 }
 function rails(x,b,w,count,red=false){
  const col=red?wood:'#d6c8ab';
  for(let i=0;i<count;i++){
   const a=x+i*w/count;
   beam(a,b-8,a+w/count,b-8,4,col);beam(a,b-21,a+w/count,b-21,4,col);
   for(const j of [.33,.67])line(a+j*w/count,b-17,a+j*w/count,b-10,col,3)
  }
  for(let i=0;i<=count;i++){
   const a=x+i*w/count;beam(a,b,a,b-24,6,col);dot(a,b-26,4.8,ink);dot(a,b-27,4,red?gold:snow)
  }
 }
 function lintel(b,w,bays){
  box(-w-11,b-1,2*w+22,16,deep);box(-w-7,b+14,2*w+14,7,wood);
  line(-w-7,b+15,w+7,b+15,palace?gold:snow,1.7);
  for(let i=-bays;i<=bays;i++)local(i*w/bays,b+19,i%2?.82:1,()=>{
   box(-5,-6,10,7,wood);
   path([[-12,-11],[-8,-11],[-6,-8],[6,-8],[8,-11],[12,-11],[10,-5],[5,-3],[-5,-3],[-10,-5]],palace?jade:wood);
   box(-4,-15,8,9,palace?'#a04a2c':wood);
   line(-11,-11,11,-11,palace?mint:gold,2.3);if(orn)pin(0,-7,1.8)
  })
 }
 function lattice(x,b,w,h){
  box(x-w/2,b-h,w,h,deep);
  const a=x-w/2+3,z=w-6;
  box(a,b-h+3,z,h-6,'#e4b56f');
  for(let j=1;j<o.window;j++)line(a+j*z/o.window,b-h+3,a+j*z/o.window,b-3,deep,2.4);
  for(let j=9;j<h-4;j+=9)line(a,b-j,a+z,b-j,deep,2);
  if(orn&&palace)path([[x,b-h+5],[x+z/3,b-h/2],[x,b-5],[x-z/3,b-h/2],[x,b-h+5]],null,wood,2)
 }
 function doors(b,w,h,open){
  box(-w,b-h,w*2,h,pit);
  both(()=>{
   const a=open?w*.65:1;
   box(a,b-h+2,w-a,h-2,wood);
   if(!open)lattice(w*.5,b-h*.36,w-4,h*.6);
   box(a+2,b-h*.29,w-a-4,h*.24,tint(wood,-19));
   pin(a+4,b-h*.31,2.5)
  });
  if(open)path([[-w*.6,b-1],[-w*.36,b-12],[w*.36,b-12],[w*.6,b-1]],'#655245',null)
 }
 function column(x,b,h){
  beam(x,b-5,x*.986,b-h+15,palace?8:7,wood);
  box(x-7,b-7,14,7,stone);line(x-6,b-6,x+6,b-6,snow,2);
  if(orn){box(x-6,b-h+18,12,7,palace?jade:wood);line(x-5,b-h+24,x+5,b-h+24,gold,2)}
 }
 function hall(b,w,h,bays,open=false){
  const e=b-h;
  if(!build){
   box(-w,e,2*w,h,wall);
   box(-w,e,2*w,h*.35,'#38222177',null);
   box(-w,b-11,w*2,11,tint(wood,-25));
   for(let i=0;i<bays;i++){
    const a=(2*i+1-bays)*w/bays;
    if(!a)doors(b,w/bays*.82*D,h-20,open);
    else lattice(a,b-16,w/bays*1.42,h-42)
   }
   box(-w,e,w*2,23,'#21161d77',null)
  }
  for(let i=0;i<=bays;i++)column((i*2/bays-1)*w,b,h);
  lintel(e,w,bays);
  if(orn&&!build&&palace){
   box(-18,e+10,36,18,deep);box(-15,e+12,30,13,'#153e42',gold);
   for(let j=-1;j<=1;j++)pin(j*8,e+18,1.7)
  }
 }
 // 前坡逐垄收向脊部。折点以下分出戗脊和两片暗坡，剪边顺檐曲线抬高。
 function canopy(b,w,h,flat=.53,lower=false){
  const t=b-h,a=w*flat,up=Math.min(h*.38,w*.14),tile=roof;
  const edge=q=>b-up*Math.abs(q)**4.3,side=.84;
  const curve=(q,v)=>[q*(a+(w-a)*v),t+(edge(q)-t)*(1.28*v-.28*v*v)];
  const strip=(q1,q2,off=0)=>Array.from({length:29},(_,i)=>{
   const q=q1+(q2-q1)*i/28;return [w*q,edge(q)+off]
  });
  const ridge=palace?jade:tint(tile,-18),frost=palace?mint:tint(tile,58);
  if(build){
   for(let j=-6;j<=6;j++)beam(j*a/6,t,j*w/6,edge(j/6),4,'#b18252');
   beam(-a,t,a,t,6);path(strip(-1,1),null,wood,7);return
  }
  path([...strip(-1,1,1),...strip(1,-1,10)],deep);
  path(strip(-1,1,8),null,tint(wood,36),2);
  const outline=[[-a,t],[a,t],...strip(1,-1)];
  path(outline,wash(t,b,tint(tile,55),tint(tile,-31)),ink,2.8);
  const m=Math.round(w/8);
  for(let j=-m+1;j<m;j++){
   const q=j/m,p=[curve(q,0),curve(q,.32),curve(q,.65),curve(q,1)];
   path(p,null,tint(tile,-40),3.5);path(p.map(([x,y])=>[x-1.6,y]),null,tint(tile,36),1.6)
  }
  for(let j=1;j<5;j++)path(Array.from({length:29},(_,i)=>curve(i/14-1,j/5)),null,'#1a273435',1.4);
  both(()=>{
   const z=lower?0:.46,k=a+(w-a)*z;
   const mid=t+(edge(1)-t)*z;
   path([[a,t],[w,edge(1)],[side*w,edge(side)],[k,mid]],'#111d2d70',null);
   if(!lower){
    path([[a,t],[k,mid],[k-17,mid+3],[a-7,t+2]],deep);
    line(a,t+2,k-12,mid,wall,3)
   }
   const ribs=[[a,t],[k,mid],[w*.88,edge(.88)-2],[w,edge(1)]];
   path(ribs,null,ink,7);path(ribs,null,ridge,5);path(ribs.map(([x,y])=>[x,y-2]),null,frost,1.8);
   path([[w-16,edge(1)+7],[w+4,edge(1)-7],[w+1,edge(1)+3],[w-16,edge(1)+14]],ridge)
  });
  path(strip(-1,1),null,ink,9);path(strip(-1,1,-1),null,ridge,6);path(strip(-1,1,-3),null,frost,2);
  for(let j=-m;j<=m;j++){
   const x=j*w/m,b=edge(j/m);
   dot(x,b+1,2.7,ink);dot(x,b,2.1,frost)
  }
  if(!lower){
   beam(-a-4,t,a+4,t,7,ridge);
   if(orn&&!palace)both(()=>beam(a-5,t,a+11,t-3,5,ridge));
   if(orn&&palace)both(()=>local(a,t,Math.min(1,w/130),()=>{
    path([[-9,1],[-4,-10],[7,-15],[10,-23],[16,-18],[13,-7],[6,4]],ridge);
    line(-4,-6,6,-9,frost,2);pin(4,-5,2.3)
   }))
  }
 }
 function palaceHall(){
  const e=y-92*H,b=e-47*R,upper=b-34*H;
  hall(y,158,92*H,7);
  if(!build){
   box(-128,upper,256,b-upper,deep);
   for(let i=-4;i<=4;i++)lattice(i*27,b-3,23,23)
  }else for(let i=-2;i<=2;i++)beam(i*60,b,i*60,upper,6);
  lintel(upper,123,5);
  canopy(e,201,47*R,.64,true);
  canopy(upper,169,66*R,.56);
  // 前伸三间抱厦，脊端落在下檐内。侧面保留回廊，前面留一条短踏道。
  local(0,8,1,()=>{
   hall(y,70,82*H,3,true);
   canopy(y-82*H,99,46*R,.32);
   both(()=>rails(79,y,95,4));
   stairs(0,37)
  })
 }
 function jar(x,b){
  local(x,b,1,()=>{
   path([[-10,-28],[10,-28],[16,-18],[12,-2],[5,1],[-9,0],[-15,-12],[-14,-21]],'#9b5d38');
   dot(0,-28,12,deep,4);line(-10,-19,-7,-10,'#f4b46d',3)
  })
 }
 function cottage(){
  if(!down&&!ruin){
   hall(y,97,88*H,3,true);
   canopy(y-88*H,133,62*R,.69);
   stairs(0,22);
   if(!build){
    // 晾衣竹竿、蓑笠与水缸。
    beam(-128,1,-126,-60,4);beam(-68,2,-72,-60,4);
    beam(-135,-53,-63,-53,4,'#ad7e40');
    path([[-113,-55],[-89,-55],[-87,-26],[-110,-23]],'#adc7c6');
    line(-109,-30,-89,-32,'#fff6df',3);
    jar(91,1);jar(62,6)
   }
  }
 }
 function bowyard(){
  hall(y-18,119,88*H,5,true);
  canopy(y-18-88*H,158,68*R,.62);
  if(build)return;
  // 作院前廊下摆弩架，粗木臂穿过弓身，弦后张。
  for(const s of [-1,1])local(s*94,1,1,()=>{
   for(const x of [-34,34])beam(x,0,x,-61,7);
   beam(-44,-45,44,-45,8);beam(-43,-9,43,-9,6);
   for(let j=-1;j<=1;j++)local(22*j,-33,1,()=>{c.rotate(-.24);
    beam(0,24,0,-45,5,'#b87f43');
    path([[-16,-18],[0,10],[16,-18]],null,pit,1.5);
    path([[-17,-17],[-9,-29],[0,-31],[10,-27],[17,-17]],null,ink,5);
    path([[-17,-17],[-9,-29],[0,-31],[10,-27],[17,-17]],null,gold,2.4)
   })
  });
  // 放大的横弩样架。
  beam(-48,-10,48,-10,9);beam(-28,-10,0,-58,7);beam(28,-10,0,-58,7);
  beam(0,-2,0,-88,11,'#95552a');
  const bow=[[-62,-40],[-48,-58],[-21,-68],[0,-64],[21,-68],[48,-58],[62,-40]];
  path([bow[0],[0,-16],bow[6]],null,ink,4);
  path(bow,null,ink,12);path(bow,null,'#ce8947',8);path(bow,null,snow,2);
  pin(0,-64,6);box(-6,-92,12,8,'#63767d')
 }
 function scaffolding(){
  const edge=build?W-21:W*.72,low=build?-edge:4,top=roofline-48;
  const cols=build?6:2;
  for(let j=0;j<=cols;j++){
   const a=low+(edge-low)*j/cols;
   beam(a,1,a,top-12,4,'#bb8c54');
   if(j<cols)for(let z=top;z<-39;z+=44)beam(a,z,a+(edge-low)/cols,z+43,3,'#b27945')
  }
  for(let z=top;z<-6;z+=44)beam(low-6,z,edge+6,z,5,'#bf9055');
  for(let j=0;j<3;j++)beam(-W+5+j*3,-j*6,-W+71+j*3,-j*6,5,'#c88b51')
 }
 function wreck(){
  const s=house?.68:palace?1:key==='beacon'||key==='tower'?.57:.85;
  local(0,y,s,()=>{
   for(const [x,h] of [[-130,85],[-76,44],[32,69],[104,118],[142,52]]){
    const a=ruin?h*.23:h;
    beam(x,0,x+a*.19,-a,9);
    if(!ruin)beam(x,-a*.7,x+32,0,6)
   }
   if(down){
    local(-69,-31,1,()=>{c.rotate(.27);canopy(0,98,48*R)});
    if(!house)local(80,-58,1,()=>{c.rotate(-.38);canopy(0,86,46*R)});
    beam(-98,-93,96,-3,12)
   }else{
    beam(-135,-9,-52,-19,12);beam(-103,-21,41,0,10);
    beam(34,-3,111,-24,11);beam(89,-34,134,0,8)
   }
  })
 }
 function debris(span,b,count){
  for(let i=0;i<count;i++)local(span*Math.sin(i*4.51),b+Math.cos(i*7)*9,1,()=>{
   c.rotate(Math.sin(i)*.56);box(-10,-4,19,8,[roof,stone,wood][i%3]);
   line(-8,-3,7,-3,'#ffffff66',1.5)
  })
 }
 function flames(x,b,k){
  local(x,b,k,()=>{
   for(let j=0;j<4;j++){
    const v=(j/4+time*.48)%1;
    dot(18*v+8*Math.cos(7*v),-40-50*v,14+v*12,'rgba(43,32,34,'+(.52*(1-v))+')')
   }
   for(let j=-1;j<=1;j++){
    const z=time*8+j*4+x,h=52+13*Math.sin(z)-Math.abs(j)*17;
    local(j*14,0,1,()=>{
     c.rotate(.11*Math.cos(z));
     path([[-10,0],[-15,-h*.42],[-7,-h*.35],[3,-h],[8,-h*.5],[16,-h*.62],[12,-5],[1,3]],'#ee511c','#a7341a',1.5);
     path([[-6,0],[-7,-h*.35],[-3,-h*.28],[5,-h*.69],[8,-4],[0,2]],'#ffcb32',null);
     dot(1,-6,4,'#fff6ba',8)
    })
   }
  })
 }
 // 包砖墙、城门与望火楼共用错缝砖面。墙心与收边都按整像素填满。
 function bricks(x,b,w,h){
  const top=b-h;
  box(x,top,w,h,wash(top,b,'#776e69','#a49a8a'),null);
  for(let j=0;j<h;j+=12){
   line(x,top+j,x+w,top+j,'#574b42',1.6);
   for(let a=x+12+j%24;a<x+w-4;a+=24){
    line(a,top+j,a,Math.min(b-1,top+j+11),'#67574b',1.5);
    line(a+2,Math.min(b-1,top+j+2),Math.min(a+21,x+w-1),Math.min(b-1,top+j+2),'#ffe7b840',1.4)
   }
  }
 }
 function courses(w,b,h){
  bricks(-w,b,w*2,h);
  for(const j of [b-h,b-9]){
   box(-w,j,w*2,9,'#776e68',null);line(-w+1,j+2,w-1,j+2,tint(wall,-50),3)
  }
 }
 function wallFace(){
  // 边缘落在一整垛的中心，左右各留半垛。
  const h=ruin?33:down?78:build?103:210;
  courses(192,0,h);
  if(!ruin&&!down&&!build){
   bricks(-192,-h,384,28);
   for(let j=-4;j<=4;j++){
    const x=Math.max(-192,j*48-14),w=Math.min(192,j*48+14)-x;
    bricks(x,-h-28,w,26);box(x,-h-55,w,6,stone,null);
    if(Math.abs(j)<4)box(x+9,-h-45,9,17,pit)
   }
   box(-192,-h-10,384,8,'#54443a',null);box(-192,-h-10,384,3,snow,null);
   for(let j=-3;j<=3;j++)for(let k=0;k<2;k++)box(j*54-5,-h+51+85*k,10,7,deep)
  }
 }
 function gateway(){
  courses(173,0,106);
  if(ruin||down){box(-46,-77,92,77,pit);return}
  for(const s of [-1,1])for(let j=0;j<2;j++)box(s*(127+33*j)-13,-127,26,20,stone);
  hall(-112,100,80*H,5,true);canopy(-112-80*H,145,60*R,.53);
  rails(-113,-107,226,8,true);
  box(-54,-89,108,89,pit);
  if(!build)both(()=>{
   box(1,-78,42,77,wood);
   for(let j=0;j<3;j++)for(let k=0;k<4;k++)pin(9+12*j,-66+16*k,2.5);
   beam(47,-84,47,-2,9);beam(3,-82,56,-82,8);
   dot(11,-33,7,ink);pin(11,-35,4)
  })
 }
 function sack(x,b,k=1){
  local(x,b,k,()=>{
   path([[-14,-32],[-9,-38],[-13,-46],[9,-44],[7,-37],[15,-30],[20,-9],[13,0],[-14,0],[-21,-10]],'#c78c45');
   line(-10,-36,8,-36,deep,4);line(-10,-25,-13,-11,snow,3);
   path([[-18,-8],[0,-4],[18,-9]],null,'#85532f',2)
  })
 }
 function coin(x,b,r){
  dot(x,b,r+2,ink);dot(x,b,r,'#c38332');dot(x,b-2,r*.8,gold);
  box(x-r*.29,b-r*.29,r*.58,r*.58,deep);line(x-r*.42,b-r*.57,x+r*.34,b-r*.57,snow,2)
 }
 function stand(b,w,h,bays){
  if(!build)box(-w,b-h,w*2,h,wash(b-h,b,pit,deep));
  for(let j=0;j<=bays;j++)column(w*(2*j/bays-1),b,h);
  lintel(b-h,w,bays)
 }
 function warehouse(){
  const money=key==='goldvault';
  if(money){
   hall(y,108,108*H,3);canopy(y-108*H,143,72*R,.48);
   if(!build){
    beam(-39,y-36,39,y-36,10,'#503e32');coin(0,y-39,22);
    both(()=>{box(57,-33,62,34,deep);box(55,-38,66,12,wood);
     for(let j=0;j<4;j++)coin(72+11*j,-42-j%2*7,12);
     line(65,-31,65,-5,gold,4);line(111,-31,111,-5,gold,4)})
   }
  }else{
   for(let x=-108;x<=108;x+=36)beam(x,y,x,y-37,9);
   box(-130,y-42,260,12,wood);
   const e=y-38-76*H;
   stand(y-38,112,76*H,4);
   if(!build){
    both(()=>{
     box(8,e+20,90,76*H-22,'#ad6335');
     for(let j=1;j<8;j++)line(8+j*11,e+21,8+j*11,y-41,'#78432a',2);
     beam(96,e+24,10,y-41,5);
     box(14,e+25,31,13,deep);for(let j=1;j<=4;j++)line(13+6*j,e+26,13+6*j,e+37,gold,2)
    })
    for(let j=0;j<6;j++)beam(-30+j*2,y-36+j*9,30+j*2,y-36+j*9,6,'#c28f52')
   }
   canopy(e,148,73*R,.7);
   if(!build){
    for(const x of [-115,-82,80,112])sack(x,3,1.19);
    for(let i=-2;i<=2;i++)local(-87,-42,1,()=>{
     c.rotate(.16*i);beam(0,0,0,-38,2,'#bb903b');
     for(let j=0;j<5;j++)dot(j%2?3:-3,-25-j*4,3,gold,5)
    })
   }
  }
 }
 function field(){
  path([[-175,0],[-140,-94],[136,-94],[176,0]],'#699089');
  for(let j=0;j<3;j++){
   const b=-6-27*j,w=147-j*10;
   path([[-w,b],[-w+8,b-21],[w-8,b-21],[w,b]],build?'#977144':'#8c9d46');
   line(-w,b,w,b,'#d9af67',5);
   if(!build&&!ruin)for(let x=-w+10;x<w;x+=19){
    line(x,b-5,x-5,b-19,'#375933',3);line(x,b-6,x+6,b-24,'#eed066',3);
    dot(x+5,b-22,3,gold,5)
   }
  }
  if(ruin||down)return;
  local(-51,-82,.81,()=>{hall(0,79,80*H,3,true);canopy(-80*H,114,54*R,.6)});
  local(89,-81,1,()=>{
   beam(-43,7,-37,-85,7);beam(43,7,37,-85,7);
   beam(-47,-81,47,-81,7);beam(0,-79,0,-6,7);
   for(let j=0;j<7;j++)local(0,0,1,()=>{
    c.rotate(j*Math.PI/7);beam(-41,0,41,0,4,'#c48c4c');box(36,-5,12,10,wood);box(-48,-5,12,10,wood)
   });
   for(const r of [31,38]){c.beginPath();c.arc(0,0,r,0,7);c.strokeStyle=deep;c.lineWidth=4;c.stroke()}
   pin(0,0,8)
  })
 }
 function wharf(){
  path([[-189,-46],[153,-56],[188,-8],[129,4],[-161,0]],'#588781');
  for(let i=-4;i<=4;i++)line(i*39,-9-i%3*8,i*39+19,-10-i%3*8,'#c0ddd2',3);
  if(ruin||down)return;
  local(-65,-59,.81,()=>{stand(0,103,88*H,3);canopy(-88*H,137,60*R,.62)});
  for(let i=0;i<6;i++)beam(-158,-72+7*i,153,-72+7*i,6,'#b87942');
  for(let i=-2;i<=2;i++)beam(i*68,-20,i*68,-81,8);
  beam(73,-50,73,-185,9);beam(35,-130,124,-192,7);
  line(118,-183,118,-117,pit,3);pin(118,-117,5);
  if(!build){
   sack(117,-73);for(let i=-2;i<=2;i++)sack(i*35,-36,1.1);
   path([[-134,-59],[-99,-45],[101,-45],[139,-61],[117,-20],[90,-11],[-90,-10],[-112,-24]],'#87472b');
   line(-123,-46,-106,-34,gold,3);beam(-104,-34,109,-34,5,'#cc9652');
   for(let x=-60;x<80;x+=30)pin(x,-24,2.5);
   beam(-75,-57,-119,-4,6)
  }
 }
 function guildHall(){
  hall(y-6,115,100*H,5,true);canopy(y-6-100*H,156,70*R,.57);
  for(const x of [-68,68])column(x,y,70);
  canopy(y-64,102,33*R,.69,true);
  if(build)return;
  box(-75,-37,150,36,wood);beam(-81,-37,81,-37,6,'#d3985c');
  for(let j=-1;j<=1;j++)local(j*42,-32,1,()=>{
   c.rotate(.15*j);box(-15,-23,30,51,snow);box(-12,-20,24,44,'#f3d897','#873d2c');
   coin(0,-9,7);for(let x=-7;x<=7;x+=4)line(x,2,x,14,deep,1.5);box(2,12,7,7,'#b33d21',null)
  });
  for(const s of [-1,1]){beam(130*s,-10,130*s,-124,5);coin(130*s,-79,18)}
 }
 function school(){
  hall(y-22,122,97*H,5,true);canopy(y-22-97*H,163,66*R,.58);
  if(build)return;
  both(()=>{rails(43,y+3,97,4);beam(107,-10,107,-104,6);beam(76,-10,76,-104,6);
   for(let j=0;j<3;j++)beam(61,-36-j*19,121,-36-j*19,4,'#cc9451')});
  local(0,-20,1,()=>{
   beam(-45,-14,-52,23,7);beam(45,-14,52,23,7);
   box(-56,-65,112,62,snow);
   for(let s of [-1,1]){
    for(let j=0;j<3;j++)for(let i=0;i<=j;i++)dot(s*(15+j*12),-31+(i-j*.5)*12,4,s===1?wood:pit);
    beam(-56,-34+31*s,56,-34+31*s,6)
   }
   line(0,-55,0,-13,'#478885',3)
  })
 }
 function camp(){
  if(key==='barracks'){
   hall(y-14,104,85*H,3,true);canopy(y-14-85*H,144,64*R,.58);
   if(build)return;
   both(()=>{
    beam(142,-7,142,-160,5);pin(142,-160,5);
    path([[143,-151],[180,-142],[166,-131],[180,-115],[143,-121]],'#344151');
    line(148,-145,148,-123,snow,3);
    for(let j=0;j<3;j++)local(60+j*27,-6,1,()=>{
     c.rotate(.1+j*.13);beam(0,0,0,-104,5);path([[-7,-98],[0,-123],[7,-98]],stone);
     path([[-6,-94],[-23,-76],[-6,-80],[3,-94]],wood)
    });
    beam(36,-28,137,-28,9);
    for(let j=0;j<3;j++)local(55+j*33,-1,1,()=>{
     path([[-17,-52],[0,-59],[17,-52],[14,0],[-13,0]],'#343f48',gold,3);
     path([[-12,-42],[-3,-38],[0,-32],[11,-43],[6,-27],[0,-18],[-6,-27]],snow);pin(0,-27)
    })
   })
  }else{
   stand(y-12,115,100*H,3);canopy(y-12-100*H,153,53*R,.67);
   if(!build)for(const x of [-87,0,87])local(x,-4,x?1:1.19,()=>{
    beam(-29,3,0,-75,6);beam(29,3,0,-75,6);
    for(const [r,col] of [[34,ink],[31,'#d39a53'],[25,snow],[20,'#8d4a28'],[14,snow],[8,'#b13020']])dot(0,-52,r,col);
    beam(2,-52,38,-75,3);path([[28,-72],[38,-84],[48,-84],[36,-69]],stone)
   })
  }
 }
 function stable(){
  stand(y,128,103*H,3);canopy(y-103*H,165,58*R,.71);
  if(build)return;
  for(let i=-1;i<=1;i++)local(i*86,-54,1,()=>{
   const hide=['#ac552d','#c48c54','#753d2b'][i+1];
   path([[-28,19],[-23,-28],[-27,-47],[-11,-34],[9,-49],[12,-32],[33,0],[19,14],[4,9],[-6,26]],hide);
   path([[-28,17],[-31,-24],[-18,-31],[-15,-15],[-21,14]],pit);
   path([[12,1],[26,-9],[34,-1],[27,12],[17,15]],'#dc9d70');
   dot(4,-20,5,pit);dot(5,-22,1.8,snow);dot(25,1,2,pit);
   line(-14,-32,13,3,deep,5);line(13,3,28,-7,gold,3);pin(12,3)
  });
  for(let i=-1;i<=1;i++){
   const a=i*87;
   box(a-41,-33,82,32,'#955732');for(let j=-4;j<=4;j++)line(a+j*8,-24,a+j*8+6,-42+j%3*4,gold,4);
   beam(a-43,-28,a+42,-28,6)
  }
 }
 function watch(){
  const bell=key==='beacon',h=bell?144:86;
  courses(bell?68:91,0,ruin?23:down?54:h);
  if(down||ruin)return;
  if(bell){
   box(-18,-64,36,64,pit);beam(-22,-63,21,-63,6);
   for(const x of [-33,0,33])box(x-5,-119,10,26,pit);
   if(!build){jar(-69,0);jar(-101,-5)}
  }else{
   for(const x of [-58,0,58])box(x-7,-62,14,35,pit);
   stand(-h,82,57,3);canopy(-h-57,112,36*R,.65,true)
  }
  const b=bell?-h:-h-77,w=bell?68:62;
  stand(b,w,79*H,2);canopy(b-79*H,w+35,55*R,.41);
  if(!build){
   if(bell){
    line(0,b-72,0,b-53,gold,4);path([[-20,b-23],[-14,b-46],[0,b-54],[14,b-46],[20,b-23]],'#b28041');beam(-20,b-24,20,b-24,5,gold);
    beam(-82,-1,-49,b-6,5);beam(-111,-1,-78,b-6,5);
    for(let i=1;i<=11;i++)beam(-111+i*2.8,-12*i,-82+i*2.8,-12*i,3)
   }else for(const x of [-34,34])lattice(x,b-21,44,39);
   rails(-w-8,b,2*w+16,6,true)
  }
 }
 function engine(){
  courses(120,0,ruin?20:down?51:96);
  if(down||ruin)return;
  for(let j=-2;j<=2;j++)box(j*45-6,-72,12,25,pit);
  beam(-126,-97,126,-97,10);beam(-78,-105,-78,-154,11);beam(60,-105,60,-181,11);
  beam(-84,-106,61,-180,8);beam(63,-106,-76,-151,8);beam(-114,-145,146,-197,14);
  if(build)return;
  line(-81,-152,137,-197,snow,3);path([[129,-203],[162,-202],[136,-187]],stone);
  for(let j=0;j<3;j++)local(44+j*18,-177-j*4,1,()=>{
   path([[-42,-60],[-13,-52],[0,0],[8,48],[-13,65],[-55,10],[-42,-60]],null,pit,3);
   const arc=[[-42,-60],[-13,-52],[0,0],[8,48],[-13,65]];
   path(arc,null,ink,10);path(arc,null,'#bd7944',6);pin(0,0,6)
  });
  dot(-84,-146,19,ink);dot(-84,-146,14,wood);pin(-84,-146,6);beam(-103,-164,-65,-128,5)
 }
 function obstacles(){
  if(key==='trap'){
   path([[-137,-25],[-96,-91],[78,-102],[136,-52],[113,-7],[-67,1]],'#8c6542');
   path([[-118,-30],[-82,-79],[75,-89],[119,-54],[97,-14],[-71,-9]],pit);
   if(!ruin)for(let i=-3;i<=3;i++){
    const x=i*29,b=-19-Math.abs(i)*4;
    beam(x,b,x+6,b-(down?12:37),8);path([[x,b-29],[x+9,b-58],[x+11,b-30]],snow)
   }
   if(!build&&!down)for(let i=-6;i<=6;i++)beam(i*14,-83+4*Math.cos(i),i*14+15,-64+7*Math.sin(i),5,'#a49a50')
  }else{
   if(!ruin)for(let j=-2;j<=2;j++)local(j*84,-1,1,()=>{
    for(const s of [-1,1]){
     beam(-s*27,0,s*31,down?-43:-97,12);
     if(!down)path([[s*23,-94],[s*42,-124],[s*38,-90]],stone)
    }
   });
   for(const b of ruin?[-5]:[-34,-52]){
    box(-216,b,432,12,deep,null);box(-216,b+2,432,5,'#c18b58',null);
    both(()=>{box(206,b,10,12,pit,null);box(209,b+2,7,7,'#79644c',null)});
    if(!build)for(const x of [-168,-84,0,84,168])for(let j=-1;j<=1;j++)line(x+j*5-4,b-5,x+j*5+3,b+16,gold,3)
   }
  }
 }
 const ground=['wall','gate','tower','beacon','ballista','trap','barricade','vault','logistics'].includes(key);
 const noTile=['wall','ballista','trap','barricade'].includes(key);
 if(!ground)deck();
 const shapes={wall:wallFace,gate:gateway,tower:watch,beacon:watch,ballista:engine,barricade:obstacles,trap:obstacles};
 if(shapes[key])shapes[key]();
 else if(!ruin&&!down){
  const buildings={hq:palaceHall,house:cottage,workshop:bowyard,grainvault:warehouse,goldvault:warehouse,
   vault:field,logistics:wharf,academy:school,guild:guildHall,barracks:camp,rangeCamp:camp,stable};
  buildings[key]()
 }
 if(ruin||down){
  if(key==='vault'||key==='logistics'){
   path([[-176,-3],[-136,-75],[134,-74],[175,-2]],'#6c8277');
   local(-54,-12,.52,wreck);
   if(key==='vault'){
    for(let j=0;j<3;j++)beam(-38,-15-j*20,136,-17-j*20,7,'#a49752');
    local(79,-22,.8,()=>{
     dot(0,0,32,deep);dot(0,0,26,'#7c916b');
     for(let j=0;j<4;j++)local(0,0,1,()=>{c.rotate(j*.785);beam(-30,0,30,0,4)});pin(0,0)
    })
   }else{
    path([[13,-35],[58,-16],[146,-42],[120,-8],[69,-3],[37,-8]],wood);
    beam(33,-56,141,-12,6);sack(90,-19,.74)
   }
  }else if(!noTile){
   const sill=key==='gate'?-106:key==='tower'||key==='beacon'?(ruin?-23:-54):y;
   local(0,sill-y,1,wreck)
  }
  if(key==='ballista')beam(-90,-81,88,-38,12);
  debris(W*.81,ground?-14:y,ruin?41:23);debris(W*.93,0,18);
  if(house||key==='beacon')jar(95,0);
  if(key==='grainvault'){sack(-86,-4,.8);sack(65,0)}
  if(key==='goldvault'||key==='guild'){coin(-74,-10,14);coin(54,-13,11)}
  if(key==='rangeCamp')local(66,-17,1,()=>{c.scale(1,.55);dot(0,0,34,ink);dot(0,0,31,snow);dot(0,0,14,wood)});
  if(key==='stable'){box(-91,-20,108,21,'#975634');beam(-96,-21,21,-21,6)}
  if(key==='barracks')beam(28,-8,139,-54,5);
  if(key==='academy')local(-79,-11,.6,()=>{c.rotate(.26);box(-49,-31,98,40,snow);for(let j=-2;j<=2;j++)dot(j*15,-9,5,wood)});
  if(key==='workshop'){
   beam(-96,-4,-71,-37,6);
   path([[-89,-14],[-60,-29],[-36,-26],[-17,-15]],null,ink,8);
   path([[-89,-14],[-60,-29],[-36,-26],[-17,-15]],null,gold,4)
  }
  return
 }
 const roofline={wall:-184,gate:-171,tower:-194,beacon:-182,ballista:-111,trap:-44,barricade:-55,
  vault:-63,logistics:-85,guild:-96,house:-89,hq:-126}[key]??-111;
 if(damage){
  local(W*.34,roofline,.5+damage/105,()=>{
   path([[-28,-12],[-18,-23],[-9,-17],[0,-32],[13,-13],[23,-20],[19,-6],[28,2],[6,11],[12,26],[-6,12],[-21,12],[-14,-3]],pit);
   beam(-13,-7,-25,8,4);beam(3,-22,8,1,5);
   path([[1,11],[12,26],[8,31],[27,47],[1,31],[6,25]],deep,null)
  });
  debris(W*.72,0,Math.ceil(damage/5))
 }
 if(build||repair)scaffolding();
 if(fire){
  flames(-W*.4,roofline*.72,1);flames(W*.35,roofline,1.16);
  flames(-18,roofline-(palace?35:7),.91);flames(13,-23,.9)
 }
}
// 旋风炮。冲天柱立在地脚中央，梢杆左端挂兜，右端垂牵索。
function siege(){
 const oak='#9c5229',iron='#39414a',rope='#e2bb73';
 function spar(x,y,a,b,w,col=oak){
  line(x,y,a,b,ink,w+3);line(x,y,a,b,col,w);line(x-1,y-2,a-1,b-2,tint(col,50),w*.24)
 }
 function band(x,y){dot(x,y,8,ink);dot(x,y,6,iron);dot(x-1,y-1,3,gold)}
 spar(-81,-31,101,-31,16);
 for(const x of [-72,72])spar(x,-31,x-22,-5,12);
 spar(-11,-18,-11,-164,19);spar(-24,-50,-24,-154,8);spar(3,-50,3,-155,9);
 spar(-89,-17,-12,-95,11);spar(74,-14,-8,-95,11);
 spar(-114,-6,100,-6,16);
 for(const y of [-43,-94,-145]){spar(-34,y,12,y,11,iron);band(-12,y)}
 spar(-28,-148,12,-160,11);
 spar(-151,-209,92,-121,13);
 for(let j=0;j<5;j++)spar(77+j*3,-126+j,55+j*23,-10,2,rope);
 for(let j=0;j<3;j++){
  spar(-144+5*j,-210+2*j,-147+5*j,-201+2*j,3,rope);
  spar(72+5*j,-131+2*j,69+5*j,-121+2*j,3,rope)
 }
 spar(-145,-204,-143,-134,2,rope);spar(-142,-202,-106,-137,2,rope);
 dot(-125,-134,19,ink);dot(-125,-136,16,'#777a73');dot(-129,-142,8,'#b4b4a6',5);
 path([[-151,-140],[-125,-127],[-102,-141],[-108,-118],[-132,-112],[-146,-122]],'#793625');
 line(-144,-132,-126,-120,gold,3);
 spar(-24,-129,-24,-167,9,iron);spar(0,-128,0,-159,9,iron);spar(-30,-164,4,-152,9,iron);
 for(const x of [-88,-12,75])band(x,-7);
 band(-10,-158)
}
const hall='roof wall wood rise body base door window orn',open='roof wood rise body base orn';
registerRealm('song',{name:'宋',colors:['#626260','#f2dfba','#a23f29'],draw,ownStages:true,siege,siegeName:'旋风炮',
 labels:{hq:'大内正殿',house:'汴河人家',workshop:'军器监',barracks:'禁军营',rangeCamp:'弓弩射圃',stable:'军马厩',
  grainvault:'常平仓',goldvault:'钱帛库',vault:'永丰圩田',logistics:'汴河漕埠',guild:'益州交子务',academy:'武学',
  wall:'包砖城垣',gate:'里城门',tower:'守城箭楼',ballista:'床子弩台',beacon:'望火楼',barricade:'拒马枪',trap:'覆薪陷坑'},
 options:{hq:hall,house:hall,workshop:hall,barracks:hall,rangeCamp:open,stable:open,grainvault:open,goldvault:hall,
  vault:'roof wall wood rise body door window orn',logistics:'roof wood rise body orn',guild:hall,academy:hall,
  wall:'wall',gate:'roof wall wood rise body door window orn',tower:'roof wall wood rise body window orn',ballista:'wood wall',
  beacon:'roof wall wood rise body orn',barricade:'wood',trap:'wood'}})
})();
