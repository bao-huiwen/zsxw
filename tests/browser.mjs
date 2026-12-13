import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import assert from "node:assert/strict";
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".html": "text/html",
};
const server = createServer(async (req, res) => {
  try {
    if (!/^\/xunwu\/[\w./-]*$/.test(req.url) || req.url.includes(".."))
      throw Error();
    const f = req.url.slice("/xunwu/".length) || "index.html";
    const bytes = await readFile("dist/" + f);
    res.writeHead(200, { "Content-Type": types[extname(f)] }).end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROME });
console.log("Chromium", browser.version());
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 640],
    [768, 1024],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 500,
      hasTouch: width < 500,
      timezoneId: "America/New_York",
      locale: "zh-CN",
    });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (res) => {
      if (res.status() >= 400) errors.push(res.url());
    });
    p.on("request", (r) => {
      if (/^https?:/.test(r.url()) && !r.url().startsWith(origin + "/xunwu/"))
        errors.push(r.url());
    });
    p.on("dialog", (d) => d.accept());
    const btn = (name) => p.getByRole("button", { name, exact: true });
    const click = (name) => btn(name).click();
    const field = (name) => p.locator("[name=" + name + "]");
    async function shot(name) {
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          document.getAnimations().map((a) => a.finished.catch(() => {})),
        );
      });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " overflow " + width,
      );
      if ([390, 1440].includes(width))
        await p.screenshot({
          path: "docs/" + name + "-" + width + ".png",
          fullPage: true,
        });
    }
    await p.goto(origin + "/xunwu/");
    await btn("开始寻物").waitFor();
    await shot("home");
    await click("开始寻物");
    await field("name").fill("银色耳机");
    assert.equal(await btn("耳机").getAttribute("aria-pressed"), "true");
    await field("place").fill("图书馆二楼");
    await field("scene").selectOption("办公学习");
    await p.locator("summary").click();
    await field("seen").fill("2025-01-29T14:30");
    await field("missing").fill("2025-01-29T13:10");
    await field("note").fill("中途换包");
    await click("自主报数");
    for (const [j, v] of ["3", "5", "5"].entries())
      await field("digit").nth(j).fill(v);
    await click("生成寻物结果");
    await p.getByRole("alert").waitFor();
    await field("missing").fill("2025-01-29T16:10");
    assert.equal(await p.getByRole("alert").count(), 0);
    await shot("form");
    await click("生成寻物结果");
    await p.getByText("火风鼎", { exact: true }).waitFor();
    await p.locator("#tasks input").first().check();
    await shot("result");
    await click("推演详情");
    await p.getByText("起卦过程与出处").click();
    await click("查阅规则与资料");
    await click("返回结果");
    await click("记录反馈");
    await click("已找到");
    await p.locator("#feedback input").first().fill("帆布包");
    await p.locator("#feedback input").nth(1).fill("35");
    await p.locator("#feedback select").selectOption("部分一致");
    await p.locator("#feedback summary").click();
    await p.locator("#feedback input[type=checkbox]").last().check();
    await p.reload();
    assert(await p.locator("#tasks input").first().isChecked());
    assert.equal(
      await p.locator("#feedback input").first().inputValue(),
      "帆布包",
    );
    await click("分享卡片");
    const img = p.locator("dialog img");
    await img.waitFor();
    await img.evaluate((im) => im.decode());
    assert.deepEqual(
      await img.evaluate((im) => [im.naturalWidth, im.naturalHeight]),
      [1080, 1440],
    );
    const png = p.waitForEvent("download");
    await p.getByText("保存图片", { exact: true }).click();
    const download = await png;
    assert.equal(
      (await readFile(await download.path())).subarray(1, 4).toString(),
      "PNG",
    );
    if (width === 390) await download.saveAs("docs/card.png");
    await click("关闭");
    await p.locator("header").getByText("寻物记录").click();
    const json = p.waitForEvent("download");
    await click("导出匿名反馈");
    const raw = await readFile(await (await json).path(), "utf8");
    assert(!/图书馆|帆布包|耳机|换包|2025|35/.test(raw));
    assert.equal(JSON.parse(raw)[0].结果, "已找到");
    await p.locator(".record b").click();
    await click("再次寻物");
    await field("name").fill("钥匙");
    await click("生成寻物结果");
    await p
      .getByText(/时间起卦/)
      .first()
      .waitFor();
    await p.locator("header").getByText("寻物记录").click();
    assert.equal(await p.locator(".record").count(), 2);
    await click("删除银色耳机");
    await p.reload();
    await btn("删除钥匙").waitFor();
    assert.equal(await p.locator(".record").count(), 1);
    await click("清空记录");
    await btn("开始寻物").waitFor();
    assert.equal(
      await p.evaluate(() => localStorage.getItem("xunwu.v1")),
      null,
    );
    assert.deepEqual(errors, []);
    console.log(
      width + "×" + height,
      "PASS /xunwu/ time, numbers, feedback, refresh, downloads, deletion",
    );
    await p.close();
  }
} finally {
  await browser.close();
  server.close();
}
