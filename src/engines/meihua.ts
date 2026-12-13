import { cycle, names, readings, trigrams } from "../knowledge/tradition";
import { positive } from "./calendar";
export const remainder = (n: number, k: number) => ((n - 1) % k) + 1;
export function relation(body: string, use: string) {
  if (![body, use].every((v) => v.length === 1 && cycle.includes(v)))
    throw Error("未知五行");
  return readings[(cycle.indexOf(use) - cycle.indexOf(body) + 5) % 5];
}
export function hex(lines: string) {
  if (!/^[01]{6}$/.test(lines)) throw Error("需要六爻");
  const lower = trigrams.find((t) => t.lines === lines.slice(0, 3))!;
  const upper = trigrams.find((t) => t.lines === lines.slice(3))!;
  const short = names[lower.number - 1][upper.number - 1];
  return {
    lines,
    lower,
    upper,
    short,
    name:
      lower === upper
        ? short + "为" + lower.image
        : upper.image + lower.image + short,
  };
}
export function derive(upper: number, lower: number, total: number) {
  const up = trigrams[remainder(positive(upper), 8) - 1];
  const low = trigrams[remainder(positive(lower), 8) - 1];
  if (!Number.isSafeInteger(total) || total < 1) throw Error("动爻数无效");
  const moving = remainder(total, 6);
  const lines = low.lines + up.lines;
  const base = hex(lines);
  const mutual = hex(lines.slice(1, 4) + lines.slice(2, 5));
  const bits = lines.split("");
  bits[moving - 1] = bits[moving - 1] === "1" ? "0" : "1";
  const changed = hex(bits.join(""));
  const [body, use, target] =
    moving <= 3 ? [up, low, changed.lower] : [low, up, changed.upper];
  return {
    upper,
    lower,
    total,
    base,
    mutual,
    changed,
    moving,
    body,
    use,
    target,
    reading: relation(body.element, use.element),
  };
}
export function timeHex(
  year: number,
  month: number,
  day: number,
  hour: number,
) {
  const a = year + month + day;
  return derive(a, a + hour, a + hour);
}
export function numberHex(a: number, b: number) {
  return derive(a, b, a + b);
}
