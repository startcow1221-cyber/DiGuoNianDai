'use strict';
const assert=require('node:assert/strict');
const {seat,start,tick,act}=require('./realtime/realm.cjs');
const {UT,nations,profiles}=require('./realtime/realm-rules.json');
for(const field of ['tiger','seven']){
 const seats=field==='tiger'?8:7;
 for(let batch=0;batch<13;batch+=seats){
  const people=Array.from({length:seats},(_,i)=>({...seat(i),nation:nations[(batch+i)%nations.length],spot:i+1}));
  const r={opts:{field,mode:'free',size:5400,rich:1,tiles:Array(25).fill(0)},people};
  start(r);
  tick(r);
  for(const p of people){
   assert(p.hq.hp>0&&p.units.length===5);
   assert(profiles[p.nation].camps.stable.length);
   const mine=p.units[0].mine;
   assert(mine&&p.known.has(mine.id));
  }
  for(let i=0;i<90;i++)tick(r);
  for(const p of people)assert(p.gold>1000&&p.food>440,p.nation+' 开局入库');
 }
 console.log(field,'13 nations free mode spawn and economy OK');
}
for(const field of ['tiger','seven']){
 const p=seat(0),q=seat(1);p.spot=1;q.spot=2;p.nation='ming';
 const r={opts:{field,size:5400,rich:1,tiles:Array(25).fill(0)},people:[p,q]};start(r);
 const ids=[];
 for(let i=0;i<100;i++){
 const id=++r.serial,k=i%8===0?'medic':i%3===0?'archer':'infantry',d=UT[k];
 let x=p.hq.x+i%10*20,y=p.hq.y+Math.floor(i/10)*20;
 if(!r.nav.free('player',x,y)){x=p.hq.x;y=p.hq.y}
 r.objects.set(id,{id,p,k,d,x,y,hp:d.hp,max:d.hp,cd:0,tier:1,xp:0,q:[],paid:[]});ids.push(id)}
 tick(r);
 const to=field==='tiger'?{x:5100,y:3200}:field==='seven'?{x:4320,y:2700}:{x:2600,y:1016};
 const t=performance.now();act(r,p,{op:'move',k:'move',ids,...to});const order=performance.now()-t;
 let ms=[];for(let i=0;i<24;i++){const t=performance.now();tick(r);ms.push(Math.round(performance.now()-t))}
 assert(ids.every(i=>r.objects.get(i).order));
 for(let i=0;i<1000;i++){
  tick(r);
  if(!ids.some(id=>r.objects.get(id)?.order))break;
 }
 const arrived=ids.filter(id=>{const u=r.objects.get(id);return u&&!u.order&&Math.hypot(u.x-to.x,u.y-to.y)<395&&r.nav.free('enemy',u.x,u.y)}).length;
 console.log(field,'arrived',arrived);
 assert.equal(arrived,100);
 console.log(field,'order',order.toFixed(1),'first ticks',ms.slice(0,7).join(' '),'max',Math.max(...ms),'moving',p.units.filter(u=>u.action==='move').length)
}