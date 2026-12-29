// Export only shared rule tables, never execute player input.
const fs=require('node:fs');
const src=fs.readFileSync('game.js','utf8');
function section(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i);
 if(i<0||j<i)throw Error(a);
 return src.slice(i,j);
}
// 兵种、建筑和国家效果直接取自 nations 文件夹。服务器只收录标了 online 的国家。
const vm=require('node:vm'),path=require('node:path');
const files=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="(nations\/[\w-]+\.js)"/g)].map(m=>m[1]);
const {Troops,Nations,common}=vm.runInNewContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;({Troops,Nations,common:commonTroops})');
const online=Object.values(Nations).filter(n=>n.online);
const deposits=Function(section('const deposits=','const RESOURCE_NODES=')+'return deposits')();
const rules={UT:Troops,buildingsByNation:Object.fromEntries(online.map(n=>[n.id,n.buildings])),deposits,armyTypes:common,
 specialist:Object.fromEntries(online.map(n=>[n.id,n.troops.filter(k=>k!=='siege'&&!common.includes(k))])),nations:online.map(n=>n.id)};
fs.writeFileSync('realtime/realm-rules.json',JSON.stringify(rules));


const nav=fs.readFileSync('navigation.js','utf8');
const layout=Function(section('const TW =','let terrain=')+section('const PLAYER_BASE','// ==================== DOM')+
 'return {WORLD_W,WORLD_H,PLAYER_BASE,ENEMY_BASE,RESOURCE_NODES,TW,TH}')();
layout.posts=Function('WORLD_W','WORLD_H',section('const fieldKinds=','const supplied=')+'return frontier();')(layout.WORLD_W,layout.WORLD_H);
fs.writeFileSync('realtime/valley.cjs',nav+'\nmodule.exports={riverValley,battlefieldNav,layout:'+JSON.stringify(layout)+'};\n');
