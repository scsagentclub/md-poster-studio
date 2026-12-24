import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { addCollection, getIcon } from '@iconify/react';

const require = createRequire(import.meta.url);
const catalog = require('../src/generated/catalog.json');
const initial = require('../src/generated/initial.json');

for (const pack of ['lucide', 'fluent-emoji-flat', 'simple-icons']) {
  test(`${pack} preserves search order, SVG bodies, transforms and aliases`, () => {
    const collection = require(`@iconify-json/${pack}/icons.json`);
    addCollection(collection);
    const { names, aliases } = catalog[pack];
    assert.deepEqual(Object.keys(names), Object.keys(collection.icons));
    assert.deepEqual(Object.keys(aliases), Object.keys(collection.aliases ?? {}));
    const parts = new Map();
    for (const [name, index] of Object.entries({ ...names, ...aliases })) {
      if (!parts.has(index)) {
        const file = new URL(`../src/generated/${pack}-${index}.icons`, import.meta.url);
        parts.set(index, JSON.parse(gunzipSync(readFileSync(file))));
      }
      const id = `${pack}:${name}`;
      assert.deepEqual(initial[id] ?? parts.get(index)[id], getIcon(id), id);
    }
  });
}

test('all KaTeX fonts have their original WOFF2 source', () => {
  const css = readFileSync(new URL('../src/generated/katex.css', import.meta.url), 'utf8');
  const dir = new URL('../node_modules/katex/dist/fonts/', import.meta.url);
  for (const name of readdirSync(dir).filter(n => n.endsWith('.woff2'))) {
    assert.ok(css.includes(`/${name}") format("woff2")`), name);
  }
  assert.doesNotMatch(css, /\.(ttf|woff)\b/);
});
