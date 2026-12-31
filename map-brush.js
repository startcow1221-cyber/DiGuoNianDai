function mapBrush(c,doc){
const pi=Math.PI,paths=['河流','道路'],scatter=['松树','阔叶','红枫','花丛','野草','芦苇'],mines=['金矿','银矿','铜矿','麦田'];
function oval(x,y,w,h,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fill()}
function line(points,col,width){c.beginPath();for(let p of points)c.lineTo(...p);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function trail(points,color,width){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length-1;i++){
 const [x,y]=points[i],[u,v]=points[i+1];
 c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
 }
 c.lineTo(...points[points.length-1]);c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
const stamps=new Map();
function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function shape(points,col){c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.fillStyle=col;c.fill()}
function canopy(k,id){
 const key=k+id;
 if(!stamps.has(key)){
  const layer=document.createElement('canvas');layer.width=112;layer.height=128;
  const g=layer.getContext('2d');g.translate(56,118);g.lineCap='round';
  const old=c;c=g;try{tree(k,random(id+219))}finally{c=old}stamps.set(key,layer)
 }
 c.drawImage(stamps.get(key),-56,-118)
}
function tree(k,R){
 const pine=k==='松树',lean=R()*12-6;
 const colors=pine?['#203f36','#30553e','#487448','#789757']:k==='红枫'?['#723920','#a54625','#ca652f','#ed9b43']:['#24483c','#365f44','#577e45','#95a951'];
 line([[0,0],[-lean*.3,-19],[lean,-55]],'#513d2d',7);
 line([[-2,-2],[-lean*.3-2,-19],[lean-2,-54]],'#a17b4c',2);
 for(let j of [-1,1])line([[0,-13],[j*13,-26],[j*21,-41]],'#614733',3);
 if(pine){
  for(let i=0;i<9;i++){
   const w=(30-i*2.6)*(.88+R()*.22),y=-15-i*9,x=lean*i/8;
   for(let d of [-1,1]){
    const tip=y+R()*6;
    shape([[x,y-28],[x+d*w*.64,y-6],[x+d*w,tip],[x+d*w*.53,y+1],[x+d*w*.63,y+5],[x-d*2,y+1]],colors[d===1?0:1]);
    for(let j=0;j<13;j++){
     const u=R(),a=x+d*u*w*.83,b=y-22+u*21+R()*6;
     shape([[a,b-5],[a+d*(3+R()*6),b+4],[a-d*3,b]],colors[d===1?1:j%4?2:3])
    }
   }
  }
 }else{
  for(let i=0;i<22;i++){
   const a=i*2.4,h=Math.sqrt(1-i/23),x=lean+Math.cos(a)*26*h,y=-42+Math.sin(a)*17*h-i*.92;
   const r=9+R()*7;
   oval(x,y,r,r*.79,colors[0]);
   for(let j=0;j<24;j++){
    const u=R()*6.28,v=R()*r,dx=Math.cos(u)*v,dy=Math.sin(u)*v*.8;
    oval(x+dx,y+dy-3,2+R()*4,2+R()*3,colors[dy+dx*.4>2?1:dy+dx*.4<-5&&j%3===0?3:2],u)
   }
  }
 }
}
// Scatter along the same quadratic segments used for the painted stroke.
function margins(points,river){
 const R=random(981),step=river?6:9;
 let [x,y]=points[0],left=0;
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i],[u,v]=points[i+1]||points[i],ex=(a+u)/2,ey=(b+v)/2;
  const ox=x,oy=y,n=Math.min(150,Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(ex-a,ey-b))/18));
  for(let j=1;j<=n;j++){
   const f=j/n,g=1-f,X=g*g*ox+2*f*g*a+f*f*ex,Y=g*g*oy+2*f*g*b+f*f*ey;
   const dx=X-x,dy=Y-y,L=Math.hypot(dx,dy);
   for(;left<L;left+=step){
    const d=(R()>.5?1:-1)*(river?44+R()*10:22+R()*8),angle=Math.atan2(dy,dx);
    const m=x+(left*dx-d*dy)/L,h=y+(left*dy+d*dx)/L;
    if(river){shore(R,x+left*dx/L,y+left*dy/L,angle);continue}
    oval(m,h,4+R()*8,1+R()*4,R()<.4?'#57613677':'#e3cf9688',angle);
    if(R()<.36){oval(m,h,3,2,'#564f39aa');oval(m-1,h-1,2,1,'#e7d7a8')}
    oval(m+d*dy*.65/L,h-d*dx*.65/L,5+R()*6,1,'#97744355',angle)
   }
   left-=L;x=X;y=Y
  }
 }
}
function landmark(k){
 if(!stamps.has(k)){
 const layer=document.createElement('canvas');layer.width=1100;layer.height=900;
 const g=layer.getContext('2d');g.translate(550,450);
 if(k==='洛邑')capital(g);else scenic(g,passRandom(74),'gate');
 stamps.set(k,layer)
 }
 c.drawImage(stamps.get(k),-550,-450)
}
// Map objects are reused while panning. Keep variation stable across frames.
function resource(k,id){
 const key=k+id;
 if(!stamps.has(key)){
  const layer=document.createElement('canvas');layer.width=320;layer.height=224;
  const old=c;c=layer.getContext('2d');
  try{
   c.scale(2,2);c.translate(80,56);c.lineJoin=c.lineCap='round';
   const R=random(4137+id*311+mines.indexOf(k)*97);
   if(k==='麦田'||k==='丰田')farm(R,k==='丰田');else shaft(R,mines.indexOf(k));
  }finally{c=old}
  stamps.set(key,layer)
 }
 c.drawImage(stamps.get(key),-80,-56,160,112)
}
function tuft(x,y,R,size){
 for(let i=0;i<7;i++){
  const u=x+(R()-.5)*size*1.6,h=(.28+R()*.72)*size;
  shape([[u-1,y],[u+(R()-.5)*h,y-h],[u+.7,y]],['#536236','#839046','#acac54'][i%3])
 }
}
function shaft(R,type){
 const ore=[['#885220','#e4a431','#ffe577'],['#495b63','#91aebb','#e5f8ff'],['#783d25','#bc6336','#ffa966']][type];
 function stone(x,y,w,h,p){
  c.save();c.translate(x,y);c.scale(w,h);
  const lip=.18+R()*.45,slant=R()*.48-.22;
  shape([[-1,0],[-.77,-.62],[slant-.4,-1],[slant+.36,-.94],[.82,-.54],[1,-.06],[.32,.09]],p[0]);
  shape([[-1,0],[-.77,-.62],[lip,-.71],[lip-.31,-.46],[.27,-.08]],p[1]);
  shape([[-.77,-.62],[slant-.4,-1],[slant+.36,-.94],[lip,-.71]],p[2]);
  shape([[lip,-.71],[slant+.36,-.94],[.82,-.54],[.46,-.45]],'#fff4ca32');
  if(h>10){
   shape([[-.9,-.18],[-.57,-.52],[lip,-.71],[-.21,-.43]],'#fff3c92b');
   shape([[-.69,-.12],[-.16,-.48],[-.25,-.26],[.2,-.14]],'#312e2744')
  }
  c.restore()
 }
 for(let j=0;j<6;j++)oval(4,1,61-j*4,16-j,'#392c1a16');
 const slate=['#494638','#777560','#afa88a'],sand=['#554837','#8c7959','#c1af84'];
 const ridge=[[14,32,45,43,38,23,12],[9,12,25,31,29,46,12],[10,14,23,28,28,20,16]][type];
 ridge.forEach((h,i)=>stone((i-3)*14,-7,13+R()*5,h*.93+R()*2,slate));
 // Silver seam between two steep outcrops. Copper uses a timber winding frame.
 if(type===1){
  for(const [x,y] of [[-35,-52],[-21,-42],[29,-49]]){
   shape([[x-13,-10],[x-4,y+6],[x+2,y],[x+12,-9]],'#4d5653');
   shape([[x-13,-10],[x-4,y+6],[x+2,y],[x-3,-17]],'#94a29b');
   shape([[x-8,y+20],[x-4,y+6],[x+2,y],[x+1,y+10]],'#d2e3de')
  }
 }
 if(type===2){
  for(let x of [24,47]){
   line([[x,-6],[x,-40]],'#543421',4);
   line([[x-1,-8],[x-1,-40]],'#bd8150',1.3)
  }
  line([[24,-26],[46,-39],[40,-19]],'#75472c',3);
  line([[20,-41],[52,-41]],'#492e21',4);
  line([[21,-42],[51,-42]],'#e2a364',1.4);
  oval(36,-41,7,7,'#583824');oval(36,-41,5,5,'#d68a4b');oval(36,-41,2,2,'#52301d');
  line([[42,-41],[42,-23]],'#493423',1.5);
  shape([[36,-25],[48,-25],[46,-18],[38,-18]],'#854b2e')
 }
 for(let i=0;i<15;i++){
  const x=(i%2?1:-1)*(19+R()*29);
  stone(x,-3+i*.42,7+R()*9,(57-Math.abs(x))*(.24+R()*.48),i%4?slate:sand)
 }
 for(const d of [-1,1]){
  const y=d*(type-1)*5-13;
  line([[d*22,y-6],[d*30,y],[d*36,y-1],[d*45,y+6]],ore[0],2);
  for(let i=0;i<10;i++)stone(d*(24+i*2),y-3+i*.91+R()*3,1+R()*3,1.8+R()*3,ore);
  for(let j=0;j<4;j++)tuft(d*(39+R()*14),2-j*3,R,4+R()*5)
 }
 // Receding supports and a pool of light at the threshold.
 shape([[-20,2],[-18,-26],[-10,-33],[13,-32],[20,-23],[19,2]],'#31271d');
 shape([[-16,0],[-14,-24],[10,-26],[16,-1]],'#171412');
 for(let z of [1,.68]){
  line([[-13*z,-4],[-11*z,-6-16*z],[11*z,-6-16*z],[13*z,-4]],z===1?'#513625':'#35261e',2*z)
 }
 shape([[-6,-10],[6,-10],[20,12],[-20,12]],'#805c39');
 for(let j=0;j<7;j++){
  let w=5+j*2.15,y=-10+j*j*.56;
  line([[-w,y],[w,y]],'#412e22',1+j*.36);
  line([[-w,y-.65],[w,y-.65]],'#c19762',.6+j*.1)
 }
 for(let d of [-1,1]){
  line([[d*4,-10],[d*14,13]],'#423228',2.3);line([[d*6,-5],[d*14,13]],'#b89b6b',.8);
  line([[d*19,3],[d*17,-30]],'#443122',6);line([[d*19-1,3],[d*17-1,-30]],'#ac7343',3);
  line([[d*16,-17],[d*7,-29]],'#875a36',3);
  for(let j of [-26,-24,0])line([[d*18-2,j],[d*18+2,j]],'#493322',1);
  for(let j=0;j<15;j++)stone(d*(20+R()*34),R()*10-2,2+R()*4,2+R()*5,sand)
 }
 line([[-23,-29],[23,-30]],'#593c26',6);line([[-22,-31],[23,-32]],'#c18d52',2);
 for(let a of [-17,17])oval(a,-30,1.2,1.2,'#33271a');
 const light=c.createRadialGradient(-13,-14,1,-13,-14,12);
 light.addColorStop(0,'#ffb53899');light.addColorStop(1,'#ed803000');oval(-13,-14,12,12,light);
 line([[-13,-21],[-13,-14]],'#463223',1);
 oval(-13,-14,2.1,3.2,'#cf6d20');oval(-13,-14,1.4,2.3,'#ffe896');
 if(type===0){
  for(let i=0;i<12;i++)stone(-33+R()*30,-34+R()*5,2+R()*3,2+R()*5,ore)
 }
 for(let i=0;i<35;i++){
  const x=(i%2?-1:1)*(19+R()*(i%2?19:25));
  stone(x,1+i*.32,1.4+R()*4,1.8+R()*5,ore)
 }
 for(let j=0;j<16;j++)oval((R()-.5)*92,10+R()*4,1+R(),.8,j%3?'#856f48':ore[1])
}
function farm(R,full){
 // Narrow shoulders and gently bowed rows follow the edge of the plot.
 const bend=R()*5,edge=(x,y)=>y+3*Math.sin(x*.04+bend)+x*(full?-.034:.035);
 const rim=[];
 for(let d of [-1,1])for(let i=0;i<=14;i++){
  const x=d*(i-7)*9;
  rim.push([x*(d<0?.92:1.06),edge(x,d*37)+R()*2])
 }
 c.save();c.translate(2,3);shape(rim,'#53432370');c.restore();
 shape(rim,'#876338');line([...rim,rim[0]],'#bfa563',3);
 for(let i=0;i<85;i++){
  const x=R()*128-64,y=edge(x,R()<.5?-38:38)+R()*4;
  oval(x,y,1+R()*4,.6+R(),i%3?'#74673888':'#e6cb8388');
  if(i%7===0)tuft(x,y+1,R,3+R()*4)
 }
 for(let j=0;j<11;j++){
  const y=-28+j*6.25;
  const half=54+j*.85;
  for(let x=-half;x<half;x+=1.75+R()*.65){
   const channel=x+Math.sin(y*.067)*4;
   if(full?(Math.abs(channel+12)<2.4||Math.abs(channel-30)<2):Math.abs(channel-6)<2.6)continue;
   const b=edge(x,y)+R()*2;
   if(full&&j>6&&x>30){
    line([[x,b],[x+.35,b-2-R()]],'#d5ae58',1.2);continue
   }
   const wave=Math.sin(x*.12+j*.37),h=(full?8:6)+R()*3+wave;
   const tip=x+wave*1.9+R()*1.4;
   line([[x,b],[tip,b-h]],R()<.55?'#b48a37':'#d4a845',1.8);
   line([[x,b-1],[x-1.7,b-h*.66]],'#ead17a',.65);
   oval(tip,b-h,1,2.15,R()<.31?'#ffe39a':full?'#efbe54':'#dfc268',wave*.58+.2)
  }
 }
 for(let d of [-1,1])for(let j=0;j<7;j++){
  const y=R()*60-25;
  tuft(d*(60+y*.14+R()*3),y,R,3+R()*5)
 }
 if(full){
  for(const [x,y] of [[44,21],[54,27],[39,33]]){
   oval(x+2,y,7,2.5,'#60442488');
   for(let i=-5;i<=5;i++)line([[x+i,y-R()*2],[x+i*.32,y-9],[x+i*.63,y-15-R()*3]],i%2?'#e9b555':'#ffdb83',1.4);
   line([[x-2.5,y-9],[x+2.5,y-9]],'#85532e',2)
  }
 }else{
  for(let y of [27,32])line([[-64,y],[-35,y-3]],'#845431',2);
  for(let x of [-63,-49,-36])line([[x,37+(x+63)*-.12],[x,21+(x+63)*-.12]],'#664523',2.8)
 }
}

function water(points){
 for(const [col,w] of [['#75694199',104],['#b19d6e',99],['#d4bf8b',94],['#80aca1',90],['#6aa398',83],['#529693',75],['#488b91',66],['#42858a',57],['#3d7f86',47],['#397982',34],['#387783',21]])trail(points,col,w);
 margins(points,true)
}
function shore(R,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle);
 const side=R()<.5?-1:1;
 c.scale(1,side);
 const bank=45+Math.sin(x*.043+y*.018)*2.8+R()*3;
 oval(0,bank,9+R()*9,3+R()*3,'#b7a671',R()*.19-.1);
 oval(0,bank+3,7+R()*7,3+R()*3,'#8f9855',R()*.22-.11);
 oval(0,bank-6,6+R()*12,2+R()*3,'#b4d4ad55');
 if(R()<.32){
  for(let i=0;i<5;i++){
   const a=R()*13-6,b=bank+R()*7-5,r=1+R()*2.8;
   oval(a+1,b+1,r*1.4,r,'#50462e88');oval(a,b,r*1.3,r,'#8b8062');oval(a-1,b-.6,r*.86,r*.47,'#d6c69d')
  }
 }
 if(R()<.28)for(let i=0;i<8;i++){
  let a=R()*15-7;
  shape([[a,bank],[a+R()*8-4,bank-side*(4+R()*11)],[a+2,bank]],i%2?'#657738':'#849444')
 }
 for(let j=0;j<3;j++){
  const b=R()*40,w=3+R()*13;
  oval(R()*10,b,w,.24+R()*.75,j===1?'#22565f42':'#c8ebe348',R()*.12-.06)
 }
 c.restore()
}

function draw(o,t){
 const {k,x,y,s,r}=o;c.save();c.translate(x,y);c.scale(s,s);c.rotate(r*pi/180);
 const rand=i=>Math.abs(Math.sin(i*387.45+x*.04+y*.17));
 if(k==='洛邑'||k==='虎牢关')landmark(k);
 else if(k==='村落')village(c,1,t,false);
 else if(k==='鹿'||k==='野兔')grazing(c,0,0,t,k==='野兔',0,1);
 else if(paths.includes(k)){
 if(k==='河流')water(o.points);
 else{
  for(let [col,w] of [['#99855488',61],['#ccaf78',53],['#d8c08a',39]])trail(o.points,col,w);
  margins(o.points,false)
 }
 }else if(k==='湖泊'){oval(0,0,123,78,'#c2b079');oval(0,0,118,73,'#75a59a');oval(0,0,108,64,'#397782');for(let i=0;i<20;i++)oval(Math.sin(i*4)*75+Math.sin(t+i)*4,Math.cos(i*33)*38,7,1,'#fff9cf77')}
 else if(k==='石桥'){const R=random(86);
 c.fillStyle='#22312666';c.fillRect(-39,-77,96,162);
 c.fillStyle='#625f50';c.fillRect(-44,-82,88,164);
 for(let j=-8;j<8;j++){
  for(let i=0;i<3;i++){
   const a=-39+i*26,b=j*10;
   c.fillStyle=['#b4a98c','#c0b698','#aca389'][Math.floor(R()*3)];
   c.fillRect(a,b,25.5,9.4);line([[a,b],[a+25,b]],'#ebdfbf',.9)
  }
 }
 for(let d of [-43,36]){
  c.fillStyle='#897f68';c.fillRect(d,-82,8,164);
  c.fillStyle='#e0d7b9';c.fillRect(d,-82,5,164);
  for(let j=-2;j<=2;j++){
   c.fillStyle='#534f43';c.fillRect(d-2,j*39-4,12,13);
   c.fillStyle='#c7b997';c.fillRect(d-2,j*39-7,11,11);
   oval(d+3,j*39-3,4,4,'#eee2c5')
  }
 }}
 else if(['松树','阔叶','红枫'].includes(k)){
  for(let i=0;i<5;i++)oval(11+i,-1+i,28-i*3,11-i,'#22352815',.23);
 oval(1,1,10,3,'#2b381e65');
 const breeze=t===null?0:(.033+.045*(doc.weather==='雷雨'||doc.weather==='小雨'?doc.power/100:0))*(Math.sin(t*1.7-x*.006-y*.0017)+.32*Math.sin(t*3.2+y*.09));
 c.transform(1,0,breeze,1,0,0);canopy(k,Math.abs(Math.round(x*7+y*13))%12);
 }else if(scatter.includes(k)){const reed=k==='芦苇';
 oval(1,1,23,6,'#35432337');
 for(let i=0;i<19;i++){
  let a=Math.sin(i*37+x)*22,b=Math.cos(i*17+y)*5,h=(.32+rand(i+4))*(reed?27:10),tip=a+Math.sin(i*8)*6+Math.sin(t*2-x*.02+i*.18)*h*.18;
  shape([[a-1.6,b],[tip,b-h],[a+1.6,b]],['#435a33','#71833c','#aabb5b'][i%3]);
  if(reed&&i%4===0)line([[tip,b-h],[tip+1,b-h-6]],'#91603a',2.7);
  if(k==='花丛'&&i%2)oval(tip,b-h,2.5,2,i%3?'#fff0bc':'#e18053')
 }}
 else if(mines.includes(k)||k==='丰田')resource(k,o.variant??(Math.abs(Math.round(x+y))%4));
 else if(k==='山岩'){
 oval(8,0,60,15,'#29291666');c.scale(1.75,2);
 const R=random(Math.round(x*11+y*23));
 for(let i=0;i<12;i++){
  let a=(R()-.5)*86,h=i<5?21+R()*25:4+R()*12,w=h*(.36+R()*.35),b=i<5?-3:R()*5;
  c.save();c.translate(a,b);
  shape([[-w,0],[-w*.5,-h*.82],[0,-h],[w*.65,-h*.81],[w,-h*.28],[w*.72,1]],'#514f40');
  shape([[-w,0],[-w*.5,-h*.82],[0,-h],[w*.19,-h*.46],[-w*.19,-2]],'#88846b');
  shape([[-w*.5,-h*.82],[0,-h],[w*.65,-h*.81],[0,-h*.72]],'#bbb192');
  line([[0,-h*.7],[w*.18,-h*.42],[-w*.06,-h*.26]],'#393f3580',1);c.restore()
 }
 }
 else if(k==='鸟群'){for(let i=0;i<9;i++){let a=i*23-90+Math.sin(t)*13,b=Math.abs(i-4)*12-25,w=Math.sin(5*t+i)*8;line([[a-10,b-w],[a,b],[a+10,b-w]],'#332f23',2.3)}}
 else if(k==='鱼群'){for(let i=0;i<8;i++)oval(Math.sin(i+t)*33,Math.cos(i*8+t)*16,6,2,'#eec486',Math.cos(i+t))}
 else if(k==='渔船'){c.translate(0,Math.sin(t)*2);
 oval(2,4,33,6,'#163c4266');
 for(let i of [-1,1])line([[i*13,8],[i*28,6],[i*37,2]],'#bcdddbaa',1.3);
 shape([[-35,-9],[-20,-5],[18,-5],[35,-11],[25,2],[12,5],[-21,4]],'#543827');
 line([[-34,-8],[-20,-4],[16,-4],[34,-10]],'#d4a76c',2);
 line([[-6,-3],[-6,-47]],'#493b2d',3);
 c.beginPath();c.moveTo(-5,-45);c.quadraticCurveTo(12,-40,20,-12);c.lineTo(-5,-10);c.fillStyle='#efdbab';c.fill();
 for(let j=1;j<5;j++)line([[-5,-45+j*7],[-5+Math.sqrt(j)*11,-44+j*7]],'#ad8852',1);
 line([[-13,-7],[-29,9]],'#997148',2)
 }
 else if(k==='烽台'){c.fillStyle='#836b49';c.fillRect(-23,-50,46,50);for(let i=-2;i<=2;i++)line([[i*11,-52],[i*11,-42]],'#afa080',7);line([[0,-54],[0,-91]],'#503926',3);c.fillStyle='#b34227';c.fillRect(1,-90,27,15)}
 else {oval(0,0,24,24,'#1e423d');c.fillStyle='#ffe6ac';c.font='bold 23px serif';c.textAlign='center';c.fillText(String(doc.items.filter(a=>a.k===k).indexOf(o)+1),0,8)}
 c.restore()
}
const priority=o=>['河流','湖泊','道路','石桥'].indexOf(o.k)+1||5;
function weather(t,w,h){
 c.save();
 const k=doc.weather,p=doc.power/100;
 if(k!=='晴朗'){
 c.globalAlpha=p*(k==='薄雾'?.43:.28);c.fillStyle=k==='薄雾'||k==='飘雪'?'#e8ede3':'#13263e';c.fillRect(0,0,w,h);
 c.globalAlpha=p;const snow=k==='飘雪';
 if(k==='雷雨'&&t%9<.18){c.globalAlpha*=.23;c.fillStyle='white';c.fillRect(0,0,w,h)}
 if(k!=='薄雾')for(let i=0;i<500;i++){let x=(i*1777+t*50)%w,y=(i*631+t*(snow?60:560))%h;if(snow)oval(x,y,3,3,'white');else line([[x,y],[x-4,y+20]],'#e8f9ff',2)}
 }
 c.restore()
}
function wind(woods,t,cam,width,height,low=false){
 const z=cam.zoom;
 if(z<.085)return;
 for(let [x,y,w,h] of woods){
  if(cam.x+(x+w)*z<0||cam.x+(x-w)*z>width||cam.y+(y+h)*z<0||cam.y+(y-h-95)*z>height)continue;
  for(let i=0;i<Math.min(16,Math.ceil(w*h/2300));i++){
   const a=i*2.4+x,d=Math.sqrt((i+1)/17);
   draw({x:x+Math.cos(a)*w*d,y:y+Math.sin(a)*h*d,s:.7+.24*Math.sin(i*33),r:0,k:i%5===0&&doc.base==='虎牢关'?'红枫':i%4===2?'松树':'阔叶'},low||z<.4?Math.floor(t*6)/6:t)
  }
 }
}
return {draw,priority,weather,trail,wind}
}
function mapLayer(t,w,h,scale,preview=false){
 const d=t.custom,canvas=paintValley(t,w,h,scale),c=canvas.getContext('2d');
 const brush=mapBrush(c,d),moving=[],trees=['松树','阔叶','红枫'];
 c.save();c.setTransform(scale,0,0,scale,0,0);c.lineCap=c.lineJoin='round';
 for(const o of d.items.slice().sort((a,b)=>brush.priority(a)-brush.priority(b)||a.y-b.y)){
  if(o.k==='出生点'||!preview&&WarMaps.ores[o.k]||t.tiger&&o.k==='虎牢关'&&!preview)continue;
  if(!preview&&(trees.includes(o.k)||['鹿','野兔','鸟群','渔船','鱼群','花丛','野草','芦苇'].includes(o.k)))moving.push(o);
  else brush.draw(o,0)
 }
 c.restore();
 if(!preview){
  let live;
  t.animate=(ctx,cam,width,height,time,low)=>{
   live??=mapBrush(ctx,d);
   const z=cam.zoom;
   for(const o of moving){
    const x=cam.x+o.x*z,y=cam.y+o.y*z,m=140*z*o.s;
    if(x<-m||x>width+m||y<-m||y>height+m)continue;
    live.draw(o,low||z<.46?Math.floor(time*5)/5:time)
   }
   live.wind(t.woods,time,cam,width,height,low);live.weather(time,w,h)
  }
 }
 return canvas
}
