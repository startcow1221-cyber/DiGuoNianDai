const {start,tick,seat,act}=require('./realtime/realm.cjs');
const assert=require('node:assert/strict');
const r={people:[seat(0),seat(1)],opts:{field:'valley',rich:1,size:5400}};
const [a,b]=r.people;a.spot=2;b.spot=1;start(r);
assert.equal(r.mines.length,12);
for(let i=0;i<180;i++)tick(r);
for(const p of r.people){assert(p.gold>1000&&p.food>440);console.log(p.gold,p.food)}
for(const [p,y,x] of [[a,432,1170],[b,1104,2220]]){
 const u=p.units.find(t=>!t.cargo)||p.units[0];
 act(r,p,{op:'move',ids:[u.id],x,y});
 let bridge=false;
 for(let i=0;i<700&&u.order;i++){
  tick(r);
  const kind=r.land.type(u.x,u.y);
  if(kind==='bridge'&&Math.abs(u.y-y)<64)bridge=true;
  assert(r.nav.free(u.side,u.x,u.y));
 }
 console.log(y,u.x,u.y);assert(bridge);assert(Math.hypot(u.x-x,u.y-y)<12);
}
