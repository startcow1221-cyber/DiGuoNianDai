'use strict';
// 规则取自各国资料。房间以 0.1 秒为一步，伤害、库存、经验只在服务器结算。
const morale=require('./morale.js');
const tactics=require('./formation.js');
const Cavalry=require('./cavalry.js');
const {UT,profiles}=require('./realm-rules.json');
const profile=p=>profiles[p.nation];
const foot=k=>!!UT[k]&&k!=='worker'&&!UT[k].horse&&!UT[k].ranged&&!UT[k].support;
const attr={all:k=>!!UT[k],foot,horse:k=>UT[k]?.horse,ranged:k=>UT[k]?.ranged,
 bow:k=>UT[k]?.bow,bolt:k=>UT[k]?.flat&&!UT[k].gun,gun:k=>UT[k]?.gun,
 fort:k=>['wall','tower','ballista','gate','beacon','barricade','trap'].includes(k)};
function fits(k,who='all'){
 if(Array.isArray(who))return who.some(w=>fits(k,w));
 return attr[who]?attr[who](k):k===who;
}
function gift(p,k,key){
 const g=profile(p).bonus[key];
 return g&&fits(k,g.who)?g.x:1;
}
const tier=(x,u)=>Array.isArray(x)?x[u.tier-1]:x;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function perk(p,key){
 const k=profile(p).perks[key];
 return k&&p.base.find(b=>b.k===k&&!b.site&&b.hp>0)?.d[key];
}
function near(p,pos,key){
 for(const b of p.base){
  const a=b.d[key];
  if(a&&!b.site&&b.hp>0&&distance(b,pos)<a[0])return a[1];
 }
 return 1;
}
function cost(p,k){
 const c=UT[k].cost,d=perk(p,'cheap');
 return d&&fits(k,d.who)?{gold:Math.round(c.gold*(d.gold||1)),food:Math.round((c.food||0)*(d.food||1))}:c;
}
function income(p,key,rate){
 const pool=key+'Pool',value=Math.min(p[pool],rate*.1);
 p[pool]-=value;p[key]+=value;
}
function building(r,u){
 const {p,d}=u;
 if(d.income)for(const [key,rate] of Object.entries(d.income))income(p,key,rate);
 if(d.market)income(p,'gold',d.market*Math.min(6,p.base.filter(v=>!v.site&&v.d.cat==='eco').length));
 if(d.interest)income(p,'gold',Math.min(d.interest[1],p.gold*d.interest[0]));
 if(d.toll)income(p,'gold',d.toll*r.posts.filter(v=>v.kind==='bridge'&&v.owner===p&&!v.claim&&!v.contested&&!v.spent).length);
 if(d.cat==='def'&&!d.trap)u.hp=Math.min(u.max,u.hp+(perk(p,'mend')||0)*.1);
}
function earn(u,xp){
 if(u.building||u.hp<=0||u.tier>=3||u.d.siege)return;
 u.xp+=xp*(perk(u.p,'veteran')||1);
 if(u.xp>=(u.tier===1?100:300)){u.tier++;u.hp+=u.max;u.max*=2}
}
function prepare(r,friendly){
 for(const u of r.objects.values()){
  u.hit=u.rate=u.speed=u.guard=1;u.helpers=null;u.line=false;u.marked=false;
  u.still=!u.routing&&!u.order&&u.action!=='move';
  if(u.building)continue;
  if(u.k!=='worker'){
   tactics.drill(u,u.p.nation,UT,visit=>r.near(u,104,v=>{if(!v.building&&u.p===v.p)visit(v)}),r.clock);
   u.guard*=u.drill.guard;u.hit*=u.drill.hit*morale.attack(u);u.speed*=u.drill.speed;u.rate*=u.drill.rate;
  }
  const n=profile(u.p);
  u.forest=!!n.woods&&(foot(u.k)||u.d.ambush)&&(r.land?r.land.type(u.x,u.y)==='forest':r.opts.tiles[Math.floor(u.y*5/r.opts.size)*5+Math.floor(u.x*5/r.opts.size)]===1);
  if(u.forest){u.hit*=n.woods.hit;u.guard*=n.woods.guard}
  if(u.d.steady&&u.still)u.guard*=u.d.steady;
  if(n.formation&&foot(u.k)){
   r.near(u,74,v=>{if(v!==u&&!v.routing&&v.p===u.p&&foot(v.k))u.line=true});
   if(u.line)u.guard*=n.formation;
  }
  if(u.d.swarm){
   const [range,bonus,limit]=u.d.swarm;let count=0;
   r.near(u,range,v=>{if(v!==u&&u.p===v.p&&v.k===u.k)count++});
   u.hit*=1+bonus*Math.min(count,limit);
  }
 }
 // 同兵种光环只取最高级。同盟共享辅助，不共享本国科技。
 for(const u of r.objects.values()){
  if(u.site||u.routing)continue;
  const {d,p}=u;
  if(d.aura)r.near(u,d.range,v=>{
   if(!friendly(p,v.p))return;
   const list=v.helpers??=new Map();
   if((list.get(u.k)?.tier||0)<u.tier)list.set(u.k,u);
  });
  if(d.mark)r.near(u,d.mark[0],v=>{
   if(!v.building&&!friendly(p,v.p))v.marked=Math.max(v.marked,tier(d.mark[1],u));
  });
  if(d.heal)r.near(u,d.heal[0],v=>{
   if(!v.building&&!v.d.siege&&friendly(v.p,p))v.hp=Math.min(v.max,v.hp+d.heal[1]*.1);
  });
 }
 for(const u of r.objects.values()){
  const {p,d}=u;
  if(u.helpers)for(const v of u.helpers.values()){
   const a=v.d.aura;
   if(u.building){
    if(!u.site&&a.mend&&!d.trap)u.hp=Math.min(u.max,u.hp+tier(a.mend,v)*.1);
    continue;
   }
   if(!fits(u.k,a.who))continue;
   for(const k of ['hit','rate','speed'])if(a[k])u[k]*=tier(a[k],v);
   if(a.ward)u.guard*=1-tier(a.ward,v);
   if(a.heal)u.hp=Math.min(u.max,u.hp+tier(a.heal,v)*.1);
  }
  if(u.building){if(d.cat==='def')u.rate*=near(p,u,'volley')}
  else{
   u.guard*=near(p,u,'cover')*(u.marked||1);
   u.hit*=near(p,u,'rally');
   if(d.farm&&u.still)income(p,'food',d.farm);
   if(u.forest&&u.still&&!u.marked&&!(u.reveal>r.clock))u.lurk??=r.clock;
   else u.lurk=null;
   u.hidden=!!(profile(p).woods&&(foot(u.k)||d.ambush)&&u.still&&!u.marked&&!(u.reveal>r.clock)&&
    (u.lurk!=null&&r.clock-u.lurk>=1.5||p.base.some(b=>b.d.hide&&!b.site&&distance(b,u)<b.d.hide)));
   if(u.hidden)r.near(u,115,v=>{if(!friendly(p,v.p))u.hidden=false});
   if(u.hidden)for(const other of r.people)if(!friendly(other,p))other.seen.delete(u.id);
  }
  u.cd=Math.max(0,u.cd-.1*u.rate);u.action='idle';
 }
}
function harm(source,target,amount){
 if(target.hp<=0)return;
 const p=source.p,q=target.p,def=profile(q).tech.def;
 if(q.def&&def.guard&&fits(target.k,def.who)&&(def.from!=='arrow'||source.d.ranged&&!source.d.siege))amount*=def.guard;
 if(target.k==='hq')amount*=1-.14*Math.min(4,q.base.filter(v=>!v.site&&['gate','tower','ballista'].includes(v.k)).length);
 target.hp-=amount*target.guard*100/(100+(target.d.armor||0)*[0,1,1.5,3][target.tier]);
 if(target.hp<=0){
  p.kills++;p.gold+=perk(p,'bounty')||0;earn(source,target.building?75:50);
  if(source.helpers)for(const v of source.helpers.values())if(v.d.aura.hit)earn(v,25);
 }
}
function attack(r,u,t,friendly){
 const {p,k,d}=u,n=profile(p);
 let hit=d.dmg*2**(u.tier-1)*u.hit;
 if(!u.building){
  const forge=perk(p,'forge'),merit=perk(p,'merit');
  hit*=gift(p,k,'hit');
  if(p.atk&&fits(k,n.tech.atk.who))hit*=1.2;
  if(forge&&fits(k,forge.who))hit*=forge.x;
  if(merit)hit*=1+merit[1]*Math.min(merit[2],Math.floor(p.kills/merit[0]));
  if(d.nearRiver&&r.land&&Math.abs(u.x-r.land.river(u.y))<365)hit*=d.nearRiver;
  if(t.building){
   hit*=d.siege?2.3*(perk(p,'siegeHit')||1):.48;
   if(d.burns)hit*=t.d.timber?3:1.6;
  }else{
   if(d.vsHorse&&t.d.horse)hit*=d.vsHorse*(u.tier===3?1.25:1);
   if(d.antiArmor&&t.d.heavy)hit*=d.antiArmor;
   if(d.strike&&!(u.strikeAt>r.clock)){hit*=d.strike.x;u.strikeAt=r.clock+d.strike.every;u.action=d.strike.clip[0]}
   if(u.lurk!=null&&r.clock-u.lurk>=1.5)hit*=1.6;
   if(d.charge){
    if(t.d.ranged)hit*=1.25;
    const impact=Cavalry.strike(u,t,UT,r.clock,(radius,visit)=>{
     r.near(t,radius,v=>{if(!v.building&&!friendly(v.p,p))visit(v)});
    },v=>v.d.brace&&v.still);
    if(impact){
     u.rush=impact.shield?-1:1;
     if(impact.shield){
      hit*=.6;u.slow=r.clock+1.3;
      if(impact.braced)harm(impact.shield,u,34*2**(impact.shield.tier-1));
      if(u.hp<=0)return;
     }else hit*=d.charge*(u.tier===3?1.2:1);
    }
   }
  }
 }
 u.reveal=r.clock+4;u.lurk=null;
 const impact=(v,amount)=>{
  harm(u,v,amount);
  if(!v.building&&d.hobble&&fits(v.k,d.hobble.who)&&!v.d.steadfast)v.slow=Math.max(v.slow||0,r.clock+d.hobble.time);
  if((d.burns||d.incendiary)&&(!v.building||v.d.timber)){
   if(!(v.burnUntil>=r.clock))v.burnTick=r.clock+1;
   v.burnUntil=r.clock+(perk(p,'burn')||2)+.06;v.burnSource=u;
  }
 };
 const pierce=d.pierce||d.piercing;
 const block=t.d.shield&&(d.ranged||u.building)&&!d.siege&&!pierce&&!d.splash&&!d.breaksShield;
 u.blocked=!!block;
 impact(t,hit*(d.shots||1)*(block?(t.line?.5:t.d.block||.65):1));
 if(d.splash||d.sweep||pierce){
  const dx=t.x-u.x,dy=t.y-u.y;let rear;
  r.near(t,pierce?105:d.splash||d.sweep[0],v=>{
   if(v.building||friendly(v.p,p)||v.hp<=0)return;
   if(d.splash)impact(v,hit*.6);
   if(v===t)return;
   if(d.sweep)harm(u,v,hit*d.sweep[1]);
   if(pierce&&!rear&&(v.x-t.x)*dx+(v.y-t.y)*dy>0&&Math.abs((v.x-t.x)*dy-(v.y-t.y)*dx)<22*Math.hypot(dx,dy))rear=v;
  });
  if(rear)harm(u,rear,hit*.65);
 }
}
module.exports={profile,foot,gift,perk,near,cost,building,prepare,harm,attack,earn};
