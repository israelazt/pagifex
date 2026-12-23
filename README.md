<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/images/logos/pagifex-logo-dark.svg">
  <img src="assets/images/logos/pagifex-logo-light.svg" alt="" width="120">
</picture>

# Pagifex

Extensión para Chrome y Edge. Al hacer clic en su icono guarda en Descargas un PNG de la página completa.

## Instalar

1. Abre `chrome://extensions` (en Edge, `edge://extensions`).
2. Activa el modo de desarrollador.
3. Pulsa "Cargar descomprimida" y elige esta carpeta.

No hace falta compilar nada.

## Uso

Haz clic en el icono. El porcentaje del icono indica el avance. El archivo se llama `dominio_AAAA-MM-DD_HH-mm-ss.png`.

Mientras captura, el navegador avisa de que la extensión lo está depurando. La extensión no puede quitar ese aviso. Si lo cancelas, no se guarda nada.

Las páginas muy altas se guardan en varios archivos (`-1`, `-2`), sin bajar la resolución. Un artículo muy largo de Wikipedia da diez archivos y tarda cerca de dos minutos.

## Lo que no captura

- Paneles con scroll propio, como los de Gmail o Slack. Sale solo lo visible.
- El contenido oculto dentro de iframes con scroll.
- PDF, páginas `chrome://` y la Chrome Web Store.

Si una web sirve imágenes en baja resolución, así se verán.

## Pruebas

```sh
npm install
npx playwright install chromium
npm test          # cálculo de franjas y nombres
npm run test:e2e  # captura real en el Chromium de Playwright
```
