function mapBrush(c,doc){
const pi=Math.PI,paths=['河流','道路'],scatter=['松树','阔叶','红枫','花丛','野草','芦苇'],mines=['金矿','银矿','铜矿','麦田'];
function oval(x,y,w,h,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fill()}
function line(points,col,width){c.beginPath();for(let p of points)c.lineTo(...p);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function trail(points,color,width){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length-1;i++){
 const [x,y]=points[i],[u,v]=points[i+1];
 c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
 }
 c.lineTo(...points[points.length-1]);c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
const stamps=new Map();
function canopy(k){
 if(!stamps.has(k)){
  const layer=document.createElement('canvas');layer.width=112;layer.height=128;
  const g=layer.getContext('2d');g.translate(56,118);
  const old=c;c=g;try{tree(k)}finally{c=old}stamps.set(k,layer)
 }
 c.drawImage(stamps.get(k),-56,-118)
}
function tree(k){
line([[0,0],[0,-58]],'#634634',7);
 for(let i=0;i<14;i++){let a=i*2.4,b=i%3;let u=Math.cos(a)*18,v=-39+Math.sin(a)*16-i;
 let col=(k==='红枫'?['#82381f','#bf5928','#ed9b43']:['#24483c','#437052','#8da649'])[b];
 if(k==='松树'){c.beginPath();let w=29-i*1.4;c.moveTo(-w,-10-i*5);c.lineTo(0,-46-i*5);c.lineTo(w,-10-i*5);c.fillStyle=['#203f36','#345e45','#487448','#749551'][Math.floor(i/4)];c.fill();line([[-w,-10-i*5],[0,-46-i*5]],'#ffe79944',1.4)}else{oval(u,v,16,14,col);oval(u-4,v-7,9,5,'#ffd87844')}}

}

function landmark(k){
 if(!stamps.has(k)){
 const layer=document.createElement('canvas');layer.width=1100;layer.height=900;
 const g=layer.getContext('2d');g.translate(550,450);
 if(k==='洛邑')capital(g);else scenic(g,passRandom(74),'gate');
 stamps.set(k,layer)
 }
 c.drawImage(stamps.get(k),-550,-450)
}
function draw(o,t){
 const {k,x,y,s,r}=o;c.save();c.translate(x,y);c.scale(s,s);c.rotate(r*pi/180);
 const rand=i=>Math.abs(Math.sin(i*387.45+x*.04+y*.17));
 if(k==='洛邑'||k==='虎牢关')landmark(k);
 else if(k==='村落')village(c,1,t,false);
 else if(k==='鹿'||k==='野兔')grazing(c,0,0,t,k==='野兔',0,1);
 else if(paths.includes(k)){
 const river=k==='河流';
 for(let [col,w] of river?[['#716244',108],['#ccb680',101],['#80aca1',91],['#488b91',77],['#387783',56]]:[['#99855488',61],['#ccaf78',53],['#d8c08a',39]])trail(o.points,col,w);
 c.setLineDash(river?[12,35,4,19]:[7,11]);c.lineDashOffset=river?-t*11:0;trail(o.points,river?'#d8fff7aa':'#94764288',2)
 }else if(k==='湖泊'){oval(0,0,123,78,'#c2b079');oval(0,0,118,73,'#75a59a');oval(0,0,108,64,'#397782');for(let i=0;i<20;i++)oval(Math.sin(i*4)*75+Math.sin(t+i)*4,Math.cos(i*33)*38,7,1,'#fff9cf77')}
 else if(k==='石桥'){c.fillStyle='#48463c';c.fillRect(-45,-82,90,164);for(let j=-8;j<8;j++){c.fillStyle=j%2?'#b4a98c':'#c0b698';c.fillRect(-37,j*10,74,9);for(let d of [-43,38]){c.fillStyle='#e0d7b9';c.fillRect(d,j*10,5,9)}}}
 else if(['松树','阔叶','红枫'].includes(k)){
 oval(9,1,29,10,'#26342166',.22);
 const breeze=t===null?0:(.033+.045*(doc.weather==='雷雨'||doc.weather==='小雨'?doc.power/100:0))*(Math.sin(t*1.7-x*.006-y*.0017)+.32*Math.sin(t*3.2+y*.09));
 c.transform(1,0,breeze,1,0,0);canopy(k);
 }else if(scatter.includes(k)){for(let i=0;i<22;i++){let a=rand(i)*48-24,b=rand(i+5)*15-8;let h=rand(i+4)*(k==='芦苇'?33:12);line([[a,b],[a+Math.sin(i+t)*4,b-h]],'#667537',1.7);if(k==='花丛'||k==='芦苇')oval(a,b-h,2,2,i%3?'#fce9ab':'#dc7948')}}
 else if(k==='山岩'||mines.slice(0,3).includes(k)){
 oval(8,0,60,15,'#29291666');if(k==='山岩')c.scale(1.75,2);
 for(let i=0;i<10;i++){let a=rand(i)*76-38,h=16+rand(i+2)*32;c.fillStyle='#585442';c.beginPath();c.moveTo(a-21,0);c.lineTo(a-8,-h);c.lineTo(a+11,-h*.85);c.lineTo(a+21,1);c.fill();line([[a-19,-4],[a-7,-h],[a+9,-h*.85]],'#a69c7e',6)}
 if(k!=='山岩'){oval(0,-11,15,16,'#34291f');line([[-18,1],[-16,-28],[16,-28],[18,1]],'#94643b',6);for(let i=0;i<13;i++)oval(rand(i)*80-40,rand(i+3)*11-4,6,4,['#ffce41','#d2edff','#e1864e'][mines.indexOf(k)],i)}
 }else if(k==='麦田'||k==='丰田'){c.fillStyle='#947038';c.fillRect(-69,-40,138,80);for(let i=-36;i<40;i+=6)line([[-65,i],[65,i]],'#e7c35f',4)}
 else if(k==='鸟群'){for(let i=0;i<9;i++){let a=i*23-90+Math.sin(t)*13,b=Math.abs(i-4)*12-25,w=Math.sin(5*t+i)*8;line([[a-10,b-w],[a,b],[a+10,b-w]],'#332f23',2.3)}}
 else if(k==='鱼群'){for(let i=0;i<8;i++)oval(Math.sin(i+t)*33,Math.cos(i*8+t)*16,6,2,'#eec486',Math.cos(i+t))}
 else if(k==='渔船'){c.translate(0,Math.sin(t)*2);oval(0,0,34,8,'#543827');oval(0,-3,29,5,'#b78951');line([[0,0],[0,-43]],'#4a3525',3);c.fillStyle='#efdbab';c.fillRect(1,-40,23,30)}
 else if(k==='烽台'){c.fillStyle='#836b49';c.fillRect(-23,-50,46,50);for(let i=-2;i<=2;i++)line([[i*11,-52],[i*11,-42]],'#afa080',7);line([[0,-54],[0,-91]],'#503926',3);c.fillStyle='#b34227';c.fillRect(1,-90,27,15)}
 else {oval(0,0,24,24,'#1e423d');c.fillStyle='#ffe6ac';c.font='bold 23px serif';c.textAlign='center';c.fillText(String(doc.items.filter(a=>a.k===k).indexOf(o)+1),0,8)}
 c.restore()
}
const priority=o=>['河流','湖泊','道路','石桥'].indexOf(o.k)+1||5;
function weather(t,w,h){
 c.save();
 const k=doc.weather,p=doc.power/100;
 if(k!=='晴朗'){
 c.globalAlpha=p*(k==='薄雾'?.43:.28);c.fillStyle=k==='薄雾'||k==='飘雪'?'#e8ede3':'#13263e';c.fillRect(0,0,w,h);
 c.globalAlpha=p;const snow=k==='飘雪';
 if(k==='雷雨'&&t%9<.18){c.globalAlpha*=.23;c.fillStyle='white';c.fillRect(0,0,w,h)}
 if(k!=='薄雾')for(let i=0;i<500;i++){let x=(i*1777+t*50)%w,y=(i*631+t*(snow?60:560))%h;if(snow)oval(x,y,3,3,'white');else line([[x,y],[x-4,y+20]],'#e8f9ff',2)}
 }
 c.restore()
}
function wind(woods,t,cam,width,height,low=false){
 const z=cam.zoom;
 if(z<.085)return;
 for(let [x,y,w,h] of woods){
  if(cam.x+(x+w)*z<0||cam.x+(x-w)*z>width||cam.y+(y+h)*z<0||cam.y+(y-h-95)*z>height)continue;
  for(let i=0;i<Math.min(16,Math.ceil(w*h/2300));i++){
   const a=i*2.4+x,d=Math.sqrt((i+1)/17);
   draw({x:x+Math.cos(a)*w*d,y:y+Math.sin(a)*h*d,s:.7+.24*Math.sin(i*33),r:0,k:i%5===0&&doc.base==='虎牢关'?'红枫':i%4===2?'松树':'阔叶'},low||z<.4?Math.floor(t*6)/6:t)
  }
 }
}
return {draw,priority,weather,trail,wind}
}
function mapLayer(t,w,h,scale,preview=false){
 const d=t.custom,canvas=paintValley(t,w,h,scale),c=canvas.getContext('2d');
 const brush=mapBrush(c,d),moving=[],trees=['松树','阔叶','红枫'];
 c.save();c.setTransform(scale,0,0,scale,0,0);c.lineCap=c.lineJoin='round';
 for(const o of d.items.slice().sort((a,b)=>brush.priority(a)-brush.priority(b)||a.y-b.y)){
  if(o.k==='出生点'||!preview&&WarMaps.ores[o.k]||t.tiger&&o.k==='虎牢关'&&!preview)continue;
  if(!preview&&(trees.includes(o.k)||['鹿','野兔','鸟群','渔船','鱼群','花丛','野草','芦苇'].includes(o.k)))moving.push(o);
  else brush.draw(o,0)
 }
 c.restore();
 if(!preview){
  let live;
  t.animate=(ctx,cam,width,height,time,low)=>{
   live??=mapBrush(ctx,d);
   const z=cam.zoom;
   for(const o of moving){
    const x=cam.x+o.x*z,y=cam.y+o.y*z,m=140*z*o.s;
    if(x<-m||x>width+m||y<-m||y>height+m)continue;
    live.draw(o,low||z<.46?Math.floor(time*5)/5:time)
   }
   live.wind(t.woods,time,cam,width,height,low);live.weather(time,w,h)
  }
 }
 return canvas
}
