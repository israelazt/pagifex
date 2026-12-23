import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildFilename } from '../src/filename.js';

const date = new Date(2026, 0, 5, 9, 8, 7);

test('dominio, fecha y hora', () => {
  const name = buildFilename({ host: 'es.wikipedia.org', date, index: 0, total: 1 });
  assert.equal(name, 'es.wikipedia.org_2026-01-05_09-08-07.png');
});

test('numera las partes y limpia caracteres que Windows no admite', () => {
  const name = buildFilename({ host: '[::1]', date, index: 1, total: 2 });
  assert.equal(name, '[--1]_2026-01-05_09-08-07-2.png');
});

test('sin dominio usa un nombre fijo', () => {
  assert.match(buildFilename({ host: '', date, index: 0, total: 1 }), /^pagina_/);
});
