(()=>{
'use strict';
const $=id=>document.getElementById(id),cv=$('map'),c=cv.getContext('2d'),pi=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const groups={编辑:'选择 平移 橡皮',山川:'河流 道路 石桥 山岩 湖泊',草木:'松树 阔叶 红枫 花丛 野草 芦苇',生灵:'鸟群 鹿 野兔 鱼群 渔船',物产:'金矿 银矿 铜矿 麦田',地标:'洛邑 虎牢关 村落 烽台 出生点'};
const kinds=Object.values(groups).join(' ').split(' ').slice(3),paths=['河流','道路'],scatter=groups.草木.split(' '),mines=['金矿','银矿','铜矿','麦田'];
const dims={'洛邑示例':[2400,1500],'空白草原':[3328,1536],'双桥河谷':[3328,1536],'虎牢关':[6400,4800],'七雄争霸':[5400,5400],'九州逐鹿':[5400,5400]};
let doc,bg,sel,mode='选择',drag,zoom=1,X=0,Y=0,clock=0,preview=false,back=[],future=[],dirty=true;
const key='zhanzhan-map-v1',snap=()=>JSON.stringify(doc),say=s=>$('hint').textContent=s;
function add(k,x,y,s=1){let o={k,x,y,s,r:0};if(paths.includes(k))o.points=[[0,0]];if(mines.includes(k))o.amount=[16000,12000,6000,7200][mines.indexOf(k)];doc.items.push(o);return o}
function create(base){
 doc={version:1,name:base,base,weather:'晴朗',power:50,items:[]};
 if(base==='七雄争霸')add('洛邑',2700,2700,1.45);
 if(base==='虎牢关')add('虎牢关',3200,2400);
 if(base==='洛邑示例'){
 let river=add('河流',0,465,1.55);river.points=[[0,0],[380,-30],[760,20],[1040,-120],[1470,-150],[1980,10],[2400,-60]];
 add('道路',0,825).points=[[0,0],[600,20],[1200,0],[1850,45],[2400,0]];
 add('道路',1200,0).points=[[0,0],[0,1500]];
 add('石桥',1200,335,1.45);add('洛邑',1200,825,1.25);
 for(let i=0;i<115;i++){let a=i*2.4,d=80+160*Math.abs(Math.sin(i*37));add(['松树','阔叶','红枫','阔叶'][i%4],[430,1940,2050,520][i%4]+Math.cos(a)*d,[1060,1130,220,175][i%4]+Math.sin(a)*d*.58,.7+(i%7)*.1)}
 for(const [k,x,y] of [['山岩',410,230],['山岩',1950,180],['村落',635,660],['麦田',460,665],['银矿',780,1170],['铜矿',1820,675],['金矿',1640,1170],['鸟群',1070,210],['鹿',690,990],['野兔',1740,970],['渔船',570,460],['烽台',1490,500]])add(k,x,y,1.3);
 }
}
function ground(){
 const [w,h]=dims[doc.base],k=doc.base;
 let t=k==='双桥河谷'?riverValley():k==='虎牢关'?tigerPass():k==='七雄争霸'?sevenLand({size:w}):k==='九州逐鹿'?realmLandscape({size:w,tiles:Array(25).fill(0)}):{roads:[],woods:[],ridges:[],fields:[],type:()=> 'grass',empty:true};
 if(t.seven)t.separateCapital=true;
 bg=paintValley(t,w,h,Math.min(1,3000/w));fit()
}
function fit(){const [w,h]=dims[doc.base];zoom=Math.min(cv.width/w,cv.height/h)*.97;X=(cv.width-w*zoom)/2;Y=(cv.height-h*zoom)/2;dirty=true}
function zoomBy(f,x=cv.width/2,y=cv.height/2){let z=clamp(zoom*f,.025,5);X=x-(x-X)*z/zoom;Y=y-(y-Y)*z/zoom;zoom=z;dirty=true}
function oval(x,y,w,h,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fill()}
function line(points,col,width){c.beginPath();for(let p of points)c.lineTo(...p);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function trail(points,color,width){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length-1;i++){
 const [x,y]=points[i],[u,v]=points[i+1];
 c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
 }
 c.lineTo(...points[points.length-1]);c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
const stamps=new Map();
function landmark(k){
 if(!stamps.has(k)){
 const layer=document.createElement('canvas');layer.width=1100;layer.height=900;
 const g=layer.getContext('2d');g.translate(550,450);
 if(k==='洛邑')capital(g);else scenic(g,passRandom(74),'gate');
 stamps.set(k,layer)
 }
 c.drawImage(stamps.get(k),-550,-450)
}
function draw(o,t){
 const {k,x,y,s,r}=o;c.save();c.translate(x,y);c.scale(s,s);c.rotate(r*pi/180);
 const rand=i=>Math.abs(Math.sin(i*387.45+x*.04+y*.17));
 if(k==='洛邑'||k==='虎牢关')landmark(k);
 else if(k==='村落')village(c,1,t,false);
 else if(k==='鹿'||k==='野兔')grazing(c,0,0,t,k==='野兔',0,1);
 else if(paths.includes(k)){
 const river=k==='河流';
 for(let [col,w] of river?[['#716244',108],['#ccb680',101],['#80aca1',91],['#488b91',77],['#387783',56]]:[['#99855488',61],['#ccaf78',53],['#d8c08a',39]])trail(o.points,col,w);
 c.setLineDash(river?[12,35,4,19]:[7,11]);c.lineDashOffset=river?-t*11:0;trail(o.points,river?'#d8fff7aa':'#94764288',2)
 }else if(k==='湖泊'){oval(0,0,123,78,'#c2b079');oval(0,0,118,73,'#75a59a');oval(0,0,108,64,'#397782');for(let i=0;i<20;i++)oval(Math.sin(i*4)*75+Math.sin(t+i)*4,Math.cos(i*33)*38,7,1,'#fff9cf77')}
 else if(k==='石桥'){c.fillStyle='#48463c';c.fillRect(-45,-82,90,164);for(let j=-8;j<8;j++){c.fillStyle=j%2?'#b4a98c':'#c0b698';c.fillRect(-37,j*10,74,9);for(let d of [-43,38]){c.fillStyle='#e0d7b9';c.fillRect(d,j*10,5,9)}}}
 else if(['松树','阔叶','红枫'].includes(k)){
 oval(9,1,29,10,'#26342166',.22);line([[0,0],[0,-58]],'#634634',7);
 for(let i=0;i<14;i++){let a=i*2.4,b=i%3;let u=Math.cos(a)*18,v=-39+Math.sin(a)*16-i;
 let col=(k==='红枫'?['#82381f','#bf5928','#ed9b43']:['#24483c','#437052','#8da649'])[b];
 if(k==='松树'){c.beginPath();let w=29-i*1.4;c.moveTo(-w,-10-i*5);c.lineTo(0,-46-i*5);c.lineTo(w,-10-i*5);c.fillStyle=['#203f36','#345e45','#487448','#749551'][Math.floor(i/4)];c.fill();line([[-w,-10-i*5],[0,-46-i*5]],'#ffe79944',1.4)}else{oval(u,v,16,14,col);oval(u-4,v-7,9,5,'#ffd87844')}}
 }else if(scatter.includes(k)){for(let i=0;i<22;i++){let a=rand(i)*48-24,b=rand(i+5)*15-8;let h=rand(i+4)*(k==='芦苇'?33:12);line([[a,b],[a+Math.sin(i+t)*4,b-h]],'#667537',1.7);if(k==='花丛'||k==='芦苇')oval(a,b-h,2,2,i%3?'#fce9ab':'#dc7948')}}
 else if(k==='山岩'||mines.slice(0,3).includes(k)){
 oval(8,0,60,15,'#29291666');if(k==='山岩')c.scale(1.75,2);
 for(let i=0;i<10;i++){let a=rand(i)*76-38,h=16+rand(i+2)*32;c.fillStyle='#585442';c.beginPath();c.moveTo(a-21,0);c.lineTo(a-8,-h);c.lineTo(a+11,-h*.85);c.lineTo(a+21,1);c.fill();line([[a-19,-4],[a-7,-h],[a+9,-h*.85]],'#a69c7e',6)}
 if(k!=='山岩'){oval(0,-11,15,16,'#34291f');line([[-18,1],[-16,-28],[16,-28],[18,1]],'#94643b',6);for(let i=0;i<13;i++)oval(rand(i)*80-40,rand(i+3)*11-4,6,4,['#ffce41','#d2edff','#e1864e'][mines.indexOf(k)],i)}
 }else if(k==='麦田'){c.fillStyle='#947038';c.fillRect(-69,-40,138,80);for(let i=-36;i<40;i+=6)line([[-65,i],[65,i]],'#e7c35f',4)}
 else if(k==='鸟群'){for(let i=0;i<9;i++){let a=i*23-90+Math.sin(t)*13,b=Math.abs(i-4)*12-25,w=Math.sin(5*t+i)*8;line([[a-10,b-w],[a,b],[a+10,b-w]],'#332f23',2.3)}}
 else if(k==='鱼群'){for(let i=0;i<8;i++)oval(Math.sin(i+t)*33,Math.cos(i*8+t)*16,6,2,'#eec486',Math.cos(i+t))}
 else if(k==='渔船'){c.translate(0,Math.sin(t)*2);oval(0,0,34,8,'#543827');oval(0,-3,29,5,'#b78951');line([[0,0],[0,-43]],'#4a3525',3);c.fillStyle='#efdbab';c.fillRect(1,-40,23,30)}
 else if(k==='烽台'){c.fillStyle='#836b49';c.fillRect(-23,-50,46,50);for(let i=-2;i<=2;i++)line([[i*11,-52],[i*11,-42]],'#afa080',7);line([[0,-54],[0,-91]],'#503926',3);c.fillStyle='#b34227';c.fillRect(1,-90,27,15)}
 else {oval(0,0,24,24,'#1e423d');c.fillStyle='#ffe6ac';c.font='bold 23px serif';c.textAlign='center';c.fillText(String(doc.items.filter(a=>a.k===k).indexOf(o)+1),0,8)}
 c.restore()
}
const priority=o=>['河流','湖泊','道路','石桥'].indexOf(o.k)+1||5;
function paint(t,exporting=false){
 const [w,h]=dims[doc.base];if(!exporting)$('info').textContent=doc.items.length+' 个对象 · '+Math.round(zoom*100)+'%';c.clearRect(0,0,cv.width,cv.height);c.save();c.translate(X,Y);c.scale(zoom,zoom);c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(bg,0,0,w,h);
 c.lineJoin=c.lineCap='round';
 for(let o of doc.items.slice().sort((a,b)=>priority(a)-priority(b)||a.y-b.y))draw(o,t);
 if(sel&&!exporting&&!preview){
 c.strokeStyle='#fff2a7';c.lineWidth=2/zoom;c.beginPath();c.arc(sel.x,sel.y,Math.max(13/zoom,22*sel.s),0,pi*2);c.stroke();
 if(sel.points)trail(sel.points.map(([a,b])=>[a*sel.s+sel.x,b*sel.s+sel.y]),'#fff2a7',2/zoom)
 }
 const k=doc.weather,p=doc.power/100;
 if(k!=='晴朗'){
 c.globalAlpha=p*(k==='薄雾'?.43:.28);c.fillStyle=k==='薄雾'||k==='飘雪'?'#e8ede3':'#13263e';c.fillRect(0,0,w,h);
 c.globalAlpha=p;const snow=k==='飘雪';
 if(k==='雷雨'&&t%9<.18){c.globalAlpha*=.23;c.fillStyle='white';c.fillRect(0,0,w,h)}
 if(k!=='薄雾')for(let i=0;i<500;i++){let x=(i*1777+t*50)%w,y=(i*631+t*(snow?60:560))%h;if(snow)oval(x,y,3,3,'white');else line([[x,y],[x-4,y+20]],'#e8f9ff',2)}
 }
 c.restore();dirty=false;
}
function tick(ms){if(dirty||ms-clock>65){clock=ms;paint(ms/1000)}requestAnimationFrame(tick)}
function refresh(){
 dirty=true;$('name').value=doc.name;$('weather').value=doc.weather;$('power').value=doc.power;
 $('title').textContent=doc.base+' · '+dims[doc.base].join('×');
 $('desc').textContent=Object.keys(dims).indexOf(doc.base)<2?'可编辑场景 · 本地草稿':'原版地形锁定 · 编辑新增对象';
 $('selected').textContent=sel?sel.k:'笔刷 · '+mode;$('copy').disabled=$('remove').disabled=!sel;
 $('undo').disabled=!back.length;$('redo').disabled=!future.length;
 $('props').replaceChildren();
 if(sel){$('scale').value=sel.s*100;
 for(let [key,title,min,max] of [['x','横坐标',0,dims[doc.base][0]],['y','纵坐标',0,dims[doc.base][1]],['r','旋转',-360,360],['amount','储量',1,999999]]){
 if(!(key in sel)||key==='r'&&sel.points)continue;
 let label=document.createElement('label'),el=document.createElement('input');el.type='number';el.value=sel[key];el.min=min;el.max=max;label.append(title,el);$('props').append(label);
 el.onchange=()=>{const old=snap();sel[key]=clamp(Math.round(Number(el.value)),min,max);record(old)}
 }}
 $('list').replaceChildren(...doc.items.map((o,i)=>new Option((i+1)+' · '+o.k,i,false,o===sel)).reverse());if(!sel)$('list').selectedIndex=-1;
 $('info').textContent=doc.items.length+' 个对象 · '+Math.round(zoom*100)+'%';
}
function record(old){
 if(old!==snap()){back.push(old);if(back.length>40)back.shift();future=[]}
 try{localStorage.setItem(key,snap())}catch{say('本地草稿不可用，请保存地图文件')}
 refresh()
}
function reset(data){const prev=doc?.base;doc=data;sel=null;if(prev!==doc.base||!bg)ground();record(snap())}
function history(a,b){if(a.length){b.push(snap());reset(JSON.parse(a.pop()))}}
function tool(k){sel=null;mode=k;$('scale').value=100;for(let e of $('tools').querySelectorAll('button'))e.classList.toggle('on',e.textContent===k);say(k==='选择'?'点选并拖动对象，右键平移':k==='平移'?'拖动画布':k==='橡皮'?'点击删除对象':paths.includes(k)||scatter.includes(k)?'拖动绘制'+k:'点击放置'+k);refresh()}
for(let [g,str] of Object.entries(groups)){let h=document.createElement('h2');h.textContent=g;$('tools').append(h);for(let k of str.split(' ')){let b=document.createElement('button');b.textContent=k;b.onclick=()=>tool(k);$('tools').append(b)}}
function pos(e){const [w,h]=dims[doc.base];return [clamp(Math.round((e.offsetX-X)/zoom),0,w),clamp(Math.round((e.offsetY-Y)/zoom),0,h)]}
function pick(x,y){
 let target=null,best=Infinity;
 for(let o of doc.items){let d=Math.hypot(x-o.x,y-o.y),radius=({洛邑:250,虎牢关:190,山岩:90,湖泊:110,村落:85,石桥:65}[o.k]||40)*o.s;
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
 else if(d.k==='选择'&&sel){sel.x=clamp(x+d.dx,0,w);sel.y=clamp(y+d.dy,0,h)}
 else if(Math.hypot(x-d.x,y-d.y)>(paths.includes(d.k)?8:32)*d.s){
 if(paths.includes(d.k)&&sel.points.length<2000)sel.points.push([(x-sel.x)/sel.s,(y-sel.y)/sel.s]);
 if(scatter.includes(d.k)&&doc.items.length<3000)sel=add(d.k,x,y,d.s);
 d.x=x;d.y=y
 }dirty=true
};
cv.onpointerup=cv.onpointercancel=e=>{if(drag?.id!==e.pointerId)return;if(sel?.points?.length===1)sel.points.push([120,0]);record(drag.old);drag=null};
cv.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY<0?1.15:1/1.15,e.offsetX,e.offsetY)};
$('fit').onclick=()=>{fit();refresh()};$('plus').onclick=()=>{zoomBy(1.35);refresh()};$('minus').onclick=()=>{zoomBy(1/1.35);refresh()};
$('preview').onclick=()=>{preview=!preview;document.body.classList.toggle('preview',preview);$('preview').textContent=preview?'返回编辑':'预览'};
$('list').onchange=e=>{let i=+e.target.value;tool('选择');sel=doc.items[i];X=cv.width/2-sel.x*zoom;Y=cv.height/2-sel.y*zoom;refresh()};
$('remove').onclick=()=>{if(!sel)return;let s=snap();doc.items.splice(doc.items.indexOf(sel),1);sel=null;record(s)};
$('copy').onclick=()=>{if(!sel||doc.items.length>=3000)return;let s=snap();sel=JSON.parse(JSON.stringify(sel));sel.x=clamp(sel.x+45,0,dims[doc.base][0]);doc.items.push(sel);record(s)};
$('undo').onclick=()=>history(back,future);$('redo').onclick=()=>history(future,back);
for(let id of ['name','weather','power','scale'])$(id).onchange=e=>{let old=snap(),v=e.target.value;if(id==='scale'){if(sel)sel.s=Number(v)/100}else doc[id]=id==='power'?Number(v):v.trim()||doc.base;record(old)};
$('base').onchange=e=>{let k=e.target.value;if(!k)return;e.target.value='';let old=snap();create(k);ground();tool('选择');record(old)};
function download(blob,ext){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=doc.name+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('save').onclick=()=>download(new Blob([snap()],{type:'application/json'}),'.json');
$('png').onclick=()=>{let prev=[cv.width,cv.height,X,Y,zoom];const [w,h]=dims[doc.base];X=Y=0;zoom=Math.min(1,3200/w);cv.width=w*zoom;cv.height=h*zoom;paint(clock/1000,true);cv.toBlob(b=>download(b,'.png'));[cv.width,cv.height,X,Y,zoom]=prev;dirty=true};
function valid(d){
 if(!d||d.version!==1||!Object.hasOwn(dims,d.base)||typeof d.name!=='string'||d.name.length>30||!Array.from($('weather').options).some(o=>o.value===d.weather)||!Number.isFinite(d.power)||d.power<0||d.power>100||!Array.isArray(d.items)||d.items.length>3000)return false;
 let n=0;
 return d.items.every(o=>o&&kinds.includes(o.k)&&[o.x,o.y,o.r,o.s].every(Number.isFinite)&&o.x>=0&&o.y>=0&&o.x<=dims[d.base][0]&&o.y<=dims[d.base][1]&&Math.abs(o.r)<=360&&o.s>=.25&&o.s<=3&&(!mines.includes(o.k)||Number.isInteger(o.amount)&&o.amount>0&&o.amount<=999999)&&(paths.includes(o.k)?Array.isArray(o.points)&&o.points.length>=2&&o.points.length<=2000&&(n+=o.points.length)<=100000&&o.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=30000)):o.points===undefined))
}
$('open').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>8e6)throw Error();let d=JSON.parse(await f.text());if(!valid(d))throw Error();let old=snap();reset(d);record(old);say('地图已载入')}catch{say('无法读取，请检查地图版本和文件内容')}e.target.value=''};
new ResizeObserver(()=>{cv.width=cv.clientWidth;cv.height=cv.clientHeight;fit();refresh()}).observe(cv);
try{let d=JSON.parse(localStorage.getItem(key));if(valid(d))doc=d}catch{}
if(!doc)create('洛邑示例');ground();tool('选择');requestAnimationFrame(tick)
})();
