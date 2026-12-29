// 从原创工坊生成本地离线绘制模块，不依赖网络、外部图集或运行中的编辑器。
// 国家按 国家顺序.json 排列，有 <代号>.js 就收入。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const shop=path.join(__dirname,'帝国战争原创工坊'),read=f=>fs.readFileSync(path.join(shop,f),'utf8');
const nations=JSON.parse(read('国家顺序.json')).filter(n=>fs.existsSync(path.join(shop,n+'.js')));
const boxes=fs.existsSync(path.join(shop,'人物边界.json'))?read('人物边界.json').trim():'{}';
const code='const BattleArt=(()=>{\n'+['portrait',...nations].map(n=>read(n+'.js')).join('\n')+'\nconst boxes='+boxes+';\n'+
 fs.readFileSync(path.join(__dirname,'sprite-cache.js'),'utf8')+'\n})();';
new vm.Script(code,{filename:'battle-art.js'});
fs.writeFileSync(path.join(__dirname,'battle-art.js'),code);
console.log('battle-art.js 已更新，共 '+nations.length+' 国');
