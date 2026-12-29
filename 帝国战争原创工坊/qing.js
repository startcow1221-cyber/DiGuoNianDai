// 康乾 · 八旗、火器营与索伦骑射。
(()=>{
const roles={worker:'关外庄户',scout:'巡边哨骑',infantry:'旗营刀牌兵',swordsman:'腰刀手',
 pike:'长枪兵',ge:'长柄刀兵',guard:'披甲斧兵',cavalry:'轻装刀骑',lancer:'披甲枪骑',rider:'八旗弓骑',
 archer:'步射手',medic:'随营医士',drummer:'营鼓手',bayala:'巴牙喇',niaoqiang:'鸟枪手',suolun:'索伦骑射'};
for(const role of ['bayala','niaoqiang','suolun'])types[role]=roles[role];
formations.bayala=[roles.bayala,'spear','挺枪',{press:['披甲进击',1.2,false]}];
formations.niaoqiang=[roles.niaoqiang,'matchlock','发铳',{volley:['照准齐放',1.5,false],reload:['装填',1.35,false]}];
formations.suolun=[roles.suolun,'bow','远射',{gallopShot:['驰马远射',1.1,true]}];
const mounted=['scout','cavalry','lancer','rider','suolun'],poles=['spear','lance','halberd','ge'];
function helmFor({role,tier}){
 if(role==='worker')return ['cap','felt','winter'][tier-1];
 if(role==='medic')return ['felt','winter','warm'][tier-1];
 if(tier===3)return 'canopy';
 if(role==='suolun')return tier===1?'fur':'hunt';
 if(tier===2||['bayala','lancer','guard'].includes(role))return 'suika';
 return ['archer','pike','niaoqiang','scout'].includes(role)?'summer':'warm'
}
const loadPhase=(id,f)=>id==='reload'?Math.sin(Math.PI*f):0;
function gripFor(u,id,f){
 if(poles.includes(u.weapon))return [u.weapon==='ge'?34:u.weapon==='halberd'?39:43,0];
 if(u.weapon==='matchlock')return [34+16*loadPhase(id,f),0];
 if(u.weapon==='hoe')return [id==='carry'?37:id==='reap'?22:32,0]
}
registerNation('QING',{name:'清军',roles,defaultRole:'infantry',helm:'canopy',helmFor,coat:'ding',
 helms:{cap:'瓜皮帽',felt:'卷檐毡帽',winter:'护耳皮帽',warm:'红缨暖帽',summer:'缨顶凉帽',fur:'皮帽',hunt:'护耳猎帽',suika:'缨枪铁盔',canopy:'高枪披缨盔'},
 coats:{shirt:'箭袖袍',ding:'布面甲'},weapons:{sword:'腰刀',knife:'短刀',spear:'长枪',lance:'骑枪',halberd:'长斧',ge:'长柄刀',
  bow:'角弓',matchlock:'火绳鸟枪',herb:'药束',mallet:'鼓槌',hoe:'铁锄',none:'空手'},
 twoHanded:[...poles,'hoe','matchlock'],catalogX:u=>u.horse?53:poles.includes(u.weapon)||u.weapon==='matchlock'?44:61,
 catalogScale:u=>u.horse?.35:poles.includes(u.weapon)||u.weapon==='matchlock'?.4:.46,scale:u=>u.horse?.84:.92,
 previewOffset:(u,id)=>id==='death'?[0,-48]:[0,0],art,pose,gripFor});
for(const [role,title] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==='worker',plain=farm||role==='medic'||role==='suolun'||role==='scout'||role==='drummer';
 roster.push({id:'QING_'+role+'_L'+tier,name:'清 · '+title+' L'+tier,side:'QING',role,tier,horse:mounted.includes(role),
  weapon:role==='cavalry'?'sword':formations[role][1],helm:helmFor({role,tier}),coat:plain?'shirt':'ding',shield:role==='infantry'?'round':'none',
  beard:false,cape:false,cloth:farm?'#8d9ca1':role==='medic'?'#eee1c5':'#ffc42e',armor:farm?'#655755':'#254567',skin:farm?'#e9a26a':'#ffc48c',
  horseColor:(role==='suolun'?['#927159','#ad9578','#e7dac7']:['#be7945','#864333','#d6af85'])[tier-1],bones:{},frames:{}})
}
function pose(p,u,id,f){
 const s=Math.sin(2*Math.PI*f),pulse=Math.exp(-(((f-.53)/.16)**2)),atk=id==='attack'?pulse:0;
 if(!u.horse&&!running(id)){
  p.root[1]+=5;p.leg[2]=23;p.knee[2]=-14;p.far[2]=-31;p.shin[2]=34
 }
 if(u.horse){
  p.root[0]-=10;p.leg[2]=-35;p.knee[2]=60;p.far[2]=9;p.shin[2]=18
 }
 if(u.weapon==='sword'||u.weapon==='knife'){
  const guard=id==='guard'?1:id==='bash'?pulse:0;
  if(u.shield!=='none'){
   p.arm[2]=38-91*atk+3*s;p.elbow[2]=-48-9*atk;p.gear[2]=-1+116*atk+2*s;
   p.back[2]=-50-41*guard;p.wrist[2]=-16-13*guard;p.head[2]-=5
  }else{
   const cut=['stab','dash'].includes(id)?pulse:atk;
   p.arm[2]=-9-54*cut;p.elbow[2]=-57+24*cut;p.gear[2]=(u.role==='scout'?63:u.horse?49:53)+s*3+(u.horse?39:61)*cut;
   if(u.horse){p.chest[2]+=9;p.head[2]-=6;p.arm[2]-=9}
   if(id==='look'){p.back[2]=-148;p.wrist[2]=-50;p.chest[2]=-6}
  }
 }
 if(poles.includes(u.weapon)){
  const push=id==='press'?Math.sin(Math.PI*f)**2:['charge','hook','breach'].includes(id)?pulse:atk;
  const sweep=u.weapon==='ge'||u.weapon==='halberd';
  p.arm[2]=-5-29*push;p.elbow[2]=-71+12*push;
  p.gear[2]=(u.horse?62:id==='brace'?82:sweep?47:u.role==='pike'?36:54)+3*s;
  p.gear[2]+=((sweep?116:94)-p.gear[2])*push;
  if(id==='press'){p.root[0]+=24*push;p.chest[2]+=16*push;p.leg[2]+=24*push;p.far[2]-=19*push}
  if(u.horse){p.chest[2]=11+6*push;p.head[2]=-9}
 }
 if(u.weapon==='bow'){
  const draw=id==='aim'?f:id==='nock'?-.5*Math.sin(Math.PI*f):firing(id)&&f<.53?Math.sin(Math.PI*f):0;
  p.chest[2]=(u.role==='suolun'?-10:-3)+3*s;p.head[2]=7-2*s;
  p.arm[2]=-22+20*draw;p.elbow[2]=-82-52*draw;p.back[2]=-65-18*draw;p.wrist[2]=-41+27*draw
 }
 if(u.weapon==='matchlock'){
  const fire=id==='volley'||id==='attack',aim=fire?Math.min(1,f*3,(1-f)*3):0;
  const recoil=fire?Math.exp(-(((f-.53)/.065)**2)):0,load=loadPhase(id,f);
  p.gear[2]=68+21*aim-8*recoil-39*load+2*s;
  p.chest[2]=5+5*aim-9*recoil-4*load;p.head[2]=-5+7*aim;
  p.arm[2]=-19-24*aim+6*recoil-10*load;p.elbow[2]=-69-21*aim+17*load;
  if(fire)p.root[0]=5*aim-14*recoil
 }
 if(u.weapon==='hoe'){
  const work=['mine','build','repair','attack','reap'].includes(id),swing=id==='repair'?Math.sin(4*Math.PI*f):s;
  p.arm[2]=work?-24-8*swing:-11;p.elbow[2]=work?-56+23*swing:-76;
  p.gear[2]=id==='carry'?90:work?(id==='reap'?106:79)+35*swing:60+4*s;
  if(work){p.chest[2]=16+14*swing;p.head[2]=-5+4*s}
 }
}
function art(g,u,id,f,{path,line,oval,local,grad,pose}){
 const n=u.tier,cloth=u.uniform||u.cloth,iron=u.armor,farm=u.role==='worker',plain=u.coat==='shirt',ride=u.horse;
 const heavy=['bayala','guard','lancer'].includes(u.role),hunter=u.role==='suolun',scout=u.role==='scout',cav=u.role==='cavalry',lance=u.role==='lancer';
 const fur='#e0c297',leather='#79432a';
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
  const h=u.helm,simple=h==='suika';
  if(h==='summer'){
   path('M-49-11Q-32-26-11-44L6-45L48-14Q15-19-49-6Z','#eac67d');
   for(let j=-3;j<=3;j++)line('M-2-43L'+(13*j)+'-14','#a97241',1.5);
   path('M-3-49Q-22-35-40-22L-23-26L-26-21L-5-28L19-22L16-27L35-22Q5-48-3-49Z',red);
   line('M-5-42L-13-29M1-42L13-30',scarlet,3);pin(-3,-49,5);return
  }
  if(h==='fur'||h==='hunt'){
   path('M-42-7L-41-29Q-28-53 3-48Q26-48 38-24L38-12Z',leather);
   if(h==='hunt')path('M-42-20L-24-14L-15 22L-26 19L-30 26L-44 20L-49 23Z',fur);
   path('M-48-8L-45-26L-36-23L-34-31L-19-27L-10-34L5-29L14-32L19-28L28-30L31-26L42-27L43-10Q8-17-25-6L-44 1Z',fur);
   for(let i=-3;i<=3;i++)line('M'+(11*i)+' -20l-4 6','#ad8057',2);
   if(h==='hunt'){pin(9,-21,5);line('M-3-47L-18-32',gold,3)}return
  }
  if(['cap','felt','winter','warm'].includes(h)){
   path('M-39-8Q-43-44-7-46Q28-49 39-14Z',h==='warm'?red:'#655755');
   for(let i=-2;i<=2;i++)line('M-4-44Q'+(i*13)+'-37 '+(i*17)+'-15',h==='warm'?scarlet:'#9f8071',3);
   if(h==='winter')path('M-40-14L-23-11Q-13 2-23 23L-39 24Q-48 12-40-14Z','#6c4132');
   if(h!=='cap'){
    path('M-44-26Q-21-33 1-26Q33-31 42-25L40-11Q3-17-40 0Z',h==='winter'?'#805239':grad(ink,'#473640'));
    line('M-40-23Q-27-28-5-23M9-23Q23-27 37-23','#a07b5f',3)
   }else path('M-39-17Q2-27 39-18V-10Q-2-16-39-3Z',navy);
   if(h==='warm'){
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
  path('M-39-14L-17-13Q-21 8-10 24L-25 35L-41 23Z',iron);
  line('M-36-11L-37 21L-25 31L-14 23L-20 6',gold,2.5);
  studs(-31,-4,2,3);pin(-26,21,3);
  path('M-41-9Q-36-38-5-54Q27-43 40-15Z',steel);
  line('M-5-53Q-26-32-23-17M-3-51Q14-34 17-19',gold,3);
  path('M-43-15Q-4-27 39-21L42-11Q-3-15-42-4Z',navy);
  line('M-42-6Q-3-17 40-12',gold,3);studs(-35,-12,3,1);
  path('M0-18Q25-21 44-16L45-12L2-12Z',gilt);
  path('M7-18L3-28L12-25L17-36L23-26L31-30L27-18L17-13Z',gilt);
  oval(17,-23,4,5,red);
  local(-4,-51,0,()=>{
   if(simple)g.scale(heavy&&n===1?.51:.72,heavy&&n===1?.52:.72);
   path('M-16 3L-10-4H-6L-9-12H9L6-4H10L16 3Z',gilt);
   line('M0-8V-45',ink,6);line('M0-8V-45',lit,3);
   // 伞缨向盔碗披散。
   local(0,-39,2*wave,()=>{
    g.scale(1.08,.92);
    path('M0 0C-14 4-11 21-33 39L-21 35L-24 41L-10 35L-13 40L0 35L10 40L9 34L24 40L21 34L32 38C12 18 14 3 0 0Z',red);
    for(let i=-2;i<=2;i++)line('M0 4Q'+(i*4)+' 21 '+(i*10)+' 33',scarlet,3)
   });
   pin(0,-40,4);path('M-3-44L0-54L3-44Z',gilt)
  })
 }
 function robe(){
  path('M-15-70L13-69L15-46L-17-47Z',u.skin);
  if(heavy){
   path(ride?'M-37 6L38 4L60 44L32 56L-2 60L-61 55Z':'M-25 2H25L48 40L10 51L0 42L-9 51L-49 41Z',cloth)
  }
  path(ride?'M-28-13H26L56 41Q13 67-56 51Z':'M-24-14H24L43 39L5 47L-1 38L-7 48L-44 39Z',cloth);
  line(ride?'M-51 47Q9 61 51 39':'M-39 36L-10 43M7 42L38 35',navy,4);
  path('M-27-46Q0-60 27-45L24-5H-25Z',cloth);
  line('M-13-49Q-1-30 22-30V-6',navy,4);
  if(!plain){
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
  if(plain)for(let i=0;i<3;i++)line('M9 '+(-36+i*9)+'h11',ink,2);
  if(hunter){
   path('M-33 2L-21 4L-12 5L24 2L28-3L59 36L61 51L34 56L23 62L14 58L-2 65L-19 59L-29 65L-57 55Z',cloth);
   line('M-50 49L-29 55L-21 51L-7 57L1 52L12 53L20 48L30 50L53 44',leather,10);
   line('M-50 49L-29 55L-21 51L-7 57L1 52L12 53L20 48L30 50L53 44',fur,6);
   path('M-25-47L-39-25L-28-22L-34-13L-13-26L3-18L30-33L24-48L5-39Z',leather);
   line('M-28-31L-17-39L4-32L25-42',fur,7);
   for(let i=0;i<3;i++)line('M'+(21+i*8)+' 41l2 9',leather,3)
  }
  if(u.weapon==='bow')local(ride?-36:-26,ride?1:3,hunter?-57:ride?-36:-26,()=>{
   if(!ride)g.scale(.84,.84);
   if(hunter)g.scale(1.06,1.24);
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
  if(hunter){
   path('M-18 13Q-22-13-4-16Q15-18 20 9L15 17L9 13L1 19L-5 15L-13 20Z',cloth);
   line('M-16 13L-12 16L-4 11L2 15L9 10L14 13L18 9',fur,6);
   line('M-12 4L-7 11M-3 1L1 9M8 0L12 6','#ac7943',2);return
  }
  if(plain){path('M-11 13Q-16-9-2-10Q12-12 12 12Z',cloth);line('M-8 7L8 4','#374351',2);return}
  path('M-11 3L13 2L15 25L-11 26Z',cloth);
  if(n===1&&!heavy){path('M-11 12Q-16-9-2-10Q12-12 12 12Z',cloth);return}
  path('M-16 7H15L13 24L-4 27L-16 22Z',cloth);
  if(heavy){
   g.scale(.89+n*.16,.92+n*.09);
   if(n===3)path('M-20 2Q-23 12-26 16L-21 16L-23 21L-14 20L-13 24L-4 20L6 23L16 17L19 9Z','#f5d9a1')
  }
  path('M-19 12Q-19-14 0-13Q13-13 17 9L10 17L-12 18Z',iron);
  line('M-16 11L-10 15L10 14L15 9',gold,3);studs(-10,5,3,1);pin(-4,-4,3);
  if(n===3)path('M-18-1Q-10-20 5-14L12-7L-2-9Z',gilt)
 }
 function bracer(){
  path('M-13-6H13L10 22H-11Z',cloth);
  path('M-12 12H12L14 25Q6 32-11 23Z',cloth);
  if(hunter)line('M-11 8H11',fur,4);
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
  if(!gripFor(u,id,f)&&u.weapon!=='bow')return;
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
 function kit(){
  if(u.role==='medic')local(-31,-16,-9,()=>{
   const h=8+n*6;g.scale(.8+n*.13,1);
   path('M-18-18Q-14-28 6-21L9-12H-18Z',russet);
   for(let j=0;j<n;j++)local(-15+j*8,-18,-7+j*12,()=>{
    path('M-3 0V-13H4V0Z',pale);oval(0,-13,4,2,red)
   });
   path('M-23-16H9V'+h+'H-23Z',leather);
   line('M-23-11H8M-19-14V'+h+'M4-14V'+h,gold,3);
   if(n>1)line('M-21 5H6',gold,2);
   path('M-8 2Q-16-1-15-7Q-8-6-8 2Q-7-7 0-6Q-1 0-8 2Z','#a2c96b')
  });
  if(u.role==='drummer')local(38,-11,-7,()=>{
   g.scale(.81+n*.11,.81+n*.11);
   path('M-27-19Q-34-1-26 19Q0 34 26 19Q32-1 27-19Z',red);
   line('M-25 15Q0 30 25 15M-28-12Q0 3 28-12',gold,3);
   for(let i=-2;i<=2;i++)pin(i*11,8-i*i,2.4);
   oval(0,-19,27,11,'#ffe5ae');oval(0,-19,11,5,'#cb5b32',null);
   if(n>1)for(const s of [-1,1])local(s*21,18,wave*5,()=>{
    path('M-2 0L-5 17L0 14L6 17L2 0Z',n===3?scarlet:gold)
   })
  });
  if(scout||u.role==='swordsman'||cav)local(-22,-3,scout?-17:-48,()=>{
   const len=scout?31:54;
   path('M-7-5H7V'+len+'H-7Z',leather);
   line('M-7 2H7M-7 '+(len-5)+'h14',gold,4);
   if(scout){path('M-10-6H10V2H-10Z',navy);pin(0,11,4)}
  });
  if(scout&&n>=2)local(-44,21,-19,()=>{
   path('M-11-13H10L11 10L1 19L-10 11Z',leather);
   line('M-9-8H9',gold,3);pin(0,4,4)
  });
  if(u.weapon==='matchlock')local(-26,0,13,()=>{
   line('M0 4L-1-13L21-42',russet,5);
   path('M-12-7H12V17L5 24H-8L-13 16Z',leather);
   for(let i=0;i<n;i++)local(i*7-8,-4,0,()=>{line('M0 0V17',ink,6);line('M0 0V13',gold,3)})
  })
 }
 function matchlock(){
  const shot=id==='attack'||id==='volley',load=loadPhase(id,f),len=108+n*8;
  // 以扳机手为原点，枪床向前延伸至托枪手和双叉。
  path('M-6-79H5L9 4Q7 22 19 43L6 49Q-6 21-6 8Z',leather);
  line('M5 4Q3 22 14 40',gold,2);
  path('M-12 0V-'+len+'H-3V0Z',steel);line('M-10-9V-'+len,pale,1.8);
  for(const y of [-14,-53,-78,-len+4])local(-7,y,0,()=>{line('M-6 0H6',ink,6);line('M-5 0H5',gold,3)});
  path('M-11-17H-18L-14-25H-11Z',navy);
  local(-7,-len,0,()=>{
   path('M-5 4L-10 9H-5Z',gold);oval(0,0,6,2,ink);
   if(load>.18){
    const ext=6+35*load*(.55+.45*Math.cos(f*Math.PI*6));
    line('M0 1V-'+ext,ink,5);line('M0 1V-'+ext,gold,2.5);
    oval(0,-ext,4,3,leather)
   }
   if(!shot||f<.46||f>.95)return;
   const t=(f-.46)/.49;
   for(let i=0;i<7;i++){
    const k=(t+i*.057);
    oval(-k*k*34+Math.sin(i*4)*12,-9-42*k+12*Math.cos(i),8+13*t,8+10*t,'rgba(108,100,91,'+(.63*(1-t))+')',null)
   }
   if(t<.36){
    path('M-5 0L-19-26L-6-19L-9-48L2-28L14-38L9-16L19-20L4 0Z',scarlet,'#9b371d');
    path('M-3 0L-8-21L-1-12L1-30L6-11L4 0Z',lit,null)
   }
  });
  local(-10,-10,shot&&f>.46?30:8,()=>{
   g.scale(.71,.83);
   line('M0 0Q-19-7-11-18',ink,5);line('M0 0Q-19-7-11-18',gold,2.5);
   line('M-8-21Q-26-22-19-7T-14 14','#b48655',3);oval(-9,-21,2,3,scarlet,null)
  });
  local(3,-64,load*67,()=>{
   for(const s of [-1,1])local(0,0,s*(n===1?7:14),()=>{
    line('M0 0Q18-3 44 1',ink,7);line('M0 0Q18-3 44 1','#bc773e',4);
    if(n>1)line('M37-2V4',gold,3)
   });
   pin(0,0,4)
  });
  if(n===3){path('M5 38L17 33L22 44L6 51Z',gilt);pin(10,39,2)}
 }
 function weapon(){
  if(u.weapon==='matchlock'){matchlock();return true}
  if(u.weapon==='herb'){
   for(let j=-n;j<=n;j++)local(0,0,j*13,()=>{
    line('M0 9V-26','#5e7738',3);
    path('M0-18Q-12-29-2-42Q8-36 0-18Z',j%2?'#acc959':'#599447');
    line('M0-19L-2-36','#e8d882',1.3)
   });
   if(n===3)for(let j=-1;j<=1;j++)oval(j*6,-27-j*j*5,4,5,red);
   return true
  }
  if(u.weapon==='mallet'){line('M0 9V-34',ink,6);line('M0 9V-34',gold,3);oval(0,-35,7,8,russet);return true}
  if(u.weapon==='ge'||u.weapon==='halberd'){
   path('M-4 65V-114H4V65Z',leather);line('M1 62V-110',gold,2);
   local(0,-106,0,()=>{
    g.scale(.76+n*.11,.78+n*.095);
    if(u.weapon==='ge'){
     path('M-6 0L-7-30L-15-42L-9-41L-19-72Q23-56 18-17L7 1Z',pale);
     path('M-3-4L-3-36L-12-63Q13-46 11-22L5-4Z',steel);
     if(n>1)path('M-6-20Q-23-15-24-32L-14-27L-5-30Z',gilt)
    }else{
     path('M-6 0V-45L0-59L7-45V0Z',steel);
     path('M4-39Q22-26 32-47Q51-18 29-1Q22-16 4-14Z',pale);
     path('M6-33Q21-24 31-37Q37-23 29-11Q23-19 6-18Z',steel);
     if(n>1)path('M-4-32L-25-25L-4-20Z',pale)
    }
    path('M-8-9H8V4H-8Z',gilt);pin(0,-12,4);
    if(n===3)line('M-6 10H6M-6 16H6',gold,3)
   });return true
  }

  if(u.weapon==='sword'||u.weapon==='knife'){
   g.scale(scout?.86:1,(scout?.46:cav?.96:.82)+.09*n);
   path('M-4 23L-5-15H5L4 23Z',russet);pin(0,22,5);
   path('M-5-16Q-7-72-21-106Q0-94 6-16Z',pale);
   path('M-3-19Q-6-71-17-99Q-3-79 1-20Z','#7693a4',null);
   oval(0,-15,14,5,gilt);return true
  }
  if(u.weapon==='spear'||u.weapon==='lance'){
   g.scale(1,(u.role==='pike'?.96:lance?.91:.83)+n*.074);path('M-4 66V-132H4V66Z',russet);line('M1 63V-130',gold,2);
   local(0,-125,0,()=>{
    g.scale(.76+n*.1,.78+n*.1);
    if(lance)mirror(()=>path('M3-7L21-18L14-3L4 0Z',gilt));
    if(u.role==='pike')g.scale(.74,1.1);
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
   if(n>1&&!hunter&&!lance)for(let j=0;j<n;j++)local(53+j*13,-9+j%2*3,0,()=>{
    path('M-3 0L-7 21L0 17L7 21L3 0Z',red);pin(0,0,5)
   });
   if(lance){
    path('M-71-17Q-49-30-33-25L-38 28L-64 24Z',iron);
    line('M-66-13L-61 20L-42 24',gold,3);studs(-59,-7,2,3);
    path('M33-29L59-47L84-21L90 11L71 26L37 19Z',iron);
    studs(44,-18,4,4,10);line('M40 13L70 20L84 9',gold,4);
    if(n>1){path('M47-37L66-65L94-68L87-27L77-16Z',iron);studs(65,-42,3,2);line('M52-39L77-22',gold,3)}
   }
   if(hunter){
    path('M-74-20L-32-23L-38 32L-51 26L-59 32L-68 24L-78 27Z',fur);
    line('M-65-16L-61 17L-44 21',leather,4);
    path('M31-24Q55-3 85-19L81 3L71 0L66 9L58 4L50 10L33-3Z',fur);
    line('M34-18L54-7L80-10',russet,4)
   }
   if(scout){
    local(-58,2,-10,()=>{oval(0,0,16,20,leather);line('M-9-15Q0-30 9-15M-13 7H13',gold,3);pin(0,0,4)});
    if(n>1){line('M-68-19L-29-20',ink,16);line('M-68-19L-29-20','#c8a15f',12);line('M-58-25V-13',red,4)}
   }
   if(cav){
    line('M-74 1Q-48 17-34 12',ink,9);line('M-74 1Q-48 17-34 12',gold,4);
    for(let i=0;i<n;i++)local(-68+i*10,6+i*2,0,()=>{path('M0 0L-8 21H4Z',red);pin(0,1,3)})
   }
   local(101,-57,(run?6:3)*wave,()=>{
    path('M-21 13L-15-12L-19-35L-5-22L9-33L11-17Q23-10 43 27Q46 43 29 43Q17 41 4 23Z',hide);
    path('M-12-18L8-22L17-12L8-15L6-8Z',mane);
    path('M4-13L15-8L30 26L24 28L14 8Z',pale,null);
    path('M17 26L37 19Q53 39 34 45L26 44Z','#da9970');
    oval(36,32,3,2,ink);oval(8,2,5,6,ink);oval(10,0,2,2,pale,null);
    line('M-14-13L15 28L37 19M15 29Q-35 57-94 15',ink,5);
    line('M-14-13L15 28L37 19',gold,2.5);pin(15,28,4);
    if(lance&&n===3){
     path('M-15-15L11-19L24-9L33 15L22 20L13 5L10-6L-10-2Z',iron);pin(10,-12,5);pin(23,5,3)
    }else if(n===3){path('M-13-16L11-21L23-9L2-6Z',red);pin(8,-13,5)}
   })
  })
 }
 return {head,robe,kit,bracer,shoulder,leg,backKit,shield,fingers,weapon,horse,bow,bowScale:(hunter?1.13:ride?.78:.92)+.043*n,string}
}
})();
