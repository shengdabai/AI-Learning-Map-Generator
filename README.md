# AI 时代学习地图生成器

这个仓库提供一个 **100% 离线、零外部 CDN** 的交互式 10 板块学习地图生成器（[`index.html`](index.html)），以及 15 份静态 HTML 示范学习地图：命令行、Claude 命令参数和 Git 三个主题，每个主题各有五个 AI 模型生成版本。

适合以中文为主、把具体操作交给 AI 的学习者：先看清一个工具或领域的整体心智模型、世界模型与决策边界，再决定让 AI 做什么。对比报告推荐把 Codex CLI 版作为主版本，所有 17 个 HTML 页面均已升级为离线矢量图与移动端无溢出适配。

## 快速开始

1. 在线访问 GitHub Pages 入口，或下载并解压整个仓库（**Code → Download ZIP**），不要只下载单个 HTML（页面复用同目录下的 `assets/`）。
2. 打开 [`index.html`](index.html)：
   - 输入任意工具、技术或学科主题，选择语言（`ZH`/`EN`）、学习者定位与输出重点，立即生成 10 板块定制提示词、交互式蓝图预览、离线 SVG 蓝图卡与可分享 URL Hash。
   - 在下方 15 份图谱中心按主题或模型筛选对照，或直接打开主版本：

| 想学什么 | 本地入口（Codex CLI 推荐主版本） |
| --- | --- |
| 交互式生成器 &amp; 15 份图谱中心 | [`index.html`](index.html) |
| 命令行工具基础 | [`01-命令行工具基础-来源-Codex-CLI.html`](01-命令行工具基础-来源-Codex-CLI.html) |
| Claude 命令重要参数 | [`02-Claude命令重要参数-来源-Codex-CLI.html`](02-Claude命令重要参数-来源-Codex-CLI.html) |
| Git 版本控制 | [`03-Git版本控制-来源-Codex-CLI.html`](03-Git版本控制-来源-Codex-CLI.html) |

## 比较版本或使用原始提示词模板

- **比较版本：**打开 [HTML 对比报告](00-十五份HTML全面对比报告.html)、[Markdown 对比报告](00-十五份HTML全面对比报告.md) 或 [完整索引](索引.md)。
- **原始模板：**也可直接查看 [中文提示词](%7Btool-or-domain%7D-2026-07-29-mindset.zh.md) 或 [英文提示词](%7Btool-or-domain%7D-2026-07-29-mindset.en.md)。

## 离线阅读与数据安全
- 全部 17 份 HTML 页面均不加载外部 CDN 脚本（如 jsDelivr）或远程字体（如 Google Fonts），原 Mermaid 架构图已全部内联为带源码折叠的离线 SVG。
- `index.html` 仅在浏览器本地 `localStorage` 保存表单草稿以便意外中断恢复，不发起任何后台网络请求。

## 验证与测试

从仓库根目录运行：

```bash
npm test
```

测试套件覆盖：全部 17 份 HTML 零外链 CDN 审计、内部链接完整性、无障碍与减少动效检查、生成器提示词与 SVG 输出单测、零 `.innerHTML` 约束以及目录阅读进度测试。

## 目录结构

```text
.
├── index.html                              # 交互式 10 板块生成器 & 15 份图谱中心
├── 00-十五份HTML全面对比报告.html / .md      # 15 份地图的横向对比与审核记录
├── 01-命令行工具基础-来源-<生成器>.html       # 主题一，5 个离线版本
├── 02-Claude命令重要参数-来源-<生成器>.html    # 主题二，5 个离线版本
├── 03-Git版本控制-来源-<生成器>.html          # 主题三，5 个离线版本
├── {tool-or-domain}-2026-07-29-mindset.zh.md / .en.md  # 原始提示词模板
├── assets/                                 # generator / learning-map / mental-model-atlas CSS & JS
├── tests/                                  # node:test 自动化测试套件
├── llms.txt / robots.txt / sitemap.xml     # GEO & SEO 规范索引
├── package.json / package-lock.json        # 零运行时依赖测试配置
├── 索引.md                                  # 文件索引
├── LICENSE                                 # MIT 开源许可证
└── .impeccable.md                          # 设计约定：读者、风格和设计原则
```

## 联系与许可证

- 联系与定制服务：`tony@zturnsgo.com` · <https://zturnsgo.com>
- 本项目采用 [MIT License](LICENSE) 开源。
