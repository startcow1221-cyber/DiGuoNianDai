(()=>{
'use strict';
const $=id=>document.getElementById(id),cv=$('map'),c=cv.getContext('2d'),pi=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const groups={编辑:'选择 平移 橡皮',山川:'林地 山丘 河流 道路 石桥 山岩 湖泊',草木:'松树 阔叶 红枫 花丛 野草 芦苇',生灵:'鸟群 鹿 野兔 鱼群 渔船',物产:'金矿 银矿 铜矿 麦田 丰田',地标:'洛邑 虎牢关 村落 烽台 出生点'};
const kinds=Object.values(groups).join(' ').split(' ').slice(3),paths=['河流','道路'],scatter=groups.草木.split(' '),mines=['金矿','银矿','铜矿','麦田','丰田'];
const dims={'洛邑示例':[2400,1500],'空白草原':[3328,1536],'双桥河谷':[3328,1536],'虎牢关':[6400,4800],'七雄争霸':[5400,5400],'九州逐鹿':[5400,5400]};
let terrain,regionKey,doc,bg,sel,mode='选择',drag,zoom=1,X=0,Y=0,clock=0,preview=false,back=[],future=[],dirty=true;
const key='zhanzhan-map-v1',snap=()=>JSON.stringify(doc),say=s=>$('hint').textContent=s;
function add(k,x,y,s=1){let o={k,x,y,s,r:0};
 if(['林地','山丘'].includes(k)){
  if(!doc.relief){
   doc.relief=true;
   for(let [name,kind] of [['woods','林地'],['ridges','山丘']])for(let [x,y,w,h] of terrain[name])doc.items.push({k:kind,x,y,w,h,s:1,r:0})
  }
  o.w=145;o.h=85
 }if(paths.includes(k))o.points=[[0,0]];if(mines.includes(k))o.amount=[16000,12000,6000,7200,9600][mines.indexOf(k)];doc.items.push(o);return o}
function create(base){
 doc={version:1,name:base,base,lighting:'dawn',weather:'晴朗',power:50,items:[]};
 if(MapPresets[base]){doc=structuredClone(MapPresets[base]);doc.lighting="dawn";return}
 if(base==='洛邑示例'){
 add('出生点',230,810);add('出生点',2170,810);
 let river=add('河流',0,465,1.55);river.points=[[0,0],[380,-30],[760,20],[1040,-120],[1470,-150],[1980,10],[2400,-60]];
 add('道路',0,825).points=[[0,0],[600,20],[1200,0],[1850,45],[2400,0]];
 add('道路',1200,0).points=[[0,0],[0,1500]];
 add('石桥',1200,335,1.45);add('洛邑',1200,825,1.25);
 for(let i=0;i<115;i++){let a=i*2.4,d=80+160*Math.abs(Math.sin(i*37));add(['松树','阔叶','红枫','阔叶'][i%4],[430,1940,2050,520][i%4]+Math.cos(a)*d,[1060,1130,220,175][i%4]+Math.sin(a)*d*.58,.7+(i%7)*.1)}
 for(const [k,x,y] of [['山岩',410,230],['山岩',1950,180],['村落',635,660],['麦田',460,665],['银矿',780,1170],['铜矿',1820,675],['金矿',1640,1170],['鸟群',1070,210],['鹿',690,990],['野兔',1740,970],['渔船',570,460],['烽台',1490,500]])add(k,x,y,1.3);
 }
}
function regions(){return (doc.season||'原景')+JSON.stringify(doc.items.filter(o=>['林地','山丘'].includes(o.k)))}
function ground(keep=false){
 const [w,h]=dims[doc.base],k=doc.base;
 let t=k==='双桥河谷'?riverValley():k==='虎牢关'?tigerPass():k==='七雄争霸'?sevenLand({size:w}):k==='九州逐鹿'?realmLandscape({size:w,tiles:Array(25).fill(0)}):{roads:[],woods:[],ridges:[],fields:[],type:()=> 'grass',empty:true};
 if(doc.relief){
  for(let [name,kind] of [['woods','林地'],['ridges','山丘']]){
   t[name].splice(0,t[name].length,...doc.items.filter(o=>o.k===kind).map(o=>[o.x,o.y,o.w*o.s,o.h*o.s]))
  }
 }
 source=litBase=null;soil=null;t.editorScene=true;t.editorSeason=doc.season;t.editorAutumn=doc.season==='秋景';regionKey=regions();terrain=t;
 if(t.seven)t.separateCapital=true;
 brush=mapBrush(c,doc,terrain);bg=paintValley(t,w,h,Math.min(1,3000/w));if(!keep)fit()
}
function fit(){const [w,h]=dims[doc.base];zoom=Math.min(cv.width/w,cv.height/h)*.97;X=(cv.width-w*zoom)/2;Y=(cv.height-h*zoom)/2;dirty=true}
function zoomBy(f,x=cv.width/2,y=cv.height/2){let z=clamp(zoom*f,.025,5);X=x-(x-X)*z/zoom;Y=y-(y-Y)*z/zoom;zoom=z;dirty=true}
let brush,soil,sites=[];
function soilLayer(w,h){
 if(!soil){
  soil=document.createElement('canvas');
  const z=Math.min(1,2400/Math.max(w,h));
  soil.width=Math.ceil(w*z);soil.height=Math.ceil(h*z);
  const g=soil.getContext('2d');g.scale(soil.width/w,soil.height/h);
  sites=mapBrush(g,doc,terrain).ecology(w,h)
 }
 return soil
}
// Cache terrain independently of movable objects. Keep the original terrain resolution.
let litBase,source;
const sprites=new Map(),dawn=dawnPaint(91221);
function sunlit(w,h){
 if(source===bg)return litBase;
 const z=Math.min(1,1440/w);
 const surface=document.createElement('canvas');
 surface.width=Math.round(w*z);surface.height=Math.round(h*z);
 const g=surface.getContext('2d',{willReadFrequently:true});
 g.drawImage(bg,0,0,surface.width,surface.height);
 if(doc.season!=='冬景'){
  const soil=g.getImageData(0,0,surface.width,surface.height).data;
  dawnPaint(91221).meadow(g,surface.width,surface.height,1,soil,true)
 }
 litBase=document.createElement('canvas');litBase.width=bg.width;litBase.height=bg.height;
 const out=litBase.getContext('2d');out.drawImage(bg,0,0);
 out.globalAlpha=.62;out.drawImage(surface,0,0,bg.width,bg.height);
 source=bg;return litBase
}
function treeLayer(w,h){
 const el=document.createElement('canvas');el.width=w*2;el.height=h*2;
 const g=el.getContext('2d',{willReadFrequently:true});g.scale(2,2);g.lineCap=g.lineJoin='round';return g
}
function draw(o,t){
 if(doc.lighting!=='dawn'||!['红枫','阔叶','松树'].includes(o.k)){brush.draw(o,t);return}
 const {x,y,s,k}=o;
 if((x+160*s)*zoom+X<0||(x-160*s)*zoom+X>cv.width||(y+60*s)*zoom+Y<0||(y-170*s)*zoom+Y>cv.height)return;
 const i=Math.abs(Math.round(x*7+y*13))%12;
 c.save();c.translate(x,y);
 c.save();c.rotate(.39);dawn.glow(c,25*s,0,56*s,19*s,'#13242788');c.restore();
 c.transform(.89+(i%4)*.065,0,(i%5-2)*.042,.9+(i%3)*.085,0,0);
 c.translate(-x,-y);brush.draw(o,t);
 if(k!=='松树'&&(doc.season==='秋景'||k==='红枫'&&(!doc.season||doc.season==='原景'))){
  const key=k+i;
  if(!sprites.has(key)){
   const a={k,x:96+i*7,y:96,s:1,r:0};
   sprites.set(key,dawnPaint(91221+i).crown(a,{items:[a],weather:'晴朗',power:50,season:'秋景'},treeLayer,2))
  }
  c.translate(x,y);c.rotate(o.r*Math.PI/180);c.scale(s,s);
  c.transform(1,0,.033*Math.sin(t*1.7-x*.006-y*.0017),1,0,0);
  c.drawImage(sprites.get(key),-72,-145,144,150)
 }
 c.restore()
}
function morningLight(t,w,h){
 const strength=doc.weather==='晴朗'?1:1-doc.power*.008;
 c.save();c.globalCompositeOperation='screen';
 c.globalAlpha=strength*.78;
 dawn.glow(c,0,0,w*.67,h*.73,'#ffad4c5a');
 const size=Math.min(w,h);
 c.rotate(.39);
 for(let j=-4;j<14;j++){
  const x=w*(.11+.064*j+.09*Math.sin(19*j)),y=size*(j*.105+.035*Math.sin(j*47)+.003*Math.sin(t*.5+j));
  const len=size*(.24+.12*Math.cos(j*27));
  dawn.glow(c,x,y,len*1.4,size*.038,'#ffbb4a23');
  dawn.glow(c,x,y,len,size*.009,'#ffd77b3d');
  dawn.glow(c,x,y+size*.014,len*.76,size*.003,'#fff1b029')
 }
 c.restore()
}

const priority=o=>brush.priority(o);
function paint(t,exporting=false){
 const [w,h]=dims[doc.base];c.clearRect(0,0,cv.width,cv.height);c.save();c.translate(X,Y);c.scale(zoom,zoom);c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(doc.lighting==="dawn"?sunlit(w,h):bg,0,0,w,h);
 c.drawImage(soilLayer(w,h),0,0,w,h);
 brush.groundLife(sites,t,{x:X,y:Y,zoom},cv.width,cv.height);
 c.lineJoin=c.lineCap='round';
 for(let o of doc.items.slice().sort((a,b)=>priority(a)-priority(b)||a.y-b.y))draw(o,t);
 brush.wind(terrain.woods,t,{x:X,y:Y,zoom},cv.width,cv.height);
 if(doc.lighting==="dawn")morningLight(t,w,h);
 if(sel&&!exporting&&!preview){
 c.strokeStyle='#fff2a7';c.lineWidth=2/zoom;c.beginPath();if(sel.w)c.ellipse(sel.x,sel.y,sel.w*sel.s,sel.h*sel.s,0,0,pi*2);else c.arc(brush.position(sel).x,brush.position(sel).y,Math.max(13/zoom,22*sel.s),0,pi*2);c.stroke();
 if(sel.points)brush.trail(sel.points.map(([a,b])=>[a*sel.s+sel.x,b*sel.s+sel.y]),'#fff2a7',2/zoom)
 }
 brush.weather(t,w,h);
 c.restore();dirty=false;
}
function tick(ms){if(dirty||ms-clock>65){clock=ms;paint(ms/1000)}requestAnimationFrame(tick)}
// Use the same curved river stroke as the brush. Advice only, never move user objects.
function habitat(o){
 if(!o||!['鱼群','渔船','石桥','鹿','野兔','麦田','丰田','村落','烽台'].includes(o.k))return '';
 const need=['鱼群','渔船','石桥'].includes(o.k);
 const wet=brush.biome().wet(o.x,o.y);
 return wet===need?'':need?' · 建议置于水面':' · 建议移到岸上'
}
function refresh(){
 dirty=true;$('lighting').value=doc.lighting||'original';$('name').value=doc.name;$('season').value=doc.season||'原景';$('weather').value=doc.weather;$('power').value=doc.power;
 $('title').textContent=doc.base+' · '+dims[doc.base].join('×');
 $('desc').textContent=Object.keys(dims).indexOf(doc.base)<2?'可编辑场景 · 本地草稿':'原版山川 · 选中林地和山丘可调整';
 $('selected').textContent=sel?sel.k+habitat(sel):'笔刷 · '+mode;$('copy').disabled=$('remove').disabled=!sel;
 $('undo').disabled=!back.length;$('redo').disabled=!future.length;
 $('props').replaceChildren();
 if(sel){$('scale').value=sel.s*100;
 for(let [key,title,min,max] of [['x','横坐标',0,dims[doc.base][0]],['y','纵坐标',0,dims[doc.base][1]],['r','旋转',-360,360],['w','半宽',5,600],['h','半高',5,600],['amount','储量',1,999999]]){
 if(!(key in sel)||key==='r'&&(sel.points||sel.w))continue;
 let label=document.createElement('label'),el=document.createElement('input');el.type='number';el.value=sel[key];el.min=min;el.max=max;label.append(title,el);$('props').append(label);
 el.onchange=()=>{const old=snap();sel[key]=clamp(Math.round(Number(el.value)),min,max);record(old)}
 }}
 $('list').replaceChildren(...doc.items.map((o,i)=>new Option((i+1)+' · '+o.k,i,false,o===sel)).reverse());if(!sel)$('list').selectedIndex=-1;
 $('info').textContent=doc.items.length+' 个对象 · '+Math.round(zoom*100)+'%';
}
function record(old){
 soil=null;brush.resetHabitat();
 if(regions()!==regionKey)ground(true);
 if(old!==snap()){back.push(old);if(back.length>40)back.shift();future=[]}
 try{localStorage.setItem(key,snap())}catch{say('本地草稿不可用，请保存地图文件')}
 refresh()
}
function reset(data){const prev=doc?.base;doc=data;brush=mapBrush(c,doc,terrain);sel=null;if(prev!==doc.base||!bg)ground();record(snap())}
function history(a,b){if(a.length){b.push(snap());reset(JSON.parse(a.pop()))}}
function tool(k){sel=null;mode=k;$('scale').value=100;for(let e of $('tools').querySelectorAll('button'))e.classList.toggle('on',e.textContent===k);say(k==='选择'?'点选并拖动对象，右键平移':k==='平移'?'拖动画布':k==='橡皮'?'点击删除对象':paths.includes(k)||scatter.includes(k)?'拖动绘制'+k:'点击放置'+k);refresh()}
for(let [g,str] of Object.entries(groups)){let h=document.createElement('h2');h.textContent=g;$('tools').append(h);for(let k of str.split(' ')){let b=document.createElement('button');b.textContent=k;b.onclick=()=>tool(k);$('tools').append(b)}}
function pos(e){const [w,h]=dims[doc.base];return [clamp(Math.round((e.offsetX-X)/zoom),0,w),clamp(Math.round((e.offsetY-Y)/zoom),0,h)]}
function pick(x,y){
 let target=null,best=Infinity;
 for(let o of doc.items){const at=brush.position(o);let d=Math.hypot(x-at.x,y-at.y),radius=(o.w||{洛邑:250,虎牢关:190,山岩:90,湖泊:110,村落:85,石桥:65}[o.k]||40)*o.s;
 if(o.points){for(let i=1;i<o.points.length;i++){let [a,b]=o.points[i-1],[u,v]=o.points[i];u-=a;v-=b;let m=(x-o.x)/o.s-a,n=(y-o.y)/o.s-b,f=clamp((m*u+n*v)/(u*u+v*v||1),0,1);d=Math.min(d,Math.hypot(m-u*f,n-v*f)*o.s)}d+=10;radius+=20*o.s}
 if(d<Math.max(12/zoom,radius)&&d<best){target=o;best=d}}
 return target
}
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{
 if(drag)return;
 let [x,y]=pos(e);cv.setPointerCapture(e.pointerId);
 if(!preview&&mode!=='平移'&&e.button===0&&(e.offsetX<X||e.offsetY<Y||e.offsetX>X+dims[doc.base][0]*zoom||e.offsetY>Y+dims[doc.base][1]*zoom))return;
 let k=preview||e.button!==0?'平移':mode;
 drag={id:e.pointerId,k,x,y,a:e.clientX,b:e.clientY,X,Y,old:snap(),s:$('scale').value/100};
 if(k==='平移')return;
 if(k==='选择'||k==='橡皮'){sel=pick(x,y);if(sel){drag.dx=sel.x-x;drag.dy=sel.y-y;if(k==='橡皮'){doc.items.splice(doc.items.indexOf(sel),1);sel=null}}}
 else if(doc.items.length<3000)sel=add(k,x,y,drag.s);else{drag=null;say('已达 3000 个对象');return}
 dirty=true
};
cv.onpointermove=e=>{
 const d=drag;if(!d||d.id!==e.pointerId)return;let [x,y]=pos(e),[w,h]=dims[doc.base];
 if(d.k==='平移'){X=d.X+e.clientX-d.a;Y=d.Y+e.clientY-d.b}
 else if(d.k==='选择'&&sel){if(brush.position(sel)!==sel)brush.resetHabitat();sel.x=clamp(x+d.dx,0,w);sel.y=clamp(y+d.dy,0,h)}
 else if(Math.hypot(x-d.x,y-d.y)>(paths.includes(d.k)?8:32)*d.s){
 if(paths.includes(d.k)&&sel.points.length<2000)sel.points.push([(x-sel.x)/sel.s,(y-sel.y)/sel.s]);
 if(scatter.includes(d.k)&&doc.items.length<3000)sel=add(d.k,x,y,d.s);
 d.x=x;d.y=y
 }dirty=true
};
cv.onpointerup=cv.onpointercancel=e=>{if(drag?.id!==e.pointerId)return;if(sel?.points?.length===1)sel.points.push([120,0]);record(drag.old);drag=null};
cv.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY<0?1.15:1/1.15,e.offsetX,e.offsetY);$('info').textContent=doc.items.length+' 个对象 · '+Math.round(zoom*100)+'%'};
$('fit').onclick=()=>{fit();refresh()};$('plus').onclick=()=>{zoomBy(1.35);refresh()};$('minus').onclick=()=>{zoomBy(1/1.35);refresh()};
$('preview').onclick=()=>{preview=!preview;document.body.classList.toggle('preview',preview);$('preview').textContent=preview?'返回编辑':'预览'};
$('list').onchange=e=>{let i=+e.target.value;tool('选择');sel=doc.items[i];X=cv.width/2-sel.x*zoom;Y=cv.height/2-sel.y*zoom;refresh()};
$('remove').onclick=()=>{if(!sel)return;let s=snap();doc.items.splice(doc.items.indexOf(sel),1);sel=null;record(s)};
$('copy').onclick=()=>{if(!sel||doc.items.length>=3000)return;let s=snap();sel=JSON.parse(JSON.stringify(sel));sel.x=clamp(sel.x+45,0,dims[doc.base][0]);doc.items.push(sel);record(s)};
$('undo').onclick=()=>history(back,future);$('redo').onclick=()=>history(future,back);
for(let id of ['lighting','name','weather','season','power','scale'])$(id).onchange=e=>{let old=snap(),v=e.target.value;if(id==='scale'){if(sel)sel.s=Number(v)/100}else doc[id]=id==='power'?Number(v):v.trim()||doc.base;record(old)};
$('base').onchange=e=>{let k=e.target.value;if(!k)return;e.target.value='';let old=snap();create(k);ground();tool('选择');record(old)};
function download(blob,ext){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=doc.name+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('play').onclick=()=>{
 try{
  const d=WarMaps.prepare(doc).custom;
  try{localStorage.setItem('battle-map-v1',JSON.stringify(d))}catch{}
  say('在单机备战或联机房间选择「导入地图」载入下载的文件');
  download(new Blob([JSON.stringify(d)],{type:'application/json'}),'.json')
 }catch(e){say(e.message)}
};
$('save').onclick=()=>download(new Blob([snap()],{type:'application/json'}),'.json');
$('png').onclick=()=>{let prev=[cv.width,cv.height,X,Y,zoom];const [w,h]=dims[doc.base];X=Y=0;zoom=Math.min(1,3200/w);cv.width=w*zoom;cv.height=h*zoom;paint(clock/1000,true);cv.toBlob(b=>download(b,'.png'));[cv.width,cv.height,X,Y,zoom]=prev;dirty=true};
function valid(d){
 if(!d||d.lighting!==undefined&&!["original","dawn"].includes(d.lighting)||d.season!==undefined&&!['原景','春景','夏景','秋景','冬景'].includes(d.season)||d.version!==1||!Object.hasOwn(dims,d.base)||typeof d.name!=='string'||d.name.length>30||!Array.from($('weather').options).some(o=>o.value===d.weather)||!Number.isFinite(d.power)||d.power<0||d.power>100||!Array.isArray(d.items)||d.items.length>3000)return false;
 let n=0;
 return d.items.filter(o=>o?.k==='林地'||o?.k==='山丘').reduce((v,o)=>v+o.w*o.h*o.s**2,0)<=3500000&&d.items.every(o=>o&&(!['林地','山丘'].includes(o.k)||d.relief===true&&[o.w,o.h].every(n=>Number.isFinite(n)&&n>0&&n<=600))&&kinds.includes(o.k)&&[o.x,o.y,o.r,o.s].every(Number.isFinite)&&o.x>=0&&o.y>=0&&o.x<=dims[d.base][0]&&o.y<=dims[d.base][1]&&Math.abs(o.r)<=360&&o.s>=.25&&o.s<=3&&(!mines.includes(o.k)||Number.isInteger(o.amount)&&o.amount>0&&o.amount<=999999)&&(paths.includes(o.k)?Array.isArray(o.points)&&o.points.length>=2&&o.points.length<=2000&&(n+=o.points.length)<=100000&&o.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=30000)):o.points===undefined))
}
$('open').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>8e6)throw Error();let d=JSON.parse(await f.text());if(!valid(d))throw Error();let old=snap();reset(d);record(old);say('地图已载入')}catch{say('无法读取，请检查地图版本和文件内容')}e.target.value=''};
new ResizeObserver(()=>{cv.width=cv.clientWidth;cv.height=cv.clientHeight;fit();refresh()}).observe(cv);
try{let d=JSON.parse(localStorage.getItem(key));if(valid(d))doc=d}catch{}
if(!doc)create('洛邑示例');ground();tool('选择');requestAnimationFrame(tick)
})();
