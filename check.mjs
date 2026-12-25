import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1366, 390]) {
    const p = await b.newPage({ viewport: { width, height: 960 } });
    p.setDefaultTimeout(3000);
    p.on("pageerror", (e) => console.error(e));
    await p.goto(new URL("./dist/index.html", import.meta.url).href);
    await p.waitForSelector(".metrics");
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: width + ".png" });
    await p.getByText("Trend", { exact: true }).click();
    await p.getByLabel("Period", { exact: true }).selectOption("0");
    assert.equal(await p.locator(".trend button").count(), 7);
    await p.getByText("Funnel", { exact: true }).click();
    await p.getByLabel("Period", { exact: true }).selectOption("2");
    await p.locator(".metrics button").nth(2).click();
    await p.getByText(/Show replies without/).click();
    assert.equal(await p.locator("main h2").innerText(), "300 leads");
    await p.locator("tbody button").first().click();
    await p.getByText("Saved", { exact: true }).click();
    assert.equal(await p.locator("main h2").innerText(), "1 lead");
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.getByText("Export", { exact: true }).click(),
    ]);
    assert.equal(await file.failure(), null);
    await p.getByText("Campaigns", { exact: true }).click();
    await p.getByLabel("Search", { exact: true }).fill("SaaS");
    await p.locator("tbody button").first().click();
    assert.equal(await p.locator(".metrics strong").first().innerText(), "820");
    console.log(width, "passed");
  }
} finally {
  await b.close();
}
