function paintValley(terrain,WORLD_W,WORLD_H,scale=.75){
  const image=document.createElement("canvas");
  image.width=WORLD_W*scale;image.height=WORLD_H*scale;
  const c=image.getContext("2d",{alpha:false,willReadFrequently:true});c.scale(scale,scale);
  c.lineJoin=c.lineCap="round";
  let seed=719;
  const r=(a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)/2147483647);
  const pick=a=>a[Math.floor(r(0,a.length))];
  function wash(x,y,w,h,color,angle=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill();
  }
  function draw(points,color,width){
    c.beginPath();for(const p of points)c.lineTo(...p);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
    else{c.closePath();c.fillStyle=color;c.fill()}
  }
  function stroke(x,y,dx,dy,col,w){draw([[x,y],[x+dx,y+dy]],col,w)}
  function patch(x,y,w,h,color){
    const pts=[];
    for(let i=0;i<17;i++){
      const a=i*2*Math.PI/17,f=r(.76,1.12);
      pts.push([x+w*f*Math.cos(a),y+h*f*Math.sin(a)]);
    }
    draw(pts,color);
  }
  function stone(x,y,s){
    wash(x+2,y+1,s*1.3,s*.55,"#37372855");
    draw([[x-s,y],[x-s*.56,y-s*.8],[x+s*.38,y-s],[x+s,y-.2*s],[x+.4*s,y+.24*s]],"#726d57");
    draw([[x-s,y],[x-.5*s,y-.8*s],[x+.38*s,y-s],[x+.1*s,y-.4*s]],"#cfc59a");
  }
  const preview=terrain.roads&&scale<.2;
  const density=preview?.24:WORLD_W*WORLD_H/(3328*1536);
  // 草甸由大块色带、短笔触和稀疏野花组成。
  const base=c.createLinearGradient(0,0,400,WORLD_H);
  if((terrain.tiger||terrain.seven))["#9d9859","#c4b06b","#b6a262","#9b995f"].forEach((v,i)=>base.addColorStop(i/3,v));else ["#849762","#a8b373","#98a565","#83935b"].forEach((v,i)=>base.addColorStop(i/3,v));
  c.fillStyle=base;c.fillRect(0,0,WORLD_W,WORLD_H);
  for(let i=0;i<1350*density;i++){
    const x=r(0,WORLD_W),y=r(0,WORLD_H),s=r(25,170);
    patch(x,y,s,s*r(.2,.62),pick(["#536d4515","#daba681a","#f3e5a318","#45755416"]));
    for(let j=0;j<9;j++)wash(x+r(-s,s),y+r(-25,25),r(3,23),r(1,4),"#f9e7a21c",-.16);
    if(i%2)continue;
    for(let j=0;j<6;j++){
      const a=x+r(-32,32),b=y+r(-17,17);
      stroke(a,b,-4,-5,"#586c3b99",1.6);stroke(a,b,3,-8,"#748144",2);
      if(i%9===0)wash(a+3,b-8,2.1,1.7,"#ffe6a4");
    }
  }
  // 疏密成片的野草、裸土和细砾。
  for(let i=0;i<430*density;i++){
    const x=r(0,WORLD_W),y=r(0,WORLD_H),mud=i%6===0;
    if(mud)patch(x,y,r(18,60),r(8,22),"#a3744230");
    for(let j=0;j<12;j++){
      const a=x+r(-40,40),b=y+r(-13,13);
      if(mud){if(j%3===0)stone(a,b,r(2,5));else wash(a,b,5,1.4,"#78583a45");continue}
      const s=r(4,12);
      wash(a,b,6,2,"#334f3429");
      for(let k=-1;k<=1;k++)draw([[a-1,b],[a+k*4+2,b-s+r(-2,3)],[a+2,b]],pick(["#65793fa3","#d9d877aa","#566f438a"]));
      if(j===1&&i%3===0)wash(a+2,b-s,2.8,2,"#f4d384");
    }
  }
  // 平滑驿道，沿道路法线绘制车辙和路肩。
  function road(points){
    const line=[];
    for(let i=0;i<points.length-1;i++){
      const a=points[i-1]||points[i],b=points[i],d=points[i+1],e=points[i+2]||d;
      for(let t=0;t<1;t+=.04)line.push([0,1].map(k=>b[k]+.5*t*(d[k]-a[k]+t*(2*a[k]-5*b[k]+4*d[k]-e[k]+t*(3*(b[k]-d[k])+e[k]-a[k])))));
    }
    for(const [w,col] of [[65,"#80623626"],[54,"#b29660"],[48,"#c8ab73"],[35,"#d3b77f"]])draw(line,col,w);
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i],dx=x-line[i-1][0],dy=y-line[i-1][1],l=Math.hypot(dx,dy)||1;
      for(const sign of [-1,1]){
        const off=sign*r(21,31),u=x-dy/l*off,v=y+dx/l*off;
        wash(u,v,r(3,12),r(2,5),"#c7aa70aa");
        if(r()<.18)stone(u,v,r(1.5,4));
        if(r()<.72)stroke(x-dy/l*sign*11+1,y+dx/l*sign*11+2,-dx,-dy,"#fff1bd69",1.8);
        if(r()<.9)stroke(x-dy/l*sign*11,y+dx/l*sign*11,-dx,-dy,"#926f4559",2.6);
      }
      wash(x+r(-12,12),y+r(-12,12),r(1,4),1.6,"#89673666");
    }
  }
  if(terrain.roads){
    if(terrain.seven)regionWash(c,terrain);
    if(terrain.tiger||terrain.seven)passTrails(c,terrain.roads,preview);else for(const pts of terrain.roads)road(pts);
    // 中央会盟台：风化的同心铺石、八方刻纹和断续台阶。
    if(!terrain.empty&&!(terrain.tiger||terrain.seven)){const mid=WORLD_W/2;
    c.save();c.translate(mid,mid);
    for(const [radius,ink] of [[273,"#68583755"],[262,"#948263"],[254,"#c6b587"],[230,"#b4a276"],[163,"#948261"],[156,"#d4c090"],[142,"#ad9969"]])wash(0,0,radius,radius,ink);
    for(let i=0;i<48;i++){
      c.rotate(Math.PI/24);
      stroke(0,231,0,24,"#64523d88",3);
      if(i%6===0){
        draw([[-29,174],[0,218],[29,174],[0,187]],"#786343");
        draw([[0,182],[0,209],[19,182]],"#e9d091");
        for(let j=0;j<4;j++)stroke(-45,259+j*9,90,0,j%2?"#a18f69":"#d1bd91",8);
      }
    }
    for(let j=0;j<700;j++)wash(r(-210,210),r(-210,210),r(1,6),1.6,"#634f331c");
    c.restore();
    // 驿道旁梯田，远离主城与采集点。
    }
    for(const [x,y] of terrain.fields){
      c.save();c.translate(x,y);c.rotate(terrain.seven?fieldTilt(x,y):r(-.22,.22));
      for(let row=-1;row<=1;row++){
        const v=row*43;
        draw([[-91,v],[-66,v-39],[99,v-39],[74,v]],"#817847");
        for(let j=0;j<8;j++){
          const u=-82+j*2.7;
          stroke(u,v-4-j*4.5,149,0,pick(["#ceb353","#cca445","#b99b39","#ddc266"]),4);
          for(let k=0;k<19;k++)stroke(u+k*8,v-4-j*4.5,2,-r(3,8),"#f2dc81",1.5);
        }
      }
      c.restore();
    }
  }else{
  road([[430,1040],[720,949],[1030,945],[1260,1005],[1435,1104],[1790,1104],[2140,1080],[2320,900],[2360,610],[2540,532],[2860,553]]);
  road([[1010,942],[1020,693],[1130,489],[1320,432],[1850,432],[2090,535],[2320,563],[2480,548]]);
  const stream=Array.from({length:199},(_,i)=>[terrain.river(i*8-16),i*8-16]);
  for(const [w,col] of [[225,"#4d6c414d"],[205,"#6b8250"],[186,"#d0be8e"],[163,"#b0d3b6"],[152,"#6cb3a8"],[135,"#489697"],[103,"#387f88"],[60,"#306f7a77"]])draw(stream,col,w);
  for(let i=0;i<660;i++){
    const y=r(0,WORLD_H),x=terrain.river(y)+r(-73,73);
    stroke(x,y,r(-3,3),r(3,21),pick(["#cedfbc44","#20617044","#bce7d966"]),r(1,3));
    const a=terrain.river(y)+pick([-1,1])*r(78,107);
    if(r()<.38)stone(a,y,r(2,8));
    else for(let j=0;j<4;j++)stroke(a,y,r(-6,6),-r(4,17),pick(["#53693e","#909b4f","#bdaf60"]),2);
  }
  // 岸边浅滩、荷叶和倒影。桥口保持净空。
  for(let i=0;i<73;i++){
    const y=r(0,WORLD_H);if(terrain.bridges.some(b=>Math.abs(y-b)<116))continue;
    const side=pick([-1,1]),x=terrain.river(y)+side*72;
    for(let j=0;j<14;j++){
      const a=x-side*r(0,18),b=y+r(-17,17);
      wash(a,b,r(3,12),r(1,3),"#244e5140");
      if(j<6)wash(a,b-2,5,2.7,pick(["#598963","#89aa66","#47795c"]));
      if(j===2&&i%4===0)for(let k=-1;k<2;k++)wash(a+k*2,b-5,1.8,4,"#ffddd0",k*.7);
    }
  }
  for(const y of terrain.bridges){
    const x=terrain.river(y),stoneBridge=y===terrain.bridges[0];
    c.save();c.translate(x,y);
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    wash(6,24,147,82,"#123c4266");
    for(let i=0;i<50;i++){
      const v=r(75,121),u=r(-58,58);
      stroke(u,v,r(3,15),1,stoneBridge?"#d4d2b544":"#592e204f",r(1,4));
    }
    if(stoneBridge){
      // 北桥石券，铺面错缝，拱腹压暗。
      box(-134,-64,268,129,"#655f52");
      for(let i=0;i<8;i++)for(let j=-1;j<9;j++){
        const a=-133+j*32+i%2*16,b=-64+i*16;
        if(a+31<-132||a>132)continue;
        const l=Math.max(a,-133),w=Math.min(a+31,133)-l;
        box(l,b,w,15,pick(["#b7ac91","#c0b497","#aea790","#b5ae99"]));
        box(l,b,w,1.6,"#f6e5b98a");stroke(l+2,b+9,w*.52,-2,"#6a706043",1);
      }
      // 桥心团花与被车轮磨亮的石道。
      for(const d of [-1,1]){
        box(-132,d*48-5,264,10,"#79776290");
        for(let j=-128;j<=128;j+=16)draw([[j-6,d*48],[j,d*48-4],[j+6,d*48],[j,d*48+4],[j-6,d*48]],"#f5e8baad",1.5);
        for(let j=0;j<64;j++)wash(r(-120,120),d*13+r(-3,3),r(3,15),r(1,3),"#fff5d526");
      }
      for(let j=0;j<135;j++){
        const a=r(-125,125),v=r(-57,57);
        wash(a,v,r(1,6),r(.6,2),"#655b4930");
        if(j%11===0)draw([[a-3,v-6],[a,v-1],[a-2,v],[a+4,v+6]],"#655f4d96",1);
      }
      wash(0,0,33,27,"#5d615689");wash(0,0,31,25,"#d4caa9");wash(0,0,28,23,"#848576");
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        wash(15*Math.cos(a),12*Math.sin(a),11,4,"#c6b992",a);
      }
      wash(0,0,7,6,"#696953");wash(0,0,5,4,"#e1cd92");
      for(const a of [-69,0,69]){
        c.beginPath();c.moveTo(a-35,64);c.lineTo(a-35,89);c.bezierCurveTo(a-23,56,a+23,56,a+35,89);c.lineTo(a+35,64);c.fillStyle="#484d44";c.fill();
        for(let j=-4;j<=4;j++){
          const u=j*.31;stroke(a+31*Math.sin(u),89-21*Math.cos(u),5*Math.sin(u),-5*Math.cos(u),"#a39b82",8);
        }
        box(a-38,82,8,11,"#756e5c");wash(a-34,94,10,2,"#d1e8ce99");
      }
    }else{
      box(-132,-65,264,139,"#523526");
      for(let j=-132;j<132;j+=12){
        box(j,-63,11,128,pick(["#b9834f","#cd955b","#ae7043","#c99052"]));
        for(let k=0;k<8;k++)stroke(j+r(2,9),r(-59,37),r(-1,1),r(6,21),"#653c2766",1.25);
        for(const v of [-51,51])wash(j+6,v,1.6,1.6,"#533b30");
      }
      for(const a of [-72,-24,24,72]){
        stroke(a-20,69,21,18,"#50372a",6);stroke(a,66,0,25,"#704632",10);
        stroke(a-3,68,0,21,"#c5955c",2);wash(a,92,11,2,"#d8f5ddaa");
      }
    }
    for(const b of [-62,63]){
      const col=stoneBridge?"#918c79":"#743f28",lit=stoneBridge?"#e5dbbc":"#edb972";
      stroke(-131,b,262,0,"#392e24",8);
      for(let a=-128;a<=128;a+=32){
        if(a<128){
          const sag=stoneBridge?0:5;
          for(const h of [6,14])draw([[a,b-h],[a+16,b-h+sag],[a+32,b-h]],lit,stoneBridge?4:2);
        }
        box(a-5,b-21,10,23,"#453d33");box(a-4,b-20,7,20,col);
        box(a-6,b-22,12,5,lit);wash(a,b-23,4,3,col);
        if(!stoneBridge)for(let j=0;j<3;j++)box(a-5,b-12+j*3,10,1.4,"#e4b061");
      }
    }
    c.restore();
  }
  }
  function pine(x,y,s){
    stroke(x,y,0,-36*s,"#493e2a",4*s);
    for(let j=0;j<4;j++){
      const a=(19-3*j)*s,b=y-(8+j*10)*s;
      draw([[x-a,b],[x-a*.42,b-8*s],[x,b-23*s],[x+a*.62,b-6*s],[x+a,b+2*s],[x+4*s,b],[x,b+3*s]],"#244c40");
      draw([[x-a,b],[x,b-21*s],[x-2*s,b-6*s]],j===3?"#8a994d":"#547644");
    }
  }
  if((terrain.tiger||terrain.seven))paintPassRelief(c,terrain,preview,r,wash,draw,draw,patch,pine,stone);else {
  // 石壁由前后两层错落的断崖构成。
  for(const [x,y,w,h] of terrain.ridges){
    if(terrain.custom||terrain.editorScene)for(let j=0;j<25;j++){
      const a=j*2.4;
      wash(x+Math.cos(a)*w*.96,y+Math.sin(a)*h*.9,12+j%6,6+j%4,"#63593835")
    }
    patch(x+4,y+12,w*1.09,h,"#48563d77");
    wash(x,y,w,h,"#596044");
    for(const layer of [-.25,.46]){
      for(let t=-.9;t<1;t+=r(.18,.32)){
        const a=x+t*w,b=y+h*layer*Math.sqrt(1-t*t),s=r(34,65);
        const height=h*r(.66,1.32)*(1-.4*Math.abs(t)),top=b-height;
        const left=a-s*r(.32,.64),right=a+s*r(.18,.57);
        draw([[a-s,b],[left-12,top+27],[left,top],[right,top-6],[right+14,top+10],[a+s,b-12],[a+10,b+18]],"#434b42");
        draw([[a-s,b],[left,top],[right,top-6],[a+4,b-32],[a-12,b+5]],"#8b8971");
        draw([[left,top],[right,top-6],[right+10,top+7],[left-6,top+16]],"#cfbf95");
        for(let j=0;j<8;j++){
          const u=r(left,right),v=top+r(8,23);
          stroke(u,v,-r(3,16),r(9,height*.49),pick(["#dfd1a56b","#393e365e"]),r(1,4));
        }
        for(let j=0;j<6;j++){
          const u=right+r(3,13),v=top+r(12,28);
          draw([[u,v],[u+3,v+height*.21],[u-5,v+height*.42]],"#242e2966",1.7);
          if(j%2===0)patch(u,v,7,3,"#53643c");
        }
        for(let j=0;j<4;j++){
          const u=left+r(0,10),v=top+18+j*7;
          stroke(u,v,r(7,23),-3,"#423f3555",2);
        }
        patch(a,top+1,s*.42,6,"#677541");
        if(r()<.52)pine(a-4,top,r(.42,.88));
      }
    }
    for(let j=0;j<55;j++){
      const t=r(-1,1),a=x+w*t,b=y+h*Math.sqrt(1-t*t)*r(.48,1);
      stone(a,b,r(4,17));if(j%5===0)pine(a,b,r(.5,1.1));
    }
  }
  for(const [x,y,w,h] of terrain.woods){
    const trees=[];
    const shade=c.createRadialGradient(0,0,.4,0,0,1.11);
    shade.addColorStop(0,"#37583b");shade.addColorStop(.6,"#4c683de8");shade.addColorStop(1,"#4d6c3900");
    c.save();c.translate(x,y);c.scale(w,h);c.fillStyle=shade;c.fillRect(-1.12,-1.12,2.24,2.24);c.restore();
    if(preview)continue;
    for(let i=0;i<w*h/360;i++){
      const t=r(0,Math.PI*2),d=Math.sqrt(r());
      const a=x+w*d*Math.cos(t),b=y+h*d*Math.sin(t);
      trees.push([a,b,r(.6,1.2)]);
      wash(a+6,b,26,12,"#243b2c70");
    }
    trees.sort((a,b)=>a[1]-b[1]);
    for(const [a,b,s] of trees){
      if(r()<((terrain.custom?.season==="秋景"||terrain.editorAutumn)?.78:(terrain.tiger||terrain.seven)?.76:.17)){
        // 落叶乔木，枝干、背光团叶、向阳叶缘分层。
        const season=terrain.custom?.season||terrain.editorSeason;
        const amber=r()<.41||terrain.custom?.season==='秋景'||terrain.editorAutumn;
        if(amber&&(terrain.custom||terrain.editorScene)){
          for(let j=0;j<23;j++){
            const v=j*2.4+a,d=(j%8)*s;
            wash(a+Math.cos(v)*d*4,b+Math.sin(v)*d*1.7,2.3*s,1.1*s,j%2?'#e9ac4a':'#be6327')
          }
        }
        stroke(a,b,-1,-48*s,"#493827",5*s);
        for(const d of [-1,1,0]){
          const u=a+15*s*d,v=b-(d?34:53)*s;
          stroke(a,b-13*s,u-a,v-b+13*s,"#493827",3*s);
          patch(u,v,18*s,16*s,amber?"#75442c":"#264e41");
          for(let j=0;j<11;j++){
            const m=u+r(-13,12)*s,n=v+r(-14,6)*s;
            wash(m,n,8*s,6*s,amber?pick(["#bc6d32","#a7552e","#ce833d"]):pick((terrain.tiger||terrain.seven)?["#a6361b","#dd5325","#b72b15"]:["#48734a","#649351","#76984f"]));
            stroke(m-5*s,n-4*s,6*s,-s,amber?"#ecc16f":"#a7ba65",2*s);
          }
        }
        if(season==='冬景'||season==='春景'||season==='夏景'){
          for(let j=0;j<24;j++){
            const dx=Math.sin(j*2.4)*21*s,dy=(-50+Math.cos(j*2.4)*12+Math.abs(dx)*.4)*s;
            wash(a+dx,b+dy,10*s,6*s,season==='冬景'?'#dae4e1':season==='夏景'?'#477541':'#94af58');
            if(season==='春景')wash(a+dx,b+dy,3*s,2*s,'#ffe3cf')
          }
        }
        continue;
      }
      if(r()<.29){pine(a,b,s*1.24);continue}
      stroke(a,b,-3,-24*s,"#59452f",5*s);
      const colors=pick([["#294e38","#477542","#86a24d"],["#334e32","#64813d","#a2ab52"],["#294c40","#42735b","#71955b"],["#5a522d","#988039","#c3a54d"]]);
      for(const [dx,dy] of [[-11,24],[11,26],[0,40]]){
        const u=a+dx*s,v=b-dy*s;
        patch(u,v,18*s,15*s,colors[0]);patch(u-2,v-4,16*s,12*s,colors[1]);
        for(let j=0;j<5;j++)wash(u+r(-12,6)*s,v-r(5,14)*s,4*s,2.6*s,colors[2],-.32);
      }
    }
  }
  // 山脚碎石、苔斑与林缘花丛只绘制一次。
  for(const [x,y,w,h] of terrain.ridges){
    for(let i=0;i<58;i++){
      const a=r(.05,3.1),u=x+w*Math.cos(a),v=y+h*Math.sin(a)*r(.7,1);
      patch(u,v,12,5,pick(["#546036a8","#758046ad","#3d563995"]));
      if(i%3===0)stone(u,v,r(3,10));
      if(i%11===0)pine(u,v,r(.36,.6));
    }
  }
  for(const [x,y,w,h] of terrain.woods){
    for(let i=0;i<38;i++){
      const a=r(0,6.28),u=x+1.04*w*Math.cos(a),v=y+h*Math.sin(a);
      if(terrain.type(u,v)!=="grass")continue;
      patch(u,v,13,6,"#65804281");
      for(let j=0;j<6;j++){
        const f=u+r(-10,10),g=v+r(-6,4);
        stroke(f,g,r(-3,3),-6,"#465c37",1.6);
        if(j%2)wash(f,g-6,2,1.6,i%3?"#f5d68e":"#ffeed3");
      }
    }
  }
  }
  // 柳枝沿水面垂落，不覆盖桥口。
  if(terrain.river)for(const [y,d] of [[318,-1],[585,1],[990,1],[1260,-1],[825,-1],[1450,1]]){
    const x=terrain.river(y)+d*102;
    c.save();c.translate(x,y);c.scale(d,1);
    wash(-12,6,42,12,"#25433452");
    for(let i=0;i<24;i++)wash(r(-47,-18),r(3,66),r(2,9),1.8,"#24463848");
    draw([[5,0],[-8,-22],[-6,-44],[-18,-65]],"#55432c",8);
    draw([[2,0],[-11,-22],[-9,-44],[-20,-65]],"#a38b59",2);
    for(let i=-2;i<=2;i++){
      const u=i*16-10,v=-70+Math.abs(i)*10;
      stroke(-7,-33,u+7,v+33,"#51402b",4);
      patch(u,v,27,14,"#416440");patch(u-4,v-7,22,10,"#749843");
      for(let j=-4;j<=4;j++){
        const a=u+5*j,b=v+r(14,48);
        draw([[a,v-5],[a-6,v+11],[a-4,b]],pick(["#446a3a","#64883e","#97ac4c"]),2);
        for(let k=v+2;k<b;k+=6)wash(a-5,k,2,4,"#93aa50",.32);
      }
    }
    c.restore();
  }
  if(terrain.seven)sevenDecor(c,terrain,preview);else if(terrain.tiger)autumnGround(c,terrain,r,preview);return image;
}

function realmLandscape({size,tiles}){
 const woods=[],ridges=[],fields=[],roads=[],mid=size/2,step=size/5;
 const polar=(i,r)=>[mid+size*r*Math.cos(i*Math.PI/4),mid+size*r*Math.sin(i*Math.PI/4)];
 const ring=[];
 for(let i=0;i<8;i++){
  const base=polar(i,.398);
  roads.push([base,polar(i+.045,.32),polar(i,.235),polar(i-.09,.152),polar(i,245/size)]);
  ring.push(base,polar(i+.5,.374));
  fields.push(polar(i+.21,.418));
  woods.push([...polar(i-.205,.396),187,111]);
  ridges.push([...polar(i+.5,.197),130,62]);
 }
 roads.push([...ring,ring[0]]);
 for(let i=0;i<25;i++){
  const x=(i%5+.5)*step,y=(Math.floor(i/5)+.5)*step;
  if(!tiles[i])continue;
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2+.55+i*.34,u=x+.322*step*Math.cos(a),v=y+.322*step*Math.sin(a);
   const radius=Math.hypot(u-mid,v-mid)/size,angle=Math.atan2(v-mid,u-mid);
   if(radius<.12||Math.abs(radius-.39)<.05||radius<.39&&Math.abs(Math.sin(angle*4))*radius<.12)continue;
   (tiles[i]===1?woods:ridges).push([u,v,145+31*(j%3),70+17*(j%2)]);
  }
 }
 return {roads,woods,ridges,fields,type(x,y){
   return ['grass','forest','rock'][tiles[Math.floor(y/step)*5+Math.floor(x/step)]||0];
 }};
}
