import { chromium } from 'playwright';
const B = 'https://hrcore-demo-2026.github.io/restaurant-platform';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const errs = [];
p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));

await p.goto(B + '/', { waitUntil: 'networkidle', timeout: 60000 });
await p.screenshot({ path: '/downloads/live-landing.png' });

await p.goto(B + '/aaramam/', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForSelector('h1', { timeout: 30000 });
await p.waitForTimeout(1200);
console.log('H1:', await p.locator('h1').first().innerText());
await p.screenshot({ path: '/downloads/live-hero.png' });

await p.evaluate(() => window.scrollTo(0, 900));
await p.waitForTimeout(900);
await p.screenshot({ path: '/downloads/live-offers.png' });
console.log('OFFERS:', (await p.locator('.offers').innerText()).replace(/\n/g, ' | ').slice(0, 200));

await p.evaluate(() => document.getElementById('photos')?.scrollIntoView());
await p.waitForTimeout(900);
await p.locator('.gallery button').first().click();
await p.waitForTimeout(700);
await p.screenshot({ path: '/downloads/live-lightbox.png' });
await p.keyboard.press('Escape');

await p.evaluate(() => window.scrollTo(0, 1600));
await p.waitForTimeout(700);
await p.screenshot({ path: '/downloads/live-nav.png' });

await p.goto(B + '/admin/login/', { waitUntil: 'networkidle', timeout: 60000 });
await p.screenshot({ path: '/downloads/live-login.png' });

console.log('ERRORS:', JSON.stringify(errs.slice(0, 5)));
await b.close();
