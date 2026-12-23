import { ignore, mapSeries } from './async.js';
import { evaluate, withDebugger } from './cdp.js';
import { clearEmulation, emulate } from './emulation.js';
import * as page from './page-prep.js';
import { neutralizeFloating, scrollToTile } from './page-scroll.js';
import { drawTile, finishImage, openRenderer, startImage } from './renderer.js';
import { planParts } from './tiles.js';

const LAZY_LIMITS = { pauseMs: 150, maxHeight: 50_000, maxMs: 30_000 };
const ASSETS_TIMEOUT_MS = 10_000;

const measure = async (send) => {
  const { cssContentSize } = await send('Page.getLayoutMetrics');
  return { width: Math.ceil(cssContentSize.width), height: Math.ceil(cssContentSize.height) };
};

// Si la página es más ancha que la ventana, se ensancha la vista para que entre entera.
const fitWidth = async (send, viewport, scale) => {
  const size = await measure(send);
  if (size.width <= viewport.width) return size;
  await emulate(send, { ...viewport, width: size.width }, scale);
  return measure(send);
};

// captureBeyondViewport deja sin respuesta a Chrome en páginas muy largas: se desplaza y se captura lo visible.
const screenshot = async (send, { y, width, height }) => {
  await evaluate(send, scrollToTile, y);
  await evaluate(send, neutralizeFloating, y > 0);
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y, width, height, scale: 1 },
    captureBeyondViewport: false,
  });
  if (!(await evaluate(send, page.isSamePage))) throw new Error('La página cambió durante la captura');
  return data;
};

const renderPart = async (send, part, onTile) => {
  await startImage({ pixelWidth: part.pixelWidth, pixelHeight: part.pixelHeight });
  await mapSeries(part.tiles, async ({ y, height, top, pixelHeight }) => {
    const data = await screenshot(send, { y, height, width: part.width });
    await drawTile({ data, top, pixelHeight });
    onTile();
  });
  return finishImage();
};

const renderParts = async (send, parts, onProgress) => {
  const total = parts.flatMap((part) => part.tiles).length;
  const done = [];
  const onTile = () => {
    done.push(true);
    onProgress(done.length / total);
  };

  await openRenderer();
  return mapSeries(parts, (part) => renderPart(send, part, onTile));
};

const restore = async (send) => {
  await clearEmulation(send);
  await evaluate(send, page.restorePageState).catch(ignore);
};

export const captureTab = (tabId, onProgress = ignore) =>
  withDebugger(tabId, async (send) => {
    const viewport = await evaluate(send, page.readViewport);
    const scale = Math.max(2, viewport.dpr);
    await evaluate(send, page.savePageState);

    try {
      await emulate(send, viewport, scale);
      await evaluate(send, page.loadLazyContent, LAZY_LIMITS);
      await evaluate(send, page.waitForAssets, ASSETS_TIMEOUT_MS);
      const size = await fitWidth(send, viewport, scale);
      const parts = planParts({ ...size, scale, tileHeight: viewport.height });
      return { host: viewport.host, urls: await renderParts(send, parts, onProgress) };
    } finally {
      await restore(send);
    }
  });
