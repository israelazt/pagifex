import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildFilename } from '../src/filename.js';

const date = new Date(2026, 0, 5, 9, 8, 7);

test('domain, date and time', () => {
  const name = buildFilename({ host: 'es.wikipedia.org', date, index: 0, total: 1 });
  assert.equal(name, 'es.wikipedia.org_2026-01-05_09-08-07.png');
});

test('numbers the parts and strips characters Windows rejects', () => {
  const name = buildFilename({ host: '[::1]', date, index: 1, total: 2 });
  assert.equal(name, '[--1]_2026-01-05_09-08-07-2.png');
});

test('uses the fallback name when there is no domain', () => {
  assert.match(buildFilename({ host: '', fallback: 'page', date, index: 0, total: 1 }), /^page_/);
});
