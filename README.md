[![Joke Lin · 个人研究档案，进入网站](assets/archive-cover.svg)](https://jokeslin.github.io/)

<p align="center">
  <a href="https://jokeslin.github.io/content/resume/"><b>关于我</b></a>&ensp;／&ensp;<a href="https://jokeslin.github.io/content/works/"><b>作品展馆</b></a>&ensp;／&ensp;<a href="https://jokeslin.github.io/content/lab/"><b>研究所</b></a>&ensp;／&ensp;<a href="https://jokeslin.github.io/content/studio/"><b>创作档案</b></a>
</p>

> ### 两个入口，同一份内容
> - **原站 · GitHub Pages**：https://jokeslin.github.io/ —— 海外访问、原始仓库与长期归档
> - **国内镜像 · Netlify**：https://jokeslin.netlify.app/ —— 国内网络无需代理、直连访问
>
> 两边由同一份仓库在每次 `git push` 后自动更新，内页一一对应：把链接里的 `jokeslin.github.io` 换成 `jokeslin.netlify.app` 就是镜像的同一页。**给国内朋友分享请用镜像地址，海外访问或引用归档请用原站地址。**

我在乡村长大。做调研，跟农户聊一季的收成。拍短片，跟着一块蓝布走进书峰乡。回到食堂，我还想弄清楚，群里那句「马上到」究竟要等多久？

**[进入原站 ↗](https://jokeslin.github.io/)**　　**[进入国内镜像 ↗](https://jokeslin.netlify.app/)**　　[▶ 网站概念片 · 01:30](https://jokeslin.github.io/content/works/#visit)

## 站点全貌　`FIELD ARCHIVE AT A GLANCE`

一个零构建的静态个人档案站：**14 个正式页面 + 5 个已发布交互原型**，HTML、CSS 与原生 JavaScript 写成界面，JSON 存放文章与作品数据。

打开首页，先遇到的是「**林间电台**」开场（首次进站时在对话框里选一位关系、读一段回信；也可以随时点「自由参观 ↗」跳过）。进入后是**四张可切换的封面**——「Joke Lin，从乡村出发」「循光入林」「“马上到”到底有多久？」「研究生哪有不疯的」——支持点击、键盘方向键和手机滑动切换。再往下是档案索引 `01 关于我 / 02 作品展馆 / 03 研究所 / 04 创作档案`、一段自述与精选阅读；顶部栏有福州时间、概念片入口、正式履历和全站氛围音按钮。

### 页面地图

| 索引 | 页面 | 路径 | 里面有什么 |
| :-- | :-- | :-- | :-- |
| 首页 | FIELD ARCHIVE | `/` | 林间电台开场、四张封面、四项索引、自述与精选阅读、全站 BGM 与动效开关、404 页面 |
| 01 | [关于我 · 个人档案](https://jokeslin.github.io/content/resume/) | `/content/resume/` | 简介、县域产业研究与休闲农业研究兴趣、两项研究、三段实践、开源项目、技能与证书、爱好；加 `?mode=formal` 切换正式学术模式，支持打印为 PDF |
| 02 | [作品展馆](https://jokeslin.github.io/content/works/) | `/content/works/` | 概念片《访问：JOKE LIN》`01:30`、非正常现象研究所、开源工具与工作流（`micloud-finder`、`QuickBar`、`yousong-cut`、舟味 PV 设计参考手册）、两篇田野档案《乡镇产业「十五五」规划》《从农户访谈到县域调研报告》，含「能把这句话写进报告吗？」证据核对小交互 |
| 03 | [非正常现象研究所](https://jokeslin.github.io/content/lab/) | `/content/lab/` | 创刊号 `VOL. 01`：六集幽默短片与六篇虚构调查报告，总时长 `02:18.5`；站内自托管 `.mp4` 与中文 `.vtt` 字幕、系列播放器、实验记录与图表；支持 `#film/条目ID` 与 `#条目ID` 深链 |
| 04 | [创作档案](https://jokeslin.github.io/content/studio/) | `/content/studio/` | 《研究生哪有不疯的》第一季入口、短视频《token果小收获》`00:08`、可循环的背景乐展示、案头工具选录，以及研究笔记 / 书签索引入口 |
| 展览 | [循光入林 · 导演档案](https://jokeslin.github.io/content/film/) | `/content/film/` | 《明日方舟》× 福建农林大学 2026 招新 PV · 非官方同人短片；`DIRECTOR'S FILE / 02′03″`，放映厅（B 站原片嵌入/跳转）、分镜对照、剪辑手记 |
| 展览 | [林间影时 · 导演档案](https://jokeslin.github.io/content/forest-hour/) | `/content/forest-hour/` | 《明日方舟》× 福建农林大学 90 周年 ×《Persona 3 Reload》三方联动概念 PV · EP.01；`00′32″`，放映厅、实拍与重绘对照、六轮重构、声画节拍 |
| 展览 | [书峰青黛记](https://jokeslin.github.io/content/indigo/) | `/content/indigo/` | 福建仙游书峰乡田野短片 `03:48`（小组作品，剪辑：山有木兮木有松）与剪辑手记；全片色谱（每秒取一帧压成一线，可拖动或点时间码跳转，含 00:00 / 00:49 / 00:59 / 01:00 / 02:14 / 02:15 / 02:23 / 03:10 等定位点）、片外器物、B 站原片链接 |
| 小说 | [今天不喝 · 作品主页](https://jokeslin.github.io/content/worlds/) | `/content/worlds/` | 《研究生哪有不疯的》第一季的世界书：南方某农业大学「今天不喝」群、人物与关系（「群里群外」可点名字看谁和谁一桌）、订座单、群公告、五件群文件、第一季目录 |
| 小说 | [研究生哪有不疯的 · 在线阅读器](https://jokeslin.github.io/content/novel/) | `/content/novel/` | 第一季 12 篇独立故事全文，约 2.9 万字，人物表与篇目目录；支持分享/复制当前篇链接（如 `#s1/01`） |
| 笔记 | [研究笔记](https://jokeslin.github.io/content/blog/) | `/content/blog/` | 4 篇长文与分类：多 Agent 影像复盘《用多 Agent 36 小时写代码“渲染”出〈循光入林〉》、县乡数据清洗实录、给 AI 助手立规矩、重看《书峰青黛记》的一段问答 |
| 工具 | [书签索引](https://jokeslin.github.io/content/bookmarks/) | `/content/bookmarks/` | 11 个分类、57 条常用站点书签（常用工具、AI 工具、论文与学术、校园教育、考研与统计数据、电商外贸、网盘存储、效率与技术、游戏工具、网络测速、知识库与文档）；支持本地增删改与 JSON 导入导出，自定义内容只保存在当前浏览器 `localStorage` |
| 声音 | [声音实验](https://jokeslin.github.io/content/music/) | `/content/music/` | 全站两首可播背景乐《Life of Riley》（Kevin MacLeod，站内 mp3）与实时合成的《林间晴光》（电钢琴与轻弦）的试听与切换说明；`data.json` 另配置了 AI 原创实验辑 3 首曲目（音频直链留空，待接入后显示播放器） |
| 实验 | [今日摄食决策中心](https://jokeslin.github.io/content/meal/) | `/content/meal/` | 趣味午餐决策工具：输入预算上限、最多等待分钟数、饥饿程度、口味、用餐方式与最近吃过的菜，生成一份可分享的摄食报告；内置菜单与价格为示例，自选菜单与历史仅存本机 |

### 交互原型（`preview-*.html`）

正式页面之外，仓库还带着一组探索进站与电台体验的独立原型页，同样随镜像发布：

| 文件 | 页面标题 | 说明 |
| :-- | :-- | :-- |
| [preview-relation.html](https://jokeslin.github.io/preview-relation.html) | 是谁？ · 林间电台 | 首页首次进站的「林间电台」开场由它以 `?entry=1` 载入 iframe |
| [preview-radio.html](https://jokeslin.github.io/preview-radio.html) | 林间电台 | 独立电台页 |
| [preview-gate.html](https://jokeslin.github.io/preview-gate.html) | 你是我的谁 · 高级进场原型 | 进站门禁动效原型 |
| [preview-home.html](https://jokeslin.github.io/preview-home.html) | Joke Lin · 电影感滚动叙事原型 | 首页滚动叙事探索 |
| [preview-seat.html](https://jokeslin.github.io/preview-seat.html) | 你是我的谁 | 座位/关系选择原型 |

> 本地工作区另有一份未跟踪的 `preview-whoami.html` 草稿，未提交、也不会被部署到任何一端。

### 全站统一的阅读体验

- **暖白纸色、墨黑字标、荧光绿定位**的设计系统；全站共享导航、桌面/移动端响应式排版、滚动显现动效，右上角 FX 开关与系统 `prefers-reduced-motion` 偏好共同控制动画。
- 跨页 View Transition 转场、跨页继续播放的全站背景音乐（默认《Life of Riley》，可切《林间晴光》或静音；播放短片时自动暂停、结束后恢复），以及会随首页封面切换的编辑式视觉。
- 404 页面（[404.html](404.html)）同样沿用档案视觉；`robots.txt`、`sitemap.xml`、`.nojekyll` 与每页 `canonical` / Open Graph 元数据齐全。

## 非正常现象研究所　`VOL. 01`

> 十二点整，四位同事同时发来「马上到」。研究员没问还要几分钟，只请他们各拍一张鞋的照片。

**[看全六集 ↗](https://jokeslin.github.io/content/lab/#film)**　　[读创刊号 ↗](https://jokeslin.github.io/content/lab/#papers)　　`02:18.5`

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/lab/#film"><img src="content/lab/stills/arrival.jpg" alt="门口一双穿好的鞋" width="100%"><br><strong>“马上到”到底有多久？</strong></a><br>
      <code>01 / 30s</code><br><a href="https://jokeslin.github.io/content/lab/#arrival">报告 ↗</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/lab/#film/vanish"><img src="content/lab/stills/vanish.jpg" alt="群聊安静后，桌上的手机" width="100%"><br><strong>群里有人吗？</strong></a><br>
      <code>02 / 20s</code><br><a href="https://jokeslin.github.io/content/lab/#vanish">报告 ↗</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/lab/#film/desk"><img src="content/lab/stills/desk.jpg" alt="小刷子扫向键盘缝里的芝麻" width="100%"><br><strong>论文没写，桌子擦完了</strong></a><br>
      <code>03 / 22.5s</code><br><a href="https://jokeslin.github.io/content/lab/#desk">报告 ↗</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/lab/#film/shower"><img src="content/lab/stills/shower.jpg" alt="花洒上最后一滴水" width="100%"><br><strong>刚才我想说什么来着？</strong></a><br>
      <code>04 / 24.5s</code><br><a href="https://jokeslin.github.io/content/lab/#shower">报告 ↗</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/lab/#film/coupon"><img src="content/lab/stills/coupon.jpg" alt="一碗面和刚加的卤蛋" width="100%"><br><strong>为了省六块，我凑了十二块</strong></a><br>
      <code>05 / 24s</code><br><a href="https://jokeslin.github.io/content/lab/#coupon">报告 ↗</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/lab/#film/tomorrow"><img src="content/lab/stills/tomorrow.jpg" alt="黄昏里走上跑道的背影" width="100%"><br><strong>从明天开始</strong></a><br>
      <code>06 / 17.5s</code><br><a href="https://jokeslin.github.io/content/lab/#tomorrow">报告 ↗</a>
    </td>
  </tr>
</table>

点剧照选集，点「报告」查看实验记录和图表。六集均配中文字幕，机构、人物与实验数据均为虚构。

## 作品展馆　`SELECTED FILMS`

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/film/"><img src="assets/film/f31.jpg" alt="光穿过温室与长桥" width="100%"><br><strong>循光入林</strong></a>　<code>02:03</code><br>
      折一座纸桥，把校园装进镜头。
    </td>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/forest-hour/"><img src="assets/forest-hour/poster.jpg" alt="水面上的联动片名" width="100%"><br><strong>林间影时</strong></a>　<code>00:32</code><br>
      六拍时钟，三种画风，一座校园。
    </td>
    <td width="33%" valign="top">
      <a href="https://jokeslin.github.io/content/indigo/"><img src="assets/indigo/hands.jpg" alt="手心的青黛" width="100%"><br><strong>书峰青黛记</strong></a>　<code>03:48</code><br>
      问起一块旧布，看一块新布出缸。
    </td>
  </tr>
</table>

### 继续翻阅

| 馆藏 | 选读 |
| :-- | :-- |
| 田野调查 | [一份乡镇规划是怎样诞生的？](https://jokeslin.github.io/content/works/#planning) · [从农户访谈到县域调研报告](https://jokeslin.github.io/content/works/#fieldwork) |
| 校园小说 | [《研究生哪有不疯的》第一季](https://jokeslin.github.io/content/worlds/) · [从第一篇读起](https://jokeslin.github.io/content/novel/#s1/01) |
| 创作手记 | [研究笔记](https://jokeslin.github.io/content/blog/) · [书签索引](https://jokeslin.github.io/content/bookmarks/) · [声音实验](https://jokeslin.github.io/content/music/) |
| 个人档案 | [关于我 · 履历、研究、实践与证书](https://jokeslin.github.io/content/resume/) · [正式学术模式](https://jokeslin.github.io/content/resume/?mode=formal) |
| 开源作品 | [micloud-finder](https://github.com/JokesLin/micloud-finder) · [QuickBar](https://github.com/JokesLin/quickbar) · [yousong-cut](https://github.com/JokesLin/yousong-cut) · [arknights-pv-design-guide](https://github.com/JokesLin/arknights-pv-design-guide) |
| 午饭时间 | [把选择权交给今日摄食决策中心](https://jokeslin.github.io/content/meal/) |

> 以上所有 `jokeslin.github.io` 链接在镜像站有同路径页面，直接替换域名为 `jokeslin.netlify.app` 即可；例如镜像的研究所播放器是 https://jokeslin.netlify.app/content/lab/ 。

## 站点维护　`BEHIND THE SCENES`

全站是零构建的静态站点：HTML、CSS 和原生 JavaScript 负责界面，JSON 存放作品与文章数据。无需安装前端依赖或运行构建命令。同一份 `main` 分支内容会同时发布到两个地址：

| 站点 | 地址 | 托管 | 更新方式 |
| :-- | :-- | :-- | :-- |
| **原站**（原始仓库 / 海外 / 归档） | https://jokeslin.github.io/ | GitHub Pages（Free） | push 到 `main` 后由 GitHub 自动运行 `pages-build-deployment` |
| **国内镜像**（免代理直连） | https://jokeslin.netlify.app/ | Netlify（Free 计划，`JokesLin’s team`） | push 到 `main` 触发 GitHub Actions 工作流 **Deploy mirror to Netlify**；也可手动触发 |

### 日常更新（两边一起同步）

```bash
# 改完内容后，在仓库根目录
git add -A
git commit -m "说明这次改了什么"
git push origin main
```

- 推送成功后，GitHub Pages 与 Netlify 镜像都会自动更新；到仓库 **Actions** 页看 `Deploy mirror to Netlify` 是否通过即可。
- 只重发镜像、不改内容：Actions → **Deploy mirror to Netlify** → **Run workflow**，或命令行 `gh workflow run netlify-mirror.yml -R JokesLin/JokesLin.github.io`。
- 工作流在 [.github/workflows/netlify-mirror.yml](.github/workflows/netlify-mirror.yml)：checkout → Node 22 → `git archive HEAD` 只导出已跟踪文件到临时 `deploy/` 并去掉 `.github` → `npx netlify-cli@27.33.0 deploy --prod --no-build --dir deploy --site "$NETLIFY_SITE_ID"`。同分支并发部署会自动取消排队中的旧部署。
- 凭据与站点：仓库 Actions secret `NETLIFY_AUTH_TOKEN` 存放 Netlify Personal Access Token；工作流内写死目标站点 ID `d74585e5-0798-4a51-897a-a406bb2051fd`。Token 过期或吊销时，到 Netlify 后台新建并更新该 secret 即可，不用改工作流。
- 发布边界：镜像只上传 `git archive HEAD` 里的已跟踪文件，所以本地未跟踪的 `preview-whoami.html`、`.grill/` 不会出现在线上；`.github/` 也不会被发布（访问 `/.github/workflows/netlify-mirror.yml` 返回 404）。Netlify 会在认领后的 HTML 顶部注入约 3 行托管说明注释，其余页面、样式、脚本与媒体与原站一致。
- 域名提醒：各页面的 `canonical`、`og:url`、`og:image` 以及 `sitemap.xml`、`robots.txt` 仍指向原站 `jokeslin.github.io`，用于搜索引擎归一；两站均可正常访问、功能和内容相同。

### 本地预览

在仓库根目录运行以下命令，再打开 [本地首页](http://localhost:8000/) 或 [系列播放器](http://localhost:8000/content/lab/#film)。

```bash
python3 -m http.server 8000
```

<details>
<summary><strong>展开目录、设计与媒体接入说明</strong></summary>

| 位置 | 内容 |
| :-- | :-- |
| [首页](index.html) · [首页交互](assets/home.js) | 林间电台开场（iframe 载入 `preview-relation.html?entry=1`）、四张封面支持方向键、点击和滑动切换；首次进站门固定 `sessionStorage` 标记。 |
| [全站样式](assets/global.css) · [共享导航](assets/shared-nav.js) · [滚动动效](assets/scroll-anim.js) | 暖白纸色、墨黑字标、荧光绿定位。FX 开关和系统的减少动效偏好共同控制动画。 |
| [全站音频](assets/bgm.js) · [全站样式表](assets/bgm.css) | `BGM_LIST` 中配置曲目：《Life of Riley》站内 mp3、实时合成的《林间晴光》；其余占位曲目 `file` 为空时不参与播放。声音实验页读取 [content/music/data.json](content/music/data.json) 的 `file` 直链渲染播放器。 |
| [作品展馆](content/works/) · [创作档案](content/studio/) | 影像、规划案例、小说与工具选录的入口，交互细节在 [assets/evidence.js](assets/evidence.js)、[assets/studio.js](assets/studio.js)、[assets/chapters.js](assets/chapters.js)。 |
| [研究所数据](content/lab/data.json) · [系列播放器](assets/lab.js) | 每项记录以 `id` 关联报告和短片，`film` 保存片名、秒数与简介；同名 `.mp4` / `.jpg` / `.vtt` 放在 [content/lab/](content/lab/)，横版剧照放在 [stills/](content/lab/stills/)。 |
| [个人档案数据](content/resume/data.json) | `profile`（两种模式简介）、`research`、`practice`、`opensource`、`skills`、`certificates`、`interests`；`?mode=formal` 切换正式学术模式。 |
| [小说数据](content/novel/data.json) · [小说正文](content/novel/episodes/) | 12 篇故事元数据与 16 位人物；正文为 Markdown 文件，由 [assets/novel.js](assets/novel.js)、[assets/worlds.js](assets/worlds.js) 读取。 |
| [研究笔记数据](content/blog/data.json) · [书签数据](content/bookmarks/data.json) | 4 篇长文及分类；11 类 57 条书签。书签页支持本地增删改与 JSON 导入导出，自定义数据仅存 `localStorage`。 |
| [电影档案](assets/film.js) · [电影胶片条](assets/film-strip.js) · [林间影时脚本](assets/forest-hour.js) · [书峰青黛记脚本](assets/indigo.js) | 导演档案页各自的分镜对照、重绘层、色谱拖动与播放器逻辑；全片经 B 站链接/嵌入播放。 |
| [摄食决策中心脚本](assets/meal.js) | 午餐推荐逻辑与本地记录，内置菜单为示例数据。 |
| `preview-*.html` · [首页交互](assets/home.js) | 5 个已跟踪的进站/电台原型页；`preview-whoami.html` 为本地未跟踪草稿。 |
| [.github/workflows/netlify-mirror.yml](.github/workflows/netlify-mirror.yml) | GitHub Actions 自动部署镜像到 Netlify 的工作流定义。 |

**更新短片**　将同名的 `.mp4`、封面 `.jpg` 和中文 `.vtt` 放入 [content/lab/](content/lab/)，横版剧照放入 [stills/](content/lab/stills/)。如需增减集数，同步修改研究所的备用直链、展馆和本页的选集入口。

**分享链接**　第一集沿用 `#film`。其他短片用 `#film/条目ID`，报告用 `#条目ID`。例如原站 [《从明天开始》](https://jokeslin.github.io/content/lab/#film/tomorrow) 与 [第六篇调查报告](https://jokeslin.github.io/content/lab/#tomorrow)；镜像同名路径 https://jokeslin.netlify.app/content/lab/#film/tomorrow 。小说的单篇深链形如 `#s1/01`。

**背景音乐**　站内托管 Kevin MacLeod 的《Life of Riley》（3.1 MB mp3，站内来源见 [assets/audio/](assets/audio/)），并提供实时合成的《林间晴光》。新增外部音频可使用 GitHub Releases 或 R2 的直链并填入 `BGM_LIST` / `content/music/data.json`。播放短片时背景音乐暂停，结束后按原有设置恢复；两站均可正常播放。

**更新 README**　本页同时是 GitHub 仓库首页与站点说明；改完后照常 `git push origin main`，镜像里的 `/README.md` 也会同步。如果要在 README 里加新的站内链接，优先用 `https://jokeslin.github.io/...`，并记住镜像同路径可直接替换域名。

</details>

---

[**JOKE LIN　/　FIELD ARCHIVE**](https://jokeslin.github.io/)　·　[原站 GitHub Pages](https://jokeslin.github.io/)　·　[国内镜像 Netlify](https://jokeslin.netlify.app/)　·　[GitHub](https://github.com/JokesLin)　·　[MIT License](LICENSE)
