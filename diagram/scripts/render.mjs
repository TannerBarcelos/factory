import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import puppeteer from 'puppeteer-core';
const root = path.resolve(import.meta.dirname, '..');
const doc = JSON.parse(fs.readFileSync(path.join(root, 'factory.excalidraw'), 'utf8'));
const assetsDir = path.join(root, 'node_modules/@excalidraw/excalidraw/dist/prod');
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  let f = u === '/' ? null : (u === '/bundle.js' ? path.join(root, 'scripts/.bundle.js') : path.join(assetsDir, u));
  if (!f) { res.setHeader('content-type','text/html'); return res.end('<html><body><script>window.EXCALIDRAW_ASSET_PATH="http://localhost:8765/"</script><script type="module" src="/bundle.js"></script></body></html>'); }
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  if (f.endsWith('.js')) res.setHeader('content-type', 'text/javascript');
  res.end(fs.readFileSync(f));
}).listen(8765);
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
page.on('console', m => console.log('page:', m.text()));
page.on('requestfailed', r => console.log('failed', r.url()));
await page.goto('http://localhost:8765/'); await page.waitForFunction(() => window.exportToSvg);
await page.evaluate(() => { window.EXCALIDRAW_ASSET_PATH = 'http://localhost:8765/'; });
const svg = await page.evaluate(async (doc) => {
  const el = await window.exportToSvg({ elements: doc.elements, appState: { ...doc.appState, exportBackground: true, exportPadding: 40, exportEmbedScene: false }, files: doc.files });
  return el.outerHTML;
}, doc);
fs.writeFileSync(path.join(root, 'factory.svg'), svg);
const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/);
const [w, h] = [Math.ceil(+m[1]), Math.ceil(+m[2])];
await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
await page.setContent(`<html><body style="margin:0;background:#0b0f17">${svg}</body></html>`);
await new Promise(r => setTimeout(r, 1500));
await page.screenshot({ path: path.join(root, 'factory.png'), clip: { x: 0, y: 0, width: w, height: h } });
console.log('size', w, h, 'svg bytes', svg.length);
await browser.close(); srv.close();
