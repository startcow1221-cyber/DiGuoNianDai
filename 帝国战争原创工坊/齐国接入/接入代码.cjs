// 在仓库里运行：node 帝国战争原创工坊/齐国接入/接入代码.cjs
// 把齐国加进 game.js 和 index.html，做到能选、能打、能当对手。
// 数值和加成都是占位，正式数值由主开发者决定，见接入说明。
// 只要有一处原文对不上，就列出来并且不改任何文件。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const game=path.join(__dirname,'..','..');
const edits={
'game.js':[
 ['国家资料',`unitNames:names,bonus:{archerDmg:1.15}}
`,`unitNames:names,bonus:{archerDmg:1.15}},
 // 齐国：开局资源与加成为占位数值。
 qi:{name:"齐国",crest:"齐",color:"#176b6b",armor:"#1d4a55",light:"#ffdf9a",gold:740,food:440,unitNames:{...names,worker:"淄田农夫",swordsman:"市卫",infantry:"闾盾卒",pike:"长铍手",ge:"钩戈手",guard:"临淄甲卒",archer:"海隅弓手",crossbow:"蹶弩手",scout:"驿骑",cavalry:"淄水轻骑",rider:"游射骑",medic:"随军医工",drummer:"即墨鼓手"},bonus:{}}
`],
 ['新兵种名称','banner:"凤旗兵"};','banner:"凤旗兵",jiji:"技击士",shore:"海防射手",porter:"盐运役"};'],
 ['新兵种说明','banner:"周围减伤 18%"};','banner:"周围减伤 18%",jiji:"贴身近战",shore:"长弓远射",porter:"随军工役"};'],
 ['建筑表','const buildingsByNation={qin:{},chu:{}};','const buildingsByNation={qin:{},chu:{},qi:{}};'],
 ['齐国建筑名称','function spec(k,side="player")',`// 齐国建筑先沿用秦国的造价与生命。说明只写真正生效的内容，专属效果待定。
const qiNames={hq:"临淄宫",barracks:"技击场",house:"里坊民舍",grainvault:"粟廪",goldvault:"刀币市",vault:"鱼盐场",logistics:"转输院",rangeCamp:"习射圃",stable:"淄水马舍",workshop:"铸兵坊",guild:"赏功署",academy:"稷下学宫",wall:"齐长城",gate:"穆陵关",tower:"望海楼",ballista:"强弩台",beacon:"即墨警鼓",barricade:"交木拒马",trap:"覆苇陷坑"};
const qiRules={vault:{income:{food:3},desc:"每秒 +3 粮"},logistics:{desc:"专属效果待定"},workshop:{desc:"制造投石车"},guild:{desc:"专属效果待定"},beacon:{desc:"专属效果待定"}};
for(const [k,name] of Object.entries(qiNames))buildingsByNation.qi[k]={...buildingsByNation.qin[k],...qiRules[k],name};
function spec(k,side="player")`],
 ['载入建筑图','for(const nation of ["qin","chu"])for(const k of factionKeys)','for(const nation of Object.keys(FACTIONS))for(const k of factionKeys)'],
 ['加成与名称按实际国家取','FACTIONS[side === "player" ? game.faction : (game.faction === "chu" ? "qin" : "chu")]','FACTIONS[factionOf(side)]',2],
 ['旗帜按实际国家取',`side === "player" ? FACTIONS[game.faction] :
    FACTIONS[game.faction === "chu" ? "qin" : "chu"]`,'FACTIONS[factionOf(side)]'],
 ['选择对手','const enemy = faction === "chu" ? "qin" : "chu";',`// 默认对手不变，齐国默认打秦国。网址加 ?enemy=qi 可指定对手。
  const rival = new URLSearchParams(location.search).get("enemy");
  const enemy = Object.hasOwn(FACTIONS,rival) && rival !== faction ? rival : faction === "qin" ? "chu" : "qin";`],
 ['新兵种数值','banner:[136,0,142,68,1,120,60,1,"旗"]',`banner:[136,0,142,68,1,120,60,1,"旗"],
 // 齐国三种新兵，占位数值。
 jiji:[150,25,36,90,1,120,50,.8,"技"],shore:[92,17,235,72,1,120,48,1.3,"海"],porter:[110,0,130,74,1,95,40,1.3,"运"]`],
 ['专属兵种表','"banner","marine"]};','"banner","marine"],qi:["jiji","shore","porter"]};'],
 ['电脑出兵表',':["phoenix","rider","fire"',':game.enemy==="qi"?["jiji","pike","crossbow","shore","cavalry","infantry","medic","ge","rider","guard"]:["phoenix","rider","fire"'],
 ['战役关卡名','"火破城关","凤鸣河谷"]',`"火破城关","凤鸣河谷"],
 qi:["临淄誓师","鱼盐足军","长城坚守","破关东进","稷下定策"]`],
 ['战功统计','return ["qin","chu"].flatMap(routeBook)','return Object.keys(FACTIONS).flatMap(routeBook)'],
 ['网址直接开局','if (auto === "chu" || auto === "qin") {','if (Object.hasOwn(FACTIONS,auto)) {'],
 ['城墙横排无缝','house:116,wall:126,','house:116,wall:128,'],
],
'index.html':[
 ['阵营徽记颜色','  .qin  .crest {','  .qi   .crest { background: linear-gradient(145deg,#176b6b,#0c3a44); border-color: #e0b866; color: #ffe6ae; }\n  .qin  .crest {'],
 ['选择阵营卡片',`<h2>楚国</h2><ul><li>林中伏击 · 火箭烧营</li><li>骑射游击 · 凤旗护军</li></ul>
    </div>
`,`<h2>楚国</h2><ul><li>林中伏击 · 火箭烧营</li><li>骑射游击 · 凤旗护军</li></ul>
    </div>
    <div class="card qi" data-faction="qi">
      <canvas class="leader" data-role="jiji" width="240" height="180"></canvas>
      <h2>齐国</h2><ul><li>技击近战 · 海防远射</li><li>鱼盐产粮 · 长城固守</li></ul>
    </div>
`],
]};
const results=[],problems=[];
for(const [name,list] of Object.entries(edits)){
 const file=path.join(game,name),raw=fs.readFileSync(file,'utf8'),windows=raw.includes('\r\n');
 let text=raw.replaceAll('\r\n','\n');
 if(text.includes(name==='game.js'?'qi:{name:"齐国"':'data-faction="qi"')){console.log(name+' 已经有齐国了，没有改动任何文件。');process.exit()}
 for(const [label,from,to,times=1] of list){
  const found=text.split(from).length-1;
  if(found!==times)problems.push(name+'「'+label+'」应找到 '+times+' 处，实际 '+found+' 处');
  else text=text.split(from).join(to)
 }
 results.push([file,windows?text.replaceAll('\n','\r\n'):text])
}
if(problems.length){
 console.error('你的游戏代码和这份脚本对应的版本不同，没有改动任何文件：\n- '+problems.join('\n- ')+'\n请按接入说明里的对照表手动改，或把说明交给 AI 处理。');
 process.exit(1)
}
new vm.Script(results[0][1],{filename:'game.js'});
for(const [file,text] of results)fs.writeFileSync(file,text);
console.log('完成：game.js 和 index.html 已加入齐国。双击 index.html 即可试玩。');
