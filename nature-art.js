// Individual landscape assets. All coordinates are relative to the root.
const NatureArt=(()=>{
 const variants={
  山岩:['叠嶂','孤峰','断崖','双峰','卧石'],
  松树:['云塔','迎风','双干','老松','幼林'],
  阔叶:['圆冠','分杈','斜生','展伞','新枝'],
  红枫:['层霞','临水','双焰','垂枝','疏影'],
  灌木:['矮丛','高枝','野果','丛生','蓬球'],
  野草:['披针','长穗','风梳','茅团','细芒'],
  花丛:['白菊','金盏','紫穗','山丹','繁星'],
  苔藓:['绒毯','附石','溪痕','环生','孢枝'],
  碎石:['崩落','卵石','石片','散砾','石堆']
 };
 const cache=new Map(),pi=Math.PI,TAU=2*pi;
 const has=k=>Object.hasOwn(variants,k);
 const tree=k=>['松树','阔叶','红枫'].includes(k);
 const rock=k=>k==='山岩'||k==='碎石';
 function bake(k,v,season){
  const stamp=document.createElement('canvas'),big=tree(k)||k==='山岩';
  const W=big?176:94,H=big?174:84,bottom=big?26:19;
  const scale=big?2.5:3;
  stamp.width=W*scale;stamp.height=H*scale;
  const g=stamp.getContext('2d');g.scale(scale,scale);g.translate(W/2,H-bottom);
  g.lineCap=g.lineJoin='round';
  const R=dawnPaint(9237+v*1147+Object.keys(variants).indexOf(k)*993).rand;
  const frost=season==='冬景',fall=season==='秋景',spring=season==='春景';
  function path(p,col,w=0){
   g.beginPath();for(const a of p)g.lineTo(...a);
   if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
   else{g.closePath();g.fillStyle=col;g.fill()}
  }
  function oval(x,y,w,h,color,angle=0){
   g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=color;g.fill()
  }
  function grad(x,y,a,b,colors){
   const fill=g.createLinearGradient(x,y,a,b);
   colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color));return fill
  }
  const greens=frost?['#1f3432','#3c5550','#6d8378','#adc1b7','#e0ebe6','#fffdf3']:
   spring?['#203928','#38562b','#648833','#92ad41','#b9d459','#f1ee95']:
   ['#162c23','#294729','#48602c','#728732','#adc14d','#f3dc74'];
  const colors=frost?greens:k==='红枫'?(spring?
   ['#471f23','#852c2c','#b74c37','#dd7543','#f69d52','#ffe499']:
   ['#401c15','#742116','#ae3119','#dd4817','#fa812b','#ffca61']):
   fall&&k==='阔叶'?['#4e2811','#824019','#b96912','#e29b1d','#ffcb39','#fff39a']:greens;
  function clump(x,y,r,h,palette=colors,count=116){
   oval(x+1,y+1,r*.9,h*.86,palette[0]);
   const maple=k==='红枫';
   for(let n=0;n<count;n++){
    const a=R()*TAU,d=Math.sqrt(R()),u=d*Math.cos(a),b=d*Math.sin(a);
    const X=x+r*u,Y=y+h*b;
    const value=2.5-u*1.45-b*2.4+(1-d)*1.1+R()*1.5-1;
    const i=Math.max(0,Math.min(4,Math.floor(value)));
    const z=(.75+R()*1.4)*Math.min(2.3,r*.26);
    g.save();g.translate(X,Y);g.rotate(u*.75+R()*.85-.35);g.scale(z,z);
    path([[-1,0],[0,-.47],[1,.08],[.22,.79]],'#281b154f');
    path(maple?[[-1,0],[-.45,-.19],[-.65,-.69],[-.1,-.4],[.24,-1],[.44,-.45],[1,-.64],[.56,.23],[.04,.62]]:
     [[-1,0],[-.55,-.54],[.21,-.72],[1,-.18],[.5,.44],[-.24,.6]],palette[i]);
    path([[-1,0],[-.57,-.48],[.21,-.69],[.86,-.2],[0,-.24]],palette[i+1]);
    if(i>=3&&n%4===0)path([[-.93,-.12],[-.57,-.49],[.22,-.7]],'#fff9d3bf',.14);
    g.restore()
   }
  }
  function limb(x,y,u,b,w){
   const mid=[x+(u-x)*.42+(R()-.5)*w,y+(b-y)*.58];
   path([[x,y],mid,[u,b]],'#402720',w);
   path([[x-w*.2,y],[mid[0]-w*.21,mid[1]],[u,b]],'#885431',w*.43);
   path([[x-w*.33,y],[mid[0]-w*.34,mid[1]],[u,b]],'#e5aa60',w*.087)
  }
  function broad(){
   const designs=[
    [[0,-83,23],[-26,-59,19],[23,-57,21],[2,-56,25],[-20,-80,19],[20,-81,18],[1,-96,17]],
    [[-32,-79,23],[21,-92,21],[-42,-63,16],[42,-70,17],[-12,-58,15],[9,-81,16]],
    [[-48,-59,18],[-22,-57,20],[-38,-75,20],[-7,-88,16],[17,-62,16]],
    [[-48,-56,17],[48,-56,17],[-23,-69,24],[16,-68,24],[1,-81,19],[5,-54,18]],
    [[12,-102,15],[-15,-74,12],[20,-55,15],[-7,-92,14],[28,-82,12],[-22,-49,12]]
   ];
   const maple=k==='红枫',bend=(maple?[6,-23,2,14,-12]:[0,-4,-13,1,4])[v];
   const trunk=v===4?4:8;
   for(let j=-1;j<2;j++)limb(j*trunk*1.35,1,0,-9,2.5);
   limb(0,0,bend,-37,trunk);
   const clusters=designs[maple?[0,2,1,3,4][v]:v].map(([x,y,r],i)=>[x+(maple?Math.sin(i*3.8)*8:0),y+(maple?7+Math.cos(i*7)*7:0),r]);
   for(const [x,y,r] of clusters){
    limb(bend*.71,-27,x,y,trunk*.54);
    limb(x*.62+bend*.28,y*.78,x+r*.8,y-6,1.45)
   }
   for(const [x,y,r] of clusters){
    clump(x,y,r,r*(v===3?.56:.8),colors,166);
    clump(x-r*.32,y-r*.42,r*.68,r*.42,colors,80);
    if(maple&&v===3)clump(x+5,y+12,r*.61,r*.63,colors,78)
   }
  }
  function pine(){
   const needles=frost||spring?greens:fall?['#172f27','#244638','#465b32','#727839','#acac53','#f2db87']:['#0f2623','#1c3c30','#385533','#596f32','#96a643','#ebd779'];
   const trunks=[[[0,0,1]],[[0,-28,.88]],[[-5,-18,.84],[3,18,1]],[[0,16,.87]],[[-15,-20,.52],[0,3,.78],[17,21,.44]]][v];
   for(const [root,tip,s] of trunks){
    limb(root,0,tip,-120*s,6*s);
    for(let j=0;j<10;j++){
     if(v===3&&[0,2,4,7].includes(j))continue;
     const f=.23+j*.079,y=-119*f*s,x=root+(tip-root)*f;
     for(const side of [-1,1]){
      const span=(v===3?59:37)*(1-f*.84)*s*(.8+R()*.43)*(v===1?1-side*.47:1);
      if(v===3&&((side===1&&j===1)||(side===-1&&j===3)))continue;
      const u=x+side*span,b=y+(v===3?-4-R()*12:span*.48);
      limb(x,y,u,b,1.7*s);
      for(let n=0;n<85;n++){
       const d=R(),a=x+(u-x)*d+(R()-.5)*8*s,Y=y+(b-y)*d-(1-d)*12*s+R()*5*s;
       const w=side*(2+R()*5)*s,h=(3+R()*8)*s;
       const i=Math.min(4,Math.floor(R()*2.7+(side<0?1.6:0)+(d>.79?.7:0)));
       path([[a,Y],[a+w,Y+h],[a-side*1.7*s,Y+h*.6]],needles[i]);
       path([[a,Y],[a+w*.7,Y+h*.72]],needles[i+1],.58*s)
      }
     }
    }
   }
  }
  function block(x,y,w,h){
   g.save();g.translate(x,y);g.scale(w,h);
   const p=R()*.55-.34,b=R()*.19;
   const outline=[[-1,0],[-.85,-.38],[-.9,-.42],[-.56,-.84],[-.28,-1],[.4,-.95],[.67,-.63-b],[.71,-.34],[1,-.09],[.32,.06]];
   path(outline,grad(-.5,-.9,.23,0,['#d1b98e','#978671','#514c41']));g.clip();
   path([[p,-.78],[.4,-.95],[1,-1],[1,.2],[p-.22,.1],[p+.08,-.46]],'#484442');
   path([[-.6,-.84],[-.28,-1],[.4,-.95],[.14,-.82],[p,-.78]],frost?'#edf1eb':'#e1c799');
   path([[p,-.78],[.4,-.95],[.68,-.7],[p+.08,-.46]],'#746a60');
   for(let i=0;i<110;i++){
    const u=R()*2-1,z=-R();
    path([[u,z],[u+.28*R(),z-.05],[u-.12,z+R()*.26]],i%2?'#fff5cf27':'#312b232c')
   }
   for(let i=0;i<8;i++){
    const u=R()*1.4-.75,z=-R();
    path([[u,z],[u-.12,z+.14],[u-.1,z+.2],[u-.2,z+.25]],'#2c2b277a',.018)
   }
   path([[-.62,-.83],[-.28,-.99],[.43,-.94]],'#fff6c9',.032);g.restore()
  }
  function stone(){
   const shapes=[
    [[-36,0,33,49],[4,-9,37,76],[39,1,31,39],[-13,4,24,33]],
    [[-5,0,38,108],[29,0,22,37],[-35,1,16,21]],
    [[-33,0,33,66],[6,0,30,68],[35,3,29,22]],
    [[-28,0,29,90],[22,0,33,69],[0,1,14,19]],
    [[-42,0,31,19],[3,1,44,35],[46,0,24,18]]
   ];
   if(k==='山岩'){
    for(const a of shapes[v])block(...a);
    for(let i=0;i<34;i++){
     const x=(R()-.5)*[133,95,123,117,135][v],y=R()*9;
     if(i%3)block(x,y,2+R()*6,2+R()*6);else clump(x,y,6,3,greens,23)
    }
   }else{
    const n=[13,7,8,28,15][v];
    for(let i=0;i<n;i++){
     const d=i/n,x=(R()-.5)*[60,59,58,74,31][v],y=(d-.5)*19;
     const w=(.38+R())*[7,8,12,3,8][v],h=w*[.91,.62,.29,.76,1.1][v];
     if(v===1){
      oval(x+1,y+1,w*1.15,h*1.09,'#34402082');
      oval(x,y,w,h,grad(x-w*.35,y-h,x+w*.43,y+h,['#fff1c2','#988670','#393838']));
      for(let j=0;j<28;j++){
       const a=j*2.4,d=R()*.91;
       oval(x+w*d*Math.cos(a),y+h*d*Math.sin(a),.33,.18,j%2?'#fcf2cd8e':'#241f224d')
      }
     }
     else block(x,y-(v===4?11*(1-d):0),w,h)
    }
   }
  }
  function low(){
   if(k==='灌木'){
    const specs=[[[0,12,18],[-19,8,12],[19,7,13]],[[0,29,14],[-12,16,11],[9,14,11]],[[0,14,20],[15,7,11]], [[-24,15,11],[-5,8,9],[13,21,14],[25,9,10]],[[0,17,22]]];
    for(const [x,y,r] of specs[v]){
     limb(0,0,x,-y,2);
     clump(x,-y,r,v===4?r*.89:r*.64,greens,176);
     if(v===2)for(let i=0;i<14;i++){
      const u=x+(R()-.5)*r*1.5,b=-y+(R()-.5)*r;
      oval(u,b,1.8,1.7,spring?'#fff7de':'#c4431e');oval(u-.4,b-.72,.67,.51,'#ffdc91')
     }
    }
   }else if(k==='苔藓'){
    if(v===1)block(0,-1,22,19);
    for(let i=0;i<185;i++){
     const a=R()*TAU,d=v===3?.71+R()*.29:Math.sqrt(R());
     const x=Math.cos(a)*d*[27,20,35,27,18][v],y=Math.sin(a)*d*[10,6,4,12,8][v]+(v===2?Math.sin(x*.18)*5:v===1?-14:0);
     oval(x,y,2+R()*3,1+R()*2,grad(x,y-2,x,y+2,[greens[4],greens[2],greens[0]]));
     for(let n=0;n<7;n++)oval(x+R()*5-3,y+R()*2-2,.36+R()*.7,.5,greens[2+n%4]);
     if(v===4&&i%11===0){const h=R()*10+7;path([[x,y],[x+1,y-h]],'#a77531',.6);oval(x+1,y-h,1,2,'#eaaf48',.5)}
    }
   }else{
    const flowers=k==='花丛';
    for(let i=0;i<66;i++){
     const x=(R()-.5)*(flowers?49:[23,38,51,43,21][v]),y=R()*6-3;
     const h=(.31+R()*.68)*(flowers?20:[27,32,15,20,36][v]),u=x+(v===2?13:x*.36)+(R()-.5)*8;
     const b=[1.36,.49,.7,.88,.44][v]*(.55+R()*.65);
     g.beginPath();g.moveTo(x-b,y);g.quadraticCurveTo(x,y-h,u,y-h*.83);
     g.quadraticCurveTo(x+b,y-h*.62,x+b,y);g.fillStyle=grad(x,y,u,y-h,[greens[0],greens[i%3+1],greens[4+i%2]]);g.fill();
     if(i%3===0){
      g.strokeStyle=greens[5];g.lineWidth=.28;g.beginPath();g.moveTo(x-b,y);g.quadraticCurveTo(x,y-h,u,y-h*.83);g.stroke()
     }
     if(!flowers&&(v===1||v===4)&&i%5===0){
      path([[x,y],[u,-h-8]],greens[3],.8);
      for(let j=0;j<7;j++)oval(u+(j%2-.5)*1.5,-h-j-2,.68,1.52,j%2?'#b88737':'#ffdf84',j%2?.55:-.55)
     }
    }
    if(flowers)for(let j=0;j<[11,8,13,6,29][v];j++){
     const x=(R()-.5)*47,y=-[15,24,36,29,12][v]*(.51+R()*.61);
     path([[x-3,0],[x-2,y*.6],[x,y]],greens[2],1);
     if(frost){oval(x,y,2.5,1.3,'#fff8ec');continue}
     const r=[2,3,1.56,3.6,1.16][v]*(spring?1.15:fall?.85:1);
     const col=['#fff6cd','#ffb335','#b99de5','#fb7140','#ffe9de'][v];
     for(let n=0;n<9;n++){
      const a=n*TAU/9;
      if(v===2)oval(x+Math.sin(n*2)*1.4,y+n,1.7,1.3,n%2?col:'#8161a2');
      else{
       const u=x+Math.cos(a)*r,b=y+.7*Math.sin(a)*r;
       oval(u,b+.55,r*1.14,r*.54,'#4c28174d',a);
       oval(u,b,r*(.82+R()*.36),r*.52,grad(u-r,b-r,u+r,b+r,['#fff5b6',col,v===3?'#ae2712':'#df934a']),a);
       path([[x,y],[u,b]],'#a44a224d',.26)
      }
     }
     oval(x,y,r*.71,r*.57,'#aa570e');oval(x-.3,y-.6,r*.4,r*.25,'#ffe999')
    }
   }
  }
  const shadow=tree(k)?36:k==='山岩'?62:26;
  dawnPaint(0).glow(g,shadow*.2,1,shadow*1.19,shadow*.26,'#182217bc');
  if(tree(k)){
   for(let i=0;i<42;i++){
    const u=Math.sin(i*351)*17,b=Math.cos(i*432)*3;
    oval(u,b,1.7,.62,fall?['#9c4d16','#eaa727','#683911'][i%3]:greens[2+i%3],i)
   }
  }
  if(rock(k))stone();else if(k==='松树')pine();else if(tree(k))broad();else low();
  // Project each silhouette once into its own cached ground shadow.
  const shade=document.createElement('canvas');
  shade.width=stamp.width;shade.height=stamp.height;
  const sc=shade.getContext('2d');
  sc.drawImage(stamp,0,0);sc.globalCompositeOperation='source-in';
  sc.fillStyle='#18261e';sc.fillRect(0,0,shade.width,shade.height);
  g.save();g.globalCompositeOperation='destination-over';g.globalAlpha=.32;
  g.transform(.84,0,-.25,-.145,0,0);
  g.drawImage(shade,-W/2,bottom-H,W,H);g.restore();
  return {stamp,W,H,bottom}
 }
 function draw(c,o,t,season){
  const key=[o.k,o.form,season].join('/');
  if(!cache.has(key)){
   if(cache.size>=56)cache.delete(cache.keys().next().value);
   cache.set(key,bake(o.k,o.form,season))
  }
  const {stamp,W,H,bottom}=cache.get(key);
  c.save();c.translate(o.x,o.y);c.rotate(o.r*pi/180);c.scale(o.s,o.s);
  if(!rock(o.k)){
   const wind=Math.sin(t*1.6-o.x*.008)+.34*Math.sin(t*3.1+o.y*.02);
   c.transform(1,0,wind*(tree(o.k)?.023:o.k==='苔藓'?.012:.081),1,0,0)
  }
  c.drawImage(stamp,-W/2,bottom-H,W,H);c.restore()
 }
 return {variants,has,draw,tree}
})();
