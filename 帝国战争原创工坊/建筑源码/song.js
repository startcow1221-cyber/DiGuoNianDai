// 两宋试画。默认前抱厦，建筑页地址加 ?songPlan=B 预览门楼。
(()=>{
const planB=typeof location!=='undefined'&&new URLSearchParams(location.search).get('songPlan')==='B';
function draw(key,time){
 const {wood,wall,roof,stage,orn}=o,palace=key==='hq',house=key==='house';
 const gate=palace&&(o.plan?o.plan==='B':planB);
 const build=stage==='施工',repair=stage==='维修',fire=stage==='燃烧',down=stage==='坍塌',ruin=stage==='废墟';
 const damage=Math.max(o.damage,repair?45:stage==='受损'?80:fire?32:0);
 const stone='#b7ada0',snow='#f9e6bc',pit='#231e23',deep='#55302a',jade='#28746a',mint='#94c7a5';
 const W=palace?188:house?122:151,H=o.body/100,R=o.rise/100,D=o.door/100;
 const base=(gate?95:palace?26:house?10:15)*o.base/100,y=-base-14;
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
 function terrace(){
  // 一门三道，平过梁。楼下用包砖墩台，门洞留下深处地栿和侧壁。
  for(const x of [-93,0,93])local(x,0,1,()=>{
   const w=27*D,h=base*.76;
   box(-w-5,-h-6,2*w+10,h+6,deep);box(-w,-h,2*w,h,pit);
   both(()=>{
    path([[w,0],[w-9,-12],[w-9,-h+7],[w,-h]],'#753629');
    beam(w+1,-2,w+1,-h,6,wood);beam(w-9,-13,w-9,-h+6,4,'#773020');
    if(!build&&x!==0){box(0,-h+8,w-10,h-20,'#873d2a');for(let j=0;j<3;j++)pin(5,-h+17+j*14,2)}
   });
   path([[-w,1],[-w+10,-12],[w-10,-12],[w,1]],stone);
   beam(-w-6,-h,w+6,-h,7,wood)
  })
 }
 function palaceHall(){
  if(gate){
   terrace();
   if(!ruin&&!down){
    hall(y,132,83*H,5,true);
    canopy(y-83*H,181,82*R,.63);
    both(()=>rails(0,y+6,177,7,true))
   }
   return
  }
  if(down||ruin)return;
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
  if(down||ruin)return;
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
  const edge=build?W-21:W*.72,low=build?-edge:4,top=palace?-209:house?-111:-155;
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
  const s=house?.68:palace?1:.85;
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
 deck();
 if(palace)palaceHall();else if(house)cottage();else bowyard();
 if(ruin||down){
  wreck();debris(W*.81,y,ruin?41:23);debris(W*.93,0,18);
  if(house)jar(95,0);
  if(!palace&&!house){
   beam(-96,-4,-71,-37,6);
   path([[-89,-14],[-60,-29],[-36,-26],[-17,-15]],null,ink,8);
   path([[-89,-14],[-60,-29],[-36,-26],[-17,-15]],null,gold,4);
  }
  return
 }
 if(damage){
  const h=y-(palace?83:house?78:98)*H;
  local(W*.45,h,.5+damage/105,()=>{
   path([[-28,-12],[-18,-23],[-9,-17],[0,-32],[13,-13],[23,-20],[19,-6],[28,2],[6,11],[12,26],[-6,12],[-21,12],[-14,-3]],pit);
   beam(-13,-7,-25,8,4);beam(3,-22,8,1,5);
   path([[1,11],[12,26],[8,31],[27,47],[1,31],[6,25]],deep,null)
  });
  debris(W*.72,0,Math.ceil(damage/5))
 }
 if(build||repair)scaffolding();
 if(fire){
  flames(-W*.58,y-48,1);flames(W*.43,y-73,1.25);
  flames(-18,y-(palace?122:91),.96);flames(13,y-11,.9)
 }
}
const hall='roof wall wood rise body base door window orn';
// 公用登记器在 ownStages 为真时会要求 19 个键。样稿只登记已画的三项，再启用自绘状态。
registerRealm('song',{name:'宋',colors:['#526171','#f2dfba','#a23f29'],draw,
 labels:{hq:'大内正殿',house:'汴河人家',workshop:'弓弩院'},
 options:{hq:hall,house:hall,workshop:hall}});
realms.song.ownStages=true
})();
