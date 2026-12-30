const {start,seat,tick}=require('./realtime/realm.cjs'),assert=require('node:assert/strict');
const {UT}=require('./realtime/realm-rules.json');
const r={opts:{field:'tiger',size:5400,rich:1,tiles:Array(25).fill(0)},people:Array.from({length:8},(_,i)=>({...seat(i),spot:i+1}))};
start(r);const run=n=>{for(let j=0;j<n;j++)tick(r)};
run(1);assert.equal(r.objects.size,48);assert.equal(r.mines.length,38);
for(let v of [...r.mines,...r.posts.slice(1)])assert(r.nav.free('enemy',v.x,v.y));
function route(nav,y){
 const u={x:2530,y,side:'enemy'};let cross;
 for(let i=0;i<1300;i++){nav.move(u,3870,y,10);if(!cross&&u.x>3200)cross=u.y;if(u.x>=3860)break}
 console.log(y,cross,u.x);assert(u.x>3855);return cross
}
assert(Math.abs(route(r.nav,760)-760)<90);
assert(Math.abs(route(r.heavy,760)-3960)<184);
assert(Math.abs(route(r.nav,3960)-3960)<184);
assert(!r.nav.free('enemy',3200,2400));
const p=r.people[0],army=p.units.slice(0,4);
army.forEach((u,i)=>Object.assign(u,{k:'elite',d:UT.elite,x:3116,y:2394+i*4,hp:500,max:500,mine:null,order:null,hold:true}));
// 固定城防不是普通单位。攻方要收到攻门动作，远方未发现攻方的人不能收到。
const observer=r.people[1];
const connection=()=>({readyState:1,bufferedAmount:0,compact:true,send(raw){this.last=JSON.parse(raw).frame}});
p.ws=connection();observer.ws=connection();run(1);
const hit=e=>e[0]===army[0].id&&e[1]===0&&e[2]===3200;
assert(p.ws.last.effects.some(hit));assert(!observer.ws.last.effects.some(hit));
p.ws.compact=false;observer.ws.compact=false;army[0].cd=0;
run(2);assert(p.ws.last.effects.some(hit));assert(!observer.ws.last.effects.some(hit));
p.ws=observer.ws=null;
run(317);console.log(r.fort,r.posts[0].owner?.i);assert.equal(r.fort.guard,0);assert.equal(r.fort.gate,0);assert.equal(r.posts[0].owner,p);
assert(Math.abs(route(r.nav,2400)-2400)<96);
Object.assign(army[1],{x:3120,y:2540,cd:0});const enemy=r.people[1].units[0];
Object.assign(enemy,{k:'siege',d:UT.siege,x:3410,y:2540,hp:5000,max:5000,mine:null,order:null,hold:true});run(120);assert.equal(r.fort.wall,0);assert(r.nav.free('enemy',3200,2540));enemy.hp=0;
const w=p.units.find(u=>u.k==='worker');Object.assign(w,{mine:null,x:3095,y:2400,order:null,cargo:0});run(165);assert.equal(r.fort.wall,360);assert.equal(r.fort.gate,500);assert(!r.nav.free('enemy',3200,2400));assert(r.nav.free('player',3200,2400));
const v=r.posts[1];Object.assign(army[0],{x:v.x,y:v.y});v.stock=.6;run(70);assert(v.spent);console.log('8 seats, 38 deposits, gate, routes, repairs and finite village OK')
