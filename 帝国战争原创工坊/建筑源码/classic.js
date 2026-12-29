// 秦、楚：共用一套画法。
function emblem(x,y,s){if(!o.orn)return;local(x,y,s,()=>{if(chu){both(()=>{path([[0,4],[10,-4],[29,-10],[17,0],[9,2],[21,2],[7,9],[0,9]],gold,'#71321e');line(0,3,3,-9,gold,3)})}else{path([[-20,6],[-20,-6],[-7,-6],[-7,1],[-14,1]],null,gold,2);path([[20,6],[20,-6],[7,-6],[7,1],[14,1]],null,gold,2);path([[0,-6],[5,0],[0,6],[-5,0]],gold,null)}})}
function roof(y,w,h){
 h*=o.rise/100;const straw=o.material==='茅草',col=straw?'#b68a49':o.roof,lift=chu?Math.min(35,w*.24):7;
 const at=(f,t)=>[f*w*(.58+.42*t),y-h*(1-t)**1.48-lift*Math.pow(Math.abs(f),6)*t+4*(1-f*f)*t];
 const edge=t=>Array.from({length:61},(_,i)=>at(i/30-1,t));
 path(edge(1).concat(edge(1).reverse().map(([a,b])=>[a*.96,b+11])),o.wood);
 path(edge(0).concat(edge(1).reverse()),col);
 for(let j=0;j<8;j++)path(edge(j/8).concat(edge((j+1)/8).reverse()),tint(col,22-j*6),null);
 for(let j=1;j<8;j++)path(edge(j/8),null,tint(col,-29),1);
 const n=Math.ceil(w/(straw?3:8));
 for(let i=-n;i<=n;i++){
 const pts=Array.from({length:11},(_,j)=>at(i/n,j/10));
 path(pts,null,tint(col,-34),straw?1:3.4);path(pts.map(([a,b])=>[a-1,b]),null,tint(col,straw?24+18*Math.sin(i):46),straw?1:1.6);
 const [x,v]=pts[10];if(!straw){dot(x,v,3.1,ink);dot(x,v,1.8,tint(col,50))}else line(x,v,x+1,v+5+3*Math.sin(i),col,2)
 }
 path(edge(1).map(([a,b])=>[a,b+7]),null,chu?gold:'#ae7440',3);
 box(-w*.6,y-h-5,w*1.2,7,tint(col,-18));line(-w*.6,y-h-4,w*.6,y-h-4,gold,1.5);
 both(()=>{local(w*.58,y-h,1,()=>{path([[-5,1],[2,-10],[chu?24:10,chu?-23:-12],[11,-2],[4,4]],chu?gold:col);if(chu&&o.orn)path([[4,-6],[5,-21],[14,-28],[13,-17],[20,-18]],gold)})})
}
function deck(w,h){
 if(chu){for(let i=-3;i<=3;i++){box(i*w*.29-5,-h,10,h,o.wood);line(i*w*.29-3,-h,i*w*.29-3,0,'#dc7543',2)}
 both(()=>{line(35,-3,w*.83,-h+5,'#633421',6);line(35,-h,w*.83,-3,'#754327',5)})}
 else{path([[-w,0],[-w+9,-h],[w-9,-h],[w,0]],'#9c8060');for(let j=1;j<h/10;j++){line(-w+7,-j*10,w-7,-j*10,'#665039');for(let i=-w+18+(j%2)*18;i<w-7;i+=36)line(i,-j*10,i,-j*10+9,'#745337')}}
 box(-w,-h-6,2*w,10,chu?'#85432a':'#b9a580');line(-w,-h-5,w,-h-5,'#ffe1a2',2);
 const n=Math.ceil(h/6);for(let j=0;j<n;j++){const a=w*.21+j*1.1;box(-a,-h+j*6,a*2,6,chu?'#ba7445':'#c1b398')}
}
function hall(w,y,h){
 h*=o.body/100;
 box(-w,y-h,w*2,h,o.wall);
 for(let i=0;i<52;i++){const x=w*Math.sin(i*371.1),v=y-h*(.1+.75*(i%9)/9);line(x,v,x+3,v,'#60371b47',1)}
 box(-w,y-h,w*2,20,'#311a0b55',null);
 const d=Math.min(.41*w,w*.25*o.door/100);
 box(-d,y-h*.85,2*d,h*.85,tint(o.wood,-24));
 line(0,y-h*.85,0,y,ink,3);
 both(()=>{for(let j=1;j<=3;j++)for(let k=1;k<=3;k++)dot(j*d/4,y-h*.18*k,1.4,gold);
 dot(5,y-h*.32,3,gold);
 const a=w*.61;box(a-w*.15,y-h*.73,w*.30,h*.47,'#372419');
 for(let i=-o.window;i<=o.window;i++)line(a+i*w*.13/o.window,y-h*.7,a+i*w*.13/o.window,y-h*.28,'#d49f5c',1.7);
 line(a-w*.15,y-h*.47,a+w*.15,y-h*.47,gold,1.2);
 for(const x of [d+5,w-6]){box(x-5,y-h,10,h,o.wood);line(x-3,y-h,x-3,y,'#e08a54',2);box(x-7,y-6,14,6,'#998168');box(x-11,y-h+6,22,6,o.wood)}
 });
 box(-w-5,y-h,w*2+10,10,o.wood);if(o.orn){box(-19,y-h+9,38,14,"#352319");emblem(0,y-h+15,.62)}
 if(chu)both(()=>{for(let i=0;i<5;i++){let x=w*(.44+.14*i);box(x-2,y-20,4,21,o.wood);dot(x,y-21,3,gold)}box(w*.42,y-18,w*.62,4,o.wood)});
 return y-h;
}
function tent(x,y,s){local(x,y,s,()=>{
 const color=o.roof,h=76*o.rise/100;
 path([[-70,0],[-63,-40],[-7,-h],[7,-h],[63,-40],[70,0]],o.wall);
 for(let i=-3;i<3;i++)path([[0,-h-6],[i*24,-32],[i*24+12,-26],[(i+1)*24,-32]],tint(color,i%2?15:-12));
 path([[-21,0],[0,-35],[21,0]],'#241c19');both(()=>{line(65,-35,84,3,ink,2);box(81,-4,4,10,o.wood);line(29,-25,31,0,o.wood,4)});emblem(0,-39,.59)
})}
function rack(x,y){local(x,y,1,()=>{for(let i=-2;i<=2;i++){line(i*10,0,i*12,-51,ink,3);path([[i*12-4,-50],[i*12,-67],[i*12+4,-50]],'#cacbb8')}box(-29,-26,58,6,o.wood);for(let i of [-21,21])box(i,-24,4,27,o.wood)})}
function carvings(k){
 const W=o.wood,R=o.roof,T=o.wall,D=tint(W,-30),cream='#ffe19a';
 function beam(x,y,a,b,w=9){line(x,y,a,b,ink,w+3);line(x,y,a,b,W,w);line(x-2,y-2,a-2,b-2,'#e6a762',1.6)}
 function ashlar(y,w,h){
  const n=Math.ceil(h/17);
  for(let j=0;j<n;j++){
   const a=w-j*1.9,b=y-(j+1)*h/n;
   box(-a,b,a*2,h/n,tint(T,-29+(j%3)*5));
   for(let x=-a+(j%2?21:40);x<a;x+=41){
    line(x,b,x,b+h/n,'#65462d');line(x+1,b+2,Math.min(a,x+35),b+2,'#ffedab88',2)
   }
   box(a*.55,b,a*.45,h/n,'#34252145',null)
  }
 }
 function spikes(y,w,step=23){
  for(let x=-w;x<=w;x+=step){
   path([[x-9,y],[x-9,y-41],[x,y-59],[x+9,y-41],[x+9,y]],W);
   line(x-5,y-4,x-5,y-40,'#d4a463',3)
  }beam(-w-9,y-18,w+9,y-18,6)
 }
 function crenel(y,w){box(-w,y-13,2*w,13,T);for(let i=-3;i<=3;i++)box(i*(w-12)/3-10,y-30,20,21,T)}
 function crest(y,w){
  if(chu)both(()=>{path([[w-12,y],[w+14,y-22],[w+29,y-69],[w+8,y-56],[w-3,y-31],[w+7,y-63],[w-8,y-50],[w-19,y-18]],W);line(w-8,y-9,w+19,y-57,gold,3)});
  else both(()=>{box(w-22,y-25,22,25,T);box(w-25,y-30,28,8,'#635242')})
 }
 function fire(x,y,s){local(x,y,s,()=>{path([[-19,0],[-26,-28],[-7,-18],[1,-58],[14,-30],[22,-37],[17,0]],'#cd3e14');path([[-9,0],[2,-35],[10,0]],'#ffce47',null);path([[-30,-6],[30,-6],[17,9],[-17,9]],'#453125')})}
 function plinth(y,w,h){
  if(chu){
   both(()=>{beam(w*.82,y,w*.56,y-h,16);beam(w*.68,y-9,-w*.57,y-h+6,8)});
   box(-w,y-h-9,2*w,17,W);crest(y-h,w)
  }else{ashlar(y,w,h);box(-w-4,y-h-7,2*w+8,13,'#756559');crest(y-h,w)}
  emblem(0,y-h,.8)
 }
 function orb(y,r,col){dot(0,y,r+4,ink);dot(0,y,r,col);dot(-r*.23,y-r*.23,r*.62,tint(col,42));dot(-r*.35,y-r*.4,r*.18,cream)}
 if(k==='wall'||k==='battlement'){
  const high=k==='wall',w=high?112:83,h=high?116:59;
  if(chu){deck(w,h*.6);spikes(-h*.55,w-5,(w-5)/4);crest(-h+5,w-5);beam(-w,-8,w,-8)}
  else{ashlar(0,w,h);crenel(-h,w);both(()=>box(51,-h+12,12,high?52:28,ink))}
  if(high)emblem(0,-h*.6,1.1);return
 }
 if(k==='gate'){
  if(!chu){ashlar(0,144,124);crenel(-124,141);roof(hall(86,-148,44),117,40)}
  else{both(()=>{beam(111,0,99,-134,31);beam(129,-2,62,-124);roofAt(104,-123,62,45)});roof(-132,117,81)}
  box(-68,-120,136,120,D);for(let j=-5;j<6;j++)line(j*12,-116,j*12,0,ink,2);
  for(const y of [-92,-37]){box(-67,y,134,9,'#453522');for(let j=-4;j<5;j++)dot(j*14,y+5,2,gold)}
  beam(0,-119,0,0,4);both(()=>{beam(72,0,72,-126,15);dot(15,-61,9,gold);dot(15,-61,6,ink)});beam(-99,-123,99,-123,16);emblem(0,-123,1.3);return
 }
 function roofAt(x,y,w,h){local(x,y,1,()=>roof(0,w,h))}
 if(k==='ballista')k=chu?'firepot':'repeater';
 if(k==='workshop'){
   if(chu){both(()=>local(95,-11,.55,()=>{deck(70,113);roof(-109,89,49)}));return carvings('warship')}
   ashlar(0,126,85);roof(-78,148,47);
   for(const x of [-83,-49]){box(x,-190,22,98,'#6e5342');fire(x+11,-193,.49)}
   local(35,-5,.79,()=>carvings('catapult'));return
 }
 if(k==='vault'&&chu){
   dot(0,-16,145,'#457d76',29);deck(70,53);roof(-96,91,42);
   beam(43,-32,126,-177);beam(82,-158,162,-127,5);
   for(let i=0;i<8;i++){line(83+i*11,-158+i*4,108+i*4,-48,cream,2);line(85+i*3,-155+i*15,161-i*3,-126+i*11,cream,2)}
   path([[-153,-52],[-36,-39],[2,-51],[-29,-11],[-122,-16]],W);beam(-117,-40,-42,-83,5);return
 }
 if(k==='vault'||k==='grainvault'&&chu){
   if(chu)local(39,-70,.65,()=>{deck(71,58);roof(-89,98,48)});
   else{ashlar(-56,95,61);roof(-116,122,46);rack(-94,-54)}
   for(let j=0;j<3;j++){let y=-53+j*23;path([[-99,y-22],[99,y-22],[138,y],[-138,y]],chu?'#71977b':'#a47435');
    for(let i=-6;i<=6;i++)for(let a=-1;a<=1;a++)line(i*17,y-2,i*17+7*a,y-19-Math.abs(i+a)%5,chu?'#bcd451':'#f1c34d',3)}
   return
 }
 if(k==='goldvault'&&chu){
   tent(-60,-48,1.08);tent(61,-41,.93);
   for(let i=-4;i<=4;i++){box(i*24-12,-41,24,42,W);dot(i*24,-45,13,i%2?gold:'#d04525',10);dot(i*24,-49,7,cream,4)}beam(-117,-33,117,-33);return
 }
 if(k==='beacon'&&chu){
   both(()=>{beam(93,0,89,-134);for(let i=0;i<3;i++){dot(95,-89-i*31,58-i*10,'#304e32',38);dot(87,-100-i*31,48-i*10,'#627a37',28)}});
   tent(0,-15,.86);rack(57,-4);return
 }
 if(['rangeCamp','stable','guild','logistics'].includes(k)){
   const high=chu?51:16;
   deck(106,high);let y=hall(87,-high,71);roof(y,chu?134:113,k==='guild'?60:34);
   if(k==='rangeCamp'){
    rack(-83,0);for(const x of chu?[8,85]:[54])local(x,-5,chu?.79:1,()=>{beam(-27,0,0,-107);beam(27,0,0,-107);[49,44,33,21,10].forEach((r,i)=>dot(0,-81,r,[ink,cream,W,cream,'#c32b14'][i]));line(-11,-79,-65,-134,ink,4);line(-49,-118,-66,-135,cream,6)});return
   }
   if(k==='stable'){
    for(const x of chu?[-53,49]:[-69,0,69])local(x,-4,.88,()=>{
      path([[-28,0],[-27,-90],[-43,-123],[-14,-111],[1,-127],[6,-105],[43,-70],[30,-54],[0,-64],[16,0]],x>0?'#c3ab8b':'#784128');dot(3,-90,5,ink);line(-24,-72,22,-83,gold,4);line(20,-84,15,-60,gold,4)});
    beam(-132,-27,132,-27);both(()=>beam(112,0,112,-59));return
   }
   if(k==='guild'){
    if(chu){for(let i=-1;i<=1;i++){let x=i*66;dot(x,-32,32,'#42352c',36);box(x-18,-69,36,12,'#8a5431');fire(x,-74,i?.57:1);emblem(x,-31,.73)}}
    else both(()=>{beam(101,0,101,-197);path([[99,-190],[45,-190],[45,-94],[73,-113],[99,-94]],'#29262a');emblem(71,-153,.99);rack(84,0)});
    return
   }
   if(chu){
     for(let i=-3;i<=3;i++)path([[33,-47],[i*23+33,-116+4*i*i],[i*14+44,-64]],i%2?'#618533':'#acc258');
     dot(34,-30,54,'#e4cd99',31);dot(34,-45,57,'#574632',14);beam(46,-44,108,-114,13);box(-90,-94,44,83,cream);line(-68,-84,-68,-21,W,6);line(-83,-52,-53,-52,W,6)
   }else{both(()=>{beam(110,0,110,-151);beam(105,-139,47,-60)});beam(-128,-151,127,-151);beam(-34,0,46,-95,14);beam(9,-122,83,-66,32)}
   return
 }
 if(k==='trap'||k==='barricade'){
  const trap=k==='trap';
  if(trap){dot(0,-24,118,ink,34);dot(0,-27,106,'#281b13',23)}
  for(let i=-2;i<=2;i++)local(i*45,trap?-14:-4,1,()=>{
   for(const d of (chu?[-1,0,1]:[-1,1])){
    const a=trap?48:96,b=d*(chu?22:34);
    beam(-b*.5,0,b,-a,chu?6:10);
    path([[b-7,-a+5],[b*1.24,-a-21],[b+7,-a+2]],chu?gold:'#a5aaa1')
   }
  });
  if(!trap){beam(-126,-36,126,-36,13);for(let i=-2;i<=2;i++)dot(i*45,-36,6,gold)}
  if(chu)crest(-23,119);else both(()=>box(106,-44,14,43,'#544337'));return
 }
 if(k==='grainvault'){
  if(chu){deck(108,69);box(-81,-155,162,84,'#ba7839');for(let i=-4;i<=4;i++)beam(i*18,-155,i*18,-72,4);roof(-150,116,57)}
  else{box(-81,-112,162,98,'#ad753e');for(let i=-76;i<80;i+=8)line(i,-110,i,-16,'#efb95d',2);
   for(let i=0;i<4;i++)box(-84,-104+27*i,168,6,D);
   path([[-110,-107],[0,-192],[110,-107]],'#c99642');for(let i=-100;i<=100;i+=5)line(0,-190,i,-105,i%2?cream:'#805424',1.6);box(-86,-14,172,15,D)}
  for(let i=0;i<4;i++){dot(54+i*16,-12-i%2*8,15,'#94562b',18);dot(54+i*16,-16-i%2*8,13,'#eac271',14)}return
 }
 if(k==='academy'||k==='goldvault'||k==='vault'){
  const school=k==='academy',safe=k==='vault',h=chu?56:24;
  deck(119,h);
  if(!chu)ashlar(-h,115,74);
  let y=hall(school?104:76,-h,83);
  if(school){both(()=>roofAt(96,y+26,59,35));roof(y,116,57);if(chu)roof(y-42,74,38);
   for(let j=0;j<7;j++)box(56+j*6,-42+(j%2)*5,6,40,'#dbaf66');box(54,-18,46,4,W)
  }else{
   if(safe){plinth(y,72,37);roof(y-42,92,41)}else roof(y,110,45);
   box(-30,-h-52,60,53,'#475145');for(let i=-2;i<=2;i++)line(i*11,-h-52,i*11,-h,gold);
   dot(0,-h-27,13,gold);box(-5,-h-32,10,10,ink);
   if(!safe)for(let i=0;i<5;i++)dot(55+i*10,-10-i%2*9,11,'#ffc33e',7)
  }return
 }
 if(k==='tower'||k==='beacon'||k==='wizard'){
  const h=k==='tower'?158:186;
  plinth(0,69,h);
  if(k==='tower'){roof(hall(65,-h,59),98,51);if(chu)roof(-h-95,59,28)}
  if(k==='beacon'){if(chu){fire(-37,-h-14,.85);fire(37,-h-14,.85)}else{crenel(-h,68);fire(0,-h-31,1.22)}}
  if(k==='wizard'){roof(-h,90,30);roof(-h-33,65,26);orb(-h-97,27,chu?'#c24524':'#387d80')}
  return
 }
 if(k==='warship'){
  plinth(0,94,57);path([[-163,-138],[-112,-59],[103,-59],[163,-145],[73,-106],[-85,-106]],W);beam(-146,-115,142,-115);
  for(const x of chu?[-53,48]:[0]){
   beam(x,-103,x,-269);let w=chu?45:92;
   path([[x-w,-130],[x-w*.74,-239],[x+w*.63,-250],[x+w,-131]],chu?'#bf5932':'#d1b481');
   for(let i=1;i<=5;i++)line(x-w*.82,-130-i*18,x+w*.8,-130-i*18,D,3);emblem(x,-184,1)
  }return
 }
 const h=chu?85:54;plinth(0,92,h);local(0,-h-5,1,()=>{
  if(k==='catapult'){if(chu){beam(-58,-14,0,-143);beam(0,-143,53,-12);line(0,-143,73,-158,gold,3)}both(()=>{beam(58,0,0,-66,14);dot(50,0,18,ink);dot(50,0,11,gold)});beam(-51,0,76,-158,12);dot(0,-64,14,'#58432f');line(76,-158,107,-117,ink,3);dot(107,-111,24,'#54564e');dot(101,-120,10,'#898879')}
  if(k==='ballista'||k==='repeater'){
   const n=k==='ballista'?1:3;if(chu)both(()=>{beam(66,-42,92,-114,6);path([[92,-110],[78,-132],[103,-144]],gold)});
   for(let i=0;i<n;i++)local((i-1)*(n===3?57:0),-7,n===3?.58:1,()=>{
    beam(0,0,0,-112,16);line(-104,-85,0,-132,ink,3);line(104,-85,0,-132,ink,3);
    both(()=>{beam(0,-41,73,-56,9);beam(73,-56,104,-85,7)});
    path([[-13,-23],[0,19],[13,-23]],'#b8b9a3')
   })
  }
  if(k==='cannon'){for(const x of chu?[-34,34]:[0]){box(x-29,-87,58,83,'#625238');dot(x,-37,34,gold);dot(x,-37,30,'#474538');dot(x,-37,22,ink)}}
  if(k==='shock'){if(chu)both(()=>crest(-99,48));orb(-63,61,'#9d4326');orb(-63,42,'#bb8846');emblem(0,-63,1.3);both(()=>beam(61,-16,89,-117,7))}
  if(k==='firepot'){if(chu)both(()=>fire(31,-57,1.32));else fire(0,-51,1.63);path([[-62,-61],[62,-61],[39,0],[-39,0]],'#514635');box(-64,-64,128,10,gold);emblem(0,-28,1.35)}
 })
}

// 临淄：前向长檐、分段土台与柱廊。形制推演和资料边界见齐国设计.md。
function classic(key,isChu){
 chu=isChu;
 if(!['hq','barracks','house'].includes(key))return carvings(key);
 let h=(key==='hq'?(chu?52:30):key==='barracks'?14:chu?48:12)*o.base/100;
 if(key==='hq'){
 deck(163,h);let y=hall(128,-h-5,74);
 if(chu){roof(y,173,46);let top=hall(75,y-46*o.rise/100,49);roof(top,122,57)}
 else{roof(y,162,62);roof(y-38*o.rise/100,134,52)}
 both(()=>{local(148,-h,1,()=>{box(-7,-46,14,46,o.wood);box(-12,-48,24,8,'#987039');if(chu){dot(0,-55,9,'#cf4222',13);line(0,-42,0,-30,gold,2)}else box(-8,-61,16,13,'#503e2a')})})
 }else if(key==='barracks'){
 if(chu){tent(-91,-67,.98);tent(93,-62,.85);tent(0,-22,1.32)}
 else{deck(136,h);roof(hall(97,-h-4,65),128,50);both(()=>{local(121,-h,1,()=>{box(-18,-103,36,101,'#735039');for(let i=-2;i<=2;i++)box(i*9-3,-114,6,110,o.wood);box(-20,-86,40,24,'#291e17');roof(-95,40,32)})})}
 both(()=>{rack(108,6);line(148,-15,148,-153,ink,4);path([[146,-149],[99,-145],[110,-128],[100,-110],[146,-113]],o.wood);emblem(125,-131,.62)})
 }else{deck(100,h);roof(hall(81,-h-4,70),113,chu?72:57);
 if(!chu){box(-127,-36,43,35,'#a07c4e');local(-106,-35,1,()=>roof(0,30,14))}
 for(let i=0;i<3;i++){let x=75+18*i;dot(x,-4,10,'#743f29',12);box(x-6,-18,12,5,'#412b20')}
 }
}
registerRealm('qin',{name:'秦',colors:['#444449','#c7a371','#663126'],draw:k=>classic(k,false),
  labels:{"hq": "秦王宫", "barracks": "锐士营", "house": "秦人民居", "grainvault": "官仓", "goldvault": "府库", "vault": "屯田所", "logistics": "工役署", "rangeCamp": "强弩署", "stable": "战马苑", "workshop": "攻城工坊", "guild": "军功府", "academy": "工官府", "wall": "夯土长城", "gate": "秦关", "tower": "重弩楼", "ballista": "连弩台", "beacon": "烽燧台", "barricade": "拒马", "trap": "陷阱"}});
registerRealm('chu',{name:'楚',colors:['#79372b','#c57742','#a73121'],draw:k=>classic(k,true),
  labels:{"hq": "楚王宫", "barracks": "楚卒营", "house": "楚人民居", "grainvault": "稻田", "goldvault": "商市", "vault": "渔场", "logistics": "药庐", "rangeCamp": "射艺营", "stable": "骑射营", "workshop": "水寨", "guild": "火油坊", "academy": "百工坊", "wall": "木石寨墙", "gate": "楚关", "tower": "火箭楼", "ballista": "火油台", "beacon": "林间伏营", "barricade": "拒马", "trap": "陷阱"}});
