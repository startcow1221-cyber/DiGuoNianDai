(()=>{
'use strict';
const $=q=>document.querySelector(q),view=$('canvas'),c=view.getContext('2d',{alpha:false});
const W=844,H=390,S=2,pi=Math.PI;
function layer(w=W,h=H,read=false){
 const cv=document.createElement('canvas');cv.width=w*S;cv.height=h*S;
 const g=cv.getContext('2d',{willReadFrequently:read});g.scale(S,S);g.lineJoin=g.lineCap='round';return g
}
const land=paintValley({empty:true,roads:[],woods:[],ridges:[],fields:[],type:()=> 'grass'},W,H,S);
const doc={items:[],weather:'晴朗',power:60,season:'秋景'};
function put(k,x,y,s=1,r=0,points){doc.items.push({k,x,y,s,r,points})}
put('湖泊',209,238,1.45);put('道路',0,0,.69,0,[[550,600],[680,305],[920,252],[1300,340]]);put('渔船',166,248,1.15);put('鱼群',259,269);put('芦苇',151,341);put('芦苇',98,321);put('鸟群',397,49,.87);put('山岩',115,81,1.1);put('山岩',39,109,.8);put('村落',573,101,.84);put('麦田',790,143,.85);put('丰田',790,66,.75);
for(let [x,y,s] of [[30,136,1],[75,155,1.2],[131,129,.96],[169,130,1.1],[198,113,.8],[273,119,1.25],[377,171,1],[448,154,1.1],[431,119,.87],[471,122,1.1],[656,61,.76],[697,72,.8],[32,301,.81],[62,357,1.2],[536,335,1.3],[621,364,1.5],[698,320,1.15],[744,370,1.3],[818,351,1.15]])put(x%5===0?'松树':x%3===0?'红枫':'阔叶',x,y,s);
for(let i=0;i<47;i++){let x=(i*71)%844,y=320+Math.sin(i*38)*55;if((x>90&&x<353&&y<354)||(x>360&&x<500))continue;put(i%4?'野草':'花丛',x,y,.8)}
put('鹿',559,247,1.14);put('鹿',607,261,.8);put('野兔',408,205,1.16);
const terrain=layer(),base=mapBrush(terrain,doc);
terrain.drawImage(land,0,0,W,H);base.ecology(W,H);
doc.items.sort((a,b)=>base.priority(a)-base.priority(b)||a.y-b.y);
const moving=[];
for(const o of doc.items){
 if(['湖泊','道路','山岩','麦田','丰田'].includes(o.k))base.draw(o,0);
 else moving.push(o)
}
const route=[];
for(let i=0;i<=300;i++){
 const f=i/300,u=1-f;
 route.push([.69*(u*u*550+2*u*f*680+f*f*800),.69*(u*u*600+2*u*f*305+f*f*278.5)])
}
for(let i=1;i<=300;i++)route.push([552+i*.99,192.165-i*.058+i*i*.00066]);
let t=0,playing=false,lit=true,last=0,walker=65,target=435,face=1,steps=0,rings=[],brush;
const animal=layer();
let animalBrush;
function restart(){
 animalBrush=mapBrush(animal,doc);
 t=0;walker=65;target=435;steps=0;face=1;rings=[];brush=mapBrush(c,doc)
}
function soldier(){
 const [x,y]=route[Math.round(walker)],walk=Math.abs(target-walker)>.1;
 const im=BattleArt.sprite('qin','swordsman',1,walk?'move':'idle',walk?steps/86:t,2);
 c.save();c.translate(x,y);c.scale(face*.56,.56);
 c.fillStyle='#29322170';c.beginPath();c.ellipse(0,0,23,6,0,0,2*pi);c.fill();
 if(im){
  const draw=()=>c.drawImage(im,-im.leftPx,-im.topPx,im.worldWidth,im.worldHeight);
  if(lit){c.save();c.transform(1,0,-face*.8,-.36,0,0);c.filter='brightness(0)';c.globalAlpha=.33;draw();c.restore()}
  draw()
 }
 c.restore()
}
function ripples(t){
 for(const [x,y,start] of rings){
  const age=t-start;
  for(let j=0;j<3;j++){
   const r=age*37-j*6;if(r<=0||r>65)continue;
   c.beginPath();c.ellipse(x,y,r,r*.38,0,0,2*pi);c.strokeStyle='rgba(255,248,210,'+(.8-r*.012)+')';c.lineWidth=.9;c.stroke()
  }
 }
}
// Fixed light rig. Ground shadows and sky reflection are cached at scene resolution.
let seed=91221;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function glow(g,x,y,w,h,color){
 g.save();g.translate(x,y);g.scale(w,h);
 const a=g.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
 g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
}
function dot(g,x,y,r,h,col){
 g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,h,0,0,pi*2);g.fill()
}
const shadows=layer(),sky=layer(),surface=layer(),light=layer(),shafts=layer(),mist=layer(420,64);
const sun=sky.createLinearGradient(0,130,0,334);
['#719193','#efc7a2','#74a7c8','#397c98','#225b72'].forEach((col,i)=>sun.addColorStop(i*.25,col));
sky.fillStyle=sun;sky.fillRect(0,0,W,H);
for(let j=0;j<56;j++)glow(sky,rand()*385,139+rand()*87,10+rand()*55,4+rand()*15,'#fff0c494');
const forest=layer(),fb=mapBrush(forest,doc);
for(const o of moving){

 if(!['松树','红枫','阔叶','村落'].includes(o.k))continue;
 forest.clearRect(0,0,W,H);fb.draw(o,0);
 shadows.save();shadows.translate(o.x,o.y);shadows.transform(1,0,-1.14,-.52,0,0);
 shadows.drawImage(forest.canvas,-o.x,-o.y,W,H);shadows.restore();
 if(o.x<400&&o.y<180){
  sky.save();sky.globalAlpha=.69;sky.filter="brightness(66%) saturate(135%)";sky.translate(o.x,241-Math.sqrt(Math.max(0,1-((o.x-209)/173)**2))*108);
  sky.scale(1,-.94);sky.drawImage(forest.canvas,-o.x,-o.y,W,H);sky.restore()
 }
}
shadows.globalCompositeOperation='source-in';shadows.fillStyle='#14252ee6';shadows.fillRect(0,0,W,H);

glow(sky,126,165,68,112,'#ffbf777a');
const lakePath=new Path2D(),bank=[];
// Match the source brush's seeded shoreline, staying inside the reeds.
let state=759+((Math.floor(209*.37)+Math.floor(238*.71))&3)*413;
const phase=((Math.imul(state,1664525)+1013904223)>>>0)/4294967296*6;
for(let i=0;i<240;i++){
 const a=i*pi/120,e=-3+3*Math.sin(6*a+phase)+1.6*Math.sin(11*a)+1.1*Math.sin(19*a-phase)+.55*Math.cos(39*a);
 bank.push([209+1.45*(118+e)*Math.cos(a),238+1.45*(73+e)*Math.sin(a)]);
 lakePath.lineTo(...bank[i]);
}
lakePath.closePath();
surface.save();surface.clip(lakePath);
for(let j=0;j<1750;j++){
 const x=40+rand()*328,y=127+rand()*221;
 dot(surface,x,y,rand()*6+.4,.13+rand()*.44,j%3?'#dbf5fe46':'#082e483d')
}
surface.restore();
// Cut sunlight into bands using the same direction as the cast shadows.
for(let j=0;j<64;j++){
 const x=-410+rand()*935,w=5+rand()**3*32;
 shafts.save();shafts.transform(1,0,2.18,1,x,0);
 const b=shafts.createLinearGradient(-w,0,w,0);
 b.addColorStop(0,'#ffe78a00');b.addColorStop(.47,j%4?'#ffcc6718':'#ffe59880');b.addColorStop(1,'#ffd48800');
 shafts.fillStyle=b;shafts.fillRect(-w,0,w*2,H);shafts.restore()
}
shafts.globalCompositeOperation='destination-in';
const fall=shafts.createLinearGradient(0,0,540,190);fall.addColorStop(0,'#fff');fall.addColorStop(1,'#ffffff18');
shafts.fillStyle=fall;shafts.fillRect(0,0,W,H);
light.fillStyle='#06242843';light.fillRect(0,0,W,H);
light.globalCompositeOperation='destination-out';
for(let i=0;i<100;i++){
 const x=rand()*W,y=rand()*H;
 light.save();light.translate(x,y);light.rotate(.43);glow(light,0,0,35+rand()*135,4+rand()*20,'#ffffffa4');light.restore()
}
for(let i=0;i<9000;i++){
 const x=rand()*W,y=rand()*H;
 if(lakePath&&light.isPointInPath(lakePath,x*S,y*S))continue;
 dot(light,x,y,rand()*2,.5,'#ffffff55')
}
for(let i=0;i<54;i++)glow(mist,48+rand()*324,28+rand()*14,14+rand()*39,3+rand()*17,'#fffaea38');
const dust=Array.from({length:125},()=>[rand()*W,rand()*H,rand()*6.28,.3+rand()*.85]);
const soft=layer();soft.filter='blur(6px)';soft.drawImage(shadows.canvas,0,0,W,H);
const highlights=layer();
for(const o of moving){
 if(!['松树','红枫','阔叶','村落'].includes(o.k))continue;
 forest.clearRect(0,0,W,H);fb.draw(o,0);
 forest.save();
 const x=o.x-14*o.s,y=o.y-65*o.s;
 forest.globalCompositeOperation='source-in';
 const g=forest.createRadialGradient(x,y,0,x,y,52*o.s);
 g.addColorStop(0,'#ffb13765');g.addColorStop(1,'#ffbc3300');
 forest.fillStyle=g;forest.fillRect(0,0,W,H);forest.restore();
 highlights.drawImage(forest.canvas,0,0,W,H)
}
// Bake wet banks and broken canopy shade once, in world coordinates.
const ground=layer();
ground.drawImage(terrain.canvas,0,0,W,H);
ground.drawImage(light.canvas,0,0,W,H);
ground.save();ground.globalAlpha=.66;ground.drawImage(soft.canvas,0,0,W,H);ground.restore();
for(const o of moving){
 if(!['松树','红枫','阔叶'].includes(o.k))continue;
 glow(ground,o.x+9,o.y,48*o.s,16*o.s,'#09222b99');
 for(let j=0;j<85;j++){
  const x=o.x+rand()*90-12,y=o.y+(x-o.x)*.44+rand()*34-18;
  glow(ground,x,y,3+rand()*9,1+rand()*4,j%5?'#102a3739':'#fff09c59')
 }
}
surface.save();surface.clip(lakePath);surface.filter='blur(9px)';
for(const [w,col] of [[54,'#39857738'],[32,'#789e764f'],[17,'#ddc68950'],[8,'#26494170']]){
 surface.strokeStyle=col;surface.lineWidth=w;surface.stroke(lakePath)
}
surface.restore();
for(const [i,[x,y]] of bank.entries()){
 const a=i*pi/120;
 const density=3+2.8*Math.sin(a*13)+2*Math.cos(a*23);
 for(let j=0;j<density;j++){
  const d=rand()*10-1,u=x+d*Math.cos(a)+rand()*4,v=y+d*Math.sin(a)+rand()*3;
  const r=.5+rand()**3*3;
  dot(ground,u,v,r*1.6,r*.83,'#403d26a8');
  dot(ground,u-.36*r,v-.65*r,r,r*.63,j%2?'#847858':'#a99c75');
  dot(ground,u-.67*r,v-.93*r,r*.6,r*.21,'#fbe1aa9a');
  if(Math.sin(a*12)+Math.cos(a*7)>.2){
   ground.strokeStyle=j%2?'#4a622b':'#94a244';ground.lineWidth=.85;
   ground.beginPath();ground.moveTo(u,v);ground.lineTo(u+rand()*6-3,v-2-rand()*7);ground.stroke()
  }
  if(rand()<.21)dot(surface,x-Math.cos(a)*r*4,y-Math.sin(a)*r*4,r,.33,'#fff3cc56')
 }
}
// Cool foreground shade frames the warm clearing.
const shade=layer();
for(const [x,y,w,h] of [[34,377,280,145],[730,388,330,177],[856,176,144,290],[20,158,138,123]]){
 glow(shade,x,y,w,h,'#16334272')
}
// Local strokes pick up light on the existing crowns without replacing their silhouettes.
// Width, height and lean of individual trees, pivoted at the roots.
const profiles=new Map([
 [131,[.86,.96,.12]],[169,[1.06,1.09,-.05]],[198,[.86,.91,-.14]],
 [273,[.88,1.03,-.025]],[377,[.84,.85,-.09]],[448,[.92,1.05,-.14]],
 [431,[.76,1.03,.09]],[471,[.94,1.07,.08]],[656,[.83,1.06,.12]],
 [697,[1,.93,-.07]],[32,[.76,1.14,.1]],[62,[.83,.91,-.08]],
 [536,[.83,.86,.045]],[621,[.95,.83,.04]],[698,[.81,1.07,.065]],
 [744,[.92,.88,-.025]],[818,[.88,.92,-.05]]
]);
const crowns=new Map();
for(const o of moving){
 if(!['红枫','阔叶'].includes(o.k))continue;
 const g=layer(144,150);
 g.translate(72-o.x,145-o.y);mapBrush(g,doc).draw(o,3.6);g.resetTransform();g.scale(S,S);
 const px=g.getImageData(0,0,288,300).data;
 g.globalCompositeOperation='source-in';
 const wash=g.createLinearGradient(48,145-76*o.s,90,145-26*o.s);
 wash.addColorStop(0,'#ffe68552');wash.addColorStop(.5,'#71280825');wash.addColorStop(1,'#24111529');
 g.fillStyle=wash;g.fillRect(0,0,144,150);g.globalCompositeOperation='source-over';
 for(let i=0;i<1080;i++){
  const x=72+(rand()-.5)*86*o.s,y=145-(17+rand()*72)*o.s;
  const k=4*(Math.floor(y*S)*288+Math.floor(x*S));
  if(px[k+3]<220||px[k]<110||px[k]<px[k+1])continue;
  const l=(px[k]+px[k+1])/510+(72-x)*.004+rand()*.25;
  const w=(.55+rand()*1.65)*o.s,h=w*(.32+rand()*.42);
  g.save();g.translate(x,y);g.rotate(rand()*2-1);
  dot(g,.35,.8,w,h,'#36180d60');
  g.fillStyle=px[k+1]<px[k]*.57?(l>.76?'#ff7737ab':'#9d361397'):l>.92?'#ffcd57bd':l>.65?'#db701c83':'#62230d87';
  g.beginPath();g.moveTo(-w,0);g.lineTo(-w*.28,-h);g.lineTo(w,-h*.2);g.lineTo(.24*w,h);g.fill();
  dot(g,-w*.28,-h*.54,w*.62,h*.34,l>1?'#fff5bddf':l>.74?'#ffce698d':'#ec912d78');
  g.restore()
 }
 // Place leaf sprays where the painted silhouette meets the sky.
 const savedSeed=seed;
 seed=7813+o.x*73+o.y;
 for(let n=0;n<1300;n++){
  const x=72+(rand()-.5)*89*o.s,y=145-(26+rand()*61)*o.s;
  const k=4*(Math.floor(y*S)*288+Math.floor(x*S));
  if(px[k+3]<185||px[k]<109||px[k+1]<44)continue;
  const a=rand()*pi*2,dx=Math.cos(a),dy=Math.sin(a);
  if(px[k+4*(Math.round(dx*9)+Math.round(dy*9)*288)+3]>95)continue;
  const red=px[k+1]<px[k]*.57,sun=dx+dy<-.34;
  for(let j=0;j<5;j++){
   const u=x+dx*j*1.1+rand()*4-2,v=y+dy*j*.94+rand()*4-2;
   g.save();g.translate(u,v);g.rotate(rand()*2.4-1.2);g.scale(o.s,o.s);
   g.fillStyle=red?(sun?'#ef762e':'#8a371c'):(sun?'#edaf39':'#995421');
   g.beginPath();g.moveTo(-2,0);g.quadraticCurveTo(0,-2.6,2.6,0);g.quadraticCurveTo(.2,2.5,-2,0);g.fill();
   stroke(g,[[-1.55,-.28],[.45,-.94]],sun?'#ffed96bf':'#e19a4588',.5);
   g.restore()
  }
 }
 seed=savedSeed;
 // Sculpt overlapping boughs from the stamp's opacity mask. Light the upper
 // left face of each spray, keeping the interior and lower leaves in shadow.
 g.save();g.translate(72,145);g.scale(o.s,o.s);
 // Keep the side of the trunk facing the clearing warm.
 for(const side of [-1,1]){
  stroke(g,[[0,-2],[-1,-14],[side*11,-26],[side*16,-40]],'#48291dac',3.1);
  stroke(g,[[-1,-3],[-2,-14],[side*11-1,-26]],'#be794568',.92)
 }
 g.restore();
 const previous=seed;
 seed=191+o.x*57+o.y*43;
 const maple=o.k==='红枫';
 const tones=maple?['#52241a','#792818','#9e361b','#c7441d','#e76122','#fc9237','#ffcb65']:
  ['#512a16','#783b14','#9b5017','#c97815','#e5971a','#ffbf32','#ffe57a'];
 const sprays=[];
 for(let n=0;n<120;n++){
  const x=72+(rand()-.5)*75*o.s,y=145-(28+rand()*51)*o.s;
  const k=4*(Math.floor(y*S)*288+Math.floor(x*S));
  if(px[k+3]<235||px[k]<105||px[k+1]<44)continue;
  const radius=o.s*(5+rand()*7);
  if(sprays.some(p=>Math.hypot(p.x-x,p.y-y)<radius*.81))continue;
  sprays.push({x,y,radius,depth:rand()})
 }
 // Side shoots break the repeated round contour.
 for(let n=0;n<4;n++){
  const side=n%2?1:-1, level=rand();
  const x=72+side*(18+rand()*14)*o.s,y=145-(37+level*26)*o.s;
  stroke(g,[[72,145-18*o.s],[x-side*9*o.s,y+12*o.s],[x,y]],'#53301eee',1.45*o.s);
  for(let j=0;j<3;j++)sprays.push({x:x+(rand()-.5)*12*o.s,y:y+rand()*9*o.s,radius:(5+rand()*6)*o.s,depth:rand()*.56})
 }
 sprays.sort((a,b)=>a.depth-b.depth);
 for(const {x,y,radius:r,depth} of sprays){
  const aspect=.59+rand()*.27;
  const exposure=2.85+(72-x)/(22*o.s)+(145-y-53*o.s)/(17*o.s)+depth*.55;
  glow(g,x+r*.24,y+r*.35,r*1.4,r*aspect*1.38,'#2e100dc9');
  for(let j=0;j<33;j++){
   const angle=rand()*pi*2,d=Math.sqrt(rand()),u=d*Math.cos(angle),v=d*Math.sin(angle);
   const z=Math.sqrt(1-d*d);
   const light=exposure+.88*z-1.62*u-1.82*v+rand()-.76;
   const tone=Math.max(0,Math.min(5,Math.floor(light)));
   const w=(1.14+rand()*1.73)*o.s,h=w*(.47+rand()*.38);
   g.save();g.translate(x+r*u,y+r*aspect*v);g.rotate(.81*u+rand()*1.28-.62);
   // Rounded blade with a folded, brighter upper half and a small occlusion lip.
   const tip=Math.sin(j*2.39)*h*.44;
   g.fillStyle='#32190e56';g.beginPath();g.ellipse(0,h*.72,w*.94,h*.7,0,0,2*pi);g.fill();
   g.fillStyle=tones[tone];g.beginPath();g.moveTo(-w,0);
   g.bezierCurveTo(-w*.72,h*1.6,w*.45,h*1.18,w,tip);
   g.quadraticCurveTo(w*.28,-h*.92,-w,0);g.fill();
   g.fillStyle=tones[tone+1];g.beginPath();g.moveTo(-w,0);
   g.bezierCurveTo(-w*.86,-h*1.25,w*.07,-h*1.74,w,tip);
   g.quadraticCurveTo(.12*w,-.28*h,-w,0);g.fill();
   if(light>5.28){
    g.beginPath();g.moveTo(-.92*w,-.1*h);g.quadraticCurveTo(-.62*w,-h,0,-h);
    g.strokeStyle='#fff3acdd';g.lineWidth=.61;g.stroke()
   }
   g.restore()
  }
 }
 seed=previous;
 crowns.set(o,g.canvas)
}
// Scatter small lit blades only on grassy terrain, leaving the road and lake clear.
const soil=terrain.getImageData(0,0,W*S,H*S).data;
for(let i=0;i<4250;i++){
 const x=rand()*W,y=rand()*H,k=4*(Math.floor(y*S)*W*S+Math.floor(x*S));
 if(((x-573)/90)**2+((y-100)/47)**2<1||soil[k+1]<soil[k]||soil[k+2]>soil[k+1]||ground.isPointInPath(lakePath,x*S,y*S))continue;
 const tall=i%31===0,litPatch=Math.sin(.12*y-.054*x)+rand()>.82;
 for(let j=0;j<(tall?11:3);j++){
  const u=x+rand()*6,v=y+rand()*3,h=(.5+rand()*2.2)*(tall?3.4:1),d=(rand()-.5)*h;
  ground.fillStyle=j%3===0?'#213b259c':litPatch?'#ffea839e':'#b9be6770';
  ground.beginPath();ground.moveTo(u,v);ground.quadraticCurveTo(u+d*.3,v-h*.8,u+d,v-h);
  ground.lineTo(u+(tall?1.2:.68),v);ground.fill()
 }
}
surface.save();surface.clip(lakePath);
for(let i=0;i<650;i++){
 const x=rand()*370,y=140+rand()*206,w=2+rand()*12;
 surface.strokeStyle=i%3?'#e2f2ff49':'#14364552';surface.lineWidth=.28+rand()*.65;
 surface.beginPath();surface.moveTo(x,y);surface.quadraticCurveTo(x+w*.6,y+rand()*2-1,x+w,y);surface.stroke()
}
for(const [x,y] of [[87,204],[340,218],[326,280],[225,327]]){
 for(let j=0;j<6;j++){
  const u=x+rand()*18-9,v=y+j*3,r=2+rand()*3;
  dot(surface,u+1,v+1,r,r*.51,'#142d35aa');dot(surface,u,v,r,r*.5,'#a3ab49');
  dot(surface,u+.45,v+.25,r*.84,r*.39,'#637533');dot(surface,u-1,v-.8,1,.42,'#fff7a4')
 }
}
surface.restore();
// Resolve light-facing edges from the original rock and road paint once.
function relief(){
 const mask=layer();
 mapBrush(mask,doc).draw(doc.items.find(o=>o.k==='道路'),0);
 const road=mask.getImageData(0,0,W*S,H*S).data;
 const frame=ground.getImageData(0,0,W*S,H*S),out=frame.data;
 const stride=W*S*4;
 for(let y=2;y<H*S;y++)for(let x=2;x<W*S;x++){
  const k=y*stride+x*4,r=soil[k],g=soil[k+1],b=soil[k+2];
  if(x<408&&y<214&&r>=g-6&&r-b<57){
   const rim=Math.max(0,r-soil[k-stride*2-8]);
   const n=rand()*12-6,side=Math.max(0,1-r/155);
   out[k]=r*1.28-53+n+rim*.95;
   out[k+1]=g*1.21-49+n+rim*.68;
   out[k+2]=b*1.1-21+n+side*18+rim*.43;
  }else if(road[k+3]>120){
   const grain=rand()*13-7+4*Math.cos(y*.52+x*.16);
   out[k]=out[k]*.91+grain;out[k+1]=out[k+1]*.82+grain;out[k+2]=out[k+2]*.88+grain
  }
 }
 ground.putImageData(frame,0,0)
}
relief();
function stroke(g,path,color,w){
 g.beginPath();for(const [x,y] of path)g.lineTo(x,y);
 g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
// Follow the bend, including wheel ruts and wet clay on their lower edges.
const track=new Path2D('M379 410 Q469 210 552 192 Q635 174 897 235');
ground.save();
const mud=ground.createLinearGradient(405,370,781,176);
['#64402f66','#ffc77c4a','#6841385c','#f3b15c66','#422d2345'].forEach((v,i)=>mud.addColorStop(i/4,v));
ground.lineWidth=29;ground.strokeStyle=mud;ground.stroke(track);
for(const offset of [-9,8]){
 ground.save();ground.setLineDash([12,3,3,9,8,2,5,4,20,6,1,2]);ground.lineDashOffset=offset;ground.translate(offset*.61,offset*.74);
 for(const [w,color] of [[3,'#57342724'],[1,'#482e2646'],[.6,'#ffdda638']]){
  ground.lineWidth=w;ground.strokeStyle=color;ground.stroke(track);ground.translate(0,.55)
 }
 ground.restore()
}
ground.restore();
const hamlet=layer(212,154);
hamlet.translate(106,95);hamlet.scale(.84,.84);
const villageItem=moving.find(o=>o.k==='村落');
mapBrush(hamlet,doc).draw({...villageItem,x:0,y:0,s:1,smoke:false},0);
for(const [x,y,k] of [[5,-23,.84],[-53,18,1],[51,14,.78]]){
 const g=hamlet;g.save();g.translate(x,y);g.scale(k,k);
 const plaster=g.createLinearGradient(-27,0,27,0);
 plaster.addColorStop(0,'#ffdaa631');plaster.addColorStop(1,'#30181499');
 g.fillStyle=plaster;g.fillRect(-29,-22,58,22);
 for(let i=0;i<44;i++)dot(g,rand()*55-27,rand()*16-19,.65,.34,i%2?'#42210d46':'#fce3af56');
 for(const u of [-28,-10,4,21,28]){
  g.fillStyle='#513322';g.fillRect(u,-22,2,20);g.fillStyle='#c08a57';g.fillRect(u,-20,.6,17)
 }
 for(let u=-7;u<4;u+=3)stroke(g,[[u,-17],[u,-2]],'#bc90526e',.75);
 dot(g,1,-10,1,1,'#edbd72');
 for(let j=0;j<15;j++){
  const u=-21+j*2.8,v=-35+j*4.8;
  stroke(g,[[u,-45],[v,-25-Math.abs(j-7)*.5]],j%2?'#492514bb':'#fff2aa58',1.45)
 }
 stroke(g,[[-35,-25],[-28,-22],[29,-23],[36,-27]],'#3c2419',2.2);
 stroke(g,[[-24,-47],[20,-47]],'#ffdf92',1.2);
 const roof=g.createLinearGradient(-30,-40,32,-25);
 roof.addColorStop(0,'#ffe79e52');roof.addColorStop(.52,'#ac572339');roof.addColorStop(1,'#371a10b8');
 g.fillStyle=roof;g.beginPath();g.moveTo(-36,-25);g.lineTo(-21,-46);g.lineTo(18,-46);g.lineTo(36,-26);g.lineTo(26,-22);g.lineTo(-29,-22);g.fill();
 const eave=g.createLinearGradient(0,-22,0,-14);
 eave.addColorStop(0,'#24110ad9');eave.addColorStop(1,'#461f0b00');
 g.fillStyle=eave;g.fillRect(-29,-22,58,8);
 g.fillStyle='#33180688';g.fillRect(22,-22,7,22);
 for(const u of [-22,6]){
  g.fillStyle='#322016';g.fillRect(u,-17,9,9);
  stroke(g,[[u,-7],[u+9,-7]],'#ffdb91',1);
  for(let j=1;j<9;j+=3)stroke(g,[[u+j,-17],[u+j,-9]],'#b0743c',.85)
 }
 for(let j=0;j<3;j++){
  g.fillStyle=['#39271b','#967659','#c9a97b'][j];g.fillRect(-11-j,2-j*1.35,19+2*j,1.45)
 }
 stroke(g,[[-29,-20],[-29,0]],'#ffd275',1.1);
 glow(g,5,3,42,4,'#2916048c');
 g.restore()
}
for(const [x,y] of [[453,273],[520,202],[704,193]]){
 ground.save();ground.translate(x,y);ground.rotate(.43);
 glow(ground,0,0,62,13,'#ffcc6c55');glow(ground,-5,0,34,5,'#fff1b348');
 ground.restore()
}
// Keep the existing pine stamp and add directional needle clusters along its tiers.
const needles=new Map();
for(const o of moving.filter(o=>o.k==='松树')){
 const g=layer(88,132);
 g.translate(44,127);
 stroke(g,[[-2,0],[0,-70]],'#483121',5);
 stroke(g,[[-3,-1],[-2,-52]],'#d59750',1);
 for(let i=0;i<9;i++){
  const y=-17-i*9,w=29-i*2.65,lean=rand()*6-3;
  for(const side of [-1,1]){
   const u=side*w*(.85+.18*rand());
   g.fillStyle=side<0?'#304329':'#122e26';
   g.beginPath();g.moveTo(lean,y-24);g.lineTo(u,y+3);g.lineTo(lean-side*4,y-3);g.fill();
   for(let j=0;j<54;j++){
    const f=rand(),x=lean+u*f*.88-side*2,v=y-19+f*18+rand()*5;
    const b=side*(2+rand()*5),h=3+rand()*7;
    g.fillStyle=side<0?(j%3?'#607531':'#96a443'):(j%3?'#1e402e':'#425e32');
    g.beginPath();g.moveTo(x,v);g.lineTo(x+b,v+h);g.lineTo(x-side*2,v+h*.55);g.fill();
    stroke(g,[[x,v],[x+b*.8,v+h*.8]],side<0&&j%4===0?'#fff49e':'#b0b85166',.62)
   }
  }
 }
 needles.set(o,g.canvas)
}
// A small clipped lighting pass travels with the existing wildlife animation.
function wildlifeLight(o,time){
 const g=animal;
 g.save();animalBrush.draw(o,time);
 const {x,y}=animalBrush.position(o),rabbit=o.k==='野兔',h=(rabbit?22:34)*o.s;
 const left=x-40,top=y-64;
 if(lit){
  const tint=g.createLinearGradient(x-9,y-h,x+6,y);
  tint.addColorStop(0,'#ffeaa712');tint.addColorStop(.42,'#d4772706');tint.addColorStop(.75,'#682e1e45');tint.addColorStop(1,'#251627a2');
  g.globalCompositeOperation='source-atop';g.fillStyle=tint;g.fillRect(left,top,80,76);
  glow(c,x+3,y+1,rabbit?16:24,5,'#261e18af');
  c.save();c.translate(x,y);c.transform(1,0,-.94,-.43,0,0);c.globalAlpha=.35;c.filter='brightness(0.32)';
  c.drawImage(g.canvas,left*S,top*S,80*S,76*S,-40,-64,80,76);c.restore()
 }
 g.restore();c.drawImage(g.canvas,left*S,top*S,80*S,76*S,left,top,80,76);
 g.clearRect(Math.floor(left)-1,Math.floor(top)-1,83,79)
}
// Footpaths and the stone lip around the well.
for(let i=0;i<130;i++){
 const x=rand()*64-29,y=rand()*12-8;
 dot(hamlet,x,y,rand()*2,.42,i%3?'#69492f42':'#fff1ba73')
}
for(let j=0;j<13;j++){
 const a=j*2*pi/13;
 stroke(hamlet,[[-4+9*Math.cos(a),24+4*Math.sin(a)],[-4+13*Math.cos(a),24+7*Math.sin(a)]],'#614c3a99',.7)
}
// The front travels east. Each system samples it at its own location.
function breeze(x,t){
 const f=t-x/245;
 return .42+.12*Math.sin(f*2)+.64*Math.exp(-((f-2.2)**2)/.96)+.33*Math.exp(-((f-6)**2)/.58)
}
const deciduous=moving.filter(o=>crowns.has(o));
const leaves=Array.from({length:42},(_,j)=>{
 const tree=deciduous[j%crowns.size];
 return [tree,rand()*6,rand()*19-9]
});
function drift(t){
 for(const [tree,delay,offset] of leaves){
  const a=(t+delay)%6;
  if(a>3.7)continue;
  const x=tree.x+offset+a*9+3*Math.sin(5*a)+breeze(tree.x,t)*a*7;
  const y=tree.y-(1-a/3.7)*47*tree.s;
  c.save();c.translate(x,y);c.rotate(a*4+offset);c.globalAlpha=Math.min(1,a*3,(3.7-a)*3);
  dot(c,0,0,1.8,.42+.56*Math.abs(Math.cos(a*6)),offset>0?'#fdd372':'#d4792c');c.restore()
 }
}
function hearth(t){
 c.drawImage(hamlet.canvas,467,6,212,154);
 for(const [x,y] of [[543,72],[589,45]]){
  for(let i=0;i<36;i++){
   const p=(i/36+t*.19)%1;
   const u=x+p*p*(23+28*breeze(x,t))+Math.sin(14*p-t*1.7)*(1+p*8),v=y-p*65;
   glow(c,u,v,3+p*17,4+p*10,'#fff7e8'+Math.round(76*(1-p)**2).toString(16).padStart(2,'0'))
  }
 }
}
// Occlude the light shafts under the canopy and break up the sunlit gaps.
shafts.globalCompositeOperation='destination-out';
for(const o of moving){
 if(!['松树','红枫','阔叶'].includes(o.k))continue;
 glow(shafts,o.x,o.y-48*o.s,53*o.s,51*o.s,'#fffffffc')
}
// Draw the original animated skiff once; sample its current pose below the waterline.
const boat=layer(112,98),skiffBrush=mapBrush(boat,doc);
// Only the skiff is read back. Sample in premultiplied alpha so thin ropes
// and mast edges fade into the lake rather than leaving a black fringe.
const mirror=layer(47,30),reflection=mirror.createImageData(94,59);
// Read the skiff texture once. Reproject it about its waterline each frame.
let cachedHull;
function reflectSkiff(x,water,line,time,wind){
 const width=reflection.width,height=reflection.height,stride=112*S;
 if(!cachedHull)cachedHull={wind,pixels:boat.getImageData(0,0,stride,98*S).data,line,roll:Math.sin(time*1.7)*.035};
 const src=cachedHull.pixels,dst=reflection.data,roll=Math.sin(time*1.7)*.035-cachedHull.roll;
 const phase=time*2.25;
 for(let y=0;y<height;y++){
  const depth=y/height,spread=(.38+depth*1.9)*(.85+wind*.26);
  for(let u=0;u<width;u++){
   const a=Math.sin(y*.94+phase+u*.086+Math.sin(u*.182-y*.42));
   const b=Math.sin(y*1.58-phase*.81-u*.124+a*.53);
   const dx=spread*(a+.63*b),dy=spread*(.85*b-.46*a);
   const tension=(wind-cachedHull.wind)*Math.min(1,y/16)*Math.max(0,(u-44)/21);
   const px=(u+9+dx-roll*(y-4)-tension)*S,py=(cachedHull.line-dy-y*.99-roll*(u-47))*S;
   const ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy;
   const k=(iy*stride+ix)*4,m=k+stride*4,j=(y*width+u)*4;
   const l=src[k+3]*(1-fx)*(1-fy),r=src[k+7]*fx*(1-fy);
   const p=src[m+3]*(1-fx)*fy,q=src[m+7]*fx*fy,alpha=l+r+p+q;
   dst[j+3]=alpha*(.79-.56*depth)*(.84+.15*b)*Math.min(1,(height-y)/8);
   if(alpha<1)continue;
   const shade=(.77+.08*a)/alpha;
   for(let n=0;n<3;n++)dst[j+n]=(l*src[k+n]+r*src[k+n+4]+p*src[m+n]+q*src[m+n+4])*shade+6+n*6
  }
 }
 mirror.putImageData(reflection,0,0);
 c.drawImage(mirror.canvas,x-47,water-.6,94,60)
}
function fishingBoat(o,time){
 const g=boat,bob=Math.sin(time)*2*o.s;
 g.clearRect(0,0,112,98);
 skiffBrush.draw({...o,x:56,y:68},time);
 const gust=breeze(o.x,time-3.6);
 g.save();g.translate(56,68+bob);g.scale(o.s,o.s);g.rotate(Math.sin(time*1.7)*.035);
 g.globalCompositeOperation='source-atop';
 // Battens stay attached to the mast. Tension and gusts bow the canvas between them.
 g.globalCompositeOperation='source-over';
 const belly=1.65+gust*2.8+.24*Math.sin(time*3);
 const tip=j=>10+Math.sqrt(j)*6;
 for(let j=4;j>=0;j--){
  const y=-45+7*j,x=tip(j),end=tip(j+1);
  g.save();g.beginPath();g.moveTo(-5,y);g.lineTo(x,y-2);
  g.quadraticCurveTo(x+belly+1,y+1.5,end,y+5);
  g.lineTo(-5,y+7);g.closePath();g.clip();
  const weave=g.createLinearGradient(-5,0,end+1,0);
  for(const [p,col] of [[0,'#916137'],[.18,'#dfb575'],[.38+gust*.13,'#fff0c1'],[.78,'#e9c383'],[1,'#b07c47']])weave.addColorStop(p,col);
  g.fillStyle=weave;g.fillRect(-6,y-3,35,11);
  const fold=g.createLinearGradient(0,y,0,y+6);
  fold.addColorStop(0,'#71381761');fold.addColorStop(.45,'#fff6d05c');fold.addColorStop(1,'#a05a352b');
  g.fillStyle=fold;g.fillRect(-6,y-2,35,10);
  for(let k=0;k<7;k++)stroke(g,[[-5,y+k],[x+2,y+k-2]],k%2?'#fef7d733':'#71381924',.34);
  g.restore();
  stroke(g,[[-5,y],[x,y-2]],'#432413',1.12);
  stroke(g,[[-5,y+.65],[x,y-1.35]],'#ffe3a5',.32);
  dot(g,x,y-2,.76,.68,'#523522')
 }
 stroke(g,[[-5,-10],[tip(5),-12]],'#603d26',.94);
 stroke(g,[[-6,-47],[10,-47],[32,-9]],'#624124bc',.48);
 g.globalCompositeOperation='source-atop';
 for(let j=0;j<3;j++){
  const y=-3+j*2.5;
  stroke(g,[[-31+j*4,y-3],[-19,y],[15,y],[32-j*3,y-5]],'#33190dbc',1.1);
  stroke(g,[[-31+j*4,y-3.6],[-19,y-.6],[15,y-.6],[32-j*3,y-5.6]],'#ffcb78db',.56)
 }
 stroke(g,[[9,-45],[17,-10]],'#b3864930',.7);
 stroke(g,[[-6.5,-49],[-6.5,-5]],'#ffd792',.7);
 for(let x=-16;x<=14;x+=5)dot(g,x,-.8,.55,.48,'#edb868');
 // Warm seams, shaded gunwale and split bamboo hoops on the basket.
 stroke(g,[[-34,-8],[-21,-4.6],[17,-4.6],[34,-10]],'#ffe3a3ab',.64);
 for(let j=0;j<3;j++){
  const u=-22+3*j;
  g.beginPath();g.ellipse(u,-8,4.2,5.1,-.4,-1.65,1.22);
  g.lineWidth=.65;g.strokeStyle='#ffd18b';g.stroke()
 }
 // Tapered streaks follow the hull planks.
 for(let i=0;i<20;i++){
  const x=-20+(i*17%32),y=-4+(i*2.71%7);
  stroke(g,[[x,y],[x+4+(i%5),y-.17]],i%2?'#ffcb777d':'#29170dbb',.39)
 }
 g.restore();
 const water=o.y+bob+4*o.s;
 c.save();
 reflectSkiff(o.x,water,68+bob+4*o.s,time,gust);
 c.globalAlpha=1;glow(c,o.x,water,45,6,'#0a242bb9');
 for(let j=0;j<4;j++){
  const p=(time*.34+j*.25)%1;
  c.globalAlpha=.46*(1-p);c.strokeStyle='#ffefc7';c.lineWidth=.8;
  c.beginPath();c.ellipse(o.x,water-1,34+p*21,3+p*11,0,.1,pi-.2);c.stroke()
 }
 c.restore();c.drawImage(g.canvas,o.x-56,o.y-68,112,98)
}
// Stagger reeds around the actual bank. Leave the landing and drinking places open.
const fringe=layer(404,255);
fringe.translate(0,-105);
for(let i=0;i<bank.length;i++){
 const [x,y]=bank[i],a=i*pi/120;
 if((x>350&&y>179&&y<279)||Math.sin(a*13)+.62*Math.sin(23*a)<.37)continue;
 glow(fringe,x,y,12,3,'#29321ca6');
 for(let j=0;j<11;j++){
  const u=x+rand()*9-4,v=y+rand()*4-1,h=4+rand()**2*18,b=rand()*13-6;
  const col=['#354725','#738330','#9ba643','#536626'][j%4];
  fringe.fillStyle=col;fringe.beginPath();fringe.moveTo(u-1,v);
  fringe.quadraticCurveTo(u+b*.28,v-h,u+b,v-h);fringe.lineTo(u+1,v);fringe.fill();
  if(j%3===0)stroke(fringe,[[u-.5,v-2],[u+b*.48,v-h*.75],[u+b,v-h]],'#ffe486ac',.52);
  if(j===4&&h>12){
   stroke(fringe,[[u,v],[u+b,v-h-5]],'#5b6333',1);
   stroke(fringe,[[u+b,v-h-4],[u+b*1.25,v-h-10]],'#83441b',2.6);
   dot(fringe,u+b*1.25-.45,v-h-10,.8,.7,'#ffde87')
  }
 }
}
// Damp soil, leaf litter and sparse dew near tree roots.
for(const o of moving.filter(o=>needles.has(o)||crowns.has(o))){
 for(let i=0;i<76;i++){
  const x=o.x+(rand()-rand())*56*o.s,y=o.y+(rand()-rand())*20;
  if(ground.isPointInPath(lakePath,x*S,y*S)||x<0||y<0||x>=W||y>=H)continue;
  const k=(Math.floor(y*S)*W*S+Math.floor(x*S))*4;
  if(soil[k]>soil[k+1]+6)continue;
  ground.save();ground.translate(x,y);ground.rotate(rand()*1.4-.7);
  const w=.4+rand()**2*2.2;
  dot(ground,.5,.6,w,.72,'#34231965');
  dot(ground,0,0,w,.55,i%4?'#b7712dce':'#ffd363e3');
  if(i%9===0)dot(ground,-.3,-.5,.55,.55,'#fff9cb');
  ground.restore()
 }
}
// Break the reflection into short, locally sloped facets. Bake high frequencies once.
const pool=layer(400,355);
pool.save();pool.clip(lakePath);
const depth=pool.createLinearGradient(0,128,0,348);
for(const [a,col] of [[0,'#374739'],[.21,'#435f60'],[.48,'#769abc'],[.83,'#407896'],[1,'#48696a']])depth.addColorStop(a,col);
pool.fillStyle=depth;pool.fillRect(0,0,400,355);
for(let y=124;y<350;y+=.5){
 const fade=1/(1+Math.exp((y-204)/10));
 for(let x=24;x<388;){
  const w=6+rand()*24;
  const d=Math.sin(x*.08+y*.73)*3+Math.sin(y*1.9+x*.05)*4+rand()*4;
  const sy=y+(1-fade)*17+d;
  pool.globalAlpha=.26+.41*fade+.17*rand();
  pool.drawImage(sky.canvas,(x+d*1.3)*S,sy*S,w*S,2,x,y,w+.6,.9);
  x+=w
 }
}
pool.globalAlpha=1;
for(let i=0;i<2700;i++){
 const x=32+rand()*354,y=130+rand()*215,w=2+rand()**2*18;
 const a=Math.sin(.17*x+.24*y)*.85;
 pool.beginPath();pool.moveTo(x,y);pool.bezierCurveTo(x+w*.2,y+a,x+w*.75,y-a,x+w,y+a*.6);
 pool.strokeStyle=i%3?'#e3f4ff32':'#142f482a';pool.lineWidth=.24+rand()*.64;pool.stroke()
}
for(let j=0;j<240;j++){
 const y=152+rand()*92,x=112+(rand()-rand())*(y-112)*.48;
 glow(pool,x,y,2+rand()*12,.45+rand(),j%3?'#ffad497d':'#fffbdcce')
}
pool.restore();
pool.save();pool.clip(lakePath);
pool.globalCompositeOperation='multiply';
for(const [x,y,w] of [[66,216,42],[167,147,58],[275,163,51],[353,219,42]]){
 glow(pool,x,y,w,68,'#36596799')
}
pool.restore();
// Stone clusters follow the contour, with cool wet undersides and sunlit edges.
for(const i of [4,7,19,24,32,43,49,55,73,84,129,138,164,183,202,213,225,233]){
 const [x,y]=bank[i];
 for(let j=0;j<4;j++){
  const u=x+rand()*11-5,v=y+rand()*5-2,r=2+rand()*5;
  glow(fringe,u+2,v+2,r*2,r,'#1d2b27c9');
  const facet=fringe.createLinearGradient(u-r,v-r,u+r,v+2);
  for(const [p,col] of [[0,'#ffdaa0'],[.37,'#ad986f'],[.39,'#72695b'],[.71,'#4a453d'],[1,'#373a34']])facet.addColorStop(p,col);
  fringe.beginPath();fringe.moveTo(u-r,v);fringe.lineTo(u-r*.7,v-r*.55);fringe.lineTo(u+r*.32,v-r*.74);
  fringe.lineTo(u+r,v-r*.2);fringe.lineTo(u+r*.66,v+r*.32);fringe.lineTo(u-r*.5,v+r*.27);
  fringe.fillStyle=facet;fringe.fill();dot(fringe,u-r*.28,v-r*.56,r*.34,.36,'#ffdf9ac7')
 }
}
for(const [x,y] of [[70,210],[345,217],[319,276],[240,324],[198,151]]){
 for(let i=0;i<7;i++){
  const u=x+rand()*37-18,v=y+rand()*23-11,r=2.5+rand()*4.7;
  dot(fringe,u+.7,v+1,r+1,r*.5,'#15372bb0');
  const leaf=fringe.createLinearGradient(u-r,v-3,u+r,v+2);
  leaf.addColorStop(0,'#dcca73');leaf.addColorStop(.64,'#94a638');leaf.addColorStop(1,'#465f21');
  fringe.beginPath();fringe.moveTo(u,v);fringe.ellipse(u,v,r,r*.48,.14*Math.sin(i+x),i*1.8,i*1.8+5.94);
  fringe.fillStyle=leaf;fringe.fill();dot(fringe,u-r*.48,v-.8,.87,.4,'#fffbce')
 }
}
// Patches of grass catch morning light on the upper edge only.
for(let i=0;i<370;i++){
 const x=rand()*W,y=rand()*H,k=4*(Math.floor(y*S)*W*S+Math.floor(x*S));
 if((x<205&&y<105)||((x-573)/98)**2+((y-100)/53)**2<1||soil[k+1]<=soil[k]||soil[k+2]>=soil[k+1]||ground.isPointInPath(lakePath,x*S,y*S))continue;
 const size=.45+rand()*.85;
 glow(ground,x+2,y,13*size,4*size,'#2736198a');
 for(let j=0;j<11;j++){
  const u=x+rand()*10-5,h=(2+rand()*6)*size,d=(rand()-.5)*12*size;
  ground.beginPath();ground.moveTo(u-1,y);ground.quadraticCurveTo(u,y-h,u+d,y-h*.85);
  ground.quadraticCurveTo(u+d*.35,y-h*.75,u+.7,y);ground.fillStyle=j%3?'#56742c':'#889336';ground.fill();
  if(j%3===0)stroke(ground,[[u+d*.35,y-h*.7],[u+d,y-h*.85]],'#ffe99589',.54)
 }
}
// Foreground blades bend away from their bases. Their tips catch low sunlight.
// Irregular bank vegetation: flowers, seed heads and pointed blades between stones.
for(const i of [5,12,25,32,42,47,70,78,92,139,146,160,168,178,185,191,204,212,219,226]){
 const [x,y]=bank[i],a=i*pi/120;
 const u=x+Math.cos(a)*10,root=y+Math.sin(a)*10;
 glow(fringe,u,root,16,4,'#182b19b3');
 for(let j=0;j<24;j++){
  const f=u+rand()*21-10,h=3+rand()*13,b=rand()*10-5;
  const v=root+Math.sin(j*11+i)*2.7+Math.cos(i*3)*(f-u)*.21;
  dot(fringe,f,v,2.2,1.1,'#30341f6b');
  fringe.fillStyle=['#233a1f','#5f782b','#99a73a','#3c562b'][j%4];
  fringe.beginPath();fringe.moveTo(f-.66,v);fringe.quadraticCurveTo(f,v-h*.83,f+b*1.6,v-h);
  fringe.quadraticCurveTo(f+.84,v-h*.56,f+.7,v);fringe.fill();
  if(j%3===0)stroke(fringe,[[f+b*.72,v-h*.68],[f+b*1.6,v-h]],'#ffec9bc4',.7);
  if(j%7===0&&i%4)dot(fringe,f+b*1.6,v-h,1.1,1.4,j%2?'#e77529':'#fff7bb')
 }
}
const sedge=layer(105,62);
for(let i=0;i<66;i++){
 const u=8+rand()*88,v=52+rand()*6,h=(8+rand()**2*34)*(.5+.5*Math.sin(u*pi/105)),d=(rand()-.5)*29;
 const blade=sedge.createLinearGradient(u,v,u+d,v-h);
 blade.addColorStop(0,'#293518');blade.addColorStop(.65,i%3?'#768134':'#465b29');blade.addColorStop(1,'#d6ca51');
 sedge.beginPath();sedge.moveTo(u-1.6,v);sedge.quadraticCurveTo(u-.7,v-h,u+d,v-h*.88);
 sedge.quadraticCurveTo(u+2,v-h*.85,u+1.5,v);sedge.fillStyle=blade;sedge.fill();
 sedge.beginPath();sedge.moveTo(u-1.3,v-2);sedge.quadraticCurveTo(u-.7,v-h,u+d,v-h*.88);
 sedge.strokeStyle=i%4?'#fff6a48a':'#fff1a5';sedge.lineWidth=.55;sedge.stroke()
}
for(const [u,h,d] of [[18,24,-5],[44,39,5],[62,31,-3],[81,25,6]]){
 const y=55-h;
 stroke(sedge,[[u,55],[u+d,y]],'#5d5a24',1.1);
 stroke(sedge,[[u+d,y],[u+d*1.34,y-9]],'#66371b',3.6);
 stroke(sedge,[[u+d-.8,y],[u+d*1.34-.8,y-9]],'#df8c39',1.15);
 dot(sedge,u+d*1.34-.6,y-9,.9,.65,'#ffed9e')
}
// Broad reflected clouds and shallow-water colour below a continuous ripple field.
pool.save();pool.clip(lakePath);
glow(pool,192,218,111,51,'#ffd09758');
glow(pool,286,226,74,64,'#eeb27847');
glow(pool,161,325,192,49,'#67888b88');
for(let j=0;j<350;j++){
 const x=186+(rand()-rand())*104,y=157+(x-170)*.24+rand()*81;
 glow(pool,x,y,2+rand()*16,.42+rand()*1.44,j%4?'#ffe3b52c':'#fff1ce52')
}
pool.restore();
// Warp the baked sky in both axes, retaining small changes along a single crest.
{
 const frame=pool.getImageData(0,0,800,710),rgba=frame.data,src=rgba.slice();
 for(let y=250;y<700;y++)for(let x=68;x<774;x++){
  const k=4*(y*800+x);
  if(!src[k+3])continue;
  const a=Math.sin(y*.34+x*.046+Math.sin(x*.072+y*.11)*1.8);
  const b=Math.sin(y*.73-x*.024+a*.7),d=Math.cos(x*.081+y*.24+b*.72);
  const ix=Math.round(x+4*d+2*b),iy=Math.round(y+1.9*a+1.1*b);
  const q=4*(iy*800+ix);
  if(!src[q+3])continue;
  const flash=Math.max(0,a*.6+b*.4)**5*34;
  for(let n=0;n<3;n++)rgba[k+n]=src[q+n]*(.97+.069*d)+flash
 }
 pool.putImageData(frame,0,0)
}
// Wind-scattered ground cover follows patches of moist soil.
for(let i=0;i<600;i++){
 const x=rand()*W,y=rand()*H,k=(Math.floor(y*S)*W*S+Math.floor(x*S))*4;
 if(soil[k]>=soil[k+1]||soil[k+2]>soil[k+1]||ground.isPointInPath(lakePath,x*S,y*S)||(x<204&&y<106)||((x-573)/98)**2+((y-100)/55)**2<1)continue;
 const wet=Math.sin(x*.069+y*.08)+Math.cos(y*.14);
 glow(ground,x,y,8+rand()*20,3+rand()*8,wet>.12?'#23352937':'#edd5652c');
 for(let j=0;j<12;j++){
  const u=x+rand()*14-7,v=y+rand()*6-3;
  dot(ground,u,v,.4+rand()*1.4,.26+rand()*.34,j%3?'#302f1a35':'#ffe09c53')
 }
}
// Near-shore submerged root shadows and vertical streaks from far-bank trees.
pool.save();pool.clip(lakePath);
for(const [x,y,w,h] of [[65,206,46,52],[154,146,24,51],[236,152,22,52],[279,176,34,48],[341,194,31,41]]){
 glow(pool,x,y,w,h,'#102e3e87');
 for(let j=0;j<9;j++)glow(pool,x+Math.sin(j*77)*w*.66,y+Math.cos(j*33)*8,w*.16,h*.83,'#17333e33')
}
pool.restore();
// Cache highlights into the reflection layer. Floating leaves stay above the ripples.
pool.save();pool.clip(lakePath);pool.globalAlpha=.25;pool.drawImage(surface.canvas,0,0,W,H);pool.restore();
surface.canvas.width=1;
// Build a coherent field of wet hollows and sunlit ridges. The mask is
// derived from the unlit soil so roads, buildings and water keep their materials.
function meadow(){
 const g=ground,frame=g.getImageData(0,0,W*S,H*S),px=frame.data;
 const values=Float32Array.from({length:65536},()=>rand()-.5);
 function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),i=(b&255)*256,j=((b+1)&255)*256;
  const u=a&255,v=(a+1)&255;
  x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y);
  return (values[i+u]*(1-x)+values[i+v]*x)*(1-y)+(values[j+u]*(1-x)+values[j+v]*x)*y
 }
 const mask=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=(y*W*S+x)*S*4;
  const jitter=noise(x/11,y/9)*12;
  const edge=Math.min(Math.max(x-178,y-84),Math.hypot(x-574,(y-100)*1.84)-79,
   Math.hypot(x-208,(y-238)*1.62)-162)+jitter;
  if(soil[k]>=soil[k+1]||soil[k+2]+21>=soil[k+1]||edge<0)continue;
  const fade=Math.min(1,edge/19),wet=noise(x/67,y/37),clump=noise(x/19,y/10);
  const slope=y-.375*x+noise(x/55,y/27)*4;
  const sun=noise(x/135,slope/19)*.85+noise(x/72,slope/6)*.43;
  const turf=fade*(sun*58+wet*16+clump*9+Math.min(1,y/197)*36-26);
  mask[y*W+x]=Math.max(1,fade*(121+wet*155+clump*130));
  for(let v=0;v<S;v++)for(let u=0;u<S;u++){
   const n=k+4*(v*W*S+u),a=x+u/S,b=y+v/S;
   const tuft=noise(a/3.6,b/2.1)*17+noise(a/1.8,b)*12;
   const l=fade*(tuft*.61+rand()*5-5);
   px[n]+=l+turf-6*fade;px[n+1]+=l*.86+turf*.81;px[n+2]+=l*.45+turf*.31-6*fade
  }
 }
 g.putImageData(frame,0,0);
 const meadowSeed=seed;
 for(let i=0;i<3100;i++){
  const x=rand()*W,y=rand()*H,density=mask[Math.floor(y)*W+Math.floor(x)];
  if(!density||density<rand()*183)continue;
  const size=(.17+rand()**5*1.2)*(.73+y/H*.51);
  glow(g,x+3,y,10*size,2.6*size,'#21341f95');
  const tilt=noise(x/54,y/24)*6+rand()*2-1;
  for(let j=0;j<13;j++){
   const u=x+(rand()-.5)*10*size,v=y+rand()*2;
   const h=size*(2+rand()*7),b=(u-x)*1.12+tilt+rand()*2-1;
   g.fillStyle=['#263f21ad','#4d6828de','#839437d9','#aeaf4cca'][j%4];
   g.beginPath();g.moveTo(u-.51*size,v);g.quadraticCurveTo(u-.4,v-h,u+b,v-h*.82);
   g.quadraticCurveTo(u+.64*size,v-h*.69,u+.46*size,v);g.fill();
   if(j%3===0){
    g.beginPath();g.moveTo(u-size*.42,v);g.quadraticCurveTo(u-.4,v-h,u+b,v-h*.82);
    g.lineWidth=.44;g.strokeStyle=density>130?'#ffe88980':'#bfc46958';g.stroke()
   }
  }
 }
 // Find the verge from the actual painted soil, leaving the wheel tracks clear.
 for(let y=158;y<H;y++){
  for(let x=351;x<W-3;x++){
   if(!mask[y*W+x])continue;
   const k=(y*W*S+x)*S*4;
   let edge=false;
   for(const delta of [-3,3,-3*W*S,3*W*S]){
    const n=k+delta*4*S;
    if(soil[n]>soil[n+1]+13&&soil[n+1]>soil[n+2]+14){edge=true;break}
   }
   if(!edge||rand()>.21+noise(x/13,y/10)*.44)continue;
   const size=.48+rand()*.88;
   if(rand()<.25){
    dot(g,x+1,y+.5,size*1.8,size,'#30231d96');
    dot(g,x,y,size*1.35,size*.78,'#ad9674');
    dot(g,x-.4,y-.42,size*.86,size*.41,'#ecd199')
   }else{
    for(let i=0;i<6;i++){
     const u=x+rand()*4-2,h=size*(.8+rand()*3.2);
     stroke(g,[[u,y],[u+(rand()-.4)*3,y-h]],i<3?'#48521dcc':i===5?'#ffdf7bbf':'#b2ac43bf',.68)
    }
   }
  }
 }
 seed=meadowSeed;
}
meadow();
const wavelets=Array.from({length:490},()=>[46+rand()*331,141+rand()*204,2+rand()*11,rand()*pi*2]);
// Follow the shoal brush's paths so each wake originates at its fish.
function wakes(o,time){
 c.save();c.translate(o.x,o.y);c.scale(o.s,o.s);
 for(let i=0;i<8;i++){
  const a=time*.72+i*2.4,b=i*8+time*.9;
  const x=Math.sin(a)*32,y=Math.cos(b)*15;
  for(let j=0;j<2;j++){
   const f=(time*.83+i*.33+j*.5)%1;
   c.beginPath();c.ellipse(x-f*Math.cos(a)*9,y+f*Math.sin(b)*5,5+f*8,2+f*3,0,.1,pi*1.75);
   c.lineWidth=.64;c.strokeStyle='rgba(250,247,213,'+(.66*(1-f))+')';c.stroke()
  }
 }
 c.restore()
}
function morningGround(t){
 const wind=breeze(209,t);

 c.save();
 c.globalAlpha=.91;
 for(let i=248;i<700;i+=6){
  const y=i*.5,dx=Math.sin(i*.39+t*2.3)*(1.3+wind)+Math.sin(i*.14-t*1.7)*1.5;
  c.drawImage(pool.canvas,0,i,800,6,dx*.32,y,400,3.04)
 }
 c.clip(lakePath);c.globalAlpha=1;
 c.lineWidth=.64;
 for(let j=0;j<10;j++){
  c.beginPath();c.globalAlpha=.22+.16*Math.sin(j*4+t*1.75);
  c.strokeStyle=j%3?'#fff4d9':'#183f58';
  for(let k=j;k<wavelets.length;k+=10){
   const [x,y,w,p]=wavelets[k],phase=p+t*1.75,u=x+Math.sin(phase)*(2+wind)+wind*2,v=y+Math.cos(phase)*.74;
   c.moveTo(u,v);c.quadraticCurveTo(u+w*.45,v-1,u+w,v+.3)
  }
  c.stroke()
 }
 c.globalAlpha=1;
 c.globalCompositeOperation='screen';
 glow(c,119,182,31,68,'#ffa13cba');
 for(let i=0;i<125;i++){
  const y=152+i*.75,x=113+Math.sin(i*137+t*.9)*(8+i*.19)+Math.sin(i*11+t)*4;
  const alpha=(.5+.5*Math.sin(i*33+t*2.6))*(1-i/128);
  c.globalAlpha=alpha;stroke(c,[[x-7*alpha,y+.22],[x,y-.32],[x+9*alpha,y+.13]],'#fff2c0',.6+alpha*.76)
 }
 c.restore();
 for(const [x,y,w] of [[552,196,16],[622,183,15],[642,186,7],[671,195,6],[472,249,12],[411,346,8],[724,200,15],[777,213,6],[441,293,9]]){
  c.save();c.translate(x,y);c.rotate(x<500?-.98:.13*Math.sin(x));
  c.beginPath();
  for(let j=0;j<42;j++){
   const a=j*pi/21,r=1+.16*Math.sin(a*7+x)+.21*Math.cos(a*3+y);
   c.lineTo(Math.cos(a)*w*r,Math.sin(a)*w*.137*r)
  }
  c.closePath();c.strokeStyle='#75542c88';c.stroke();c.clip();
  const g=c.createLinearGradient(0,-4,0,5);g.addColorStop(0,'#68624fcc');g.addColorStop(.55,'#93a9b9');g.addColorStop(1,'#e2ba87');
  c.fillStyle=g;c.fillRect(-40,-9,80,18);
  dot(c,Math.sin(t+x)*3,-.25,w*.51,.33,'#fff4dcad');c.restore()
 }
}
// Depth is anchored to the landscape, independent of the camera zoom.
// Construction layers are no longer sampled after the water bake.
for(const g of [sky,forest,shadows,light,soft])g.canvas.width=1;
// Keep the ground beams below the foliage. Break each streak with small gaps.
const air=layer(W,146),sidelight=layer();
// Patches of seed heads sit at the grassy margins of the clearing.
for(const [x,y,w] of [[311,366,51],[497,264,21],[417,183,32],[542,321,42],[741,299,49],[194,116,31],[638,82,19]]){
 for(let i=0;i<38;i++){
  const u=x+(rand()-rand())*w,v=y+(rand()-rand())*12,h=rand()*6+2;
  const k=(Math.floor(v*S)*W*S+Math.floor(u*S))*4;
  if(soil[k]>=soil[k+1]||soil[k+2]>soil[k+1]||ground.isPointInPath(lakePath,u*S,v*S))continue;
  stroke(ground,[[u,v],[u-.6,v-h]],'#44591eaa',.6);
  dot(ground,u,v-h+.5,1.2,.71,'#6b462c');
  dot(ground,u-.6,v-h,.84,.85,i%4?'#fff3bf':'#f0a13c')
 }
}
ground.save();ground.globalCompositeOperation='screen';
for(const [x,y,len,w] of [[245,33,170,12],[377,43,190,19],[452,170,163,12],[518,240,194,24],[685,189,118,10],[327,333,91,11]]){
 ground.save();ground.translate(x,y);ground.rotate(.43);
 for(let i=0;i<85;i++){
  const u=(rand()-.5)*len,v=(rand()-.5)*w*1.45;
  glow(ground,u,v,1+rand()**3*16,.36+rand()*3.7,'#ffcc563b')
 }
 ground.restore()
}
ground.restore();
const haze=air.createLinearGradient(0,0,0,146);
haze.addColorStop(0,'#93b5c31e');haze.addColorStop(.74,'#f6d5980c');haze.addColorStop(1,'#ffffff00');
air.fillStyle=haze;air.fillRect(0,0,W,146);
for(const o of moving){
 if(!crowns.has(o)&&!needles.has(o))continue;
 const {x,y,s}=o;
 glow(ground,x,y,19*s,5*s,'#121b18bc');
 ground.save();ground.translate(x,y);ground.rotate(.43);
 glow(ground,20,0,32,3.5,'#14242ba6');ground.restore();
}
// Sunbreaks fade along the rays, leaving the near bank and water unobscured.
for(const [x,y,len,width] of [[38,34,117,15],[226,36,164,30],[342,32,199,14],[453,68,205,28],[488,216,175,18],[700,192,133,10]]){
 sidelight.save();sidelight.translate(x,y);sidelight.rotate(.43);
 for(let i=0;i<24;i++){
  glow(sidelight,(rand()-.5)*len,(rand()-.5)*width,len*(.23+rand()*.66),.7+rand()*4,'#ffc75725')
 }
 sidelight.restore()
}
sidelight.globalCompositeOperation='destination-out';
for(const o of moving){
 if(!crowns.has(o)&&!needles.has(o))continue;
 glow(sidelight,o.x,o.y-52*o.s,55*o.s,54*o.s,'#ffffffef')
}
// Sunlight scattered through gaps above the clearing. Bake once.
const scatter=layer(W,245);
for(const [x,y,len,w,a] of [[81,41,173,26,.52],[82,57,124,5,.53],[199,36,251,8,.44],[262,39,223,22,.42],[302,31,211,4,.41],[412,18,263,12,.36],[441,39,250,4,.37],[498,25,178,7,.35],[62,163,131,9,.44],[459,203,123,9,.39]]){
 scatter.save();scatter.translate(x,y);scatter.rotate(a);
 glow(scatter,0,0,len,w*2.4,'#ffba461b');
 glow(scatter,0,0,len,w,'#ffbc4e48');
 glow(scatter,-len*.14,-w*.39,len*.8,w*.19,'#ffdf8133');
 scatter.restore()
}
scatter.globalCompositeOperation='destination-out';
for(const o of moving)if(crowns.has(o)||needles.has(o))
 glow(scatter,o.x,o.y-49*o.s,42*o.s,39*o.s,'#ffffffff');
function morningAir(t){
 c.drawImage(air.canvas,0,0,W,146);
 c.save();
 c.globalCompositeOperation="multiply";c.drawImage(shade.canvas,0,0,W,H);
 c.globalCompositeOperation="source-over";
 c.globalAlpha=.47;c.drawImage(mist.canvas,38+Math.sin(t*.45)*11,124,328,51);
 c.globalAlpha=.24;c.drawImage(mist.canvas,327+t*2,4,522,56);
 c.globalAlpha=1;c.globalCompositeOperation='screen';
 c.globalAlpha=.77+.08*Math.sin(t*.64);c.drawImage(scatter.canvas,0,Math.sin(t*.4)*1.1,W,245);
 c.globalAlpha=.62+.14*Math.sin(t*.72);c.drawImage(sidelight.canvas,0,Math.sin(t)*1.3,W,H);
 c.globalAlpha=.26;c.drawImage(highlights.canvas,0,0,W,H);
 c.globalAlpha=1;for(const [x,y,w] of [[-200,178,20],[-85,147,9],[5,226,27],[136,210,14]]){
  c.save();c.translate(x+Math.sin(t*.42+x)*3,0);c.rotate(.43);
  glow(c,y,0,y*1.25,w,'#ffcc7022');c.restore()
 }
 c.globalAlpha=.71+.11*Math.sin(t*.84);c.drawImage(shafts.canvas,Math.sin(t*.6)*4,0,W,H);
 c.globalAlpha=1;glow(c,4,2,295,192,'#ff952935');glow(c,37,4,148,94,'#ffdf8e21');
 glow(c,168,124,220,126,'#ffcc6e0d');glow(c,623,63,196,97,'#ffba5618');
 for(const [x,y,p,r] of dust){
  const u=x+Math.sin(t*.68+p)*6+t*1.3+4*breeze(x,t),v=y-t*1.9+Math.sin(p*3+t)*2;
  c.globalAlpha=.5+.5*Math.sin(p+t*1.6);dot(c,u,v,r,r,'#fff7ba');
  if(r>.91)glow(c,u,v,4,4,'#ffc2447a')
 }
 c.globalAlpha=1;c.globalCompositeOperation='multiply';
 const edge=c.createRadialGradient(389,140,152,395,169,510);
 edge.addColorStop(0,'#ffffff');edge.addColorStop(1,'#e3e0e8');
 c.fillStyle=edge;c.fillRect(0,0,W,H);c.restore()
}



const runButton=$("#run"),clock=$("small");
function render(){
 c.setTransform(S,0,0,S,0,0);c.lineCap=c.lineJoin='round';
 c.save();
 const z=1+.033*(1-Math.cos(t*pi/10));
 c.translate(407,196);c.scale(z,z);c.translate(-407,-196);
 c.drawImage(lit?ground.canvas:terrain.canvas,0,0,W,H);
 if(lit)morningGround(t);
 c.save();c.beginPath();c.ellipse(209,238,159,93,0,0,pi*2);c.clip();ripples(t);c.restore();
 if(lit)c.drawImage(fringe.canvas,0,105,404,255);
 for(const o of moving){
  if(lit&&o.k==='鱼群')wakes(o,t+3.6);
  if(lit&&o.k==='芦苇'){
   c.save();c.translate(o.x,o.y);c.transform(o.x>120 ? .88 : -.59,0,-.14*breeze(o.x,t),o.x>120?1.06:.71,0,0);
   c.drawImage(sedge.canvas,-52,-55,105,62);c.restore();continue
  }
  if(lit&&o.k==='渔船'){fishingBoat(o,t+3.6);continue}
  if(o.k==='鹿'||o.k==='野兔'){if(lit){brush.fauna().pose(o,t+3.6);wildlifeLight(o,t+3.6)}else{animalBrush.fauna().pose(o,t+3.6);brush.draw(o,t+3.6)}continue}
  const sways=lit&&(crowns.has(o)||needles.has(o)||['花丛','芦苇','野草'].includes(o.k));
  if(sways){
   c.save();c.translate(o.x,o.y);
   c.transform(1,0,-breeze(o.x,t)*(crowns.has(o)||needles.has(o) ? .035 : .18),1,0,0);
   if(crowns.has(o)&&profiles.has(o.x)){
    const [width,height,lean]=profiles.get(o.x);
    c.transform(width,0,lean,height,0,0)
   }
   c.translate(-o.x,-o.y)
  }
  if(lit&&o.k==='村落')hearth(t);else brush.draw(o,t+3.6);
  if(lit&&needles.has(o)){
   c.save();c.translate(o.x,o.y);c.scale(o.s,o.s);c.rotate(.012*Math.sin(t*1.5+o.x));
   c.drawImage(needles.get(o),-44,-127,88,132);c.restore()
  }
  if(lit&&crowns.has(o))c.drawImage(crowns.get(o),o.x-72,o.y-145,144,150)
  if(sways)c.restore()
 }
 if(lit)drift(t);
 soldier();if(lit)morningAir(t);c.restore();
 const label=(Math.floor(t*10)/10).toFixed(1)+' / 10s';
 if(clock.textContent!==label)clock.textContent=label;
 $('i').style.width=t*10+'%';
 $('#reset').hidden=t>=10;
 const action=playing?'暂停':t>=10?'重播':t?'继续':'开始';
 if(runButton.textContent!==action)runButton.textContent=action;
 if(view.dataset.light!==String(lit)){
 view.dataset.light=String(lit);
 view.style.filter=lit?'contrast(1.12) saturate(1.075) brightness(1.015)':'none';
 $('#compare').textContent=lit?'看原画':'看晨光'
 }
}
function tick(now){
 if(!playing)return;
 const dt=Math.min((now-last)/1000,10-t);last=now;t=Math.min(10,t+dt);
 const d=Math.sign(target-walker)*Math.min(Math.abs(target-walker),dt*70);
 if(d){walker+=d;face=Math.sign(d);steps+=Math.abs(d)}
 if(t>=10)playing=false;render();if(playing)raf=requestAnimationFrame(tick)
}
let raf;
function play(reset=false){
 cancelAnimationFrame(raf);if(reset||t>=10)restart();
 playing=true;last=performance.now();render();raf=requestAnimationFrame(tick)
}
$('#run').onclick=()=>{if(playing){playing=false;cancelAnimationFrame(raf);render()}else play()};
$('#reset').onclick=()=>play(true);
$('#compare').onclick=()=>{lit=!lit;render()};
view.onpointerdown=e=>{
 if(!playing)play();
 const b=view.getBoundingClientRect(),z=1+.033*(1-Math.cos(t*pi/10));
 const x=407+((e.clientX-b.left)*W/b.width-407)/z,y=196+((e.clientY-b.top)*H/b.height-196)/z;
 if(((x-209)/159)**2+((y-238)/93)**2<1){rings=rings.filter(r=>t-r[2]<2.2).slice(-9);rings.push([x,y,t])}
 else{let best=Infinity;route.forEach(([u,v],i)=>{const d=(x-u)**2+(y-v)**2;if(d<best){best=d;target=i}})}
};
document.onvisibilitychange=()=>{if(document.hidden&&playing)$('#run').click()};
restart();render()
})();
