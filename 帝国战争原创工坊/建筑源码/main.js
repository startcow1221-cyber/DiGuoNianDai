const entries=Object.keys(categories).flatMap(key=>Object.entries(realms)
 .filter(([,realm])=>Object.hasOwn(realm.labels,key))
 .map(([nation,realm])=>({id:nation+'-'+key,nation,key,label:realm.labels[key]})));
const byId=new Map(entries.map(e=>[e.id,e]));
if(byId.size!==entries.length)throw Error('重复建筑 ID');
let selected=entries[0];
function defaults({nation,key}){
 const [roof,wall,wood]=realms[nation].colors;
 return {roof,wall,wood,rise:100,body:100,window:3,door:100,base:100,orn:true,material:key==='house'||realms[nation].straw?.includes(key)?'茅草':'瓦片',size:100,flip:false,shadow:32,stage:'完工',damage:0}
}
// 固定种子的均匀采样。坐标只计算一次，动画各帧使用同一层纹理。
const specks=(()=>{
 let seed=389;
 const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 return Array.from({length:2200},()=>[340*next()-170,320*next()-305])
})();
function grain(ctx){
 specks.forEach(([x,y],j)=>{ctx.fillStyle=j%2?'#ffe4b327':'#170e0626';ctx.fillRect(x,y,2,1)})
}
function paint(canvas,entry,t=0,model=settings[entry.id]){
 o=model;c=canvas.getContext('2d');c.clearRect(0,0,480,400);c.save();c.translate(240,350);c.scale(o.flip?-o.size/100:o.size/100,o.size/100);
 c.lineJoin='round';c.globalAlpha=o.shadow/100;dot(6,2,entry.key==='house'?126:182,'#261705',24);c.globalAlpha=1;
 const rubble=o.stage==='废墟',ruin=o.stage==='坍塌',build=o.stage==='施工',repair=o.stage==='维修';
 const broken=ruin||rubble?100:o.stage==='受损'?Math.max(56,o.damage):repair?Math.max(48,o.damage):o.damage;
 const realm=realms[entry.nation];
 c.save();
 if(realm.ownStages)realm.draw(entry.key,t);
 else{
 c.beginPath();
 if(o.stage==='受损'||repair){
  const y=-(380-3.5*broken);
  c.moveTo(-220,50);
  for(let j=0;j<=40;j++)c.lineTo(-220+j*11,y+Math.sin(j*1.7)*11+Math.cos(j*.34)*29);
  c.lineTo(220,50)
 }else c.rect(-220,-(build?66:ruin?14:380-3.5*broken),440,420);
 c.clip();if(!rubble)realm.draw(entry.key);
 }
 c.globalCompositeOperation='source-atop';
 // 正面墙段横排相接，明暗只沿上下变化，避免每段左亮右暗露出接缝。
 const shade=realm.ownStages&&entry.key==='wall'?c.createLinearGradient(0,-250,0,60):c.createLinearGradient(-150,-220,145,-25);shade.addColorStop(0,'#fff0b728');shade.addColorStop(.53,'#92542a00');shade.addColorStop(1,'#1a101256');
 c.fillStyle=shade;c.fillRect(-210,-350,420,400);
 grain(c);
 c.restore();
 if(realm.ownStages){c.restore();return}
 if(repair||o.stage==='受损'){
  path([[-42,-86],[-19,-64],[-34,-53],[-8,-20],[-17,-50],[-4,-62]],'#392522',null);
  if(repair){
   for(const x of [-100,-48])line(x,0,x,-123,o.wood,7);
   for(let j=0;j<6;j++)box(-106,-15-j*20,64,5,'#e4b572');
   for(let j=0;j<3;j++)box(37,-8-j*9,76,8,'#d7a35b')
  }
 }
 if(ruin){
  for(const [x,y,angle] of [[-56,-34,.51],[45,-41,-.73],[72,-16,.15]])local(x,y,1,()=>{
   c.rotate(angle);box(-66,-6,132,12,o.wood);box(-44,-18,88,12,o.roof);
   for(let i=-4;i<=4;i++)line(i*9,-17,i*9,-7,ink,2)
  })
 }
 if(rubble)for(let i=-4;i<=4;i++)local(i*24,-3,.83,()=>{
  c.rotate(i*.77);box(-25,-8,50,15,i%2?o.wood:o.wall)
 });
 if(build){for(let j=-3;j<=3;j++)box(j*42-2,-144,5,148,'#795034');for(let k=0;k<3;k++){box(-136,-130+46*k,272,5,'#b38a52');for(let j=-3;j<3;j++)line(j*42,-130+k*46,j*42+42,-85+k*46,ink,2)}}
 if(broken||ruin)for(let j=0;j<broken*.55;j++){const x=Math.sin(j*17)*120,y=Math.cos(j*6)*13;local(x,y,.7,()=>{c.rotate(j);box(-10,-5,20,10,j%2?'#65503a':o.roof)})}
 if(o.stage==='燃烧')for(let i=0;i<15;i++){let x=Math.sin(i*2.4)*78,y=-22-i%4*18,h=44+23*Math.sin(i+t*5);local(x,y,1,()=>{dot(6,-h-10,13,'#37251c66');path([[-14,0],[-10,-h*.6],[0,-h*.42],[6,-h],[16,-7],[8,5]],'#e54216dd',null);path([[-7,0],[3,-h*.58],[9,0]],'#ffce45',null)})}
 c.restore()
}
const fields={roof:['屋面色','color'],wall:['墙面色','color'],wood:['梁柱色','color'],material:['屋面',['瓦片','茅草']],rise:['屋顶高度',75,106],body:['墙身高度',75,105],window:['窗格数量',2,6],door:['门宽',65,130],base:['台基高度',65,110],orn:['纹饰','checkbox'],size:['整体尺寸',65,102],flip:['左右镜像','checkbox'],shadow:['投影浓度',0,65],stage:['状态',['完工','施工','受损','燃烧','维修','坍塌','废墟']],damage:['破损程度',0,100]};
const storageKey='dw-realms-v2',format='ew-buildings-project-v2';
const notice=text=>$('notice').textContent=text;
function checked(id,model,legacy=false){
 const schema=fields;
 // v2 试画稿可能带有 A/B 选择。齐取宽殿，赵取叠台，其他编辑照旧。
 if(['qi-hq','zhao-hq'].includes(id)&&['A','B'].includes(model?.plan))delete model.plan;
 // 旧样稿没有方案字段。只迁移旧默认配色，保留单独调过的色板。
 if(legacy&&byId.get(id)?.nation==='qi'&&model&&typeof model==='object'){
  const original=['#376366','#eed4a6','#844832'];
  if(['roof','wall','wood'].every((k,i)=>model[k]===original[i])){
   [model.roof,model.wall,model.wood]=realms.qi.colors
  }
 }
 if(!byId.has(id)||!model||Object.keys(model).length!==Object.keys(schema).length)throw Error('建筑或字段不符');
 for(const [key,[name,kind,max]] of Object.entries(schema)){
  const v=model[key];
  if(!(Array.isArray(kind)?kind.includes(v):kind==='color'?typeof v==='string'&&/^#[\da-f]{6}$/i.test(v):
    kind==='checkbox'?typeof v==='boolean':Number.isInteger(v)&&v>=kind&&v<=max))throw Error(id+' 的'+name+'无效')
 }
 return model
}
function project(data){
 const legacy=data?.format==='ew-buildings-project-v1';
 if((!legacy&&data?.format!==format)||!data.settings||Array.isArray(data.settings)||!Object.keys(data.settings).length)throw Error('工程版本或格式不符');
 for(const [id,model] of Object.entries(data.settings))checked(id,model,legacy);
 return data.settings
}
function saveLocal(models){
 try{localStorage.setItem(storageKey,JSON.stringify({format,settings:models}));notice('');return true}
 catch{notice('本机保存失败，请下载工程备份');return false}
}
function loadLocal(){
 const models=Object.fromEntries(entries.map(e=>[e.id,defaults(e)]));
 try{
  const saved=localStorage.getItem(storageKey);
  if(saved)return Object.assign(models,project(JSON.parse(saved)));
  let found=false;
  legacyKeys.forEach((key,index)=>['qin','chu'].forEach((nation,side)=>{
   const old=localStorage.getItem('dw-realms-'+(2*index+side)),id=nation+'-'+key;
   if(old){models[id]=checked(id,{...models[id],...JSON.parse(old)});found=true}
  }));
  if(found)saveLocal(models)
 }catch{notice('载入异常，请先备份原存档。已停止自动保存。');autoSave=false}
 return models
}
let autoSave=true;
const settings=loadLocal(),article=document.querySelector('article'),footer=document.querySelector('footer');
const visible=()=>entries.filter(e=>e.key===selected.key);
function choose(entry){
 selected=entry;
 article.replaceChildren();footer.textContent='横屏缩略预览';
 for(const e of visible()){
  const f=document.createElement('figure');
  f.innerHTML='<canvas width="480" height="400"></canvas><figcaption></figcaption>';
  f.dataset.id=e.id;f.onclick=()=>{selected=e;setup()};article.append(f);
  const thumb=document.createElement('canvas');thumb.width=108;thumb.height=90;footer.append(thumb)
 }
 setup()
}
for(const [key,name] of Object.entries(categories)){
 const b=document.createElement('button');b.textContent=name;b.dataset.key=key;
 b.dataset.names=b.title=entries.filter(e=>e.key===key).map(e=>e.label).join(' / ');
 b.onclick=()=>choose(byId.get(selected.nation+'-'+key)||entries.find(e=>e.key===key));
 $('types').append(b)
}
function render(t=0){
 document.querySelectorAll('figure').forEach((f,i)=>{
  const canvas=f.firstChild;paint(canvas,byId.get(f.dataset.id),t);
  const thumb=footer.children[i].getContext('2d');thumb.clearRect(0,0,108,90);thumb.drawImage(canvas,0,0,108,90)
 })
}
function setup(){
 const {id,key,nation,label}=selected,model=settings[id];
 $('title').textContent=realms[nation].name+' · '+label;
 $('hint').textContent=visible().map(e=>realms[e.nation].name+' · '+e.label).join('　／　');
 document.querySelectorAll('figure').forEach(f=>{
  const e=byId.get(f.dataset.id);f.classList.toggle('on',e.id===id);
  f.lastChild.textContent=realms[e.nation].name+'国 · '+e.label
 });
 for(const b of $('types').children)b.classList.toggle('on',b.dataset.key===key);
 $('controls').replaceChildren();
 for(const [k,[name,v,max]] of Object.entries(fields)){
  const used=realms[nation].options?.[key]; // 只显示实际参与绘制的参数。
  if(used&&!['size','flip','shadow','stage','damage'].includes(k)&&!used.split(' ').includes(k))continue;
  if(!used&&!['hq','house','barracks'].includes(key)&&!['wood','orn','size','flip','shadow','stage','damage','roof','wall'].includes(k))continue;
  if(key==='barracks'&&nation==='chu'&&['material','body','door','window','base'].includes(k))continue;
  const l=document.createElement('label'),el=document.createElement(Array.isArray(v)?'select':'input');l.textContent=name;el.id='field-'+k;
  if(Array.isArray(v))v.forEach(x=>el.add(new Option(x,x)));
  else if(max){el.type='range';el.min=v;el.max=max}else el.type=v;
  if(v==='checkbox')el.checked=model[k];else el.value=model[k];
  el.oninput=()=>{model[k]=v==='checkbox'?el.checked:max?Number(el.value):el.value;if(autoSave)saveLocal(settings);render()};
  l.append(el);$('controls').append(l)
 }
 render()
}
$('reset').onclick=()=>{settings[selected.id]=defaults(selected);if(autoSave)saveLocal(settings);setup()};
$('blind').onclick=()=>{
 const blind=document.body.classList.toggle('blind');$('blind').textContent=blind?'恢复彩色':'无标识对照';
 for(const b of $('types').children)b.title=blind?'':b.dataset.names;
 for(const id of ['hint','title','controls'])$(id).hidden=blind
};
function download(name,data){
 const a=document.createElement('a');a.download=name;
 if(typeof data==='string')a.href=data;
 else{a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 a.click()
}
$('project').onclick=()=>download('建筑工程.json',{format,settings});
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 try{
  const models=project(JSON.parse(await e.target.files[0].text()));
  if(!confirm('已检查 '+Object.keys(models).length+' 座建筑，覆盖对应编辑稿？'))return;
  Object.assign(settings,models);setup();if(autoSave&&saveLocal(settings))notice('已导入工程')
 }catch(err){notice('导入失败，原稿未改。'+err.message)}
 finally{e.target.value=''}
};
// 旧游戏使用紧裁图。新接口保留完整画幅，让所有状态共用地面锚点。
function imageFor(entry,edited=false,crop=false){
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=400;
 paint(canvas,entry,0,edited?settings[entry.id]:{...defaults(entry),shadow:0});
 if(!crop)return canvas.toDataURL();
 const data=canvas.getContext('2d').getImageData(0,0,480,400).data;
 let l=480,r=0,t=400,b=0;
 for(let y=0;y<400;y++)for(let x=0;x<480;x++)if(data[(y*480+x)*4+3]>10){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 // 拼接墙和横缆不留透明边。秦楚和其他类别沿用旧紧裁的两像素外边距。
 const pad=realms[entry.nation].ownStages&&['wall','barricade'].includes(entry.key)?0:2;
 const out=document.createElement('canvas');out.width=r-l+1+2*pad;out.height=b-t+1+2*pad;
 out.getContext('2d').drawImage(canvas,pad-l,pad-t);
 return out.toDataURL()
}
// 攻城器写在国家画稿的 siege() 里，和建筑共用画笔，朝右。返回紧裁透明 PNG。
function siegeFor(nation){
 const realm=realms[nation];if(!realm?.siege)return '';
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=400;
 const [roof,wall,wood]=realm.colors;o={...defaults({nation,key:'workshop'}),roof,wall,wood,shadow:0};
 c=canvas.getContext('2d');c.save();c.translate(240,350);c.lineJoin='round';realm.siege();c.restore();
 const data=c.getImageData(0,0,480,400).data;let l=480,r=0,t=400,b=0;
 for(let y=0;y<400;y++)for(let x=0;x<480;x++)if(data[(y*480+x)*4+3]>10){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 const out=document.createElement('canvas');out.width=r-l+5;out.height=b-t+5;out.getContext('2d').drawImage(canvas,2-l,2-t);
 return out.toDataURL()
}
window.buildingsForGame=()=>legacyKeys.flatMap(key=>['qin','chu'].map(nation=>{
 const e=byId.get(nation+'-'+key);return {k:e.id,label:e.label,src:imageFor(e,false,true)}
}));
window.buildingsForAll=(edited=false)=>({format:'empire-buildings-v1',width:480,height:400,anchor:[240,350],edited,
 buildings:entries.map(e=>({...e,stage:edited?settings[e.id].stage:'完工',src:imageFor(e,edited)}))});
$('save').onclick=()=>{
 const mode=$('output').value;
 if(mode==='current')download(selected.id+'.png',imageFor(selected,true));
 else if(mode==='list')download('建筑清单.json',{format:'empire-buildings-list-v1',buildings:entries});
 else download('buildings-'+mode+'.json',buildingsForAll(mode==='edited'))
};
choose(selected);
setInterval(()=>{if(!document.hidden&&visible().some(e=>settings[e.id].stage==='燃烧'))render(performance.now()/1000)},90)
