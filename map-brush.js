// Local scenery only. No orders, RNG or state from wildlife enter the battle simulation.
function mapFauna(doc,terrain,habitat){
 const items=doc.items||[],leaders=[],herds=new WeakMap(),trees=[],plans=new WeakMap();
 const [W,H]=(typeof WarMaps!=="undefined"&&WarMaps.sizes[doc.base])||({'空白草原':[3328,1536],'洛邑示例':[2400,1500],'双桥河谷':[3328,1536],'七雄争霸':[5400,5400],'九州逐鹿':[5400,5400],'虎牢关':[6400,4800]}[doc.base]||[Infinity,Infinity]);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const o of items){
  if(o.k==='鹿'){
   let group=leaders.find(g=>g.count<6&&dist(g.lead,o)<135);
   if(!group){group={lead:o,count:0};leaders.push(group)}
   herds.set(o,{lead:group.lead,index:group.count++})
  }
  if(['阔叶','红枫','松树','林地'].includes(o.k))trees.push(o)
 }
 for(const [x,y] of terrain?.woods||[])trees.push({x,y,s:1,k:'林地'});
 const zones=new Map();
 let next=0;
 function observe(t,units,visible){
  if(t<next&&t>=next-.25)return;
  next=t+.2;zones.clear();
  for(const u of units){
   if(u.hp<=0||u.k==='worker'||!visible(u))continue;
   const key=Math.floor(u.x/80)+256*Math.floor(u.y/80);
   if(!zones.has(key))zones.set(key,{x:u.x,y:u.y})
  }
 }
 function danger(x,y){
  let best,d=155;
  const key=Math.floor(x/80)+256*Math.floor(y/80);
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
   const u=zones.get(key+i+j*256);
   if(!u)continue;
   const r=Math.hypot(x-u.x,y-u.y);
   if(r<d){d=r;best=u}
  }
  return best
 }
 function dry(x,y){
  return x>=0&&y>=0&&x<W&&y<H&&!habitat.wet(x,y)&&terrain?.type?.(x,y)!=='rock'
 }
 function ray(o,a,limit,pad){
  const u=Math.cos(a),v=Math.sin(a);
  let length=0,water=false;
  for(let d=0;d<=limit+pad;d+=9){
   const x=o.x+d*u,y=o.y+d*v;
   if(!dry(x,y)){water=habitat.wet(x,y);break}
   length=d
  }
  const l=Math.max(0,Math.min(limit,length-pad));
  return {x:l*u,y:l*v,l,water}
 }
 function plan(o){
  const {lead,index}=herds.get(o)||{lead:o,index:0};
  const seed=lead.x*.137+lead.y*.113+lead.r*Math.PI/180,delay=index*.47;
  const p={x:o.x,y:o.y,seed,delay,last:null,until:-1,look:1};
  if(o.k==='鸟群'){
   let range=310;
   for(const tree of trees){
    const d=dist(o,tree);
    if(d<range){range=d;p.roost={x:tree.x,y:Math.max(10,tree.y-(tree.k==='松树'?76:50)*tree.s)}}
   }
  }else{
   const pad=(o.k==='鹿'?25:12)*o.s;
   let shore,walk;
   if(lead!==o){
    const front=plans.get(lead)||plan(lead);
    const r=ray(o,front.angle,230,pad);
    if(r.water&&r.l>8)shore=r;else if(!front.drink&&r.l>38)walk=r
   }
   for(let i=0;i<12;i++){
    const a=seed+i*Math.PI/6,r=ray(o,a,230,pad);
    if(!walk||walk.l<38&&r.l>walk.l)walk=r;
    if(r.water&&r.l>8&&(!shore||lead===o&&r.l<shore.l))shore=r
   }
   const target=shore||walk;
   p.angle=Math.atan2(target.y,target.x);
   const l=shore?target.l:Math.min(56,target.l);
   p.dx=Math.cos(p.angle)*l;p.dy=Math.sin(p.angle)*l;p.drink=!!shore
  }
  plans.set(o,p);return p
 }
 function pose(o,t){
  const p=plans.get(o)||plan(o),bird=o.k==='鸟群';
  const dt=p.last===null||t<p.last||t-p.last>1?null:t-p.last;
  const cycle=((t+p.seed-p.delay)%26+26)%26;
  const f=Math.min(1,cycle/8,(26-cycle)/8),blend=f*f*(3-2*f);
  let x=o.x+p.dx*blend,y=o.y+p.dy*blend,rest=0;
  if(bird){
   rest=p.roost?blend:0;
   x=(o.x+Math.sin(t*.47)*52)*(1-rest)+(p.roost?.x||0)*rest;
   y=(o.y+Math.cos(t*.69)*18)*(1-rest)+(p.roost?.y||0)*rest
  }
  const threat=zones.size?danger(p.x,p.y):null;
  if(threat&&p.escape)p.until=Math.max(p.until,t+1);
  if(threat&&t>=p.until&&!p.escape){
   p.returnTo={x:p.x,y:p.y};p.wasRest=rest;
   const a=Math.atan2(p.y-threat.y,p.x-threat.x);
   let r={x:Math.cos(a)*124,y:-95};
   if(bird){const margin=108*o.s;
    r.x=Math.max(margin-p.x,Math.min(W-margin-p.x,r.x));
    r.y=Math.min(H-50*o.s-p.y,Math.max(55*o.s-p.y,r.y))}else{
    r=ray(p,a,108,20*o.s);
    for(const delta of [1,-1,1.52,-1.52]){
     if(r.l>60)break;
     const alt=ray(p,a+delta,96,20*o.s);
     if(alt.l>r.l)r=alt
    }
   }
   p.escape={x:p.x+r.x,y:p.y+r.y};p.until=t+5;p.start=t
  }
  const alarm=t<p.until;
  if(alarm){x=p.escape.x;y=p.escape.y;rest=p.wasRest*Math.max(0,1-(t-p.start)*2)}
  else if(p.escape){
   if(bird||dist(p,p.returnTo)<2)p.escape=null;
   else{x=p.returnTo.x;y=p.returnTo.y}
  }
  const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
  const speed=alarm?(bird?145:88):bird?68:45;
  const step=dt===null?d:Math.min(d,speed*dt);
  if(Math.abs(dx)>1)p.look=Math.sign(dx);
  if(d>0){
   const q=step/d,u=p.x+dx*q,v=p.y+dy*q;
   if(bird||dry(u,v)){p.x=u;p.y=v}
  }
  p.last=t;
  const drinking=!bird&&!p.escape&&p.drink&&f===1&&d<3;
  if(drinking)p.look=Math.sign(p.dx)||1;
  return {x:p.x,y:p.y,look:p.look,drinking,alarm,rest:alarm?rest:rest*Math.max(0,1-d/60),moving:d>1}
 }
 return {pose,observe,position:o=>plans.get(o)||o}
}

// Test a short walking corridor once per placement, never query pixels during animation.
function mapHabitat(doc,terrain){
 const ranges=new WeakMap(),water=[];
 for(const b of doc.items||[]){
  if(b.k!=='湖泊'&&b.k!=='河流')continue;
  const p=b.points,a=-b.r*Math.PI/180,path=new Path2D();
  if(b.k==='湖泊')path.ellipse(0,0,118,73,0,0,Math.PI*2);
  else{
   path.moveTo(...p[0]);
   for(let i=1;i<p.length-1;i++)path.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);
   path.lineTo(...p[p.length-1])
  }
  water.push({b,path,u:Math.cos(a)/b.s,v:Math.sin(a)/b.s})
 }
 const g=document.createElement('canvas').getContext('2d');
 g.lineWidth=90;g.lineCap=g.lineJoin='round';
 function wet(x,y){
  if(terrain?.type?.(x,y)==='water')return true;
  return water.some(({b,path,u,v})=>{
   const dx=x-b.x,dy=y-b.y,X=u*dx-v*dy,Y=v*dx+u*dy;
   return b.k==='湖泊'?g.isPointInPath(path,X,Y):g.isPointInStroke(path,X,Y)
  })
 }
 function travel(o){
  if(ranges.has(o))return ranges.get(o);
  const a=o.r*Math.PI/180,u=Math.cos(a)*o.s,v=Math.sin(a)*o.s;
  const limit=d=>{
   for(let m=0;m<=54;m+=3)for(let y of [-5,0,5]){
    if(wet(o.x+d*m*u-y*v,o.y+d*m*v+y*u))return Math.max(0,m-(o.k==='鹿'?27:15))
   }
   return 30
  };
  const r=[limit(-1),limit(1)];ranges.set(o,r);return r
 }
 return {wet,travel}
}

function mapBrush(c,doc,terrain,dawnFX){
 let habitat,animals;
 function fauna(){return animals??=mapFauna(doc,terrain,biome())}
 function resetHabitat(){habitat=null;animals=null}
 function biome(){return habitat??=mapHabitat(doc,terrain)}
const pi=Math.PI,paths=['河流','道路'],scatter=['松树','阔叶','红枫','花丛','野草','芦苇'],mines=['金矿','银矿','铜矿','麦田'];
function oval(x,y,w,h,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fill()}
function line(points,col,width){c.beginPath();for(let p of points)c.lineTo(...p);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
const morning=()=>dawnFX&&doc.lighting==='dawn';
const finish=(src,k)=>morning()?dawnFX.relief(src,k):src;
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
 const key=k+id+(doc.season||'原景');
 if(!stamps.has(key)){
  const layer=document.createElement('canvas');layer.width=112;layer.height=128;
  const g=layer.getContext('2d');g.translate(56,118);g.lineCap='round';
  const old=c;c=g;try{tree(k,random(id+219));fringe(k,id);seasonCanopy(k,id)}finally{c=old}stamps.set(key,layer)
 }
 c.drawImage(stamps.get(key),-56,-118)
}
function tree(k,R){
 const pine=k==='松树',lean=R()*12-6;
 const colors=pine?['#203f36','#30553e','#487448','#789757']:doc.season==='冬景'?['#374d47','#586656','#738074','#a6b0a1']:doc.season==='夏景'?['#193f37','#26593f','#46773d','#85a246']:doc.season==='春景'?['#445b38','#608741','#8eae55','#c4d66a']:k==='红枫'?['#723920','#a54625','#ca652f','#ed9b43']:doc.season==='秋景'?['#784126','#a76421','#d49330','#f4ce65']:['#24483c','#365f44','#577e45','#95a951'];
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
    if(river){
     const u=x+left*dx/L,v=y+left*dy/L;shore(R,u,v,angle);
     if(Math.sin(u*.02+v*.033)>.88)oval(u+dy/L*9,v-dx/L*9,7,.65,'#bde6d577',angle);
     continue
    }
    if(morning()){
     const U=x+left*dx/L,V=y+left*dy/L;
     const v=Math.sin(U*1.781+V*.659),q=Math.cos(V*.089-U*.104);
     if(v+q>1.18){
      const u=U-9*v*dy/L,z=V+9*v*dx/L;
      oval(u,z,5+v*6,1+q,'#68513f99',angle);oval(u-1,z-.5,4+v*6,.63+q,'#a4b8c4ce',angle);
      oval(u-2,z-.8,2+q,.49,'#fff1ce',angle)
     }
     for(let j=0;j<4;j++)line([[m+j,h],[m+j-1,h-2-Math.sin(j+m)*2]],j%2?'#b9b363':'#647039',.7)
    }
    if(Math.sin(m*.073+h*.024)>.6)for(let i of [-1,1]){
     const q=d-10*i;
     oval(m+q*dy/L,h-q*dx/L,6,.9,'#90683d52',angle)
    }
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
 if(k==='虎牢关'){
  gateStone(g,{wall:true},'wall');gateStone(g,{gate:true},'gate')
 }
 const old=c;c=g;try{estate(k)}finally{c=old}
 stamps.set(k,layer)
 }
 c.drawImage(finish(stamps.get(k),k),-550,-450)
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
   if(k==='麦田'||k==='丰田'){
    farm(R,k==='丰田');
    for(let i=0;i<32;i++){
     const x=R()*112-56,y=38+R()*5;
     oval(x,y,2,.6,'#b48739',R()*3);
     if(i%7===0)tuft(x,y,R,5)
    }
   }else{
    const kind=mines.indexOf(k);shaft(R,kind);
    for(let i=0;i<14;i++){
     const x=(i%2?1:-1)*(24+R()*32),y=9+R()*9;
     if(i%4===0)tuft(x,y,R,6);
     else oval(x,y,1+R()*1.6,1,['#efb93c','#cce3ea','#cf7241'][kind],R()*3)
    }
   }
  }finally{c=old}
  stamps.set(key,layer)
 }
 c.drawImage(finish(stamps.get(key),k),-80,-56,160,112)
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
 if(dawnFX&&doc.lighting==='dawn')dawnFX.river(c,points,trail);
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


// Four reproducible landscapes per brush. Bake detail once, independent of camera zoom.
function landStamp(k,x,y,paint){
 const id=(Math.floor(x*.37)+Math.floor(y*.71))&3,key=k+id+(dawnFX&&doc.lighting==='dawn'?'sun':'')+(doc.season==='冬景'?'snow':'');
 const [w,h,top]=k==='湖泊'?[276,204,102]:k==='渔船'?[84,72,54]:[224,144,114];
 if(!stamps.has(key)){
  const layer=document.createElement('canvas'),old=c;
  layer.width=w*2;layer.height=h*2;
  try{
   c=layer.getContext('2d');c.scale(2,2);c.translate(w/2,top);
   c.lineJoin=c.lineCap='round';paint(random(759+id*413))
  }finally{c=old}
  stamps.set(key,layer)
 }
 c.drawImage(finish(stamps.get(key),k),-w/2,-top,w,h)
}
function pebble(x,y,w,h){
 oval(x+w*.24,y,w*1.2,h*.55,'#272c254a');
 oval(x,y-h*.45,w,h*.76,'#676550');
 oval(x-w*.21,y-h*.8,w*.76,h*.46,'#aaa383');
 line([[x-w*.78,y-h],[x-w*.22,y-h*1.18]],'#ded0a2',.7)
}
function lake(R){
 const phase=R()*6;
 // Keep the waterline within a few world units of the playable ellipse.
 function bank(a,d=0){
  const e=d+3*Math.sin(6*a+phase)+1.6*Math.sin(11*a)+1.1*Math.sin(19*a-phase)+.55*Math.cos(39*a);
  return [(118+e)*Math.cos(a),(73+e)*Math.sin(a)]
 }
 function ring(d){return Array.from({length:240},(_,i)=>bank(i*pi/120,d))}
 for(let i=0;i<240;i++){
  const a=i*pi/120,[x,y]=bank(a,3+R()*3);
  oval(x,y,4+R()*6,2+R()*4,i%4?'#77763846':'#46512d44',a+pi/2)
 }
 shape(ring(5),'#b9a472');shape(ring(2),'#d6bd85');shape(ring(.8),'#756b4e');
 c.save();shape(ring(0),'#75a59a');c.clip();
 const g=c.createRadialGradient(-12,-10,9,0,0,116);
 g.addColorStop(0,'#376f7b');g.addColorStop(.66,'#42848a');g.addColorStop(1,'#93b49a');
 c.scale(1,.62);c.fillStyle=g;c.fillRect(-140,-150,280,300);c.scale(1,1/.62);
 for(let i=0;i<440;i++){
  const x=R()*240-120,y=R()*152-76;
  oval(x,y,2+R()*15,.2+R()*.88,i%3?'#acd6bd15':'#1a52641c')
 }
 for(let j=0;j<130;j++){
  const a=R()*6.28,d=R()*11;
  line(Array.from({length:9},(_,i)=>bank(a+i*.012,-d)),j%3?'#bee0b025':'#244b4325',1+R()*3)
 }
 if(dawnFX&&doc.lighting==='dawn')dawnFX.lake(c);
 for(let j=0;j<46;j++){
  const x=R()*206-103,y=R()*121-60;
  for(let i=0;i<4;i++)oval(x+R()*10,y+R()*5,R()*4+.5,.22+R()*.32,'#f7f4c480')
 }
 c.restore();
 for(let j=0;j<22;j++){
  const a=j*.285+R()*.15;
  for(let i=0;i<10;i++){
   const [x,y]=bank(a+R()*.21,R()*9-2);
   if(j%3===1)pebble(x,y,1+R()*4,1+R()*3);
   else for(let v=0;v<6;v++){
    const h=R()*12+2;
    line([[x,y],[x+R()*4-2,y-h*.62],[x+R()*9-4,y-h]],['#455932','#6e813d','#a2aa51','#cabc67'][v%4],.65+R())
   }
  }
  if(doc.season!=='冬景'&&j%4===0)for(let i=0;i<8;i++){
   const [x,y]=bank(a+R()*.25,-7-R()*13);
   oval(x,y+1,3,1.5,'#274f4088');oval(x,y,3,1.45,i%2?'#788f45':'#95a653');if(i===2)oval(x,y-1,1.5,1,'#ffdfba')
  }
 }
 if(doc.season==='冬景')for(let i=0;i<210;i++){
  const a=i*.03,[x,y]=bank(a,R()*8-2);
  oval(x,y,2+R()*5,1+R()*2,i%3?'#f0f3e6ce':'#bfd1d7ca',a+pi/2)
 }

}
function crag(R){
 oval(9,0,94,17,'#35372938');oval(4,-2,84,13,'#30312659');
 function slab(x,y,w,h){
  c.save();c.translate(x,y);c.scale(w,h);
  const p=R()*.48-.3;
  const outline=[[-1,0],[-.87,-.29],[-.91,-.38],[-.68,-.6],[-.51,-.91],[p,-1],[.62,-.91],[.76,-.66],[.72,-.57],[1,-.12],[.75,.01],[-.46,.05]];
  const g=c.createLinearGradient(0,-1,0,0);
  g.addColorStop(0,'#a49f81');g.addColorStop(1,'#565a48');
  shape(outline,g);c.clip();
  shape([[p,-.8],[.54,-1],[1,-1],[1,.1],[-.18,.1],[.22,-.39]],'#484a40');
  shape([[-1,0],[-.51,-.91],[p,-.8],[-.23,-.62],[-.35,-.34]],'#b7b08c85');
  shape([[-.54,-.91],[p,-1],[.62,-.91],[p,-.8]],'#c2b796');
  for(let i=0;i<28;i++){
   const u=R()*2-1,v=-R();
   shape([[u,v],[u+R()*.5,v-.06],[u-.09,v+R()*.33]],i%2?'#efe7bc22':'#272f2c26')
  }
  for(let i=0;i<4;i++){
   const u=R()-.65,v=-R()*.87;
   line([[u,v],[u-.07,v+.11],[u+.02,v+.17],[u-.13,v+.32]],'#282d2b75',.024)
  }
  c.restore()
 }
 const summit=1+Math.floor(R()*3),rise=65+R()*22;
 for(let i=0;i<5;i++){
  const h=rise-Math.abs(i-summit)*15+R()*9;
  slab(-59+i*29+R()*10-5,-8,21+R()*16,h)
 }
 for(let i=0;i<8;i++)slab(-72+i*20,R()*7,15+R()*13,12+R()*28);
 for(let i=0;i<80;i++){
  const x=R()*170-85,y=R()*13+1;
  if(i%3)pebble(x,y,1+R()*6,1+R()*4);
  else for(let j=0;j<9;j++)oval(x+R()*13-6,y-R()*8,1+R()*3,1+R()*2,['#374626','#5e743a','#889547'][j%3])
 }
}
function flock(t,pose){
 for(let i=0;i<9;i++){
  const a=i*22-90+Math.sin(t+i*.2)*13,b=Math.abs(i-4)*10-23+Math.sin(i*42)*7;
  const r=pose.rest;
  c.save();c.translate(a*(1-r)+Math.sin(i*8)*19*r,b*(1-r)+Math.cos(i*5)*12*r);
  if(r>.94){
   oval(0,0,4,2.5,'#453829');oval(3,-2,2,2,'#302c23');oval(-1,0,2,1,'#b8a37b');
   shape([[-2,0],[-7,-2],[-6,1]],'#302c23');c.restore();continue
  }
  const z=.6+.35*Math.cos(i*11)**2;c.scale(z,z);
  const w=Math.sin((pose.alarm?10:4)*t+i*1.7)*7;
  for(let d of [-1,1])shape([[0,0],[d*5,-4-w*.58],[d*13,-w-2],[d*7,-w*.45],[0,2]],'#40392c');
  if(morning())for(const d of [-1,1])line([[0,0],[d*5,-4-w*.58],[d*12,-w-2]],'#ffc97fbd',.76);
  oval(0,0,1.4,3.4,'#362f26');oval(-.5,-1, .55,1.2,'#e3cc95');c.restore()
 }
}
function skiff(t){
 c.translate(0,Math.sin(t)*2);
 oval(2,4,33,6,'#163c4266');
 for(let j=0;j<9;j++)oval(6+Math.sin(t*2+j)*3,7+j*2,12-j,.9,'#e7cd853d');
 for(let i of [-1,1])line([[i*13,8],[i*28,6],[i*37,2]],'#bcdddbaa',1.3);
 c.rotate(Math.sin(t*1.7)*.035);
 landStamp('渔船',0,0,hull)
}
function hull(){
 shape([[-35,-9],[-20,-5],[18,-5],[35,-11],[25,2],[12,5],[-21,4]],'#503426');
 for(let i=0;i<3;i++)line([[-32+i*4,-6+i*4],[-19,-2+i*2],[16,-2+i*2],[32-i*3,-8+i*4]],i?'#92613b':'#e1b878',1.5);
 line([[-29,-7],[-6,-46],[30,-9]],'#60472f',.7);
 line([[-6,-3],[-6,-49]],'#493b2d',2);
 shape([[-6,-48],[-19,-46],[-14,-44],[-20,-42],[-6,-43]],'#a33f26');
 for(let j=0;j<5;j++){
  const y=-45+j*7,x=9+Math.sqrt(j)*6;
  const g=c.createLinearGradient(-5,y,x,y);g.addColorStop(0,'#b18b54');g.addColorStop(.44,'#ffebbb');g.addColorStop(1,'#ceb17b');
  c.beginPath();c.moveTo(-5,y);c.lineTo(x,y-2);c.quadraticCurveTo(x+4,y+3,x+1,y+5);c.lineTo(-5,y+7);c.fillStyle=g;c.fill();
  line([[-5,y],[x,y-2]],'#836039',.9)
 }
 oval(-18,-8,8,6,'#835731');oval(-21,-8,5,5,'#483729');
 for(let i=0;i<3;i++)line([[-21+i*3,-13],[-18+i*3,-11],[-17+i*3,-6]],'#c59353',1);
 line([[-11,-7],[-29,9]],'#986743',2);oval(-29,9,4,1.5,'#694931',-.7)
}
function draw(o,t){
 const {k,x,y,s,r}=o;
 if(k==='鹿'||k==='野兔'||k==='鸟群'){
  const state=fauna().pose(o,t);
  if(morning()&&k!=='鸟群'){
   dawnFX.fauna(c,k,state,s,g=>{
    const old=c;c=g;
    try{wildlife(t+x*.021,k==='野兔',state)}finally{c=old}
   });return
  }
  c.save();c.translate(state.x,state.y);c.scale(s,s);
  if(k==='鸟群')flock(t,state);else wildlife(t+x*.021,k==='野兔',state);
  c.restore();return
 }
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(r*pi/180);

 if(k==='洛邑'||k==='虎牢关')landmark(k);
 else if(k==='村落'){village(c,1,t,false,o.smoke,doc.period);
 if(doc.season==='冬景')for(const [x,y,z] of [[5,-23,.84],[-53,18,1],[51,14,.78]]){
  c.save();c.translate(x,y);c.scale(z,z);
  shape([[-33,-26],[-21,-46],[18,-46],[34,-29],[23,-31],[14,-27],[4,-30],[-5,-25],[-19,-29]],'#e8eee5e8');
  line([[-23,-47],[19,-47]],'#fff9e7',3);c.restore()
 }
 vignette(k,208,110,60,()=>estate(k))}

 else if(paths.includes(k)){
 if(k==='河流')water(o.points);
 else{
  for(let [col,w] of [['#99855488',61],['#ccaf78',53],['#d8c08a',39]])trail(o.points,col,w);
  if(morning())dawnFX.road(c,o.points,trail);
 margins(o.points,false)
 }
 }else if(k==='湖泊'){
  landStamp(k,x,y,lake);
  for(let i=0;i<12;i++)oval(Math.sin(i*73)*71+Math.sin(t+i)*3,Math.cos(i*31.7)*38,3+Math.sin(t*2+i)*2,.44,'#fff9cf75')
 }
 else if(k==='石桥'){const bridge=()=>{const R=random(86);
 c.fillStyle='#22312666';c.fillRect(-39,-77,96,162);
 c.fillStyle='#625f50';c.fillRect(-44,-82,88,164);
 for(let j=-8;j<8;j++){
  for(let i=0;i<3;i++){
   const a=-39+i*26,b=j*10;
   c.fillStyle=['#b4a98c','#c0b698','#aca389'][Math.floor(R()*3)];
   c.fillRect(a,b,25.5,9.4);line([[a,b],[a+25,b]],'#ebdfbf',.9)
  }
 }
 for(let i=0;i<130;i++){
  const a=R()*74-37,b=R()*156-78;
  oval(a,b,R()*2+.5,.75,i%2?'#5d513738':'#fff6ce66');
  if(i%15===0)line([[a,b],[a-3,b+2],[a-1,b+4],[a-4,b+6]],'#584c3b99',.7)
 }
 for(let d of [-43,36]){
  for(let j=0;j<35;j++)oval(d+R()*9-4,R()*150-75,4,2,'#5e713854');
  c.fillStyle='#897f68';c.fillRect(d,-82,8,164);
  c.fillStyle='#e0d7b9';c.fillRect(d,-82,5,164);
  for(let j=-2;j<=2;j++){
   c.fillStyle='#534f43';c.fillRect(d-2,j*39-4,12,13);
   c.fillStyle='#c7b997';c.fillRect(d-2,j*39-7,11,11);
   oval(d+3,j*39-3,4,4,'#eee2c5')
  }
 }};if(morning())vignette('bridge',144,202,97,bridge);else bridge()}
 else if(['松树','阔叶','红枫'].includes(k)){
  for(let i=0;i<5;i++)oval(11+i,-1+i,28-i*3,11-i,'#22352815',.23);
 oval(1,1,10,3,'#2b381e65');
 if(k!=='松树'&&(doc.season==='秋景'||k==='红枫'&&(!doc.season||doc.season==='原景')))litter(k==='红枫',Math.abs(Math.round(x+y))%8,t);
 const breeze=t===null?0:(.033+.045*sky(t).rain)*(Math.sin(t*1.7-x*.006-y*.0017)+.32*Math.sin(t*3.2+y*.09));
 c.transform(1,0,breeze,1,0,0);canopy(k,Math.abs(Math.round(x*7+y*13))%12);
 }else if(scatter.includes(k))meadow(k,Math.abs(Math.round(x+y))%8,t)
 else if(mines.includes(k)||k==='丰田')resource(k,o.variant??(Math.abs(Math.round(x+y))%4));
 else if(k==='山岩')landStamp(k,x,y,crag)

 else if(k==='鱼群')shoal(t)
 else if(k==='渔船')skiff(t)
 else if(k==='烽台')vignette(k,104,128,108,beacon)
 else if(k==='出生点'){
  if(morning()){
   oval(1,3,31,31,'#34291699');oval(0,0,29,29,'#ffe2a1');
   for(let j=0;j<8;j++){
    c.rotate(pi/4);shape([[-3,-26],[0,-34],[3,-26]],j%2?'#996739':'#fff0b2')
   }
  }
  oval(2,3,26,25,'#16282266');oval(0,0,25,25,'#473822');oval(0,0,23,23,'#f4d58d');oval(0,0,20,20,'#1e423d');
  c.fillStyle='#ffe6ac';c.font='bold 23px serif';c.textAlign='center';c.fillText(String(doc.items.filter(a=>a.k===k).indexOf(o)+1),0,8)
 }
 c.restore()
 if(k==='湖泊'&&t)ripples(o,t)
}
const order=['河流','湖泊','道路','鱼群','渔船','石桥'];
const priority=o=>o.k==='出生点'?10:o.k==='鸟群'?9:order.indexOf(o.k)+1||7;
// Decorative layers only. Region relief and walkable surfaces remain owned by paintValley.
function vignette(key,w,h,top,paint){
 const name='detail:'+key;
 if(!stamps.has(name)){
  const layer=document.createElement('canvas'),old=c;
  layer.width=w*2;layer.height=h*2;
  try{
   c=layer.getContext('2d');c.scale(2,2);c.translate(w/2,top);
   c.lineJoin=c.lineCap='round';paint()
  }finally{c=old}
  stamps.set(name,layer)
 }
 c.drawImage(finish(stamps.get(name),key),-w/2,-top,w,h)
}
function fringe(k,id){
 const R=random(731+id*837),pine=k==='松树',red=k==='红枫';
 for(let i=0;i<7;i++){
  const a=R()*6.28;
  line([[0,-10],[Math.cos(a)*4,-2],[Math.cos(a)*10,Math.sin(a)*2]],i%2?'#795531':'#513c2a',1.6)
 }
 for(let i=0;i<14;i++){
  const x=R()*34-17,y=R()*5;
  tuft(x,y,R,2+R()*5);
  if(i%2)oval(x,y,2,.8,red?'#cc7638':'#c8b46b',R()*3)
 }
 for(let i=0;i<75;i++){
  const v=R(),a=R()*6.28,d=Math.sqrt(R());
  const x=pine?(R()-.5)*43*(1-v):Math.cos(a)*31*d;
  const y=pine?-22-v*77:-51+Math.sin(a)*23*d;
  const lit=x<3&&i%3;
  const col=!pine&&(doc.season==='秋景'||red&&(!doc.season||doc.season==='原景'))?(lit?'#ffc162a8':'#79341b75'):(lit?'#bed37788':'#143e3377');
  for(let j=0;j<3;j++)oval(x+j*1.7,y+R()*3,1.6,.74,col,pine?(x<0?-.8:.8):a+j)
 }
}
function meadow(k,id,t){
 const reed=k==='芦苇',frost=doc.season==='冬景',flowers=!frost&&k==='花丛';
 oval(0,1,23,5,'#3e482934');
 c.transform(1,0,.115*Math.sin(t*2+id),1,0,0);
 vignette(k+id+frost,76,60,50,()=>{
  const R=random(744+id*983);
  for(let i=0;i<44;i++){
   const x=(R()-.5)*43,y=R()*10-5,h=(reed?34:14)*(.22+.76*R()),d=(R()-.5)*15;
   const tip=x+d,b=y-h;
   shape([[x-1,y],[x+d*.25-1,y-h*.68],[tip,b],[x+d*.31+.7,y-h*.62],[x+1,y]],(frost?['#85734e','#998862','#b1a881','#e0dfc9']:['#40572e','#617934','#899c48','#b4b95b'])[i%4]);
   if(reed&&i%6===1){
    line([[tip,b],[tip+d*.3,b-6]],'#8f5830',2.4);
    line([[tip-.5,b-2],[tip+d*.3-.6,b-6]],'#e5bd74',.8)
   }
   if(flowers&&i%4===1){
    for(let j=0;j<5;j++){
     const a=j*1.257;
     oval(tip+Math.cos(a)*1.6,b+Math.sin(a)*1.2,1.4,.95,i%3?'#fff2cb':'#e58054',a)
    }
    oval(tip,b,1,.9,'#e7a131')
   }
  }
 })
}
function wildlife(t,rabbit,state){
 const step=state.moving?Math.sin(t*(state.alarm?14:6)):0;
 c.scale(state.look,1);
 if(state.drinking){
  c.beginPath();c.ellipse(rabbit?13:26,2,5+Math.sin(t*3)*2,1.5,0,0,pi*2);
  c.strokeStyle='#faf0c59c';c.lineWidth=.8;c.stroke()
 }
 oval(1,1,rabbit?11:17,3.5,'#42371948');
 if(state.alarm&&!rabbit&&state.moving)c.translate(0,-4*Math.max(0,step));
 if(rabbit){
  if(state.moving)c.translate(0,-Math.max(0,Math.sin(t*(state.alarm?10:5)))*6);else if(state.drinking)c.rotate(.46);
  oval(-2,-6,8,6,'#ad8967');oval(-3,-7,7,5,'#caaa80');oval(-9,-6,3,3,'#f9f0db');
  oval(-4,-5,4,4,'#b99a76');oval(-1,-1,4,1.4,'#ebe0c3');oval(5,-3,2,3,'#f7e5c4',-.4);
  for(let j of [3,7]){
   const a=-.25+Math.sin(t*3+j)*.2;
   oval(j-1,-16,2,6,'#ebdbbb',a);oval(j-1,-16,.85,4,'#cb9474',a)
  }
  oval(6,-10,5,5,'#dfc49e');oval(8,-8,3,2,'#fff0cd');oval(8,-11,1.25,1.3,'#29201a');oval(11,-9,.8,.6,'#824d3c')
 }else{
  for(let j of [-10,-6,6,10]){
   const u=j+Math.sign(j)*step*(Math.abs(j)>7?1:-1)*(state.alarm?7:2);
   line([[j,-15],[u-1,-7],[u,0]],Math.abs(j)>7?'#875231':'#553922',2.2);
   oval(u+.6,0,1.8,1,'#35291e')
  }
  oval(-14,-20,5,2,'#fff1c9',.64);oval(0,-16,15,8,'#98522e');oval(0,-17,14,6,'#bf743c');
  oval(-1,-11,9,2,'#e5b373');oval(-11,-16,3,5,'#f6daaa');
  for(let i=0;i<9;i++)oval(-8+i*1.7,-20+i%3*2,1,.8,'#ffe8bc');
  const b=state.drinking?-3+Math.sin(t*3):state.alarm?-31:-21-9*Math.sin(t*1.2);
  shape([[5,-19],[16,b-2],[20,b+3],[11,-12],[7,-11]],'#aa6234');
  line([[11,-13],[19,b+2]],'#edd19c',1.6);
  c.translate(19,b);
  for(let d of [-1,1]){
   line([[0,-3],[d*3-2,-10],[d*5-3,-15]],'#5b3c26',1.5);
   line([[d*3-2,-10],[d*3-6,-13]],'#5b3c26',1.2)
  }
  oval(-4,-5,4,1.7,'#9c5c33',.6);oval(0,0,6,5,'#b7753c');oval(5,2,4,2.7,'#ecc28d');
  oval(8,1,1.7,1.3,'#35291d');oval(2,-1,1.25,1.35,'#251a13');oval(2.4,-1.5,.42,.42,'white')
 }
}
function shoal(t){
 for(let i=0;i<8;i++){
  const a=t*.72+i*2.4,b=i*8+t*.9;
  c.save();c.translate(Math.sin(a)*32,Math.cos(b)*15);
  c.rotate(Math.atan2(-13.5*Math.sin(b),23*Math.cos(a)));
  const v=2*Math.sin(t*6+i);
  if(morning()){
   oval(1,4,7,2,'#16314964');
   c.beginPath();c.ellipse(-3,0,9,4,0,-1.4,1.4);c.lineWidth=.63;c.strokeStyle='#fff5ccbb';c.stroke()
  }
  oval(-1,2,6,2,'#143f4866');shape([[-3,0],[-8,v-2],[-7,v],[-8,v+2]],'#dfa357');
  oval(0,0,5,1.9,i%3?'#edc282':'#d68440');oval(0,-.7,3,.54,'#fff1c4');oval(3,0,.6,.6,'#603b2a');c.restore()
 }
}
function beacon(){
 oval(9,1,38,8,'#443b274d');
 const R=random(33);
 for(let j=0;j<10;j++){
  const w=27-j*.72,y=-j*5;
  line([[-w,y],[w,y]],'#575142',5.3);
  for(let x=-w;x<w;x+=10){
   c.fillStyle=x>9?'#756951':R()<.5?'#b0a482':'#a39575';c.fillRect(x,y-2.8,Math.min(w-x,9.5),4.5)
  }
 }
 for(let j=-2;j<=2;j++){
  line([[j*9,-53],[j*9,-47]],'#756448',7);
  line([[j*9-3,-55],[j*9+3,-55]],'#e4cca1',2)
 }
 for(let x of [-13,0,13])line([[x,-56],[x,-69]],'#713e23',3);
 shape([[-24,-64],[-11,-74],[11,-74],[24,-64],[0,-61]],'#344442');
 for(let i=-4;i<=4;i++)line([[i*2,-74],[i*4.5,-64]],'#65716a',1.3);
 line([[-23,-65],[-12,-63],[12,-63],[23,-65]],'#c39b5f',1.6);
 line([[0,-74],[0,-100]],'#51371e',2);
 shape([[1,-98],[14,-96],[31,-99],[25,-92],[31,-86],[14,-83],[1,-85]],'#a74229');
 line([[2,-96],[14,-94],[28,-97]],'#edb35a',1);
 for(let x of [-11,0,11])line([[x,-34],[x,-28]],'#39332a',3);
 for(let i=0;i<12;i++)tuft(R()*54-27,3,R,7)
}
function estate(k){
 const R=random(k==='村落'?546:118);
 if(k==='村落'){
  for(let i=0;i<46;i++){
   const a=R()*3.14;tuft(Math.cos(a)*94,Math.sin(a)*40,R,5)
  }
  for(let [x,y] of [[-62,29],[58,23],[-24,32]]){
   pebble(x,y,4,3);pebble(x+6,y,3,2)
  }
  return
 }
 for(let d of [-1,1])for(let j=0;j<2;j++){
  const x=d*(k==='洛邑'?257:268),y=(j?1:-1)*177;
  for(let i=0;i<36;i++){
   const u=x+R()*48-24,v=y+R()*119-59;
   if(i%4===0)pebble(u,v,6,4);else tuft(u,v,R,8)
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(x+d*R()*18,y+i*33-50);c.scale(.75,.75);
   tree(k==='虎牢关'?'红枫':'松树',R);c.restore()
  }
 }
}

function litter(red,id,t){
 const colors=red?['#9b4222','#c25d2a','#de8735','#f4ab48']:['#986125','#c88629','#dba742','#fad674'];
 vignette('leaf'+red+id,108,42,22,()=>{
  const R=random(937+id*164);
  for(let i=0;i<80;i++){
   const a=R()*6.283,d=R()**1.5,x=Math.cos(a)*d*38+d*11,y=Math.sin(a)*d*14;
   oval(x+.5,y+.7,2,.8,'#58401955',a);
   oval(x,y,1+R()*1.7,.65+R()*.6,colors[i%4],a)
  }
 });
 if(t==null)return;
 for(let j=0;j<3;j++){
  const wind=doc.weather==='雷雨'?1.65:1;
  if(doc.season==='秋景'){
   const f=(t*.32+id*.153+j*.29)%1;
   oval(-8+f*67+6*Math.sin(f*13),-Math.sin(f*pi)*(6+j*4)+Math.cos(f*15)*3,2.5,.7+Math.abs(Math.sin(f*16)),colors[(id+j)%4],f*13)
  }
  const q=(t*wind*(.127+j*.019)+id*.163+j*.33)%1,a=q*14+id+j;
  oval(Math.sin(a)*6+q*16*wind+Math.sin(j*4+id)*16,(q-1)*(40+j*9),2.4,.44+Math.abs(Math.sin(a)),colors[(id+j)%4],Math.sin(a)*1.3)
 }
}
// Rainfall is clock-driven so a late join sees the same stage of a shower.
let lastWet=0,lastTime=null;
function sky(t){
 const phase=t%60,p=(doc.power||0)/100;
 const shower=doc.weather==='阵雨',steady=doc.weather==='小雨'||doc.weather==='雷雨';
 const rain=shower?p*Math.max(0,Math.min(1,phase/5,(26-phase)/6)):steady?p:0;
 const wet=shower?p*Math.max(0,Math.min(1,phase/14,(54-phase)/28)):steady?p:0;
 return {rain,wet}
}
function seasonCanopy(k,id){
 const winter=doc.season==='冬景',spring=doc.season==='春景',pine=k==='松树';
 const R=random(139+id*117);
 if(!winter&&!spring)return;
 c.save();c.globalCompositeOperation='source-atop';
 if(winter){
  c.fillStyle=pine?'#738c994a':'#647982a6';c.fillRect(-53,-115,106,104);
  for(let j=0;j<39;j++){
   const v=R(),a=R()*6.28;
   const x=pine?(R()-.5)*51*(1-v):Math.cos(a)*33*Math.sqrt(v);
   const y=pine?-21-Math.floor(v*9)*9+Math.abs(x)*.4:-55+Math.sin(a)*21*Math.sqrt(v);
   const w=3+R()*7;
   const slope=pine?Math.sign(x)*.36:R()*.32-.16;
   c.save();c.translate(x,y);c.rotate(slope);
   for(let i=0;i<5;i++){
    const u=(i-2)*w*.42,v=R()*2;
    oval(u,v,w*.46,2.4,'#a7bac1');oval(u,v-1.7,w*.47,1.6+R(),'#f5f5e9')
   }
   c.restore()
  }
 }else if(!pine){
  for(let j=0;j<(k==="红枫"?17:6+id%7);j++){
   const a=R()*6.28,d=Math.sqrt(R()),x=Math.cos(a)*32*d,y=-50+Math.sin(a)*20*d;
   for(let i=0;i<4;i++)oval(x+Math.cos(i*1.57)*2,y+Math.sin(i*1.57)*2,1.8,1.6,i%2?'#f7c8b1':'#fff4df');
   oval(x,y,.9,.9,'#e0a54e')
  }
 }
 c.restore()
}
function seasonalSoil(w,h,clear){
 const R=random(68123),sites=[],winter=doc.season==='冬景',spring=doc.season==='春景',summer=doc.season==='夏景';
 const count=Math.min(4200,Math.ceil(w*h/2900));
 for(let i=0;i<count;i++){
  const x=R()*w,y=R()*h,a=R()*6.28;
  if(!clear(x,y))continue;
  if(i%2===0&&[-32,0,32].every(dx=>[-11,0,11].every(dy=>clear(x+dx,y+dy))))sites.push({x,y,a});
  const r=random(i*317+402);
  if(winter){
   c.save();c.translate(x,y);c.scale(1,.54);
   const drift=c.createRadialGradient(0,0,1,0,0,62);
   drift.addColorStop(0,'#fffef1e0');drift.addColorStop(.56,'#edf3e8a0');drift.addColorStop(1,'#c9dbdd00');
   c.fillStyle=drift;c.fillRect(-62,-62,124,124);
   for(let j=0;j<42;j++){
    const b=r()*6.28,d=Math.sqrt(r())*46;
    oval(Math.cos(b)*d,Math.sin(b)*d,1+r()*8,.8+r()*3,j%4?'#fffef857':'#79949642',r()*.3)
   }
   c.restore()
  }else if(spring||summer){
   for(let j=0;j<8;j++){
    const u=x+r()*56-28,v=y+r()*25-12;
    if(!clear(u,v))continue;
    tuft(u,v,r,summer?11:7);
    if(spring&&j%3===1){
     line([[u,v],[u+1,v-7]],'#64803b',1);
     for(let m=0;m<5;m++)oval(u+1+Math.cos(m*1.257)*1.5,v-7+Math.sin(m*1.257)*1.2,1.3,1,i%3?'#fff5d4':'#f99c87');
     oval(u+1,v-7,.92,.86,'#eeb442')
    }
   }
  }
 }
 return sites
}
function groundLife(sites,t,cam,width,height,low=false){
 const {rain,wet}=sky(t),delta=lastTime===null?0:Math.max(0,t-lastTime);
 lastTime=t;
 lastWet=doc.weather==='阵雨'?wet:Math.max(wet,lastWet-delta/28);
 if(lastWet<.01)return;
 const z=cam.zoom;
 c.save();
 for(const {x,y,a} of sites){
  if((low||z<.4)&&a>3.14)continue;
  const X=cam.x+x*z,Y=cam.y+y*z;
  if(X<-35*z||X>width+35*z||Y<-14*z||Y>height+14*z)continue;
  c.save();c.translate(x,y);c.scale(Math.sqrt(lastWet),Math.sqrt(lastWet));c.globalAlpha=lastWet*.85;
  const w=18+Math.sin(a)*7;
  oval(0,1,w+4,9,'#63563877');oval(0,0,w,7,'#729394');
  oval(-w*.81,-2,7,3,'#859f99');oval(w*.66,9,3,1.2,'#aec5b9');
  oval(w*.62,1,10,4,'#829fa0');oval(-4,-2,w*.66,3,'#bad1bf');
  oval(Math.sin(t+a)*4,2,w*.48,.65,'#fcf8dc');
  if(!low&&rain>.08&&z>.32){
   const f=(t*1.8+a)%1;c.globalAlpha*=1-f;
   c.beginPath();c.ellipse(Math.sin(a)*7,0,8*f,3*f,0,0,Math.PI*2);c.lineWidth=.9;c.strokeStyle='#fff8dd';c.stroke()
  }
  c.restore()
 }
 c.restore()
}


function climate(t,w,h){
 const k=doc.weather,p=k==='阵雨'?sky(t).rain:doc.power/100;
 if(!p||!k||k==='晴朗')return;
 c.save();
 const fog=k==='薄雾',snow=k==='飘雪',storm=k==='雷雨';
 c.globalAlpha=p*(fog?.16:snow?.15:storm?.27:.12);
 c.fillStyle=fog||snow?'#e8ede3':'#13263e';c.fillRect(0,0,w,h);
 if(fog){
  for(let i=0;i<7;i++){
   c.save();c.translate(((t*(4+i)+i*317)%(w*2))-w*.5,(i*.378%1)*h);c.scale(w*.59,h*.24);
   const mist=c.createRadialGradient(0,0,0,0,0,1);mist.addColorStop(0,'#fff7dc');mist.addColorStop(1,'#fff7dc00');
   c.globalAlpha=p*.43;c.fillStyle=mist;c.fillRect(-1,-1,2,2);c.restore()
  }
 }else{
  if(storm&&t%9<.26){c.globalAlpha=p*.14*(1-t%9/.26);c.fillStyle='#fffbe6';c.fillRect(0,0,w,h)}
  const count=Math.min(540,Math.ceil(w*h/1100*p*(storm?1.6:1)));
  for(let j=0;j<3;j++){
   const z=.55+j*.34;
   c.globalAlpha=p*(.35+j*.19);c.beginPath();
   for(let i=j;i<count;i+=3){
    const x=((i*179.17+t*53*z)%(w+40))-20,y=((i*631.31+t*(snow?41:storm?570:390)*z)%(h+40))-20;
    if(snow){const u=x+Math.sin(i+t*z)*9;c.moveTo(u+1.9*z,y);c.arc(u,y,1.9*z,0,pi*2)}
    else{c.moveTo(x,y);c.lineTo(x+2*z,y+(storm?17:10)*z)}
   }
   if(snow){c.fillStyle='white';c.fill()}else{c.lineWidth=z;c.strokeStyle='#d9ebef';c.stroke()}
  }
 }
 c.restore()
}
function ripples(o,t){
 const rain=sky(t).rain;if(!rain)return;
 const n=rain*(doc.weather==='雷雨'?32:18);
 c.save();c.translate(o.x,o.y);c.scale(o.s,o.s);c.rotate(o.r*pi/180);
 for(let i=0;i<n;i++){
  const f=(t*1.6+i*.613)%1,a=i*2.4,d=Math.sqrt((i*.379)%1);
  c.globalAlpha=.62*(1-f);c.beginPath();c.ellipse(Math.cos(a)*104*d,Math.sin(a)*60*d,6*f,2*f,0,0,pi*2);
  c.lineWidth=.8;c.strokeStyle='#ebfff4';c.stroke()
 }
 c.restore()
}


function wind(woods,t,cam,width,height,low=false){
 const z=cam.zoom;
 if(z<.085)return;
 for(let [x,y,w,h] of woods){
  if(cam.x+(x+w)*z<0||cam.x+(x-w)*z>width||cam.y+(y+h)*z<0||cam.y+(y-h-95)*z>height)continue;
  for(let i=0;i<Math.min(16,Math.ceil(w*h/2300));i++){
   const a=i*2.4+x,d=Math.sqrt((i+1)/Math.min(17,Math.ceil(w*h/2300)+1));
   draw({x:x+Math.cos(a)*w*d,y:y+Math.sin(a)*h*d,s:.7+.24*Math.sin(i*33),r:0,k:i%5===0&&doc.base==='虎牢关'?'红枫':i%4===2?'松树':'阔叶'},low||z<.4?Math.floor(t*6)/6:t)
  }
 }
}
// Bake undergrowth below editable objects. No extra map entities or resource nodes.
function ecology(w,h){
 const mask=document.createElement('canvas'),step=6;
 mask.width=Math.ceil(w/step);mask.height=Math.ceil(h/step);
 const g=mask.getContext('2d'),old=c;
 g.scale(1/step,1/step);g.lineCap=g.lineJoin='round';
 const reserves={'出生点':[92,78],'石桥':[60,109],'山岩':[93,48],'洛邑':[260,300],'虎牢关':[170,250],'村落':[98,54],'烽台':[32,22]};
 for(const o of doc.items){
  const {k,x,y,r,s}=o;
  g.save();g.translate(x,y);g.rotate(r*pi/180);g.scale(s,s);
  if(k==='河流'||k==='道路'){
   c=g;try{trail(o.points,'black',k==='河流'?95:78)}finally{c=old}
  }else if(k==='湖泊'||k==='山丘'){
   g.beginPath();g.ellipse(0,0,o.w||121,o.h||76,0,0,pi*2);g.fill()
  }else{
   const size=reserves[k]||((mines.includes(k)||k==='丰田')&&[70,46]);
   if(size)g.fillRect(-size[0],-size[1],2*size[0],2*size[1])
  }
  g.restore()
 }
 const data=g.getImageData(0,0,mask.width,mask.height).data;
 function clear(x,y){
  if(x<0||y<0||x>=w||y>=h||data[4*(Math.floor(y/step)*mask.width+Math.floor(x/step))+3])return false;
  return !['water','rock','bridge'].includes(terrain?.type?.(x,y))
 }
 const roots=new Set();
 function reserve(x,y,r){
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)roots.add((Math.floor(y/10)+j)*1024+Math.floor(x/10)+i)
 }
 for(const o of doc.items)if(treesForSoil.includes(o.k))reserve(o.x,o.y,Math.ceil(1.2*o.s));
 const autumn=doc.season==='秋景';
 function bush(x,y,R){
  if(!clear(x,y))return;
  oval(x+2,y,12,3,'#36391855');
  const palette=autumn?['#585328','#89742c','#c79c3d']:['#354b2d','#5f7835','#a1ac51'];
  for(let i=0;i<14;i++){
   const a=x+R()*18-9,b=y-R()*6;
   oval(a,b,4,3,palette[0]);oval(a-1,b-2,3,2,palette[1]);oval(a-2,b-3,1.7,1,palette[2])
  }
  if(R()<.48)for(let j=0;j<3;j++){
   const a=x+R()*14-7,b=y+R()*4;
   line([[a,b],[a,b-4]],'#ffe2ad',1.6);oval(a,b-4,2.7,1.7,'#a44222');oval(a-1,b-5,1,.6,'#ffda92')
  }
 }
 for(const o of doc.items){
  const {k,x,y,s,r}=o,R=random(Math.round(x*101+y*37)),a=r*pi/180;
  const pos=(u,v)=>[x+s*(u*Math.cos(a)-v*Math.sin(a)),y+s*(v*Math.cos(a)+u*Math.sin(a))];
  if(k==='林地'||treesForSoil.includes(k)){
   const region=k==='林地',n=region?Math.min(60,Math.ceil(o.w*o.h/900)):2;
   for(let i=0;i<n;i++){
    const b=R()*pi*2,d=.78+R()*.32;
    const u=x+Math.cos(b)*(o.w||26)*s*d,v=y+Math.sin(b)*(o.h||11)*s*d;
    if(!clear(u,v))continue;
    if(R()<.43)bush(u,v,R);else tuft(u,v,R,7+R()*5)
   }
  }else if(k==='村落'){
   for(const [u,v] of [[135,34],[-135,34],[102,75],[-102,75],[130,-42],[-130,-42]]){
    const side=Math.sign(u);
    if(![-30,0,30].every(i=>[-16,0,16].every(j=>((x,y)=>clear(x,y)&&!roots.has(Math.floor(y/10)*1024+Math.floor(x/10)))(...pos(u+i,v+j)))))continue;
    reserve(...pos(u,v),Math.ceil(3*s));
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
    trail([[0,37],[side*30,65],[side*90,63],[u,v+12]],'#a6844e88',10);
    trail([[0,37],[side*30,65],[side*90,63],[u,v+12]],'#dfc58c',7);
    c.translate(u,v);c.fillStyle='#85653f';c.fillRect(-28,-15,56,30);
    for(let j=-10;j<=10;j+=10){
     line([[-26,j],[26,j]],'#b98e56',7);
     for(let i=-22;i<=22;i+=7){
      oval(i,j+R()*1.6,3.6,3,'#465827');oval(i-1,j-1,2,2,'#aabb52');oval(i+1,j-2,2,1,'#748a34')
     }
    }
    c.restore();break
   }
  }else if(k==='湖泊'||k==='河流'){
   const reed=(u,v)=>{
    const [X,Y]=pos(u,v);
    if(!clear(X,Y)||R()>.47)return;
    for(let j=0;j<12;j++){
     const f=X+R()*16-8,b=Y+R()*6,l=6+R()*14;
     line([[f,b],[f-2,b-l*.6],[f-4,b-l]],j%2?'#5e753a':'#929840',1.4);
     if(j%4===0)oval(f-4,b-l,1.3,3,'#8b532a',-.25)
    }
   };
   if(k==='湖泊')for(let i=0;i<28;i++)reed(Math.cos(i*2.4)*132,Math.sin(i*2.4)*86);
   else{
    let [p,q]=o.points[0];
    for(const [u,v] of o.points){
     const dx=u-p,dy=v-q,l=Math.hypot(dx,dy);
     for(let f=0;f<l;f+=46){
      const d=R()<.5?59:-59;
      reed(p+(dx*f-dy*d)/l,q+(dy*f+dx*d)/l)
     }
     p=u;q=v
    }
   }
  }
 }
 return seasonalSoil(w,h,clear)
}
const treesForSoil=['阔叶','红枫','松树'];


return {draw,groundLife,sky,position:o=>animals?.position(o)||o,fauna,ecology,priority,weather:climate,trail,wind,ripples,biome,resetHabitat}
}
function mapLayer(t,w,h,scale,preview=false){
 const d=t.custom,canvas=paintValley(t,w,h,scale),c=canvas.getContext('2d');
 const brush=mapBrush(c,d,t),moving=[],lakes=d.items.filter(o=>o.k==='湖泊'),trees=['松树','阔叶','红枫'];
 c.save();c.setTransform(scale,0,0,scale,0,0);c.lineCap=c.lineJoin='round';
 const sites=brush.ecology(w,h);
 for(const o of d.items.slice().sort((a,b)=>brush.priority(a)-brush.priority(b)||a.y-b.y)){
  if(o.k==='出生点'||!preview&&WarMaps.ores[o.k]||t.tiger&&o.k==='虎牢关'&&!preview)continue;
  if(!preview&&(trees.includes(o.k)||['鹿','野兔','鸟群','渔船','鱼群','花丛','野草','芦苇'].includes(o.k)))moving.push(o);
  else brush.draw(o,0)
 }
 c.restore();
 if(!preview){
  let live;
  const hasAnimals=moving.some(o=>['鹿','野兔','鸟群'].includes(o.k));
  t.animate=(ctx,cam,width,height,time,low,units=[],visible=()=>true)=>{
   live??=mapBrush(ctx,d,t);
   live.groundLife(sites,time,cam,width,height,low);
   if(hasAnimals)live.fauna().observe(time,units,visible);
   const z=cam.zoom;
   if(!low&&z>.25)for(const o of lakes){
    const x=cam.x+o.x*z,y=cam.y+o.y*z,m=140*z*o.s;
    if(x>=-m&&x<=width+m&&y>=-m&&y<=height+m)live.ripples(o,time)
   }
   for(const o of moving){
    const x=cam.x+o.x*z,y=cam.y+o.y*z,m=z*(140*o.s+(o.k==='鸟群'?600:o.k==='鹿'||o.k==='野兔'?350:0));
    if(x<-m||x>width+m||y<-m||y>height+m)continue;
    live.draw(o,low||z<.46?Math.floor(time*5)/5:time)
   }
   live.wind(t.woods,time,cam,width,height,low);live.weather(time,w,h)
  }
 }
 return canvas
}
