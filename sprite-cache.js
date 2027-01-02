const models=new Map(roster.filter(v=>v.side!=="ROME").map(v=>[v.id,{v,actions:actionsFor(v)}]));
const frames=new Map();
// Same pixel budget as the original 150 full canvases. Remove transparent
// margins, keeping the world anchor and extra space for long weapons and falls.
const pixelBudget=150*192*184;
let framePixels=0,paintBudget=Infinity,paintFrame=0;
function beginFrame(crowded){
 paintFrame++;
 paintBudget=crowded?4:Infinity;
}
function touch(key,c){
 if(c.usedFrame!==paintFrame){
  c.usedFrame=paintFrame;frames.delete(key);frames.set(key,c);
 }
 return c;
}
// 其他国家每个动作的画面范围由 放进游戏.cjs 量好，写在 人物边界.json。没量过的用整张画布。
function bounds(v,motion){
 const box=boxes[v.side+"_"+v.role]?.[motion];
 if(box)return box;
 if(v.side!=="QIN"&&v.side!=="CHU")return [96,142,192,184];
 const role=v.role,wide=v.horse||role==="banner"||role==="phoenix";
 if(motion==="death")return wide?[88,112,152,160]:[80,104,144,144];
 if(role==="phoenix")return [72,120,144,128];
 if(wide)return [56,120,136,128];
 if(role==="guard")return [56,104,128,112];
 if(role==="pike"&&motion==="attack")return [48,96,128,104];
 if(role==="ge"||role==="swordsman")return [48,96,112,112];
 if(role==="heavybow"||role==="fire")return [48,96,120,104];
 return [48,96,104,104];
}
const withdrawClip=["撤护",.63,true];
function sprite(side,role,tier,motion,elapsed,r=1,team=-1){
 const id=side.toUpperCase()+"_"+role+"_L"+tier;
 const model=models.get(id);if(!model)return;
 const {v,actions}=model;
 if(motion!=="withdraw"&&!Object.hasOwn(actions,motion))motion=motion==="carry"?"move":"idle";
 const [,duration,loop]=motion==="withdraw"?withdrawClip:actions[motion];
 const count=Math.max(4,Math.round(duration*(motion==="idle"?5:12)));
 const progress=Math.max(0,elapsed)/duration;
 const n=loop?Math.floor(progress*count)%count:Math.min(count-1,Math.floor(progress*count));
 // A single closed-eye frame every third breath; share all the other poses.
 const blink=motion==="idle"&&n===count-1&&Math.floor(progress)%3===2;
 const prefix=id+":"+team+":"+motion,base=prefix+(blink?"blink":n);
 // On a resolution drop, keep using larger poses until their normal eviction.
 // Never magnify a lower resolution pose when zooming back in.
 const key=base+(r===1?"":r===.75||frames.has(base+"s")?"s":"xs");
 const hit=frames.get(key);
 if(hit)return touch(key,hit);
 // 同帧大量新动作首次出现时，优先复用同兵种、同队色、同动作的相邻姿势。
 // 首次出现的兵种仍立即绘制。只影响画面，不影响移动、射击或伤害结算。
 if(paintBudget<=0){
  const suffix=key.slice(base.length);
  for(let step=1;step<=3;step++){
   for(const offset of [-step,step]){
    const next=prefix+(loop?(n+offset+count)%count:n+offset)+suffix;
    const pose=frames.get(next);if(pose)return touch(next,pose);
   }
  }
 }
 const start=paintBudget===Infinity?0:performance.now();
 const [left,top,w,h]=bounds(v,motion);
 const c=document.createElement("canvas");c.width=w*r;c.height=h*r;
 c.leftPx=left;c.topPx=top;c.worldWidth=w;c.worldHeight=h;
 const g=c.getContext("2d",{willReadFrequently:true});g.translate(left*r,top*r);g.scale(.36*r,.36*r);
 paint(g,uniformColors[team]?{...v,uniform:uniformColors[team]}:v,motion,blink ? .95 : n/(loop?count:count-1),false,"",false);
 framePixels+=c.width*c.height;
 while(framePixels>pixelBudget){
   const oldest=frames.keys().next().value,old=frames.get(oldest);
   framePixels-=old.width*old.height;frames.delete(oldest);
 }
 if(paintBudget!==Infinity)paintBudget-=performance.now()-start;
 return touch(key,c);
}
function icon(canvas,side,role,tier,team=-1){
 const model=models.get(side.toUpperCase()+"_"+role+"_L"+tier);if(!model)return;
 const g=canvas.getContext("2d");g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
 const s=Math.min(canvas.width/310,canvas.height/(model.v.horse?333:272));
 g.translate(canvas.width*(role==="banner"?.36:.48),canvas.height*.94);g.scale(s,s);paint(g,uniformColors[team]?{...model.v,uniform:uniformColors[team]}:model.v,"idle",.1);
}
const has=(side,role,motion)=>!!models.get(side.toUpperCase()+"_"+role+"_L1")&&Object.hasOwn(models.get(side.toUpperCase()+"_"+role+"_L1").actions,motion);
return {sprite,icon,has,uniformColors,beginFrame};
