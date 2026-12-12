import { chromium, devices } from "@playwright/test";

const base = process.env.E2E_BASE_URL || "https://restaurant-platform-w9cm.onrender.com";
const email = process.env.E2E_OWNER_EMAIL;
const password = process.env.E2E_OWNER_PASSWORD;

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["Pixel 7"] });
const page = await ctx.newPage();

await page.goto(`${base}/aaramam`, { waitUntil: "networkidle", timeout: 120_000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: "/downloads/shot-public-hero.png" });
await page.evaluate(() => window.scrollBy(0, 780));
await page.waitForTimeout(700);
await page.screenshot({ path: "/downloads/shot-public-menu.png" });
await page.getByRole("button", { name: "മലയാളം" }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: "/downloads/shot-public-malayalam.png" });
await page.evaluate(() => window.scrollBy(0, 900));
await page.waitForTimeout(700);
await page.screenshot({ path: "/downloads/shot-public-photos.png" });

// booking end to end
await page.goto(`${base}/aaramam#book`, { waitUntil: "networkidle" });
await page.getByLabel("Your name").fill("Ramesh Kumar");
await page.getByLabel("Phone").fill("9847012345");
await page.getByLabel("People").selectOption("6");
await page.getByLabel("When").selectOption("Dinner");
await page.getByLabel("Anything else (optional)").fill("Birthday, need a table near the window");
await page.getByRole("button", { name: "Send request" }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: "/downloads/shot-public-booked.png" });

// admin
if (email && password) {
  await page.goto(`${base}/admin/login`, { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForTimeout(4000);
  await page.screenshot({ path: "/downloads/shot-admin-bookings.png" });
  await page.goto(`${base}/admin/menu`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "/downloads/shot-admin-menu.png" });
  await page.goto(`${base}/admin/hours`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "/downloads/shot-admin-hours.png" });
}

await browser.close();
console.log("shots done");
