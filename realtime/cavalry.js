// 共用骑兵冲击判定。助跑和受击按战场时间推进，画面刷新率不影响结果。
(function(root){
 'use strict';
 function run(u,dx,dy,now,slowed){
  const len=Math.hypot(dx,dy);
  if(!len)return;
  const forward=u.lastRun>now-.35&&dx*u.runX+dy*u.runY>=len*.68;
  if(!forward){u.run=0;u.runX=dx/len;u.runY=dy/len}
  u.run=slowed?0:Math.min(240,(u.run||0)+len);
  u.lastRun=now;
 }
 function sprint(u,t){
  return u.run>=48&&u.lastRun>t-.35&&!(u.chargeAt>t)?1.19:1;
 }
 // 只影响冲击方向上的敌人，正面的拒骑兵能庇护紧邻的同伴。
 function strike(u,t,UT,now,near,braced){
  const d=UT[u.k];
  if(!d?.charge||!UT[t.k]||!(u.run>=88&&u.lastRun>now-.35)||u.chargeAt>now)return;
  const len=Math.hypot(t.x-u.x,t.y-u.y);
  if(len<1)return;
  const dx=(t.x-u.x)/len,dy=(t.y-u.y)/len;
  if(Number.isFinite(u.runX)&&dx*u.runX+dy*u.runY<.5)return;
  u.chargeAt=now+5;u.run=0;
  const limit=d.breakthrough||(!d.heavy?(d.charge>=2?2:1):d.charge>=2?4:3);
  const victims=[],radius=limit===1?34:limit>=5?78:61;
  let shield=UT[t.k].stopsCharge?t:null;
  near(radius,v=>{
   if(v===t||!UT[v.k]||v.hp<=0)return;
   const x=v.x-t.x,y=v.y-t.y,ahead=x*dx+y*dy,side=y*dx-x*dy;
   if(Math.hypot(x,y)>radius)return;
   if(UT[v.k].stopsCharge){
    if(!shield&&braced(v)&&Math.abs(side)<26&&ahead>=-33&&ahead<13)shield=v;
    return;
   }
   if(limit>1&&ahead>=-14&&Math.abs(side)<radius*.75)victims.push({v,side,cost:Math.abs(side)+Math.abs(ahead)});
  });
  if(shield)return {shield,braced:braced(shield)};
  function shove(v,side,primary){
   if(v.shockUntil>now)return;
   const armor=UT[v.k].siege?.18:UT[v.k].heavy?.58:UT[v.k].horse?.7:1;
   const length=(limit===1?22:limit===2?34:limit===3?45:limit===4?55:68)*armor*(v.line?.72:1)*(v.drill?.recoil||1);
   const lateral=primary?0:(side===0?(v.id%2?1:-1):Math.sign(side))*.72;
   const forward=primary?1:.43;
   v.recoilStep={x:(dx*forward-dy*lateral)*length,y:(dy*forward+dx*lateral)*length,left:.24};
   v.shockUntil=now+1.5;v.route=null;v.run=0;
  }
  shove(t,0,true);
  victims.sort((a,b)=>a.cost-b.cost||a.v.id-b.v.id);
  for(const {v,side} of victims.slice(0,limit-1))shove(v,side,false);
  return {shield:null};
 }
 // 每四像素检查一次障碍，防止将目标推过山、河、城墙和关门。
 function reel(v,dt,free){
  const r=v.recoilStep;
  if(!r)return false;
  const duration=Math.min(r.left,dt),k=duration/.24;
  const steps=Math.max(1,Math.ceil(Math.hypot(r.x,r.y)*k/4));
  for(let i=0;i<steps;i++){
   const x=v.x+r.x*k/steps,y=v.y+r.y*k/steps;
   if(!free(x,y)){r.left=0;break}
   v.x=x;v.y=y;
  }
  r.left-=duration;
  if(r.left<=1e-6)v.recoilStep=null;
  return true;
 }
 const api={run,sprint,strike,reel};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.Cavalry=api;
})(globalThis);
