// 两宋试画。笠盔与展翅盔可在人物页的头饰栏互换。
(()=>{
const roles={infantry:'禁军刀牌手',cavalry:'钩枪轻骑',tuhuo:'突火枪手',worker:'汴郊田夫'};
types.tuhuo=roles.tuhuo;
formations.tuhuo=[roles.tuhuo,'tube','喷火',{blaze:['挺枪喷火',1.25,false]}];
const helmFor=u=>u.role==='worker'?'reed':['shade','rim','li'][u.tier-1];
function gripFor(u,id,f){
 if(u.weapon==='tube')return [35,0];
 if(u.weapon==='spear')return [id==='attack'?40-12*Math.sin(Math.PI*f):39,0];
 if(u.weapon==='hoe')return [id==='carry'?36:id==='reap'?21:30,0]
}
registerNation('SONG',{name:'宋军',roles,defaultRole:'infantry',helm:'li',helmFor,coat:'jia',
 helms:{reed:'箬笠',shade:'行笠',rim:'缘铁笠',li:'笠盔 A',wing:'展翅盔 B'},
 coats:{shirt:'短褐',jia:'札甲'},weapons:{sword:'手刀',spear:'钩枪',tube:'突火枪',hoe:'铁锄',none:'空手'},
 twoHanded:['spear','tube','hoe'],catalogX:u=>u.horse?57:u.weapon==='tube'?50:63,
 catalogScale:u=>u.horse?.37:u.weapon==='tube'?.45:.49,scale:u=>u.horse?.86:.93,
 previewOffset:(u,id)=>id==='death'?[0,-48]:[0,0],art,pose,gripFor});
for(const [role,title] of Object.entries(roles))for(let tier=1;tier<=3;tier++){
 const farm=role==='worker',horse=role==='cavalry';
 roster.push({id:'SONG_'+role+'_L'+tier,name:'宋 · '+title+' L'+tier,side:'SONG',role,tier,horse,
  weapon:formations[role][1],helm:helmFor({role,tier}),coat:farm?'shirt':'jia',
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
 if(u.weapon==='sword'){
  const push=id==='guard'?1:id==='bash'?pulse:0;
  p.arm[2]=36-87*atk+3*s;p.elbow[2]=-36-5*atk;p.gear[2]=-28+132*atk+4*s;
  p.back[2]=-54-37*push;p.wrist[2]=-19-10*push;p.head[2]-=4;
  if(id==='bash')p.root[0]+=12*push
 }
 if(u.weapon==='spear'){
  const rush=id==='dash'?.77:atk;
  p.arm[2]=-5-35*rush;p.elbow[2]=-68+8*rush;p.gear[2]=84+10*rush+3*s
 }
 if(u.weapon==='tube'){
  const fire=id==='attack'||id==='blaze',lift=fire?Math.min(1,f*3,(1-f)*4):0;
  const kick=fire?Math.exp(-(((f-.49)/.065)**2)):0;
  p.root[0]-=11*kick;p.chest[2]=5+6*lift-11*kick-(id==='hit'?13*Math.sin(f*Math.PI):0);
  p.head[2]-=5;p.arm[2]=-8-26*lift+9*kick;p.elbow[2]=-73-7*lift;
  p.gear[2]=67+21*lift+2*s-6*kick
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
  const reed=u.helm==='reed',wing=u.helm==='wing',heavy=u.helm==='li'||wing;
  if(!reed&&u.helm!=='shade')neckguard();
  else{
   path('M-39-15L-19-9L-24 9L-20 32L-39 25L-45 11Z',cloth);
   line('M-22-5Q-19 19 3 32L23 32',brown,2.6)
  }
  if(wing){
   // 护额两端为上卷云翅，避开眉眼。盔顶攒成低花结。
   path('M-43-10Q-47-41-15-55L1-58Q36-56 41-16L26-10Z',grad('#243346','#8198a3'));
   line('M-34-21Q-32-44-8-54M11-54Q26-45 27-21',brass,4);
   path('M-16-54Q-16-61-8-64L4-64L13-55Z',rim);
   oval(-2,-65,7,8,'#a4412a');line('M-5-68L-3-70',glint,2);
   line('M-13-57L9-58',dark,2);
   path('M-7-55L4-55Q19-41 18-18L8-15Q8-37-7-55Z',rim);
   path('M-43-24Q-7-18 44-23L47-13Q10-17-42-7Z',dark);
   line('M-42-10Q6-18 46-14',glint,3);
   path('M-19-15Q-36-15-51-8L-50-17Q-66-20-68-40L-55-34Q-61-43-57-53Q-45-37-32-36Q-15-34-19-15Z',rim);
   path('M-24-19Q-38-21-49-19Q-58-22-61-31Q-51-26-44-28L-49-38Q-33-31-24-19Z',dark,null);
   line('M-52-25Q-41-25-32-22',pale,2);stud(-25,-18,7);
   path('M35-22Q44-24 49-35L51-25L58-29Q56-13 41-12Z',brass);
   line('M42-17L48-20L50-25',dark,2.5);
   path('M8-22L18-34L28-22L18-10Z',rim);oval(18,-22,4,5,'#91372b');
   return
  }
  const top=reed?'#f4cc78':heavy?'#8399a5':'#637783',base=reed?'#a26030':dark;
  const width=reed?1.04:heavy?1.09:u.helm==='shade'?.83:.96;
  local(-2,-12,-3,()=>{
   g.scale(width,reed?.86:heavy?1.11:1);
   oval(0,0,68,9,base);
   path('M-69 0Q-40-14-15-39Q0-48 14-39Q40-14 69 0Q0-9-69 0Z',grad(base,top,-50,40),ink,2.7);
   for(let i=-5;i<=5;i++)line('M'+(i*2)+' -38L'+(i*11)+' -5',i%2?'#ffffff52':'#20191c66',1.8);
   path('M-69-3Q-5-12 69-3L68 2Q-5-5-68 3Z',reed?'#e2ad53':heavy?rim:pale);
   if(heavy){
    path('M-64-5Q-51-8-32-22L-21-17L-43-7Z',metal);
    line('M-56-6L-33-19L-27-16',brass,2)
   }
   if(heavy||u.helm==='rim'){
    path('M-18-37Q-3-53 15-38L24-29Q2-36-25-29Z',metal);
    line('M-23-30Q0-36 22-30',brass,3);
    stud(-2,-43,5);
    if(heavy){
     path('M8-32L17-31L33-8L21-6Z',rim);
     for(const x of [-48,-29,-10,8,42,55])stud(x,-5,2.5);
     oval(24,-9,8,7,brass);oval(24,-9,4,4,'#74372c')
    }
   }
   if(reed){
    line('M-39-19Q-6-25 39-19M-49-13Q0-18 48-13','#9f632c',2);
    if(n>1)path('M-20-34Q0-42 20-34L25-27Q0-32-26-26Z',cloth);
    if(n===3)path('M-23-34Q-49-48-51-34L-40-29L-56-19Q-39-16-23-34Z',cloth)
   }
  })
 }
 function robe(){
  path('M-27-48Q-1-59 25-48L24-11L42 23L12 34L3 17L-5 36L-48 26L-25-12Z',cloth);
  path('M-25-48L-5-31L18-50L25-45L-10-12L-18-14L-9-25L-29-41Z',pale);
  line('M-42 22L-9 31L1 14M11 29L37 20',pale,3);
  if(!farm){
   lames(-20,-39,5,n===1?2:3);
   if(n>1)for(const s of [-1,1])local(13*s,-2,-14*s,()=>lames(-8,0,2,n-1));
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
  if(!farm&&!u.horse&&n>1)local(-22,-14,4*wave,()=>{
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
 function weapon(){
  if(u.weapon==='sword'){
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
 return {head,robe,shoulder,leg,bracer,backKit,shield,fingers,weapon,horse}
}
})();
