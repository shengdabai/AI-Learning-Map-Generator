import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const htmlFiles = readdirSync('.').filter(name => name.endsWith('.html')).sort();
const subpages = htmlFiles.filter(name => name !== 'index.html');

test('all 17 HTML pages exist and include required a11y, metadata, and hub navigation', () => {
  assert.equal(htmlFiles.length, 17, `Expected 17 HTML files, got ${htmlFiles.length}`);
  assert.ok(htmlFiles.includes('index.html'), 'missing root index.html');
  assert.equal(subpages.length, 16, 'expected 16 subpages');

  for (const name of htmlFiles) {
    const html = readFileSync(name, 'utf8');
    assert.match(html, /<meta\s+name="description"\s+content="[^"]{10,}"/i, `${name}: missing meaningful meta description`);
    assert.match(html, /:focus-visible/, `${name}: missing :focus-visible style`);
    assert.match(html, /prefers-reduced-motion\s*:\s*reduce/i, `${name}: missing prefers-reduced-motion rule`);
    assert.match(html, /class="skip-link"/i, `${name}: missing .skip-link`);
  }

  for (const name of subpages) {
    const html = readFileSync(name, 'utf8');
    assert.match(html, /href="index\.html"/, `${name}: missing link back to index.html`);
  }
});

test('all internal local href and src links across all 17 HTML files resolve to existing files', () => {
  for (const name of htmlFiles) {
    const html = readFileSync(name, 'utf8');
    const attrMatches = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)];
    for (const [, rawTarget] of attrMatches) {
      if (
        rawTarget.startsWith('#') ||
        rawTarget.startsWith('http://') ||
        rawTarget.startsWith('https://') ||
        rawTarget.startsWith('mailto:') ||
        rawTarget.startsWith('data:')
      ) {
        continue;
      }
      const cleanPath = decodeURIComponent(rawTarget.split('#')[0].split('?')[0]);
      assert.ok(existsSync(cleanPath), `${name}: broken local reference -> ${rawTarget}`);
    }
  }
});

test('index.html includes canonical, OG/Twitter meta, JSON-LD graph, and zturnsgo.com UTM CTA cards', () => {
  const html = readFileSync('index.html', 'utf8');
  assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/shengdabai\.github\.io\/AI-Learning-Map-Generator\/"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
  assert.match(html, /name="twitter:card"/);

  const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'missing JSON-LD script');
  const parsed = JSON.parse(ldMatch[1]);
  const types = (parsed['@graph'] || []).map(node => node['@type']);
  assert.ok(types.includes('WebApplication'), 'JSON-LD missing WebApplication');
  assert.ok(types.includes('CollectionPage'), 'JSON-LD missing CollectionPage');
  assert.ok(types.includes('FAQPage'), 'JSON-LD missing FAQPage');

  assert.match(html, /\$119/);
  assert.match(html, /\$490/);
  assert.match(html, /\$79/);
  assert.match(html, /Waffo/i);
  const utmLinks = [...html.matchAll(/<a\b[^>]*href="https:\/\/zturnsgo\.com\/\?utm_source=ai-learning-map&amp;utm_medium=tool&amp;utm_campaign=hub[^"]*"[^>]*>/g)];
  assert.ok(utmLinks.length >= 4, `expected >=4 zturnsgo UTM links, got ${utmLinks.length}`);
  for (const [tag] of utmLinks) {
    assert.match(tag, /rel="noopener noreferrer"/, `missing rel="noopener noreferrer" on ${tag}`);
  }
});

test('SEO/GEO files (llms.txt, robots.txt, sitemap.xml) exist and cover all 17 pages', () => {
  for (const file of ['llms.txt', 'robots.txt', 'sitemap.xml']) {
    assert.ok(existsSync(file), `missing ${file}`);
  }
  const robots = readFileSync('robots.txt', 'utf8');
  assert.match(robots, /Sitemap:\s*https:\/\/shengdabai\.github\.io\/AI-Learning-Map-Generator\/sitemap\.xml/);

  const llms = readFileSync('llms.txt', 'utf8');
  assert.match(llms, /https:\/\/shengdabai\.github\.io\/AI-Learning-Map-Generator\//);
  assert.match(llms, /tony@zturnsgo\.com/);

  const sitemap = readFileSync('sitemap.xml', 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(locs.length, 17, `sitemap.xml should list 17 pages, got ${locs.length}`);
  const prefix = 'https://shengdabai.github.io/AI-Learning-Map-Generator/';
  for (const loc of locs) {
    assert.ok(loc.startsWith(prefix), `unexpected sitemap URL: ${loc}`);
    const rel = decodeURIComponent(loc.slice(prefix.length));
    const localFile = rel === '' ? 'index.html' : rel;
    assert.ok(existsSync(localFile), `sitemap target missing on disk: ${localFile}`);
  }
});

test('repository contains zero forbidden private script paths or China-city literals', () => {
  const filesToCheck = [
    ...htmlFiles,
    '索引.md',
    'README.md',
    'llms.txt',
    'robots.txt',
    'sitemap.xml',
    'assets/generator.js',
    'assets/generator.css',
  ];
  const forbidden = [/tony-index-sync\.py/i, /北京/, /上海/, /深圳/, /杭州/, /广州/];
  for (const file of filesToCheck) {
    const content = readFileSync(file, 'utf8');
    for (const pat of forbidden) {
      assert.doesNotMatch(content, pat, `${file}: contains forbidden literal ${pat}`);
    }
  }
});
