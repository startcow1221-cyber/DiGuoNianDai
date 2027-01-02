const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:844,height:390}});await p.addScriptTag({path:'map-brush.js'});
await p.evaluate(detail=>{
 document.body.style.margin=0;let cv=document.body.appendChild(document.createElement('canvas'));cv.width=844;cv.height=390;const c=cv.getContext('2d'),br=mapBrush(c,{weather:'晴朗',power:0});
 c.fillStyle='#a7ad71';c.fillRect(0,0,844,390);c.lineJoin=c.lineCap='round';
 function put(k,x,y,s=1,points){br.draw({k,x,y,s,r:0,points},2)}
 if(detail){
 put('河流',-70,181,1.02,[[0,0],[150,-10],[290,50],[490,-42],[620,46],[940,12]]);
 put('渔船',450,176,1.08);
 ['金矿','银矿','铜矿'].forEach((k,i)=>put(k,141+i*272,88,1.65));
 put('麦田',224,321,1.42);put('丰田',588,321,1.42);
 put('阔叶',52,318);put('松树',775,330);
 return
 }
 put('河流',0,193,1,[[0,0],[200,3],[400,-26],[630,44],[850,0]]);
 put('道路',0,346,.85,[[0,0],[250,32],[430,-60],[740,0],[1000,-20]]);
 put('石桥',418,185);put('渔船',189,188);
 ['阔叶','阔叶','松树','红枫','红枫','山岩','铜矿','金矿'].forEach((k,i)=>put(k,54+i*103,117));
 ['野草','花丛','芦苇','松树','麦田','丰田'].forEach((k,i)=>put(k,[60,141,235,330,530,711][i],[289,292,269,287,302,304][i]));
},process.argv.includes('--detail'));await p.screenshot({path:require('path').join(require('os').tmpdir(),process.argv.includes('--detail')?'map-detail-844.png':'map-objects-844.png')})}finally{await b.close()}})()
