// 康乾 · 八旗。试画切换在三级盔的装备项。
(()=>{
const roles={infantry:'旗营刀牌兵',rider:'八旗弓骑',bayala:'巴牙喇',worker:'关外庄户'};
types.bayala=roles.bayala;
formations.bayala=['巴牙喇','spear','挺枪',{press:['披甲进击',1.2,false]}];
const helmFor=u=>u.role==='worker'?['cap','felt','winter'][u.tier-1]:
 u.tier===1&&u.role!=='bayala'?'warm':u.tier===3?'canopy':'suika';
function gripFor(u,id){
 if(u.weapon==='spear')return [43,0];
 if(u.weapon==='hoe')return [id==='carry'?37:32,0]
}
registerNation('QING',{name:'清军',roles,defaultRole:'infantry',helm:'canopy',helmFor,coat:'ding',
 helms:{cap:'瓜皮帽',felt:'卷檐毡帽',winter:'护耳皮帽',warm:'红缨暖帽',suika:'缨枪铁盔',canopy:'头盔 A',drop:'头盔 B'},
 coats:{shirt:'箭袖袍',ding:'布面甲'},weapons:{sword:'腰刀',spear:'长枪',bow:'角弓',hoe:'铁锄',none:'空手'},
 twoHanded:['spear','hoe'],catalogX:u=>u.horse?56:u.weapon==='spear'?45:61,
 catalogScale:u=>u.horse?.36:u.weapon==='spear'?.41:.46,scale:u=>u.horse?.84:.92,
 previewOffset:(u,id)=>id==='death'?[0,-48]:[0,0],art,pose,gripFor});
for(const [role,title] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==='worker';
 roster.push({id:'QING_'+role+'_L'+tier,name:'清 · '+title+' L'+tier,side:'QING',role,tier,horse:role==='rider',
  weapon:formations[role][1],helm:helmFor({role,tier}),coat:farm?'shirt':'ding',shield:role==='infantry'?'round':'none',
  beard:false,cape:false,cloth:farm?'#8d9ca1':'#ffc42e',armor:farm?'#655755':'#254567',skin:farm?'#e9a26a':'#ffc48c',
  horseColor:['#be7945','#864333','#d6af85'][tier-1],bones:{},frames:{}})
}
function pose(p,u,id,f){
 const s=Math.sin(2*Math.PI*f),pulse=Math.exp(-(((f-.53)/.16)**2)),atk=id==='attack'?pulse:0;
 if(!u.horse&&!running(id)){
  p.root[1]+=5;p.leg[2]=23;p.knee[2]=-14;p.far[2]=-31;p.shin[2]=34
 }
 if(u.horse){
  p.root[0]-=10;p.leg[2]=-35;p.knee[2]=60;p.far[2]=9;p.shin[2]=18
 }
 if(u.weapon==='sword'){
  const guard=id==='guard'?1:id==='bash'?pulse:0;
  p.arm[2]=38-91*atk+3*s;p.elbow[2]=-48-9*atk;p.gear[2]=-1+116*atk+2*s;
  p.back[2]=-50-41*guard;p.wrist[2]=-16-13*guard;p.head[2]-=5
 }
 if(u.weapon==='spear'){
  const push=id==='press'?Math.sin(Math.PI*f)**2:atk;
  p.arm[2]=-5-29*push;p.elbow[2]=-71+12*push;p.gear[2]=54+39*push+3*s;
  if(id==='press'){p.root[0]+=24*push;p.chest[2]+=16*push;p.leg[2]+=24*push;p.far[2]-=19*push}
 }
 if(u.weapon==='bow'){
  const draw=firing(id)&&f<.53?Math.sin(Math.PI*f):0;
  p.chest[2]=-3+3*s;p.head[2]=7-2*s;
  p.arm[2]=-22+20*draw;p.elbow[2]=-82-52*draw;p.back[2]=-65-18*draw;p.wrist[2]=-41+27*draw
 }
 if(u.weapon==='hoe'){
  const work=['mine','build','repair','attack','reap'].includes(id),swing=id==='repair'?Math.sin(4*Math.PI*f):s;
  p.arm[2]=work?-24-8*swing:-11;p.elbow[2]=work?-56+23*swing:-76;
  p.gear[2]=id==='carry'?90:work?(id==='reap'?106:79)+35*swing:60+4*s;
  if(work){p.chest[2]=16+14*swing;p.head[2]=-5+4*s}
 }
}
function art(g,u,id,f,{path,line,oval,local,grad,pose}){
 const n=u.tier,cloth=u.uniform||u.cloth,iron=u.armor,farm=u.coat==='shirt',heavy=u.role==='bayala',ride=u.horse;
 const navy='#182137',ink='#291e26',red='#ac211c',scarlet='#f64a24',gold='#df9b3f',lit='#ffe798',pale='#e3f0e5',russet='#8a4122';
 const gilt=grad('#b26927',lit,-11,9),steel=grad('#253245','#71869a',-26,25),wave=Math.sin(2*Math.PI*f);
 function pin(x,y,r=2){oval(x,y,r,r,gold,ink,.8);oval(x-.5,y-.5,r*.6,r*.52,lit,null)}
 function studs(x,y,w,h,d=9){for(let i=0;i<w;i++)for(let j=0;j<h;j++)pin(x+i*d,y+j*d,1.7)}
 function mirror(fn){for(const s of [-1,1]){g.save();g.scale(s,1);fn();g.restore()}}
 function braid(){
  local(-31,9,(running(id)?21:8)+wave*(running(id)?12:4),()=>{
   const plait='M0 0C-5 25-35 24-27 56Q-22 75-36 89';
   line(plait,ink,12);line(plait,'#51404a',7);
   for(let j=0;j<12;j++){
    const t=j/12,a=1-t;local(-15*a*a*t-105*a*t*t-27*t*t*t,75*a*a*t+72*a*t*t+56*t*t*t,0,()=>line('M-4-2L1 2L4-1',ink,2.4))
   }
   line('M-31 57l9 5M-30 66l9 5M-32 74l8 4',ink,2.6);
   path('M-37 86Q-38 97-51 102L-42 102L-46 108Q-30 102-31 88Z',ink);
   line('M-39 84l8 5',red,6);line('M-39 82l8 5',gold,2)
  })
 }
 function backKit(){
  local(...pose.chest,()=>local(...pose.head,braid));
  if(farm&&n>1)local(-34,-12,-13,()=>{
   if(n===3)for(let i=0;i<5;i++)local(i*4-9,-11,i*10-18,()=>{
    path('M-3 2L-4-14L0-23L4-15L3 2Z','#e7ab40');line('M0 0V-17',lit,1.6)
   });
   path('M-17-12H15L11 23H-12Z','#ad6a32');line('M-16-9H14M-13 0H12M-12 10H11M-11 18H10','#f8c876',3);
   line('M-10-10L-7 21M0-10V22M10-10L7 21',russet,2)
  })
 }
 function head(){
  const h=u.helm,b=h==='drop',simple=h==='suika';
  if(['cap','felt','winter','warm'].includes(h)){
   path('M-39-8Q-43-44-7-46Q28-49 39-14Z',farm?iron:red);
   for(let i=-2;i<=2;i++)line('M-4-44Q'+(i*13)+'-37 '+(i*17)+'-15',farm?'#9f8071':scarlet,3);
   if(h==='winter')path('M-40-14L-23-11Q-13 2-23 23L-39 24Q-48 12-40-14Z','#6c4132');
   if(h!=='cap'){
    path('M-44-26Q-21-33 1-26Q33-31 42-25L40-11Q3-17-40 0Z',h==='winter'?'#805239':grad(ink,'#473640'));
    line('M-40-23Q-27-28-5-23M9-23Q23-27 37-23','#a07b5f',3)
   }else path('M-39-17Q2-27 39-18V-10Q-2-16-39-3Z',navy);
   if(!farm){
    path('M-5-44Q-30-43-46-28L-28-33L-32-27L-7-32L-11-26L14-31L30-26L26-32L41-29Q19-47-5-44Z',scarlet);
    line('M-3-44L-16-33M0-43L12-34',red,3)
   }
   pin(-4,-46,farm?3:5);if(n===3)pin(15,-20,4);return
  }
  // 后披、远耳与近耳各有独立的下缘。
  path('M-38-16L-20-8L-17 38Q-40 41-56 28Q-43 9-38-16Z',iron);
  line('M-51 27L-36 33L-20 34',gold,3);studs(-42,16,2,2);
  path('M36-11Q49 5 48 24L30 33L34 17L40 11L35 5Z',iron);
  line('M44 4L45 21L37 26',gold,2);
  path(b?'M-45-14L-18-14Q-21 15-9 29L-28 43L-50 31Z':'M-39-14L-17-13Q-21 8-10 24L-25 35L-41 23Z',iron);
  line(b?'M-42-10L-46 29L-28 38L-14 28L-21 9':'M-36-11L-37 21L-25 31L-14 23L-20 6',b?'#eed8a9':gold,b?5:2.5);
  studs(-31,-4,2,3);pin(-26,21,3);
  path(b?'M-47-10Q-42-40-8-49Q29-47 42-14Z':'M-41-9Q-36-38-5-54Q27-43 40-15Z',steel);
  line(b?'M-8-48Q-29-35-27-12M-7-48Q12-35 17-16':'M-5-53Q-26-32-23-17M-3-51Q14-34 17-19',gold,3);
  path('M-43-15Q-4-27 39-21L42-11Q-3-15-42-4Z',navy);
  line('M-42-6Q-3-17 40-12',gold,3);studs(-35,-12,3,1);
  path('M-3-16Q27-27 54-13L48-9Q31-14-3-11Z',gilt);
  path('M7-18L3-28L12-25L17-36L23-26L31-30L27-18L17-13Z',gilt);
  oval(17,-23,4,5,red);
  local(b?-7:-4,b?-46:-51,0,()=>{
   if(b)g.scale(1,1.22);
   if(simple)g.scale(heavy&&n===1?.51:.72,heavy&&n===1?.52:.72);
   path('M-16 3L-10-4H-6L-9-12H9L6-4H10L16 3Z',gilt);
   line('M0-8V-45',ink,6);line('M0-8V-45',lit,3);
   // 伞缨向盔碗披散，束缨留出下段铜管。
   local(0,-39,2*wave,()=>{
    if(b){
     path('M0 0Q-9 3-9 14L-13 29L-7 26L-6 34L0 28L5 34L6 26L13 29L9 12Q8 4 0 0Z',red);
     line('M-2 6L-7 23M2 6L6 23M0 9V26',scarlet,2.4);return
    }
    g.scale(1.08,.92);
    path('M0 0C-14 4-11 21-33 39L-21 35L-24 41L-10 35L-13 40L0 35L10 40L9 34L24 40L21 34L32 38C12 18 14 3 0 0Z',red);
    for(let i=-2;i<=2;i++)line('M0 4Q'+(i*4)+' 21 '+(i*10)+' 33',scarlet,3)
   });
   pin(0,-40,4);path('M-3-44L0-54L3-44Z',gilt)
  })
 }
 function robe(){
  path('M-15-70L13-69L15-46L-17-47Z',u.skin);
  path(ride?'M-24-12H25L50 37Q8 61-50 47Z':'M-23-14H23L39 36L5 44L-1 35L-7 45L-40 36Z',cloth);
  line(ride?'M-45 42Q9 55 45 35':'M-35 33L-10 40M7 39L34 32',navy,4);
  path('M-27-46Q0-60 27-45L24-5H-25Z',cloth);
  line('M-13-49Q-1-30 22-30V-6',navy,4);
  if(!farm){
   path('M-23-45L-10-53H13L23-46L20-14H-22Z',iron);
   studs(-16,-41,4,3,10);
   if(heavy||n>1){
    mirror(()=>{
     g.scale(.91,heavy?.83:.68);
     path('M3-4L24-8L31 21L5 26Z',iron);
     line('M6 22L27 19',gold,2.5);studs(10,4,2,2)
    });
    path('M-9-17H9L12 9H-12Z',iron);studs(-5,-11,2,2)
   }
   if(heavy){
    path('M-22-8L-9-4L-17 17L-32 11Z',navy);pin(-21,6);
    oval(7,-32,12+n,11+n,gilt);oval(7,-32,8+n,7+n,steel);pin(7,-32,3);
    if(n===3)line('M-13 31L-7 26M12 31L17 26',gold,3)
   }
  }
  path('M-26-15Q1-11 26-16L27-4Q1 3-27-4Z',cloth);
  path('M0-12H12V-3H0Z',gilt);line('M3-8H8',ink,2);
  path('M-23-58L19-58L24-48L6-40L-25-46Z',cloth);
  line('M-20-48L5-43L21-49',navy,2);
  line(ride?'M-28 38L-17 21M7 39L0 18M36 32L25 16':'M-24 30L-15 18M5 34L3 21M26 27L20 17','#69352a42',3);
  if(farm)for(let i=0;i<3;i++)line('M9 '+(-36+i*9)+'h11',ink,2);
  if(ride)local(-36,1,-36,()=>{
   for(let i=0;i<2+n;i++)local(-12+i*6,0,i*4-7,()=>{
    line('M0 0V-45',ink,4);line('M0 0V-45',gold,2);
    path('M0-32L-4-39L-4-51L1-46L4-51V-39Z',pale,ink,1)
   });
   path('M-19-25Q-9-17 12-24L18 21Q-2 35-17 22Z',russet);
   line('M-15-20Q-5-14 10-19M-13 19Q-4 24 14 17',gold,3);
   if(n>1){path('M-12-10H10L11 8L0 15L-12 9Z',red);pin(0,1,4)}
  })
 }
 function shoulder(){
  if(farm){path('M-11 13Q-16-9-2-10Q12-12 12 12Z',cloth);line('M-8 7L8 4','#374351',2);return}
  path('M-11 3L13 2L15 25L-11 26Z',cloth);
  if(n===1&&!heavy){path('M-11 12Q-16-9-2-10Q12-12 12 12Z',cloth);return}
  path('M-16 7H15L13 21L-4 24L-16 19Z',navy);
  if(heavy){
   g.scale(.89+n*.16,.92+n*.09);
   if(n===3)path('M-20 2Q-23 12-26 16L-21 16L-23 21L-14 20L-13 24L-4 20L6 23L16 17L19 9Z','#f5d9a1')
  }
  path('M-19 12Q-19-14 0-13Q13-13 17 9L10 17L-12 18Z',iron);
  line('M-16 11L-10 15L10 14L15 9',gold,3);studs(-10,5,3,1);pin(-4,-4,3);
  if(n===3)path('M-18-1Q-10-20 5-14L12-7L-2-9Z',gilt)
 }
 function bracer(){
  path('M-11-5H10L9 20H-9Z',cloth);
  path('M-10 12H10L12 25Q6 31-8 21Z',navy);
  line('M-9 15H9',farm?'#b5a881':gold,2.5);line('M-8 1L-3 4M8 7L4 9','#6d3c274d',2)
 }
 function leg(far){
  path('M-11-5L10-6L8 21Q19 23 22 30L20 35H-10Z',far?ink:navy);
  line('M-8 32H19','#eccea0',3);line('M-9 5L9 3',farm?'#af8773':gold,3);
  if(heavy&&n>1){path('M-9-5H9L7 18L0 23L-8 17Z',iron);studs(-4,1,2,2)}
  if(ride&&!far){line('M-11-6L-13 31L-8 38H22L24 27L11-3',ink,5);line('M-9 37H22',gold,3)}
 }
 function shield(){
  g.scale(.58+n*.09,.72+n*.105);
  oval(0,0,41,47,russet);oval(0,0,37,43,gilt);oval(0,0,32,38,'#db862d');
  for(let j=0;j<20;j++)local(0,0,18*j,()=>line('M-2-38L2-42',ink,2));
  mirror(()=>{
   path('M1-4Q7-22 27-21L21-12L29-12L16 1L8 2Z',ink);
   path('M6-7Q16-8 22-13Q17 2 6-7Z',lit);oval(14,-7,2,3,ink,null);
   path('M1 6Q16 0 26 5L19 10L26 13L12 16L7 26L3 16Z',pale);
   if(n>1){path('M13 15L20 15L11 31Z',lit);pin(26,23,3)}
   if(n===3){path('M3-23L13-32L7-19L3-16Z',ink);pin(24,-28,3)}
  });
  path('M-8 4Q0 0 8 4L0 12Z',ink);line('M-10 17L0 13L10 17',red,3);
  line('M-7-29H7M-5-23H5M0-28V-14',ink,3)
 }
 function fingers(){
  if(!gripFor(u,id)&&u.weapon!=='bow')return;
  oval(0,0,9,10,u.skin);line('M-5 2L-2 5M0 1L3 5','#a85e46',1.4);
  path('M-7-4Q-10-12-2-10L4-7Q6-3 0-3Z',u.skin,ink,1.2)
 }
 function bow(){
  for(const s of [-1,1]){
   g.save();g.scale(1,s);
   path('M-4 1Q-4-10 5-28Q10-40-10-54L-16-73L-8-69Q-6-57 6-51Q21-38 12-26L4 1Z',russet);
   line('M2-6Q14-34 9-41L-7-56',gold,3);
   line('M-6-54L-13-70',n===3?lit:pale,4);
   if(n>1)line('M2-50L-3-44M12-23L6-26',ink,4);
   g.restore()
  }
 }
 function string(x,y,loose){
  line('M-14-70L'+(loose?'-14 0':x+' '+y)+'L-14 70',ink,1.7);
  if(!loose)local(x,y,Math.atan2(-y-8,-x)/rad,()=>{
   line('M0 0H116',ink,3.5);line('M0 0H116',gold,1.5);
   path('M111-5L128 0L111 5Z',pale);
   path('M0 0L-7-5H12L19 0L12 5H-7Z',pale)
  })
 }
 function weapon(){
  if(u.weapon==='sword'){
   g.scale(1,.82+.09*n);
   path('M-4 23L-5-15H5L4 23Z',russet);pin(0,22,5);
   path('M-5-16Q-7-72-21-106Q0-94 6-16Z',pale);
   path('M-3-19Q-6-71-17-99Q-3-79 1-20Z','#7693a4',null);
   oval(0,-15,14,5,gilt);return true
  }
  if(u.weapon==='spear'){
   g.scale(1,.83+n*.085);path('M-4 66V-132H4V66Z',russet);line('M1 63V-130',gold,2);
   local(0,-125,0,()=>{
    g.scale(.76+n*.1,.78+n*.1);
    path('M-4 2L-9-14L0-51L9-14L4 2Z',pale);
    path('M0-46L7-14L0-2Z','#537084',null);
    for(let i=-3;i<=3;i++)local(i*1.4,1,-i*8+3*wave,()=>{
     path('M-2 0Q-6 11 0 28Q4 16 2 0Z',i%2?scarlet:red,'#75251a',1)
    });
    path('M-7-5H7V4H-7Z',gilt)
   });return true
  }
  if(u.weapon==='hoe'){
   if(id==='carry'){
    path('M-4 6L-43 6L-51-30Q-49-56-23-51Q6-54 1-31Z','#c58f4a');
    line('M-44-33L-7 0M-44 1L-6-33',lit,3);return true
   }
   path('M-4 34V-89H4V34Z',russet);line('M1 32V-85',gold,2);
   local(0,-82,0,()=>{
    g.scale(.8+.09*n,1);
    path(id==='mine'?'M-35 14Q-9-12 33 8L6 2H-6Z':id==='reap'?'M-4-6Q36-21 36 19Q21-1-4 6Z':
      ['build','repair'].includes(id)?'M-17-11H23V10H-17Z':'M-7-6L34-12L40 7L-6 4Z',steel);
    line('M-2-4L14-5',pale,2)
   });return true
  }
  return u.weapon==='none'
 }
 function horse(){
  const hide=u.horseColor,mane='#39252a',run=running(id);
  local(0,-98,0,()=>{
   if(id==='death')g.globalAlpha=Math.max(0,1-f/.72);
   local(-69,-17,run?22+13*wave:wave*6,()=>{
    path('M8 4Q-29-24-39 18Q-48 63-73 68Q-51 74-37 58L-42 70Q-12 62-17 23Q-14 9 5 14Z',mane);
    line('M0 3Q-25-7-30 23T-55 62','#976247',3);line('M-33 5L-18 13',gold,5)
   });
   function foot(x,far,hind){
    const ph=2*Math.PI*f+(hind===far?0:Math.PI)+(hind?.52:0),kick=run?32*Math.sin(ph):hind?far?-13:16:far?21:-32;
    local(x,14,kick,()=>{
     const col=far?'#663930':hide;
     path(hind?'M-19-18Q-18 12-8 41L7 45Q3 23 12 15L18-9Z':'M-13-12Q-16 15-7 42L7 43Q7 17 14-9Z',col);
     local(0,39,run?Math.max(0,Math.cos(ph))*49:hind?-16:13,()=>{
      path('M-7-4Q-3 10-6 35L7 36L6-4Z',col);
      path('M-5 21L6 23L8 36H-7Z',far?'#a89787':'#f1e3c6');
      path('M-6 34L8 33L16 44H-8Z',navy);line('M-4 41H10','#90857a',2)
     })
    })
   }
   foot(-39,true,true);foot(64,true,false);
   path('M-81-1Q-80-46-32-32Q18-20 40-42Q69-80 105-73L116-51Q91-31 88-9Q84 37 28 38Q-13 44-64 26Q-80 20-81-1Z',grad(hide,'#653729',-30,111));
   path('M-72-12Q-68-32-35-28Q-40-15-72-12','#ffe3ac77',null);
   path('M31-39L42-51L38-58L51-57L51-65Q78-84 102-74L101-63Q74-63 50-31Z',mane);
   line('M52-55Q69-73 87-72','#946147',3);
   foot(-57,false,true);foot(37,false,false);
   path('M-59-28L30-31L37 21Q8 44-61 26Z',red);
   line('M-56 21Q-4 36 31 19M-55 16Q-7 30 30 14',gold,3);
   path('M-45-46Q-21-27 23-45L30-27L-48-24Z',russet);
   line('M26-31Q53 4 85-8',ink,10);line('M26-33Q53 2 85-10',gold,4);
   if(n>1)for(let j=0;j<n;j++)local(53+j*13,-9+j%2*3,0,()=>{
    path('M-3 0L-7 21L0 17L7 21L3 0Z',red);pin(0,0,5)
   });
   local(101,-57,(run?6:3)*wave,()=>{
    path('M-21 13L-15-12L-19-35L-5-22L9-33L11-17Q23-10 43 27Q46 43 29 43Q17 41 4 23Z',hide);
    path('M-12-18L8-22L17-12L8-15L6-8Z',mane);
    path('M4-13L15-8L30 26L24 28L14 8Z',pale,null);
    path('M17 26L37 19Q53 39 34 45L26 44Z','#da9970');
    oval(36,32,3,2,ink);oval(8,2,5,6,ink);oval(10,0,2,2,pale,null);
    line('M-14-13L15 28L37 19M15 29Q-35 57-94 15',ink,5);
    line('M-14-13L15 28L37 19',gold,2.5);pin(15,28,4);
    if(n===3){path('M-13-16L11-21L23-9L2-6Z',red);pin(8,-13,5)}
   })
  })
 }
 return {head,robe,bracer,shoulder,leg,backKit,shield,fingers,weapon,horse,bow,bowScale:.78+.043*n,string}
}
})();
