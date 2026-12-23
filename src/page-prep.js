export const readViewport = () => ({
  width: innerWidth,
  height: innerHeight,
  dpr: devicePixelRatio,
  host: location.hostname,
});

export const savePageState = () => {
  window.__pagifex = { x: scrollX, y: scrollY };
};

export const isSamePage = () => Boolean(window.__pagifex);

export const loadLazyContent = async ({ pauseMs, maxHeight, maxMs }) => {
  const deadline = Date.now() + maxMs;
  const eagerImages = () =>
    document.querySelectorAll('img[loading="lazy"]').forEach((image) => {
      image.dataset.pagifexLazy = '';
      image.loading = 'eager';
    });

  const scrollFrom = async (top) => {
    if (top >= Math.min(document.documentElement.scrollHeight, maxHeight)) return;
    if (Date.now() > deadline) return;
    scrollTo({ top, behavior: 'instant' });
    eagerImages();
    await new Promise((resolve) => setTimeout(resolve, pauseMs));
    await scrollFrom(top + innerHeight);
  };

  eagerImages();
  await scrollFrom(0);
  scrollTo({ top: 0, left: 0, behavior: 'instant' });
};

export const waitForAssets = async (maxMs) => {
  // Reassigning the attribute makes the browser pick from srcset at the new scale, and decode() waits for it.
  document.querySelectorAll('img[srcset], picture img').forEach((image) => {
    const name = ['srcset', 'src'].find((attribute) => image.hasAttribute(attribute));
    if (name) image.setAttribute(name, image.getAttribute(name));
  });
  const images = Array.from(document.images, (image) => image.decode());
  const assets = Promise.allSettled([document.fonts.ready, ...images]);
  const timeout = new Promise((resolve) => setTimeout(resolve, maxMs));
  await Promise.race([assets, timeout]);
};

export const restorePageState = () => {
  document.querySelectorAll('img[data-pagifex-lazy]').forEach((image) => {
    image.loading = 'lazy';
    delete image.dataset.pagifexLazy;
  });
  document.querySelectorAll('[data-pagifex-style]').forEach((element) => {
    element.setAttribute('style', element.dataset.pagifexStyle);
    if (!element.dataset.pagifexStyle) element.removeAttribute('style');
    delete element.dataset.pagifexStyle;
  });
  if (!window.__pagifex) return;
  scrollTo({ left: window.__pagifex.x, top: window.__pagifex.y, behavior: 'instant' });
  delete window.__pagifex;
};
