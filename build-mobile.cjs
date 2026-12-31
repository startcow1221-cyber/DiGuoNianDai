/* Build a self-contained static release. Originals remain available for editing. */
const fs=require('node:fs'),crypto=require('node:crypto'),sharp=require('sharp');
require('./build-solo.cjs');
const dir='mobile';
fs.mkdirSync(dir+'/static',{recursive:true});
function emit(name,ext,bytes){
 const hash=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16);
 const path='static/'+name+'.'+hash+'.'+ext;
 fs.writeFileSync(dir+'/'+path,bytes);
 return path;
}
(async()=>{
 // 公用图一包，每国一包，开局只下载对战两国的。
 const files=fs.readFileSync('duo-files.txt','utf8').trim().split(/\r?\n/).filter(f=>/^assets\/(kingdoms|dynasties)\//.test(f)||/^assets\/buildings\/(goldmine|granary|grainvault|academy|house|beacon)\.png$/.test(f));
 const packs={};let total=0;
 for(const file of files){
   const key=file.split('/').pop().replace('.png',''),pack=packs[file.includes('/buildings/')?'shared':key.split('-')[0]]??={sizes:{},parts:[]};
   const im=sharp(file);total+=fs.statSync(file).size;
   // Cap neutral map decorations only. Preserve full faction silhouettes and transparency.
   if(file.includes('/buildings/'))im.resize(480,480,{fit:'inside',withoutEnlargement:true});
   const bytes=await im.webp({quality:88,alphaQuality:98,effort:5,smartSubsample:true}).toBuffer();
   if(pack.sizes[key])throw Error(key);
   pack.sizes[key]=bytes.length;pack.parts.push(bytes);
 }
 const art={};let packed=0;
 for(const [id,{sizes,parts}] of Object.entries(packs)){
   if(parts.length!==(id==='shared'?6:20))throw Error('unexpected art count '+id+' '+parts.length);
   const data=Buffer.concat([Buffer.from(JSON.stringify(sizes)+'\n'),...parts]);packed+=data.length;
   art[id]=emit('art-'+id,'bin',data);
 }
 const scoreFiles=Object.fromEntries(['valley','melee'].map(k=>[k,emit(k,'mp3',fs.readFileSync('assets/audio/'+k+'.mp3'))]));
 let html=fs.readFileSync('index.html','utf8');
 const scripts=[],styles=[];
 html=html.replace(/<script src="((?:(?:nations|realtime)\/)?[\w-]+\.js)(?:\?[^"]*)?"><\/script>/g,(_,file)=>{scripts.push(file);return ''})
 .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g,(_,file)=>{styles.push(file);return ''});
if(scripts.filter(f=>!f.startsWith('nations/')).length!==19||styles.length!==2)throw Error('check page dependencies');
 const script=emit('game','js',scripts.map(f=>fs.readFileSync(f,'utf8')).join('\n;\n'));
 const css=emit('style','css',styles.map(f=>fs.readFileSync(f,'utf8')).join('\n'));
 html=html.replace('</head>',`<link rel="stylesheet" href="${css}"><script defer src="${script}" onerror="document.addEventListener('DOMContentLoaded',()=>{document.getElementById('artProgress').textContent='下载失败，请刷新重试'})"></script>
<script>window.scoreFiles=${JSON.stringify(scoreFiles)};window.artPacks=${JSON.stringify(art)}</script></head>`);
 fs.writeFileSync(dir+'/index.html',html);
 console.log({total,packed,script,css,art});
})().catch(e=>{console.error(e);process.exitCode=1});
