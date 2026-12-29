// 从原创工坊生成本地离线绘制模块，不依赖网络、外部图集或运行中的编辑器。
const fs=require('node:fs');
const parts=['portrait.js','qin.js','chu.js'].map(k=>fs.readFileSync('帝国战争原创工坊/'+k,'utf8'));
fs.writeFileSync('battle-art.js','const BattleArt=(()=>{\n'+parts.join('\n')+'\n'+fs.readFileSync('sprite-cache.js','utf8')+'\n})();');
