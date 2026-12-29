const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage();
 const zhao=process.argv.includes('--zhao'),qi=process.argv.includes('--qi'),chu=process.argv.includes('--chu');
 const dir=zhao?'赵军资源':qi?'齐军资源':chu?'楚军资源':'秦军资源',expected=zhao?48:qi?48:chu?51:48;
 let frames=0,motions=0;const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json'));
 assert.equal(files.length,expected);
 const hashes=new Set();
 for(const file of files){
 const data=JSON.parse(fs.readFileSync(dir+'/'+file));
 hashes.add(require('crypto').createHash('sha256').update(data.image).digest('hex'));
 const result=await p.evaluate(async pack=>{
  const img=new Image();img.src=pack.image;await img.decode();
  if(img.width!==pack.cols*pack.size||img.height!==pack.rows*pack.size)throw Error(pack.id+" size");
  const c=document.createElement("canvas");c.width=img.width;c.height=img.height;
  const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(img,0,0);
  let frames=0;
  for(const [id,clip] of Object.entries(pack.clips)){
   if(clip.start!==frames)throw Error(id);
   const samples=new Set();
   for(let j=0;j<clip.count;j++,frames++){
    const n=pack.size,x=frames%pack.cols*n,y=Math.floor(frames/pack.cols)*n;
    const pixels=g.getImageData(x,y,n,n).data;let count=0,signature=0;
    for(let k=0;k<n*n;k++)if(pixels[k*4+3]){
     if(k%n===0||k%n===n-1||k<n||k>=n*(n-1))throw Error(pack.id+' clipped '+id);
     count++;signature=(signature+pixels[k*4]*k)%100000007;
    }
    if(!count)throw Error('empty');samples.add(signature);
   }
   if(samples.size<2)throw Error('static '+pack.id+' '+id);
  }
  return frames;
 },data);
 frames+=result;motions+=Object.keys(data.clips).length;
 }
 assert.equal(hashes.size,expected);console.log(hashes.size,motions,frames)
 }finally{await b.close()}
})()
