# AI 时代学习地图生成器

这个仓库提供 15 份静态 HTML 学习地图：命令行、Claude 命令参数和 Git 三个主题，每个主题各有五个版本。你可以直接阅读现成的地图，也可以用中英文提示词模板生成自己的版本。这个仓库不需要运行生成服务。

适合以中文为主、把具体操作交给 AI 的学习者：先看清一个工具或领域的整体关系，再决定让 AI 做什么。每个主题的五个版本分别由 ChatGPT 客户端、Claude Code、Codex CLI、Gemini 3.1 Pro 和 Gemini 3.6 Flash 生成，可以对照着看不同生成方式的取舍。对比报告推荐把 Codex CLI 版作为主版本，所以下表默认指向它。

## 打开第一份学习地图

1. 下载并解压整个仓库（GitHub 的 **Code → Download ZIP**），或用 Git 克隆。不要只下载单个 HTML：部分页面需要同目录下的 `assets/`。
2. 在本地浏览器打开下表中任一文件。GitHub 上的链接用于定位文件；要使用页面内的交互，请在本地打开，不需要安装依赖或启动服务器。

| 想学什么 | 本地入口（Codex CLI 生成版） |
| --- | --- |
| 命令行工具基础 | [`01-命令行工具基础-来源-Codex-CLI.html`](01-命令行工具基础-来源-Codex-CLI.html) |
| Claude 命令重要参数 | [`02-Claude命令重要参数-来源-Codex-CLI.html`](02-Claude命令重要参数-来源-Codex-CLI.html) |
| Git 版本控制 | [`03-Git版本控制-来源-Codex-CLI.html`](03-Git版本控制-来源-Codex-CLI.html) |

## 比较版本或生成新主题

- **比较版本：**在本地打开 [HTML 对比报告](00-十五份HTML全面对比报告.html)，点击页首的「十五份入口」。也可以直接阅读 [Markdown 对比报告](00-十五份HTML全面对比报告.md) 或查看[完整索引](索引.md)。
- **生成新主题：**打开[中文提示词](%7Btool-or-domain%7D-2026-07-29-mindset.zh.md)或[英文提示词](%7Btool-or-domain%7D-2026-07-29-mindset.en.md)，替换开头的主题占位符，再把整份提示词交给 AI。模板先生成 Markdown 初稿；如果需要像示例一样的网页，再请 AI 把初稿转换为 HTML。

## 离线阅读与数据
- 15 份 HTML 都不读写 localStorage 和 sessionStorage，也不发 fetch 请求，不保存任何数据。
- Claude Code 版和 Gemini 3.1 Pro 版从 `cdn.jsdelivr.net` 加载 Mermaid；Gemini 3.1 Pro 版还从 Google Fonts 加载 Inter 字体。
- 其余三个版本没有外部脚本和样式；正文里的参考链接只在你点击时才联网。

## 验证修改

从仓库根目录运行 `node --test tests/*.test.mjs`，检查阅读进度、目录高亮逻辑和 CDN 资源约束。测试不检查 HTML 链接目标，也不替代浏览器交互与手机排版验收。

## 目录结构

```text
.
├── 00-十五份HTML全面对比报告.html / .md   # 15 份地图的横向对比与审核记录
├── 01-命令行工具基础-来源-<生成器>.html    # 主题一，5 个版本
├── 02-Claude命令重要参数-来源-<生成器>.html # 主题二，5 个版本
├── 03-Git版本控制-来源-<生成器>.html       # 主题三，5 个版本
├── {tool-or-domain}-2026-07-29-mindset.zh.md / .en.md  # 生成新主题的提示词模板
├── assets/        # ChatGPT 客户端、Codex CLI、Gemini 3.6 Flash 版共用的 CSS 和 JS
├── tests/         # node:test 测试：阅读进度、目录高亮、CDN 资源约束
├── 索引.md        # 文件索引
├── LICENSE        # MIT 开源许可证
└── .impeccable.md # 设计约定：读者、风格和设计原则
```

## 已知限制
- 断网时，Claude Code 版和 Gemini 3.1 Pro 版加载不到 Mermaid，图不会显示。
- `00-十五份HTML全面对比报告.md` 记录了 2026-07-30 的审核结果：Claude Code 版 02、03 在手机宽度下溢出；Gemini 3.6 Flash 版三页在 390px 宽度下宽到 710px；Codex CLI 版导航触控目标偏小。

## 许可证

本项目采用 [MIT License](LICENSE) 开源。
