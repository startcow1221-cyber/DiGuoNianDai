// 测试页直接调用工坊的 Canvas 代码。只在临时副本内运行。
const fs=require('node:fs');
const save=(name,url)=>fs.writeFileSync(name+'.png',Buffer.from(url.split(',')[1],'base64'));
async function install(p,file,slot){
 const src=fs.readFileSync(file,'utf8').split('<script type="module">')[1].split('const $=id=>')[0];
 await p.addScriptTag({content:'(()=>{'+src+'\nwindow.'+slot+'={roster,paint,uniformColors,actionsFor,nations,poseFor}})()'})
}
function boards(){
 const {roster,paint,uniformColors,actionsFor,nations}=window.current;
 const units=roster.filter(u=>u.side==='ZHAO'),sides=['QIN','CHU','QI','ZHAO'];
 const byId=new Map(roster.map(v=>[v.id,v]));
 const peer=(u,n)=>{
  const other=({lancer:'cavalry',border:'rider',remount:'scout',beaconer:'drummer'})[u.role];
  const v=byId.get(n+'_'+u.role+'_L'+u.tier)||byId.get(n+'_'+other+'_L'+u.tier);
  if(!v)throw Error('缺少对照 '+u.role+n);
  return v
 };
 const out={},stats=[];
 function canvas(w,h){
  const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
  return c.getContext('2d',{willReadFrequently:true})
 }
 function fill(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function label(g,t,x,y,size=18,col='#402c2b'){
  g.fillStyle=col;g.font='600 '+size+'px system-ui';g.textAlign='center';g.fillText(t,x,y)
 }
 function sprite(g,u,x,y,size,id='idle',f=.14){
  const z=size/(u.horse?290:220);g.save();g.translate(x,y);g.scale(z,z);paint(g,u,id,f,false,'',false);g.restore()
 }
 function board(w,h,title){
  const g=canvas(w,h);fill(g,0,0,w,h,'#f7efdf');
  if(title){fill(g,0,0,w,58,'#382635');label(g,title,w/2,38,24,'#f7e4bc')}
  return g
 }
 function save(name,g,gray=false){
  if(gray){g.filter='grayscale(1)';g.drawImage(g.canvas,0,0)}
  out[name]=g.canvas.toDataURL()
 }
 const paper='#eee1cc';
 const names=nations.get('ZHAO').roles;
 const hero=board(1584,1590,'赵　／　十六兵种　·　每列从左至右为一、二、三级');
 const elite=board(1220,1162,'赵　／　精锐与随军工役');
 for(const [i,u] of units.entries()){
  const n=Math.floor(i/3),x=n%2*792,y=Math.floor(n/2)*190+64;
  if(!(n%2)&&i%3===0)fill(hero,x,y,792,190,paper);
  if(i%3===0)label(hero,names[u.role],x+66,y+105,20);
  sprite(hero,u,x+218+221*(i%3),y+170,u.horse?154:142);
  if(u.tier===3){
   const a=n%4*305,b=Math.floor(n/4)*274+58;
   if((n+Math.floor(n/4))%2)fill(elite,a,b,305,274,paper);
   sprite(elite,u,a+132,b+220,u.horse?211:185);label(elite,names[u.role],a+152,b+254,21)
  }
 }
 save('赵军四十八套',hero);save('赵军十六种',elite);
 for(let part=0;part<4;part++){
 const block=units.slice(part*12,part*12+12);
 const acts=board(1670,890,'动作    /    行进　·　出击准备　·　出击　·　受击　·　专属动作　·　阵亡');
 for(const [i,u] of block.entries()){
  const j=Math.floor(i/3);
  if(u.tier===3)for(const [k,[id,t]] of [['move',.21],['attack',.19],['attack',.49],['hit',.35],[Object.keys(actionsFor(u)).at(-1),.35],['death',.94]].entries()){
   if(!(j%2))fill(acts,278*k,58+208*j,278,208,paper);
   sprite(acts,u,278*k+(id==='death'?183:105),208*j+(id==='death'?199:236),u.horse?154:137,id,t)
  }
 }
 save('动作-'+(part+1),acts);
 // 每个颜色下四国紧邻，行首为实际色样，和下面的分兵种放大图互补。
 for(let tier=1;tier<=3;tier++){
  const g=board(1660,916);fill(g,0,0,1660,70,'#382635');
  label(g,'L'+tier,39,43,19,'#ffe9bb');
  for(const [i,u] of block.filter(u=>u.tier===tier).entries()){
   const x=76+396*i;
   label(g,nations.get('ZHAO').roles[u.role],x+198,28,20,'#ffe9bb');
   for(const [k,n] of sides.entries()){
    label(g,'秦楚齐赵'[k],x+49+99*k,56,16,'#fff7d8');
    for(const [j,uniform] of ['',...uniformColors].entries()){
     const y=70+j*94;
     if(i%2===0)fill(g,x+k*99,y,99,94,paper);
     if(!i&&!k){
      fill(g,27,y+20,21,21,uniform||'#b7a98d');label(g,j?'军服 '+j:'原色',38,y+65,16)
     }
     sprite(g,{...peer(u,n),uniform},x+99*k+44,y+84,u.horse?69:61)
    }
   }
  }
  save('并排-'+(part+1)+'-L'+tier,g)
 }
 // 按兵种分十六张，每张九列、每级四行。另存无标识同版灰图。
 for(const role of block.filter(u=>u.tier===1).map(u=>u.role)){
  const g=board(1440,1456),gray=board(1350,1392);
  fill(g,0,0,1440,52,'#382635');
  label(g,nations.get('ZHAO').roles[role],47,34,16,'#ffe9bb');
  for(const [k,color] of ['',...uniformColors].entries()){
   const x=90+k*150;
   fill(g,x+24,19,15,15,color||paper);label(g,k?'军服 '+k:'原色',x+84,34,17,'#fff7d8');
   for(let j=0;j<12;j++){
    const tier=Math.floor(j/4)+1,u={...peer({tier,role},sides[j%4]),uniform:color};
    const y=52+116*j,z=u.horse?102:91;
    if(tier!==2){fill(g,0,y,90,116,paper);fill(g,x,y,150,116,paper);fill(gray,x-90,y-52,150,116,paper)}
    if(k===8)label(g,'秦楚齐赵'[j%4]+'  L'+tier,45,y+66);
    sprite(g,u,x+61,y+107,z);sprite(gray,u,x-29,y+55,z)
   }
  }
  save('军服-'+role,g);save('灰度-'+role,gray,true)
 }
 for(const mode of ['四国','无标识','剪影','战场']){
  const small=mode==='战场',w=small?310:232,h=small?83:157;
  const g=board(w*4,h*12+(mode==='四国'?54:0));
  for(const [j,u] of block.entries())for(const [i,n] of sides.entries()){
   const x=w*i,y=h*j+(mode==='四国'?54:0),v=peer(u,n);
   if(!(Math.floor(j/3)%2))fill(g,x,y,w,h,paper);
   if(mode==='四国')label(g,'秦楚齐赵'[i],x+w/2,36,22);
   if(small){
    for(const [k,z] of [32,48,64].entries())sprite(g,v,x+[32,117,228][k],y+72,z)
   }else sprite(g,v,x+89,y+144,v.horse?136:117)
  }
  if(mode==='剪影'){
   const mask=canvas(w*4,h*12);
   for(const [j,u] of block.entries())for(const [i,n] of sides.entries())sprite(mask,peer(u,n),w*i+89,h*j+144,u.horse?136:117);
   mask.globalCompositeOperation='source-in';fill(mask,0,0,w*4,h*12,'#27222b');g.drawImage(mask.canvas,0,0)
  }
  save(mode+'-'+(part+1),g,mode==='无标识')
 }
 }
 const g=canvas(480,420);g.translate(200,330);
 function pixels(u,uniform,t=.14){
  g.clearRect(-200,-330,480,420);paint(g,{...u,uniform},'idle',t);
  return g.getImageData(0,0,480,420).data
 }
 function ratio(a,b,diff=false){
  let num=0,total=0;
  for(let i=3;i<a.length;i+=4){
   const x=a[i]>30,y=b[i]>30;
   if(x||y)total++;
   if(diff?x&&Math.abs(a[i-1]-b[i-1])+Math.abs(a[i-2]-b[i-2])+Math.abs(a[i-3]-b[i-3])>60:x&&y)num++
  }
  return +(num/total*100).toFixed(2)
 }
 for(const u of units){
  const a=pixels(u,uniformColors[0]),row={id:u.id,uniform:ratio(a,pixels(u,uniformColors[2]),true)};
  const peers=sides.map(n=>peer(u,n));
  for(const n of sides.slice(0,3))row[n]=ratio(a,pixels(peer(u,n),uniformColors[0]));
  // 同一角色换色前后，国别轮廓不能随军服变化。
  for(const v of peers){
   const raw=pixels(v,'');
   for(const col of uniformColors){
    const next=pixels(v,col);
    if(ratio(raw,next)<99.95)throw Error('换色改变外轮廓 '+v.id+col);
    if(v.side==='ZHAO'&&!new Uint32Array(next.buffer).includes(0xff000000+parseInt(col.slice(5)+col.slice(3,5)+col.slice(1,3),16)))throw Error('未换色 '+u.id+col)
   }
  }
  row.minimum=Math.min(...Array.from({length:22},(_,k)=>ratio(pixels(u,uniformColors[0],k/22),pixels(u,uniformColors[2],k/22),true)));
  if(row.minimum<8)throw Error('换色小于 8% '+u.id);
  stats.push(row)
 }
 return {out,stats}
}
async function plates(p){
 const {out,stats}=await p.evaluate(boards);
 for(const [name,url] of Object.entries(out))save(name,url);
 fs.writeFileSync('赵军对照.json',JSON.stringify(stats,null,2));console.table(stats)
}
module.exports={install,plates,save};
if(require.main===module)(async()=>{
 const browser=await require('playwright').chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage();await install(p,'帝国战争原创人物工坊.html','current');await plates(p)
 }finally{await browser.close()}
})()
