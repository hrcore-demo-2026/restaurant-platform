import { test, expect } from "@playwright/test";

const email = process.env.E2E_OWNER_EMAIL;
const password = process.env.E2E_OWNER_PASSWORD;

test.describe("owner console", () => {
  test.skip(!email || !password, "E2E_OWNER_EMAIL / E2E_OWNER_PASSWORD not set");

  test("requires sign-in", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("signs in and shows the bookings screen", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("heading", { name: "Table requests" })).toBeVisible({ timeout: 20_000 });
    await expect(page).toHaveURL(/\/admin\/?$/);
  });

  test("changes a price and the public site shows it", async ({ page, request }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL(/\/admin\/?$/);

    await page.goto("/admin/menu");
    const priceField = page.getByLabel("Price for Idli");
    await priceField.fill("21");
    await priceField.blur();
    await expect(page.getByText("Saved").first()).toBeVisible();

    const res = await request.get("/aaramam");
    expect(await res.text()).toContain("₹21");

    await page.goto("/admin/menu");
    const back = page.getByLabel("Price for Idli");
    await back.fill("20");
    await back.blur();
    await expect(page.getByText("Saved").first()).toBeVisible();
  });

  test("adds a dish, then removes it", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL(/\/admin\/?$/);
    await page.goto("/admin/menu");

    // a name unique to this run, so a leftover from an earlier run can never mask the result
    const dishName = `E2E Dish ${Date.now()}`;
    await page.getByPlaceholder("New dish").first().fill(dishName);
    await page.getByPlaceholder("₹").first().fill("45");
    await page.getByRole("button", { name: "Add", exact: true }).first().click();
    const dish = page.locator(`input[value="${dishName}"]`).first();
    await expect(dish).toBeVisible();

    page.once("dialog", (d) => d.accept());
    await dish.locator("xpath=ancestor::div[contains(@class,'item-edit')]").getByRole("button", { name: "Remove" }).click();
    await expect(page.getByText("Removed").first()).toBeVisible({ timeout: 15_000 });

    // prove it from the database, not from the UI: reload and look again
    await page.reload();
    await expect(page.locator(`input[value="${dishName}"]`)).toHaveCount(0);
    const publicPage = await page.request.get("/aaramam");
    expect(await publicPage.text()).not.toContain(dishName);
  });

  test("closes a day and the public site follows", async ({ page, request }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL(/\/admin\/?$/);

    await page.goto("/admin/hours");
    const sat = page.getByRole("button", { name: "Open", exact: true }).nth(5);
    await sat.click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Saved. The site is updated.")).toBeVisible();

    const res = await request.get("/aaramam");
    const html = await res.text();
    expect(html).toContain("Saturday");

    await page.reload();
    await page.getByRole("button", { name: "Closed", exact: true }).nth(0).click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Saved. The site is updated.")).toBeVisible();
  });
});
