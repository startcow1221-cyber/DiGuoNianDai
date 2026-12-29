// 在临时工坊副本内执行。图集、截图和导出清单仅写入副本。
const fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const sizes=[[1370,810],[844,390],[780,360]];
const roles=['worker','jiji','archer','cavalry','infantry','pike','crossbow','swordsman','ge','guard','shore','scout','rider','medic','drummer','porter'];
const keys=['hq','barracks','house','grainvault','goldvault','vault','logistics','rangeCamp','stable','workshop','guild','academy','wall','gate','tower','ballista','beacon','barricade','trap'];
const expected=roles.flatMap(r=>[1,2,3].map(i=>'QI_'+r+'_L'+i));
const file=name=>pathToFileURL(process.cwd()+'/'+name+'.html').href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e);console.error(e)});
  p.setDefaultTimeout(6000);
  const download=async id=>{
   const [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);
   return JSON.parse(fs.readFileSync(await d.path()))
  };
  const upload=data=>p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  async function screens(label){
   for(const [width,height] of sizes){
    await p.setViewportSize({width,height});await p.waitForTimeout(150);
    await p.screenshot({path:label+'-'+width+'.png'});
    assert.equal(await p.evaluate(()=>document.body.scrollWidth),width);
    assert(await p.evaluate(()=>[...document.querySelectorAll('header button,figure,#view')].every(e=>{
     const r=e.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
    })),label+' '+width)
   }
  }
  await p.goto(file('帝国战争原创人物工坊'));
  const cache='empire.ink.qin.02',db=await download('save');
  assert.equal(db.format,'ew-ink-2');
  assert.equal(new Set(db.list.map(i=>i.id)).size,db.list.length);
  assert.deepEqual(db.list.filter(i=>i.side==='QI').map(i=>i.id),expected);
  const helmIds=['QI_jiji_L3','QI_archer_L3','QI_cavalry_L3'];
  const helmets=data=>helmIds.map(id=>data.list.find(u=>u.id===id).helm);
  assert.deepEqual(helmets(db),['slats','slats','slats']);
  const trial=structuredClone(db);trial.id=helmIds[0];
  for(const u of trial.list)if(helmIds.includes(u.id))u.helm='arc';
  const rider=trial.list.find(u=>u.id===helmIds[2]);rider.uniform='#cd3934';
  await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[cache,trial]);await p.reload();
  const upgraded=await download('save');
  assert.deepEqual(helmets(upgraded),helmets(db));
  assert.equal(upgraded.list.find(u=>u.id===rider.id).uniform,rider.uniform);
  await p.getByRole('button',{name:'脊胄',exact:true}).click();await p.reload();
  assert.equal(helmets(await download('save'))[0],'ridge');
  trial.id=helmIds[1];
  trial.list.find(u=>u.id===helmIds[0]).helm='tie';
  rider.bones.head=[3,2,1];
  trial.list.push({...rider,id:'ink_rider',custom:true});
  await upload(trial);await p.waitForFunction(id=>document.querySelector('#serial').textContent===id,trial.id);
  const restored=await download('save');
  assert.deepEqual(helmets(restored),['tie','slats','arc']);
  assert.deepEqual(restored.list.find(u=>u.id===rider.id),rider);
  assert.deepEqual(restored.list.at(-1),trial.list.at(-1));
  // 四种及七种时期的工程均按 ID 补缺。两种入口都要保留自建角色、改色、关键帧和选中项。
  for(const n of [12,21]){
   const prior=structuredClone(db),added=expected.slice(n);
   prior.list=prior.list.filter(u=>!added.includes(u.id));prior.id=expected[n-2];
   const edited=prior.list.find(u=>u.id===prior.id);
   edited.uniform='#cd3934';edited.frames.attack={arm:[[.5,2,3,4]]};
   prior.list.push({...edited,id:'ink_qi',custom:true,name:'保留我的原稿'});
   const verifyUpdate=data=>{
    assert.equal(data.id,prior.id);assert.deepEqual(data.list.slice(0,prior.list.length),prior.list);
    assert.deepEqual(data.list.slice(prior.list.length).map(u=>u.id),added);
    for(const u of data.list.slice(prior.list.length)){
     const soft=['scout','medic','drummer','porter'].includes(u.role);
     assert.equal(u.helm,(soft?['wrap','wrap','hood']:['wrap','arc','slats'])[u.tier-1])
    }
   };
   await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[cache,prior]);await p.reload();
   verifyUpdate(await download('save'));
   await p.click('#roster button:first-child');await upload(prior);
   await p.waitForFunction(id=>document.querySelector('#serial').textContent===id,prior.id);
   verifyUpdate(await download('save'));
  }
  const old=structuredClone(db);old.list=old.list.filter(i=>i.side!=='QI');
  old.list[0].name='自定名字';old.list[0].bones.head=[4,-5,1];
  old.list.push({...old.list[0],custom:true,id:'ink_1'});old.id='ink_1';
  await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[cache,old]);await p.reload();
  const merged=await download('save');
  assert.equal(merged.id,old.id);assert.deepEqual(merged.list.slice(0,old.list.length),old.list);
  assert.deepEqual(merged.list.slice(old.list.length).map(i=>i.id),expected);
  old.list.push({...db.list.find(i=>i.id===expected[0]),name:'保留首套'});old.id=expected[0];
  await upload(old);await p.waitForFunction(()=>document.querySelector('#name').value==='保留首套');
  const imported=await download('save');
  assert.deepEqual(imported.list.slice(0,old.list.length),old.list);
  assert.equal(imported.list.length,db.list.length+1);
  await p.evaluate(k=>localStorage.removeItem(k),cache);await p.reload();
  await p.click('[data-n=QI]');await p.selectOption('#kind','jiji');await p.click('#roster button:last-child');
  await p.click('[data-t=bind]');await screens('人物');
  await p.selectOption('#edit select:first-of-type','CHU');await p.click('#undo');
  assert.equal(await p.inputValue('#name'),'齐 · 技击士 L3');
  await p.setViewportSize({width:1370,height:810});await p.click('[data-n=QI]');
  const cropped=await p.evaluate(()=>[...document.querySelectorAll('#roster canvas')].slice(12).filter(cv=>{
   const {width:w,height:h}=cv,a=cv.getContext('2d').getImageData(0,0,w,h).data;
   for(let i=0;i<w*h;i++)if(a[i*4+3]&&(! (i%w)||i%w===w-1||i<w||i>=w*(h-1)))return true;
   return false
  }).map(cv=>cv.parentElement.title));
  assert.deepEqual(cropped,[],'兵种册缩略图触边');
  fs.mkdirSync('齐军资源',{recursive:true});
  for(const [i,id] of expected.entries()){
   await p.locator('#roster button').nth(i).click();await p.click('#output');await p.selectOption('#size','128');
   const pack=await download('pack');
   assert.equal(pack.format,'empire-sprite-v1');assert.equal(pack.side,'QI');assert.equal(pack.id,id);
   assert.equal(id,'QI_'+pack.role+'_L'+pack.tier);
   assert(pack.anchor.length===2&&pack.anchor.every(Number.isFinite));
   for(const k of ['idle','move','attack','hit','death'])assert(pack.clips[k]);
   const extra={infantry:['guard','bash'],pike:['brace'],crossbow:['load','sight'],
    swordsman:['stab'],ge:['hook'],guard:['breach'],shore:['nock','aim'],scout:['look','dash'],
    rider:['gallopShot'],medic:['dress'],drummer:['roll'],porter:['carry','weigh']};
   for(const k of extra[pack.role]||[])assert(pack.clips[k],id+' '+k);
   fs.writeFileSync('齐军资源/'+id+'.json',JSON.stringify(pack))
  }
  console.log('人物工程与导出通过',expected.length);
  await require('./qi-colors.cjs').checkColors(browser);
  await p.goto(file('建筑工作台'));
  await p.evaluate(()=>{
   for(let i=0;i<38;i++)localStorage.setItem('dw-realms-'+i,JSON.stringify({shadow:i}))
  });await p.reload();
  assert(await p.evaluate(()=>legacyKeys.every((k,i)=>settings['qin-'+k].shadow===i*2&&settings['chu-'+k].shadow===i*2+1)));
  await p.click('[data-id=qi-hq]');await p.selectOption('#field-stage','维修');
  const project=await download('project');assert.equal(project.settings['qi-hq'].stage,'维修');
  await p.reload();await p.click('[data-id=qi-hq]');assert.equal(await p.inputValue('#field-stage'),'维修');
  assert.equal(Object.keys(project.settings).length,76);
  for(const invalid of [{...project,format:'v0'},
   {...project,settings:{'qi-unknown':project.settings['qi-hq']}},
   {...project,settings:{'qi-guild':{...project.settings['qi-guild'],stage:'完好'}}},
   {...project,settings:{'qi-trap':{...project.settings['qi-trap'],flip:1}}},
   {...project,settings:{'qi-hq':{...project.settings['qi-hq'],size:999}}}]){
   await upload(invalid);await p.waitForFunction(()=>!document.querySelector('#file').value);
   assert.deepEqual(await download('project'),project)
  }
  await p.click('#reset');p.once('dialog',d=>d.accept());await upload(project);
  await p.waitForFunction(()=>document.querySelector('#field-stage').value==='维修');
  assert.deepEqual(await download('project'),project);
  await p.click('#reset');await screens('建筑');
  await p.selectOption('#output','list');const list=await download('save');
  assert.deepEqual(list.buildings.filter(e=>e.nation==='qi').map(e=>e.key),keys);
  assert.equal(new Set(list.buildings.map(e=>e.id)).size,38+2*keys.length);
  fs.writeFileSync('建筑清单.json',JSON.stringify(list,null,2));
  const result=await p.evaluate(async()=>{
   const before=selected.id,old=buildingsForGame(),all=buildingsForAll();
   if(old.length!==38||old.some(e=>Object.keys(e).join()!=='k,label,src'||!/^(qin|chu)-/.test(e.k)))throw Error('legacy');
   if(before!==selected.id||all.format!=='empire-buildings-v1'||all.buildings.length!==entries.length)throw Error('catalog');
   const cv=document.createElement('canvas');cv.width=480;cv.height=400;
   const g=cv.getContext('2d',{willReadFrequently:true});
   let qiStates=0;
   for(const e of all.buildings){
    const img=new Image();img.src=e.src;await img.decode();
    if(img.width!==480||img.height!==400||e.src!==imageFor(e))throw Error(e.id);
    const seen=new Set();
    for(const stage of fields.stage[1]){
     paint(cv,e,0,{...defaults(e),stage});seen.add(cv.toDataURL());
     const a=g.getImageData(0,0,480,400).data;let n=0;
     for(let i=3;i<a.length;i+=4)if(a[i]){
      n++;const x=(i>>2)%480,y=Math.floor(i/1920);
      if(!x||x===479||!y||y===399)throw Error('边缘 '+e.id+stage)
     }
     if(!n)throw Error('空图 '+e.id+stage)
    }
    if(seen.size!==7)throw Error('重复状态 '+e.id);
    if(e.nation==='qi')qiStates+=seen.size
   }
   if(qiStates!==133)throw Error('齐国状态数 '+qiStates);
   return entries.length*7
  });
  assert.equal(result,532);assert.deepEqual(errors,[]);console.log('建筑检查通过',result)
 }finally{await browser.close()}
})()
