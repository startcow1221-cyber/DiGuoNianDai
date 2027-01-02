"use strict";
// 16 像素通行格。两军共用静态地形，各自的城门开放。
function riverValley(){
  const bridges=[432,1104];
  const river=y=>1664+56*Math.sin(y*Math.PI/768);
  const ridges=[[1280,670,198,86],[2048,866,198,86],[650,310,270,104],[2678,1226,270,104]];
  const woods=[[1160,1210,205,141],[2168,326,205,141],[1390,265,134,88],[1938,1271,134,88],[330,570,198,112],[2998,966,198,112]];
  const inside=(x,y,[a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1;
  function type(x,y){
    if(Math.abs(x-river(y))<80)return bridges.some(v=>Math.abs(y-v)<64)?'bridge':'water';
    if(ridges.some(r=>inside(x,y,r)))return 'rock';
    if(woods.some(r=>inside(x,y,r)))return 'forest';
    return 'grass';
  }
  function buildable(x,y){
    for(let j=-80;j<=40;j+=8)for(let i=-64;i<=64;i+=8)
      if(type(x+i,y+j)!=='grass')return false;
    return true;
  }
  return {type,buildable,river,ridges,woods,bridges};
}
function separateTroops(units,footprint,canStep,strength=.52){
 const bins=new Map(),cell=54;
 for(const u of units){
  if(u.hp<=0)continue;
  const gx=Math.floor(u.x/cell),gy=Math.floor(u.y/cell);
  const radius=footprint(u);
  for(let y=gy-1;y<=gy+1;y++)for(let x=gx-1;x<=gx+1;x++){
   const list=bins.get(x+256*y);
   if(!list)continue;
   for(const [v,other] of list){
    const dx=u.x-v.x,dy=u.y-v.y,min=radius+other;
    const square=dx*dx+dy*dy;
    if(square>=min*min)continue;
    const d=Math.sqrt(square),push=Math.min(6,(min-d)*strength);
    const ax=d>1e-6?dx/d:Math.cos(u.id),ay=d>1e-6?dy/d:Math.sin(u.id);
    const ux=u.x+ax*push,uy=u.y+ay*push,vx=v.x-ax*push,vy=v.y-ay*push;
    if(canStep(u,ux,uy)){u.x=ux;u.y=uy}
    if(canStep(v,vx,vy)){v.x=vx;v.y=vy}
   }
  }
  const key=Math.floor(u.x/cell)+256*Math.floor(u.y/cell);
  if(!bins.has(key))bins.set(key,[]);
  bins.get(key).push([u,radius]);
 }
}
function troopRadius(kind,spec,narrow){
 const radius=spec?.horse?21:spec?.siege?23:kind==='worker'?10:14;
 return narrow?radius*.72:radius;
}
function battlefieldNav(width,height,terrain=riverValley()) {
  const size=16, cols=Math.ceil(width/size), rows=Math.ceil(height/size), count=cols*rows;
  const cell=(x,y)=>Math.floor(y/size)*cols+Math.floor(x/size);
  const center=i=>({x:(i%cols+.5)*size,y:(Math.floor(i/cols)+.5)*size});
  const costs=new Float32Array(count), parent=new Int32Array(count);
  const blocked=new Uint8Array(count),weight=new Float32Array(count),narrow=new Uint8Array(count);
  // 只存第一象限的格距，保留 Math.hypot 的双精度结果和等距时的选路顺序。
  const distances=new Float64Array(count), visited=new Uint16Array(count);
  let search=0;
  for(let i=0;i<count;i++){
    const {x,y}=center(i),kind=terrain.type(x,y);
    blocked[i]=kind==='water'||kind==='rock';
    narrow[i]=kind==='bridge'||kind==='ford'||kind==='forest';
    weight[i]=kind==='forest'?1.4:1;
    distances[i]=Math.hypot(i%cols,Math.floor(i/cols));
  }
  function distance(dx,dy){
    dx=Math.abs(dx);dy=Math.abs(dy);
    return dx<cols&&dy<rows?distances[dy*cols+dx]:Math.hypot(dx,dy);
  }
  let signature, maps, version=0;
  function sync(buildings) {
    const solid=buildings.filter(b=>b.built&&b.hp>0&&!['trap','barricade'].includes(b.k));
    const key=solid.map(b=>b.id).join(',');
    if(signature===key)return;
    signature=key; version++;
    maps={player:blocked.slice(),enemy:blocked.slice()};
    for(const b of solid){
      const wall=['wall','gate','battlement'].includes(b.k);
      const rx=wall?64:32, ry=wall?48:32;
      for(let y=Math.max(0,b.y-ry);y<Math.min(height,b.y+ry);y+=size)
        for(let x=b.x-rx;x<b.x+rx;x+=size)
          for(const side of ['player','enemy'])
            if(b.k!=='gate'||side!==b.side)maps[side][cell(x,y)]=1;
    }
  }
  const free=(side,x,y)=>x>=0&&x<width&&y>=0&&y<height&&!maps[side][cell(x,y)];
  // 各次寻路共用一个小顶堆。仅重置有效长度，三列数字分别记录格号、估价和入堆时的实际代价。
  const cells=[],estimates=[],travel=[];
  let pending=0;
  function push(i,f){
    let j=pending++;
    while(j){
      const k=(j-1)>>1;
      if(estimates[k]<=f)break;
      cells[j]=cells[k];estimates[j]=estimates[k];travel[j]=travel[k];j=k;
    }
    cells[j]=i;estimates[j]=f;travel[j]=costs[i];
  }
  function pop(){
    const last=--pending;
    if(!last)return;
    let j=0;
    while(j*2+1<last){
      let k=j*2+1;
      if(k+1<last&&estimates[k+1]<estimates[k])k++;
      if(estimates[k]>=estimates[last])break;
      cells[j]=cells[k];estimates[j]=estimates[k];travel[j]=travel[k];j=k;
    }
    cells[j]=cells[last];estimates[j]=estimates[last];travel[j]=travel[last];
  }
  // 八方向 A*，禁止斜穿墙角。封闭目标退到最近可达位置。
  function route(u,x,y){
    const start=cell(u.x,u.y), goal=cell(x,y), grid=maps[u.side];
    const gx=goal%cols,gy=Math.floor(goal/cols);
    // 只读本轮访问过的代价，短距离移动不必清空全地图。
    if(++search>65535){visited.fill(0);search=1}
    visited[start]=search;costs[start]=0;
    let best=start,min=distance(start%cols-gx,Math.floor(start/cols)-gy);
    // 目标在建筑内时，先求最近外沿距离，避免为一次近战搜索整张地图。
    let stop=0;
    if(grid[goal]){
      stop=Infinity;
      // 深山或宽河中间的落点可能离岸远超六格。向外逐圈找最近可走格，
      // 后续方环不可能更近时立即停止，避免每个士兵都搜索整张地图。
      for(let ring=1;ring<stop&&ring<Math.max(cols,rows);ring++){
        for(let dy=-ring;dy<=ring;dy++){
          if(gy+dy<0||gy+dy>=rows)continue;
          const stride=Math.abs(dy)===ring?1:2*ring;
          for(let dx=-ring;dx<=ring;dx+=stride){
            if(gx+dx<0||gx+dx>=cols||grid[goal+dy*cols+dx])continue;
            stop=Math.min(stop,distance(dx,dy));
          }
        }
      }
    }
    pending=0;
    push(start,min);
    while(pending){
      const i=cells[0],g=travel[0];pop();
      if(g!==costs[i])continue;
      const col=i%cols,row=Math.floor(i/cols);
      const d=distance(col-gx,row-gy);
      if(d<min){min=d;best=i}
      if(d<=stop)break;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const j=i+dy*cols+dx;
        if(col+dx<0||col+dx>=cols||j<0||j>=count||grid[j])continue;
        if(dx&&dy&&(grid[i+dx]||grid[i+dy*cols]))continue;
        const next=g+weight[j]*(dx&&dy?Math.SQRT2:1);
        if(visited[j]===search&&costs[j]<=next+.00001)continue;
        visited[j]=search;costs[j]=next;parent[j]=i;
        push(j,next+distance(j%cols-gx,Math.floor(j/cols)-gy));
      }
    }
    const path=[];
    for(let i=best;i!==start;i=parent[i])path.push(center(i));
    if(best===goal)path.unshift({x,y});
    if(u.lane!=null&&Math.abs(u.x-terrain.river(u.y))>100&&
       Math.abs(x-terrain.river(y))>100&&(u.x-terrain.river(u.y))*(x-terrain.river(y))<0){
      // 保留 A* 选桥结果，只在桥面与两岸缓冲区内调整横向位置。
      const crossing=path.find(p=>Math.abs(p.x-terrain.river(p.y))<12);
      const by=crossing&&terrain.bridges.find(v=>Math.abs(v-crossing.y)<64);
      if(by){
        const bx=terrain.river(by),laneY=by+(u.lane-1.5)*26;
        // Keep the A* bridge choice. A wide formation narrows into four
        // parallel lanes, then fans out only after clearing the opposite bank.
        const squad=u.order?.squad||u.squad;
        if(best===goal&&squad?.g.column&&!terrain.tiger&&!terrain.seven){
          const dir=Math.sign(x-u.x);
          const track=by+dir*(laneY-by);
          const entry={x:bx-dir*172,y:track},exit={x:bx+dir*172,y:track};
          const clear=(a,b)=>{
            const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/5);
            for(let j=1;j<=n;j++){
              const t=j/n,px=a.x+(b.x-a.x)*t,py=a.y+(b.y-a.y)*t;
              if(!free(u.side,px,py)||!free(u.side,px,a.y+(b.y-a.y)*(j-1)/n)||
                 !free(u.side,a.x+(b.x-a.x)*(j-1)/n,py))return false;
            }
            return true;
          };
          if((entry.x-u.x)*dir>0&&(x-exit.x)*dir>0&&
             clear(u,entry)&&clear(entry,exit)&&clear(exit,{x,y}))
            return {path:[{x,y},exit,entry],goal,version,x,y};
        }
        const adjusted=[];
        let valid=true;
        for(let i=0;i<path.length;i++){
          const p=path[i],dx=Math.abs(p.x-bx);
          if(dx>152||Math.abs(p.y-by)>150){adjusted.push(p);continue}
          const mix=Math.min(1,(152-dx)/64,(path.length-1-i)/5,i/5);
          const q={x:p.x,y:p.y+(laneY-p.y)*mix};
          const prev=adjusted.at(-1);
          if(!free(u.side,q.x,q.y)){valid=false;break}
          if(prev){
            const steps=Math.ceil(Math.hypot(q.x-prev.x,q.y-prev.y)/5);
            for(let j=1;j<steps;j++){
              if(!free(u.side,prev.x+(q.x-prev.x)*j/steps,prev.y+(q.y-prev.y)*j/steps)){valid=false;break}
            }
          }
          if(!valid)break;
          adjusted.push(q);
        }
        if(valid)return {path:adjusted,goal,version,x,y};
      }
    }
    return {path,goal,version,x,y};
  }
  // 大地图长途军令按同队、通行权限及纵列共用中段。只缓存只读坐标，行军时各自消耗路径。
  // 两端仍独立寻路，无法接上中段（隔山、水或城门）时走各自原路线。
  const columns=new WeakMap();
  // 开阔地提前排阵。沿两段检查通行格和斜角，过桥、穿林及绕障仍走原寻路。
  function openLeg(side,a,b){
    const steps=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/8);
    const clear=(x,y)=>free(side,x,y)&&!narrow[cell(x,y)];
    let x=a.x,y=a.y;
    for(let i=1;i<=steps;i++){
      const nx=a.x+(b.x-a.x)*i/steps,ny=a.y+(b.y-a.y)*i/steps;
      if(!clear(nx,ny)||!clear(nx,y)||!clear(x,ny))return false;
      x=nx;y=ny;
    }
    return true;
  }
  function marchRoute(u,x,y){
    const slot=u.order?.squad||u.squad;
    const join=slot?.join;
    if(join&&x===(u.order?.x??u.tx)&&y===(u.order?.y??u.ty)){
      slot.join=null;
      if(openLeg(u.side,u,join)&&openLeg(u.side,join,{x,y}))
        return {path:[{x,y},join],goal:cell(x,y),version,x,y};
    }
    if(!slot||slot.g.fighters.length<10||(!terrain.tiger&&!terrain.seven)||
       Math.hypot(u.x-x,u.y-y)<1200||!free(u.side,x,y))return route(u,x,y);
    let lanes=columns.get(slot.g);
    if(!lanes){lanes=new Map();columns.set(slot.g,lanes)}
    const key=u.side+':'+Math.max(0,Math.min(3,Math.floor(2+slot.side/65)));
    const base=lanes.get(key);
    if(base&&base.version===version&&Math.hypot(base.x-x,base.y-y)<420&&Math.hypot(base.sx-u.x,base.sy-u.y)<420){
      const road=base.path,a=road.length-26,b=25;
      const enter=route(u,road[a].x,road[a].y);
      const exit=route({...road[b],side:u.side},x,y);
      // route 以目标为数组起点，路径尾在脚下。两段起终点都必须与原路径吻合。
      if(enter.path[0]?.x===road[a].x&&enter.path[0].y===road[a].y&&exit.path[0]?.x===x&&exit.path[0].y===y){
        const path=exit.path.concat(road.slice(b,a),enter.path);
        return {path,goal:cell(x,y),version,x,y};
      }
    }
    const own=route(u,x,y);
    if(own.path.length>65&&own.path[0]?.x===x&&own.path[0].y===y){
      lanes.set(key,{version,x,y,sx:u.x,sy:u.y,path:own.path.slice()});
    }
    return own;
  }
  function move(u,x,y,step){
    x=Math.max(8,Math.min(width-8,x));y=Math.max(8,Math.min(height-8,y));
    step/=weight[cell(u.x,u.y)];
    let r=u.route;
    if(!r||r.version!==version||r.goal!==cell(x,y)||Math.hypot(x-r.x,y-r.y)>6)
      r=u.route=marchRoute(u,x,y);
    while(r.path.length){
      const p=r.path.at(-1), dx=p.x-u.x,dy=p.y-u.y,d=Math.hypot(dx,dy);
      if(d<2 || (d<14 && r.path.length>1 && free(u.side,u.x,r.path.at(-2).y) && free(u.side,r.path.at(-2).x,u.y))){r.path.pop();continue}
      u.vx=dx/d;u.vy=dy/d;
      if(Math.abs(u.vx)>.1)u.face=Math.sign(u.vx);
      const nx=u.x+u.vx*Math.min(d,step),ny=u.y+u.vy*Math.min(d,step);
      if(!free(u.side,nx,ny)){u.route=null;return false}
      u.x=nx;u.y=ny;return false;
    }
    u.vx=u.vy=0;return true;
  }
  function separate(units,types){
    for(const u of units){
      if(!free(u.side,u.x,u.y)){
        // 新建筑完工或出生点落在建筑内，移到最近空地。
        for(let r=8;r<=160;r+=8){
          for(let j=0;j<16;j++){
            const x=u.x+r*Math.cos(j*Math.PI/8),y=u.y+r*Math.sin(j*Math.PI/8);
            if(free(u.side,x,y)){u.x=x;u.y=y;u.route=null;break}
          }
          if(free(u.side,u.x,u.y))break;
        }
      }
    }
    separateTroops(units,u=>troopRadius(u.k,types[u.k],['bridge','ford'].includes(terrain.type(u.x,u.y))),
      (u,x,y)=>free(u.side,x,y),.27);
  }
  return {sync,move,separate,free};
}



module.exports={riverValley,battlefieldNav,separateTroops,troopRadius,layout:{"WORLD_W":3328,"WORLD_H":1536,"PLAYER_BASE":[["hq",3,10],["house",1,9],["house",1,12],["goldvault",2,13],["grainvault",2,8],["barracks",6,9],["rangeCamp",3,8],["stable",6,11],["academy",4,7],["wall",7,7],["wall",7,8],["gate",7,9],["wall",7,10],["wall",7,11],["wall",7,12],["tower",8,8],["tower",8,11],["ballista",8,10],["beacon",6,7]],"ENEMY_BASE":[["hq",22,5],["house",24,5],["house",24,3],["goldvault",23,2],["grainvault",23,7],["barracks",19,5],["rangeCamp",20,6],["stable",21,4],["academy",21,8],["wall",18,3],["wall",18,4],["gate",18,5],["wall",18,6],["wall",18,7],["tower",17,4],["tower",17,7],["ballista",17,5]],"RESOURCE_NODES":[{"ore":"copper","gx":5,"gy":11,"kind":"gold"},{"ore":"copper","gx":20,"gy":4,"kind":"gold"},{"ore":"grain","gx":4,"gy":9,"kind":"food"},{"ore":"grain","gx":21,"gy":6,"kind":"food"},{"ore":"silver","gx":8,"gy":4,"kind":"gold"},{"ore":"silver","gx":17,"gy":11,"kind":"gold"},{"ore":"harvest","gx":8,"gy":13,"kind":"food"},{"ore":"harvest","gx":17,"gy":2,"kind":"food"},{"ore":"gold","gx":11,"gy":9,"kind":"gold"},{"ore":"gold","gx":14,"gy":6,"kind":"gold"},{"ore":"harvest","gx":10,"gy":4,"kind":"food"},{"ore":"harvest","gx":15,"gy":11,"kind":"food"}],"TW":128,"TH":96,"posts":[{"kind":"mine","name":"金脉","art":"goldmine","bonus":"共 1200 金 · 每秒 +2","landmark":"山麓","x":1050,"y":205,"duration":6,"owner":null,"claim":null,"progress":0},{"kind":"mine","name":"金脉","art":"goldmine","bonus":"共 1200 金 · 每秒 +2","landmark":"山麓","x":2278,"y":1331,"duration":6,"owner":null,"claim":null,"progress":0},{"kind":"food","name":"粮仓","art":"grainvault","bonus":"共 1200 粮 · 每秒 +2","landmark":"河湾","x":1360,"y":1416,"duration":6,"owner":null,"claim":null,"progress":0},{"kind":"food","name":"粮仓","art":"grainvault","bonus":"共 1200 粮 · 每秒 +2","landmark":"河湾","x":1968,"y":120,"duration":6,"owner":null,"claim":null,"progress":0},{"kind":"watch","name":"望楼","art":"beacon","bonus":"照亮渡口周边","landmark":"桥畔","x":1460,"y":550,"duration":6,"owner":null,"claim":null,"progress":0},{"kind":"watch","name":"望楼","art":"beacon","bonus":"照亮渡口周边","landmark":"桥畔","x":1868,"y":986,"duration":6,"owner":null,"claim":null,"progress":0},{"kind":"relic","name":"遗迹","art":"academy","bonus":"一次 +120 金、60 粮","landmark":"古道","x":1500,"y":112,"duration":3,"owner":null,"claim":null,"progress":0},{"kind":"relic","name":"遗迹","art":"academy","bonus":"一次 +120 金、60 粮","landmark":"古道","x":1828,"y":1424,"duration":3,"owner":null,"claim":null,"progress":0},{"kind":"camp","name":"流民营","art":"house","bonus":"救援 1 名农夫","landmark":"林外","x":1010,"y":1435,"duration":3,"owner":null,"claim":null,"progress":0},{"kind":"camp","name":"流民营","art":"house","bonus":"救援 1 名农夫","landmark":"林外","x":2318,"y":101,"duration":3,"owner":null,"claim":null,"progress":0}]}};
