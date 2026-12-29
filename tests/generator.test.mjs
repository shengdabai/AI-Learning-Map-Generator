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
