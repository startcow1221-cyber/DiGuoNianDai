(()=>{
'use strict';
const $=id=>document.getElementById(id),cv=$('map'),c=cv.getContext('2d'),pi=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const groups={编辑:'选择 平移 橡皮',山川:'林地 山丘 河流 道路 石桥 山岩 湖泊',草木:'松树 阔叶 红枫 花丛 野草 芦苇',生灵:'鸟群 鹿 野兔 鱼群 渔船',物产:'金矿 银矿 铜矿 麦田 丰田',地标:'洛邑 虎牢关 村落 烽台 出生点',林下:'灌木 苔藓 碎石'};
const kinds=Object.values(groups).join(' ').split(' ').slice(3),paths=['河流','道路'],scatter=groups.草木.split(' '),mines=['金矿','银矿','铜矿','麦田','丰田'];
const dims={'洛邑示例':[2400,1500],'空白草原':[3328,1536],'双桥河谷':[3328,1536],'虎牢关':[6400,4800],'七雄争霸':[5400,5400],'九州逐鹿':[5400,5400]};
let terrain,regionKey,doc,bg,sel,mode='选择',drag,zoom=1,X=0,Y=0,clock=0,preview=false,back=[],future=[],dirty=true;
const key='zhanzhan-map-v1',snap=()=>JSON.stringify(doc),say=s=>$('hint').textContent=s;
const forms=new Map(),extraNature=['灌木','苔藓','碎石'];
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
function regions(){return (doc.period||'')+(doc.lighting||'original')+(doc.season||'原景')+JSON.stringify(doc.items.filter(o=>['林地','山丘'].includes(o.k)))}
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
  sites=mapBrush(g,doc.lighting==='dawn'?{...doc,items:doc.items.filter(o=>!o.decor&&o.k!=='林地')}:doc,terrain).ecology(w,h)
 }
 return soil
}
// Cache terrain independently of movable objects. Keep the original terrain resolution.
let litBase,source;
const sprites=new Map(),dawn=dawnPaint(91221);
// Bake scenery in map space, leaving the original terrain model for picking,
// navigation and habitat. Only a few foreground trees sway during playback.
let glades=[],canopyFront=[],corridors='',shoreTrees=[],shoreSignature='',canopyOccluders=new WeakMap();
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
// Preserve gameplay footprints separately from individually editable scenery.
let components=new Map(),drawPart;
function splitRegion(region){
 if(source!==bg)sunlit(...dims[doc.base]);
 const parts=components.get(region);
 if(!parts?.length){say('该区域没有可拆分的晨光素材');return}
 if(doc.items.length+parts.length>3000){say('拆分后超过对象上限，已保留原区域');return}
 const old=snap();
 region.separated=true;doc.items.push(...parts);sel=parts[0];record(old);
 say('已拆分 '+parts.length+' 个独立素材，地形范围保留')
}
function dawnRegions(g){
 components=new Map();
 const groups={山丘:[],林地:[]};
 for(const o of doc.items)if(o.k==='山丘'||o.k==='林地')groups[o.k].push(o);
 let owner=null;
 const [W,H]=dims[doc.base];
 function begin(region){
  owner=region;
  if(!owner)return true;
  if(owner.separated)return false;
  components.set(owner,[]);return true
 }
 function part(k,x,y,sw,sh,id){
  if(!owner)return;
  const m=g.getTransform(),u=(x*m.a+m.e)*W/bg.width,v=(y*m.d+m.f)*H/bg.height;
  if(u<0||u>W||v<0||v>H)return;
  components.get(owner).push({k,x:u,y:v,s:1,r:0,decor:true,sw:sw*m.a*W/bg.width,sh:sh*m.d*H/bg.height,id})
 }
 canopyFront=[];glades=[];
 corridors=passageKey();
 const blocked=passageTest();
 const snow=doc.season==='冬景',autumn=doc.season==='秋景';
 const pi2=2*pi;
 function face(points,color,line=0){
  g.beginPath();for(const p of points)g.lineTo(...p);
  if(line){g.lineWidth=line;g.strokeStyle=color;g.stroke()}
  else{g.closePath();g.fillStyle=color;g.fill()}
 }
 // A finite atlas of weathered outcrops. Height, cap tilt, joints and
 // erosion are baked once; the slope determines which edges catch the sun.
 function stone(id){
  const key='stone:'+id+snow;
  if(sprites.has(key))return sprites.get(key);
  const ctx=treeLayer(96,100),R=dawnPaint(17091+id*137).rand;
  const values=Float32Array.from({length:4096},()=>R()-.5);
  function noise(x,y){
   const i=Math.floor(x),j=Math.floor(y),k=(j&63)*64,l=((j+1)&63)*64;
   const a=i&63,b=(i+1)&63;
   x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
   return (values[k+a]*(1-x)+values[k+b]*x)*(1-y)+(values[l+a]*(1-x)+values[l+b]*x)*y
  }
  const img=ctx.createImageData(192,200),px=img.data,tilt=R()*.42-.21;
  const seam=R()*.55-.22,lean=R()*.42-.21,cap=.12+R()*.12;
  for(let j=0;j<200;j++)for(let i=0;i<192;i++){
   const x=i/94-1,y=j/192;
   const grain=noise(i*.23,j*.21),chips=noise(i*.076,j*.098);
   const u=x+lean*(.6-y)+noise(i*.023,j*.026)*.14+chips*.047;
   const v=y+tilt*x*.35+noise(i*.027,j*.032)*.045+grain*.012;
   const top=.067+.21*Math.max(0,Math.abs(u)-.21)+.025*Math.sin(u*8+id);
   const shoulder=.41+.55*y+.11*Math.sin(8*y+id)+.08*chips;
   if(v<top||Math.abs(u)>shoulder+noise(i*.04,j*.05)*.09||y>.97+chips*.05-.06*x*x)continue;
   const strata=v+.06*u+noise(i*.017,j*.028)*.08;
   const ledge=strata*6.3%1;
   const plane=u-seam+.18*v+noise(i*.02,j*.012)*.21;
   const crack=Math.abs(noise(u*5+v*1.9,v*2.1)+chips*.05);
   const face=v-cap*.79-.055*Math.abs(u)+tilt*u*.42+chips*.03;
   let L=face<0?(snow?235:176):plane<0?153-47*v-27*u:85-18*v;
   L+=noise(u*4+v*1.2,v*2)*47+chips*26+grain*17+R()*11-5;
   if(face>0){
    if(ledge<.058)L-=21;
    if(ledge>.96)L+=19;
    if(crack<.023&&chips>-.19)L-=39;
    else if(crack<.043)L+=12;
    if(plane<0&&plane>-.035)L+=27;
    if(plane>=0&&plane<.022)L-=19
   }
   if(v-top<.017||Math.abs(face)<.009)L+=21;
   const moss=noise(i*.042,j*.055)+grain*.43>(y>.76?.12:ledge<.14?.34:.57);
   if(!snow&&v>.62)L-=26*(v-.62);
   const k=(j*192+i)*4,warm=L>124?1:.32;
   px[k]=moss?L*.66:L+warm*21;
   px[k+1]=moss?L*.72:L+warm*4;
   px[k+2]=moss?L*.37:L-warm*28+(plane>0?8:0);
   px[k+3]=255
  }
  ctx.putImageData(img,0,0);sprites.set(key,ctx.canvas);return ctx.canvas
 }
 function slab(x,y,w,h,R){
  dawn.glow(g,x+w*.38,y+2,w*1.42,h*.22,'#191923cc');
  const id=Math.floor(R()*12);
  part(w<18?"碎岩":"岩壁",x,y,w,h,id);
  g.save();g.translate(x,y);g.transform(1,0,.12+.2*Math.sin(id*51+x),1,0,0);
  g.drawImage(stone(id),-w,-h,w*2,h*1.05);g.restore()
 }
 function scrub(x,y,s,R){
  const id=Math.floor(R()*6),key='scrub'+(snow?'snow':'')+id;
  part('灌木',x,y,s,s,id);
  if(!sprites.has(key)){
   const b=treeLayer(54,38),r=dawnPaint(444+key.charCodeAt(key.length-1)*33).rand;
   dawn.glow(b,28,31,25,6,'#17221dc8');
   for(let i=0;i<80;i++){
    const u=r()*39+7,v=29-r()*(20-Math.abs(u-26)*.63);
    b.fillStyle=(snow?['#3c5148','#748678','#d9e1d9','#fffdf0']:['#233c24','#465724','#869238','#d2bf54'])[i%4];
    b.beginPath();b.ellipse(u,v,1+r()*3,1+r(),r()*2-1,0,pi2);b.fill()
   }
   sprites.set(key,b.canvas)
  }
  g.drawImage(sprites.get(key),x-27*s,y-32*s,54*s,38*s)
 }

 function pine(x,y,s,i){
  const key='松树'+i;
  if(!sprites.has(key))sprites.set(key,dawn.pine(treeLayer,dawnPaint(658+i).rand));
  g.drawImage(sprites.get(key),x-44*s,y-127*s,88*s,132*s)
 }
 if(!terrain.tiger&&!terrain.seven)for(const [x,y,w,h] of terrain.ridges){
  if(!begin(groups.山丘.shift()))continue;
  const R=dawnPaint(331+Math.floor(x*31+y)).rand;
  g.save();g.translate(x,y);g.scale(w/145,h/85);
  dawn.glow(g,24,20,164,97,'#1b2728ee');
  dawn.glow(g,0,0,159,88,'#4d4938ff');
  for(const [offset,height,count] of [[-18,100,5],[12,74,6],[43,33,11]]){
   for(let i=0;i<count;i++){
    const f=(i+.33+R()*.34)/count*2-1,k=Math.sqrt(1-f*f);
    const u=f*135,v=offset*k+R()*10,sz=height*k*(.46+R()*.83);
    slab(u,v,(204/count)*(1.12+R()*.66),sz,R);
    if(R()<.26&&!snow){
     const scale=.17+R()*.2;
     part('松树',u-5,v-sz*.73,scale,scale,i%4);pine(u-5,v-sz*.73,scale,i%4)
    }
   }
  }
  for(let i=0;i<56;i++){
   const a=R()*pi,u=132*Math.cos(a),v=(44+R()*32)*Math.sin(a);
   dawn.glow(g,u,v,21,8,'#344824aa');
   if(i%4===1)scrub(u,v,.33+R()*.55,R);
   if(i%2===0)slab(u,v,4+R()*11,4+R()*9,R);
   if(i%11===0&&!snow){
    const scale=.28+R()*.31;
    part('松树',u,v,scale,scale,i%4);pine(u,v,scale,i%4)
   }
  }
  g.restore()
 }
 for(const [x,y,w,h] of terrain.woods){
  if(!begin(groups.林地.shift()))continue;
  const R=dawnPaint(Math.round(x*47+y)).rand,trees=[];
  dawn.glow(g,x,y,w*1.22,h*1.23,'#182e23ff');
  for(let j=0;j<Math.min(240,Math.ceil(w*h/318)+2);j++){
   const a=j*2.4+R()*.5,d=Math.sqrt(R()),u=x+Math.cos(a)*w*d,v=y+Math.sin(a)*h*d;
   const gap=Math.hypot((u-x)/w-.22,(v-y)/h-.02);
   const s=(.53+.61*R())*(1.15-.36*d),k=R()<.26?'松树':autumn&&R()<.37?'红枫':'阔叶';
   if(blocked(u,v)||blocked(u,v-32*s))continue;
   if(gap<.32||trees.some(a=>Math.hypot(a.x-u,(a.y-v)*1.26)<29*(s+a.s)*.65)){
    if(R()<.52)scrub(u,v,.29+R()*.48,R);
    continue
   }
   g.save();g.translate(u,v);g.rotate(.4);
   dawn.glow(g,35*s,0,64*s,18*s,'#182720bc');g.restore();
   if(R()<.47){
    face([[u-23,v+5],[u-11,v+2],[u+6,v+6]],'#594128',1.65);
    face([[u-11,v+2],[u-6,v-3]],'#664629',1)
   }
   if(d>.65)scrub(u-11,v+4,.24+R()*.58,R);
   dawn.glow(g,u+14,v+3,42*s,18*s,'#1a2b20dc');
   if(autumn)for(let n=0;n<16;n++){
    const xx=u+(R()-R())*47,yy=v+(R()-R())*19;
    face([[xx-2,yy],[xx,yy-1],[xx+2,yy+.5],[xx,yy+1]],n%3?'#c07024bf':'#ffbf45db')
   }
   trees.push({k,x:u,y:v,s,r:0})
  }
  glades.push([x+w*.22,y+h*.07,Math.min(w,210),Math.min(h,150)]);
  // Low vegetation at the drip line, kept separate from the trunk layout.
  const edgeRand=dawnPaint(378+Math.round(x+y)).rand;
  for(let j=0;j<28;j++){
   const alpha=edgeRand()*pi2,d=.76+edgeRand()*.33;
   const u=x+w*Math.cos(alpha)*d,v=y+h*Math.sin(alpha)*d;
   if(blocked(u,v))continue;
   scrub(u,v,.2+edgeRand()*.51,edgeRand)
  }
  trees.sort((a,b)=>a.y-b.y);
  for(const o of trees){
   part(o.k,o.x,o.y,o.s,o.s,0);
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
   const r=o.s*(.78+.089*i);
   g.drawImage(sprites.get(key),o.x-72*r,o.y-145*o.s,144*r,150*o.s)
  }
 }
 owner=null;
 drawPart=(o,t)=>{
  const {x,y,r,s,sw,sh,k,id}=o;
  if(['松树','阔叶','红枫'].includes(k)){
   draw({...o,decor:false,s:s*sh},t);return
  }
  c.save();c.translate(x,y);c.rotate(r*pi/180);c.scale(s,s);
  if(k==='灌木'){
   const key='scrub'+(snow?'snow':'')+id;
   if(!sprites.has(key))scrub(0,0,0,()=>id/6);
   c.drawImage(sprites.get(key),-27*sw,-32*sh,54*sw,38*sh)
  }else{
   dawn.glow(c,sw*.38,2,sw*1.42,sh*.22,'#191923cc');
   c.transform(1,0,.12+.2*Math.sin(id*51+x),1,0,0);
   c.drawImage(stone(id),-sw,-sh,2*sw,sh*1.05)
  }
  c.restore()
 };
}

// All light vectors use world axes; changing the camera does not move the sun.
const skies={
 dawn:{dx:.76,dy:.44,angle:.66,beam:'#ffe597',haze:'#ffe7b0',glint:'#fff4c8',spot:-49},
 sunset:{dx:-1.37,dy:.61,angle:2.76,beam:'#ffab3d',haze:'#ffa544',glint:'#ffcb66',spot:36},
 dusk:{dx:.95,dy:.57,angle:.48,beam:'#8eaafa',haze:'#899bdb',glint:'#ffd493',spot:64}
};
const sky=()=>skies[doc.period||'dawn'];
const artPeriod=()=>doc.lighting==='dawn'?(doc.period||'dawn'):doc.period;
const clarity=()=>doc.weather==='晴朗'?1:Math.max(.14,1-doc.power*.009);
function lightBase(g,w,h){
 if(doc.period){
  g.save();g.globalCompositeOperation='multiply';
  g.fillStyle=doc.period==='dusk'?'#425985':'#99826d';g.fillRect(0,0,w,h);
  g.globalCompositeOperation='screen';
  const wash=g.createLinearGradient(0,0,w*.2,h);
  wash.addColorStop(0,sky().haze+'42');wash.addColorStop(.7,sky().haze+'04');
  g.fillStyle=wash;g.fillRect(0,0,w,h);g.restore()
 }
}
function lamplight(g,t){
 if(doc.period!=='dusk')return;
 g.save();g.globalCompositeOperation='screen';
 const visibility=doc.weather==='雷雨'?.57:doc.weather==='阵雨'?.68:doc.weather==='小雨'?.82:doc.weather==='薄雾'?.74:1;
 for(const [x,y,k] of [[5,-23,.84],[-53,18,1],[51,14,.78]]){
  g.save();g.translate(x,y);g.scale(k,k);
  g.globalAlpha=visibility*(.9+.08*Math.sin(t*3+x));
  dawn.glow(g,0,7,49,17,'#ff8325a8');
  dawn.glow(g,0,5,24,7,'#ffbb48bf');
  dawn.glow(g,0,-10,35,16,'#ff761b66');
  for(const u of [-17,13]){
   dawn.glow(g,u,-12,14,10,'#ff8018db');
   dawn.glow(g,u,-12,7,6,'#ffbd36ff');
   g.fillStyle='#ffe89a';for(let i=-1;i<=1;i++)g.fillRect(u+i*3-1,-15,1.7,5.5)
  }
  g.restore()
 }
 g.restore()
}
function reflectedShore(g,o,t){
 const L=sky();g.save();g.beginPath();g.ellipse(0,0,105,62,0,0,2*pi);g.clip();
 const layer=dawnFX.reflection(o,shoreTrees,doc.season||'原景',artPeriod(),doc.weather);
 if(layer){
  const chop=doc.weather==='雷雨'?2.7:doc.weather==='阵雨'?1.95:doc.weather==='小雨'?1.3:doc.weather==='薄雾'?.48:.82;
  for(let y=-88;y<88;y+=3.5){
   const phase=t*1.45+y*.115+o.x*.012;
   const offset=Math.sin(phase)*chop+Math.sin(phase*.53+1.3)*chop*.37;
   g.globalAlpha=doc.period==='dusk'?.43:.49;
   g.drawImage(layer.canvas,0,(y+88)*2,528,7,-132+offset,y,264,3.5)
  }
 }
 // Boat lanterns cast short, broken gold streaks into the water. Resolve
 // each reflection in lake-local coordinates so both objects may transform.
 if(doc.period==='dusk')for(const boat of doc.items){
  if(boat.k!=='渔船')continue;
  const dx=(boat.x-o.x)/o.s,dy=(boat.y-o.y)/o.s,cs=Math.cos(o.r*pi/180),sn=Math.sin(o.r*pi/180);
  const a=(boat.r-o.r)*pi/180,scale=boat.s/(1.15*o.s);
  const bx=dx*cs+dy*sn+(-9*Math.cos(a)-9*Math.sin(a))*scale;
  const by=dy*cs-dx*sn+(-9*Math.sin(a)+9*Math.cos(a))*scale;
  if(bx*bx/(105*105)+by*by/(62*62)>1)continue;
  const lampScale=Math.max(.65,Math.min(1.7,boat.s/(1.15*o.s)));
  g.save();g.globalCompositeOperation='screen';
  for(let j=0;j<9;j++){
   const y=by+4+j*2.1,phase=t*2.2+j*.91+boat.x*.04;
   const spread=(j%4)*2.4+Math.abs(Math.sin(phase))*3,x=bx+Math.sin(phase*.57)*spread;
   g.globalAlpha=(.56+.44*clarity())*(.56+.36*Math.max(0,Math.sin(phase)));
   g.strokeStyle=j%3?'#ffc96a9e':'#fff0b6c8';g.lineWidth=(.45+j%3*.2)*lampScale;
   g.beginPath();g.moveTo(x-2.4*lampScale,y);g.quadraticCurveTo(x,y+Math.sin(phase)*.55,x+2.4*lampScale,y);g.stroke()
  }
  dawn.glow(g,bx,by+10,8*lampScale,2.5*lampScale,'#ffb93f6e');g.restore()
 }
 g.globalCompositeOperation='screen';
 for(let j=0;j<54;j++){
  const y=(j*37%111)-59,x=L.spot+Math.sin(j*61)*(.16*(y+61)+4)+Math.sin(t*1.5+j)*2;
  const len=2+(j%9)*1.32,phase=t*1.6+j*.73;
  g.globalAlpha=clarity()*(.48+.4*Math.sin(phase));
  g.strokeStyle=doc.period==='dusk'?'#b5c7f0bd':doc.period==='sunset'?'#ffd07bdc':'#edf4d5bd';
  g.lineWidth=.38+j%3*.19;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+len*.42,y+Math.sin(phase)*.8,x+len,y+Math.sin(phase*.8)*.45);g.stroke();
  if(j%7===0)dawn.glow(g,x,y,2,.48,L.glint+'84')
 }
 g.restore()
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
 out.lineJoin=out.lineCap='round';out.imageSmoothingQuality='low';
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
  // Broken patches of damp humus and exposed mineral soil.
  const patches=[];
  for(let j=0;j<7;j++){
   const b=treeLayer(165,90),wet=j%2===0;
   for(let i=0;i<170;i++){
    const u=R()-R(),v=R()-R(),x=82+u*64,y=45+v*32;
    dawn.glow(b,x,y,4+R()*19,2+R()*9,wet?'#26473533':'#85542836');
    if(i%3===0){
     b.fillStyle=i%2?'#563f2891':'#ebc27b99';
     b.beginPath();b.ellipse(x,y,1+R()*2,.4+R(),u,0,pi*2);b.fill()
    }
   }
   patches.push(b.canvas)
  }
  for(let j=0;j<Math.min(1750,w*h/4800);j++){
   const x=R()*w,y=R()*h;
   if(terrain.type(x,y)!=='grass')continue;
   out.save();out.translate(x,y);out.rotate(R()*.86-.28);
   const s=.39+R()*.87;out.scale(s,s);out.drawImage(patches[j%7],-82,-45,165,90);out.restore()
  }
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
   if(i%6===0)for(let n=0;n<6;n++){
    const x=8+R()*23,y=5+R()*9;
    g.strokeStyle='#50632b';g.beginPath();g.moveTo(x+2,19);g.lineTo(x,y);g.stroke();
    g.fillStyle=n%3?'#fff6cc':'#ed8d31';g.beginPath();g.arc(x,y,1.6,0,2*pi);g.fill()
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
 lightBase(out,bg.width,bg.height);source=bg;return litBase
}
function treeLayer(w,h){
 const el=document.createElement('canvas');el.width=w*2;el.height=h*2;
 const g=el.getContext('2d',{willReadFrequently:true});g.scale(2,2);g.lineCap=g.lineJoin='round';return g
}
// Object-local rendering: caches have bounded sizes even on large custom maps.
const dawnFX=(()=>{
 let fishing,stream,reflections=new WeakMap();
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
 function reflection(o,trees,season,period,weather){
  const signature=[o.x,o.y,o.r,o.s,season,period,weather,...trees.map(v=>[v.k,v.x,v.y,v.r,v.s,v.form].join(','))].join('|');
  const old=reflections.get(o);if(old?.signature===signature)return old.layer;
  const layer=treeLayer(264,176),g=layer;g.save();g.translate(132,88);g.beginPath();g.ellipse(0,0,105,62,0,0,2*pi);g.clip();
  const cs=Math.cos(o.r*pi/180),sn=Math.sin(o.r*pi/180);
  for(const tree of trees){
   const dx=(tree.x-o.x)/o.s,dy=(tree.y-o.y)/o.s;
   const x=dx*cs+dy*sn,y=dy*cs-dx*sn;
   if(Math.abs(x)>128||y>0||y<-120)continue;
   const bank=-67*Math.sqrt(Math.max(0,1-(x/115)**2));if(Math.abs(y-bank)>36)continue;
   g.save();g.translate(x,bank-4);g.scale(1/o.s,-.62/o.s);g.globalAlpha=.57;
   NatureArt.draw(g,{...tree,x:0,y:0,r:tree.r-o.r},0,season,period,weather);g.restore()
  }
  g.restore();reflections.set(o,{signature,layer});return layer
 }
 function resetReflections(){reflections=new WeakMap()}
 let rockShade;
 function rockShadow(g){
  const weather=doc.weather==='雷雨'?.5:doc.weather==='阵雨'?.64:doc.weather==='小雨'?.75:doc.weather==='薄雾'?.7:1;
  if(!rockShade){
   rockShade=treeLayer(196,50);const shade=rockShade.createRadialGradient(108,18,3,108,18,82);
   shade.addColorStop(0,'#111a195d');shade.addColorStop(.4,'#17221e42');shade.addColorStop(1,'#17221e00');
   rockShade.fillStyle=shade;rockShade.beginPath();rockShade.ellipse(108,18,84,17,.12,0,2*pi);rockShade.fill();
   rockShade.fillStyle='#111a1949';rockShade.beginPath();rockShade.ellipse(97,13,54,10,.1,0,2*pi);rockShade.fill()
  }
  g.save();g.globalAlpha=weather;g.drawImage(rockShade.canvas,-98,-25,196,50);g.restore()
 }
 function boat(t,o){
  const boatLayer=sprites.get('litBoat')||treeLayer(172,164);
  sprites.set('litBoat',boatLayer);
  boatLayer.clearRect(0,0,172,164);boatLayer.save();boatLayer.translate(86,92);
  fishing??=dawn.fishing(boatLayer,{items:[],season:'秋景',weather:'晴朗',power:50},treeLayer,dawn.breeze);
  fishing({x:0,y:0,k:'渔船',r:0,s:1.15},t,waterMask(o));
  boatLayer.restore();
  if(doc.period){
   boatLayer.save();boatLayer.globalCompositeOperation='source-atop';
   boatLayer.fillStyle=doc.period==='dusk'?'#13275396':'#b750032b';boatLayer.fillRect(0,0,172,164);boatLayer.restore()
  }
  c.drawImage(boatLayer.canvas,-86,-92,172,164);
  if(doc.period==='dusk'){
   dawn.glow(c,-9,-9,10,10,'#ff8a16cc');dawn.glow(c,-9,-9,3,4,'#fff59aff')
  }
 }
 function village(g,t,smoke){
  const season=doc.season||'原景',baseKey=season+'/'+doc.period;
  if(!villages.has(baseKey)){
   const ctx=treeLayer(248,168),v={x:0,y:0,s:1,r:0,k:'村落',smoke:false};
   ctx.translate(124,104);
   mapBrush(ctx,{items:[v],season,period:doc.period,weather:'晴朗',power:50}).draw(v,0);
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
   villages.set(baseKey,ctx.canvas)
  }
  const id='houses/'+season+'/'+doc.period;
  if(!villages.has(id)){
   const v=treeLayer(248,168);v.drawImage(villages.get(baseKey),0,0,248,168);
   if(doc.period){v.globalCompositeOperation='source-atop';v.fillStyle=doc.period==='dusk'?'#102049a6':'#9c400529';v.fillRect(0,0,248,168)}
   villages.set(id,v.canvas)
  }
  g.drawImage(villages.get(id),-124,-104,248,168);
  lamplight(g,t);if(smoke===false)return;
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
  const tint=doc.period==='dusk'?['#111d30','#293852','#53647b','#1d3a59','#172d3d']:doc.period==='sunset'?['#162b2d','#26464e','#41646b','#1c4a61','#203b3b']:null;
  for(const [a,col] of [[0,'#293e3a'],[.21,'#586e74'],[.42,'#92b3c5'],[.77,'#35799e'],[1,'#427870']])depth.addColorStop(a,tint?tint.shift():col);
  g.fillStyle=depth;g.fillRect(0,0,264,176);
  for(let y=10;y<86;y+=.5){
   for(let x=0;x<264;x+=6){
    const u=x+Math.sin(y*2+x*.1)*3+R()*4;
    const band=Math.max(0,1-Math.abs(u-(132+sky().spot))/(8+y*.38));
    g.globalAlpha=(1-y/86)*(.33+R()*.62)*(doc.period?(.42+.48*band):1);
    if(doc.period==='sunset')g.fillStyle=band>.48?'#ffd080':band>.18?'#ad8e5d':Math.sin(u*.09+y*.04)>.31?'#284951':'#3b5d64';
    else if(doc.period==='dusk')g.fillStyle=band>.48?'#dfb66b':band>.18?'#77859a':Math.sin(u*.09+y*.04)>.31?'#1b3144':'#38536b';
    else g.fillStyle=Math.sin(u*.09+y*.04)>.31?'#273f37':'#bfaa77';
    g.fillRect(u,y,7+R()*4,.85)
   }
  }
  g.globalAlpha=1;wavelets(g,264,176,2150,R);
  for(let i=0;i<215;i++){
   const y=24+R()*70,x=132+sky().spot+(R()-R())*(y-8)*.51;
   dawn.glow(g,x,y,2+R()*12,.45+R(),doc.period==='dusk'?(i%3?'#8fb7e596':'#ffd486d1'):doc.period==='sunset'?(i%3?'#d2b2629a':'#ffcc64e0'):(i%3?'#ffad498e':'#fffbdccc'))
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
  if(doc.period){g.globalAlpha=.45;trail(points,doc.period==='dusk'?'#132657':'#91522b',69)}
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
  ctx.putImageData(pixels,0,0);
  if(doc.period&&kind!=='湖泊'){
   ctx.save();ctx.globalCompositeOperation='source-atop';
   ctx.fillStyle=doc.period==='dusk'?'#132c59a8':'#8937024f';ctx.fillRect(0,0,w,h);ctx.restore()
  }
  reliefCache.set(src,canvas);return canvas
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
  g.save();g.globalAlpha=.92;trail(points,patterns.get(earth),52);
  g.globalAlpha=.26;trail(points,'#e5b987',35);trail(points,'#785141',24);trail(points,'#c99971',20);g.restore();
  if(doc.season==='冬景')return;
  if(!sprites.has('wetLoam')){
   const tile=treeLayer(379,287),R=dawnPaint(837).rand;
   for(let n=0;n<92;n++){
    const x=R()*310+34,y=R()*255+16,w=4+R()**2*27,h=1+R()*5;
    dawn.glow(tile,x,y,w*1.38,h*2,'#4b382bdd');
    if(n%3===0)continue;
    const sky=tile.createLinearGradient(x,y-h,x,y+h);
    sky.addColorStop(0,'#5a676ca1');sky.addColorStop(.56,'#abc6c7ca');sky.addColorStop(1,'#ffdea49e');
    tile.fillStyle=sky;tile.beginPath();
    for(let j=0;j<30;j++){
     const a=j*Math.PI/15,d=.72+R()*.29+.14*Math.sin(4*a+n);
     tile.lineTo(x+w*d*Math.cos(a),y+h*d*Math.sin(a))
    }
    tile.fill();
    for(let j=0;j<5;j++){
     tile.fillStyle=j===0?'#fff1c0e8':'#fff0be72';
     tile.fillRect(x-w*.6+R()*w*.8,y+h*(R()-.5),w*R()*.64,.37+R()*.54)
    }
   }
   const pat=g.createPattern(tile.canvas,'repeat');
   pat.setTransform(new DOMMatrix().scale(.5));sprites.set('wetLoam',pat)
  }
  trail(points,sprites.get('wetLoam'),43);
  if(doc.period)trail(points,doc.period==='dusk'?'#18295699':'#97410940',50)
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
 return {boat,village,lake,sparkle,river,relief,road,fauna,reflection,resetReflections,rockShadow}
})();

// Season-specific furrows, new shoots and snow pockets. Local to an editor plot.
function seasonalField(o){
 const winter=doc.season==='冬景',spring=doc.season==='春景';
 const key='plot/'+doc.period+o.k+'/'+doc.season;
 if(!sprites.has(key)){
  const g=treeLayer(158,104),R=dawnPaint(o.k==='丰田'?915:612).rand;
  g.translate(79,52);
  const bend=x=>Math.sin(x*.051)*2+x*(o.k==='丰田'?.04:-.04);
  function line(x,y,u,v,w,col){
   g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  g.beginPath();
  for(const side of [1,-1])for(let i=-16;i<=16;i++){
   const x=i*side*(4+side*.12);
   g.lineTo(x,bend(x)+side*36+R()*2)
  }
  g.closePath();g.fillStyle='#64452d';g.fill();g.strokeStyle='#9e8352';g.lineWidth=3;g.stroke();g.clip();
  for(let j=-6;j<=6;j++){
   for(let y=-39;y<40;y++){
    const a=j*10+y*.087+Math.sin(y*.15+j)*.65,b=y+bend(a);
    const x=a+R()*6-3;
    line(a,b,a+.1,b+1,8,winter?'#adbabe':spring?'#886741':'#68722e');
    line(x,b,x+2,b-1,2,R()>.45?'#ffeeb944':'#3b271b4d');
    if(winter){
     line(a-2,b,a+R()*4,b-.6,4+R()*3,R()>.35?'#f6f6e7':'#e1ebec');
     if(R()<.22)line(x,b,x+R()*2,b-R()*6,.83,'#87603a')
    }else{
     const h=R()*5+(spring?3:10);
     line(x,b,x+2,b-h,1.6,spring?'#61782b':'#3b591c');
     line(x,b,x-2,b-h*.74,1.1,R()<.6?'#b0c444':'#e6df79');
     if(!spring)line(x+2,b-h,x+3,b-h-3,1.4,'#e8df83')
    }
   }
  }
  if(doc.period){
   g.globalCompositeOperation='source-atop';g.fillStyle=doc.period==='dusk'?'#132c59a8':'#8937024f';g.fillRect(-79,-52,158,104)
  }
  sprites.set(key,g.canvas)
 }
 c.save();c.translate(o.x,o.y);c.rotate(o.r*pi/180);c.scale(o.s,o.s);
 c.drawImage(sprites.get(key),-79,-52,158,104);c.restore()
}
// Reuse local masks. The crown and its light sample share wind and rotation.
const lightTile=treeLayer(240,240);
function maskTree(o,t){
 const g=lightTile;g.clearRect(0,0,240,240);g.save();
 g.translate(120,160);g.translate(-o.x/o.s,-o.y/o.s);
 g.scale(1/o.s,1/o.s);
 NatureArt.draw(g,o,t,doc.season||'原景',artPeriod(),doc.weather);g.restore();return g
}
function leafLight(o,t){
 const g=maskTree(o,t),L=sky(),night=doc.period==='dusk';
 g.save();g.globalCompositeOperation='source-in';
 const grad=g.createLinearGradient(120-50*L.dx,42,120+24*L.dx,139);
 grad.addColorStop(0,night?'#93caff':'#ffcf55');grad.addColorStop(.72,'#ffb33200');
 g.fillStyle=grad;g.fillRect(0,0,240,240);g.restore();
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=clarity()*(night?.16:.34);
 c.drawImage(g.canvas,o.x-120*o.s,o.y-160*o.s,240*o.s,240*o.s);c.restore()
}
function canopyLight(items,t){
 const sun=doc.weather==='晴朗'?1:Math.max(.15,1-doc.power*.009);
 const beam='shaft/'+doc.period;
 if(!sprites.has(beam)){
  const g=treeLayer(210,146),R=dawnPaint(32).rand;
  g.translate(94,73);g.rotate(sky().angle);
  dawn.glow(g,0,0,101,34,sky().beam+'76');
  for(let j=0;j<18;j++)dawn.glow(g,R()*46-20,R()*47-24,68,1+R()*4,sky().beam+'7f');
  sprites.set(beam,g.canvas)
 }
 for(const o of items){
  if(o.form===undefined||!NatureArt.tree(o.k))continue;
  const {x,y,s}=o,pad=205*s*zoom;
  if(x*zoom+X<-pad||x*zoom+X>cv.width+pad||y*zoom+Y<-pad||y*zoom+Y>cv.height+pad)continue;
  const phase=x*.019+y*.024;
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=sun*(doc.period==='dusk'?.21:.75+.23*Math.cos(phase));
  const g=lightTile;g.clearRect(0,0,240,240);g.save();
  const a=o.r*pi/180;
  g.drawImage(sprites.get(beam),10+55*Math.sin(a)-4*Math.sin(t*.45+phase),71-55*Math.cos(a),210,146);
  g.globalCompositeOperation='destination-out';
  g.translate(120-x/s,160-y/s);g.scale(1/s,1/s);
  for(const other of canopyOccluders.get(o)||[o])if(Math.abs(other.x-x)<120*(s+other.s)&&Math.abs(other.y-y)<150*(s+other.s))
   NatureArt.draw(g,other,t,doc.season||'原景',artPeriod(),doc.weather);
  g.restore();c.drawImage(g.canvas,x-120*s,y-160*s,240*s,240*s);c.restore()
 }
}
function draw(o,t){
 if(doc.lighting==='dawn'&&(o.k==='麦田'||o.k==='丰田')&&['冬景','春景','夏景'].includes(doc.season))return seasonalField(o);

 if(o.form!==undefined){
  const pad=160*o.s*zoom;
  if(o.x*zoom+X+pad>=0&&o.y*zoom+Y+pad>=0&&o.x*zoom+X-pad<cv.width&&o.y*zoom+Y-pad<cv.height)
  {
   if(doc.lighting==='dawn'&&o.k==='山岩'){
    c.save();c.translate(o.x,o.y);c.rotate(o.r*pi/180);c.scale(o.s,o.s);dawnFX.rockShadow(c);c.restore()
   }
   if(doc.lighting==='dawn'){
    const sunLevel=doc.weather==='晴朗'?1:Math.max(.15,1-doc.power*.009);
    NatureArt.project(c,o,t,doc.season||'原景',sunLevel,sky(),artPeriod(),doc.weather)
   }
   NatureArt.draw(c,o,t,doc.season||'原景',artPeriod(),doc.weather);
   if(doc.lighting==='dawn'&&NatureArt.tree(o.k))leafLight(o,t)
  }
  return
 }
 if(o.decor){
  if(doc.lighting==='dawn')drawPart(o,t);
  return
 }
 if(doc.lighting==='dawn'&&['村落','渔船','湖泊'].includes(o.k)){
  const {x,y,s,r,k}=o;
  if((x+180*s)*zoom+X<0||(x-180*s)*zoom+X>cv.width||(y+180*s)*zoom+Y<0||(y-180*s)*zoom+Y>cv.height)return;
  if(k==='湖泊')brush.draw(o,t);
  c.save();c.translate(x,y);c.rotate(r*pi/180);
  if(k==='渔船'){
   c.scale(s/1.15,s/1.15);dawnFX.boat(t+x*.007+y*.003,o)
  }else{
   c.scale(s,s);
   if(k==='湖泊')reflectedShore(c,o,t);
   else dawnFX.village(c,t+x*.015,o.smoke)
  }
  c.restore();return
 }
 if(doc.lighting==='dawn'&&o.k==='山岩'&&doc.period){
  c.save();c.translate(o.x,o.y);c.rotate(o.r*pi/180);c.scale(o.s,o.s);
  dawnFX.rockShadow(c);c.restore();brush.draw(o,t);return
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
// Small translucent patches move at different rates while remaining
// anchored to the clearing. A cached mask limits per-frame work.
function lightGaps(t){
 if(!sprites.has('leafLight')){
  const b=treeLayer(208,98),R=dawnPaint(920).rand;
  for(let j=0;j<6;j++){
   const y=R()*72+13;
   dawn.glow(b,104,y,94,6+R()*6,'#ffe3801d');
   for(let n=0;n<20;n++)dawn.glow(b,16+R()*174,y+R()*14-7,1+R()*8,1.2+R()*2.6,'#ffdc7194')
  }
  sprites.set('leafLight',b.canvas)
 }
 c.save();c.globalCompositeOperation='screen';
 const sun=clarity()*(doc.period==='dusk'?.18:1);
 for(const [x,y,w,h] of glades){
  if((x+w)*zoom+X<0||(x-w)*zoom+X>cv.width||(y+h)*zoom+Y<0||(y-h)*zoom+Y>cv.height)continue;
  c.save();c.translate(x,y);c.rotate(.39);
  const p=t*1.3+x*.007;
  c.globalAlpha=sun*(.49+.11*Math.sin(p));
  c.drawImage(sprites.get('leafLight'),-w*.85+Math.sin(p)*3,-h*.38+Math.cos(p)*2,w*1.55,h*.92);
  c.globalAlpha=sun*.73;
  dawn.glow(c,-w*.61,-h*.38,w*1.33,13,'#ffcb5b4d');
  dawn.glow(c,-w*.43,-h*.33,w*.94,5.8,'#ffe29a36');c.restore()
 }
 c.restore()
}
function morningLight(t,w,h){
 const strength=doc.weather==='晴朗'?1:1-doc.power*.008;
 c.save();c.globalCompositeOperation='screen';
 c.globalAlpha=strength*.78;
 dawn.glow(c,doc.period==='sunset'?w:0,0,w*.67,h*.73,sky().haze+'48');
 const size=Math.min(w,h);
 c.rotate(doc.period==='sunset'?-.39:.39);
 for(let j=-4;j<14;j++){
  const x=w*(.11+.064*j+.09*Math.sin(19*j)),y=size*(j*.105+.035*Math.sin(j*47)+.003*Math.sin(t*.5+j));
  const len=size*(.24+.12*Math.cos(j*27));
  dawn.glow(c,x,y,len*1.4,size*.038,sky().beam+'25');
  dawn.glow(c,x,y,len,size*.009,sky().beam+'41');
  dawn.glow(c,x,y+size*.014,len*.76,size*.003,sky().beam+'31')
 }
 c.restore()
}

const priority=o=>brush.priority(o);
function paint(t,exporting=false){
 const [w,h]=dims[doc.base];c.clearRect(0,0,cv.width,cv.height);c.save();c.translate(X,Y);c.scale(zoom,zoom);c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(doc.lighting==="dawn"?sunlit(w,h):bg,0,0,w,h);
 c.drawImage(soilLayer(w,h),0,0,w,h);
 brush.groundLife(sites,t,{x:X,y:Y,zoom},cv.width,cv.height);
 c.lineJoin=c.lineCap='round';
 if(doc.lighting==='dawn'){lightGaps(t);for(const o of canopyFront)draw(o,t)}
 const ordered=doc.items.slice().sort((a,b)=>priority(a)-priority(b)||a.y-b.y);
 const nextShore=ordered.filter(o=>o.form!==undefined&&NatureArt.tree(o.k));
 const nextSignature=nextShore.map(o=>[o.k,o.x,o.y,o.s,o.r,o.form].join(',')).join('|');
 if(nextSignature!==shoreSignature){
  shoreSignature=nextSignature;dawnFX.resetReflections();canopyOccluders=new WeakMap();
  const size=320,cells=new Map(),key=(x,y)=>Math.floor(x/size)+','+Math.floor(y/size);
  for(const tree of nextShore){const id=key(tree.x,tree.y);if(!cells.has(id))cells.set(id,[]);cells.get(id).push(tree)}
  for(const tree of nextShore){
   const cx=Math.floor(tree.x/size),cy=Math.floor(tree.y/size),near=[];
   for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++)near.push(...(cells.get((cx+ox)+','+(cy+oy))||[]));
   canopyOccluders.set(tree,near)
  }
 }
 shoreTrees=nextShore;
 for(const o of ordered)if(priority(o)<=3)draw(o,t);
 if(doc.lighting==='dawn')canopyLight(ordered,t);
 for(const o of ordered)if(priority(o)>3){
  draw(o,t);
  if(doc.lighting==='dawn'&&o.k==='山岩'&&o.form!==undefined&&
    Math.abs(o.x*zoom+X-cv.width/2)<cv.width/2+130*o.s*zoom&&
    Math.abs(o.y*zoom+Y-cv.height/2)<cv.height/2+155*o.s*zoom){
   c.save();c.translate(o.x,o.y);c.rotate(o.r*pi/180);c.scale(o.s,o.s);
   c.globalAlpha=(doc.weather==='薄雾'?1:.46)*(.7+.3*Math.sin(t*.39+o.x));
   dawn.glow(c,Math.sin(t*.3+o.y)*10,-19,107,21,sky().haze+'65');c.restore()
  }
 }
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
 dirty=true;$('lighting').value=doc.period||doc.lighting||'original';$('name').value=doc.name;$('season').value=doc.season||'原景';$('weather').value=doc.weather;$('power').value=doc.power;
 $('title').textContent=doc.base+' · '+dims[doc.base].join('×');
 $('desc').textContent=Object.keys(dims).indexOf(doc.base)<2?'可编辑场景 · 本地草稿':'原版山川 · 选中林地和山丘可调整';
 $('selected').textContent=sel?sel.k+habitat(sel):'笔刷 · '+mode;$('copy').disabled=$('remove').disabled=!sel;
 $('undo').disabled=!back.length;$('redo').disabled=!future.length;
 $('props').replaceChildren();
 if(sel&&sel.w&&!sel.separated&&doc.lighting==='dawn'&&!(sel.k==='山丘'&&(terrain.tiger||terrain.seven))){
  const button=document.createElement('button');
  button.id='splitRegion';button.textContent='拆分素材';button.onclick=()=>splitRegion(sel);
  $('props').append(button)
 }
 if(sel){$('scale').value=sel.s*100;
 for(let [key,title,min,max] of [['x','横坐标',0,dims[doc.base][0]],['y','纵坐标',0,dims[doc.base][1]],['r','旋转',-360,360],['w','半宽',5,600],['h','半高',5,600],['amount','储量',1,999999]]){
 if(!(key in sel)||key==='r'&&(sel.points||sel.w))continue;
 let label=document.createElement('label'),el=document.createElement('input');el.type='number';el.value=sel[key];el.min=min;el.max=max;label.append(title,el);$('props').append(label);
 el.onchange=()=>{const old=snap();sel[key]=clamp(Math.round(Number(el.value)),min,max);record(old)}
 }}
 const kind=sel?sel.k:mode;
 if(!sel?.decor&&NatureArt.has(kind)){
  const label=document.createElement('label'),pick=document.createElement('select');
  pick.id='natureForm';label.append('造型',pick);
  if(sel&&sel.form===undefined)pick.add(new Option('原款',''));
  NatureArt.variants[kind].forEach((name,i)=>pick.add(new Option((i+1)+' · '+name,String(i))));
  pick.value=sel?String(sel.form??''):String(forms.get(kind)??0);
  pick.onchange=()=>{
   if(pick.value==='')return;
   forms.set(kind,+pick.value);
   if(sel){const old=snap();sel.form=+pick.value;record(old)}
  };
  $('props').append(label)
 }
 $('list').replaceChildren(...doc.items.map((o,i)=>new Option((i+1)+' · '+o.k+(o.form!==undefined?' · '+NatureArt.variants[o.k][o.form]:''),i,false,o===sel)).reverse());if(!sel)$('list').selectedIndex=-1;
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
function reset(data){source=null;const prev=doc?.base;doc=data;brush=mapBrush(c,doc,terrain,dawnFX);sel=null;if(prev!==doc.base||!bg)ground();record(snap())}
function history(a,b){if(a.length){b.push(snap());reset(JSON.parse(a.pop()))}}
function tool(k){sel=null;mode=k;$('scale').value=100;for(let e of $('tools').querySelectorAll('button'))e.classList.toggle('on',e.textContent===k);say(k==='选择'?'点选并拖动对象，右键平移':k==='平移'?'拖动画布':k==='橡皮'?'点击删除对象':paths.includes(k)||scatter.includes(k)?'拖动绘制'+k:'点击放置'+k);refresh()}
for(let [g,str] of Object.entries(groups)){let h=document.createElement('h2');h.textContent=g;$('tools').append(h);for(let k of str.split(' ')){let b=document.createElement('button');b.textContent=k;b.onclick=()=>tool(k);$('tools').append(b)}}
function pos(e){const [w,h]=dims[doc.base];return [clamp(Math.round((e.offsetX-X)/zoom),0,w),clamp(Math.round((e.offsetY-Y)/zoom),0,h)]}
function pick(x,y){
 let target=null,best=Infinity;
 for(let o of doc.items){if(o.decor&&doc.lighting!=='dawn')continue;const at=brush.position(o);let d=Math.hypot(x-at.x,y-at.y),radius=(o.w||{洛邑:250,虎牢关:190,山岩:90,湖泊:110,村落:85,石桥:65}[o.k]||40)*o.s;
 if(o.points){for(let i=1;i<o.points.length;i++){let [a,b]=o.points[i-1],[u,v]=o.points[i];u-=a;v-=b;let m=(x-o.x)/o.s-a,n=(y-o.y)/o.s-b,f=clamp((m*u+n*v)/(u*u+v*v||1),0,1);d=Math.min(d,Math.hypot(m-u*f,n-v*f)*o.s)}d+=10;radius+=20*o.s}
 if(o.form!==undefined){
  const h=NatureArt.tree(o.k)?56:o.k==='山岩'?29:8;
  d=Math.min(d,Math.hypot(x-o.x-h*o.s*Math.sin(o.r*pi/180),y-o.y+h*o.s*Math.cos(o.r*pi/180)));
  radius=o.s*(h>10?40:22)
 }
 if(o.decor)radius=o.s*(o.k==='灌木'?20*o.sw:o.k==='碎岩'||o.k==='岩壁'?o.sw:30*o.sw);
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
 else if(doc.items.length<3000){sel=add(k,x,y,drag.s);if(NatureArt.has(k))sel.form=forms.get(k)??0}else{drag=null;say('已达 3000 个对象');return}
 dirty=true
};
cv.onpointermove=e=>{
 const d=drag;if(!d||d.id!==e.pointerId)return;let [x,y]=pos(e),[w,h]=dims[doc.base];
 if(d.k==='平移'){X=d.X+e.clientX-d.a;Y=d.Y+e.clientY-d.b}
 else if(d.k==='选择'&&sel){if(brush.position(sel)!==sel||['湖泊','河流'].includes(sel.k))brush.resetHabitat();sel.x=clamp(x+d.dx,0,w);sel.y=clamp(y+d.dy,0,h)}
 else if(Math.hypot(x-d.x,y-d.y)>(paths.includes(d.k)?8:32)*d.s){
 if(paths.includes(d.k)&&sel.points.length<2000)sel.points.push([(x-sel.x)/sel.s,(y-sel.y)/sel.s]);
 if(scatter.includes(d.k)&&doc.items.length<3000){sel=add(d.k,x,y,d.s);if(NatureArt.has(d.k))sel.form=forms.get(d.k)??0}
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
for(let id of ['lighting','name','weather','season','power','scale'])$(id).onchange=e=>{let old=snap(),v=e.target.value;if(id==='lighting'){delete doc.period;doc.lighting=v;if(v==='sunset'||v==='dusk'){doc.period=v;doc.lighting='dawn'}}else if(id==='scale'){if(sel)sel.s=Number(v)/100}else doc[id]=id==='power'?Number(v):v.trim()||doc.base;record(old)};
$('base').onchange=e=>{let k=e.target.value;if(!k)return;e.target.value='';let old=snap();create(k);ground();tool('选择');record(old)};
function download(blob,ext){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=doc.name+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('play').onclick=()=>{
 try{
  const d=WarMaps.prepare({...doc,items:doc.items.filter(o=>!o.decor&&!extraNature.includes(o.k))}).custom;
  try{localStorage.setItem('battle-map-v1',JSON.stringify(d))}catch{}
  say('在单机备战或联机房间选择「导入地图」载入下载的文件');
  download(new Blob([JSON.stringify(d)],{type:'application/json'}),'.json')
 }catch(e){say(e.message)}
};
$('save').onclick=()=>download(new Blob([snap()],{type:'application/json'}),'.json');
$('png').onclick=()=>{let prev=[cv.width,cv.height,X,Y,zoom];const [w,h]=dims[doc.base];X=Y=0;zoom=Math.min(1,3200/w);cv.width=w*zoom;cv.height=h*zoom;paint(clock/1000,true);cv.toBlob(b=>download(b,'.png'));[cv.width,cv.height,X,Y,zoom]=prev;dirty=true};
function valid(d){
 if(!d||d.period!==undefined&&(!["sunset","dusk"].includes(d.period)||d.lighting!=="dawn")||d.lighting!==undefined&&!["original","dawn"].includes(d.lighting)||d.season!==undefined&&!['原景','春景','夏景','秋景','冬景'].includes(d.season)||d.version!==1||!Object.hasOwn(dims,d.base)||typeof d.name!=='string'||d.name.length>30||!Array.from($('weather').options).some(o=>o.value===d.weather)||!Number.isFinite(d.power)||d.power<0||d.power>100||!Array.isArray(d.items)||d.items.length>3000)return false;
 let n=0;
 return d.items.filter(o=>o?.k==='林地'||o?.k==='山丘').reduce((v,o)=>v+o.w*o.h*o.s**2,0)<=3500000&&d.items.every(o=>o&&(o.form===undefined?(o.decor||!extraNature.includes(o.k)):(!o.decor&&NatureArt.has(o.k)&&Number.isInteger(o.form)&&o.form>=0&&o.form<5))&&(!['林地','山丘'].includes(o.k)||d.relief===true&&[o.w,o.h].every(n=>Number.isFinite(n)&&n>0&&n<=600))&&(o.decor===true?['灌木','碎岩','岩壁','松树','阔叶','红枫'].includes(o.k)&&[o.sw,o.sh].every(v=>Number.isFinite(v)&&v>0&&v<=5000)&&Number.isInteger(o.id)&&o.id>=0&&o.id<(o.k==='灌木'?6:12):!o.decor&&kinds.includes(o.k))&&[o.x,o.y,o.r,o.s].every(Number.isFinite)&&o.x>=0&&o.y>=0&&o.x<=dims[d.base][0]&&o.y<=dims[d.base][1]&&Math.abs(o.r)<=360&&o.s>=.25&&o.s<=3&&(!mines.includes(o.k)||Number.isInteger(o.amount)&&o.amount>0&&o.amount<=999999)&&(paths.includes(o.k)?Array.isArray(o.points)&&o.points.length>=2&&o.points.length<=2000&&(n+=o.points.length)<=100000&&o.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=30000)):o.points===undefined))
}
$('open').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>8e6)throw Error();let d=JSON.parse(await f.text());if(!valid(d))throw Error();let old=snap();reset(d);record(old);say('地图已载入')}catch{say('无法读取，请检查地图版本和文件内容')}e.target.value=''};
new ResizeObserver(()=>{cv.width=cv.clientWidth;cv.height=cv.clientHeight;fit();refresh()}).observe(cv);
try{let d=JSON.parse(localStorage.getItem(key));if(valid(d))doc=d}catch{}
if(!doc)create('洛邑示例');ground();tool('选择');requestAnimationFrame(tick)
})();
