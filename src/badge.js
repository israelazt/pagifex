const DEFAULT_TITLE = 'Capturar la página completa';

const show = async (text, title = DEFAULT_TITLE) => {
  await chrome.action.setBadgeText({ text });
  await chrome.action.setTitle({ title });
};

export const showProgress = (ratio) => show(`${Math.round(ratio * 100)}%`);
export const showError = (error) => show('ERR', `No se pudo capturar: ${error.message}`);
export const clearBadge = () => show('');
