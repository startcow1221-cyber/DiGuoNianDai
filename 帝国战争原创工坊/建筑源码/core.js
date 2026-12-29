// 建筑工坊公用部分：类别、国家登记和基本画笔。
const $=id=>document.getElementById(id);
// 老版本的数字键只在迁移时使用，顺序永久冻结。
const legacyKeys=["hq", "barracks", "house", "grainvault", "goldvault", "vault", "logistics", "rangeCamp", "stable", "workshop", "guild", "academy", "wall", "gate", "tower", "ballista", "beacon", "barricade", "trap"];
const categories={"hq": "王宫", "barracks": "兵营", "house": "民居", "grainvault": "粮仓", "goldvault": "金库", "vault": "生产", "logistics": "后勤", "rangeCamp": "远射", "stable": "马厩", "workshop": "工坊", "guild": "行会", "academy": "学术", "wall": "城墙", "gate": "城门", "tower": "箭楼", "ballista": "弩台", "beacon": "警戒", "barricade": "拒马", "trap": "陷阱"};
// 每个国家的画稿放在自己的文件里，用 registerRealm 登记。
// straw：默认用茅草屋面的类别。options：各类别实际参与绘制的参数。ownStages：自己绘制七种状态。
const realms={};
function registerRealm(id,config){
 if(realms[id])throw Error('重复国家 '+id);
 if(config.ownStages)for(const key of Object.keys(categories))if(!config.labels[key]||!config.options?.[key])throw Error(id+' 缺少建筑 '+key);
 realms[id]=config
}
let c,o,chu;
const ink='#362116',gold='#e6b767';
function tint(col,n){return '#'+col.slice(1).match(/../g).map(x=>Math.min(255,Math.max(0,parseInt(x,16)+n)).toString(16).padStart(2,'0')).join('')}
function path(pts,fill,stroke=ink,w=1.6){c.beginPath();for(const p of pts)c.lineTo(...p);if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function line(a,b,x,y,col=ink,w=1){path([[a,b],[x,y]],null,col,w)}
function box(x,y,w,h,col,s=ink){path([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,s)}
function dot(x,y,r,col,h=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fill()}
function local(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,Math.abs(s));fn();c.restore()}
function both(fn){for(const sign of [-1,1])local(0,0,sign,fn)}
