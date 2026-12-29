(() => {
  "use strict";

  const STORAGE_KEY = "ai_learning_map_draft_v1";
  const MAX_TOPIC_LENGTH = 120;
  const MAX_CONTEXT_LENGTH = 400;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const VALID_LANGS = new Set(["ZH", "EN"]);
  const VALID_LEVELS = new Set(["Beginner", "Practitioner", "Builder"]);
  const VALID_FOCUSES = new Set([
    "Mental Model",
    "System Architecture",
    "30-Day Mastery Plan",
  ]);

  const STARTER_TOPICS = [
    { label: "Docker 容器化", topic: "Docker 容器化与环境隔离", lang: "ZH" },
    { label: "SQL 与关系数据库", topic: "SQL 与关系型数据建模", lang: "ZH" },
    { label: "Claude Code 工作流", topic: "Claude Code 多代理工程工作流", lang: "ZH" },
    { label: "HTTP 与 API 设计", topic: "HTTP 协议与 REST API 边界设计", lang: "ZH" },
    { label: "Distributed Caching", topic: "Distributed Caching & Consistency", lang: "EN" },
  ];

  const ATLAS_CATALOG = [
    {
      id: "cli-codex",
      topic: "CLI",
      topicLabel: "01 命令行工具基础",
      model: "Codex-CLI",
      modelLabel: "Codex CLI",
      recommended: true,
      href: "01-命令行工具基础-来源-Codex-CLI.html",
      title: "命令行工具基础 · Codex CLI 主版本",
      summary: "结构、证据与篇幅最均衡，完整呈现窄腰协议、六类对象执行链与 16 个语义地标。",
      metrics: "推荐主版 · 离线原生",
    },
    {
      id: "claude-codex",
      topic: "Claude Commands",
      topicLabel: "02 Claude 命令重要参数",
      model: "Codex-CLI",
      modelLabel: "Codex CLI",
      recommended: true,
      href: "02-Claude命令重要参数-来源-Codex-CLI.html",
      title: "Claude 命令重要参数 · Codex CLI 主版本",
      summary: "系统梳理 37 个关键参数族，讲清代理运行契约、权限分层、上下文注入与验收证据。",
      metrics: "推荐主版 · 37 Flags",
    },
    {
      id: "git-codex",
      topic: "Git",
      topicLabel: "03 Git 版本控制",
      model: "Codex-CLI",
      modelLabel: "Codex CLI",
      recommended: true,
      href: "03-Git版本控制-来源-Codex-CLI.html",
      title: "Git 版本控制 · Codex CLI 主版本",
      summary: "面向 AI 委派者的快照与分支世界模型，覆盖 worktree 隔离、评审证据与安全回退。",
      metrics: "推荐主版 · 离线原生",
    },
    {
      id: "cli-chatgpt",
      topic: "CLI",
      topicLabel: "01 命令行工具基础",
      model: "ChatGPT",
      modelLabel: "ChatGPT 客户端",
      recommended: false,
      href: "01-命令行工具基础-来源-ChatGPT客户端.html",
      title: "命令行工具基础 · ChatGPT 快速复习版",
      summary: "精炼直达核心，10 分钟快速建立可执行心智框架与高频决策路径。",
      metrics: "快速复习 · 纸张蓝图风",
    },
    {
      id: "claude-chatgpt",
      topic: "Claude Commands",
      topicLabel: "02 Claude 命令重要参数",
      model: "ChatGPT",
      modelLabel: "ChatGPT 客户端",
      recommended: false,
      href: "02-Claude命令重要参数-来源-ChatGPT客户端.html",
      title: "Claude 命令重要参数 · ChatGPT 快速复习版",
      summary: "把权限边界、会话控制与输出协议拆解得干脆利落，适合启动任务前速查。",
      metrics: "快速复习 · 权限边界清晰",
    },
    {
      id: "git-chatgpt",
      topic: "Git",
      topicLabel: "03 Git 版本控制",
      model: "ChatGPT",
      modelLabel: "ChatGPT 客户端",
      recommended: false,
      href: "03-Git版本控制-来源-ChatGPT客户端.html",
      title: "Git 版本控制 · ChatGPT 快速复习版",
      summary: "围绕历史图谱、并行路线与冲突解决讲透最小心智模型，无冗余术语。",
      metrics: "快速复习 · 离线原生",
    },
    {
      id: "cli-claude",
      topic: "CLI",
      topicLabel: "01 命令行工具基础",
      model: "Claude-Code",
      modelLabel: "Claude Code",
      recommended: false,
      href: "01-命令行工具基础-来源-Claude-Code.html",
      title: "命令行工具基础 · Claude Code 深度长卷版",
      summary: "万字级深度拆解与双离线矢量架构图，深入 Unix 哲学、文件描述符与错误边界。",
      metrics: "深度研读 · 离线矢量图",
    },
    {
      id: "claude-claude",
      topic: "Claude Commands",
      topicLabel: "02 Claude 命令重要参数",
      model: "Claude-Code",
      modelLabel: "Claude Code",
      recommended: false,
      href: "02-Claude命令重要参数-来源-Claude-Code.html",
      title: "Claude 命令重要参数 · Claude Code 深度长卷版",
      summary: "包含五档权限光谱、配置分层优先级、无头自动化计费边界与离线架构图。",
      metrics: "深度研读 · 五档权限光谱",
    },
    {
      id: "git-claude",
      topic: "Git",
      topicLabel: "03 Git 版本控制",
      model: "Claude-Code",
      modelLabel: "Claude Code",
      recommended: false,
      href: "03-Git版本控制-来源-Claude-Code.html",
      title: "Git 版本控制 · Claude Code 深度长卷版",
      summary: "以内容寻址数据库与多 Agent 并行工作流为主线，附三层架构与生态离线矢量图。",
      metrics: "深度研读 · 含 DAG 图解",
    },
    {
      id: "cli-gemini36",
      topic: "CLI",
      topicLabel: "01 命令行工具基础",
      model: "Gemini-3.6-Flash",
      modelLabel: "Gemini 3.6 Flash",
      recommended: false,
      href: "01-命令行工具基础-来源-Gemini-3.6-Flash.html",
      title: "命令行工具基础 · Gemini 3.6 Flash 扩展图解版",
      summary: "附带内联响应式 SVG 数据流图解与清晰概念分层，已修复移动端视口自适应。",
      metrics: "结构扩展 · 响应式 SVG",
    },
    {
      id: "claude-gemini36",
      topic: "Claude Commands",
      topicLabel: "02 Claude 命令重要参数",
      model: "Gemini-3.6-Flash",
      modelLabel: "Gemini 3.6 Flash",
      recommended: false,
      href: "02-Claude命令重要参数-来源-Gemini-3.6-Flash.html",
      title: "Claude 命令重要参数 · Gemini 3.6 Flash 扩展图解版",
      summary: "将参数群组映射为认知控制平面图示，强化记忆层与安全边界的对照关系。",
      metrics: "结构扩展 · 响应式 SVG",
    },
    {
      id: "git-gemini36",
      topic: "Git",
      topicLabel: "03 Git 版本控制",
      model: "Gemini-3.6-Flash",
      modelLabel: "Gemini 3.6 Flash",
      recommended: false,
      href: "03-Git版本控制-来源-Gemini-3.6-Flash.html",
      title: "Git 版本控制 · Gemini 3.6 Flash 扩展图解版",
      summary: "直观呈现工作区到远端的快照拓扑与协作决策路径，适配 320px 窄屏浏览。",
      metrics: "结构扩展 · 响应式 SVG",
    },
    {
      id: "cli-gemini31",
      topic: "CLI",
      topicLabel: "01 命令行工具基础",
      model: "Gemini-3.1-Pro",
      modelLabel: "Gemini 3.1 Pro",
      recommended: false,
      href: "01-命令行工具基础-来源-Gemini-3.1-Pro.html",
      title: "命令行工具基础 · Gemini 3.1 Pro 视觉摘要版",
      summary: "高密度卡片与三张纯离线矢量架构图，零外链 CDN，适合一屏快速鸟瞰核心模型。",
      metrics: "视觉摘要 · 零外链离线",
    },
    {
      id: "claude-gemini31",
      topic: "Claude Commands",
      topicLabel: "02 Claude 命令重要参数",
      model: "Gemini-3.1-Pro",
      modelLabel: "Gemini 3.1 Pro",
      recommended: false,
      href: "02-Claude命令重要参数-来源-Gemini-3.1-Pro.html",
      title: "Claude 命令重要参数 · Gemini 3.1 Pro 视觉摘要版",
      summary: "聚焦身份层、认知层与记忆层三大约束，内置离线 Agent 控制面与思维导图。",
      metrics: "视觉摘要 · 零外链离线",
    },
    {
      id: "git-gemini31",
      topic: "Git",
      topicLabel: "03 Git 版本控制",
      model: "Gemini-3.1-Pro",
      modelLabel: "Gemini 3.1 Pro",
      recommended: false,
      href: "03-Git版本控制-来源-Gemini-3.1-Pro.html",
      title: "Git 版本控制 · Gemini 3.1 Pro 视觉摘要版",
      summary: "浓缩三区流转、DAG 指针系统与生态全景图，完全脱离远程字体与脚本。",
      metrics: "视觉摘要 · 零外链离线",
    },
  ];

  const LEVEL_PROFILES = {
    Beginner: {
      zhLabel: "初学者（建立第一性心智模型）",
      enLabel: "Beginner (First-Principles Mental Model)",
      zhDirective: "假设我对底层实现不熟，请用生活或工程类比讲清本质、为什么存在，以及最容易踩的 5 个概念误区，避免堆砌行话。",
      enDirective: "Assume I am new to the implementation internals. Prioritize intuitive analogies, why the abstraction exists, and the top 5 beginner traps without jargon dumps.",
    },
    Practitioner: {
      zhLabel: "实践者（日常委派与质量验收）",
      enLabel: "Practitioner (Delegation & Verification)",
      zhDirective: "假设我已用过相关工具并常让 AI 代写操作，请重点剖析边界判断、决策地图、常见返工点，以及如何快速验收 AI 产出的证据。",
      enDirective: "Assume I delegate routine steps to AI. Focus on boundary judgment, high-leverage decision maps, failure modes, and how to verify AI outputs fast.",
    },
    Builder: {
      zhLabel: "构建者（系统设计、取舍与上限）",
      enLabel: "Builder (Architecture, Trade-offs & Mastery)",
      zhDirective: "假设我要把它集成进生产系统或自动化工作流，请深挖状态不变量、性能与安全约束、生态替代权衡，以及决定领域上限的专家问题。",
      enDirective: "Assume I integrate this into production workflows. Dive deep into state invariants, failure boundaries, ecosystem trade-offs, and mastery-defining expert questions.",
    },
  };

  const FOCUS_PROFILES = {
    "Mental Model": {
      zhLabel: "心智模型（Why > How）",
      enLabel: "Mental Model (Why > How)",
      zhEmphasis: "优先强化第 1 节本质、第 3 节 2-3 层概念关系、第 8 节 10-20 个最小核心概念和第 9 节误区反转。",
      enEmphasis: "Put extra depth into Section 1 Essence, Section 3 layered Concept Map, Section 8 Minimum Mental Model (10-20 concepts), and Section 9 Misconceptions.",
      diagramHintZh: "Mind Map + Concept Graph + Decision Tree",
      diagramHintEn: "Mind Map + Concept Graph + Decision Tree",
    },
    "System Architecture": {
      zhLabel: "系统架构（对象、状态与边界）",
      enLabel: "System Architecture (Objects, State & Boundaries)",
      zhEmphasis: "优先强化第 2 节世界模型（Objects/Actors/State/Workflows/Systems）、第 6 节上下游生态依赖、第 7 节稳定原理与易变实现分层。",
      enEmphasis: "Put extra depth into Section 2 World Model (Objects, Actors, State, Workflows, Systems), Section 6 Ecosystem dependencies, and Section 7 Stable vs Volatile strata.",
      diagramHintZh: "System Map + Dependency Graph + Lifecycle Diagram",
      diagramHintEn: "System Map + Dependency Graph + Lifecycle Diagram",
    },
    "30-Day Mastery Plan": {
      zhLabel: "30 天掌握路径（诊断与实战闭环）",
      enLabel: "30-Day Mastery Plan (Diagnostic & Practice Loop)",
      zhEmphasis: "在完整保留 10 板块的同时，在第 4 节决策地图和第 5 节搜索空间中附带分阶段（第 1 周认知、第 2 周委派验收、第 3-4 周实战边界）自检清单。",
      enEmphasis: "Keep all 10 sections intact while structuring Section 4 Decisions and Section 5 Search Space into a 4-week progression (Week 1 Frame, Week 2 AI Verification, Weeks 3-4 Edge Cases).",
      diagramHintZh: "Decision Tree + Lifecycle Diagram + Concept Graph",
      diagramHintEn: "Decision Tree + Lifecycle Diagram + Concept Graph",
    },
  };

  const XML_ILLEGAL_CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFE\uFFFF]/g;

  function stripXmlControlChars(value) {
    return String(value ?? "").replace(XML_ILLEGAL_CONTROL_RE, "");
  }

  function sanitizeSurrogates(value) {
    const str = String(value ?? "");
    let out = "";
    for (let i = 0; i < str.length; i += 1) {
      const code = str.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff) {
        const next = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
        if (next >= 0xdc00 && next <= 0xdfff) {
          out += str[i] + str[i + 1];
          i += 1;
        }
      } else if (code < 0xdc00 || code > 0xdfff) {
        out += str[i];
      }
    }
    return out;
  }

  function sanitizeText(value, { singleLine = false } = {}) {
    let clean = sanitizeSurrogates(stripXmlControlChars(value));
    if (singleLine) {
      clean = clean.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ");
    } else {
      clean = clean.replace(/\r\n?/g, "\n");
    }
    return clean.trim();
  }

  function codePointLength(value) {
    return Array.from(sanitizeSurrogates(stripXmlControlChars(value))).length;
  }

  function clampText(value, maxLen, opts) {
    const clean = sanitizeText(value, opts);
    const cps = Array.from(clean);
    if (cps.length <= maxLen) return clean;
    return cps.slice(0, maxLen).join("").trim();
  }

  function sanitizeMarkdownText(value) {
    const raw = sanitizeText(value, { singleLine: false });
    if (!raw) return "";
    const normalizedLines = raw
      .split("\n")
      .map((line) =>
        line
          .trim()
          .replace(/^#+\s*/, "")
          .replace(/^>+\s*/, "")
          .replace(/^([-=*])\1{2,}\s*$/, "")
      )
      .filter(Boolean);
    let out = normalizedLines.join("; ");
    out = out.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    out = out.replace(/!?\[([^\]]*)\]\(\s*([^)]*)\)/g, (_, label, url) => {
      const compactUrl = url.replace(/\s+/g, "").toLowerCase();
      if (/^(?:javascript|vbscript|data):/.test(compactUrl)) {
        return `${label || "link"} (blocked-link)`;
      }
      return `${label} (${url.replace(/[()]/g, "")})`;
    });
    out = out.replace(/\b(?:javascript|vbscript|data)\s*:/gi, "blocked-scheme:");
    out = out.replace(/(^|\s)#+\s+/g, "$1");
    out = out.replace(/`{3,}|~{3,}/g, "'");
    return out.replace(/\s{2,}/g, " ").trim();
  }

  function sanitizeConfig(raw) {
    const topic = sanitizeText(raw?.topic, { singleLine: true });
    const lang = VALID_LANGS.has(raw?.lang) ? raw.lang : "ZH";
    const level = VALID_LEVELS.has(raw?.level) ? raw.level : "Practitioner";
    const focus = VALID_FOCUSES.has(raw?.focus) ? raw.focus : "Mental Model";
    const context = sanitizeText(raw?.context, { singleLine: false });
    return { topic, lang, level, focus, context };
  }

  function validateInput(raw) {
    const cfg = sanitizeConfig(raw);
    const topicLen = codePointLength(cfg.topic);
    const contextLen = codePointLength(cfg.context);
    if (!cfg.topic) {
      return {
        ok: false,
        code: "EMPTY_TOPIC",
        error: "请先输入一个工具、技术、学科或领域名称（例如：Docker 容器化、SQL 建模），或点击上方示例主题。已保留你当前的其他选项。",
        normalized: cfg,
        isPartial: true,
      };
    }
    if (topicLen > MAX_TOPIC_LENGTH) {
      return {
        ok: false,
        code: "TOPIC_TOO_LONG",
        error: `主题名称超过 ${MAX_TOPIC_LENGTH} 字符上限（当前 ${topicLen} 字符），请精简为核心领域名称后再生成。你的草稿已完整保留。`,
        normalized: cfg,
        isPartial: !cfg.context,
      };
    }
    if (contextLen > MAX_CONTEXT_LENGTH) {
      return {
        ok: false,
        code: "CONTEXT_TOO_LONG",
        error: `场景约束说明超过 ${MAX_CONTEXT_LENGTH} 字符上限（当前 ${contextLen} 字符），请精简后再生成。你的草稿已完整保留。`,
        normalized: cfg,
        isPartial: false,
      };
    }
    return {
      ok: true,
      code: "OK",
      error: "",
      normalized: cfg,
      isPartial: cfg.context.length === 0,
    };
  }

  function buildLearningMapPrompt(rawConfig) {
    const cfg = sanitizeConfig(rawConfig);
    const safeTopic = sanitizeMarkdownText(cfg.topic);
    const safeContext = sanitizeMarkdownText(cfg.context);
    const topic = safeTopic || "{工具 / 技术 / 学科 / 方法论 / 领域}";
    const levelInfo = LEVEL_PROFILES[cfg.level];
    const focusInfo = FOCUS_PROFILES[cfg.focus];

    if (cfg.lang === "EN") {
      const contextLine = safeContext
        ? `\nPersonal context & constraints: ${safeContext}\n`
        : "\nPersonal context & constraints: General AI-delegation workflow (no extra custom constraints supplied).\n";
      return [
        "# AI Era Learning Map Generator",
        "",
        `I want to understand **${topic}**.`,
        "",
        `- Learner Level: **${levelInfo.enLabel}**`,
        `- Output Focus: **${focusInfo.enLabel}**`,
        contextLine.trim(),
        "",
        "Assume AI can perform almost all operational tasks for me. Therefore, do **not** begin with installation, commands, syntax, APIs, menus, or step-by-step tutorials.",
        "",
        "Your goal is **not** to teach me how to operate it manually.",
        "Your goal is to help me build an accurate **Mental Model** and **World Model**, so I understand:",
        "- What it is (What)",
        "- Why it exists (Why)",
        "- When I should think of using it (When)",
        "- How it changes thinking, decision-making, and work (Impact)",
        "- Where it fits within the larger ecosystem (Where)",
        "",
        `Calibration for my level: ${levelInfo.enDirective}`,
        `Focus directive: ${focusInfo.enEmphasis}`,
        "",
        "Generate a well-structured `README.md` with these exact 10 sections:",
        "",
        "## 1. Essence",
        "- Answer in one sharp sentence: what is it fundamentally?",
        "- Why does it exist? What root problem does it solve?",
        "- What did people do before it? What new possibilities does it unlock?",
        "- Focus on **Why**, not **How**.",
        "",
        "## 2. World Model",
        "- Objects, Actors, State changes, Workflows, Systems it interacts with, and Value created.",
        "",
        "## 3. Concept Map",
        "- Organize the domain into 2-3 conceptual layers.",
        "- For every core concept specify: Entity, Action, Purpose, and Relationships.",
        "",
        "## 4. Decision Map",
        "- Instead of listing features, map real situations:",
        "- `Situation -> Decision -> Reason -> Expected Outcome`",
        "",
        "## 5. Search Space Expansion",
        "- Help me discover what I don't know I don't know:",
        "- Beginner questions rarely asked / Questions experts ask / Questions worth exploring next / Questions that define mastery.",
        "",
        "## 6. Ecosystem",
        "- Explain Upstream, Downstream, Alternatives, and Complements.",
        "",
        "## 7. Transferable Principles",
        "- Separate First principles, Transferable methodologies, Current implementation details, Stable knowledge, and Volatile knowledge.",
        "",
        "## 8. Minimum Mental Model",
        "- If I could remember only 10-20 concepts, rank them by leverage and explain why each matters.",
        "",
        "## 9. Common Misconceptions",
        "- List: Common misunderstanding -> Why it happens -> Better mental model.",
        "",
        "## 10. Summary",
        "- Complete this sentence:",
        `> What I truly gain from understanding ${topic} is not ________, but ________.`,
        "",
        "## Output Requirements",
        "- Generate a maintainable `README.md` ready for offline review.",
        `- Include Mermaid diagrams (${focusInfo.diagramHintEn}).`,
        "- Assume AI executes routine steps; optimize the human for intent, boundaries, verification evidence, and trade-offs.",
      ].join("\n");
    }

    const contextBlock = safeContext
      ? `\n- 补充背景与约束：${safeContext}`
      : "\n- 补充背景与约束：通用 AI 委派场景（未填写特定约束，请优先覆盖高频通用决策边界）";

    return [
      "# AI 时代学习地图生成器（AI Era Learning Map Generator）",
      "",
      `我想理解 **${topic}**。`,
      "",
      `- 学习者定位：**${levelInfo.zhLabel}**`,
      `- 输出侧重点：**${focusInfo.zhLabel}**${contextBlock}`,
      "",
      "假设 AI 可以替我完成绝大多数具体操作，因此**不要**从安装、命令、语法、API、菜单或操作步骤开始。",
      "",
      "你的目标**不是**教我如何手动操作它。",
      "你的目标是帮助我建立准确的 **Mental Model（心智模型）** 与 **World Model（世界模型）**，让我理解：",
      "- 它是什么（What）",
      "- 它为什么存在（Why）",
      "- 我什么时候应该想到它（When）",
      "- 它如何改变思考、决策与工作方式（Impact）",
      "- 它在整个生态系统中的位置（Where）",
      "",
      `层级校准：${levelInfo.zhDirective}`,
      `重点强化：${focusInfo.zhEmphasis}`,
      "",
      "请按以下 10 个板块生成一份结构清晰、可长期维护的 `README.md`：",
      "",
      "---",
      "",
      "# 1. 本质（Essence）",
      "- 用一句话回答：它究竟是什么？",
      "- 为什么它存在？解决什么根本问题？",
      "- 没有它时人们通常怎么办？它带来了哪些新的可能？",
      "- 重点解释 **Why**，而不是 **How**。",
      "",
      "# 2. 世界模型（World Model）",
      "- 它处理哪些对象（Objects）、涉及哪些角色（Actors）、管理哪些状态变化（State）？",
      "- 改变哪些工作流（Workflow）、与哪些系统交互（Systems）、创造哪些价值（Value）？",
      "",
      "# 3. 概念地图（Concept Map）",
      "- 按 **2～3 层**组织整个领域。",
      "- 每个重要概念标明：名词（Entity）、动词（Action）、目的（Purpose）、与其它概念的关系（Relationship）。",
      "",
      "# 4. 决策地图（Decision Map）",
      "- 不要介绍功能列表，用 `Situation ↓ Decision ↓ Reason ↓ Expected Outcome` 覆盖真实工作场景。",
      "",
      "# 5. 搜索空间扩展（Search Space Expansion）",
      "- 帮我发现「我不知道自己不知道什么」：初学者少问的问题、专家真正关心的问题、下一步值得探索的问题、决定领域上限的问题。",
      "",
      "# 6. 生态系统（Ecosystem）",
      "- 讲清上游（Upstream）、下游（Downstream）、替代方案（Alternatives）、互补方案（Complements）。",
      "",
      "# 7. 可迁移原则（Transferable Principles）",
      "- 清晰分层：第一性原理、可迁移方法论、当前实现细节、长期稳定知识 vs 易变知识。",
      "",
      "# 8. 最小心智模型（Minimum Mental Model）",
      "- 如果只能记住 **10～20 个核心概念**，按重要性排序并说明原因。",
      "",
      "# 9. 常见误区（Common Misconceptions）",
      "- 列出初学者常见误解、产生原因，以及更准确的心智模型。",
      "",
      "# 10. 总结（Summary）",
      `> 我在理解「${topic}」后真正获得的不是 ________，而是 ________。`,
      "",
      "# 输出要求",
      `- 优先使用 Mermaid 图示（${focusInfo.diagramHintZh}）。`,
      "- 默认 AI 负责所有具体操作；重点帮助人建立心智模型、世界模型、决策边界与结果验收标准。",
    ].join("\n");
  }

  function buildBlueprintData(rawConfig) {
    const cfg = sanitizeConfig(rawConfig);
    const topic = cfg.topic;
    const isEn = cfg.lang === "EN";
    const levelInfo = LEVEL_PROFILES[cfg.level];
    const focusInfo = FOCUS_PROFILES[cfg.focus];

    if (isEn) {
      return {
        topic,
        lang: cfg.lang,
        levelLabel: levelInfo.enLabel,
        focusLabel: focusInfo.enLabel,
        contextNote: cfg.context || "General AI-delegation baseline",
        sections: [
          {
            no: "01",
            title: "Essence",
            lead: `Define what ${topic} is in one irreducible sentence—focusing on the root problem before syntax.`,
            bullets: [
              `Before ${topic}: manual friction, hidden state, or unrepeatable steps`,
              `Core lever: turns ad-hoc effort into an explicit, verifiable abstraction`,
              `Human role: specify intent and acceptance criteria; AI executes mechanics`,
            ],
          },
          {
            no: "02",
            title: "World Model",
            lead: `Locate ${topic} across six real-world system dimensions.`,
            bullets: [
              `Objects & State: what entities ${topic} reads, mutates, or freezes`,
              `Actors & Workflows: human decision-maker, AI operator, runtime system`,
              `System Value: faster iteration, safer rollback, or clearer coordination`,
            ],
          },
          {
            no: "03",
            title: "Concept Map (3 Layers)",
            lead: `Structure ${topic} by dependency depth instead of alphabetical glossary order.`,
            bullets: [
              "Layer 1 · Immutable Primitives (physics & invariants)",
              "Layer 2 · Control Plane & Composition (relationships & levers)",
              "Layer 3 · Workflow & Collaboration Conventions (team/AI practices)",
            ],
          },
          {
            no: "04",
            title: "Decision Map",
            lead: `Trigger patterns where experts instinctively reach for ${topic}.`,
            bullets: [
              "Situation -> Decision -> Reason -> Expected Outcome",
              `When NOT to use ${topic} (avoiding over-engineering)`,
              cfg.focus === "30-Day Mastery Plan"
                ? "Week 1-4 checkpoint scenarios to verify real judgment"
                : "High-leverage delegation decisions with clear rollback paths",
            ],
          },
          {
            no: "05",
            title: "Search Space Expansion",
            lead: "Surface unknown unknowns so you ask sharper questions.",
            bullets: [
              "Beginner blind spots: hidden failure modes and silent defaults",
              "Expert questions: idempotency, observability, blast radius",
              "Mastery frontier: constraints that define the ceiling of the domain",
            ],
          },
          {
            no: "06",
            title: "Ecosystem",
            lead: `Map where ${topic} sits between upstream foundations and downstream tools.`,
            bullets: [
              "Upstream dependencies & mental prerequisites",
              "Downstream automation, monitoring, and AI agent hooks",
              "Alternatives (when simpler wins) & Complements (force multipliers)",
            ],
          },
          {
            no: "07",
            title: "Transferable Principles",
            lead: "Separate timeless mental models from fast-changing tool flags.",
            bullets: [
              "Stable core: first principles that outlive any single vendor",
              "Volatile layer: CLI flags, UI menus, version-specific defaults",
              "Transfer map: concepts reusable across adjacent engineering domains",
            ],
          },
          {
            no: "08",
            title: "Minimum Mental Model",
            lead: "The 10-20 highest-leverage concepts ranked by decision impact.",
            bullets: [
              "Tier A (Core 5): non-negotiable concepts needed on day one",
              "Tier B (Control 5-8): levers for safety, cost, and debugging",
              "Tier C (Scale 5-7): concepts unlocked when collaborating with AI/teams",
            ],
          },
          {
            no: "09",
            title: "Common Misconceptions",
            lead: `Correct the mental traps that stall learners of ${topic}.`,
            bullets: [
              "Trap: confusing syntax memorization with domain understanding",
              "Root cause: tutorial-first exposure without a world model",
              "Upgrade: evaluate state transitions and evidence, not commands",
            ],
          },
          {
            no: "10",
            title: "Summary Anchor",
            lead: `What I truly gain from ${topic} is not memorizing operational steps, but controlling system boundaries, trade-offs, and verification criteria while AI handles execution.`,
            bullets: [],
            isSummary: true,
          },
        ],
      };
    }

    return {
      topic,
      lang: cfg.lang,
      levelLabel: levelInfo.zhLabel,
      focusLabel: focusInfo.zhLabel,
      contextNote: cfg.context || "通用 AI 委派基准场景",
      sections: [
        {
          no: "01",
          title: "本质（Essence）",
          lead: `用一句话穿透「${topic}」的表象，先回答 Why 再谈 How。`,
          bullets: [
            `没有「${topic}」之前：手工重复、隐式状态或难以审计协作的痛点`,
            "核心杠杆：把模糊动作沉淀为可验证、可组合、可回退的抽象边界",
            "AI 时代分工：人守住意图与验收标准，AI 承担语法与操作步骤",
          ],
        },
        {
          no: "02",
          title: "世界模型（World Model）",
          lead: `在现实工程与知识体系中定位「${topic}」的六大要素。`,
          bullets: [
            `对象与状态（Objects & State）：${topic} 读取、变更与冻结的核心实体`,
            "角色与工作流（Actors & Workflow）：决策者、AI 执行器与底层运行时",
            "系统与价值（Systems & Value）：降低返工成本、放大协作上限",
          ],
        },
        {
          no: "03",
          title: "概念地图（3 层依赖）",
          lead: `按稳定度与依赖方向组织「${topic}」，而非零散词条堆砌。`,
          bullets: [
            "第一层 · 底层原语：长期不变的物理定律与数据结构",
            "第二层 · 控制平面：名词、动词、目的与核心约束杠杆",
            "第三层 · 协作约定：人机协作规范、自动化与团队最佳实践",
          ],
        },
        {
          no: "04",
          title: "决策地图（Decision Map）",
          lead: `用「情境 → 决策 → 原因 → 预期结果」明确何时该想到「${topic}」。`,
          bullets: [
            "高频触发情境：什么时候值得引入，什么时候不该过度设计",
            "AI 委派检查点：交给 AI 前必须声明的权限、范围与回滚路径",
            cfg.focus === "30-Day Mastery Plan"
              ? "30 天演练节拍：第 1 周立框架 → 第 2 周验输出 → 第 3-4 周攻边界"
              : "结果验收信号：用客观状态变化而非口头汇报判断是否完成",
          ],
        },
        {
          no: "05",
          title: "搜索空间扩展（未知之未知）",
          lead: "帮学习者看见「我不知道自己不知道什么」。",
          bullets: [
            "初学者常忽略的问题：隐藏默认值、静默失败与副作用边界",
            "专家真正关心的问题：幂等性、可观测性、爆炸半径与成本上限",
            "决定上限的问题：哪些底层权衡把普通使用者与架构者拉开差距",
          ],
        },
        {
          no: "06",
          title: "生态系统（Ecosystem）",
          lead: `看清「${topic}」在完整工具链中的上下游与位置。`,
          bullets: [
            "上游（Upstream）：它依赖哪些基础协议、理论或前置知识",
            "下游（Downstream）：它支撑哪些自动化、交付或 AI 代理工作流",
            "替代与互补（Alternatives & Complements）：横向对比与最佳拍档",
          ],
        },
        {
          no: "07",
          title: "可迁移原则（稳定 vs 易变）",
          lead: "把十年不变的原理与半年一变的参数彻底分层。",
          bullets: [
            "长期稳定层：第一性原理与跨领域通用方法论（值得牢记）",
            "易变实现层：具体命令参数、界面菜单与版本细节（随时交 AI 查）",
            "迁移视角：学透这一套模型后可直接复用到哪些相邻领域",
          ],
        },
        {
          no: "08",
          title: "最小心智模型（10–20 核心概念）",
          lead: "如果只保留最关键的概念骨架，按杠杆率分层排序。",
          bullets: [
            "A 级核心（5 个）：决定理解正确与否的不可删概念",
            "B 级控制（5–8 个）：决定安全边界、效率与排错速度的杠杆",
            "C 级协作（5–7 个）：多人及多 Agent 协同场景解锁的概念",
          ],
        },
        {
          no: "09",
          title: "常见误区（Misconceptions）",
          lead: `提前拆掉学习「${topic}」时最容易走弯路的三个认知陷阱。`,
          bullets: [
            "误区：把背语法、记菜单当成学会了该领域",
            "根因：从零散操作教程切入，缺少全局世界模型定位",
            "升级模型：先看对象状态流转，再决定让 AI 执行哪一步",
          ],
        },
        {
          no: "10",
          title: "总结锚点（Summary）",
          lead: `我真正获得的不是背熟「${topic}」的操作步骤，而是清晰掌控系统边界、关键决策权衡与 AI 结果验收标准的心智框架。`,
          bullets: [],
          isSummary: true,
        },
      ],
    };
  }

  function truncateLabel(text, maxChars) {
    const clean = sanitizeText(text, { singleLine: true });
    const cps = Array.from(clean);
    if (cps.length <= maxChars) return clean;
    return `${cps.slice(0, Math.max(1, maxChars - 1)).join("")}…`;
  }

  function createSvgNode(doc, tag, attrs, textContent) {
    const el = doc.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, sanitizeSurrogates(stripXmlControlChars(v)));
      }
    }
    if (textContent !== undefined) {
      el.textContent = sanitizeSurrogates(stripXmlControlChars(textContent));
    }
    return el;
  }

  function createSvgBlueprintElement(doc, rawConfig) {
    const cfg = sanitizeConfig(rawConfig);
    const topicTitle = truncateLabel(cfg.topic || "AI Learning Map", 28);
    const isEn = cfg.lang === "EN";
    const subtitle = `${cfg.level} · ${cfg.focus} · ${cfg.lang}`;

    const svg = createSvgNode(doc, "svg", {
      xmlns: SVG_NS,
      viewBox: "0 0 860 440",
      role: "img",
      "aria-label": isEn
        ? `${topicTitle} 10-Section Mental Model Blueprint Card`
        : `${topicTitle} 10 板块心智模型蓝图卡`,
    });

    svg.appendChild(
      createSvgNode(
        doc,
        "title",
        null,
        isEn
          ? `${topicTitle} — Learning Map Blueprint`
          : `${topicTitle} — AI 时代学习地图蓝图`
      )
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "desc",
        null,
        isEn
          ? `Offline SVG blueprint organizing ${topicTitle} across Essence, World Model, Concept Layers, Decision Map, Ecosystem, and Transferable Principles.`
          : `离线矢量蓝图卡：围绕 ${topicTitle} 展开本质、世界模型、概念分层、决策地图、生态位置与可迁移原则。`
      )
    );

    // Paper background & subtle frame
    svg.appendChild(
      createSvgNode(doc, "rect", {
        x: 4,
        y: 4,
        width: 852,
        height: 432,
        rx: 14,
        fill: "#f5f0e5",
        stroke: "#9f9482",
        "stroke-width": 2,
      })
    );
    svg.appendChild(
      createSvgNode(doc, "rect", {
        x: 18,
        y: 18,
        width: 824,
        height: 54,
        rx: 8,
        fill: "#1e242e",
      })
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "text",
        {
          x: 34,
          y: 41,
          fill: "#f0b5a4",
          "font-size": 11,
          "font-family": "monospace",
          "font-weight": "700",
        },
        "AI ERA LEARNING MAP BLUEPRINT · 10-SECTION MENTAL MODEL"
      )
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "text",
        {
          x: 34,
          y: 61,
          fill: "#f5f0e5",
          "font-size": 13,
          "font-family": "sans-serif",
        },
        subtitle
      )
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "text",
        {
          x: 826,
          y: 50,
          "text-anchor": "end",
          fill: "#d6d0c4",
          "font-size": 11,
          "font-family": "monospace",
        },
        "OFFLINE SVG"
      )
    );

    // Connectors from center node to 6 domain pillars
    const lines = [
      [430, 182, 165, 134],
      [430, 182, 695, 134],
      [430, 224, 165, 224],
      [430, 224, 695, 224],
      [430, 266, 165, 314],
      [430, 266, 695, 314],
    ];
    for (const [x1, y1, x2, y2] of lines) {
      svg.appendChild(
        createSvgNode(doc, "line", {
          x1,
          y1,
          x2,
          y2,
          stroke: "#a53f24",
          "stroke-width": 2,
          "stroke-dasharray": "5,4",
        })
      );
    }

    const pillars = isEn
      ? [
          { x: 24, y: 98, no: "01", title: "Essence (Why > How)", sub: "Root problem & new leverage", color: "#a53f24" },
          { x: 584, y: 98, no: "02", title: "World Model", sub: "Objects · Actors · State · Value", color: "#254b73" },
          { x: 24, y: 188, no: "03", title: "3-Layer Concept Map", sub: "Primitives -> Levers -> Workflow", color: "#254b73" },
          { x: 584, y: 188, no: "04-05", title: "Decisions & Search Space", sub: "Trigger -> Action -> Unknowns", color: "#1f5c43" },
          { x: 24, y: 278, no: "06-07", title: "Ecosystem & Principles", sub: "Stable core vs volatile syntax", color: "#1f5c43" },
          { x: 584, y: 278, no: "08-09", title: "Min Model & Traps", sub: "Top 10-20 concepts & flips", color: "#875511" },
        ]
      : [
          { x: 24, y: 98, no: "01", title: "本质（Why > How）", sub: "根本问题 · AI 委派前提", color: "#a53f24" },
          { x: 584, y: 98, no: "02", title: "世界模型（6 要素）", sub: "对象 · 角色 · 状态 · 工作流", color: "#254b73" },
          { x: 24, y: 188, no: "03", title: "三层概念图谱", sub: "底层原语 → 控制面 → 协作约定", color: "#254b73" },
          { x: 584, y: 188, no: "04-05", title: "决策地图与搜索空间", sub: "触发情境 · 未知之未知", color: "#1f5c43" },
          { x: 24, y: 278, no: "06-07", title: "生态位与可迁移原则", sub: "稳定原理 vs 易变实现分层", color: "#1f5c43" },
          { x: 584, y: 278, no: "08-09", title: "最小模型与常见误区", sub: "10-20 核心概念 · 认知反转", color: "#875511" },
        ];

    for (const box of pillars) {
      svg.appendChild(
        createSvgNode(doc, "rect", {
          x: box.x,
          y: box.y,
          width: 252,
          height: 70,
          rx: 9,
          fill: "#fbf8f1",
          stroke: box.color,
          "stroke-width": 1.8,
        })
      );
      svg.appendChild(
        createSvgNode(
          doc,
          "text",
          {
            x: box.x + 14,
            y: box.y + 22,
            fill: box.color,
            "font-size": 11,
            "font-family": "monospace",
            "font-weight": "800",
          },
          `SECTION ${box.no}`
        )
      );
      svg.appendChild(
        createSvgNode(
          doc,
          "text",
          {
            x: box.x + 14,
            y: box.y + 42,
            fill: "#1e242e",
            "font-size": 14,
            "font-family": "sans-serif",
            "font-weight": "700",
          },
          box.title
        )
      );
      svg.appendChild(
        createSvgNode(
          doc,
          "text",
          {
            x: box.x + 14,
            y: box.y + 60,
            fill: "#4e5868",
            "font-size": 11.5,
            "font-family": "sans-serif",
          },
          box.sub
        )
      );
    }

    // Center focal card
    svg.appendChild(
      createSvgNode(doc, "rect", {
        x: 306,
        y: 162,
        width: 248,
        height: 122,
        rx: 12,
        fill: "#f3dfd5",
        stroke: "#a53f24",
        "stroke-width": 2.6,
      })
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "text",
        {
          x: 430,
          y: 192,
          "text-anchor": "middle",
          fill: "#6f2612",
          "font-size": 11,
          "font-family": "monospace",
          "font-weight": "800",
        },
        isEn ? "TARGET DOMAIN" : "目标主题"
      )
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "text",
        {
          x: 430,
          y: 224,
          "text-anchor": "middle",
          fill: "#1e242e",
          "font-size": 17,
          "font-family": "serif",
          "font-weight": "800",
        },
        topicTitle
      )
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "text",
        {
          x: 430,
          y: 252,
          "text-anchor": "middle",
          fill: "#4e5868",
          "font-size": 11.5,
          "font-family": "sans-serif",
        },
        isEn ? "Human: Intent & Boundaries" : "人守意图边界 · AI 负责操作"
      )
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "text",
        {
          x: 430,
          y: 270,
          "text-anchor": "middle",
          fill: "#6f2612",
          "font-size": 10.5,
          "font-family": "monospace",
        },
        cfg.context ? truncateLabel(cfg.context, 28) : isEn ? "10-Section Prompt Ready" : "10 板块框架已就绪"
      )
    );

    // Bottom Section 10 anchor strip
    svg.appendChild(
      createSvgNode(doc, "rect", {
        x: 24,
        y: 368,
        width: 812,
        height: 48,
        rx: 8,
        fill: "#dce6f1",
        stroke: "#254b73",
        "stroke-width": 1.5,
      })
    );
    svg.appendChild(
      createSvgNode(
        doc,
        "text",
        {
          x: 430,
          y: 397,
          "text-anchor": "middle",
          fill: "#1e242e",
          "font-size": 13,
          "font-family": "sans-serif",
          "font-weight": "700",
        },
        isEn
          ? `10. Summary: Gain mental-model judgment over ${topicTitle}, not fragile syntax memorization.`
          : `10. 总结锚点：真正获得的不是死记「${topicTitle}」步骤，而是边界判断与可迁移心智模型。`
      )
    );

    return svg;
  }

  function escapeXml(str) {
    return sanitizeSurrogates(stripXmlControlChars(str))
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function buildSvgBlueprintMarkup(rawConfig) {
    const cfg = sanitizeConfig(rawConfig);
    const topicTitle = escapeXml(truncateLabel(cfg.topic || "AI Learning Map", 28));
    const subtitle = escapeXml(`${cfg.level} · ${cfg.focus} · ${cfg.lang}`);
    const isEn = cfg.lang === "EN";
    const summaryText = escapeXml(
      isEn
        ? `10. Summary: Gain mental-model judgment over ${truncateLabel(cfg.topic || "this domain", 28)}, not fragile syntax memorization.`
        : `10. 总结锚点：真正获得的不是死记「${truncateLabel(cfg.topic || "该领域", 24)}」步骤，而是边界判断与可迁移心智模型。`
    );
    return [
      `<svg xmlns="${SVG_NS}" viewBox="0 0 860 440" role="img" aria-label="${topicTitle}">`,
      `<title>${topicTitle}</title>`,
      `<desc>${subtitle}</desc>`,
      `<rect x="4" y="4" width="852" height="432" rx="14" fill="#f5f0e5" stroke="#9f9482" stroke-width="2"/>`,
      `<rect x="18" y="18" width="824" height="54" rx="8" fill="#1e242e"/>`,
      `<text x="34" y="41" fill="#f0b5a4" font-size="11" font-family="monospace" font-weight="700">AI ERA LEARNING MAP BLUEPRINT · 10-SECTION MENTAL MODEL</text>`,
      `<text x="34" y="61" fill="#f5f0e5" font-size="13" font-family="sans-serif">${subtitle}</text>`,
      `<rect x="306" y="162" width="248" height="122" rx="12" fill="#f3dfd5" stroke="#a53f24" stroke-width="2.6"/>`,
      `<text x="430" y="224" text-anchor="middle" fill="#1e242e" font-size="17" font-family="serif" font-weight="800">${topicTitle}</text>`,
      `<rect x="24" y="368" width="812" height="48" rx="8" fill="#dce6f1" stroke="#254b73" stroke-width="1.5"/>`,
      `<text x="430" y="397" text-anchor="middle" fill="#1e242e" font-size="13" font-family="sans-serif" font-weight="700">${summaryText}</text>`,
      `</svg>`,
    ].join("");
  }

  function encodeStateHash(rawConfig) {
    const cfg = sanitizeConfig(rawConfig);
    const params = new URLSearchParams();
    if (cfg.topic) params.set("topic", clampText(cfg.topic, MAX_TOPIC_LENGTH, { singleLine: true }));
    params.set("lang", cfg.lang);
    params.set("level", cfg.level);
    params.set("focus", cfg.focus);
    if (cfg.context) params.set("context", clampText(cfg.context, MAX_CONTEXT_LENGTH, { singleLine: false }));
    return `#${params.toString()}`;
  }

  function decodeStateHash(hashStr) {
    const raw = String(hashStr ?? "").replace(/^#/, "");
    if (!raw || !raw.includes("=")) return null;
    const params = new URLSearchParams(raw);
    if (!params.has("topic")) return null;
    const rawTopic = sanitizeText(params.get("topic") ?? "", { singleLine: true });
    const rawContext = sanitizeText(params.get("context") ?? "", { singleLine: false });
    const wasTruncated =
      codePointLength(rawTopic) > MAX_TOPIC_LENGTH ||
      codePointLength(rawContext) > MAX_CONTEXT_LENGTH;
    const cfg = sanitizeConfig({
      topic: clampText(rawTopic, MAX_TOPIC_LENGTH, { singleLine: true }),
      lang: params.get("lang"),
      level: params.get("level"),
      focus: params.get("focus"),
      context: clampText(rawContext, MAX_CONTEXT_LENGTH, { singleLine: false }),
    });
    return { config: cfg, wasTruncated };
  }

  function filterAtlas(items, { topic = "ALL", model = "ALL", query = "", limit = 15 } = {}) {
    const q = String(query ?? "").trim().toLowerCase();
    const matched = items.filter((item) => {
      if (topic !== "ALL" && item.topic !== topic) return false;
      if (model !== "ALL" && item.model !== model) return false;
      if (q) {
        const hay = `${item.title} ${item.topicLabel} ${item.modelLabel} ${item.summary} ${item.metrics}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const cap = Number.isFinite(limit) && limit > 0 ? limit : matched.length;
    return {
      totalMatched: matched.length,
      visible: matched.slice(0, cap),
      truncated: matched.length > cap,
    };
  }

  function renderAtlasCard(doc, item) {
    const card = doc.createElement("article");
    card.className = item.recommended ? "atlas-card is-recommended" : "atlas-card";

    const badges = doc.createElement("div");
    badges.className = "card-badges";

    const topicBadge = doc.createElement("span");
    topicBadge.className = "badge badge-topic";
    topicBadge.textContent = item.topicLabel;
    badges.appendChild(topicBadge);

    const modelBadge = doc.createElement("span");
    modelBadge.className = "badge badge-model";
    modelBadge.textContent = item.modelLabel;
    badges.appendChild(modelBadge);

    if (item.recommended) {
      const recBadge = doc.createElement("span");
      recBadge.className = "badge badge-rec";
      recBadge.textContent = "推荐主版";
      badges.appendChild(recBadge);
    }

    const title = doc.createElement("h3");
    title.textContent = item.title;

    const desc = doc.createElement("p");
    desc.textContent = item.summary;

    const foot = doc.createElement("div");
    foot.className = "atlas-card-foot";

    const meta = doc.createElement("span");
    meta.className = "atlas-meta-note";
    meta.textContent = item.metrics;

    const link = doc.createElement("a");
    link.className = "btn btn-subtle";
    link.href = item.href;
    link.textContent = "离线打开地图 →";

    foot.appendChild(meta);
    foot.appendChild(link);

    card.appendChild(badges);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(foot);
    return card;
  }

  function readSavedDraft() {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      const cfg = sanitizeConfig(parsed);
      return cfg.topic || cfg.context ? cfg : null;
    } catch {
      return null;
    }
  }

  function writeSavedDraft(cfg) {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // Safe no-op in restricted/private browsing contexts
    }
  }

  function clearSavedDraft() {
    try {
      globalThis.localStorage?.removeItem(STORAGE_KEY);
    } catch {
      // Safe no-op
    }
  }

  function mount(options = {}) {
    if (typeof document === "undefined") return null;

    const renderItem = typeof options.renderItem === "function" ? options.renderItem : renderAtlasCard;
    const form = document.getElementById("generator-form");
    if (!form) return null;

    const topicInput = document.getElementById("topic-input");
    const topicCounter = document.getElementById("topic-counter");
    const contextInput = document.getElementById("context-input");
    const contextCounter = document.getElementById("context-counter");
    const levelSelect = document.getElementById("level-select");
    const focusSelect = document.getElementById("focus-select");
    const langRadios = [...form.querySelectorAll('input[name="lang"]')];

    const draftRecoveryBanner = document.getElementById("draft-recovery-banner");
    const draftRecoveryText = document.getElementById("draft-recovery-text");
    const restoreDraftBtn = document.getElementById("restore-draft-btn");
    const dismissDraftBtn = document.getElementById("dismiss-draft-btn");

    const offlineBanner = document.getElementById("offline-banner");
    const offlineBannerText = document.getElementById("offline-banner-text");
    const networkPill = document.getElementById("network-pill");
    const networkPillText = document.getElementById("network-pill-text");

    const errorBanner = document.getElementById("error-banner");
    const partialBanner = document.getElementById("partial-banner");
    const resetConfirm = document.getElementById("reset-confirm");
    const confirmResetBtn = document.getElementById("confirm-reset-btn");
    const cancelResetBtn = document.getElementById("cancel-reset-btn");

    const generateBtn = document.getElementById("generate-btn");
    const cancelBtn = document.getElementById("cancel-btn");
    const resetBtn = document.getElementById("reset-btn");
    const starterChipsWrap = document.getElementById("starter-chips");

    const outputPanel = document.getElementById("output-panel");
    const emptyState = document.getElementById("empty-state");
    const loadingState = document.getElementById("loading-state");
    const populatedState = document.getElementById("populated-state");
    const disabledReason = document.getElementById("disabled-reason");

    const copyPromptBtn = document.getElementById("copy-prompt-btn");
    const downloadMdBtn = document.getElementById("download-md-btn");
    const downloadSvgBtn = document.getElementById("download-svg-btn");
    const copyShareBtn = document.getElementById("copy-share-btn");
    const manualCopyToggle = document.getElementById("manual-copy-toggle");
    const actionToast = document.getElementById("action-toast");

    const permissionBox = document.getElementById("permission-denied-box");
    const permissionText = document.getElementById("permission-denied-text");
    const manualCopyTextarea = document.getElementById("manual-copy-textarea");
    const manualSelectAllBtn = document.getElementById("manual-select-all-btn");
    const manualCloseBtn = document.getElementById("manual-close-btn");

    const tabButtons = [...document.querySelectorAll('[role="tab"]')];
    const tabPanels = [...document.querySelectorAll('[role="tabpanel"]')];
    const blueprintMeta = document.getElementById("blueprint-meta");
    const blueprintList = document.getElementById("blueprint-list");
    const svgPreviewBox = document.getElementById("svg-preview-box");
    const promptOutputPre = document.getElementById("prompt-output-pre");

    const hubSearch = document.getElementById("hub-search");
    const atlasCount = document.getElementById("atlas-count");
    const atlasGrid = document.getElementById("atlas-grid");
    const atlasEmptyState = document.getElementById("atlas-empty-state");
    const atlasResetBtn = document.getElementById("atlas-reset-btn");
    const atlasLimitBtn = document.getElementById("atlas-limit-btn");
    const topicFilterBtns = [...document.querySelectorAll("[data-topic-filter]")];
    const modelFilterBtns = [...document.querySelectorAll("[data-model-filter]")];

    let isComposingTopic = false;
    let isComposingSearch = false;
    let activeAbortController = null;
    let currentGenerated = null;
    let hasUnsavedDraft = false;

    const atlasState = {
      topic: "ALL",
      model: "ALL",
      query: "",
      limit: 6,
    };

    const outputActionBtns = [
      copyPromptBtn,
      downloadMdBtn,
      downloadSvgBtn,
      copyShareBtn,
      manualCopyToggle,
    ].filter(Boolean);

    function getFormConfig() {
      const checkedLang = langRadios.find((r) => r.checked)?.value || "ZH";
      return {
        topic: topicInput.value,
        lang: checkedLang,
        level: levelSelect.value,
        focus: focusSelect.value,
        context: contextInput.value,
      };
    }

    function applyFormConfig(cfg) {
      topicInput.value = cfg.topic || "";
      contextInput.value = cfg.context || "";
      levelSelect.value = VALID_LEVELS.has(cfg.level) ? cfg.level : "Practitioner";
      focusSelect.value = VALID_FOCUSES.has(cfg.focus) ? cfg.focus : "Mental Model";
      for (const radio of langRadios) {
        radio.checked = radio.value === (VALID_LANGS.has(cfg.lang) ? cfg.lang : "ZH");
      }
      updateCharCounters();
    }

    function updateCharCounters() {
      const tLen = codePointLength(topicInput.value);
      topicCounter.textContent = `${tLen} / ${MAX_TOPIC_LENGTH}`;
      topicCounter.classList.toggle("is-near-limit", tLen >= 95 && tLen < MAX_TOPIC_LENGTH);
      topicCounter.classList.toggle("is-at-limit", tLen >= MAX_TOPIC_LENGTH);

      const cLen = codePointLength(contextInput.value);
      contextCounter.textContent = `${cLen} / ${MAX_CONTEXT_LENGTH}`;
      contextCounter.classList.toggle("is-near-limit", cLen >= 320 && cLen < MAX_CONTEXT_LENGTH);
      contextCounter.classList.toggle("is-at-limit", cLen >= MAX_CONTEXT_LENGTH);
    }

    function setOutputActionsEnabled(enabled) {
      for (const btn of outputActionBtns) {
        btn.disabled = !enabled;
        btn.setAttribute("aria-disabled", String(!enabled));
      }
      if (disabledReason) {
        disabledReason.hidden = enabled;
      }
    }

    function showToast(message) {
      if (!actionToast) return;
      actionToast.textContent = message;
      actionToast.hidden = false;
    }

    function hideToast() {
      if (actionToast) actionToast.hidden = true;
    }

    function showError(message) {
      errorBanner.textContent = message;
      errorBanner.hidden = false;
    }

    function clearError() {
      errorBanner.textContent = "";
      errorBanner.hidden = true;
    }

    function openManualCopyFallback(text, reasonText) {
      if (!permissionBox) return;
      permissionText.textContent = reasonText;
      manualCopyTextarea.value = text;
      permissionBox.hidden = false;
      manualCopyTextarea.focus();
      manualCopyTextarea.select();
    }

    function updateNetworkUI() {
      const online = typeof navigator === "undefined" ? true : navigator.onLine !== false;
      if (networkPill && networkPillText) {
        networkPill.classList.toggle("is-offline", !online);
        networkPillText.textContent = online ? "Offline-Ready · 本地零外链" : "离线模式 · 本地全功能可用";
      }
      if (offlineBanner && offlineBannerText) {
        offlineBanner.classList.toggle("is-offline", !online);
        offlineBanner.classList.toggle("is-info", online);
        offlineBannerText.textContent = online
          ? "100% 离线就绪（零外部 CDN）：学习地图生成器与 17 份 HTML 地图均在本地运行，断网也可继续生成、下载与阅读。"
          : "当前处于离线模式（Offline）：学习地图生成器、SVG 蓝图导出与全部 17 份页面仍可正常使用；仅 zturnsgo.com 外部链接需恢复联网。";
      }
    }

    function renderPopulatedOutput(cfg) {
      const promptText = buildLearningMapPrompt(cfg);
      const blueprint = buildBlueprintData(cfg);
      const svgEl = createSvgBlueprintElement(document, cfg);
      const shareHash = encodeStateHash(cfg);

      currentGenerated = {
        config: cfg,
        promptText,
        blueprint,
        shareHash,
      };

      // Update URL hash cleanly without scrolling
      try {
        if (globalThis.history?.replaceState) {
          globalThis.history.replaceState(null, "", shareHash);
        }
      } catch {
        // Ignore restricted history API contexts
      }

      // Meta tags
      const metaTags = [
        `主题: ${blueprint.topic}`,
        `语言: ${blueprint.lang}`,
        `层级: ${blueprint.levelLabel}`,
        `聚焦: ${blueprint.focusLabel}`,
      ].map((txt) => {
        const span = document.createElement("span");
        span.className = "meta-tag";
        span.textContent = txt;
        return span;
      });
      blueprintMeta.replaceChildren(...metaTags);

      // 10-Section visual blueprint cards via pure DOM builder
      const cards = blueprint.sections.map((sec) => {
        const card = document.createElement("article");
        card.className = sec.isSummary ? "blueprint-card is-summary" : "blueprint-card";

        const no = document.createElement("span");
        no.className = "blueprint-card-no";
        no.textContent = `SECTION ${sec.no}`;

        const heading = document.createElement("h4");
        heading.textContent = sec.title;

        const lead = document.createElement("p");
        lead.textContent = sec.lead;

        card.appendChild(no);
        card.appendChild(heading);
        card.appendChild(lead);

        if (sec.bullets && sec.bullets.length > 0) {
          const ul = document.createElement("ul");
          for (const b of sec.bullets) {
            const li = document.createElement("li");
            li.textContent = b;
            ul.appendChild(li);
          }
          card.appendChild(ul);
        }
        return card;
      });
      blueprintList.replaceChildren(...cards);

      // Live standalone SVG card
      svgPreviewBox.replaceChildren(svgEl);

      // Full prompt text
      promptOutputPre.textContent = promptText;

      // Partial state banner (missing optional custom context)
      if (partialBanner) {
        partialBanner.hidden = cfg.context.length > 0;
      }

      // Transition states
      outputPanel.setAttribute("aria-busy", "false");
      emptyState.hidden = true;
      loadingState.hidden = true;
      populatedState.hidden = false;
      setOutputActionsEnabled(true);
      if (permissionBox) permissionBox.hidden = true;
      showToast("已生成 10 板块心智蓝图、提示词与离线矢量卡，分享链接已同步到地址栏。");
    }

    function runGeneration(overrideConfig) {
      clearError();
      hideToast();
      if (resetConfirm) resetConfirm.hidden = true;

      const input = overrideConfig || getFormConfig();
      const validation = validateInput(input);
      if (!validation.ok) {
        showError(validation.error);
        // Preserve draft and keep output honest
        if (!currentGenerated) {
          emptyState.hidden = false;
          loadingState.hidden = true;
          populatedState.hidden = true;
          setOutputActionsEnabled(false);
        }
        topicInput.focus();
        return;
      }

      const cfg = validation.normalized;
      writeSavedDraft(cfg);
      hasUnsavedDraft = true;
      if (draftRecoveryBanner) draftRecoveryBanner.hidden = true;

      // Cancel any in-flight transition cleanly
      if (activeAbortController) {
        activeAbortController.abort();
      }
      const controller = new AbortController();
      activeAbortController = controller;

      // Loading transition state (brief, accessible, cancelable)
      outputPanel.setAttribute("aria-busy", "true");
      emptyState.hidden = true;
      populatedState.hidden = true;
      loadingState.hidden = false;
      if (cancelBtn) cancelBtn.hidden = false;
      if (generateBtn) generateBtn.disabled = true;

      const reducedMotion =
        typeof globalThis.matchMedia === "function" &&
        globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const delayMs = reducedMotion ? 10 : 140;

      const timerId = setTimeout(() => {
        if (controller.signal.aborted) return;
        activeAbortController = null;
        if (cancelBtn) cancelBtn.hidden = true;
        if (generateBtn) generateBtn.disabled = false;
        renderPopulatedOutput(cfg);
      }, delayMs);

      controller.signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timerId);
          outputPanel.setAttribute("aria-busy", "false");
          loadingState.hidden = true;
          if (cancelBtn) cancelBtn.hidden = true;
          if (generateBtn) generateBtn.disabled = false;
          if (currentGenerated) {
            populatedState.hidden = false;
          } else {
            emptyState.hidden = false;
          }
          showToast("已取消本次生成操作，表单草稿已保留。");
        },
        { once: true }
      );
    }

    // Starter topic chips
    if (starterChipsWrap) {
      const chips = STARTER_TOPICS.map((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn";
        btn.textContent = item.label;
        btn.addEventListener("click", () => {
          applyFormConfig({
            ...getFormConfig(),
            topic: item.topic,
            lang: item.lang,
          });
          runGeneration();
        });
        return btn;
      });
      starterChipsWrap.replaceChildren(...chips);
    }

    // Strict CJK IME guards on topic input
    topicInput.addEventListener("compositionstart", () => {
      isComposingTopic = true;
    });
    topicInput.addEventListener("compositionend", () => {
      isComposingTopic = false;
    });
    topicInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        if (e.isComposing || e.keyCode === 229 || isComposingTopic) {
          return;
        }
        e.preventDefault();
        runGeneration();
      }
    });

    const handleDraftInput = () => {
      updateCharCounters();
      clearError();
      const cfg = sanitizeConfig(getFormConfig());
      if (cfg.topic || cfg.context) {
        writeSavedDraft(cfg);
        hasUnsavedDraft = true;
      }
    };

    topicInput.addEventListener("input", handleDraftInput);
    contextInput.addEventListener("input", handleDraftInput);
    levelSelect.addEventListener("change", handleDraftInput);
    focusSelect.addEventListener("change", handleDraftInput);
    for (const r of langRadios) {
      r.addEventListener("change", handleDraftInput);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      runGeneration();
    });

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        if (activeAbortController) {
          activeAbortController.abort();
          activeAbortController = null;
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const cfg = sanitizeConfig(getFormConfig());
        if (cfg.topic || cfg.context || currentGenerated) {
          if (resetConfirm) resetConfirm.hidden = false;
          confirmResetBtn?.focus();
        } else {
          clearError();
          hideToast();
        }
      });
    }

    if (cancelResetBtn) {
      cancelResetBtn.addEventListener("click", () => {
        if (resetConfirm) resetConfirm.hidden = true;
      });
    }

    if (confirmResetBtn) {
      confirmResetBtn.addEventListener("click", () => {
        if (activeAbortController) {
          activeAbortController.abort();
          activeAbortController = null;
        }
        clearSavedDraft();
        hasUnsavedDraft = false;
        currentGenerated = null;
        applyFormConfig({
          topic: "",
          lang: "ZH",
          level: "Practitioner",
          focus: "Mental Model",
          context: "",
        });
        clearError();
        if (partialBanner) partialBanner.hidden = true;
        if (resetConfirm) resetConfirm.hidden = true;
        if (permissionBox) permissionBox.hidden = true;
        populatedState.hidden = true;
        loadingState.hidden = true;
        emptyState.hidden = false;
        setOutputActionsEnabled(false);
        try {
          if (globalThis.history?.replaceState) {
            globalThis.history.replaceState(null, "", "#generator");
          }
        } catch {
          // ignore
        }
        showToast("已清空草稿并重置为初始空状态。");
      });
    }

    // Tabs switching
    function activateTab(tabId) {
      for (const btn of tabButtons) {
        const selected = btn.id === tabId;
        btn.setAttribute("aria-selected", String(selected));
      }
      for (const panel of tabPanels) {
        panel.hidden = panel.getAttribute("aria-labelledby") !== tabId;
      }
    }

    for (const btn of tabButtons) {
      btn.addEventListener("click", () => activateTab(btn.id));
    }

    // Clipboard copy with genuine Permission Denied fallback
    async function copyWithFallback(text, successMsg, label) {
      if (!text) return;
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
          throw new Error("Clipboard API unavailable or permission denied");
        }
        await navigator.clipboard.writeText(text);
        if (permissionBox) permissionBox.hidden = true;
        showToast(successMsg);
      } catch {
        hideToast();
        openManualCopyFallback(
          text,
          `浏览器未授予剪贴板写入权限（Permission Denied / 离线本地协议受限），请直接按 Cmd/Ctrl + C 复制下方「${label}」。`
        );
      }
    }

    copyPromptBtn?.addEventListener("click", () => {
      if (!currentGenerated) return;
      copyWithFallback(
        currentGenerated.promptText,
        "已复制完整的 10 板块 AI 学习地图提示词到剪贴板。",
        "10 板块提示词"
      );
    });

    copyShareBtn?.addEventListener("click", () => {
      if (!currentGenerated) return;
      const base = globalThis.location?.href ? globalThis.location.href.split("#")[0] : "";
      const shareUrl = `${base}${currentGenerated.shareHash}`;
      copyWithFallback(shareUrl, "已复制可分享的参数化学习地图链接。", "分享链接");
    });

    manualCopyToggle?.addEventListener("click", () => {
      if (!currentGenerated) return;
      openManualCopyFallback(
        currentGenerated.promptText,
        "本地手动复制模式（无权限依赖）：选中下方文本后按 Cmd/Ctrl + C 即可复制。"
      );
    });

    manualSelectAllBtn?.addEventListener("click", () => {
      manualCopyTextarea.focus();
      manualCopyTextarea.select();
    });

    manualCloseBtn?.addEventListener("click", () => {
      if (permissionBox) permissionBox.hidden = true;
    });

    function triggerDownload(filename, content, mimeType) {
      try {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast(`已触发本地下载：${filename}`);
      } catch {
        showError("文件导出失败，请使用手动复制面板保存内容。");
      }
    }

    downloadMdBtn?.addEventListener("click", () => {
      if (!currentGenerated) return;
      const cleanSlug = currentGenerated.config.topic
        .replace(/[^\w\u4e00-\u9fff-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const slug = Array.from(cleanSlug).slice(0, 48).join("") || "learning-map";
      triggerDownload(
        `${slug}-learning-map.md`,
        currentGenerated.promptText,
        "text/markdown;charset=utf-8"
      );
    });

    downloadSvgBtn?.addEventListener("click", () => {
      if (!currentGenerated) return;
      const cleanSlug = currentGenerated.config.topic
        .replace(/[^\w\u4e00-\u9fff-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const slug = Array.from(cleanSlug).slice(0, 48).join("") || "learning-map";
      let svgText = "";
      const liveSvg = svgPreviewBox?.querySelector("svg");
      if (liveSvg && typeof XMLSerializer !== "undefined") {
        svgText = new XMLSerializer().serializeToString(liveSvg);
      } else {
        svgText = buildSvgBlueprintMarkup(currentGenerated.config);
      }
      triggerDownload(
        `${slug}-blueprint-card.svg`,
        `<?xml version="1.0" encoding="UTF-8"?>\n${svgText}`,
        "image/svg+xml;charset=utf-8"
      );
    });

    // Atlas Showcase Filter & Pagination/Limit Rendering
    function renderAtlas() {
      const result = filterAtlas(ATLAS_CATALOG, atlasState);
      const cards = result.visible.map((item) => renderItem(document, item));
      atlasGrid.replaceChildren(...cards);

      if (atlasCount) {
        atlasCount.textContent = result.truncated
          ? `显示 ${result.visible.length} / 匹配 ${result.totalMatched} 份（共 ${ATLAS_CATALOG.length} 份）`
          : `显示 ${result.visible.length} / 共 ${ATLAS_CATALOG.length} 份学习地图`;
      }

      if (atlasEmptyState) {
        atlasEmptyState.hidden = result.totalMatched > 0;
      }

      if (atlasLimitBtn) {
        const isCompact = atlasState.limit <= 6;
        atlasLimitBtn.textContent = isCompact
          ? `展开全部（${result.totalMatched} 份）`
          : "切换紧凑视图（限 6 份）";
        atlasLimitBtn.hidden = result.totalMatched <= 6;
      }
    }

    if (hubSearch) {
      hubSearch.addEventListener("compositionstart", () => {
        isComposingSearch = true;
      });
      hubSearch.addEventListener("compositionend", () => {
        isComposingSearch = false;
        atlasState.query = hubSearch.value;
        renderAtlas();
      });
      hubSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && (e.isComposing || e.keyCode === 229 || isComposingSearch)) {
          return;
        }
      });
      hubSearch.addEventListener("input", () => {
        if (isComposingSearch) return;
        atlasState.query = hubSearch.value;
        renderAtlas();
      });
    }

    for (const btn of topicFilterBtns) {
      btn.addEventListener("click", () => {
        atlasState.topic = btn.dataset.topicFilter || "ALL";
        for (const b of topicFilterBtns) {
          b.setAttribute("aria-pressed", String(b === btn));
        }
        renderAtlas();
      });
    }

    for (const btn of modelFilterBtns) {
      btn.addEventListener("click", () => {
        atlasState.model = btn.dataset.modelFilter || "ALL";
        for (const b of modelFilterBtns) {
          b.setAttribute("aria-pressed", String(b === btn));
        }
        renderAtlas();
      });
    }

    atlasLimitBtn?.addEventListener("click", () => {
      atlasState.limit = atlasState.limit <= 6 ? ATLAS_CATALOG.length : 6;
      renderAtlas();
    });

    atlasResetBtn?.addEventListener("click", () => {
      atlasState.topic = "ALL";
      atlasState.model = "ALL";
      atlasState.query = "";
      atlasState.limit = 15;
      if (hubSearch) hubSearch.value = "";
      for (const b of topicFilterBtns) {
        b.setAttribute("aria-pressed", String(b.dataset.topicFilter === "ALL"));
      }
      for (const b of modelFilterBtns) {
        b.setAttribute("aria-pressed", String(b.dataset.modelFilter === "ALL"));
      }
      renderAtlas();
    });

    // Offline / Online listeners
    globalThis.addEventListener?.("online", updateNetworkUI);
    globalThis.addEventListener?.("offline", updateNetworkUI);

    // Interrupted operation guard before closing an unsaved in-flight session
    globalThis.addEventListener?.("beforeunload", (e) => {
      if (activeAbortController || (hasUnsavedDraft && !currentGenerated && topicInput.value.trim())) {
        e.preventDefault();
        e.returnValue = "";
      }
    });

    // URL hash restore OR saved localStorage draft recovery banner
    function tryRestoreFromHash() {
      const decoded = decodeStateHash(globalThis.location?.hash);
      if (decoded && decoded.config.topic) {
        applyFormConfig(decoded.config);
        renderPopulatedOutput(decoded.config);
        if (decoded.wasTruncated) {
          showToast("分享链接中的超长字段已按字符上限安全截断并完成还原。");
        }
        return true;
      }
      return false;
    }

    globalThis.addEventListener?.("hashchange", () => {
      tryRestoreFromHash();
    });

    // Initial mount setup
    setOutputActionsEnabled(false);
    updateCharCounters();
    updateNetworkUI();
    renderAtlas();

    const restoredHash = tryRestoreFromHash();
    if (!restoredHash) {
      const savedDraft = readSavedDraft();
      if (savedDraft && draftRecoveryBanner && draftRecoveryText) {
        draftRecoveryText.textContent = `检测到上次保存的本地草稿「${savedDraft.topic || "未命名草稿"}」，可一键恢复或清除。`;
        draftRecoveryBanner.hidden = false;
        restoreDraftBtn?.addEventListener("click", () => {
          applyFormConfig(savedDraft);
          draftRecoveryBanner.hidden = true;
          if (savedDraft.topic) {
            runGeneration(savedDraft);
          }
        });
        dismissDraftBtn?.addEventListener("click", () => {
          clearSavedDraft();
          draftRecoveryBanner.hidden = true;
        });
      }
    }

    return {
      runGeneration,
      renderAtlas,
      getState: () => ({ currentGenerated, atlasState }),
    };
  }

  const api = {
    STORAGE_KEY,
    MAX_TOPIC_LENGTH,
    MAX_CONTEXT_LENGTH,
    STARTER_TOPICS,
    ATLAS_CATALOG,
    stripXmlControlChars,
    sanitizeSurrogates,
    sanitizeMarkdownText,
    clampText,
    truncateLabel,
    validateInput,
    buildLearningMapPrompt,
    buildBlueprintData,
    createSvgBlueprintElement,
    buildSvgBlueprintMarkup,
    encodeStateHash,
    decodeStateHash,
    filterAtlas,
    renderAtlasCard,
    mount,
  };

  globalThis.LearningMapGenerator = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
