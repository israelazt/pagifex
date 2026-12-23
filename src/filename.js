const INVALID_CHARS = /[<>:"/\\|?*]/g;

const timestamp = (date) =>
  new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'medium' })
    .format(date)
    .replace(' ', '_')
    .replaceAll(':', '-');

const partSuffix = (index, total) => {
  if (total === 1) return '';
  return `-${index + 1}`;
};

export const buildFilename = ({ host, date, index, total }) => {
  const name = host.replaceAll(INVALID_CHARS, '-') || 'pagina';
  return `${name}_${timestamp(date)}${partSuffix(index, total)}.png`;
};
