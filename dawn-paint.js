// Shared painting passes for the fixed camera and editable landscapes.
function dawnPaint(initial){
 'use strict';
 let seed=initial;
 const pi=Math.PI;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function glow(g,x,y,w,h,color){
 g.save();g.translate(x,y);g.scale(w,h);
 const a=g.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
 g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
}
function dot(g,x,y,r,h,col){
 g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,h,0,0,pi*2);g.fill()
}
function stroke(g,path,color,w){
 g.beginPath();for(const [x,y] of path)g.lineTo(x,y);
 g.strokeStyle=color;g.lineWidth=w;g.stroke()
}

 function crown(o,doc,layer,S){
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
 return g.canvas
 }
function meadow(ground,W,H,S,soil,editor=false){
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
  const edge=editor?20:Math.min(Math.max(x-178,y-84),Math.hypot(x-574,(y-100)*1.84)-79,
   Math.hypot(x-208,(y-238)*1.62)-162)+jitter;
  if(soil[k]>=soil[k+1]||soil[k+2]+21>=soil[k+1]||edge<0)continue;
  const fade=Math.min(1,edge/19),wet=noise(x/67,y/37),clump=noise(x/19,y/10);
  const slope=y-.375*x+noise(x/55,y/27)*4;
  const sun=noise(x/135,slope/19)*.85+noise(x/72,slope/6)*.43;
  const turf=fade*(sun*58+wet*16+clump*9+Math.min(1,y/(H*.5))*36-26);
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
 for(let i=0;i<(editor?W*H*.009:3100);i++){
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
 if(!editor)for(let y=158;y<H;y++){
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

function houses(hamlet,rand){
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
}
function fishing(c,doc,layer,breeze){
 const S=2;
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
function fishingBoat(o,time,waterClip){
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
 if(waterClip)c.clip(waterClip);
 reflectSkiff(o.x,water,68+bob+4*o.s,time,gust);
 c.globalAlpha=1;glow(c,o.x,water,45,6,'#0a242bb9');
 for(let j=0;j<4;j++){
  const p=(time*.34+j*.25)%1;
  c.globalAlpha=.46*(1-p);c.strokeStyle='#ffefc7';c.lineWidth=.8;
  c.beginPath();c.ellipse(o.x,water-1,34+p*21,3+p*11,0,.1,pi-.2);c.stroke()
 }
 c.restore();c.drawImage(g.canvas,o.x-56,o.y-68,112,98)
}
 return fishingBoat
}
function breeze(x,t){
 const f=t-x/245;
 return .42+.12*Math.sin(f*2)+.64*Math.exp(-((f-2.2)**2)/.96)+.33*Math.exp(-((f-6)**2)/.58)
}
 function pine(layer,rand){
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
 return g.canvas
 }
 return {pine,crown,meadow,glow,houses,fishing,breeze,rand,get state(){return seed}}
}
