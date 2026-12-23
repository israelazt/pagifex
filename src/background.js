import { clearBadge, showError, showProgress } from './badge.js';
import { captureTab } from './capture.js';
import { downloadImages } from './download.js';
import { closeRenderer } from './renderer.js';

const running = new Set();

const captureAndSave = async (tabId) => {
  if (running.size > 0) return;
  running.add(tabId);

  try {
    await showProgress(0);
    await downloadImages(await captureTab(tabId, showProgress));
    await clearBadge();
  } catch (error) {
    console.error(error);
    await showError(error);
  } finally {
    await closeRenderer();
    running.delete(tabId);
  }
};

chrome.action.onClicked.addListener((tab) => captureAndSave(tab.id));

// Las pruebas no pueden pulsar el icono ni importar módulos en el service worker.
globalThis.pagifex = { captureTab, captureAndSave };
