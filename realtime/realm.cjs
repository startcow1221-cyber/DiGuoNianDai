'use strict';
// 群雄会战。房间时钟、库存、可见性、伤害、外交均由服务器裁决。
const morale=require('./morale.js');
const tactics=require('./formation.js');
const Cavalry=require('./cavalry.js');
const crypto=require('node:crypto');
const {UT,buildingsByNation:BT,deposits,nations}=require('./realm-rules.json');
const {riverValley,battlefieldNav,separateTroops,troopRadius,layout}=require('./valley.cjs');
const {WORLD_W,WORLD_H,TW,TH}=layout;
const fort=require('./fort.cjs');
const sevenLand=require('./seven.js');
const origins=['qin','zhao','yan','qi','wei','chu','hanguo'];
const capacity=field=>field==='valley'?2:field==='seven'?7:8;
const Maps=require('./maps.js');
const slots=r=>r.opts.scene?Maps.starts(r.opts.scene).length:capacity(r.opts.field);
const width=r=>r.opts.scene?Maps.sizes[r.opts.scene.base][0]:r.fort?6400:r.opts.field==='valley'?WORLD_W:r.opts.size,height=r=>r.opts.scene?Maps.sizes[r.opts.scene.base][1]:r.fort?4800:r.opts.field==='valley'?WORLD_H:r.opts.size;
const rooms=new Map(),bots=['easy','normal','hard'],teams=['N','A','B'];
const fx=require('./realm-effects.cjs');
const {pack}=require('./realm-stream.cjs');
const march=require('./march-controller.js');
const dist=(a,b)=>Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2);
const send=(s,m)=>{if(s?.readyState===1&&s.bufferedAmount<150000)s.send(JSON.stringify(m))};
const tell=(p,text)=>send(p.ws,{text});
const alive=p=>p&&!p.eliminated&&(p.lastBuildingWins||p.hq?.hp>0);
const ceasefire=r=>r.clock<(r.opts.truce||0);
const friendly=(a,b)=>a===b||a.team!=='N'&&a.team===b.team;
function seat(i,kind='human'){
 return {i,kind,nation:nations[i%2],team:'N',ready:false,token:null,ws:null};
}
function broadcast(r,m){for(const p of r.people)send(p.ws,m)}
function lobby(r){
 const taken=new Set(r.people.map(p=>p.color).filter(Number.isInteger));
 const available=Array.from({length:8},(_,i)=>i).filter(i=>!taken.has(i));
 const automatic=new Map();
 for(const p of r.people){
  if(p.color==null&&available.includes(p.i))automatic.set(p.i,available.splice(available.indexOf(p.i),1)[0]);
 }
 for(const p of r.people)if(p.color==null&&!automatic.has(p.i))automatic.set(p.i,available.shift());
 const people=r.people.map(p=>({i:p.i,spot:p.spot||0,color:p.color??automatic.get(p.i),colorChoice:p.color??-1,kind:p.kind,nation:p.nation,team:p.team,name:p.name,online:!!p.ws,ready:p.ready,dead:!!r.started&&!alive(p)}));
 const snapshot={code:r.code,people,opts:r.opts,started:r.started,result:r.result};
 if(!r.opts.scene)return broadcast(r,{lobby:snapshot});
 // Send each scene once per connection, including a fresh copy after reconnect.
 for(const {ws} of r.people)if(ws?.readyState===1&&ws.bufferedAmount<150000){
  const opts=ws.lastScene===r.opts.scene?{...r.opts,scene:undefined,sameScene:true}:r.opts;
  send(ws,{lobby:{...snapshot,opts}});ws.lastScene=r.opts.scene
 }
}
function invalid(r){return r.people.every(p=>friendly(p,r.people[0]))}
function config(r,p,m){
 const host=p.i===0;
 const historic=r.opts.field==='seven'&&r.opts.mode==='historic';
 if(m.op==='scene'){
  if(!host)return;
  if(r.mapAt&&Date.now()-r.mapAt<1000)return tell(p,'请稍后切换地图');
  r.mapAt=Date.now();
  let t;try{t=Maps.prepare(m.v)}catch(e){return tell(p,'无法载入地图，请检查出生点、地形与资源')}
  const scene=t.custom;
  if(Maps.starts(scene).length<r.people.length)return tell(p,'请先减少房间人数');
  r.opts.scene=scene;r.opts.field=Maps.sizes[scene.base][2];r.opts.mode='free';
  for(const q of r.people){q.ready=false;q.spot=0}
  return lobby(r)
 }
 if(r.opts.scene&&['map','tile','mode'].includes(m.op))return;
 if(host&&r.opts.field==='seven'&&m.op==='mode'&&['free','historic'].includes(m.v)){
  r.opts.mode=m.v;
  if(m.v==='historic')while(r.people.length<7)r.people.push(seat(r.people.length,'normal'));
  for(const q of r.people){
   q.spot=m.v==='historic'?q.i+1:0;
   if(q.spot)q.nation=origins[q.i];
   q.ready=false
  }
  return lobby(r)
 }
 if(historic){
  if(['size','nation','spot'].includes(m.op))return;
  if(m.op==='origin'&&host&&Number.isInteger(m.i)&&Number.isInteger(m.v)){
   const q=r.people[m.i],other=r.people.find(v=>v.spot===m.v);
   if(q&&other){
    [q.spot,other.spot]=[other.spot,q.spot];
    for(const v of r.people){v.nation=origins[v.spot-1];v.ready=false}
   }
   return lobby(r)
  }
 }
 if(m.op==='color'){
  const q=r.people[m.i];
  if(!q||(q!==p&&!(host&&bots.includes(q.kind))))return;
  if(!Number.isInteger(m.v)||m.v< -1||m.v>7)return;
  if(m.v>=0&&r.people.some(v=>v!==q&&v.color===m.v)){
   tell(p,'这个颜色已有玩家选择');return lobby(r);
  }
  q.color=m.v<0?null:m.v;
  q.ready=false;
  return lobby(r);
 }
 if(m.op==='spot'){
  const q=Number.isInteger(m.i)&&r.people[m.i];
  if(!q||q!==p&&(!host||q.kind==='human')||!Number.isInteger(m.v)||m.v<0||m.v>(slots(r)))return;
  if(m.v&&r.people.some(t=>t!==q&&t.spot===m.v)){tell(p,'该出生点已被占用');return lobby(r)}
  q.spot=m.v;
  for(const t of r.people)t.ready=false;
  return lobby(r);
 }
 if(m.op==='rename')return rename(r,p,m.name);
 if(m.op==='ready'&&!host)p.ready=!p.ready;
 else if(m.op==='nation'&&nations.includes(m.v)&&Number.isInteger(m.i)){
  const q=r.people[m.i];if(!q||q!==p&&(!host||q.kind==='human'))return;
  q.nation=m.v;q.ready=false;
 }else if(!host)return;
 else if(m.op==='start'){
  if(invalid(r))return tell(p,'至少保留两个敌对势力');
  if(r.people.some(q=>q.kind==='human'&&(!q.ws||q.i&&!q.ready)))return tell(p,'还有真人席位未加入或未准备');
  start(r);return;
 }else{
  if(m.op==='tile'&&r.opts.field!=='realm'||m.op==='map'&&['valley','tiger'].includes(r.opts.field))return;
  if(m.op==='field'&&['valley','realm','tiger','seven'].includes(m.v)){
   if(m.v==='valley'&&r.people.length>2){tell(p,historic?'请先切换自由模式，再调至两席':'双桥河谷限两人，请先调至两席');return lobby(r)}
   if(m.v==='seven'&&r.people.length>7){tell(p,'七雄争霸限七人，请先调至七席');return lobby(r)}
   delete r.opts.scene;r.opts.field=m.v;r.opts.mode='free';for(const q of r.people)q.spot=0;
  }else if(m.op==='size'&&Number.isInteger(m.v)&&m.v>=2&&m.v<=(slots(r))){
   if(r.people.slice(m.v).some(q=>q.token))return tell(p,'请先让末尾席位的玩家离房');
   r.people.length=Math.min(m.v,r.people.length);
   while(r.people.length<m.v)r.people.push(seat(r.people.length,'normal'));
  }else if(m.op==='password'){
   if(typeof m.v!=='string'||(m.v!==''&&!/^[A-Za-z0-9]{4,16}$/.test(m.v)))return tell(p,'密码须为 4–16 位英文字母或数字');
   r.password=m.v;
   r.opts.locked=!!r.password;
  }
  else if(m.op==='truce'&&[0,300,600].includes(m.v))r.opts.truce=m.v;
  else if(m.op==='victory'&&['hq','buildings'].includes(m.v))r.opts.victory=m.v;
  else if(m.op==='team'&&Number.isInteger(m.i)&&teams.includes(m.v)&&r.people[m.i])r.people[m.i].team=m.v;
  else if(m.op==='kind'&&Number.isInteger(m.i)&&m.i>0&&['human',...bots].includes(m.v)&&r.people[m.i]){
   if(r.people[m.i].token)return tell(p,'此席位已有玩家');
   if(!historic)r.people[m.i].spot=0;r.people[m.i].kind=m.v;r.people[m.i].name=null;
  }else if(m.op==='map'&&[4200,5400,6600].includes(m.v))r.opts.size=m.v;
  else if(m.op==='rich'&&[1,1.5,2].includes(m.v))r.opts.rich=m.v;
  else if(m.op==='tile'&&Number.isInteger(m.i)&&m.i>=0&&m.i<25)r.opts.tiles[m.i]=(r.opts.tiles[m.i]+1)%3;
  else return;
  for(const q of r.people)q.ready=false;
 }
 lobby(r);
}
function create(r,p,k,x,y,building=false){
 const d=building?BT[p.nation][k]:UT[k],hp=Math.round(d.hp*(d.cat==='def'?fx.profile(p).bonus.fort||1:fx.gift(p,k,'hp')));
 const u={id:++r.serial,p,k,x,y,hp,max:hp,base:hp,building,d,tier:1,xp:0,cd:0,action:'idle',q:[],paid:[],time:0,guard:1};
 if(r.nav&&!building&&!r.nav.free('player',x,y)){
  for(let a=0;a<32;a++){
   const nx=x+Math.cos(a*2.4)*(18+a*4),ny=y+Math.sin(a*2.4)*(18+a*4);
   if(r.nav.free('player',nx,ny)){u.x=nx;u.y=ny;break}
  }
 }
 r.objects.set(u.id,u);return u;
}
function start(r){
 const valley=r.opts.field==='valley',scene=r.opts.scene,custom=scene&&Maps.land(scene);
 const starts=scene&&Maps.starts(scene);
 if(custom)r.opts.size=width(r);
 if(valley){
  r.land=custom||riverValley();r.nav=battlefieldNav(WORLD_W,WORLD_H,r.land);r.nav.sync([]);
 }
 r.posts=(valley?[...layout.posts,...r.land.bridges.map(y=>({kind:'bridge',x:r.land.river(y),y,duration:8}))]:
 Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4,l=r.opts.size;
 return {kind:i%2?'food':'mine',duration:6,x:Math.round(l*(.5+.153*Math.cos(a))),y:Math.round(l*(.5+.153*Math.sin(a)))}
 })).map(v=>({...v,progress:0,stock:v.kind==='bridge'?600:1200}));
 if(r.opts.field==="tiger")fort.setup(r,custom);
 if(r.opts.field==='seven'){
  r.land=custom||sevenLand(r.opts);r.nav=battlefieldNav(r.opts.size,r.opts.size,r.land);r.nav.sync([]);
  r.posts=r.land.posts.map(p=>({...p,progress:0,stock:1200}))
 }
 if(custom&&!r.nav){
  r.land=custom;r.nav=battlefieldNav(width(r),height(r),custom);r.nav.sync([]);
  r.posts=scene.items.filter(o=>o.k==='烽台').map(({x,y})=>({x,y,kind:'watch',duration:6,progress:0,stock:1200}))
 }
 const free=Array.from({length:slots(r)},(_,i)=>i+1).filter(i=>!r.people.some(p=>p.spot===i));
 for(const p of r.people)if(!p.spot)p.spot=free.splice(crypto.randomInt(free.length),1)[0];
 for(const q of r.people)if(q.kind!=='human'){q.name=unique(r,'Bot'+String.fromCharCode(65+q.i))}
 r.started=true;r.clock=0;r.serial=0;r.objects=new Map();r.mines=[];r.treaties=[];r.group=0;r.effects=[];
 const l=r.opts.size,c=l/2;
 const node=(ore,x,y)=>r.mines.push({id:r.mines.length+1,ore,x:Math.round(x),y:Math.round(y),stock:deposits[ore].stock*r.opts.rich});
 if(scene)for(const o of scene.items)if(Maps.ores[o.k])r.mines.push({id:r.mines.length+1,ore:Maps.ores[o.k],x:o.x,y:o.y,stock:Math.round(o.amount*r.opts.rich)});
 // 环形等距出生。内圈富矿与中央金脉可争夺，外圈有各自的基础矿田。
 for(const p of r.people){
  const a=r.fort?(p.spot<=4?Math.PI:0):Math.PI*2*(p.spot-1)/(slots(r))+Math.PI,dx=Math.cos(a),dy=Math.sin(a);
  const [,gx,gy]=(p.spot===1?layout.PLAYER_BASE:layout.ENEMY_BASE)[0];
  const [sx,sy]=r.fort?r.land.starts[p.spot-1]:[];const spawn=starts?.[p.spot-1];const x=spawn?spawn.x:r.fort?sx:valley?(gx+.5)*TW:Math.round(c+dx*l*.398),y=spawn?spawn.y:r.fort?sy:valley?(gy+.85)*TH:Math.round(c+dy*l*.398);
  Object.assign(p,{gold:1000,food:440,goldPool:1800,foodPool:1800,kills:0,known:new Map(),seen:new Set(),aiAt:0,attackAt:0,pop:5,cap:10});
  if(p.hell){p.gold+=450;p.food+=180}
  p.lastBuildingWins=r.opts.victory==="buildings";p.eliminated=false;
  p.hq=create(r,p,'hq',x,y,true);
  const first=r.mines.length;
  if(scene){
   const nearby=r.mines.slice().sort((a,b)=>dist(a,p.hq)-dist(b,p.hq));
   p.initial=[nearby.find(n=>goods(n)==='gold'),nearby.find(n=>goods(n)==='food')];
  }else if(r.fort){
   node('copper',x,y-215);node('grain',x,y+215);node('silver',x-dx*730,y+70);node('harvest',x-dx*960,y+170)
  }else if(valley){
   for(const n of layout.RESOURCE_NODES)if((n.gx<13)===(p.spot===1))node(n.ore,(n.gx+.5)*TW,(n.gy+.85)*TH);
  }else{
  node('copper',x-dy*220,y+dx*220);node('grain',x+dy*220,y-dx*220);
  node('silver',c+dx*l*.235,c+dy*l*.235);
  node('harvest',c+Math.cos(a+Math.PI/(slots(r)))*l*.29,c+Math.sin(a+Math.PI/(slots(r)))*l*.29);
  }
  for(let j=0;j<5;j++){
   const w=create(r,p,'worker',x-dx*86+dy*(j-2)*25,y-dy*86-dx*(j-2)*25);
   w.mine=scene?(p.initial[j<3?0:1]||p.initial[0]||p.initial[1]):r.mines[first+(j<3?0:1)];
  }
 }
 if(!scene){if(r.fort){for(const sign of [-1,1]){node('gold',3200+sign*385,2400);node('gold',3200+sign*495,4020);node('silver',3200+sign*740,3770)}}
 else if(r.land?.seven){for(let i=0;i<7;i++){const a=Math.PI+(i+.5)*Math.PI*2/7;node('gold',c+Math.cos(a)*l*.102,c+Math.sin(a)*l*.102)}}
 else if(!valley){node('gold',c,c);for(let i=0;i<4;i++)node('gold',c+Math.cos(i*Math.PI/2)*360,c+Math.sin(i*Math.PI/2)*360);}
 }
 sweep(r);lobby(r);frames(r);
}
const goods=n=>['harvest','grain'].includes(n.ore)?'food':'gold';
const recruits=(p,b)=>fx.profile(p).camps[b.k];
const buildKeys=Object.keys(BT.qin).filter(k=>BT.qin[k].cat);
function price(p,cost){
 if(p.gold<cost.gold||p.food<(cost.food||0))return false;
 p.gold-=cost.gold;p.food-=cost.food||0;return true;
}
function train(p,b,k){
 if(!b||b.p!==p||b.hp<=0||!b.building||b.site||!recruits(p,b)?.includes(k))return false;
 let paid=fx.cost(p,k);
 if(p.hell&&k!=='worker')paid={gold:Math.round(paid.gold*.78),food:Math.round((paid.food||0)*.78)};
 if(b.q.length>=20||p.pop+UT[k].pop>p.cap||!price(p,paid))return false;
 p.pop+=UT[k].pop;b.q.push(k);b.paid.push(paid);return true;
}
const tile=(r,u)=>r.opts.tiles[Math.min(4,Math.floor(u.y*5/r.opts.size))*5+Math.min(4,Math.floor(u.x*5/r.opts.size))];
function construct(r,p,k,pos,w){
 if(!inside(r,pos,90)||r.posts.some(v=>dist(v,pos)<106)||(r.opts.field==='valley'&&BT[p.nation][k]?.waterside&&Math.abs(pos.x-r.land.river(pos.y))>365)||!buildKeys.includes(k)||!w||w.k!=='worker'||w.p!==p||(r.nav&&!r.land.buildable(pos.x,pos.y))||
   !p.base.some(b=>!b.site&&dist(b,pos)<510)||p.base.length>=42||(w.job&&w.pending?.length>=16)||
   r.mines.some(n=>dist(n,pos)<118)||r.buildings.some(b=>Math.abs(b.x-pos.x)<120&&Math.abs(b.y-pos.y)<90)||!price(p,BT[p.nation][k].cost))return false;
 const b=create(r,p,k,pos.x,pos.y,true);
 b.site=true;b.hp=1;p.base.push(b);r.buildings.push(b);
 if(w.job)(w.pending??=[]).push({job:b});
 else{w.pending=[];assign(w,{job:b})}
 return true;
}
function inside(r,pos,d=0){return Number.isFinite(pos.x)&&Number.isFinite(pos.y)&&pos.x>=d&&pos.y>=d&&pos.x<=width(r)-d&&pos.y<=height(r)-d}
function ally(r,a,b){
 if(!alive(a)||!alive(b)||friendly(a,b)||a.team!=='N'&&b.team!=='N')return false;
 return true;
}
function accept(r,a,b){
 if(!ally(r,a,b))return;
 const team=a.team!=='N'?a.team:b.team!=='N'?b.team:'盟'+(++r.group);
 a.team=b.team=team;
 r.treaties=r.treaties.filter(t=>![a,b].includes(t.a)&&![a,b].includes(t.b)&&ally(r,t.a,t.b));
 for(const u of r.objects.values())if(u.order?.target&&friendly(u.p,u.order.target.p))u.order=null;
 broadcast(r,{text:a.name+' 与 '+b.name+' 结盟 · '+team});lobby(r);win(r);
}
function win(r){
 const live=r.people.filter(alive);
 if(!r.result&&(!live.length||live.every(p=>friendly(p,live[0])))){
  r.result=live.map(p=>p.i);r.ended=Date.now();lobby(r);
 }
}
function act(r,p,m){
 if(!r.started)return config(r,p,m);
 if(r.result||!alive(p))return;
 if(m.op==="attack"&&ceasefire(r))return tell(p,"停战期间无法攻击");
 const q=Number.isInteger(m.i)?r.people[m.i]:null;
 if(m.op==='offer'){
  if(!ally(r,p,q)||r.treaties.some(t=>t.a===p&&t.b===q||t.a===q&&t.b===p))return tell(p,'当前无法发起该邀请');
  if(p.again>r.clock)return tell(p,'请稍候再邀请');
  p.again=r.clock+4;r.treaties.push({a:p,b:q,end:r.clock+30});tell(p,'邀请已发出，等待同意');tell(q,p.name+' 请求结盟');return;
 }
 if(m.op==='reply'){
  const t=r.treaties.find(t=>t.b===p&&t.a===q);
  if(!t)return;
  r.treaties.splice(r.treaties.indexOf(t),1);
  if(m.yes===true)accept(r,q,p);else tell(q,'对方拒绝了结盟');return;
 }
 const b=r.objects.get(m.id);
 if(b?.p===p&&b.building&&b.hp>0){
  if(m.op==='remove'&&b.k!=='hq'){
   for(const key of ['gold','food'])p[key]+=Math.floor((b.d.cost[key]||0)*.5*b.hp/b.max)+b.paid.reduce((n,c)=>n+(c[key]||0),0);
   b.hp=0;b.q=[];b.paid=[];return;
  }
  if(!b.site&&m.op==='tech'&&b.k==='academy'&&['atk','def'].includes(m.k)&&!p[m.k]){
   if(price(p,m.k==='atk'?{gold:300,food:80}:{gold:260}))p[m.k]=1;else tell(p,'研修资源不足');
   return;
  }
  if(!b.site&&recruits(p,b)){
   if(m.op==='rally'&&inside(r,m)){b.rally={x:m.x,y:m.y};return}
   if(m.op==='repeat'&&(m.k===null||recruits(p,b).includes(m.k))){b.repeat=m.k;return}
  }
 }
 if(m.op==='train'){if(!train(p,b,m.k))tell(p,'检查资源、人口和训练队列');return}
 if(m.op==='cancel'&&b?.p===p&&b.hp>0&&b.q.length){p.pop-=UT[b.q.pop()].pop;const cost=b.paid.pop();p.gold+=cost.gold;p.food+=cost.food||0;if(!b.q.length)b.time=0;return}
 const ids=Array.isArray(m.ids)?new Set(m.ids):new Set();
 const units=p.units.filter(u=>ids.has(u.id)&&u.hp>0);
 if(!units.length&&m.op==='build'&&!ids.size&&inside(r,m))units.push(...p.units.filter(u=>u.k==='worker'&&!u.job).sort((a,b)=>dist(a,m)-dist(b,m)).slice(0,1));
 if(!units.length)return tell(p,'请先选择可用单位');
 if(m.op==='build'){
  if(!construct(r,p,m.k,{x:m.x,y:m.y},units.find(u=>u.k==='worker')))tell(p,'请在己方建筑附近留出空地，并检查资源');
  return;
 }
 const n=r.mines.find(x=>x.id===m.id&&p.known.has(x.id));
 if(m.op==='gather'&&(!n||!n.stock))return tell(p,'资源已采尽或尚未探明');
 const attack=m.op==='attack'&&b&&p.seen.has(b.id)&&!friendly(p,b.p);
 const marching=m.op==='move'&&inside(r,m);
 const kind=attack?'attack':['patrol','advance'].includes(m.k)?m.k:'move';
 const slots=attack||marching?orders(r,p,units,attack?b:m,kind,m.add):null;
 for(const [i,u] of units.entries()){
  let cmd;
  if(m.op==='gather'&&u.k==='worker')cmd={mine:n};
  if(m.op==='fix'&&u.k==='worker'&&b?.p===p&&b.building&&b.hp>0&&b.hp<b.max)cmd={job:b};
  if(m.op==='halt')cmd={hold:m.k==='hold'};
  if(marching||attack&&u.k!=='worker')cmd={order:slots[i]};
  if(!cmd)continue;
  if(m.add&&m.op!=='halt'&&(u.order||u.job||u.mine)){
   if((u.pending??=[]).length<16)u.pending.push(cmd);
  }else{
   morale.command(u,cmd.order?.kind||(cmd.hold?'hold':'idle'),r.clock);
   u.pending=[];assign(u,cmd);
  }
 }
}
function orders(r,p,units,dest,kind,add){
 const defender=r.fort?r.posts[0].owner&&friendly(p,r.posts[0].owner):p.spot===1;
 const side=defender?'player':'enemy';
 const slots=march.plan(p.nation,units,UT,dest,{
  add,patrol:kind==='patrol',attack:kind==='attack',free:(x,y,u,goal)=>{
   if(x<12||y<12||x>width(r)-12||y>height(r)-12)return false;
   if(!r.nav)return true;
   const nav=r.fort&&u.k==='siege'?r.heavy:r.nav;
   if(!nav.free(side,x,y))return false;
   if(r.opts.field!=='valley')return true;
   const tile=r.land.type(goal.x,goal.y);
   return tile==='bridge'||tile==='water'||Math.sign(x-r.land.river(y))===Math.sign(goal.x-r.land.river(goal.y));
  }
 });
 return slots.map(s=>kind==='attack'?{target:dest,lane:s.lane,squad:s.squad}:{...s,kind});
}
function assign(u,c){
 u.evade=null;u.wing=null;u.focus=null;u.rescue=null;
 if(u.k==='worker'){
  u.returnMine=c.job?u.mine||u.returnMine:null;
  u.unloadOnly=!!c.unloadOnly;
 }
 u.job=c.job;u.mine=c.mine;u.hold=c.hold;u.order=c.order;u.route=null;
 if(u.order?.kind==='patrol')u.order.back??={x:u.x,y:u.y};
}
function arrived(u){
 const o=u.order;
 if(o?.back&&!u.pending?.length)u.order={...o.back,kind:'patrol',back:{x:o.x,y:o.y,lane:o.lane,squad:o.squad}};
 else u.order=null;
}
function clamp(r,x){return Math.max(12,Math.min(width(r)-12,x))}
function clampY(r,y){return Math.max(12,Math.min(height(r)-12,y))}

// 200 像素分区。只向各方推送本方和盟友视野内的敌人。
function sweep(r){
 const grid=new Map(),local=new Map(),lost=[];r.buildings=[];
 for(const p of r.people){p.base=[];p.units=[];p.seen.clear();p.cap=10;p.pop=0}
 for(const u of r.objects.values()){
  if(u.hp<=0||!alive(u.p)){
   if(u.hp<=0&&morale.eligible(u,UT))lost.push(u);
   r.objects.delete(u.id);continue;
  }
  if(u.building){
   r.buildings.push(u);u.p.base.push(u);
   if(u.k==='house'&&!u.site)u.p.cap+=u.d.pop;
   for(const k of u.q)u.p.pop+=UT[k].pop;
  }else{u.p.units.push(u);u.p.pop+=u.d.pop}
  const key=Math.floor(u.x/200)+64*Math.floor(u.y/200);
  if(!grid.has(key))grid.set(key,[]);grid.get(key).push(u);
  const localKey=Math.floor(u.x/80)+128*Math.floor(u.y/80);
  if(!local.has(localKey))local.set(localKey,[]);
  local.get(localKey).push(u);
 }
 r.near=(o,range,fn)=>{
  // 精确包围盒，减少短距离掩护和治疗查询扫描的格子。
  const fine=range<=190,size=fine?80:200,stride=fine?128:64,bins=fine?local:grid;
  const x0=Math.floor((o.x-range)/size),x1=Math.floor((o.x+range)/size);
  const y0=Math.floor((o.y-range)/size),y1=Math.floor((o.y+range)/size),limit=range*range;
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const list=bins.get(i+j*stride);if(!list)continue;
   for(const v of list)if((v.x-o.x)**2+(v.y-o.y)**2<=limit)fn(v);
  }
 };
 for(const fallen of lost)r.near(fallen,morale.radius,v=>{
  if(v.p===fallen.p)morale.casualty(v,fallen,UT);
 });
 for(const p of r.people)if(alive(p)){
  for(const v of r.posts)if(v.owner===p&&!v.spent&&!v.contested&&!v.claim){
   const sight=v.kind==='watch'?465:132;
   r.near(v,sight,u=>p.seen.add(u.id));
   for(const n of r.mines)if(dist(v,n)<sight)p.known.set(n.id,n.stock);
  }
  // 单格四角都在视野内才整格标记，边界格仍逐个判断。覆盖过的格子不再重复扫描。
  const covered=new Set();
  for(const u of [...p.units,...p.base]){
   const sight=u.k==='scout'||u.k==='beacon'?585:Math.max(380,u.d.sight||0,(u.d.range||0)+80);
   const limit=sight*sight;
   for(let j=Math.floor((u.y-sight)/200);j<=Math.floor((u.y+sight)/200);j++)
    for(let i=Math.floor((u.x-sight)/200);i<=Math.floor((u.x+sight)/200);i++){
     const key=i+j*64,cell=grid.get(key);
     if(!cell||covered.has(key))continue;
     const dx=Math.abs(u.x-i*200-100),dy=Math.abs(u.y-j*200-100);
     if(Math.max(0,dx-100)**2+Math.max(0,dy-100)**2>limit)continue;
     if((dx+100)**2+(dy+100)**2<=limit){
      for(const v of cell)p.seen.add(v.id);
      covered.add(key);
     }else for(const v of cell)if((v.x-u.x)**2+(v.y-u.y)**2<=limit)p.seen.add(v.id);
    }
   for(const n of r.mines)if((u.x-n.x)**2+(u.y-n.y)**2<sight*sight)p.known.set(n.id,n.stock);
  }
 }
 for(const p of r.people)for(const q of r.people)if(p!==q&&friendly(p,q)&&alive(q)&&alive(p)){
  for(const id of q.seen)p.seen.add(id);
  for(const [id,v] of q.known)p.known.set(id,Math.min(v,p.known.get(id)??Infinity));
 }
}
function walk(r,u,to){
 const army=u.k!=='worker',p=u.p;
 const ranked=u.order?.squad&&(to===u.order||to===u.order.target&&dist(u,to)>u.d.range+110)&&r.land?.type(u.x,u.y)!=='bridge';
 const base=ranked?march.pace(u.order.squad,r.clock,u.d.speed):u.d.speed;
 // 九州逐鹿没有网格寻路，沿用同一入列点。只在行军时使用，战斗和救援仍追踪各自目标。
 if(!r.nav&&ranked&&to===u.order&&to.squad.join){
  const join=to.squad.join;
  if(!inside(r,join,12)||dist(u,join)<12||join.until!==undefined&&r.clock>=join.until)to.squad.join=null;
  else{
   join.until??=r.clock+2+dist(u,join)/Math.max(1,base)*2;
   to=join;
  }
 }
 if(ranked&&to===u.order.target){
  const wing=march.approach(u.order.squad,to,u.d.range);
  if(inside(r,wing,12)&&(!r.nav||r.nav.free(u.side||'enemy',wing.x,wing.y)))to=wing;
 }
 const speed=base*(!ranked&&u.d.charge&&u.order?.kind!=='move'?Cavalry.sprint(u,r.clock):1)*u.speed*fx.gift(p,u.k,'speed')*(army&&p.def&&fx.profile(p).tech.def.speed||1)*
  (army&&fx.perk(p,'march')||1)*(u.slow>r.clock&&!u.d.steadfast?.45:1);
 const x=u.x,y=u.y;
 if(r.walls?.length){
  for(const b of r.walls){
   if(b.k==='gate'&&friendly(u.p,b.p))continue;
   if(Math.abs(u.x-b.x)>90||Math.abs(u.y-b.y)>78)continue;
   const nx=u.x+Math.sign(to.x-u.x)*8,ny=u.y+Math.sign(to.y-u.y)*8;
   if(Math.abs(nx-b.x)<64&&Math.abs(ny-b.y)<48&&dist({x:nx,y:ny},b)<dist(u,b))return;
  }
 }
 if(r.nav){
  u.side=u.p.spot===1?'player':'enemy';u.lane=u.order?.lane??u.id%4;
  if(r.fort){
    const nav=u.k==='siege'?r.heavy:r.nav;
    const enemy=!r.posts[0].owner||!friendly(u.p,r.posts[0].owner);

    u.side=enemy?'enemy':'player';u.lane=null;
    if(u.lastSide!==u.side){u.route=null;u.lastSide=u.side}
    const gate=enemy&&r.fort.gate&&Math.abs(to.x-3200)<80&&Math.abs(to.y-2400)<196;
    nav.move(u,gate?3200+Math.sign(u.x-3200)*84:to.x,to.y,speed*.1*(r.land.type(u.x,u.y)==='ford'?.52:1))
   }else r.nav.move(u,to.x,to.y,speed*.1);
 }else{
  const d=dist(u,to);if(d<6)return;
  const step=Math.min(1,speed*.1*(tile(r,u)===1?.78:tile(r,u)===2?.64:1)/d);
  u.x=clamp(r,u.x+(to.x-u.x)*step);u.y=clamp(r,u.y+(to.y-u.y)*step);u.face=u.x>to.x?-1:1;
 }
 const stepLength=Math.hypot(u.x-x,u.y-y);
 if(stepLength>0){
  u.action=u.cargo?'carry':'move';
  if(u.d.siege)u.deployAt=r.clock+1.6;
  if(u.d.charge){
   Cavalry.run(u,u.x-x,u.y-y,r.clock,u.slow>r.clock);
   if(u.run>=64&&!(u.chargeAt>r.clock)&&u.order?.kind!=='move')u.action='charging';
  }
 }
}
function finishJob(r,u){
 // 追加指令先执行。连续施工结束后再恢复原矿田，不派往未探明的矿点。
 if(u.action==='build')u.action='idle';
 if(u.pending?.length)return assign(u,u.pending.shift());
 const previous=u.returnMine||u.mine,known=u.p.known;
 let mine=previous;
 if(!mine?.stock||!known.has(mine.id)){
  const kind=previous?goods(previous):u.cargo?u.goods:null;
  let best=Infinity,other=null,otherDistance=Infinity;
  mine=null;
  for(const n of r.mines){
   if(!n.stock||!known.has(n.id))continue;
   const distance=dist(u,n);
   if(kind&&goods(n)!==kind){
    if(distance<otherDistance){other=n;otherDistance=distance}
   }else if(distance<best){mine=n;best=distance}
  }
  mine??=other;
 }
 if(mine!==previous)u.harvest=0;
 assign(u,{mine,unloadOnly:!mine&&u.cargo>0});
}
function work(r,u){
 const p=u.p,b=u.job;
 if(b){
  if(b.hp<=0||b.hp>=b.max)return finishJob(r,u);
  if(dist(u,b)>69)return walk(r,u,b);
  u.action='build';
  const boost=fx.near(p,b,'buildNear');
  if(b.site){
   b.hp=Math.min(b.max,b.hp+boost*b.max*(b.d.quick||1)*(fx.profile(p).bonus.buildSpeed||1)/52);if(b.hp>=b.max)b.site=false;
  }else{
   const v=Math.min(3*boost,b.max-b.hp,p.gold*10);b.hp+=v;p.gold-=v/10;
  }
  if(b.hp>=b.max)finishJob(r,u);
  return;
 }
 if(u.order){if(dist(u,u.order)<10)arrived(u);else walk(r,u,u.order);return}
 if(!u.mine&&!u.unloadOnly)return;
 if(u.cargo){
  const depot=p.base.filter(b=>!b.site&&['hq','grainvault','goldvault'].includes(b.k)).sort((a,b)=>dist(u,a)-dist(u,b))[0];
  if(!depot)return;
  if(dist(u,depot)>58)return walk(r,u,depot);
  p[u.goods]+=u.cargo;u.cargo=0;u.unloadOnly=false;if(u.pending?.length)u.mine=null;return;
 }
 if(!u.mine.stock){
  if(u.pending?.length){u.mine=null;return}
  const kind=goods(u.mine);
  u.mine=r.mines.filter(n=>p.known.has(n.id)&&n.stock&&goods(n)===kind).sort((a,b)=>dist(u,a)-dist(u,b))[0];return;
 }
 if(dist(u,u.mine)>54)return walk(r,u,u.mine);
 u.action=goods(u.mine)==='gold'?'mine':'reap';
 if((u.harvest=(u.harvest||0)+(fx.profile(p).bonus.gather||1)*fx.near(p,u,'gatherNear'))>=10){
  u.harvest=0;u.cargo=Math.min(u.mine.stock,Math.round(deposits[u.mine.ore].load*(u.p.hell?2.65:1)));u.goods=goods(u.mine);u.mine.stock-=u.cargo;
 }
}
function openStep(r,u,x,y){
 if(!inside(r,{x,y},14))return false;
 if(!r.nav)return true;
 const side=r.fort?r.posts[0].owner&&friendly(u.p,r.posts[0].owner):u.p.spot===1;
 return r.nav.free(side?'player':'enemy',x,y)&&!['bridge','ford'].includes(r.land.type(x,y));
}
function dodge(r,u,foe){
 const mode=u.hold?'hold':u.order?.kind||'idle';
 if(!['idle','advance','patrol'].includes(mode))return false;
 const point=u.evade?.until>r.clock?u.evade:tactics.evade(u,foe,u.d,r.clock,mode,(x,y)=>openStep(r,u,x,y));
 if(!point||dist(u,point)<8)return false;
 walk(r,u,point);return true;
}
// 仅推进和巡逻允许绕侧。前方要有友军接战，侧路不能撞进拒骑兵。
function flank(r,u,front){
 if(!u.d.charge||!['advance','patrol'].includes(u.order?.kind))return;
 const valid=t=>t.hp>0&&!friendly(u.p,t.p)&&u.p.seen.has(t.id)&&dist(u,t)<315;
 if(u.wing){
  if(u.wing.until>r.clock&&valid(u.wing.target))return u.wing;
  u.wing=null;
 }
 if(u.flankAfter>r.clock||front.building||front.d.ranged||front.d.support||dist(u,front)>175)return;
 u.flankAfter=r.clock+1;
 let engaged=false,target,range=290;
 r.near(front,130,v=>{if(!v.building&&v.hp>0&&friendly(v.p,u.p)&&fx.foot(v.k))engaged=true});
 if(!engaged)return;
 r.near(u,range,v=>{
  if(v.building||!(v.d.ranged||v.d.support)||!valid(v))return;
  const gap=dist(u,v);if(gap<range&&gap>85){target=v;range=gap}
 });
 if(!target)return;
 const dx=(target.x-u.x)/range,dy=(target.y-u.y)/range;
 for(const side of (u.id%2?[1,-1]:[-1,1])){
  const via={x:u.x+dx*range*.45-dy*side*94,y:u.y+dy*range*.45+dx*side*94};
  if(dist(via,front)<76||!openStep(r,u,via.x,via.y))continue;
  let danger=false;
  const check=v=>{if(v.d.stopsCharge&&valid(v))danger=true};
  r.near(via,78,check);r.near(target,70,check);
  if(!danger){
   u.flankAfter=r.clock+6;
   return u.wing={target,via,until:r.clock+4};
  }
 }
}
// 后排告急就近调一名护卫，不改变队列或手动军令。
function protect(r,u){
 if(u.rescueAt>r.clock)return;
 u.rescueAt=r.clock+.55;
 let danger,closest=110;
 r.near(u,110,v=>{
  if(v.building||v.hp<=0||!v.d.dmg||v.d.ranged||friendly(u.p,v.p)||!u.p.seen.has(v.id))return;
  const gap=dist(u,v);if(gap<closest){danger=v;closest=gap}
 });
 if(!danger||danger.screenedUntil>r.clock)return;
 let guard,best=Infinity;
 r.near(u,165,v=>{
  if(v.p!==u.p||v.hp<=0||v.routing||v.building||v.hold||v.rescue?.until>r.clock||
    (v.order&&!['advance','patrol'].includes(v.order.kind))||!(v.d.shield||v.d.vsHorse))return;
  const cost=dist(v,danger)-(danger.d.horse&&v.d.vsHorse?95:v.d.shield?50:0);
  if(cost<best){guard=v;best=cost}
 });
 if(guard){
  guard.rescue={target:danger,until:r.clock+1.3};
  danger.screenedUntil=r.clock+1.3;
 }
}
function updateMorale(r){
 for(const p of r.people)for(const u of p.units){
  if(u.checkMoraleAt>r.clock+.00001&&!(u.routing&&u.routUntil<=r.clock))continue;
  morale.update(u,r.clock,u.hold?'hold':u.order?.kind,UT,visit=>{
   r.near(u,morale.radius,v=>{
    if(v.building)return;
    const ally=friendly(p,v.p);
    if(ally||p.seen.has(v.id))visit(v,ally);
   });
  },p.hq,(x,y)=>openStep(r,u,x,y));
 }
}
function fight(r,u){
 const p=u.p,d=u.d;
 if(u.recoilStep&&Cavalry.reel(u,.1,(x,y)=>{
  if(x<12||y<12||x>width(r)-12||y>height(r)-12)return false;
  if(r.nav){
   const owner=r.fort&&r.posts[0].owner;
   const friendlySide=r.fort?owner&&friendly(p,owner):p.spot===1;
   const nav=r.fort&&d.siege?r.heavy:r.nav;
   if(!nav.free(friendlySide?'player':'enemy',x,y))return false;
  }
  return !r.walls.some(b=>!(b.k==='gate'&&friendly(p,b.p))&&Math.abs(x-b.x)<64&&Math.abs(y-b.y)<48);
 }))return;
 if(u.routing){
  if(u.retreatPoint&&dist(u,u.retreatPoint)>9)walk(r,u,u.retreatPoint);
  u.run=0;return;
 }
 if(!u.order&&!u.job&&!u.mine&&u.pending?.length)assign(u,u.pending.shift());
 if(u.site)return;
 if(u.k==='worker')return work(r,u);
 if(u.building){
  if(!ceasefire(r)&&(d.trap||d.slowField))r.near(u,d.trap?62:78,v=>{
   if(v.building||v.hp<=0||u.hp<=0)return;
   if(friendly(v.p,p))return;
   if(d.trap){v.hp-=60;u.hp=0}else if(d.slowField&&!v.d.steadfast)v.slow=r.clock+(v.d.horse?1.5:.5);
  });
  fx.building(r,u);
  if(u.repeat&&!u.q.length)train(p,u,u.repeat);
  if(u.q.length){
   const k=u.q[0],drill=u.k!=='hq'&&fx.perk(p,'drill');
   if((u.time+=.1*(u.p.hell?2.25:1)*(drill&&(!drill.camp||drill.camp===u.k)?drill.x:1))>=(k==='siege'?13:k==='worker'?5:k==='scout'?3.5:3.9+UT[k].pop*1.3)){
    const a=r.serial*2.4;u.paid.shift();
    const v=create(r,p,u.q.shift(),clamp(r,u.x+78*Math.cos(a)),clampY(r,u.y+78*Math.sin(a)));u.time=0;
    if(u.rally)v.order={...u.rally,kind:'move'};else if(k==='worker')v.mine=r.mines.filter(n=>p.known.has(n.id)&&n.stock&&goods(n)===(p.food<p.gold*.4?'food':'gold')).sort((a,b)=>dist(a,u)-dist(b,u))[0];
   }
  }
  if(!d.dmg)return;
 }
 if(ceasefire(r)){
  if(!u.building&&u.order&&u.order.kind!=="attack"){
   if(dist(u,u.order)<10)arrived(u);else walk(r,u,u.order);
  }
  return;
 }
 let foe=u.order?.target;
 if(foe&&(!p.seen.has(foe.id)||friendly(p,foe.p)||foe.hp<=0)){u.order=null;foe=null}
 if(!u.building&&(d.ranged||d.support)&&u.order?.kind!=='move')protect(r,u);
 if(d.support){
  if(u.k==='medic'&&!u.cd){
   let hurt;r.near(u,d.range,v=>{
    if(v!==u&&!v.building&&!v.d.siege&&friendly(v.p,p)&&v.hp>0&&v.hp<v.max&&(!hurt||tactics.triage(v,v.max)<tactics.triage(hurt,hurt.max)))hurt=v;
   });
   if(hurt){const amount=tactics.heal(u,hurt,hurt.max);hurt.hp+=amount;fx.earn(u,amount*.5);u.cd=d.atkCd;u.action='dress';
    // 和攻击事件共用视野过滤。第六项仅在治疗事件中表示本次实际恢复量。
    if(r.effects.length<120)r.effects.push([u.id,hurt.id,Math.round(hurt.x),Math.round(hurt.y),'dress',amount]);
   }
  }
  if(u.k==='medic'&&!u.hold&&(!u.order||['advance','patrol'].includes(u.order.kind))){
   let threat,closest=98;
   r.near(u,98,v=>{
    if(v.hp<=0||v.building||!v.d.dmg||friendly(p,v.p)||!p.seen.has(v.id))return;
    const gap=dist(v,u);if(gap<closest){closest=gap;threat=v}
   });
   if(threat&&dodge(r,u,threat))return;
  }
  if(!u.order)return;
  // 撤退军令优先于随军护卫，不能为了回后排走向追兵。
  if(u.order.kind==='move'){
   if(dist(u,u.order)<10)arrived(u);else walk(r,u,u.order);
   return;
  }
  const attack=!!foe;
  if(!attack&&u.order.squad){
   let closest=Infinity;
   r.near(u,275,v=>{
    if(v.hp<=0||friendly(p,v.p)||!p.seen.has(v.id))return;
    const gap=dist(u,v);if(gap<closest){closest=gap;foe=v}
   });
  }
  const guard=march.escort(u.order.squad,r.clock,foe,attack);
  if(guard){
   if(guard.stop)u.order=null;
   else if(dist(u,guard)>17)walk(r,u,guard);
  }else if(dist(u,u.order)<10)arrived(u);
  else walk(r,u,u.order);
  return;
 }
 let best=Infinity;
 if(u.order?.kind==="move"){if(dist(u,u.order)<10)arrived(u);else walk(r,u,u.order);return}
 if(!foe&&u.rescue&&u.rescue.until>r.clock&&!u.hold){
  const t=u.rescue.target;
  if(t.hp>0&&!friendly(t.p,p)&&p.seen.has(t.id)&&dist(u,t)<235)foe=t;
  else u.rescue=null;
 }
 if(!foe){
  const reach=d.range+(u.building||u.hold?0:110);
  const focus=u.focus;
  if(focus&&u.recheck>r.clock&&focus.hp>0&&!friendly(p,focus.p)&&p.seen.has(focus.id)&&dist(u,focus)<=reach)foe=focus;
  else{
   r.near(u,reach,v=>{
    if(v.hp<=0||friendly(p,v.p)||!p.seen.has(v.id))return;
    const gap=dist(u,v);
    const score=gap+(v.building?(d.siege?-250:45):0)-(d.vsHorse&&v.d.horse?74:0)
     -(d.shield&&!v.building&&!v.d.ranged&&v.d.dmg?26:0)+(gap>d.range?32:0);
    if(score<best){best=score;foe=v}
   });
   u.focus=foe;u.recheck=r.clock+.25;
  }
  if(foe&&d.charge){
   const wing=flank(r,u,foe);
   if(wing){
    if(wing.via&&dist(u,wing.via)>18)return walk(r,u,wing.via);
    wing.via=null;foe=wing.target;
   }
  }
 }
 if(!foe){
  if(u.order){if(dist(u,u.order)<10)arrived(u);else walk(r,u,u.order)}
  return;
 }
 if(dist(u,foe)>d.range+(foe.building?44:0)){if(!u.building&&!u.hold)walk(r,u,foe);return}
 if(u.cd>0||u.deployAt>r.clock){
  if(!u.building&&d.ranged&&!foe.building&&!foe.d.ranged&&!foe.d.support)dodge(r,u,foe);
  return;
 }
 if(tactics.volley(u,p.nation,r.clock))return;
 u.cd=(d.atkCd||d.rate||1)/(1+.07*(u.tier-1));u.action='attack';u.face=u.x>foe.x?-1:1;
 u.rush=0;fx.attack(r,u,foe,friendly);
 if(r.effects.length<120){
  const event=[u.id,foe.id,Math.round(foe.x),Math.round(foe.y),u.action,u.rush];
  if(u.blocked)event.push(1);
  r.effects.push(event);
 }
}
function bot(r,p){
 const rank=bots.indexOf(p.kind),base=p.base,crew=p.units.filter(v=>v.k==='worker'),army=p.units.filter(v=>v.k!=='worker');
 const need=[8,12,16][rank];
 const seen=[...p.seen].map(id=>r.objects.get(id)).filter(v=>v&&!friendly(p,v.p)&&v.hp>0);
 const danger=seen.find(v=>dist(v,p.hq)<520&&!v.building);
 const count=k=>base.filter(b=>b.k===k).length;
 if(crew.length<need&&!p.hq.q.length)train(p,p.hq,'worker');
 const free=crew.filter(v=>!v.job&&!v.cargo);
 const job=base.find(b=>b.site&&!crew.some(v=>v.job===b));
 if(job&&free.length){const w=free.pop();w.job=job;w.order=null}
 const ore=r.mines.filter(n=>n.stock&&p.known.has(n.id)&&dist(n,p.hq)<1900);
 let farms=0;
 for(const w of crew)if(!w.job&&!w.cargo){
  const kind=farms<Math.ceil(crew.length*.32)&&p.food<2000?'food':'gold';
  const sorted=ore.filter(n=>goods(n)===kind).sort((a,b)=>deposits[b.ore].load/(dist(b,p.hq)+60)-deposits[a.ore].load/(dist(a,p.hq)+60));
  if(sorted.length){w.mine=sorted[0];if(kind==='food')farms++}
 }
 const plan=['barracks','rangeCamp','tower','stable','workshop','barracks','tower','rangeCamp','barracks'];
 const k=p.cap-p.pop<4?'house':plan.find((v,i)=>count(v)<plan.slice(0,i+1).filter(q=>q===v).length);
 let save=0;
 if(free.length&&k&&base.filter(b=>b.site).length<2){
  save=BT[p.nation][k].cost.gold;
  for(let i=0;i<64;i++){
   const a=i*2.4,t=158+Math.floor(i/9)*107;
   if(construct(r,p,k,{x:p.hq.x+Math.cos(a)*t,y:p.hq.y+Math.sin(a)*t},free[0])){save=0;break}
  }
 }
 for(const b of base)if(!b.site&&!b.q.length&&b.k!=='hq'&&recruits(p,b)){
  const choice=fx.profile(p).botCamps[b.k];
  for(let i=0;i<choice.length;i++){
   const role=choice[((b.served||0)+i)%choice.length];
   if(role==='siege'&&army.filter(u=>u.k==='siege').length>=1+rank)continue;
   if(p.gold>=(danger?0:save)+fx.cost(p,role).gold&&train(p,b,role)){
    b.served=((b.served||0)+i+1)%choice.length;break;
   }
  }
 }
 if(ceasefire(r))return;
 if(!danger&&(army.length<[10,7,5][rank]||r.clock<p.attackAt||r.clock<[185,110,65][rank]))return;
 const enemy=r.people.filter(q=>alive(q)&&!friendly(p,q)).sort((a,b)=>dist(p.hq,a.hq)-dist(p.hq,b.hq))[0];
 if(!enemy)return;
 const target=enemy.hq.hp>0?enemy.hq:enemy.base.find(b=>b.hp>0);
 const dest=danger||target;
 if(!dest)return;
 const force=danger?army:army.filter((u,i)=>i%7!==0);
 const slots=orders(r,p,force,dest,'advance',false);
 force.forEach((u,i)=>assign(u,{order:slots[i]}));
 p.attackAt=r.clock+[65,42,24][rank];
}

function frames(r,fastOnly=false){
 for(const p of r.people){
  if(!p.ws||p.ws.readyState!==1)continue;
  // 虎牢关用 0 表示固定城防，关门没有单位 ID。仍须看得见攻击者。
  const visibleEffect=e=>p.seen.has(e[0])&&(e[1]===0?!!r.fort:p.seen.has(e[1]));
  if(fastOnly&&(!p.ws.compact||p.seen.size>=700)){
   p.ws.pendingEffects=r.effects.filter(visibleEffect);
   continue;
  }
  if(p.ws.bufferedAmount>80000&&!r.result)continue;
  const rows=[];
  for(const id of p.seen){
   const u=r.objects.get(id);if(!u||u.hp<=0||!alive(u.p))continue;
   const row=[id,u.p.i,u.k,Math.round(u.x),Math.round(u.y),Math.ceil(u.hp),u.max,u.tier,u.site?'site':u.routing?'rout':u.action,u.face||1];
   if(u.p===p){
    if(u.building)row.push(u.q.length,u.q[0],+u.time.toFixed(2),u.q.slice(),u.repeat,u.rally);
    else {
     const o=u.order;
     row.push(u.mine?.id,u.cargo||0,u.xp,o?.kind||(o?.target?'attack':u.hold?'hold':u.job?'repair':u.mine?'gather':'idle'),o?.x,o?.y,u.job?.id||o?.target?.id);
     if(u.pending?.length)row.push(u.pending.map(c=>[c.order?.x,c.order?.y]));
     // 只把具体士气及原因发给指挥者。普通状态不扩展行。
     if(u.morale!=null&&(u.morale!==morale.base||u.moraleCause)){
      row[17]??=null;row[18]=Math.round(u.morale);row[19]=u.moraleCause||0;
     }
    }
   }
   rows.push(row);
  }
  const frame={t:Math.round(r.clock*10),atk:p.atk,def:p.def,pool:[p.goldPool,p.foodPool],gold:Math.floor(p.gold),food:Math.floor(p.food),pop:p.pop,cap:p.cap,kills:p.kills,
   fort:r.fort,postIncome:[p.postGold||0,p.postFood||0],posts:r.posts.map(v=>[v.owner?.i,v.claim?.i,Math.floor(v.progress*10),+v.contested,+!!v.spent]),
   objects:rows,mines:r.mines.filter(n=>p.known.has(n.id)).map(n=>[n.id,n.ore,n.x,n.y,p.known.get(n.id)]),
   offers:r.treaties.filter(t=>t.b===p).map(t=>t.a.i),effects:r.effects.filter(visibleEffect)};
  if(p.ws.pendingEffects){
   frame.effects.unshift(...p.ws.pendingEffects);p.ws.pendingEffects=null;
  }
  p.ws.send(JSON.stringify({frame:p.ws.compact?pack(p.ws,frame):frame}));
 }
 r.effects=[];
}
function posts(r){
 for(const v of r.posts){
  if(v.spent)continue;
  if(r.fort&&v===r.posts[0]&&(r.fort.guard||r.fort.gate)){if(!alive(v.owner))v.owner=null;v.progress=0;v.claim=null;continue}
  if(v.owner&&!alive(v.owner))v.owner=null;
  let claimant=null;v.contested=false;
  r.near(v,98,u=>{
   if(u.building||u.routing||u.k==='worker'||u.d.support||u.hp<=0||!alive(u.p))return;
   if(claimant&&!friendly(claimant,u.p))v.contested=true;
   else claimant=u.p;
  });
  if(v.contested||!claimant||v.owner&&friendly(claimant,v.owner))claimant=null;
  if(v.claim!==claimant){v.progress=0;v.claim=claimant}
  if(claimant&&(v.progress+=.1)+1e-6>=v.duration){
   if(v.kind==='camp'&&claimant.pop>=claimant.cap)continue;
   v.owner=claimant;v.claim=null;v.progress=0;
   if(v.kind==='camp'){create(r,claimant,'worker',v.x,v.y);claimant.pop++;v.spent=true}
   if(v.kind==='relic'){claimant.gold+=120;claimant.food+=60;v.spent=true}
  }
  const p=v.owner;
  if(!p||v.claim||v.contested||v.spent)continue;
  if(r.fort&&v.kind==='food'){const n=Math.min(v.stock,.3);p.gold+=n/3;p.food+=2*n/3;v.stock-=n;p.postGold=(p.postGold||0)+n/3;p.postFood=(p.postFood||0)+2*n/3}
  else if(v.kind==='bridge'){p.gold+=.15;p.food+=.1;v.stock-=.1}
  else if(v.kind==='mine'||v.kind==='food'){
   const key=v.kind==='mine'?'gold':'food';p[key]+=.2;v.stock-=.2;
   if(key==='gold')p.postGold=(p.postGold||0)+.2;else p.postFood=(p.postFood||0)+.2;
  }
  if(v.stock<1e-6){v.spent=true;v.owner=null}
 }
}
function tick(r){
 r.clock+=.1;
 for(const t of [...r.treaties]){
  if(!r.treaties.includes(t))continue;
  if(t.end<=r.clock||!ally(r,t.a,t.b)){
   r.treaties.splice(r.treaties.indexOf(t),1);tell(t.a,'邀请已结束');
  }else if(t.b.kind!=='human'&&r.clock>t.end-27){
   if(t.b.units.length<=t.a.units.length+5||t.b.kind==='easy')accept(r,t.a,t.b);
   else{r.treaties.splice(r.treaties.indexOf(t),1);tell(t.a,'电脑拒绝了结盟')}
  }
 }
 if(r.result)return;
 sweep(r);fx.prepare(r,friendly);updateMorale(r);if(r.fort&&!ceasefire(r))fort.battle(r,friendly);posts(r);r.walls=r.buildings.filter(v=>!v.site&&v.d.block);
 for(const p of r.people)if(alive(p)&&p.kind!=='human'&&p.aiAt<=r.clock){
  p.aiAt=r.clock+({easy:3,normal:1.6,hard:.8})[p.kind];bot(r,p);
 }
 for(const u of r.objects.values())if(u.burnSource){
  if(u.burnUntil<r.clock){u.burnSource=null;continue}
  if(u.burnTick>r.clock)continue;
  u.burnTick++;if(!friendly(u.burnSource.p,u.p))fx.harm(u.burnSource,u,u.building?9:5);
 }
 for(const p of r.people)if(alive(p)){
  for(const u of [...p.base,...p.units])if(u.hp>0&&alive(p))fight(r,u);

 }
 const troops=r.people.flatMap(p=>p.units);
 separateTroops(troops,u=>troopRadius(u.k,u.d,['bridge','ford'].includes(r.land?.type(u.x,u.y))),(u,x,y)=>{
  if(!inside(r,{x,y},14))return false;
  if(r.nav&&!r.nav.free(u.side||'enemy',x,y))return false;
  return !r.walls.some(b=>!(b.k==='gate'&&friendly(u.p,b.p))&&Math.abs(x-b.x)<64&&Math.abs(y-b.y)<48);
 });
 if(r.opts.victory==='buildings'){
  const surviving=new Set();
  for(const u of r.objects.values())if(u.building&&u.hp>0)surviving.add(u.p);
  for(const p of r.people)if(!surviving.has(p))p.eliminated=true;
 }
 for(const p of r.people)if(!alive(p)&&!p.down){
  p.down=true;lobby(r);broadcast(r,{text:p.name+(p.lastBuildingWins?' 建筑尽毁':' 王宫失守')});
 }
 win(r);frames(r,!r.result&&Math.round(r.clock*10)%2===1);
}
function unique(r,base){while(r.people.some(p=>p.name?.toLowerCase()===base.toLowerCase()))base+='X';return base}
function valid(r,p,name){
 return typeof name==='string'&&/^[a-zA-Z]{1,16}$/.test(name)&&!r.people.some(q=>q!==p&&q.name?.toLowerCase()===name.toLowerCase());
}
function rename(r,p,name){
 if(!valid(r,p,name))return tell(p,'昵称限 1–16 位英文字母，房内不可重名');
 p.name=name;p.ready=false;lobby(r);
}
function closeRoom(r,text){
 rooms.delete(r.code);
 for(const p of r.people){const ws=p.ws;p.ws=null;if(ws){send(ws,{fatal:text});ws.close(1000)}}
}
function depart(r,p){
 if(!r.started){
  if(!p.i)return closeRoom(r,'房主已解散房间');
  const vacant=seat(p.i);
  // 历史席位绑定的是房主换过的位置，换人不能重置成随机出生。
  if(r.opts.field==='seven'&&r.opts.mode==='historic'){
   vacant.spot=p.spot;vacant.nation=origins[p.spot-1];vacant.team=p.team;
  }
  r.people[p.i]=vacant;lobby(r);return;
 }
 if(alive(p)&&!r.result){p.eliminated=true;p.hq.hp=0;win(r);lobby(r)}
 p.token=null;
}
function attach(ws){
 let r,p,budget=0,at=Date.now();
 const reject=fatal=>{send(ws,{fatal});ws.close(1008)};
 ws.on('error',()=>ws.terminate());
 ws.on('message',(raw,binary)=>{
  if(binary||raw.length>(r?.started?128*1024:p?.i===0?230000:3500))return ws.terminate();
  ws.last=Date.now();
  if(ws.last-at>=1000){budget=0;at=ws.last}
  if(++budget>35)return ws.terminate();
  let m;try{m=JSON.parse(raw.toString())}catch{return ws.terminate()}
  if(!m||typeof m.op!=='string')return;
  if(raw.length>3500&&!r?.started&&m.op!=='scene')return;
  if(m.op==='ping')return;
  if(!p){
   if(m.op==='directory'){
    send(ws,{directory:[...rooms.values()].filter(room=>!room.started&&room.people[0].ws)
     .map(room=>({code:room.code,host:room.people[0].name,field:room.opts.scene?'plain':room.opts.field,locked:!!room.password,total:room.people.length,
      filled:room.people.filter(seat=>seat.token||seat.kind!=='human').length}))});
    return;
   }
   if(m.op!=='enter'||typeof m.token!=='string'||!(/^[a-f0-9]{32}$/).test(m.token))return reject('请重新加入');
   if(!m.code){
    if(rooms.size>=4)return reject('房间已满，请稍后再试');
    r={code:'K'+crypto.randomBytes(5).toString('hex'),people:[seat(0),seat(1)],started:false,
       opts:{field:'realm',size:5400,rich:1,tiles:[0,1,0,1,0,1,0,2,0,1,0,2,0,2,0,1,0,2,0,1,0,1,0,1,0]}};
   }else r=rooms.get(m.code);
   if(!r)return reject('房间不存在或已关闭');
   const reconnect=r.people.find(q=>q.token===m.token);
   if(!reconnect&&r.password&&m.password!==r.password)return reject("请输入正确的房间密码");
   const s=reconnect||(!r.started&&r.people.find(q=>q.kind==='human'&&!q.token));
   if(!s)return reject('没有空闲真人席位或已经开战');
   if(!reconnect){
    if(!valid(r,s,m.name))return reject('昵称限 1–16 位英文字母，房内不可重名');
    s.token=m.token;s.name=m.name;s.nation=r.opts.mode==='historic'?origins[s.spot-1]:nations.includes(m.nation)?m.nation:'qin';
   }
   rooms.set(r.code,r);p=s;
   ws.compact=m.stream===1;
   const old=p.ws;p.ws=ws;
   if(old){send(old,{fatal:'该席位已在另一个页面打开'});old.close()}
   send(ws,{seat:p.i,code:r.code});lobby(r);if(r.started)frames(r);return;
  }
  if(p.ws!==ws)return;
  if(m.op==='leave'){p.ws=null;depart(r,p);ws.close(1000);return}
  try{act(r,p,m)}catch(error){console.error("realm action",error.message);reject("无法处理指令，请重新连接")}
 });
 ws.on('close',()=>{if(p?.ws===ws){p.ws=null;p.lost=Date.now();lobby(r)}});
}
setInterval(()=>{
 const now=Date.now();
 for(const r of rooms.values()){
  try{
   for(const p of r.people)if(p.token&&!p.ws&&now-p.lost>90000)depart(r,p);
   if(!rooms.has(r.code))continue;
   if(!r.people.some(p=>p.token&&(!r.started||alive(p)||p.ws))||r.ended&&now-r.ended>180000){closeRoom(r,'本局结束');continue}
   if(r.started&&!r.result&&r.people.some(p=>p.ws))tick(r);
  }catch(e){console.error('realm tick',e.message);closeRoom(r,'本局已中止')}
 }
},100).unref();
module.exports={attach,seat,start,tick,act,config,rooms};
