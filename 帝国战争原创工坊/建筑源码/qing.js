// 盛京。试画时在 hq 的绘制参数中传 variant:'B' 可看凤凰楼。
(()=>{
function draw(key,time){
 const {stage,wood,wall,roof,orn}=o,royal=key==='hq',tower=royal&&o.variant==='B',house=key==='house';
 const build=stage==='施工',fix=stage==='维修',burn=stage==='燃烧',down=stage==='坍塌',gone=stage==='废墟',wreck=down||gone;
 const broken=stage==='受损'||fix||burn||o.damage>0;
 const deep='#34242a',lacquer='#70271c',jade='#146258',leaf='#4a9276',ice='#9ad4ba',cream='#ffe4a0',
  tile=royal?'#edaa32':roof,edge=royal?jade:tint(roof,-29),stone='#c7b9a0',white='#f8e9c8';
 const R=o.rise/100,H=o.body/100,base=(tower?52:royal?31:house?12:17)*o.base/100,y=-base-14,W=tower?159:royal?180:house?125:173;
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
   if(wreck&&j%3!==0)continue;
   if(j<count&&!wreck){
    const r=l+(b-x)/count,u=t+(end-a)/count;
    beam(l,t-4,r,u-4,4,col);beam(l,t-16,r,u-16,4,col);
    for(let f of [.32,.68])line(l+(r-l)*f,t+(u-t)*f-14,l+(r-l)*f,t+(u-t)*f-6,col,3)
   }
   beam(l,t,l,t-(wreck?8:19),5,col);
   if(!wreck)bead(l,t-21,3.5,red?gold:white);
   else line(l-2,t-8,l+4,t-6,deep,2)
  }
 }
 function deck(){
  const oct=royal&&!tower,a=oct?76:W-18,k=oct?22:9;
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
  for(const s of [-1,1]){beam(13*s,y,19*s,5,3,white);if(!wreck)rail(48*s,y+5,60*s,5,2)}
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
   if(royal&&orn)both(()=>local(ridge,top,1,()=>{
    // 吻口夹住正脊，背鳍朝外，尾梢向内回卷。
    path([[-15,1],[-11,-6],[-16,-11],[-7,-13],[0,-21],[7,-17],[5,-12],[10,-5],[7,2]],tile);
    curl(-2,-10,-.9);line(-15,-5,-3,-5,ink,2);bead(-6,-10,2,ice)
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
 function phoenix(){
  for(let i=0;i<3;i++){
   const bottom=y-i*68*H,e=bottom-(i?48:52)*H,w=109-i*6;
   doors(w,e+10,bottom-e-10,12,!i);
   for(let j of [-1,-.66,-.2,.2,.66,1])post(j*w,e+9,bottom);
   bracket(w+3,e,7);
   if(i)rail(-w-6,bottom,w+6,bottom,9,true);
   if(i===2)roofFace(w+52,e,47,76,false,true);
   else roofFace(w+59,e,26,w-8);
   if(orn&&i===2){
    box(-28,e+8,56,16,gold);box(-26,e+10,52,12,'#1f3947');
    for(let j=-1;j<=1;j++)bead(j*12,e+16,2)
   }
  }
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
   curl(17,-87,1);box(-7,-8,14,9,stone)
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
  if(down){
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
 deck();
 if(house)chimney();
 const sites=royal?[[0,tower?114:124,tower?167:120]]:house?[[0,105,74]]:[[-88,61,72],[88,61,72]];
 if(wreck){
  for(const [x,w] of sites)remains(x,w);
 }else if(build){
  for(const a of sites)site(...a)
 }else if(royal){
  if(tower)phoenix();else hall()
 }else if(house)home();
 else{pavilion(-88);pavilion(88);standards()}
 if(royal)steps(0,45);else if(house)steps(71,24);else for(let s of [-1,1])steps(88*s,25);
 if(wreck){
  path([[-W*.52,-base-5],[-W*.49,-base*.62],[-W*.55,-base*.41],[-W*.53,-2],[-W*.56,-base*.4],[-W*.52,-base*.68],[-W*.57,-base-5]],deep,null);
  rubble(-W*.64,1,W*.23);rubble(W*.41,5,W*.18);
  return
 }
 if(broken&&!build){
  const a=house?-70:royal?78:116,t=y-(royal?(tower?113:95):87)*H;
  local(a,t,fix?.78:1,()=>{
   path([[-29,3],[-19,-12],[-12,-9],[-9,-22],[3,-16],[12,-23],[21,-9],[15,-3],[29,11],[7,16],[2,31],[-9,16],[-21,18]],deep);
   beam(-23,4,-7,-8,4);beam(17,-7,10,6,4);
   path([[1,12],[9,32],[2,43],[17,63],[5,38],[15,28]],deep,null)
  });
  rubble(a,0,34);
  if(fix)frame(a-48,t-38,92,0);
  if(burn){
   flame(a,t+8,1.24);flame(-a,y-23,1);flame(a-26,y-8,.85);
   if(royal)flame(-29,y-165,.91)
  }
 }
}
const options={hq:'wood rise body base orn',house:'roof wall wood rise body base orn',guild:'roof wood rise body base orn'};
// 完整登记会检查 19 个键。首轮只让工坊列出实际完成的三项。
registerRealm('qing',{name:'清',colors:['#717171','#d8bc91','#b93d25'],draw,options,
 labels:{hq:'盛京宫阙',house:'关外口袋房',guild:'八旗议事亭'}});
realms.qing.ownStages=true
})();
