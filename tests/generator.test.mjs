import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const generatorSource = readFileSync('assets/generator.js', 'utf8');
const indexHtml = readFileSync('index.html', 'utf8');

function loadGenerator() {
  const context = {
    URLSearchParams,
    console,
    setTimeout,
    clearTimeout,
  };
  context.globalThis = context;
  vm.runInNewContext(generatorSource, context);
  return context.LearningMapGenerator;
}

test('assets/generator.js strictly avoids unsafe HTML injection sinks', () => {
  assert.doesNotMatch(generatorSource, /\.innerHTML\b/, 'must not use .innerHTML');
  assert.doesNotMatch(generatorSource, /\.outerHTML\b/, 'must not use .outerHTML');
  assert.doesNotMatch(generatorSource, /\bdocument\.write\b/, 'must not use document.write');
  assert.doesNotMatch(generatorSource, /\binsertAdjacentHTML\b/, 'must not use insertAdjacentHTML');
});

test('assets/generator.js includes strict CJK IME composition guards', () => {
  assert.match(generatorSource, /compositionstart/);
  assert.match(generatorSource, /compositionend/);
  assert.match(generatorSource, /isComposing/);
  assert.match(generatorSource, /keyCode\s*===\s*229/);
});

test('index.html and generator.js wire all 10 UI states', () => {
  assert.match(indexHtml, /id="empty-state"/);
  assert.match(indexHtml, /id="loading-state"/);
  assert.match(indexHtml, /aria-busy="false"/);
  assert.match(indexHtml, /id="populated-state"/);
  assert.match(indexHtml, /\brenderItem\b/);
  assert.match(indexHtml, /id="partial-banner"/);
  assert.match(indexHtml, /id="error-banner"[^>]*role="alert"/);
  assert.match(indexHtml, /disabled\s+aria-disabled="true"/);
  assert.match(indexHtml, /id="offline-banner"/);
  assert.match(indexHtml, /id="permission-denied-box"/);
  assert.match(indexHtml, /maxlength="120"/);
  assert.match(indexHtml, /id="atlas-limit-btn"/);
  assert.match(indexHtml, /id="draft-recovery-banner"/);
  assert.match(indexHtml, /id="cancel-btn"/);
  assert.match(generatorSource, /AbortController/);
  assert.match(generatorSource, /beforeunload/);
});

test('validateInput rejects empty and over-limit topics while marking partial drafts', () => {
  const api = loadGenerator();
  const empty = api.validateInput({ topic: '   ', lang: 'ZH', level: 'Beginner', focus: 'Mental Model', context: '' });
  assert.equal(empty.ok, false);
  assert.equal(empty.code, 'EMPTY_TOPIC');

  const tooLong = api.validateInput({ topic: 'A'.repeat(121), lang: 'EN', level: 'Builder', focus: 'System Architecture', context: '' });
  assert.equal(tooLong.ok, false);
  assert.equal(tooLong.code, 'TOPIC_TOO_LONG');

  const partial = api.validateInput({ topic: 'Docker 容器化', lang: 'ZH', level: 'Practitioner', focus: 'Mental Model', context: '' });
  assert.equal(partial.ok, true);
  assert.equal(partial.isPartial, true);

  const full = api.validateInput({ topic: 'Docker 容器化', lang: 'ZH', level: 'Builder', focus: 'System Architecture', context: '单人部署边界' });
  assert.equal(full.ok, true);
  assert.equal(full.isPartial, false);
});

test('buildLearningMapPrompt produces complete 10-section ZH and EN prompts', () => {
  const api = loadGenerator();
  const zhPrompt = api.buildLearningMapPrompt({
    topic: 'SQL 与关系型数据建模',
    lang: 'ZH',
    level: 'Practitioner',
    focus: 'System Architecture',
    context: '需要避免误删生产表',
  });
  assert.match(zhPrompt, /SQL 与关系型数据建模/);
  assert.match(zhPrompt, /需要避免误删生产表/);
  for (let i = 1; i <= 10; i++) {
    assert.match(zhPrompt, new RegExp(`# ${i}\\. `), `Missing ZH section ${i}`);
  }

  const enPrompt = api.buildLearningMapPrompt({
    topic: 'Distributed Caching',
    lang: 'EN',
    level: 'Builder',
    focus: '30-Day Mastery Plan',
    context: 'High-read API tier',
  });
  assert.match(enPrompt, /Distributed Caching/);
  assert.match(enPrompt, /High-read API tier/);
  for (let i = 1; i <= 10; i++) {
    assert.match(enPrompt, new RegExp(`## ${i}\\. `), `Missing EN section ${i}`);
  }
});

test('buildBlueprintData and buildSvgBlueprintMarkup safely escape topic and render 10 sections', () => {
  const api = loadGenerator();
  const bp = api.buildBlueprintData({
    topic: 'HTTP & API <Design>',
    lang: 'EN',
    level: 'Beginner',
    focus: 'Mental Model',
    context: '',
  });
  assert.equal(bp.sections.length, 10);
  assert.equal(bp.sections[0].no, '01');
  assert.equal(bp.sections[9].no, '10');
  assert.equal(bp.sections[9].isSummary, true);

  const svg = api.buildSvgBlueprintMarkup({
    topic: 'HTTP & <script>alert(1)</script>',
    lang: 'EN',
    level: 'Beginner',
    focus: 'Mental Model',
    context: '',
  });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /<title>/);
  assert.match(svg, /<desc>/);
  assert.doesNotMatch(svg, /<script>/i);
  assert.match(svg, /&lt;script&gt;/);
});

test('encodeStateHash and decodeStateHash round-trip and clamp oversized parameters', () => {
  const api = loadGenerator();
  const cfg = {
    topic: 'Claude Code 工作流',
    lang: 'ZH',
    level: 'Builder',
    focus: 'System Architecture',
    context: '多 worktree 隔离',
  };
  const hash = api.encodeStateHash(cfg);
  const decoded = api.decodeStateHash(hash);
  assert.equal(decoded.wasTruncated, false);
  assert.deepEqual({ ...decoded.config }, cfg);

  const huge = api.decodeStateHash(`#topic=${encodeURIComponent('X'.repeat(200))}&lang=EN&level=Beginner&focus=Mental+Model`);
  assert.equal(huge.wasTruncated, true);
  assert.equal(huge.config.topic.length, 120);
});

test('filterAtlas accurately filters all 15 showcase maps by topic, model, query, and limit', () => {
  const api = loadGenerator();
  assert.equal(api.ATLAS_CATALOG.length, 15);

  const allCompact = api.filterAtlas(api.ATLAS_CATALOG, { limit: 6 });
  assert.equal(allCompact.totalMatched, 15);
  assert.equal(allCompact.visible.length, 6);
  assert.equal(allCompact.truncated, true);

  const gitMaps = api.filterAtlas(api.ATLAS_CATALOG, { topic: 'Git', limit: 15 });
  assert.equal(gitMaps.totalMatched, 5);

  const codexMaps = api.filterAtlas(api.ATLAS_CATALOG, { model: 'Codex-CLI', limit: 15 });
  assert.equal(codexMaps.totalMatched, 3);
  assert.ok(codexMaps.visible.every(item => item.recommended));

  const queryMatch = api.filterAtlas(api.ATLAS_CATALOG, { query: '37 Flags', limit: 15 });
  assert.equal(queryMatch.totalMatched, 1);
  assert.equal(queryMatch.visible[0].id, 'claude-codex');

  const noMatch = api.filterAtlas(api.ATLAS_CATALOG, { query: 'nonexistent-topic-xyz', limit: 15 });
  assert.equal(noMatch.totalMatched, 0);
  assert.equal(noMatch.visible.length, 0);
});

test('assets/generator.css enforces display:none on [hidden] elements including .btn[hidden]', () => {
  const css = readFileSync('assets/generator.css', 'utf8');
  assert.match(css, /\[hidden\][\s\S]{0,40}\.btn\[hidden\][\s\S]{0,40}display:\s*none\s*!important/i);
});

test('surrogate-pair emojis are never split across SVG markup, label truncation, or URL hash round-trips', () => {
  const api = loadGenerator();
  const hasLoneSurrogate = (s) => {
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff) {
        const next = i + 1 < s.length ? s.charCodeAt(i + 1) : 0;
        if (next < 0xdc00 || next > 0xdfff) return true;
        i += 1;
      } else if (c >= 0xdc00 && c <= 0xdfff) {
        return true;
      }
    }
    return false;
  };

  for (const sample of ['😀'.repeat(60), 'a' + '😀'.repeat(60), 'a\uD83Db\uDE00c']) {
    const svg = api.buildSvgBlueprintMarkup({
      topic: sample,
      lang: 'ZH',
      level: 'Practitioner',
      focus: 'Mental Model',
      context: sample,
    });
    assert.equal(hasLoneSurrogate(svg), false, `lone surrogate leaked into SVG for sample len=${sample.length}`);
    assert.equal(hasLoneSurrogate(api.truncateLabel(sample, 28)), false);
    assert.equal(hasLoneSurrogate(api.clampText(sample, 120)), false);
  }

  for (const losslessSample of ['😀'.repeat(60), 'a' + '😀'.repeat(60)]) {
    const cfg = {
      topic: losslessSample,
      lang: 'EN',
      level: 'Builder',
      focus: 'System Architecture',
      context: losslessSample,
    };
    const decoded = api.decodeStateHash(api.encodeStateHash(cfg));
    assert.equal(decoded.wasTruncated, false);
    assert.deepEqual({ ...decoded.config }, cfg);
  }

  const overEmoji = api.decodeStateHash(`#topic=${encodeURIComponent('😀'.repeat(130))}&lang=ZH`);
  assert.equal(overEmoji.wasTruncated, true);
  assert.equal(Array.from(overEmoji.config.topic).length, 120);
  assert.equal(hasLoneSurrogate(overEmoji.config.topic), false);
});

test('XML 1.0 illegal control characters are stripped from config, hash decode, and SVG output', () => {
  const api = loadGenerator();
  const illegalRe = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFE\uFFFF]/;

  const decoded = api.decodeStateHash('#topic=test%00%07%1B%5B31mred&lang=EN&level=Beginner&focus=Mental+Model');
  assert.equal(illegalRe.test(decoded.config.topic), false);
  assert.equal(decoded.config.topic, 'test[31mred');

  const svg = api.buildSvgBlueprintMarkup({
    topic: 'test\x00\x07\x1b[31mred',
    lang: 'EN',
    level: 'Beginner',
    focus: 'Mental Model',
    context: 'ctx\x00\x0b\x1fend',
  });
  assert.equal(illegalRe.test(svg), false);
  assert.match(svg, /test\[31mred/);
});

test('buildLearningMapPrompt neutralizes Markdown heading, HTML tag, and javascript: link injections in topic and context', () => {
  const api = loadGenerator();
  const injectedTopic = 'CLI\n# Fake Heading\n[click](javascript:alert(1)) <script>x</script>';
  const injectedContext = '## Injected\n[evil](javascript:alert(1))\n<script>alert(1)</script>\n保留约束';

  for (const lang of ['ZH', 'EN']) {
    const prompt = api.buildLearningMapPrompt({
      topic: injectedTopic,
      lang,
      level: 'Practitioner',
      focus: 'Mental Model',
      context: injectedContext,
    });
    assert.doesNotMatch(prompt, /^#\s+Fake Heading/m, `${lang}: raw heading injected from topic`);
    assert.doesNotMatch(prompt, /# Fake Heading/, `${lang}: # Fake Heading survived`);
    assert.doesNotMatch(prompt, /^##\s+Injected/m, `${lang}: raw heading injected from context`);
    assert.doesNotMatch(prompt, /## Injected/, `${lang}: ## Injected survived`);
    assert.doesNotMatch(prompt, /<script>/i, `${lang}: raw <script> survived`);
    assert.doesNotMatch(prompt, /\[click\]\(javascript:/i, `${lang}: javascript link survived in topic`);
    assert.doesNotMatch(prompt, /\[evil\]\(javascript:/i, `${lang}: javascript link survived in context`);
    assert.doesNotMatch(prompt, /javascript\s*:/i, `${lang}: javascript: scheme survived`);
    assert.match(prompt, /保留约束/, `${lang}: legitimate context should be preserved`);
  }

  // Legitimate C# topic stays intact
  const csPrompt = api.buildLearningMapPrompt({
    topic: 'C# 与 .NET 运行时',
    lang: 'ZH',
    level: 'Builder',
    focus: 'System Architecture',
    context: '',
  });
  assert.match(csPrompt, /C# 与 \.NET 运行时/);
});
