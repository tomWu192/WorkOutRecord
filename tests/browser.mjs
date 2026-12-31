import { tmpdir } from "node:os";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
try {
  const p = await browser.newPage({
    viewport: { width: 1366, height: 940 },
    colorScheme: "light",
  });
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => {
    console.error(e);
    process.exitCode = 1;
  });
  p.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) console.log(m.text());
  });
  await p.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const fit = async () =>
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  await fit();
  await p.screenshot({ path: tmpdir() + "/fitdesk.png" });
  await p.setViewportSize({ width: 375, height: 812 });
  await p.waitForTimeout(300);
  await fit();
  await p.screenshot({ path: tmpdir() + "/fitphone.png", fullPage: true });
  await click("3M");
  await click("ALL");
  await click("1M");
  await click("新增體組成");
  const fill = (name, value) =>
    p.locator("input[name=" + name + "]").fill(String(value));
  await fill("weight", 71.2);
  await fill("fat", 19);
  await fill("muscle", 34);
  await click("儲存紀錄");
  await click("打卡");
  await fill("steps", 8000);
  await click("儲存打卡");
  await click("開始今日重訓");
  await fit();
  await p.getByLabel("槓鈴臥推第1組重量").fill("60");
  await p.getByLabel("槓鈴臥推第1組次數").fill("8");
  await click("槓鈴臥推第1組完成");
  await p.getByText("480 kg", { exact: true }).waitFor();
  await p.getByText("76", { exact: true }).waitFor();
  await click("120s");
  await click("+15s");
  assert(
    await p.evaluate(
      () =>
        document.querySelector(".timer").getBoundingClientRect().bottom <=
        document.querySelector("nav").getBoundingClientRect().top,
    ),
  );
  await click("略過");
  await click("槓鈴臥推第1組完成");
  await click("槓鈴臥推第1組完成");
  await p.evaluate(() => {
    window.alertSignals = [];
    navigator.vibrate = (n) => {
      window.alertSignals.push(n);
      return true;
    };
    const play = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.alertSignals.push("sound");
      return play.apply(this, args);
    };
  });
  await click("90s");
  await p.evaluate(() => {
    const now = Date.now;
    Date.now = () => now() + 91000;
  });
  await p.waitForFunction(() => window.alertSignals.includes("sound"));
  assert.deepEqual(await p.evaluate(() => window.alertSignals), [200, "sound"]);
  await p.reload();
  await click("重訓");
  await click("完成訓練");
  await p.reload();
  await p.getByText("71.2", { exact: false }).first().waitFor();
  await click("體組成");
  await fit();
  await click("編輯");
  await fill("fat", 18);
  await click("儲存紀錄");
  await click("設定與備份");
  await fit();
  await fill("rest", 75);
  await click("儲存設定");
  await click("切換深淺色");
  const download = p.waitForEvent("download");
  await click("匯出 JSON");
  const file = await (await download).path();
  const read = () =>
    p.evaluate(() =>
      Object.fromEntries(
        ["body_metrics", "settings", "workout_sessions", "activity_logs"].map(
          (k) => [k, JSON.parse(localStorage.getItem("fitness_" + k + "_v1"))],
        ),
      ),
    );
  const original = await read();
  assert.equal(original.settings.defaultRestSeconds, 75);
  assert.equal(original.workout_sessions[0].totalVolume, 480);
  assert.equal(original.body_metrics[0].bodyFatPercent, 18);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await click("設定與備份");
  await p
    .locator("#file")
    .setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
  await p.getByText(/無法匯入/).waitFor();
  await p.locator("#file").setInputFiles(file);
  await click("取消");
  assert.equal((await read()).workout_sessions, null);
  await p.locator("#file").setInputFiles(file);
  await click("確認匯入");
  await p.getByText(/成功匯入 3/).waitFor();
  assert.deepEqual(await read(), original);
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await p.context().setOffline(true);
  await p.reload();
  await click("重訓");
  await p
    .getByRole("button", { name: /Day 1.*胸/ })
    .first()
    .click();
  await p.getByText(/上次：60 kg × 8/).waitFor();
  for (const n of [2, 3, 4]) {
    await p
      .getByRole("button", { name: new RegExp("Day " + n) })
      .first()
      .click();
    await fit();
  }
  await click("總覽");
  await fit();
  await click("體組成");
  p.once("dialog", (d) => d.accept());
  await click("刪除");
  await p.getByText(/新增第一筆/).waitFor();
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
