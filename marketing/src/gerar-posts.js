/* Gera os PNGs dos posts e stories.
   Uso (na raiz do repositório): python3 -m http.server 8765  e, em outro terminal,  node marketing/src/gerar-posts.js
   Requer Playwright (npm i playwright). */
const { chromium } = require('playwright');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/marketing/src/';
const OUT = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 })).newPage();
  await p.goto(BASE + 'posts.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  for (const id of await p.$$eval('.art', a => a.map(x => x.id))) {
    const dir = id.startsWith('s') ? 'stories' : 'posts';
    await p.locator(`[id="${id}"]`).screenshot({ path: path.join(OUT, dir, id + '.png') });
    console.log(dir + '/' + id + '.png');
  }
  await b.close();
})();
