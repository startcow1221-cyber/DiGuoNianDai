// 单机、双人主机和会战服务器共用。队形只属于本次命令，不写入快照。
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./formation.js'));
 else root.MarchController=factory(root.MarchFormation);
})(globalThis,function(formation){
 'use strict';
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function from(u,add){
  if(!add)return u;
  const last=u.pending?.at(-1)?.order||u.orders?.at(-1)||u.order;
  if(last)return last.target||last;
  return u.target||(Number.isFinite(u.tx)?{x:u.tx,y:u.ty}:u);
 }
 // 追加转向取上一段的终点。巡逻回程也重新分配前后排。
 // Reassign only identical troops. Keep the original footprint, roles and
 // reserved destinations. Split both sets across the same axis at each level.
 function matchRanks(units,slots,dx,dy,add){
  const groups=new Map(),ordered=slots.slice();
  units.forEach((u,i)=>{
   if(!groups.has(u.k))groups.set(u.k,[]);
   groups.get(u.k).push(i);
  });
  const origins=units.map(u=>from(u,add));
  function pair(ids,targets,side){
   if(ids.length===1){
    const i=ids[0],o=slots[targets[0]];
    o.squad.u=units[i];ordered[i]=o;return;
   }
   const a=side?-dy:dx,b=side?dx:dy;
   const compare=points=>(i,j)=>(points[i].x-points[j].x)*a+(points[i].y-points[j].y)*b||i-j;
   ids.sort(compare(origins));targets.sort(compare(slots));
   const m=ids.length>>1;
   pair(ids.slice(0,m),targets.slice(0,m),!side);
   pair(ids.slice(m),targets.slice(m),!side);
  }
  for(const ids of groups.values())pair(ids,ids.slice(),true);
  return ordered;
 }
 function plan(nation,units,UT,to,{add=false,patrol=false,attack=false,free}={}){
  if(!units.length)return [];
  let x=0,y=0;
  for(const u of units){
   const p=from(u,add);
   x+=Number.isFinite(p.x)?p.x:u.x;y+=Number.isFinite(p.y)?p.y:u.y;
  }
  x/=units.length;y/=units.length;
  const angle=Math.atan2(to.y-y,to.x-x),dx=Math.cos(angle),dy=Math.sin(angle);
  function leg(dest,dx,dy){
   const offsets=units.length===1?[{x:0,y:0,lane:0}]:formation.layout(nation,units,UT,dx,dy);
   const g={dx,dy,pace:Infinity,fighters:[],column:units.length>=32&&!attack&&!patrol};
   const reserved=new Set();
   const cell=(x,y)=>Math.floor(x/20)+1024*Math.floor(y/20);
   const slots=units.map((u,i)=>{
    const d=UT[u.k],o=offsets[i];
    let x=dest.x+o.x,y=dest.y+o.y;
    if(!attack&&free){
     const open=(a,b)=>free(a,b,u,dest)&&!reserved.has(cell(a,b));
     if(!open(x,y)){
      // 按原槽位向四周就近补位，避免落在河中、山上或重叠。
      search:for(let radius=20;radius<=360;radius+=20){
       for(let j=0;j<radius/3;j++){
        const a=j*6*Math.PI/radius,px=x+radius*Math.cos(a),py=y+radius*Math.sin(a);
        if(open(px,py)){x=px;y=py;break search}
       }
      }
      if(!free(x,y,u,dest)){x=dest.x;y=dest.y}
     }
     reserved.add(cell(x,y));
    }
    const depth=o.x*dx+o.y*dy,side=o.y*dx-o.x*dy;
    const s={g,u,depth,side,ranged:d.ranged};
    // 先向本阵的行军列靠拢，再平行前进。只为实际移动订单生成入列点。
    if(!g.column&&!attack&&units.length>1&&u.k!=='worker'){
     const start=from(u,add);
     const ahead=(x-start.x)*dx+(y-start.y)*dy;
     const lateral=Math.abs((y-start.y)*dx-(x-start.x)*dy);
     const run=Math.max(100,lateral*1.25);
     if(ahead>run+80){
      s.join={x:x-(ahead-run)*dx,y:y-(ahead-run)*dy};
     }
    }
    if(d.support)s.row=o.row||0;
    if(!d.support&&u.k!=='worker'){
     g.fighters.push(s);
    }
    g.pace=Math.min(g.pace,d.speed);
    return {x,y,lane:o.lane,squad:units.length>1?s:null};
   });
   for(const o of slots){
    if(!g.fighters.length)o.squad=null;
    else if(o.squad)o.speed=g.pace;
   }
   return g.column&&g.fighters.length?matchRanks(units,slots,dx,dy,add):slots;
  }
  const orders=leg(to,dx,dy);
  if(patrol){
   const back=leg({x,y},-dx,-dy);
   orders.forEach((o,i)=>o.back=back[i]);
  }
  return orders;
 }
 // 每支队伍每个模拟步只计算一次前沿和行军进度。阵亡和换令的士兵立即脱队。
 function measure(g,now){
  if(g.time===now)return;
  g.time=now;g.leading=-Infinity;g.center=0;g.across=0;g.count=0;g.wounded=false;
  for(const s of g.fighters){
   const u=s.u;
   s.active=u.hp>0&&!u.routing&&(u.order?.squad===s||u.squad===s);
   if(!s.active)continue;
   const d=s.along=u.x*g.dx+u.y*g.dy;
   s.wounded=u.k!=='siege'&&u.hp<(u.maxHp??u.max);
   if(s.wounded)g.wounded=true;
   g.leading=Math.max(g.leading,d);g.center+=d-s.depth;
   g.across+=u.y*g.dx-u.x*g.dy-s.side;g.count++;
  }
  if(g.count){g.center/=g.count;g.across/=g.count}
 }
 // 快兵稍等，掉队者按自己的速度赶上。临敌接触与过桥不强制锁步。
 function pace(s,now,speed){
  if(!s)return speed;
  const {g,u}=s;measure(g,now);
  if(!g.count)return speed;
  const lead=u.x*g.dx+u.y*g.dy-s.depth-g.center;
  if(g.column)return Math.min(speed,g.pace*clamp(1-(lead-28)/300,.9,2.4));
  return Math.min(speed,g.pace*clamp(1-lead/100,.42,2.4));
 }
 // 集火时各列先沿本翼接近，接敌后交给原来的射程和近战包围逻辑。
 function approach(s,foe,range){
  const side=clamp(s.side,-range-45,range+45);
  return {x:foe.x-s.g.dy*side,y:foe.y+s.g.dx*side};
 }
 // 返回空值沿原令走，坐标为临时掩护位，stop 结束当前军令。
 const stop={stop:true};
 function escort(s,now,foe,attack){
  if(!s)return attack?stop:null;
  const {g,u}=s;measure(g,now);
  if(!g.count)return attack||foe||g.fighters.every(a=>a.u.hp<=0)?stop:null;
  const depth=u.x*g.dx+u.y*g.dy,medic=u.k==='medic';
  // 全军无伤时按原队列行进。长纵队有伤兵时，军医从末排赶至能治疗的位置。
  if(!foe&&depth<g.leading-45&&!(medic&&g.wounded))return null;
  // 同翼前排优先，避免支援兵追着远处骑兵反复横穿队伍。
  let anchor,best=Infinity;
  for(const a of g.fighters){
   if(!a.active)continue;
   const lane=Math.abs(s.side-a.side);
   const score=lane*.65+(a.ranged?60:0)+Math.hypot(u.x-a.u.x,u.y-a.u.y)*.28+
    clamp(g.leading-a.along,0,120)*.9-(medic&&a.wounded&&lane<96?85:0);
   if(score<best){best=score;anchor=a}
  }
  const ally=anchor.u;
  let dx=g.dx,dy=g.dy;
  if(foe){
   // 全翼朝向队伍面对的威胁，避免紧贴目标的各个盾兵把医兵分别带到敌人两侧。
   const along=foe.x*g.dx+foe.y*g.dy-g.center;
   const across=foe.y*g.dx-foe.x*g.dy-g.across;
   const gap=Math.hypot(along,across);
   if(gap>12){
    dx=(g.dx*along-g.dy*across)/gap;
    dy=(g.dy*along+g.dx*across)/gap;
   }
  }
  // 接敌时保留支援排次，避免多排军医和鼓兵收拢至同一落点。
  const back=(medic?83:62)+(s.row||0)*23;
  const side=clamp((g.across+s.side-(ally.y*g.dx-ally.x*g.dy))*.78,-78,78);
  const x=ally.x-dx*back-dy*side,y=ally.y-dy*back+dx*side;
  // 远距离跟随时复用临时落点，避免护卫每走一步就触发一次完整寻路。
  if(s.guard&&Math.hypot(u.x-x,u.y-y)>140&&Math.hypot(s.guard.x-x,s.guard.y-y)<45)return s.guard;
  return s.guard={x,y};
 }
 return {plan,pace,approach,escort};
});
