# dsh-mermaid-panel

[English](README.en.md) | 中文

`dsh-mermaid-panel` 是 DeepSeek Harness（DSH）的客户端插件。它在右侧栏中添加一个 Mermaid 页面，用于显示当前对话中的 Mermaid 图表。插件不修改对话记录，也不隐藏或替换其中的代码块。

> **命名说明**：本项目的发布名为 `dsh-mermaid-panel`。`dsh-mermaid` 是 [MrmoLabs/dsh-mermaid](https://github.com/MrmoLabs/dsh-mermaid) 的包名；该插件在对话消息内渲染图表。两个插件可以同时安装。

## 界面效果

![右侧栏中的 Mermaid 页面](https://raw.githubusercontent.com/Natsubrei/dsh-mermaid-panel/main/docs/images/sidebar.png)

左侧为对话中的 Mermaid 源码，右侧为 Mermaid 页面渲染的图表。

![全屏查看器](https://raw.githubusercontent.com/Natsubrei/dsh-mermaid-panel/main/docs/images/fullscreen.png)

Mermaid 全屏查看器。

## 功能

- 在右侧栏注册一个 `Mermaid` 页面类型，并在右侧栏为空时提供该页面的入口。
- 扫描当前已渲染的对话，识别以 Mermaid 声明开头的代码块，并按其在对话中出现的顺序渲染图表；对话中没有图表时显示空状态。
- 图表卡片按页面宽度适配，显示完整图表，并提供查看源码和复制操作。
- 界面配色变化时重新渲染图表；右侧栏的停靠、分栏和按 Session 保存的标签页状态不受影响。

## 安装

### 前置条件

需要带右侧栏的 DeepSeek Harness。本插件不声明最低 DSH 版本（`engines.dsh` 为 `*`）；本插件已在 DSH 0.3.0-rc.2 的 Web GUI 中验证。以下命令使用 `web` profile；DSH Desktop 使用 `desktop` profile。

客户端插件在页面加载时载入。安装或更新后，需强制刷新 Web GUI，或重新打开 DSH Desktop。仅重启 host 不会更新已打开的页面。

在 Web GUI 或 DSH Desktop 中，也可以通过 **插件 → 添加插件** 安装 npm 包或 GitHub Release 附件。

### 从插件索引安装

本仓库发布一个 format 1 插件索引：

`https://raw.githubusercontent.com/Natsubrei/dsh-mermaid-panel/main/index.json`

打开插件页面，在 **实验性插件** 下启用 **自定义插件索引**，再在 **发现** 中选择 **添加索引源**，并安装 **Mermaid 图表**。索引条目通过 `git` 从固定的提交安装，不下载 Release 附件。

### 从 npm 安装

npm 包名为 `dsh-mermaid-panel`。此方式不克隆 Git 仓库：

```sh
dsh plugin --profile web add dsh-mermaid-panel
```

该命令使用 `latest` dist-tag。如需固定版本，在包名后追加 `@` 和 `package.json` 中的 `version` 值。

### 从 GitHub Release 安装

每次发布会提供名为 `dsh-mermaid-panel.tgz` 的附件，其 URL 保持不变：

```sh
dsh plugin --profile web add https://github.com/Natsubrei/dsh-mermaid-panel/releases/latest/download/dsh-mermaid-panel.tgz
```

## 使用

1. 打开右侧栏，选择 **Mermaid**。
2. 图表卡片按页面宽度显示完整图表。在卡片上使用滚轮时，滚动的是页面；卡片本身不缩放或平移。
3. 点击图表或 **Enlarge**（中文界面为“放大”）打开全屏查看器。在 DSH Desktop 中，查看器从原生标题栏下方开始。
4. 全屏查看器支持以下操作：
   - 以指针为中心使用滚轮缩放；
   - 拖动以平移；
   - 顶栏的 **−**、**+**、缩放百分比、**Fit**（适应）和 **Close**（关闭）；
   - 键盘 `+`/`-` 或 `=`/`_` 从中心缩放，`0` 适应窗口，`Esc` 关闭。

关闭全屏查看器后，缩放和平移状态不会保留。

## 图表识别

聊天界面将无法识别的语言显示为普通代码卡片，且卡片上没有语言属性。因此，插件读取代码块的声明行，支持以下形式：

- `graph` 或 `flowchart`，后接方向 `TB`、`TD`、`BT`、`RL` 或 `LR`；
- Mermaid 图类型关键字，例如 `sequenceDiagram`、`classDiagram`、`stateDiagram`、`erDiagram`、`gantt`、`pie`、`journey`、`gitGraph`、`mindmap`、`timeline`、`xychart-beta` 或 `quadrantChart`；
- 声明行之前的空行、`%%` 注释和 YAML front matter。

源码是否构成有效图表，最终由 Mermaid 解析器判定。无法渲染的源码会显示错误说明和源码，而不是图表。

## 设计与限制

- 插件不修改 DSH，也不在对话消息内渲染图表；图表仅在右侧栏的 Mermaid 页面中显示。对话中的代码块保持原样，因此复制、引用源码以及让模型回读源码都不受影响。
- 页面注册使用公开扩展点：`ctx.sidebarRightTabs`、`sidebar.right.pane.tab`，以及 `ctx.locale` 和 `ctx.slots` 服务。图表来源通过读取对话已渲染的 DOM 获取；该 DOM 不属于公开 API，是主要的兼容性风险。如果聊天界面的代码块标记发生变化，在选择器更新前，页面可能显示空状态。
- 仅包含聊天界面已挂载的内容；虚拟化或折叠的历史记录不会出现在 Mermaid 页面中。
- Mermaid 引擎是约 3.5 MB 的独立文件，在每个页面加载后首次出现图表时下载一次。
- 除用户已缩放或平移的情况外，全屏查看器会在图表更新时重新适配。

## 开发

文件职责见 [AGENTS.md](AGENTS.md)，本地开发、构建、测试和发布步骤见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 项目

维护者：[Natsubrei](https://github.com/Natsubrei)。问题和缺陷请提交至 [Issues](https://github.com/Natsubrei/dsh-mermaid-panel/issues)。漏洞报告请遵循 [SECURITY.md](SECURITY.md) 的说明，不要提交到公开的问题列表。

[贡献指南](CONTRIBUTING.md) · [变更记录](CHANGELOG.md) · [行为准则](CODE_OF_CONDUCT.md) · [许可证](LICENSE)（MIT）
