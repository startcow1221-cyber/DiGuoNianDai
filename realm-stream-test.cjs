'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {pack}=require('./realtime/realm-stream.cjs');
const {seat,start,tick}=require('./realtime/realm.cjs');
const decoder=vm.runInNewContext(fs.readFileSync('realm.js','utf8')+'\nrealmDecoder');
const wire=x=>JSON.parse(JSON.stringify(x));
const ws={},decode=decoder();
let total=0,original=0;
// 用真解码器回放队列变化、视野变化和积压跳帧，不得重复播放旧特效。
for(let t=0;t<80;t++){
 if(t===8||t===9)continue;
 const objects=[[1,0,'worker',t,21,80,80,1,'move',1],[2,0,'hq',310,410,2600,2600,1,'idle',1,1,'worker',t/10,['worker'],null,null]];
 if(t<12||t>=35)objects.push([3,1,'shenji',150,30,t>20?93:118,118,1,'idle',1]);
 const frame={t,objects,effects:t===6?[[3,1,6,21,'attack']]:[],gold:Math.floor(t/3),offers:t===4?[1]:[],
  mines:[[1,'grain',50,100,t<40?500:400]],posts:[[null,0,2,0,0]]};
 const packet=pack(ws,frame),state=decode(wire(packet));
 if(t===0||t===30||t===60)assert.equal(packet.base,undefined);
 else assert.equal(packet.objects[0].length,3);
 if(t===12)assert.deepEqual(packet.removed,[3]);
 for(const key of Object.keys(frame))assert.deepEqual(wire(state[key]),frame[key]);
 total+=JSON.stringify(packet).length;original+=JSON.stringify(frame).length;
}
assert(total<original);
assert.equal(decoder()({t:4,base:3,objects:[]}),null);
const p=seat(0),q=seat(1);
const client=compact=>({compact,readyState:1,bufferedAmount:0,frames:[],send(msg){const {frame}=JSON.parse(msg);if(frame)this.frames.push(frame)}});
p.ws=client(true);q.ws=client(false);
const r={people:[p,q],opts:{field:'realm',size:5400,rich:1,tiles:Array(25).fill(0)}};
start(r);
for(let i=0;i<20;i++)tick(r);
assert.equal(p.ws.frames.length,21);assert.equal(q.ws.frames.length,11);
assert(q.ws.frames.every(f=>f.base==null&&f.mines&&f.posts));
p.ws.bufferedAmount=90000;tick(r);tick(r);p.ws.bufferedAmount=0;tick(r);
assert.equal(p.ws.frames.at(-1).base,20);
p.ws=client(true);tick(r);assert.equal(p.ws.frames[0].base,undefined);
console.log('stream round trip, visibility, effects, legacy, backpressure, reconnect OK');
