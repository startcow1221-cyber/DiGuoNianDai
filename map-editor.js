(()=>{
'use strict';
const $=id=>document.getElementById(id),cv=$('map'),c=cv.getContext('2d'),pi=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const groups={编辑:'选择 平移 橡皮',山川:'林地 山丘 河流 道路 石桥 山岩 湖泊',草木:'松树 阔叶 红枫 花丛 野草 芦苇',生灵:'鸟群 鹿 野兔 鱼群 渔船',物产:'金矿 银矿 铜矿 麦田 丰田',地标:'洛邑 虎牢关 村落 烽台 出生点'};
const kinds=Object.values(groups).join(' ').split(' ').slice(3),paths=['河流','道路'],scatter=groups.草木.split(' '),mines=['金矿','银矿','铜矿','麦田','丰田'];
const dims={'洛邑示例':[2400,1500],'空白草原':[3328,1536],'双桥河谷':[3328,1536],'虎牢关':[6400,4800],'七雄争霸':[5400,5400],'九州逐鹿':[5400,5400]};
let terrain,regionKey,doc,bg,sel,mode='选择',drag,zoom=1,X=0,Y=0,clock=0,preview=false,back=[],future=[],dirty=true;
const key='zhanzhan-map-v1',snap=()=>JSON.stringify(doc),say=s=>$('hint').textContent=s;
function add(k,x,y,s=1){let o={k,x,y,s,r:0};
 if(['林地','山丘'].includes(k)){
  if(!doc.relief){
   doc.relief=true;
   for(let [name,kind] of [['woods','林地'],['ridges','山丘']])for(let [x,y,w,h] of terrain[name])doc.items.push({k:kind,x,y,w,h,s:1,r:0})
  }
  o.w=145;o.h=85
 }if(paths.includes(k))o.points=[[0,0]];if(mines.includes(k))o.amount=[16000,12000,6000,7200,9600][mines.indexOf(k)];doc.items.push(o);return o}
function create(base){
 doc={version:1,name:base,base,lighting:'dawn',weather:'晴朗',power:50,items:[]};
 if(MapPresets[base]){doc=structuredClone(MapPresets[base]);doc.lighting="dawn";return}
 if(base==='洛邑示例'){
 add('出生点',230,810);add('出生点',2170,810);
 let river=add('河流',0,465,1.55);river.points=[[0,0],[380,-30],[760,20],[1040,-120],[1470,-150],[1980,10],[2400,-60]];
 add('道路',0,825).points=[[0,0],[600,20],[1200,0],[1850,45],[2400,0]];
 add('道路',1200,0).points=[[0,0],[0,1500]];
 add('石桥',1200,335,1.45);add('洛邑',1200,825,1.25);
 for(let i=0;i<115;i++){let a=i*2.4,d=80+160*Math.abs(Math.sin(i*37));add(['松树','阔叶','红枫','阔叶'][i%4],[430,1940,2050,520][i%4]+Math.cos(a)*d,[1060,1130,220,175][i%4]+Math.sin(a)*d*.58,.7+(i%7)*.1)}
 for(const [k,x,y] of [['山岩',410,230],['山岩',1950,180],['村落',635,660],['麦田',460,665],['银矿',780,1170],['铜矿',1820,675],['金矿',1640,1170],['鸟群',1070,210],['鹿',690,990],['野兔',1740,970],['渔船',570,460],['烽台',1490,500]])add(k,x,y,1.3);
 }
}
function regions(){return (doc.lighting||'original')+(doc.season||'原景')+JSON.stringify(doc.items.filter(o=>['林地','山丘'].includes(o.k)))}
function ground(keep=false){
 const [w,h]=dims[doc.base],k=doc.base;
 let t=k==='双桥河谷'?riverValley():k==='虎牢关'?tigerPass():k==='七雄争霸'?sevenLand({size:w}):k==='九州逐鹿'?realmLandscape({size:w,tiles:Array(25).fill(0)}):{roads:[],woods:[],ridges:[],fields:[],type:()=> 'grass',empty:true};
 if(doc.relief){
  for(let [name,kind] of [['woods','林地'],['ridges','山丘']]){
   t[name].splice(0,t[name].length,...doc.items.filter(o=>o.k===kind).map(o=>[o.x,o.y,o.w*o.s,o.h*o.s]))
  }
 }
 source=litBase=null;soil=null;t.editorScene=true;t.editorSeason=doc.season;t.editorAutumn=doc.season==='秋景';regionKey=regions();terrain=t;
 if(t.seven)t.separateCapital=true;
 brush=mapBrush(c,doc,terrain,dawnFX);const base=doc.lighting==='dawn'?{...t,woods:[],ridges:t.tiger||t.seven?t.ridges:[]}:t;
 bg=paintValley(base,w,h,Math.min(1,3000/w));if(!keep)fit()
}
function fit(){const [w,h]=dims[doc.base];zoom=Math.min(cv.width/w,cv.height/h)*.97;X=(cv.width-w*zoom)/2;Y=(cv.height-h*zoom)/2;dirty=true}
function zoomBy(f,x=cv.width/2,y=cv.height/2){let z=clamp(zoom*f,.025,5);X=x-(x-X)*z/zoom;Y=y-(y-Y)*z/zoom;zoom=z;dirty=true}
let brush,soil,sites=[];
function soilLayer(w,h){
 if(!soil){
  soil=document.createElement('canvas');
  const z=Math.min(1,2400/Math.max(w,h));
  soil.width=Math.ceil(w*z);soil.height=Math.ceil(h*z);
  const g=soil.getContext('2d');g.scale(soil.width/w,soil.height/h);
  sites=mapBrush(g,doc.lighting==='dawn'?{...doc,items:doc.items.filter(o=>o.k!=='林地')}:doc,terrain).ecology(w,h)
 }
 return soil
}
// Cache terrain independently of movable objects. Keep the original terrain resolution.
let litBase,source;
const sprites=new Map(),dawn=dawnPaint(91221);
// Bake scenery in map space, leaving the original terrain model for picking,
// navigation and habitat. Only a few foreground trees sway during playback.
let canopyFront=[],corridors='';
function passageKey(){
 return JSON.stringify(doc.items.filter(o=>['道路','河流','湖泊'].includes(o.k)))
}
// One low-resolution clearance mask avoids testing every sapling against every bend.
function passageTest(){
 const [w,h]=dims[doc.base],mask=document.createElement('canvas');
 mask.width=Math.ceil(w/5);mask.height=Math.ceil(h/5);
 const ctx=mask.getContext('2d',{willReadFrequently:true});
 ctx.scale(.2,.2);ctx.lineCap=ctx.lineJoin='round';
 for(const o of doc.items){
  if(!['河流','道路','湖泊'].includes(o.k))continue;
  ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.r*pi/180);ctx.scale(o.s,o.s);
  ctx.beginPath();
  if(o.k==='湖泊'){
   ctx.ellipse(0,0,124+12/o.s,79+12/o.s,0,0,2*pi);ctx.fill()
  }else{
   const a=o.points;
   ctx.moveTo(...a[0]);
   for(let i=1;i<a.length-1;i++)ctx.quadraticCurveTo(...a[i],(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);
   ctx.lineTo(...a[a.length-1]);ctx.lineWidth=(o.k==='河流'?98:59)+32/o.s;ctx.stroke()
  }
  ctx.restore()
 }
 const alpha=ctx.getImageData(0,0,mask.width,mask.height).data;
 return (x,y)=>x<0||y<0||x>=w||y>=h||alpha[(Math.floor(y/5)*mask.width+Math.floor(x/5))*4+3]>0||['water','road','bridge'].includes(terrain.type(x,y))
}
function dawnRegions(g){
 canopyFront=[];
 corridors=passageKey();
 const blocked=passageTest();
 const snow=doc.season==='冬景',autumn=doc.season==='秋景';
 const pi2=2*pi;
 function face(points,color,line=0){
  g.beginPath();for(const p of points)g.lineTo(...p);
  if(line){g.lineWidth=line;g.strokeStyle=color;g.stroke()}
  else{g.closePath();g.fillStyle=color;g.fill()}
 }
 function slab(x,y,w,h,R){
  g.save();g.translate(x,y);g.scale(w,h);
  const tilt=R()*.27-.13,q=R()*.63-.35,j=R()*.24;
  const l=[-.55-j,-.79-tilt],a=[q-.18,-1],b=[.29+j,-.91+tilt],r=[.69,-.63+tilt];
  const m=[q,-.79],n=[q+.08,-.51],foot=[q-.33,.03];
  const profile=[[-1,0],[-.91,-.22],[-.76,-.31],[-.8,-.4],l,a,b,r,[.74,-.46],[.67,-.42],[1,-.08],[.48,.05],[-.41,.09]];
  const lit=g.createLinearGradient(-.35,-.96,.18,0);
  lit.addColorStop(0,'#b6a284');lit.addColorStop(.51,'#8e846d');lit.addColorStop(1,'#565947');
  face(profile,lit);g.clip();
  face([m,b,[1,-1],[1,.1],foot,[q-.12,-.26],n],'#494841');
  face([l,m,[-.47,-.41],[-.69,-.16]],'#fbe3b755');
  face([l,a,b,[q+.18,-.83],m],snow?'#f2f2e6':'#d8c29c');
  face([m,b,r,[.45,-.45],n],'#696459');
  face([n,[.45,-.45],[.18,-.23],foot],'#524e49');
  face([[.45,-.45],r,[1,-.08],[.66,-.25]],'#867960');
  face([l,a,b],'#ffedbe',.036);face([l,m],'#fff3cfaa',.013);
  if(h>15){
   for(let i=0;i<45;i++){
    const u=R()*2-1,v=-R();
    face([[u,v],[u+R()*.4,v-.08],[u-.16,v+R()*.38]],i%2?'#fff3ca22':'#2520222e')
   }
   for(let i=0;i<5;i++){
    const u=R()*1.4-.74,v=-R()*.94;
    face([[u,v],[u-.1,v+.14],[u-.07,v+.19],[u-.18,v+.27]],'#302c268f',.009+R()*.011)
   }
   for(let i=0;i<24;i++){
    const u=R()*1.6-.8,v=-R()*.14;
    face([[u,v],[u+.12,v-.03],[u+.17,v+.08],[u-.07,v+.12]],i%2?'#566434bb':'#353e28a1')
   }
  }
  g.restore()
 }
 function pine(x,y,s,i){
  const key='松树'+i;
  if(!sprites.has(key))sprites.set(key,dawn.pine(treeLayer,dawnPaint(658+i).rand));
  g.drawImage(sprites.get(key),x-44*s,y-127*s,88*s,132*s)
 }
 if(!terrain.tiger&&!terrain.seven)for(const [x,y,w,h] of terrain.ridges){
  const R=dawnPaint(331+Math.floor(x*31+y)).rand;
  g.save();g.translate(x,y);g.scale(w/145,h/85);
  dawn.glow(g,24,20,164,97,'#1b2728ee');
  dawn.glow(g,0,0,159,88,'#4d4938ff');
  for(const [offset,height,count] of [[-18,110,5],[21,67,6],[44,26,10]]){
   for(let i=0;i<count;i++){
    const f=(i+.33+R()*.34)/count*2-1,k=Math.sqrt(1-f*f);
    const u=f*135,v=offset*k+R()*10,sz=height*k*(.52+R()*.73);
    slab(u,v,(186/count)*(1.12+R()*.66),sz,R);
    if(R()<.26&&!snow)pine(u+7,v-sz*.89,.18+R()*.25,i%4)
   }
  }
  for(let i=0;i<56;i++){
   const a=R()*pi,u=132*Math.cos(a),v=(44+R()*32)*Math.sin(a);
   dawn.glow(g,u,v,21,8,'#344824aa');
   if(i%3===0)slab(u,v,4+R()*11,4+R()*9,R);
   if(i%11===0&&!snow)pine(u,v,.28+R()*.31,i%4)
  }
  g.restore()
 }
 for(const [x,y,w,h] of terrain.woods){
  const R=dawnPaint(Math.round(x*47+y)).rand,trees=[];
  dawn.glow(g,x,y,w*1.22,h*1.23,'#182e23ff');
  for(let j=0;j<Math.min(240,Math.ceil(w*h/435)+2);j++){
   const a=j*2.4+R()*.5,d=Math.sqrt(R()),u=x+Math.cos(a)*w*d,v=y+Math.sin(a)*h*d;
   const s=.56+R()*.48,k=R()<.22?'松树':autumn&&R()<.37?'红枫':'阔叶';
   if(blocked(u,v)||blocked(u,v-32*s))continue;
   dawn.glow(g,u+14,v+3,42*s,18*s,'#1a2b20dc');
   if(autumn)for(let n=0;n<16;n++){
    const xx=u+(R()-R())*47,yy=v+(R()-R())*19;
    face([[xx-2,yy],[xx,yy-1],[xx+2,yy+.5],[xx,yy+1]],n%3?'#c07024bf':'#ffbf45db')
   }
   trees.push({k,x:u,y:v,s,r:0})
  }
  trees.sort((a,b)=>a.y-b.y);
  for(const o of trees){
   if(o.y>y+.52*h&&o.x>x-.5*w&&o.x<x+.5*w&&canopyFront.length<80){canopyFront.push(o);continue}
   const i=Math.abs(Math.round(o.x*7+o.y*13))%6;
   if(o.k==='松树'&&!snow){pine(o.x,o.y,o.s,i);continue}
   const key='grove'+(doc.season||'原景')+o.k+i;
   if(!sprites.has(key)){
    const ctx=treeLayer(144,150),a={k:o.k,x:72,y:145,r:0,s:1};
    mapBrush(ctx,{items:[a],season:doc.season,weather:'晴朗',power:50}).draw(a,0);
    if(autumn&&o.k!=='松树'){
     ctx.drawImage(dawnPaint(100+i).crown({...a,x:96+i*7,y:96},doc,treeLayer,2),0,0,144,150)
    }
    sprites.set(key,dawnFX.relief(ctx.canvas,o.k))
   }
   const r=o.s*(.9+.04*i);
   g.drawImage(sprites.get(key),o.x-72*r,o.y-145*o.s,144*r,150*o.s)
  }
 }
}

function sunlit(w,h){
 if(source===bg)return litBase;
 const z=Math.min(1,1440/w);
 const surface=document.createElement('canvas');
 surface.width=Math.round(w*z);surface.height=Math.round(h*z);
 const g=surface.getContext('2d',{willReadFrequently:true});
 g.drawImage(bg,0,0,surface.width,surface.height);
 if(doc.season!=='冬景'){
  const soil=g.getImageData(0,0,surface.width,surface.height).data;
  dawnPaint(91221).meadow(g,surface.width,surface.height,1,soil,true)
 }
 litBase=document.createElement('canvas');litBase.width=bg.width;litBase.height=bg.height;
 const out=litBase.getContext('2d');out.drawImage(bg,0,0);
 out.globalAlpha=.68;out.drawImage(surface,0,0,bg.width,bg.height);out.globalAlpha=1;
 // Local grazing light and broken shadows on brush-defined hills and woods.
 out.save();out.scale(bg.width/w,bg.height/h);
 out.lineJoin=out.lineCap='round';out.imageSmoothingQuality='medium';
 const groundRand=dawnPaint(7176).rand;
 out.save();out.globalCompositeOperation='multiply';
 for(let i=0;i<Math.min(720,w*h/11400);i++){
  const x=groundRand()*w,y=groundRand()*h;
  if(terrain.type(x,y)!=='grass')continue;
  out.save();out.translate(x,y);out.rotate(.34+groundRand()*.1);
  dawn.glow(out,0,0,95+groundRand()*210,16+groundRand()*63,i%3?'#42604957':'#875f3c48');
  out.restore()
 }
 out.restore();
 for(const [x,y,a,b] of [...terrain.woods,...terrain.ridges]){
  dawn.glow(out,x+a*.38,y+b*.53,a*1.22,b*.95,'#12272e60');
  dawn.glow(out,x-a*.47,y-b*.36,a,b*.77,'#ffe18a35')
 }
 // Keep the fine strokes at the resolution of the base layer. Paths, farms
 // and buildings are drawn later, so moving them reveals unbroken grass.
 if(doc.season!=='冬景'){
  const R=dawnPaint(6139).rand;
  const tufts=[];
  for(let i=0;i<18;i++){
   const g=treeLayer(42,25);
   dawn.glow(g,25,20,17,3,'#27391a8a');
   for(let j=0;j<16;j++){
    const x=11+R()*16,y=17+R()*4,h=2+R()**2*13,d=(x-16)*.82+R()*4;
    g.fillStyle=['#304125d6','#556125de','#829132cf','#a9b14bda'][j%4];
    g.beginPath();g.moveTo(x-1,y);g.quadraticCurveTo(x,y-h,x+d,y-h*.87);
    g.quadraticCurveTo(x+1,y-h*.65,x+.8,y);g.fill();
    if(j%3===0){
     g.strokeStyle='#fff8a89d';g.lineWidth=.6;
     g.beginPath();g.moveTo(x-.8,y);g.quadraticCurveTo(x,y-h,x+d,y-h*.87);g.stroke()
    }
   }
   tufts.push(g.canvas)
  }
  for(let i=0;i<Math.min(28000,w*h/243);i++){
   const x=R()*w,y=R()*h;
   if(terrain.type(x,y)!=='grass')continue;
   const mass=Math.sin(.037*x+.014*y)+Math.cos(.094*y-.032*x)+Math.sin(.016*y+.018*x);
   const size=.18+R()**3*(.77+.16*mass);
   out.drawImage(tufts[i%18],x-size*21,y-size*20,42*size,25*size)
  }
 }
 out.save();out.globalCompositeOperation='screen';
 for(let i=0;i<65;i++){
  const x=w*((i*.618)%1),y=h*((i*.359)%1);
  out.save();out.translate(x,y);out.rotate(.39);
  dawn.glow(out,0,0,327,26,'#ffd37735');
  dawn.glow(out,-16,9,258,4,'#ffde8d24');out.restore()
 }
 out.restore();

 dawnRegions(out);
 out.restore();
 source=bg;return litBase
}
function treeLayer(w,h){
 const el=document.createElement('canvas');el.width=w*2;el.height=h*2;
 const g=el.getContext('2d',{willReadFrequently:true});g.scale(2,2);g.lineCap=g.lineJoin='round';return g
}
// Object-local rendering: caches have bounded sizes even on large custom maps.
const dawnFX=(()=>{
 let fishing,stream;
 const villages=new Map(),patterns=new WeakMap();
 // The reflected sail can extend beyond a narrow channel. Sample the
 // habitat in boat coordinates only when the boat or waterways change.
 const masks=new WeakMap();
 function waterMask(o){
  const habitat=brush.biome(),key=[o.x,o.y,o.r,o.s].join(',');
  const cached=masks.get(o);
  if(cached?.habitat===habitat&&cached.key===key)return cached.path;
  const path=new Path2D(),a=o.r*pi/180,u=Math.cos(a)*o.s/1.15,v=Math.sin(a)*o.s/1.15;
  for(let x=-54;x<54;x+=6){
   let y=-10;
   while(y<70&&habitat.wet(o.x+(x+3)*u-y*v,o.y+(x+3)*v+y*u))y+=3;
   if(y>-10)path.rect(x,-10,6,Math.max(0,y+6))
  }
  masks.set(o,{key,habitat,path});return path
 }
 function boat(t,o){
  fishing??=dawn.fishing(c,{items:[],season:'秋景',weather:'晴朗',power:50},treeLayer,dawn.breeze);
  fishing({x:0,y:0,k:'渔船',r:0,s:1.15},t,waterMask(o))
 }
 function village(g,t,smoke){
  const season=doc.season||'原景';
  if(!villages.has(season)){
   const ctx=treeLayer(248,168),v={x:0,y:0,s:1,r:0,k:'村落',smoke:false};
   ctx.translate(124,104);
   mapBrush(ctx,{items:[v],season,weather:'晴朗',power:50}).draw(v,0);
   const paint=dawnPaint(473);
   paint.houses(ctx,paint.rand);
   for(let j=0;j<13;j++){
    const a=j*2*pi/13;
    ctx.beginPath();ctx.moveTo(-4+9*Math.cos(a),24+4*Math.sin(a));
    ctx.lineTo(-4+13*Math.cos(a),24+7*Math.sin(a));ctx.strokeStyle='#614c3a99';ctx.lineWidth=.7;ctx.stroke()
   }
   if(season==='冬景')for(const [x,y,s] of [[5,-23,.84],[-53,18,1],[51,14,.78]]){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#f4faf0dc';
    ctx.fill(new Path2D('M-33 -26L-21 -46L18 -46L34 -29L23 -31L14 -27L4 -30L-5 -25L-19 -29Z'));ctx.restore()
   }
   villages.set(season,ctx.canvas)
  }
  g.drawImage(villages.get(season),-124,-104,248,168);
  if(smoke===false)return;
  for(const [x,y] of [[-36,-28],[19,-66]])for(let i=0;i<24;i++){
   const p=(i/24+t*.19)%1;
   const u=x+p*p*(23+28*dawn.breeze(x,t))+Math.sin(14*p-t*1.7)*(1+p*8);
   dawn.glow(g,u,y-p*65,3+p*17,4+p*10,'#fff7e8'+Math.round(102*(1-p)**2).toString(16).padStart(2,'0'))
  }
 }
 function wavelets(g,w,h,n,R){
  for(let i=0;i<n;i++){
   const x=R()*w,y=R()*h,len=1+R()**2*14,a=Math.sin(.17*x+.24*y)*.66;
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+len*.2,y+a,x+len*.75,y-a,x+len,y+a*.6);
   g.strokeStyle=i%3?'#e3f4ff39':'#142f483b';g.lineWidth=.19+R()*.56;g.stroke()
  }
 }
 function lake(g){
  // The brush has already clipped to the irregular shoreline.
  const R=dawnPaint(738).rand;
  g.save();g.translate(-132,-88);
  const depth=g.createLinearGradient(0,12,0,164);
  for(const [a,col] of [[0,'#293e3a'],[.21,'#586e74'],[.42,'#92b3c5'],[.77,'#35799e'],[1,'#427870']])depth.addColorStop(a,col);
  g.fillStyle=depth;g.fillRect(0,0,264,176);
  for(let y=10;y<86;y+=.5){
   for(let x=0;x<264;x+=6){
    const u=x+Math.sin(y*2+x*.1)*3+R()*4;
    g.globalAlpha=(1-y/86)*(.33+R()*.62);
    g.fillStyle=Math.sin(u*.09+y*.04)>.31?'#273f37':'#bfaa77';
    g.fillRect(u,y,7+R()*4,.85)
   }
  }
  g.globalAlpha=1;wavelets(g,264,176,2150,R);
  for(let i=0;i<215;i++){
   const y=24+R()*70,x=78+(R()-R())*(y-8)*.51;
   dawn.glow(g,x,y,2+R()*12,.45+R(),i%3?'#ffad498e':'#fffbdccc')
  }
  g.restore()
 }
 function sparkle(g,t){
  for(let j=0;j<28;j++){
   const x=-55+Math.sin(j*57)*18+Math.sin(t+j)*2,y=-38+Math.cos(j*21)*22;
   g.globalAlpha=.39+.38*Math.sin(j+t*2);
   dawn.glow(g,x,y,2+j%6,.72,'#fff7d7ef')
  }
 }
 function river(g,points,trail){
  if(!stream){
   const tex=treeLayer(192,128),R=dawnPaint(455).rand;
   tex.fillStyle='#386f90';tex.fillRect(0,0,192,128);
   wavelets(tex,192,128,1030,R);stream=tex.canvas
  }
  if(!patterns.has(g)){
   const p=g.createPattern(stream,'repeat');p.setTransform(new DOMMatrix().scale(.5));patterns.set(g,p)
  }
  g.save();
  for(const [width,alpha] of [[80,.28],[71,.42],[56,.6]]){
   g.globalAlpha=alpha;trail(points,patterns.get(g),width)
  }
  g.restore()
 }
 // Bake a directional relief pass once per material stamp. Never touch
 // transparent texels or perform a screen readback during camera movement.
 const reliefCache=new WeakMap();
 function relief(src,kind){
  if(reliefCache.has(src))return reliefCache.get(src);
  const w=src.width,h=src.height,canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),g=src.getContext('2d');
  const pixels=g.getImageData(0,0,w,h),a=pixels.data,light=new Uint8Array(w*h);
  for(let i=0;i<light.length;i++)light[i]=(a[i*4]+2*a[i*4+1]+a[i*4+2])*.25;
  const R=dawnPaint(858).rand;
  const farm=kind==='麦田'||kind==='丰田',rock=kind==='山岩';
  const str=farm?.21:rock?.38:.3;
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
   const i=y*w+x,k=i*4;
   if(a[k+3]<48)continue;
   const plane=(light[i]-122)*.145+(.86-x/w*.83-y/h)*21;
   const ridge=(light[i+w+1]-light[i-w-1])*str+(light[i+2*w]-light[i-2*w])*.095;
   const grain=(R()-.5)*(rock?23:farm?12:15);
   const shade=plane+grain+Math.max(-39,Math.min(51,ridge));
   a[k]+=shade+5;a[k+1]+=shade*.94;a[k+2]+=shade*.8-4
  }
  ctx.putImageData(pixels,0,0);reliefCache.set(src,canvas);return canvas
 }
 let earth;
 function road(g,points,trail){
  if(!earth){
   const tile=treeLayer(219,151),R=dawnPaint(617).rand;
   tile.fillStyle='#a47958';tile.fillRect(0,0,219,151);
   for(let i=0;i<3200;i++){
    const x=R()*219,y=R()*151;
    tile.fillStyle=i%3?'#614c4536':'#edcf9938';tile.fillRect(x,y,.6+R()*3,.45+R())
   }
   for(let i=0;i<135;i++)dawn.glow(tile,R()*219,R()*151,R()*16+3,R()*5+1,i%2?'#6f42363d':'#ebbb845a');
   earth=tile.canvas
  }
  if(!patterns.has(earth)){
   const p=g.createPattern(earth,'repeat');p.setTransform(new DOMMatrix().scale(.5));patterns.set(earth,p)
  }
  g.save();g.globalAlpha=.85;trail(points,patterns.get(earth),52);
  g.globalAlpha=.52;trail(points,'#e5b987',35);trail(points,'#906b4d',24);trail(points,'#d2a578',20);g.restore()
 }
 const animal=treeLayer(90,82);
 function fauna(g,k,pose,scale,paint){
  animal.clearRect(0,0,90,82);animal.save();animal.translate(44,65);paint(animal);
  animal.restore();animal.save();animal.globalCompositeOperation='source-atop';
  const tint=animal.createLinearGradient(28,32,50,66);
  tint.addColorStop(0,'#ffe2926d');tint.addColorStop(.54,'#ffba5112');tint.addColorStop(1,'#421e19a4');
  animal.fillStyle=tint;animal.fillRect(0,0,90,82);animal.restore();
  g.save();g.translate(pose.x,pose.y);g.scale(scale,scale);
  dawn.glow(g,3,1,k==='鹿'?23:13,4,'#392618b3');
  g.save();g.transform(1,0,-.92,-.38,0,0);g.globalAlpha=.38;g.globalCompositeOperation='multiply';
  g.drawImage(animal.canvas,-44,-65,90,82);g.restore();
  g.drawImage(animal.canvas,-44,-65,90,82);g.restore()
 }
 return {boat,village,lake,sparkle,river,relief,road,fauna}
})();

function draw(o,t){
 if(doc.lighting==='dawn'&&['村落','渔船','湖泊'].includes(o.k)){
  const {x,y,s,r,k}=o;
  if((x+180*s)*zoom+X<0||(x-180*s)*zoom+X>cv.width||(y+180*s)*zoom+Y<0||(y-180*s)*zoom+Y>cv.height)return;
  if(k==='湖泊')brush.draw(o,t);
  c.save();c.translate(x,y);c.rotate(r*pi/180);
  if(k==='渔船'){
   c.scale(s/1.15,s/1.15);dawnFX.boat(t+x*.007+y*.003,o)
  }else{
   c.scale(s,s);
   if(k==='湖泊')dawnFX.sparkle(c,t+x);
   else dawnFX.village(c,t+x*.015,o.smoke)
  }
  c.restore();return
 }
 if(doc.lighting!=='dawn'||!['红枫','阔叶','松树'].includes(o.k)){brush.draw(o,t);return}
 const {x,y,s,k}=o;
 if((x+160*s)*zoom+X<0||(x-160*s)*zoom+X>cv.width||(y+60*s)*zoom+Y<0||(y-170*s)*zoom+Y>cv.height)return;
 const i=Math.abs(Math.round(x*7+y*13))%12;
 c.save();c.translate(x,y);
 c.save();c.rotate(.39);dawn.glow(c,25*s,0,56*s,19*s,'#13242788');c.restore();
 c.transform(.89+(i%4)*.065,0,(i%5-2)*.042,.9+(i%3)*.085,0,0);
 c.translate(-x,-y);brush.draw(o,t);
 if(k==='松树'&&doc.season!=='冬景'){
  const key=k+i;
  if(!sprites.has(key))sprites.set(key,dawn.pine(treeLayer,dawnPaint(658+i).rand));
  c.translate(x,y);c.rotate(o.r*pi/180);c.scale(s,s);
  c.transform(1,0,.025*Math.sin(t*1.7-x*.006),1,0,0);
  c.drawImage(sprites.get(key),-44,-127,88,132)
 }
 if(k!=='松树'&&(doc.season==='秋景'||k==='红枫'&&(!doc.season||doc.season==='原景'))){
  const key=k+i;
  if(!sprites.has(key)){
   const a={k,x:96+i*7,y:96,s:1,r:0};
   sprites.set(key,dawnPaint(91221+i).crown(a,{items:[a],weather:'晴朗',power:50,season:'秋景'},treeLayer,2))
  }
  c.translate(x,y);c.rotate(o.r*Math.PI/180);c.scale(s,s);
  c.transform(1,0,.033*Math.sin(t*1.7-x*.006-y*.0017),1,0,0);
  c.drawImage(sprites.get(key),-72,-145,144,150)
 }
 c.restore()
}
function morningLight(t,w,h){
 const strength=doc.weather==='晴朗'?1:1-doc.power*.008;
 c.save();c.globalCompositeOperation='screen';
 c.globalAlpha=strength*.78;
 dawn.glow(c,0,0,w*.67,h*.73,'#ffad4c5a');
 const size=Math.min(w,h);
 c.rotate(.39);
 for(let j=-4;j<14;j++){
  const x=w*(.11+.064*j+.09*Math.sin(19*j)),y=size*(j*.105+.035*Math.sin(j*47)+.003*Math.sin(t*.5+j));
  const len=size*(.24+.12*Math.cos(j*27));
  dawn.glow(c,x,y,len*1.4,size*.038,'#ffbb4a23');
  dawn.glow(c,x,y,len,size*.009,'#ffd77b3d');
  dawn.glow(c,x,y+size*.014,len*.76,size*.003,'#fff1b029')
 }
 c.restore()
}

const priority=o=>brush.priority(o);
function paint(t,exporting=false){
 const [w,h]=dims[doc.base];c.clearRect(0,0,cv.width,cv.height);c.save();c.translate(X,Y);c.scale(zoom,zoom);c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(doc.lighting==="dawn"?sunlit(w,h):bg,0,0,w,h);
 c.drawImage(soilLayer(w,h),0,0,w,h);
 brush.groundLife(sites,t,{x:X,y:Y,zoom},cv.width,cv.height);
 c.lineJoin=c.lineCap='round';
 if(doc.lighting==='dawn')for(const o of canopyFront)draw(o,t);
 for(let o of doc.items.slice().sort((a,b)=>priority(a)-priority(b)||a.y-b.y))draw(o,t);
 if(doc.lighting!=='dawn')brush.wind(terrain.woods,t,{x:X,y:Y,zoom},cv.width,cv.height);
 if(doc.lighting==="dawn")morningLight(t,w,h);
 if(sel&&!exporting&&!preview){
 c.strokeStyle='#fff2a7';c.lineWidth=2/zoom;c.beginPath();if(sel.w)c.ellipse(sel.x,sel.y,sel.w*sel.s,sel.h*sel.s,0,0,pi*2);else c.arc(brush.position(sel).x,brush.position(sel).y,Math.max(13/zoom,22*sel.s),0,pi*2);c.stroke();
 if(sel.points)brush.trail(sel.points.map(([a,b])=>[a*sel.s+sel.x,b*sel.s+sel.y]),'#fff2a7',2/zoom)
 }
 brush.weather(t,w,h);
 c.restore();dirty=false;
}
function tick(ms){if(dirty||ms-clock>65){clock=ms;paint(ms/1000)}requestAnimationFrame(tick)}
// Use the same curved river stroke as the brush. Advice only, never move user objects.
function habitat(o){
 if(!o||!['鱼群','渔船','石桥','鹿','野兔','麦田','丰田','村落','烽台'].includes(o.k))return '';
 const need=['鱼群','渔船','石桥'].includes(o.k);
 const wet=brush.biome().wet(o.x,o.y);
 return wet===need?'':need?' · 建议置于水面':' · 建议移到岸上'
}
function refresh(){
 dirty=true;$('lighting').value=doc.lighting||'original';$('name').value=doc.name;$('season').value=doc.season||'原景';$('weather').value=doc.weather;$('power').value=doc.power;
 $('title').textContent=doc.base+' · '+dims[doc.base].join('×');
 $('desc').textContent=Object.keys(dims).indexOf(doc.base)<2?'可编辑场景 · 本地草稿':'原版山川 · 选中林地和山丘可调整';
 $('selected').textContent=sel?sel.k+habitat(sel):'笔刷 · '+mode;$('copy').disabled=$('remove').disabled=!sel;
 $('undo').disabled=!back.length;$('redo').disabled=!future.length;
 $('props').replaceChildren();
 if(sel){$('scale').value=sel.s*100;
 for(let [key,title,min,max] of [['x','横坐标',0,dims[doc.base][0]],['y','纵坐标',0,dims[doc.base][1]],['r','旋转',-360,360],['w','半宽',5,600],['h','半高',5,600],['amount','储量',1,999999]]){
 if(!(key in sel)||key==='r'&&(sel.points||sel.w))continue;
 let label=document.createElement('label'),el=document.createElement('input');el.type='number';el.value=sel[key];el.min=min;el.max=max;label.append(title,el);$('props').append(label);
 el.onchange=()=>{const old=snap();sel[key]=clamp(Math.round(Number(el.value)),min,max);record(old)}
 }}
 $('list').replaceChildren(...doc.items.map((o,i)=>new Option((i+1)+' · '+o.k,i,false,o===sel)).reverse());if(!sel)$('list').selectedIndex=-1;
 $('info').textContent=doc.items.length+' 个对象 · '+Math.round(zoom*100)+'%';
}
function record(old){
 soil=null;brush.resetHabitat();
 if(regions()!==regionKey)ground(true);
 else if(doc.lighting==='dawn'&&corridors!==passageKey())source=null;
 if(old!==snap()){back.push(old);if(back.length>40)back.shift();future=[]}
 try{localStorage.setItem(key,snap())}catch{say('本地草稿不可用，请保存地图文件')}
 refresh()
}
function reset(data){const prev=doc?.base;doc=data;brush=mapBrush(c,doc,terrain,dawnFX);sel=null;if(prev!==doc.base||!bg)ground();record(snap())}
function history(a,b){if(a.length){b.push(snap());reset(JSON.parse(a.pop()))}}
function tool(k){sel=null;mode=k;$('scale').value=100;for(let e of $('tools').querySelectorAll('button'))e.classList.toggle('on',e.textContent===k);say(k==='选择'?'点选并拖动对象，右键平移':k==='平移'?'拖动画布':k==='橡皮'?'点击删除对象':paths.includes(k)||scatter.includes(k)?'拖动绘制'+k:'点击放置'+k);refresh()}
for(let [g,str] of Object.entries(groups)){let h=document.createElement('h2');h.textContent=g;$('tools').append(h);for(let k of str.split(' ')){let b=document.createElement('button');b.textContent=k;b.onclick=()=>tool(k);$('tools').append(b)}}
function pos(e){const [w,h]=dims[doc.base];return [clamp(Math.round((e.offsetX-X)/zoom),0,w),clamp(Math.round((e.offsetY-Y)/zoom),0,h)]}
function pick(x,y){
 let target=null,best=Infinity;
 for(let o of doc.items){const at=brush.position(o);let d=Math.hypot(x-at.x,y-at.y),radius=(o.w||{洛邑:250,虎牢关:190,山岩:90,湖泊:110,村落:85,石桥:65}[o.k]||40)*o.s;
 if(o.points){for(let i=1;i<o.points.length;i++){let [a,b]=o.points[i-1],[u,v]=o.points[i];u-=a;v-=b;let m=(x-o.x)/o.s-a,n=(y-o.y)/o.s-b,f=clamp((m*u+n*v)/(u*u+v*v||1),0,1);d=Math.min(d,Math.hypot(m-u*f,n-v*f)*o.s)}d+=10;radius+=20*o.s}
 if(d<Math.max(12/zoom,radius)&&d<best){target=o;best=d}}
 return target
}
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{
 if(drag)return;
 let [x,y]=pos(e);cv.setPointerCapture(e.pointerId);
 if(!preview&&mode!=='平移'&&e.button===0&&(e.offsetX<X||e.offsetY<Y||e.offsetX>X+dims[doc.base][0]*zoom||e.offsetY>Y+dims[doc.base][1]*zoom))return;
 let k=preview||e.button!==0?'平移':mode;
 drag={id:e.pointerId,k,x,y,a:e.clientX,b:e.clientY,X,Y,old:snap(),s:$('scale').value/100};
 if(k==='平移')return;
 if(k==='选择'||k==='橡皮'){sel=pick(x,y);if(sel){drag.dx=sel.x-x;drag.dy=sel.y-y;if(k==='橡皮'){doc.items.splice(doc.items.indexOf(sel),1);sel=null}}}
 else if(doc.items.length<3000)sel=add(k,x,y,drag.s);else{drag=null;say('已达 3000 个对象');return}
 dirty=true
};
cv.onpointermove=e=>{
 const d=drag;if(!d||d.id!==e.pointerId)return;let [x,y]=pos(e),[w,h]=dims[doc.base];
 if(d.k==='平移'){X=d.X+e.clientX-d.a;Y=d.Y+e.clientY-d.b}
 else if(d.k==='选择'&&sel){if(brush.position(sel)!==sel||['湖泊','河流'].includes(sel.k))brush.resetHabitat();sel.x=clamp(x+d.dx,0,w);sel.y=clamp(y+d.dy,0,h)}
 else if(Math.hypot(x-d.x,y-d.y)>(paths.includes(d.k)?8:32)*d.s){
 if(paths.includes(d.k)&&sel.points.length<2000)sel.points.push([(x-sel.x)/sel.s,(y-sel.y)/sel.s]);
 if(scatter.includes(d.k)&&doc.items.length<3000)sel=add(d.k,x,y,d.s);
 d.x=x;d.y=y
 }dirty=true
};
cv.onpointerup=cv.onpointercancel=e=>{if(drag?.id!==e.pointerId)return;if(sel?.points?.length===1)sel.points.push([120,0]);record(drag.old);drag=null};
cv.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY<0?1.15:1/1.15,e.offsetX,e.offsetY);$('info').textContent=doc.items.length+' 个对象 · '+Math.round(zoom*100)+'%'};
$('fit').onclick=()=>{fit();refresh()};$('plus').onclick=()=>{zoomBy(1.35);refresh()};$('minus').onclick=()=>{zoomBy(1/1.35);refresh()};
$('preview').onclick=()=>{preview=!preview;document.body.classList.toggle('preview',preview);$('preview').textContent=preview?'返回编辑':'预览'};
$('list').onchange=e=>{let i=+e.target.value;tool('选择');sel=doc.items[i];X=cv.width/2-sel.x*zoom;Y=cv.height/2-sel.y*zoom;refresh()};
$('remove').onclick=()=>{if(!sel)return;let s=snap();doc.items.splice(doc.items.indexOf(sel),1);sel=null;record(s)};
$('copy').onclick=()=>{if(!sel||doc.items.length>=3000)return;let s=snap();sel=JSON.parse(JSON.stringify(sel));sel.x=clamp(sel.x+45,0,dims[doc.base][0]);doc.items.push(sel);record(s)};
$('undo').onclick=()=>history(back,future);$('redo').onclick=()=>history(future,back);
for(let id of ['lighting','name','weather','season','power','scale'])$(id).onchange=e=>{let old=snap(),v=e.target.value;if(id==='scale'){if(sel)sel.s=Number(v)/100}else doc[id]=id==='power'?Number(v):v.trim()||doc.base;record(old)};
$('base').onchange=e=>{let k=e.target.value;if(!k)return;e.target.value='';let old=snap();create(k);ground();tool('选择');record(old)};
function download(blob,ext){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=doc.name+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('play').onclick=()=>{
 try{
  const d=WarMaps.prepare(doc).custom;
  try{localStorage.setItem('battle-map-v1',JSON.stringify(d))}catch{}
  say('在单机备战或联机房间选择「导入地图」载入下载的文件');
  download(new Blob([JSON.stringify(d)],{type:'application/json'}),'.json')
 }catch(e){say(e.message)}
};
$('save').onclick=()=>download(new Blob([snap()],{type:'application/json'}),'.json');
$('png').onclick=()=>{let prev=[cv.width,cv.height,X,Y,zoom];const [w,h]=dims[doc.base];X=Y=0;zoom=Math.min(1,3200/w);cv.width=w*zoom;cv.height=h*zoom;paint(clock/1000,true);cv.toBlob(b=>download(b,'.png'));[cv.width,cv.height,X,Y,zoom]=prev;dirty=true};
function valid(d){
 if(!d||d.lighting!==undefined&&!["original","dawn"].includes(d.lighting)||d.season!==undefined&&!['原景','春景','夏景','秋景','冬景'].includes(d.season)||d.version!==1||!Object.hasOwn(dims,d.base)||typeof d.name!=='string'||d.name.length>30||!Array.from($('weather').options).some(o=>o.value===d.weather)||!Number.isFinite(d.power)||d.power<0||d.power>100||!Array.isArray(d.items)||d.items.length>3000)return false;
 let n=0;
 return d.items.filter(o=>o?.k==='林地'||o?.k==='山丘').reduce((v,o)=>v+o.w*o.h*o.s**2,0)<=3500000&&d.items.every(o=>o&&(!['林地','山丘'].includes(o.k)||d.relief===true&&[o.w,o.h].every(n=>Number.isFinite(n)&&n>0&&n<=600))&&kinds.includes(o.k)&&[o.x,o.y,o.r,o.s].every(Number.isFinite)&&o.x>=0&&o.y>=0&&o.x<=dims[d.base][0]&&o.y<=dims[d.base][1]&&Math.abs(o.r)<=360&&o.s>=.25&&o.s<=3&&(!mines.includes(o.k)||Number.isInteger(o.amount)&&o.amount>0&&o.amount<=999999)&&(paths.includes(o.k)?Array.isArray(o.points)&&o.points.length>=2&&o.points.length<=2000&&(n+=o.points.length)<=100000&&o.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=30000)):o.points===undefined))
}
$('open').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>8e6)throw Error();let d=JSON.parse(await f.text());if(!valid(d))throw Error();let old=snap();reset(d);record(old);say('地图已载入')}catch{say('无法读取，请检查地图版本和文件内容')}e.target.value=''};
new ResizeObserver(()=>{cv.width=cv.clientWidth;cv.height=cv.clientHeight;fit();refresh()}).observe(cv);
try{let d=JSON.parse(localStorage.getItem(key));if(valid(d))doc=d}catch{}
if(!doc)create('洛邑示例');ground();tool('选择');requestAnimationFrame(tick)
})();
