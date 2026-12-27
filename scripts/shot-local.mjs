import { chromium } from 'playwright';
const B = 'http://localhost:3000';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const errs = [];
p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));

await p.goto(B + '/', { waitUntil: 'networkidle', timeout: 60000 });
await p.screenshot({ path: '/downloads/v2-landing.png' });

await p.goto(B + '/aaramam', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(1500);
await p.screenshot({ path: '/downloads/v2-hero.png' });

// scroll through to trigger reveals
for (const y of [600, 1200, 1800, 2400, 3000, 3600]) {
  await p.evaluate((v) => window.scrollTo(0, v), y);
  await p.waitForTimeout(350);
}
await p.waitForTimeout(600);
await p.screenshot({ path: '/downloads/v2-menu.png' });

await p.evaluate(() => document.getElementById('photos')?.scrollIntoView());
await p.waitForTimeout(900);
await p.screenshot({ path: '/downloads/v2-photos.png' });

// lightbox
await p.locator('.gallery button').first().click();
await p.waitForTimeout(700);
await p.screenshot({ path: '/downloads/v2-lightbox.png' });
await p.keyboard.press('Escape');
await p.waitForTimeout(400);

await p.evaluate(() => document.getElementById('book')?.scrollIntoView());
await p.waitForTimeout(700);
await p.screenshot({ path: '/downloads/v2-book.png' });

// sticky nav after scroll
await p.evaluate(() => window.scrollTo(0, 1400));
await p.waitForTimeout(700);
await p.screenshot({ path: '/downloads/v2-nav.png' });

await p.goto(B + '/admin/login', { waitUntil: 'networkidle', timeout: 60000 });
await p.screenshot({ path: '/downloads/v2-login.png' });

console.log('ERRORS:', JSON.stringify(errs.slice(0, 6)));
await b.close();
