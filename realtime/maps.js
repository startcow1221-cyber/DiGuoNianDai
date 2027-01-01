'use strict';
const WarMaps=(()=>{
 const node=typeof module==='object'&&module.exports;
 const sizes={'洛邑示例':[2400,1500,'plain'],'空白草原':[3328,1536,'plain'],'双桥河谷':[3328,1536,'valley'],'虎牢关':[6400,4800,'tiger'],'七雄争霸':[5400,5400,'seven'],'九州逐鹿':[5400,5400,'realm']};
 const ores={金矿:'gold',银矿:'silver',铜矿:'copper',麦田:'grain',丰田:'harvest'};
 const allowed='林地 山丘 河流 道路 石桥 山岩 湖泊 松树 阔叶 红枫 花丛 野草 芦苇 鸟群 鹿 野兔 鱼群 渔船 金矿 银矿 铜矿 麦田 丰田 洛邑 虎牢关 村落 烽台 出生点'.split(' ');
 const starts=d=>d.items.filter(o=>o.k==='出生点');
 const check=(ok,msg='地图内容无效')=>{if(!ok)throw Error(msg)};
 function read(d){
  check(d?.version===1&&typeof d.base==='string'&&Object.hasOwn(sizes,d.base)&&Array.isArray(d.items)&&d.items.length<=3000);
  const [w,h,field]=sizes[d.base];
  check(d.season===undefined||['原景','春景','夏景','秋景','冬景'].includes(d.season),'林相无效');
  check(typeof d.name==='string'&&d.name.length<=30&&['晴朗','阵雨','小雨','雷雨','飘雪','薄雾'].includes(d.weather)&&Number.isFinite(d.power)&&d.power>=0&&d.power<=100);
  let count=0,length=0,area=0;
  const items=d.items.map(o=>{
   const {k,x,y,s,r,amount,points}=o;
   check(allowed.includes(k)&&[x,y,s,r].every(Number.isFinite)&&x>=0&&x<=w&&y>=0&&y<=h&&s>=.25&&s<=3&&Math.abs(r)<=360);
   const out={k,x,y,s,r};
   if(k==='林地'||k==='山丘'){
    check(d.relief===true&&[o.w,o.h].every(n=>Number.isFinite(n)&&n>0&&n<=600)&&s*o.w<=720&&s*o.h<=720);
    area+=s*s*o.w*o.h;check(area<=3500000,'林地和山丘面积过大');
    out.w=o.w;out.h=o.h
   }
   if(ores[k]){check(Number.isInteger(amount)&&amount>=1&&amount<=999999);out.amount=amount}
   if(k==='道路'||k==='河流'){
    check(!r&&Array.isArray(points)&&points.length>=2&&points.length<=2000&&(count+=points.length)<=6000);
    for(let i=0;i<points.length;i++){
     const p=points[i];check(Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=30000));
     if(i)length+=s*Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]);
    }
    check(length<100000);out.points=points
   }
   return out
  });
  const sp=starts(d);
  check(sp.length>=2&&sp.length<=(field==='valley'?2:field==='seven'?7:8),'请设置 2 至地图人数上限个出生点');
  check(sp.every((p,i)=>p.x>=150&&p.y>=150&&p.x<=w-150&&p.y<=h-150&&sp.slice(0,i).every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=400)),'出生点离边界至少150，彼此至少400');
  if(field==='tiger')check(items.filter(o=>o.k==='虎牢关').length===1&&items.some(o=>o.k==='虎牢关'&&o.x===3200&&o.y===2400&&o.r===0&&o.s===1),'虎牢关攻城规则需要关楼位于原位');
  check(items.filter(o=>ores[o.k]).length<=160&&items.filter(o=>['洛邑','虎牢关','村落','湖泊'].includes(o.k)).length<=48,'地图大地标或资源过多');
  const result={version:1,...(d.season&&d.season!=='原景'?{season:d.season}:{}),...(d.relief===true?{relief:true}:{}),base:d.base,name:d.name,weather:d.weather,power:d.power,items};
  check(new TextEncoder().encode(JSON.stringify(result)).length<=220000,'地图过大，请减少对象');
  return result
 }
 function land(d){
  const [w,h,f]=sizes[d.base],opts={size:w,tiles:Array(25).fill(0)};
  let t=f==='valley'?(node?require('./valley.cjs').riverValley():riverValley()):f==='tiger'?(node?require('./pass.js'):tigerPass)():f==='seven'?(node?require('./seven.js'):sevenLand)(opts):f==='realm'&&!node?realmLandscape(opts):{empty:true,woods:[],ridges:[],fields:[],roads:[],type:()=>'grass'};
  t.river??=()=>-10000;t.bridges??=[];
  if(d.relief){
   for(const [name,k] of [['woods','林地'],['ridges','山丘']]){
    const regions=d.items.filter(o=>o.k===k).map(o=>[o.x,o.y,o.w*o.s,o.h*o.s]);
    t[name].splice(0,t[name].length,...regions)
   }
  }
  const original=t.type,build=t.buildable,cols=Math.ceil(w/16),grid=new Uint8Array(cols*Math.ceil(h/16));
  function stamp(x,y,a,b,angle,index,shape=false){
   const cos=Math.cos(angle),sin=Math.sin(angle),rad=a+b;
   for(let j=Math.max(0,Math.floor((y-rad)/16));j<=Math.min(Math.ceil(h/16)-1,(y+rad)/16);j++)
   for(let i=Math.max(0,Math.floor((x-rad)/16));i<=Math.min(cols-1,(x+rad)/16);i++){
    const dx=i*16+8-x,dy=j*16+8-y,u=cos*dx+sin*dy,v=cos*dy-sin*dx;
    if(shape==='wall'?Math.max(Math.abs(u),Math.abs(v))<a&&Math.max(Math.abs(u),Math.abs(v))>a*.85&&Math.min(Math.abs(u),Math.abs(v))>a*.22:shape?Math.abs(u)<=a&&Math.abs(v)<=b:(u/a)**2+(v/b)**2<=1)grid[j*cols+i]=Math.max(index,grid[j*cols+i])
   }
  }
  for(let o of d.items){
   const {k,x,y,s,points:p}=o,r=o.r*Math.PI/180;
   if(k==='林地')stamp(x,y,o.w*s,o.h*s,0,1);
   if(k==='山丘')stamp(x,y,o.w*s,o.h*s,0,4);
   if(k==='河流'){
    let [a,b]=p[0];
    for(let i=1;i<p.length;i++){
     const [u,v]=p[i],[m,n]=p[i+1]||p[i],endX=(m+u)/2,endY=(n+v)/2;
     const steps=Math.max(1,Math.ceil((Math.hypot(u-a,v-b)+Math.hypot(endX-u,endY-v))/12));
     for(let l=0;l<=steps;l++){let z=l/steps,q=1-z;stamp(x+s*(q*q*a+2*q*z*u+z*z*endX),y+s*(q*q*b+2*q*z*v+z*z*endY),45*s,45*s,0,2)}
     a=endX;b=endY
    }
   }
   if(k==='湖泊')stamp(x,y,118*s,73*s,r,2);
   if(k==='石桥')stamp(x,y,40*s,82*s,r,3,true);
   if(k==='山岩')stamp(x,y-28*s,85*s,48*s,r,4);
   if(k==='洛邑')stamp(x,y,254*s,254*s,r,4,'wall');
   if(['松树','阔叶','红枫'].includes(k))stamp(x,y,22*s,20*s,0,1)
  }
  t.custom=d;t.separateCapital=true;
  t.type=(x,y)=>{
   const z=grid[Math.floor(y/16)*cols+Math.floor(x/16)];
   let base=original(x,y);
   if(t.seven&&Math.max(Math.abs(x-t.C),Math.abs(y-t.C))<285*t.court)base='grass';
   return z===4||base==='rock'?'rock':z===3?'bridge':z===2?'water':z===1&&base==='grass'?'forest':base
  };
  t.buildable=(x,y)=>(!build||build(x,y))&&[-48,0,48].every(i=>[-46,0,46].every(j=>t.type(x+i,y+j)==='grass'));
  return t
 }
 function prepare(raw){
  const d=read(raw),t=land(d),sp=starts(d);
  check(d.items.some(o=>['grain','harvest'].includes(ores[o.k]))&&d.items.some(o=>['gold','silver','copper'].includes(ores[o.k])),'请至少放置一处矿藏和一块农田');
  for(let o of d.items)if(ores[o.k]||o.k==='出生点'){
   check(!['rock','water','bridge'].includes(t.type(o.x,o.y)),o.k+' 位于水面、山岩或桥上');
   if(o.k==='出生点')check([-54,0,54].every(dx=>[-40,0,40].every(dy=>!['water','rock','bridge'].includes(t.type(o.x+dx,o.y+dy)))),'主城范围有障碍');
   if(ores[o.k])check(sp.every(p=>Math.hypot(p.x-o.x,p.y-o.y)>110),'资源点过于靠近主城')
  }
  return t
 }
 return {read,land,prepare,sizes,starts,ores}
})();
if(typeof module==='object')module.exports=WarMaps;
