'use strict';
// 同一套地形用于房间预览、实战、服务器寻路。坐标单位为世界像素。
function tigerPass(){
 const woods=[],ridges=[],roads=[],fields=[],sites=[{x:3200,y:2400,kind:'watch',name:'虎牢关',duration:8}],starts=[];
 const stream=y=>3200+Math.sin((y-3960)/202)*95;
 for(let d of [-1,1]){
  let X=x=>3200+x*d;
  for(let y of [600,1800,3000,4200]){
   starts.push([X(2624),y]);
   let lane=y<1200?760:y>3600?3960:2400;
   roads.push([[X(2670),y],[X(2080),y],[X(1510),y+(lane-y)*.62],[X(850),lane],[3200,lane]]);
   woods.push([X(1860),y-269,207,117],[X(2220),y+293,175,100],[X(420),y+318,184,97]);
   fields.push([X(1430),y+165]);
  }
  roads.push([[X(2140),300],[X(2040),1600],[X(2150),2840],[X(2080),4500]],[[X(1020),690],[X(1320),1660],[X(940),2400],[X(1200),3300],[X(870),4050]]);
  for(let y of [1340,3420]){
   sites.push({x:X(1560),y,kind:'food',name:y<2000?'槐里村':'芦溪村',duration:6});
   ridges.push([X(630),y,310,158],[X(2490),y-110,235,95]);
   woods.push([X(970),y+40,182,122],[X(1580),y-218,195,106]);
  }
  sites.push({x:X(690),y:480,kind:'relic',name:'旧粮仓',duration:5});
  woods.push([X(650),875,236,104],[X(460),1910,181,102],[X(690),2820,200,145],[X(900),4430,240,138]);
 }
 for(let [lo,hi] of [[-90,683],[837,2210],[2590,3420]]){
  for(let y=lo+100;y<hi;y+=194)ridges.push([3200+61*Math.sin(y/173),y,335+68*Math.sin(y/127),Math.min(159,hi-y+12,y-lo+8)]);
 }
 function type(x,y){
  const a=Math.abs(x-3200);
  if(a<152&&(y<682||y>838&&y<2208||y>2592&&y<3440))return 'rock';
  if(y>=3350&&Math.abs(x-stream(y))<135+24*Math.sin(y/129))return Math.abs(y-3960)<180?'ford':'water';
  if(a<2970){
   for(const [cx,cy,w,h] of ridges)if(((x-cx)/w)**2+((y-cy)/h)**2<1)return 'rock';
   for(const [cx,cy,w,h] of woods)if(((x-cx)/w)**2+((y-cy)/h)**2<1)return 'forest';
  }
  return 'grass'
 }
 return {tiger:true,starts,woods,ridges,roads,fields,sites,stream,river:()=>-10000,bridges:[],type,
 buildable(x,y){return !(Math.abs(x-3200)<235&&Math.abs(y-2400)<240)&&[-64,0,64].every(a=>[-80,0,40].every(b=>type(x+a,y+b)==='grass'))}}
}
if(typeof module!=='undefined')module.exports=tigerPass;
