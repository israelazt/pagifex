// Estas funciones corren dentro de la página: cada una tiene que bastarse sola.
export const scrollToTile = async (top) => {
  scrollTo({ top, behavior: 'instant' });
  await new Promise((resolve) => setTimeout(resolve, 100));
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
};

// En la primera franja los elementos fijos se ven; en las demás se ocultan para que no se repitan.
export const neutralizeFloating = (hideFixed) => {
  const override = (element, styles) => {
    element.dataset.pagifexStyle ??= element.getAttribute('style') ?? '';
    Object.entries(styles).forEach(([name, value]) => element.style.setProperty(name, value, 'important'));
  };

  document.querySelectorAll('body *').forEach((element) => {
    const { position } = getComputedStyle(element);
    if (position === 'sticky') return override(element, { position: 'relative', inset: 'auto' });
    if (position !== 'fixed' || !hideFixed) return;
    override(element, { transition: 'none', opacity: '0' });
  });
};
