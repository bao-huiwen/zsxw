import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  const p = await browser.newPage({ offline: true });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  await p.goto(pathToFileURL("offline/xunwu.html").href);
  await p.getByText("开始寻物").click();
  await p.locator("[name=name]").fill("钥匙");
  await p.getByText("生成寻物结果").click();
  await p.getByText("分享卡片").click();
  await p.locator("dialog img").evaluate((im) => im.decode());
  await p.reload();
  await p.locator("#tasks").waitFor();
  assert.deepEqual(errors, []);
  console.log("PASS offline: file, cast, PNG, reload, no HTTP");
} finally {
  await browser.close();
}
