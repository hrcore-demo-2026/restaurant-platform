import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const B = 'https://hrcore-demo-2026.github.io/restaurant-platform';
const pw = readFileSync('/tmp/spw.txt', 'utf8').trim();
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));

await p.goto(B + '/admin/login/', { waitUntil: 'networkidle', timeout: 60000 });
await p.fill('#email', 'aaramam-owner@mail.instinct.com');
await p.fill('#password', pw);
await p.click('button[type=submit]');
await p.waitForURL(/\/admin\/?$/, { timeout: 30000 });
await p.waitForTimeout(4000);
await p.screenshot({ path: '/downloads/console-today.png' });
console.log('TODAY:', (await p.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 200));

// real write: change Idli price, save, reload, check it stuck, then put it back
await p.goto(B + '/admin/menu/', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(1500);
const priceInput = p.locator('.price-input').first();
await priceInput.fill('21');
await p.locator('.item-edit button', { hasText: 'Save' }).first().click();
await p.waitForTimeout(4000);
await p.reload({ waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
const after = await p.locator('.price-input').first().inputValue();
console.log('PRICE AFTER SAVE:', after);
await p.screenshot({ path: '/downloads/console-menu-saved.png' });

await p.locator('.price-input').first().fill('20');
await p.locator('.item-edit button', { hasText: 'Save' }).first().click();
await p.waitForTimeout(3500);
await p.reload({ waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
console.log('PRICE REVERTED TO:', await p.locator('.price-input').first().inputValue());

console.log('ERRORS:', JSON.stringify(errs.slice(0, 4)));
await b.close();
