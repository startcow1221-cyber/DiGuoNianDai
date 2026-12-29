'use strict';
// WebSocket 保序。每条连接单独保留上次实际发送的可见数据，重连从完整快照开始。
// 仅坐标变化的行用 [id,x,y]。离开视野立即发出删除，不在客户端保留隐藏目标。
function pack(ws,frame){
 const prev=ws.lastFrame,rows=new Map(),changed=[],removed=[];
 const full=!prev||frame.t-prev.key>=30||frame.t<=prev.t;
 for(const row of frame.objects){
  const id=row[0],last=prev?.rows.get(id);
  rows.set(id,row);
  if(full)continue;
  if(!last||row.length!==last.length||row.some((value,i)=>i!==3&&i!==4&&
    value!==last[i]&&(!value||typeof value!=='object'||JSON.stringify(value)!==JSON.stringify(last[i])))){
   changed.push(row);
  }else if(row[3]!==last[3]||row[4]!==last[4])changed.push([id,row[3],row[4]]);
 }
 const state={t:frame.t,key:full?frame.t:prev.key,rows,fields:{}};
 const packet=full?frame:{t:frame.t,base:prev.t,objects:changed};
 for(const k of Object.keys(frame)){
  if(k==='objects'||k==='t')continue;
  const value=frame[k],sig=typeof value==='object'?JSON.stringify(value):value;
  state.fields[k]=sig;
  if(!full&&(k==='effects'?value.length:sig!==prev.fields[k]))packet[k]=value;
 }
 if(!full){
  for(const id of prev.rows.keys())if(!rows.has(id))removed.push(id);
  if(removed.length)packet.removed=removed;
 }
 ws.lastFrame=state;
 return packet;
}
module.exports={pack};
