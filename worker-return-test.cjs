'use strict';
// 不依赖打包或网络。用真实房间指令和游戏内的派工函数检查连续施工及复工。
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {seat,start,act,tick}=require('./realtime/realm.cjs');
function battle(field){
 const p=seat(0),q=seat(1);p.spot=1;q.spot=2;
 const r={people:[p,q],opts:{field,size:5400,rich:1,tiles:Array(25).fill(0)}};
 start(r);
 const w=p.units[0],mine=w.mine,{x,y}=p.hq;
 const order=(op,data={})=>act(r,p,{op,ids:[w.id],...data});
 const build=(dx=-128)=>order('build',{k:'house',x:x+dx,y});
 const until=(done,n=220)=>{
  for(let i=0;i<n&&!done();i++)tick(r);
  assert(done(),field+' exceeded '+n+' ticks');
 };
 return {r,p,w,mine,order,build,until};
}
for(const field of ['valley','realm','tiger','seven']){
 const {r,p,w,mine,order,build,until}=battle(field);
 build();const b=w.job;assert(b?.site,field+' house');
 until(()=>!b.site);assert.equal(w.mine,mine);assert(!w.job);
 until(()=>w.cargo>0);const load=w.cargo;
 b.hp-=15;order('fix',{id:b.id});assert.equal(w.job,b);
 until(()=>b.hp===b.max);
 assert.equal(w.mine,mine);assert.equal(w.cargo,load);
 const before=p.gold;until(()=>!w.cargo);assert(p.gold>=before+load);
 order('halt');assert(!w.mine);
 b.hp-=15;order('fix',{id:b.id});until(()=>!w.job);
 assert(w.mine?.stock>0&&p.known.has(w.mine.id));
 console.log(field,'resume original mine, carry and idle worker OK');
}
{
 const {p,w,mine,order,build,until}=battle('realm');
 build();build(128);
 const [a,b]=p.base.slice(1);assert(a?.site&&b?.site);
 until(()=>!a.site&&!b.site);assert.equal(w.mine,mine);
 const field=p.units.at(-1).mine;
 a.hp-=15;order('fix',{id:a.id});order('gather',{id:field.id,add:true});
 until(()=>!w.job);assert.equal(w.mine,field);
 a.hp-=10;order('fix',{id:a.id});order('halt');
 assert(!w.job&&!w.mine&&!w.returnMine);
}
{
 const {r,p,w,mine,order,build,until}=battle('realm');
 build();mine.stock=0;
 const silver=r.mines.find(n=>n.ore==='silver');
 p.known.set(silver.id,silver.stock);
 until(()=>!w.job);assert.equal(w.mine,silver);
 const b=p.base[1];b.hp-=15;order('fix',{id:b.id});
 silver.stock=0;until(()=>!w.job);
 assert.equal(w.mine.ore,'grain');
 b.hp-=15;w.cargo=7;w.goods='food';order('fix',{id:b.id});
 for(const n of r.mines)if(p.known.has(n.id))n.stock=0;
 until(()=>!w.job);assert(!w.mine);until(()=>!w.cargo);
 assert(!w.unloadOnly);
}
// 单机与旧双人均由主机执行 issue 和 finish，不加载浏览器资源。
const source=fs.readFileSync(__dirname+'/game.js','utf8');
const commands=source.slice(source.indexOf('function nextDeposit('),source.indexOf('function signal('));
for(const side of ['player','enemy']){
 const gold={x:120,y:30,node:'gold',ore:'copper',hp:1,stock:8};
 const food={x:20,y:20,node:'food',ore:'grain',hp:1,stock:8};
 const hidden={x:11,y:10,node:'gold',ore:'silver',hp:1,stock:12};
 const across={...hidden,x:600,discovered:{[side]:true}};
 const ctx={game:{buildings:[hidden,gold,food,across]},terrain:{river:()=>500},
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)};
 vm.runInNewContext(commands,ctx);
 const u={k:'worker',side,task:'gather',target:gold,x:10,y:10};
 const assign=(task,target,add=false)=>ctx.issue(u,{task,target},add);
 assign('build',{});assign('repair',{},true);ctx.finish(u);assert.equal(u.task,'repair');
 ctx.finish(u);assert.equal(u.target,gold);
 assign('build',{});gold.stock=0;ctx.finish(u);assert.equal(u.target,food);
 assign('idle');assign('build',{});ctx.finish(u);assert.equal(u.target,food);
 assign('build',{});assign('move',null,true);ctx.finish(u);assert.equal(u.task,'move');
 ctx.finish(u);assert.equal(u.task,'idle');
 food.stock=0;assign('build',{});ctx.finish(u);assert.equal(u.target,across);
 across.stock=0;assign('build',{});ctx.finish(u);assert.equal(u.task,'idle');
}
console.log('Queued work, explicit orders, depletion and both local sides OK');
