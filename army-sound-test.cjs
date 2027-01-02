const fs=require("fs"), assert=require("node:assert/strict");
const source=fs.readFileSync("game.js","utf8");
function simulate(n,zoom,off=false,mute=false){
 let hits=[],voices=[],soundOn=!mute,paused=false,volume=1,gameOver=false,duo=null,quality="high",game={time:0},cam={x:0,y:0,zoom},fieldWidth=800,H=390,UT={sword:{}},mix={},noiseSample={},audioCtx={state:"running"},document={hidden:false};
 const noteMelee=()=>false;
 const armyEars=new WeakMap(),rnd=x=>Math.abs(Math.sin(x)),clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),screenToWorld=()=>({y:0}),riverGap=()=>900,armyWash=(call,p,v)=>{if(call)voices.push(v)},burst=(...args)=>hits.push(args);
 const units=Array.from({length:n},()=>({k:"sword",hp:100,x:off?5000:200,y:100,hitUntil:30}));
 eval(source.slice(source.indexOf("function updateArmySound"),source.indexOf("function toast("))+";for(;game.time<10;game.time+=.11)updateArmySound(units)");
 return [hits.length,voices.length,voices[0]||0];
}
const close=simulate(50,1),far=simulate(50,.4);
assert.deepEqual(close,simulate(1000,1));assert(close[2]>far[2]);assert(close[1]>simulate(5,1)[1]);
for(const test of [simulate(50,1,true),simulate(50,1,false,true),simulate(2,1)])assert.deepEqual(test,[0,0,0]);
console.log({close,far});
