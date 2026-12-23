const DEFAULT_TITLE = chrome.i18n.getMessage('actionTitle');

const show = async (text, title = DEFAULT_TITLE) => {
  await chrome.action.setBadgeText({ text });
  await chrome.action.setTitle({ title });
};

export const showProgress = (ratio) => show(`${Math.round(ratio * 100)}%`);
export const showError = (error) => show('ERR', chrome.i18n.getMessage('captureFailed', [error.message]));
export const clearBadge = () => show('');
