import { calendar } from "./calendar";
import { liuren } from "./xiaoliuren";
import { timeHex, numberHex } from "./meihua";
import { practical, type Info } from "./practical";
export type Numbers3 = [number, number, number];
export function cast(info: Info, at: string, nums?: Numbers3) {
  const tasks = practical(info, at);
  const date = calendar(at);
  const { year, month, day, hour } = date;
  const x = nums ? liuren(...nums) : liuren(month, day, hour);
  const m = nums
    ? numberHex(nums[0], nums[1])
    : timeHex(year, month, day, hour);
  const a = x.palace.direction,
    b = m.target.direction;
  const summary = !a
    ? "小六壬没有指定方位，梅花易数取" + b + "方。只有一项方位提示。"
    : a === b
      ? "两法都指向" + b + "方。这是类象重合，不代表更高的找回概率。"
      : "两法方向不同。小六壬取" + a + "方，梅花易数取" + b + "方，分别参考。";
  return { version: "1.0.0", info, at, nums, date, x, m, tasks, summary };
}
