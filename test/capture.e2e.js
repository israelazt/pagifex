import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { MARK_EVERY, PAGE_HEIGHT, startServer } from './fixture.js';

const extension = fileURLToPath(new URL('..', import.meta.url));
const output = fileURLToPath(new URL('output/', import.meta.url));
const fixtures = {};

before(async () => {
  fixtures.server = await startServer();
  fixtures.context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    viewport: null,
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
  });
  const [worker] = fixtures.context.serviceWorkers();
  fixtures.worker = worker ?? (await fixtures.context.waitForEvent('serviceworker'));
  await mkdir(output, { recursive: true });
});

after(async () => {
  await fixtures.context.close();
  fixtures.server.close();
});

// Runs inside the service worker: captures the active tab and reads the resulting PNGs.
const captureActiveTab = async () => {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const { urls } = await globalThis.pagifex.captureTab(tab.id);

  const read = async (url) => {
    const blob = await (await fetch(url)).blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);

    const column = (x) => context.getImageData(x, 0, 1, bitmap.height).data;
    const runs = (x, [red, green, blue]) => {
      const data = column(x);
      const matches = Array.from({ length: bitmap.height }, (_, y) =>
        data[y * 4] === red && data[y * 4 + 1] === green && data[y * 4 + 2] === blue);
      return matches.flatMap((match, y) => {
        if (match && !matches[y - 1]) return [y];
        return [];
      });
    };
    const pixel = (x, y) => Array.from(context.getImageData(x, y, 1, 1).data.slice(0, 3));
    const bytes = new Uint8Array(await blob.arrayBuffer());

    return {
      width: bitmap.width,
      height: bitmap.height,
      marks: runs(20, [255, 0, 255]),
      headers: runs(500, [255, 165, 0]),
      srcsetPixel: pixel(1000, 300),
      lazyPixel: pixel(1000, bitmap.height - 300),
      base64: btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')),
    };
  };

  return Promise.all(urls.map(read));
};

const capture = async (height) => {
  const page = await fixtures.context.newPage();
  await page.goto(`http://localhost:${fixtures.server.address().port}/?height=${height}`);
  await page.evaluate(() => scrollTo(0, 700));
  const images = await fixtures.worker.evaluate(captureActiveTab);
  await Promise.all(images.map((image, index) =>
    writeFile(`${output}${height}-${index + 1}.png`, Buffer.from(image.base64, 'base64'))));
  return { page, images };
};

test('whole page at 2x, with no seams or repeated headers', async () => {
  const { page, images } = await capture(PAGE_HEIGHT);
  const [image] = images;
  const expectedMarks = Array.from({ length: PAGE_HEIGHT / MARK_EVERY }, (_, i) => i * MARK_EVERY * 2);

  assert.equal(images.length, 1);
  assert.equal(image.height, PAGE_HEIGHT * 2);
  assert.deepEqual(image.marks, expectedMarks);
  assert.deepEqual(image.headers, [0]);
  assert.deepEqual(image.srcsetPixel, [0, 255, 0]);
  assert.deepEqual(image.lazyPixel, [0, 0, 255]);

  assert.equal(await page.evaluate(() => scrollY), 700);
  assert.equal(await page.evaluate(() => [...document.images].at(1).getAttribute('loading')), 'lazy');
  await page.close();
});

test('a very tall page is split into parts', async () => {
  const { page, images } = await capture(20_000);
  assert.deepEqual(images.map((image) => image.height), [32_000, 8000]);
  await page.close();
});

test('the click flow downloads the PNG and clears the badge', async () => {
  const page = await fixtures.context.newPage();
  await page.goto(`http://localhost:${fixtures.server.address().port}/`);

  const outcome = await fixtures.worker.evaluate(async () => {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    await globalThis.pagifex.captureAndSave(tab.id);
    const downloads = await chrome.downloads.search({});
    return {
      states: downloads.map((download) => download.state),
      badge: await chrome.action.getBadgeText({}),
      title: await chrome.action.getTitle({}),
      rendererOpen: await chrome.offscreen.hasDocument(),
      expectedTitle: chrome.i18n.getMessage('actionTitle'),
    };
  });

  assert.ok(outcome.expectedTitle);
  assert.deepEqual(outcome, {
    expectedTitle: outcome.expectedTitle,
    states: ['complete'],
    badge: '',
    title: outcome.expectedTitle,
    rendererOpen: false,
  });
  await page.close();
});
