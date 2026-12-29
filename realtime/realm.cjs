'use strict';
// 群雄会战。房间时钟、库存、可见性、伤害、外交均由服务器裁决。
const crypto=require('node:crypto');
const {UT,buildingsByNation:BT,deposits,armyTypes,specialist}=require('./realm-rules.json');
const {riverValley,battlefieldNav,layout}=require('./valley.cjs');
const {WORLD_W,WORLD_H,TW,TH}=layout;
const width=r=>r.nav?WORLD_W:r.opts.size,height=r=>r.nav?WORLD_H:r.opts.size;
const rooms=new Map(),bots=['easy','normal','hard'],teams=['N','A','B'],nations=['qin','chu'];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const send=(s,m)=>{if(s?.readyState===1&&s.bufferedAmount<150000)s.send(JSON.stringify(m))};
const tell=(p,text)=>send(p.ws,{text});
const alive=p=>p&&p.hq?.hp>0;
const friendly=(a,b)=>a===b||a.team!=='N'&&a.team===b.team;
function seat(i,kind='human'){
 return {i,kind,nation:nations[i%2],team:'N',ready:false,token:null,ws:null};
}
function broadcast(r,m){for(const p of r.people)send(p.ws,m)}
function lobby(r){
 const people=r.people.map(p=>({i:p.i,spot:p.spot||0,kind:p.kind,nation:p.nation,team:p.team,name:p.name,online:!!p.ws,ready:p.ready,dead:!!r.started&&!alive(p)}));
 broadcast(r,{lobby:{code:r.code,people,opts:r.opts,started:r.started,result:r.result}});
}
function invalid(r){return r.people.every(p=>friendly(p,r.people[0]))}
function config(r,p,m){
 const host=p.i===0;
 if(m.op==='spot'){
  const q=Number.isInteger(m.i)&&r.people[m.i];
  if(!q||q!==p&&(!host||q.kind==='human')||!Number.isInteger(m.v)||m.v<0||m.v>(r.opts.field==='valley'?2:8))return;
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
  if(r.opts.field==='valley'&&['tile','map'].includes(m.op))return;
  if(m.op==='field'&&['valley','realm'].includes(m.v)){
   if(m.v==='valley'&&r.people.length>2){tell(p,'双桥河谷限两人，请先调至两席');return lobby(r)}
   r.opts.field=m.v;for(const q of r.people)q.spot=0;
  }else if(m.op==='size'&&Number.isInteger(m.v)&&m.v>=2&&m.v<=(r.opts.field==='valley'?2:8)){
   if(r.people.slice(m.v).some(q=>q.token))return tell(p,'请先让末尾席位的玩家离房');
   r.people.length=Math.min(m.v,r.people.length);
   while(r.people.length<m.v)r.people.push(seat(r.people.length,'normal'));
  }else if(m.op==='team'&&Number.isInteger(m.i)&&teams.includes(m.v)&&r.people[m.i])r.people[m.i].team=m.v;
  else if(m.op==='kind'&&Number.isInteger(m.i)&&m.i>0&&['human',...bots].includes(m.v)&&r.people[m.i]){
   if(r.people[m.i].token)return tell(p,'此席位已有玩家');
   r.people[m.i].spot=0;r.people[m.i].kind=m.v;r.people[m.i].name=null;
  }else if(m.op==='map'&&[4200,5400,6600].includes(m.v))r.opts.size=m.v;
  else if(m.op==='rich'&&[1,1.5,2].includes(m.v))r.opts.rich=m.v;
  else if(m.op==='tile'&&Number.isInteger(m.i)&&m.i>=0&&m.i<25)r.opts.tiles[m.i]=(r.opts.tiles[m.i]+1)%3;
  else return;
  for(const q of r.people)q.ready=false;
 }
 lobby(r);
}
function create(r,p,k,x,y,building=false){
 const d=building?BT[p.nation][k]:UT[k],hp=Math.round(d.hp*(p.nation==='qin'&&k==='infantry'?1.15:1));
 const u={id:++r.serial,p,k,x,y,hp,max:hp,base:hp,building,d,tier:1,xp:0,cd:0,action:'idle',q:[],time:0};
 if(r.nav&&!building&&!r.nav.free('player',x,y)){
  for(let a=0;a<32;a++){
   const nx=x+Math.cos(a*2.4)*(18+a*4),ny=y+Math.sin(a*2.4)*(18+a*4);
   if(r.nav.free('player',nx,ny)){u.x=nx;u.y=ny;break}
  }
 }
 r.objects.set(u.id,u);return u;
}
function start(r){
 const valley=r.opts.field==='valley';
 if(valley){
  r.land=riverValley();r.nav=battlefieldNav(WORLD_W,WORLD_H,r.land);r.nav.sync([]);
 }
 r.posts=(valley?[...layout.posts,...r.land.bridges.map(y=>({kind:'bridge',x:r.land.river(y),y,duration:8}))]:
 Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4,l=r.opts.size;
 return {kind:i%2?'food':'mine',duration:6,x:Math.round(l*(.5+.153*Math.cos(a))),y:Math.round(l*(.5+.153*Math.sin(a)))}
 })).map(v=>({...v,progress:0,stock:v.kind==='bridge'?600:1200}));
 const free=Array.from({length:valley?2:8},(_,i)=>i+1).filter(i=>!r.people.some(p=>p.spot===i));
 for(const p of r.people)if(!p.spot)p.spot=free.splice(crypto.randomInt(free.length),1)[0];
 for(const q of r.people)if(q.kind!=='human'){q.name=unique(r,'Bot'+String.fromCharCode(65+q.i))}
 r.started=true;r.clock=0;r.serial=0;r.objects=new Map();r.mines=[];r.treaties=[];r.group=0;r.effects=[];
 const l=r.opts.size,c=l/2;
 const node=(ore,x,y)=>r.mines.push({id:r.mines.length+1,ore,x:Math.round(x),y:Math.round(y),stock:deposits[ore].stock*r.opts.rich});
 // 环形等距出生。内圈富矿与中央金脉可争夺，外圈有各自的基础矿田。
 for(const p of r.people){
  const a=Math.PI*2*(p.spot-1)/(valley?2:8)+Math.PI,dx=Math.cos(a),dy=Math.sin(a);
  const [,gx,gy]=(p.spot===1?layout.PLAYER_BASE:layout.ENEMY_BASE)[0];
  const x=valley?(gx+.5)*TW:Math.round(c+dx*l*.398),y=valley?(gy+.85)*TH:Math.round(c+dy*l*.398);
  Object.assign(p,{gold:1000,food:440,goldPool:1800,foodPool:1800,kills:0,known:new Map(),seen:new Set(),aiAt:0,attackAt:0,pop:5,cap:10,served:0});
  p.hq=create(r,p,'hq',x,y,true);
  const first=r.mines.length;
  if(valley){
   for(const n of layout.RESOURCE_NODES)if((n.gx<13)===(p.spot===1))node(n.ore,(n.gx+.5)*TW,(n.gy+.85)*TH);
  }else{
  node('copper',x-dy*220,y+dx*220);node('grain',x+dy*220,y-dx*220);
  node('silver',c+dx*l*.235,c+dy*l*.235);
  node('harvest',c+Math.cos(a+Math.PI/(valley?2:8))*l*.29,c+Math.sin(a+Math.PI/(valley?2:8))*l*.29);
  }
  for(let j=0;j<5;j++){
   const w=create(r,p,'worker',x-dx*86+dy*(j-2)*25,y-dy*86-dx*(j-2)*25);
   w.mine=r.mines[first+(j<3?0:1)];
  }
 }
 if(!valley){node('gold',c,c);for(let i=0;i<4;i++)node('gold',c+Math.cos(i*Math.PI/2)*360,c+Math.sin(i*Math.PI/2)*360);}
 sweep(r);lobby(r);frames(r);
}
const goods=n=>['harvest','grain'].includes(n.ore)?'food':'gold';
const camps={barracks:['infantry','pike','guard','swordsman','ge','elite','phoenix','medic','drummer','banner'],
 rangeCamp:['archer','crossbow','heavybow','fire','chuVolley'],stable:['cavalry','lancer','scout','rider'],workshop:['siege','marine'],hq:['worker']};
const buildKeys=Object.keys(BT.qin).filter(k=>BT.qin[k].cat);
function price(p,cost){
 if(p.gold<cost.gold||p.food<(cost.food||0))return false;
 p.gold-=cost.gold;p.food-=cost.food||0;return true;
}
function train(p,b,k){
 if(!b||b.p!==p||b.hp<=0||!b.building||b.site||!camps[b.k]?.includes(k)||!['worker','siege',...armyTypes,...specialist[p.nation]].includes(k))return false;
 if(b.q.length>=20||p.pop+UT[k].pop>p.cap||!price(p,UT[k].cost))return false;
 p.pop+=UT[k].pop;b.q.push(k);return true;
}
const tile=(r,u)=>r.opts.tiles[Math.min(4,Math.floor(u.y*5/r.opts.size))*5+Math.min(4,Math.floor(u.x*5/r.opts.size))];
function construct(r,p,k,pos,w){
 if(!inside(r,pos,90)||r.posts.some(v=>dist(v,pos)<106)||(r.nav&&BT[p.nation][k]?.waterside&&Math.abs(pos.x-r.land.river(pos.y))>365)||!buildKeys.includes(k)||!w||w.k!=='worker'||w.p!==p||(r.nav&&!r.land.buildable(pos.x,pos.y))||
   !p.base.some(b=>!b.site&&dist(b,pos)<510)||p.base.length>=42||
   r.mines.some(n=>dist(n,pos)<118)||r.buildings.some(b=>Math.abs(b.x-pos.x)<120&&Math.abs(b.y-pos.y)<90)||!price(p,BT[p.nation][k].cost))return false;
 const b=create(r,p,k,pos.x,pos.y,true);
 b.site=true;b.hp=1;p.base.push(b);r.buildings.push(b);w.pending=[];assign(w,{job:b});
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
   for(const key of ['gold','food'])p[key]+=Math.floor((b.d.cost[key]||0)*.5*b.hp/b.max)+b.q.reduce((n,k)=>n+(UT[k].cost[key]||0),0);
   b.hp=0;b.q=[];return;
  }
  if(!b.site&&m.op==='tech'&&b.k==='academy'&&['atk','def'].includes(m.k)&&!p[m.k]){
   if(price(p,m.k==='atk'?{gold:300,food:80}:{gold:260}))p[m.k]=1;else tell(p,'研修资源不足');
   return;
  }
  if(!b.site&&camps[b.k]){
   if(m.op==='rally'&&inside(r,m)){b.rally={x:m.x,y:m.y};return}
   if(m.op==='repeat'&&(m.k===null||camps[b.k].includes(m.k)&&['worker','siege',...armyTypes,...specialist[p.nation]].includes(m.k))){b.repeat=m.k;return}
  }
 }
 if(m.op==='train'){if(!train(p,b,m.k))tell(p,'检查资源、人口和训练队列');return}
 if(m.op==='cancel'&&b?.p===p&&b.hp>0&&b.q.length){const cost=UT[b.q.pop()].cost;p.gold+=cost.gold;p.food+=cost.food||0;if(!b.q.length)b.time=0;return}
 const ids=Array.isArray(m.ids)?new Set(m.ids.slice(0,120)):new Set();
 const units=p.units.filter(u=>ids.has(u.id)&&u.hp>0);
 if(!units.length&&m.op==='build'&&!ids.size&&inside(r,m))units.push(...p.units.filter(u=>u.k==='worker'&&!u.job).sort((a,b)=>dist(a,m)-dist(b,m)).slice(0,1));
 if(!units.length)return tell(p,'请先选择可用单位');
 if(m.op==='build'){
  if(!construct(r,p,m.k,{x:m.x,y:m.y},units.find(u=>u.k==='worker')))tell(p,'请在己方建筑附近留出空地，并检查资源');
  return;
 }
 const n=r.mines.find(x=>x.id===m.id&&p.known.has(x.id));
 if(m.op==='gather'&&(!n||!n.stock))return tell(p,'资源已采尽或尚未探明');
 let j=0;
 for(const u of units){
  let cmd;
  if(m.op==='gather'&&u.k==='worker')cmd={mine:n};
  if(m.op==='fix'&&u.k==='worker'&&b?.p===p&&b.building&&b.hp>0&&b.hp<b.max)cmd={job:b};
  if(m.op==='halt')cmd={hold:m.k==='hold'};
  if(m.op==='attack'&&b&&p.seen.has(b.id)&&!friendly(p,b.p)&&u.k!=='worker')cmd={order:{target:b}};
  if(m.op==='move'&&inside(r,m)){
   const radius=Math.sqrt(j)*23,t=j++*2.4;
   const x=clamp(r,m.x+Math.cos(t)*radius),y=clampY(r,m.y+Math.sin(t)*radius);
   cmd={order:{x,y,kind:['patrol','advance'].includes(m.k)?m.k:'move'}};
  }
  if(!cmd)continue;
  if(m.add&&m.op!=='halt'&&(u.order||u.job||u.mine)){
   if((u.pending??=[]).length<16)u.pending.push(cmd);
  }else{u.pending=[];assign(u,cmd)}
 }
}
function assign(u,c){
 u.job=c.job;u.mine=c.mine;u.hold=c.hold;u.order=c.order;u.route=null;
 if(u.order?.kind==='patrol')u.order.back={x:u.x,y:u.y};
}
function arrived(u){
 const o=u.order;
 if(o?.back&&!u.pending?.length)u.order={...o.back,kind:'patrol',back:{x:o.x,y:o.y}};
 else u.order=null;
}
function clamp(r,x){return Math.max(12,Math.min(width(r)-12,x))}
function clampY(r,y){return Math.max(12,Math.min(height(r)-12,y))}

// 200 像素分区。只向各方推送本方和盟友视野内的敌人。
function sweep(r){
 const grid=new Map();r.buildings=[];
 for(const p of r.people){p.base=[];p.units=[];p.seen.clear();p.cap=10;p.pop=0}
 for(const u of r.objects.values()){
  if(u.hp<=0||!alive(u.p)){r.objects.delete(u.id);continue}
  if(u.building){
   r.buildings.push(u);u.p.base.push(u);
   if(u.k==='house'&&!u.site)u.p.cap=Math.min(120,u.p.cap+5);
   for(const k of u.q)u.p.pop+=UT[k].pop;
  }else{u.p.units.push(u);u.p.pop+=u.d.pop}
  const key=Math.floor(u.x/200)+64*Math.floor(u.y/200);
  if(!grid.has(key))grid.set(key,[]);grid.get(key).push(u);
 }
 r.near=(o,range,fn)=>{
  const x=Math.floor(o.x/200),y=Math.floor(o.y/200),k=Math.ceil(range/200);
  for(let j=y-k;j<=y+k;j++)for(let i=x-k;i<=x+k;i++){
   const list=grid.get(i+j*64);if(!list)continue;
   for(const v of list)if((v.x-o.x)**2+(v.y-o.y)**2<=range*range)fn(v);
  }
 };
 for(const p of r.people)if(alive(p)){
  for(const v of r.posts)if(v.owner===p&&!v.spent&&!v.contested&&!v.claim){
   const sight=v.kind==='watch'?465:132;
   r.near(v,sight,u=>p.seen.add(u.id));
   for(const n of r.mines)if(dist(v,n)<sight)p.known.set(n.id,n.stock);
  }
  for(const u of [...p.units,...p.base]){
   const sight=u.k==='scout'||u.k==='beacon'?585:Math.max(380,(u.d.range||0)+80);
   r.near(u,sight,v=>p.seen.add(v.id));
   for(const n of r.mines)if(dist(u,n)<sight)p.known.set(n.id,n.stock);
  }
 }
 for(const p of r.people)for(const q of r.people)if(p!==q&&friendly(p,q)&&alive(q)&&alive(p)){
  for(const id of q.seen)p.seen.add(id);
  for(const [id,v] of q.known)p.known.set(id,Math.min(v,p.known.get(id)??Infinity));
 }
}
function walk(r,u,to){
 const speed=u.d.speed*(u.p.def&&u.p.nation==='chu'&&u.k!=='worker'?1.12:1)*(u.slow>r.clock?.45:1);
 if(r.walls?.length){
  for(const b of r.walls){
   if(b.k==='gate'&&friendly(u.p,b.p))continue;
   if(Math.abs(u.x-b.x)>90||Math.abs(u.y-b.y)>78)continue;
   const nx=u.x+Math.sign(to.x-u.x)*8,ny=u.y+Math.sign(to.y-u.y)*8;
   if(Math.abs(nx-b.x)<64&&Math.abs(ny-b.y)<48&&dist({x:nx,y:ny},b)<dist(u,b))return;
  }
 }
 if(r.nav){
  u.side=u.p.spot===1?'player':'enemy';u.lane=u.id%4;
  r.nav.move(u,to.x,to.y,speed*.1);
  u.action=u.cargo?'carry':'move';return;
 }
 const d=dist(u,to);if(d<6)return;
 const step=Math.min(1,speed*.1*(tile(r,u)===1?.78:tile(r,u)===2?.64:1)/d);
 u.x=clamp(r,u.x+(to.x-u.x)*step);u.y=clamp(r,u.y+(to.y-u.y)*step);u.action=u.cargo?'carry':'move';u.face=u.x>to.x?-1:1;
}
function work(r,u){
 const p=u.p,b=u.job;
 if(b){
  if(b.hp<=0||b.hp>=b.max){u.job=null;return}
  if(dist(u,b)>69)return walk(r,u,b);
  u.action='build';
  const boost=p.nation==='qin'&&p.base.some(v=>v.k==='logistics'&&!v.site&&dist(v,b)<320)?1.35:1;
  if(b.site){
   b.hp=Math.min(b.max,b.hp+boost*b.max/(p.nation==='qin'?44:52));if(b.hp>=b.max)b.site=false;
  }else{
   const v=Math.min(3*boost,b.max-b.hp,p.gold*10);b.hp+=v;p.gold-=v/10;
  }
  return;
 }
 if(u.order){if(dist(u,u.order)<10)arrived(u);else walk(r,u,u.order);return}
 if(!u.mine)return;
 if(u.cargo){
  const depot=p.base.filter(b=>!b.site&&['hq','grainvault','goldvault'].includes(b.k)).sort((a,b)=>dist(u,a)-dist(u,b))[0];
  if(!depot)return;
  if(dist(u,depot)>58)return walk(r,u,depot);
  p[u.goods]+=u.cargo;u.cargo=0;if(u.pending?.length)u.mine=null;return;
 }
 if(!u.mine.stock){
  if(u.pending?.length){u.mine=null;return}
  const kind=goods(u.mine);
  u.mine=r.mines.filter(n=>p.known.has(n.id)&&n.stock&&goods(n)===kind).sort((a,b)=>dist(u,a)-dist(u,b))[0];return;
 }
 if(dist(u,u.mine)>54)return walk(r,u,u.mine);
 u.action=goods(u.mine)==='gold'?'mine':'reap';
 if((u.harvest=(u.harvest||0)+(p.nation==="qin"&&p.base.some(v=>v.k==="vault"&&!v.site&&dist(u,v)<320)?1.4:1))>=10){
  u.harvest=0;u.cargo=Math.min(u.mine.stock,deposits[u.mine.ore].load);u.goods=goods(u.mine);u.mine.stock-=u.cargo;
 }
}
function fight(r,u){
 const p=u.p,d=u.d;
 if(!u.order&&!u.job&&!u.mine&&u.pending?.length)assign(u,u.pending.shift());
 if(u.site)return;
 if(u.k==='worker')return work(r,u);
 if(u.building){
  if(d.trap||d.slowField||u.k==='logistics'&&p.nation==='chu')r.near(u,d.trap?62:d.slowField?78:210,v=>{
   if(v.building||v.hp<=0||u.hp<=0)return;
   if(friendly(v.p,p)){if(u.k==='logistics')v.hp=Math.min(v.max,v.hp+.4);return}
   if(d.trap){v.hp-=60;u.hp=0}else if(d.slowField)v.slow=r.clock+1.5;
  });
  if(d.income){
   const kind=d.income.gold?'gold':'food',key=kind+'Pool',value=Math.min(p[key],d.income[kind]*.1);
   p[key]-=value;p[kind]+=value;
  }
  if(u.repeat&&!u.q.length)train(p,u,u.repeat);
  if(u.q.length){
   const k=u.q[0];
   if((u.time+=.1)>=(k==='siege'?13:k==='worker'?5:k==='scout'?3.5:3.9+UT[k].pop*1.3)){
    const a=r.serial*2.4;
    const v=create(r,p,u.q.shift(),clamp(r,u.x+78*Math.cos(a)),clampY(r,u.y+78*Math.sin(a)));u.time=0;
    if(u.rally)v.order={...u.rally,kind:'move'};else if(k==='worker')v.mine=r.mines.filter(n=>p.known.has(n.id)&&n.stock&&goods(n)===(p.food<p.gold*.4?'food':'gold')).sort((a,b)=>dist(a,u)-dist(b,u))[0];
   }
  }
  if(!d.dmg)return;
 }
 if(d.support){
  if(u.k==='medic'&&!u.cd){
   let hurt;r.near(u,d.range,v=>{if(!v.building&&friendly(v.p,p)&&v.hp>0&&v.hp<v.max)hurt=v});
   if(hurt){hurt.hp=Math.min(hurt.max,hurt.hp+19*2**(u.tier-1));u.cd=1.35;u.action='attack'}
  }
  if(u.order){const dest=u.order.target||u.order;if(dist(u,dest)>65)walk(r,u,dest);else arrived(u)}
  return;
 }
 let foe=u.order?.target;
 if(foe&&(!p.seen.has(foe.id)||friendly(p,foe.p)||foe.hp<=0)){u.order=null;foe=null}
 let best=Infinity;
 if(u.order?.kind==="move"){if(dist(u,u.order)<10)arrived(u);else walk(r,u,u.order);return}
 if(!foe)r.near(u,d.range+(u.building||u.hold?0:110),v=>{
  if(v.hp<=0||friendly(p,v.p))return;
  const score=dist(u,v)+(v.building?(d.siege?-250:45):0);
  if(score<best){best=score;foe=v}
 });
 if(!foe){
  if(u.order){if(dist(u,u.order)<10)arrived(u);else walk(r,u,u.order)}
  return;
 }
 if(dist(u,foe)>d.range+(foe.building?44:0)){if(!u.building&&!u.hold)walk(r,u,foe);return}
 if(u.cd>0)return;
 u.cd=d.atkCd||d.rate||1;u.action='attack';u.face=u.x>foe.x?-1:1;
 let damage=d.dmg*2**(u.tier-1)*(u.buff?1.15:1);
 if(p.nation==='chu'&&['archer','rider','fire'].includes(u.k))damage*=1.15;
 if(u.k==='chuVolley')damage*=2;
 if(foe.building&&!u.building)damage*=d.siege?2.3:u.k==='fire'?1.4:.48;
 if(u.k==='pike'&&['lancer','rider','scout','cavalry'].includes(foe.k))damage*=2.25;
 if(['crossbow','heavybow'].includes(u.k)&&foe.d.armor>=20)damage*=1.45;
 if(p.atk&&(p.nation==='qin'?['crossbow','heavybow']:['archer','chuVolley','fire','rider']).includes(u.k))damage*=1.2;
 if(foe.p.def&&foe.p.nation==='qin'&&!foe.building&&!foe.d.ranged&&!foe.d.support&&!['worker','cavalry','scout','lancer','rider'].includes(foe.k))damage*=.85;
 if(foe.k==='hq')damage*=1-.14*Math.min(4,foe.p.base.filter(v=>!v.site&&['gate','tower','ballista'].includes(v.k)).length);
 if(u.k==='siege'&&p.base.some(v=>v.k==='workshop'&&!v.site)&&p.nation==='qin')damage*=1.2;
 if(p.nation==='qin'&&p.base.some(v=>v.k==='guild'&&!v.site))damage*=1+Math.min(5,Math.floor(p.kills/5))*.03;
 if(foe.cover)damage*=.82;
 foe.hp-=damage*100/(100+(foe.d.armor||0)*[0,1,1.5,3][foe.tier]);
 if(r.effects.length<120)r.effects.push([u.id,foe.id,Math.round(foe.x),Math.round(foe.y)]);
 if(foe.hp<=0){
  p.kills++;
  if(!u.building&&!d.siege&&u.tier<3&&(u.xp+=foe.building?75:50)>=(u.tier===1?100:300)){
   u.tier++;u.hp+=u.max;u.max*=2;
  }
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
 const k=p.cap-p.pop<4&&p.cap<120?'house':plan.find((v,i)=>count(v)<plan.slice(0,i+1).filter(q=>q===v).length);
 let save=0;
 if(free.length&&k&&base.filter(b=>b.site).length<2){
  save=BT[p.nation][k].cost.gold;
  for(let i=0;i<64;i++){
   const a=i*2.4,t=158+Math.floor(i/9)*107;
   if(construct(r,p,k,{x:p.hq.x+Math.cos(a)*t,y:p.hq.y+Math.sin(a)*t},free[0])){save=0;break}
  }
 }
 for(const b of base)if(!b.q.length&&b.k!=='hq'&&camps[b.k]){
  let choice=b.k==='rangeCamp'?['archer','crossbow',p.nation==='qin'?'heavybow':'fire']:
    b.k==='stable'?['scout','cavalry','rider']:b.k==='workshop'?['siege']:['infantry','pike',p.nation==='qin'?'elite':'phoenix','swordsman','medic'];
  if(b.k==='workshop'&&army.filter(u=>u.k==='siege').length>=1+rank)continue;
  const role=choice[p.served%choice.length];
  if(p.gold>=(danger?0:save)+UT[role].cost.gold&&train(p,b,role))p.served++;
 }
 if(!danger&&(army.length<[10,7,5][rank]||r.clock<p.attackAt||r.clock<[185,110,65][rank]))return;
 const enemy=r.people.filter(q=>alive(q)&&!friendly(p,q)).sort((a,b)=>dist(p.hq,a.hq)-dist(p.hq,b.hq))[0];
 if(!enemy)return;
 const dest=danger||enemy.hq;
 army.forEach((u,i)=>{
  if(!danger&&i%7===0)return;
  u.order={x:clamp(r,dest.x+(i%5-2)*21),y:clampY(r,dest.y+(i%7-3)*17)};
 });
 p.attackAt=r.clock+[65,42,24][rank];
}

function frames(r){
 for(const p of r.people){
  if(!p.ws||p.ws.bufferedAmount>80000)continue;
  const rows=[];
  for(const id of p.seen){
   const u=r.objects.get(id);if(!u||u.hp<=0||!alive(u.p))continue;
   const row=[id,u.p.i,u.k,Math.round(u.x),Math.round(u.y),Math.ceil(u.hp),u.max,u.tier,u.site?'site':u.action,u.face||1];
   if(u.p===p){
    if(u.building)row.push(u.q.length,u.q[0],u.time,u.q,u.repeat,u.rally);
    else {
     const o=u.order;
     row.push(u.mine?.id,u.cargo||0,u.xp,o?.kind||(o?.target?'attack':u.hold?'hold':u.job?'repair':u.mine?'gather':'idle'),o?.x,o?.y,u.job?.id||o?.target?.id);
     if(u.pending?.length)row.push(u.pending.map(c=>[c.order?.x,c.order?.y]));
    }
   }
   rows.push(row);
  }
  send(p.ws,{frame:{t:Math.round(r.clock*10),atk:p.atk,def:p.def,pool:[p.goldPool,p.foodPool],gold:Math.floor(p.gold),food:Math.floor(p.food),pop:p.pop,cap:p.cap,kills:p.kills,
   postIncome:[p.postGold||0,p.postFood||0],posts:r.posts.map(v=>[v.owner?.i,v.claim?.i,Math.floor(v.progress*10),+v.contested,+!!v.spent]),
   objects:rows,mines:r.mines.filter(n=>p.known.has(n.id)).map(n=>[n.id,n.ore,n.x,n.y,p.known.get(n.id)]),
   offers:r.treaties.filter(t=>t.b===p).map(t=>t.a.i),effects:r.effects.filter(e=>p.seen.has(e[0])&&p.seen.has(e[1]))}});
 }
 r.effects=[];
}
function posts(r){
 for(const v of r.posts){
  if(v.spent)continue;
  if(v.owner&&!alive(v.owner))v.owner=null;
  let claimant=null;v.contested=false;
  r.near(v,98,u=>{
   if(u.building||u.k==='worker'||u.d.support||u.hp<=0||!alive(u.p))return;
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
  if(v.kind==='bridge'){p.gold+=.15;p.food+=.1;v.stock-=.1}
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
 sweep(r);posts(r);r.walls=r.buildings.filter(v=>!v.site&&v.d.block);
 for(const p of r.people)if(alive(p)&&p.kind!=='human'&&p.aiAt<=r.clock){
  p.aiAt=r.clock+({easy:3,normal:1.6,hard:.8})[p.kind];bot(r,p);
 }
 for(const u of r.objects.values()){u.buff=u.cover=false;u.cd=Math.max(0,u.cd-.1);u.action='idle'}
 for(const u of r.objects.values())if(['drummer','banner'].includes(u.k))
   r.near(u,u.d.range,v=>{if(friendly(u.p,v.p))v[u.k==='banner'?'cover':'buff']=true});
 for(const p of r.people)if(alive(p)){
  for(const u of [...p.base,...p.units])if(u.hp>0&&alive(p))fight(r,u);

 }
 for(const p of r.people)if(!alive(p)&&!p.down){p.down=true;lobby(r);broadcast(r,{text:p.name+' 王宫失守'})}
 win(r);if(r.result||Math.round(r.clock*10)%2===0)frames(r);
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
  r.people[p.i]=seat(p.i);lobby(r);return;
 }
 if(alive(p)&&!r.result){p.hq.hp=0;win(r);lobby(r)}
 p.token=null;
}
function attach(ws){
 let r,p,budget=0,at=Date.now();
 const reject=fatal=>{send(ws,{fatal});ws.close(1008)};
 ws.on('error',()=>ws.terminate());
 ws.on('message',(raw,binary)=>{
  if(binary||raw.length>3500)return ws.terminate();
  ws.last=Date.now();
  if(ws.last-at>=1000){budget=0;at=ws.last}
  if(++budget>35)return ws.terminate();
  let m;try{m=JSON.parse(raw.toString())}catch{return ws.terminate()}
  if(!m||typeof m.op!=='string')return;
  if(m.op==='ping')return;
  if(!p){
   if(m.op!=='enter'||typeof m.token!=='string'||!(/^[a-f0-9]{32}$/).test(m.token))return reject('请重新加入');
   if(!m.code){
    if(rooms.size>=4)return reject('房间已满，请稍后再试');
    r={code:'K'+crypto.randomBytes(5).toString('hex'),people:[seat(0),seat(1)],started:false,
       opts:{field:'realm',size:5400,rich:1,tiles:[0,1,0,1,0,1,0,2,0,1,0,2,0,2,0,1,0,2,0,1,0,1,0,1,0]}};
   }else r=rooms.get(m.code);
   if(!r)return reject('房间不存在或已关闭');
   const reconnect=r.people.find(q=>q.token===m.token);
   const s=reconnect||(!r.started&&r.people.find(q=>q.kind==='human'&&!q.token));
   if(!s)return reject('没有空闲真人席位或已经开战');
   if(!reconnect){
    if(!valid(r,s,m.name))return reject('昵称限 1–16 位英文字母，房内不可重名');
    s.token=m.token;s.name=m.name;s.nation=nations.includes(m.nation)?m.nation:'qin';
   }
   rooms.set(r.code,r);p=s;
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
