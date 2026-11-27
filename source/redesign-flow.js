// End-to-end click test of the full-site redesign (desktop + mobile). Fails on any page error.
const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.join(__dirname, 'dist/00-redesign.html');
const shots = process.argv[2];
(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  for (const [label, opts] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const ctx = await browser.newContext(opts);
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    const step = async (name, fn) => { try { await fn(); } catch (e) { errs.push(`[${name}] ${e.message.split('\n')[0]}`); } };
    const snap = async n => shots && p.screenshot({ path: `${shots}/flow-${label}-${n}.png` });
    const click = sel => p.locator(sel).first().click();
    await p.goto(FILE); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);

    await step('feed → template sheet', async () => { await click('.act.cr'); await p.waitForTimeout(400); await click('[data-sample]'); await snap('tpl-sheet'); await click('.modal [data-go="/signup"]'); await p.waitForTimeout(300); });
    await step('signup', async () => { await p.fill('#email', 'demo@example.com'); await p.fill('#password', 'Sup3r!secret'); await p.fill('#confirm', 'Sup3r!secret'); await click('form [type=submit]'); await p.waitForTimeout(1200); });
    await step('verify', async () => { if (!(await p.evaluate(() => location.hash)).includes('verify-email-signup')) throw new Error('not on verify'); await click('[data-act=demo-code]'); await click('form [type=submit]'); await p.waitForTimeout(1200); await snap('account-created'); await click('[data-go="/login"]'); await p.waitForTimeout(300); });
    await step('login', async () => { await p.fill('#password', 'anything'); await click('form [type=submit]'); await p.waitForTimeout(1300); if (!(await p.evaluate(() => location.hash)).includes('/dashboard/image/new')) throw new Error('template redirect missing: ' + await p.evaluate(() => location.hash)); });
    await step('image generate', async () => { await click('[data-form=img] [type=submit]'); await p.waitForTimeout(3400); await snap('image-done'); await click('#imgStage [data-act=animate]'); await p.waitForTimeout(500); });
    await step('video generate', async () => { await click('[data-form=vid] [type=submit]'); await p.waitForTimeout(4900); await snap('video-done'); await click('#vidStage [data-act=to-studio]'); await p.waitForTimeout(900); });
    await step('studio', async () => {
      await p.keyboard.press('Space'); await p.waitForTimeout(900); await p.keyboard.press('Space');
      await p.locator('[data-clip]').first().click(); await p.keyboard.press('s'); await p.waitForTimeout(200);
      await p.keyboard.press(process.platform === 'darwin' ? 'Meta+z' : 'Control+z');
      if (label === 'desktop') { await click('[data-ed=tab][data-k=captions]'); await click('[data-ed=autocap]'); await click('[data-ed=tab][data-k=text]'); await click('[data-ed=addt]'); }
      await snap('studio'); await click('[data-ed=export]'); await p.waitForTimeout(300); await click('.modal [data-go2]'); await p.waitForTimeout(4300); await click('.modal [data-pub]'); await p.waitForTimeout(400); await snap('publish'); await click('.modal [data-go^="/share/"]'); await p.waitForTimeout(800); await snap('share');
    });
    await step('assistant', async () => { await p.evaluate(() => Vidora.go('/dashboard/assistant')); await p.waitForTimeout(400); await click('[data-act=mode][data-m=image]'); await p.fill('[data-form=chat] textarea', 'Me on a neon Tokyo magazine cover'); await p.keyboard.press('Enter'); await p.waitForTimeout(4200); await snap('assistant'); });
    await step('identity', async () => { await p.evaluate(() => Vidora.go('/dashboard/identity')); await p.waitForTimeout(300); await click('.ph [data-act=new-identity]'); await click('.modal [data-s=s1]'); await p.fill('#refName', 'Sarah'); await click('.modal [data-ok]'); await p.waitForTimeout(1200); });
    await step('voice + clone', async () => { await p.evaluate(() => Vidora.go('/dashboard/voice')); await p.waitForTimeout(300); await click('[data-act=sample]'); await click('[data-form=voice] [type=submit]'); await p.waitForTimeout(2600); await click('#voiceOut [data-act=play-row]'); await click('.ph [data-act=clone]'); await click('.modal [data-rec]'); await p.waitForTimeout(3400); await snap('clone-rec'); await click('.modal [data-stop2]'); await p.fill('#vname', 'Studio voice'); await click('.modal [data-ok]'); await p.waitForTimeout(1700); });
    await step('talking avatar', async () => { await p.evaluate(() => Vidora.go('/dashboard/video/new?mode=talking')); await p.waitForTimeout(400); await click('[data-act=pick-face]'); await click('[data-act=voice-picker]'); await click('.modal [data-v=rachel]'); await click('.modal [data-close]'); await p.waitForTimeout(300); await click('[data-act=write-script]'); await click('[data-form=vid] [type=submit]'); await p.waitForTimeout(5800); await snap('talking-done'); });
    await step('subscriptions', async () => { await p.evaluate(() => Vidora.go('/dashboard/subscriptions')); await p.waitForTimeout(300); await p.locator('[data-boost]').fill('250'); await click('[data-act=buy-boost]'); await click('.modal [data-ok]'); await p.waitForTimeout(1500); await click('[data-act=change-plan][data-id=elite]'); await click('.modal [data-ok]'); await p.waitForTimeout(400); });
    await step('history', async () => { await p.evaluate(() => Vidora.go('/dashboard/history')); await p.waitForTimeout(300); await p.fill('[data-hq]', 'noir'); await p.waitForTimeout(200); await p.fill('[data-hq]', ''); await click('[data-act=hist-filter]'); await click('.modal [data-v=failed]'); await click('.modal [data-close]'); await p.waitForTimeout(300); await click('[data-act=hist-open]:visible'); await p.waitForTimeout(400); await snap('history-drawer'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); });
    await step('settings', async () => { await p.evaluate(() => Vidora.go('/dashboard/settings')); await p.waitForTimeout(300); for (const k of ['creations', 'security', 'billing', 'profile']) { await click(`[data-act=set-tab][data-k=${k}]`); await p.waitForTimeout(150); } });
    await step('overview + nav', async () => { await p.evaluate(() => Vidora.go('/dashboard')); await p.waitForTimeout(300); if (label === 'desktop') { await p.keyboard.press('Control+k'); await p.keyboard.type('voice'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); } else { await click('.tabbar [data-act=create-sheet]'); await p.waitForTimeout(300); await snap('create-sheet'); await click('.modal [data-t=voice]'); await p.waitForTimeout(300); } });
    await step('signout', async () => { await p.evaluate(() => Vidora.go('/dashboard/settings')); await click('[data-act=set-tab][data-k=security]'); await click('[data-act=signout]'); await p.waitForTimeout(300); if (!(await p.evaluate(() => location.hash)).includes('login')) throw new Error('not signed out'); });

    const ow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (ow > 0) errs.push('horizontal overflow ' + ow);
    console.log(label, errs.length ? 'FAIL\n  ' + [...new Set(errs)].join('\n  ') : 'ok');
    failed += errs.length; await ctx.close();
  }
  await browser.close(); process.exit(failed ? 1 : 0);
})();
