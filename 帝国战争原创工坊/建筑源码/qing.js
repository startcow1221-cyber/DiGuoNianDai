// 盛京、北京与北边军镇
(()=>{
// 红衣炮的炮身也用于城台与铸炮场。炮车为游戏推演。
function barrel(){
 const bronze='#796045',high='#e1bf80',iron='#342b29';
 const grad=c.createLinearGradient(0,-27,0,25);
 for(const [t,col] of [[0,'#463933'],[.23,'#bc9c68'],[.44,bronze],[.8,'#40312c'],[1,'#231e20']])grad.addColorStop(t,col);
 dot(-119,0,12,ink);dot(-119,0,10,bronze);dot(-121,-3,5,high);
 path([[-116,-11],[-108,-24],[-95,-28],[78,-15],[109,-17],[109,18],[78,15],[-95,28],[-108,24],[-116,11]],grad);
 for(const x of [-97,-67,-14,64,100]){
  const h=23-x*.061;
  box(x-4,-h,9,h*2,grad);line(x-3,-h+1,x-3,h-1,high,1.7);line(x+4,-h,x+4,h,iron,2)
 }
 dot(109,0,8,ink,20);dot(109,-1,7,bronze,18);dot(111,0,4,iron,13);
 line(-88,-16,95,-11,'#ffd99285',2);
 box(-76,-32,10,9,bronze);box(89,-22,5,7,bronze);
 for(let j=0;j<4;j++){
  const a=-55+j*10;path([[a,-4],[a+4,-8],[a+9,-2],[a+5,3],[a,1]],null,high,1.4)
 }
 dot(7,5,15,ink);dot(7,5,12,bronze);dot(6,4,8,iron);dot(5,2,5,high)
}
function siege(){
 const timber='#a9391e',dark='#612c20',metal='#4b4340';
 function spar(x,t,a,b,w,col=timber){
  line(x,t,a,b,ink,w+3);line(x,t,a,b,col,w);line(x-1,t-2,a-1,b-2,tint(col,51),2)
 }
 function hub(x,t,r){dot(x,t,r+2,ink);dot(x,t,r,gold);dot(x-2,t-2,r*.6,'#ffe294')}
 function wheel(x,t,r){
  local(x,t,r/57,()=>{
   for(let j=0;j<7;j++)local(0,0,1,()=>{c.rotate(j*Math.PI/7);spar(-53,0,53,0,6,dark)});
   for(const [rad,w,col] of [[51,15,ink],[51,11,timber],[56,4,metal],[46,2,gold]]){
    c.beginPath();c.arc(0,0,rad,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
   for(let j=0;j<14;j++)hub(51*Math.cos(j*Math.PI/7),51*Math.sin(j*Math.PI/7),2);
   hub(0,0,15);dot(0,0,9,metal);hub(0,0,4)
  })
 }
 wheel(63,-75,51);
 // 两根平行辕木，短厚车床，红漆夹板和包铁横枋。
 for(let j=0;j<2;j++){
  const x=6*j,b=-9-29*j;
  spar(-157+x,b,-61+x,b-75,13,dark);
  spar(-162+x,b,-128+x,b,9,metal);
  for(let k=0;k<3;k++)spar(-143+x+5*k,b-19-4*k,-134+x+5*k,b-8-4*k,3,gold)
 }
 spar(-148,-10,-142,-39,9);
 spar(-106,-68,-28,-71,16);
 spar(-82,-63,-52,-113,13);spar(-105,-83,86,-89,17,dark);
 local(9,-145,1.15,()=>{c.rotate(-.36);barrel()});
 path([[-114,-108],[-94,-129],[-63,-129],[-52,-116],[-2,-125],[6,-150],[29,-151],[39,-128],[81,-125],[89,-93],[-106,-83]],timber);
 path([[-109,-105],[-51,-110],[48,-117],[80,-112]],null,gold,3);
 for(const x of [-97,-62,-28,50,74]){
  spar(x,-111,x+2,-89,7,metal);hub(x,-102,3)
 }
 hub(18,-139,12);dot(17,-140,7,metal);
 for(let j=0;j<3;j++)local(-106+j*7,-89,1,()=>{
  path([[-2,0],[-6,28],[0,23],[4,29],[3,0]],'#c8321e');
  hub(0,0,3)
 });
 spar(-114,-77,92,-85,13);wheel(22,-59,57)
}
function draw(key,time){
 const {stage,wood,wall,roof,orn}=o,royal=key==='hq',house=key==='house';
 const build=stage==='施工',fix=stage==='维修',burn=stage==='燃烧',down=stage==='坍塌',gone=stage==='废墟',wreck=down||gone;
 const broken=stage==='受损'||fix||burn||o.damage>0;
 const deep='#34242a',lacquer='#70271c',jade='#146258',leaf='#4a9276',ice='#9ad4ba',cream='#ffe4a0',
  tile=royal?'#edaa32':roof,edge=royal?jade:tint(roof,-29),stone='#c7b9a0',white='#f8e9c8';
 const leather='#8d512a',redwood='#b73c23';
 const R=o.rise/100,H=o.body/100,base=(royal?31:house?12:17)*o.base/100,y=-base-14,W=royal?180:house?125:key==='beacon'?115:173;
 function wash(a,b,top,bottom){
  const v=c.createLinearGradient(0,a,0,b);v.addColorStop(0,top);v.addColorStop(1,bottom);return v
 }
 function beam(x,y,a,b,w,col=wood){
  line(x,y,a,b,ink,w+2.5);line(x,y,a,b,col,w);line(x-1,y-1,a-1,b-1,tint(col,52),w*.22)
 }
 function bead(x,y,r=3,col=gold){
  dot(x,y,r+1,ink);dot(x,y,r,col);dot(x-.6,y-1,r*.5,cream)
 }
 function curl(x,y,z){
  local(x,y,z,()=>{
   const p=[[0,0],[8,-2],[11,-8],[6,-12],[1,-10],[3,-6],[6,-7]];
   path(p,null,ink,5);path(p,null,gold,2.6)
  })
 }
 function rail(x,a,b,end,count,red=false){
  const col=red?wood:stone;
  for(let j=0;j<=count;j++){
   const l=x+(b-x)*j/count,t=a+(end-a)*j/count;
   if(wreck){
    if(j===0||j===count){
     const direction=j===0?1:-1;
     beam(l,t,l,t-(j?13:22),6,col);
     beam(l,t-9,l+direction*14,t-6,5,col);
     if(!j&&count>1){
      beam(l,t-19,l+direction*22,t-16,5,col);
      beam(l+direction*20,t-16,l+direction*20,t-3,5,col)
     }
    }
    continue
   }
   if(j<count){
    const r=l+(b-x)/count,u=t+(end-a)/count;
    beam(l,t-4,r,u-4,4,col);beam(l,t-16,r,u-16,4,col);
    for(let f of [.32,.68])line(l+(r-l)*f,t+(u-t)*f-14,l+(r-l)*f,t+(u-t)*f-6,col,3)
   }
   beam(l,t,l,t-19,5,col);
   bead(l,t-21,3.5,red?gold:white)
  }
 }
 function deck(){
  const oct=royal,a=oct?76:W-18,k=oct?22:9;
  const points=(t,w)=>[[-w,t-k],[-a,t],[a,t],[w,t-k]];
  function course(t,h,w,col){
   path([...points(t,w),...points(t+h,w).reverse()],col);
   path(points(t+1,w),null,white,1.4);
   for(let s of [-1,1])line(s*a,t,s*a,t+h,'#695448',1.5)
  }
  course(-base,base,W-5,wash(-base,0,'#76635a','#c3b096'));
  for(let j=0;j<base-5;j+=9){
   if(j)path(points(j-base,W-5),null,'#745e53',1);
   for(let x=-a+10+j%18;x<a;x+=23)line(x,j-base,x,Math.min(0,j+9-base),'#745e53')
  }
  course(-6,6,W,stone);course(-base-5,9,W,stone);
  if(oct){course(-base+4,5,W-3,'#cbb69a');course(-12,6,W-3,'#af9a83')}
  path([...points(-base-5,W),[W-21,y-k-15],[-W+21,y-k-15]],'#d4bd98');
  path(points(-base-5,W),null,white,2);
  if(!royal)return;
  both(()=>{
   rail(48,y+7,a,y+7,oct?1:4);rail(a,y+7,W-4,y+7-k,oct?4:1)
  })
 }
 function steps(x,w){
  const h=-y+5,count=Math.ceil(h/7);
  for(let i=0;i<count;i++){
   const r=w+13*i/count,t=y+i*h/count;
   box(x-r,t,r*2,h/count,stone);line(x-r,t+1,x+r,t+1,white,2)
  }
  for(const s of [-1,1])beam(x+w*s,y,x+(w+14)*s,5,7,stone);
  if(!royal)return;
  path([[-13,y],[13,y],[19,5],[-19,5]],'#d8cbae');
  for(const s of [-1,1]){beam(13*s,y,19*s,5,3,white);rail(48*s,y+5,60*s,5,2)}
  for(let i=0;i<3;i++)curl(-5,y+(i+1)*h/3,.83)
 }
 // 两侧翼角和前面各自投影，瓦垄从坡顶连续铺到滴水。
 function roofFace(w,b,h,ridge,oct=false,hip=false){
  const top=b-h*R,side=oct?.415:hip?.72:royal?.82:.91;
  function at(u,t){
   const k=Math.abs(u),v=Math.max(0,(k-side)/(1-side));
   const x=(ridge*u)*(1-t)+w*u*t;
   const lift=(oct?28:hip?19:house?7:13)*v+(oct?5:3)*k*k;
   return [x,top+(b-top)*(t*(1.42-.42*t))-lift*t*t]
  }
  function strip(l,r,u,v,col,st=ink){
   const p=[];for(let j=0;j<=16;j++)p.push(at(l+(r-l)*j/16,u));
   for(let j=1;j<9;j++)p.push(at(r,u+(v-u)*j/9));
   for(let j=16;j>=0;j--)p.push(at(l+(r-l)*j/16,v));
   for(let j=8;j>0;j--)p.push(at(l,u+(v-u)*j/9));
   path(p,col,st)
  }
  const bottom=[];for(let j=-24;j<=24;j++)bottom.push(at(j/24,1));
  path([...bottom,...bottom.slice().reverse().map(([x,t])=>[x,t+10])],deep);
  strip(-1,1,0,1,wash(top,b,tint(tile,-47),tint(tile,32)));
  if(oct||hip){
   strip(-1,-side,0,1,'#fff6ac36',null);strip(side,1,0,1,'#491b1747',null)
  }
  strip(-1,1,.81,1,edge);
  const n=Math.round(w/7);
  for(let j=-n;j<=n;j++){
   const u=j/n,p=Array.from({length:9},(_,i)=>at(u,i/8)),[x,t]=p[8];
   path(p,null,'#41271e77',2);
   path(p.slice(0,8).map(([l,t])=>[l+1.7,t]),null,royal?'#ffe18b':'#bec0b6',1.3);
   dot(x,t,3.1,ink);dot(x,t-1,2.5,royal?leaf:tint(tile,32));dot(x-.7,t-1.4,1,royal?cream:'#eee0c9')
  }
  for(const u of oct||hip?[-1,-side,side,1]:[-1,1]){
   const p=Array.from({length:10},(_,i)=>at(u,i/9));
   path(p,null,ink,7);path(p,null,edge,5);path(p.map(([x,t])=>[x-1,t-1]),null,royal?ice:'#adaca4',1.6);
   const [x,t]=p[9];
   if(orn&&royal){
    local(x,t,Math.sign(u)*.75,()=>{
     path([[-12,-2],[-10,-13],[-4,-11],[0,-17],[4,-13],[10,-12],[7,-6],[1,-3],[0,1]],tile);
     dot(1,-11,1.7,ink);line(4,-7,8,-8,ink,1.4)
    });
    if(h>40)for(let k=0;k<3;k++){const [a,q]=at(u,.79-.09*k);bead(a,q-4,2.4)}
   }
  }
  if(hip||house){
   beam(-ridge,top-2,ridge,top-2,8,royal?tile:roof);
   if(orn)both(()=>local(ridge,top,.75,()=>{
    // 吻口夹住正脊，背鳍朝外，尾梢向内回卷。
    path([[-15,1],[-11,-6],[-16,-11],[-7,-13],[0,-21],[7,-17],[5,-12],[10,-5],[7,2]],tile);
    line(-15,-5,-3,-5,ink,2);path([[0,-19],[-6,-21],[-9,-17],[-6,-14],[-4,-16]],null,edge,3);dot(-5,-10,2,white)
   }))
  }
 }
 function finial(t,z=1){
  local(0,t,z,()=>{
   box(-14,-6,28,8,jade);box(-10,-12,20,6,tile);
   path([[-6,-11],[-9,-18],[-5,-24],[5,-24],[9,-18],[6,-11]],leaf);
   for(let i=0;i<3;i++)beam(-7+i,-24-4*i,7-i,-24-4*i,3,gold);
   path([[-5,-34],[-6,-40],[0,-51],[6,-40],[5,-34]],tile);bead(0,-37,3.6)
  })
 }
 function bracket(w,t,n){
  box(-w-6,t,w*2+12,13,deep);box(-w-4,t+10,w*2+8,6,jade);
  line(-w-4,t+11,w+4,t+11,ice,2);
  for(let i=-n;i<=n;i++)local(w*i/n,t+8,1,()=>{
   path([[-11,-6],[-8,-6],[-6,-3],[6,-3],[8,-6],[11,-6],[9,1],[4,4],[-4,4],[-9,1]],leaf);
   box(-4,-7,8,13,wood);line(-8,-2,8,-2,cream,1.7);if(orn)bead(0,5,1.8)
  })
 }
 function screen(x,t,w,h,door=false){
  box(x,t,w,h,lacquer);box(x+2,t+3,w-4,h*.62,house?'#d5c6a3':'#39252a');
  const col=house?'#674032':'#da8341';
  for(let i=1;i<=3;i++)line(x+w*i/4,t+3,x+w*i/4,t+h*.62,col,1.3);
  for(let i=1;i<=4;i++)line(x+2,t+3+h*i*.11,x+w-2,t+3+h*i*.11,col,1.2);
  box(x+2,t+h*.68,w-4,h*.28,door?wood:lacquer);
  if(orn&&!house)bead(x+w/2,t+h*.81,Math.min(w*.22,4))
 }
 function doors(w,t,h,count,open){
  box(-w,t,2*w,h,deep);
  const d=w*2/count;
  for(let i=0;i<count;i++){
   if(open&&(i===count/2-1||i===count/2))continue;
   screen(-w+i*d,t+4,d,h-5,true)
  }
  if(open){
   box(-d+3,t+9,2*d-6,h-12,wash(t,t+h,'#241723','#783925'));
   for(let j=0;j<3;j++)line(-d+4,t+h-2-j*4,d-4,t+h-2-j*4,gold,1.3)
  }
 }
 function post(x,t,b,dragon=false){
  beam(x,t,x,b,dragon?14:10,wood);box(x-8,b-6,16,7,stone);
  if(!orn||!dragon)return;
  for(let i=0;i<3;i++){
   const q=t+16+i*16;
   const p=[[x-8,q+6],[x+7,q-1],[x+9,q-6],[x+3,q-10],[x-7,q-9]];
   path(p,null,ink,6);path(p,null,gold,4);path(p,null,cream,1.4)
  }
  curl(x-4,t+9,.94);bead(x-2,t+5,3)
 }
 function hall(){
  const e=y-83*H,upper=e-69*H;
  both(()=>local(51,y,1,()=>{
   c.transform(1,-.22,0,1,0,0);
   local(41,-4,1,()=>doors(41,-71*H,71*H,6,false));
   post(81,-73*H,-3);post(42,-71*H,-3);
   local(40,0,1,()=>bracket(43,-84*H,3))
  }));
  doors(52,e+9,y-e-9,6,true);post(-52,e+15,y,true);post(52,e+15,y,true);
  bracket(56,e,4);
  if(orn){curl(-12,e+28,.8);curl(12,e+28,-.8);bead(0,e+22,6,'#dc5426')}
  box(-107,upper,214,48*H,lacquer);
  for(let i=-4;i<=4;i++)post(i*25,upper,upper+40*H);
  bracket(113,upper+2,8);
  roofFace(178,e,43,108,true);
  roofFace(154,upper,76,4,true);
  finial(upper-76*R,.9)
 }
 function home(){
  const b=y-75*H;
  box(-110,b,220,y-b,wall);
  box(-110,y-16,220,16,'#907560');
  for(let i=0;i<4;i++)post(-108+i*72,b,y);
  for(let i=0;i<2;i++){
   const x=-102+i*72;
   box(x,b+14,60,42*H,lacquer);
   for(let j=0;j<3;j++)screen(x+2+j*19,b+15,19,40*H)
  }
  local(71,0,1,()=>doors(24,b+14,y-b-14,2,false));
  beam(-116,b+5,116,b+5,10);
  roofFace(137,b,58,109);
  if(orn){
   for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
    const x=-109+j*10+i*5,t=y+1-i*8;
    box(x-7,t-8,14,7,'#8b4628');bead(x+6,t-4,4,'#c68c4b')
   }
  }
  if(orn)for(const x of [44,99]){line(x,b+8,x,b+31,ink,2);dot(x,b+23,6,'#be3724',9);line(x,b+28,x,b+37,gold,2)}
 }
 function chimney(){
  const h=wreck?(gone?17:42):157;
  path([[-130,y],[-123,y-h],[-110,y-h],[-106,y]],'#887866');
  for(let j=5;j<h;j+=8)line(-126+j*.03,y-j,-109,y-j,'#584539');
  if(!wreck){box(-127,y-h,20,9,deep);box(-129,y-h-5,25,6,roof)}
 }
 function pavilion(x){
  local(x,y,1,()=>{
   const e=-76*H;
   box(-54,e,108,-e,deep);doors(49,e+18,-e-18,6,true);
   for(let a of [-59,-29,29,59])post(a,e+9,0);
   bracket(61,e,4);roofFace(83,e,61,3);finial(e-61*R,.54);
   for(let a of [-60,34])rail(a,-1,a+26,-1,1,true)
  })
 }
 function standards(){
  for(let s of [-1,1])local(14*s,y+9,s,()=>{
   beam(0,0,0,-130,4,'#ab7841');bead(0,-132,4);
   path([[3,-122],[42,-117],[42,-64],[32,-69],[24,-63],[16,-69],[3,-66]],s===1?'#992d1d':'#193a5d');
   path([[7,-116],[37,-112],[37,-73],[7,-74]],s===1?'#e0a82f':'#efdeb7',gold,2);
   bead(20,-94,9);dot(20,-94,5,jade);box(-7,-8,14,9,stone)
  })
 }
 function frame(x,t,w,b){
  for(let j=0;j<=3;j++)beam(x+w*j/3,b,x+w*j/3,t,5,'#ab7441');
  for(let i=0;i<4;i++){
   let q=t+8+i*(b-t-14)/4;
   beam(x-6,q,x+w+6,q,5,'#cf9653');
   for(let j=0;j<4;j++)line(x+w*j/3-3,q+3,x+w*j/3+3,q-3,ink,2)
  }
  beam(x,b-4,x+w,t+7,4,'#c58f55');beam(x+w,b-4,x,t+7,4,'#c58f55')
 }
 function site(x,w,height){
  const t=y-height;
  for(let j=-2;j<=2;j++)beam(x+w*j/2,y,x+w*j/2,t,10);
  beam(x-w-9,t,x+w+9,t,9);
  beam(x-w-13,t+5,x,t-47,7);beam(x+w+13,t+5,x,t-47,7);
  frame(x-w-6,t-11,w+9,y+5);
  for(let i=0;i<3;i++)beam(x+8,y-i*7,x+w-5,y-i*7,6,'#a97749')
 }
 function rubble(x,t,w){
  local(x,t,1,()=>{
   dot(0,0,w+3,'#301e194d',7);
   path([[-w,0],[-w*.72,-8],[-w*.53,-6],[-w*.24,-14],[0,-10],[w*.27,-17],[w*.68,-9],[w,1],[0,5]],'#76604a');
   for(let j=0;j<Math.ceil(w*.79);j++){
    const a=Math.sin(j*21.72)*w*.88,q=Math.cos(j*71)*4-4;
    local(a,q,.84,()=>{
     c.rotate(.44*Math.cos(j*9));
     box(-8,-4,16,8,[tile,stone,wood,edge,'#716456'][j%5]);line(-7,-3,6,-3,'#ffe7ab92',1.4)
    })
   }
  })
 }
 function remains(x,w){
  if(down){
   beam(x-w*.69,y,x-w*.69,y-38,10);beam(x+w*.55,y,x+w*.55,y-22,9);
   beam(x-w*.75,y-37,x+w*.15,y-6,10);
   beam(x-w*.32,y-12,x+w*.65,y-22,9)
  }
  rubble(x,y,w);
  if(down&&key!=='barracks'&&key!=='ballista'&&key!=='logistics'&&key!=='vault'){
   local(x-w*.4,y-9,1,()=>{
    c.rotate(.35);box(-w*.26,-18,w*.52,19,tile);
    for(let j=-w*.24;j<w*.24;j+=6)line(j,-17,j+2,0,edge,3);
    box(-w*.26,-4,w*.52,5,edge)
   })
  }
 }
 function flame(x,t,size){
  local(x,t,size,()=>{
   const q=5*Math.sin(time*12+x);
   for(let i=0;i<5;i++){
    const k=(i*.2+time*.61)%1;dot(7*Math.sin(k*7+x)+8*k,-33-k*59,9+9*k,'rgba(63,51,48,'+(.51*(1-k))+')')
   }
   path([[-14,0],[-20,-13],[-17,-32],[-11,-22],[q,-54-q],[10,-18],[19,-31],[16,-5],[4,4]],'#dc3919','#92241b');
   path([[-10,0],[-11,-18],[q,-10],[q+5,-35],[12,-4],[2,1]],'#ffab1f',null);
   dot(0,-4,5,'#fff1a5',9+q*.5)
  })
 }
 // 平铺墙段整行十二砖，错缝避开左右裁边。
 function brick(x,t,w,h,baseColor='#81776b'){
  box(x,t,w,h,wash(t,t+h,tint(baseColor,-19),tint(baseColor,19)),null);
  const full=key==='wall'&&w===372,pad=full?0:2,step=full?31:28;
  for(let j=0;j<h;j+=11){
   line(x+pad,t+j,x+w-pad,t+j,'#4b4039',1.3);
   line(x+pad,t+j+1.6,x+w-pad,t+j+1.6,'#fff6df5e',1);
   for(let a=step*(.25+(j/11%2)*.5);a<w-4;a+=step)line(x+a,t+j,x+a,t+Math.min(j+11,h),'#594c46',1)
  }
 }
 function battlement(w,t,n){
  for(let j=0;j<n;j++){
   const x=-w+j*2*w/n,d=2*w/n*.65;
   brick(x,t-23,d,24);box(x,t-25,d,5,stone,null);box(x+d*.37,t-15,d*.24,9,deep)
  }
 }
 function fort(){
  const gate=key==='gate',gun=key==='ballista',w=gate?171:gun?132:98;
  const h=(gate?103:gun?81:94)*H,top=-h;
  if(wreck){
   for(let i=0;i<8;i++){
    const b=(gone?6:16)+((i*5)%7)*(gone?2:5);
    brick(-w+i*w/4,-b,w/4,b)
   }
   rubble(0,0,w);if(down)local(0,-y-10,1,()=>remains(0,w*.78));
   if(gun)local(-14,-20,.53,()=>{c.rotate(.12);barrel()});return
  }
  brick(-w,top,2*w,h);
  box(-w-2,-10,2*w+4,10,stone);
  box(-w-2,top-6,2*w+4,12,stone);
  path([[-w-2,top-6],[-w+12,top-24],[w-12,top-24],[w+2,top-6]],'#b2a18b');
  if(gate){
   c.save();c.beginPath();c.rect(-w,top,2*w,h);c.clip();
   for(const [r,col] of [[53,stone],[44,deep],[39,lacquer]]){
    dot(0,-40,r,ink,r+2);dot(0,-40,r-2,col);
    box(2-r,-41,2*r-4,41,col,null)
   }
   for(let j=-3;j<=3;j++){
    const x=j*10;
    line(x,-40-Math.sqrt(37**2-x*x),x,-2,deep,2);
    for(let k=0;k<5;k++)bead(x,-9-k*12,2)
   }
   for(let j=0;j<=12;j++)local(0,-40,1,()=>{c.rotate(j*Math.PI/12);line(-52,0,-43,0,ink,2)});
   both(()=>{bead(11,-33,5);dot(11,-27,4,ink)});c.restore()
  }
  if(build){local(0,top-y,1,()=>site(0,w*.69,gun?33:91));return}
  if(gun){
   battlement(w-6,top-13,7);
   for(const x of [-48,50])local(x,top-44,.65,()=>{
    box(-36,10,76,40,wood);box(-43,35,91,13,lacquer);
    c.rotate(-.21);barrel()
   });
   for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
    dot(72+i*8+j*17,-10-i*14,9,deep);dot(69+i*8+j*17,-13-i*14,3,'#958879')
   }
  }else if(gate){
   battlement(w,top-6,10);
   local(0,top-18,1,()=>{
    doors(100,-65,65,10,true);
    for(let x of [-99,-61,-21,21,61,99])post(x,-57,0);
    bracket(105,-74,6);roofFace(146,-74,54,89,false,true);
    brick(-88,-109,176,30);bracket(90,-119,5);roofFace(127,-119,49,72,false,true)
   })
  }else{
   brick(-79,top-126,158,117,'#69655f');
   for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
    const x=i*21,a=top-43-j*31;
    box(x-7,a,14,22,deep);box(x-5,a+3,10,13,'#13151a',null);line(x-7,a+22,x+7,a+22,stone,2)
   }
   bracket(82,top-141,5);roofFace(112,top-141,56,64,false,true);
   battlement(w-4,top-7,7)
  }
 }
 function fieldwork(){
  if(key==='wall'){
   if(wreck){
    for(let i=-6;i<6;i++){
     const h=(gone?9:25)+Math.abs(i)*(gone?3:7)+(i*i%5)*5;
     brick(i*31,-h,31,h)
    }
    rubble(0,-1,163);return
   }
   const t=build?-84:-182;
   brick(-186,t,372,-t,roof);box(-186,-12,372,12,'#62584e',null);
   if(build){frame(-141,-149,283,-3);return}
   box(-186,t,372,12,stone,null);
   // 十个垛口，首尾各留半垛，横排时合成一垛。
   for(let i=0;i<=10;i++){
    const x=-186+37.2*i,a=i?x-12:x,w=i===0||i===10?12:24;
    brick(a,t-24,w,24);box(a,t-25,w,5,stone,null);
    box(i?x-4:x,t-15,i===0||i===10?4:8,9,deep,null)
   }
   line(-186,t+18,186,t+18,deep,3)
  }else if(key==='barricade'){
   if(wreck){beam(-138,-6,115,-18,9,leather);if(down)beam(-91,-42,-33,-2,11,leather);rubble(0,1,133);return}
   for(let i=-2;i<=2;i++)local(i*63,0,1,()=>{
    for(let s of [-1,1]){
     if((build&&s<0)||(broken&&i===1&&s>0))continue;
     beam(-22*s,-5,22*s,-88,11,leather);
     path([[16*s,-84],[26*s,-80],[32*s,-110]],'#c9c8b6')
    }
   });
   for(let a of [-60,-38]){
    box(-163,a,326,11,wood,null);box(-163,a,326,3,'#e8b46a',null);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)line(i*63+j*4-2,a-2,i*63+j*4+3,a+13,gold,2.5)
   }
  }else{
   dot(0,-36,148,'#66482e',49);dot(0,-40,137,deep,38);
   if(!wreck)for(let j=0;j<(build?1:2);j++)for(let i=-4;i<=4;i++){
    const x=i*26+j*8,t=-38+j*18-i*i*.4;
    path([[x-8,t],[x+7,t],[x+2,t-47+i%2*9]],wood);
    path([[x-1,t-31],[x+5,t-29],[x+2,t-47+i%2*9]],cream)
   }
   for(let j=-6;j<=6;j++){
    const x=j*21,a=-10-j*j*.45;
    line(x,a,x+13,a-14,'#baa052',6);line(x-5,a-5,x+4,a-20,'#7c8439',5)
   }
   if(wreck){rubble(0,-22,102);if(down)beam(-100,-33,93,-17,10,leather)}
  }
  if(broken&&!wreck&&!build){
   const t=key==='wall'?-120:-43;
   path([[24,t-25],[54,t-8],[39,t],[48,t+17],[28,t+13],[17,t+22],[8,t-2]],deep);
   rubble(34,0,36);
   if(fix)frame(-37,t-34,108,0);
   if(burn){flame(45,t,.95);flame(-55,t+16,.78)}
  }
 }
 function shed(x,b,w,h,roofHeight,enclosed=false){
  local(x,b,1,()=>{
   const t=-h*H;
   box(-w,t,2*w,-t,enclosed?wall:deep);
   if(enclosed){doors(w,t+7,-t-7,8,true)}
   else for(let i=-3;i<=3;i++)line(i*w/4,t+6,i*w/4,-4,'#644137',4);
   for(let j of [-1,-.45,.45,1])post(w*j,t+3,0);
   beam(-w-8,t+6,w+8,t+6,11);
   roofFace(w+23,t,roofHeight,w*.77,false,true)
  })
 }
 function fence(x,t,w,n){
  for(let j=0;j<n;j++){
   const a=x+j*w/n;
   beam(a,t-7,a+w/n,t-7,6,leather);beam(a,t-25,a+w/n,t-25,6,leather)
  }
  for(let j=0;j<=n;j++)beam(x+j*w/n,t,x+j*w/n,t-34,7,leather)
 }
 function bags(x,t,num){
  local(x,t,1,()=>{
   for(let j=0;j<num;j++)for(let i=0;i<num-j;i++){
    const a=(2*i+j-num+1)*14,b=-7-15*j;
    dot(a,b,16,ink,11);dot(a,b,14,'#cb9049',9);
    line(a-6,b-8,a-4,b+8,cream,2);line(a+6,b-7,a+4,b+7,leather,2)
   }
  })
 }
 function animal(x,t,deer,col){
  local(x,t,1,()=>{
   for(let a of [-40,-28,10,23])beam(a,-2,a-3,-36,5,col);
   path([[-48,-26],[-56,-47],[-42,-62],[4,-55],[21,-87],[41,-80],[26,-55],[25,-27],[-8,-21]],col);
   path([[15,-77],[8,-99],[24,-90],[33,-103],[38,-88],[59,-67],[48,-58],[31,-67]],col);
   dot(34,-79,3.5,ink);dot(35,-80,1,white);dot(53,-66,3,ink);
   if(deer){
    for(let j=-2;j<=2;j++)dot(-16+j*11,-44+(j%2)*6,2.5,white);
    for(let a of [20,29]){
     beam(a,-87,a-12,-121,4,leather);beam(a-9,-109,a+2,-119,3,leather);
     beam(a-6,-103,a-25,-115,3,leather)
    }
   }else{
    path([[-44,-56],[-59,-56],[-70,-8],[-55,-18]],deep);
    path([[22,-84],[10,-85],[-4,-61],[0,-54]],deep);
    line(16,-86,39,-62,gold,3);line(39,-62,54,-72,gold,3)
   }
  })
 }
 function pine(x,t,z){
  local(x,t,z,()=>{
   beam(0,0,0,-99,10,leather);
   for(let j=0;j<3;j++){
    const b=-32-30*j,w=42-j*8;
    path([[-w,b-5],[-w*.5,b-22],[0,b-63],[w*.5,b-21],[w,b],[12,b-5],[2,b+6],[-18,b-4]],['#2e5145','#436953','#547f5b'][j]);
    line(-w+12,b-11,-7,b-34,'#92a66c',3)
   }
  })
 }
 function storehouse(){
  const grain=key==='grainvault';
  if(grain){
   const e=y-96*H;
   brick(-142,e,284,y-e,'#a49175');
   for(let a of [-136,-78,-27,27,78,136])beam(a,e+4,a,y,9,leather);
   for(let a of [-111,-54,54,111]){
    box(a-13,e+19,26,20,deep);
    for(let j=-2;j<=2;j++)line(a+j*5,e+20,a+j*5,e+38,stone,2)
   }
   box(-24,y-65,48,65,leather);
   for(let j=0;j<3;j++)beam(-23,y-9-j*23,23,y-9-j*23,5,'#403b38');
   beam(-149,e+5,149,e+5,9);roofFace(165,e,70,140,false,true);
   steps(0,28);bags(-91,y+6,3);bags(91,y+7,2)
  }else{
   const e=y-113*H;
   brick(-91,e,182,y-e);brick(-67,e-32,134,34);
   roofFace(94,e-32,49,60,false,true);
   for(let a of [-56,56]){
    box(a-14,e-16,28,21,deep);for(let j=-1;j<=1;j++)line(a+j*7,e-15,a+j*7,e+4,gold,2)
   }
   roofFace(117,e+17,31,84);
   box(-41,y-77,82,77,lacquer);
   for(let j=0;j<5;j++)beam(-40,y-5-j*15,40,y-5-j*15,4,deep);
   beam(0,y,0,y-78,6,deep);
   for(let x of [-16,16])bead(x,y-41,7);
   steps(0,34);
   both(()=>{
    brick(83,y-41,61,41);box(81,y-46,66,8,stone);
    path([[90,y-64],[104,y-59],[122,y-59],[137,y-64],[128,y-46],[100,y-46]],gold);
    dot(113,y-59,11,cream,8)
   })
  }
 }
 function field(){
  if(key==='stable'){
   shed(-11,y-6,133,104,41);
   if(!burn)animal(-73,y-4,false,'#ae6a39');if(!burn)animal(46,y-3,false,'#ceaa7b');
   fence(-151,y+6,188,6);
   path([[46,y-24],[148,y-24],[139,y+3],[53,y+3]],leather);
   box(43,y-29,108,9,'#c89353');
   for(let a=61;a<142;a+=6)line(a,y-24,a+6*Math.sin(a),y-43+7*Math.cos(a),'#e3b953',4)
  }else{
   pine(-115,y-7,1.38);pine(-48,y-6,1.01);
   shed(77,y-11,53,70,43);
   if(!burn)animal(-49,y,true,'#b47a43');if(!burn)local(59,y,-.77,()=>animal(0,0,true,'#99603e'));
   fence(-148,y+8,93,3);fence(45,y+8,106,3)
  }
 }
 function ship(){
  const t=y-34;
  shed(-78,t-10,56,66,45);
  beam(13,t,13,t-176,6,leather);
  line(-91,t-15,13,t-169,ink,2);line(13,t-169,147,t-17,ink,2);
  path([[17,t-165],[71,t-141],[109,t-51],[17,t-56]],'#edd29d');
  for(let j=0;j<6;j++){
   const b=t-158+j*20;beam(14,b,70+7*j,b+16-3*j,3,'#a47746')
  }
  path([[10,t-176],[-49,t-165],[-30,t-158],[-47,t-147],[10,t-154]],wood);
  path([[-133,t-25],[-92,t-9],[83,t-10],[159,t-39],[139,t+6],[103,t+22],[-98,t+22]],leather);
  line(-110,t,91,t,'#ce9249',5);line(91,t,150,t-25,'#ce9249',5);
  bags(-33,t-9,3);bags(51,t-10,2);
  for(let x=-123;x<=127;x+=28)beam(x,y,x+4,y-18,17,'#a47443');
  beam(-142,y+3,142,y+3,8,leather);
  for(let x of [-116,116])beam(x,y+5,x,y-41,10,leather)
 }
 function foundry(){
  shed(68,y-11,68,86,46);
  const b=y-5;
  path([[-141,b],[-133,b-95],[-113,b-132],[-105,b-182],[-68,b-182],[-61,b-132],[-34,b-85],[-29,b]],'#8c5741');
  brick(-108,b-195,44,62,'#855747');box(-113,b-198,54,9,'#50423b');
  for(let j=0;j<5;j++)beam(-138+j*4,b-11-24*j,-33-j*3,b-11-24*j,6,'#463c33');
  box(-115,b-52,55,52,deep);
  path([[-110,b-3],[-101,b-28],[-95,b-20],[-82,b-45],[-68,b-7]],'#f36a1b');
  dot(-89,b-10,13,'#ffc453',8);
  for(let x of [25,107])beam(x,b,x,b-43,10,leather);
  local(65,b-35,.69,barrel)
 }
 function target(x,t,z){
  local(x,t,z,()=>{
   beam(-21,0,0,-68,6,leather);beam(21,0,0,-68,6,leather);
   for(let [r,col] of [[36,ink],[34,'#d19948'],[27,cream],[20,redwood],[13,cream],[7,redwood]])dot(0,-53,r,col)
  })
 }
 function camp(){
  if(key==='barracks'){
   for(let s of [-1,1])local(76*s,y,1,()=>{
    path([[-75,0],[-59,-88],[0,-140],[59,-88],[75,0]],'#d3b17e');
    path([[-60,-87],[0,-141],[60,-87],[17,-94],[0,-126],[-19,-94]],wood);
    for(let x of [-58,-31,31,58])line(x,-4,x*.67,-90,'#92633c',3);
    path([[-29,0],[0,-88],[29,0]],deep);beam(0,-140,0,-159,4,leather)
   });
   beam(0,y,0,y-199,6,leather);
   path([[4,y-196],[78,y-184],[63,y-159],[78,y-141],[4,y-150]],wood);
   line(10,y-187,61,y-181,gold,4);
   both(()=>{fence(61,y+4,90,3);for(let a of [80,102,126]){beam(a,y,a-7,y-72,4,leather);path([[a-12,y-68],[a-7,y-88],[a-1,y-68]],white)}})
  }else if(key==='rangeCamp'){
   shed(-79,y-4,59,79,37);
   for(let j=0;j<5;j++){
    const a=-128+22*j;
    beam(a,y,a+19,y-96,6,leather);beam(a+10,y-46,a+24,y-113,4,'#3e3c39')
   }
   for(let b of [y-10,y-53])beam(-139,b,-7,b,7,wood);
   target(43,y,1.12);target(112,y-12,.9)
  }else{
   const b=y-102*H;
   doors(106,b,y-b,12,true);
   for(let x of [-106,-64,-23,23,64,106])post(x,b+12,y);
   bracket(110,b,6);roofFace(145,b,68,76,false,true);
   steps(0,24);
   for(let x of [-84,84])local(x,y,1,()=>{
    for(let j=0;j<3;j++){
     const a=-14+j*12;path([[a,-78],[a+7,-67],[a+9,-49],[a+2,-38],[a+9,-26],[a+7,-12],[a,0]],null,cream,4);
     line(a,-78,a,0,gold,1.4)
    }
    beam(-32,-5,32,-5,7,leather);beam(-25,-38,25,-38,5,leather)
   });
   target(-128,y+6,.82)
  }
 }
 function watch(){
  const a=y-132*H;
  for(let s of [-1,1]){
   beam(s*62,y,s*39,a,11,leather);beam(s*60,y-8,-s*39,a,7,leather)
  }
  for(let j=0;j<7;j++)beam(-13,y-7-j*16,16,y-7-j*16,4,leather);
  for(let x of [-14,17])beam(x,y,x,a,5,leather);
  beam(-76,a,76,a,12,leather);rail(-70,a-4,70,a-4,6,true);
  post(-50,a-51,a);post(50,a-51,a);
  roofFace(84,a-61,55,3);finial(a-61-55*R,.51);
  beam(69,a,69,a-128,4,leather);
  path([[71,a-127],[119,a-119],[102,a-111],[121,a-99],[71,a-104]],wood);
  fence(-99,y,63,2);fence(38,y,64,2)
 }
 if(['wall','trap','barricade'].includes(key)){fieldwork();return}
 const fortification=['gate','tower','ballista'].includes(key);
 const layouts={
  hq:[[0,124,120]],house:[[0,105,74]],guild:[[-88,61,72],[88,61,72]],
  barracks:[[-76,64,85],[76,64,85]],grainvault:[[0,136,94]],goldvault:[[0,93,116]],
  vault:[[-105,32,83],[72,53,69]],logistics:[[-75,60,86],[63,65,70]],
  rangeCamp:[[-79,61,85],[77,46,54]],stable:[[0,134,100]],workshop:[[-88,49,139],[68,64,90]],
  academy:[[0,114,107]],beacon:[[0,57,129]]
 };
 const fires={hq:[78,95],house:[-70,87],guild:[116,87],barracks:[-69,91],grainvault:[48,99],
  goldvault:[-35,118],vault:[75,72],logistics:[-77,102],rangeCamp:[-62,81],stable:[56,100],
  workshop:[-86,101],academy:[-49,101],gate:[66,148],tower:[36,162],ballista:[-47,82],beacon:[31,134]};
 if(fortification)fort();
 else{
  deck();
  if(house)chimney();
  if(wreck){
   for(const [x,w] of layouts[key])remains(x,w);
   if(key==='barracks')for(let a of [-82,75])local(a,y-7,1,()=>{
    path([[-50,4],[-39,-11],[-31,-5],[-22,-25],[8,-8],[17,-12],[49,3]],'#c39662');
    line(-42,-1,-21,-19,wood,4)
   });
   if(key==='workshop'){brick(-133,y-33,84,33);local(75,y-6,.61,barrel)}
   if(key==='vault'||key==='stable')fence(-136,y+5,55,2);
   if(key==='logistics'){
    path([[-112,y-16],[-61,y-10],[91,y-22],[70,y-3],[-98,y]],leather);
    beam(-125,y-19,62,y-3,9,leather)
   }
  }else if(build){
   for(const args of layouts[key])site(...args)
  }else if(royal)hall();
  else if(house)home();
  else if(key==='guild'){pavilion(-88);pavilion(88);standards()}
  else if(key==='grainvault'||key==='goldvault')storehouse();
  else if(key==='vault'||key==='stable')field();
  else if(key==='workshop')foundry();
  else if(key==='logistics')ship();
  else if(key==='beacon')watch();
  else camp();
  if(royal)steps(0,45);else if(house)steps(71,24);else if(key==='guild')for(let s of [-1,1])steps(88*s,25);
  if(wreck){
   path([[-W*.52,-base-5],[-W*.49,-base*.62],[-W*.55,-base*.41],[-W*.53,-2],[-W*.56,-base*.4],[-W*.52,-base*.68],[-W*.57,-base-5]],deep,null);
   rubble(-W*.64,1,W*.23);rubble(W*.41,5,W*.18);
   return
  }
 }
 if(broken&&!build&&!wreck){
  const [a,h]=fires[key],t=y-h*H;
  local(a,t,fix?.78:Math.max(.64,o.damage/100,stage==='受损'||burn?1:0),()=>{
   path([[-29,3],[-19,-12],[-12,-9],[-9,-22],[3,-16],[12,-23],[21,-9],[15,-3],[29,11],[7,16],[2,31],[-9,16],[-21,18]],deep);
   beam(-23,4,-7,-8,4);beam(17,-7,10,6,4);
   path([[1,12],[9,32],[2,43],[17,63],[5,38],[15,28]],deep,null)
  });
  rubble(a,0,34);
  if(fix)frame(a-48,t-38,92,0);
  if(burn){
   flame(a,t+8,1.16);flame(-a,y-23,1);flame(a-26,y-8,.85);
   if(royal)flame(-29,y-165,.91)
  }
 }
}
const hallOptions='wood roof rise body base',fortOptions='wood roof rise body';
registerRealm('qing',{name:'清',colors:['#717171','#d8bc91','#b93d25'],draw,ownStages:true,siege,siegeName:'红衣炮',
 labels:{hq:'盛京大政殿',barracks:'旗营帐阵',house:'关外口袋房',grainvault:'京仓仓廒',goldvault:'户部银库',
  vault:'南苑鹿场',logistics:'通州漕埠',rangeCamp:'鸟枪操场',stable:'上驷院马厩',workshop:'铸炮作坊',
  guild:'八旗议事亭',academy:'射殿',wall:'京师砖城',gate:'正阳门',tower:'城垣箭楼',ballista:'城防炮台',
  beacon:'边卡瞭台',barricade:'营前拒马',trap:'覆草陷坑'},
 options:{hq:'wood rise body base orn',house:hallOptions+' wall orn',guild:hallOptions+' orn',
  barracks:'wood base',grainvault:hallOptions,goldvault:hallOptions,vault:hallOptions,logistics:hallOptions,
  rangeCamp:hallOptions,stable:hallOptions,workshop:hallOptions,academy:hallOptions+' orn',wall:'roof',
  gate:fortOptions+' orn',tower:fortOptions,ballista:'wood body',beacon:hallOptions,barricade:'wood',trap:'wood'}})
})();
