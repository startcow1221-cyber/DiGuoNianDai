// 临淄：前向长檐、分段土台与柱廊。形制推演和资料边界见齐国设计.md。
function qiBuilding(key,time){
 const {wood,roof,wall,stage}=o,soot='#382c26',lac='#392829',bone='#ffe7bf',clay='#bd885b';
 const building=stage==='施工',fall=stage==='坍塌',ruin=stage==='废墟',lost=fall||ruin,repair=stage==='维修';
 const damage=Math.max(o.damage,stage==='受损'?62:repair?42:stage==='燃烧'?21:0);
 const fire=stage==='燃烧',straw=o.material==='茅草',slate=straw?'#b69258':roof;
 const timber=lost?'#674634':wood,light=tint(timber,54),height=o.body/100;
 const grad=(y,h,a,b)=>{const v=c.createLinearGradient(0,y,0,y+h);v.addColorStop(0,a);v.addColorStop(1,b);return v};
 function beam(x,y,a,b,w=7,col=timber){
  line(x,y,a,b,ink,w+2);line(x,y,a,b,col,w);line(x-1,y-1,a-1,b-1,tint(col,52),1.3)
 }
 function platform(x,y,w,h,steps=0){
  local(x,y,1,()=>{
   const r=Math.min(h*.24,12);
   path([[-w,0],[-w+r,-h],[w-r,-h],[w,0]],grad(-h,h,'#e2bd86','#b68c62'));
   for(let j=6;j<h;j+=6){
    const a=w-r*j/h;
    line(-a+2,-j,a-2,-j,'#74512a66',1);
    for(let k=-a+6+(j*3%23);k<a-9;k+=29)line(k,3-j,k+7,2-j,'#f6dca375',1.5)
   }
   box(-w+r-3,-h-5,2*(w-r+3),7,'#91694d');
   line(-w+r-2,-h-4,w-r+2,-h-4,bone,2);
   if(!steps)return;
   const n=Math.ceil(h/6);
   for(let j=0;j<n;j++){
    const a=steps+j*1.6,b=-h-4+j*(h+4)/n;
    box(-a,b,a*2,(h+4)/n,'#c7b18a');line(-a+1,b+1,a-1,b+1,bone,1.7)
   }
   both(()=>beam(steps+4,-h-5,steps+n*1.6+5,-1,4,'#ab906e'))
  })
 }
 function column(x,y,h,w=9){
  box(x-w*.85,y-6,1.7*w,7,'#af9e84');line(x-w*.7,y-5,x+w*.7,y-5,bone,1.5);
  if(ruin&&Math.abs(x)%3===0)return;
  if(lost){
   const top=y-(ruin?8:19)-(Math.abs(x*13)%17)*(ruin?.8:2);
   path([[x-w*.5,y-6],[x-w*.5,top],[x,top+6],[x+w*.5,top-4],[x+w*.5,y-6]],timber);
   line(x-2,top+8,x-2,y-8,soot,2);return
  }
  box(x-w/2,y-h,w,h-6,timber);
  line(x-w*.28,y-h+1,x-w*.28,y-7,light,1.7);
  for(const v of [y-10,y-h+6])box(x-w*.56,v-2,w*1.12,4,lac);
  path([[x-w,y-h-7],[x+w,y-h-7],[x+w*.62,y-h+2],[x-w*.62,y-h+2]],timber);
  box(x-w*1.35,y-h-10,w*2.7,5,lac);
  if(o.orn)line(x-w,y-h-7,x+w,y-h-7,'#dfbc80',1.6)
 }
 // 山面退向两侧。瓦顶举高取进深的四分之一，茅顶三分之一。
 function eaves(x,y,w,depth,hit=0){
  const h=depth/(straw?3:4)*o.rise/100,ridge=Math.max(w*.29,w-depth*.37);
  local(x,y,1,()=>{
   const split=damage>0&&hit!==0,notch=Math.min(1,damage/80);
   if(split){
    const a=hit*w;
    path([[a-w*.27*notch,0],[a-w*.19*notch,-h*.58*notch],[a,-h*.82*notch],[a+w*.18*notch,-h*.58*notch],[a+w*.26*notch,0]],soot);
   }
   c.save();
   if(split){
    const x0=hit*w,a=w*.28*notch;
    c.beginPath();c.moveTo(-w-10,-h-23);c.lineTo(-w-10,20);c.lineTo(x0-a,20);
    for(let i=0;i<9;i++)c.lineTo(x0+a*(i/4-1),-h*notch*(.19+.67*Math.sin(Math.PI*i/8))+(i%2?6:-2));
    c.lineTo(x0+a,20);c.lineTo(w+10,20);c.lineTo(w+10,-h-23);c.closePath();c.clip()
   }
   box(-w+5,-3,2*w-10,11,lac);line(-w+7,5,w-7,5,light,2);
   path([[-w,0],[-ridge,-h],[ridge,-h],[w,0]],grad(-h,h,tint(slate,30),tint(slate,-19)));
   const n=Math.ceil(w/(straw?4:9)),step=w/n;
   for(let j=-n;j<=n;j++){
    const a=j*step,b=Math.max(-ridge,Math.min(ridge,a*.91));
    const top=Math.abs(a*.91)<=ridge?-h:-h*(w-Math.abs(a))/(w-ridge/.91);
    line(a,0,Math.abs(a*.91)>ridge?a*.91:b,top,tint(slate,-41),straw?1:3.6);
    line(a-1,-1,a*.91-1,top,tint(slate,43),1.45);
    if(straw){line(a,0,a-1,4+2*Math.sin(j*32),slate,2);continue}
    // 半瓦当在檐口压住瓦垄，树枝简化为三笔。
    c.beginPath();c.arc(a,2,step*.47,Math.PI,Math.PI*2);c.closePath();c.fillStyle=tint(roof,-34);c.fill();c.strokeStyle=ink;c.lineWidth=1;c.stroke();
    if(o.orn){line(a,1,a,-1.5,'#e2d7b7',1);line(a-2,-.7,a,1,'#e2d7b7');line(a,1,a+2,-.7,'#e2d7b7')}
   }
   both(()=>{
    beam(ridge,-h,w,0,4,tint(slate,-18));
    box(ridge-4,-h-8,8,9,tint(slate,4))
   });
   beam(-ridge-3,-h-3,ridge+3,-h-3,5,tint(slate,-22));
   c.restore();
   if(split){
    const p=hit*w;
    for(let j=-1;j<=1;j++)beam(p+j*6,-h*notch*.59,p+8+j*8,7-j*4,3,'#684431')
   }
  })
 }
 function windowBay(x,y,w,h){
  box(x-w,y-h,w*2,h,lac);
  const n=o.window;
  for(let j=-n;j<=n;j++)line(x+j*w/(n+1),y-h+2,x+j*w/(n+1),y-2,'#bd8050',2);
  line(x-w,y-h*.42,x+w,y-h*.42,light,2)
 }
 function gate(x,y,w,h){
  local(x,y,1,()=>{
   box(-w-4,-h-5,2*w+8,h+5,lac);
   both(()=>{
    box(1,-h,w-2,h,timber);
    for(let i=1;i<=3;i++)line(w*i/4,-h+1,w*i/4,-1,tint(wood,-28),1.4);
    for(const v of [-h+5,-h*.24]){
     box(0,v,w,7,lac);line(2,v+2,w-1,v+2,bone,1.7);
     for(let j=1;j<4;j++)dot(w*j/4,v+5,1.35,gold)
    }
    if(o.orn)local(w*.38,-h*.5,Math.min(1,w/24),()=>{
     path([[-8,-6],[-2,-4],[0,-8],[3,-4],[8,-6],[6,2],[0,6],[-6,2]],'#c39657');
     dot(-3,-1,1.5,ink);dot(3,-1,1.5,ink);dot(0,5,5,gold);dot(0,5,2.8,lac)
    })
   })
  })
 }
 function hall(x,y,w,h,depth,kind,hit=0){
  local(x,y,1,()=>{
   const spacing=w/(kind==='main'?3:2),v=-h,main=kind==='main';
   if(kind==='gallery'&&!lost&&!building){
    box(-w+4,v,w*2-8,h,grad(v,h,'#543329','#b9865e'));
    box(-w*.8,v+6,w*1.6,h-12,grad(v,h,'#8d6747','#fbdeb2'));
    line(-w+8,-5,w-8,-5,bone,2)
   }
   if(!lost&&!building&&kind!=='gallery'){
    box(-w,-h,w*2,h,grad(v,h,'#392827',kind==='study'?'#72503c':'#634437'));
    if(main){
     box(-w*.70,v,w*1.4,h,wall);
     both(()=>windowBay(w*.50,-h*.21,w*.107,h*.51));
     gate(0,0,Math.min(spacing*.82,spacing*.68*o.door/100),h*.91);
     both(()=>{
      beam(w*.78,-3,w*.78,v+5,5);
      line(w*.78,v+7,w*.96,v+24,light,4)
     })
    }else if(kind==='study'){
     box(-w+12,v+9,w*2-24,h-12,grad(v,h,'#49312b','#9a6447'));
     for(let j=-2;j<=2;j++){
      box(j*33-13,v+11,26,29,'#dfc695');
      for(let i=-2;i<=2;i++)line(j*33+i*5,v+11,j*33+i*5,v+40,timber,1.7)
     }
     beam(-75,-29,75,-29,4)
    }else if(kind==='wing'){
     box(-w*.77,v+4,w*1.54,h-4,wall);windowBay(0,-h*.19,w*.32,h*.53)
    }
    box(-w,v,w*2,h*.32,'#210f1159',null)
   }
   const n=main?3:2;
   for(let j=-n;j<=n;j++){
    if(j===0||kind==='study'&&Math.abs(j)===1)continue;
    column(j*spacing,0,h-3,main?10:7)
   }
   if(lost)return;
   beam(-w-11,v-4,w+11,v-4,7);
   if(building){beam(-w,v-5,0,v-depth/4);beam(0,v-depth/4,w,v-5);return}
   eaves(0,v-11,w+19,depth,hit)
  })
 }
 function scorch(x,y,s){
  local(x,y,s,()=>{
   dot(0,-4,41,'#6f332675',8);
   for(let j=0;j<6;j++){
    const a=13*j-37,v=-4-(j*13%7);
    path([[a-8,v],[a-2,v-7],[a+10,v-5],[a+13,v],[a,v+3]],j%2?'#ab5536':'#904c36','#663726',1)
   }
   for(let i=-4;i<=4;i++)local(i*7,-8-(i*3%8),1,()=>{
    c.rotate(Math.sin(i*8)*.48);
    path([[-8,0],[-5,-8],[6,-8],[8,-3],[4,1]],tint(roof,-22));line(-4,-6,5,-6,tint(roof,31),2)
   })
  })
 }
 function wreck(x,y,s,angle){
  local(x,y,s,()=>{
   scorch(0,0,1.25);
   c.rotate(angle);
   beam(-43,-7,52,-9,9,soot);
   if(ruin)return;
   if(['house','grainvault','stable'].includes(key)&&straw){
    for(let i=-3;i<=3;i++)beam(i*11,-5,i*9+11,-28-6*Math.cos(i),6,i%2?'#85613d':hay);
    beam(-41,-16,43,-19,5,soot);return
   }
   beam(-37,-8,35,-53,8,'#543329');
   path([[-38,-13],[-24,-45],[27,-45],[37,-26],[22,-22],[14,-9]],roof);
   for(let i=-3;i<=3;i++)beam(i*8,-44,i*10,-14-Math.max(i*4,0),3,tint(roof,-29))
  })
 }
 function blaze(x,y,h,phase){
  if(!fire)return;
  local(x,y,1,()=>{
   const t=time*4+phase,w=h*.32,k=Math.sin(t)*w*.45;
   for(let i=0;i<3;i++)dot(k+i*5,-h*.8-i*h*.19,9+i*2,'#3a2f2a52',10+i*2);
   const glow=c.createRadialGradient(0,-h*.3,1,0,-h*.3,h*.8);
   glow.addColorStop(0,'#ff993b9c');glow.addColorStop(1,'#ff731500');dot(0,-h*.3,h*.8,glow);
   for(let j=0;j<3;j++){
    const a=(j-1)*w*.55,b=h*(j===1?.96:.54+.13*j)*(1+.13*Math.sin(t+j*2)),r=w*(j===1?.7:.46);
    c.beginPath();c.moveTo(a-r,0);c.bezierCurveTo(a-2*r,-b*.6,a+r+k,-b*.55,a+k,-b);
    c.bezierCurveTo(a+2*r+k,-b*.6,a+r*.45,-b*.55,a+r,-b*.28);
    c.quadraticCurveTo(a+r*1.5,6,a-r,0);c.fillStyle=j===1?'#ff8024':'#dc4017';c.fill()
   }
   c.beginPath();c.moveTo(-w*.46,0);c.quadraticCurveTo(-w*.6,-h*.18,k,-h*.56);c.quadraticCurveTo(w*.78,-h*.25,w*.35,1);c.fillStyle='#fff09c';c.fill()
  })
 }
 function scaffold(x,y,w,h){
  if(!repair&&!building)return;
  local(x,y,1,()=>{
   for(const a of [-w,0,w])beam(a,0,a,-h,4,'#bb8349');
   for(let j=0;j<3;j++){
    const top=-h+j*h/3;beam(-w-6,top,w+6,top,4,'#dfae6d');
    for(let i=-1;i<1;i++)line(i*w,top,(i+1)*w,top+h/3,soot,2)
   }
   for(let j=0;j<3;j++)box(w-24,-6-j*6,51,6,'#ce9357')
  })
 }
 function palace(){
  const h=35*o.base/100,y=-h-5;
  const middle=y-23*height;
  platform(0,0,190,h,33);
  // 退台在后，侧廊压在台肩前，中央留出踏道。
  platform(0,y,130,y-middle,25);
  hall(0,middle-4,119,89*height,237,'main',-.49);
  both(()=>{
   const x=145,w=45;
   hall(x,y,w,50*height,91,'gallery',.45);
   if(!lost){
    for(let j=0;j<=4;j++)beam(x-w+j*w*.5,y,x-w+j*w*.5,y-16,3);
    beam(x-w-4,y-15,x+w+3,y-15,4)
   }else wreck(x,y,.83,-.14)
  });
  if(lost){
   wreck(-27,middle,1.1,.17);wreck(52,middle,.81,-.3);
   if(fall)beam(-99,middle-45,-33,y-6,10,soot);
   scorch(34,-5,.8);return
  }
  if(damage)scorch(-68,y,.42+damage/160);
  scaffold(-75,y,43,147*height);
  blaze(0,middle-9,68,.8);blaze(-53,middle-66,55,3.2);blaze(129,y-12,59,4);blaze(169,y-48,37,1.5)
 }
 function drum(x,y,s){
  local(x,y,s,()=>{
   dot(0,0,27,ink);dot(0,0,24,wood);dot(0,0,20,'#e8bd80');dot(-3,-3,15,'#f2d59b');
   for(let j=0;j<12;j++)dot(Math.cos(j*.524)*22,Math.sin(j*.524)*22,1.5,gold);
   dot(0,0,7,'#aa5835');dot(0,0,3,lac)
  })
 }
 function wares(x,y){
  local(x,y,1,()=>{
   // 素陶罐、束口盐囊、卷帛。
   for(const a of [-24,0,21])local(a,0,a===0?1:.76,()=>{
    path([[-10,0],[-15,-17],[-9,-27],[7,-29],[15,-17],[10,0]],a===0?'#b45c39':'#745043');
    box(-8,-32,16,7,clay);dot(0,-32,8,ink,2.5);line(-11,-16,11,-16,bone,2)
   });
   for(let i=0;i<3;i++)local(36+i*21,-2,i===1?1:.84,()=>{
    path([[-11,0],[-15,-12],[-6,-24],[-11,-32],[9,-32],[5,-24],[14,-11],[12,0]],'#f0dfbc');
    line(-7,-24,7,-24,ink,3)
   })
  })
 }
 function market(){
  platform(0,0,181,11,20);
  const y=-16;
  for(const s of [-1,1]){
   const x=s*117;
   hall(x,y,66,60,110,'wing',s*.56);
   if(lost){wreck(x,y,1.05,s*.13);continue}
   if(building)continue;
   box(x-53,-73,106,23,'#d8b57c');
   for(let i=-12;i<=12;i++)line(x+i*4,-71,x+i*4,-50,'#9a6f42',1);
   line(x-52,-53,x+52, -53,'#814f31',2);
   if(s<0)wares(-157,y);
   else{
    box(72,-40,90,23,timber);box(70,-44,95,6,clay);
    for(let j=0;j<3;j++){
     const a=80+29*j,col=['#e7b96f','#8b4930','#899584'][j];
     box(a,-57,25,13,col);dot(a+22,-50,7,ink);dot(a+22,-50,5,bone);dot(a+22,-50,2,'#875439')
    }
    if(o.orn)local(165,-68,1,()=>{
     line(0,-5,0,3,ink,2);
     path([[1,0],[-6,6],[-5,23],[-2,29],[-2,37],[3,37],[4,25],[6,17]],gold);
     dot(0,39,6,ink);dot(0,39,5,gold);dot(0,39,2,ink)
    })
   }
  }
  platform(0,-6,63,18,18);
  for(const a of [-49,-30,30,49])column(a,-28,70,10);
  if(lost){
   wreck(0,-27,1.17,-.19);
   if(fall)beam(-22,-97,51,-29,9,soot);
   drum(-39,-21,.64);return
  }
  beam(-61,-98,61,-98,12);
  if(!building){
   both(()=>{
    beam(29,-60,49,-94,5);
    box(33,-92,13,13,lac);
    if(o.orn)line(39,-90,39,-82,gold,2)
   })
  }
  if(building){
   for(const x of [-40,40])beam(x,-98,x,-123);
   beam(-48,-123,48,-123)
  }else eaves(0,-108,78,76,.42);
  for(const a of [-40,40])column(a,-123,62);
  beam(-52,-189,52,-189,8);
  if(!building){
   for(const a of [-15,15])line(a,-188,a*.7,-166,ink,4);
   drum(0,-155,.97);eaves(0,-196,74,137,-.34);
   for(let i=-3;i<=3;i++)beam(i*14,-125,i*14,-134,3);
   beam(-49,-134,49,-134,4)
  }
  if(damage)scorch(74,-6,.7);
  scaffold(54,-14,33,repair?178:117);
  blaze(-119,-45,44,1.9);blaze(-91,-67,33,3.6);blaze(39,-105,71,.9);blaze(-16,-177,54,1.3)
 }
 function academy(){
  // 把后三排院落向两侧错开，露出天井、通道和沿纵深收窄的院墙。
  platform(0,0,197,13,20);
  path([[-196,-18],[-153,-166],[153,-166],[196,-18]],'#c59c6a');
  path([[-23,-18],[-13,-169],[13,-169],[23,-18]],'#e5cd9e');
  for(let j=0;j<7;j++)line(-18,-62-j*15,18,-62-j*15,'#987451',2);
  both(()=>{
   const h=lost?11:32;
   path([[151,-166],[151,-166-h],[196,-23-h],[196,-18],[180,-18]],wall);
   beam(151,-166-h,196,-23-h,7,roof);
   for(let i=0;i<4;i++)column(151+i*15,-166+i*48,h,6)
  });
  for(const [x,y,w] of [[-78,-161,65],[94,-138,61],[-114,-104,48]]){
   platform(x,y+8,w+9,5);
   if(lost){wreck(x,y,.71,x>0?.19:-.08);continue}
   hall(x,y,w,39,100,'wing',x>0?.4:-.4)
  }
  // 横墙划开讲堂与后院，中央留门。
  both(()=>{
   box(24,-111,142,21,wall);beam(23,-111,166,-111,5,roof);
   column(25,-89,21,6)
  });
  platform(0,-18,124,13,17);
  local(0,5,.78,()=>{
   hall(0,-49,113,75,148,'study',-.58);
   if(!lost&&!building){
    windowBay(-86,-72,13,28);windowBay(86,-72,13,28);
    for(let j=-1;j<=1;j++)local(j*58,-48,j===0?1.22:1,()=>{
     path([[-26,2],[-21,-21],[19,-21],[26,2]],'#ccad6c');
     for(let k=-4;k<=4;k++)line(k*5,1,k*4,-20,'#92602e',1.2);
     box(-18,-12,5,10,lac);box(14,-12,5,10,lac);box(-22,-15,44,5,wood);
     local(-5,-16,1,()=>{
      c.rotate(j*.18);
      box(-9,-8,19,8,'#f2cf85');for(let i=-2;i<=2;i++)line(i*3,-7,i*3,-1,'#a36b38',1);
      line(-8,-5,9,-5,lac,1);dot(10,-4,4,bone);dot(10,-4,1.8,wood)
     })
    })
   }
  });
  if(lost){wreck(-67,-36,1.16,-.22);wreck(46,-33,.8,.13)}
  both(()=>{
   const h=lost?16:32;
   box(39,-16-h,141,h,ruin?'#bc865e':wall);
   beam(39,-16-h,181,-16-h,7,roof);
   column(175,-15,h,6);column(40,-15,h,7)
  });
  if(lost){scorch(-125,-12,.67);return}
  // 旁开院门以保留前堂的视线。
  for(const x of [90,152])column(x,-13,55,7);
  if(!building){
   gate(121,-14,24,41);eaves(121,-72,50,75,.32)
  }else beam(83,-72,159,-72)
  if(damage)scorch(-76,-20,.65);
  scaffold(-81,-20,43,123);
  blaze(-70,-116,66,2);blaze(-36,-56,51,3.6);blaze(120,-42,39,.9);blaze(82,-162,38,1.3)
 }

 // 各座共用的院墙、双坡屋架和散落茅束。院墙两端收分。
 const earth=tint(wall,-51),hay='#c89b53';
 function fence(x,y,w,h){
  path([[x,y],[x+6,y-h],[x+w-6,y-h],[x+w,y]],grad(y-h,h,wall,earth));
  beam(x+3,y-h,x+w-3,y-h,5,tint(earth,-55));
  for(let i=8;i<h;i+=9)line(x+7,y-i,x+w-7,y-i,tint(earth,-16))
 }
 function shed(x,y,w,h,d,n){
  local(x,y,1,()=>{
   if(!lost&&!building){
    box(-w,-h,w*2,h,grad(-h,h,'#402b26','#ad7851'));
    for(let i=0;i<n;i++){
     const a=w*(i*2/n-1);
     box(a+4,-h+10,2*w/n-8,h-15,i%2?'#53382e':'#664134')
    }
   }
   for(let j=0;j<=n;j++)column(w*(2*j/n-1),0,h,9);
   if(lost){wreck(0,0,1,-.12);return}
   beam(-w-6,-h-4,w+6,-h-4);
   if(building){
    for(let j=-w;j<=w;j+=w/2)beam(j,-h-5,j+18,-h-5-d/4,4);
    beam(-w+18,-h-5-d/4,w+18,-h-5-d/4);return
   }
   const a=w+19,b=-h-11,r=d*o.rise/(straw?300:400);
   path([[-a,b],[-a+18,b-r],[a+18,b-r],[a,b]],grad(b-r,r,tint(slate,30),tint(slate,-14)));
   path([[a,b],[a+18,b-r],[a+24,b-4]],earth);
   for(let i=-a;i<a;i+=straw?4:9){
    line(i,b,i+18,b-r,tint(slate,-45),straw?1:4);
    line(i+2,b,i+20,b-r,tint(slate,39),1.4)
   }
   beam(-a+14,b-r,a+22,b-r,5,tint(slate,-25));
   beam(-a,b,a+2,b,7,straw?hay:roof);
   if(o.orn)for(let j=-a;j<a;j+=10)line(j,b-2,j,b+3,straw?'#725135':bone,2);
   if(damage){
    const m=damage*.36;
    path([[-a*.48-m,b],[-a*.48-6,b-r*.61],[-a*.48+m,b+4]],soot);
    for(let i=-1;i<=1;i++)beam(-a*.48+i*m*.57,b+6,-a*.48+9+i*m*.42,b-r*.52,3)
   }
  })
 }
 function bundle(x,y,s){
  local(x,y,s,()=>{
   path([[-13,0],[-8,-19],[-19,-46],[0,-50],[18,-44],[8,-17],[13,0]],hay);
   for(let j=-3;j<=3;j++)line(j*2,-12,j*5,-42-(j%2)*5,'#ffe49a',2);
   beam(-10,-19,10,-19,4,soot)
  })
 }
 function home(){
  platform(0,0,172,10,20);
  shed(-40,-15,100,90,133,2);
  if(lost){fence(53,-12,112,16);wreck(-109,-14,.9,.18);return}
  if(!building){
   box(-134,-93,186,75,wall);
   beam(-41,-93,-41,-16,6);beam(-134,-93,52,-93,6);
   beam(-131,-87,50,-87,4,tint(earth,-36));
   gate(-80,-16,23,62);windowBay(8,-39,26,40);
   // 院墙后设井架、吊桶。
   dot(119,-29,36,ink,12);box(83,-30,72,15,'#8c755d');
   dot(119,-32,37,earth,11);dot(119,-32,27,soot,7);
   beam(97,-22,97,-98);beam(144,-20,144,-98);beam(87,-98,154,-98,6);
   dot(122,-96,9,lac);line(122,-96,122,-64,ink,3);
   path([[111,-66],[132,-66],[129,-48],[114,-48]],clay);
   bundle(-135,-14,1.04)
  }
  fence(-166,-9,75,32);fence(43,-9,121,23);
  scaffold(-92,-10,34,119);blaze(-85,-65,75,.7);blaze(14,-38,44,3)
 }
 function granary(){
  platform(0,0,185,17,16);
  for(const [x,h,r] of [[0,142,65],[-112,92,52],[112,92,52]]){
   local(x,-21,1,()=>{
    const top=lost?(ruin?17:42):h;
    const fill=c.createLinearGradient(-r,0,r,0);
    fill.addColorStop(0,earth);fill.addColorStop(.35,wall);fill.addColorStop(1,tint(earth,-64));
    if(!building){
     box(-r,-top,2*r,top,fill);dot(0,0,r,ink,9);dot(0,-2,r-1,fill,9);
     for(let j=-top+12;j<0;j+=23){
      c.beginPath();c.ellipse(0,j,r,9,0,0,Math.PI);c.strokeStyle=timber;c.lineWidth=4;c.stroke()
     }
    }
    if(lost){dot(0,-top,r,soot,8);wreck(0,-top,.8,.16);return}
    for(let j=-1;j<=1;j+=2)beam(j*r*.83,0,j*r*.83,-h,5);
    beam(-r,-h,r,-h);
    const y=-h-(straw?1.05:.8)*r*o.rise/100;
    if(building){both(()=>beam(0,y,r,-h,4));return}
    dot(0,-h,r+13,ink,15);dot(0,-h-2,r+12,slate,14);
    path([[-r-13,-h],[0,y],[r+13,-h]],grad(y,-h-y,tint(slate,49),slate));
    for(let j=-12;j<=12;j++){
     const v=-h+12*Math.sqrt(1-j*j/144);
     line(0,y,j*(r+12)/12,v,tint(slate,j%2?29:-36),2.2)
    }
    if(o.orn){beam(0,y,0,y-13,8,hay);beam(-7,y,7,y,3)}
    box(-16,-h+23,32,35,timber);box(-11,-h+27,22,26,lac);
    if(damage&&x<=0){
     path([[-31,-h],[-21,-h-15],[-18,y+24],[-9,y+12],[4,-h+9],[-14,-h+5]],soot);
     beam(-20,-h+6,-10,y+22,3,clay)
    }
   })
  }
  if(lost)return;
  both(()=>fence(52,-10,122,32));
  if(!building)for(const x of [-54,-28,38,60])bundle(x,-9,x===38?1.2:.9);
  scaffold(-37,-18,44,168);blaze(-24,-139,66,2);blaze(-122,-84,42,4);blaze(64,-34,50,1)
 }
 function spear(x,y,h){
  beam(x,y,x,y-h,5,'#7a4228');
  path([[x-8,y-h],[x,y-h-30],[x+8,y-h],[x,y-h+5]],'#cfcdc1');
  line(x,y-h-26,x,y-h,ink,2);
  if(o.orn)beam(x,y-h+4,x,y-h+12,8,wood)
 }
 function drill(){
  platform(0,0,192,19,34);
  shed(-97,-24,66,77,105,2);
  if(lost){
   fence(43,-17,124,18);beam(55,-34,141,-39,8,soot);
   if(fall)beam(97,-31,78,-75,8);
   path([[55,-54],[91,-65],[119,-51],[82,-32]],timber);
   dot(87,-50,7,gold,5);return
  }
  fence(-174,-20,343,35);
  if(!building){
   for(let j=-1;j<=1;j++)spear(-96+j*29,-27,116-(j?17:0));
   beam(-151,-65,-44,-65,8);
   for(const x of [-144,-49])beam(x,-24,x,-78,6);
   for(const x of [-136,-118,-80,-59])line(x,-46,x,-58,gold,3);
   // 草扎圆头、粗圆桩和贯穿两肩的横木。小盾悬挂在桩外侧。
   for(const [x,s] of [[14,-.93],[109,1]])local(x,-24,s,()=>{
    const log=c.createLinearGradient(-15,0,15,0);
    log.addColorStop(0,'#875337');log.addColorStop(.38,'#e5b578');log.addColorStop(1,'#90522d');
    beam(-24,-3,0,-34,8);beam(24,-3,0,-34,8);
    beam(0,0,0,-116,13,soot);
    beam(-41,-88,42,-88,13,clay);
    for(const a of [-41,42]){dot(a,-88,7,ink,8);dot(a,-88,5,hay,6)}
    box(-15,-103,30,65,log);dot(0,-39,15,ink,5);dot(0,-41,14,log,4);
    for(const y of [-97,-53,-47])beam(-15,y,15,y,4,wood);
    for(const a of [-6,5])line(a,-93,a+1,-59,'#834c32',1.6);
    dot(0,-127,19,ink,21);dot(0,-127,17,hay,19);
    for(let i=-2;i<=2;i++)line(i*5,-137,i*4,-115,'#ebc47c',2);
    beam(-17,-133,17,-133,4,soot);beam(-11,-107,11,-107,5,wood);
    local(34,-73,.79,()=>{
     c.rotate(-.19);
     line(-5,-20,-12,0,lac,4);line(-5,-20,12,0,lac,4);
     path([[-19,-2],[0,-9],[19,-2],[18,25],[0,42],[-18,25]],wood);
     path([[-12,4],[0,-1],[12,4],[11,22],[0,32],[-11,22]],lac);
     dot(0,14,7,gold);dot(0,14,3,wood)
    })
   })
  }
  if(damage)beam(105,-113,124,-89,5,soot);
  fence(-183,-15,113,24);fence(78,-15,105,24);
  scaffold(-91,-18,39,116);blaze(-112,-88,61,2);blaze(108,-74,54,1)
 }
 function range(){
  platform(0,0,186,10,20);
  shed(-110,-15,52,108,99,1);
  if(lost){
   beam(22,-14,139,-19,6);
   dot(81,-27,36,ink,ruin?10:20);dot(81,-27,33,hay,ruin?8:18);dot(81,-27,17,wood,ruin?5:10);
   if(fall)beam(35,-13,62,-53,5);
   return
  }
  if(!building){
   // 透视土坪托住三排靶脚，近处用低栏收边。
   path([[-40,-16],[-31,-110],[39,-110],[178,-24],[178,-16]],earth);
   beam(-31,-109,37,-109,5,clay);beam(36,-109,177,-23,5,clay);
   for(const [x,y,w] of [[-2,-100,20],[62,-63,25],[128,-18,31]]){
    dot(x,y,w,'#59352661',5);line(x-w,y,x+w,y,soot,3)
   }
   // 弓架与退向后方的三具草靶。
   for(const [x,y,s] of [[-2,-100,.61],[62,-63,.84],[128,-18,1.06]])local(x,y,s,()=>{
    both(()=>beam(23,0,0,-79,7));
    for(const [r,col] of [[42,ink],[39,hay],[32,bone],[24,wood],[16,bone],[9,lac]])dot(0,-71,r,col);
    if(o.orn){beam(-43,-38,1,-71,3);line(-46,-44,-39,-31,bone,4)}
   });
   beam(-147,-64,-71,-64,5);
   for(const x of [-126,-93]){
    c.beginPath();c.moveTo(x,-114);c.quadraticCurveTo(x+47,-65,x,-19);c.strokeStyle=gold;c.lineWidth=6;c.stroke();
    line(x,-114,x,-19,bone,2)
   }
   fence(-177,-11,116,23)
  }
  scaffold(-90,-13,34,130);blaze(-95,-96,55,2);blaze(123,-67,43,1)
 }
 function stable(){
  platform(0,0,185,10,22);
  shed(-10,-15,155,102,112,3);
  if(lost){wreck(106,-12,.85,-.17);beam(-142,-17,-61,-24);return}
  if(!building){
   for(const [x,col] of [[-115,'#b96f3d'],[-12,'#e5c7a2'],[87,'#804631']])local(x,-17,1,()=>{
    dot(-11,-17,24,col,15);
    path([[-34,-15],[-32,-59],[-18,-85],[3,-86],[17,-79],[32,-54],[22,-43],[6,-48],[1,-27],[18,-14]],col);
    path([[-35,-32],[-42,-62],[-21,-91],[-5,-87],[-19,-67]],lac);
    path([[-12,-82],[-17,-99],[-4,-91],[0,-84],[9,-96],[8,-79]],col);
    line(6,-75,19,-56,bone,4);dot(5,-74,4,ink);dot(23,-53,3,ink);
    line(16,-46,29,-60,wood,5);line(-19,-76,17,-50,wood,4);dot(15,-52,4,gold)
   });
   beam(-171,-49,157,-49,8);
   for(let j=0;j<=3;j++)column(-166+j*104,-14,38,9);
   path([[-91,-45],[75,-45],[69,-17],[-85,-17]],earth);
   if(o.orn)for(let i=-4;i<4;i++)line(i*18,-41,i*18+5,-51,hay,5)
  }
  scaffold(-104,-13,39,131);blaze(-96,-113,56,0);blaze(146,-47,45,2)
 }
 // 正面墙段左右贯通。满高端垛各占半个垛，横向并置时组成一垛。
 function rampart(){
  const w=180,h=248,soil=tint(earth,-22),stone='#8c7860';
  function rubble(x,y,n){
   for(let j=0;j<n;j++){
    const u=x+Math.sin(j*7.3)*48,v=y-j%4*5;
    path([[u-12,v],[u-8,v-11],[u+5,v-14],[u+13,v-5],[u+8,v]],j%3?stone:earth);
    line(u-7,v-10,u+5,v-12,'#d3b894',2)
   }
  }
  c.save();c.beginPath();c.rect(-w,-h,2*w,h);c.clip();
  // 墙面分层夯筑，护脚只用两层不规则扁石。
  const top=lost?(fall?112:54):building?134:197;
  if(lost){
   c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-top);
   const breaks=[4,17,20,52,46,49,62,39,44,56,55,37,28,34,10,4,25,24,33];
   breaks.forEach((depth,i)=>c.lineTo(-w+i*20,-top+depth*(fall?1:.36)));
   c.lineTo(w,0);c.closePath();c.clip()
  }
  box(-184,-top,368,top,grad(-top,top,soil,tint(soil,-32)));
  for(let j=0;j<10;j++){
   const y=-44-15*j;
   if(y< -top+5)break;
   line(-182,y,182,y,'#84543499',2);
   line(-182,y+3,182,y+3,'#f3d89a95',2);
   for(let i=0;i<7;i++){
    const x=-169+i*48+(j*13+i*7)%19;
    line(x,y-4,x+13+Math.sin(i*j)*6,y-5,'#72412766',1.3)
   }
  }
  for(let r=0;r<2;r++){
   const y=-2-17*r;
   for(let j=-5;j<=5;j++){
    const x=45*j+19*r-14;
    path([[x,y],[x-3,y-11],[x+6,y-17],[x+35,y-18],[x+42,y-12],[x+45,y]],
     tint(stone,Math.round(12*Math.cos(j*7+r))));
    line(x+6,y-14,x+33,y-15,'#dac6a4',2)
   }
  }
  if(!lost&&!building){
   // 浅色垛墙下是连续的朱黑横木，短支撑落在土壁上。
   box(-184,-199,368,44,grad(-199,44,wall,earth));
   // 格高 96、墙高 101。垛间靠后的墙顶走道也须覆盖到上一段墙脚。
   box(-184,-240,368,44,tint(soil,-39));
   box(-184,-239,368,10,tint(earth,-12));
   line(-182,-208,182,-208,soil,3);
   beam(-185,-154,185,-154,11,lac);
   beam(-185,-160,185,-160,6,wood);
   for(let i=-2;i<=2;i++){
    const x=90*i;
    box(x-26,-245,52,53,wall);
    box(x-29,-248,58,7,earth);
    line(x-23,-239,x-23,-197,bone,3);
    if(o.orn&&Math.abs(x)<w){
     box(x-6,-225,12,19,lac);
     line(x-3,-224,x-3,-208,wood,2)
    }
   }
   for(const x of [-135,-45,45,135]){
    box(x-11,-157,22,32,lac);
    beam(x,-155,x,-122,11,wood);beam(x-14,-148,x+14,-148,6,wood);
    if(o.orn)dot(x,-133,3,gold)
   }
   if(damage){
    const d=Math.min(1,damage/75);
    path([[-23,-191],[9,-178],[-7,-155],[19,-144],[3,-126],[35,-87],[13,-128],[33,-151],[10,-160],[25,-183]],'#553729');
    if(d>.4){
     c.save();c.globalCompositeOperation='destination-out';
     path([[-32,-254],[34,-254],[24,-240+44*d],[6,-225+55*d],[-16,-237+50*d]],ink,null);
     c.restore();
     beam(-29,-164,12,-152,7,soot);rubble(6,-6,9)
    }
   }
  }
  c.restore();
  if(lost){
   rubble(-108,-9,12);rubble(78,-3,14);
   beam(-132,-15,-11,fall?-92:-21,9,soot);
   beam(19,fall?-69:-19,125,-31,10);
   if(fall){
    local(47,-44,.86,()=>{c.rotate(.31);box(-28,-58,56,49,earth);box(-6,-44,12,18,lac)});
    rubble(-30,-31,7)
   }
   return
  }
  if(building){
   for(const x of [-145,-86,84,146])beam(x,-26,x,-175,9,wood);
   for(let j=0;j<3;j++)beam(-164,-133-j*13,164,-133-j*13,11,clay)
  }
  scaffold(2,-13,51,building?166:197);
  blaze(-45,-136,68,2);blaze(63,-159,51,.2);blaze(9,-110,41,4)
 }
 function pass(){
  // 关门正面，两翼土垣夹门道。
  platform(0,0,70,38,24);
  both(()=>{
   const cap=lost?(ruin?48:89):135;
   path([[58,-28],[154,-28],[137,-cap],[56,-cap]],grad(-135,108,earth,tint(earth,-51)));
   for(let j=0;32+j*10<cap;j++)line(60,-32-j*10,151-j*1.55,-32-j*10,'#865c38',1.6);
   if(lost)wreck(92,-cap,.82,.2);
   else{
    fence(60,-131,80,19);
    for(let j=0;j<3;j++)box(69+24*j,-156,16,13,wall);
    if(!building)beam(67,-137,65,-33,6,'#976644')
   }
  });
  if(lost){wreck(0,-36,1.14,-.14);return}
  if(!building){
   box(-61,-153,122,115,soot);
   both(()=>{
    path([[57,-140],[57,-39],[36,-55],[36,-126]],wood);
    beam(55,-146,55,-36,9,lac);beam(36,-125,36,-51,5);
    if(o.orn)dot(45,-85,5,gold)
   });
   path([[-57,-39],[-34,-56],[34,-56],[57,-39]],earth)
  }
  beam(-106,-150,106,-150,13);
  shed(-8,-154,85,48,124,3);
  if(!building){
   for(const x of [-64,-8,48])windowBay(x,-172,17,23);
   beam(-98,-162,88,-162,5);
   for(let j=-4;j<=4;j++)beam(j*19,-151,j*19,-166,3)
  }
  scaffold(-76,-30,37,181);blaze(-61,-173,53,1);blaze(49,-80,75,3)
 }
 function lookout(){
  // 展开台脚、缩短台身，避免压住上方相邻格的弩座。
  both(()=>{
   path([[61,0],[61,-61],[129,-42],[171,-5],[171,0]],grad(-60,60,earth,tint(earth,-59)));
   for(let i=0;i<4;i++)line(80,-9-i*10,161-12*i,-9-i*10,'#865c38',2);
   beam(83,-57,133,-41,5,clay);beam(133,-41,171,-5,5,clay)
  });
  platform(0,0,93,lost?46:75,17);
  if(lost){wreck(0,-48,1.3,.07);return}
  both(()=>{
   beam(66,-75,85,-5,7,'#956541');
   if(!building)for(let j=0;j<2;j++)box(50,-63+j*28,8,17,lac)
  });
  local(0,48,1,()=>{
   beam(-101,-128,101,-128,9);
   both(()=>{
    beam(54,-89,89,-124,7);
    column(68,-132,91,10);
    column(32,-132,91,8)
   });
   if(!building){
    box(-29,-220,58,80,wall);windowBay(0,-158,20,42);
    eaves(0,-232,103,155,-.44);
    for(let j=-4;j<=4;j++)beam(23*j,-132,23*j,-164,5);
    beam(-99,-160,99,-160,7);beam(-98,-145,98,-145,4);
    both(()=>beam(32,-189,65,-217,6))
   }else beam(-83,-225,83,-225);
   blaze(-47,-201,66,1);blaze(62,-121,42,2)
  });
  scaffold(-48,-5,33,188)
 }
 function bolt(){
  platform(0,0,174,42,32);
  both(()=>fence(83,-43,76,34));
  // 弩身为局部横轴，两弰相对箭道镜像。弦与箭尾共用机牙位置。
  const root=69,tip=14,span=92,notch=-96;
  function arm(side,broken=false){
   local(0,0,1,()=>{
    c.scale(1,side);
    for(const [col,w] of [[ink,18],[timber,13],[clay,5]]){
     c.beginPath();c.moveTo(root,0);
     if(broken)c.quadraticCurveTo(root+2,22,57,46);
     else c.bezierCurveTo(74,52,36,91,tip,span);
     c.strokeStyle=col;c.lineWidth=w;c.stroke()
    }
    if(broken){beam(53,43,62,49,5,hay);return}
    beam(tip+11,span-6,tip-2,span+1,8,bone);
    if(o.orn)beam(53,55,62,61,5,gold)
   })
  }
  function fragment(x,y,angle){
   local(x,y,1,()=>{
    c.rotate(angle);
    for(const [col,w] of [[ink,15],[timber,12]]){
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(19,-6,42,-53);
     c.strokeStyle=col;c.lineWidth=w;c.stroke()
    }
    beam(37,-44,42,-53,7,bone)
   })
  }
  if(lost){
   beam(-125,-56,58,fall?-94:-59,13,soot);
   local(49,fall?-94:-58,1,()=>{c.rotate(fall?-.98:-1.36);c.translate(-root,0);arm(1,true)});
   fragment(-94,-49,fall?-.24:.61);
   fragment(22,-47,fall?.14:.72);
   dot(5,-62,17,lac);dot(5,-62,9,gold);
   if(fall)beam(-47,-47,4,-100,9);return
  }
  both(()=>beam(56,-45,0,-112,13));
  beam(-65,-49,65,-49,12);
  if(!building){
   beam(0,-106,0,-151,21,soot);
   beam(0,-116,0,-146,13,wood);
   dot(0,-105,25,lac);dot(0,-105,19,wood);dot(0,-105,9,gold);
   local(0,-150,1,()=>{
    c.rotate(-.39);
    const broken=damage>=40;
    beam(-130,0,root+11,0,19,wood);beam(-120,0,root+13,0,7,lac);
    for(const side of [-1,1]){
     if(broken&&side===-1){arm(side,true);continue}
     arm(side);
     if(!broken){
      line(tip,side*span,notch,0,ink,5);
      line(tip,side*span,notch,0,bone,2)
     }else{
      c.beginPath();c.moveTo(tip,span);c.quadraticCurveTo(-24,110,-56,58);
      c.strokeStyle=lac;c.lineWidth=3;c.stroke()
     }
    }
    box(root-12,-15,24,30,soot);box(root-7,-14,14,28,gold);
    box(notch-10,-11,18,22,lac);dot(notch,0,6,gold);
    if(!broken){
     beam(notch,0,147,0,5,'#e6be74');
     path([[134,-12],[178,0],[134,12],[141,0]],'#c9d0ca');
     line(142,0,172,0,'#626669',2);
     for(const a of [-1,1])path([[notch+4,0],[notch-3,12*a],[notch+23,11*a],[notch+34,0]],bone)
    }
   });
   if(damage>=40)fragment(-121,-57,.62)
  }
  if(damage)scorch(-89,-46,.81);
  scaffold(-55,-44,36,101);blaze(-83,-101,50,.2);blaze(64,-137,48,3)
 }
 function alarm(){
  platform(0,0,180,32,20);
  platform(-48,-36,92,26,18);
  if(lost){
   // 主鼓露天，只有右侧值棚落瓦。断架和歪倒的鼓仍落在原台基上。
   const h=fall?78:27;
   beam(-47,-67,-47,-67-h,12,soot);
   path([[-53,-67-h],[-51,-81-h],[-46,-66-h],[-40,-74-h],[-40,-63-h]],timber);
   beam(-126,-67,-47,fall?-115:-83,9);
   beam(-47,fall?-115:-83,10,-65,9);
   beam(-112,-83,-14,-63,8,soot);
   local(-17,fall?-87:-74,1,()=>{
    c.rotate(fall?.4:-.14);c.scale(1.68,fall?1.14:.58);
    drum(0,-3,1);drum(-6,-10,1);
    path([[-18,-16],[-6,-12],[-9,-2],[5,3],[-4,-4],[1,-16]],soot)
   });
   beam(-122,-75,-78,-75,5,clay);dot(-120,-75,7,lac);
   wreck(104,-35,.74,.13);return
  }
  shed(96,-37,40,61,86,1);
  beam(-47,-67,-47,-253,13);
  for(const x of [-108,15])beam(x,-66,-47,-111,8);
  if(!building){
   beam(-91,-100,-5,-100,7);beam(-97,-99,-97,-116,6);beam(2,-99,2,-116,6);
   drum(-47,-164,2.41);
   if(o.orn){beam(-64,-239,-30,-239,5);dot(-47,-255,10,gold)}
   beam(-97,-101,-128,-155,6,clay);dot(-130,-158,8,lac);
   beam(2,-101,36,-151,6,clay);dot(37,-154,8,lac);
   for(const a of [77,115])beam(a,-39,96,-85,6);
   path([[63,-85],[130,-85],[117,-65],[75,-65]],soot);
   for(let i=0;i<5;i++)dot(73+i*11,-85,6,i%2?gold:'#bb4b22')
  }
  if(damage){
   scorch(-92,-64,.74);
   path([[-87,-194],[-61,-180],[-67,-166],[-49,-152],[-76,-161],[-72,-174]],soot)
  }
  scaffold(-98,-66,34,142);blaze(-8,-137,56,.44);blaze(94,-76,91,3)
 }
 // 束绳、散落的芦苇和原木也用于无瓦建筑的坍塌、废墟。
 function lash(x,y,r){
  local(x,y,r/10,()=>{
   for(const sign of [1,-1])for(const off of [-4,1,6]){
    const a=-10+off,b=10+off;
    line(a,-10*sign,b,10*sign,soot,5);line(a,-10*sign,b,10*sign,gold,3)
   }
  })
 }
 function reeds(x,y,w,h,angle){
  local(x,y,1,()=>{
   c.rotate(angle);
   for(let i=-w;i<=w;i+=5)beam(i,0,i*.86,-h-3*Math.sin(i),4,i%3?hay:'#997040');
   for(const v of [.25,.74])line(-w*(1-v*.14),-h*v,w*(1-v*.14),-h*v,soot,3)
  })
 }
 function embers(x,y,r){
  dot(x,y,r,'#6d452d73',r*.16);
  for(let j=-4;j<=4;j++){
   const a=x+r*j/5,b=y-6+3*Math.sin(j*31);
   beam(a-12,b,a+8,b+j*3,6,j%2?soot:'#684c35')
  }
 }
 function flamePort(x,y,w){
  local(x,y,w/20,()=>{
   path([[-20,0],[-18,-23],[-9,-32],[9,-32],[18,-23],[20,0]],lac);
   path([[-15,-2],[-10,-20],[-6,-13],[2,-28],[7,-11],[13,-18],[15,-2]],'#ee6128',null);
   path([[-9,-2],[1,-17],[6,-3]],'#ffe996',null)
  })
 }
 // 盐灶两侧保留通风口，屋架独立于右边的鱼架。
 function salt(){
  const top=-72-64*height;
  if(lost){
   embers(-78,-7,113);embers(113,-5,72);
   beam(41,-4,176,fall?-41:-12,10);beam(71,fall?-36:-8,145,-8,8);
   reeds(-88,-5,77,fall?67:18,-.17);beam(-166,-6,-22,fall?-60:-23,10,soot);
   if(fall){beam(-158,-4,-152,-87,10);lash(107,-22,9)}
   return
  }
  for(const x of [-160,6]){
   beam(x,-3,x,top,10);
   beam(x,top+39,x+(x<0?33:-33),top,6)
  }
  beam(-181,top,26,top,10);
  if(!building){
   // 檐下背风的苇障，露出灶台两侧。
   for(let x=-142;x<=-16;x+=6)line(x,top+5,x,-55,x%4?'#836446':'#735035',6);
   for(const y of [top+17,-76])line(-145,y,-13,y,soot,3)
  }
  const ridge=top-60*o.rise/100;
  if(building){
   beam(-165,top,-125,ridge);beam(-125,ridge,-35,ridge);beam(-35,ridge,10,top)
  }else{
   path([[-195,top],[-133,ridge],[-31,ridge],[35,top]],'#a5763e');
   for(let j=-23;j<=23;j++){
    const a=-80+j*5,b=-80+j*2.2,rag=4*Math.sin(j*47);
    const gap=damage&&Math.abs(j+10)<damage*.085;
    beam(b,ridge,a,top+rag-(gap?damage*.4:0),4,j%3?'#bf9049':'#dfb767')
   }
   beam(-136,ridge,-24,ridge,6,'#84613b');
   for(const r of [.32,.77])beam(-131-64*r,ridge+(top-ridge)*r,-29+64*r,ridge+(top-ridge)*r,3,'#79522f')
  }
  path([[-151,-4],[-139,-58],[-18,-58],[-8,-4]],grad(-58,55,earth,'#9d5c39'));
  if(!building){
   flamePort(-79,-6,23);
   for(const x of [-111,-49]){
    path([[x-26,-93],[x+26,-93],[x+16,-58],[x-14,-58]],grad(-93,36,'#bf6740',soot));
    line(x-22,-82,x+22,-82,clay,3);line(x-18,-68,x+18,-68,clay,2);
    dot(x,-92,28,soot,8);dot(x,-93,23,bone,5);
    for(let j=0;j<3;j++)dot(x+j*4,-102-j*7,5+j*2,'#fff8e399',6)
   }
   for(const x of [-130,-27])line(x,-46,x,-24,'#60372b',4);
   for(const y of [-18,-31,-48])line(-111,y,-91,y-1,'#733b24',2);
   line(-138,-56,-20,-56,clay,5)
  }
  const rack=-94-22*height;
  for(const x of [51,173]){
   beam(x,-5,x,rack-13,9);beam(x+(x===51?21:-21),-4,x,rack+47,6);
   beam(x-12,-4,x+12,-4,6)
  }
  beam(27,rack,197,rack,9);for(const x of [51,173])lash(x,rack,8);
  if(!building)for(let j=0;j<3;j++){
   if(j===1&&damage>=45)continue;
   local(79+j*33,rack,1,()=>{
    line(0,0,0,22,soot,3);
    c.translate(0,16);c.rotate((j-1)*.09);
    const len=j===1?69:57;
    path([[-11,0],[0,5],[11,0],[4,15],[12,33],[10,len-9],[0,len],[-10,len-9],[-13,34],[-4,15]],'#8aa2a0');
    path([[0,16],[8,36],[5,len-8],[0,len-3]],bone,null);
    line(-10,len-16,9,len-15,soot,2);dot(-3,len-10,2.8,ink)
   })
  }
  scaffold(-115,0,64,126);blaze(-97,top,63,0);blaze(130,-51,64,2)
 }
 function parcel(x,y,w,h){
  box(x-w,y-h,w*2,h,grad(y-h,h,'#e5be7d','#ab7542'));
  for(const v of [-.61,.61]){
   line(x+v*w,y-h,x+v*w,y,soot,5);line(x+v*w-1,y-h,x+v*w-1,y,gold,2)
  }
  line(x-w,y-h*.4,x+w,y-h*.4,soot,2)
 }
 function wheel(x,y,r,angle=0){
  local(x,y,r/32,()=>{
   c.rotate(angle);c.scale(.62,1);
   for(let i=0;i<10;i++){c.rotate(Math.PI/5);beam(0,0,29,0,3,'#ac764d')}
   for(const [radius,col,w] of [[29,ink,8],[29,'#b27d49',4],[31,bone,1]]){
    c.beginPath();c.arc(0,0,radius,0,7);c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   dot(0,0,10,soot);dot(0,0,6,gold)
  })
 }
 function transport(){
  // 库门分居车道两侧，车辕向前探出，车轴穿过两轮毂。
  const h=99*height;
  path([[-44,-75],[44,-75],[96,-1],[-96,-1]],'#caa678','#8e6743');
  for(const sign of [-1,1])line(32*sign,-73,58*sign,-1,'#947451',3);
  both(()=>{
   platform(116,-18,72,13);
   hall(116,-36,57,h,125,'gallery',.38);
   if(lost){wreck(113,-34,1.3,.12);return}
   if(!building){
    box(69,-34-h+10,94,h-11,'#613828');
    for(let i=0;i<10;i++)line(71+i*10,-36,71+i*10,-25-h,'#ad7345',2);
    for(const y of [-47,-24-h])beam(68,y,165,y,6);
    box(111,-33-h+10,10,h-12,soot);dot(102,-32-h*.53,5,gold);dot(130,-32-h*.53,5,gold);
    parcel(148,-3,37,37);parcel(154,-40,28,28)
   }
  });
  if(lost){
   embers(0,-3,81);beam(-106,-6,78,-18,8);wheel(17,fall?-32:-11,33,fall?.61:1.51);return
  }
  if(!building){
   beam(-64,-33,64,-33,10,soot);box(-47,-58,94,19,timber);
   for(const dx of [-22,22])box(dx-7,-46,14,17,lac);
   line(-46,-54,46,-54,gold,2);
   for(const a of [-1,1])beam(33*a,-43,47*a,0,7);
   parcel(0,-58,43,39);if(damage<45)parcel(-7,-97,31,25);
   wheel(-60,-33,32);wheel(60,-33,32);
   if(damage>=45){beam(-43,-62,26,-48,6);parcel(-91,-1,23,23)}
  }
  scaffold(113,-4,62,h+30);blaze(-115,-h-33,81,3);blaze(19,-45,73,1)
 }
 function foundry(){
  const h=94+47*height;
  platform(-69,0,112,24,30);
  for(const x of [-155,13])column(x,-29,h,11);
  if(lost){
   wreck(-58,-32,1.63,.11);wreck(-133,-30,.91,-.1);
   embers(105,-7,78);
   path([[61,-7],[68,fall?-115:-32],[91,fall?-88:-19],[109,fall?-104:-29],[141,-7]],'#996040');
   beam(65,-9,151,-20,9,soot);return
  }
  beam(-170,-h-32,29,-h-32,10);
  for(const x of [-155,13])beam(x,-h+7,x+(x<0?36:-36),-h-34,8);
  if(!building){
   eaves(-71,-h-41,121,216,-.37);
   for(const dx of [-128,-14]){
    beam(dx,-28,dx,-h-27,6,'#6d3928');
    beam(dx,-h-27,dx+(dx< -70?-27:27),-h-32,6)
   }
   beam(-130,-h-24,-12,-h-24,7,'#683325');
   // 兵器坯竖靠在架，范腔外留一圈陶边。
   for(const x of [-127,-44])beam(x,-28,x,-111,8);
   for(const x of [-111,-85,-59]){
    beam(x,-28,x,-109,5,'#734c30');
    path([[x-4,-103],[x-10,-117],[x,-154],[x+10,-117],[x+4,-103]],'#a8c3bc');
    line(x,-108,x,-149,soot,2)
   }
   beam(-138,-77,-34,-77,8);
   beam(-133,-34,-38,-34,9);
   for(const x of [-112,-58])parcel(x,-28,20,21)
  }else{beam(-155,-h-37,-71,-h-87);beam(-71,-h-87,13,-h-37)}
  // 炉腹收向露天炉口，火膛与鼓风管设在下部。
  const lip=building?-114:-108-123*height;
  path([[51,-8],[60,-104],[77,lip],[134,lip],[153,-105],[166,-8]],grad(lip,-lip,'#663f32','#d59258'));
  for(let j=0;j<5;j++){
   const y=-16-j*15;
   line(60,y,153,y,'#77412f',1.6);
   for(let i=0;i<3;i++){const x=66+i*31+j%2*16;line(x,y,x+1,y-15,'#77412f',1.6)}
  }
  if(!building){
   path([[58,-76],[75,-160],[81,lip+6],[91,lip+6],[90,-151],[83,-78]],'#dfaa71',null);
   for(let i=1;i<=3;i++){
    const v=lip+18+(-124-lip)*i/4;
    line(79-i*4,v,132+i*5,v,'#532d21',2)
   }
   for(const y of [-87,-106,lip+12])box(y===lip+12?72:54,y,y===lip+12?68:104,8,soot);
   dot(105,lip,34,clay,10);dot(105,lip,27,ink,7);dot(105,lip+2,19,'#e56432',3);
   for(let i=0;i<3;i++)dot(105+7*i,lip-13-i*12,10+i*2,'#59433566',10+i*2);
   flamePort(112,-11,34);beam(149,-42,183,-62,14,'#945034');
   if(damage)path([[122,lip+18],[99,lip+54],[113,lip+57],[91,lip+62+damage*.65],[105,lip+64],[93,lip+52]],soot,null);
   for(const x of [17,54])local(x,-3,1,()=>{
    box(-17,-71,34,71,'#ba7145');box(-14,-68,28,65,'#e8b57a');
    path([[-3,-9],[-3,-25],[-10,-33],[0,-60],[10,-33],[3,-25],[3,-9]],'#804633');
    line(0,-28,0,-54,gold,2)
   })
  }
  scaffold(-91,-3,68,155);blaze(-91,-186,71,2);blaze(105,-72,81,1)
 }
 function merit(){
  const h=77+50*height;
  platform(0,0,158,21,39);
  hall(0,-27,132,h,243,'gallery',.47);
  if(lost){
   wreck(-77,-31,1.5,.08);wreck(45,-29,1.48,-.21);
   if(fall){beam(125,-27,76,-87,7);box(-31,-42,58,15,clay)}
   return
  }
  if(!building){
   gate(0,-27,43,h*.86);
   both(()=>{windowBay(99,-40,24,h-34);beam(72,-36,126,-36,5)});
   for(const x of [-99,-48,48,99]){
    if(damage>40&&x===99)continue;
    local(x,-h-27,Math.abs(x)===48?.81:1,()=>{
     for(const dx of [-10,10])line(dx,0,dx,19,soot,3);
     path([[-16,17],[16,17],[16,57],[0,68],[-16,57]],lac);
     box(-13,20,26,34,timber);line(-12,55,0,63,gold,2);line(0,63,12,55,gold,2);
     if(o.orn)path([[0,25],[9,37],[0,50],[-9,37]],gold)
    })
   }
   // 廊下木案上的铜量，圈耳、敞口、鼓腹和平底。
   for(const x of [-38,38])beam(x,-25,x,-42,8);
   beam(-52,-44,52,-44,9);
   both(()=>{dot(35,-68,14,lac,12);dot(35,-68,9,gold,8);dot(35,-68,6,'#81593a',5)});
   path([[-33,-94],[33,-94],[24,-82],[36,-73],[34,-59],[20,-49],[-20,-49],[-34,-59],[-36,-73],[-24,-82]],grad(-94,45,'#b4b272','#395854'));
   dot(0,-94,34,gold,7);dot(0,-94,28,lac,4);
   line(-24,-81,24,-81,gold,3);line(-32,-64,32,-64,'#ddd695',1.5);
   if(o.orn)for(let j=-3;j<=3;j++)path([[j*8-4,-72],[j*8,-76],[j*8+4,-72],[j*8,-68]],null,gold,1.5)
  }
  scaffold(108,-2,61,131);blaze(72,-153,79,0);blaze(-75,-74,74,1)
 }
 // 原木在局部纵轴上削尖，传入的两端正是桩脚和尖端。
 function stake(x,y,a,b,w){
  local(x,y,1,()=>{
   const len=Math.hypot(a-x,b-y),r=w/2,p=Math.min(len*.4,w*1.8);
   c.rotate(Math.atan2(a-x,y-b));
   path([[-r,0],[-r,p-len],[0,-len],[r,p-len],[r,0]],timber,ink,3);
   path([[-r,p-len],[0,-len],[r,p-len],[0,p+5-len]],bone,ink,2);
   path([[0,-len],[r,p-len],[0,p+5-len]],clay,null);
   line(-r*.53,-4,-r*.53,p-len+6,light,4);
   line(r*.57,-2,r*.57,p-len+4,soot,4);
   if(len>95){
    line(1,-len*.21,0,-len*.36,soot,2);dot(-1,-len*.31,2,soot,5);
    line(-r*.21,p-len+6,0,p-len+22,clay,2)
   }
  })
 }
 function hurdle(){
  const peak=-220*height,mid=(peak-4)/2;
  if(lost){
   embers(0,-6,178);
   stake(-168,-6,117,fall?-63:-23,19);stake(172,-10,-77,fall?-77:-19,24);
   if(fall){stake(-122,-4,-196,-97,22);lash(32,-45,17)}
   return
  }
  // 交点和横缆同高。楔子抵在外侧桩脚。
  const broken=damage>35;
  for(const x of [-111,111]){
   const end=x>0&&broken?mid+2:peak;
   stake(x+76,-4,x-76,peak,27);
   if(!building||x<0)stake(x-76,-4,x>0&&broken?x:x+76,end,27)
  }
  if(!building){
   box(-212,mid-14,424,28,ink,null);box(-212,mid-12,424,24,'#775030',null);
   line(-212,mid-10,212,mid-10,gold,2);
   for(let i=-205;i<=205;i+=11)line(i,mid+8,i+7,mid-8,hay,5);
   for(const x of [-111,111])lash(x,mid,23);
   both(()=>path([[177,0],[203,-45],[208,0]],clay,ink,3))
  }else beam(-191,-17,188,-17,16,'#775030');
  if(repair){stake(36,-4,187,peak,19);lash(111,mid,16);beam(15,-15,160,-15,9,hay)}
  blaze(112,mid,96,3);blaze(-86,-28,84,2)
 }
 function pit(){
  // 后沿、向上桩列、前沿、翻起的席面依次遮挡。
  const rim=tint(wall,-54);
  dot(0,-54,199,soot,63);dot(0,-58,195,rim,55);
  dot(0,-54,175,lost?'#654632':'#291c1b',44);
  if(!building&&!ruin)for(let i=0;i<4;i++){
   const x=-46+i*57;
   if(damage>40&&i===2)continue;
   stake(x,-15,x+7*i-8,fall?-89:(i%2?-145:-181)*height,31)
  }
  path([[-198,-53],[-149,-35],[-95,-40],[-49,-27],[57,-24],[127,-32],[166,-44],[198,-55],[169,-26],[113,-4],[46,4],[-71,3],[-152,-19]],grad(-46,53,rim,'#986442'));
  for(let j=-3;j<=3;j++)line(j*40-12,-12-Math.abs(j)*5,j*40+10,-10-Math.abs(j)*5,clay,5);
  if(lost){
   embers(0,-25,167);reeds(-75,-26,67,fall?52:16,.16);
   if(fall)stake(117,-32,-42,-95,21);return
  }
  if(building){stake(-143,-18,93,-82,22);stake(-71,-6,163,-64,23);return}
  local(-109,-35,1,()=>{
   c.rotate(damage>40?-.39:-.17);
   const torn=damage?damage*.8:0;
   path([[-70,0],[-35,-130],[29,-148],[30,-148+torn],[65,-160+torn],[82,-38]],'#674931');
   for(let j=0;j<14;j++){
    const x=-69+11*j,y=-j*2.8;
    const tear=damage&&j>8?damage*.8:0;
    beam(x,y,x*.73+16,-130-j*2.3+tear,10,j%3?hay:'#e4bb6a')
   }
   for(const f of [.18,.72]){
    const cut=damage>40&&f>.5;
    beam(-69+35*f,-130*f,cut?27:74-4*f,cut?-24-124*f:-36-120*f,5,soot)
   }
  });
  if(repair){reeds(105,-7,64,48,.09);beam(35,-9,171,-35,7,hay)}
  blaze(-88,-104,79,3);blaze(88,-41,63,1)
 }
 const draws={vault:salt,logistics:transport,workshop:foundry,guild:merit,barricade:hurdle,trap:pit,
  hq:palace,academy,goldvault:market,barracks:drill,house:home,grainvault:granary,
  rangeCamp:range,stable,wall:rampart,gate:pass,tower:lookout,ballista:bolt,beacon:alarm};
 draws[key]()
}
registerRealm('qi',{name:'齐',colors:['#788188','#f4e7c8','#963f2c'],draw:qiBuilding,ownStages:true,
  labels:{hq:'临淄宫',barracks:'技击场',house:'里坊民舍',grainvault:'粟廪',goldvault:'刀币市',
   vault:'鱼盐场',logistics:'转输院',workshop:'铸兵坊',guild:'赏功署',barricade:'交木拒马',trap:'覆苇陷坑',
   rangeCamp:'习射圃',stable:'淄水马舍',academy:'稷下学宫',wall:'齐长城',gate:'穆陵关',
   tower:'望海楼',ballista:'强弩台',beacon:'即墨警鼓'},
 straw:['grainvault','stable','vault'],
 options:{
 vault:'wall wood rise body',logistics:'roof wood rise body orn',workshop:'roof wood rise body orn',
 guild:'roof wood rise body orn',barricade:'wood body',trap:'wall wood body',
 hq:'roof wall wood material rise body window door base orn',academy:'roof wall wood material rise window orn',
 goldvault:'roof wall wood material rise orn',house:'roof wall wood material rise window orn',
 grainvault:'roof wall wood material rise orn',barracks:'roof wall wood material rise orn',
 rangeCamp:'roof wall wood material rise orn',stable:'roof wall wood material rise orn',
 wall:'wall wood orn',gate:'roof wall wood material rise window orn',tower:'roof wall wood material rise window orn',
 ballista:'wall wood orn',beacon:'roof wall wood material rise orn'
 }});
