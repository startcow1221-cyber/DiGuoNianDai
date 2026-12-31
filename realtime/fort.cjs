const pass=require('./pass.js'),{battlefieldNav}=require('./valley.cjs');
function setup(r,custom){
 const t=r.land=custom||pass();
 r.posts=t.sites.map(p=>({...p,stock:900,progress:0}));
 r.fort={guard:360,gate:500,wall:360,fire:0};
 r.nav=battlefieldNav(6400,4800,t);
 r.heavy=battlefieldNav(6400,4800,{...t,type:(x,y)=>Math.abs(x-3200)<64&&y<1150?'rock':t.type(x,y)});
 sync(r)
}
function sync(r){
 const {wall,gate}=r.fort;
 const blocks=[-144,-48,48,144].map((dy,i)=>({id:i+1,x:3200,y:2400+dy,built:true,k:'gate',side:'player',hp:Math.abs(dy)>50?wall:gate}));
 r.nav.sync(blocks);r.heavy.sync(blocks)
}
function battle(r,friend){
 const f=r.fort,v=r.posts[0],owner=v.owner;
 let target=null,worker=null;
 r.near(v,340,u=>{
  if(u.building||u.hp<=0)return;
  const dx=Math.abs(u.x-v.x),dy=Math.abs(u.y-v.y);
  if(owner&&friend(owner,u.p)){if(owner===u.p&&u.k==='worker'&&dx<133&&dy<190)worker=u;return}
  if(dy>225)return;
  if(!target||dx<Math.abs(target.x-v.x))target=u;
  if(u.routing||!u.d.dmg||u.k==='worker'||u.d.support||u.cd>0||dx>76+(u.d.range||22))return;
  const part=f.guard?'guard':dy>93&&f.wall?'wall':f.gate?'gate':null;
  if(!part)return;
  f[part]=Math.max(0,f[part]-u.d.dmg*(u.k==='siege'?2.5:1)*2**(u.tier-1));
  if(part!=='guard')f[part+'Impact']=[Math.sign(u.x-v.x)||1,Math.round(u.y-v.y),r.clock];
  if(!f[part])sync(r);
  u.cd=u.d.atkCd||u.d.rate||1;u.action='attack';r.effects.push([u.id,0,3200,u.y])
 });
 if(f.shot&&r.clock-f.shot[2]>.4)delete f.shot;
 if(target&&(f.guard||owner&&f.wall)&&f.fire<=r.clock&&Math.abs(target.x-3200)<250){
  f.fire=r.clock+.85;target.hp=Math.max(0,target.hp-(f.guard?16:11));f.shot=[target.x,target.y,r.clock]
 }
 if(worker&&!target&&owner.gold>=2&&owner.food>=1&&(f.gate<500||f.wall<360)){
  const k=f.gate<500?'gate':'wall';owner.gold-=2;owner.food--;f[k]=Math.min(k==='gate'?500:360,f[k]+6);sync(r);worker.action='build'
 }
}
module.exports={setup,battle}
