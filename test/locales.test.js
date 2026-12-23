import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const keysOf = async (locale) => Object.keys(JSON.parse(await read(`_locales/${locale}/messages.json`))).sort();

const usedKeys = async () => {
  const sources = await readdir(new URL('src/', root));
  const files = ['manifest.json', ...sources.map((name) => `src/${name}`)];
  const text = (await Promise.all(files.map(read))).join('\n');
  const matches = text.matchAll(/__MSG_(\w+?)__|getMessage\('(\w+)'/g);
  return [...new Set(Array.from(matches, (match) => match[1] ?? match[2]))].sort();
};

test('every locale has exactly the messages the extension uses', async () => {
  const used = await usedKeys();
  const locales = await readdir(new URL('_locales/', root));
  await Promise.all(locales.map(async (locale) => assert.deepEqual(await keysOf(locale), used, locale)));
});
