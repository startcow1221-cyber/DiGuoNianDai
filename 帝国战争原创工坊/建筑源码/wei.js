// 战国魏 · 双台复道、青灰陶瓦、菱纹壁带。复道与工坊的资料边界见魏国设计。
(()=>{
 const room='roof wood wall material rise body door window orn';
 const shed='roof wood material rise body orn';
 registerRealm('wei',{
  name:'魏',colors:['#586269','#f1c995','#a33e26'],draw:building,ownStages:true,
  labels:{hq:'大梁王宫',house:'河东民舍',workshop:'安邑铸坊',barracks:'武卒校场',grainvault:'河内粟仓',goldvault:'布币府',
   vault:'引漳渠首',logistics:'武卒辎重营',rangeCamp:'弓弩圃',stable:'河东马厩',guild:'平籴仓',academy:'西河讲堂',
   wall:'大梁城垣',gate:'夷门',tower:'城上候楼',ballista:'转射弩台',beacon:'西河烽候',barricade:'联木拒马',trap:'伏桩坑'},
  straw:['grainvault','stable'],
  options:{hq:room+' base',house:room,workshop:shed+' wall',barracks:room,grainvault:shed,goldvault:room,
   vault:shed,logistics:room,rangeCamp:shed,stable:shed,guild:room,academy:room,
   wall:'wall wood orn',gate:shed+' wall',tower:shed,ballista:'wood orn',beacon:'wood orn',barricade:'wood',trap:'wood wall'},
  siegeName:'四轮抛石车',siege
 });
 function building(key,time){
  const {wood,roof,stage,orn,wall}=o,straw=o.material==='茅草',tile=straw?'#c89449':roof;
  const palace=key==='hq';
  const build=stage==='施工',burn=stage==='燃烧',repair=stage==='维修',down=stage==='坍塌',ruin=stage==='废墟';
  const lost=down||ruin,damage=Math.max(o.damage,repair?36:burn?38:stage==='受损'?70:0);
  const dark='#302126',tan='#c08a55',cream='#ffe1a0',char='#493137',brick='#886353';
  const H=o.body/100,B=o.base/100;
  function wash(y,h,a,b){
   const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  function beam(x,y,X,Y,w=6,col=wood){
   line(x,y,X,Y,ink,w+2.7);line(x,y,X,Y,col,w);
   line(x-1,y-1,X-1,Y-1,tint(col,48),1.6)
  }
  function stud(x,y,r){
   dot(x,y,r,ink);dot(x,y,r*.8,gold);dot(x,y,r*.43,wood);dot(x-1,y-1,1.3,cream)
  }
  function slab(x,y,w,h){
   const s=Math.min(h*.2,15);
   path([[x-w,y],[x-w+s,y-h],[x+w-s,y-h],[x+w,y]],wash(y-h,h,'#9e6d49','#dfb47a'),ink,2.3);
   for(let j=1;j<h/7;j++){
    const a=w-s*j*7/h;line(x-a,y-7*j,x+a,y-7*j,'#69432975',1.5);
    for(let k=9+(j%3)*12;k<2*a-16;k+=37)line(x-a+k,y-7*j+3,x-a+k+10,y-7*j+3,'#ffebba80',1.6)
   }
   box(x-w-1,y-5,w*2+2,7,brick);
   box(x-w+s-4,y-h-5,2*(w-s)+8,8,'#af8260');
   path([[x-w+s-4,y-h-5],[x-w+s+20,y-h-23],[x+w-s-20,y-h-23],[x+w-s+4,y-h-5]],'#e7be88');
   line(x-w+s-3,y-h-5,x+w-s+3,y-h-5,cream,2.4)
  }
  function steps(x,y,r,h,drift=0){
   const n=Math.ceil(h/6),step=h/n;
   for(let j=0;j<n;j++){
    const w=r+j*1.12,a=x+drift*j/n,b=y-h+step*j;
    box(a-w,b,2*w,step+1,'#c09971');line(a-w,b,a+w,b,'#ffdc9a',2.5)
   }
   for(const s of [-1,1])beam(x+(r+2)*s,y-h-1,x+drift+(r+n*1.12+2)*s,y+2,6,'#cfac80')
  }
  function fence(x,y,w,n){
   for(let j=0;j<=n;j++){
    const a=x+j*w/n;
    if(lost&&j%2)continue;
    beam(a,y,a,y-22,5);if(orn)box(a-3,y-24,6,4,gold);
    if(!lost&&j&&orn)line(a-w/n,y-6,a,y-16,wood,3)
   }
   if(!lost)for(const h of [5,17])beam(x-2,y-h,x+w+2,y-h,4)
  }
  // 低正脊、前坡及可见的两片侧坡。筒瓦在板瓦上分行，脊下檐影连成一条。
  function cap(w,y,rise){
   const h=rise*o.rise/100,a=w*.56,b=y-h,m=w*.84;
   const e=x=>y-5*(x/m)**4;
   const ribs=Math.ceil(m/(straw?5:9)),lit=tint(tile,45),deep=tint(tile,-48);
   if(build){
    for(let k=-4;k<=4;k++)beam(k*w/4,y,k*a/4,b,5,tan);
    beam(-a,b,a,b);beam(-w,y,w,y);return
   }
   const face=[[-a,b],[a,b]];
   for(let k=10;k>=-10;k--)face.push([k*m/10,e(k*m/10)]);
   path([[-w,y-18],[-m+7,y+6],[m-7,y+6],[w,y-18]],dark,ink,2.4);
   both(()=>{
    path([[a,b],[a+9,b+3],[w,y-18],[m,y-5]],tint(tile,-26));
    for(let k=1;k<5;k++)line(a+2,b+4,m+k*(w-m)/5,y-5-k*2.6,deep,2.7);
    beam(m,y-5,w,y-18,6,deep);
    beam(a+4,b,w,y-18,6,tile)
   });
   path(face,wash(b,h,tint(tile,20),tint(tile,-22)),ink,2);
   for(let k=-ribs;k<=ribs;k++){
    const q=k/ribs,x=m*q,X=a*q,v=e(x);
    line(X,b,x,v,deep,straw?1.6:4.5);line(X-1,b,x-1,v,lit,straw?1.2:2.1);
    if(!straw){
     for(let l=1;l<5;l++)line(X+(x-X)*l/5-2,b+(v-b)*l/5,X+(x-X)*l/5+2,b+(v-b)*l/5,'#18212877',1.2);
     dot(x,v,3.4,ink);dot(x,v-.6,2.3,k%3===0&&orn?gold:lit)
    }
   }
   both(()=>{
    beam(a,b,m,y-5,7,tile);
    if(orn&&!straw)stud(m,y-5,5);
    if(!straw){
     path([[a-9,b-4],[a+12,b-12],[a+10,b+1],[a+2,b+6]],deep);
     line(a-4,b-2,a+10,b-9,lit,2.3)
    }
   });
   beam(-a-6,b,a+6,b,straw?6:9,straw?tan:deep);
   line(-a-6,b-3,a+6,b-3,lit,2);
   if(!straw&&orn)for(const x of [-a,0,a])stud(x,b,5)
  }
  function bracket(x,y){
   local(x,y,0.9,()=>{
    path([[-7,0],[-9,-8],[9,-8],[7,0]],wood);
    path([[-17,-15],[-9,-11],[9,-11],[17,-15],[16,-9],[6,-5],[-6,-5],[-16,-9]],tan);
    for(const a of [-14,8])box(a,-18,6,6,wood);
    if(orn)dot(0,-6,2.5,gold)
   })
  }
  function rubble(x,y,w,n){
   for(let j=0;j<n;j++){
    const a=x+w*(2*((j*13)%n)/n-1),b=y-(j*11)%17,z=j%5+5;
    path([[a-z,b],[a-z*.7,b-6],[a+3,b-z],[a+z,b-1],[a+4,b+3]],j%3?tile:'#c69565');
    line(a-4,b-5,a+1,b-z+2,'#e5c48c',1.8)
   }
  }
  function fire(x,y,size){
   local(x,y,size,()=>{
    for(let j=0;j<3;j++){
     const p=time*6+j*2.3+x;
     dot(Math.sin(p)*6,-36-j*12,15-j*1.6,'#402d3085',14+Math.cos(p)*4)
    }
    for(let j=-1;j<=1;j++){
     const a=j*10,v=Math.sin(time*10+j*2+x),h=47-16*Math.abs(j)+v*7;
     c.beginPath();c.moveTo(a-10,1);c.quadraticCurveTo(a-15,-13,a+v*10,-h);
     c.bezierCurveTo(a+1,-21,a+19,-14,a+9,0);c.closePath();c.fillStyle='#f15321';c.fill();
     path([[a-7,2],[a+v*6,-h*.65],[a+7,1]],'#ffb829',null);
     dot(a,-3,4,'#fff3a0',8+v*3)
    }
   })
  }
  function scaffold(x,y,h){
   for(let i=0;i<3;i++){
    const a=x+i*32;
    beam(a,y,a,y-h,4,tan);
    if(i)for(let j=0;j<3;j++){
     const b=y-h*j/3;
     beam(a-32,b-3,a,b-h/3,3,tan);beam(a-32,b-h/3,a,b-h/3,4,tan)
    }
   }
  }
  function hall(x,y,w,height,rise,bays,open=false){
   const h=height*H,r=w*.74,d=2*r/bays;
   local(x,y,1,()=>{
    if(lost){
     for(let k=0;k<=bays;k++)beam(-r+k*d,0,-r+k*d+4,-(k%3+1)*8,8,char);
     beam(-r*.7,-35,r*.44,0,9,wood);
     if(down){
      c.save();c.translate(0,-13);c.rotate(x>0?-.14:.14);cap(.85*w,-7,rise*.62);c.restore()
     }
     rubble(0,0,r,19);return
    }
    if(open&&!build){
     box(-r,-h,r*2,h,wash(-h,h,dark,'#795344'));
     for(let i=-2;i<=2;i++){
      const a=i*31;
      beam(a-9,-h+24,a+10,-19,4,tan);
      path([[a+1,-30],[a+11,-34],[a+17,-17],[a+4,-13]],'#708782')
     }
     beam(-r,-h+28,r,-h+28,5,brick)
    }
    if(!build&&!open){
     box(-r,-h,r*2,h,wash(-h,h,'#543427',wall));
     const dw=Math.min(d*1.45,d*o.door/100);
     box(-dw/2,-h*.71,dw,h*.71,dark);
     if(palace){
      box(-dw*.45,-h*.68,dw*.9,h*.68,tint(wood,-34));
      for(let i=-2;i<=2;i++)line(i*dw*.14,-h*.68,i*dw*.14,-4,dark,i===0?2.5:1);
      for(const v of [.12,.53])line(-dw*.42,-h*v,dw*.42,-h*v,dark,3);
      for(const s of [-1,1])stud(s*dw*.13,-h*.32,3.7)
     }
     for(const s of [-1,1]){
      const a=s*dw*.4;
      box(a-dw*.1,-h*.69,dw*.2,h*.69,wood);dot(a,-h*.27,2.5,gold)
     }
     for(let i=0;i<bays;i++){
      const a=-r+d*(i+.5);
      if(Math.abs(a)<1)continue;
      box(a-d*.34,-h*.67,d*.68,h*.41,dark);
      for(let j=1;j<=o.window;j++){
       const v=a+d*.68*(j/(o.window+1)-.5);line(v,-h*.66,v,-h*.27,tan,2.3)
      }
      line(a-d*.33,-h*.48,a+d*.33,-h*.48,wood,3)
     }
     box(-r,-h,2*r,h*.55,wash(-h,h*.55,'#24131ade','#24131a00'),null);
     if(palace&&orn)both(()=>{
      const a=r-d*.54;
      path([[a-14,-h+12],[a+14,-h+12],[a+11,-18],[a,-10],[a-11,-18]],'#214142');
      line(a-9,-h+16,a-9,-19,gold,1.8);line(a+9,-h+16,a+9,-19,gold,1.8);
      path([[a,-h+28],[a+7,-h/2],[a,-23],[a-7,-h/2]],gold);
      path([[a,-h+35],[a+3,-h/2],[a,-30],[a-3,-h/2]],wood)
     })
    }
    beam(-r-5,-1,r+5,-1,6,brick);
    for(let i=0;i<=bays;i++){
     const a=i*d-r;
     beam(a,-2,a,-h+3,w>100?10:6);
     if(!build&&palace)for(const v of [-10,-h+23])line(a-4,v,a+4,v,gold,2);
     box(a-7,-6,14,6,brick);
     if(!build&&palace)bracket(a,-h+20)
    }
    beam(-r-7,-h+17,r+7,-h+17,6);
    if(!build)beam(-r-9,-h+5,r+9,-h+5,6,tint(wood,-24));
    if(orn&&palace&&!build){
     for(let i=0;i<bays;i++){
      const a=i*d-r+d/2;path([[a-7,-h+17],[a,-h+12],[a+7,-h+17],[a,-h+22]],gold)
     }
    }
    cap(w,-h,rise);
    if(damage&&!build){
     const k=damage/70;
     local(-w*.36,-h,k,()=>{
      path([[-25,0],[-18,-22],[-6,-16],[4,-31],[26,-18],[21,2],[8,11],[-8,1]],dark);
      line(-21,-2,-12,-16,brick,4);line(8,8,21,-17,tan,3);
      path([[0,13],[12,27],[4,35],[17,58],[0,38],[5,28],[-6,15]],char,null)
     });
     rubble(-w*.36,0,w*.19,7)
    }
    if(build||repair)scaffold(-r+1,1,h+rise*.39);
    if(burn){fire(-w*.36,-h+4,Math.min(1.2,w/101));fire(w*.29,-h+14,Math.min(1,w/126))}
   })
  }
  function band(x,y,w){
   box(x,y,w,19,'#65372b');
   line(x,y+2,x+w,y+2,tan,2);line(x,y+17,x+w,y+17,tan,2);
   if(!orn)return;
   const n=Math.max(1,Math.round(w/31)),step=w/n;
   for(let j=0;j<n;j++){
    const a=x+step*(j+.5);
    path([[a-step*.44,y+10],[a,y+3],[a+step*.44,y+10],[a,y+16]],'#194343',gold,2);
    dot(a,y+10,2.8,gold)
   }
  }
  function court(){
   const h=71*B,deck=-h-67;
   slab(0,0,201,h);
   if(!lost){
    // 架空层留出正中的通道，廊屋低于左右两座的正脊。
    beam(-74,deck,74,deck,11);
    both(()=>{
     beam(61,deck+34,32,deck+3,7);
     beam(49,deck,49,deck-42,7);
     beam(17,deck,17,deck-42,5);
    });
    fence(-61,deck-2,122,6);
    beam(-71,deck-35,71,deck-35,5);
    cap(84,deck-42,30);
    if(burn)fire(7,deck-30,.78)
   }else if(down)beam(-64,deck+5,59,-h-13,9,char);
   both(()=>{
    slab(119,-h-9,83,50);
    if(!lost)band(57,-h-42,124);
    fence(65,-h-5,108,4)
   });
   for(const sign of [-1,1])hall(sign*119,deck-5,97,83,61,3);
   if(!lost){
    band(-165,-h+13,115);band(50,-h+13,115);
    both(()=>{beam(59,-h+2,59,-5,8);beam(159,-h+2,165,-5,8)})
   }
   steps(0,3,34,h+12);
   if(lost){rubble(0,2,180,27);rubble(2,-h-8,68,11)}
  }
  function jar(x,y){
   local(x,y,1,()=>{
    path([[-8,-27],[8,-27],[7,-23],[15,-15],[11,-2],[4,1],[-9,0],[-15,-14],[-7,-22]],'#b65f39');
    box(-10,-29,20,5,brick);line(-11,-17,10,-17,gold,2);dot(-5,-13,2,cream,4)
   })
  }
  function dwelling(){
   slab(-16,-12,141,16);
   hall(-18,-35,143,84,60,3);
   if(!lost){
    beam(-126,-10,-50,-10,21,'#d2a16d');beam(33,-10,115,-10,21,'#d2a16d');
    for(const a of [-125,-51,34,113])beam(a,0,a,-29,7);
    steps(-9,4,28,34)
   }else rubble(-26,-2,90,13);
   jar(79,-2);local(108,3,.72,()=>jar(0,0));
   local(-105,0,.84,()=>{
    box(-29,-23,57,22,brick);dot(0,-23,29,ink,9);dot(0,-24,25,tan,7);dot(0,-24,19,dark,5);
    if(!lost){beam(-24,-21,-24,-65);beam(24,-21,24,-65);beam(-30,-60,29,-60,7,tan);line(0,-57,0,-23,ink,3)}
   })
  }
  function casting(){
   slab(0,0,171,14);
   hall(-52,-29,129,97,51,3,true);
   local(98,-21,1,()=>{
    const top=ruin?-23:down?-79:build?-101:-151*H;
    path([[-52,0],[-48,-37],[-27,top],[27,top],[49,-37],[52,0]],wash(top,-top,brick,wall));
    for(let j=1;j<-top/15;j++){
     const w=50-j*310/(-top);line(-w,-j*15,w,-j*15,'#8d533c',2.6)
    }
    if(!lost){box(-33,top-4,66,10,brick);dot(0,top-4,33,ink,7);dot(0,top-4,28,build?dark:'#ff9e38',4)}
    if(!build&&!ruin){
     if(!down)for(const v of [.27,.62]){
      const r=51-22*v;
      box(-r,top*v,r*2,6,char);line(-r+2,top*v+1,r-2,top*v+1,tan,2)
     }
     path([[-23,0],[-20,-34],[-9,-44],[10,-44],[21,-35],[23,0]],dark);
     if(!lost){path([[-16,-5],[-14,-25],[-8,-19],[0,-36],[5,-19],[12,-27],[16,-5]],'#f2692b',null);path([[-9,-5],[0,-23],[9,-5]],'#ffdf71',null)}
    }
    if(burn)fire(0,top,1.13);
    if(damage&&!lost)path([[-21,top+11],[-5,top+42],[-12,top+46],[3,top+83],[-4,top+49],[3,top+43]],char,null);
    if(lost)rubble(0,0,58,11);
    if(build||repair)scaffold(-37,0,128);
    if(!build&&!lost)for(let i=0;i<10;i++){
     const a=39+i*3.7,b=-5-Math.sin(i*.34)*9;
     path([[a-8,1],[a-6,b+3],[a,b-4],[a+8,b+1],[a+8,1]],char);line(a-4,b+2,a,b-2,brick,2)
    }
   });
   // 范架上悬方足布形样，案面侧放两块陶范。
   if(!lost){
    beam(-131,-6,-131,-66,8);beam(-28,-6,-28,-66,8);beam(-146,-58,-13,-58,11,tan);
    for(const x of [-111,-79,-47])local(x,-48,1,()=>{
     path([[-6,0],[6,0],[6,8],[13,8],[13,36],[4,36],[4,25],[-4,25],[-4,36],[-13,36],[-13,8],[-6,8]],'#d98c46');
     line(-5,12,-5,21,cream,2);line(5,12,5,21,cream,2)
    })
   }
   for(let j=0;j<3;j++)box(-17+j*5,-10-8*j,52,9,'#c5804b')
  }
  function sack(x,y,r){
   local(x,y,r,()=>{
    path([[-16,-2],[-19,-13],[-11,-27],[-6,-32],[-11,-39],[11,-39],[6,-31],[16,-24],[20,-10],[13,0]],'#dfaa5e');
    line(-8,-31,8,-31,wood,4);line(-11,-17,-6,-24,cream,3);line(6,-24,10,-15,'#a87244',2)
   })
  }
  function coin(x,y,r){
   local(x,y,r,()=>{
    path([[-8,-51],[8,-51],[8,-38],[21,-35],[21,0],[6,0],[6,-16],[-6,-16],[-6,0],[-21,0],[-21,-35],[-8,-38]],'#d38649',ink,3);
    line(-14,-29,-14,-9,cream,3);line(14,-29,14,-9,cream,3);stud(0,-29,6)
   })
  }
  function shields(x,y){
   for(let j=-1;j<=1;j++)local(x+39*j,y,1,()=>{
    const h=lost?30:102+8*j;
    beam(0,0,0,-h,5,tan);
    if(!lost){
     path([[-6,-h],[0,-h-22],[6,-h]],'#bedaed');
     path([[-17,-9],[-17,-60],[-10,-67],[10,-67],[17,-60],[17,-9],[10,-2],[-10,-2]],'#18423c',ink,3);
     line(0,-66,0,-4,gold,4);line(-15,-51,15,-20,tan,3);line(15,-51,-15,-20,tan,3);stud(0,-36,8)
    }
   })
  }
  function cart(x,y){
   local(x,y,1,()=>{
    beam(-70,-12,118,-3,7,tan);
    if(!lost){
     for(let j=-1;j<=1;j++)sack(j*36,-33,1.14);
     box(-66,-44,132,26,wood);band(-62,-42,124)
    }
    for(const a of [-42,42]){
     dot(a,-17,23,ink);dot(a,-17,19,tan);dot(a,-17,15,dark);
     for(let i=0;i<4;i++)local(a,-17,1,()=>{c.rotate(i*Math.PI/4);line(-16,0,16,0,tan,3)});
     stud(a,-17,6)
    }
   })
  }
  function mat(x,y){
   local(x,y,1,()=>{
    for(let j=-4;j<=4;j++)box(j*7-4,-37,7,39,tan);
    line(-32,-27,32,-27,wood,3);line(-32,-8,32,-8,wood,3)
   })
  }
  function hallYard(){
   const drill=key==='barracks',books=key==='academy',supplies=key==='logistics',trade=key==='guild';
   const x=drill?-32:supplies?39:trade?-46:0;
   slab(0,0,174,17);
   if(!lost)band(-155,-26,310);
   if(books){
    slab(0,-27,144,41);hall(0,-78,158,91,65,5);steps(0,-9,33,59)
   }else hall(x,-35,drill?136:supplies?121:trade?118:148,trade?94:81,drill?61:54,3);
   if(supplies){cart(-49,-7);if(!lost){sack(95,-10,1);sack(130,-7,.9)}}
   if(drill){
    shields(-66,-10);
    if(!lost){
     beam(113,-11,113,-189,8,tan);
     if(!build){path([[112,-181],[54,-176],[69,-148],[54,-120],[112,-127]],'#164742');stud(92,-152,12)}
     fence(24,-8,122,4)
    }
   }
   if(lost)return;
   if(books){
    both(()=>{beam(57,-20,145,-20,9);beam(68,-20,68,-3);beam(133,-20,133,-3);mat(104,-23)})
   }else if(trade){
    for(let j=0;j<3;j++)sack(-125+j*36,-8,1);
    sack(-88,-42,1.05);
    beam(90,-14,90,-115);beam(32,-96,146,-96,6,tan);
    for(const a of [46,134]){
     line(a,-96,a-21,-56,dark,2);line(a,-96,a+21,-56,dark,2);
     path([[a-24,-56],[a+24,-56],[a+13,-43],[a-13,-43]],gold)
    }
    if(!build){coin(46,-57,.58);sack(134,-57,.76)}
   }else if(key==='goldvault'){
    both(()=>{fence(43,-13,108,4);coin(104,-36,1.36)});
    steps(0,2,26,38)
   }
  }
  // 敞棚保留梁架，按用途布置马厩、靶场、粮仓和分水口。
  function shed(x,y,w,h,depth){
   if(lost){
    for(const a of [-1,1])beam(x+a*w*.72,y,x+a*w*.68,y-30,8,char);
    if(down)local(x,y-9,1,()=>{c.rotate(-.14);cap(w*.91,0,depth*.76)});
    rubble(x,y,w*.77,17);return
   }
   local(x,y,1,()=>{
    for(let j=-1;j<=1;j+=2){
     const a=w*.75*j;
     beam(a,0,a,-h,10);beam(a,-h+33,a-j*26,-h+7,7,tan)
    }
    beam(-w*.83,-h+8,w*.83,-h+8,8);cap(w,-h,depth);
    if(damage&&!build)path([[-36,-h-19],[-25,-h-10],[-9,-h-25],[-2,-h+6],[-27,-h+10]],char);
    if(burn)fire(-24,-h,1.1);
    if(repair||build)scaffold(-w*.73,0,h+10)
   })
  }
  function granary(){
   slab(0,0,167,18);
   for(const a of [-78,78])local(a,-33,1,()=>{
    const h=94*H;
    if(!lost&&!build){
     box(-56,-h,112,h-21,tan);
     for(let j=-50;j<=50;j+=10)line(j,-h,j,-23,brick,2);
     band(-55,-h+15,110);beam(-63,-20,63,-20,8);
     box(-16,-45,32,24,dark);line(-13,-38,12,-38,tan,3)
    }
    shed(0,0,84,h,55)
   });
   if(!lost){steps(-78,-6,20,47);sack(70,-11,1.15);sack(110,-9,.93)}
  }
  function horseHead(x,y,col){
   local(x,y,1,()=>{
    path([[-28,6],[-30,-35],[-21,-58],[-25,-79],[-8,-69],[2,-82],[8,-60],[30,-33],[28,-14],[12,-13],[-3,-29],[-6,6]],col);
    path([[-31,-11],[-39,-21],[-29,-22],[-38,-32],[-21,-64],[-14,-54]],dark);
    dot(7,-47,5,ink);dot(8,-48,2,cream);dot(22,-24,3,dark);
    beam(-18,-59,11,-24,4,wood);beam(10,-24,28,-36,4,tan);stud(8,-27,5)
   })
  }
  function practice(){
   const horses=key==='stable';
   slab(0,0,169,13);
   shed(horses?-21:0,-33,horses?151:137,horses?114*H:90*H,54);
   if(horses){
    if(!lost&&!build){
     box(-127,-79,213,56,'#754329');
     for(let i=-115;i<86;i+=16)line(i,-75,i,-30,brick,3);
     beam(-129,-79,85,-79,7,tan)
    }
    if(!lost&&!build&&!burn){
     horseHead(-85,-33,'#ab5b35');horseHead(3,-33,'#6a4539')
    }
    local(-150,-7,1.46,()=>fence(0,0,147,6));
    if(!lost){box(81,-41,76,36,wood);box(74,-47,89,10,tan);for(let j=0;j<7;j++)line(91+j*9,-48,87+j*10,-67+4*(j%3),gold,5)}
   }else if(!lost){
    for(let j=-1;j<=1;j++)local(j*101,-11,j?.81:1,()=>{
     beam(-27,0,0,-79);beam(29,0,0,-79);
     if(!build){
      for(const [r,col] of [[42,ink],[39,tan],[32,cream],[24,wood],[17,cream],[9,dark]])dot(0,-61,r,col);
      line(-18,-54,16,-74,ink,3)
     }
    })
   }
  }
  function sluice(){
   path([[-97,-94],[84,-94],[147,1],[-139,1]],'#507b7c');
   for(let j=0;j<5;j++)for(const a of [-1,1])line(a*(18+j*6),-j*14,a*(46+j*6),-j*14-3,'#a9d3c9',3);
   for(const a of [-113,113])slab(a,0,54,51);
   if(!lost){
    for(let i=0;i<4;i++)box(-73,-96+i*12,146,12,tan);
    for(const x of [-56,56]){
     beam(x,-44,x,-110,8);line(x,-110,x,-131,ink,3);
     path([[x-18,-45],[x+19,-45],[x+31,-7],[x,-13],[x-22,-6]],'#89b9ab',null)
    }
    beam(-116,-129,116,-129,10);stud(0,-129,12);
    for(let j=-2;j<=2;j++){
     const x=23*j;
     line(x,-44,x+Math.sin(j)*7,-13,'#d9ede0',3);
     line(x-10,-10,x+11,-8,'#aecbbd',3)
    }
    for(const a of [-114,114])fence(a-35,-58,70,3)
   }
   shed(0,-59,152,103*H,56)
  }
  function crack(x,y,n){
   local(x,y,n,()=>{
    path([[-12,0],[3,25],[-6,42],[8,76],[-14,43],[-6,26],[-23,0]],char,null);
    line(-6,40,16,26,char,3)
   })
  }
  function wallSection(){
   // 同一条水平线上两端取同一实色，不在边沿描竖缝。
   const h=lost?(ruin?47:108):build?142:212;
   c.save();c.scale(173/148,1);c.beginPath();c.rect(-148,-h-34,296,h+34);c.clip();
   box(-150,-h,300,h,wash(-h,h,tint(wall,-60),wall),null);
   for(let j=0;j<h;j+=11){
    line(-150,-j,150,-j,'#50292073',2);
    for(let x=-107+(j%5)*8;x<127;x+=53)line(x,-j+4,x+10,-j+4,'#ffecc088',2)
   }
   box(-150,-9,300,9,brick,null);
   if(!lost&&!build){
    box(-150,-h,300,34,'#e2b07c',null);box(-150,-h+31,300,12,brick,null);
    band(-154,-h+51,308);
    for(const x of [-91,0,91]){beam(x,-h+42,x,-5,10);stud(x,-h+61,8)}
   }
   if(lost){c.restore();rubble(0,-h+6,125,27);if(down)beam(-89,-97,29,-52,10,char);return}
   if(!build)for(let x=-148;x<=148;x+=74){
    if(damage&&x===-74)continue;
    box(x-20,-h-31,40,48,tint(wall,-11));box(x-22,-h-34,44,9,brick);
    line(x-16,-h-23,x-16,-h+11,cream,2)
   }
   c.restore();
   if(damage){crack(-44,-h,damage/51);rubble(-35,-5,57,11)}
   if(build||repair)scaffold(-96,0,h+7);
   if(burn){fire(-63,-h+10,1);fire(30,-h+49,.92)}
  }
  function gate(){
   both(()=>{slab(109,0,64,110);if(!lost)band(68,-84,81)});
   if(!lost){
    box(-54,-111,108,111,dark);
    if(!build)for(const s of [-1,1]){
     box(s*23-22,-96,44,96,wood);
     for(let k=0;k<3;k++){beam(s*6,-18-k*29,s*41,-18-k*29,5,tan);stud(s*21,-18-k*29,5)}
    }
    beam(-149,-104,149,-104,14);fence(-137,-113,274,10)
   }
   if(!lost&&!build){
    box(-124,-129-65*H,248,69*H,brick);
    for(let j=-2;j<=2;j++)box(j*46-16,-123-55*H,32,29*H,dark);
    band(-126,-149,252)
   }
   shed(0,-131,174,H*65,57);
   if(lost)rubble(0,-5,87,19);
   else if(burn)fire(0,-43,.9);
   else if(damage)crack(103,-83,.9)
  }
  function watch(){
   const tower=key==='tower',bow=key==='ballista';
   const h=tower?119:bow?85:141;
   slab(0,0,tower?99:114,h);
   if(!lost){
    band(-76,-h+9,152);
    beam(-25,-4,-20,-h,6,tan);beam(25,-4,20,-h,6,tan);
    for(let j=10;j<h;j+=14)beam(-23,-j,23,-j,4,tan)
   }
   if(tower){
    shed(0,-h-19,112,83*H,60);
    if(!lost&&!build){
     box(-79,-h-80,158,57,'#533c30');
     for(let j=-1;j<=1;j++){
      box(46*j-12,-h-71,24,29,dark);
      beam(46*j-1,-h-47,46*j+11,-h-62,4,tan);
      path([[46*j+4,-h-65],[46*j+24,-h-73],[46*j+13,-h-54]],'#c0cfcc')
     }
     band(-83,-h-36,166)
    }
    fence(-84,-h-7,168,6)
   }else if(lost){
    if(down)beam(-66,-h-64,76,-h-1,13,char);
    rubble(0,-h-9,78,17)
   }else if(bow){
    fence(-94,-h-4,188,8);
    beam(0,-h-12,0,-h-83,16);
    both(()=>beam(0,-h-57,43,-h-17,8,tan));
    if(!build){
     local(0,-h-76,1,()=>{
      c.rotate(damage?.48:-.17);
      beam(-98,0,111,0,16);
      for(const s of [-1,1]){
       beam(59,0,48,s*39,10,tan);beam(48,s*39,17,s*72,8,tan);line(17,s*72,-64,0,dark,3)
      }
      beam(-66,-6,128,-6,5,'#dbc08a');
      path([[119,-18],[157,-6],[119,6]],'#9facad');stud(0,0,12)
     })
    }
   }else{
    fence(-92,-h-8,184,7);
    if(!build){
     for(let j=-3;j<=3;j++)beam(j*19,-h-34,-j*12,-h-88,10,tan);
     box(-81,-h-55,162,18,brick);band(-76,-h-56,152);
     if(!damage)for(let j=0;j<5;j++)dot(10*Math.sin(j*1.6),-h-85-13*j,16+j*3,'#4d444095',17)
    }
   }
   if(lost){rubble(0,0,89,17);return}
   if(damage)crack(-41,-h,damage/72);
   if(!tower&&(build||repair))scaffold(-66,0,h+61);
   if(!tower&&burn){fire(12,-h-70,1.27);fire(-62,-h+26,1)}
  }
  function obstacles(){
   const trap=key==='trap';
   if(trap){
    path([[-126,-30],[-91,-77],[101,-71],[137,-20],[110,-1],[-101,0]],wall);
    path([[-110,-29],[-77,-63],[93,-59],[116,-23],[92,-11],[-83,-12]],dark);
    if(!ruin)for(let j=-3;j<=3;j++){
     const x=28*j,h=(down?35:damage?53:76)+11*(j%2);
     beam(x,-19,x+8,-h,8,tan);path([[x+3,-h],[x+11,-h-21],[x+13,-h]],cream)
    }
    if(!build&&!lost)for(let j=-10;j<=10;j++)beam(j*10,-12,j*10-10,-39-6*(j%3),8,j%2?'#a38a46':'#c79546')
   }else{
    if(!ruin)for(let j=-2;j<=2;j++)local(j*62,0,down?.63:1,()=>{
     if(damage&&j===0)return;
     for(const s of [-1,1]){
      const h=build&&s===1?58:101;
      beam(-s*26,0,s*23,-h,13,tan);
      path([[s*16,-h+1],[s*36,-h-27],[s*30,-h+4]],cream)
     }
    });
    if(!lost){
     for(const y of [-31,-60]){box(-166,y,332,11,wood,null);line(-166,y,166,y,ink,2);line(-166,y+9,166,y+9,ink,2)}
     for(let j=-2;j<=2;j++)for(const v of [-6,0,6])line(j*62+v-7,-62,j*62+v+7,-21,gold,4)
    }
   }
   if(lost){for(let j=0;j<4;j++)beam(-122+j*53,-14-j*4,-61+j*54,-4,8,char);return}
   if(build||repair)for(let j=0;j<4;j++)beam(-83,-6-j*9,25,-6-j*9,6,tan);
   if(burn){fire(-71,-51,1);fire(29,-26,1.1)}
  }
  const draw={hq:court,house:dwelling,workshop:casting,barracks:hallYard,logistics:hallYard,
   academy:hallYard,guild:hallYard,goldvault:hallYard,grainvault:granary,vault:sluice,
   rangeCamp:practice,stable:practice,wall:wallSection,gate,tower:watch,ballista:watch,
   beacon:watch,barricade:obstacles,trap:obstacles};
  draw[key]()
 }
 // 四轮抛石车。远轴偏右上，长臂朝后，保留悬索和石兜。
 function siege(){
  const oak='#9e5730',light='#e3a45c',dark='#442524';
  function spar(x,y,X,Y,w,col=oak){
   line(x,y,X,Y,ink,w+4);line(x,y,X,Y,col,w);line(x-1,y-2,X-1,Y-2,light,2)
  }
  function wheel(x,y,r){
   local(x,y,r/34,()=>{
    dot(0,0,34,ink);dot(0,0,31,oak);dot(0,0,25,dark);dot(0,0,22,'#6c4134');
    for(let j=0;j<6;j++)local(0,0,1,()=>{c.rotate(j*Math.PI/6);line(-25,0,25,0,light,3)});
    dot(0,0,11,ink);dot(0,0,8,gold);dot(0,0,4,oak)
   })
  }
  c.scale(-1.105,1.02); // 朝右发射：石兜在左后
  for(const x of [-53,99])wheel(x,-55,29);
  spar(-100,-61,133,-61,15);
  for(const x of [-113,95])spar(x,-43,x+36,-62,14);
  spar(-57,-57,17,-133,10);spar(101,-55,17,-133,10);
  spar(-128,-47,112,-47,18);
  spar(-95,-50,-13,-122,16);spar(63,-47,-13,-122,16);
  spar(-109,-68,126,-196,12);
  spar(-16,-122,19,-134,13);
  dot(-15,-122,13,ink);dot(-15,-122,10,gold);dot(-15,-122,5,oak);
  for(const x of [-95,-74,-53])line(-107,-68,x,-37,dark,4);
  for(const x of [82,131])line(124,-195,x,-142,ink,3);
  dot(106,-152,18,ink);dot(106,-153,15,'#788485');dot(101,-159,5,'#bfcacc',3);
  path([[80,-146],[107,-139],[134,-146],[120,-126],[94,-127]],o.wood,ink,3);
  line(89,-138,124,-136,gold,3);
  for(const x of [-94,61])wheel(x,-32,34);
  for(const x of [-42,-9,24])path([[x-13,-48],[x,-54],[x+13,-48],[x,-41]],o.wood,gold,2)
 }
})();
