// 前一版工坊目录作为参数，输出样品修改对照。
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),{install,save}=require('./zhao-plates.cjs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']});
 try{
  const p=await b.newPage(),old=process.argv[2];
  for(const [dir,id] of [[old,'before'],['.','after']])await install(p,dir+'/帝国战争原创人物工坊.html',id);
  save('农夫修改',await p.evaluate(()=>{
   const c=Object.assign(document.createElement('canvas'),{width:918,height:494}),g=c.getContext('2d');
   for(const [j,set] of [before,after].entries()){
    g.fillStyle=j?'#f8f1e2':'#eee3d0';g.fillRect(0,j*247,918,247);
    g.font='bold 22px system-ui';g.fillStyle='#482b34';g.fillText(j?'改后':'改前',22,j*247+130);
    for(let t=1;t<=3;t++){
     g.save();g.translate(206+280*(t-1),j*247+231);set.paint(g,set.roster.find(u=>u.id==='ZHAO_worker_L'+t),'idle',.14);g.restore()
    }
   }
   return c.toDataURL()
  }));
  const parts=[];
  for(const dir of [old,'.']){
   await p.goto(pathToFileURL(dir+'/建筑工作台.html').href);
   parts.push(await p.evaluate(()=>{
    const cv=Object.assign(document.createElement('canvas'),{width:480,height:400});
    return ['hq','stable','house'].flatMap(key=>['受损','燃烧','维修','坍塌','废墟'].map(stage=>{
     const e=byId.get('zhao-'+key);paint(cv,e,0,{...defaults(e),stage,shadow:0});return cv.toDataURL()
    }))
   }))
  }
  save('建筑修改',await p.evaluate(async parts=>{
   const c=Object.assign(document.createElement('canvas'),{width:1420,height:1242}),g=c.getContext('2d');
   g.fillStyle='#402933';g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff2d6';g.font='bold 21px system-ui';g.textAlign='center';
   ['受损','燃烧','维修','坍塌','废墟'].forEach((v,i)=>g.fillText(v,205+i*270,33));
   for(let i=0;i<6;i++){
    const y=48+i*199;
    g.fillStyle=i%2?'#f8f1e2':'#eadfce';g.fillRect(0,y,c.width,199);
    g.fillStyle='#472c31';g.fillText(['王宫','马厩','民居'][i>>1],43,y+85);g.fillText(i%2?'改后':'改前',43,y+119);
    for(let j=0;j<5;j++){
     const im=new Image();im.src=parts[i%2][(i>>1)*5+j];await im.decode();g.drawImage(im,0,28,480,372,80+270*j,y,256,198)
    }
   }
   return c.toDataURL()
  },parts))
 }finally{await b.close()}
})()
