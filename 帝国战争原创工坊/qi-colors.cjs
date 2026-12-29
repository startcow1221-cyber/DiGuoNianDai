// 只在测试页暴露绘制接口，不改离线工坊。待机统一取周期的 14%。
const fs=require('node:fs'),assert=require('node:assert/strict');
const roles=['worker','jiji','archer','cavalry','infantry','pike','crossbow','swordsman','ge','guard','shore','scout','rider','medic','drummer','porter'];
const save=(name,uri)=>fs.writeFileSync(name+'.png',Buffer.from(uri.split(',')[1],'base64'));
async function load(page,html){
 const code=html.split('<script type="module">')[1].split('const $=id=>')[0];
 await page.addScriptTag({content:'(()=>{'+code+'\nwindow.art={roster,paint,uniformColors,nations,actionsFor,compare:{jiji:"infantry",shore:"archer",porter:"worker"}}})()'})
}
function sheet({tier,size,gray,roles}){
 const {roster,paint,uniformColors}=window.art;
 const colors=['',...uniformColors],sides=['QI','QIN','CHU'];
 const w=size===48?88:174,h=size===48?62:149,label=115;
 const cv=document.createElement('canvas');cv.width=w*colors.length+label;cv.height=h*roles.length*3+40;
 const g=cv.getContext('2d');g.fillStyle='#263833';g.fillRect(0,0,cv.width,40);
 g.font='bold 15px sans-serif';g.textAlign='center';g.fillStyle='#fff5d8';g.fillText('L'+tier+'  /  '+size+' px',label/2,26);
 for(const [j,color] of colors.entries()){
  const x=label+w*(j+.5);
  g.fillStyle=color||'#e8dbb8';g.fillRect(x-31,13,13,13);
  g.fillStyle='#fff5d8';g.fillText(j?'军服 '+j:'原色',x+10,25)
 }
 for(const [r,role] of roles.entries())for(const [i,side] of sides.entries()){
  const id=side+'_'+(side==='QI'?role:window.art.compare[role]||role)+'_L'+tier;
  const u=roster.find(a=>a.id===id),y=40+(r*3+i)*h;
  if(!u)throw Error('缺少对照 '+id);
  g.fillStyle=r%2?'#e3dcc9':'#f3ecd9';g.fillRect(0,y,cv.width,h);
  g.fillStyle='#243b35';g.font=(i?'':'bold ')+'14px sans-serif';g.fillText(u.name.split(' L')[0],label/2,y+h/2+5);
  if(!i){g.fillStyle='#90836a';g.fillRect(0,y,cv.width,1)}
  for(const [j,uniform] of colors.entries()){
   const scale=size/(u.horse?290:220);
   g.save();g.translate(label+w*(j+(role==='pike'?.39:.46)),y+h-6);g.scale(scale,scale);
   paint(g,{...u,uniform},'idle',.14,false,'',false);g.restore()
  }
 }
 if(gray){g.filter='grayscale(1)';g.drawImage(cv,0,0)}
 return cv.toDataURL()
}
function stats(){
 const {roster,paint,uniformColors,nations}=window.art;
 const cv=document.createElement('canvas');cv.width=cv.height=420;
 const g=cv.getContext('2d',{willReadFrequently:true});g.translate(200,330);
 function pixels(u,uniform){
  g.clearRect(-200,-330,420,420);paint(g,{...u,uniform},'idle',.14);
  return g.getImageData(0,0,420,420).data
 }
 function overlap(a,b,cut=420){
  let union=0,both=0;
  for(let i=3;i<cut*420*4;i+=4){
   const x=a[i]>30,y=b[i]>30;
   if(x||y)union++;if(x&&y)both++
  }
  return Math.round(100*both/union)
 }
 const rows=[];
 for(const u of roster.filter(u=>u.side==='QI')){
  const a=pixels(u,uniformColors[0]),b=pixels(u,uniformColors[2]);
  let visible=0,diff=0;
  for(let i=0;i<a.length;i+=4)if(a[i+3]>30){
   visible++;
   if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>60)diff++
  }
  const row={id:u.id,uniformPct:+(diff*100/visible).toFixed(2)};
  for(const side of ['QIN','CHU']){
   const v=roster.find(v=>v.side===side&&v.tier===u.tier&&v.role===(window.art.compare[u.role]||u.role));
   const other=pixels(v,uniformColors[0]);
   row[side]=overlap(a,other);row[side+'Head']=overlap(a,other,u.horse?130:190)
  }
  rows.push(row)
 }
 return rows
}
// 从绘制时的真实矩阵核对副手位置，避免关节解算在伸直极限悄悄截短。
function grips(){
 const {roster,paint,nations,actionsFor}=window.art;
 const g=document.createElement('canvas').getContext('2d'),qi=nations.get('QI'),make=qi.art;
 let count=0;
 qi.art=(ctx,u,id,f,tools)=>{
  const art=make(ctx,u,id,f,tools);
  let fist,nock;
  const check=m=>{
   const delta=Math.hypot(m.e-fist.e,m.f-fist.f);
   if(!(delta<.01))throw Error([u.id,id,f,'握点偏差',delta].join(' '));
   count++
  };
  return {...art,
   bracer(rear){
    if(rear)fist=g.getTransform().translate(0,24);
    else if(nock){fist=g.getTransform().translate(...tools.pose.hand);check(nock)}
    art.bracer(rear)
   },
   bow(){check(g.getTransform());art.bow()},
   string(x,y,loose){
    nock=g.getTransform().translate(x,y);
    if(id!=='death'&&nock.e>=fist.e)throw Error([u.id,id,f,'箭尾在前'].join(' '));
    art.string(x,y,loose)
   },
   shield(){fist=fist.translate(2,3);check(g.getTransform());art.shield()},
   weapon(){
    const grip=qi.gripFor(u,id,f);
    if(grip)check(g.getTransform().translate(grip[1],-grip[0]));
    return art.weapon()
   }}
 };
 try{
  for(const u of roster.filter(u=>u.side==='QI'&&['infantry','pike','crossbow','ge','guard','shore','rider'].includes(u.role))){
   for(const id of Object.keys(actionsFor(u)))for(let i=0;i<=100;i++)paint(g,u,id,i/100,false,'',false)
  }
  return count
 }finally{qi.art=make}
}
function helmets(){
 const {roster,paint}=window.art;
 const heads=['jiji','archer','cavalry','infantry','pike','crossbow','swordsman','ge','guard','shore','rider'];
 const cv=document.createElement('canvas');cv.width=1260;cv.height=Math.ceil(heads.length/3)*540;
 const g=cv.getContext('2d');
 for(const [i,role] of heads.entries()){
  const u=roster.find(u=>u.id==='QI_'+role+'_L3');
  if(u.helm!=='slats')throw Error('三级预设盔型不符 '+u.id);
  g.save();g.translate(i%3*420,Math.floor(i/3)*540);
  g.fillStyle=i%2?'#e9dfc9':'#f4ecd8';g.fillRect(0,0,420,540);
  g.fillStyle='#183e3e';g.font='bold 26px sans-serif';g.textAlign='center';
  g.fillText(u.name.split(' · ')[1].split(' L')[0],210,45);
  for(const [j,size] of [320,32,48,64].entries()){
   const scale=size/(u.horse?290:220);
   g.save();g.translate(j?j*100:role==='pike'?150:role==='infantry'?225:u.horse?205:176,j?513:405);g.scale(scale,scale);
   paint(g,u,'idle',.14);g.restore()
  }
  g.fillStyle='#b7a88d';g.fillRect(35,431,350,1);g.restore()
 }
 return cv.toDataURL()
}
async function checkColors(browser){
 const p=await browser.newPage();
 try{
  const html=fs.readFileSync('帝国战争原创人物工坊.html','utf8');
  await load(p,html);
  assert.equal(await p.evaluate(()=>window.art.uniformColors.length),8);
  for(const tier of [1,2,3])for(const size of [120,48])for(const gray of [false,true]){
   save('军服-L'+tier+'-'+size+(gray?'-灰度':''),await p.evaluate(sheet,{tier,size,gray,roles}))
  }
  save('齐军三级叠札胄',await p.evaluate(helmets));
  // 握盾、长兵和弩每帧校一只手。长弓与骑弓各校弓把和拉弦手。
  assert.equal(await p.evaluate(grips),(96+2*39)*101);
  const data=await p.evaluate(stats);console.table(data);
  fs.writeFileSync('齐军军服检查.json',JSON.stringify(data,null,2));
  assert.equal(data.length,roles.length*3);
  // 屏蔽允许染色的衣料后，头、背具、盾、武器、马匹和马具应完全不变。
  const arm='path("M-10 0L11-4L10 28L-10 29Z",u.uniform||red)';
  const cloth='cloth=u.uniform||u.cloth';
  assert(html.includes(arm)&&html.includes(cloth));
  await load(p,html.replace(arm,arm.replace('u.uniform||red','red')).replace(cloth,'cloth=u.cloth'));
  await p.evaluate(()=>{
   const {roster,paint,uniformColors}=window.art;
   const cv=document.createElement('canvas');cv.width=cv.height=420;
   const g=cv.getContext('2d',{willReadFrequently:true});g.translate(200,330);
   for(const u of roster.filter(u=>u.side==='QI'))for(const helm of new Set([u.helm,...(u.id==='QI_jiji_L3'?['ridge','tie']:[])])){
    let ref;
    for(const uniform of ['',...uniformColors]){
     g.clearRect(-200,-330,420,420);paint(g,{...u,helm,uniform},'idle',.14);
     const png=cv.toDataURL();
     if(ref&&ref!==png)throw Error('军服影响其他部位 '+u.id+' '+helm);
     ref=png
    }
   }
  });
  assert(data.every(r=>r.uniformPct>=8),'请检查军服可见面积')
 }finally{await p.close()}
}
module.exports={checkColors,load,stats};
if(require.main===module)(async()=>{
 const b=await require('playwright').chromium.launch({channel:'chrome'});
 try{await checkColors(b)}finally{await b.close()}
})()
