'use strict';
// 仅在本地内存注入超额兵力，不改变正式房间人口上限。
const assert=require('node:assert/strict');
const {seat,start,tick,act}=require('./realtime/realm.cjs');
const {UT}=require('./realtime/realm-rules.json');
for(const [seats,pop] of [[2,300],[2,1000],[8,120]]){
 const people=Array.from({length:seats},(_,i)=>({...seat(i),kind:'human',spot:i+1,nation:i%2?'ming':'qin'}));
 const r={opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)},people};
 start(r);
 const groups=[],types=['infantry','pike','archer','infantry','cavalry','medic','guard','archer'];
 for(const [i,p] of people.entries()){
  const ids=[],side=i%2?1:-1;
  let left=pop-p.units.reduce((s,u)=>s+u.d.pop,0);
  while(left>0){
   const j=ids.length,k=UT[types[j%8]].pop<=left?types[j%8]:'infantry',d=UT[k];
   const id=++r.serial,x=2700+side*(115+Math.floor(j/22)*22),y=2700+(j%22-10)*20+(Math.floor(i/2)-(seats/2-1)/2)*400;
   r.objects.set(id,{id,p,k,d,x,y,hp:d.hp,max:d.hp,base:d.hp,cd:0,tier:1,xp:0,action:'idle',q:[],paid:[]});
   ids.push(id);left-=d.pop;
  }
  groups.push({op:'move',k:'advance',ids,x:2700-side*220,y:2700+(Math.floor(i/2)-(seats/2-1)/2)*400});
  p.ws={compact:true,readyState:1,bufferedAmount:0,send(){}};
 }
 tick(r);
 for(const [i,p] of people.entries()){
  assert.equal(p.pop,pop);act(r,p,groups[i]);
 }
 const times=[];
 for(let i=0;i<90;i++){const t=performance.now();tick(r);times.push(performance.now()-t)}
 times.sort((a,b)=>a-b);
 const kills=people.reduce((s,p)=>s+p.kills,0);
 assert(kills>0);
 console.log({seats,pop,kills,median:times[45].toFixed(1),p95:times[85].toFixed(1),max:times[89].toFixed(1)});
}
