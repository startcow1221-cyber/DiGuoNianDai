// Export only shared rule tables, never execute player input.
const fs=require('node:fs');
const src=fs.readFileSync('game.js','utf8');
function section(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i);
 if(i<0||j<i)throw Error(a);
 return src.slice(i,j);
}
// 兵种、建筑和国家效果直接取自 nations 文件夹。服务器只收录标了 online 的国家。
const vm=require('node:vm');
const files=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="(nations\/[\w-]+\.js)"/g)].map(m=>m[1]);
const {Troops,Nations,trainingCamp}=vm.runInNewContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;({Troops,Nations,trainingCamp})');
const online=Object.values(Nations).filter(n=>n.online);
const deposits=Function(section('const deposits=','const RESOURCE_NODES=')+'return deposits')();
const profiles={};
for(const {id,troops,ai,bonus,tech,perks,formation,woods,skirmish} of online){
 const camps={hq:['worker'],barracks:[],stable:[],rangeCamp:[],workshop:[]};
 for(const k of troops)camps[trainingCamp(k)].push(k);
 const preferred=[...ai.corps,...ai.aides].map(([k])=>k);
 const botCamps={};
 for(const [camp,allowed] of Object.entries(camps)){
  botCamps[camp]=[...new Set([...preferred.filter(k=>allowed.includes(k)),...allowed])];
 }
 profiles[id]={camps,botCamps,bonus,tech,perks,formation,woods,skirmish};
}
const rules={UT:Troops,buildingsByNation:Object.fromEntries(online.map(n=>[n.id,n.buildings])),
 deposits,profiles,nations:online.map(n=>n.id)};
fs.writeFileSync('realtime/realm-rules.json',JSON.stringify(rules));


const nav=fs.readFileSync('navigation.js','utf8');
const layout=Function(section('const TW =','let terrain=')+section('const PLAYER_BASE','// ==================== DOM')+
 'return {WORLD_W,WORLD_H,PLAYER_BASE,ENEMY_BASE,RESOURCE_NODES,TW,TH}')();
layout.posts=Function('WORLD_W','WORLD_H',section('const fieldKinds=','const supplied=')+'return frontier();')(layout.WORLD_W,layout.WORLD_H);
fs.writeFileSync('realtime/valley.cjs',nav+'\nmodule.exports={riverValley,battlefieldNav,separateTroops,troopRadius,layout:'+JSON.stringify(layout)+'};\n');
