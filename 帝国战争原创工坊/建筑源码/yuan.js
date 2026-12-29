// 大都试画。o.plan='B' 选延春阁，默认大明殿组群。立面与平面的取舍见元朝设计。
(()=>{
 const room='roof wood wall rise body door window orn';
 const sample={
  name:'元',colors:['#57585d','#ebc68c','#b13725'],draw,straw:[],
  labels:{hq:'大都宫阙',house:'大都小院',workshop:'回回炮作坊'},
  options:{hq:room+' base',house:room+' material',workshop:room}
 };
 // 公用登记器在 ownStages 开启时强制收齐十九座。试画只登记已绘的三座，逐项核对后启用七态。
 for(const key of Object.keys(sample.labels))if(!sample.options[key])throw Error('元朝缺少选项 '+key);
 registerRealm('yuan',sample);
 sample.ownStages=true;

 function draw(key,time){
  const {stage,roof,wood,wall,orn}=o,palace=key==='hq',tower=palace&&o.plan==='B',house=key==='house';
  const build=stage==='施工',repair=stage==='维修',burn=stage==='燃烧',fallen=stage==='坍塌',ruin=stage==='废墟';
  const lost=fallen||ruin,damage=Math.max(o.damage,stage==='受损'?75:burn?54:repair?44:0);
  const straw=house&&o.material==='茅草',tile=straw?'#be8a49':roof;
  const shadow='#36232a',deep='#532529',blue='#22525c',jade='#508f87',sun='#ffdc81';
  const stone='#d5c5aa',white='#ffefd0',ash='#897b72',oak='#9e5630',tan='#db9851';
  const base=palace?37*o.base/100:10;
  function wash(y,h,a,b){
   const v=c.createLinearGradient(0,y,0,y+h);v.addColorStop(0,a);v.addColorStop(1,b);return v
  }
  function beam(x,y,X,Y,w=6,col=wood){
   line(x,y,X,Y,ink,w+2.8);line(x,y,X,Y,col,w);line(x-1,y-1,X-1,Y-1,tint(col,52),1.6)
  }
  function stud(x,y,r=3){dot(x,y,r+1,ink);dot(x,y,r,gold);dot(x-1,y-1,r*.48,sun)}
  function rail(x,y,w,n){
   box(x,y-13,w,12,ash);
   for(let j=0;j<=n;j++){
    const a=x+w*j/n;
    if(j){box(a-w/n+3,y-11,w/n-6,8,stone,null);line(a-w/n+6,y-6,a-5,y-6,white,2)}
    box(a-2.5,y-20,5,21,stone);dot(a,y-21,3.5,ink);dot(a,y-22,2.6,white)
   }
   line(x-2,y-15,x+w+2,y-15,white,3)
  }
  function dais(y,w,h,steps=true){
   path([[-w,y],[-w+8,y-h],[w-8,y-h],[w,y]],wash(y-h,h,ash,stone));
   const top=y-h;
   for(let i=7;i<h;i+=7){
    const a=w-8+8*i/h;
    line(-a,top+i,a,top+i,'#624a4055',1.2);
    for(let j=-a+10+i%3*11;j<a-2;j+=37)line(j,top+i,j,top+i-6,'#624a4055',1)
   }
   box(-w,y-4,2*w,6,ash);box(-w+3,top-5,2*w-6,7,stone);
   path([[-w+3,top-5],[-w+23,top-23],[w-23,top-23],[w-3,top-5]],'#e6d6b8');
   line(-w+5,top-4,w-5,top-4,white,2.5);
   if(!steps)return;
   const count=Math.ceil(h/5);
   for(let i=0;i<count;i++){
    const r=53+i*2.5,a=top-6+i*(h+10)/count;
    box(-r,a,2*r,(h+10)/count,ash);line(-r,a,r,a,white,2.6)
   }
   both(()=>{
    beam(54,top-6,58+count*2.5,y+4,7,stone);
    if(!lost)beam(57,top-16,60+count*2.5,y-4,4,white)
   });
   path([[-13,top-7],[13,top-7],[21,y+5],[-21,y+5]],stone);
   for(let j=0;j<3;j++){
    const a=top+1+j*h/3;
    path([[-9,a],[0,a-4],[10,a],[0,a+5]],white,ash,1.2)
   }
  }
  function bracket(x,y,s){
   local(x,y,s,()=>{
    path([[-5,9],[-7,4],[-12,3],[-15,-3],[15,-3],[12,3],[7,4],[5,9]],blue);
    box(-6,1,12,5,jade);
    for(const a of [-10,0,10])box(a-3,-4,6,5,gold);
    box(-2,-2,4,12,wood);line(-2,8,2,8,sun,2)
   })
  }
  // 半宽 w。前檐只在转角处提起，瓦垄循坡展开，正脊、斜脊与檐口分层。
  function roofAt(y,w,rise,skirt=false){
   const h=rise*o.rise/100,t=y-h,r=w*(skirt?.69:house?.76:.53),lift=w*(skirt?.064:.087);
   const edge=x=>y-lift*(x/w)**6;
   const pts=Array.from({length:37},(_,i)=>{const x=w*(i-18)/18;return [x,edge(x)]});
   const band=(dy,col,width)=>path(pts.map(([x,b])=>[x,b+dy]),null,col,width);
   path([[-w,edge(w)],[-w*.73,y+13],[w*.73,y+13],[w,edge(w)]],shadow);
   band(5,ink,7);band(5,wood,4);
   if(build){
    beam(-r,t,r,t,6,oak);beam(-w,y,w,y,7,oak);
    for(let j=-5;j<=5;j++)beam(j*r/5,t,j*w/5,edge(j*w/5),5,tan);
    beam(-r,t,0,y,5,oak);beam(0,y,r,t,5,oak);return
   }
   path([[-r,t],[r,t],[r+(w-r)*.35,t+h*.45],...pts.slice().reverse(),[-r-(w-r)*.35,t+h*.45]],wash(t,h,tint(tile,-28),tint(tile,26)),ink,2.6);
   const n=Math.round(w/(straw?4:7));
   for(let j=-n+1;j<n;j++){
    const a=j/n,x=a*w,b=edge(x),a0=a*r;
    const bend=a*(w-r)*.08;
    path([[a0,t],[a0+(x-a0)*.42-bend,t+h*.49],[x,b]],null,tint(tile,-38),straw?1.3:3.6);
    path([[a0+1,t],[a0+1+(x-a0)*.42-bend,t+h*.49],[x+1,b]],null,tint(tile,50),straw?1.5:1.7);
    if(!straw){dot(x,b+1,3,ink);dot(x,b,2.2,tint(tile,45))}
   }
   band(3,palace?gold:tan,2);
   const trim=palace&&orn?'#b77937':tint(tile,10);
   both(()=>{
    const a=r+(w-r)*.35;
    path([[r,t],[a,t+h*.45],[w,edge(w)],[w*.79,edge(w*.79)]],tint(tile,-17),ink,1.3);
    for(let j=1;j<6;j++)line(a+(w-a)*j/6,t+h*.45+(h*.55-lift)*j/6,w*(.8+j*.032),edge(w*(.8+j*.032)),tint(tile,23),1.6);
    path([[r,t],[a,t+h*.45],[w+1,edge(w)-2]],null,ink,7);
    path([[r,t],[a,t+h*.45],[w+1,edge(w)-2]],null,trim,4);
    if(palace&&orn){
     for(const v of [.78,.85,.92]){
      const x=a+(w-a)*v,b=t+h*.45+(h*.55-lift)*v;
      dot(x,b-3,3,ink,4);dot(x,b-4,2.2,sun,3)
     }
    }
   });
   if(skirt)return;
   beam(-r-3,t,r+3,t,7,trim);
   if(palace&&orn)both(()=>local(r-3,t,Math.min(1,w/160),()=>{
    path([[-13,3],[-10,-6],[-2,-8],[2,-13],[0,-20],[9,-17],[12,-12],[10,-5],[15,-2],[12,3]],trim,ink,2);
    line(4,-16,9,-12,sun,2);
    line(-6,-3,4,-10,sun,2.5);stud(5,-4,2)
   }))
  }
  function front(y,w,h,n,upper=false){
   const pitch=w*2/n,t=y-h,pillar=wood;
   if(!build){
    box(-w,t,w*2,h,wall);
    for(let j=0;j<n;j++){
     const x=-w+pitch*j,door=j===(n-1)/2&&!upper,open=!house&&!palace&&j<2;
     if(open){box(x,t,pitch,h,shadow);continue}
     const width=door?pitch*o.door/100:pitch*.76,a=x+(pitch-width)/2,b=t+12;
     if(door){
      box(a,b,width,h-12,shadow);
      for(const side of [0,1]){
       const left=a+side*width*.68;
       box(left,b,width*.32,h-12,palace?wood:oak);
       if(orn)for(let k=0;k<3;k++)dot(left+width*.16,b+8+k*8,palace?1.7:1.2,palace?sun:tan)
      }
     }else{
      const height=(h-15)*(palace?.75:.61);
      box(a,b,width,height,shadow);
      for(let k=1;k<o.window;k++)line(a+k*width/o.window,b,a+k*width/o.window,b+height,tan,1.5);
      for(let k=1;k<3;k++)line(a,b+k*height/3,a+width,b+k*height/3,tan,1.3);
      if(palace)box(a,b+height,width,y-b-height,wood)
     }
    }
    box(-w,t,2*w,19,'#29192864',null)
   }
   beam(-w-4,t+6,w+4,t+6,8,palace?blue:wood);
   for(let j=0;j<=n;j++){
    const x=-w+j*pitch;
    beam(x,t,x,y,8,pillar);box(x-6,y-4,12,5,stone);
   }
   if(upper&&!build)rail(-w-4,y+3,2*w+8,n)
  }
  function hall(y,w,body,rise,n,upper=false,skirt=false){
   const h=body*o.body/100;
   front(y,w*.78,h,n,upper);
   const eave=y-h-5;
   roofAt(eave,w,rise,skirt);
   if(palace&&!build){
    const a=w*.78,pitch=a*2/n;
    beam(-a-4,eave+14,a+4,eave+14,5,blue);
    for(let j=0;j<=n;j++){
     const x=-a+pitch*j;
     bracket(x,eave+11,.8);
     if(orn&&j<n)bracket(x+pitch/2,eave+11,.52)
    }
   }
  }
  function yard(w){
   path([[-w,0],[-w+37,-86],[w-37,-86],[w,0],[w-19,8],[-w+20,8]],'#bf925f');
   for(let j=0;j<29;j++){
    const x=Math.sin(j*7)*w*.8,y=-j%7*10;
    line(x,y,x+8,y-2,'#f3c584',2)
   }
  }
  function rubble(x,y,w,n){
   local(x,y,1,()=>{
    for(let j=0;j<n;j++){
     const a=Math.sin(j*6.9)*w*.86,b=-3-j%4*2;
     local(a,b,1,()=>{
      c.rotate(.51*Math.sin(j*11));
      box(-10,-5,19,9,[tile,ash,wood,wall][j%4]);
      line(-8,-4,8,-4,'#ffe2a0a0',2)
     })
    }
   })
  }
  function remains(x,y,w,h){
   local(x,y,1,()=>{
    path([[-w,0],[-w,-h*.71],[-w*.71,-h*.9],[-w*.48,-h*.35],[-w*.19,-h*.5],[8,-h*.2],[w*.6,-h*.48],[w,-h*.27],[w,0]],wall);
    beam(-w,0,-w+4,-h*1.16,8,wood);beam(.8*w,0,w*.74,-h*.57,8,wood);
    if(fallen){
     beam(-w*.67,-h*.68,w*.64,-8,11,wood);
     path([[-w*.84,-h*.73],[-w*.43,-h*1.31],[w*.44,-h*.75],[w*.56,-7],[-w*.37,-h*.35]],tile);
     for(let j=0;j<13;j++)line(-w*.43+w*.067*j,-h*(1.31-.044*j),-w*.84+w*.106*j,-h*(.73-.046*j),tint(tile,44),3);
     beam(-w*.43,-h*1.31,w*.44,-h*.75,6,ash)
    }
    beam(-w*.6,-5,w*.25,-h*.3,8,oak);
    rubble(0,-1,w,31)
   })
  }
  function scaffold(x,y,h){
   for(const d of [-40,0,40])beam(x+d,y,x+d,y-h,5,tan);
   const n=Math.ceil(h/29);
   for(let j=0;j<n;j++){
    const b=y-j*h/n;
    beam(x-47,b-8,x+47,b-8,5,oak);
    beam(x-40,b-h/n,x,b,3,tan);beam(x,b,x+40,b-h/n,3,tan)
   }
   for(let j=0;j<3;j++)beam(x-66,y-7*j,x-9,y-7*j,6,tan)
  }
  function breach(x,y,w){
   const s=.6+damage*.006;
   local(x,y,s,()=>{
    path([[-w,4],[-w*.86,-9],[-w*.47,-16],[-w*.61,-33],[0,-23],[9,-43],[16,-19],[w,-14],[w*.75,3],[w*.31,12],[8,30],[-6,11]],shadow);
    for(let k=-1;k<=1;k++)beam(k*14,-17+5*k,8+16*k,3+k*6,4,oak);
    path([[6,27],[-5,37],[4,40],[-12,55]],null,shadow,4)
   })
  }
  function fire(x,y,s){
   local(x,y,s,()=>{
    for(let i=0;i<4;i++){
     const v=(time*.59+i*.25)%1;
     dot(19*v+8*Math.sin(v*7),-39-47*v,12+v*10,'rgba(49,35,33,'+(.48-.46*v)+')')
    }
    for(let j=-2;j<=2;j++)local(j*9,0,1,()=>{
     const a=time*9+j*9,h=53-11*Math.abs(j)+10*Math.sin(a),k=10*Math.cos(a);
     for(const [m,col] of [[1,'#c62915'],[.79,'#ff761d'],[.46,'#ffdf56']]){
      c.beginPath();c.moveTo(-11*m,0);c.bezierCurveTo(-19*m,-h*.61*m,k,-h*.41*m,k-4,-h*m);
      c.bezierCurveTo(k+17*m,-h*.51*m,20*m,-6,7*m,2);c.quadraticCurveTo(0,7,-11*m,0);c.fillStyle=col;c.fill()
     }
    })
   })
  }
  function court(){
   const floor=-base-13;
   if(!tower){
    // 压缩纵深，后殿前留石坪，轴线上的纵向廊庑穿过两侧空院。
    const rear=floor-161;
    path([[-118,floor],[-96,rear-7],[96,rear-7],[118,floor]],'#c7ae87');
    both(()=>{
     for(let j=0;j<4;j++)line(55,rear+16+j*17,98,rear+16+j*17,'#967554',2);
     for(let j=0;j<5;j++)beam(95+j*3,rear+9+j*18,95+j*3,rear-8+j*18,4,stone);
     beam(95,rear-7,107,rear+66,4,stone)
    });
    local(0,rear,1,()=>dais(8,140,14,false));
    if(lost){
     remains(0,rear-9,110,fallen?37:14);
     beam(-28,rear+8,22,rear+92,8,wood);
     beam(27,rear+17,-29,rear+75,9,oak);
     for(let j=0;j<5;j++)rubble(21*Math.sin(4*j),rear+21+j*18,47+13*Math.cos(j),6+j)
    }
    else{
     hall(rear-10,143,36,41,5);
     for(let j=0;j<8;j++){
      const y=rear+4+9*j;
      both(()=>beam(32+j*2.3,y-2,32+j*2.3,y+17,5));
      if(build)beam(-33-j*2,y,33+j*2,y,4,blue)
     }
     if(!build){
      path([[-32,rear-5],[32,rear-5],[48,rear+68],[-48,rear+68]],tile);
      both(()=>{
       for(let j=0;j<10;j++)line(0,rear-4+7*j,30+j*1.8,rear+2+7*j,tint(tile,44),2);
       beam(32,rear-5,49,rear+63,5,blue);
       beam(53,rear,69,rear+64,5,stone);
       for(let i=0;i<4;i++)beam(54+i*4,rear+i*16,54+i*4,rear+11+i*16,4,white)
      });
      beam(0,rear-9,0,rear+62,6,gold)
     }
    }
   }
   dais(0,tower?178:199,base);
   if(lost){remains(0,floor,147,fallen?tower?99:65:21);return}
   if(tower){
    const mid=floor-5-56*o.body/100-28*o.rise/100;
    const top=mid-5-42*o.body/100-25*o.rise/100;
    hall(top,132,39,52,5,true);
    hall(mid,164,42,25,7,true,true);
    hall(floor,197,56,28,9,false,true)
   }else hall(floor,203,58,63,11);
   both(()=>rail(66,-base-6,tower?103:119,5));
   const e=floor-(tower?56:58)*o.body/100-5;
   if(damage&&!build){breach(-84,e,41);rubble(-88,floor+4,45,14)}
   if(build||repair)scaffold(-92,floor,build?150:99);
   if(burn){
    fire(-84,e,1.1);fire(39,floor-29,.78);fire(103,tower?e-66:e,.87);
    if(!tower)fire(-48,floor-185,.75)
   }
  }
  function pot(x,y,s){
   local(x,y,s,()=>{
    path([[-10,0],[-16,-16],[-14,-25],[-8,-30],[8,-30],[14,-25],[16,-16],[10,0]],'#965033');
    box(-12,-34,24,5,tan);line(-12,-21,13,-21,gold,2);line(-11,-16,-8,-6,'#ffc87e',3)
   })
  }
  function houseYard(){
   yard(143);
   local(-12,-39,1,()=>{
    dais(0,126,10,false);
    if(lost)remains(0,-18,100,fallen?48:19);
    else hall(-17,129,54,47,3)
   });
   both(()=>{
    const h=lost?16:42;
    path([[99,-57],[139,-5],[139,-5-h],[99,-57-h]],wall);
    beam(99,-57-h,139,-5-h,6,roof);
    box(56,-h,84,h,wall);beam(55,-h,142,-h,7,roof);
    if(!lost)for(let j=0;j<11;j++)dot(59+8*j,-h,3,tint(roof,32))
   });
   pot(89,1,.82);pot(111,1,.56);
   if(lost){rubble(-67,-2,45,13);return}
   // 小院侧墙前的木架和晾谷筛。
   for(const x of [-115,-72])beam(x,0,x,-68,5,oak);
   beam(-128,-66,-61,-66,6,oak);
   for(let j=0;j<4;j++)local(-115+j*12,-65,1,()=>{
    line(0,0,0,26,ink,3);
    for(let i=0;i<3;i++){dot(-2,9+i*7,4,'#d08a27',6);dot(1,7+i*7,3,sun,4)}
   });
   if(damage&&!build){breach(-60,-114,28);rubble(-42,-42,26,12)}
   if(build||repair)scaffold(-47,-29,119);
   if(burn){fire(-52,-112,.85);fire(58,-100,.67);fire(-94,-40,.6)}
  }
  function engine(){
   // 作坊里装配中的固定木架。短臂下悬重箱，长臂牵索和弹兜。
   const a=build?45:87;
   beam(-140,-22,14,-22,11,oak);
   beam(-149,-8,-3,-8,12,oak);
   beam(-145,-8,-126,-23,7,tan);beam(-5,-8,14,-22,7,tan);
   beam(-120,-25,-58,-120,9,oak);beam(-58,-120,2,-23,9,oak);
   beam(-142,-10,-74,-113,11,tan);beam(-74,-113,-21,-10,11,tan);
   beam(-117,-46,-35,-46,7,oak);
   beam(-66,-118,-66-a,-118-a*1.01,11,tan);beam(-66,-118,-28,-80,12,tan);
   beam(-74,-113,-56,-123,12,oak);stud(-74,-113,8);
   if(!build){
    for(const x of [-50,-10])line(-28,-80,x,-55,shadow,4);
    path([[-55,-58],[-3,-58],[-9,-21],[-48,-21]],oak,ink,3);
    for(let j=0;j<3;j++)beam(-49,-51+j*11,-9,-51+j*11,4,tan);
    beam(-42,-56,-40,-24,5,shadow);beam(-16,-56,-18,-24,5,shadow);
    for(const x of [-179,-143])line(-153,-205,x,-108,shadow,3);
    path([[-182,-113],[-160,-103],[-140,-113],[-148,-97],[-170,-97]],'#783b26');
    for(let i=0;i<3;i++)line(-150+i*4,-197+i*4,-140+i*4,-207+i*4,sun,2)
   }
  }
  function works(){
   yard(188);
   local(63,-37,1,()=>{
    dais(0,116,10,false);
    if(lost)remains(0,-16,95,fallen?51:18);
    else hall(-15,128,64,46,5)
   });
   if(lost){
    beam(-155,-7,-34,-25,11,oak);beam(-141,-16,-46,-7,8,tan);
    if(fallen){beam(-118,-10,-88,-74,8,oak);beam(-89,-72,-28,-9,10,tan)}
    rubble(-74,-3,83,17)
   }else{
    engine();
    if(damage&&!build){breach(85,-122,30);rubble(73,-44,33,14)}
    if(build||repair)scaffold(88,-31,119);
    if(burn){fire(88,-118,.92);fire(-52,-40,.88);fire(2,-92,.68)}
   }
   for(let j=0;j<3;j++)for(let k=0;k<4-j;k++){
    const x=84+j*11+k*23,y=-12-18*j;
    dot(x,y,12,ink);dot(x,y,10,'#777475');dot(x-3,y-4,5,'#bbb2a1',3)
   }
   for(let j=0;j<3;j++)beam(7,-4-j*9,61,-4-j*9,7,tan)
  }
  if(palace)court();else if(house)houseYard();else works()
 }
})();
