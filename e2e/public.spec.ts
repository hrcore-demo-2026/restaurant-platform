import { test, expect } from "@playwright/test";

test.describe("public restaurant site", () => {
  test("shows the restaurant, hours, menu and actions", async ({ page }) => {
    await page.goto("/aaramam");
    await expect(page.getByRole("heading", { level: 1, name: "Hotel Aaramam" })).toBeVisible();
    await expect(page.getByText("Attingal", { exact: false }).first()).toBeVisible();

    // tap to call and whatsapp are real links
    const call = page.locator('a[href^="tel:"]').first();
    await expect(call).toHaveAttribute("href", /tel:\+?919447332505/);
    await expect(page.locator('a[href^="https://wa.me/"]').first()).toBeVisible();

    // hours section lists every day
    await expect(page.getByRole("heading", { name: "Hours" })).toBeVisible();
    for (const d of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]) {
      await expect(page.getByText(d, { exact: true }).first()).toBeVisible();
    }

    // menu renders dishes with prices
    await expect(page.getByRole("heading", { name: "What they cook" })).toBeVisible();
    await expect(page.getByText("Idli", { exact: true })).toBeVisible();
    await expect(page.getByText("₹20").first()).toBeVisible();

    // the sample marker is the first thing on the page and cannot be missed
    const bar = page.locator(".demo-bar");
    await expect(bar).toBeVisible();
    await expect(bar).toContainText("Sample page.");
    await expect(bar).toContainText("not their website");
    await expect(bar).toContainText("Nothing booked here reaches the hotel");
  });

  test("switches the menu to Malayalam", async ({ page }) => {
    await page.goto("/aaramam");
    await page.getByRole("button", { name: "മലയാളം" }).click();
    await expect(page.getByText("ഇഡ്ഡലി", { exact: false }).first()).toBeVisible();
  });

  test("booking form stores the request", async ({ page }) => {
    // writes go to the test tenant, never to the demo restaurant
    await page.goto("/e2e-kitchen#book");
    await page.getByLabel("Your name").fill("Playwright Guest");
    await page.getByLabel("Phone").fill("9876543210");
    await page.getByLabel("People").selectOption("4");
    await page.getByLabel("When").selectOption("Dinner");
    await page.getByLabel("Anything else (optional)").fill("Window table");

    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith("/api/bookings") && r.request().method() === "POST"),
      page.getByRole("button", { name: /Send request|Try the demo booking/ }).click(),
    ]);
    expect(response.status()).toBe(200);
    await expect(page.getByRole("heading", { name: /Request sent|Saved in this demo/ })).toBeVisible();
  });

  test("rejects a booking with a bad phone number", async ({ page }) => {
    const res = await page.request.post("/api/bookings", {
      data: { slug: "e2e-kitchen", name: "E2E Bad Phone", phone: "abc", party_size: 2, booking_date: "2026-12-20", booking_time: "Lunch" },
    });
    expect(res.status()).toBe(400);
  });

  test("no console errors on first load", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/aaramam");
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
});
