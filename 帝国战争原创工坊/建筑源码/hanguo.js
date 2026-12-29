// 新郑 · 试画。默认 A，构图对照时传入 plan:"B"。单位为工坊设计像素。
(()=>{
function draw(key,time){
 const {stage,wood,wall,roof,orn}=o,straw=o.material==="茅草",tile=straw?"#bb883e":roof;
 const build=stage==="施工",repair=stage==="维修",fire=stage==="燃烧",down=stage==="坍塌",ruin=stage==="废墟";
 const broken=Math.max(o.damage,repair?42:stage==="受损"?74:fire?33:0);
 const sand="#d6aa72",sun="#ffdf9c",brick="#8f6348",black="#281f21",pale="#faebc9",red="#a44823";
 const level=o.base/100,H=o.body/100,B=o.plan==="B",palace=key==="hq",house=key==="house";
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
 function canopy(y,w,rise,flat=.56,skirtOnly=false){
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
  if(skirtOnly){bar(-a,t,a,t,5,tile);return}
  bar(-a-5,t,a+5,t,straw?7:11,straw?brick:tile);
  if(!straw)both(()=>{
   line(0,t-3,a,t-3,orn?gold:edge,2);
   path([[a-12,t-4],[a+2,t-8],[a+7,t-14],[a+12,t-13],[a+10,t-2],[a+3,t+5],[a-9,t+3]],tile);
   if(orn)pin(a+3,t-3,3)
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
   if(opts.double){
    const high=t-48*H;
    if(!build)box(-w*.57,high,w*1.14,t-high,wood);
    for(let i=-3;i<=3;i++)bar(i*w*.17,high,i*w*.17,t,6,wood);
    canopy(t-7,w,22,.59,true);canopy(high,w*.8,rise,.45)
   }else canopy(t-7,w,rise,opts.flat);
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
  if(!B){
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
  }else{
   const h=66*level;
   deck(-3,192,26);deck(-32,119,h);
   hall(0,-h-44,139,72,53,3,{double:true});
   both(()=>{
    hall(130,-37,78,49,40,3,{gate:false,flat:.41});
    fence(72,-31,106)
   });
   steps(0,2,35,h+44);
   fires=[[-65,-h-112,.91],[59,-h-71,.93],[-148,-83,.78],[109,-52,.82]];
   frame=[-93,-h-37,122,67]
  }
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
 }else{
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
 }
 if(build||repair)scaffold(...frame);
 if(fire)fires.forEach(([x,y,s],i)=>flame(x,y,s,i))
}
// 完整登记要求 19 项。首轮先登记三个真实条目，再启用自绘七态，避免在工作台列出空建筑。
const sample={name:"韩",colors:["#3e5551","#edcc95","#853923"],draw,
 labels:{hq:"新郑王宫",house:"洧水民舍",workshop:"仓城铸铁坊"},
 options:{hq:"roof wall wood material rise body window door base orn",
  house:"roof wall wood material rise body window door orn",workshop:"roof wall wood material rise body window orn"}};
registerRealm("hanguo",sample);
sample.ownStages=true;
})();
