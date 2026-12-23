const canvases = new Map();

const start = ({ pixelWidth, pixelHeight }) => {
  canvases.set('current', new OffscreenCanvas(pixelWidth, pixelHeight));
};

const tile = async ({ data, top, pixelHeight }) => {
  const blob = await (await fetch(`data:image/png;base64,${data}`)).blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = canvases.get('current');
  canvas.getContext('2d').drawImage(bitmap, 0, top, canvas.width, pixelHeight);
  bitmap.close();
};

const finish = async () => {
  const blob = await canvases.get('current').convertToBlob({ type: 'image/png' });
  canvases.delete('current');
  return URL.createObjectURL(blob);
};

const handlers = { start, tile, finish };

const handle = async (message) => {
  try {
    return { value: await handlers[message.type](message) };
  } catch (error) {
    return { error: error.message };
  }
};

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.target !== 'offscreen') return false;
  handle(message).then(sendResponse);
  return true;
});
