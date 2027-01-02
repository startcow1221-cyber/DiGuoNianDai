// 王城仅作为中立地图地标，不占用玩家席位。
function capital(c){
 const {box,line,oval,poly}=brush(c);c.save();c.lineJoin='round';
 function hall(x,y,w){
  c.save();c.translate(x,y);c.scale(w/100,w/100);
  oval(8,0,64,12,'#3b261e6b');
  for(let i=0;i<3;i++){box(-51+i*3,-i*5-5,102-i*6,5,'#83745b');box(-51+i*3,-i*5-5,102-i*6,2,'#f2d39a')}
  box(-42,-48,84,34,'#412220');
  for(let i=-4;i<=4;i++){
   let u=i*10;
   box(u-2,-48,4,34,'#ad3d21');box(u-2,-48,1,31,'#ee9760');box(u-3,-22,6,4,'#d7a759');
   if(i<4)for(let j=0;j<3;j++)box(u+3+j*2,-39,1,11,'#daa752')
  }
  for(let j=0;j<2;j++){
   const v=-46-j*22,k=j?.77:1;
   box(-41*k,v-10,82*k,14,'#982e1c');
   for(let i=-56;i<=56;i+=2){
    const a=i*k,b=v-12*(i/56)**4;
    line([[a*.59,v-25],[a,b]],i%4?'#212d31':'#445351',2.5);
    oval(a,b,1.3,1.3,'#e9b256')
   }
   line([[-40*k,v-31],[-32*k,v-26],[32*k,v-26],[40*k,v-31]],'#dda74f',3)
  }
  box(-13,-48,26,11,'#311f16');c.fillStyle='#ffdf90';c.font='bold 9px serif';c.textAlign='center';c.fillText('王 畿',0,-39);c.restore()
 }
 box(-247,-247,494,494,'#ac8e5c');
 for(let j=-22;j<=22;j++)for(let i=-14;i<=14;i++)box(i*16+(j%2)*7-8,j*10-4,15,9,(i+j)%3?'#cdb98a':'#c3ab7d');
 for(let d of [-1,1]){
  for(let e of [-1,1]){
   box(d*144-67,e*135-55,134,110,'#76824b');
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const x=d*144+43*a,y=e*135+36*b;oval(x+3,y,19,9,'#45351988');
    oval(x,y-11,16,16,'#344e37');oval(x-4,y-18,13,11,'#63773e');oval(x-7,y-22,8,7,'#a9a955')
   }
   hall(148*d,e*136+22,75)
  }
 }
 for(let i=0;i<4;i++){
  c.save();c.rotate(i*Math.PI/2);
  for(let d of [-1,1]){
   box(d<0?-250:56,219,194,37,'#67513b');
   for(let j=0;j<11;j++){
    let x=d*(65+17*j);
    box(x-8,220,16,29,'#a99169');box(x-8,220,16,8,'#e4c18a');box(x-7,244,13,5,'#564333')
   }
  }
  line([[-38,215],[-38,78]],'#f2d69e',5);line([[38,215],[38,78]],'#f2d69e',5);c.restore()
 }

 for(let d of [-1,1]){
  hall(d*236,-48,44);hall(d*236,67,44);hall(-54,d*232,44);hall(54,d*232,44);
  for(let j=0;j<8;j++)box(-37+j,d*78+j*4,74-2*j,3,'#e4d5b6')
 }
 // 两侧回廊、南向仪门与城角重楼
 for(const d of [-1,1]){
  for(const e of [-1,1]){
   const x=d*192,y=e*147;
   for(let j=-3;j<=3;j++){
    const b=y+j*16;
    box(x-11,b,23,17,'#553926');box(x-9,b,18,13,'#ba5a2a');
    box(x-15,b-6,30,15,'#253c3a');box(x-13,b-5,12,14,'#546560');
    box(x-1,b-6,3,16,'#dbad61')
   }
   const a=d*231,b=e*231;
   box(a-32,b-14,64,31,'#65533f');box(a-30,b-14,57,27,'#bc9764');
   for(let j=-2;j<=2;j++)box(a+j*11-4,b-14,9,10,'#e5c28a');
   hall(a,b-9,80)
  }
  for(let j=0;j<6;j++){
   const x=d*(66+j*21);
   box(x-10,194,20,15,'#782719');box(x-9,194,3,17,'#e7af56');
   box(x-11,181,23,14,'#344748');box(x-11,182,22,2,'#dcb368')
  }
 }
 for(let rad of [68,56,48,40]){c.beginPath();c.arc(0,0,rad,0,7);c.strokeStyle='#87643a';c.lineWidth=3;c.stroke()}
 for(let i=0;i<9;i++){
  const x=55*Math.cos(i*6.283/9),y=55*Math.sin(i*6.283/9);
  box(x-6,y-5,12,10,'#52492d');oval(x,y-5,8,4,'#aa8538');oval(x,y-6,6,2,'#373d32')
 }
 // 丹陛、双阙、旌旗与主殿
 for(let i=0;i<4;i++){
  const w=118-i*5;
  box(-w,-119-i*6,2*w,69,'#786346');
  box(-w,-123-i*6,2*w,68,'#e2d4ad')
 }
 for(let j=0;j<11;j++){
  const y=-83+j*4;
  box(-34,y,68,4,'#a89a79');box(-34,y,68,2,'#fff0c9');box(-14,y,28,4,'#982d1e')
 }
 for(const d of [-1,1]){
  for(let i=0;i<6;i++){
   const x=d*(104+16*i);
   box(x-6,-80,12,7,'#6d563c');box(x-5,-91,10,13,'#eee0b8')
  }
  for(const y of [-65,102,183]){
   const x=d*(y<0?106:82);
   box(x-3,y-84,6,84,'#59341c');oval(x,y-85,5,6,'#eac259');
   poly([[x,y-79],[x+36,y-75],[x+51,y-79],[x+39,y-66],[x+50,y-56],[x+28,y-51],[x,y-56]],'#a42b17');
   line([[x,y-78],[x+30,y-74],[x+49,y-78]],'#ffc45d',3);
   poly([[x+17,y-72],[x+26,y-65],[x+17,y-58],[x+9,y-65]],'#ffcd65')
  }
  hall(d*110,140,58)
 }
 hall(0,-82,181);
 for(const d of [-1,1]){
  const x=d*62;box(x-23,196,46,46,'#725337');box(x-23,196,40,40,'#c5a574');hall(x,208,76)
 }

 box(-36,-15,72,28,'#392113');box(-34,-13,68,24,'#872f1e');
 c.fillStyle='#ffe8ab';c.textAlign='center';c.font='bold 18px serif';c.fillText('洛 邑',0,5);c.restore()
}
function regionWash(c,m){
 const {oval}=brush(c);
 for(const z of m.zones){
  const [x,y]=z.center,s=m.L*.286,g=c.createRadialGradient(x,y,0,x,y,s);
  const col=['#cf894c','#86ad57','#dceaea','#9bbca1','#c4a14c','#4d9969','#9b9464'][z.i];
  g.addColorStop(0,col+(z.i===2?'fc':'cf'));g.addColorStop(.54,col+'8c');g.addColorStop(1,col+'00');oval(x,y,s,s,g)
 }
}
function sevenDecor(c,m,preview){
 const {box,line,oval,poly}=brush(c),r=passRandom(891);
 for(let [x,y,w,h,i] of m.water){
  for(let [k,col] of [[1.05,'#b59862'],[1.02,'#ddcd91'],[1,i===3?'#68b6b4':'#668b71'],[.86,i===3?'#4c999f':'#497c73']])oval(x,y,w*k,h*k,col);
  for(let j=0;j<105;j++){
   const a=j*.79,u=x+w*Math.cos(a),v=y+h*Math.sin(a);
   oval(u,v,r(3,14),r(2,7),'#babb79');
   line([[u,v],[u+5,v-r(5,21)]],'#79853b',3);oval(x+r(-.7,.7)*w,y+r(-.62,.62)*h,r(3,19),1.4,'#d6f1d366')
  }
 }
 northernRiver(c,m,preview);
 for(const east of [true,false]){
  const L=m.L,bank=east?m.coast:m.marsh;
  c.save();if(!east)c.transform(0,1,1,0,0,0);
  const curve=[];for(let y=0;y<L+8;y+=6)curve.push([bank(y),y]);
  poly([...curve,[L,L],[L,0]],east?'#347f91':'#457e72');
  for(const [dx,col,w] of [[0,'#d1be86',24],[5,'#f3e6bd',10],[22,east?'#6bb6b2':'#719a76',29],[53,east?'#529f9f':'#588f77',38]]){
   line(curve.map(([x,y])=>[x+dx,y]),col,w)
  }
  for(let j=0;j<1700;j++){
   const y=r(0,L),x=bank(y);if(x>L+16)continue;
   const n=r(x+10,L);oval(n,y,east?r(4,24):2,east?1.6:r(4,23),'#e6ffff4b');
   const u=x+r(-28,7);
   if(!east||r()<.3){line([[u,y],[u-9,y+3]],'#726d33',2);oval(u-9,y+3,3,2,'#f5dd99')}
   else oval(u,y,r(2,8),r(2,5),'#ad9464aa')
  }
  c.restore()
 }
 for(const [x,y,w,h] of m.woods)if(y<m.L*.248&&x>m.L*.39&&x<m.L*.81){
  for(let i=0;i<42;i++){
   const a=i*2.4,f=Math.sqrt(i/42),u=x+w*f*Math.cos(a),v=y+h*f*Math.sin(a);
   for(let j=0;j<3;j++){
    const b=v-j*15,k=22-j*4;poly([[u-k,b],[u,b-31],[u+k,b]],'#274a44');poly([[u-k,b-6],[u,b-31],[u+k,b-6],[u,b-13]],'#e4eadb')
   }
  }
 }
 for(const z of m.zones){
  const [x,y]=z.outer;regionalDetail(c,m,z,r);
  c.save();c.translate(x,y);
  if(z.i===3)for(let j=-2;j<2;j++)for(let k=0;k<3;k++){
   box(j*52,32*k,52,32,'#c5b985');box(j*52+3,32*k+3,46,26,(j+k)%2?'#bbded0':'#e5e8ce');
   poly([[j*52,32*k],[j*52+12,32*k-16],[j*52+25,32*k]],'#fff6cf')
  }
  if(z.i===1||z.i===4){
   for(let j=-9;j<10;j++){box(j*14,4,4,23,'#6a4f30');box(j*14,9,15,4,'#866946')}
   for(let j=0;j<6;j++){const a=j*32-90;oval(a,-20,14,7,'#735334');poly([[a-14,-20],[a,-55],[a+14,-20]],'#deac43');line([[a-8,-32],[a+8,-32]],'#886138',3)}
  }
  if(z.i===2)for(let i=0;i<32;i++){
   let u=r(-180,180),v=r(-54,95);
   for(let j=0;j<3;j++){let w=19-j*4,b=v-j*13;poly([[u-w,b],[u,b-34],[u+w,b]],'#32534b');poly([[u-w,b-5],[u,b-34],[u+w,b-6],[u,b-13]],'#f7f3df')}
  }
  if(z.i===0||z.i===6)for(let i=0;i<11;i++){
   const a=i*27-135,v=Math.sin(i*.72)*24;box(a,v,28,22,'#96724a');box(a,v,28,7,'#dfb978');box(a,v-5,11,6,'#c0995d')
  }
  if(z.i===5)for(let i=0;i<39;i++){
   const a=r(-119,119),b=r(-36,90);line([[a,b],[a+5,b-38]],'#375a34',3);for(let j=0;j<4;j++)oval(a+6*Math.sin(i+j),b-12-j*8,11,3,'#57824b')
  }
  c.restore()
 }
 if(!m.separateCapital){c.save();c.translate(m.C,m.C);c.scale(m.court,m.court);capital(c);c.restore()}
}
function northernRiver(c,m,preview){
 const {line,oval,box,poly}=brush(c),r=passRandom(431);
 c.save();c.lineJoin='round';
 const edge=k=>{const a=[];for(let x=0;x<m.L+9;x+=8)a.push([x,m.channel(x)+m.width(x)*k]);return a};
 for(const [k,color] of [[1.34,'#62744088'],[1.2,'#a38b54'],[1.09,'#e6ca8e'],[1,'#94cbb0'],[.88,'#55a69d'],[.65,'#368a90'],[.36,'#2d7989']])
  poly([...edge(k),...edge(-k).reverse()],color);
 for(let i=0;i<(preview?300:2150);i++){
  const x=r(0,m.L),side=r()<.5?-1:1,y=m.channel(x)+side*m.width(x);
  const k=r(-.97,.97),len=r(6,40);
  line([0,.5,1].map(t=>[x+t*len,m.channel(x+t*len)+k*m.width(x+t*len)]),i%4?'#dbffff57':'#10435344',r(.8,2.2));
  if(m.spans.some(a=>Math.abs(a-x)<90))continue;
  oval(x,y+side*6,r(2,9),r(1,5),i%3?'#a29569':'#ead199');
  if(i%6===0)for(let j=-2;j<=2;j++)line([[x,y],[x+j*4,y-r(7,22)]],j%2?'#879142':'#546733',2)
 }
 for(const x of m.spans){
  c.save();c.translate(x,m.channel(x));
  const h=Math.ceil(Math.max(...[-65,0,65].map(d=>Math.abs(m.channel(x+d)-m.channel(x))+m.width(x+d)))+13);
  box(-55,-h+9,132,2*h,'#16323988');box(-65,-h,130,h*2,'#78664d');
  for(let j=-h;j<h;j+=12)for(let i=-2;i<2;i++)box(i*30,j,29,11,(i+j)%3?'#cabb94':'#b1a684');
  for(const d of [-1,1]){
   box(d*58-5,-h,11,2*h,'#6b5946');box(d*58-5,-h,7,2*h,'#e3d8b4');
   for(let j=-h;j<=h;j+=26){box(d*58-7,j,14,14,'#685d4c');box(d*58-7,j-4,14,12,'#eee0b7')}
   for(const e of [-1,1]){const a=d*58,b=e*h;box(a-6,b-22,12,26,'#87341f');box(a-8,b-24,16,6,'#e7b557');poly([[a-15,b-24],[a,b-36],[a+15,b-24]],'#293f3a')}
  }
  c.restore()
 }
 c.restore()
}
function regionalDetail(c,m,z,r){
 const {oval,line,poly}=brush(c);
 c.save();c.translate(...z.outer);
 for(let j=0;j<64;j++){
  const a=j*2.4,x=Math.cos(a)*(148+r(0,138)),y=Math.sin(a)*r(60,142);
  const u=x+z.outer[0],v=y+z.outer[1];
  if(m.type(u,v)!=='grass'||Math.hypot(u-z.base[0],v-z.base[1])<165)continue;
  switch(z.i){
   case 0: // 风蚀沟壑
    if(j%3)break;
    for(let k=0;k<3;k++)line([[x-26,y+k*5],[x,y-7+k*5],[x+17,y-4+k*5],[x+40,y-12+k*5]],['#a7764485','#eec389aa','#ad854e66'][k],4);
    break;
   case 1: // 草甸穗丛
    oval(x,y,23,6,'#77883655');
    for(let k=-3;k<=3;k++){const h=r(10,26);line([[x+k*3,y],[x+k*4+8,y-h]],'#77863d',2);oval(x+k*4+8,y-h,2,4,'#f9df90')}
    break;
   case 2:
    oval(x,y,31,9,'#d5e5de99');oval(x-4,y-3,25,6,'#fffef0ac');break;
   case 3:
    oval(x,y,14,5,'#99835a77');poly([[x-10,y],[x-2,y-10],[x+13,y]],'#e4dfc2');poly([[x-2,y-10],[x+13,y],[x+3,y]],'#96b5ae');break;
   case 4:
    for(let k=-3;k<4;k++){line([[x+k*4,y],[x+k*5,y-14]],'#9b7828',2);oval(x+k*5,y-15,2,5,'#efc551')}
    break;
   case 5:
    for(let k=-1;k<=1;k++){line([[x,y],[x+k*7,y-28]],'#456737',2);oval(x+k*7,y-29,2,7,'#865634')}
    break;
   case 6:
    oval(x,y,18,7,'#61512c66');oval(x,y-6,15,10,'#934529');oval(x-4,y-10,10,7,'#dd762c');oval(x-8,y-14,5,3,'#f8b244')
  }
 }
 c.restore()
}
function sevenLife(c,cam,g,w,h,m){
 const {box,line,oval}=brush(c),t=g.time,z=cam.zoom,left=-cam.x/z,top=-cam.y/z,right=left+w/z,bottom=top+h/z;
 const visible=(x,y,p)=>x+p>left&&x-p<right&&y+p>top&&y-p<bottom;
 c.save();c.translate(cam.x,cam.y);c.scale(z,z);
 if(visible(m.C,m.C,410))for(const d of [-1,1])for(const e of [-1,1]){
  const x=m.C+d*205*m.court,y=m.C+e*194*m.court;box(x,y-70,3,70,'#543620');
  for(let j=0;j<40;j+=2)box(x+j,y-70+4*Math.sin(t*3-j*.16),2.5,22,j<3||j>35?'#f6c25c':'#9b331c')
 }
 for(const [x,y,a,b] of m.water)if(visible(x,y,a))for(let i=0;i<26;i++)oval(x+Math.sin(i*45)*a*.68,y+Math.cos(i*2)*b*.6,9+6*Math.sin(t*3+i),1.2,'#e8ffee80');
 // 仅绘制视口内的流纹，桥面保持干净
 if(bottom>m.L*.18&&top<m.L*.35){
  for(let j=0;j<4;j++){
   const shift=t*(19+j*3);
   for(let n=Math.floor((left-shift-40)/67);n*67+shift<right;n++){
    const x=n*67+shift,y=m.channel(x),p=Math.sin(n*34+j*9);
    if(!visible(x,y,100)||m.spans.some(a=>Math.abs(a-x-15)<85)||x>m.coast(y)-33)continue;
    const b=(j-1.5)*.39+.08*p;
    line([0,10+p*4,22+p*8].map(d=>[x+d,m.channel(x+d)+m.width(x+d)*b]),j%2?'#ddfff996':'#b6eee579',1.8)
   }
  }
 }
 if(right>m.L*.91)for(let i=Math.floor(top/28);i*28<bottom;i++){
  const y=i*28,x=m.coast(y)+14+7*Math.sin(t*1.7+i*.37);
  line([[x,y],[x+2,y+6],[m.coast(y+17)+15,y+17]],'#ffffdd9c',2)
 }
 countryside(c,m,g,visible,t);
 c.restore();sunPass(c,cam,t,w,h);
 // 雪、雨、风沙按地貌淡入，避开界面，天气只影响画面
 const cx=(left+right)/2,cy=(top+bottom)/2;
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 for(const i of [0,1,2,3,4,5,6]){
  const [x,y]=m.zones[i].center;
  const strength=1-Math.hypot(x-cx,y-cy)/(m.L*.245);
  if(strength<=0)continue;
  const snow=i===2,rain=i===3||i===5;
  const pulse=(1+Math.sin(t*.084+i*3))*.5;
  c.globalAlpha=strength*(rain?Math.max(0,pulse-.33):.28+.48*pulse);
  if(c.globalAlpha<.025)continue;
  for(let j=0;j<(snow?88:rain?108:34);j++){
   const u=(j*151.31+t*(rain?53:29)+6*Math.sin(t+j))%(w+24)-12,v=(j*83.71+t*(rain?261:snow?27:11)*(1+j%4*.13))%(h+30)-15;
   if(rain)line([[u,v],[u+3,v+12]],'#e3f8fcaa',1.2);
   else if(snow)oval(u,v,1+j%3*.45,1.6,'#ffffff');
   else oval(u,v,i===0?8:3,1.3,i===6?'#df6926':'#ffdf89')
  }
 }
 c.restore()
}

// 村落属于环境层，不占建筑格。随地图缓存避让道路、据点和矿田的位置。
const ruralCache=new WeakMap();
function ruralSites(m){
 if(ruralCache.has(m))return ruralCache.get(m);
 const paths=m.roads.flatMap(path=>roadSamples(path).filter((_,i)=>i%6===0));
 const sites=[],keep=m.posts.map(p=>[p.x,p.y,160]);
 for(const {base:[x,y],i} of m.zones){
  const a=Math.PI+i*2*Math.PI/7,dx=Math.cos(a),dy=Math.sin(a);
  keep.push([x,y,310],[x-dy*220,y+dx*220,165],[x+dy*220,y-dx*220,165]);
  for(const [b,d] of [[a,.235],[a+Math.PI/7,.29]])keep.push([m.C+m.L*d*Math.cos(b),m.C+m.L*d*Math.sin(b),165])
 }
 for(const {base:[u,v],i} of m.zones){
  const nearest=m.fields.reduce((best,q)=>Math.hypot(q[0]-u,q[1]-v)<Math.hypot(best[0]-u,best[1]-v)?q:best,m.fields[0]);
  const [a,b]=Math.hypot(nearest[0]-u,nearest[1]-v)<m.L*.17?nearest:[u,v];
  for(let j=0;j<300;j++){
   const d=220+Math.floor(j/24)*56,t=j*2.4+i,x=a+d*Math.cos(t),y=b+d*Math.sin(t);
   const near=([p,q],r)=>(p-x)**2+(q-y)**2<r*r;
   if(Math.min(x,y,m.L-x,m.L-y)<165||Math.hypot(x-m.C,y-m.C)<.19*m.L||
    keep.some(q=>near(q,q[2]))||paths.some(q=>near(q,151))||m.fields.some(q=>near(q,214))||
    sites.some(q=>near(q,510))||m.zones.some(z=>near(z.outer,244)))continue;
   if(![-100,0,100].every(dx=>[-73,0,73].every(dy=>m.type(x+dx,y+dy)==='grass')))continue;
   sites.push([x,y,i]);break
  }
 }
 const bridges=[...m.spans].sort((a,b)=>a-b);
 sites.reaches=[80,...bridges.map(v=>v+135)].map((lo,i)=>[lo,i<bridges.length?bridges[i]-135:m.L*.90]).filter(([lo,hi])=>hi-lo>130);
 ruralCache.set(m,sites);return sites
}
function village(c,i,t,light,smoke=true,period){
 const {line,oval,poly,box}=brush(c);
 if(period==='dusk'){
  oval(0,1,86,39,'#111b2d74');oval(-9,7,71,25,'#15284258')
 }else{oval(0,0,103,50,'#b3975755');oval(-12,9,91,32,'#e3bd7766')}
 for(let j=0;j<12;j++){
  const x=10+j*7,y=42-9*Math.sin(j*.28);
  box(x,y-10,2,13,'#715032');box(x,y-6,8,2,'#a37c46')
 }
 for(const [x,y,k] of [[5,-23,.84],[-53,18,1],[51,14,.78]]){
  c.save();c.translate(x,y);c.scale(k,k);
  oval(8,0,46,10,'#49321c66');box(-29,-27,58,27,'#966438');box(-27,-23,47,20,'#e4bc78');
  box(-8,-19,13,18,'#4e3524');box(-22,-18,10,9,'#65432b');box(5,-18,10,9,'#684227');
  for(let a of [-19,-15,8,12])box(a,-18,1,9,'#e0a250');
  box(-31,-3,60,4,'#7f6c51');box(13,-51,8,18,'#705541');box(11,-52,12,4,'#9f7b55');
  poly([[-37,-24],[-21,-46],[18,-46],[37,-28],[30,-22],[-30,-20]],i===2?'#535759':'#724124');
  for(let j=0;j<15;j++)line([[-21+j*2.8,-45],[-35+j*4.8,-25-Math.abs(j-7)*.5]],i===2?(j%2?'#e7edec':'#bccbc9'):(j%2?'#c38a43':'#edbd69'),3);
  line([[-24,-46],[20,-46]],'#6e4a2d',4);
  if(smoke&&(x<0||!light&&x===5))for(let j=0;j<8;j++){
   const p=(t*.21+j/8+1)%1;
   c.globalAlpha=.45*(1-p);oval(17+p*29+5*Math.sin(6*p-t),-53-p*77,4+p*12,5+p*6,'#fff4df')
  }
  c.restore()
 }
 oval(-4,28,13,7,'#70614b');oval(-4,24,13,7,'#d7c597');oval(-4,24,8,4,'#384944')
}
function grazing(c,x,y,t,rabbit,run,face){
 const {line,oval}=brush(c),s=Math.sin(t*.42);
 c.save();c.translate(x+s*30*(1-run),y+4*Math.sin(t*.84)-run*6*Math.abs(Math.sin(t*10)));c.scale(run>.1?face:(Math.cos(t*.42)<0?-1:1),1);
 oval(0,1,16,4,'#46371c55');
 if(rabbit){
  c.translate(0,-Math.max(0,Math.sin(t*4))*6);oval(-2,-6,8,6,'#c9b091');oval(6,-10,5,5,'#edddbc');
  for(let j of [3,7])oval(j,-16,1.8,6,'#fff1d5');oval(-10,-6,3,3,'#fff');oval(8,-11,1,1,'#211813')
 }else{
  for(let j of [-9,-6,6,9])line([[j,-14],[j+3*Math.sin(t*(run>.1?15:5)+j),0]],'#583b28',2.4);
  oval(0,-16,15,8,'#af602e');oval(-11,-16,4,6,'#efd1a2');
  for(let j of [-6,0,5])oval(j,-19,1.5,1.3,'#ffe2b2');
  const b=-21-11*Math.sin(t*1.2);
  line([[9,-15],[17,b]],'#a25b31',7);oval(20,b,7,5,'#b7753c');oval(22,b-1,1.5,1.5,'#291f16');
  for(let a of [13,18])line([[18,b-3],[a,b-12],[a-5,b-15]],'#68432b',1.8)
 }
 c.restore()
}
function countryside(c,m,g,visible,t){
 const {line,oval,poly,box}=brush(c),light=g.units?.length>135;
 const alertAt=localAlerts(m,g,t);
 for(const [x,y,i] of ruralSites(m)){
  const threat=alertAt("v"+i,x,y,310,true);
  if(!visible(x,y,300)||g.buildings?.some(b=>Math.abs(b.x-x)<170&&Math.abs(b.y-y)<150))continue;
  c.save();c.translate(x,y);village(c,i,t+i,light);c.restore();warSmoke(c,x-36,y-34,t,threat,light)
 }
 for(const [x,y] of m.fields)if(visible(x,y,120)){
  c.save();c.translate(x,y);c.rotate(fieldTilt(x,y));
  for(let j=0;j<3;j++)for(let k=0;k<14;k++){
   const u=k*10-68,v=j*43-55+6*Math.sin(k*7+j),p=Math.sin(t*2.7-k*.61+j);
   line([[u,v],[u+4*p,v-9]],'#ffe599',1.6);
   if(!light)oval(u+4*p,v-10,2+1.4*p,3,'#fff0a8')
  }
  c.restore()
 }
 for(const [x,y,w,h] of m.woods){
  if(!visible(x,y,w+440))continue;
  const alarm=alertAt("tree"+x+","+y,x,y,w+185);
  startledFlock(c,x,y,t,alarm,light);
  const a=x+w+65;
  if(a<m.L-70&&[-50,0,50].every(d=>m.type(a+d,y)==='grass')){
   const age=t-alarm.start,quiet=t-alarm.last;
   const run=Math.max(0,Math.min(1,age/1.25,(6-quiet)/3));
   let dx=0,dy=0;
   if(run){
    if(alarm.escape==null||alarm.escapeAt!==alarm.start){
     alarm.escapeAt=alarm.start;alarm.escape=[0,0];
     for(const turn of [0,.7,-.7,1.36,-1.36]){
      const u=Math.cos(alarm.angle+turn),v=Math.sin(alarm.angle+turn);
      let d=0;
      for(;d<156;d+=12){
       const px=a+(d+12)*u,py=y+(d+12)*v;
       if(Math.min(px,py,m.L-px,m.L-py)<40||[0,24].some(b=>['water','rock'].includes(m.type(px,py+b))))break
      }
      if(d>Math.hypot(...alarm.escape))alarm.escape=[u*d,v*d];
      if(d>=156)break
     }
    }
    dx=run*alarm.escape[0];dy=run*alarm.escape[1]
   }
   const face=(dx<0?-1:1)*(quiet>3?-1:1);
   grazing(c,a+dx,y+dy,t+x%17,x%3<1,run,face);
   if(!light&&m.type(a,y+24)==='grass')grazing(c,a+dx+6,y+dy+24,t+3,true,run,face)
  }
 }
 for(const [lo,hi] of ruralSites(m).reaches){
  const a=t*.058+lo,normal=lo+(hi-lo)*(.5+.5*Math.sin(a));
  const last=wildlifeStates.get(m).memory.get("boat"+lo);
  const prev=last?.x??normal;
  const boat=alertAt("boat"+lo,prev,m.channel(prev),340,true);
  const dt=Math.min(.35,t-(boat.updated??t));boat.updated=t;
  const fleeing=t-boat.last<5;
  if(fleeing&&boat.trip!==boat.start){
   boat.trip=boat.start;boat.safe=boat.dir>0?hi:lo;

  }
  const goal=fleeing?boat.safe:normal,speed=fleeing?112:48;
  const x=!fleeing&&boat.trip==null?normal:prev+Math.sign(goal-prev)*Math.min(Math.abs(goal-prev),dt*speed),y=m.channel(x)+2*Math.sin(t*2);
  boat.x=x;if(x!==prev)boat.face=Math.sign(x-prev);
  if(!visible(x,y,90))continue;
  c.save();c.translate(x,y);c.scale(boat.face||1,1);
  oval(0,3,38,6,'#16495599');
  for(let j of [-1,1])line([[-32,0],[-55,j*6],[-73,j*8+Math.sin(t*3)]],'#d2ffffa6',2);
  poly([[-38,-10],[-23,2],[24,2],[40,-12],[15,-7],[-24,-7]],'#5e3924');
  line([[-37,-10],[-19,-6],[23,-7],[40,-12]],'#e6b56d',3);
  box(-21,-22,29,14,'#52361e');oval(-7,-22,17,7,'#dfab55');
  for(let j=-19;j<9;j+=7)line([[j,-26],[j,-10]],'#925529',2);
  line([[15,-15],[4+9*Math.sin(t*(fleeing?6:3)),11]],'#693c21',2.5);c.restore()
 }
 for(let j=0;j<7;j++){
  const x=(t*39+j*m.L/7)%m.L,y=m.L*(.14+.12*j)+54*Math.sin(t*.23+j);
  if(!visible(x,y,124))continue;
  for(let k=0;k<(light?2:5);k++){
   const u=x-19*k,v=y+(k%2?1:-1)*k*7,b=6*Math.sin(t*6+k);
   line([[u-9,v-b],[u-4,v-2],[u,v+1],[u+4,v-2],[u+9,v-b]],'#303c35b0',2)
  }
 }
}
function fieldTilt(x,y){return .19*Math.sin(x*3+y)}

// 只读取当前玩家可见的行军和实际攻击事件，独立于战斗判定。
const wildlifeStates=new WeakMap();
function localAlerts(m,g,t){
 let s=wildlifeStates.get(m);
 if(!s||t<s.time){
  s={time:t,scan:-1,grid:new Map(),memory:new Map()};
  wildlifeStates.set(m,s)
 }
 s.time=t;
 if(t-s.scan>=.095){
  s.scan=t;s.grid.clear();
  for(const list of [g.units||[],g.buildings||[]])for(const u of list){
   const combat=u.hitUntil>t||(u.action==='attack'&&u.actionEnd>t);
   if(u.hp<=0||(!combat&&(u.k==='worker'||!(u.walkUntil>t))))continue;
   if(u.side!=='player'&&g.vision&&!g.vision.visible(u))continue;
   const key=Math.floor(u.x/320)*64+Math.floor(u.y/320);
   if(!s.grid.has(key))s.grid.set(key,[]);
   s.grid.get(key).push({x:u.x,y:u.y,combat})
  }
 }
 return function(key,x,y,r,onlyBattle=false){
  let a=s.memory.get(key);
  if(!a){a={start:-100,last:-100,scan:-2};s.memory.set(key,a)}
  if(a.scan===s.scan)return a;
  a.scan=s.scan;
  let best=r*r,source;
  for(let i=Math.floor((x-r)/320);i<=Math.floor((x+r)/320);i++)
   for(let j=Math.floor((y-r)/320);j<=Math.floor((y+r)/320);j++){
    const group=s.grid.get(i*64+j);if(!group)continue;
    for(const u of group){
     if(onlyBattle&&!u.combat)continue;
     const d=(x-u.x)**2+(y-u.y)**2;
     if(d<best){best=d;source=u}
    }
   }
  if(source){
   if(t-a.last>6){
    a.start=t;a.dir=x>=source.x?1:-1;
    a.angle=Math.atan2(y-source.y,x-source.x)
   }
   a.last=t
  }
  return a
 }
}
let sootPuff;
function warSmoke(c,x,y,t,alarm,light){
 const power=Math.min(1,(t-alarm.start+.12)/1.5,1-(t-alarm.last)/6);
 if(power<=0)return;
 if(!sootPuff){
  sootPuff=document.createElement('canvas');sootPuff.width=sootPuff.height=96;
  const b=sootPuff.getContext('2d'),p=b.createRadialGradient(48,48,0,48,48,48);
  p.addColorStop(0,'#362c29');p.addColorStop(.48,'#53453dd9');p.addColorStop(1,'#73645c00');
  b.fillStyle=p;b.fillRect(0,0,96,96)
 }
 c.save();
 for(let j=0;j<24;j+=light?2:1){
  const f=(j/24+(t-alarm.start)*.28)%1;
  const r=13+f*(36+8*Math.cos(j*7)),u=x+f*(51+23*Math.sin(t*.9-f*8)+13*Math.cos(j*2));
  c.globalAlpha=power*(1-f)*.74;
  c.drawImage(sootPuff,u-r,y-f*163-r,2*r,2*r)
 }
 c.restore()
}
function startledFlock(c,x,y,t,a,light){
 const dt=t-a.start;
 if(dt<0||dt>4)return;
 const {line}=brush(c);c.save();c.globalAlpha=Math.min(1,4-dt);
 for(let j=0;j<(light?3:7);j++){
  const u=x+a.dir*(dt*(48+6*j)+17*Math.sin(j*5)),v=y-20-dt*(86-j*6)+12*Math.cos(j*7),b=8*Math.sin(13*dt+j);
  line([[u-10,v-b],[u,v+1],[u+10,v-b]],'#243734',2.4)
 }
 c.restore()
}
