import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planParts } from '../src/tiles.js';

const plan = (size) => planParts({ tileHeight: 2000, ...size });
const tileHeights = (part) => part.tiles.map((tile) => tile.height);

test('a short page is a single tile', () => {
  const parts = plan({ width: 800, height: 600, scale: 2 });
  assert.equal(parts.length, 1);
  assert.deepEqual(tileHeights(parts.at(0)), [600]);
  assert.equal(parts.at(0).pixelHeight, 1200);
});

test('the last tile takes the remainder', () => {
  const [part] = plan({ width: 800, height: 4500, scale: 2 });
  assert.deepEqual(tileHeights(part), [2000, 2000, 500]);
});

test('splits one pixel past the limit, not at it', () => {
  assert.equal(plan({ width: 800, height: 16_000, scale: 2 }).length, 1);
  assert.equal(plan({ width: 800, height: 16_001, scale: 2 }).length, 2);
});

test('the maximum area also splits', () => {
  const parts = plan({ width: 4000, height: 16_000, scale: 2 });
  assert.equal(parts.length, 2);
  assert.ok(parts.every((part) => part.pixelWidth * part.pixelHeight <= 200_000_000));
});

test('tiles fit with no gaps at fractional scales', () => {
  const [part] = plan({ width: 801, height: 5001, scale: 2.625 });
  const ends = part.tiles.map((tile) => tile.top + tile.pixelHeight);
  assert.deepEqual(part.tiles.slice(1).map((tile) => tile.top), ends.slice(0, -1));
  assert.equal(ends.at(-1), part.pixelHeight);
});
