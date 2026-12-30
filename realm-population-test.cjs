const assert=require('node:assert/strict');
const {seat,start,tick,act,config}=require('./realtime/realm.cjs');
const {UT,buildingsByNation}=require('./realtime/realm-rules.json');
const p=seat(0),q=seat(1);
const r={opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)},people:[p,q]};
config(r,q,{op:'population',v:200});assert.equal(r.opts.population,undefined);
config(r,p,{op:'population',v:1000});assert.equal(r.opts.population,undefined);
config(r,p,{op:'population',v:200});assert.equal(r.opts.population,200);
config(r,p,{op:'size',v:3});assert.equal(r.opts.population,120);
config(r,p,{op:'population',v:200});assert.equal(r.opts.population,120);
config(r,p,{op:'size',v:2});config(r,p,{op:'population',v:200});
start(r);
assert.equal(p.cap,10);
function add(k,x,y,building=false){
 const d=building?buildingsByNation[p.nation][k]:UT[k];
 const id=++r.serial,u={id,p,k,d,x,y,hp:d.hp,max:d.hp,base:d.hp,building,cd:0,tier:1,xp:0,q:[],paid:[]};
 r.objects.set(id,u);return u;
}
for(let i=0;i<39;i++)add('house',1100+i%8*145,1100+Math.floor(i/8)*110,true);
const troops=Array.from({length:130},(_,i)=>add('infantry',1700+i%13*22,2000+Math.floor(i/13)*22));
tick(r);assert.equal(p.cap,200);
act(r,p,{op:'move',k:'move',ids:troops.map(u=>u.id),x:2000,y:2450});
assert(troops.every(u=>u.order?.kind==='move'));
console.log('population limits and 130-unit command OK');
