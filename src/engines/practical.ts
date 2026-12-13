import { types, scenes, clues } from "../knowledge/practical";
import { parse } from "./calendar";
export interface Info {
  name: string;
  kind: keyof typeof types;
  scene: keyof typeof scenes;
  place: string;
  seen: string;
  missing: string;
  note: string;
}
export function practical(i: Info, now: string) {
  if (!i.name.trim()) throw Error("请填写物品名称");
  const end = parse(i.missing || now);
  if (end > parse(now) || (i.seen && parse(i.seen) > parse(now)))
    throw Error("见到或发现遗失的时间不能晚于现在");
  if (i.seen && parse(i.seen) > end)
    throw Error("最后见到的时间应早于或等于发现遗失的时间");
  const tasks = [...types[i.kind]];
  const at = i.place.trim()
    ? "「" + i.place.trim() + "」"
    : "最后使用物品的地方";
  tasks.splice(
    ["证件", "钱包", "手机", "耳机", "首饰"].includes(i.kind) ? 1 : 0,
    0,
    "回到" + at + "，查看触手可及的台面与下方",
  );
  if (i.seen || i.missing) {
    const times = [
      i.seen ? i.seen.replace("T", " ") : "最后使用",
      i.missing ? i.missing.replace("T", " ") : "现在",
    ];
    tasks.push("从" + times.join(" 到 ") + "，用照片和付款记录还原移动路线");
    if (i.seen && end - parse(i.seen) >= 86400000)
      tasks.push("跨过了一天，按日期检查换下的衣服、包与清理过的房间");
  } else tasks.push("从最后一次使用开始，按离开后的顺序回想每一次腾手和换座");
  for (const [pattern, tip] of clues)
    if (pattern.test(i.place + i.note)) tasks.push(tip);
  tasks.push(scenes[i.scene], "询问同行人或现场工作人员，核实是否有人代为收起");
  return [...new Set(tasks)];
}
