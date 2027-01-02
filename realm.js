'use strict';
// 每个套接字独立重建可见对象。丢基准时重新连接，不能沿用上一局的数据。
function realmDecoder(){
 let previous,rows;
 return packet=>{
  if(packet.base==null){
   rows=new Map(packet.objects.map(row=>[row[0],row]));
   return previous=packet;
  }
  if(previous?.t!==packet.base)return null;
  for(const id of packet.removed||[])rows.delete(id);
  for(const row of packet.objects){
   if(row.length!==3){rows.set(row[0],row);continue}
   const old=rows.get(row[0]);if(!old)return null;
   const next=old.slice();next[3]=row[1];next[4]=row[2];rows.set(row[0],next);
  }
  return previous={...previous,...packet,objects:Array.from(rows.values()),effects:packet.effects||[]};
 };
}

function mountRealm({controls,valley,whenReady,prepareArt,artFor,imgs,deposits,nations:roster,faction,openPair}){
 const $=id=>document.getElementById(id);
 const colors=['#52caff','#ff645e','#ffdf36','#7fee75','#c59aff','#ff9940','#ff85ce','#edfafa'];
 const root=document.createElement('dialog');root.id='realm';
 root.innerHTML=`<section id="rView"></section><div id="rNotice" role="status" hidden></div>`;
 document.body.append(root);
 const view=$('rView'),palette=i=>room?.people[i]?.color??i,col=i=>colors[palette(i)],marker=i=>'<i style="background:'+col(i)+'"></i>';
 const types={human:'真人',easy:'初战',normal:'标准',hard:'百战'};
 const nations=Object.fromEntries(Object.values(roster).map(f=>[f.id,f.name])),teamName=t=>t==='N'?'独立':t==='A'||t==='B'?t+'队':t;
 const safeName=n=>/^[a-zA-Z]{1,16}$/.test(n||'')?n:'';
 const title=p=>p.name||(p.kind==='human'?'等候加入':'电脑'+(p.i+1));
 let sock,seat=null,room,frame,token,noticeTimer,retryTimer,retries=0,quitting=false;
 let panel='',confirmExit=false;
 const send=m=>{if(sock?.readyState===1)sock.send(JSON.stringify(m));else note('正在恢复连接')};
 function note(t){
  const el=$('rNotice');el.textContent=t;el.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,3300);
 }
 function read(key,local=false){try{return (local?localStorage:sessionStorage).getItem(key)}catch{return ''}}
 function write(key,v,local=false){try{(local?localStorage:sessionStorage).setItem(key,v)}catch{}}
 function key(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')}
 function hash(){return /^#realm=K[0-9a-f]{10}$/.test(location.hash)?location.hash.slice(7):''}
 function opts(values,current){
  return Object.entries(values).map(([v,label])=>'<option value="'+v+'" '+(String(current)===v?'selected':'')+'>'+label+'</option>').join('');
 }
 const colorNames=['天青','朱红','金黄','松绿','藤紫','橙金','桃红','月白'];
 function colorControl(p){
  const others=new Set(room.people.filter(q=>q.i!==p.i&&q.colorChoice>=0).map(q=>q.colorChoice));
  const options=colorNames.map((name,i)=>'<option value="'+i+'" '+(p.colorChoice===i?'selected ':'')+(others.has(i)?'disabled':'')+'>'+name+(others.has(i)?'（已选）':'')+'</option>');
  return '<select data-op="color" data-i="'+p.i+'" aria-label="席位 '+(p.i+1)+' 颜色"><option value="-1">推荐色</option>'+options.join('')+'</select>';
 }
 const select=(op,values,v,i='',disabled=false)=>'<select aria-label="'+op+i+'" data-op="'+op+'" data-i="'+i+'" '+(disabled?'disabled':'')+'>'+opts(values,v)+'</select>';
 const scene=()=>room?.opts?.scene;
 const seven=()=>room.opts.field==='seven',tiger=()=>room.opts.field==='tiger',isRiver=()=>room.opts.field==='valley',mapW=()=>scene()?WarMaps.sizes[scene().base][0]:tiger()?6400:isRiver()?valley.width:room.opts.size,mapH=()=>scene()?WarMaps.sizes[scene().base][1]:tiger()?4800:isRiver()?valley.height:room.opts.size;
 function spawn(n){
  if(scene()){let p=WarMaps.starts(scene())[n-1];return [p.x/mapW(),p.y/mapH()]}
  if(seven())return radial(n-1,.398);
  if(tiger()){const [x,y]=tigerPass().starts[n-1];return [x/6400,y/4800]}if(isRiver())return valley.starts[n-1];
  const a=Math.PI*(1+(n-1)/4);
  return [.5+.398*Math.cos(a),.5+.398*Math.sin(a)];
 }
 const fields={plain:'自制地图',seven:'七雄争霸',tiger:'虎牢关',realm:'九州逐鹿',valley:'双桥河谷'};
 const socketUrl=()=> (location.protocol==='https:'?'wss://':'ws://')+location.host+'/duo/live';
 function directory(){
  if(!root.open)root.showModal();
  view.innerHTML='<div class="rDirectory"><header><h2>联机大厅</h2><button data-act="back">返回</button></header>'+
   '<form id="rSearch"><input aria-label="房间口令" placeholder="输入好友房间口令" maxlength="11" required><button>加入</button></form>'+
   '<div class="rDirectoryActions"><button data-act="refresh">刷新</button><button class="rGold" data-act="create">创建房间</button></div>'+
   '<div id="rRooms" aria-live="polite">正在查找公开房间…</div></div>';
  $('rSearch').onsubmit=e=>{
   e.preventDefault();
   const code=e.currentTarget.querySelector('input').value.trim();
   if(!/^K[0-9a-f]{10}$/.test(code))return note('请填写 K 开头的完整口令');
   enter(code);
  };
  const target=$('rRooms'),ws=new WebSocket(socketUrl(),'kingdoms-v1');
  const timer=setTimeout(()=>{if(target.isConnected)target.textContent='大厅连接超时，请刷新';ws.close()},5000);
  ws.onopen=()=>ws.send(JSON.stringify({op:'directory'}));
  ws.onerror=()=>{clearTimeout(timer);if(target.isConnected)target.textContent='大厅暂不可用，请刷新'};
  ws.onmessage=e=>{
   const list=JSON.parse(e.data).directory;
   clearTimeout(timer);ws.close();
   if(!target.isConnected)return;
   target.textContent=list?.length?'':'暂无公开房间';
   for(const r of list||[]){
    const row=document.createElement('div');row.className='rPublicRoom';
    const title=document.createElement('strong');title.textContent=(safeName(r.host)||'玩家')+'的房间'+(r.locked?' · 密码房':'');
    const map=document.createElement('span');map.textContent=(fields[r.field]||fields.realm)+' · '+r.filled+'/'+r.total;
    const join=document.createElement('button');join.textContent=r.filled<r.total?'加入':'已满';
    join.disabled=r.filled>=r.total;join.onclick=()=>enter(r.code);
    row.append(title,map,join);target.append(row);
   }
  };
 }
 function hall(){
  mapOpen=false;token=key();
  const suffix=Array.from(crypto.getRandomValues(new Uint8Array(5)),i=>String.fromCharCode(97+i%26)).join('');
  connect('',safeName(read('realmName',true))||'Player'+suffix,faction());
 }
 function enter(code='',reason=''){
  if(!root.open)root.showModal();
  view.innerHTML=`<div class="rEntry"><small>九州逐鹿　/　2–8 人</small><h2>群雄会战</h2>
   <form id="rForm"><label>主将昵称<input id="rName" required autocomplete="off" maxlength="16" pattern="[a-zA-Z]{1,16}" placeholder="英文或拼音，如 XiaoLong" value="${safeName(read('realmName',true))}"></label>
   <label>出战国家${select('choose',nations,faction())}</label>
   <label>房间口令<input id="rCode" maxlength="11" placeholder="留空创建，或填入口令" value="${code}"></label>
   <label id="rPasswordRow" ${code?'':'hidden'}>房间密码<input id="rPassword" type="password" maxlength="16" autocomplete="off" placeholder="密码房填写"></label>
   <div class="rLine"><button type="button" data-act="back">返回</button><button class="rGold" id="rEnter">${code?'加入房间':'创建房间'}</button></div></form>
   <small>仅限 1–16 位英文字母，房内昵称不能重复</small></div>`;
  $('rCode').oninput=()=>{
   const joining=!!$('rCode').value.trim();
   $('rEnter').textContent=joining?'加入房间':'创建房间';
   $('rPasswordRow').hidden=!joining;
  };
  $('rForm').onsubmit=e=>{
   e.preventDefault();const name=$('rName').value,code=$('rCode').value.trim();
   if(!safeName(name))return note('请使用英文字母或无声调拼音');
   if(code&&!/^K[0-9a-f]{10}$/.test(code))return note('请使用 K 开头的完整口令');
   write('realmName',name,true);token=key();connect(code,name,view.querySelector('select').value,code?$('rPassword').value:'');
  };
  if(reason)note(reason);
 }
 function clear(){
  quitting=true;loading=false;clearTimeout(preload);clearTimeout(retryTimer);if(root.classList.contains('playing')){controls.end();root.classList.remove('playing')}
  if(sock){sock.onclose=sock.onmessage=null;sock.close();sock=null}
  if(room)write('realm-'+room.code,'');
  room=frame=null;seat=null;panel='';confirmExit=false;view.replaceChildren();
  if(hash())history.replaceState({},'',location.pathname+location.search);
  if(root.open)root.close();
 }
 function leave(){
  if(room?.started&&!room.result&&!mine().dead&&!confirmExit&&!$('rBattle')){
   if(!confirm('退出本局将视为投降，确认退出？'))return;
   confirmExit=true;
  }
  if(room?.started&&!room.result&&!mine().dead&&!confirmExit){confirmExit=true;panel='exit';menu(true);return}
  if(sock?.readyState===1)send({op:'leave'});clear();
 }
 root.oncancel=e=>{e.preventDefault();leave()};
 function chooseMap(ok,fail){
  const file=document.createElement('input');file.type='file';file.accept='.json';
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;
   try{if(f.size>8000000)throw Error('地图文件过大');ok(WarMaps.prepare(JSON.parse(await f.text())).custom)}
   catch(e){fail('地图无法使用 · '+e.message)}
  };file.click()
 }
 const choice=$('soloField');
 let ownMap=null;
 function remember(d){
  ownMap=d;let option=choice.querySelector('[value=own]');
  if(!option){option=new Option('','own');choice.add(option)}
  option.textContent=d.name+' · 自制';
 }
 try{const last=read('battle-map-v1',true);if(last)remember(WarMaps.prepare(JSON.parse(last)).custom)}catch{}
 const soloMap=()=>choice.value==='own'?ownMap:MapPresets[choice.value];
 function previewSolo(){
  const d=soloMap(),cv=$('soloMap');
  cv.parentElement.style.aspectRatio=d?WarMaps.sizes[d.base].slice(0,2).join(' / '):'420 / 194';
  if(!d){cv.width=420;cv.height=194;delete cv.dataset.painted;$('soloSetup').click();return}
  const [w,h]=WarMaps.sizes[d.base],ctx=cv.getContext('2d');
  cv.height=Math.round(420*h/w);ctx.drawImage(mapLayer(WarMaps.land(d),w,h,540/w,true),0,0,420,cv.height);
  WarMaps.starts(d).slice(0,2).forEach(({x,y},i)=>{
   ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(x*420/w,y*cv.height/h,14,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#102820';ctx.font='bold 18px serif';ctx.textAlign='center';ctx.fillText(i+1,x*420/w,y*cv.height/h+6)
  });cv.dataset.painted='true'
 }
 choice.onchange=()=>{
  if(choice.value==='import'){
   choice.value=choice.dataset.last||'';
   return chooseMap(d=>{remember(d);choice.value=choice.dataset.last='own';previewSolo()},alert)
  }
  choice.dataset.last=choice.value;previewSolo()
 };
 function localSocket(){
  const url=URL.createObjectURL(new Blob(['('+soloEngine.toString()+')()'],{type:'text/javascript'}));
  const worker=new Worker(url);URL.revokeObjectURL(url);
  const ws={local:true,readyState:1,send:data=>worker.postMessage(data),close(){worker.terminate();ws.readyState=3}};
  worker.onmessage=e=>ws.onmessage?.(e);
  worker.onerror=()=>{if(sock===ws){clear();alert('本地地图运行失败，请检查地图文件')}};
  queueMicrotask(()=>ws.onopen());return ws
 }
 $('btnStart').addEventListener('click',e=>{
  const d=soloMap();if(!d)return;
  e.stopImmediatePropagation();token=key();connect('','Player',$('soloMe').value,'',d)
 },true);
 function connect(code,name,nation,password,local=null){
  quitting=false;
  if(!root.open)root.showModal();
  if(!room)view.innerHTML='<div class="rEntry"><h2>正在入营…</h2><button data-act="back">取消</button></div>';
  const ws=sock=local?localSocket():new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/duo/live','kingdoms-v1');
  loading=false;
  const decode=realmDecoder();
  ws.onopen=()=>{
   send({op:'enter',code,token,name,nation,password,stream:1});
   if(local){
    const level=$('soloLevel').value;
    send({op:'scene',v:local});send({op:'kind',i:1,v:level==='hell'?'hard':level});
    send({op:'difficulty',v:level});send({op:'nation',i:1,v:$('soloFoe').value});
    send({op:'spot',i:0,v:1});send({op:'spot',i:1,v:2});send({op:'rich',v:+$('soloRich').value});send({op:'start'})
   }
  };
  ws.onmessage=e=>{
   if(sock!==ws)return;
   const m=JSON.parse(e.data);
   if(m.fatal){clear();if(local)alert(m.fatal);else enter(code,m.fatal);return}
   if(m.text&&local&&!room?.started){clear();alert(m.text);return}
   if(m.text)note(m.text);
   if(m.seat!=null){
    seat=m.seat;retries=0;if(local)return;write('realm-'+m.code,token);
    history.replaceState({},'','#realm='+m.code);
   }
   if(m.lobby){
    if(m.lobby.opts.sameScene)m.lobby.opts.scene=room?.opts.scene;
    room=m.lobby;if(local&&!room.started)return;

    if(!local&&room.people[seat]?.name)write('realmName',room.people[seat].name,true);
    if(!room.started){
     lobby();
     clearTimeout(preload);
     preload=setTimeout(()=>{if(room&&!room.started)prepareArt([...new Set(room.people.filter(p=>p.name||p.kind!=='human').map(p=>p.nation))])},180);
    }
    else if(!frame&&!$('rBattle'))view.innerHTML='<div class="rEntry">等待战况…</div>';
    else if($('rBattle'))menu(true);
   }
   if(m.frame){
    frame=decode(m.frame);if(!frame){ws.close();return}
    if(!$('rBattle'))return enterBattle();
    controls.sync(frame,room);menu(false);
   }
  };
  ws.onclose=()=>{
   if(quitting||ws!==sock)return;
   if(room&&retries++<15){
    note('联机中断 · 正在重连');retryTimer=setTimeout(()=>connect(room.code,name,nation),Math.min(5000,900*retries));
   }else{clear();enter(code,'连接失败，请重新进入')}
  };
 }
 setInterval(()=>{if(sock?.readyState===1)send({op:'ping'})},1800);
 let preload,loading=false,previewKey='',previewMap,mapOpen=false;
 function lobby(){
  const r=room,host=!seat,me=r.people[seat],human=r.people.filter(p=>p.kind==='human').length;
  const old=view.querySelector('.rList')?.scrollTop||0,aside=view.querySelector('aside')?.scrollTop||0;
  const waiting=r.people.filter(p=>p.kind==='human'&&(!p.online||p.i&&!p.ready)).length;
  const count=scene()?WarMaps.starts(scene()).length:seven()?7:isRiver()?2:8,historic=seven()&&r.opts.mode==='historic';
  const line=p=>{
   const bot=p.kind!=='human',vacant=!bot&&!p.name;
   const status=!p.i?'房主':bot?'就绪':!p.online?p.name?'离线':'空席':p.ready?'已准备':'未准备';
   return `<div class="rSeat ${vacant?'vacant':''}" style="--who:${col(p.i)}">
    <div class="rCaptain"><em>${p.i+1}${p.i===seat||host&&bot?colorControl(p):''}</em>${vacant?'':`<canvas width="108" height="108" data-portrait="${p.nation}"></canvas>`}
     <span>${vacant?'等待加入':bot?'电脑 '+String.fromCharCode(65+p.i):title(p)}</span></div>
    ${select('kind',types,p.kind,p.i,!host||!p.i||!!p.name)}
    ${historic?select('origin',Object.fromEntries(kingdoms.map((v,i)=>[i+1,v+'国'])),p.spot,p.i,!host):select('nation',nations,p.nation,p.i,p.i!==seat&&!(host&&bot))}
    ${select('team',{N:'独立',A:'A队',B:'B队'},p.team,p.i,!host)}
    <select data-op="spot" data-i="${p.i}" aria-label="席位${p.i+1}出生点" ${!historic&&(p.i===seat||host&&bot)?'':'disabled'}>
    <option value="0">随机</option>${Array.from({length:count},(_,i)=>'<option value="'+(i+1)+'" '+(p.spot===i+1?'selected':r.people.some(t=>t.spot===i+1)?'disabled':'')+'>'+(i+1)+'号</option>').join('')}</select>
    <small class="${bot||p.online&&(!p.i||p.ready)?'ok':''}">${status}</small></div>`;
  };
  view.innerHTML=`<div class="rHall">
   <header><strong>群雄会战</strong><span>房间　${r.code}</span>
    ${host?'<button data-act="join">加入好友</button>':""}<button data-act="rename">改名</button><button data-act="back">${host?'解散房间':'退出房间'}</button></header>
   <div class="rSetup">
    <section class="rRoster">
     <div class="rHead"><b>将士名册</b><span>席位</span><span>国家</span><span>队伍</span><span>出生点</span><span>状态</span></div>
     <div class="rList">${r.people.map(line).join('')}</div>
     <div class="rBrief"><b>真人 ${human}　电脑 ${r.people.length-human}</b><span>${waiting?'等待 '+waiting+' 人加入或准备':'全员就绪'}</span></div>
    </section>
    <aside class="${mapOpen?'mapOpen':''}"><b>${select('field',{...(scene()?{chosen:'自制地图'}:{}),seven:'七雄争霸',tiger:'虎牢关',realm:'九州逐鹿',valley:'双桥河谷',...(host?{...(ownMap?{own:'本机自制图'}:{}),import:'导入地图…'}:{})},scene()?'chosen':r.opts.field||'realm','',!host)} <button data-act="expandMap" aria-expanded="${mapOpen}">${mapOpen?'收起':'放大'}</button></b>
     <div class="rGrid ${isRiver()?"riverGrid":""}"><canvas width="420" height="420" aria-label="战场出生点预览"></canvas>
      ${(scene()||isRiver()||tiger()||seven()?[]:r.opts.tiles).map((v,i)=>'<button aria-label="地块'+(i+1)+' '+['平地','林地','丘陵'][v]+'" data-tile="'+i+'" '+(host?'':'disabled')+'></button>').join('')}</div>
     <small>${scene()?'<span id="sceneTitle"></span>':seven()?select('mode',{free:'自由 · 13 国',historic:'历史 · 战国七雄'},r.opts.mode||'free','',!host):tiger()?'北栈道 · 中攻关 · 南浅滩':isRiver()?'北石桥 · 南木桥':(host?'点格切换':'地形')+' · 平地 / 林 / 丘'}</small>
     <div class="rRules">
      <label>人数${select('size',Object.fromEntries(Array.from({length:count-1},(_,i)=>[i+2,i+2+' 人'])),r.people.length,'',!host||historic)}</label>
      <label>尺寸${scene()?mapW()+" × "+mapH():tiger()?'<span>6400 × 4800</span>':isRiver()?'<span>3328 × 1536</span>':select('map',{4200:'紧凑 4200',5400:'辽阔 5400',6600:'超大 6600'},r.opts.size,'',!host)}</label>
      <label>停战${select('truce',{0:'立即开战',300:'5 分钟',600:'10 分钟'},r.opts.truce??0,'',!host)}</label>
      <label>胜负${select('victory',{hq:'摧毁主城',buildings:'摧毁全部建筑'},r.opts.victory??'hq','',!host)}</label>
      <label>资源${select('rich',{'1':'标准 ×1','1.5':'丰饶 ×1.5','2':'富庶 ×2'},r.opts.rich,'',!host)}</label>
     </div>
    </aside>
   </div>
   <footer>${host?'<button data-act="setPassword">'+(r.opts.locked?'密码房 · 修改':'设置密码')+'</button>':''}<small>${host?'切换席位可增减电脑，改配置后需重新准备':'可自选国家，队伍由房主安排'}<br>独立可协商结盟 · 民房 +10 人口</small>
    <button data-act="copy">复制邀请</button><button class="rGold" data-act="${host?'start':'ready'}">${host?'开战':me.ready?'取消准备':'准备'}</button></footer></div>`;
  view.querySelectorAll('[data-portrait]').forEach(canvas=>{
   const f=canvas.dataset.portrait;
   BattleArt.icon(canvas,f,roster[f].leader,3,palette(+canvas.closest('.rSeat').querySelector('[data-op=spot]').dataset.i));
  });
  const art=view.querySelector('.rGrid canvas'),g=art.getContext('2d');
  if(scene())$('sceneTitle').textContent=scene().name+' · '+scene().weather;
  const sig=JSON.stringify(scene())+r.opts.field+":"+mapW()+":"+count+":"+r.opts.tiles.join('');
  if(previewKey!==sig){previewKey=sig;previewMap=scene()?mapLayer(WarMaps.land(scene()),mapW(),mapH(),540/mapW(),true):isRiver()?valley.paint():paintValley(seven()?sevenLand(room.opts):tiger()?tigerPass():realmLandscape(r.opts),mapW(),mapH(),540/mapW())}
  art.height=scene()?Math.round(420*mapH()/mapW()):tiger()?315:isRiver()?194:420;if(scene())art.parentElement.style.aspectRatio=mapW()+' / '+mapH();
  if(tiger())art.style.setProperty("aspect-ratio","4 / 3");
  g.drawImage(previewMap,0,0,420,art.height);if(tiger()){g.fillStyle="#fff3b6";g.font="bold 27px serif";g.textAlign="center";g.fillText("關",210,165)}
  if(seven()){g.textAlign='center';g.fillStyle='#442715';g.font='bold 25px serif';g.fillText('洛邑',210,218)}
  g.fillStyle='#213c2b35';g.fillRect(0,0,420,420);
  g.textAlign='center';g.textBaseline='middle';g.font='bold 29px sans-serif';
  Array.from({length:count},(_,i)=>i+1).forEach(n=>{
   const p=r.people.find(t=>t.spot===n);
   const [u,v]=spawn(n),x=u*420,y=v*art.height;
   g.beginPath();g.arc(x,y,21,0,Math.PI*2);g.fillStyle=p?col(p.i):"#fff2d1";g.fill();
   g.lineWidth=5;g.strokeStyle='#17312f';g.stroke();g.fillStyle='#172925';g.fillText(historic?kingdoms[n-1]:n,x,y+2);
  });
  view.querySelector('.rList').scrollTop=old;view.querySelector('aside').scrollTop=aside;
 }
 root.onchange=e=>{
  const {op,i}=e.target.dataset;if(!room||!op)return;
  if(op==='field'&&e.target.value==='own'&&ownMap){
   e.target.value=scene()?'chosen':room.opts.field;return send({op:'scene',v:ownMap})
  }
  if(op==='field'&&e.target.value==='import'){
   e.target.value=scene()?'chosen':room.opts.field;
   return chooseMap(v=>{remember(v);send({op:'scene',v})},note)
  }
  send({op,i:Number(i),v:['map','rich','size','spot','origin','color','truce'].includes(op)?Number(e.target.value):e.target.value});
 };
 const mine=()=>room.people[seat],ally=p=>p.i===seat||p.team!=='N'&&p.team===mine().team;
 const button=(a,t,id='')=>'<button data-act="'+a+'" data-id="'+id+'">'+t+'</button>';
 // 进入房间或刷新恢复时优先准备自己的建筑。下载期间继续解包，只绘制最新状态。
 async function enterBattle(){
  if(loading)return;
  const current=sock,own=[mine().nation];
  if(!artFor(own)){
   loading=true;
   view.innerHTML='<div class="rEntry">正在整备本国建筑…<button data-act="back">退出</button></div>';
   await prepareArt(own);
   if(current!==sock)return;
   if(!artFor(own)){
    view.innerHTML='<div class="rEntry">建筑加载失败<button data-act="retry">重试</button><button data-act="back">退出</button></div>';
    return;
   }
   loading=false;
  }
  begin();controls.sync(frame,room);menu(false);
 }
 function begin(){
  root.close();root.classList.add('playing');root.show();
  view.innerHTML='<div id="rBattle"><div id="rPanel" hidden></div></div>';
  const terrain=scene()?WarMaps.land(scene()):isRiver()?valley.terrain:seven()?sevenLand(room.opts):tiger()?tigerPass():realmLandscape(room.opts);
  controls.begin({seat,send,leave,col,terrain,width:mapW(),height:mapH(),nation:mine().nation,nations:[...new Set(room.people.map(p=>p.nation))],
   dip(){confirmExit=false;panel=panel==='dip'?'':'dip';menu(true)}});
 }
 function showPanel(html,force){
  const el=$('rPanel');el.hidden=!html;
  if(el._content!==html){const old=el.scrollTop;el.innerHTML=html;el._content=html;el.scrollTop=force?0:old}
 }
 function menu(force){
  if(!frame||!$('rBattle'))return;
  const me=mine();let html='';
  const dip=frame.offers.length?'邀'+frame.offers.length:'外交';
  if($('btnPause').textContent!==dip)$('btnPause').textContent=dip;
  const remaining=Math.max(0,(room.opts.truce||0)-Math.floor(frame.t/10));
  const clock=remaining?'停战 '+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):'';
  if(clock||!isRiver()){const supply=clock||title(me)+' · '+teamName(me.team);if($('supply').textContent!==supply)$('supply').textContent=supply}
  if(room.result||me.dead){
   const win=room.result?.includes(seat);
   html='<h3>'+(win?'大获全胜':'王宫失守')+'</h3><p>击破 '+frame.kills+' 个目标</p>'+
     (room.result?'胜者 '+room.result.map(i=>title(room.people[i])).join('、'):'本方已出局')+button('quit','返回主菜单');
  }else if(panel==='exit')html='<h3>退出即投降</h3>'+button('quit','确认退出')+button('clear','继续作战');

  else if(panel==='dip'){
    html=button('clear','收起')+'<h3>外交 · '+teamName(me.team)+'</h3><small>同盟共享视野和胜利。结盟持续至本局结束。</small>';
    for(const p of room.people)if(p.i!==seat){
      const state=p.dead?'出局':ally(p)?'盟友':teamName(p.team);
      html+='<div class="rOther">'+marker(p.i)+title(p)+' · '+state+(p.kind==='human'&&!p.online?' · 离线':'')+'</div>';
      if(!p.dead&&!ally(p)&&(me.team==='N'||p.team==='N'))html+=frame.offers.includes(p.i)?
       button('yes','同意结盟',p.i)+button('no','拒绝',p.i):button('offer',p.team==='N'?'邀请结盟':'申请加入'+p.team,p.i);
    }
  }
  showPanel(html,force);
 }

 root.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tile!=null){send({op:'tile',i:+b.dataset.tile});return}
  const act=b.dataset.act,id=b.dataset.id;
  if(!act)return;
  if(act==='create'){whenReady(hall,[faction()]);return}
  if(act==='refresh'){directory();return}
  if(act==='setPassword'){
   const value=prompt(room.opts.locked?'输入新密码，留空取消密码':'设置 4–16 位字母或数字密码');
   if(value===null)return;
   if(value&&!/^[A-Za-z0-9]{4,16}$/.test(value))return note('密码须为 4–16 位英文字母或数字');
   send({op:'password',v:value});return;
  }
  if(act==='retry'){loading=false;enterBattle();return}
  if(act==='join'){
   const code=prompt('输入好友房间口令')?.trim().toLowerCase();
   if(!code)return;
   if(!/^(k[a-f0-9]{10}|[a-f0-9]{12})$/.test(code)||code===room.code.toLowerCase())return note('请填写其他房间的完整口令');
   if(room.people.slice(1).some(p=>p.kind==='human'&&p.name)&&!confirm('加入好友将解散当前房间，继续吗？'))return;
   const {name,nation}=mine();leave();
   if(code.length===12)return openPair(nation,code,false);
   token=key();connect('K'+code.slice(1),name,nation);return;
  }
  if(act==='expandMap'){mapOpen=!mapOpen;lobby();return}
  if(act==='back'){mapOpen=false;leave();return}
  if(act==='quit'){confirmExit=true;leave();return}
  if(act==='copy'){
   const url=location.origin+location.pathname+'#realm='+room.code;
   try{await navigator.clipboard.writeText(url);note('已复制邀请链接')}catch{prompt('复制邀请链接',url)}return;
  }
  if(act==='rename'){
   const name=prompt('1–16 位英文字母或拼音',mine().name);
   if(name===null)return;
   if(!safeName(name))return note('只能输入英文字母');
   send({op:'rename',name});return;
  }
  if(act==='ready'||act==='start'){send({op:act});return}
  if(!frame)return;
  if(act!=='quit')confirmExit=false;
  if(act==='clear')panel='';
  if(act==='offer')send({op:'offer',i:+id});
  if(act==='yes'||act==='no')send({op:'reply',i:+id,yes:act==='yes'});
  menu(true);
 };
 $('ally').onclick=directory;
 $('realmOpen').onclick=()=>{$('pact').close();whenReady(()=>enter())};
 const oldJoin=$('joinRoom').onclick;
 $('joinRoom').onclick=()=>{const code=$('joinCode').value.trim();if(/^K[0-9a-f]{10}$/.test(code)){$('pact').close();whenReady(()=>enter(code))}else oldJoin()};
 $('joinCode').placeholder='好友房间口令';
 const code=hash();
 if(code)whenReady(()=>{
  token=read('realm-'+code);
  if(token)connect(code,safeName(read('realmName',true)),faction());else enter(code);
 },[]);
}
