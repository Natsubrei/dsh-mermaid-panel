# dsh-mermaid-panel

[English](README.en.md) | 中文

DeepSeek Harness 客户端插件，在右侧栏增加一页 **Mermaid**。它渲染你正在阅读的对话里的 Mermaid 图，不改动对话本身。

> 发布名是 `dsh-mermaid-panel`，不是 `dsh-mermaid`。包名 `dsh-mermaid` 属于 [MrmoLabs/dsh-mermaid](https://github.com/MrmoLabs/dsh-mermaid)。那个插件在聊天消息里面渲染图。两者可以同时安装。

## 它做什么

- 注册一个右侧栏页面类型（`mermaid`）和一个引导胶囊，右侧栏为空时把这一页列成入口。
- 扫描已经渲染出来的对话，找出第一行声明了 Mermaid 图的代码块，并在本页自己的 React 树里渲染。
- 每张卡片都按宽度适配并显示整张图，查看源码和复制都只需一次点击。
- 配色变化时重新渲染。右侧栏自己的停靠、分栏，以及每个 Session 的标签页持久化，仍然照旧。

聊天里的代码块保持原样，所以复制或引用源码仍然可用。聊天的 DOM 变化可能让本页找不到图；对话记录不受影响。

## 它故意不做的事

- 它不修改 DeepSeek Harness，也不在对话记录里面渲染。页面注册走公开扩展点：`ctx.sidebarRightTabs`、`sidebar.right.pane.tab`，以及 `ctx.locale` / `ctx.slots` 服务。找图要读取聊天渲染出的 DOM，那不是公开 API，也是主要的兼容性风险。

## 它怎样找到图

聊天把未知语言画成普通代码卡片，卡片上没有语言属性。本页因此读取第一行声明，接受：

- `graph` 或 `flowchart`，后面跟一个方向（`TB`、`TD`、`BT`、`RL`、`LR`）；
- 已知的图关键字，例如 `sequenceDiagram`、`classDiagram`、`stateDiagram`、`erDiagram`、`gantt`、`pie`、`journey`、`gitGraph`、`mindmap`、`timeline`、`xychart-beta` 或 `quadrantChart`；
- 开头的空行、`%%` 注释，以及一块 YAML front matter。

Mermaid 自己的解析器做最后判定。渲染失败的源码显示失败说明和源码，不显示图。

## 查看

卡片是适配后的预览。在卡片上滚动滚轮，滚的是这一页。预览不缩放，也不拖动，因为这样做会和页面滚动冲突。

点击图或 **放大** 会全屏打开同一张图。这个视图是挂在 `document.body` 上的 portal，右侧栏的滚动容器裁不到它；在 DSH Desktop 中，它从原生标题栏下方开始。卡片消失后，视图不保留状态。

- 滚轮绕指针缩放。顶栏有 **−**、**+**、百分比、**适应** 和 **关闭**。
- 拖动用来平移。
- `+` 和 `-` 从中心缩放（`=` 和 `_` 同理）。`0` 让图适应窗口。`Esc` 关闭这个视图。

## 安装

你需要一个带右侧栏的 DeepSeek Harness。下面的命令使用 `web` profile；DSH Desktop 使用 `desktop`。在 Web GUI 或 Desktop 中，**插件 → 添加插件** 也能安装 npm 包、发布附件或检出的目录。本插件没有声明最低 DSH 版本：`engines.dsh` 是 `*`。

客户端插件在页面加载时进入页面。安装后强制刷新 Web GUI，或重新打开 DSH Desktop。只重启 host 不会更新已经打开的页面。

### 从插件索引安装

本仓库发布一份 format 1 索引，地址是 `https://raw.githubusercontent.com/Natsubrei/dsh-mermaid-panel/main/index.json`。打开 **插件**，在 **实验性插件** 下打开 **自定义插件索引**，再到 **发现** 里选择 **添加索引源**，安装 **Mermaid 图表**。索引条目从钉住的 git commit 用 `git` 安装，不下载发布附件。

### 从 npm 安装

npm 上的包名是 `dsh-mermaid-panel`。这种安装不克隆 git 仓库：

```sh
dsh plugin --profile web add dsh-mermaid-panel
```

这条命令跟随 `latest` 这个 dist-tag。要钉住一次发布，在包名后加上 `@`，再写上 `package.json` 里的 `version` 字段。

### 从 GitHub 发布页安装

每次发布上传一个名为 `dsh-mermaid-panel.tgz` 的附件，所以这个 URL 保持不变：

```sh
dsh plugin --profile web add https://github.com/Natsubrei/dsh-mermaid-panel/releases/latest/download/dsh-mermaid-panel.tgz
```

### 从检出的目录安装

`client.js` 和 `client.mermaid.js` 已经提交，安装这个目录不需要构建。在仓库根目录运行：

```sh
dsh plugin --profile web add .
```

只有改了页面源码才需要构建：`pnpm install && pnpm run build`，然后用同一条命令重新安装。步骤见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 文件

| 文件 | 作用 |
| --- | --- |
| `src/client.jsx` | 页面：页面类型、卡片、DOM 扫描和全屏视图。构建后写入 `client.js`。 |
| `src/diagram-source.mjs` | 哪些源码是图、它们的键，以及一次扫描有没有变化。 |
| `src/scan-scope.mjs` | 一批 mutation 是否可能改变图源码。 |
| `src/viewport.mjs` | 适配比例、滚轮系数和缩放。 |
| `src/render-policy.mjs` | 流式输出时保留已有图的规则，以及一次只渲染一张图的队列。 |
| `client.js`、`client.mermaid.js` | 已提交的构建产物，Git 安装不需要构建。`client.mermaid.js` 是 3.5 MB 的引擎。 |

## 怎样打开

打开右侧栏，选择 **Mermaid**。这个页面类型贡献一个引导胶囊；没有别的页面类型提供引导胶囊时，右侧栏会直接打开本页，不显示引导页。这条触发规则属于右侧栏，不属于本插件。

## 限制

- 本页读取屏幕上那次对话的 DOM。聊天的代码卡片标记一变，选择器更新之前，本页可能显示空状态。
- 源码只从聊天已经挂载的内容读取。聊天还没渲染的历史（虚拟化的和折叠的）不包括在内。
- 引擎是一个 3.5 MB 的分块。每次页面加载后，第一张图出现时下载一次。
- 全屏视图会在图变化时重新适配，除非你已经缩放或拖动过。

## 项目

维护者是 [Natsubrei](https://github.com/Natsubrei)。问题和缺陷发到 [Issues](https://github.com/Natsubrei/dsh-mermaid-panel/issues)。漏洞报告不要发到公开的问题列表；见 [SECURITY.md](SECURITY.md)。

[贡献](CONTRIBUTING.md) · [变更记录](CHANGELOG.md) · [行为准则](CODE_OF_CONDUCT.md) · [许可证](LICENSE)（MIT）
