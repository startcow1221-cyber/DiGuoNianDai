// 按各国兵种特点设计的游戏队列。横向排布在本地坐标中完成，再随行军方向旋转。
// 阵名与参数是玩法设计，不代表历史阵图的精确复原。
(function(root){
 'use strict';
 // 阵名、正面宽度、横距、纵距、中央突出量、翼骑前出量、优先前排
 const doctrines={
  qin:['锐士阵',1.06,24,26,0,4,'elite infantry guard'],
  chu:['戟锋阵',1.13,28,26,19,5,'guard phoenix ge'],
  qi:['技击阵',1.36,31,28,8,0,'jiji guard'],
  yan:['坚垒阵',1.12,25,27,-9,-12,'bastion guard dare'],
  zhao:['骑射阵',1.40,31,29,-12,22,'guard infantry'],
  wei:['武卒阵',.91,24,25,4,-4,'wuzu guard infantry'],
  hanguo:['强弩阵',1.48,26,29,0,-8,'guard infantry'],
  hanchao:['羽林阵',1.15,28,28,8,17,'guard tuntian'],
  tang:['陌刀阵',1.18,27,26,5,23,'guard modao tiaodang'],
  song:['神臂阵',1.42,25,27,-6,-16,'guard infantry pike'],
  yuan:['弯弓阵',1.59,32,29,-21,24,'guard infantry'],
  ming:['鸳鸯阵',1.02,25,26,0,4,'tengpai guard langxian pike'],
  qing:['翼骑阵',1.24,28,27,-4,16,'bayala guard']
 };
 const profile=id=>doctrines[id?.id||id]||doctrines.qin;
 function layout(nation,units,UT,dx,dy){
  if(!units.length)return [];
  const [name,width,pitch,step,arc,flank,first]=profile(nation);
  const priority=first.split(' '),coords=new Array(units.length);
  const lines=[[],[],[],[],[]],wing=[];
  for(let i=0;i<units.length;i++){
   const u=units[i],d=UT[u.k],key=priority.indexOf(u.k);
   const v={i,lateral:(u.y||0)*dx-(u.x||0)*dy,rank:key<0?10+(d.range||0):key};
   if(u.k==='medic'||u.k==='worker')lines[4].push(v);
   else if(d.support)lines[3].push(v);
   else if(d.horse)wing.push(v);
   else lines[d.siege||u.k==='siege'?2:d.ranged?1:0].push(v);
  }
  const cols=Math.max(2,Math.ceil(Math.sqrt(units.length)*width));
  const across=(a,b)=>a.lateral-b.lateral||a.i-b.i;
  let front=-Infinity,rear=Infinity,span=0;
  function place(v,h,depth,row=0){
   coords[v.i]={h,depth,row};
   front=Math.max(front,depth);rear=Math.min(rear,depth);span=Math.max(span,Math.abs(h));
  }
  function row(group,limit,depth){
   group.sort((a,b)=>a.rank-b.rank||across(a,b));
   for(let start=0;start<group.length;start+=limit){
    const line=group.slice(start,start+limit).sort(across);
    for(let j=0;j<line.length;j++){
     const offset=j-(line.length-1)/2;
     const h=offset*pitch+(name==='鸳鸯阵'?6*(Math.floor(j/2)-Math.floor((line.length-1)/2)/2):0);
     const f=offset/Math.max(1,(limit-1)/2);
     place(line[j],h,depth-arc*f*f,start/limit);
    }
    depth-=step;
   }
  }
  row(lines[0],cols,0);
  row(lines[1],cols,Number.isFinite(rear)?rear-step:0);
  row(lines[2],cols,Number.isFinite(rear)?rear-step:0);
  if(wing.length){
   const edge=span+pitch+5;
   if(!Number.isFinite(front))row(wing,cols,0);
   else{
    wing.sort(across);
    const half=Math.ceil(wing.length/2),lanes=Math.max(1,Math.ceil(Math.sqrt(half)*.68));
    for(let i=0;i<wing.length;i++){
     const n=i<half?i:wing.length-1-i;
     place(wing[i],(i<half?-1:1)*(edge+(n%lanes)*(pitch+4)),flank-Math.floor(n/lanes)*(step+5));
    }
   }
  }
  // 只有医兵或器械时也能单独移动。医兵在有作战单位时始终排在最后一列。
  for(const line of lines.slice(3))row(line,cols,Number.isFinite(rear)?rear-step-Math.abs(arc)-9:0);
  const center=(front+rear)/2;
  let left=Infinity,right=-Infinity;
  for(const o of coords){left=Math.min(left,o.h);right=Math.max(right,o.h)}
  return coords.map(({h,depth,row})=>{
   h-=(left+right)/2;depth-=center;
   return {x:dx*depth-dy*h,y:dy*depth+dx*h,row,lane:Math.max(0,Math.min(3,Math.floor(2+2*h/Math.max(1,span))))};
  });
 }
 // 战术收益以局部队形为准。散开或损失掩护者后，下一次检查即失效。
 const benefits={
  qin:'步阵减伤',chu:'戟锋强攻',qi:'散阵快攻',yan:'盾列固守',zhao:'翼骑快射',
  wei:'武卒拒冲',hanguo:'弩阵增伤',hanchao:'羽林驰援',tang:'步骑破锋',
  song:'神臂轮射',yuan:'游骑拉距',ming:'长短互护',qing:'翼骑突击'
 };
 function veteran(k,d){
  if(k==='worker'||d.siege)return '';
  if(k==='medic')return '急救';
  if(d.support)return '坚守';
  if(d.charge)return '猛冲';
  if(d.vsHorse)return '截骑';
  if(d.shield)return '铁壁';
  return d.ranged?'速射':'强攻';
 }
 function drill(u,n,UT,near,now){
  if(u.drillAt>now)return;
  // 初次立即生效，后续按编号分四批复核，避免整军同一帧重复搜索。
  u.drillAt=now+(u.drill ? .4 : .1*(1+u.id%4))-.00001;
  const d=UT[u.k],a=u.drill??={};
  a.guard=a.rate=a.hit=a.speed=a.recoil=1;
  a.protected=false;a.formed=false;
  let count=0,foot=0,horse=0,bow=0,pike=0,shield=0;
  near(v=>{
   if(v===u||v.hp<=0||v.routing||v.k==='worker'||!UT[v.k])return;
   const b=UT[v.k];
   if(b.siege||b.support)return;
   count++;
   if(b.horse)horse++;
   else if(b.ranged)bow++;
   else foot++;
   if(b.vsHorse)pike++;
   if(b.shield)shield++;
  });
  if(shield&&(d.ranged||d.support)&&!d.horse){a.guard*=.85;a.protected=true}
  if(u.tier===3){
   switch(veteran(u.k,d)){
    case '坚守':case '铁壁':a.guard*=.86;break;
    case '速射':a.rate*=1.12;break;
    case '强攻':a.hit*=1.12;break;
   }
  }
  if(count<2||d.siege||d.support)return;
  const front=!d.ranged&&!d.horse;
  switch(n){
   case 'qin':if(front&&foot>=2)a.guard*=.88;else return;break;
   case 'chu':if(front&&foot)a.hit*=1.14;else return;break;
   case 'qi':if(!d.horse&&count<=6)a.rate*=1.14;else return;break;
   case 'yan':if(shield&&front)a.guard*=.83;else return;break;
   case 'zhao':if(d.horse&&horse)a.rate*=1.16;else return;break;
   case 'wei':if(front&&foot){a.recoil=.42;a.guard*=.94}else return;break;
   case 'hanguo':if(d.ranged&&bow)a.hit*=1.15;else return;break;
   case 'hanchao':if(d.horse&&foot)a.speed*=1.16;else return;break;
   case 'tang':if(front&&horse||d.horse&&foot)a.hit*=1.14;else return;break;
   case 'song':if(d.ranged&&bow&&foot)a.rate*=1.19;else return;break;
   case 'yuan':if(d.horse&&horse)a.speed*=1.15;else return;break;
   case 'ming':if(d.shield&&pike||d.vsHorse&&shield)a.guard*=.82;else return;break;
   case 'qing':if(d.horse&&horse)a.hit*=1.13;else return;break;
   default:return;
  }
  a.formed=true;
 }
 function triage(v,max){
  return v.hp/max-(v.tier===3?.12:v.tier===2?.05:0);
 }
 function heal(u,v,max){
  const gap=max-v.hp;
  return Math.min(gap,19*2**(u.tier-1)*(u.tier===3&&v.hp<max*.35?1.5:1));
 }
 // 支援、射手短暂退开，不覆盖玩家原令。一次闪避后必须停下来作战。
 function evade(u,t,d,now,mode,free){
  if(!t||!['advance','patrol','idle'].includes(mode)||u.evadeAfter>now)return;
  const medic=u.k==='medic';
  if(!medic&&(!d.ranged||d.siege||u.cd<.36))return;
  const dx=u.x-t.x,dy=u.y-t.y,gap=Math.hypot(dx,dy);
  if(gap<1||gap>(medic?98:d.horse?125:88))return;
  const stride=(medic?46:34)/gap;
  for(const side of [0,.72,-.72]){
   const x=u.x+(dx-dy*side)*stride,y=u.y+(dy+dx*side)*stride;
   if(free(x,y)&&free((u.x+x)/2,(u.y+y)/2)){
    u.evadeAfter=now+1.5;
    return u.evade={x,y,until:now+.45};
   }
  }
 }
 // 宋军在掩护下分三组接射，只错开首轮，切换目标不重置装填。
 function volley(u,n,now){
  if(n!=='song'||!u.drill?.formed)return false;
  if(!(u.volleyUntil>now))u.volleyAt=now+(u.id%3)*.12;
  u.volleyUntil=now+4;
  return now<u.volleyAt;
 }
 const api={layout,title:n=>profile(n)[0],benefits,veteran,drill,triage,heal,evade,volley};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MarchFormation=api;
})(globalThis);
