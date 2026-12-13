import type { Entry } from "./local";
export async function card({ m, x }: Entry) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1440;
  const g = c.getContext("2d")!;
  const img = new Image();
  img.src = "./river.webp";
  await Promise.all([img.decode(), document.fonts.load("140px Brush", "寻物")]);
  g.fillStyle = "#fff5e4";
  g.fillRect(0, 0, 1080, 1440);
  g.drawImage(img, -400, 680, 1900, 760);
  const fade = g.createLinearGradient(0, 680, 0, 980);
  fade.addColorStop(0, "#fff5e4");
  fade.addColorStop(1, "#fff5e400");
  g.fillStyle = fade;
  g.fillRect(0, 680, 1080, 300);
  g.strokeStyle = "#ac8958";
  g.lineWidth = 2;
  for (const p of [38, 49]) g.strokeRect(p, p, 1080 - p * 2, 1440 - p * 2);
  const ink = "#134d43",
    red = "#ac4231";
  function line(
    s: string,
    y: number,
    size: number,
    col = ink,
    x = 540,
    font = "serif",
  ) {
    g.font = size + "px " + font;
    g.fillStyle = col;
    g.textAlign = "center";
    g.fillText(s, x, y, 900);
  }
  line("寻物", 238, 145, ink, 540, "Brush");
  line("遗 失 有 迹   ·   寻 物 有 方", 315, 32, red);
  line(
    "小 六 壬    /    " +
      x.palace.name +
      "   ·   " +
      (x.palace.direction || "方位未明"),
    436,
    43,
  );
  line("「 " + x.palace.verse + " 」", 520, 37);
  g.fillStyle = "#ba975f";
  g.fillRect(260, 590, 560, 2);
  line(
    "梅 花 易 数    /    " +
      m.target.name +
      "   ·   " +
      m.target.direction +
      "方",
    695,
    43,
  );
  [m.base, m.mutual, m.changed].forEach((h, i) => {
    const x = 280 + i * 260;
    h.lines.split("").forEach((b, j) => {
      g.fillStyle = !i && j + 1 === m.moving ? red : ink;
      const y = 910 - j * 28;
      if (b === "1") g.fillRect(x - 66, y, 132, 15);
      else for (const dx of [-66, 10]) g.fillRect(x + dx, y, 56, 15);
    });
    line(["本卦", "互卦", "变卦"][i], 995, 28, red, x);
    line(h.name, 1058, 39, ink, x);
  });
  line("传统文化体验   ·   请以实际线索为准", 1150, 29);
  return c.toDataURL("image/png");
}
