import type { cast } from "../engines";
export const states = ["寻找中", "已找到", "暂未找到"] as const;
export const matches = [
  "未评价",
  "一致",
  "部分一致",
  "不一致",
  "无法判断",
] as const;
export type Feedback = {
  status: (typeof states)[number];
  where: string;
  duration: string;
  useful: number[];
  match: (typeof matches)[number];
};
export type Entry = ReturnType<typeof cast> & {
  id: string;
  done: number[];
  feedback: Feedback;
};
export function entry(data: ReturnType<typeof cast>): Entry {
  return {
    ...data,
    id: Date.now().toString(36),
    done: [],
    feedback: {
      status: "寻找中",
      where: "",
      duration: "",
      useful: [],
      match: "未评价",
    },
  };
}
export interface Repository {
  read(): Entry[];
  save(rows: Entry[]): void;
}
const key = "xunwu.v1";
export const local: Repository = {
  read() {
    const rows = JSON.parse(localStorage.getItem(key) || "[]");
    if (
      !Array.isArray(rows) ||
      rows.some(
        (r) =>
          !r?.info ||
          !r.x?.palace ||
          !r.m?.base ||
          !r.feedback ||
          !Array.isArray(r.tasks),
      )
    )
      throw Error("记录格式错误");
    return rows;
  },
  save(rows) {
    if (rows.length) localStorage.setItem(key, JSON.stringify(rows));
    else localStorage.removeItem(key);
  },
};
// 白名单导出。只允许固定枚举及分段时长，过滤所有文本与标识。
export function anonymous(rows: Entry[]) {
  return rows
    .filter(
      (r) =>
        r.feedback.status !== "寻找中" ||
        r.feedback.useful.length ||
        r.feedback.match !== "未评价",
    )
    .map(({ feedback: f }) => ({
      结果: states.find((s) => s === f.status),
      传统对照: matches.find((s) => s === f.match),
      用时:
        f.status !== "已找到" || !f.duration
          ? "未填"
          : +f.duration <= 30
            ? "半小时内"
            : +f.duration <= 1440
              ? "一天内"
              : "超过一天",
      有用建议数: f.useful.length,
      参考小六壬: f.useful.includes(-1),
      参考梅花: f.useful.includes(-2),
    }));
}
