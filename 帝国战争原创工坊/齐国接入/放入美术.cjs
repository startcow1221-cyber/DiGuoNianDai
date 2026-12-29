// 在仓库里运行：node 帝国战争原创工坊/齐国接入/放入美术.cjs
// 1. 把 19 张齐国建筑图放进 assets/kingdoms
// 2. 用工坊源码重新生成 battle-art.js，加入齐国 48 套人物
// 不改 game.js 和 index.html。那两处见同目录的 game参考改动.patch。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const workshop=path.join(__dirname,'..'),game=path.join(workshop,'..');
const at=(...p)=>path.join(game,...p),read=f=>fs.readFileSync(f,'utf8');

// 先在内存里拼好并检查，确认没问题再写文件。
const target=at('battle-art.js'),old=read(target);
const mark='const models=new Map(roster',cut=old.indexOf(mark);
if(!old.startsWith('const BattleArt=(()=>{')||cut<0||old.indexOf(mark,cut+1)>=0)
 throw Error('battle-art.js 的结构和预期不同，没有改动任何文件。请让主开发者手动合并。');
const source=['portrait','qin','chu','qi'].map(n=>read(path.join(workshop,n+'.js'))).join('\n');
const next='const BattleArt=(()=>{\n'+source+'\n'+old.slice(cut);
new vm.Script(next,{filename:'battle-art.js'});

const images=fs.readdirSync(path.join(__dirname,'建筑图')).filter(f=>/^qi-\w+\.png$/.test(f));
if(images.length!==19)throw Error('建筑图应有 19 张，现在是 '+images.length+' 张，没有改动任何文件。');
for(const f of images)fs.copyFileSync(path.join(__dirname,'建筑图',f),at('assets','kingdoms',f));

// 齐国投石车还没画。先借用秦国的图占位，已有正式图时不覆盖。
const siege=at('assets','dynasties','qi-catapult.png');
const borrowed=!fs.existsSync(siege);
if(borrowed)fs.copyFileSync(at('assets','dynasties','qin-catapult.png'),siege);
fs.writeFileSync(target,next);
console.log('完成：19 张建筑图，battle-art.js 已加入齐国。'+(borrowed?'投石车暂用秦国图占位。':''));
