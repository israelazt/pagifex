import { createServer } from 'node:http';

export const MARK_EVERY = 500;
export const PAGE_HEIGHT = 6500;

const square = (color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="${color}"/></svg>`;

const IMAGES = { '/1x.svg': 'red', '/2x.svg': 'lime', '/lazy.svg': 'blue' };

const mark = (_, index) =>
  `<div style="position:absolute;top:${index * MARK_EVERY}px;left:0;width:100px;height:20px;background:magenta"></div>`;

const html = (height) => `<!doctype html>
<body style="margin:0;height:${height}px;position:relative;font:12px sans-serif">
<header style="position:fixed;top:0;left:200px;width:100px;height:40px;background:orange"></header>
${Array.from({ length: Math.ceil(height / MARK_EVERY) }, mark).join('')}
<img src="/1x.svg" srcset="/1x.svg 1x, /2x.svg 2x" width="200" height="100" style="position:absolute;top:100px;left:400px">
<img src="/lazy.svg" loading="lazy" width="200" height="100" style="position:absolute;top:${height - 200}px;left:400px">
<p style="position:absolute;top:220px;left:20px">Texto de 12 px que debe leerse al 100 %.</p>
</body>`;

const respond = (request, response) => {
  const { pathname, searchParams } = new URL(request.url, 'http://localhost');
  if (IMAGES[pathname]) {
    response.writeHead(200, { 'content-type': 'image/svg+xml' });
    return response.end(square(IMAGES[pathname]));
  }
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  response.end(html(Number(searchParams.get('height') ?? PAGE_HEIGHT)));
};

export const startServer = async () => {
  const server = createServer(respond);
  await new Promise((resolve) => server.listen(0, resolve));
  return server;
};
