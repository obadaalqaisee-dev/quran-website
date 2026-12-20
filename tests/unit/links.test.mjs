// Offline link hygiene (runs in CI): every external link is https, and every link that opens a new tab carries
// rel="noopener noreferrer" — in the pages and in the links the scripts create. The online reachability check is
// scripts/check_links.py (needs internet; results in docs/link_audit.md).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const ROOT = new URL('../../', import.meta.url).pathname;
const pages = ['index.html', 'about.html', '404.html'].map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]);
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : []; });

test('links that open a new tab carry rel="noopener noreferrer" (pages)', () => {
  for (const [name, html] of pages) {
    for (const tag of html.match(/<a\b[^>]*>/g) || []) {
      if (!tag.includes('target="_blank"')) continue;
      assert.match(tag, /rel="[^"]*noopener[^"]*"/, `${name}: ${tag}`);
      assert.match(tag, /rel="[^"]*noreferrer[^"]*"/, `${name}: ${tag}`);
    }
  }
});

test('links created by scripts with target _blank also set rel noopener noreferrer', () => {
  for (const file of walk(join(ROOT, 'assets/js'))) {
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/target:\s*'_blank'[^\n]*/g)) assert.match(m[0], /noopener noreferrer/, `${file}: ${m[0]}`);
  }
});

test('no plain-http external links in the pages', () => {
  for (const [name, html] of pages) {
    const insecure = [...html.matchAll(/(?:href|src)="(http:\/\/[^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(insecure, [], name);
  }
});
