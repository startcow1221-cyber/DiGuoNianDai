// 从各国资料生成 规则一览.md。改过数值后运行：node nations/生成规则一览.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),dir=__dirname;
const files=[...fs.readFileSync(path.join(dir,'..','index.html'),'utf8').matchAll(/<script src="nations\/([\w-]+\.js)"/g)].map(m=>m[1]);
const {Troops,Structures,Nations,common}=vm.runInNewContext(files.map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+'\n;({Troops,Structures,Nations,common:commonTroops})');
const pct=x=>(x>1?'+':'')+Math.round((x-1)*100)+'%',who=w=>(Array.isArray(w)?w:[w||'all']).map(k=>({all:'全军',foot:'近战步兵',horse:'骑兵',ranged:'远程',siege:'攻城器',bow:'弓类',bolt:'弩类',gun:'火铳',fort:'城防'})[k]||null).map((v,i)=>v||(Array.isArray(w)?w[i]:w)).join('、');
let out='# 各国规则一览\n\n由 `生成规则一览.cjs` 从各国资料自动生成，不要手改。想改数值，改 `nations/<代号>.js`，写法见 [国家资料怎么写](说明.md)。\n\n公用兵种（盾兵、弓手、骑兵等）各国数值相同。二、三级的攻击和生命是一级的 2、4 倍，护甲是 1.5、3 倍。\n';
for(const n of Object.values(Nations)){
 const name=k=>n.unitNames[k]||k,b=n.bonus,gifts=[];
 for(const [k,t] of [['hp','生命'],['hit','伤害'],['speed','移速']])if(b[k])gifts.push((who(b[k].who).split('、').map(name).join('、'))+t+' '+pct(b[k].x));
 if(b.buildSpeed)gifts.push('施工 '+pct(b.buildSpeed));if(b.gather)gifts.push('采集 '+pct(b.gather));if(b.fort)gifts.push('城防生命 '+pct(b.fort));
 if(n.formation)gifts.push('近战步兵靠拢时受伤 '+pct(n.formation));if(n.woods)gifts.push('树林中伤害 '+pct(n.woods.hit)+'、受伤 '+pct(n.woods.guard)+'，可伏击');if(n.skirmish)gifts.push('骑射射完后退');
 out+='\n## '+n.name+'（`'+n.id+'`）\n\n'+n.help+'\n\n**本国特长**：'+(gifts.join('；')||'无')+'\n\n| 专属兵 | 特点 | 生命 | 攻击 | 射程 | 移速 | 护甲 | 人口 | 金/粮 |\n|---|---|---|---|---|---|---|---|---|\n';
 for(const k of n.troops.filter(k=>!common.includes(k)&&k!=='siege')){const t=Troops[k];out+='| '+name(k)+' `'+k+'` | '+t.trait+' | '+[t.hp,t.dmg||'辅助',t.range,t.speed,t.armor,t.pop,t.cost.gold+'/'+(t.cost.food||0)].join(' | ')+' |\n'}
 out+='\n| 特色建筑 | 效果 |\n|---|---|\n';
 for(const k of Object.keys(Structures))if(n.buildings[k].desc!==Structures[k].desc)out+='| '+n.buildings[k].name+' | '+n.buildings[k].desc+' |\n';
 out+='\n科技：**'+n.tech.atk.name+'**（'+n.tech.atk.desc+'）、**'+n.tech.def.name+'**（'+n.tech.def.desc+'）。战役：'+n.campaign.join('、')+'，对阵'+Nations[n.foe].name+'。\n';
}
fs.writeFileSync(path.join(dir,'规则一览.md'),out);console.log('规则一览.md 已更新，共 '+Object.keys(Nations).length+' 国');
