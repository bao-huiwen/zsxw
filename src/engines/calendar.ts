import { Solar } from "lunar-javascript";
export const branches = "子丑寅卯辰巳午未申酉戌亥";
export function beijing(ms = Date.now()) {
  return new Date(ms + 8 * 3600000).toISOString().slice(0, 16);
}
export function parse(s: string) {
  const ms = Date.parse(s + "+08:00");
  if (!Number.isFinite(ms) || beijing(ms) !== s || s < "1901" || s >= "2100")
    throw Error("请使用 1901 至 2099 年之间的有效北京时间");
  return ms;
}
export function calendar(s: string) {
  parse(s);
  const [y, m, d, h] = s.split(/[-T:]/).map(Number);
  const lunar = Solar.fromYmd(y, m, d).getLunar();
  const hour = (Math.floor((h + 1) / 2) % 12) + 1;
  const year = lunar.getYearZhiIndex() + 1;
  return {
    year,
    month: Math.abs(lunar.getMonth()),
    day: lunar.getDay(),
    hour,
    label:
      lunar.toString() +
      " · " +
      branches[year - 1] +
      "年 " +
      branches[hour - 1] +
      "时",
  };
}
export function positive(n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 999999)
    throw Error("报数请填写 1 至 999999 的整数");
  return n;
}
