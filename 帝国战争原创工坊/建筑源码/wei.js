// 战国魏，首轮仅三座。o.variant = 'B' 可试另一案，缺省 A。
(()=>{
 const realm={
  name:'魏',colors:['#476361','#f1c995','#a33e26'],draw:building,
  labels:{hq:'大梁王宫',house:'河东民舍',workshop:'安邑铸坊'},
  options:{hq:'roof wood wall material rise body door window base orn',
   house:'roof wood wall material rise body door window orn',workshop:'roof wood wall material rise body orn'}
 };
 // 公用注册函数对 ownStages 做全十九座校验。试画只登记实际作品，登记后启用自绘七态。
 registerRealm('wei',realm);
 realm.ownStages=true;

 function building(key,time){
  const {wood,roof,stage,orn,wall}=o,straw=o.material==='茅草',tile=straw?'#c89449':roof;
  const palace=key==='hq',house=key==='house',twin=o.variant==='B';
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
     if(palace&&orn&&w>100)both(()=>{
      const a=r-d*.54;
      path([[a-14,-h+12],[a+14,-h+12],[a+11,-18],[a,-10],[a-11,-18]],'#164c48');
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
  function court(){
   if(twin){
    slab(0,-17,170,82*B);
    hall(0,-31-82*B,155,90,72,5);
    steps(0,-8,34,96*B);
    both(()=>{
     slab(131,0,69,37*B);hall(131,-13-37*B,80,78,49,3);
     fence(84,-7-37*B,94,4)
    })
   }else{
    const h=74*B;
    slab(0,0,189,h);slab(0,-h-9,163,21);
    hall(0,-h-43,203,84,75,7);
    steps(0,-h-5,39,30);
    both(()=>{
     steps(95,3,25,h+10,15);fence(133,-h-6,38,2);fence(6,-h-6,53,2)
    });
    // 两段阶之间保留夯土台心。
    if(!lost&&orn){
     box(-48,-h+5,96,h-13,brick);
     box(-43,-h+10,86,h-23,tan);
     box(-38,-h+14,76,h-31,'#594035');
     both(()=>{
      for(const d of [-1,1]){
       line(1,-h/2+18*d,18,-h/2,cream,3);line(18,-h/2,34,-h/2+15*d,cream,3);
       line(22,-h/2,33,-h/2+9*d,wood,4)
      }
     });
     stud(0,-h/2,8)
    }
   }
   if(lost)rubble(0,2,173,23)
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
  if(palace)court();else if(house)dwelling();else casting()
 }
})();
