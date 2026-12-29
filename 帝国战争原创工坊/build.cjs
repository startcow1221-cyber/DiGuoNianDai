// 生成两个离线网页：帝国战争原创人物工坊.html、建筑工作台.html。
// 国家按 国家顺序.json 排列。有 <国家>.js 就收入人物，有 建筑源码/<国家>.js 就收入建筑，不用改这个文件。
const fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,p),"utf8");
const has=p=>fs.existsSync(path.join(__dirname,p));
const order=JSON.parse(read("国家顺序.json"));
const join=files=>files.map(read).join("\n");
const people=order.filter(n=>has(n+".js")),buildings=order.filter(n=>has("建筑源码/"+n+".js"));
const code=join(["portrait",...people,"workshop"].map(n=>n+".js"));
fs.writeFileSync(path.join(__dirname,"帝国战争原创人物工坊.html"),
 read("shell.html").replace("/*STYLE*/",()=>read("layout.css")).replace("/*CODE*/",()=>code));
const site=join(["core","classic",...buildings,"main"].map(n=>"建筑源码/"+n+".js"));
fs.writeFileSync(path.join(__dirname,"建筑工作台.html"),read("建筑源码/shell.html").replace("/*CODE*/",()=>site));
console.log("人物："+people.join(" ")+"\n建筑：qin chu "+buildings.join(" "));
