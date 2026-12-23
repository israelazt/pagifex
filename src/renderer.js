const DOCUMENT_PATH = 'src/offscreen.html';

const request = async (type, payload) => {
  const response = await chrome.runtime.sendMessage({ target: 'offscreen', type, ...payload });
  if (response.error) throw new Error(response.error);
  return response.value;
};

export const openRenderer = async () => {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({
    url: DOCUMENT_PATH,
    reasons: ['BLOBS'],
    justification: chrome.i18n.getMessage('rendererJustification'),
  });
};

// Closing the document also releases the blob URLs it created.
export const closeRenderer = async () => {
  if (!(await chrome.offscreen.hasDocument())) return;
  await chrome.offscreen.closeDocument();
};

export const startImage = (size) => request('start', size);
export const drawTile = (tile) => request('tile', tile);
export const finishImage = () => request('finish');
