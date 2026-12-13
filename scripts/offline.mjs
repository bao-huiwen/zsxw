// Inline the single-entry Vite build. No service worker or local web server needed.
import { readFileSync as read, writeFileSync, mkdirSync } from "node:fs";
const file = (path) => read("dist/" + path, "utf8");
let html = file("index.html");
const js = html.match(/<script[^>]*src="(.+?\.js)"[^>]*><\/script>/);
const css = html.match(/<link[^>]*href="(.+?\.css)"[^>]*>/);
if (!js || !css) throw Error("未找到构建资源");
html = html
  .replace(
    js[0],
    () =>
      '<script type="module">' +
      file(js[1]).replace(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replace(css[0], () => "<style>" + file(css[1]) + "</style>");
for (const [name, type] of Object.entries({
  "mark.svg": "image/svg+xml",
  "river.webp": "image/webp",
  "23547.woff2": "font/woff2",
  "29289.woff2": "font/woff2",
})) {
  const url =
    "data:" + type + ";base64," + read("dist/" + name).toString("base64");
  html = html.replaceAll("../" + name, url).replaceAll("./" + name, url);
}
html += "\n<!--\n" + file("NOTICE.txt").replaceAll("-->", "-- >") + "\n-->";
mkdirSync("offline", { recursive: true });
writeFileSync("offline/xunwu.html", html);
