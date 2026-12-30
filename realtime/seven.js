'use strict';
// 地理方位取意，半径与道路按竞技地图均衡化，不作史实复原。
const kingdoms=['秦','赵','燕','齐','魏','楚','韩'];
const capitals=['关中黄土','代北草原','燕山松雪','齐东盐海','大梁沃野','荆楚泽国','韩地丘陵'];
const radial=(i,r)=>[.5+r*Math.cos(Math.PI+i*2*Math.PI/7),.5+r*Math.sin(Math.PI+i*2*Math.PI/7)];
function sevenLand(opts){
 const L=opts.size,C=L/2,court=Math.min(1.45,L/3600),pt=(i,r)=>radial(i,r).map(n=>Math.round(n*L));
 const starts=[],roads=[],ring=[],woods=[],ridges=[],fields=[],water=[],posts=[],zones=[];
 for(let i=0;i<7;i++){
  const P=(a,r)=>pt(i+a,r),base=P(0,.398);
  starts.push(base);ring.push(base,P(.26,.35+.026*Math.sin(i*4)),i===0?P(.55,.369):P(.57,.39+.038*Math.cos(i*2)),i===0?P(.79,.412):P(.78,.36));
  const [x,y]=P(0,.151);
  posts.push({kind:'watch',x,y,name:kingdoms[i]+'境烽台',duration:6});
  const [dx,dy]=P(0,.11),east=Math.abs(dx-C)>Math.abs(dy-C);
  const gx=east?Math.sign(dx-C):0,gy=east?0:Math.sign(dy-C);
  roads.push([base,P(.067*Math.cos(i*3),.345),P(-.09*Math.sin(i+1),.289),P(0,.235),P(.069*Math.cos(i),.19),[x,y],[C+gx*310*court,C+gy*310*court],[C+gx*211*court,C+gy*211*court],[C,C]]);
  const R=(a,r,w,h)=>ridges.push([...P(a,r),w,h]),F=(a,r,w,h)=>woods.push([...P(a,r),w,h]);
  const k=L/5400;
  zones.push({base,i,center:P(0,.36),outer:P(0,.455)});
  F(-.25,.355,151*k,102*k);F(.21,.253,128*k,87*k);
  for(let j=-2;j<=2;j++){
   const v=.215+.027*Math.sin(i*1.75)+j*.026;
   R(-.44+.08*Math.sin(i+j),v,(146-30*Math.abs(j))*k,(95-19*Math.abs(j))*k)
  }
  if(i===0||i===6){R(.29,.42,225*k,113*k);R(-.22,.46,167*k,102*k)}
  if(i===2){R(-.11,.465,273*k,98*k);F(.24,.418,206*k,138*k)}
  if(i===5||i===3){
   water.push([...P(.23,.459),205*k,126*k,i],[...P(.31,.429),123*k,80*k,i]);
   if(i===5){F(-.17,.445,173*k,126*k);water.push([...P(-.31,.295),126*k,76*k,i])}
  }
  for(let j=0;j<(i===4?5:1);j++)fields.push(P(.135+j*.055,.315+(j%2)*.03));
 }
 roads.push([...ring,ring[0]]);
 // 陆地边缘的海岸与河湾由同一条曲线决定绘制和通行。
 const coast=y=>L*(.989-.047*Math.exp(-(((y/L-.379)/.142)**2))+.007*Math.sin(y/L*71)+.003*Math.sin(y/39));
 const marsh=x=>L*(1.029-.097*Math.exp(-(((x/L-.51)/.134)**2))+.012*Math.sin(x/L*74)+.004*Math.cos(x/44));
 for(let j=0;j<7;j++){
  const k=L/5400;
  for(let a=0;a<3;a++){
   const [x,y]=pt(j+.3+a*.053,.47+.024*Math.sin(j*3+a*2));
   if(x>120&&y>110&&x<coast(y)-180&&y<marsh(x)-120)woods.push([x,y,(100+43*a)*k,(79+8*a)*k])
  }
  const [x,y]=pt(j+.37,.147);
  if(Math.min(Math.abs(x-C),Math.abs(y-C))>120)woods.push([x,y,90*k,72*k])
 }
 // 北河沿东西向入海。桥面按实际道路交点生成。
 const channel=x=>L*(.273-.035*Math.exp(-(((x/L-.68)/.063)**2))+.029*Math.sin(x/L*13+.6)+.011*Math.sin(x/L*32)+.005*Math.sin(x/L*66));
 const width=x=>49+9*Math.cos(x/L*31)+4*Math.sin(x/65);
 const spans=[];
 for(const path of roads){
  let last=null;
  for(const [x,y] of roadSamples(path)){
   const delta=y-channel(x);
   if(last!==null&&last*delta<=0&&!spans.some(t=>Math.abs(t-x)<145))spans.push(x);
   last=delta
  }
 }
 const wet=(x,y)=>Math.abs(y-channel(x))<width(x);
 for(const group of [woods,ridges,fields])for(let j=group.length-1;j>=0;j--){
  const [x,y,w=95,h=74]=group[j];
  if([-w,0,w].some(dx=>Math.abs(y-channel(x+dx))<h+76))group.splice(j,1)
 }
 for(let j=ridges.length-1;j>=0;j--){
  const [x,y,w,h]=ridges[j];
  if(zones.some(z=>{const [a,b]=pt(z.i+.5,.29);return Math.hypot((x-a)/(w+64),(y-b)/(h+64))<1}))ridges.splice(j,1)
 }
 const within=(a,x,y)=>a.some(([u,v,w,h])=>((x-u)/w)**2+((y-v)/h)**2<1);
 function type(x,y){
  const a=Math.abs(x-C)/court,b=Math.abs(y-C)/court,l=Math.max(a,b);
  if(l<285){
   if(l>216&&l<254&&Math.min(a,b)>57||a<85&&y<C-48*court&&y>C-123*court)return 'rock';
   return 'grass'
  }
  if(wet(x,y))return spans.some(t=>Math.abs(t-x)<61)?"grass":"water";
  if(x>=coast(y)||y>=marsh(x)||within(water,x,y))return 'water';
  if(within(ridges,x,y))return 'rock';
  if(within(woods,x,y))return 'forest';
  return 'grass'
 }
 function buildable(x,y){
  return Math.abs(y-channel(x))>155&&Math.max(Math.abs(x-C),Math.abs(y-C))>322*court&&[-64,0,64].every(a=>[-80,0,40].every(b=>type(x+a,y+b)==='grass'))
 }
 return {seven:true,court,channel,width,spans,coast,marsh,L,C,starts,roads,woods,ridges,fields,water,zones,posts,river:()=>-10000,bridges:[],type,buildable}
}
if(typeof module!=='undefined')module.exports=sevenLand;

function roadSamples(points){
  const p=[];let length=0;
  for(let i=0;i<points.length-1;i++){
   const a=points[i-1]||points[i],b=points[i],d=points[i+1],e=points[i+2]||d;
   const steps=Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1])/6);
   for(let j=0;j<steps;j++){
    const t=j/steps,q=[0,1].map(k=>b[k]+.5*t*(d[k]-a[k]+t*(2*a[k]-5*b[k]+4*d[k]-e[k]+t*(3*(b[k]-d[k])+e[k]-a[k]))));
    if(p.length)length+=Math.hypot(q[0]-p.at(-1)[0],q[1]-p.at(-1)[1]);
    p.push([...q,length])
   }
  }
 return p
}
