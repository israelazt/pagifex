<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/images/logos/pagifex-logo-dark.svg">
  <img src="assets/images/logos/pagifex-logo-light.svg" alt="" width="120">
</picture>

# Pagifex

An extension for Chrome and Edge. Click its icon and it saves a PNG of the whole page to Downloads.

## Install

1. Open `chrome://extensions` (`edge://extensions` in Edge).
2. Turn on developer mode.
3. Click "Load unpacked" and choose this folder.

There is no build step.

## Use

Click the icon. The percentage on it shows the progress. The file is named `domain_YYYY-MM-DD_HH-mm-ss.png`. If the page has no domain, the name starts with `page` (`pagina` in Spanish).

The image is at least twice the page's size in pixels (2x), even on a 1x screen. Only one capture runs at a time, so clicking the icon during a capture does nothing.

It needs Chrome or Edge 120 or later.

While it captures, the browser warns that the extension is debugging it. The extension cannot remove that warning. If you cancel it, nothing is saved.

Very tall pages are saved as several files (`-1`, `-2`) at full resolution. A very long Wikipedia article produces ten files and takes about two minutes.

## Languages

The tooltip, error messages and the description on the extensions page follow the browser's language. English and Spanish are included, and any other language falls back to English.

To add a language, copy `_locales/en/messages.json` to `_locales/<code>/messages.json` and translate the `message` values.

## What it does not capture

- Panels with their own scroll, such as the ones in Gmail or Slack. Only the visible part comes out.
- Content hidden inside scrolling iframes.
- PDFs, `chrome://` pages and the Chrome Web Store.

Before capturing, the extension scrolls down the page so that lazy content loads. It stops at a height of 50,000 px or after 30 seconds. On huge pages or pages with infinite scroll, content past that point may come out unloaded.

Images that a site serves in low resolution stay that way.

## Tests

```sh
npm install
npx playwright install chromium
npm test          # tile math, file names and locales
npm run test:e2e  # real capture in Playwright's Chromium
```
