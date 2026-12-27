import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const B = 'https://hrcore-demo-2026.github.io/restaurant-platform';
const pw = readFileSync('/tmp/spw.txt', 'utf8').trim();
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const errs = [];
p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message.slice(0, 160)));

await p.goto(B + '/admin/login/', { waitUntil: 'networkidle', timeout: 60000 });
await p.fill('#email', 'aaramam-owner@mail.instinct.com');
await p.fill('#password', pw);
await p.click('button[type=submit]');
await p.waitForURL(/\/admin\/?$/, { timeout: 30000 });
await p.waitForTimeout(2500);
console.log('SIGNED IN:', p.url());
await p.screenshot({ path: '/downloads/console-today.png' });
console.log('TODAY TEXT:', (await p.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 220));

for (const [name, path] of [['bookings','/admin/bookings/'], ['menu','/admin/menu/'], ['photos','/admin/photos/'], ['offers','/admin/offers/'], ['settings','/admin/settings/'], ['hours','/admin/hours/']]) {
  await p.goto(B + path, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `/downloads/console-${name}.png` });
  console.log(name.toUpperCase() + ':', (await p.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 140));
}

console.log('ERRORS:', JSON.stringify(errs.slice(0, 5)));
await b.close();
