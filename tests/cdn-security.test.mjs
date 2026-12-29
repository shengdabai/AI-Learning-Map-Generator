import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const htmlFiles = readdirSync('.').filter(name => name.endsWith('.html')).sort();
const pages = htmlFiles.map(name => ({ name, html: readFileSync(name, 'utf8') }));

const formerMermaidPages = [
  '01-命令行工具基础-来源-Claude-Code.html',
  '02-Claude命令重要参数-来源-Claude-Code.html',
  '03-Git版本控制-来源-Claude-Code.html',
  '01-命令行工具基础-来源-Gemini-3.1-Pro.html',
  '02-Claude命令重要参数-来源-Gemini-3.1-Pro.html',
  '03-Git版本控制-来源-Gemini-3.1-Pro.html',
];

test('zero external script src URLs across all 17 HTML files', () => {
  assert.equal(pages.length, 17, `Expected 17 HTML pages, found ${pages.length}`);
  for (const { name, html } of pages) {
    assert.doesNotMatch(
      html,
      /<script\b[^>]*\bsrc\s*=\s*["'](?:https?:)?\/\//i,
      `${name}: must not load external script via CDN`
    );
  }
});

test('zero external ESM imports across all 17 HTML files', () => {
  for (const { name, html } of pages) {
    assert.doesNotMatch(
      html,
      /\bimport\b[\s\S]{0,160}?\bfrom\s*["'](?:https?:)?\/\//i,
      `${name}: must not import external ESM modules`
    );
  }
});

test('zero Google Fonts or external stylesheet CDN links across all 17 HTML files', () => {
  for (const { name, html } of pages) {
    assert.doesNotMatch(
      html,
      /<link\b[^>]*href\s*=\s*["']https?:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)/i,
      `${name}: must not load external fonts or CDN assets`
    );
    assert.doesNotMatch(
      html,
      /<link\b[^>]*rel\s*=\s*["']stylesheet["'][^>]*href\s*=\s*["'](?:https?:)?\/\//i,
      `${name}: must not load external stylesheet`
    );
    assert.doesNotMatch(
      html,
      /cdn\.jsdelivr\.net/i,
      `${name}: must not reference jsDelivr CDN`
    );
    assert.doesNotMatch(
      html,
      /国内网络/,
      `${name}: remove obsolete network comment`
    );
  }
});

test('former Mermaid pages now render accessible offline inline SVG with collapsible source', () => {
  for (const name of formerMermaidPages) {
    const html = readFileSync(name, 'utf8');
    assert.match(html, /<svg\b[^>]*role="img"/i, `${name}: missing accessible inline SVG`);
    assert.match(html, /<title\b[^>]*>[^<]+<\/title>/i, `${name}: SVG missing <title>`);
    assert.match(html, /<desc\b[^>]*>[^<]+<\/desc>/i, `${name}: SVG missing <desc>`);
    assert.match(html, /<details\s+class="mermaid-source">/i, `${name}: missing collapsible Mermaid source fallback`);
  }
});
