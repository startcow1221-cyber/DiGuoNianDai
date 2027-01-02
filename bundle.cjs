const fs=require("node:fs");
const read=file=>fs.readFileSync(file,"utf8");
require("./battle-art.cjs");
require("./build-realm.cjs");
const images={};
for(const dir of ["assets/buildings","assets/dynasties","assets/kingdoms"]){
  for(const file of fs.readdirSync(dir).filter(f=>!f.startsWith("herohall")&&f.endsWith(".png"))){
    if(dir.endsWith("dynasties")&&!file.endsWith("-catapult.png"))continue;
    if(dir.endsWith("buildings")&&!/^(goldmine|granary|grainvault|academy|house|beacon)\.png$/.test(file))continue;
    const key=dir+"/"+file;
    images[key]="data:image/png;base64,"+fs.readFileSync(key).toString("base64");
  }
}
const html=read("index.html")
.replace(/<script src="(nations\/[\w-]+\.js)"><\/script>/g,(_,f)=>"<script>"+read(f)+"</script>")
.replace('<link rel="stylesheet" href="command-scroll.css">',()=>"<style>"+read("command-scroll.css")+"</style>")
.replace('<script src="war-ui.js"></script>',()=>"<script>"+read("war-ui.js")+"</script>")
.replace(/<script src="(realtime\/(?:cavalry|morale|formation|march-controller)\.js)"><\/script>/g,(_,f)=>"<script>"+read(f)+"</script>")
.replace('<script src="realm.js"></script>',()=>"<script>"+read("realm.js")+"</script>")
.replace('<script src="realtime/pass.js"></script>',()=>"<script>"+read("realtime/pass.js")+"</script>")
.replace('<script src="realtime/seven.js"></script>',()=>"<script>"+read("realtime/seven.js")+"</script>")
.replace('<script src="tiger-art.js"></script>',()=>"<script>"+read("tiger-art.js")+"</script>")
.replace('<script src="seven-art.js"></script>',()=>"<script>"+read("seven-art.js")+"</script>")
.replace('<script src="ground-renderer.js"></script>',()=>"<script>"+read("ground-renderer.js")+"</script>")
.replace('<script src="valley.js"></script>',()=>"<script>"+read("valley.js")+"</script>")
.replace(/<script src="battle-art\.js(?:\?[^"]*)?"><\/script>/,()=>"<script>"+read("battle-art.js")+"</script>")
.replace('<link rel="stylesheet" href="landscape.css">',()=>"<style>"+read("landscape.css")+"</style>")
.replace(/<script src="navigation\.js(?:\?[^"]*)?"><\/script>/,()=>"<script>"+read("navigation.js")+"</script>")
.replace(/<script src="game\.js(?:\?[^"]*)?"><\/script>/,()=>"<script>const embeddedAssets="+JSON.stringify(images)+";\n"+read("game.js").replace("im.src=url;","im.src=embeddedAssets[url];")+"</script>");
fs.writeFileSync("帝国战争-横屏试玩.html",html);
