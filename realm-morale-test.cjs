'use strict';
const assert=require('node:assert/strict');
const M=require('./realtime/morale.js'),{UT}=require('./realtime/realm-rules.json');
const {seat,start,tick,act}=require('./realtime/realm.cjs');
const soldier=(x,y,tier=1)=>({id:5,x,y,hp:100,max:100,k:'infantry',tier});
const ring=[[60,0],[0,60],[-60,0],[0,-60]].map(([x,y])=>soldier(x,y));
const front=ring.map((_,i)=>soldier(60,i*6));
const trial=(u,now,foes=ring,allies=[],mode='advance')=>{
 M.update(u,now,mode,UT,visit=>{
  foes.forEach(v=>visit(v,false));allies.forEach(v=>visit(v,true));
 },{x:-500,y:0},(x,y)=>x<=0);
};
const a=soldier(0,0),b=soldier(0,0),c=soldier(0,0,3),d=soldier(0,0);
for(let i=0;i<=4;i++){
 trial(a,i/2);trial(b,i/2,front);trial(c,i/2);trial(d,i/2,ring,[],'hold');
}
assert(a.routing&&a.retreatPoint.x<=0&&!b.routing&&!c.routing&&!d.routing);
assert(c.morale>a.morale&&M.attack(a)<M.attack(c));
const manual={...a};
M.command(manual,'move',2);
assert(!manual.routing&&manual.morale===a.morale);
const alone={...a};
trial(a,2.5,ring,front);
trial(a,3,ring,front);
assert(!a.routing&&a.moraleCause===7);
trial(alone,3);assert(alone.routing);
trial(alone,5.3);assert(!alone.routing&&alone.steadyUntil>10);
const e=soldier(0,0),f=soldier(0,0);
M.casualty(e,soldier(400,0),UT);assert(!e.lossShock);
for(let i=0;i<8;i++)M.casualty(e,soldier(20,0),UT);
assert.equal(e.lossShock,32);
trial(e,0,[]);assert.equal(e.morale,48);
trial(f,0,front,[soldier(0,10,3)]);assert(f.morale>78);
const p=seat(0),q=seat(1);p.spot=1;q.spot=2;
const r={opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)},people:[p,q]};
start(r);
function spawn(owner,k,x,y){
 const id=++r.serial,u={id,p:owner,k,d:UT[k],x:1400+x,y:1600+y,hp:10000,max:10000,base:10000,cd:100,tier:1,xp:0,action:'idle',q:[],paid:[],hold:owner===q};
 r.objects.set(id,u);return u;
}
const u=spawn(p,'infantry',0,0);
for(const v of ring)spawn(q,'infantry',v.x/2,v.y/2);
for(let n=0;n<45&&!u.routing;n++)tick(r);
assert(u.routing,'server encirclement '+u.morale);
act(r,p,{op:'move',ids:[u.id],x:1200,y:1500,k:'move'});
assert(!u.routing&&u.order.kind==='move');
console.log('morale OK');
