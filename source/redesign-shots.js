// Captures the overview thumbnails for the full-site redesign into exports/00-redesign/.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'exports/00-redesign'); fs.mkdirSync(out, { recursive: true });
const FILE = 'file://' + path.join(__dirname, 'dist/00-redesign.html');
(async () => {
  const b = await chromium.launch();
  const shoot = async (vp, mob, list) => {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: mob ? 2 : 1, isMobile: mob, hasTouch: mob }); const p = await ctx.newPage();
    await p.goto(FILE); await p.evaluate(() => { localStorage.clear(); Vidora.signIn(); });
    for (const [route, name] of list) { await p.evaluate(r => location.hash = '#' + r, route); await p.waitForTimeout(1400); await p.screenshot({ path: path.join(out, name + '.png') }); }
    await ctx.close();
  };
  await shoot({ width: 1440, height: 900 }, false, [['/dashboard', 'desktop-home'], ['/dashboard/editor/p1', 'desktop-studio'], ['/dashboard/image/new?tpl=noir', 'desktop-image'], ['/', 'desktop-explore']]);
  await shoot({ width: 390, height: 844 }, true, [['/', 'mobile-home'], ['/dashboard', 'mobile-dashboard']]);
  await b.close(); console.log('shots in', out);
})();
