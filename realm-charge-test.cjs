'use strict';
const assert=require('node:assert/strict');
const {seat,start,tick,act}=require('./realtime/realm.cjs');
const {UT,profiles}=require('./realtime/realm-rules.json');
const charge=require('./realtime/cavalry.js');
assert(profiles.ming.camps.stable.includes('guanning'));
for(const key in profiles)if(key!=='ming')assert(!profiles[key].camps.stable.includes('guanning'));
function encounter(k,target,approach,screen=false){
 const p=seat(0),q=seat(1);
 p.nation='ming';p.spot=1;q.nation='qing';q.spot=2;
 const r={opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)},people:[p,q]};
 start(r);
 function put(owner,k,x,y){
  const d=UT[k],id=++r.serial;
  const u={id,p:owner,k,d,x,y,hp:1500,max:1500,cd:0,tier:1,xp:0,q:[],paid:[],hold:true};
  r.objects.set(id,u);return u;
 }
 const horse=put(p,k,2500-approach,2700),foe=put(q,target,2500,2700);
 const friends=put(p,'archer',2510,2715);friends.cd=100;
 const row=[foe,...[-42,-20,20,42,60].map(dy=>put(q,screen&&dy===-20?'pike':'infantry',2510,2700+dy))];
 for(const v of row)v.cd=50;
 tick(r);
 act(r,p,{op:'attack',id:foe.id,ids:[horse.id]});
 for(let i=0;i<40&&foe.hp===1500;i++)tick(r);
 const hit=1500-foe.hp;
 assert(hit>0,k);
 for(let i=0;i<4;i++)tick(r);
 assert.deepEqual([friends.x,friends.y],[2510,2715]);
 return {count:row.filter(v=>v.shockUntil).length,horse,dist:foe.x-2500,hit};
}
const main=encounter('guanning','infantry',275);
const close=encounter('guanning','infantry',48);
assert.equal(main.count,5);
assert(Math.abs(main.hit/close.hit-2.5)<.001);
assert(main.dist>60);
assert.equal(close.count,0);
for(const k of ['xuanjia','lancer','yulin','cavalry']){
 const out=encounter(k,'infantry',275);
 assert(out.count>0&&out.count<main.count);
}
for(const [target,screen] of [['pike',false],['langxian',false],['infantry',true]]){
 const blocked=encounter('guanning',target,275,screen);
 assert.equal(blocked.count,0);assert(blocked.horse.hp<1500);
}
const a={k:'guanning',x:0,y:0},b={k:'infantry',x:40,y:0};
charge.run(a,100,0,1,false);
charge.run(a,0,10,1.1,false);
assert.equal(a.run,10);
charge.run(a,101,0,1.2,false);
assert(charge.strike(a,b,UT,1.2,()=>{},()=>false));
charge.reel(b,.3,x=>x<59);
assert(b.x<59&&b.x>40);
charge.run(a,112,0,1.4,false);
assert(!charge.strike(a,b,UT,1.4,()=>{},()=>false));
console.log('关宁铁骑直冲、转向、拒骑、地形、冷却和友军保护通过，命中人数',main.count);
