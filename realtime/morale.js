// 士气由战斗模拟端结算。各模式共用时间、威胁方向、溃退与重整规则。
(function(root){
 'use strict';
 const base=80, radius=172, step=.5, threshold=20;
 const dirs=Array.from({length:8},(_,i)=>({x:Math.cos(i*Math.PI/4),y:Math.sin(i*Math.PI/4)}));
 // 八方向中最大的空隙。敌人挤在同一侧不算包围。
 const pressure=Array.from({length:256},(_,mask)=>{
  let empty=0,longest=0;
  for(let i=0;i<16;i++){
   empty=mask&(1<<(i%8))?0:empty+1;
   longest=Math.max(longest,empty);
  }
  return longest<=2?2:longest<=3?1:0;
 });
 function eligible(u,UT){
  return !u.building&&u.k!=='worker'&&!!UT[u.k]&&!UT[u.k].siege;
 }
 function casualty(u,lost,UT){
  if(u===lost||u.hp<=0||!eligible(u,UT)||!eligible(lost,UT))return;
  if((u.x-lost.x)**2+(u.y-lost.y)**2>radius*radius)return;
  u.lossShock=Math.min(32,(u.lossShock||0)+(lost.tier===3?12:8));
 }
 function attack(u){
  const value=u.morale??base;
  return value<40?.8:value>=90?1.06:1;
 }
 // 只在溃退开始时选路。宁可就地重整，也不穿过封闭关门或水面。
 function escape(u,home,risk,cover,free){
  const hx=(home?.x??u.x)-u.x,hy=(home?.y??u.y)-u.y,len=Math.hypot(hx,hy)||1;
  let best=-Infinity,point=null;
  for(let i=0;i<8;i++){
   const d=dirs[i];
   let dist=0;
   for(let r=12;r<=144;r+=12){
    if(!free(u.x+r*d.x,u.y+r*d.y))break;
    dist=r;
   }
   if(dist<36)continue;
   const score=(d.x*hx+d.y*hy)/len+dist/100+Math.min(1.6,cover[i]*.45)
    -risk[i]*3-risk[(i+1)%8]-risk[(i+7)%8];
   if(score>best){best=score;point={x:u.x+dist*d.x,y:u.y+dist*d.y}}
  }
  return point;
 }
 function recover(u,now){
  u.routing=false;u.moraleCause=0;u.retreatPoint=null;u.route=null;u.run=0;
  u.morale=Math.max(48,u.morale);
  u.steadyUntil=now+6;u.rallyNotice=now+1.6;
 }
 function command(u,mode,now){
  if(!u.routing||!['move','hold','idle'].includes(mode))return;
  // 接管只停止强制后退，不能通过反复发令补回士气。
  u.routing=false;u.moraleCause=0;u.retreatPoint=null;u.route=null;u.run=0;
  u.steadyUntil=now+2;
 }
 const risk=new Float32Array(8),cover=new Uint16Array(8);
 function update(u,now,mode,UT,near,home,free){
  if(!eligible(u,UT)||u.hp<=0)return;
  if(u.routing&&now>=u.routUntil)recover(u,now);
  if(u.checkMoraleAt==null){
   u.checkMoraleAt=now+u.id%5*.1;
   u.morale=base;
  }
  if(now+.00001<u.checkMoraleAt)return;
  u.checkMoraleAt=Math.max(now+.25,u.checkMoraleAt+step);
  risk.fill(0);cover.fill(0);
  let friends=0,vets=0,enemies=0,mask=0,signals=0;
  near((v,ally)=>{
   if(v===u||v.hp<=0||v.routing||!eligible(v,UT))return;
   const dx=v.x-u.x,dy=v.y-u.y,sq=dx*dx+dy*dy;
   if(sq>radius*radius)return;
   const d=UT[v.k];
   if(d.support){
    if(ally&&(v.k==='banner'||v.k==='drummer'))signals=1;
    return;
   }
   if(ally){
    friends++;
    if(v.tier===3)vets++;
    if(u.morale<45||u.lossShock)cover[direction(dx,dy)]++;
   }else if(d.dmg){
    const i=direction(dx,dy);
    if(sq>64)mask|=1<<i;
    risk[i]+=sq<80*80?2:1;
    enemies++;
   }
  });
  const losses=u.lossShock||0;u.lossShock=0;
  const contact=enemies>0||losses>0;
  const relief=now<(u.inBattleUntil||0)&&friends>=(u.localStrength??friends)+3&&!(u.reliefAfter>now);
  u.localStrength=friends;
  if(contact)u.inBattleUntil=now+3;
  if(relief){
   u.reliefAfter=now+10;
   u.reliefNotice=u.rallyNotice=now+2;
   if(u.routing)u.routUntil=Math.min(u.routUntil,now+.5);
  }
  const flank=enemies>=3?pressure[mask]:0;
  const gap=Math.min(6,Math.max(0,enemies-friends-1));
  const hurt=u.hp<(u.maxHp??u.max)*.32;
  const veteran=u.tier===3;
  const resistance=veteran?.62:u.tier===2?.83:1;
  const strain=losses+(flank===2?10:flank?4:0)+gap*1.1+(enemies&&hurt?2:0);
  const support=Math.min(vets,2)*1.6+signals*1.6+(veteran?1:0);
  const steady=contact?Math.min(friends,4)*.35+support:5+support;
  const gain=relief?20:0;
  const score=u.morale+gain+steady-strain*resistance;
  const cap=relief||u.rallyNotice>now?100:support?90:base;
  u.morale=Math.max(0,Math.min(Math.max(cap,u.morale-1),score));
  if(!u.routing&&contact&&u.morale<=threshold&&!(u.steadyUntil>now)&&mode!=='move'&&mode!=='hold'){
   u.routing=true;u.braced=false;u.routUntil=now+3.2;
   u.retreatPoint=escape(u,home,risk,cover,free);
   u.tactic=null;u.wing=null;u.focus=null;u.rescue=null;u.evade=null;
   u.route=null;u.run=0;u.guardPost=null;u.pursuit=null;
  }
  u.moraleCause=u.routing?1:u.reliefNotice>now?7:u.rallyNotice>now?2:flank===2?3:losses?4:flank?5:vets?6:0;
 }
 function direction(x,y){
  // 整数扇区，无需为每个邻居计算反三角函数。
  const a=Math.abs(x),b=Math.abs(y);
  if(b<=a*.414214)return x>=0?0:4;
  if(a<=b*.414214)return y>=0?2:6;
  return y>=0?(x>=0?1:3):(x>=0?7:5);
 }
 const labels=['','溃退','重整','被围','折损','夹击','老兵','援至'];
 const api={base,radius,threshold,eligible,casualty,update,command,attack,labels};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.BattleMorale=api;
})(globalThis);
