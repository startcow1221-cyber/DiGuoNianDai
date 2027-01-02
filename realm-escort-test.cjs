'use strict';
// 仅在内存推进房间，不开端口。命令经实际 act、tick 和联机视野处理。
const assert=require('node:assert/strict');
const {seat,start,tick,act}=require('./realtime/realm.cjs');
const {UT,nations}=require('./realtime/realm-rules.json');
const march=require('./realtime/march-controller.js');

function fixture(nation='ming'){
 const p=seat(0),q=seat(1);
 p.spot=1;p.nation=nation;q.spot=2;
 const r={opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)},people:[p,q]};
 start(r);
 const spawn=(owner,k,x,y)=>{
  const d=UT[k],id=++r.serial;
  const u={id,p:owner,k,d,x,y,hp:d.hp,max:d.hp,base:d.hp,cd:0,tier:1,xp:0,action:'idle',q:[],paid:[]};
  r.objects.set(id,u);return u;
 };
 const run=n=>{while(n--)tick(r)};
 const order=(list,m)=>act(r,p,{ids:list.map(u=>u.id),...m});
 return {spawn,run,order,p,q};
}
// 联机治疗事件只发给看得到交战单位的玩家，治疗量不能超过缺口。
for(const compact of [true,false]){
 const {spawn,run,p,q}=fixture();
 const med=spawn(p,'medic',1400,1600),guard=spawn(p,'infantry',1440,1600);
 const watch=player=>{
  const events=[];
  player.ws={readyState:1,compact,bufferedAmount:0,send(data){
   events.push(...(JSON.parse(data).frame?.effects||[]).filter(e=>e[4]==='dress'));
  }};
  return events;
 };
 const own=watch(p),enemy=watch(q);
 for(const [tier,hp] of [[1,19],[2,38],[3,76],[3,5]]){
  med.tier=tier;med.cd=0;guard.hp=guard.max-hp;
  run(2);
  assert.equal(guard.hp,guard.max);
  assert.deepEqual(own.shift(),[med.id,guard.id,1440,1600,'dress',hp]);
 }
 run(18);assert.equal(own.length,0);assert.equal(enemy.length,0);
}
// 军医最先被选中，盾兵、弓手、支援分别编队。前进、折返及巡逻回程检查方向。
for(const nation of nations){
 const {spawn,run,order,p}=fixture(nation);
 const med=spawn(p,'medic',1700,2000),bow=spawn(p,'archer',1700,2020),guard=spawn(p,'infantry',1700,1980);
 const units=[med,bow,guard];run(1);
 order(units,{op:'move',x:2200,y:2000,k:'move'});
 assert(guard.order.x>med.order.x,nation);
 order(units,{op:'move',x:1850,y:2000,k:'advance',add:true});
 assert(guard.pending[0].order.x<med.pending[0].order.x,nation);
 for(let t=0;t<60;t++){run(1);assert(med.x<guard.x,nation+' 军医冲到了盾兵前面')}
 run(160);
 assert(units.every(u=>!u.order&&!u.pending.length),nation+' 追加命令没有完成');
 assert(guard.x<med.x,nation+' 折返没有转向');
 order(units,{op:'move',x:2200,y:2000,k:'patrol'});
 assert(guard.order.x>med.order.x&&guard.order.back.x<med.order.back.x);
 run(90);assert(units.every(u=>u.order?.kind==='patrol'&&u.order.x<2000),nation+' 巡逻回程');
 order(units,{op:'halt',k:'hold'});assert(units.every(u=>u.hold&&!u.order));
}
for(const direct of [true,false]){
 const {spawn,run,order,p,q}=fixture();
 const med=spawn(p,'medic',1600,1800),guard=spawn(p,'infantry',1630,1800),bow=spawn(p,'archer',1610,1820);
 const foe=spawn(q,'worker',1920,1800);
 foe.hp=foe.max=1e5;
 run(1);
 guard.hp=50;bow.hp=70;
 order([med,guard,bow],direct?{op:'attack',id:foe.id}:{op:'move',k:'advance',x:2400,y:1800});
 run(1);assert.equal(guard.hp,69,'优先治疗重伤兵');assert.equal(bow.hp,70);
 run(95);
 assert(foe.hp<foe.max,'前排应主动攻击');
 assert(guard.x-med.x>40&&guard.x-med.x<UT.medic.range,'军医应留在前排后方治疗');
 assert(med.x<foe.x-90);
 order([med],{op:'attack',id:foe.id});const x=med.x;run(8);assert.equal(med.x,x,'单独军医不能突击');
}
// 复现明军 49 人混编。支援先选，远程和近战后选。
{
 const {spawn,run,order,p}=fixture();
 const list=(count,k)=>Array.from({length:count},(_,i)=>spawn(p,k,1500+Math.floor(i/7)*12,2300+i%7*12));
 const rear=[...list(7,'medic'),...list(4,'drummer')],front=[...list(9,'tengpai'),...list(12,'pike')];
 const units=[...rear,...list(17,'shenji'),...front];
 run(1);order(units,{op:'move',k:'advance',x:2420,y:2336});
 assert.equal(new Set(units.map(u=>u.order.x+','+u.order.y)).size,49);
 const gap=()=>Math.max(...front.map(u=>u.x))-Math.max(...rear.map(u=>u.x));
 for(let i=0;i<100;i++){run(1);assert(gap()>0,'行军中支援超过前沿')}
 run(180);
 assert(units.every(u=>!u.order),'混编推进后应抵达各自站位');
 assert(gap()>100,'支援没有留在队伍后方');
}
// 两排军医随行两千余格。在进入战斗前让前列负伤，检查军医能否从队尾赶上。
{
 const {spawn,run,order,p,q}=fixture();
 let i=0;
 const list=(count,k)=>Array.from({length:count},()=>spawn(p,k,1500+Math.floor(i/10)*12,2350+i++%10*12));
 const medics=list(14,'medic'),support=[...medics,...list(8,'drummer')];
 const front=[...list(18,'tengpai'),...list(24,'pike')];
 const units=[...support,...list(34,'shenji'),...front];
 const foe=spawn(q,'worker',3650,2420);foe.hp=foe.max=1e8;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 run(1);order(units,{op:'move',k:'advance',x:4200,y:2420});
 run(120);
 for(const u of front)u.hp=1;
 run(80);
 assert(front.every(u=>u.hp>1),'行军中的伤兵没得到救治');
 for(let t=0;t<300;t++){
  run(1);
  assert(medics.every(u=>u.x<foe.x-90),'军医冲到交战前沿');
 }
 assert(foe.hp<foe.max&&front.every(u=>u.hp===u.max),'接敌后治疗中断');
 assert(front.every(u=>medics.some(m=>distance(u,m)<m.d.range)),'军医无法覆盖前列');
 assert(support.every(u=>support.every(v=>v===u||distance(u,v)>8)),'多排支援重叠');
}
// 单机和旧双人实际使用的发令、重连存档与快照函数。
{
 const fs=require('node:fs'),vm=require('node:vm');
 const js=fs.readFileSync(__dirname+'/game.js','utf8');
 const part=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)+1));
 const units=['infantry','archer','medic'].map((k,i)=>({id:i+1,k,x:0,y:i*10,hp:90}));
 const game={units,buildings:[],fallen:[]};
 const host=vm.createContext({game,UT,MarchController:march,duel:()=>false,sendAlly:()=>false,
  troopIds:()=>[],factionOf:()=>'ming',nav:{sync(){},free:()=>true},terrain:{type:()=>'grass',river:()=>-1}});
 vm.runInContext(part('function execute(u,order)','function finish(u)')+
  part('function cmdMove(','function cmdGather(')+part('function encodeBattle()','function saveSeat(')+
  part('function copyFrame(data)','function readFrame(')+part('const unitCols=','function packLive('),host);
 host.cmdMove(units,800,10,'advance');host.cmdMove(units,0,0,'patrol',true);
 assert(!JSON.stringify(host.copyFrame(game)).includes('squad'));
 const row=vm.runInContext('unitRow(game.units[0])',host);
 assert(!JSON.stringify(row).includes('squad'));
 const [a,b,m]=host.decodeBattle(JSON.parse(JSON.stringify(host.encodeBattle()))).units;
 assert.equal(m.squad.g.fighters[0].u,a);
 assert(m.orders[0].back.squad);
 assert(march.escort(m.squad,1,{x:200,y:10},true).x<a.x);
 a.hp=0;b.squad=null;
 assert(march.escort(m.squad,2,{x:200,y:10},true).stop);
}
console.log('混编行军、转向、巡逻、军医掩护与治疗通过',nations.length);
// 逼近后排的骑兵由枪兵拦截，军医后撤，手动移动立即终止临时掩护。
{
 const {spawn,run,order,p,q}=fixture();
 const m=spawn(p,'medic',1500,1500),s=spawn(p,'pike',1500,1550),v=spawn(q,'cavalry',1575,1500);
 run(1);assert(m.x<1500);assert.equal(s.rescue?.target,v);
 order([s,m],{op:'move',k:'move',x:1200,y:1500});
 run(2);assert(!s.rescue&&s.x<1500&&m.x<1500);
}
// 友方前排牵制时骑兵绕到弓手侧翼，警戒令优先于侧击。
{
 const {spawn,run,order,p,q}=fixture();
 const c=spawn(p,'cavalry',1500,1700);
 spawn(p,'infantry',1570,1700);spawn(q,'infantry',1620,1700);
 const a=spawn(q,'archer',1740,1700);
 run(1);order([c],{op:'move',k:'advance',x:1900,y:1700});run(1);
 assert.equal(c.wing?.target,a);assert(Math.abs(c.y-1700)>1);
 order([c],{op:'halt',k:'hold'});const x=c.x;run(2);
 assert(!c.wing&&c.x===x);
}
