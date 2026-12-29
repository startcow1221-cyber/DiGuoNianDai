// 把写好的国家登记进网页和发布清单。用法：node 帝国战争原创工坊/登记国家.cjs
// 有 nations/<代号>.js 的国家按 国家顺序.json 排进 index.html；duo-files.txt 补上新图和新资料。
const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),at=f=>path.join(root,f);
const order=JSON.parse(fs.readFileSync(path.join(__dirname,'国家顺序.json'),'utf8')).filter(n=>fs.existsSync(at('nations/'+n+'.js')));
const html=fs.readFileSync(at('index.html'),'utf8'),all=/(?:<script src="nations\/[\w-]+\.js"><\/script>\r?\n?)+/,eol=html.includes('\r\n')?'\r\n':'\n';
if(!all.test(html))throw Error('index.html 里找不到国家资料');
fs.writeFileSync(at('index.html'),html.replace(all,['common',...order].map(n=>'<script src="nations/'+n+'.js"></script>'+eol).join('')));
const raw=fs.readFileSync(at('duo-files.txt'),'utf8'),e=raw.includes('\r\n')?'\r\n':'\n',list=new Set(raw.trim().split(/\r?\n/));
for(const n of order){for(const f of fs.readdirSync(at('assets/kingdoms')))if(f.startsWith(n+'-'))list.add('assets/kingdoms/'+f);list.add('assets/dynasties/'+n+'-catapult.png');list.add('nations/'+n+'.js')}
list.add('nations/common.js');
const missing=[...list].filter(f=>!fs.existsSync(at(f)));if(missing.length)throw Error('缺文件：'+missing.join('、'));
fs.writeFileSync(at('duo-files.txt'),[...list].sort((a,b)=>a.startsWith('assets')===b.startsWith('assets')?(a<b?-1:1):a.startsWith('assets')?-1:1).join(e)+e);
console.log('已登记：'+order.join(' ')+'，发布清单 '+list.size+' 个文件');
