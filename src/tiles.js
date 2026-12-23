const MAX_PART_HEIGHT_PX = 32_000;
const MAX_PART_AREA_PX = 200_000_000;

const chunk = (total, size) =>
  Array.from({ length: Math.ceil(total / size) }, (_, index) => ({
    start: index * size,
    length: Math.min(size, total - index * size),
  }));

const planTile = (part, scale) => (tile) => {
  const top = Math.round(tile.start * scale);
  const bottom = Math.round((tile.start + tile.length) * scale);
  return { y: part.start + tile.start, height: tile.length, top, pixelHeight: bottom - top };
};

export const planParts = ({ width, height, scale, tileHeight }) => {
  const pixelWidth = Math.round(width * scale);
  const maxPixelHeight = Math.min(MAX_PART_HEIGHT_PX, Math.floor(MAX_PART_AREA_PX / pixelWidth));

  return chunk(height, Math.floor(maxPixelHeight / scale)).map((part) => ({
    width,
    pixelWidth,
    pixelHeight: Math.round(part.length * scale),
    tiles: chunk(part.length, tileHeight).map(planTile(part, scale)),
  }));
};
