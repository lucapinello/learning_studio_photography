// PROTOTYPE for the owner: guards the hand-maintained ?v= scheme until it is replaced by a generated stamp.
// Zero dependencies. Run:  DIST=/path/to/dist node --test import-graph.proto.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Works from tests/ (../dist) and from this review folder (../../../../dist). Override with DIST=<path>.
const DIST = process.env.DIST || ['../dist/', '../../../../dist/'].map(rel => new URL(rel, import.meta.url).pathname).find(dir => fs.existsSync(dir));
const files = fs.readdirSync(DIST).filter(name => name.endsWith('.js'));
const edges = [];
for (const from of files) {
  const source = fs.readFileSync(path.join(DIST, from), 'utf8');
  for (const match of source.matchAll(/(?:from\s*|import\s*\(\s*|import\s+)(['"`])(\.{1,2}\/[^'"`]+)\1/g)) {
    const [file, query = ''] = match[2].split('?');
    edges.push({ from, target: path.posix.normalize(file), url: match[2], version: query.replace(/^v=/, '') });
  }
}
const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
for (const match of html.matchAll(/src="\.\/([^"?]+\.js)(?:\?v=([^"]+))?"/g)) {
  edges.push({ from: 'index.html', target: match[1], url: './' + match[1] + (match[2] ? '?v=' + match[2] : ''), version: match[2] || '' });
}
const compare = (a, b) => a.split('.').map(Number).reduce((r, n, i) => r || n - Number(b.split('.')[i]), 0);

test('every import points at a file that exists', () => {
  for (const edge of edges) assert.ok(fs.existsSync(path.join(DIST, edge.target)), `${edge.from} imports missing ${edge.url}`);
});

test('every module is imported under exactly one URL, so the browser creates one instance', () => {
  const urls = new Map();
  for (const edge of edges) urls.set(edge.target, (urls.get(edge.target) || new Set()).add(edge.url));
  for (const [target, set] of urls) assert.equal(set.size, 1, `${target} is imported as ${[...set].join(' and ')}`);
});

test('a module that imports a newer URL has itself been given a newer URL', () => {
  const own = new Map(edges.filter(edge => edge.version).map(edge => [edge.target, edge.version]));
  for (const edge of edges) {
    if (!edge.version || edge.from === 'index.html') continue;
    const mine = own.get(edge.from);
    assert.ok(mine, `${edge.from} has no version but imports ${edge.url}; a cached copy would keep the old URL`);
    assert.ok(compare(mine, edge.version) >= 0, `${edge.from}?v=${mine} imports ${edge.url}: its bytes changed but its own URL did not`);
  }
});
