import { chromium } from 'playwright';
const url = 'https://restaurant-platform-w9cm.onrender.com/aaramam';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 764 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
await p.waitForSelector('.demo-bar', { state: 'visible', timeout: 60000 });
await p.waitForTimeout(1200);
console.log('TITLE:', await p.title());
console.log('BAR:', (await p.locator('.demo-bar').innerText()).replace(/\n/g, ' '));
await p.screenshot({ path: '/downloads/demo-top.png' });

const scrollToBook = () => p.evaluate(() => { const el = document.getElementById('book'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60); });
await scrollToBook();
await p.waitForTimeout(600);
console.log('FORM HEAD:', await p.locator('#book .booking h3').innerText());
console.log('FORM NOTE:', (await p.locator('#book .demo-note').innerText()).replace(/\n/g, ' '));
await p.screenshot({ path: '/downloads/demo-booking-form.png' });

await p.fill('#bk-name', 'Sample Guest');
await p.fill('#bk-phone', '9000000001');
await p.selectOption('#bk-size', '4');
await p.fill('#bk-date', '2026-12-14');
await p.selectOption('#bk-time', 'Lunch');
await p.fill('#bk-notes', 'demo test row');
await p.evaluate(() => document.querySelector('#book form button[type=submit]').click());
await p.waitForFunction(() => document.body.innerText.includes('Saved in this demo'), null, { timeout: 40000 });
await scrollToBook();
await p.waitForTimeout(500);
console.log('CONFIRM:', (await p.locator('#book .success').innerText()).replace(/\n/g, ' '));
await p.screenshot({ path: '/downloads/demo-booking-saved.png' });

await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await p.waitForTimeout(500);
console.log('FOOTER:', (await p.locator('.site-footer').innerText()).replace(/\n/g, ' ').slice(0, 400));
console.log('ok');
await b.close();
