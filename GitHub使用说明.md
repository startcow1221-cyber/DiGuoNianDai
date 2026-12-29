# GitHub 使用说明（写给第一次用的人）

不用全部看完。**只想下载游戏，看第一节就够了。**

## 先认识四个词

| 词 | 意思 |
|---|---|
| 仓库 Repository | 放在网上的项目文件夹，就是这个 `DiGuoNianDai` |
| 分支 Branch | 同一个项目的不同版本，互不影响 |
| 提交 Commit | 存一次档，以后可以退回来 |
| 合并 Merge | 把一个分支的改动并进另一个分支 |

现在只看两个分支：
- **`main`**：正式版。
- **`thirteen-nations`**：13 国版。战国七雄加汉、唐、宋、元、明、清，都能玩。合并以后，`main` 就和它一样。

`qi-nation` 和 `zhao-nation` 是早期的旧版本，内容已经全部包含在 13 国版里，不用再看。

## 一、最简单：直接下载

1. 点这个链接，会自动下载压缩包：
   <https://github.com/startcow1221-cyber/DiGuoNianDai/archive/refs/heads/thirteen-nations.zip>
2. 解压。
3. 打开里面的 `帝国战争原创工坊` 文件夹，双击：
   - `帝国战争原创人物工坊.html`：看人物、动作，换军服颜色
   - `建筑工作台.html`：看建筑和七种状态
4. 想玩游戏，双击最外层的 `index.html`。各国的兵种、建筑和数值见 `nations` 文件夹里的 `规则一览.md`。想改数值，看同一文件夹的 `说明.md`。

> **重要**：如果你电脑上的游戏比 GitHub 上的新，不要用下载的文件整个覆盖。先备份，只把 `帝国战争原创工坊` 这个文件夹拿过去。如果你自己也改过工坊，让 AI 帮你合并，不要直接替换。

## 二、在网页上看改了什么

1. 打开 <https://github.com/startcow1221-cyber/DiGuoNianDai>
2. 点左上方写着 `main` 的按钮，选 `thirteen-nations`，看到的就是 13 国版。
3. 想看具体改动，打开 <https://github.com/startcow1221-cyber/DiGuoNianDai/compare/main...thirteen-nations>。绿色是新增，红色是删掉的。

## 三、满意了，合并到正式版

正式版加了保护：每次合并都要另一个人先点同意。收到合并申请后，仓库主人这样做：

1. 登录你的 GitHub 账号，打开 <https://github.com/startcow1221-cyber/DiGuoNianDai/pulls>，点标题里写着“13 国”的那一条。
2. 点上方的 **Files changed**，再点右上角绿色的 **Review changes**（有的页面写 **Submit review**）。
3. 选 **Approve**，点 **Submit review**。
4. 回到第一页，点 **Merge pull request**，再点 **Confirm merge**。出现紫色的 **Merged** 就成功了。

以后有新改动，先提一个新的合并申请，再按同样的步骤做。

如果提示 **This branch has conflicts**，说明两边改了同一个地方。先别点，把页面截图发给协作者或 AI 处理。

合并错了也不怕：在同一个页面点 **Revert**，按提示再合并一次，就能退回去。

## 四、以后经常要用：装 GitHub Desktop

不用记命令，适合长期使用。

**第一次设置**
1. 到 <https://desktop.github.com> 下载安装，登录你的账号。
2. 选 **File → Clone repository**，找到 `DiGuoNianDai`，选一个新的空文件夹，点 **Clone**。
3. 你原来的游戏文件夹先留着当备份，不要删。

**拿到别人的最新改动**
1. 上方 **Current branch** 选你要的分支。
2. 点 **Fetch origin**，如果按钮变成 **Pull origin**，再点一下。

**上传你自己的改动**
1. 改完文件回到 GitHub Desktop，左边会列出改过的文件。
2. 左下角 Summary 写一句改了什么，例如“调整齐国数值”。
3. 点 **Commit to …**，再点上方的 **Push origin**。

只点 Commit 只存在你电脑上，**点了 Push 别人才看得到**。

## 五、让 AI 帮你做

你用的 AI 编程助手也会操作 GitHub，直接用中文说就行。例如：

> 请从 GitHub 获取 startcow1221-cyber/DiGuoNianDai 的 thirteen-nations 分支。我电脑上的游戏可能更新，先备份，对比两边的不同，再把 13 国合并进来，不要覆盖我的新功能。先读 AGENTS.md 和 开发日志.md 开头的必读。做完告诉我改了哪些文件，先不要上传。

> 请把我刚才的改动提交并上传到 GitHub，上传前先告诉我会传哪些文件。

## 六、几条习惯

- **这个仓库是公开的，任何人都能看到。** 不要上传密码、密钥、服务器地址、私人照片和聊天记录。
- 大改之前先存一次档（Commit），或者复制一份文件夹。
- 两个人不要同时改同一个文件，开工前先说一声。
- 新功能放在新分支里做，没问题了再合并到 `main`。
- 看不懂的红字提示先别乱点，截图问人。

## 常见问题

**点了网页上的分支，电脑里的文件怎么没变？**
网页和电脑是分开的，要下载，或者在 GitHub Desktop 里点 Pull origin。

**游戏里为什么没有新国家？**
打开的多半是旧文件夹。按第一节重新下载，双击最外层的 `index.html`，开始界面右下角有 13 个国家可以选。

**人物工坊里看不到某一国？**
在兵种册里点那一国的名字，例如“唐军”。建筑工作台里每个类别都有各国的那一座。

**多人房间为什么只能选秦国、楚国？**
2 到 8 人的房间由服务器单独计算，目前只会算秦、楚两国。单机、好友一对一和战役，13 国都能选。
