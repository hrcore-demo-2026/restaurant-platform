import { test, expect } from "@playwright/test";

test.describe("AI routes are server-side and gated", () => {
  test("menu photo route refuses an anonymous caller", async ({ request }) => {
    const res = await request.post("/api/ai/menu", { multipart: { photo: { name: "x.png", mimeType: "image/png", buffer: Buffer.from("nope") } } });
    expect(res.status()).toBe(401);
  });

  test("describe route refuses an anonymous caller", async ({ request }) => {
    const res = await request.post("/api/ai/describe", { data: { name: "Idli" } });
    expect(res.status()).toBe(401);
  });

  test("no Gemini key is exposed to the browser", async ({ page }) => {
    await page.goto("/aaramam");
    const html = await page.content();
    expect(html).not.toContain("GEMINI_API_KEY");
    expect(html).not.toContain("AIza");
    const scripts = await page.locator("script").allInnerTexts();
    for (const s of scripts) expect(s).not.toContain("AIza");
  });
});
