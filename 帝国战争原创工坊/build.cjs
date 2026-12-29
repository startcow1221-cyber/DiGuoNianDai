const fs=require("node:fs");
const read=p=>fs.readFileSync(__dirname+"/"+p,"utf8");
const output=read("shell.html").replace("/*STYLE*/",()=>read("layout.css")).replace("/*CODE*/",()=>read("portrait.js")+"\n"+read("qin.js")+"\n"+read("chu.js")+"\n"+read("workshop.js"));
fs.writeFileSync(__dirname+"/帝国战争原创人物工坊.html",output);
