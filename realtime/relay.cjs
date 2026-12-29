'use strict';
const {WebSocketServer,WebSocket}=require('ws');
const {randomBytes}=require('node:crypto');
const rooms=new Map();
const realm=require('./realm.cjs');
const now=()=>Date.now(), TTL=180000;
// Per-minute operational totals only. No room codes, tokens or game contents.
const stats={frames:0,bytes:0,maxBytes:0,skipped:0,resync:0,timeout:0,errors:0,closed:0,peakQueue:0,acks:0};
setInterval(()=>{
 if(service.clients.size||Object.values(stats).some(Boolean)){
  console.log(JSON.stringify({event:'relay-minute',clients:service.clients.size,...stats}));
  for(const key of Object.keys(stats))stats[key]=0;
 }
},60000).unref();
const service=new WebSocketServer({
 host:'127.0.0.1',port:18769,path:'/duo/live',maxPayload:768*1024,
 perMessageDeflate:{threshold:512,zlibDeflateOptions:{level:2},concurrencyLimit:6},
 verifyClient:({origin})=>['https://warlong.cyou','http://127.0.0.1:18782'].includes(origin)
});
function send(ws,data){
 if(ws?.readyState!==WebSocket.OPEN)return;
 if(ws.bufferedAmount>1024*1024){ws.terminate();return}
 ws.send(typeof data==='string'?data:JSON.stringify(data));
}
function notify(room){
 for(const seat of [room.host,room.guest]){
  const other=seat===room.host?room.guest:room.host;
  send(seat.socket,{type:'peer',protocol:other.protocol===2&&seat.protocol===2?2:1,online:!!other.socket,away:other.away,joined:!!other.token});
 }
}
function end(room,message){
 rooms.delete(room.id);
 for(const seat of [room.host,room.guest]){
  if(seat.socket){send(seat.socket,{type:'error',message});seat.socket.close(1000);seat.socket=null}
 }
}
function seat(){return {token:null,socket:null,away:false,last:now()}}
service.on('connection',ws=>{
 let room,me,peer,count=0,windowAt=now();
 ws.last=now();
 if(ws.protocol==='kingdoms-v1')return realm.attach(ws);
 function fail(message){send(ws,{type:'error',message});ws.close(1008)}
 ws.on('error',()=>{stats.errors++;ws.terminate()});
 ws.on('message',(raw,binary)=>{
  if(binary||ws.readyState!==WebSocket.OPEN)return ws.terminate();
  if(now()-windowAt>=1000){count=0;windowAt=now()}
  if(++count>70||(!me&&raw.length>512))return ws.terminate();
  let m;
  try{m=JSON.parse(raw.toString())}catch{return ws.terminate()}
  if(!m||typeof m.type!=='string')return ws.terminate();
  ws.last=now();
  if(!me){
   if(m.type!=='join'||typeof m.token!=='string'||!/^[a-f0-9]{32}$/.test(m.token))return fail('请重新进入房间');
   if(m.role==='host'&&!m.code){
    if(rooms.size>=32)return fail('房间已满，请稍后再试');
    room={id:randomBytes(6).toString('hex'),host:seat(),guest:seat()};
    rooms.set(room.id,room);
    room.host.token=m.token;
   }else room=rooms.get(m.code);
   if(!room)return fail('房间已结束，请重新邀请');
   const host=m.role==='host';
   const slot=host?room.host:room.guest;
   if(!host&&!slot.token&&m.token!==room.host.token)slot.token=m.token;
   if(slot.token!==m.token)return fail('席位已被占用');
   me=slot;peer=host?room.guest:room.host;
   me.protocol=m.protocol===2?2:1;
   const previous=me.socket;
   me.socket=ws;me.last=now();me.away=!!m.away;
   if(previous){send(previous,{type:'error',message:'已在另一个页面恢复'});previous.close(1000)}
   send(ws,{type:'ready',code:room.id});notify(room);return;
  }
  if(me.socket!==ws)return;
  me.last=now();
  if(m.type==='ping'){send(ws,{type:'pong',time:m.time});return}
  if(m.type==='away'){me.away=!!m.value;notify(room);return}
  if(m.type==='leave')return end(room,'对方已退出，本局结束');
  if(me===room.host&&m.type==='state'){
   stats.frames++;stats.bytes+=raw.length;stats.maxBytes=Math.max(stats.maxBytes,raw.length);
   if(!peer.socket)return;
   stats.peakQueue=Math.max(stats.peakQueue,peer.socket.bufferedAmount);
   if(peer.socket.bufferedAmount<96000)send(peer.socket,raw.toString());
   else{
    stats.skipped++;
    if(me.protocol===2&&peer.protocol===2)send(ws,{type:'sync',reset:true});
   }
  }else if(me===room.guest&&m.type==='sync'&&me.protocol===2&&peer.protocol===2){
   if(m.reset===true){stats.resync++;send(peer.socket,{type:'sync',reset:true})}
   else if(Number.isSafeInteger(m.seq)){stats.acks++;send(peer.socket,{type:'sync',seq:m.seq})}
  }else if(me===room.guest&&m.type==='orders'&&raw.length<65536){
   send(peer.socket,raw.toString());
  }
 });
 ws.on('close',()=>{
  stats.closed++;
  if(me&&me.socket===ws){me.socket=null;me.last=now();notify(room)}
 });
});
setInterval(()=>{
 for(const ws of service.clients)if(now()-ws.last>6000){stats.timeout++;ws.terminate()}
 for(const r of rooms.values())if([r.host,r.guest].some(s=>s.token&&!s.socket&&now()-s.last>TTL))end(r,'重连时间已过，请重新邀请');
},1000).unref();
