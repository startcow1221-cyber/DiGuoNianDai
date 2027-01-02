const {seat,config,start,tick}=require('./realtime/realm.cjs'),assert=require('assert/strict');
for(const size of [4200,5400,6600]){
 const p=seat(0),r={people:[p,seat(1,'normal')],opts:{field:'seven',mode:'free',tiles:Array(25).fill(0),size,rich:1}};
 const set=(op,v,i=0)=>config(r,p,{op,v,i});
 set('size',8);assert.equal(r.people.length,2);set('spot',7);set('spot',7,1);assert(!r.people[1].spot);
 set('mode','historic');set('origin',6);set('size',3);assert.equal(p.spot,6);assert.equal(r.people.length,7);assert.equal(new Set(r.people.map(q=>q.spot)).size,7);
 start(r);for(let j=0;j<40;j++)tick(r);
 assert([...r.mines,...r.posts].every(q=>r.nav.free('player',q.x,q.y)));console.log(size,'blocked',r.mines.filter(q=>!r.nav.free('player',q.x,q.y)),r.posts.filter(q=>!r.nav.free('player',q.x,q.y)));
 for(const q of r.people){
  let u={side:'player',x:q.hq.x,y:q.hq.y};
  for(let j=0;j<900;j++)r.nav.move(u,size/2,size/2,12);
  assert(Math.hypot(u.x-size/2,u.y-size/2)<25,'unreachable '+q.spot)
 }
 console.log('Seven routes OK')
}
const seven=require('./realtime/seven.js');
for(const size of [4200,5400,6600]){
 const m=seven({size});
 for(const x of m.spans){
  for(let d=-48;d<=48;d+=12)assert.equal(m.type(x+d,m.channel(x+d)),'grass');
  assert(!m.buildable(x,m.channel(x)))
 }
 console.log(size,m.spans.length,'crossings')
}
// 模拟房主调换历史席位后，客人断线重连、退出、新玩家接替再开战。
{
 const {attach,rooms}=require('./realtime/realm.cjs');
 class Client extends require('node:events'){
  constructor(name,token,code){
   super();this.readyState=1;this.bufferedAmount=0;attach(this);
   this.post({op:'enter',name,token:token.repeat(32),code});
  }
  post(m){this.emit('message',JSON.stringify(m),false)}
  send(raw){const m=JSON.parse(raw);if(m.lobby)this.room=m.lobby;assert(!m.fatal,m.fatal)}
  close(){this.readyState=3;this.emit('close')}
 }
 const host=new Client('Host','a'),code=host.room.code;
 host.post({op:'field',v:'seven'});host.post({op:'mode',v:'historic'});
 const guest=new Client('Guest','b',code);
 host.post({op:'origin',i:1,v:6});host.post({op:'team',i:1,v:'A'});
 guest.close();
 const back=new Client('Guest','b',code);
 assert.equal(back.room.people[1].spot,6);
 back.post({op:'leave'});
 for(const key of ['spot','nation','team'])assert.equal(host.room.people[1][key],back.room.people[1][key]);
 const next=new Client('Next','c',code);
 next.post({op:'ready'});host.post({op:'start'});
 assert(host.room.started);assert.equal(host.room.people[1].nation,'chu');
 assert.equal(new Set(host.room.people.map(p=>p.spot)).size,7);
 rooms.delete(code);
 console.log('Seven historic reconnect and seat replacement OK')
}
