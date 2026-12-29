// Export only shared rule tables, never execute player input.
const fs=require('node:fs');
const src=fs.readFileSync('game.js','utf8');
function section(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i);
 if(i<0||j<i)throw Error(a);
 return src.slice(i,j);
}
const rules=Function(section('const names=','function spec(')+section('const UT =','// 初始基地布局')+
 section('const deposits=','const RESOURCE_NODES=')+section('const troopStats=','const rankPower=')+
 section('const armyTypes=','const factionOf=')+
 'return {UT,buildingsByNation,deposits,armyTypes,specialist};')();
fs.writeFileSync('realtime/realm-rules.json',JSON.stringify(rules));


const nav=fs.readFileSync('navigation.js','utf8');
const layout=Function(section('const TW =','let terrain=')+section('const PLAYER_BASE','// ==================== DOM')+
 'return {WORLD_W,WORLD_H,PLAYER_BASE,ENEMY_BASE,RESOURCE_NODES,TW,TH}')();
layout.posts=Function('WORLD_W','WORLD_H',section('const fieldKinds=','const supplied=')+'return frontier();')(layout.WORLD_W,layout.WORLD_H);
fs.writeFileSync('realtime/valley.cjs',nav+'\nmodule.exports={riverValley,battlefieldNav,layout:'+JSON.stringify(layout)+'};\n');
