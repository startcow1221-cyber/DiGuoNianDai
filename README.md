# 帝国战争

战国七雄（秦、楚、齐、燕、赵、魏、韩）和汉朝、宋朝可玩，正在加到 13 国。国家资料在 nations 文件夹，写法见 [国家资料怎么写](nations/说明.md)。美术制作见 [新国家制作说明](帝国战争原创工坊/新国家制作说明.md)。新工作从最新 main 建分支，已有分支请保留历史，先对比再合并。工坊协作仅提交约定的原创工坊内容，交付方式以此处为准。正式更新遵循 [开发日志](开发日志.md) 与 AGENTS.md。

## 本地运行

在仓库根目录运行 `python duo-server.py`，用浏览器访问 http://127.0.0.1:18767/ 试玩单机。联机还需在 realtime 目录运行 `npm install` 和 `npm start`，并将同源 /duo/live 通过支持 WebSocket 的反向代理指向本机 18769 端口，其余请求转到 18767。只启动静态页面不能联机。

## 构建与验证

使用 Node.js 24。人物源模块更新后先运行 `node 帝国战争原创工坊/build.cjs`。在根目录运行 `node bundle.cjs` 生成角色绘制代码、联机规则和横屏试玩文件。把工坊里的国家放进游戏用 `node 帝国战争原创工坊/放进游戏.cjs <代号>`，写好 `nations/<代号>.js` 后运行 `node 帝国战争原创工坊/登记国家.cjs`，会自动登记到网页和发布清单。安装 sharp 后运行 `node build-mobile.cjs` 生成 mobile 目录。运行 `node realm-orders-test.cjs` 和 `node realm-valley-test.cjs` 检查两张地图的指令。
