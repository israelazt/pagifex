import { mapSeries } from './async.js';
import { buildFilename } from './filename.js';

const waitForDownload = async (id) => {
  const { promise, resolve, reject } = Promise.withResolvers();
  const check = async () => {
    const [item] = await chrome.downloads.search({ id });
    if (item?.state === 'in_progress') return;
    if (item?.state === 'complete') return resolve();
    reject(new Error('La descarga no terminó'));
  };

  chrome.downloads.onChanged.addListener(check);
  try {
    await check();
    await promise;
  } finally {
    chrome.downloads.onChanged.removeListener(check);
  }
};

export const downloadImages = ({ host, urls }) => {
  const date = new Date();
  return mapSeries(urls, async (url, index) => {
    const filename = buildFilename({ host, date, index, total: urls.length });
    await waitForDownload(await chrome.downloads.download({ url, filename }));
  });
};
