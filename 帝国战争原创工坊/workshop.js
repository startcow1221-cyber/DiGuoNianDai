const $=id=>document.getElementById(id),clone=v=>structuredClone(v);
const tag=(p,k,t)=>{const e=document.createElement(k);if(t!=null)e.textContent=t;p.append(e);return e};
const btn=(p,t,fn)=>{const b=tag(p,"button",t);b.onclick=fn;return b};
function opts(e,list,v){e.replaceChildren();for(const [k,s] of Object.entries(list))e.add(new Option(s,k));e.value=v}
function select(p,title,list,v,fn){tag(p,"label",title);const e=tag(p,"select");opts(e,list,v);e.onchange=()=>fn(e.value)}
let db={format:"ew-ink-2",list:clone(roster),id:"CHU_phoenix_L3"},u,act="idle",pos=0,run=true,group="CHU",tab="kit",bone="head",zoom=1,dx=0,dy=0,flip=false,debug=false;
const cache="empire.ink.qin.02",undo=[],redo=[];
let timer,drag,last;
function notify(t){$("toast").textContent=t;$("toast").hidden=false;clearTimeout(timer);timer=setTimeout(()=>$("toast").hidden=true,2100)}
function record(){undo.push(clone(db));if(undo.length>35)undo.shift();redo.length=0}
function store(){
 try{localStorage.setItem(cache,JSON.stringify(db));$("status").textContent="原创绘制  ·  已保存至本机"}catch{$("status").textContent="请下载工程保存"}
 $("undo").disabled=!undo.length;$("redo").disabled=!redo.length;
}
// 先列正式阵营，兼容样兵保留在末尾。
const nationNames=Object.fromEntries([...nations].sort(([,a],[,b])=>Number(!!a.sample)-Number(!!b.sample)).map(([id,n])=>[id,n.name]));
for(const [id,name] of Object.entries({...nationNames,ALL:"全部",OWN:"自建"})){
 tag($("nations"),"button",name).dataset.n=id;
}
function change(key,val){
 record();u[key]=val;
 if(key==="side"){
  const n=nations.get(val);
  if(!Object.hasOwn(n.roles,u.role))u.role=n.defaultRole||"swordsman";
  u.helm=n.helmFor?.(u)??n.helm;u.coat=n.coat;
  if(!Object.hasOwn(n.weapons,u.weapon))u.weapon=formations[u.role][1];
  filters(val)
 }
 if(key==="role"||key==="side")return choose(u.id);
 store();catalog();panel()
}
function draw(canvas,item,mode,time,scale,x,y,mirror,bones){
 const g=canvas.getContext("2d");g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
 g.translate(x,y);g.scale(mirror?-scale:scale,scale);
 return paint(g,item,mode,time,bones,bone)
}
function roleOptions(side){return nations.get(side)?.roles||types}
function catalog(){
 const box=$("roster"),top=box.scrollTop;box.replaceChildren();
 for(const b of document.querySelectorAll("[data-n]"))b.classList.toggle("on",b.dataset.n===group);
 for(const item of db.list){
  if(group!=="ALL"&&(group==="OWN"?!item.custom:item.side!==group))continue;
  if($("tier").value&&item.tier!==+$("tier").value)continue;
  if($("kind").value&&item.role!==$("kind").value)continue;
  if(!(item.name+item.id).toLowerCase().includes($("search").value.toLowerCase()))continue;
  const b=btn(box,"",()=>choose(item.id));b.title=item.name;b.classList.toggle("on",db.id===item.id);
  const cv=tag(b,"canvas");cv.width=cv.height=138;
  const nation=nations.get(item.side),center=nation?.catalogX?.(item)??(item.weapon==="banner"?43:65);
  draw(cv,item,"idle",.14,nation?.catalogScale?.(item)??(item.weapon==="banner" ? .4 : item.horse ? .41 : .49),center,132,false,false);
  const label=nation?.weaponsFor?.(item)?.[item.weapon]??nation?.weapons[item.weapon]??weapons[item.weapon];
  const n=tag(b,"span",item.name);tag(n,"small",item.custom?"自建角色":(ranks[item.tier]?ranks[item.tier]+" · ":"")+label+"  /  "+(item.horse?"骑战":"步战"));
 }
 $("total").textContent=box.children.length+" 名";box.scrollTop=top;
 if(!box.children.length)tag(box,"p","暂无匹配角色，可新建副本。")
}
function choose(id){
 db.id=id;u=db.list.find(v=>v.id===id);pos=dx=dy=0;zoom=1;clips=actionsFor(u);
 for(const [key,name] of Object.entries(nations.get(u.side)?.motionNames||{})){
  if(clips[key])clips[key]=[name,...clips[key].slice(1)]
 }
 if(!clips[act])act="idle";
 opts($("motion"),Object.fromEntries(Object.entries(clips).map(([k,v])=>[k,v[0]])),act);
 const rankBox=$("levels");rankBox.replaceChildren();
 if(u.tier&&!u.custom)for(let i=1;i<=3;i++){
  const id=u.id.replace(/L[123]$/,"L"+i);
  if(db.list.some(v=>v.id===id))btn(rankBox,"L"+i+" "+ranks[i],()=>{
   if($("tier").value)$("tier").value=i;choose(id)
  }).classList.toggle("on",i===u.tier);
 }
 $("title").textContent=$("name").value=u.name;$("serial").textContent=id;
 catalog();panel();timeline();store();$("roster").querySelector(".on")?.scrollIntoView({block:"nearest"})
}
function setRun(v){run=v;$("play").textContent=run?"暂停":"播放"}
function timeline(){
 $("motion").value=act;
 $("motion").title="全部动作 · "+Object.values(clips).map(c=>c[0]).join("、");$("states").replaceChildren();
 for(const [id,[label]] of Object.entries(clips).slice(0,5)){
  const b=btn($("states"),label,()=>{act=id;pos=0;setRun(tab!=="keys"&&tab!=="bones");timeline();panel()});
  b.classList.toggle("on",act===id);
 }
 $("marks").replaceChildren();for(const a of u.frames[act]?.[bone]||[])tag($("marks"),"b","").style.left=a[0]*100+"%";
}
function numeric(box,label,v,fn){
 tag(box,"label",label);const row=tag(box,"div");row.className="row";
 const a=tag(row,"input"),b=tag(row,"input");
 a.type="range";b.type="number";
 for(const e of [a,b]){
  Object.assign(e,{min:-180,max:180,step:1,value:Math.round(v)});
  e.onchange=()=>{record();fn(Math.max(-180,Math.min(180,Number(e.value))));store();timeline();panel();catalog()};
 }
 a.oninput=()=>b.value=a.value
}
function panel(){
 const box=$("edit"),top=box.scrollTop;box.replaceChildren();
 document.querySelectorAll("[data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===tab));
 $("hint").textContent=tab==="bones"?"拖动关节点调整姿态":"拖动平移 · 滚轮缩放";
 if(tab==="kit"){
  const shortcuts=tag(box,"div");shortcuts.className="choices";
 for(const [k,[name]] of Object.entries(clips).slice(5)){
  btn(shortcuts,name,()=>{act=k;pos=0;setRun(true);timeline();panel()}).classList.toggle("on",act===k);
 }
 tag(box,"label","联机军服 · 只改衣袖、领口和袍摆");
 const swatches=tag(box,"div");swatches.className="choices";
 uniformColors.forEach((v,i)=>{
  const b=btn(swatches,String(i+1),()=>change('uniform',v));
  b.style.background=v;b.style.color='#151a21';b.style.textShadow='0 0 3px white';b.style.outline=u.uniform===v?'2px solid white':'none';
 });
 const custom=tag(swatches,"input");custom.type="color";custom.value=u.uniform||u.cloth;custom.title="自定义军服色";custom.onchange=()=>change('uniform',custom.value);
 btn(swatches,"原色",()=>change("uniform",""));
 const colors=tag(box,"div");colors.className="colors";
  for(const [key,label] of Object.entries({cloth:"战袍",armor:"护甲",skin:"肤色",horseColor:"马匹"})){
   const l=tag(colors,"label",label),c=tag(l,"input");c.type="color";c.value=u[key];c.onchange=()=>change(key,c.value)
  }
  const nation=nations.get(u.side),twoHanded=["bow","cross","siegeBow","repeat","banner","pi"];
  if(u.side==="ZHAO")twoHanded.push("shaft","ge","halberd","lance","spear","hoe");
  if(u.side==="QI")twoHanded.push("ge","halberd");
  for(const [key,title,list] of [["helm","头饰",nation.helmsFor?.(u)??nation.helms],["coat","甲衣",nation.coats],["weapon","兵器",nation.weaponsFor?.(u)??nation.weapons],["shield","副手",{tower:"漆饰大盾",round:"小盾",none:"无盾"}]]){
   tag(box,"label",title);const row=tag(box,"div");row.className="choices";
   for(const [id,name] of Object.entries(list)){
    const b=btn(row,name,()=>{record();u[key]=id;if(key==="weapon"&&twoHanded.includes(id))u.shield="none";panel();catalog();store()});
    b.classList.toggle("on",u[key]===id);b.disabled=key==="shield"&&twoHanded.includes(u.weapon)
   }
  }
  tag(box,"label","装束与坐骑");const row=tag(box,"div");row.className="choices";
  for(const [key,label] of Object.entries({beard:"胡须",cape:"披风",horse:"战马"}))btn(row,label,()=>change(key,!u[key])).classList.toggle("on",u[key]);
 }else if(tab==="bind"){
  select(box,"所属阵营",nationNames,u.side,v=>change("side",v));
  select(box,"兵种",roleOptions(u.side),u.role,v=>change("role",v));
  tag(box,"label","战场缩略预览 · 32 / 48 / 64 像素");
  const cv=tag(box,"canvas");cv.id="field";cv.width=260;cv.height=106;
  tag(box,"p","下拉菜单可选专属动作，游戏包包含全部动作。人物朝右绘制，导出跟随翻转方向。");
  btn(box,"导出素材 ↗",()=>$("output").click());
 }else{
  select(box,"关节点",joints,bone,v=>{bone=v;timeline();panel()});
  const keys=tab==="keys",at=+pos.toFixed(3),frames=u.frames[act]?.[bone]||[],current=frames.find(k=>k[0]===at);
  if(keys){
   tag(box,"p","拖动时间轴定位，修改偏移或角度即可插入关键帧。当前进度 "+Math.round(at*100)+"%");
   const row=tag(box,"div");row.className="choices";
   for(const key of frames)btn(row,Math.round(key[0]*100)+"%",()=>{pos=key[0];setRun(false);panel()}).classList.toggle("on",key===current)
  }else tag(box,"p","拖动图中关节点或输入局部坐标偏移。基础姿态影响该角色所有动作。");
  const base=u.bones[bone]||[0,0,0];
  const raw=poseFor({...u,frames:{}},act,pos)[bone],full=poseFor(u,act,pos)[bone];
  const delta=full.map((v,i)=>v-raw[i]);
  ["水平偏移","垂直偏移","旋转角度"].forEach((label,i)=>numeric(box,label,keys?delta[i]:base[i],v=>{
   if(keys){
    const list=(u.frames[act]??={})[bone]??=[];
    if(current)current[i+1]=v;
    else{delta[i]=v;list.push([at,...delta]);list.sort((a,b)=>a[0]-b[0])}
   }else(u.bones[bone]??=[0,0,0])[i]=v;
  }));
  const reset=btn(box,keys?"删除当前帧":"还原关节",()=>{
   record();if(keys)u.frames[act][bone]=frames.filter(k=>k!==current);else delete u.bones[bone];store();panel();timeline();catalog();
  });reset.disabled=keys&&!current
 }
 box.scrollTop=top
}
const view=$("view");
let prev=performance.now();
function update(now){
 const duration=clips[act][1];
 if(run)pos=(pos+Math.min(.08,(now-prev)/1000)*Number($("speed").value)/duration)%1;
 prev=now;
 const d=Math.min(devicePixelRatio,2),w=Math.round(view.clientWidth*d),h=Math.round(view.clientHeight*d);
 if(w!==view.width||h!==view.height){view.width=w;view.height=h}
 const wide=["attack","stab","hook","charge","breach","combo","death","brace"].includes(act);
 const size=zoom*(nations.get(u.side).scale?.(u)??1)*Math.min(w/(wide?445:u.horse?390:362),h/(u.horse?392:335));
 const offset=nations.get(u.side).previewOffset?.(u,act);
 const x=w/2+dx*d+(u.weapon==="banner"?(flip?36:-36)*size:0),y=h*.5+size*((u.horse?142:114)+(offset?.[1]||0))+dy*d;
 last={x,y,d,size,...draw(view,u,act,pos,size,x,y,flip,debug||tab==="bones"||tab==="keys")};
 $("percent").textContent=Math.round(zoom*100)+"%";$("time").value=pos*1000;
 $("clock").textContent=(pos*duration).toFixed(2)+" / "+duration.toFixed(2)+" s";
 const field=$("field");
 if(field){
  const g=field.getContext("2d");g.resetTransform();g.clearRect(0,0,260,106);
  for(const [i,num] of [32,48,64].entries()){
   const sc=num/(u.horse?290:220);
   g.save();g.translate(offset?[35,105,203][i]:42+i*83,86);g.scale(flip?-sc:sc,sc);
   if(offset)g.translate(...offset);
   paint(g,u,act,pos);g.restore()
  }
 }
 requestAnimationFrame(update)
}
view.onpointerdown=e=>{
 view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,dx,dy};
 if(tab!=="bones")return;
 const x=(e.offsetX*last.d-last.x)/last.size*(flip?-1:1),y=(e.offsetY*last.d-last.y)/last.size;
 let min=17*last.d/last.size;
 for(const [k,[a,b]] of Object.entries(last.points)){
  const dist=Math.hypot(a-x,b-y);if(dist<min){bone=k;drag.b=k;min=dist}
 }
 if(drag.b){setRun(false);drag.base=u.bones[bone]||[0,0,0];drag.inv=last.matrix[bone].inverse();panel();timeline()}
};
view.onpointermove=e=>{
 if(!drag)return;
 let x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(!drag.b){dx=drag.dx+x;dy=drag.dy+y;return}
 if(!drag.dirty){record();drag.dirty=true}
 const m=drag.inv,b=drag.base;
 x*=last.d/last.size*(flip?-1:1);y*=last.d/last.size;
 u.bones[drag.b]=[b[0]+x*m.a+y*m.c,b[1]+x*m.b+y*m.d,b[2]]
};
view.onlostpointercapture=()=>{if(drag?.dirty){store();panel();catalog()}drag=null};
view.onwheel=e=>{e.preventDefault();zoom=Math.min(4,Math.max(.3,zoom*(e.deltaY>0 ? .9 : 1.1)))};
$("plus").onclick=()=>zoom=Math.min(4,zoom*1.1);$("minus").onclick=()=>zoom=Math.max(.3,zoom/1.1);
$("reset").onclick=()=>{zoom=1;dx=dy=0;flip=false};
$("flip").onclick=()=>flip=!flip;$("debug").onclick=()=>$("debug").classList.toggle("on",debug=!debug);
$("play").onclick=()=>{if(tab==="keys"&&!run){tab="kit";panel()}setRun(!run)};
$("motion").onchange=e=>{act=e.target.value;pos=0;setRun(tab!=="keys"&&tab!=="bones");timeline();panel()};
$("time").oninput=e=>{pos=Number(e.target.value)/1000;setRun(false);if(tab==="keys")panel()};
$("tabs").onclick=e=>{if(!e.target.dataset.t)return;tab=e.target.dataset.t;if(tab==="bones"||tab==="keys")setRun(false);$("edit").scrollTop=0;panel()};
function filters(v){group=v;opts($("kind"),{"":"全部兵种",...roleOptions(v)},"");$("search").value=$("kind").value=$("tier").value="";catalog()}
$("nations").onclick=e=>{if(e.target.dataset.n)filters(e.target.dataset.n)};
$("kind").onchange=$("search").oninput=catalog;
$("name").onchange=e=>{change("name",e.target.value.trim()||u.name);$("title").textContent=e.target.value=u.name};
$("clone").onclick=()=>{record();const unit={...clone(u),id:"ink_"+Date.now(),custom:true,name:u.name+" 副本"};db.list.push(unit);filters("OWN");choose(unit.id);$("name").select()};
function restore(a,b){if(a.length){b.push(clone(db));db=a.pop();filters("ALL");choose(db.id)}}
$("undo").onclick=()=>restore(undo,redo);$("redo").onclick=()=>restore(redo,undo);
function download(filename,data){
 const a=document.createElement("a");a.download=filename;a.href=URL.createObjectURL(data);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function json(name,data){download(name+".json",new Blob([JSON.stringify(data)],{type:"application/json"}))}
$("save").onclick=()=>json("帝国战争-原创人物工程",db);
// 以完整 ID 合并。自建、改名、改阵营和自定义关键帧都以用户工程为准。
function includePresets(data){
 const present=new Map(data.list.map(i=>[i.id,i]));
 for(const item of roster){
  const saved=present.get(item.id);
  if(!saved)data.list.push(clone(item));
  else nations.get(item.side)?.migratePreset?.(saved,item)
 }
 return data
}
function valid(o){
 const nums=a=>Array.isArray(a)&&a.every(Number.isFinite);
 return o?.format==="ew-ink-2"&&Array.isArray(o.list)&&new Set(o.list.map(i=>i.id)).size===o.list.length&&o.list.some(i=>i.id===o.id)&&o.list.every(i=>
 nations.has(i.side)&&typeof i.name==="string"&&typeof i.id==="string"&&Object.hasOwn(types,i.role)&&[i.armor,i.skin,i.cloth,i.horseColor].every(s=>/^#[0-9a-f]{6}$/i.test(s))&&
 Object.values(i.bones).every(a=>nums(a)&&a.length===3)&&Object.values(i.frames).every(m=>Object.values(m).every(a=>Array.isArray(a)&&a.every(f=>nums(f)&&f.length===4))));
}
$("open").onclick=()=>$("file").click();
$("file").onchange=async e=>{
 try{const data=JSON.parse(await e.target.files[0].text());if(!valid(data))throw Error();record();db=includePresets(data);filters("ALL");choose(db.id);notify("已导入，可撤销")}
 catch{notify("请选用本工坊保存的原创人物工程")}e.target.value="";
};
document.onkeydown=e=>{
 if(e.ctrlKey&&e.key==="s"){e.preventDefault();$("save").click()}
 if(e.ctrlKey&&e.key==="z"&&e.target.tagName!=="INPUT"){e.preventDefault();$("undo").click()}
};
function exportSet(type){
 const single=type==="still",size=+$("size").value,fps=+$("fps").value,frames=[],index={};
 for(const id of type==="pack"?Object.keys(clips):[act]){
  const [,duration,loop]=clips[id],count=single?1:Math.ceil(duration*fps);
  index[id]={start:frames.length,count,duration,loop};
  for(let j=0;j<count;j++)frames.push([id,single?pos:j/(loop?count:count-1)])
 }
 const cols=Math.ceil(Math.sqrt(frames.length)),rows=Math.ceil(frames.length/cols);
 if(cols*rows*size*size>24000000)throw Error("请降低分辨率或帧率");
 const tmp=document.createElement("canvas"),g=tmp.getContext("2d",{willReadFrequently:true});
 tmp.width=tmp.height=640;
 let left=640,top=640,right=0,bottom=0;
 for(const [id,time] of frames){
  draw(tmp,u,id,time,1,320,422,flip,false);
  const pixels=g.getImageData(0,0,640,640).data;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
   const x=(i>>2)%640,y=Math.floor(i/2560);
   left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1)
  }
 }
 if(left<=0||top<=0||right>=640||bottom>=640||right<=left)throw Error("姿态超出画幅，请检查关节偏移");
 const scale=(size-10)/Math.max(right-left,bottom-top);
 const anchor=[size/2+(320-(left+right)/2)*scale,size/2+(422-(top+bottom)/2)*scale];
 const out=document.createElement("canvas");out.width=size*cols;out.height=size*rows;
 tmp.width=tmp.height=size;
 frames.forEach(([id,time],n)=>{
  draw(tmp,u,id,time,scale,...anchor,flip,false);
  out.getContext("2d").drawImage(tmp,n%cols*size,Math.floor(n/cols)*size)
 });
 if(type==="pack")json(u.id+"-game",{format:"empire-sprite-v1",id:u.id,name:u.name,side:u.side,role:u.role,tier:u.tier||1,size,cols,rows,anchor,flip,clips:index,image:out.toDataURL()});
 else out.toBlob(blob=>download(u.id+"-"+act+"-"+type+".png",blob));
 $("modal").close();notify("已生成 "+frames.length+" 帧")
}
$("output").onclick=()=>{setRun(false);$("estimate").textContent="游戏包包含 "+Object.keys(clips).length+" 组动作、透明图集和脚底锚点。";$("modal").showModal()};
$("close").onclick=()=>$("modal").close();
for(const type of ["still","sheet","pack"])$(type).onclick=()=>{try{exportSet(type)}catch(e){$("estimate").textContent=e.message}};
opts($("tier"),{"":"全部等级",1:"L1 新兵",2:"L2 老兵",3:"L3 精锐"},"");
 $("tier").onchange=catalog;
opts($("kind"),{"":"全部兵种",...types},"");
opts($("motion"),Object.fromEntries(Object.entries(clips).map(([k,v])=>[k,v[0]])),"idle");
try{const saved=JSON.parse(localStorage.getItem(cache));if(valid(saved))db=includePresets(saved)}catch{}
group=db.list.find(i=>i.id===db.id).side;opts($("kind"),{"":"全部兵种",...roleOptions(group)},"");
choose(db.id);requestAnimationFrame(update);

