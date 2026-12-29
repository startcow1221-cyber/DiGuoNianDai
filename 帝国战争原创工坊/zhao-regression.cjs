// 第一个参数传入加赵国之前的人物单文件。两套渲染器同页、相同栅格化方式。
const {chromium}=require('playwright'),{install}=require('./zhao-plates.cjs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']});
 try{
  const p=await browser.newPage();await install(p,process.argv[2],'previous');await install(p,'帝国战争原创人物工坊.html','current');
  console.log(await p.evaluate(()=>{
   const old=window.previous,now=window.current,counts={};
   const byId=new Map(now.roster.map(v=>[v.id,v]));
   const pair=[old,now].map(()=>{
    const cv=Object.assign(document.createElement('canvas'),{width:544,height:512});
    const g=cv.getContext('2d',{willReadFrequently:true});g.translate(263,371);return g
   });
   function frame(i,unit,act,f){
    const g=pair[i];g.clearRect(-263,-371,544,512);[old,now][i].paint(g,unit,act,f,false,'',false);
    return new Uint32Array(g.getImageData(0,0,544,512).data.buffer)
   }
   if(old.roster.length!==152)throw Error('需提供齐国 48 套版');
   for(const u of old.roster){
    const v=byId.get(u.id);
    if(JSON.stringify(u)!==JSON.stringify(v)||JSON.stringify(old.actionsFor(u))!==JSON.stringify(now.actionsFor(v)))throw Error(u.id);
    for(const [id,[,duration,loop]] of Object.entries(old.actionsFor(u))){
     const n=Math.ceil(12*duration);
     for(let j=0;j<n;j++){
      const f=j/(loop?n:n-1),a=frame(0,u,id,f),b=frame(1,v,id,f);
      for(let k=0;k<a.length;k++)if(a[k]!==b[k])throw Error([u.id,id,j,k]);
      counts[u.side]=(counts[u.side]||0)+1
     }
    }
   }
   return counts
  }))
 }finally{await browser.close()}
})()
