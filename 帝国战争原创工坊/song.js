// 两宋 · 毡笠、编札顿项与军器。
(()=>{
const roles={infantry:'禁军刀牌手',cavalry:'钩枪轻骑',tuhuo:'突火枪手',worker:'汴郊田夫',
 shenbi:'神臂弩手',crossbow:'黄桦弩手',zhentian:'震天雷手',guard:'步人甲士',
 pike:'素木枪手',ge:'棹刀手',swordsman:'手刀兵',archer:'步弓手',
 scout:'探马',rider:'弓骑',medic:'随军医者',drummer:'军鼓手'};
types.shenbi=roles.shenbi;
types.zhentian=roles.zhentian;
formations.shenbi=[roles.shenbi,'siegeBow','重弩发矢',{span:['踏蹬上弦',1.8,false],sight:['望准',1.2,true]}];
formations.zhentian=[roles.zhentian,'bomb','掷雷',{lob:['点引投雷',1.5,false]}];
types.tuhuo=roles.tuhuo;
formations.tuhuo=[roles.tuhuo,'tube','喷火',{blaze:['挺枪喷火',1.25,false]}];
const helmFor=u=>u.role==='worker'?'reed':u.role==='guard'?'dou':['shade','rim','li'][u.tier-1];
const cross=w=>w==='siegeBow'||w==='cross';
const poles=['shaft','ge','halberd'];
const clamp=x=>Math.max(0,Math.min(x,1));
function stringAt(id,f){
 if(id==='span')return 38-19*clamp((f-.25)/.49);
 if(id==='load')return 36-17*clamp((f-.18)/.58);
 return id==='attack'&&f>.49?36:19
}
const throwing=id=>id==='lob'||id==='attack';
function gripFor(u,id,f){
 if(cross(u.weapon))return [id==='span'||id==='load'?stringAt(id,f):36,0];
 if(poles.includes(u.weapon))return [36,0];
 if(u.weapon==='bomb'&&(!throwing(id)||f<.29))return [8,27];
 if(u.weapon==='tube')return [35,0];
 if(u.weapon==='spear')return [id==='attack'?40-12*Math.sin(Math.PI*f):39,0];
 if(u.weapon==='hoe')return [id==='carry'?36:id==='reap'?21:30,0]
}
registerNation('SONG',{name:'宋军',roles,defaultRole:'infantry',helm:'li',helmFor,coat:'jia',
 helms:{reed:'箬笠',shade:'行笠',rim:'缘铁笠',li:'毡笠盔',dou:'长顿项盔'},
 coats:{shirt:'短褐',jia:'札甲'},weapons:{sword:'手刀',spear:'钩枪',tube:'突火枪',hoe:'铁锄',shaft:'素木枪',halberd:'长斧',ge:'棹刀',knife:'短刀',
  bow:'角弓',cross:'黄桦弩',siegeBow:'神臂弩',bomb:'震天雷',herb:'药草',mallet:'鼓槌',none:'空手'},
 twoHanded:['spear','tube','hoe','bomb',...poles],catalogX:u=>u.horse?55:cross(u.weapon)||poles.includes(u.weapon)||u.weapon==='tube'?48:63,
 catalogScale:u=>u.horse?.36:poles.includes(u.weapon)?.4:cross(u.weapon)||u.weapon==='tube'?.44:.49,scale:u=>u.horse?.86:.93,
 previewOffset:(u,id)=>id==='death'?[0,-48]:[0,0],art,pose,gripFor});
for(const [role,title] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==='worker',horse=['cavalry','rider','scout'].includes(role);
 roster.push({id:'SONG_'+role+'_L'+tier,name:'宋 · '+title+' L'+tier,side:'SONG',role,tier,horse,
  weapon:role==='pike'?'shaft':formations[role][1],helm:helmFor({role,tier}),coat:farm||role==='medic'?'shirt':'jia',
  shield:role==='infantry'?'tower':'none',beard:false,cape:false,cloth:farm?'#6a8687':'#334254',
  armor:farm?'#786350':['#616773','#435463','#324251'][tier-1],skin:farm?'#e9a66e':'#ffc28a',
  horseColor:['#b36540','#804336','#a4502f'][tier-1],bones:{},frames:{}})
}
function pose(p,u,id,f){
 const s=Math.sin(2*Math.PI*f),pulse=Math.exp(-(((f-.52)/.18)**2)),atk=id==='attack'?pulse:0;
 if(!u.horse&&!running(id)){
  p.root[1]+=6;p.leg[2]=26;p.knee[2]=-17;p.far[2]=-34;p.shin[2]=40
 }
 if(u.horse){
  p.root[0]-=12;p.root[1]+=1;p.chest[2]+=9+2*s;p.head[2]-=9;
  p.leg[2]=-31;p.knee[2]=60;p.far[2]=7;p.shin[2]=20
 }
 if(u.weapon==='sword'&&u.shield!=='none'){
  const push=id==='guard'?1:id==='bash'?pulse:0;
  p.arm[2]=36-87*atk+3*s;p.elbow[2]=-36-5*atk;p.gear[2]=-28+132*atk+4*s;
  p.back[2]=-54-37*push;p.wrist[2]=-19-10*push;p.head[2]-=4;
  if(id==='bash')p.root[0]+=12*push
 }
 if((u.weapon==='sword'&&u.shield==='none')||u.weapon==='knife'){
  const stab=id==='stab'?pulse:atk;
  p.arm[2]=-8-54*stab;p.elbow[2]=-69+31*stab;p.gear[2]=57+s*5+44*stab;
  if(u.horse){p.chest[2]+=8;p.gear[2]=26+75*stab;p.arm[2]+=16}
 }
 if(poles.includes(u.weapon)){
  const swing=id==='hook'||id==='breach'?pulse:atk;
  p.chest[2]=6+6*swing;p.head[2]-=5;
  p.gear[2]=(id==='brace'?84:u.weapon==='shaft'?60:55)+s*3+swing*(u.weapon==='shaft'?30:57);
  p.arm[2]=-6-28*swing;p.elbow[2]=-72+9*swing
 }
 if(u.weapon==='bow'){
  const draw=id==='aim'?f:id==='nock'?-.5*Math.sin(Math.PI*f):firing(id)&&f<.55?Math.sin(Math.PI*f):0;
  p.chest[2]=(u.horse?-4:1)+3*s;p.head[2]=u.horse?12:-2;
  p.arm[2]=-29+39*draw;p.elbow[2]=-76-66*draw;p.back[2]=-62-18*draw;p.wrist[2]=-35+24*draw
 }
 if(cross(u.weapon)){
  const aim=id==='sight'?1:atk;
  p.arm[2]=-38-12*aim;p.elbow[2]=-62-8*aim;p.gear[2]=96-6*aim+2*s;
  p.chest[2]=1+3*s;p.head[2]=-4+6*aim;
  if(id==='span'){
   // 蹬环垂到地面，抬脚越过下沿，手随弦回到机牙。
   const step=clamp(Math.min(f/.23,(1-f)/.16)),lift=Math.sin(Math.PI*clamp(f/.23));
   p.root[1]=-70;p.chest=[0,0,0];p.head=[-9,-89,9+4*s];
   p.arm[2]=-53;p.elbow[2]=-52;p.gear[2]=180;
   p.far[2]=-9-5*step-40*lift;p.shin[2]=14+16*step+67*lift
  }
  if(id==='load'){p.arm[2]=-38;p.elbow[2]=-65;p.gear[2]=98+4*s}
 }
 if(u.weapon==='bomb'){
  const act=throwing(id),wind=act?clamp((f-.29)/.2):0,release=act?clamp((f-.47)/.19):0;
  p.arm[2]=-42+138*wind-197*release;p.elbow[2]=-37+46*wind-5*release;
  if(act&&f>.74){p.arm[2]+=80*(f-.74)/.26;p.elbow[2]-=56*(f-.74)/.26}
  p.chest[2]=4-21*wind+37*release;p.head[2]=-2+10*wind-18*release;
  p.arm[0]+=12*release;p.gear[2]=72*release;
  if(wind){p.back[2]=-50+65*wind+13*s;p.wrist[2]=-32}
 }
 if(u.weapon==='spear'){
  const rush=id==='dash'?.77:atk;
  p.arm[2]=-5-35*rush;p.elbow[2]=-68+8*rush;p.gear[2]=84+10*rush+3*s
 }
 if(u.weapon==='tube'){
  const fire=id==='attack'||id==='blaze',lift=fire?Math.min(1,f*3,(1-f)*4):0;
  const kick=fire?Math.exp(-(((f-.49)/.065)**2)):0;
  if(fire)p.root[0]=5*lift-13*kick;
  p.chest[2]=5+6*lift-11*kick-(id==='hit'?13*Math.sin(f*Math.PI):0);
  p.head[2]-=5;p.arm[2]=-8-26*lift+9*kick;p.elbow[2]=-73-7*lift;
  p.gear[2]=67+21*lift+2*s-6*kick
 }
 if(u.weapon==='mallet'){
  const beat=id==='roll'?Math.sin(4*f*Math.PI):atk?s:0;
  p.arm[2]=-10;p.elbow[2]=-65-12*beat;p.gear[2]=56+16*beat;
  p.back[2]=-67;p.wrist[2]=-39+25*beat
 }
 if(u.weapon==='hoe'){
  const work=['mine','build','repair','attack','reap'].includes(id),carry=id==='carry';
  const swing=id==='repair'?Math.sin(4*Math.PI*f):s;
  p.arm[2]=work?-24-8*swing:-11;p.elbow[2]=work?-56+23*swing:-76;
  p.gear[2]=carry?90:work?(id==='reap'?112:79)+35*swing:60+4*s;
  if(work){p.chest[2]=16+14*swing;p.head[2]=-5+4*s}
 }
}
function art(g,u,id,f,{path,line,oval,local,grad}){
 const n=u.tier,cloth=u.uniform||u.cloth,iron=u.armor,skin=u.skin,farm=u.coat==='shirt';
 const dark='#192635',ink='#302126',pale='#cce4e8',white='#fff4d2',brass='#d7a058',glint='#ffe6a0',brown='#894928';
 const metal=grad(dark,iron),rim=grad('#a96a3a',glint),wave=Math.sin(2*Math.PI*f);
 function stud(x,y,r=3){oval(x,y,r,r,brass,ink,1.2);oval(x-.5,y-.8,r*.55,r*.45,glint,null)}
 function lames(x,y,count,rows){
  local(x,y,0,()=>{for(let j=0;j<rows;j++)for(let i=0;i<count;i++)local(i*8,j*8,0,()=>{
   path('M0 0H8V8L4 10L0 8Z',iron,dark,1.2);
   line('M1 2H6M2 4V6',pale,1);line('M5 5L6 7',brass,1.6)
  })})
 }
 function neckguard(){
  path('M-42-13L-20-14Q-21 16-7 27L-14 40Q-39 36-53 25Q-44 9-42-13Z',metal);
  for(let i=0;i<4;i++)local(-43-i*2,-9+i*9,-8+i*8,()=>lames(0,0,i<2?3:4,1));
  line('M-51 25Q-36 35-14 38L-10 29Q-23 17-21-8',brass,3.6);
  path('M-33-8L-19-11L-14 14L-20 25L-30 17Z',metal);stud(-24,4,4)
 }
 function head(){
  const reed=u.helm==='reed',heavy=u.helm==='li',guard=u.helm==='dou';
  if(!reed)neckguard();
  else{
   path('M-39-15L-19-9L-24 9L-20 32L-39 25L-45 11Z',cloth);
   line('M-22-5Q-19 19 3 32L23 32',brown,2.6)
  }
  function tuft(){
   if(n===1)return;
   local(-3,-48,3*wave,()=>{
    g.scale(n===3?1:.76,n===3?1:.82);
    path('M-7 0Q-16-7-29-1L-23-10L-38-6Q-34-18-22-22L-26-25Q-3-28 6-1Z','#ad2d24');
    line('M-21-14Q-8-20-2-8','#ff8152',3);
    path('M-9-7H6L10 0H-12Z',rim)
   })
  }
  if(guard){
   path('M-44-11Q-44-52-3-53Q37-54 43-16L46-11Q8-19-44-8Z',grad(dark,'#79919a'));
   path('M-51 21L-17 22L-10 49L-39 43L-60 48Z',metal);
   for(let i=0;i<3;i++)local(-49-i*3,20+i*8,5,()=>lames(0,0,4+i,1));
   line('M-43-13Q0-24 44-15M-4-50Q12-40 12-18',brass,4);stud(11,-20,5);tuft();return
  }
  if(!reed){
   local(0,0,-2,()=>{
    g.scale(heavy?1.05:u.helm==='shade'?.86:.96,1);
    path('M-72-22Q-58-17-43-20C-34-34-32-50-5-51Q23-53 36-27Q39-15 72-22Q64-6 25-11L-43-8Q-68-12-72-22Z',grad('#1c2938','#647484'));
    path('M-42-23Q0-32 38-24L45-17L-47-14Z',metal);
    line('M-37-23Q0-29 37-23',heavy?brass:pale,3);
    path('M-72-23Q-57-15-42-18Q5-24 48-18L72-22Q65-3 32-11Q0-15-43-8Q-64-8-72-23Z',dark);
    line('M-71-22Q-60-12-39-16Q2-22 44-16L70-20',heavy?glint:pale,3.5);
    if(n>1)for(let i=-2;i<=2;i++)stud(i*15,-20,2);
    if(heavy){
     path('M0-49Q17-42 22-26L12-26Q10-40 0-49Z',rim);
     oval(18,-22,7,6,brass);oval(18,-22,3,3,'#8c3027')
    }
    tuft()
   });
   return
  }
  local(-2,-12,-3,()=>{
   g.scale(1.04,.86);
   oval(0,0,68,9,'#a26030');
   path('M-69 0Q-40-14-15-39Q0-48 14-39Q40-14 69 0Q0-9-69 0Z',grad('#a26030','#f4cc78',-50,40),ink,2.7);
   for(let i=-5;i<=5;i++)line('M'+(i*2)+' -38L'+(i*11)+' -5',i%2?'#ffffff52':'#20191c66',1.8);
   path('M-69-3Q-5-12 69-3L68 2Q-5-5-68 3Z','#e2ad53');
   line('M-39-19Q-6-25 39-19M-49-13Q0-18 48-13','#9f632c',2);
   if(n>1)path('M-20-34Q0-42 20-34L25-27Q0-32-26-26Z',cloth);
   if(n===3)path('M-23-34Q-49-48-51-34L-40-29L-56-19Q-39-16-23-34Z',cloth)
  })
 }
 function robe(){
  path('M-27-48Q-1-59 25-48L24-11L42 23L12 34L3 17L-5 36L-48 26L-25-12Z',cloth);
  path('M-25-48L-5-31L18-50L25-45L-10-12L-18-14L-9-25L-29-41Z',pale);
  line('M-42 22L-9 31L1 14M11 29L37 20',pale,3);
  if(!farm){
   lames(-20,-39,5,n===1?2:3);
   if(u.role==='guard')for(const s of [-1,1])local(17*s,-4,-13*s,()=>{
    path('M-16 0H16L18 51L0 56L-18 51Z',cloth);
    lames(-12,1,3,5);line('M-15 46L0 51L15 46',brass,3)
   });
   else if(n>1)for(const s of [-1,1])local(13*s,-2,-14*s,()=>lames(-8,0,2,n-1));
   path('M-25-52L-4-43L20-51L29-44L-3-33L-30-43Z',pale);
   line('M-26-45L-3-37L25-46',dark,2)
  }
  path('M-27-14Q0-8 26-14L27-4Q0 1-28-4Z',brown);
  path('M-4-12H10V-2H-4Z',rim);line('M0-7H6',ink,2)
 }
 function shoulder(){
  path('M-14-5Q0-15 13-5L16 21L-16 23Z',cloth);
  if(farm){line('M-12 13L13 12',pale,5);return}
  path('M-19 6Q-15-12 1-11Q14-9 16 6L11 11H-16Z',metal);
  if(n>1)local(-17,4,-6,()=>lames(0,0,4,n-1));
  line('M-17 5Q-3-2 14 4',n===3?brass:pale,3);
  if(n===3)stud(-3,-3,4)
 }
 function bracer(){
  path('M-13-4L12-3L10 19L-9 20Z',cloth);
  path('M-10 12L10 10L9 23L-8 24Z',farm?pale:metal);
  line('M-8 15L9 14M-7 20H8',farm?brown:brass,2)
 }
 function leg(far){
  // 远侧小腿在马腹另一边，遮在障泥后。阵亡离鞍时再露出。
  if(far&&u.horse&&!(id==='death'&&f>.55))return;
  path('M-11-2L10-4L8 28H-9Z',far?dark:cloth);
  line('M-9 3L9 10L-8 16L7 21',pale,2.5);
  if(n>1&&!farm){path('M-9 0L8-4L9 18L-7 21Z',metal);line('M-7 5L7 3M-5 17L7 14',brass,2)}
  path('M-9 21L7 19Q10 29 21 27Q25 36 13 36H-10Z',farm?brown:dark);
  line('M-8 33H14L20 31',farm?glint:pale,2.6);
  if(u.horse&&!far)line('M1 1Q-18 8-12 36H18Q25 20 1 1',brass,3)
 }
 function backKit(){
  if(!farm&&!u.horse&&(n>1||u.role==='guard'))local(-22,-14,4*wave,()=>{
   path('M7 0Q-26 1-53 31L-35 31L-44 47Q-15 44 6 27Z',cloth);
   line('M-35 41L-5 25',pale,2)
  });
  if(u.horse){
   // 马背上飘开的缺胯袍后襟，始终只染骑手衣料。
   local(-21,-33,5*wave,()=>{
    path('M3-4Q-29 7-70 3L-59 20L-79 33Q-48 51-23 42L12 22Z',cloth);
    line('M-66 32Q-38 46-9 29',pale,4)
   })
  }
  if(cross(u.weapon)||u.weapon==='bow')local(-49,-26,u.horse?-35:-24,()=>{
   for(let j=0;j<n+2;j++)local(6*j-13,0,0,()=>{
    line('M0 0V-50',brown,3);path('M0-35L-4-41V-55L3-50V-41Z',pale,ink,1)
   });
   path('M-19-24H17L13 21H-16Z',brown);line('M-17-18H16M-13 14H12',brass,4)
  });
  if(u.role==='medic')local(-46,-27,-11,()=>{
   for(let j=0;j<n;j++)local(0,-j*14,0,()=>{
    path('M-23-6H19V12H-23Z','#a25831');line('M-21-3H18',glint,3);stud(-3,4)
   });
   local(0,-n*14,0,()=>{for(const a of [-40,-8,31])local(0,8,a,()=>path('M0 0Q-12-10 0-26Q10-17 0 0','#5c914e'))})
  });
  if(u.role==='scout')local(-41,-32,-20,()=>{
   path('M-11-34H11L12 18H-10Z',brown);line('M-10-28H9M-9 12H10',brass,4);
   for(let i=0;i<n;i++)local(i*6-7,-30,0,()=>path('M-3 0V-20H3V0Z',white))
  });
  if(u.role==='zhentian'&&n>1)local(-47,-21,-16,()=>{
   for(let j=0;j<n-1;j++)oval(0,-j*22,15,15,metal);
   path('M-17-13H17L16 15H-15Z',brown);line('M-15-8H15',brass,3)
  });
  if(u.role==='worker'&&n>1)local(-43,-18,-13,()=>{
   if(n===3)for(let i=-1;i<=1;i++)local(i*7,-20,i*16,()=>{
    path('M0 2Q-11-19 0-32Q10-16 0 2Z',i?'#89a04b':'#587847');line('M0 2V-19',glint,1.5)
   });
   path('M-20-23L18-21L15 21L-13 19Z','#c59149');
   for(let j=-15;j<19;j+=7)line('M-15 '+j+'h29',brown,2);
   line('M-10-21L-6 17M5-21L7 18',glint,3)
  });
  if(u.role==='tuhuo'&&n>1)local(-38,-19,-20,()=>{
   for(let j=0;j<n-1;j++)local(-j*13,0,0,()=>{
    path('M-6-35H6V15H-6Z','#b97837');line('M-5-30H5M-5-23H5',glint,3)
   });
   path('M-22-11H10V16H-20Z',brown);line('M-21-6H9',brass,3)
  })
 }
 function shield(){
  const small=u.shield==='round';
  g.scale(small?.71:.82+.06*n,small?.65:.69+.11*n);
  path('M-27-47Q-4-56 25-49L31-35L27 53Q-2 59-26 54L-33-34Z',rim);
  path('M-23-42Q0-50 21-43L26-32L22 48Q-2 52-22 48L-27-32Z',metal);
  for(let i=-1;i<=1;i++)line('M'+(i*13)+' -40v85','#101d2e88',2);
  // 幡脚般的细长兽面。外框留出月白卷眉。
  for(const s of [-1,1]){g.save();g.scale(s,1);
   path('M0-10Q6-22 20-25L15-13L22-14L14-3L6-5L0 6Z',pale);
   path('M4-9L17-13Q12-1 4-9Z',brass);
   if(n>1)path('M4 10L20 1L12 25L10 14L3 30Z',rim);
   if(n===3){stud(17,-35);stud(16,41);line('M4-25L14-33',brass,3)}
   g.restore()
  }
  stud(0,4,6)
 }
 function fingers(){
  if(!gripFor(u,id,f))return;
  oval(0,0,9,10,skin);line('M-5 2L-2 5M0 1L3 5','#a85e46',1.4);
  path('M-7-4Q-10-12-2-10L4-7Q6-3 0-3Z',skin,ink,1.2)
 }
 function flame(){
  if(!['attack','blaze'].includes(id)||f<.36||f>.88)return;
  const t=(f-.36)/.52;
  for(let i=0;i<6;i++){
   const q=(i/6+t)%1;
   oval(-6-q*q*47+Math.cos(i*9)*9,-10-q*74,10+q*12,8+q*12,'rgba(84,79,76,'+(.63*(1-q))+')',null)
  }
  if(t>.8)return;
  g.scale(.75+.28*Math.sin(t*14),.57+.53*Math.sin(t*3.9));
  path('M-7 0Q-33-20-22-54L-13-38Q-6-68-21-90Q0-79 6-55L13-67Q29-36 8-2Z','#ec481b','#a13820',1.8);
  path('M-5 0Q-20-22-16-36L-7-25L-7-68Q11-47 5-28L15-39Q17-16 6 0Z','#ffad21',null);
  path('M-4 1Q-9-19-3-39L6-16L5 1Z','#fffac0',null);
  for(let i=1;i<=4;i++)oval(i%2?26:-31,-10-i*14+wave*6,2.5,4,'#ffb026',null)
 }
 function bow(){
  for(const s of [-1,1]){
   g.save();g.scale(1,s);
   path('M-3 2Q-3-12 5-31Q12-42-4-50L-12-64L-4-61Q-3-54 8-49Q21-42 12-25L4 2Z',brown);
   line('M4-4Q13-36 10-40L-4-52',n===3?glint:pale,2);
   if(n>1)line('M-7-55L-11-63',brass,4);
   g.restore()
  }
 }
 const bowSize=(u.horse?.82:.92)+.045*n;
 function string(x,y,loose){
  const slack=id==='nock',release=loose&&!slack;
  line('M-11-62L'+(release?-9:x)+' '+(release?0:y)+'L-11 62',ink,1.7);
  if(!release)local(x,y,Math.atan2(-y,0-x)/rad,()=>{
   line('M0 0H105',brown,3);path('M99-5L115 0L99 5Z',pale);
   path('M0 0L-8-5H8L15 0Z',white)
  })
 }
 function bowgun(){
  const big=u.weapon==='siegeBow',a=big?69+4*n:54+3*n,b=big?64+5*n:31+3*n;
  const hold=stringAt(id,f),shot=id==='attack'&&f>.49;
  const load=id==='span'||id==='load';
  path('M-5 27L-6-'+a+'H6L6 27Z',grad('#83432a','#deb46c',-7,7));
  line('M-4 22H4M-4 16H4',brass,3);
  if(big){
   path('M-7-77L-17-90L-15-102H15L17-90L7-77',null,ink,6);
   path('M-7-77L-17-90L-15-102H15L17-90L7-77',null,'#a5bdc1',3);
   path('M-9 14L-14 20L-9 32H9L14 20L9 14Z',metal);stud(0,22,5)
  }
  for(const s of [-1,1]){
   g.save();g.scale(s,1);
   path([[0,-a+5],[b*.5,-a+4],[b,-36],[b-3,-32],[b*.45,-a+14],[0,-a+15]].map(([x,y],j)=>(j?'L':'M')+x+' '+y).join('')+'Z',big?metal:brown);
   line('M1 '+(8-a)+'L'+b*.48+' '+(8-a)+'L'+b+' -36',big?brass:pale,2);
   line('M'+b+' -36L0 -'+hold,ink,2);
   if(n>1)stud(b*.45,10-a,3);
   g.restore()
  }
  if(!shot&&(!load||f>.87)){
   line('M0-19V-'+(a+5),pale,3);
   path('M-5-'+a+'L0-'+(a+14)+'L5-'+a+'Z','#e7f3eb')
  }
  line('M-7-8H7',brass,4)
 }
 function bomb(){
  const attack=throwing(id);
  if(attack&&f>=.69)return;
  const lit=attack&&f>.16;
  local(0,-16,0,()=>{
   oval(0,0,15+2*n,15+2*n,grad('#141b28','#5e7080',-15,14),ink,2.5);
   path('M-6-12V-19H6V-12Z',brass);
   line('M-10-6Q-5-11 0-10',pale,2);
   if(n>1)line('M-17 2Q0 8 17 1',brass,3);
   if(n===3)stud(0,5,4);
   line('M0-19Q6-27 13-19L17-15',ink,3);
   if(lit){
    local(17,-15,20*wave,()=>{
     path('M-4 3L-9-10L-4-6L-3-22L6-6L9-9L5 3Z','#e3491d');
     oval(0,-3,4,6,'#ffdf45',null)
    })
   }
  });
  if(!attack||f<.29){
   const tip=attack?Math.min(1,f/.16):0;
   line('M30-4L'+(29-12*tip)+' '+(-26-5*tip),brown,5);
   oval(29-12*tip,-26-5*tip,3,4,'#ff8c1f',ink,1)
  }
 }
 function kit(){
  if(u.role==='drummer')local(31,-13,6,()=>{
   g.scale(.79+.12*n,.79+.1*n);
   path('M-27-12Q-32 6-24 22Q0 33 24 22Q34 4 27-12Z','#a33725');
   oval(0,-12,28,12,'#f4daab');
   line('M-25 18Q0 30 25 18',glint,4);
   for(let j=-2;j<=2;j++)stud(11*j,6-j*j,2);
   if(n>1)path('M-8 14L0 7L8 14L0 22Z',brass)
  })
 }
 function weapon(){
  if(u.weapon==='bomb'){bomb();return true}
  if(cross(u.weapon)){bowgun();return true}
  if(poles.includes(u.weapon)){
   const reach=u.weapon==='shaft'?122:101;
   path('M-4 68V-'+reach+'H4V68Z',brown);
   line('M1 66V-'+reach,brass,2);
   local(0,-reach,0,()=>{
    g.scale(.8+n*.12,.72+n*.15);
    path(u.weapon==='shaft'?'M-6 0L-9-15L0-48L9-15L6 0Z':
      u.weapon==='ge'?'M-5 1L-7-53Q19-44 19-26L9-15L8-3Z':
      'M-7 0L-9-18L-20-22L-18-35L-6-30L1-46L8-31Q25-31 32-45Q40-21 34-3Q20-15 6-11L6 0Z',pale);
    line('M0-3V-31','#6f858d',4);
    if(n>1)path('M-6 3Q-26 5-20 35L-13 21L-10 29L0 3Z','#b13822');
    path('M-7-3H7V9H-7Z',rim);if(n===3)stud(0,3,4)
   });return true
  }
  if(u.weapon==='herb'){
   if(id==='dress'){path('M-9-4H9V-30H-9Z',white);oval(0,-30,10,5,pale)}
   else for(let j=-1;j<=1;j++)local(0,-5,j*26,()=>path('M0 0Q-16-18 0-36Q16-20 0 0','#668442'));
   return true
  }
  if(u.weapon==='mallet'){line('M0 6V-37',brown,6);oval(0,-39,8,8,brass);return true}
  if(u.weapon==='sword'||u.weapon==='knife'){
   if(u.weapon==='knife')g.scale(.82,.57);
   g.scale(1,.78+n*.09);
   path('M-4 18V-18H4V18Z',brown);stud(0,18,5);
   path('M-6-14L-12-92Q-2-89 8-71L6-14Z','#eff9f4');
   path('M-5-17L-10-88L1-73L1-17Z','#7694a1',null);
   path('M-14-20Q0-14 15-20L12-11H-12Z',rim);
   return true
  }
  if(u.weapon==='tube'){
   path('M-5 50V-55H5V50Z',brown);line('M2 48V-53',brass,2);
   const len=85+n*10,r=7+n*1.5;
   local(0,-len,0,()=>{
    g.scale(r/11,1);
    path('M-11 0H11V'+(len-16)+'H-11Z',grad('#714322','#ecb653',-10,9));
    line('M-4 3V'+(len-19),glint,2.5);
    for(let k=6;k<len-18;k+=25){
     line('M-12 '+k+'h24',ink,5);line('M-11 '+(k-1)+'h22',brass,2.5)
    }
    if(n>1)path('M-12 1H12V13H-12Z',metal);
    if(n===3){line('M-12 10H12M-11 15H11',brass,2);stud(-5,6,2.5)}
    oval(0,0,12,4,dark,brass,2.6);flame()
   });
   return true
  }
  if(u.weapon==='spear'){
   const tip=-151-6*n;
   path('M-4 89V'+tip+'H4V89Z',brown);line('M1 87V'+tip,brass,2);
   local(0,tip,0,()=>{
    path('M-4 6L-8-8L0-41L8-8L4 6Z',pale);
    path('M0-36L7-8L0 4Z','#657685',null);
    for(const s of n>1?[1,-1]:[1]){g.save();g.scale(s,1);
     path('M3 2Q24 2 16 26Q14 10 3 11Z',pale);g.restore()
    }
    path('M-6 1H6V18H-6Z',rim);
    if(n===3)path('M-4 17Q-23 17-16 49L-10 40L-7 55L0 18Z','#a43b26')
   });
   return true
  }
  if(u.weapon==='hoe'){
   if(id==='carry'){
    path('M-6 12V-48L-35-52L-44-35L-42 7Z','#c08c46');
    line('M-42 4L-9-45M-40-40L-6 1',glint,3);return true
   }
   path('M-4 32V-83H4V32Z','#ac6639');line('M1 28V-80',glint,1.5);
   local(0,-76,0,()=>{
    g.scale(.8+.09*n,1);
    path(id==='mine'?'M-31 11Q-3-24 34 9L4 1H-4Z':
     id==='reap'?'M-5-4Q35-20 29 20Q22-1-5 4Z':
     ['build','repair'].includes(id)?'M-18-10H21V10H-18Z':'M-7-7L32-9L37 10L-7 3Z',iron);
    line('M-4-4L12-5',pale,2)
   });
   return true
  }
  return u.weapon==='none'
 }
 function horse(){
  const coat=u.horseColor,hide=grad(coat,'#592e2b',-60,106),run=running(id),mane='#38272b';
  local(0,-98,0,()=>{
   if(id==='death')g.globalAlpha=Math.max(0,1-f/.72);
   local(-66,-17,run?22+13*wave:wave*6,()=>{
    path('M4 5Q-25-21-36 12Q-47 52-72 58Q-54 67-36 52L-45 65Q-10 57-14 20L8 15Z',mane);
    line('M0 3Q-29-9-32 20Q-35 42-51 53','#855441',3);
    line('M-29 2L-18 14',brass,5)
   });
   function foot(x,far,hind){
    const ph=2*Math.PI*f+(hind===far?0:Math.PI),kick=run?30*Math.sin(ph):hind?far?-15:17:far?16:-18;
    local(x,14,kick,()=>{
     const col=far?'#522e29':coat;
     path('M-15-12Q-17 18-7 42L7 43Q8 18 15-9Z',col);
     local(0,39,run?Math.max(0,Math.cos(ph))*47:hind?-12:9,()=>{
      path('M-7-4Q-3 10-6 33L7 34L6-4Z',col);
      path('M-6 21L6 24L8 36H-7Z',far?'#a89787':'#f1e3c6');
      path('M-7 34L8 33L16 44H-8Z',dark);line('M-4 41H10','#90857a',2)
     })
    })
   }
   foot(-38,true,true);foot(52,true,false);
   path('M-78-2Q-74-45-24-32Q24-20 37-39Q50-82 88-91L101-65Q88-44 88-13Q85 37 32 37Q-31 48-67 23Z',hide);
   path('M-69-12Q-62-32-28-27Q-40-17-69-12','#ffd09b55',null);
   path('M24-31Q33-42 30-47L43-46L38-54Q51-89 83-92L87-77Q67-76 51-28Z',mane);
   line('M45-51Q54-76 74-80','#91604a',3);
   foot(-58,false,true);foot(34,false,false);
   path('M-53-32L28-34L34 19Q-4 45-59 23Z','#263647');
   line('M-53 17Q-12 34 27 14M-51 11Q-14 28 27 8',pale,3);
   path('M-43-39Q-7-28 23-44L28-28L-43-24Z',brown);
   line('M21-28Q59 7 85-5',ink,10);line('M22-30Q58 5 85-7',brass,4);
   if(n>1)for(let j=0;j<n;j++)local(50+j*12,-5+j%2*4,0,()=>{
    path('M-2 0L-7 20H7L2 0Z','#b03d2a');stud(0,0,4)
   });
   local(85,-75,(run?7:3)*wave,()=>{
    path('M-20 14L-15-12L-20-35L-5-21L9-34L10-18Q25-9 42 28Q45 46 26 43Q13 41 5 23Z',coat);
    path('M3-17L16-8L32 29L25 30L12 8Z','#f0dfbd',null);
    path('M17 26L37 19Q54 39 34 46L24 44Z','#d79368');
    oval(37,33,3,2,mane);oval(9,2,5,6,dark);oval(10,0,2,2,white,null);
    line('M-15-12L14 28L37 19M14 29Q-37 63-81 26',ink,5);
    line('M-15-12L14 28L37 19',brass,2.5);stud(14,28,4);
    if(n===3){path('M-12-16L12-20L24-9L2-6Z',dark);stud(8,-13,5)}
   })
  })
 }
 return {head,robe,shoulder,leg,bracer,backKit,shield,fingers,weapon,horse,kit,bow,bowScale:bowSize,string}
}
})();
