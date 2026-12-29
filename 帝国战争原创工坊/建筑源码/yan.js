// 燕国。武阳双阙、青灰陶瓦与半瓦当。
(()=>{
 function yanBuilding(key,t){
  const {wood,roof,wall,stage,orn}=o,thatch=o.material==='茅草',palace=key==='hq',mint=key==='goldvault';
  const start=stage==='施工',fix=stage==='维修',burn=stage==='燃烧',fall=stage==='坍塌',ash=stage==='废墟';
  const broken=Math.max(o.damage,stage==='受损'?82:fix?52:burn?38:0);
  const coal='#271f27',paper='#ffedc0',deep='#273044',bark='#945033',bronze='#d69e50';
  const base=o.base/100,H=o.body/100,R=o.rise/100;
  function wash(y,h,a,b){
   const g=c.createLinearGradient(0,y,0,y+h);
   g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  function timber(x,y,X,Y,w=7,col=wood){
   line(x,y,X,Y,coal,w+2.6);line(x,y,X,Y,col,w);
   line(x-1,y-1,X-1,Y-1,tint(col,58),1.6)
  }
  function loop(x,y,r){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=r*.56;c.stroke();
   c.strokeStyle=gold;c.lineWidth=r*.32;c.stroke()
  }
  function beast(x,y,s,ring=true){
   local(x,y,s,()=>{
    both(()=>{
     path([[1,-7],[16,-14],[11,-6],[19,-4],[15,5],[6,3],[9,9],[2,7]],bronze);
     dot(8,-2,3.7,ink);dot(7,-3,1.7,paper);
     line(2,-9,7,-14,gold,2)
    });
    path([[-3,-9],[0,-14],[4,-9],[3,5],[0,9],[-3,5]],gold);
    if(ring)loop(0,11,7)
   })
  }
  function earth(y,w,h){
   const Y=y-h,d=Math.min(10,h*.16);
   path([[-w,y],[-w+d,Y],[w-d,Y],[w,y]],wash(Y,h,'#896146','#d7ab74'));
   for(let j=6;j<h-2;j+=6){
    line(-w+d,Y+j,w-d,Y+j,'#57332555',1);
    for(let x=-w+d+6+j%21;x<w-d-10;x+=25)line(x,Y+j-3,x+8,Y+j-3,'#ffedb644',2)
   }
   box(-w,y-5,2*w,6,'#7a5845');
   path([[-w+d-2,Y],[-w+d+21,Y-17],[w-d-21,Y-17],[w-d+2,Y]],'#e9c092');
   box(-w+d-2,Y,2*(w-d+2),5,'#a07352');
   line(-w+d,Y,w-d,Y,paper,2.2)
  }
  function flight(x,y,w,h){
   const n=Math.ceil(h/6);
   local(x,y,1,()=>{
    for(let i=0;i<n;i++){
     const k=w+11*i/n,Y=-h+i*h/n;
     box(-k,Y,k*2,h/n,'#a6856a');line(-k,Y,k,Y,paper,2.3)
    }
    both(()=>timber(w+2,-h+1,w+14,0,6,'#c5976d'))
   })
  }
  function parapet(x,y,w){
   const n=Math.ceil(w/22);
   for(let i=0;i<=n;i++){
    const a=x+w*i/n;
    timber(a,y,a,y-20,5);box(a-3,y-23,6,5,bronze)
   }
   timber(x-3,y-15,x+w+3,y-15,4);line(x,y-6,x+w,y-6,wood,3)
  }
  // 灰陶瓦顶。正脊短于檐口，垂脊向前落到两角，檐下露半瓦当。
  function slope(w,h,flat=false,birds=false){
   const r=w*(flat?.42:.56),tile=thatch?'#ae7941':roof;
   const a=thatch?'#eed080':tint(tile,48),b=tint(tile,-31),rise=h*R;
   const N=Math.max(4,Math.round(w/10)),step=w/N;
   path([[-w,-7],[-r,-rise],[r,-rise],[w,-7],[w-12,4],[-w+12,4]],b);
   path([[-w,-7],[-r,-rise],[r,-rise],[w,-7],[w-16,0],[-w+16,0]],wash(-rise,rise,a,tile));
   for(let j=1;j<6;j++){
    const k=j/6,x=r+(w-r-10)*k,y=-rise+(rise-4)*k;
    line(-x,y,x,y,b,1.1);line(-x,y+1,x,y+1,'#ffffff38')
   }
   for(let j=-N+1;j<N;j++){
    const x=j*step,X=j*r/N,Y=-2-4*Math.pow(j/N,6);
    line(X,-rise,x,Y,b,thatch?2.3:4.4);
    line(X+1,-rise,x+1,Y,a,thatch?1.7:2);
    if(thatch){
     line(X+3,-rise+4,x+4,Y+4+(j*j%5),gold,2.7);
    }else{
     c.beginPath();c.arc(x,Y+3,step*.46,Math.PI,2*Math.PI);c.closePath();c.fillStyle=a;c.fill();c.strokeStyle=ink;c.lineWidth=1.2;c.stroke();
     if(orn){dot(x-1.5,Y+1,1,b);dot(x+1.5,Y+1,1,b);line(x,Y-1,x,Y+3,b,1)}
    }
   }
   if(flat)path([[-r,-rise],[-r+10,-rise-8],[r-10,-rise-8],[r,-rise]],a);
   timber(-r-6,-rise,r+6,-rise,7,tile);
   both(()=>{
    // 脊线中段略低，檐口外挑，避免陡峭的正面山墙。
    path([[r-6,-rise],[r+3,-rise-3],[w*.8,-rise*.5-2],[w+4,-11],[w+1,-4],[w*.78,-rise*.43]],tile);
    line(r,-rise-2,w*.8,-rise*.5-2,a,2.5);
    line(w*.8,-rise*.5-2,w+3,-10,a,2.5);
    box(w-6,-11,8,8,b);
    if(!thatch&&orn){
     box(r-5,-rise-7,10,8,tile);
     if(birds)local(r-8,-rise-5,.65,()=>{
      // 楼阙铜饰件的立鸟意象。
      path([[-9,0],[-4,-6],[-16,-18],[-1,-12],[2,-19],[8,-19],[10,-15],[16,-13],[8,-11],[8,-5],[4,0]],bronze);
      dot(6,-16,1.4,ink);line(-8,-13,2,-7,paper,1.8)
     })
    }
   });
   if(thatch)for(const k of [-.74,-.24,.24,.74])timber(r*k,-rise,w*k,0,3,'#966339')
  }
  function joinery(x,y,s){
   local(x,y,s,()=>{
    path([[-8,0],[-10,-8],[-5,-8],[-5,-14],[5,-14],[5,-8],[10,-8],[8,0]],wood);
    box(-16,-14,32,5,bark);box(-18,-19,8,6,wood);box(10,-19,8,6,wood);
    line(-7,-5,7,-5,gold,2)
   })
  }
  function scaffold(x,y,w,h){
   const n=Math.ceil(w/52),m=Math.max(1,Math.round(h/40));
   for(let j=0;j<=n;j++){
    const a=x+j*w/n;
    timber(a,y,a,y-h-7,4,bark);
    if(!j)continue;
    for(let i=1;i<=m;i++){
     const b=y-i*h/m;
     timber(a-w/n,b,a,b,4,'#bb7944');
     timber(a-w/n,b+h/m,a,b,2.5,bark);
     line(a-4,b-3,a+4,b+3,paper,2)
    }
   }
   for(let j=0;j<3;j++)timber(x+4,y-j*5,x+Math.min(61,w),y-j*5,4,'#b97746')
  }
  function wreck(x,y,w){
   local(x,y,1,()=>{
    for(let j=0;j<23;j++){
     const a=(j*41%97-48)*w/53,b=-6-j*13%21;
     path([[a-10,b+4],[a-6,b-7],[a+8,b-11],[a+12,b+1]],j%2?deep:'#866958')
    }
    timber(-w*.67,-5,w*.33,-23,9,coal);timber(-w*.25,-30,w*.52,-3,6,bark)
   })
  }
  function hall(x,y,w,height,rise,bays,style='hall'){
   const h=height*H,gate=style==='gate',tower=style==='tower',shop=style==='shop';
   const d=w*2/bays,front=palace&&style==='hall',e=w+(front?38:tower?21:25);
   local(x,y,1,()=>{
    if(ash){wreck(0,0,w);return}
    if(fall){
     timber(-w,0,-w-7,-h*.6,8,coal);timber(w,0,w-20,-h*.4,7,wood);
     c.save();c.translate(-5,-28);c.rotate(tower?.14:-.12);c.scale(.86,.67);slope(e,rise,tower);c.restore();
     wreck(0,2,w);return
    }
    if(!start){
     box(-w,-h,2*w,h,shop?coal:wall);
     for(let j=0;j<bays;j++)local(-w+d*(j+.5),0,1,()=>{
      if(j===(bays-1)/2&&!tower&&!shop){
       const width=d*.37*o.door/100,dh=h*.75;
       box(-width,-dh,2*width,dh,gate?coal:tint(wood,-28));
       if(!gate){
        for(let i=-3;i<=3;i++)line(width*i/4,-dh,width*i/4,0,ink,i?1:3);
        for(const k of [.2,.72])timber(-width,-dh*k,width,-dh*k,4,wood);
        if(orn&&palace)both(()=>beast(width*.48,-dh*.48,front?.61:.34))
       }
       both(()=>timber(width,-dh,width,0,5));
       timber(-width-4,-dh,width+4,-dh,6)
      }else if(!shop){
       const width=d*.33;
       box(-width-3,-h*.74,width*2+6,h*.5,wood);
       box(-width,-h*.71,width*2,h*.42,wash(-h*.71,h*.42,'#1e1524','#57403e'));
       for(let i=1;i<=o.window;i++){
        const a=-width+width*2*i/(o.window+1);
        line(a,-h*.7,a,-h*.3,'#c7925c',2.4)
       }
       if(front){
        line(-width,-h*.61,width,-h*.61,'#cc8651',2);
        line(-width,-h*.38,width,-h*.38,'#cc8651',2);
        box(-width-2,-h*.25,width*2+4,h*.17,wood);
        for(let k=0;k<3;k++)box(-width+2+k*width*.66,-h*.22,width*.52,h*.1,'#6e3021')
       }
       timber(-width-2,-h*.28,width+2,-h*.28,4);
       line(-width,-h*.49,width,-h*.49,wood,3)
      }
     });
     box(-w,-6,2*w,6,wood);
     box(-w,-h,2*w,h*.42,wash(-h,h*.42,'#190e18c9','#28151600'),null)
    }
    for(let i=0;i<=bays;i++){
     const a=-w+i*d;
     if(!start){
      box(a+2,-h+13,front?11:7,h-13,'#36151752',null);
      if(front){
       box(a-6,-h+21,12,h-22,'#481621');
       box(a-9,-10,18,6,deep)
      }
     }
     timber(a,0,a,-h+2,front?12:8);
     box(a-7,-6,14,7,'#967b68');
     if(!start&&palace&&!front)joinery(a,-h+18,.73)
    }
    timber(-w-12,-h+3,w+12,-h+3,8);
    if(start){
     timber(-e*.53,-h-rise*R,e*.53,-h-rise*R,6,bark);
     for(let i=-3;i<=3;i++)timber(i*e/3,-h,i*e*.53/3,-h-rise*R,5,bark);
     scaffold(-w,0,Math.min(126,2*w),h+12);
     return
    }
    box(-e+12,-h-5,2*e-24,9,coal);
    for(let a=-e+17;a<e-12;a+=9)box(a,-h-4,4,5,'#b07343',null);
    timber(-e+18,-h+5,e-18,-h+5,4,wood);
    if(front){
     for(let j=0;j<=bays;j++){
      const a=-w+j*d;
      joinery(a,-h+23,1);
      box(a-7,-h+22,14,5,deep);
      line(a-5,-h+24,a+5,-h+24,gold,1.6)
     }
    }
    if(front&&orn){
     for(let j=0;j<bays;j++){
      const m=-w+(j+.5)*d;
      box(m-d*.5+13,-h+8,d-26,7,deep);
      path([[m-6,-h+12],[m,-h+8],[m+6,-h+12],[m,-h+15]],gold,null)
     }
    }
    local(0,-h-6,1,()=>{
     if(broken){
      const p=e*.47,k=Math.min(rise*R*.8,broken*.0042*e);
      // 缺瓦下露出暗色望板与折断的椽木。
      path([[-e+4,-7],[-e*.54,-rise*R+4],[e*.54,-rise*R+4],[e-4,-7],[e-14,-2],[-e+14,-2]],coal,null);
      c.save();c.beginPath();c.rect(-250,-200,500,300);
      c.moveTo(p-k,9);c.lineTo(p-k*.55,-k*.65);c.lineTo(p,-k*.5);c.lineTo(p+k*.33,-k);c.lineTo(p+k,9);c.closePath();c.clip('evenodd');
      slope(e,rise,tower,front);c.restore();
      timber(p-k,5,p-k*.5,-k*.54,5,coal);timber(p,-k*.42,p+k*.5,8,6,coal);
      if(k>22)timber(p-k*.2,1,p+k*.33,-k*.7,4,bark)
     }else slope(e,rise,tower,front)
    });
    if(broken>50)wreck(w*.61,9,w*.3);
    if(fix)scaffold(w*.04,4,Math.min(104,w),h+25)
   })
  }
  function home(){
   earth(0,144,22*base);flight(0,7,24,22*base+9);
   hall(0,-22*base-6,100,79,67,3);
   if(!ash){
    for(const x of [-126,-103,-81,83,105,127])timber(x,-4,x,-35+x%5,6,bark);
    both(()=>timber(72,-19,133,-19,5,bark))
   }
   if(!start){
    for(const x of [-89,-61])local(x,-6,x===-89?.94:.69,()=>{
     path([[-11,0],[-18,-22],[-10,-35],[-11,-40],[11,-40],[10,-35],[18,-22],[11,0]],'#9d593e');
     dot(0,-40,12,coal,3);line(-15,-25,14,-25,gold,2);line(-11,-21,-9,-9,'#efa86e',3)
    });
    if(!fall&&!ash){
     path([[62,-4],[72,-35],[57,-69],[77,-62],[87,-79],[96,-63],[109,-69],[96,-37],[107,-4]],'#e0a548');
     for(let i=-2;i<=2;i++)line(84+i*5,-5,81+i*8,-61,'#8c5330',2);
     timber(69,-34,97,-34,5,'#885031')
    }
   }
  }
  function coin(x,y,s){
   local(x,y,s,()=>{
    loop(0,-28,7);
    path([[-4,-23],[4,-23],[4,-6],[10,-3],[10,6],[7,23],[-4,40],[-3,11],[-5,0]],gold);
    line(0,-17,0,24,'#80512e',2);line(4,0,4,14,paper,2)
   })
  }
  function foundry(){
   const y=-26*base;
   earth(0,179,-y);flight(23,6,35,9-y);
   hall(-47,y-5,95,108,58,3,'shop');
   local(117,y,1,()=>{
    const h=ash?22:fall?65:start?88:138;
    path([[-47,0],[-47,-h*.36],[-31,-h*.65],[-26,-h],[26,-h],[31,-h*.65],[46,-h*.36],[46,0]],wash(-h,h,'#834630','#d68750'));
    for(let j=0;j<5;j++)line(-26-j*4,-h+h*j/5,26+j*4,-h+h*j/5,'#46243299',2);
    box(-30,-h-5,60,10,'#60463d');dot(0,-h-4,28,coal,6);
    if(!ash&&!start){
     box(-23,-h*.36,46,h*.36,'#572e29');
     box(-18,-h*.34,36,h*.34,coal);
     dot(0,-h*.13,14,'#ed6024',h*.11);dot(-2,-h*.09,9,'#ffd057',h*.07);
     timber(-40,-h*.48,40,-h*.48,7,coal);
     for(const z of [-26,0,26])dot(z,-h*.48,2,gold);
     if(!fall){
      timber(-31,-h*.79,31,-h*.79,6,coal);
      timber(-31,-h*.62,-18,-h*.24,8,bark);
      timber(31,-h*.62,18,-h*.24,8,bark)
     }
    }
   });
   if(ash||start)return;
   if(!fall){
    timber(-83,y-103,-83,y-79,3);timber(-125,y-82,-40,y-82,5,bark);
    for(const x of [-110,-82,-54])coin(x,y-52,.71);
    if(orn){
     for(let j=0;j<4;j++)timber(0,y-7-j*9,37,y-7-j*9,7,bark);
     box(-20,y-97,51,13,wood);coin(6,y-58,.8)
    }
    timber(-146,y-46,-129,y-8,6);timber(-9,y-45,-19,y-6,6);
    box(-150,y-45,144,10,wood)
   }
   for(let j=0;j<3;j++)local(-104+j*33,0,1,()=>{
    box(-17,-55,31,55,'#bb7b50');box(-14,-52,25,49,'#553427');
    coin(-2,-25,.57)
   });
   for(let j=0;j<11;j++)dot(80+8*j,-6-(j%3)*8,10,j%2?coal:deep,7)
  }
  function court(){
   const ledge=-25*base,Y=ledge-96*base;
   earth(0,209,-ledge);
   earth(ledge-8,141,ledge-Y-8);
   hall(0,Y-7,113,85,64,5);
    flight(0,ledge,25,ledge-Y+3);
    both(()=>{
     box(44,ledge-54,104,48,wall);
     timber(44,ledge-10,146,ledge-10,6);
     if(!ash)local(94,ledge-58,1,()=>slope(56,18));
     local(154,0,1,()=>{
      earth(ledge,48,75*base);
      hall(0,ledge-75*base-5,34,62,45,2,'tower');
      box(-32,ledge-60*base,64,45*base,'#ab7647');
      box(-29,ledge-57*base,58,39*base,deep);
      if(orn)beast(0,ledge-34*base,.9,false)
     })
    });
    hall(0,ledge-1,53,62,34,3,'gate');
    flight(0,6,23,8-ledge)
  }
  function flame(x,y,s){
   local(x,y,s,()=>{
    const a=Math.sin(10*t+x),b=Math.cos(t*13+y);
    for(let j=0;j<3;j++)dot(4*a+j*5,-36-j*14+3*b,11+3*j,'#39313b75',15);
    for(let j=-1;j<=1;j++)local(j*15,0,j?.66:1,()=>{
     const w=(j?b:a)*9;
     c.beginPath();c.moveTo(-9,1);c.bezierCurveTo(-31,-23,w,-28,w-5,-57+7*b);
     c.bezierCurveTo(w+6,-51,20,-21,14,-7);c.quadraticCurveTo(8,6,-9,1);
     c.fillStyle=wash(-53,57,'#ffbc26','#dc3217');c.fill();
     path([[-7,0],[w/2-4,-18],[w+4,-33],[10,-8],[5,1]],'#fff195',null)
    })
   })
  }
  const lost=ash||fall,ready=!start&&!lost;
  function jar(x,y,s){
   local(x,y,s,()=>{
    path([[-14,0],[-23,-27],[-20,-39],[-10,-48],[-12,-53],[12,-53],[10,-48],[20,-39],[23,-27],[14,0]],wash(-52,54,'#cd8462','#82432f'));
    dot(0,-52,12,coal,3);line(-20,-32,20,-32,gold,3);line(-13,-24,-10,-11,paper,2)
   })
  }
  function sack(x,y,s=1){
   local(x,y,s,()=>{
    path([[-16,0],[-21,-13],[-17,-34],[-6,-42],[-11,-51],[10,-51],[6,-42],[17,-35],[21,-10],[16,0]],'#d8a65d');
    line(-9,-42,9,-42,ink,4);line(-12,-28,-14,-12,paper,3);line(5,-37,11,-31,bark,2)
   })
  }
  function rack(x,y,n,h){
   for(let j=0;j<n;j++)local(x+j*19,y,1,()=>{
    timber(0,0,0,-h,4,bark);
    path([[-6,-h],[0,-h-22],[6,-h],[0,-h+6]],'#bbc4c3');
    if(j%2===0)path([[-5,-h+5],[19,-h+7],[4,-h+14],[0,-h+20]],bronze)
   });
   for(const k of [12,h*.63])timber(x-11,y-k,x+19*n-8,y-k,5)
  }
  function camp(){
   const range=key==='rangeCamp',stable=key==='stable',y=-21*base;
   earth(0,180,-y);
   if(range){
    hall(70,y-8,66,76,44,3);
    if(ready)rack(78,-9,4,65);
    for(const x of [-128,-50,21]){
     if(ash)break;
     local(x,-5,x===-50?1:.82,()=>{
      timber(-23,0,0,fall?-21:-92);timber(23,0,0,fall?-21:-92);
      if(!start)for(let i=5;i>0;i--)dot(0,fall?-20:-78,i*7,[ink,wood,paper,wood,paper,bark][i]);
      if(ready)timber(3,-80,32,-102,3,deep)
     })
    }
   }else if(stable){
    hall(0,y-9,143,106,55,4,'shop');
    if(ready)for(const [j,x] of [-106,-35,36,107].entries())local(x,y-72,j%2?1:-1,()=>{
     path([[-24,46],[-22,-4],[-27,-32],[-13,-24],[-7,-37],[1,-21],[17,-11],[29,19],[15,29],[0,22],[8,46]],j%2?'#a85c39':'#c38b62');
     path([[-25,0],[-31,-13],[-6,-23],[14,-18],[4,-10],[-9,-8]],coal);
     dot(4,0,4,coal);dot(5,-1,1,paper);dot(18,19,9,'#e3b67d',7);dot(22,17,2,ink);
     line(-18,-10,9,18,coal,4);line(9,18,23,10,coal,4)
    });
    if(!ash)parapet(-152,y-1,304);
    box(-74,-32,148,31,bark);box(-70,-29,140,8,'#799499');
    if(ready)sack(-126,2,.83)
   }else{
    hall(-57,y-7,88,96,60,3);hall(102,y-8,43,78,43,2,'shop');
    if(ready){
     rack(65,-7,5,91);
     for(const x of [-142,-95])local(x,-2,.86,()=>{
      timber(0,0,0,-83,10);timber(-26,-57,26,-57,7);
      path([[-21,-65],[21,-65],[17,-18],[-17,-18]],deep);
      dot(0,-79,15,bark);box(-18,-81,36,6,coal);beast(0,-43,.8,false)
     })
    }
    flight(-28,6,21,12-y)
   }
  }
  function grain(){
   const y=-45*base;
   earth(0,173,14);
   for(const x of [-87,87])local(x,0,1,()=>{
    both(()=>{
     timber(48,-12,48,y,11);timber(48,-13,0,y,6);
     box(36,y+3,24,5,coal)
    });
    timber(-68,y,68,y,11);
    hall(0,y-6,59,102,64,3);
    if(ready){timber(-55,y-81,55,y-22,5);timber(55,y-81,-55,y-22,5)}
   });
   if(!start){sack(-24,-13);sack(10,-9);sack(-8,-49,.79)}
  }
  function kiln(){
   const y=-22*base;
   earth(0,185,-y);
   hall(85,y-7,63,80,46,2,'shop');
   local(-77,y,1,()=>{
    if(!lost){
     box(-17,-154,40,76,bark);box(-22,-156,50,10,'#654839')
    }
    const h=lost?38:start?76:119;
    path([[-80,0],[-73,-h*.57],[-52,-h*.9],[-23,-h],[24,-h],[56,-h*.85],[72,-h*.6],[80,0]],wash(-h,h,'#d38954','#834330'));
    for(let i=1;i<6;i++){
     const w=42+i*6;
     line(-w,-h+i*h/6,w,-h+i*h/6,'#72392c',2)
    }
    if(ready){
     dot(0,-32,29,coal);box(-29,-33,58,33,coal,null);
     dot(0,-15,23,'#f38536',12);dot(0,-12,14,paper,7);
     for(let i=-2;i<=2;i++)dot(i*18,-86,5,coal,8)
    }else if(lost)wreck(0,5,66)
   });
   if(!start){
    if(!lost){
     timber(22,y-28,147,y-28,6);timber(49,y-27,49,y-4,5);timber(127,y-27,127,y-4,5);
     for(let j=0;j<4;j++)jar(41+j*30,y-30,.55)
    }
    jar(50,2,1.12);jar(102,-3,.86);jar(140,2,.74)
   }
  }
  function quay(){
   earth(-24,164,40*base);
   hall(-55,-30-40*base,79,71,47,3);
   dot(0,-8,192,'#558384',19);
   for(const x of [-140,-40,54,113])line(x,-4,x+30,-4,'#b2cccc',3);
   if(!ash){
    timber(81,-21,81,fall?-57:-164,10);
    if(!fall){
     timber(37,-143,150,-172,8);timber(81,-94,135,-168,6);
     line(142,-170,142,-88,coal,3);loop(142,-87,6);
     if(ready)sack(142,-40,.9)
    }
    timber(-160,-34,150,-34,10)
   }
   if(!start){
    for(const x of [-85,-44,-5,37])sack(x,-17,.82);
    path([[-161,-48],[-112,-29],[85,-28],[119,-51],[110,-16],[82,1],[-110,1],[-145,-17]],bark);
    timber(-134,-18,101,-18,4,'#de9d57');
    timber(-49,-44,-106,6,6)
   }
  }
  function smith(){
   const y=-24*base;
   earth(0,188,-y);hall(45,y-8,107,113,65,3,'shop');
   local(-117,y,1,()=>{
    const h=ash?23:fall?55:start?86:156;
    path([[-46,0],[-52,-h*.45],[-28,-h],[28,-h],[52,-h*.45],[46,0]],wash(-h,h,'#ad5a3b','#6b3f34'));
    box(-34,-h-4,68,8,coal);
    for(const j of [.32,.6])timber(-47,-h*j,47,-h*j,7,coal);
    if(ready){
     box(-25,-51,50,51,coal);dot(0,-19,19,'#e15920');dot(0,-14,13,paper,10);
     timber(40,-36,81,-64,9)
    }
   });
   if(ready){
    rack(78,-12,5,101);
    for(const i of [-1,1])timber(-7,-22,i*35-7,-106,6);
    path([[-60,-51],[43,-51],[26,-29],[5,-25],[12,-4],[-41,-4],[-33,-27]],'#5a6263');
    box(-49,-111,53,20,'#858d8f');
    timber(-25,-103,22,-55,6);
    timber(-55,-48,34,-48,4,'#879996');
    for(const x of [64,119])timber(x,-40,x,-6,6)
   }
  }
  function guild(){
   const y=-115*base;
   earth(0,170,33*base);earth(-33*base-5,137,77*base);
   flight(0,5,24,6-y);
   hall(0,y,87,82,55,3,'shop');
   if(ready){
    both(()=>parapet(49,y,64));
    box(-50,y-38,100,38,wood);
    for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
     const x=-36+i*12+j*24,b=y-39-i*13;
     path([[x-11,b],[x-9,b-12],[x+9,b-12],[x+11,b]],gold);
     line(x-8,b-9,x+7,b-9,paper,3)
    }
    both(()=>{box(57,y+15,48,51,deep);beast(81,y+41,1.1,false)})
   }
  }
  function school(){
   const y=-39*base;
   earth(0,169,-y);hall(0,y-6,123,101,55,5);
   if(!start)both(()=>parapet(90,y,58));
   flight(0,4,23,9-y);
   if(ready)both(()=>{
    box(42,-53,92,44,'#965336');
    for(let j=0;j<8;j++){
     const x=48+j*11;
     box(x,-85+j%2*4,10,43,'#d8b577');
     for(let i=0;i<4;i++)line(x+3,-74+i*7,x+7,-76+i*7,coal,1.8)
    }
    timber(39,-42,138,-42,5)
   })
  }
  // 横向裁边只用整像素色块。首尾留出同高、同色的搭接段。
  function rampart(){
   const h=Math.round((ash?30:fall?62:start?83:142)*H);
   box(-106,-h,212,h,wash(-h,h,tint(wall,-106),tint(wall,-52)),null);
   for(let j=0;j<h-4;j+=10){
    box(-106,-h+j,212,1,'#50372b77',null);
    for(let x=-94+j%21;x<90;x+=24)line(x,-h+j+3,x+7,-h+j+3,'#e3c49999')
   }
   for(const j of [-h,-h+22,-9])box(-106,j,212,7,wood,null);
   if(!lost&&!start){
    for(let x=-84;x<=84;x+=42){
     timber(x,-h+5,x,-h+33,6);box(x-12,-h+2,24,18,tint(wall,-42));
     if(orn)box(x-4,-h+5,8,11,deep)
    }
    both(()=>timber(73,-h+37,73,-12,10))
   }
   if(broken||lost){
    if(!lost)path([[-29,-h],[-7,-h+24],[-14,-h+43],[16,-h+broken],[7,-h+36],[36,-h]],coal);
    wreck(0,0,68)
   }
   if(start||fix)scaffold(-55,0,110,h+5)
  }
  function gate(){
   const h=106*base;
   both(()=>{
    path([[43,0],[48,-h],[151,-h],[173,0]],wash(-h,h,'#856248','#be925e'));
    for(let i=1;i<9;i++)line(50,-h*i/9,170-i*2,-h*i/9,'#7f533e',2);
    if(orn)beast(102,-h*.5,1,false)
   });
   box(-50,-h,100,h,coal);
   if(!ash){
    box(-48,-h,96,h,coal);
    for(let j=0;j<10;j++)box(-47+j*9.4,-h,9,h,wood);
    for(const j of [.2,.69])timber(-49,-h*j,49,-h*j,7,bark);
    both(()=>{timber(49,-h,49,0,11);if(orn)beast(19,-h*.49,.72)})
   }
   timber(-150,-h,150,-h,10);
   hall(0,-h-9,97,73,53,3,'tower');
   if(ready)both(()=>parapet(97,-h-6,45))
  }
  function outpost(){
   const signal=key==='beacon',bolt=key==='ballista',y=-(bolt?95:signal?128:140)*base;
   if(signal){
    earth(0,165,51);hall(-81,-55,54,65,43,3);
    flight(-81,4,17,63)
   }
   local(signal?66:0,0,1,()=>{
    const w=bolt?118:signal?78:70;
    earth(0,w,-y);
    for(let i=0;i<3;i++)box(-w+13,y+16+i*22,2*w-26,5,wood);
    for(let j=-1;j<2;j++)box(j*28-5,y+24,10,13,coal);
    if(orn)beast(0,-26,.83,false);
    if(signal||bolt){
     if(ash){wreck(0,y,w-12);return}
     if(start||fix)scaffold(-w+8,y,w+29,65);
     if(start)return;
     if(fall){wreck(0,y,w-10);timber(-62,y-51,54,y-3,12);return}
     parapet(-w+12,y-6,2*w-24);
     if(signal){
      for(let j=-3;j<=3;j++)timber(j*9,y-23,j*14,y-73+(j%2)*9,9,bark);
      timber(-48,y-37,48,y-37,8,coal);
      if(!broken)for(let j=0;j<5;j++)dot(4*j+Math.sin(j*2)*11,y-86-j*20,18+3*j,'#515358ac',22);
     }else{
      timber(0,y-19,0,y-80,20);
      both(()=>timber(48,y-10,0,y-74,9));
      local(0,y-80,1,()=>{
       c.rotate(-.32);
       timber(-101,0,98,0,15);
       both(()=>{
        const end=broken?17:27;
        timber(64,0,61,39,10);
        timber(61,39,end,72,9);
        line(end,72,-76,-6,coal,3)
       });
       timber(-91,-10,112,-10,5,'#dbc085');
       path([[106,-21],[141,-10],[106,1]],'#a3b9bc')
      })
     }
     if(broken)wreck(0,1,68)
    }else{
     timber(-87,y-5,87,y-5,10);
     hall(0,y-8,62,79,54,3,'shop');
     if(ready){parapet(-83,y-6,166);rack(-34,y-11,4,51)}
    }
   })
  }
  function obstacle(){
   const trap=key==='trap';
   if(trap){
    path([[-150,-49],[-93,-103],[106,-98],[151,-43],[93,0],[-106,0]],tint(wall,-82));
    dot(0,-47,123,coal,41)
   }
   if(!ash&&!start)for(let j=-2;j<=2;j++){
    if(broken&&j===1)continue;
    local(j*52,trap?-25:0,1,()=>{
     const h=fall?30:trap?61:106;
     for(const s of [-1,1]){
      timber(-s*21,0,19*s,-h+12,11);
      path([[s*12,-h+16],[s*22,-h-13],[s*25,-h+14]],paper)
     }
     if(orn)timber(-9,-h/2,10,-h/2+10,4,gold)
    })
   }
   if(trap){
    path([[-133,-33],[-82,-38],[-56,-17],[27,-30],[61,-15],[125,-35],[95,0],[-101,0]],'#8e874b');
    for(let j=-4;j<=4;j++)line(24*j,-18,24*j-11,-31,'#d8bf73',4)
   }else{
    for(const y of [-33,-51]){
     box(-146,y,292,11,coal,null);box(-146,y+2,292,6,wood,null)
    }
   }
   if(lost||broken)wreck(0,0,90);
   if(start||fix)scaffold(-108,0,180,57)
  }
  const drawings={hq:court,house:home,barracks:camp,stable:camp,rangeCamp:camp,grainvault:grain,goldvault:foundry,
   vault:kiln,logistics:quay,workshop:smith,guild,academy:school,wall:rampart,gate,tower:outpost,ballista:outpost,
   beacon:outpost,barricade:obstacle,trap:obstacle};
  drawings[key]();
  if(burn){
   const points={hq:[[69,-201,1],[-148,-146,.95],[21,-65,.92]],goldvault:[[-89,-102,1],[115,-159,.84],[0,-55,.9]],
    house:[[-73,-88,.84],[66,-99,.93],[17,-53,.86]],guild:[[63,-168,.98],[-37,-130,.92]],tower:[[28,-190,1],[-35,-143,.85]],
    beacon:[[66,-174,1],[-92,-93,.82]],ballista:[[35,-141,1],[-54,-102,.87]],wall:[[-56,-112,.9],[30,-100,.9]],
    gate:[[59,-156,.9],[-9,-83,1]],rangeCamp:[[-80,-48,.85],[89,-95,.95]],vault:[[-85,-91,.9],[89,-82,.8]],
    trap:[[-60,-54,.8],[41,-25,.8]],barricade:[[-41,-64,1],[79,-36,.84]]};
   for(const a of points[key]||[[-68,-89,.9],[49,-104,1],[16,-39,.76]])flame(...a)
  }
 }
 function siege(){
  c.scale(-1,1); // 朝右发射：皮兜在左后，拽索在右前
  const oak='#aa6036',iron='#34313a',rope='#e1ae66';
  function beam(x,y,X,Y,w=12,color=oak){
   line(x,y,X,Y,ink,w+4);line(x,y,X,Y,color,w);line(x,y-3,X,Y-3,tint(color,50),2)
  }
  function pin(x,y){
   dot(x,y,9,iron);dot(x,y,5,gold);dot(x-1,y-1,2,'#fff1cc')
  }
  // 侧视木座，双叉支架夹横轴，短端系牵索，长臂接装石皮兜。
  function trestle(x,y,far){
   local(x,y,1,()=>{
    const color=far?'#71432e':oak;
    beam(-121,-9,119,-9,14,color);
    both(()=>{
     beam(88,-11,0,-126,14,color);beam(45,-11,11,-73,8,color);
     beam(104,-25,104,-1,9,iron);pin(88,-11)
    });
    beam(-53,-55,53,-55,8,color)
   })
  }
  trestle(14,-15,true);
  for(const x of [-108,-53,60,112])beam(x-15,-7,x+16,-23,12);
  beam(-87,-71,124,-193,13);
  for(let i=0;i<4;i++)line(-84,-76,-130+i*13,-12,rope,4);
  beam(120,-195,129,-181,7,iron);
  line(124,-190,92,-157,ink,4);line(127,-189,145,-161,ink,4);
  dot(117,-152,19,iron);dot(116,-155,15,'#827f78');dot(110,-161,6,'#bfb9a5',4);
  path([[90,-158],[111,-144],[145,-161],[139,-137],[115,-128],[96,-138]],'#864531');
  line(97,-151,116,-137,gold,3);line(116,-137,139,-149,gold,3);
  trestle(-14,1,false);beam(-15,-124,15,-142,12,iron);
  dot(-15,-125,18,ink);dot(-15,-125,15,'#576366');pin(-15,-125);
  for(const x of [-48,-42,61,67,73])line(x-4,-127-x*.58,x+4,-115-x*.58,rope,3);
  for(const x of [70,92,114]){dot(x,-18,12,iron);dot(x,-21,9,'#868987')}
 }
 const hallFields='roof wood wall material rise body door window base',shed='roof wood material rise body base orn';
 registerRealm('yan',{name:'燕',colors:['#555f60','#e5e1d5','#96442e'],draw:yanBuilding,ownStages:true,
  labels:{hq:'武阳王宫',house:'易水田舍',barracks:'蓟城步营',rangeCamp:'易水射圃',stable:'渔阳马厩',
   grainvault:'易水粟仓',goldvault:'高陌铸钱坊',vault:'郎井陶窑',logistics:'武阳河埠',workshop:'武阳兵坊',
   guild:'黄金台',academy:'邹衍讲堂',wall:'北塞夯垣',gate:'蓟门',tower:'候楼',ballista:'木弩台',
   beacon:'辽东障塞',barricade:'联木拒马',trap:'覆草陷坑'},
  straw:['grainvault','stable'],siege,siegeName:'木架抛石机',
  options:{hq:hallFields+' orn',house:hallFields,barracks:hallFields+' orn',rangeCamp:hallFields+' orn',stable:shed,
   grainvault:hallFields,goldvault:shed,vault:shed,logistics:hallFields+' orn',workshop:shed,guild:shed,
   academy:hallFields+' orn',wall:'wood wall body orn',gate:'roof wood wall material rise body window base orn',
   tower:shed,ballista:'wood base orn',beacon:hallFields+' orn',barricade:'wood orn',trap:'wood wall orn'}})
})();
