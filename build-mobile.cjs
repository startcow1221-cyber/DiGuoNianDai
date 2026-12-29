/* Build a self-contained static release. Originals remain available for editing. */
const fs=require('node:fs'),crypto=require('node:crypto'),sharp=require('sharp');
const dir='mobile';
fs.mkdirSync(dir+'/static',{recursive:true});
function emit(name,ext,bytes){
 const hash=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16);
 const path='static/'+name+'.'+hash+'.'+ext;
 fs.writeFileSync(dir+'/'+path,bytes);
 return path;
}
(async()=>{
 const files=fs.readFileSync('duo-files.txt','utf8').trim().split(/\r?\n/).filter(f=>/^assets\/(kingdoms|dynasties)\//.test(f)||/^assets\/buildings\/(goldmine|granary|grainvault|academy|house|beacon)\.png$/.test(f));
 const parts=[],sizes={};let total=0;
 for(const file of files){
   const key=file.split('/').pop().replace('.png','');
   const im=sharp(file);total+=fs.statSync(file).size;
   // Cap neutral map decorations only. Preserve full faction silhouettes and transparency.
   if(file.includes('/buildings/'))im.resize(480,480,{fit:'inside',withoutEnlargement:true});
   const bytes=await im.webp({quality:88,alphaQuality:98,effort:5,smartSubsample:true}).toBuffer();
   if(sizes[key])throw Error(key);
   sizes[key]=bytes.length;parts.push(bytes);
 }
 if(parts.length!==46)throw Error('unexpected art count');
 const pack=Buffer.concat([Buffer.from(JSON.stringify(sizes)+'\n'),...parts]);
 const art=emit('art','bin',pack);
 let html=fs.readFileSync('index.html','utf8');
 const scripts=[],styles=[];
 html=html.replace(/<script src="([\w-]+\.js)(?:\?[^"]*)?"><\/script>/g,(_,file)=>{scripts.push(file);return ''})
 .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g,(_,file)=>{styles.push(file);return ''});
if(scripts.length!==6||styles.length!==2)throw Error('check page dependencies');
 const script=emit('game','js',scripts.map(f=>fs.readFileSync(f,'utf8')).join('\n;\n'));
 const css=emit('style','css',styles.map(f=>fs.readFileSync(f,'utf8')).join('\n'));
 html=html.replace('</head>',`<link rel="stylesheet" href="${css}"><script defer src="${script}" onerror="document.addEventListener('DOMContentLoaded',()=>{document.getElementById('artProgress').textContent='下载失败，请刷新重试'})"></script>
<link id="artPack" rel="preload" href="${art}" as="fetch" crossorigin="anonymous" fetchpriority="low"></head>`);
 fs.writeFileSync(dir+'/index.html',html);
 console.log({total,packed:pack.length,script,css,art});
})().catch(e=>{console.error(e);process.exitCode=1});
