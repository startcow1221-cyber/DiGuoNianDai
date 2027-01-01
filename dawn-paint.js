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
 return {crown,meadow,glow,get state(){return seed}}
}
