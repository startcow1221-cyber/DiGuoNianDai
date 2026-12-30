const assert=require('node:assert/strict');
const {seat,start,tick,act}=require('./realtime/realm.cjs');
const {UT,buildingsByNation}=require('./realtime/realm-rules.json');
const p=seat(0),q=seat(1);
const r={opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)},people:[p,q]};
start(r);
assert.equal(p.cap,10);
function add(k,x,y,building=false){
 const d=building?buildingsByNation[p.nation][k]:UT[k];
 const id=++r.serial,u={id,p,k,d,x,y,hp:d.hp,max:d.hp,base:d.hp,building,cd:0,tier:1,xp:0,q:[],paid:[]};
 r.objects.set(id,u);return u;
}
for(let i=0;i<39;i++)add('house',1100+i%8*145,1100+Math.floor(i/8)*110,true);
const troops=Array.from({length:310},(_,i)=>add('infantry',1700+i%13*22,2000+Math.floor(i/13)*22));
tick(r);assert.equal(p.cap,400);
act(r,p,{op:'move',k:'move',ids:troops.map(u=>u.id),x:2000,y:2450});
assert(troops.every(u=>u.order?.kind==='move'));
console.log('population limits and 310-unit command OK');
const {separateTroops,troopRadius}=require('./realtime/valley.cjs');
const pair=[{id:1,k:'infantry',x:100,y:100,hp:100},{id:2,k:'cavalry',x:100,y:100,hp:100}];
const radius=u=>troopRadius(u.k,UT[u.k],false);
for(let i=0;i<12;i++)separateTroops(pair,radius,(_u,x)=>x>=100);
assert(pair.every(u=>u.x>=100));
assert(Math.hypot(pair[0].x-pair[1].x,pair[0].y-pair[1].y)>34);
assert(troopRadius('cavalry',UT.cavalry,true)<radius(pair[1]));
console.log('collision separation and boundary OK');
