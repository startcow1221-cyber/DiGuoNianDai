'use strict';
const assert=require('node:assert/strict');
const {seat,start,config,act,tick}=require('./realtime/realm.cjs');
const {UT,buildingsByNation}=require('./realtime/realm-rules.json');
function room(){
 const a=seat(0),b=seat(1);
 const r={opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)},people:[a,b]};
 return {a,b,r};
}
function add(r,p,k,x,y,building=false){
 const d=building?buildingsByNation[p.nation][k]:UT[k];
 const u={id:++r.serial,p,k,d,x,y,hp:d.hp,max:d.hp,base:d.hp,building,cd:0,tier:1,xp:0,q:[],paid:[]};
 r.objects.set(u.id,u);return u;
}
for(const seconds of [300,600]){
 const {r,a,b}=room();
 config(r,b,{op:'truce',v:seconds});assert.equal(r.opts.truce,undefined);
 config(r,a,{op:'truce',v:seconds});assert.equal(r.opts.truce,seconds);
 start(r);
 const u=add(r,a,'infantry',2600,2700),v=add(r,b,'infantry',2630,2700);
 tick(r);
 act(r,a,{op:'attack',ids:[u.id],id:v.id});assert(!u.order);
 assert.equal(u.hp,u.max);assert.equal(v.hp,v.max);
 r.clock=seconds-.15;tick(r);
 assert.equal(u.hp,u.max);assert.equal(v.hp,v.max);
 tick(r);assert(u.hp<u.max||v.hp<v.max);
}
for(const mode of ['hq','buildings']){
 const {r,a,b}=room();config(r,a,{op:'victory',v:mode});start(r);
 const house=add(r,b,'house',b.hq.x-160,b.hq.y,true);
 b.hq.hp=0;tick(r);
 if(mode==='buildings'){assert(!r.result);house.hp=0;tick(r)}
 assert.deepEqual(r.result,[0]);
}
console.log('Truce and both victory conditions OK');
