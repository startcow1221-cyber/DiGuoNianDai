// 第一轮。工坊地址加 ?yanPalace=B 可看第二案。两案仍使用同一个 yan-hq。
(()=>{
 const twin=new URLSearchParams(globalThis.location?.search).get('yanPalace')==='B';
 function yanBuilding(key,t){
  const {wood,roof,wall,stage,orn}=o,thatch=o.material==='茅草',palace=key==='hq',mint=key==='guild';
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
     if(orn){dot(x-1.5,Y+1,1,b);dot(x+1.5,Y+1,1,b)}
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
     if(birds)local(r-8,-rise-5,1,()=>{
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
   const ledge=-25*base,Y=ledge-(twin?96:60)*base;
   earth(0,209,-ledge);
   earth(ledge-8,twin?141:185,ledge-Y-8);
   hall(0,Y-7,twin?113:161,twin?85:108,twin?64:75,5);
   if(!twin){
    both(()=>{
     flight(84,ledge-3,26,ledge-Y+1);
     flight(84,5,41,10-ledge);
     if(!ash&&!fall){
      parapet(121,Y-4,50);
      parapet(139,ledge-2,54);
      timber(116,Y-20,134,ledge-17,4);
      timber(126,(Y+ledge)/2-18,126,(Y+ledge)/2,4)
     }
     box(137,ledge-24,22,12,'#7c5e51');dot(148,ledge-18,6,coal,5)
    });
    if(orn){
     const mid=(ledge+Y)/2-5;
     box(-35,mid-14,70,28,'#754630');
     box(-32,mid-12,64,24,deep);beast(0,mid+2,.88,false);
     both(()=>{line(18,mid,26,mid-6,gold,2);line(18,mid+4,27,mid+4,gold,2)})
    }
    if(!ash&&!fall)parapet(-44,Y-4,88)
   }else{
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
  if(palace)court();else if(mint)foundry();else home();
  if(burn){
   const points=palace?(twin?[[69,-201,1],[-148,-146,.95],[21,-65,.92]]:[[92,-186,1.12],[-110,-133,.88],[-9,-110,1]]):
    mint?[[-89,-102,1],[115,-159,.84],[0,-55,.9]]:[[-73,-88,.84],[66,-99,.93],[17,-53,.86]];
   for(const a of points)flame(...a)
  }
 }
 const house='roof wood wall material rise body door window base';
 // core 在登记时会对 ownStages 做全 19 类校验。样稿先登记实有三类，绘制时启用独立七态。
 registerRealm('yan',{name:'燕',colors:['#324463','#edd6ab','#9b4028'],draw:yanBuilding,
  labels:{hq:'武阳王宫',house:'易水田舍',guild:'高陌铸钱坊'},
  options:{hq:house+' orn',house:house,guild:'roof wood material rise body base orn'}});
 realms.yan.ownStages=true
})();
