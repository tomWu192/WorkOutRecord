import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : { channel: "chrome" },
);
try {
  const origins = process.argv.slice(2);
  if (!origins.length) origins.push("http://127.0.0.1:4173");
  for (const origin of origins) {
    for (const width of [1366, 375]) {
      const p = await browser.newPage({
        colorScheme: "dark",
        viewport: { width, height: 812 },
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      // Reproduce Promise-returning scrollTo even in older test browsers.
      await p.addInitScript(() => {
        const scroll = window.scrollTo.bind(window);
        window.scrollTo = (...args) => Promise.resolve(scroll(...args));
      });
      await p.goto(origin, { waitUntil: "networkidle" });
      p.setDefaultTimeout(3000);
      for (const [i, title] of [
        [1, "體組成"],
        [2, "重訓日誌"],
        [3, "設定與備份"],
      ]) {
        for (const [index, heading] of [
          [i, title],
          [0, "健身總覽"],
        ]) {
          await p.locator("nav button").nth(index).click();
          await p
            .getByRole("heading", { level: 1, name: heading, exact: true })
            .waitFor();
          await p.locator("main section").first().waitFor();
          assert.deepEqual(errors, []);
        }
      }
      console.log(origin, width, "navigation passed");
      await p.close();
    }
  }
} finally {
  await browser.close();
}
