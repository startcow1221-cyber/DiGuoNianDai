// 新郑 · 五间宽殿、双阶、青灰陶瓦。单位为工坊设计像素。
(()=>{
function draw(key,time){
 const {stage,wood,wall,roof,orn}=o,straw=o.material==="茅草",tile=straw?"#bb883e":roof;
 const build=stage==="施工",repair=stage==="维修",fire=stage==="燃烧",down=stage==="坍塌",ruin=stage==="废墟";
 const broken=Math.max(o.damage,repair?42:stage==="受损"?74:fire?33:0);
 const sand="#d6aa72",sun="#ffdf9c",brick="#8f6348",black="#281f21",pale="#faebc9",red="#a44823";
 const level=o.base/100,H=o.body/100,palace=key==="hq",house=key==="house";
 function wash(y,h,a,b){
  const v=c.createLinearGradient(0,y,0,y+h);v.addColorStop(0,a);v.addColorStop(1,b);return v
 }
 function bar(x,y,a,b,w,col=wood){
  line(x,y,a,b,ink,w+2.7);line(x,y,a,b,col,w);line(x-1,y-1,a-1,b-1,tint(col,44),w*.25)
 }
 function pin(x,y,r=3){
  dot(x,y,r+1,ink);dot(x,y,r,gold);dot(x-.4,y-.5,r*.5,sun)
 }
 function deck(y,w,h){
  const t=y-h;
  path([[-w,y],[-w+7,t],[w-7,t],[w,y]],wash(t,h,"#906243",sand));
  for(let j=6;j<h;j+=7){
   line(-w+7,t+j,w-7,t+j,"#61372266");
   for(let i=-w+10+j%17;i<w-20;i+=22)line(i,t+j+2,i+7,t+j+2,"#ffe2a65c",1.3)
  }
  box(-w-1,y-5,2*w+2,6,brick);
  box(-w+2,t-4,2*w-4,8,"#b98959");
  path([[-w+2,t-4],[-w+24,t-22],[w-24,t-22],[w-2,t-4]],"#e6bf8c");
  for(let i=-w+30;i<w-15;i+=21)line(i,t-5,i*.91,t-21,"#a77858",1.2);
  line(-w+3,t-4,w-3,t-4,sun,2)
 }
 function steps(x,y,w,h){
  const n=Math.ceil(h/6);
  for(let j=0;j<n;j++){
   const b=y-h+j*h/n,r=w+12*j/n;
   box(x-r,b,2*r,h/n+1,"#b5845b");line(x-r,b,x+r,b,pale,2)
  }
  for(const s of [-1,1])bar(x+s*(w+4),y-h-1,x+s*(w+16),y+1,7,sand)
 }
 function fence(x,y,w){
  const n=Math.ceil(w/28);
  if(!ruin)for(const h of [7,19])bar(x,y-h,x+w,y-h,4);
  for(let i=0;i<=n;i++){
   const a=x+i*w/n;bar(a,y,a,y-(ruin?9:24),5);
   if(!ruin)pin(a,y-24,2.5)
  }
 }
 // 瓦垄朝檐口微张。两片暗侧坡由斜脊分开，檐只在两梢略抬。
 function canopy(y,w,rise,flat=.56){
  const h=rise*o.rise/100,t=y-h,a=w*flat,up=Math.min(14,h*.2);
  const curve=x=>y-up*(x/w)**4;
  if(build){
   for(let i=-5;i<=5;i++)bar(i*a/5,t,i*w/5,curve(i*w/5),4,brick);
   bar(-a,t,a,t,7);bar(-w,y-up,w,y-up,5);
   for(let i=-3;i<=3;i++)bar(i*w/4,y-up,i*w/4,y+7,5);
   return
  }
  const edge=tint(tile,42),low=tint(tile,-41),d=w*.86;
  const skirt=[[-w,y-up],[-a,t],[a,t],[w,y-up]];
  for(let i=10;i>=-10;i--)skirt.push([w*i/10,curve(w*i/10)]);
  path(skirt,wash(t,h,edge,low),ink,2.6);
  both(()=>{
   path([[a,t],[w,y-up],[d,curve(d)]],low);
   line(a,t,(d+w)*.5,curve((d+w)*.5),tile,3)
  });
  const n=Math.ceil(d/(straw?4:10));
  for(let i=1-n;i<n;i++){
   const x=i*d/n,b=curve(x),v=a*i/n;
   line(v,t,x,b,low,straw?1.6:4.8);line(v-1,t,x-1,b,edge,straw?1:2.2);
   if(!straw){
    for(let j=1;j<h/13;j++){
     const q=j/Math.ceil(h/13);
     line(v+(x-v)*q-2,t+(b-t)*q,v+(x-v)*q+2,t+(b-t)*q,"#101b1b66",1.3)
    }
   }else line(x,b-9,x+Math.sin(i)*3,b+5+(i%3),i%3?gold:brick,2.8)
  }
  if(!straw){
   for(let i=-12;i<12;i++){
    const x=i*w/12,z=(i+1)*w/12;line(x,curve(x),z,curve(z),black,9);line(x,curve(x)-2,z,curve(z)-2,tint(tile,18),3)
   }
   for(let i=-n;i<=n;i++){
    const x=d*i/n,b=curve(x);dot(x,b,4,ink);dot(x,b,3,edge);dot(x,b,1.6,low)
   }
  }
  both(()=>{
   bar(a,t,d,curve(d),straw?5:8,straw?brick:tile);
   if(!straw){bar(a,t,w,y-up,5,tint(tile,10));pin(d,curve(d),4)}
  });
  bar(-a-5,t,a+5,t,straw?7:11,straw?brick:tile);
  if(!straw)both(()=>{
   line(0,t-3,a,t-3,edge,2);
   box(a-3,t-7,10,12,tile);line(a,t-5,a,t+3,edge,2)
  })
 }
 function column(x,y,h,large){
  const t=y-h,w=large?11:8;
  box(x-w*.86,y-7,w*1.72,9,"#bd9d78");
  bar(x,y-7,x,t,w);
  if(build)return;
  box(x-w*.66,t+8,w*1.32,7,wood);
  if(large){
   path([[x-w*1.7,t+4],[x-w,t+15],[x,t+19],[x+w,t+15],[x+w*1.7,t+4]],wood);
   line(x-w,t+11,x+w,t+11,orn?gold:brick,2.5)
  }
  path([[x-w*1.7,t],[x+w*1.7,t],[x+w,t+8],[x-w,t+8]],tint(wood,26));
  if(orn){line(x-w,t+4,x+w,t+4,gold,2.5);line(x-w*.47,y-14,x+w*.47,y-14,gold,2)}
 }
 function openings(y,w,h,n,gate){
  const step=w*2/n;
  box(-w,y-h,2*w,h,wall);
  box(-w,y-15,2*w,15,tint(roof,5));
  for(let x=-w+5;x<w;x+=9)line(x,y-14,x,y-2,tint(roof,42),3);
  for(let i=0;i<n;i++){
   const x=-w+(i+.5)*step,door=gate&&i===(n-1)/2;
   if(door){
    const a=step*.38*o.door/100,b=h*.81;
    box(x-a-4,y-b-4,2*a+8,b+4,wood);
    box(x-a,y-b,2*a,b,black);
    for(const s of [-1,1]){
     const X=x+s*a*.75;
     box(X-a*.23,y-b+1,a*.46,b-2,tint(wood,12));
     pin(X,y-b*.41,2)
    }
    if(orn)line(x-a-4,y-b-2,x+a+4,y-b-2,gold,2)
   }else{
    const v=step*.62,top=y-h*.72,dh=h*.41;
    if(palace&&w>100){
     box(x-v/2-4,top-3,v+8,-top-13,tint(wood,-24));
     box(x-v/2,top+dh+3,v,-top-dh-20,wood);
     if(orn)line(x-v/2+3,top+dh+6,x+v/2-3,top+dh+6,gold,1.6)
    }
    box(x-v/2-2,top-2,v+4,dh+4,wood);box(x-v/2,top,v,dh,black);
    for(let j=1;j<=o.window;j++){
     const a=x-v/2+j*v/(o.window+1);line(a,top,a,top+dh,tint(wood,50),2.5)
    }
    line(x-v/2,top+dh*.45,x+v/2,top+dh*.45,tint(wood,42),2)
   }
  }
  box(-w,y-h,2*w,h*.52,wash(y-h,h*.52,"#170e12ea","#170e1208"),null)
 }
 function scatter(x,y,w,n){
  for(let i=0;i<n;i++)local(x+w*Math.sin(i*7.1)*.9,y-3-8*Math.cos(i*3.3),.7+(i%4)*.13,()=>{
   c.rotate(.53*Math.sin(i));box(-11,-6,22,10,[tile,brick,wood,sand][i%4]);
   if(i%4===0)line(-10,-3,10,-3,tint(tile,48),2)
  })
 }
 function breach(x,y,r){
  local(x,y,r,()=>{
   path([[-26,0],[-16,-14],[-10,-10],[-2,-25],[8,-15],[19,-19],[16,-6],[27,1],[15,3],[11,11],[-1,7],[-12,12],[-14,4]],black);
   bar(-12,10,5,-14,4,brick);bar(4,9,17,-9,4,brick)
  })
 }
 // 各屋在原来的柱脚上施工、折落或留础。不能整组沿同一条线截断。
 function hall(x,y,w,height,rise,n,opts={}){
  const h=height*H,t=-h,a=w*.78,large=w>115;
  local(x,y,1,()=>{
   box(-a-6,-6,2*a+12,9,"#a47957");
   if(ruin||down){
    for(let i=0;i<=n;i++){
     const k=-a+2*a*i/n;
     bar(k,-3,k+(down?12:0),-(down?(.23+.24*(i%2))*h:9+6*(i%2)),8)
    }
    if(down)local(0,-h*.3,.82,()=>{
     c.rotate(x<0?.19:-.16);canopy(0,w,rise*.53)
    });
    scatter(0,-2,a,large?30:17);return
   }
   if(!build&&!opts.open){
    openings(-7,a,h-5,n,opts.gate!==false);
    if(large)for(let i=0;i<n;i++){
     const k=-a+2*a*i/n;
     path([[k-5,t],[k+7,t],[k+20,-7],[k+2,-7]],"#28161962",null)
    }
   }
   for(let i=0;i<=n;i++)column(-a+2*a*i/n,-4,h-4,large);
   bar(-w*.9,t,w*.9,t,large?14:10);
   if(!build&&large){
    for(let i=-12;i<=12;i++){
     const k=w*.073*i;
     box(k-3,t-10,6,7,brick)
    }
    if(palace&&orn)both(()=>{
     const pos=a-13;
     path([[pos-8,t+13],[pos+6,t+13],[pos+6,t+48],[pos,t+42],[pos-8,t+48]],red);
     line(pos-6,t+16,pos-6,t+42,gold,1.6);pin(pos,t+26,3)
    })
   }
   if(!build&&orn){
    line(-a,t+4,a,t+4,gold,2);
    for(let i=0;i<n;i++){
     const k=-a+(2*i+1)*a/n;
     path([[k-9,t],[k,t-5],[k+9,t],[k,t+6]],gold);dot(k,t,2,red)
    }
   }
   canopy(t-7,w,rise,opts.flat);
   if(broken){
    breach(-w*.44,t-7,.37+broken*.012);
    scatter(-w*.42,0,w*.31,Math.ceil(broken/6));
    if(broken>54&&!opts.open)path([[a*.57,-6],[a*.51,-18],[a*.6,-22],[a*.5,-h*.6],[a*.66,-23],[a*.57,-17],[a*.68,-8]],black,null)
   }
  })
 }
 function scaffold(x,y,h,w){
  for(let i=0;i<=2;i++)bar(x+i*w/2,y,x+i*w/2,y-h,5,brick);
  for(let j=1;j<=3;j++){
   const b=y-j*h/3;
   for(let k=0;k<2;k++)bar(x+k*w/2,b+h/3,x+(k+1)*w/2,b,3,sand);
   bar(x-6,b,x+w+6,b,5,sand);
   for(let i=0;i<=2;i++)line(x+i*w/2-3,b-4,x+i*w/2+3,b+3,black,2)
  }
 }
 function flame(x,y,size,index){
  const phase=time*6+index*4;
  local(x,y,size,()=>{
   for(let j=0;j<4;j++){
    const a=(time*.68+j/4+index*.33)%1;
    dot(7+24*a+8*Math.sin(phase*.4+a*5),-48-49*a,13+12*a,"#47353546",15+9*a)
   }
   for(let i=0;i<3;i++)local((i-1)*16,0,i===1?1:.66,()=>{
    const h=67+13*Math.sin(phase+i),s=13*Math.cos(phase+i);
    c.beginPath();c.moveTo(-16,0);c.bezierCurveTo(-35,-20,1,-35,s-6,-h);c.bezierCurveTo(40,-30,25,-4,12,0);
    c.fillStyle="#ed4614";c.fill();
    path([[-14,-2],[-8,-22],[-2,-16],[s*.56,-h*.68],[13,-18],[10,-1],[0,3]],"#ffc437",null);
    path([[-7,-2],[-3,-14],[2,-22],[6,-7],[5,2]],pale,null)
   })
  })
 }
 function jar(x,y,s){
  local(x,y,s,()=>{
   path([[-10,-34],[10,-34],[16,-22],[11,-3],[7,0],[-8,0],[-15,-21]],"#975332");
   bar(-10,-33,10,-33,4,brick);line(-12,-22,13,-22,sand,3);line(-9,-16,-8,-8,gold,2)
  })
 }
 function kiln(){
  // 并列火门与砖砌炉壁。窑顶损毁后的开口随状态降低。
  local(83,-17,1,()=>{
   const h=ruin?25:down?62:build?76:118;
   path([[-65,0],[-59,-h*.62],[-41,-h],[40,-h],[58,-h*.62],[65,0]],wash(-h,h,"#d9985f","#7b412c"));
   for(let y=10;y<h-4;y+=10){
    const a=60-21*(y/h)**2;
    line(-a,-y,a,-y,"#52312a",1.7);
    for(let j=-a+6+y%20;j<a-2;j+=20)line(j,-y,j,-y+9,"#61382d",1.4)
   }
   box(-44,-h-4,87,9,brick);box(-35,-h-3,70,5,black);
   if(h>80){
    bar(-44,-h+15,44,-h+15,7,darkTile);
    if(orn)for(let i=-2;i<=2;i++)pin(i*15,-h+15,2.6)
   }
   if(!ruin)both(()=>{
    box(8,-51,36,51,brick);box(14,-45,24,45,black);
    if(!build&&!down){
     path([[16,-2],[16,-21],[22,-14],[26,-36],[32,-19],[36,-27],[36,-2]],"#fa6326",null);
     path([[17,-2],[23,-15],[28,-22],[30,-12],[35,-3]],sun,null)
    }
    bar(6,-53,46,-53,6,sand)
   });
   if(ruin||down||broken)scatter(0,-3,65,ruin?26:9)
  })
 }
 const darkTile=tint(roof,-16);
 let fires,frame;
 if(palace){
   const h=53*level;
   deck(-3,187,h);
   hall(0,-h-17,205,93,85,5,{flat:.59});
   steps(-88,2,24,h+12);steps(88,2,24,h+12);
   fence(-48,-h-8,96);
   both(()=>fence(126,-h-8,47));
   // 五角排水口置于台脚，参考宫墙排水而改置。
   both(()=>{
    path([[20,-12],[20,-31],[35,-42],[50,-31],[50,-12]],brick);
    path([[25,-12],[25,-29],[35,-36],[45,-29],[45,-12]],black)
   });
   fires=[[-99,-h-109,.96],[41,-h-90,1.05],[128,-h-47,.79],[-37,-h-13,.77]];
   frame=[-132,-h-9,142,84]
 }else if(house){
  deck(-5,137,18);
  hall(-10,-44,133,81,61,3,{flat:.61});
  fence(-127,-23,72);fence(56,-23,71);
  steps(0,0,25,31);
  if(!ruin){jar(89,-29,1.1);jar(68,-27,.72)}
  if(!down&&!ruin){
   bar(-111,-34,-87,-96,5,brick);bar(-93,-34,-69,-96,5,brick);
   for(let i=0;i<4;i++)bar(-108+5*i,-43-14*i,-89+5*i,-43-14*i,3,sand)
  }
  fires=[[-76,-127,.88],[36,-97,1],[-12,-51,.83]];
  frame=[-101,-33,128,79]
 }else if(key==="workshop"){
  deck(-4,176,15);
  box(-168,-54,248,18,brick);line(-166,-46,80,-46,sand,2);
  hall(-44,-54,152,105,62,5,{gate:false});
  if(!down&&!ruin&&!build){
   // 架上陈列待装柄的矛、成剑和长条陶范。
   for(let i=0;i<4;i++)local(-136+23*i,-37,1,()=>{
    c.rotate(-.11);
    bar(0,0,0,-57,5,brick);
    path(i<2?[[-6,-57],[0,-92],[7,-57],[0,-49]]:[[-6,-57],[-5,-94],[0,-104],[6,-92],[6,-57]],"#c4c9b5");
    line(0,-60,0,-86,ink,1.5);
    if(i>=2)bar(-12,-56,12,-56,4,gold)
   });
   bar(-153,-67,-52,-67,8);bar(-150,-33,-57,-33,8);
   for(const x of [-148,-58])bar(x,-23,x,-76,7);
   for(let i=0;i<3;i++){box(-41+i*4,-30-i*8,53,10,sand);line(-36+i*4,-25-i*8,3+i*4,-25-i*8,brick,3)}
  }
  kiln();fires=[[-109,-158,1.05],[-5,-137,.8],[67,-95,1],[124,-40,.73]];
  frame=[-144,-27,167,82]
 }else if(["wall","gate","tower","ballista","beacon","barricade","trap"].includes(key)){
  defense();return
 }else{
  courtyard();return
 }
 if(build||repair)scaffold(...frame);
 if(fire)fires.forEach(([x,y,s],i)=>flame(x,y,s,i));

 function wheel(x,y,r){
  dot(x,y,r+2,ink);dot(x,y,r,brick);dot(x,y,r-5,black);
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5;line(x,y,x+(r-5)*Math.cos(a),y+(r-5)*Math.sin(a),sand,3)
  }
  pin(x,y,r*.21)
 }
 function cart(x,y){
  local(x,y,1,()=>{
   bar(-66,-28,126,-18,9);
   if(!ruin){
    for(let j=0;j<3;j++)box(-61,-42-j*10,110,10,j===1?wood:brick);
    for(const k of [-54,-10,42])bar(k,-28,k,-69,6)
   }
   wheel(-25,-26,27);
   if(!ruin)wheel(33,-23,23)
  })
 }
 function rack(x,y){
  local(x,y,1,()=>{
   for(let i=-2;i<=2;i++)local(i*22,0,1,()=>{
    c.rotate(i*.065);bar(0,0,0,-102,5);
    path([[-7,-99],[0,-128],[7,-99],[0,-92]],"#c6c8ae");
    if(i%2)path([[-7,-91],[29,-88],[14,-79],[0,-82]],gold)
   });
   for(const x of [-55,55])bar(x,0,x,-71,8);
   bar(-61,-55,61,-55,9);bar(-60,-14,60,-14,8);
   path([[-25,-66],[0,-75],[25,-66],[22,-23],[10,-9],[0,-15],[-11,-9],[-23,-19]],darkTile);
   line(-19,-60,0,-43,gold,4);line(19,-60,0,-43,gold,4);pin(0,-41,7)
  })
 }
 function target(x,y,r){
  bar(x,y,x,y-r-13,7);bar(x-r*.65,y,x,y-r-18,5,brick);
  for(let i=0;i<5;i++)dot(x,y-r-16,r*(1-i*.2),[ink,sand,red,pale,red][i]);
  bar(x,y-r-16,x+28,y-r-36,3,brick)
 }
 function stacks(x,y,n){
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
   const u=x+34*j+17*i,v=y-20*i;
   path([[u-16,v],[u-14,v-17],[u,v-23],[u+14,v-17],[u+16,v]],sand);
   line(u-9,v-15,u+10,v-13,gold,3);line(u,v-22,u,v-2,brick,2)
  }
 }
 function coin(x,y,s){
  local(x,y,s,()=>{
   path([[-7,-35],[7,-35],[7,-22],[23,-16],[21,25],[5,25],[0,8],[-6,25],[-21,25],[-23,-16],[-7,-22]],gold);
   line(-15,-12,-15,17,brick,2);line(15,-12,15,17,brick,2);pin(0,-9,4)
  })
 }
 function courtyard(){
  const intact=!build&&!down&&!ruin;
  let frame=[-117,-23,146,83],fires=[[-62,-119,.93],[45,-104,1.04],[110,-43,.71]];
  deck(-5,174,21);
  if(key==="grainvault"){
   for(const x of [-85,85]){
    for(const k of [-53,0,53])bar(x+k,-34,x+k,-70,11);
    bar(x-64,-67,x+64,-67,10,brick);
    hall(x,-70,95,72,63,3,{flat:.43});
    if(intact)for(let j=0;j<3;j++)bar(x-55,-78-j*11,x+55,-78-j*11,6,brick)
   }
   if(intact){stacks(-135,-22,3);stacks(62,-22,3)}
   else if(down||ruin)scatter(0,-22,127,21);
   fires=[[-107,-140,1],[-34,-79,.8],[92,-152,1.07],[131,-53,.67]]
  }else if(key==="goldvault"){
   deck(-30,139,34);hall(0,-75,149,96,53,3);
   steps(0,-1,32,72);
   if(intact){
    both(()=>{
     box(74,-22-42,66,40,wood);box(71,-70,72,12,brick);
     for(const x of [84,126])bar(x,-62,x,-27,5,gold);
     pin(107,-52,6)
    });
    coin(0,-125,1.08)
   }
   frame=[-108,-65,123,82];fires=[[-76,-164,.95],[67,-134,.94],[108,-55,.84]]
  }else if(key==="vault"){
   // 后端湾烘范窑与堆放的陶范。保留低火道，避开冶坊的兵器架。
   hall(66,-41,111,78,48,3,{open:true});
   local(-6,-12,-.96,kiln);
   if(intact){
    for(let i=0;i<4;i++)local(45+i*26,-30,1,()=>{
     c.rotate(.18);
     box(-13,-77,25,77,sand);path([[-3,-5],[-4,-52],[-8,-53],[0,-71],[8,-53],[4,-52],[3,-5]],brick)
    });
    bar(20,-46,150,-46,6)
   }
   frame=[-153,-22,125,83];fires=[[-124,-95,.92],[22,-116,.93],[118,-49,.83]]
  }else if(key==="logistics"){
   hall(-28,-41,149,90,59,5,{gate:false});
   if(intact||ruin||down){
    if(intact)stacks(-60,-74,3);
    cart(-19,-18)
   }
   if(intact)for(let j=0;j<4;j++)bar(88+j*15,-33,74+j*15,-112,9,brick)
  }else if(key==="barracks"){
   hall(0,-42,166,96,60,5);
   if(intact){rack(-87,-24);rack(87,-24)}
   steps(0,0,21,31);
   if(ruin||down)bar(-148,-18,-33,-41,7)
  }else if(key==="rangeCamp"){
   hall(-57,-42,122,79,45,3,{open:true});fence(42,-33,115);
   if(intact){target(-102,-22,27);target(-23,-22,38);target(92,-21,54)}
   if(down)target(90,-22,24);
   if(ruin)scatter(85,-23,47,8);
   fires=[[-94,-115,.9],[-13,-57,.85],[85,-84,.76]]
  }else if(key==="stable"){
   hall(0,-45,184,103,55,3,{open:true});
   if(intact&&!broken)for(const x of [-91,0,91])local(x,-38,1,()=>{
    const col=x===0?"#8f4730":"#bf7747";
    path([[-31,-5],[-27,-53],[-17,-70],[-20,-94],[-7,-84],[6,-97],[9,-75],[33,-51],[27,-36],[14,-34],[-2,-46],[9,-6]],col);
    path([[-38,-23],[-33,-70],[-18,-81],[-12,-71],[-27,-45],[-29,-31]],black);
    line(-13,-73,13,-43,gold,4);line(13,-43,30,-53,gold,4);dot(7,-64,3,ink);dot(25,-46,2,ink)
   });
   fence(-149,-27,298);
   if(!ruin){box(-76,-45,152,26,brick);box(-80,-51,160,9,sand)}
  }else if(key==="guild"){
   for(const x of [-89,89]){
    hall(x,-42,101,86,45,3,{open:true});
    if(!ruin){
     box(x-65,-65,130,38,wood);
     for(let i=-2;i<=2;i++)box(x+i*24-11,-61,21,31,brick)
    }
   }
   if(intact){
    for(let i=0;i<4;i++)jar(-135+i*29,-67,.88+i%2*.34);
    stacks(51,-66,3);bar(0,-21,0,-151,7);bar(-41,-144,41,-144,6);
    line(-9,-144,-8,-115,ink,3);line(9,-144,8,-115,ink,3);coin(0,-94,1.05)
   }
  }else if(key==="academy"){
   deck(-29,128,24);hall(0,-64,150,104,66,3,{flat:.48});
   steps(0,-1,30,59);fence(-126,-57,73);fence(53,-57,73);
   if(intact)for(const x of [-93,93])local(x,-22,1,()=>{
    c.rotate(x>0?.11:-.11);
    for(let j=-4;j<=4;j++)box(j*8-4,-67,8,65,sand);
    for(const y of [-54,-16])line(-37,y,37,y,wood,4);
    for(let j=-3;j<=3;j++)line(j*8,-47,j*8,-29+(j%2)*7,black,2)
   });
   frame=[-103,-53,140,74];fires=[[-70,-166,1],[60,-142,.94],[94,-59,.64]]
  }
  if(build||repair)scaffold(...frame);
  if(fire)fires.forEach(([x,y,s],i)=>flame(x,y,s,i))
 }
 function defense(){
  const lost=ruin||down;
  if(key==="wall"){
   // 左右同高、不留透明缝。公用画笔对墙只作纵向明暗处理。
   const h=ruin?27:down?65:build?89:132;
   box(-94,-h,188,h,wash(-h,h,tint(wall,-54),wall),null);
   for(let j=7;j<h;j+=9)line(-94,-j,94,-j,"#55352c77",1.6);
   for(const j of [-h,-h+8,-6])box(-94,j,188,6,brick,null);
   if(!lost&&!build){
    for(let i=-2;i<=2;i++){
     const x=i*36;
     box(x-14,-h+2,28,25,wood);box(x-11,-h+3,22,17,brick);
     if(orn)pin(x,-h+12,3)
    }
    for(const x of [-44,44]){
     bar(x,-12,x,-h+29,8);
     if(orn)for(let j=0;j<4;j++)pin(x,-35-j*21,2)
    }
    path([[-17,-6],[-17,-29],[0,-40],[17,-29],[17,-6]],brick);
    path([[-11,-7],[-11,-25],[0,-33],[11,-25],[11,-7]],black)
   }
   if(broken&&!lost)breach(-16,-102,.5+broken/95);
   if(lost)scatter(0,-h,74,23);
   if(build||repair)scaffold(-68,-6,138,87);
   if(fire){flame(-47,-126,1,0);flame(49,-86,1.1,2)}
   return
  }
  if(key==="barricade"||key==="trap"){
   const trap=key==="trap";
   if(trap){
    path([[-154,-26],[-113,-83],[107,-83],[154,-26],[106,-6],[-94,-6]],wall);
    path([[-128,-31],[-90,-72],[98,-72],[131,-28],[89,-14],[-83,-15]],black)
   }
   if(!ruin)for(let i=-2;i<=2;i++)local(i*(trap?45:64),trap?-21:-6,1,()=>{
    const h=down?34:build?59:broken&&i===-1?48:trap?76:104;
    for(const s of trap?[1]:[-1,1]){
     const x=trap?i*4:s*29;
     bar(trap?0:-x,0,x,-h,trap?11:14,wood);
     path([[x-8,-h+3],[x+(trap?2:s*11),-h-19],[x+8,-h+3]],sand)
    }
   });
   if(!trap&&!lost){
    box(-180,-63,360,18,ink,null);box(-180,-61,360,14,wood,null);box(-180,-60,360,3,tint(wood,44),null);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)line(i*64+j*5-2,-64,i*64+j*5+2,-43,gold,3)
   }
   if(trap&&!lost&&!build)for(let i=-5;i<=5;i++){
    const x=i*22;bar(x,-62,x+16,-20,6,brick);
    path([[x-17,-9],[x-25,-22],[x-4,-16],[x,-34],[x+8,-18],[x+19,-22],[x+16,-7]],"#788244")
   }
   if(lost){bar(-123,-10,118,-26,10);scatter(0,-11,121,20)}
   if(repair||build)for(let i=0;i<3;i++)bar(-96,-6-8*i,26,-6-8*i,6,sand);
   if(fire){flame(-72,-38,.83,1);flame(53,-41,.97,0)}
   return
  }
  if(key==="gate"){
   const h=lost?56:118*H;
   both(()=>{
    path([[45,-2],[45,-h],[132,-h],[168,-2]],wall);
    for(let i=10;i<h;i+=10)line(52,-i,160-32*i/h,-i,brick,1.5);
    bar(50,-5,50,-h,12);bar(43,-h,141,-h,11)
   });
   if(!lost){
    box(-44,-h,88,h,black);
    if(!build)both(()=>{
     box(1,-h+12,42,h-12,wood);
     for(let j=0;j<3;j++){bar(5,-14-j*28,42,-14-j*28,5,brick);pin(14,-14-j*28,3)}
    });
    bar(-54,-h+3,54,-h+3,13)
   }
   hall(0,-h-3,152,61,48,5,{gate:false});
   if(!lost)fence(-118,-h-6,236);else scatter(0,-9,76,18)
  }else{
   const high=key==="tower",signal=key==="beacon",h=lost?37:(high?124:signal?116:89)*H;
   deck(-3,high?86:108,h);const y=-h-13;
   if(high)hall(0,y,116,82,61,3,{open:true,flat:.39});
   else if(lost){
    if(down)local(-11,y-25,1,()=>{
     c.rotate(-.35);
     if(signal)for(let j=0;j<6;j++)bar(-48+j*4,-6*j,48-j*5,-4*j,8,brick);
     else engine(.58)
    });
    scatter(0,y,75,14)
   }
   else if(signal){
    for(let i=-2;i<=2;i++){
     bar(-51,y-17-i*7,51,y-17+i*7,8,brick);
     if(!build)bar(-40+i*19,y-20,-51+i*24,y-61,8)
    }
    if(!build){
     box(-61,y-36,122,22,wood);
     for(const i of [-1,0,1])bar(i*41,y-40,i*41,y-9,8,brick);
     path([[-45,y-36],[-41,y-57],[-28,y-47],[-17,y-76],[-3,y-53],[18,y-84],[24,y-52],[41,y-66],[46,y-36]],"#d9521d");
     path([[-27,y-36],[-17,y-60],[-9,y-44],[16,y-63],[24,y-36]],sun,null);
     for(let j=0;j<7;j++)dot(j*7+6*Math.sin(j),y-83-j*13,13+j*2,"#473a3080",18+j)
    }
   }else{
    bar(0,y,0,y-61,21);bar(-56,y-43,26,y-43,13);bar(-60,y,0,y-43,8);bar(60,y,0,y-43,8);
    if(!build)local(0,y-55,1,()=>engine(.72))
   }
   if(!lost){
    fence(high?-66:-87,y+3,high?132:174);
    for(const x of [-29,-5])bar(x,-5,x+10,y+3,6,brick);
    for(let j=0;j<h/13;j++)bar(-29+j,-9-j*13,-5+j,-9-j*13,4,sand)
   }
   if(broken&&!lost)breach(34,-h*.6,.42+broken/145)
  }
  if(build||repair)scaffold(-80,-6,152,65);
  if(fire){flame(-48,-146,1,0);flame(38,-92,.97,1)}
 }
}
// 侧视图把弓面略转向观者，双梢连弦收在同一弩机。弩台和车共用弓架。
function engine(scale){
 local(0,0,scale,()=>{
  const beam=(a,b,x,y,w,col)=>{line(a,b,x,y,ink,w+4);line(a,b,x,y,col,w)};
  beam(-106,0,107,0,16,o.wood);line(-98,-4,96,-4,gold,3);
  for(const s of [-1,1]){
   const t=s*77;
   path([[80,0],[84,t*.38],[59,t*.85],[34,t],[48,t*.71],[62,t*.36],[62,0]],o.roof);
   line(74,0,73,t*.38,gold,4);line(73,t*.38,49,t*.86,gold,4);
   beam(44,t*.91,34,t,7,"#f6dfa5");line(34,t,-74,-9,ink,3)
  }
  box(60,-12,24,24,gold);box(-91,-24,22,39,o.roof);
  for(const j of [-1,0,1]){
   const y=-13+j*8;
   beam(-76,y,123,y,3,"#ffe4ac");
   path([[119,y-5],[144,y],[119,y+5]],"#d7d4bf")
  }
  dot(-80,1,8,gold);dot(-80,1,4,ink)
 })
}
function siege(){
 const beam=(x,y,a,b,w)=>{line(x,y,a,b,ink,w+4);line(x,y,a,b,o.wood,w);line(x,y-3,a,b-3,gold,2)};
 for(const x of [-77,68]){
  beam(x,-47,0,-126,16);beam(x,-49,x,-116,12)
 }
 beam(-132,-51,126,-51,21);beam(-114,-89,95,-89,12);
 box(-99,-117,184,22,o.wood);
 for(let i=-3;i<=3;i++)box(24*i-8,-115,16,16,i%2?o.roof:gold);
 local(8,-132,1,()=>{c.rotate(-.07);engine(1.02)});
 beam(-117,-62,-117,-159,9);beam(-138,-155,-96,-155,6);
 for(const x of [-79,73]){
  dot(x,-43,46,ink);dot(x,-43,43,"#ac6537");dot(x,-43,36,ink);dot(x,-43,33,o.roof);
  for(let i=0;i<12;i++)line(x,-43,x+32*Math.cos(i*Math.PI/6),-43+32*Math.sin(i*Math.PI/6),gold,4);
  dot(x,-43,14,ink);dot(x,-43,10,gold);dot(x,-43,5,o.wood)
 }
}
const hallFields="roof wall wood material rise body window",shed="roof wood material rise body";
registerRealm("hanguo",{name:"韩",colors:["#666860","#e3be89","#853923"],draw,ownStages:true,siege,siegeName:"连弩车",
 labels:{hq:"新郑王宫",house:"洧水民舍",workshop:"仓城冶坊",barracks:"执戟营",grainvault:"粟仓",goldvault:"布币库",
  vault:"后端湾范窑",logistics:"少府辎车院",guild:"阳翟商市",academy:"申子学堂",rangeCamp:"溪子射场",stable:"宜阳马厩",
  wall:"新郑城垣",gate:"郑北门",tower:"候楼",ballista:"劲弩台",beacon:"成皋烽候",barricade:"交木拒马",trap:"覆草陷坑"},
 straw:["grainvault","stable","rangeCamp"],
 options:{hq:hallFields+" door base orn",house:hallFields+" door orn",workshop:hallFields+" orn",barracks:hallFields+" door orn",
  grainvault:hallFields+" door orn",goldvault:hallFields+" door orn",vault:shed+" orn",logistics:hallFields+" orn",guild:shed+" orn",
  academy:hallFields+" door orn",rangeCamp:shed+" orn",stable:shed+" orn",wall:"wall wood orn",gate:hallFields+" orn",tower:shed+" orn",
  ballista:"roof wood body orn",beacon:"wood body orn",barricade:"wood",trap:"wood wall"}});
})();
