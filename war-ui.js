// 双桥河谷 · 远山城阙。用独立种子绘制静态布景，不进入战场帧循环。
(()=>{
 const emblems=[
  '<circle cx="12" cy="12" r="10" fill="#cd8227" stroke="#ffdb7b"/><circle cx="12" cy="12" r="7.5" fill="#ffcf5a" stroke="#a15e1d"/><path d="M9 9H15V15H9Z" fill="#633b1a" stroke="#fff3a2"/>',
  '<path d="M4 22L17 5M6 19Q1 15 4 10L8 16M10 14Q6 10 9 6L12 12M14 9Q11 5 17 2L16 8M10 17Q16 13 19 16Q15 21 10 17M14 12Q18 8 22 10Q19 15 14 12" stroke="#e0dc87" fill="#a6b750" stroke-width="1.5"/>',
  '<g fill="#cab69b"><circle cx="18" cy="9" r="3.5"/><path d="M14 14Q23 10 23 20H17Z"/></g><g fill="#f9e4bd"><circle cx="9" cy="7.5" r="4.5"/><path d="M1 21Q1 13 9 13T17 21Z"/></g>',
  '<path d="M6 3H18V6L13 12 18 18V21H6V18L11 12 6 6Z" stroke="#dfb77a" fill="none" stroke-width="1.7"/><path d="M8 6H16L12 10ZM7 19L12 15 17 19Z" fill="#f8da99"/>'
 ];
 document.querySelectorAll("#hud .res").forEach((e,i)=>{
  e.title=e.firstChild.textContent.trim();
  e.insertAdjacentHTML("afterbegin",'<svg aria-hidden="true" viewBox="0 0 24 24">'+emblems[i]+'</svg>');
 });
 const scene=document.createElement("canvas"),c=scene.getContext("2d");
 scene.width=1920;scene.height=960;c.scale(1.5,1.5);
 let seed=1908;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function wash(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  c.fillStyle=g;c.fillRect(0,y,1280,h);
 }
 function shape(ink,...pts){
  c.fillStyle=ink;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill();
 }
 wash(0,640,"#c5b08c","#f9e7bf","#f8d8a4","#7d8777");
 c.fillStyle="#bc482b";c.beginPath();c.arc(498,143,73,0,7);c.fill();
 for(let i=0;i<110;i++){
  const x=rand()*1280,y=rand()*300;
  shape("#fff3d338",[x,y],[x+rand()*320,y-1],[x+60,y+rand()*6]);
 }
 function pine(x,y,h,ink){
  shape(ink,[x-1,y],[x,y-h],[x+1,y]);
  for(let i=1;i<6;i++){
   const v=y-h+i*h/7,w=h*(.07+i*.04);
   shape(ink,[x-w,v+5],[x-w*.3,v],[x,v-h*.26],[x+w*.45,v],[x+w,v+3],[x,v+1]);
  }
 }
 function ridge(y,a,ink,phase,trees){
  let t=0;
  const pts=[];
  for(let x=0;x<=1280;x+=2){
   t=t*.83+(rand()-.5)*8;
   const v=y+a*(.62*Math.sin(x/98+phase)+.31*Math.cos(x/44+phase)+.18*Math.sin(x/17)+.1*Math.cos(x/9))+t;
   pts.push([x,v]);
   if(trees&&rand()<.4)pine(x,v+4,trees*(rand()+.35),ink);
  }
  shape(ink,...pts,[1280,640],[0,640]);
  for(const [x,v] of pts)shape("#fff1c012",[x,v],[x+2,v+1],[x-20,v+rand()*88]);
 }
 ridge(255,64,"#a6967d",2,0);
 wash(190,192,"#f5dba700","#fae5bf");
 ridge(319,83,"#777d70",.5,9);
 wash(243,150,"#f3ddb000","#eed6a6");
 ridge(373,69,"#435757",4,14);
 wash(288,155,"#eecc9400","#e0bb82");
 function fort(x,y,s,ink){
  c.save();c.translate(x,y);c.scale(s,s);
  for(let j=0;j<3;j++){
   c.save();c.translate(0,-j*29);c.scale(1-.13*j,1);
   c.fillStyle=ink;c.fillRect(-41,-29,82,31);
   for(let i=-3;i<=3;i++){c.fillStyle="#ebb871";c.fillRect(i*10-2,-21,4,10)}
   shape(ink,[-69,-37],[-57,-31],[-34,-38],[-19,-53],[19,-53],[34,-38],[57,-31],[69,-37],[54,-24],[-54,-24]);
   c.restore();
  }
  c.fillStyle=ink;c.fillRect(-1,-135,2,34);
  shape("#853929",[0,-134],[29,-129],[21,-124],[32,-119],[0,-122]);c.restore();
 }
 for(let i=0;i<14;i++)fort(i*76+rand()*30,402,.22+rand()*.36,"#536058");
 c.fillStyle="#465452";c.fillRect(0,397,1280,50);
 for(let x=0;x<1280;x+=14)c.fillRect(x,390,9,10);
 fort(526,391,1.06,"#334641");fort(58,394,.64,"#344440");
 wash(362,98,"#e3c08900","#b39c73");
 ridge(477,46,"#1c3132",1,31);
 for(let i=0;i<15;i++){
  const x=560+rand()*175,y=70+rand()*68+.28*(x-570),s=3+rand()*8;
  shape("#38342b",[x-s,y-3],[x,y],[x+s*.7,y-6],[x,y+2]);
 }
 wash(345,295,"#10201f00","#0d191bf5","#0c1719");
 for(let i=0;i<16;i++){
  const x=rand()*1280,y=505+rand()*94;
  c.fillStyle="#0d1719";c.fillRect(x,y-56,3,170);
  shape(i%3?"#162224":"#55241d",[x,y-56],[x+45,y-43],[x+34,y-38],[x+51,y-29],[x,y-34]);
 }
 const pixels=c.getImageData(0,0,scene.width,scene.height);
 for(let i=0;i<pixels.data.length;i+=4){
  const n=(rand()-.5)*15;for(let j=0;j<3;j++)pixels.data[i+j]+=n;
 }
 c.putImageData(pixels,0,0);
 // 单次绘制可平铺的纸纹，滚动和切换兵种时不重复生成。
 const paper=document.createElement("canvas");
 paper.width=paper.height=192;
 const ink=paper.getContext("2d");
 for(let i=0;i<7800;i++){
  ink.fillStyle=rand()<.54?"#5d2d0917":"#fff3bf47";
  ink.fillRect(rand()*192,rand()*192,1+rand()*1.4,.8);
 }
 ink.strokeStyle="#734a1815";
 for(let i=0;i<160;i++){
  const x=rand()*192,y=rand()*192;
  ink.beginPath();ink.moveTo(x,y);ink.lineTo(x+rand()*12-6,y+rand()*8);ink.stroke();
 }
 document.getElementById("panel").style.setProperty("--paper-grain","url("+paper.toDataURL()+")");
 document.getElementById("start").prepend(scene);
 const backdrop=document.createElement("canvas");backdrop.width=480;backdrop.height=640;
 backdrop.getContext("2d").drawImage(scene,320,0,720,960,0,0,480,640);
 document.querySelector(".victory").prepend(backdrop);
 const scroll=document.createElement("canvas");
 scroll.width=960;scroll.height=480;
 scroll.getContext("2d").drawImage(scene,0,0,960,480);
 document.querySelector(".campaignBody").prepend(scroll);
})();

// 农夫派工列表使用原生滚动。滑块独立于列表，矿量刷新时不重建，也不参与逐帧绘制。
(()=>{
 const body=document.getElementById("panelBody");
 const rail=document.createElement("div"),thumb=document.createElement("span");
 rail.className="laborRail";
 rail.hidden=true;
 rail.tabIndex=0;
 rail.setAttribute("role","scrollbar");
 rail.setAttribute("aria-label","派工列表滚动");
 rail.setAttribute("aria-controls",body.id);
 rail.append(thumb);
 body.after(rail);

 let list=null,frame=0,range=0,travel=0,drag=null;
 function position(){
   if(rail.hidden)return;
   const ratio=Math.max(0,Math.min(1,body.scrollTop/range));
   thumb.style.transform="translate(-50%,"+ratio*travel+"px)";
   rail.setAttribute("aria-valuenow",Math.round(ratio*100));
 }
 function measure(){
   frame=0;
   const h=body.clientHeight;
   range=body.scrollHeight-h;
   rail.hidden=!list||!h||range<=0;
   body.classList.toggle("laborOverflow",!rail.hidden);
   if(rail.hidden){drag=null;return}
   const track=h-12;
   const size=Math.min(track*0.8,Math.max(32,track*h/body.scrollHeight));
   travel=track-size;
   rail.style.top=body.offsetTop+6+"px";
   rail.style.left=body.offsetLeft+body.clientWidth-rail.offsetWidth+"px";
   rail.style.height=track+"px";
   thumb.style.height=size+"px";
   position();
 }
 function schedule(){
   if(!frame)frame=requestAnimationFrame(measure);
 }
 const resize=new ResizeObserver(schedule);
 function watch(){
   const next=body.querySelector(".laborList");
   if(next===list)return;
   list=next;
   resize.disconnect();
   if(list){
     resize.observe(body);
     resize.observe(list);
     schedule();
   }else{
     rail.hidden=true;
     drag=null;
     body.classList.remove("laborOverflow");
   }
 }
 new MutationObserver(watch).observe(body,{childList:true});
 watch();
 body.addEventListener("scroll",position,{passive:true});

 function move(e){
   if(!drag||drag.id!==e.pointerId)return;
   body.scrollTop=(e.clientY-drag.origin)*range/travel;
   position();
 }
 rail.addEventListener("pointerdown",e=>{
   if(e.button!==0||drag)return;
   e.preventDefault();
   const box=thumb.getBoundingClientRect();
   const grab=e.clientY>=box.top&&e.clientY<=box.bottom?e.clientY-box.top:box.height/2;
   drag={id:e.pointerId,origin:rail.getBoundingClientRect().top+grab};
   rail.setPointerCapture(e.pointerId);
   move(e);
 });
 rail.addEventListener("pointermove",move);
 rail.addEventListener("lostpointercapture",()=>{drag=null});
 rail.addEventListener("keydown",e=>{
   const delta={ArrowDown:48,ArrowUp:-48,PageDown:body.clientHeight,PageUp:-body.clientHeight,Home:-range,End:range}[e.key];
   if(delta==null)return;
   e.preventDefault();
   e.stopPropagation();
   body.scrollTop+=delta;
 });
})();
