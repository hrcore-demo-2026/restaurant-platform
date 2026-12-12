import { chromium, devices } from "@playwright/test";

const base = process.env.E2E_BASE_URL || "https://restaurant-platform-w9cm.onrender.com";
const email = process.env.E2E_OWNER_EMAIL;
const password = process.env.E2E_OWNER_PASSWORD;

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["Pixel 7"] });
const page = await ctx.newPage();

await page.goto(`${base}/aaramam`, { waitUntil: "networkidle", timeout: 120_000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: "/downloads/final-hero.png" });

// bottom of the menu: scroll to the last dish, dock must not cover it
await page.evaluate(() => {
  const groups = document.querySelectorAll(".menu-group");
  const last = groups[groups.length - 1];
  last.scrollIntoView({ block: "end" });
});
await page.waitForTimeout(800);
await page.screenshot({ path: "/downloads/final-menu-bottom.png" });

await page.getByRole("button", { name: "മലയാളം" }).click();
await page.waitForTimeout(700);
await page.screenshot({ path: "/downloads/final-malayalam.png" });

await page.goto(`${base}/e2e-kitchen#book`, { waitUntil: "networkidle" });
await page.getByLabel("Your name").fill("E2E Confirmation");
await page.getByLabel("Phone").fill("9847000000");
await page.getByLabel("People").selectOption("4");
await page.getByRole("button", { name: "Send request" }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: "/downloads/final-booking-confirmed.png" });

await page.goto(`${base}/admin/login`, { waitUntil: "networkidle" });
await page.getByLabel("Email").fill(email);
await page.getByLabel("Password").fill(password);
await page.getByRole("button", { name: "Sign in" }).click();
await page.waitForTimeout(4500);
await page.screenshot({ path: "/downloads/final-admin.png" });

await browser.close();
console.log("shots done");
