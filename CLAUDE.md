# CLAUDE.md — portfolio

编辑式单栏静态作品集（参考 preetsuthar.me）。构建期由 Node 脚本扫描「扫描根」仓库里的兄弟 uni-app 项目、生成纯 HTML（零运行时依赖；首页有一段内联脚本驱动 ASCII 字符画巡游鲨鱼，其余产物无 JS）。无 package.json、无构建工具链，Node ≥ 18 直接跑脚本。

## 管线

```
node scripts/scan.js        # 只读扫描扫描根（见下条陷阱）→ data/projects.json
node scripts/build.js       # 策展 + 断言 → index.html 与 case/*.html
node --test "tests/*.test.js"
```

文件职责：`scripts/scan.js`（识别项目、页数、signals、git 元信息）、`scripts/curate.js`（分类/去重/NAME_OVERRIDE）、`scripts/template.js`（HTML 模板）、`scripts/build.js`（入口与断言）、`content/site.js` + `content/featured.js`（人工内容）、`css/style.css`（版式配色）。

## 已知陷阱（实测所得）

- 扫描根由 `scripts/scan-root.js` 单点解析：`PORTFOLIO_SCAN_ROOT` > 未跟踪的 `scan-root.local.json` > `../..`。解析不出即抛错（设计选择：拒绝重建优于用陈旧快照）；显式指定的那条路指向不可扫目录时同样抛，不会被别的候选悄悄换掉。**守卫范围要认清**（2026-10-22 扩过面）：`tests/scan-root.test.js` 那两条现在扫**整个 `scripts/` 目录（含一层子目录、`.js/.cjs/.mjs`）与整个 `tests/*.test.js`**，唯一豁免是解析器自己 —— 而它内部也被钉成「上级展开恰好一处、且必须是 `DEFAULT_ROOT` 那行」，所以在 `scripts/` 里加第二个算根的文件一定会红。**仍在网外**：`content/*.js`、`scripts/export-avatar.ps1` 这类非 JS 文件、以及谓词认不出的等价写法（`path.dirname(path.dirname(__dirname))`、跨行拼接）。谓词分不清代码与注释：同一行出现 `__dirname` 与两个上级段就命中。加新脚本时自己守住「只 require 解析器」。
- portfolio 已搬出 ke-xianyongs-project 成同级独立仓，`../..` 默认值因此**不再自动成立** —— 新机器上 clone 完必须先按 README 的三条之一指路。搬迁当天实测（把配置文件移走后跑套件）：总数从 122 掉到只数出 77，5 条 fail = **四个测试文件整文件加载失败**（`build.test.js`、`content.test.js`、`gate.test.js`、`scan.test.js` —— 它们加载期就要解析扫描根）+ `curate.test.js` 里那条依赖扫描根数据的断言（`NAME_OVERRIDE 与 MERGE 必须落在真实存在的目录上`），其余 71 条不碰扫描根的用例照样绿。**别拿「还有很多绿灯」当「配置没问题」** —— 少掉的那 45 条和 4 个不存在的文件名才是信号。`build.js` 同样退出码 1 并列出三条纠正方式；失败过程不写任何产物（`data/projects.json` 与 11 份 HTML 的指纹前后一致）。这是预期行为，不是环境坏了。
- **提交兄弟项目的改动之后，必须回来 `node scripts/build.js` 重建再提交一次。** 详情页的 `lastCommit` 是 `git log -- <目录>` 现取的，提交本身会把日期推到今天，盘上产物随即比生成结果旧一天，`gate.test.js` 的「盘上 11 份产物与重新生成逐字节一致」会红。2026-10-15 实测踩过：第一次提交后该断言即失败，重建后再提交才绿。推论——聚合哈希只在「刚重建完」这一刻有意义，跨提交比对要先重建。
- `signals` 探针必须跳过 `unpackage`、`node_modules`、`.mimocode`、`uni_modules`，否则第三方插件（`mp-html`、`uni-popup`）会伪造 IM/录音/支付信号。（`scan.js` 另跳过 `static`、`vendor` 与 `libs/dist/build/addons` 等 vendored 目录名。）
- `displayName` 来自 `manifest.json.name`，它有时是客户品牌名或内部编号（`蓝牙设备`、`星级评定1.0版`），泛称由 `NAME_OVERRIDE`（`scripts/curate.js`）人工覆盖。
- 页面产物为生成物，手改会被覆盖；`points[].依据` 指向兄弟项目目录，重构兄弟项目后需重跑断言。
- `.superpowers/` 是各次重构的计划与 SDD 台账（任务简报、实现报告、评审 diff、我的裁定记账），**搬迁后已移出版本控制、只在本机存在** —— 这份仓里查不到它，别按图索骥；扫描与 grep 同样排除、勿删。`data/projects.json` 也移出了跟踪（扫描派生的核数快照）。**注意它不是构建或测试的前提**：`build.js` 现扫（直接调 `scan.js` 的 `scanProjects()`），全仓只有 `tests/scan.test.js` 那条「守护不许写盘」的用例读它，且文件缺席时改按「也不许凭空建出来」断言 —— 实测把它移走：全量 122 pass / 0 fail，`node scripts/build.js` 退出码 0 且没有重建它，聚合哈希不变。要复核产物上的数字才需要先跑 `scan.js`。旧文档写的 `.kilo/worktrees/`「34k 文件」在两仓的 git 树里都是 0 个文件 —— 那句是历史遗留，别去找它；`scan.js` 的 `EXCLUDE_DIRS` 仍列着 `.kilo`，留着无害。
- `tests/scan-root.test.js` 的 `测试必须在干净扫描环境下跑` 在搬迁后**换了判据**：旧位置判「env 或配置文件存在即脏」；新位置配置文件是必需项，于是它判**两条显式来源是否互相矛盾** —— env 与 `scan-root.local.json` 同时存在且指向不同目录就抛（解析器按优先级取 env，不拦就等于套件测的不是你以为的那个仓），配置文件存在却读不出非空 `root` 也直接抛。**不再有永久 skip 的用例。** 两条来源比对前先各自 `realpathSync` + 大小写归一（与解析器同法），否则盘符大小写、8.3 短名、junction 指向同一仓会假红。**它有一个已知盲区**：只有**一条**显式来源、而它指向另一份「同样可扫」的 clone 时，判据无从分辨（旧判据在老位置能拦，是因为那时任何 env 都算脏）—— 那种状态里唯一信号是用例打印出的 `# 扫描根来源：…`，别把它当成「环境已验真」。
- 这是一个**个人简历页**，不是仓库统计报表：首页「关于」写自我介绍（角色、方向、工作方式），「技术」写一份招聘口径的通用前端技术栈（`content/site.js` 的 `SITE.techStack`，六组）。两处都不做扫描核对、不带「来自 N 个项目」那种计数 —— 自我描述不需要仓库背书，`assertContext` 只校验形状（分组有名、条目是非空字符串）。历史上做过两版证据机制（技术块直接投影扫描计数 → 每条带 `依据` 核实测），2026-10-14 按用户要求全部撤掉，`scan.js` 为它加的五条前端向探针也一并回退。
- 数字仍然有它们的位置：精选项目的「N 页」、详情页的形态与技术列、页面描述里的项目总数，都由 `scan.js` + `curate.js` 派生，禁止手写。`stats.projects` 用合并口径（81）不是目录数（90），这条有守卫。
- 首页**没有归档模块**（用户要求移除，测试里有反向断言钉住）：`curate()` 仍返回 `archive` 与 `stats`，但只有 `stats.projects` 被 `<meta description>` 用着，38 个未入选项目不再上站，全量数据仍在 `data/projects.json`。
- 品牌标记是**位图**：`img/avatar.png`（256px，页面按 48px 显示）与 `img/favicon.png`（32px），**黑白手绘线稿的鲨鱼辣椒**（《铁甲小宝》角色，白纸底 + 黑色速写线条的举双手全身像，原图由用户提供）。重导出用 `scripts/export-avatar.ps1`（System.Drawing 居中裁方 + HighQualityBicubic），母本存在 `img/avatar-source.png`（1024px，不引用、不上站）。换到位图后 SVG 时代那条「浅色态必须写成呈现属性」的规则已作废（颜色烤死在像素里，不执行 CSS 的渲染器也不会变一团黑），`content.test.js` 改按 PNG 签名 + IHDR 宽高核对。`.masthead` 是两列网格：头像占第 1 列并跨两行，姓名与定位在第 2 列上下叠放，`column-gap: 14px`、垂直居中（要改回竖排只需把 `display: grid` 那几行删掉并给 `.avatar` 补回 `margin-bottom`）。
- 头像选型几经反转（蓝白卡通 → 机甲鲨鱼头 → Q 版彩色贴纸 → 黑白手绘墨稿 → Q 版鲨鱼辣椒 → **用户提供的黑白手绘线稿（当前版）**）。之前 Q 版那版由用户点名：「卡通 Q 版、参考《铁甲小宝》鲨鱼辣椒的样式特点，实在不行找张剧照转 Q 版」；当前版由用户直接发图替换。**别再自作主张换风格或改成原创设计** —— 用户明确否掉过「瞎发挥」。改图后必须**按真实 48/32 像素**看一遍再定：48px 下线稿仍读得出人物；32px 的 favicon 细线被缩糊、只剩灰影，这是选线稿图已接受的代价（要更清楚的标签页图标只能另出头部裁切的母本，那要改 `export-avatar.ps1` 的单母本约定）。
- 头像要**平面 + 高对比 + 少量大形**，用户已明确否掉 3D 质感。实测判据：① 金属渐变、铆钉、高光缩到 48px 会糊成噪声、32px 只剩一团灰；② 明度分布比画法更要紧 —— 大面积浅银的精修徽章在 48px 反而最弱，深色主体 + 少量高对比点缀才撑得住；③ 纯线稿无填充的白纸线描在 48px 很容易整张消失（上一版黑白鲨鱼头留下的教训）—— 当前版是用户指定的线稿，48px 仍可读、32px 偏糊，已接受。
- 看深色模式**不要**用 Edge 的 `--force-dark-mode`：它对深色页上的深色图片有自动反相启发，会把黑头像洗成白团，测出来的是假象。正确做法是复制一份 `masthead` 片段到探针页，用后写的 `:root { --bg:#0e0e0e; --fg:#ececec; --muted:#8e8e8e; --rule:#262626; }` 覆盖 token（同特异度、靠后生效），走正常渲染。
- 首页那段内联 `<script>` 的**内容就是 `scripts/shark-motion.js` 去掉末尾 `module.exports` 的原文**。所以那个文件不得引入任何依赖、不得出现第二处导出（构建期直接抛错）；改了它必须 `node scripts/build.js` 重建，否则 `首页内联的鲨鱼脚本与 shark-motion.js 源码同源` 会红。
- 巡游鲨鱼是**一段 `<pre>` 里的 ASCII 字符画**，不是 canvas。内核 `shark-motion.js` 的 `FRAMES` 是两帧剪影（空格是海水、非空格是身体、`O` 标眼睛），`frameFor(state)` 再按 `glyphPhase` 用 `glyphIndex(tick, r, c)`（32 位 `Math.imul` 哈希）给每个身体格从 `GLYPHS` / `EYE_GLYPHS` 里现挑一个可打印 ASCII —— 剪影跟着尾鳍相位走，字形每秒重排 `GLYPH_FPS` 次（`glyphPhase` 与 `tailPhase` 一样随 dt 推进、负 dt 不推进）。胶水层在 `template.js` 里写 `textContent` 与 `transform`，`frameFor` 文本没变就不写 DOM。硬约束由 `tests/shark.test.js` 钉住：① 每帧等宽等高（胶水层只在 resize 时量一次 `offsetWidth/offsetHeight`，帧不等宽别的帧就游出视口）；② 只用可打印 ASCII（等宽字体里全角/表情字符占两格，整张网格会错位）；③ 摆尾只许动眼睛之前的列，剪影的身体与头逐格不变；④ 字形出自池、相邻 glyph tick 文本必变而剪影不变。字符画不能旋转，所以朝向只有 `dir = ±1` 两档，朝左由 `scaleX(-1)` 整体镜像（镜像的是字形本身，`/` 与 `\` 互换是免费的，不必另备一套朝左的画）。配色是 `--shark` 一个 token，`tests/css.test.js` 钉住它与页面底色的对比度落在 1.5–2.4 —— 低于 1.5 剪影化了，高于 2.4 会跟正文抢层级。
- 运行时 JS 的允许范围是**只有 index.html、只有 1 段**。10 份 `case/*.html` 仍由断言钉死为零 JS —— 长文阅读页加动效是另一回事，别顺手复用首页那段。

## 约定

- 生成物（`index.html`、`case/*.html`、`data/projects.json`）只由脚本产出，禁止手工编辑。
- 个人信息集中在 `content/site.js`（全站点唯一来源）。真实信息已填齐，`SITE.占位` 为空数组 —— `build.js` 只在清单非空时打印待替换提醒。`tests/content.test.js` 钉住「只留 name/email/github 三个公开字段、清单为空、且全文不残留 `example.com` / `yourusername` 之类假数据」。新增字段时同步登记进 `SITE.占位`。
