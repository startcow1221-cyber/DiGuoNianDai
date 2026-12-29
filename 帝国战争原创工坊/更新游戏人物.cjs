// 在仓库里运行：node 帝国战争原创工坊/更新游戏人物.cjs
// 用工坊源码重新生成游戏的 battle-art.js。改过人物，或加了新国家的 js 之后运行一次。国家按 国家顺序.json 排列。
// 不改 game.js、index.html 和建筑图。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const nations=JSON.parse(fs.readFileSync(path.join(__dirname,'国家顺序.json'),'utf8')).filter(n=>fs.existsSync(path.join(__dirname,n+'.js')));
const target=path.join(__dirname,'..','battle-art.js'),read=f=>fs.readFileSync(f,'utf8');

// 先在内存里拼好并检查，确认没问题再写文件。
const old=read(target),mark='const models=new Map(roster',cut=old.indexOf(mark);
if(!old.startsWith('const BattleArt=(()=>{')||cut<0||old.indexOf(mark,cut+1)>=0)
 throw Error('battle-art.js 的结构和预期不同，没有改动任何文件。');
const source=['portrait',...nations].map(n=>read(path.join(__dirname,n+'.js'))).join('\n');
const next='const BattleArt=(()=>{\n'+source+'\n'+old.slice(cut);
new vm.Script(next,{filename:'battle-art.js'});
fs.writeFileSync(target,next);
console.log('完成：battle-art.js 已更新，共 '+nations.length+' 国。');
