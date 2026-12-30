'use strict';
const assert=require('node:assert/strict');
const {UT,nations}=require('./realtime/realm-rules.json');
const ai=require('./realtime/formation.js');
const unit=(k,id=1)=>({k,id,tier:1,hp:UT[k].hp,x:100,y:100});
const roles={
 qin:'infantry',chu:'ge',qi:'infantry',yan:'bastion',zhao:'rider',wei:'wuzu',
 hanguo:'crossbow',hanchao:'yulin',tang:'modao',song:'shenbi',yuan:'rider',ming:'tengpai',qing:'cavalry'
};
for(const n of nations){
 const u=unit(roles[n]),allies=['infantry','pike','archer','cavalry'].map((k,i)=>unit(k,i+2));
 ai.drill(u,n,UT,visit=>allies.forEach(visit),0);
 assert(u.drill.formed&&Object.values(u.drill).some(x=>typeof x==='number'&&x!==1),n);
 if(n==='song'){
  assert(ai.volley(u,n,1));assert(!ai.volley(u,n,1.4));
 }
 ai.drill(u,n,UT,()=>{},1);
 assert(!u.drill.formed&&u.drill.guard===1&&u.drill.rate===1&&u.drill.hit===1&&u.drill.speed===1&&u.drill.recoil===1,n);
}
const medic=unit('medic'),hurt={hp:100,tier:3};
medic.tier=3;
assert.equal(ai.heal(medic,hurt,400),114);
assert.equal(ai.heal(medic,hurt,105),5);
assert(ai.triage(hurt,400)<ai.triage({hp:21,tier:1},100));
const bow=unit('archer'),enemy={x:140,y:100};
bow.cd=1;
for(const mode of ['move','attack','hold'])assert(!ai.evade(bow,enemy,UT.archer,1,mode,()=>true));
assert(!ai.evade(bow,enemy,UT.archer,1,'advance',()=>false));
assert(ai.evade(bow,enemy,UT.archer,1,'advance',()=>true).x<bow.x);
assert(!ai.evade(bow,enemy,UT.archer,1.2,'advance',()=>true));
console.log('13 formation bonuses, dispersion, triage, volleys, manual orders and obstacles OK');
