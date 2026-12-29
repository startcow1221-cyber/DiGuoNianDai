const fs=require("node:fs");
const read=p=>fs.readFileSync(__dirname+"/"+p,"utf8");
const modules=["qin","chu","qi","zhao"];
const code=["portrait",...modules,"workshop"].map(file=>read(file+".js")).join("\n");
const output=read("shell.html").replace("/*STYLE*/",()=>read("layout.css")).replace("/*CODE*/",()=>code);
fs.writeFileSync(__dirname+"/帝国战争原创人物工坊.html",output);
