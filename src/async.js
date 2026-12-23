export const ignore = () => {};

export const mapSeries = (items, task) =>
  items.reduce(
    async (previous, item, index) => [...(await previous), await task(item, index)],
    Promise.resolve([]),
  );

export const withTimeout = async (promise, ms, label) => {
  const { promise: expired, reject } = Promise.withResolvers();
  const timer = setTimeout(() => reject(new Error(chrome.i18n.getMessage('commandTimeout', [label]))), ms);
  try {
    return await Promise.race([promise, expired]);
  } finally {
    clearTimeout(timer);
  }
};
