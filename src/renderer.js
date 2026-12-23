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
    justification: 'Unir las franjas de la captura en un PNG',
  });
};

// Cerrar el documento también libera las URL de blob que haya creado.
export const closeRenderer = async () => {
  if (!(await chrome.offscreen.hasDocument())) return;
  await chrome.offscreen.closeDocument();
};

export const startImage = (size) => request('start', size);
export const drawTile = (tile) => request('tile', tile);
export const finishImage = () => request('finish');
