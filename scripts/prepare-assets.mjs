import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { addCollection, getIcon } from '@iconify/react';

const require = createRequire(import.meta.url);
const featured = require('../src/data/featured-icons.json');
const out = new URL('../src/generated/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) {
  if (name.endsWith('.icons')) unlinkSync(new URL(name, out));
}
const write = (name, data) => writeFileSync(new URL(name, out), data);

// Electron and the supported browsers all use the first, WOFF2, source.
// Avoid shipping or embedding the same KaTeX fonts three times per export.
const css = readFileSync(require.resolve('katex/dist/katex.min.css'), 'utf8');
write('katex.css', css.replace(/src:url\(fonts\/([^)]+\.woff2)\) format\("woff2"\)[^}]+/g,
  'src:url("../../node_modules/katex/dist/fonts/$1") format("woff2")'));

// Search only needs names. Group the first grid of each pack together and
// resolve aliases/transforms with the same Iconify version used by the UI.
const catalog = {};
const initial = {};
const samples = readFileSync(new URL('../src/data/presets.ts', import.meta.url), 'utf8');
const sampleIcons = new Set(samples.match(/lucide:[a-z0-9-]+/g));
for (const [pack, favorites] of Object.entries(featured)) {
  const collection = require(`@iconify-json/${pack}/icons.json`);
  if (!addCollection(collection)) throw Error(`Invalid icon set: ${pack}`);
  const names = Object.keys(collection.icons);
  const aliases = Object.keys(collection.aliases ?? {});
  const first = new Set(favorites.filter(name => names.includes(name)));
  const rest = [...names, ...aliases].filter(name => !first.has(name));
  const groups = [[...first]];
  for (let i = 0; i < rest.length; i += 128) groups.push(rest.slice(i, i + 128));

  const parts = new Map();
  for (const [index, group] of groups.entries()) {
    const icons = {};
    for (const name of group) {
      const id = `${pack}:${name}`;
      const icon = getIcon(id);
      if (!icon) throw Error(`Missing icon: ${id}`);
      parts.set(name, index);
      if (sampleIcons.has(id)) initial[id] = icon;
      else icons[id] = icon;
    }
    write(`${pack}-${index}.icons`, gzipSync(JSON.stringify(icons), { level: 9 }));
  }
  // Preserve the original search order and keep aliases available to old projects.
  catalog[pack] = {
    names: Object.fromEntries(names.map(name => [name, parts.get(name)])),
    aliases: Object.fromEntries(aliases.map(name => [name, parts.get(name)])),
  };
}
write('catalog.json', JSON.stringify(catalog));
write('initial.json', JSON.stringify(initial));
