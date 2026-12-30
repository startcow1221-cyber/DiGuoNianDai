'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {seat,start,tick,act,config}=require('./realtime/realm.cjs');
const {profiles,UT,nations,buildingsByNation}=require('./realtime/realm-rules.json');
const fx=require('./realtime/realm-effects.cjs');
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="(nations\/[\w-]+\.js)"/g)];
const {Nations:roster,Troops}=vm.runInNewContext(scripts.map(m=>fs.readFileSync(m[1],'utf8')).join('\n')+'\n;({Nations,Troops})');
assert.deepEqual(UT,JSON.parse(JSON.stringify(Troops)),'兵种资料已改，请重新导出联机规则');
assert.deepEqual(nations,Object.keys(roster));
assert.equal(nations.length,13);
const room=()=>({people:[seat(0),seat(1)],opts:{field:'realm',rich:1,size:5400,tiles:Array(25).fill(0)}});
function run(r,n){while(n--)tick(r)}
let recruited=0;
for(const id of nations){
 const r=room(),[p,q]=r.people;p.spot=1;q.spot=5;
 config(r,p,{op:'nation',i:0,v:id});assert.equal(p.nation,id);
 config(r,q,{op:'nation',i:0,v:'invalid'});assert.equal(p.nation,id);
 config(r,p,{op:'nation',i:0,v:'invalid'});assert.equal(p.nation,id);
 assert.deepEqual(Object.values(profiles[id].camps).flat().sort(),['worker',...roster[id].troops].sort());
 assert.deepEqual(buildingsByNation[id],JSON.parse(JSON.stringify(roster[id].buildings)));
 start(r);p.gold=p.food=100000;
 const {x,y}=p.hq;
 const sites=['barracks','rangeCamp','stable','workshop','guild'];
 for(const [i,k] of sites.entries()){
  act(r,p,{op:'build',ids:[p.units[i].id],k,x:x+160+i%3*140,y:y-120+Math.floor(i/3)*160});
 }
 run(r,150);
 for(const k of sites)assert(p.base.some(b=>b.k===k&&!b.site),id+' '+k);
 for(const [camp,allowed] of Object.entries(profiles[id].camps)){
  assert.deepEqual([...profiles[id].botCamps[camp]].sort(),[...allowed].sort());
  const b=p.base.find(b=>b.k===camp);
  for(const k of Object.keys(UT)){
   const initial=[p.gold,p.food,p.pop];
   act(r,p,{op:'train',id:b.id,k});
   assert.equal(b.q.length,Number(allowed.includes(k)),[id,camp,k].join(' '));
   if(!b.q.length)continue;
   const paid=fx.cost(p,k);
   assert.equal(p.gold,initial[0]-paid.gold);
   act(r,p,{op:'cancel',id:b.id});assert.deepEqual([p.gold,p.food,p.pop],initial);
   act(r,p,{op:'train',id:b.id,k});run(r,135);
   const trained=p.units.find(u=>u.k===k&&u.id>12);
   assert(trained,id+' '+k);trained.hp=0;run(r,1);recruited++;
  }
 }
}
console.log(nations.length,'nations,',recruited,'legal recruitment paths, refunds and invalid choices OK');
// 让电脑在混合房间里实际建造、交战，检查生产的兵种和结算数据。
for(const offset of [0,5]){
 const r=room();r.people=Array.from({length:8},(_,i)=>({...seat(i,'hard'),nation:nations[i+offset],spot:i+1}));
 start(r);
 for(let i=0;i<1600&&!r.result;i++)tick(r);
 for(const p of r.people){
  assert(Number.isFinite(p.gold)&&Number.isFinite(p.food)&&p.gold>=0&&p.food>=0);
  for(const v of p.units){
   assert(Number.isFinite(v.hp+v.x+v.y+v.cd));
   assert(v.k==='worker'||roster[p.nation].troops.includes(v.k));
  }
 }
 assert(r.serial>100);console.log('8-seat simulation',offset,r.serial,'entities created');
}
// 同样的目标验证多发、重击、拒骑、辅助、视野和科技的实际结算。
function duel(a,k,b='qing',target='worker'){
 const r=room(),[p,q]=r.people;p.nation=a;q.nation=b;start(r);
 const unit=(owner,type,x)=>{
  const u=owner.units[0];
  Object.assign(u,{k:type,d:UT[type],x,y:2700,mine:null,hp:1000,max:1000});
  return u;
 };
 const u=unit(p,k,2650),v=unit(q,target,2690);
 return {r,p,q,u,v,unit};
}
{
 const {r,p,u,v}=duel('ming','sanyan');
 p.atk=1;tick(r);
 assert.equal(u.k,'sanyan');assert(Math.abs(1000-v.hp-46*3*1.2)<1e-6);
}
{
 const {r,u,v}=duel('qing','bayala');
 tick(r);assert(Math.abs(1000-v.hp-52*2.3)<1e-6);assert.equal(u.action,'press');
 u.cd=0;tick(r);assert(Math.abs(1000-v.hp-52*3.3)<1e-6);
}
{
 const {r,u,v}=duel('tang','modao','yuan','qiexue');
 tick(r);assert(Math.abs(v.hp-(1000-47*2*100/(100+UT.qiexue.armor)))<1e-6);
}
// 一级、无科技。按兵种定位核对首击下限，骑兵有助跑，火铳对付穿重甲的盾兵。
const signatures={
 qin:['heavybow','guard',140],chu:['chuVolley','worker',58],qi:['jiji','worker',108],
 yan:['bastion','cavalry',55],zhao:['border','worker',47],wei:['wuzu','worker',54],
 hanguo:['juezhang','worker',159],hanchao:['yulin','worker',140],tang:['xuanjia','worker',205],
 song:['zhentian','worker',130],yuan:['chong','guard',113],ming:['shenji','guard',166],qing:['niaoqiang','guard',133]
};
for(const nation of nations){
 const [k,target,min]=signatures[nation],{r,u,v}=duel(nation,k,'qing',target);
 assert(roster[nation].troops.includes(k));
 if(u.d.charge){u.run=100;u.lastRun=r.clock}
 tick(r);
 assert(1000-v.hp>=min,nation+' '+k+' 首击伤害 '+(1000-v.hp));
 if(u.d.gun||u.d.bomb){
  const hp=v.hp;
  run(r,15);
  assert.equal(v.hp,hp,k+' 装填期间不应再次开火');
 }
}
console.log(nations.length,'signature attacks and gun reloads OK');
for(const target of ['wuzu','infantry']){
 const {r,v}=duel('ming','langxian','wei',target);
 tick(r);assert.equal(!!v.slow,target==='infantry');
}
{
 const {r,p,u}=duel('yuan','siege');
 const helper=p.units[1];
 Object.assign(helper,{x:u.x,y:u.y,k:'huihui',d:UT.huihui,mine:null});
 u.cd=1;tick(r);assert.equal(u.cd,.875);
}
{
 const {r,p,q,u,v}=duel('chu','archer');
 v.x=3000;u.hold=true;r.opts.tiles[12]=1;
 u.x=2650;run(r,20);assert(!q.seen.has(u.id));
 v.x=u.x+100;tick(r);assert(q.seen.has(u.id));
}
{
 const {r,p,u}=duel('hanchao','tuntian');
 const food=p.food;tick(r);assert(Math.abs(p.food-food-.025)<1e-6);
}
console.log('nation effects OK');
