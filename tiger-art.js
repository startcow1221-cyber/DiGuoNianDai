// 虎牢关近景。按可见地标延迟绘制，最多保留四张局部画布。
const passLayers=new Map();
function detailLayer(c,key,x,y,w,h,paint){
 let a=passLayers.get(key);
 if(!a){
  a=document.createElement('canvas');a.width=w;a.height=h;
  const b=a.getContext('2d',{willReadFrequently:true});b.translate(w/2,h/2);b.lineJoin=b.lineCap='round';
  let seed=87129;paint(b,(l=0,h=1)=>l+(h-l)*(seed=seed*16807%2147483647)/2147483647);
  if(passLayers.size===4)passLayers.delete(passLayers.keys().next().value);
  passLayers.set(key,a)
 }
 c.drawImage(a,x-w/2,y-h/2)
}
function scenic(c,r,kind){
 const {box,line,poly,oval}=brush(c);
 function rock(x,y,s){
  oval(x+3,y+2,s*1.25,s*.49,'#372e2460');
  poly([[x-s,y],[x-s*.6,y-s*.75],[x+s*.44,y-s],[x+s,y],[x+.4*s,y+s*.31]],'#665848');
  poly([[x-s,y],[x-s*.6,y-s*.75],[x+s*.44,y-s],[x+s*.08,y-s*.36]],'#c0ad87');
  line([[x-s*.6,y-s*.75],[x+s*.44,y-s]],'#edd7a6',1)
 }
 function maple(x,y,s,gold){
  c.save();c.translate(x,y);c.scale(s,s);oval(9,0,35,9,'#34261d42');
  line([[0,0],[-4,-27],[2,-48],[0,-68]],'#422c20',6);
  for(let i=-2;i<=2;i++){
   const u=i*13,v=-78+Math.abs(i)*11;
   line([[-3,-23],[u*.68,-38],[u,v]],'#513024',3);
   for(let j=0;j<62;j++){
    let a=u+r(-15,15),b=v+r(-12,14),k=r(2,8);
    oval(a,b,k,k*.68,gold?'#91521d':'#732d19');
    oval(a-1,b-2,k*.85,k*.57,gold?(r()<.5?'#efab2f':'#d98518'):(r()<.5?'#ca4220':'#9f2a16'));
    line([[a-3,b-4],[a,b-5]],gold?'#ffdf79':'#ff9344',1.6)
   }
  }
  c.restore()
 }
 function fence(x,y,n){
  for(let i=0;i<n;i++){
   const a=x+i*14,b=y+r(-1,1);
   line([[a,b],[a-1,b-17]],'#654321',4);line([[a-1,b-16],[a+1,b-16]],'#ffe09c',2);
   if(i)for(let h of [5,13])line([[a-14,b-h],[a,b-h]],'#81502c',2)
  }
 }
 function torch(x,y){
  oval(x+5,y,14,4,'#34201660');box(x-4,y-35,8,35,'#382820');box(x-3,y-32,2,32,'#bd804a');
  poly([[x-10,y-42],[x+10,y-42],[x+5,y-30],[x-5,y-30]],'#36241a');
  box(x-10,y-42,20,3,'#bb8543')
 }
 if(kind==='gate'){
  for(let i=0;i<400;i++){
   let x=r(-365,365),y=r(-46,46);
   if(Math.abs(y)>42-r(0,8))continue;
   box(x,y,r(3,16),r(1,4),r()<.5?'#88583430':'#fff1bf50')
  }
  for(let d of [-1,1]){
   for(let a of [-1,1]){
    for(let j=0;j<3;j++){
     const u=d*(150+j*52),v=a*92+r(-5,5);
     oval(u,v,32,6,'#43332144');
     for(let i=-2;i<=2;i++){
      let x=u+i*10;
      line([[x-8,v],[x+8,v-23]],'#4b3320',5);line([[x+7,v-22],[x+10,v-27]],'#f8dda2',3);
      line([[x+6,v],[x-4,v-20]],'#795031',4)
     }
     line([[u-27,v-10],[u+29,v-12]],'#502c16',5);line([[u-27,v-12],[u+29,v-14]],'#d0a068',1.5)
    }
    for(let i=0;i<37;i++)rock(d*r(86,366),a*r(110,189),r(2,10));
    maple(d*310,a*143,1.1,a===d);maple(d*368,a*116,.76,a!==d)
   }
   torch(d*132,78);
   for(let j=0;j<95;j++){let x=d*r(214,385);oval(x,r(46,98),2.6,1.1,j%2?'#b54a1a':'#e5a431')}
  }
 }
 if(kind==='north'){
  for(let i=-7;i<=6;i++){
   let x=i*65+20,y=9*Math.sin((3200+x)/105);
   for(let d of [-1,1]){
    const b=y+d*53;
    for(let k=0;k<4;k++){
     const u=x+k*16;
     line([[u,b-1],[u+9,b-d*16]],'#51311a55',3)
    }
    for(let j=0;j<2;j++){
     const rope=Array.from({length:18},(_,k)=>[x+k*65/17,b-26+j*9+9*(Math.sin((3200+x+65)/105)-Math.sin((3200+x)/105))*k/17+Math.sin(k*Math.PI/17)*8]);
     line(rope,'#3e281a',3);line(rope.map(([a,b])=>[a,b-1]),'#dbac66',1)
    }
    box(x-3,b-34,7,37,'#482715');box(x-2,b-34,3,33,'#976139');
    for(let j=0;j<3;j++)box(x-4,b-28+j*3,9,1.5,'#f0c982');
    if(i%3===0){box(x-6,b-47,12,14,'#b03718');box(x-4,b-45,8,9,'#ffb540');box(x-7,b-49,14,3,'#3e2818');box(x-5,b-33,10,2,'#563321')}
   }
   for(let j=0;j<38;j++){
    let a=x+r(-30,30),b=y+r(-50,50);
    line([[a,b],[a+.8,b+r(4,16)]],j%2?'#60351552':'#fdda9359',1)
   }
  }
  for(let d of [-1,1]){maple(274*d,165,1.15,d>0);maple(375*d,-91,.95,d<0)}
 }
 if(kind==='ford'){
  for(let i=0;i<780;i++){
   const y=r(-265,265),d=r()<.5?-1:1,x=95*Math.sin(y/202)+d*(135+24*Math.sin((3960+y)/129)+r(-16,72));
   if(Math.abs(y)<56)continue;
   if(i%9===0){rock(x,y,r(4,15));continue}
   const h=r(7,32);line([[x,y],[x+3,y-h*.65],[x+8,y-h]],i%2?'#786632':'#8b833a',1.6);
   if(i%4===0)line([[x+8,y-h],[x+13,y-h-5]],'#ffedac',3)
  }
  for(let i=0;i<56;i++){
   const y=r(-174,175),x=95*Math.sin(y/202)+r(-94,94);
   if(Math.abs(y)<45)continue;
   rock(x,y,r(3,9));line([[x-10,y+1],[x,y+4],[x+9,y+3]],'#eafffcb0',1.6)
  }
  for(let d of [-1,1]){
   maple(d*320,d*126,1.15,d>0);maple(d*371,d*104,.72,d<0);
   const x=d*215;box(x,12,5,40,'#614027');box(x-19,7,43,19,'#41291a');box(x-18,8,41,16,'#bd8c4c');
   c.fillStyle='#392418';c.font='bold 13px serif';c.fillText('浅渡',x-10,20)
  }
 }
 if(kind==='village'){
  for(let j=0;j<380;j++){
   const y=r(-10,200),x=(j%2?1:-1)*Math.max(0,78-y)+r(-13,13)+12*Math.sin(y/45);
   oval(x,y,r(3,12),r(1,4),'#edc68840')
  }
  for(let j=0;j<144;j++){
   const x=r(-196,196),y=r(50,108);
   if(Math.abs(x)>36)oval(x,y,2.6,1.4,j%2?'#c15a21':'#e2ac35')
  }
  oval(90,86,27,8,'#37200f55');
  box(63,69,38,16,'#5f5445');
  for(let j=0;j<9;j++)box(64+j*4,70,3,14,j%2?'#8e785e':'#bca482');
  oval(82,69,19,8,'#d3b589');oval(82,69,14,5,'#314c47');
  for(let x of [67,95])box(x,42,4,31,'#552d19');
  box(64,50,38,4,'#8b4c26');box(83,51,1,18,'#dbb466');
  poly([[56,45],[70,32],[95,32],[110,45]],'#453729');box(56,45,54,3,'#965126');
  for(let j=0;j<6;j++)line([[71+j*4,33],[61+j*9,43]],'#a78350',2);
  for(let i=0;i<20;i++){
   const x=-170+i*6;
   line([[x,70],[x+19,107]],'#947337',5);
   for(let j=0;j<10;j++)oval(x+j*2,70+j*4,2,3,'#f1c457')
  }
  for(let d of [-1,1]){
   const x=d*78,y=-29+d*12;
   fence(d<0?-193:59,36,10);
   maple(d*165,-28,1.1,d>0);
   box(x-31,y-34,62,34,'#edc98b');box(x-8,y-24,16,24,'#54321d');
   for(let b of [-21,21]){
    box(x+b-7,y-21,13,13,'#59301d');
    for(let j=-4;j<6;j+=4)box(x+b+j,y-19,2,9,'#e7a84a')
   }
   for(let i=-39;i<=39;i+=2)line([[x+i*.52,y-55],[x+i,y-27+r(-2,2)]],r()<.5?'#98622d':'#d49942',2.6);
   line([[x-23,y-55],[x+23,y-55]],'#58371a',4);
   box(x-18,y-68,8,15,'#624635');
   for(let i=0;i<3;i++){
    const a=d*(104+i*22),b=5+i%2*9;
    oval(a,b,13,5,'#623a1966');
    poly([[a-12,b],[a-7,b-21],[a,b-32],[a+8,b-20],[a+12,b]],'#bf842a');
    for(let j=-8;j<=8;j+=3)line([[a,b-28],[a+j,b]],'#ffda6e',1.6);
    box(a-9,b-14,18,2,'#805015')
   }
  }
 }
}
function landmarks(c,cam,w,h,t,m){
 const {line,oval,poly}=brush(c);
 for(let [x,y,k] of [[3200,2400,'gate'],[3200,760,'north'],[3200,3960,'ford'],...m.sites.filter(v=>v.kind==='food').map(v=>[v.x,v.y,'village'])]){
  const a=x*cam.zoom+cam.x,b=y*cam.zoom+cam.y;
  if(a<-500*cam.zoom||a>w+500*cam.zoom||b<-280*cam.zoom||b>h+280*cam.zoom)continue;
  detailLayer(c,k,x,y,960,560,(b,r)=>scenic(b,r,k));
  if(k==='gate')for(let d of [-1,1]){
   const u=x+132*d,v=y+36;
   const f=5*Math.sin(t*11+d);
   const light=c.createRadialGradient(u,v,0,u,v,36+f);light.addColorStop(0,'#ffae3d99');light.addColorStop(1,'#ff921200');
   oval(u,v,43,43,light);poly([[u-7,v],[u-5,v-13],[u+f,v-23],[u+6,v-8],[u+6,v]],'#ed5618');oval(u,v-6,4,7,'#fff59a')
  }
  if(k==='village')for(let d of [-1,1])for(let i=0;i<7;i++){
   const a=(i/7+t*.26)%1;
   oval(x+d*78-14+a*30+Math.sin(6*a+t)*4,y-96+d*12-a*62,4+a*9,6+a*7,'rgba(245,236,214,'+.32*(1-a)+')')
  }
 }
}

// 仅虎牢关。山体和树林共享左上方日照，静态细节只在底图生成时绘制。
function paintPassRelief(c,m,preview,r,oval,poly,line,patch,pine,stone){
 const pick=a=>a[Math.floor(r()*a.length)];
 function pool(x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  oval(0,0,1,1,g);c.restore()
 }
 function bluff(x,y,w,h,back){
  const left=x-w,right=x+w,top=y-h,peak=x+r(-.45,.31)*w;
  const a=[left,y-4],b=[x-w*r(.58,.85),top+h*.32],d=[peak,top],
   e=[x+w*r(.34,.76),top+h*r(.08,.39)],f=[right,y-8],base=[x+w*.16,y+h*.06];
  const face=[peak-w*r(.02,.24),top+r(.14,.32)*h],knee=[x-r(.12,.44)*w,top+r(.44,.74)*h],edge=[x+w*r(.1,.54),top+h*.63];
  const shade=back?'#465350':'#393e3a';
  poly([a,b,d,e,[right-5,y-h*.34],f,base],shade);
  poly([a,b,d,face,knee,base],back?'#889081':'#978974');
  poly([d,e,face,b],back?'#beb697':'#dbc397');
  poly([a,b,face,[left+w*.28,y-.18*h]],back?'#a5a58d':'#bba47d');
  poly([face,e,edge,base,knee],back?'#66726b':'#706955');
  poly([e,[right-5,y-h*.34],edge],back?'#52625e':'#4c5248');
  poly([a,knee,base],back?'#6b7664':'#756b52');
  const grad=c.createLinearGradient(x,top,x,y);
  grad.addColorStop(0,'#fff5c017');grad.addColorStop(.5,'#3b464902');grad.addColorStop(1,'#172b32a0');
  poly([a,b,d,e,[right-5,y-h*.34],f,base],grad);
  if(preview)return;
  c.save();c.beginPath();for(const pt of [a,b,d,e,[right-5,y-h*.34],f,base])c.lineTo(...pt);c.closePath();c.clip();
  for(let j=0;j<24;j++){
   const u=r(left,right),v=r(top,y),length=r(.08,.48)*h;
   poly([[u,v],[u+r(4,17),v-4],[u+r(-8,12),v+length]],j%2?'#ffedb515':'#142a3320')
  }
  for(let i=0;i<9;i++){
   const v=r(.24,.93),u=x-w*(.58+.37*v),q=top+h*v,l=r(.12,.76)*w;
   if(v<.33)continue;
   line([[u,q],[u+l*.52,q-h*.047],[u+l,q-h*.035]],'#483a3159',r(1.4,4));
   line([[u,q-2],[u+l*.52,q-h*.047-2]],'#f5d79787',r(1,2.4))
  }
  for(let i=0;i<5;i++){
   const s=r(.08,.78),u=x+s*w,v=top+h*r(.23,.64);
   line([[u,v],[u+w*r(-.16,.16),v+h*.17],[u+w*.04,v+h*.23],[u+w*.22,v+h*.45]],'#232d3080',r(1.4,3.3))
  }
  c.restore();for(let i=0;i<7;i++)patch(peak+r(-.22,.23)*w,top+r(0,.1)*h,r(4,15),r(2,5),pick(['#71743d','#85874a','#5b662e']));
  if(r()<.39)pine(peak,top+3,r(.3,.57))
 }
 for(const [x,y,w,h] of m.ridges){
  pool(x+62,y+34,w*1.36,h*1.32,'#263329a6');
  pool(x,y+3,w*1.26,h*1.23,'#3c4736ee');

 }
 for(const [x,y,w,h] of [...m.ridges].sort((a,b)=>a[1]-b[1])){
  c.save();
  // 通行带上沿留空，避免山峰遮蔽北栈道和关门。
  if(m.tiger&&Math.abs(x-3200)<180){
   const lo=y>2590?2494:y>837?788:-300;
   c.beginPath();c.rect(x-w-120,lo,w*2+240,Math.max(1,y+h+32-lo));c.clip()
  }
  for(let j=0;j<3;j++){
   const offset=r(-.45,.45);
   for(let u=-.84;u<.97;){
    const t=Math.sqrt(1-u*u),s=r(.18,.36),a=x+w*u,b=y+(j*.4-.28)*h*t;
    const crest=.63+.46*Math.cos((u-offset)*3.1);
    bluff(a,b,w*s*(.53+.52*t),Math.max(21,Math.min(m.tiger&&y>2590&&y<2780?b-2499:400,h*t*r(.69,1.14)*(j===0?.67+crest:j===1?.46+crest*.49:.25+crest*.29))),j===0);
    u+=s*r(.78,1.19)
   }
  }
  if(!preview)for(let i=0;i<84;i++){
   const u=r(-1,1),a=x+u*w,b=y+h*Math.sqrt(1-u*u)*r(.55,1);
   patch(a,b,r(4,18),r(2,7),pick(['#696633','#454e32','#827438','#4e5e39']));
   if(i%3===0)stone(a,b,r(3,13));
   if(i%7===0)pine(a,b,r(.36,.82))
  }
  c.restore()
 }
 const colors=[['#6b301e','#ac3e1b','#d86322','#ffb24e'],['#754322','#bb7023','#eba83d','#ffe08a'],['#454425','#707135','#a49639','#d2c963'],['#5b271d','#96331c','#be461d','#ed8544']];
 function oak(x,y,s,p){
  const dx=r(-7,7)*s;
  line([[x,y],[x-3*s,y-19*s],[x+dx,y-44*s]],'#402c21',5*s);
  line([[x-2*s,y],[x-5*s,y-20*s]],'#b18553',1.4*s);
  for(const k of [-1,1,0]){
   const u=x+dx+k*16*s,v=y-(k?r(29,43):r(48,58))*s;
   line([[x-2*s,y-13*s],[u,v]],'#4e2f1d',3*s);
   patch(u,v,18*s,16*s,p[0]);
   for(let j=0;j<11;j++){
    const a=u+r(-14,13)*s,b=v+r(-11,9)*s,l=r(5,11)*s;
    oval(a+2,b+3,l,l*.72,p[0]);oval(a,b,l,l*.7,p[j<4?1:2]);
    oval(a-2*s,b-3*s,l*.66,2.1*s,p[3],-.23)
   }
  }
 }
 const trees=[];
 // 路中心两侧保留视线。
 function pathClear(x,y){
  for(const road of m.roads)for(let i=1;i<road.length;i++){
   const [a,b]=road[i-1],dx=road[i][0]-a,dy=road[i][1]-b;
   const k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
   if((x-a-dx*k)**2+(y-b-dy*k)**2<45**2)return false
  }
  return true
 }
 for(const [x,y,w,h] of m.woods){
  pool(x+9,y,w*1.25,h*1.22,'#394122ca');
  const clusters=[];
  for(let i=0;i<9;i++){
   const a=i*2.4,l=Math.sqrt((i+.5)/9)*r(.65,1.15),u=x+Math.cos(a)*w*l,v=y+Math.sin(a)*h*l;
   clusters.push([u,v,pick(colors),r(.55,1.24)]);
   pool(u,v,w*.54,h*.54,preview?'#87532aea':'#51512bc4');

  }
  if(preview)continue;
  for(let j=0;j<66;j++){
   const angle=r(0,Math.PI*2),l=r(.8,1.36),a=x+w*l*Math.cos(angle),b=y+h*l*Math.sin(angle);
   if(!pathClear(a,b))continue;
   patch(a,b,r(4,19),r(2,6),'#77612250');
   for(let k=0;k<7;k++)oval(a+r(-16,16),b+r(-8,8),r(1,4),1.5,pick(['#ad512a','#c49244','#f4c762','#898038']),r(-1,1));
   if(j%9===0)pine(a,b,r(.34,.66))
  }
  const gapX=x+r(-.4,.4)*w,gapY=y+r(-.3,.3)*h;
  for(let i=0;i<w*h/230;i++){
   const [a,b,p,size]=pick(clusters),u=a+r(-.35,.35)*w,v=b+r(-.45,.45)*h;
   const rad=Math.hypot((u-x)/w,(v-y)/h);
   if(!pathClear(u,v)||rad>1.2||Math.hypot((u-gapX)/w,(v-gapY)/h)<.29||m.type(u,v)==='rock')continue;
   const s=size*r(.66,1.14)*(rad>1?.54:1);
   if(trees.slice(-72).some(q=>Math.abs(q[0]-u)<18*s&&Math.abs(q[1]-v)<14*s))continue;
   trees.push([u,v,s,p,r()<.21]);
   oval(u+17*s,v+8*s,35*s,11*s,'#26302358',.39);
   patch(u,v,24*s,10*s,'#533f1c4a');
   for(let j=0;j<9;j++)oval(u+r(-32,32),v+r(-14,15),r(1,4),1.6,p[2],r(-1,1))
  }
 }
 for(const [x,y,s,p,conifer] of trees.sort((a,b)=>a[1]-b[1]))conifer?pine(x,y,s*1.3):oak(x,y,s,p);
}
let windShade;
function sunPass(c,cam,t,w,h){
 if(!windShade){
  windShade=document.createElement('canvas');windShade.width=512;windShade.height=256;
  const b=windShade.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<18;i++){
   const x=256+146*Math.sin(i*2.2),y=128+48*Math.cos(i*1.78);
   const g=b.createRadialGradient(x,y,0,x,y,74);
   g.addColorStop(0,'#172b3611');g.addColorStop(1,'#172b3600');
   b.fillStyle=g;b.fillRect(x-74,y-74,148,148)
  }
 }
 const z=cam.zoom;
 c.save();c.globalAlpha=.62-.28*easePass((t%180-95)/30)*(1-easePass((t%180-152)/28));
 for(let i=0;i<6;i++){
  const y=cam.y+z*(i*850-100);
  if(y>h||y+660*z<0)continue;
  for(let j=0;j<4;j++){
   const x=cam.x+z*((t*12+i*997+j*2200)%8800-1600);
   if(x<w&&x+1320*z>0)c.drawImage(windShade,x,y,1320*z,660*z)
  }
 }
 c.restore()
}

// 只改变虎牢关的底图。独立种子避免调整道路时改变山林布局。
function passRandom(seed){
 return (a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)/2147483647)
}
function passTrails(c,roads,preview){
 const r=passRandom(381),{line,oval}=brush(c);
 const fog=(x,y,w,h,col)=>{
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(0,0,1,1,g);c.restore()
 };
 if(!preview)for(let i=0;i<1650;i++){
  const x=r(0,6400),y=r(0,4800),w=r(45,210),h=r(20,95),dry=r()<.44;
  fog(x,y,w,h,dry?'#b971342e':'#50633738');
  for(let j=0;j<16;j++){
   const a=x+r(-w,w)*r(),b=y+r(-h,h)*r();
   oval(a,b,r(4,17),r(1,3),dry?'#f9d48536':'#44552c2c');
   if(j%3===0)for(let k=-1;k<2;k++){
    const l=r(3,10);line([[a,b],[a+k*4+2,b-l]],dry?'#93663294':'#526430b0',1.7);
    if(k===1)oval(a+6,b-l,2.1,1.6,dry?'#ffe19b':'#bdc166')
   }
  }
 }
 const paths=roads.map((points,n)=>{
  const p=[];let length=0;
  for(let i=0;i<points.length-1;i++){
   const a=points[i-1]||points[i],b=points[i],d=points[i+1],e=points[i+2]||d;
   const steps=Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1])/6);
   for(let j=0;j<steps;j++){
    const t=j/steps,q=[0,1].map(k=>b[k]+.5*t*(d[k]-a[k]+t*(2*a[k]-5*b[k]+4*d[k]-e[k]+t*(3*(b[k]-d[k])+e[k]-a[k]))));
    if(p.length)length+=Math.hypot(q[0]-p.at(-1)[0],q[1]-p.at(-1)[1]);
    p.push([...q,length])
   }
  }
  return p
 });
 for(const [w,col] of [[88,'#ac844523'],[74,'#c2934944'],[58,'#bd985c99'],[47,'#d0ae74'],[33,'#dab982']])
  for(const path of paths)line(path,col,w);
 if(preview)return;
 for(const p of paths)for(let i=1;i<p.length;i++){
  const [x,y,l]=p[i],[a,b]=p[i-1],angle=Math.atan2(y-b,x-a);
  c.save();c.translate(x,y);c.rotate(angle);
  for(const d of [-1,1]){
   const edge=d*(27+Math.sin(l*.032)*3+Math.sin(l*.013)*4+r(-5,5));
   oval(0,edge,r(4,17),r(2,7),r()<.45?'#8b783333':'#e9c78566');
   const rut=d*(10+1.4*Math.sin(l*.035))+1.7*Math.sin(l*.023)+Math.sin(l*.061);
   if(r()<.64+.32*Math.sin(l*.052+d)&&Math.cos(l*.083+d)<.91){
    line([[-7,rut],[1,rut+.3]],'#86512e44',2.6);
    line([[-6,rut+2],[1,rut+2]],'#ffe4a58a',1.5)
   }
   for(let j=0;j<3;j++)oval(r(-4,4),r(-23,23),r(1,4),r(.6,1.7),r()<.52?'#774a243e':'#fff0b46e');
   if(r()<.26){
    const v=edge+d*r(1,11);
    oval(1,v+1,4,2,'#604e2f70');oval(0,v,3.2,1.8,'#e5c489');
    if(r()<.65)for(let k=-1;k<2;k++)line([[1,v],[k*3,v+d*r(4,10)]],'#71712f9c',1.8)
   }
  }
  c.restore()
 }
}
function easePass(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
function passBank(y,d){
 return 135+24*Math.sin(y/129)+4*Math.sin(y/13+d)+2*Math.sin(y/5.7)+3*Math.sin(y/26+d)
}
function passWater(c,m,preview){
 const {line,oval}=brush(c),r=passRandom(701);
 const mix=(a,b,v)=>'rgb('+a.map((n,i)=>Math.round(n+(b[i]-n)*v)).join(',')+')';
 c.save();
 for(let y=3344;y<4804;y+=2){
  const x=m.stream(y),a=passBank(y,-1),b=passBank(y,1),d=y-3960;
  const shoal=1-easePass((Math.abs(d+13*Math.sin(y*.064))-103)/135);
  const g=c.createLinearGradient(x-a-40,0,x+b+40,0);
  g.addColorStop(0,'#99753900');g.addColorStop(.07,'#91713b85');
  g.addColorStop(.11,'#d5b77e');g.addColorStop(.13,'#d8ca92');
  g.addColorStop(.16,'#99ae88');
  g.addColorStop(.29,mix([72,138,128],[165,185,153],shoal));
  g.addColorStop(.48+.065*Math.sin(y/68),mix([37,95,99],[127,166,146],shoal));
  g.addColorStop(.73,mix([52,115,116],[156,179,151],shoal));
  g.addColorStop(.85,'#819e7f');g.addColorStop(.89,'#d9c28e');
  g.addColorStop(.93,'#9c7b4388');g.addColorStop(1,'#94784400');
  c.globalAlpha=easePass((y-3344)/48);c.fillStyle=g;c.fillRect(x-a-40,y,a+b+80,2.2)
 }
 c.globalAlpha=1;
 if(!preview)for(let y=3370;y<4820;y+=3){
  const x=m.stream(y),ford=Math.abs(y-3960);
  for(const d of [-1,1]){
   const w=passBank(y,d),u=x+d*w;
   const wet=1-easePass((ford-74)/140);
   for(let j=0;j<5;j++){
    const a=x+d*r(0,w),b=y+r(-7,7);
    if(r()<wet*.65){
     const k=r(2,10);oval(a,b,k,k*.57,'#49573e50');oval(a-1,b-2,k*.9,k*.43,'#edd5a477')
    }else oval(a,b,r(2,23),r(.6,1.9),r()<.56?'#c4faff33':'#0e47442b')
   }
   for(let j=0;j<3;j++){
    const a=u+d*r(-17,37),b=y+r(-5,5),k=r(1,ford<55?4:9);
    oval(a,b+2,k,k*.56,'#38382066');oval(a-1,b,k,.47*k,r()<.5?'#b8a174':'#d7bf86')
   }
   if(ford<58){
    oval(u+d*18,y,r(13,41),r(3,10),'#daba784d');
    if(ford<20)for(let k of [-1,1])oval(u+d*24,3960+k*11,19,1.5,'#86532713')
   }else if(Math.sin(y/41+2*d)+Math.sin(y/11+d)+.5*Math.cos(y/7)>-.08){
    for(let j=0;j<6;j++){
     const a=u+d*r(-4,48),b=y+r(-8,8),k=r(6,39)*(1+.22*Math.sin(y/24+d));
     line([[a,b],[a+4,b-k*.68],[a+9,b-k]],j%2?'#5d6634':'#8c7a3b',2);
     if(j%3===0)line([[a+9,b-k],[a+13,b-k-4]],'#f6df96',3)
    }
   }
  }
 }
 c.restore()
}
function riverLife(c,m,t,cam,w,h,rain){
 const top=Math.max(3370,-cam.y/cam.zoom-30),end=Math.min(4820,(h-cam.y)/cam.zoom+35);
 if(end<top||cam.x+3500*cam.zoom<0||cam.x+2900*cam.zoom>w)return;
 const {line,oval}=brush(c);
 c.save();c.lineCap='round';
 for(let i=0;i<220;i++){
  const y=3370+(i*137.51+t*(19+8*Math.sin(i)))%1450;
  if(y<top||y>end)continue;
  const x=m.stream(y)+Math.sin(i*81)*(.74*passBank(y,1))+4*Math.sin(i+t);
  const q=Math.sin(i+t*1.8),l=8+q*5;
  if(i%13===0){oval(x,y,4,2,'#d89638');oval(x+4,y-1,2,1,'#ffe591')}
  else if(i%3===0)line([[x-l,y],[x,y+q*2],[x+l,y-1]],'#ebffff88',1.5);
  else oval(x,y,l,.9,'#dcffff55');
  if(rain>.01){
   const phase=(i*.317+t*1.4)%1;
   c.beginPath();c.ellipse(x,y,phase*13,phase*5,0,0,7);c.strokeStyle='rgba(220,250,250,'+rain*(1-phase)*.6+')';c.lineWidth=1;c.stroke()
  }
 }
 c.restore()
}

// 只遍历已完成战争迷雾与视口筛选的实体，避免水纹暴露敌方位置。
function fordWake(c,items,cam,t,land,lean){
 let left=lean?16:48;
 c.save();c.translate(cam.x,cam.y);c.scale(cam.zoom,cam.zoom);
 c.beginPath();
 for(const u of items){
  if(!u.hp||u.deadAt!=null||Math.abs(u.y-3960)>=180||Math.abs(u.x-land.stream(u.y))>=135+24*Math.sin(u.y/129))continue;
  const moving=u.action==='move'||u.action==='carry';
  const phase=(t*(moving?1.45:.55)+(u.id%17)*.17)%1;
  const a=(moving?12:7)+phase*(moving?14:6),b=a*.36;
  c.moveTo(u.x+a,u.y);c.ellipse(u.x,u.y,a,b,0,0,Math.PI*1.84);
  if(moving&&!lean){c.moveTo(u.x-10,u.y+2);c.lineTo(u.x-15,u.y-3);c.moveTo(u.x+9,u.y+1);c.lineTo(u.x+14,u.y-4)}
  if(!--left)break
 }
 c.lineWidth=1.65;c.strokeStyle='#edffffac';c.stroke();c.restore()
}

// 只使用当前可见的插值位置。特效随对局释放，不写入房间状态。
const marchScenes=new WeakMap();
function marchScene(g,land,units,now,xy,isMounted,lean,quiet){
 let s=marchScenes.get(g);
 if(!s){
  s={time:now,last:new Map(),dust:[],tracks:[],birds:[],cool:new Map(),cells:new Map()};
  marchScenes.set(g,s)
 }
 const dt=now-s.time;s.time=now;
 if(dt<0||dt>.6)s.last.clear();
 const compact=(list,limit)=>{
  let n=0;
  for(const v of list)if(now-v.t<v.life)list[n++]=v;
  list.length=Math.min(limit,n)
 };
 compact(s.tracks,lean?100:320);compact(s.dust,quiet?0:lean?24:80);compact(s.birds,quiet?0:lean?5:16);
 for(const [k,end] of s.cells)if(now>=end)s.cells.delete(k);
 const phase=g.time%180,wet=easePass((phase-111)/24)*(1-easePass((phase-153)/24));
 const current=new Map();
 for(const u of units){
  if(!u.hp||u.hp<0||u.built!=null||u.deadAt!=null||u.k==='worker'||u.k==='siege')continue;
  const [x,y]=xy(u);
  const prev=s.last.get(u.id);
  if(!prev||Math.hypot(x-prev.x,y-prev.y)>90){
   current.set(u.id,{x,y,step:0,forest:land.type(x,y)==='forest'});continue
  }
  current.set(u.id,prev);
  const dx=x-prev.x,dy=y-prev.y,len=Math.hypot(dx,dy);
  if(len<.55)continue;
  const horse=isMounted(u.k);
  prev.step+=len;prev.x=x;prev.y=y;
  if(prev.step<(horse?9:12)*(lean?1.6:1))continue;
  prev.step=0;
  const type=land.type(x,y),forest=type==='forest',enter=forest&&!prev.forest;
  prev.forest=forest;
  const angle=Math.atan2(dy,dx),vx=dx/len,vy=dy/len;
  if(enter&&!quiet&&s.birds.length<(lean?5:16)){
   const key=land.woods.findIndex(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1);
   if(key>=0&&(s.cool.get(key)??-1)<=now){
    s.cool.set(key,now+11);
    const sign=vx<0?-1:1;
    for(let j=0;j<(lean?3:6)&&s.birds.length<(lean?5:16);j++){
     s.birds.push({t:now+j*.045,life:2.1+j*.09,x:x+vx*27+Math.sin(j*4)*27,y:y-50+Math.cos(j*3)*14,
      vx:sign*(42+j*18),vy:32+Math.sin(j*6.8)*32,j})
    }
   }
  }
  if(type!=='grass'||Math.abs(x-3200)<475&&Math.abs(y-760)<68)continue;
  const seed=u.id*7+Math.floor(now*11);
  const tile=Math.floor(x/13)+512*Math.floor(y/13);
  if(now>=(prev.stampAt||0)&&!s.cells.has(tile)&&s.tracks.length<(lean?100:320)){
   s.cells.set(tile,now+.53);prev.stampAt=now+.11+.045*Math.sin(seed);
   s.tracks.push({x,y,angle,horse,seed,t:now,life:(horse?5.8:4.7)*(1-.4*wet)})
  }
  if(horse&&!quiet&&wet<.8&&s.dust.length<(lean?24:80)){
   s.dust.push({x:x-10*vx,y:y-10*vy,vx,vy,t:now,life:.84-.37*wet,power:1-.83*wet,seed})
  }
 }
 s.last=current;return s
}
function marchGround(c,cam,s){
 c.save();c.translate(cam.x,cam.y);c.scale(cam.zoom,cam.zoom);
 for(const m of s.tracks){
  const age=(s.time-m.t)/m.life;
  c.save();c.translate(m.x+Math.sin(m.seed)*2.5,m.y+Math.cos(m.seed*3)*2);c.rotate(m.angle+.17*Math.sin(m.seed));
  c.globalAlpha=(1-easePass(age))*(.33+.08*Math.sin(m.seed));
  c.fillStyle='#63542c';c.strokeStyle='#735134';c.lineWidth=1.55;
  for(const d of [-1,1]){
   c.beginPath();
   if(m.horse){c.ellipse(d*3,d*4,2.6,1.9,.1*d,-2.3,2.3);c.stroke()}
   else{c.ellipse(d*3,d*2.4,3.2,1.55,.13*d,0,7);c.fill()}
  }
  c.globalAlpha*=.68;c.strokeStyle='#e2ca77';c.lineWidth=1.4;
  c.beginPath();c.moveTo(-4,6);c.lineTo(2,5);c.moveTo(1,-6);c.lineTo(5,-5);c.stroke();c.restore()
 }
 for(const p of s.dust){
  const t=(s.time-p.t)/p.life;
  const x=p.x+(12-p.vx*12)*t,y=p.y-(18+p.vy*9)*t;
  c.globalAlpha=p.power*(1-t)**1.55;
  for(let j=0;j<3;j++){
   const a=x+Math.sin(p.seed+j*2)*(5+t*13),b=y-j*3*t;
   const radius=5+t*(12+j*4);
   c.fillStyle=j===0?'#a46c384f':j===1?'#efd59980':'#ffebbd80';
   c.beginPath();c.ellipse(a,b,radius,radius*.7,0,0,7);c.fill()
  }
  c.fillStyle='#79542e';c.fillRect(x+Math.sin(p.seed)*12,y-Math.sin(t*3)*8,2,1.6)
 }
 c.restore()
}
function marchFlight(c,cam,s){
 c.save();c.translate(cam.x,cam.y);c.scale(cam.zoom,cam.zoom);c.lineCap='round';
 for(const b of s.birds){
  const a=s.time-b.t;if(a<0)continue;
  const x=b.x+a*b.vx,y=b.y-72*(1-Math.exp(-a*4))-b.vy*a;
  c.globalAlpha=Math.min(1,a*10,(b.life-a)*2);
  const flap=Math.sin(a*20+b.j)*5;
  c.strokeStyle='#352c21';c.lineWidth=2.4;
  c.beginPath();c.moveTo(x-8,y-flap);c.lineTo(x-4,y-flap*.68-2);c.lineTo(x,y);c.lineTo(x+4,y-flap*.68-2);c.lineTo(x+8,y-flap);c.stroke();
  c.fillStyle='#efe3bb';c.fillRect(x-1,y-2,3,1.5)
 }
 c.restore()
}

'use strict';
function brush(c){
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(p,col,w=1){c.beginPath();for(let [x,y] of p)c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function poly(p,col){c.beginPath();for(let [x,y] of p)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()}
 return {line,box,oval,poly}
}
function autumnGround(c,t,r,preview){
 const {box,line,oval,poly}=brush(c);
 c.save();c.lineCap='round';
 passWater(c,t,preview);
 for(let x=2700;x<3670;x+=13){
  const y=760+Math.sin(x/105)*9;
  box(x,y-55,14,126,'#533f2b');box(x,y-56,11,112,r()<.4?'#be905d':'#a37549');
  line([[x+4,y-49],[x+6,y+40]],'#795234',1);
 }
 for(const v of t.sites.filter(v=>v.kind==='food')){
  for(let d of [-1,1]){
   c.save();c.translate(v.x+d*78,v.y-29+d*12);
   oval(8,3,46,11,'#41291255');box(-31,-35,62,35,'#ddbd84');box(-9,-22,16,22,'#61422d');
   poly([[-44,-27],[-23,-55],[21,-55],[44,-27]],'#745136');
   for(let j=-19;j<=19;j+=3)line([[j,-54],[2*j,-29]],'#c29654',2);
   c.restore()
  }
 }
 for(let d of [-1,1])for(let y of [1010,2140,2690,3640]){
  c.save();c.translate(3200+d*865,y);c.rotate(d*.38);
  for(let j=0;j<9;j++)box(r(-50,50),r(-20,20),r(9,54),5,'#65472f');
  for(let j=0;j<6;j++)line([[0,0],[Math.cos(j*1.047)*20,Math.sin(j*1.047)*20]],'#6c472e',3);
  c.beginPath();c.arc(0,0,19,.5,5.8);c.strokeStyle='#4f382a';c.lineWidth=5;c.stroke();
  line([[40,0],[53,-62]],'#594327',4);poly([[53,-61],[89,-50],[72,-47],[87,-36],[50,-41]],'#943421');
  c.restore()
 }
 c.restore()
}
function gateStone(c,f,part){
 const {box,line,oval,poly}=brush(c);
 c.save();
 poly([[-66,-81],[72,-80],[179,20],[102,65],[-48,21]],f.gate?'#30282043':'#0000');
 if(part==='wall'&&f.wall)for(const d of [-1,1])oval(13,d*139,69,83,'#30221945');
 function roof(y,w){
  for(let i=-w;i<w;i+=3){
   const q=Math.abs(i/w),a=y-38+q*6,b=y+10-18*q**4;
   line([[i*.64,a],[i,b]],i%2?'#333b39':'#55605a',4);
   oval(i,b,2,2,'#c29a5a')
  }
  for(let d of [-1,1])line([[0,y-40],[d*w*.58,y-39],[d*w*.7,y-48]],'#342f29',6);
  line([[-w*.62,y-42],[w*.62,y-42]],'#dbad65',2)
 }
 function tower(y,w){
  box(-w*.73,y-34,w*1.46,44,'#4c2418');
  for(let i=-3;i<=3;i++){
   box(i*w*.21-3,y-36,6,44,'#b64e2c');box(i*w*.21-5,y-32,10,6,'#ddad5d')
  }
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
   const x=i*w*.21+j*3;
   line([[x+5,y-23],[x+5,y-6]],'#af8051',1)
  }
  for(let j=0;j<3;j++)box(-w*.76,y-6-j*8,w*1.52,2,'#ad7445');
  for(let i=-4;i<=4;i++){box(i*w*.16-2,y-2,4,13,'#45291e');oval(i*w*.16,y-3,3,2,'#c59e63')}
  box(-w*.77,y+8,w*1.54,4,'#3b2d24');
  roof(y-29,w)
 }
 if(part==='wall')for(let d of [-1,1]){
  for(let i=6;i<21;i++){
   let y=d*(4+i*10);
   if(!f.wall){
    for(let j=0;j<6;j++){
     const a=54*Math.sin(i*71+j*25),b=y+6*Math.cos(i+j);
     oval(a+3,b+3,9,4,'#36281f66');
     poly([[a-7,b],[a-4,b-6],[a+5,b-7],[a+8,b+3],[a,b+4]],j%2?'#665347':'#907554');
     line([[a-5,b-5],[a+4,b-6]],'#c4a676',2)
    }
    continue
   }
   box(-47,y,95,11,'#514537');
   for(let j=0;j<5;j++)box(-44+j*18,y,17,9,(i+j)%3?'#968368':'#ad9a79');
   for(let x of [-49,39])box(x,y,12,8,i%2?'#625646':'#e0c18e')
  }
  if(f.wall){tower(d*168,56)}
 }
 if(part==='wall'){c.restore();return}
 if(f.gate){
  for(let row=0;row<6;row++){
   box(-49,row*10+4,98,11,'#514537');
   for(let j=0;j<5;j++)box(-44+j*18,row*10+4,17,9,(row+j)%3?'#968368':'#ad9a79')
  }
  for(const d of [-1,1]){
   poly([[d*92,0],[d*112,-11],[d*83,-83],[d*71,-74]],'#72553a');
   for(let j=0;j<7;j++)line([[d*(92-3*j),-j*10],[d*(110-4*j),-j*10-11]],'#493424',1);
  }
  for(let i=0;i<8;i++){
   const w=93-i*3;box(-w,-i*10,2*w,10,'#5c4632');
   for(let j=0;j<11;j++)box(-w+j*2*w/11,-i*10,2*w/11-1,9,(j+i)%3?'#af9063':'#99754d')
  }
  for(let j=0;j<13;j++){
   const a=Math.PI*j/12;
   line([[Math.cos(a)*29,-37-Math.sin(a)*22],[Math.cos(a)*36,-37-Math.sin(a)*29]],'#65432c',8);
   line([[Math.cos(a)*29,-37-Math.sin(a)*22],[Math.cos(a)*36,-37-Math.sin(a)*29]],'#d2b07e',6)
  }
  for(let d of [-1,1]){
   for(let i=0;i<8;i++){box(d*53-9,-69+i*8,18,7,i%2?'#906441':'#ba935f');box(d*54-2,-63+i*8,5,1,'#58422e')}
   box(d*51-13,-77,26,6,'#5c4128');box(d*51-12,-76,24,2,'#efc784')
  }
  box(-28,-46,56,49,'#412b23');oval(0,-44,28,17,'#412b23');
  for(let x=-22;x<25;x+=8){box(x,-44,6,46,'#8e3723');for(let y=-38;y<0;y+=12)oval(x+3,y,1.7,1.7,'#f0bf67')}
  for(let d of [-1,1]){
   box(-25,-34+13*d,52,4,'#4d3022');
   oval(d*8,-24,4,5,'#edb857');oval(d*8,-24,2,3,'#563423')
  }
  tower(-82,100);tower(-131,73);
  box(-36,-110,72,28,'#c89b58');box(-34,-108,68,24,'#30261c');c.textAlign='center';c.font='bold 18px serif';c.fillStyle='#f5d286';c.fillText('虎牢關',0,-90);

 }else{
  for(let d of [-1,1])for(let i=0;i<47;i++){
   const x=83*Math.sin(i*7.51+d*.87),y=d*(47+16*Math.sin(i*2.46+d));
   oval(x,y,10,5,'#422e2470');box(x-6,y-6,12,7,i%2?'#aa8861':'#695340');
   box(x-6,y-6,12,2,'#e2bd83')
  }
 }
 c.restore()
}
function gateArt(c,f,t,flag,g,visible){
 const {box,line,oval,poly}=brush(c);
 c.save();c.translate(3200,2400);
 const siege=fortState(g,f,t,visible);
 for(const k of ['wall','gate'])fortLayer(c,k,f,t,siege);
  function banner(x,y){
  box(x,y,4,66,'#533022');oval(x+2,y,4,4,'#f1be67');
  for(let i=0;i<44;i++){box(x+i,y+4+Math.sin(i*.16-t*4)*3,1.5,25-(i>33?i-33:0),flag);
   const v=y+4+Math.sin(i*.16-t*4)*3;
   if(i<34){box(x+i,v+2,1.5,1,'#ffdb85');box(x+i,v+21,1.5,1,'#ffdb85')}
   if(Math.abs(i-17)<8)box(x+i,v+5+Math.abs(i-17),1.5,15-2*Math.abs(i-17),'#5a2b1e')
  }
 }

 if(f.wall)for(const d of [-1,1])banner(-32,d*168-113);
 if(f.gate){banner(-66,-174);banner(66,-174)}
 fortEffects(c,siege,f,t);
 if(f.guard&&typeof BattleArt!=='undefined')for(let i=0;i<Math.ceil(f.guard/90);i++){
  const a=BattleArt.sprite('qin','guard',1,'idle',t,.75);
  if(a){c.save();c.translate((i%2?1:-1)*109,i<2?-28:51);c.scale(i%2?.6:-.6,.6);c.drawImage(a,-a.leftPx,-a.topPx,a.worldWidth,a.worldHeight);c.restore()}
 }
 if(f.shot&&t-f.shot[2]<.36){
  const q=Math.max(0,(t-f.shot[2])/.36),x=(f.shot[0]-3200)*q,y=(f.shot[1]-2400)*q-100*(1-q);
  line([[x*.88,y-9],[x,y]],'#fff2b4',3)
 }
 c.restore()
}
function autumnLife(c,cam,g,w,h,land){
 const {box,line,oval,poly}=brush(c),t=g.time,z=cam.zoom;
 const near=(x,y)=>x*z+cam.x>-260&&x*z+cam.x<w+260&&y*z+cam.y>-150&&y*z+cam.y<h+320;
 c.save();c.translate(cam.x,cam.y);c.scale(z,z);
 landmarks(c,cam,w,h,t,land);if(near(3200,2400)){
  const v=g.fields[0],visible=g.vision.visible(v)||v.owner==='player';
  const f=visible&&g.fort||{wall:360,gate:500,guard:0};
  gateArt(c,f,t,v.owner==='player'?'#22847b':v.owner?'#b4321f':'#b77227',g,visible);
  if(visible){
   c.save();c.translate(3200,2400);c.textAlign="left";box(113,-150,174,23,'#241e17ce');c.fillStyle='#ffdfa2';c.font='bold 13px sans-serif';
   c.fillText('守军 '+Math.ceil(f.guard)+'   门 '+Math.ceil(f.gate)+'   墙 '+Math.ceil(f.wall),119,-134);
   if(!f.guard&&!f.gate){box(113,-125,155,23,'#241e17ce');c.fillText(v.owner==='player'?'农夫驻关 · 耗金粮修缮':'驻守八秒占领',119,-109)}
   c.restore()
  }
 }
 const phase=t%180, fog=easePass((phase-56)/28)*(1-easePass((phase-102)/43));
 const rain=easePass((phase-111)/24)*(1-easePass((phase-153)/24));
 riverLife(c,land,t,cam,w,h,rain);
 for(const [u,v] of land.woods){
  if(!near(u,v))continue;
  for(let i=0;i<13;i++)oval(u+Math.sin(i*91+t*.5)*144,v-120+(t*22+i*37)%188,3,1.8,i%2?'#ffba43':'#b44724');
  const x=u+209+25*Math.sin(t*.4+u),y=v+70;
  c.save();c.translate(x,y);c.scale(Math.cos(t*.4+u)>0?1:-1,1);
  const deer=(u+v)%3!==1,col=deer?'#90522b':'#ece0be';
  if(!deer){c.scale(.6,.6);c.translate(0,-Math.abs(Math.sin(t*3))*9)}
  for(let j=0;j<4;j++)line([[j%2?9:-8,-12],[ (j%2?9:-8)+Math.sin(t*5+j*4)*4,0]],col,3);
  oval(0,-15,15,7,col);oval(-12,-16,4,4,'#fff1cc');line([[10,-14],[15,-26]],col,7);oval(18,-26,7,4,col);oval(20,-27,1,1,'#171515');
  for(let i of [-1,1])line([[15,-27],[15+i*5,-38],[14+i*8,-40]],col,deer?2:4);
  c.restore()
 }
 c.restore();c.save();
 sunPass(c,cam,t,w,h);
 const gust=Math.sin(t*.48)*2.3;
 if(fog>.001){
  c.globalAlpha=fog*.21;
  for(let i=0;i<5;i++){
   const x=(t*14+i*379)%(w+720)-360,y=h*(.12+i*.2)+18*Math.sin(t*.18+i);
   c.save();c.translate(x,y);c.scale(1,.44);
   const g=c.createRadialGradient(0,0,0,0,0,350);
   g.addColorStop(0,'#f8f5de');g.addColorStop(1,'#e6f1ec00');box(-350,-350,700,700,g);c.restore()
  }
 }
 if(rain>.001){
  c.globalAlpha=rain;box(0,0,w,h,'#16375638');
  c.lineCap='round';
  for(let layer=0;layer<2;layer++){
   c.beginPath();c.strokeStyle=layer?'#f4ffff85':'#dcecff5a';c.lineWidth=layer?1.3:.8;
   for(let i=0;i<(layer?48:98);i++){
    const y=(i*413.37+t*(layer?485:321)+layer*43)%(h+26)-13;
    const x=(i*137.63+t*96+layer*71+gust*18)%(w+22)-11;
    c.moveTo(x,y);c.lineTo(x-3-gust,y-(layer?14:8))
   }
   c.stroke()
  }
 }
 c.restore()
}

// 按关门、城墙分别记录可见血量变化，丢失视野后不补播。
const fortScenes=new WeakMap(),fortImages=new Map();
const stillFort=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
function fortState(g,f,t,visible){
 if(!visible){fortScenes.delete(g);return null}
 let s=fortScenes.get(g);
 if(!s||t<s.last-.35||t-s.last>.75){
  s={gate:f.gate,wall:f.wall,hits:[],fall:{},last:t};
  fortScenes.set(g,s)
 }
 s.last=t;
 s.hits=s.hits.filter(v=>t-v.t<v.life);
 for(const k of ['gate','wall']){
  if(f[k]>s[k]){delete s.fall[k];s.hits=s.hits.filter(v=>v.k!==k)}
  if(f[k]<s[k]){
   const [side,offset]=f[k+'Impact']||[1,140],down=!f[k];
   if(down){s.fall[k]=t;s.hits=s.hits.filter(v=>v.k!==k)}
   const y=k==='gate'?-35:Math.sign(offset||1)*Math.min(186,Math.max(104,Math.abs(offset)));
   s.hits.push({k,t,down,side,x:side*(k==='gate'?22:39),y,life:down?2.45:.83});
   if(s.hits.length>10)s.hits.shift()
  }
  s[k]=f[k]
 }
 return s
}
function fortImage(k,intact){
 const key=k+intact;
 if(!fortImages.has(key)){
  const a=document.createElement('canvas');a.width=376;a.height=600;
  const b=a.getContext('2d',{willReadFrequently:true});b.translate(188,300);
  gateStone(b,{[k]:intact},k);fortImages.set(key,a)
 }
 return fortImages.get(key)
}
function fortLayer(c,k,f,t,s){
 const wall=k==='wall',hp=f[k],ratio=hp/(wall?360:500);
 const a=t-(s?.fall[k]??-100);
 c.save();
 if(!hp){
  c.drawImage(fortImage(k,false),-188,-300);
  // 两翼与主楼分别分块下沉，抛落速度随时间加快。
  if(a>=0&&a<1&&!stillFort?.matches){
   const img=fortImage(k,true);
   const parts=wall?[[ -252,-155,-1],[-155,-66,1],[60,102,-1],[102,213,1]]:
    [[-206,-155,-1],[-155,-111,1],[-111,-74,-1],[-74,6,1],[6,65,-1]];
   for(let i=0;i<parts.length;i++){
    const [top,bottom,dir]=parts[i],w=wall?63:114;
    const q=Math.max(0,(a-(wall?.06:.085)*(parts.length-1-i))/.57);
    if(q>=1)continue;
    const half=wall&&i%2===0||!wall&&i>=3;
    for(const side of half?[-1,1]:[dir]){
     const x=half?side*w*.5:0,y=(top+bottom)/2;
     c.save();c.globalAlpha=1-easePass((q-.42)/.58);
     c.translate(x+side*q*q*(half?43:21),y+q*q*(wall?56:Math.max(14,36-y*.92)));
     c.rotate(side*q*q*(half?.68:.39));c.translate(-x,-y);
     c.beginPath();c.rect(-w,top,2*w,bottom-top);c.clip();
     if(half){
      c.beginPath();c.moveTo(side*w,top);c.lineTo(0,top);
      for(let k=1;k<7;k++)c.lineTo(8*Math.sin(k*5),(bottom-top)*k/7+top);
      c.lineTo(0,bottom);c.lineTo(side*w,bottom);c.clip()
     }
     c.drawImage(img,-188,-300);c.restore()
    }
   }
  }
  c.restore();return
 }
 const hit=s?.hits.findLast(v=>v.k===k);
 if(hit&&!stillFort?.matches){const q=Math.max(0,t-hit.t);if(q<.18)c.translate(-hit.side*3*Math.sin(q*61)*(1-q/.18),0)}
 c.drawImage(fortImage(k,true),-188,-300);
 if(ratio<.94){
  const {line,poly,oval}=brush(c),r=passRandom(wall?719:791);
  c.lineCap=c.lineJoin='round';
  for(let i=0;i<(wall?12:9);i++){
   const d=i%2?1:-1,x=wall?d*r(4,27):i<3?d*r(2,16):d*r(40,60);
   const y=wall?(i%4<2?1:-1)*r(105,174)-20:i<3?-53:-67;
   const strength=Math.min(1,Math.max(0,(1-ratio)*2-i*.16));
   if(!strength)break;
   const p=[[x,y]];
   for(let j=1;j<=6;j++)p.push([x+r(-9,9),y+j*7]);
   const path=p.slice(0,2+Math.floor(strength*5));
   line(path.map(([u,v])=>[u+1.6,v+1]),'#f3ce8c',1.6);
   line(path,'#2e211b',1+strength*2.5);
   if(strength>.47){
    const [u,v]=path[2];line([[u,v],[u+d*8,v+2],[u+d*13,v+10]],'#37241e',1.7);
    poly([[u-5,v-4],[u+3,v-7],[u+6,v+5],[u-3,v+3]],'#301f19')
   }
  }
  if(!wall&&ratio<.42){
   poly([[-5,-48],[3,-40],[-2,-31],[10,-18],[6,-13],[14,1],[-14,1],[-7,-18],[-11,-25]],'#241714');
   line([[-10,-25],[-6,-19],[-14,0]],'#c5803d',2)
  }
 }
 c.restore()
}
function fortEffects(c,s,f,t){
 if(!s)return;
 const {line,poly,oval}=brush(c),still=stillFort?.matches;
 c.save();
 const fire=(x,y,size)=>{
  c.save();c.translate(x,y);c.scale(size,size);
  const time=still?0:t,glow=c.createRadialGradient(0,-8,1,0,-8,39);
  glow.addColorStop(0,'#ffbe39bd');glow.addColorStop(1,'#ff451300');
  oval(0,-8,39,39,glow);
  for(let j=0;j<10;j++){
   const q=(time*.62+j*.1)%1;
   c.globalAlpha=.38*(1-q);
   oval(q*39+Math.sin(j*13+q*5)*9,-18-q*86,9+q*16,11+q*15,'#2d2929')
  }
  c.globalAlpha=1;
  for(let j=-3;j<=3;j++){
   const a=j*4,h=26+11*Math.sin(time*10+j*11+x)-4*Math.abs(j),u=a+6*Math.sin(time*8+j);
   poly([[a-7,2],[a-6,-h*.5],[u,-h],[a+4,-h*.56],[a+8,1]],'#e24816');
   poly([[a-5,1],[u,-h*.73],[a+6,1]],'#ff9d1d');
   oval(a,-2,4,5,'#fff49a');
   const q=(time*(.69+.15*Math.sin(j*8))+(j+3)*.137)%1;oval(a+q*22+Math.sin(j*18+q*6)*9,-12-58*q,1.3,2.1,'#ffd655')
  }
  c.restore()
 };
 if(f.gate>0&&f.gate<300){
  fire(-55,-88,1.34-f.gate/440);
  if(f.gate<205)fire(48,-134,1.25-f.gate/410);
  if(f.gate<100)fire(55,-71,.92)
 }
 if(f.wall>0&&f.wall<160)for(let d of [-1,1])fire(-24,d*168-12,1.1-f.wall/400);
 for(const e of s.hits){
  const age=t-e.t;
  if(age<0)continue;
  const wall=e.k==='wall',down=e.down;
  if(age<.16&&!still){
   c.globalAlpha=.88*(1-age/.16);
   oval(e.x,e.y,12+age*70,9+age*50,'#fff0a4')
  }
  if(still)continue;
  const r=passRandom(231+Math.floor(e.t*30));
  const count=down?42:10;
  for(let i=0;i<count;i++){
   const sign=down?(i%2?1:-1):e.side;
   const y=down?(wall?(i%4<2?1:-1)*r(82,188):r(-12,25)):e.y;
   const x=down?r(-45,45):e.x;
   const q=age-(down?r(0,.31):0),speed=r(48,down?208:145),lift=r(56,down?201:122);
   const scale=r(2,down?9:5);
   if(q<0||q>1.05)continue;
   const height=Math.max(0,lift*q-260*q*q);
   c.globalAlpha=Math.min(1,(1.05-q)*2);
   const u=x+sign*speed*Math.min(q,lift/260),v=y+q*19;
   oval(u,v,scale,scale*.44,'#40261c52');
   c.save();c.translate(u,v-height);c.rotate(i+Math.min(q,lift/260)*9);
   const wood=!wall&&i%3===0;
   c.scale(scale,wood?scale*.38:scale);
   poly([[-1,0],[-.4,-1],[.95,-.5],[.7,.8],[-.5,.7]],wood?'#71301c':'#665340');
   poly([[-1,0],[-.4,-1],[.95,-.5],[.2,.2]],wood?'#e29c4f':'#ddbf8a');c.restore()
  }
  for(let i=0;i<(down?32:5);i++){
   const q=(age-(down?.18+(i%7)*.056:0))/(down?1.9:.76);
   if(q<0||q>=1)continue;
   const x=down?(i%2?1:-1)*(14+(i%6)*9+q*(62+i%8*14)):e.x+e.side*q*42;
   const y=down&&wall?(i%4<2?1:-1)*(98+i%7*15):down?8:e.y;
   c.globalAlpha=Math.min(1,q*9)*(1-q)**1.6*.57;
   const size=(down?18:7)+q*(down?57:18);
   oval(x+Math.sin(i*8)*11,y-q*(32+6*(i%8)),size,size*.72,i%2?'#d6b588':'#ad865e')
  }
 }
 c.restore()
}
