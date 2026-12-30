'use strict';
const assert=require('node:assert/strict');
const formation=require('./realtime/formation.js');
const march=require('./realtime/march-controller.js');
const {battlefieldNav}=require('./realtime/valley.cjs');
const {seat,start,act,tick}=require('./realtime/realm.cjs');
const {UT,nations}=require('./realtime/realm-rules.json');
const titles=['锐士阵','戟锋阵','技击阵','坚垒阵','骑射阵','武卒阵','强弩阵','羽林阵','陌刀阵','神臂阵','弯弓阵','鸳鸯阵','翼骑阵'];
const nav=battlefieldNav(2400,1600,{type:()=>'plain',river:()=>-10000});
nav.sync([]);
const patterns=new Set();
for(const [i,nation] of nations.entries()){
 assert.equal(formation.title(nation),titles[i]);
 const army=Array.from({length:24},(_,j)=>{
  const k=j<14?'infantry':j<18?'archer':j<22?'cavalry':'medic';
  return {k,x:320+j%6*22,y:767+Math.floor(j/6)*22,side:'player',hp:UT[k].hp};
 });
 const dest={x:1950,y:800};
 const slots=march.plan(nation,army,UT,dest);
 patterns.add(JSON.stringify(slots.map(s=>[s.x,s.y])));
 const p=seat(0),q=seat(1);
 p.spot=1;p.nation=nations[(i+1)%13];q.spot=2;q.nation=nation;
 const r={opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)},people:[p,q]};
 start(r);
 const remote=army.map(u=>{
  const id=++r.serial,d=UT[u.k];
  const v={...u,id,p:q,d,max:d.hp,base:d.hp,cd:0,tier:1,xp:0,q:[],paid:[]};
  r.objects.set(id,v);return v;
 });
 tick(r);
 act(r,q,{op:'move',k:'move',ids:remote.map(v=>v.id),...dest});
 for(const [j,u] of army.entries()){
  const s=slots[j],o=remote[j].order;
  assert.deepEqual([o.x,o.y],[s.x,s.y],nation+' guest');
  Object.assign(u,{squad:s.squad,tx:s.x,ty:s.y});
  for(let n=0;n<150;n++)nav.move(u,u.tx,u.ty,4);
  assert(u.x<1300&&Math.abs(u.y-s.y)<7,nation+' marching lane '+j);
 }
 for(let t=0;t<65;t++)tick(r);
 assert(remote.every((v,j)=>v.x<1300&&Math.abs(v.y-slots[j].y)<7),nation+' guest marching lanes');
}
assert.equal(patterns.size,13);
console.log('13 nations: distinct layouts, open-ground lanes and guest orders OK');
