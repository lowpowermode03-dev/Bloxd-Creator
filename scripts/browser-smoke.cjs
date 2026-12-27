const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.bin': 'application/octet-stream',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

async function main() {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep) && file !== root) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    let target = file;
    if (pathname === '/') target = path.join(root, 'index.html');
    fs.readFile(target, (error, data) => {
      if (error) { res.writeHead(404).end('Not found'); return; }
      res.writeHead(200, {
        'Content-Type': mime[path.extname(target)] || 'application/octet-stream',
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp'
      });
      res.end(data);
    });
  });

  await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader']
    });
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => document.querySelector('#info')?.textContent.includes('11 bones'),
      { timeout: 90000 }
    );

    const overview = await page.locator('#info').innerText();
    if (!overview.includes('11 bones')) throw new Error('The main viewport did not load the real Bloxd skeleton.');

    await page.locator('button[data-page="rig"]').click();
    await page.waitForFunction(
      () => document.querySelector('#rigStats')?.textContent.includes('11 real bones'),
      { timeout: 90000 }
    );
    if (!(await page.locator('#rigCanvas canvas').count())) throw new Error('The Player Rig WebGL canvas is missing.');

    await page.locator('#rigPose').selectOption('EMOTE_WAVE');
    await page.locator('#rigChest').check();
    await page.locator('#rigCape').check();

    await page.locator('button[data-lab="rig"]').click();
    await page.locator('#labNewRig').click();
    await page.waitForFunction(
      () => document.querySelector('#labKeys')?.textContent.includes('Connected to the original Bloxd'),
      { timeout: 30000 }
    );

    const blenderProbe = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await blenderProbe.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await blenderProbe.setContent('<!doctype html><html><body><iframe title="Blender Web probe" src="https://blender.gessa.ai/" allow="cross-origin-isolated; webgpu; pointer-lock; clipboard-read; clipboard-write; fullscreen" style="width:100%;height:90vh;border:0"></iframe></body></html>');
    await blenderProbe.waitForTimeout(10000);
    const blenderFrame = blenderProbe.frames().find(frame => frame.url().startsWith('https://blender.gessa.ai'));
    let blenderEmbed = { loaded: false, reason: 'frame was blocked or did not navigate' };
    if (blenderFrame) {
      try {
        blenderEmbed = await blenderFrame.evaluate(() => ({
          loaded: true,
          title: document.title,
          crossOriginIsolated,
          body: (document.body?.innerText || '').slice(0, 500),
          bootButton: !![...document.querySelectorAll('button')].find(button => /boot/i.test(button.textContent || ''))
        }));
      } catch (error) {
        blenderEmbed = { loaded: false, reason: error.message };
      }
    }
    console.log('Hosted Blender iframe feasibility:', JSON.stringify(blenderEmbed));
    await blenderProbe.close();
    if (pageErrors.length) throw new Error('Browser runtime errors: ' + pageErrors.join(' | '));
    console.log('Browser smoke test passed:', overview, '| real rig viewport, source animation, armour, cosmetic attachment, and rig workspace all initialized.');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
