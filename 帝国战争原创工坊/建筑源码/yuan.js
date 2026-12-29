// 大都前殿、柱廊、寝殿。院落与台榭的依据和推演见元朝设计。
(()=>{
 const room='roof wood wall rise body door window orn',shed='roof wood rise body orn';
 registerRealm('yuan',{
  name:'元',colors:['#57585d','#ebc68c','#b13725'],draw,ownStages:true,siege,siegeName:'回回炮',
  labels:{hq:'大都宫阙',house:'大都小院',grainvault:'常平义仓',goldvault:'金银库',vault:'通惠河闸',
   logistics:'站赤驿院',barracks:'宿卫营',rangeCamp:'角弓射圃',stable:'牧马厩',workshop:'回回炮作坊',
   guild:'交钞铺',academy:'简仪台',wall:'大都土城',gate:'大都城门',tower:'城上箭楼',ballista:'守城弩台',
   beacon:'齐政鼓楼',barricade:'交木拒马',trap:'覆草陷坑'},
  options:{hq:room+' base',house:room+' material',grainvault:shed+' wall',goldvault:room,vault:shed,
   logistics:room,barracks:room,rangeCamp:shed,stable:shed,workshop:room,guild:room,academy:room,
   wall:'wall wood orn',gate:room,tower:shed+' wall',ballista:'wood wall orn',beacon:shed+' wall',
   barricade:'wood orn',trap:'wood wall'}
 });
 function draw(key,time){
  const {stage,roof,wood,wall,orn}=o,palace=key==='hq',house=key==='house';
  const build=stage==='施工',repair=stage==='维修',burn=stage==='燃烧',fallen=stage==='坍塌',ruin=stage==='废墟';
  const lost=fallen||ruin,damage=Math.max(o.damage,stage==='受损'?75:burn?54:repair?44:0);
  const straw=house&&o.material==='茅草',tile=straw?'#be8a49':roof;
  const shadow='#36232a',blue='#22525c',jade='#508f87',sun='#ffdc81';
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
  function roofAt(y,w,rise){
   const h=rise*o.rise/100,t=y-h,r=w*(house?.76:.53),lift=w*.087;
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
   beam(-r-3,t,r+3,t,7,trim);
   if(palace&&orn)both(()=>local(r-3,t,Math.min(1,w/160),()=>{
    path([[-13,3],[-10,-6],[-2,-8],[2,-13],[0,-20],[9,-17],[12,-12],[10,-5],[15,-2],[12,3]],trim,ink,2);
    line(4,-16,9,-12,sun,2);
    line(-6,-3,4,-10,sun,2.5);stud(5,-4,2)
   }))
  }
  function front(y,w,h,n){
   const pitch=w*2/n,t=y-h,pillar=wood;
   if(!build){
    box(-w,t,w*2,h,wall);
    for(let j=0;j<n;j++){
     const x=-w+pitch*j,door=j===(n-1)/2,open=key==='workshop'&&j<2;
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
  }
  function hall(y,w,body,rise,n){
   const h=body*o.body/100;
   front(y,w*.78,h,n);
   const eave=y-h-5;
   roofAt(eave,w,rise);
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
    if(fallen&&key!=='wall'&&key!=='ballista'){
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
   // 倒塌后压低后殿，露出两边地面。廊基用连续横铺石和成对柱础连接两座台基。
   const rear=floor-(lost?96:161);
   if(lost){
    path([[-184,floor+6],[-147,rear-18],[147,rear-18],[184,floor+6]],'#b9986e');
    for(let j=0;j<9;j++){
     const y=rear+8+j*10,w=57+j*2;
     box(-w,y,w*2,10,j%2?stone:'#c9b698',ash);
     for(let i=-1;i<=1;i++)line(i*29+j%2*14,y,i*29+j%2*14,y+10,ash,1);
     both(()=>{
      if(j%2===0){box(w-5,y-3,12,8,ash);box(w-5,y-5,12,5,stone)}
      line(w+19,y+4,w+47,y+4,'#e6c28c',2)
     })
    }
   }else{
    path([[-118,floor],[-96,rear-7],[96,rear-7],[118,floor]],'#c7ae87');
    both(()=>{
     for(let j=0;j<4;j++)line(55,rear+16+j*17,98,rear+16+j*17,'#967554',2);
     for(let j=0;j<5;j++)beam(95+j*3,rear+9+j*18,95+j*3,rear-8+j*18,4,stone);
     beam(95,rear-7,107,rear+66,4,stone)
    })
   }
   local(0,rear,1,()=>dais(8,140,14,false));
   if(lost){
    remains(0,rear-9,110,fallen?37:14);
    beam(-45,rear+21,21,rear+38,7,wood);
    beam(14,rear+28,58,rear+17,6,oak);
    rubble(-36,rear+33,35,7);rubble(26,rear+41,33,9)
   }else{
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
   dais(0,199,base);
   if(lost){remains(0,floor,147,fallen?53:21);return}
   hall(floor,203,58,63,11);
   both(()=>rail(66,-base-6,119,5));
   const e=floor-58*o.body/100-5;
   if(damage&&!build){breach(-84,e,41);rubble(-88,floor+4,45,14)}
   if(build||repair)scaffold(-92,floor,build?150:99);
   if(burn){
    fire(-84,e,1.1);fire(39,floor-29,.78);fire(103,e,.87);
    fire(-48,floor-185,.75)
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
  function fence(x,y,w,n){
   for(let j=0;j<=n;j++){
    const a=x+w*j/n;
    if(lost&&j%2)continue;
    beam(a,y,a,y-(lost?11:33),6,oak)
   }
   if(!lost)for(const h of [9,25])beam(x-4,y-h,x+w+4,y-h,5,tan)
  }
  function wheel(x,y,r){
   local(x,y,r/23,()=>{
    dot(0,0,24,ink);dot(0,0,21,tan);dot(0,0,18,shadow);
    for(let i=0;i<4;i++)local(0,0,1,()=>{c.rotate(i*Math.PI/4);beam(-18,0,18,0,3,oak)});
    stud(0,0,6)
   })
  }
  function ring(x,y,r,col,ry=r,thick=5){
   c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);
   c.strokeStyle=ink;c.lineWidth=thick+3;c.stroke();c.strokeStyle=col;c.lineWidth=thick;c.stroke()
  }
  function pack(x,y,w=47){
   box(x-w/2,y-23,w,23,tan);box(x-w/2-2,y-26,w+4,7,oak);
   for(const a of [-1,1])box(x+a*w*.27-2,y-26,4,26,shadow);
   stud(x,y-16,3)
  }
  function sack(x,y){
   local(x,y,1,()=>{
    path([[-19,-1],[-23,-13],[-9,-29],[-12,-35],[8,-36],[6,-29],[21,-12],[19,-2]],'#d29752');
    beam(-7,-28,7,-28,3,oak);line(-14,-13,-9,-20,white,2.6);line(-15,-6,11,-6,'#a06535',2)
   })
  }
  function banner(x,y,h){
   beam(x,y,x,y-h,6,oak);
   if(!orn)return;
   stud(x,y-h-3,5);
   path([[x,y-h+6],[x+52,y-h+12],[x+39,y-h+27],[x+51,y-h+39],[x,y-h+35]],blue);
   path([[x+8,y-h+11],[x+24,y-h+22],[x+8,y-h+31]],gold)
  }
  // 侧面敞开的单檐棚。檐下物件单独绘制，残墙和横木随场景保留。
  function shedAt(x,y,w,h,rise,n){
   local(x,y,1,()=>{
    const top=-h*o.body/100;
    if(lost){remains(0,0,w*.76,fallen?39:13);return}
    if(!build)box(-w*.78,top,w*1.56,-top,shadow);
    for(let j=0;j<=n;j++){
     const a=w*1.56*(j/n-.5);
     beam(a,0,a,top,8);box(a-6,-5,12,6,ash);
     if(orn)beam(a,top+24,a+(j===n?-21:21),top+5,4,tan)
    }
    beam(-w*.82,top+8,w*.82,top+8,7,oak);
    roofAt(top,w,rise)
   })
  }
  function distress(x,y,ground){
   if(lost)return;
   if(damage&&!build){breach(x,y,26);rubble(x,ground,33,11)}
   if(build||repair)scaffold(x,ground,ground-y+(build?45:20));
   if(burn){fire(x,y,.91);fire(-x*.78,ground-27,.8)}
  }
  function barn(){
   yard(174);
   for(const [x,y] of [[72,-43],[-68,-20]])local(x,y,1,()=>{
    dais(0,76,19,false);
    if(lost){remains(0,-26,62,fallen?42:13);return}
    const h=70*o.body/100;
    if(!build){
     box(-60,-h-26,120,h,wall);
     for(let j=0;j<8;j++)line(-58+j*15,-h-26,-58+j*15,-26,oak,2);
     for(const j of [-1,1])box(j*34-14,-h-9,28,14,shadow);
     box(-22,-70,44,45,oak);beam(-19,-67,20,-33,5,tan)
    }
    for(const a of [-61,61])beam(a,-24,a,-h-30,8);
    beam(-66,-26,66,-26,9);roofAt(-h-29,89,50);
    if(orn&&!build)stud(0,-50,5)
   });
   for(let j=0;j<3;j++)sack(28+j*41,-3);
   if(!lost){sack(58,-29);sack(91,-29);beam(-93,-45,-110,2,8,tan);beam(-50,-45,-34,2,8,tan)}
   distress(-93,-49-70*o.body/100,-39)
  }
  function exchange(){
   yard(176);
   const guild=key==='guild',x=guild?42:0;
   if(!lost&&guild)banner(-131,-33,145);
   local(x,-35,1,()=>{
    const w=guild?122:152;
    dais(0,w-8,16,false);
    if(lost)remains(0,-23,w*.76,fallen?49:16);
    else hall(-23,w,guild?62:84,guild?47:62,guild?3:5)
   });
   if(guild){
    if(!lost){
     for(const a of [-82,75])beam(a,-4,a,-48,7,oak);
     box(-94,-48,185,12,wood);box(-82,-37,157,30,oak);
     for(let j=0;j<3;j++){
      const a=-65+j*46;
      box(a,-65,33,43,white);box(a+3,-62,27,37,stone,oak);
      for(let k=0;k<4;k++)line(a+7+k*6,-57,a+7+k*6,-40,shadow,2);
      box(a+17,-37,10,9,wood,null)
     }
     ring(-131,-109,23,gold);box(-139,-117,16,16,oak);
     pot(115,-2,1.2)
    }else{beam(-140,-16,-62,-4,7,oak);rubble(0,-6,70,11)}
   }else{
    for(const sign of [-1,1])local(85*sign,0,sign,()=>{
     pack(0,-1,66);
     if(!lost){pack(-11,-28,61);pack(48,-15,41)}
    });
    if(!lost){
     box(-42,-39,84,35,shadow);box(-46,-46,92,9,wood);
     path([[-36,-71],[-17,-65],[17,-65],[36,-71],[24,-47],[-23,-47]],gold);
     dot(0,-65,17,sun,10);line(-23,-51,23,-51,sun,3)
    }
   }
   distress(guild?72:-68,-63-(guild?62:84)*o.body/100,-38)
  }
  function lock(){
   // 通惠河船闸。两岸压住木闸板，闸底仍看得见水口。
   path([[-120,-140],[120,-140],[183,-2],[145,9],[-160,9],[-183,-2]],'#467079');
   for(let j=0;j<7;j++)for(const sign of [-1,1]){
    const x=sign*(j%2?40:23);
    line(x-16,-4-j*9,x+17,-4-j*9,'#91c3b9',2)
   }
   both(()=>{
    local(113,-4,1,()=>dais(0,62,lost?32:68,false));
    for(let j=0;j<3;j++)line(80,-13-8*j,148,-13-8*j,ash,2)
   });
   if(lost){
    beam(-72,-12,62,-25,12,oak);rubble(111,-37,49,13);rubble(-106,-37,44,12);
    if(fallen)remains(-76,-38,68,49);return
   }
   shedAt(0,-96,118,84,43,1);
   for(const x of [-55,55])beam(x,-8,x,-153,12,oak);
   for(let j=0;j<(build?2:5);j++)beam(-50,-39-j*11,50,-39-j*11,10,j%2?tan:oak);
   for(const x of [-33,33])line(x,-85,x,-146,shadow,4);
   if(!build){beam(-63,-139,65,-139,12,tan);wheel(0,-137,25)}
   both(()=>rail(70,-76,89,4));
   distress(-51,-96-84*o.body/100,-76)
  }
  function instrument(){
   yard(164);dais(0,158,44,false);
   local(-69,-54,1,()=>{
    if(lost)remains(0,0,73,fallen?51:22);
    else hall(0,106,71,47,3)
   });
   if(lost){ring(75,-59,43,oak,9);beam(106,-73,30,-53,7,blue);rubble(74,-49,60,12);return}
   local(75,-64,1,()=>{
    for(const x of [-45,45])beam(x,0,0,-82,8,blue);
    box(-62,-10,124,12,oak);
    if(build)return;
    ring(0,-23,54,gold,12);
    local(0,-76,1,()=>{
     c.rotate(-.59);ring(0,0,51,blue,23,8);ring(0,0,41,gold,15,4);
     beam(0,-52,0,48,6,blue);beam(-65,0,66,0,6,tan);stud(0,0,6)
    })
   });
   rail(-143,-47,90,5);rail(47,-47,96,5);
   distress(-86,-60-71*o.body/100,-51)
  }
  function target(x,y,r){
   beam(x-16,y,x,y-54,5,oak);beam(x+16,y,x,y-54,5,oak);
   for(let j=0;j<5;j++){
    dot(x,y-54,r-j*5,j%2?'#d4a057':j===4?wood:ink);
    if(!j)ring(x,y-54,r-2,gold,r-2,3)
   }
  }
  function horseHead(x,y,col){
   local(x,y,1,()=>{
    path([[-22,13],[-26,-25],[-16,-47],[-16,-67],[-5,-56],[7,-69],[10,-51],[31,-20],[29,-6],[14,-2],[1,-13],[3,12]],col,ink,2.5);
    path([[-23,-16],[-32,-22],[-25,-46],[-14,-53],[-7,-44],[-17,-38]],shadow);
    dot(8,-35,4,ink);dot(9,-36,1.6,white);dot(25,-13,2.5,ink);
    beam(-9,-46,10,-10,4,oak);beam(11,-9,29,-20,4,tan);stud(10,-10,3)
   })
  }
  function drill(){
   const post=key==='logistics',stable=key==='stable',archery=key==='rangeCamp';
   yard(178);
   if(stable||archery){
    shedAt(archery?-31:0,-44,archery?138:177,archery?77:91,44,archery?3:4);
    if(!lost&&!build){
     if(stable){
      for(const [x,k] of [[-104,'#c5814b'],[-35,'#805044'],[35,'#ebcb91']])horseHead(x,-52,k);
      sack(98,-53);sack(127,-50);sack(108,-80)
     }else{
      for(let j=0;j<4;j++)local(114+13*j,-23,1,()=>{
       c.rotate((j-1.5)*.095);
       beam(0,0,0,-92,4,tan);path([[-5,-86],[-6,-110],[5,-104],[5,-83]],white)
      });
      box(98,-58,69,44,oak);beam(96,-52,167,-52,6,wood)
     }
    }
    if(stable){
     fence(-153,-23,292,7);
     box(-42,-30,92,30,oak);beam(-48,-29,57,-29,6,tan);
     if(!lost)for(let j=0;j<13;j++)line(-38+7*j,-30,-43+7*j,-39-j%4*2,gold,4)
    }else if(!lost)for(const x of [-110,-30,49])target(x,-4,x===-30?36:29);
    else{ring(-104,-10,33,tan,8);rubble(12,-9,69,17)}
    distress(-76,-44-(archery?77:91)*o.body/100,-45);return
   }
   const x=post?-47:0;
   local(x,-55,1,()=>{
    dais(0,post?112:140,11,false);
    if(lost)remains(0,-18,post?86:112,fallen?47:17);
    else hall(-18,post?119:156,68,48,post?3:5)
   });
   if(post){
    wheel(-92,-27,26);
    if(!lost){
     beam(-146,-38,-12,-38,10,oak);beam(-15,-38,56,-19,7,tan);
     pack(-93,-44,62);pack(-42,-44,38);pack(-66,-69,50);wheel(-55,-27,26);
     banner(106,-8,167);box(83,-103,47,67,oak);box(88,-99,37,58,gold);
     for(let k=0;k<3;k++)path([[95,-90+16*k],[115,-82+16*k],[95,-74+16*k]],wood);
     horseHead(58,-37,'#ac5d30')
    }else{beam(-75,-10,80,-22,9,oak);rubble(88,-8,44,9)}
    fence(11,-13,145,5)
   }else{
    if(!lost){
     banner(-149,-43,147);
     for(let j=0;j<5;j++)local(36+j*26,-5,1,()=>{
      c.rotate(-.1);
      beam(0,0,0,-92,5,tan);path([[-7,-92],[0,-120],[7,-92],[0,-85]],stone);
      if(orn)beam(-3,-88,4,-88,5,wood)
     });
     for(let j=0;j<3;j++)local(-121+j*47,-4,1,()=>{
      beam(-11,0,0,-47,6,oak);dot(0,-39,26,ink);ring(0,-39,21,tan);ring(0,-39,13,wood);stud(0,-39,7)
     })
    }else rubble(-71,-3,60,12);
    fence(37,-9,112,4)
   }
   distress(post?-68:62,-78-68*o.body/100,-61)
  }
  function earth(x,y,w,h){
   local(x,y,1,()=>{
    path([[-w,0],[-w+14,-h],[w-14,-h],[w,0]],wash(-h,h,tint(wall,-64),wall));
    for(let j=1;j<h/11;j++){
     const a=w-14*j*11/h;
     line(-a,-j*11,a,-j*11,'#803d2455',2);
     for(let k=-a+7;k<a-15;k+=46)line(k,-j*11+5,k+11,-j*11+5,'#fff0b888',2)
    }
    box(-w,-7,w*2,8,ash);box(-w+6,-h-6,w*2-12,9,stone)
   })
  }
  function gate(){
   if(lost){
    both(()=>{earth(119,0,66,fallen?65:23);remains(113,-(fallen?72:29),47,fallen?32:13)});
    rubble(0,-4,78,19);return
   }
   both(()=>{
    earth(115,0,71,95);earth(135,-1,59,54);
    for(let j=0;j<3;j++)box(91+j*31,-76,19,16,wall);
    beam(59,0,59,-107,13);
    if(!build){
     box(24,-96,29,94,wood);
     for(let i=0;i<3;i++)for(let j=0;j<5;j++)stud(29+i*9,-83+j*17,2);
     beam(74,-82,114,-6,4,shadow)
    }
   });
   beam(-112,-102,112,-102,15,oak);dais(-103,145,16,false);
   hall(-126,141,59,53,5);
   for(let j=0;j<5;j++)box(-66-j*5,-11+j*5,132+j*10,6,tan);
   both(()=>beam(64,-10,91,13,5,oak));
   distress(-89,-131-59*o.body/100,-123)
  }
  function watch(){
   const drum=key==='beacon',launcher=key==='ballista',h=launcher?85:drum?116:143,w=drum?116:launcher?121:91;
   if(lost){
    const r=fallen?h*.5:20;
    earth(0,0,w,r);remains(0,-r-5,w*.79,fallen?54:14);
    if(drum)ring(-23,-r-11,29,wood,10);
    if(launcher){
     beam(-71,-r-11,65,-r-28,9,oak);
     if(fallen){wheel(-37,-r-27,15);beam(51,-r-13,19,-r-44,7,tan)}
    }
    return
   }
   earth(0,0,w,h);
   if(launcher){
    for(let j=-3;j<=3;j++)box(j*30-10,-h-28,20,24,wall);
    beam(0,-h-11,0,-h-82,21,oak);
    beam(-55,-h-11,0,-h-67,10,oak);beam(55,-h-11,0,-h-67,10,oak);
    if(!build)local(0,-h-79,1,()=>{
     c.rotate(-.23);beam(-79,1,97,1,17,oak);
     path([[6,-60],[42,-45],[56,0],[42,45],[6,60]],null,ink,13);
     path([[6,-60],[42,-45],[56,0],[42,45],[6,60]],null,tan,8);
     path([[6,-60],[-52,0],[6,60]],null,shadow,3);
     beam(-56,0,115,0,4,white);path([[109,-9],[143,0],[109,9]],stone);
     if(orn)wheel(-46,4,15)
    });
    if(damage){beam(-50,-68,-22,-34,5,shadow);rubble(-48,-2,35,9)}
    if(build||repair)scaffold(-39,-5,h+62);
    if(burn){fire(-40,-h-77,.95);fire(12,-h-22,.77)}
    return
   }
   if(!build){
    box(-27,-60,54,59,shadow);box(-21,-54,42,53,oak);
    for(const x of [-12,12])stud(x,-26,4);
    if(drum)for(const x of [-61,61])box(x-5,-85,10,34,shadow)
   }
   const floor=-h-11;
   if(!drum)banner(63,floor,131);
   shedAt(0,floor,drum?139:101,drum?89:68,drum?54:43,3);
   if(!build&&drum)for(const x of [-68,0,68]){
    const r=x?22:32;
    dot(x,floor-40,r+4,wood);ring(x,floor-40,r,tan);dot(x,floor-40,r-4,white);
    dot(x,floor-40,r*.4,wood);
    if(orn)for(let i=0;i<8;i++)dot(x+r*Math.sin(i*Math.PI/4),floor-40+r*Math.cos(i*Math.PI/4),2,ink)
   }
   if(drum)rail(-102,floor+2,204,9);
   else{
    fence(-75,floor+3,150,6);
    if(!build)for(let i=0;i<3;i++)box(-36+i*30,-110,10,35,shadow)
   }
   distress(drum?58:-34,floor-(drum?89:68)*o.body/100,floor)
  }
  function wallPart(){
   // 两端在相同整数像素截断，不在接缝上画端面、轮廓或木柱。
   const h=ruin?22:fallen?56:build?83:110;
   c.beginPath();c.rect(-96,-300,192,330);c.clip();
   box(-96,-h,192,h,wash(-h,h,tint(wall,-52),wall),null);
   for(let j=1;j<h/10;j++){
    line(-96,-j*10,96,-j*10,'#68371975',1.6);
    if(orn)for(let a=-64+j%2*12;a<60;a+=39)line(a,-j*10+4,a+12,-j*10+4,'#fff5c77a',2)
   }
   box(-96,-7,192,7,ash,null);
   if(!lost){
    box(-96,-h,192,9,stone,null);line(-96,-h+9,96,-h+9,ink,2);
    for(let j=-3;j<=3;j++){
     if((build||damage)&&j===-1)continue;
     const a=j*32;
     box(a-11,-h-20,22,20,wall);
     box(a-13,-h-25,26,1,ink,null);
     box(a-13,-h-24,26,6,stone);
     if(orn&&Math.abs(j)!==3)box(a-3,-h-13,6,9,shadow)
    }
   }
   if(lost){
    path([[-96,-h+1],[-96,-h-11],[-67,-h-11],[-53,-h-26],[-27,-h-21],[-12,-h-7],[10,-h-4],[50,-h-15],[76,-h-9],[96,-h-11],[96,-h+1]],wall);
    rubble(0,-h+4,94,25);rubble(0,-6,75,16);return
   }
   if(damage){
    path([[-52,-h],[-21,-h],[-26,-80],[-9,-71],[-32,-46],[-30,-70],[-44,-80]],shadow);
    beam(-43,-98,-24,-74,5,wood);rubble(-31,-4,36,11)
   }
   if(build||repair)scaffold(-9,-3,115);
   if(burn){fire(-31,-87,.96);fire(36,-102,.7)}
  }
  function obstacles(){
   if(key==='trap'){
    path([[-146,-27],[-94,-61],[118,-58],[148,-19],[94,1],[-112,-1]],tint(wall,-62));
    path([[-121,-28],[-82,-53],[82,-50],[126,-23],[78,-9],[-86,-9]],shadow);
    if(!lost)for(let j=-3;j<=3;j++){
     if(damage&&j===-1)continue;
     const x=29*j;
     beam(x,-18,x+6,-44,9,oak);path([[x,-43],[x+9,-66],[x+12,-41]],white)
    }
    if(!build&&!lost)for(let j=-5;j<=5;j++){
     if(damage&&j<0&&j>-4)continue;
     beam(j*21,-37,j*21+20,-13,10,j%2?'#929247':'#b7a050')
    }
   }else{
    if(!lost){
     for(let j=-2;j<=2;j++)local(j*64,0,1,()=>{
      if((damage||build)&&j===-1)return;
      both(()=>{
       beam(-25,-1,21,-83,12,oak);
       path([[14,-77],[34,-104],[27,-72]],white)
      });
      if(orn)stud(0,-46,8)
     });
     for(const y of build?[-34]:[-34,-57]){
      box(-165,y-5,330,11,wood,null);
      line(-165,y-5,165,y-5,ink,2);line(-165,y+6,165,y+6,ink,2);
      both(()=>{box(156,y-6,9,13,shadow,null);line(157,y-5,157,y+6,tan,2);stud(161,y,2)})
     }
     if(!build)for(let j=-2;j<=2;j++){
      if(damage&&j===-1)continue;
      for(let k=-1;k<=1;k++)line(j*64+k*6-8,-64,j*64+k*6+8,-27,gold,4)
     }
    }
   }
   if(lost||repair||build){
    for(let j=0;j<(ruin?3:6);j++)beam(-119+j*31,-7-j%2*12,-57+j*30,fallen?-33+j*4:-3,7,oak);
    if(!lost)wheel(66,-16,16)
   }
   if(burn){fire(-52,-26,.93);fire(48,-36,.75)}
  }
  const scenes={hq:court,house:houseYard,workshop:works,grainvault:barn,goldvault:exchange,guild:exchange,
   vault:lock,academy:instrument,logistics:drill,barracks:drill,rangeCamp:drill,stable:drill,
   wall:wallPart,gate,tower:watch,ballista:watch,beacon:watch,barricade:obstacles,trap:obstacles};
  scenes[key]()
 }
 // 朝右发射。长臂和石兜位于左后，短臂悬箱位于右前。
 function siege(){
  const oak='#99532b',tan='#d58b42',dark='#523421',linen='#ffe3a1';
  function timber(x,y,X,Y,w,col=oak){
   line(x,y,X,Y,ink,w+3);line(x,y,X,Y,col,w);line(x-1,y-2,X-1,Y-2,tint(col,58),2)
  }
  function bolt(x,y,r){dot(x,y,r,ink);dot(x,y,r*.74,gold);dot(x-1,y-1,r*.35,oak)}
  function axle(x,y,r){
   dot(x,y,r,ink);dot(x,y,r-3,tan);dot(x,y,r-7,dark);
   for(let j=0;j<4;j++)local(x,y,1,()=>{c.rotate(j*Math.PI/4);timber(-r+6,0,r-6,0,4,tan)});
   bolt(x,y,7)
  }
  c.save();c.scale(-1,1);
  axle(-100,-45,19);axle(67,-45,19);
  timber(-122,-54,111,-54,13);
  timber(-84,-54,-6,-149,12);timber(73,-54,-6,-149,12);
  for(const x of [-138,-76,22,84])timber(x,-35,x+22,-55,10,tan);
  timber(-147,-34,109,-34,15);
  timber(-103,-41,-26,-139,15,tan);timber(44,-40,-26,-139,15,tan);
  timber(-80,-69,27,-69,9);timber(-24,-139,-6,-149,15,dark);
  timber(-98,-111,140,-213,13,tan);
  for(const x of [-118,-69])timber(-98,-111,x,-89,5,dark);
  path([[-132,-92],[-59,-92],[-66,-48],[-125,-48]],oak,ink,3);
  for(let j=0;j<3;j++)timber(-126,-85+j*14,-64,-85+j*14,9,tan);
  for(const x of [-116,-77])timber(x,-94,x,-47,7,dark);
  bolt(-98,-111,8);bolt(-26,-141,13);
  for(const x of [79,140]){line(136,-209,x,-111,ink,4);line(136,-209,x,-111,linen,1.7)}
  dot(110,-117,19,ink);dot(110,-118,16,'#7a8288');dot(104,-124,6,'#bdc6c4',4);
  path([[77,-114],[108,-103],[143,-114],[127,-92],[94,-92]],o.wood,ink,3);
  line(91,-101,133,-101,gold,3);
  for(const x of [-93,60])axle(x,-22,23);
  for(const x of [-58,15,119])bolt(x,-128-.428*(x+58),4);
  c.restore()
 }
})();
