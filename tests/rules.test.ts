import { it, expect, describe } from "vitest";
import { beijing, calendar, parse } from "../src/engines/calendar";
import { liuren } from "../src/engines/xiaoliuren";
import { timeHex, numberHex, derive, relation } from "../src/engines/meihua";
import { cast } from "../src/engines";
import { names, trigrams, palaces } from "../src/knowledge/tradition";
import { types, scenes } from "../src/knowledge/practical";
import { practical, type Info } from "../src/engines/practical";
import { entry, anonymous } from "../src/services/local";
const info: Info = {
  name: "私密钥匙",
  kind: "钥匙",
  scene: "家中",
  seen: "",
  missing: "",
  place: "私人地址",
  note: "保密",
};
const at = "2025-01-29T00:01";
describe("文献算例", () => {
  it("三月初五辰时", () =>
    expect(liuren(3, 5, 5).steps.map((s) => s.end)).toEqual([
      "速喜",
      "大安",
      "小吉",
    ]));
  it("观梅占", () => {
    const m = timeHex(5, 12, 17, 9);
    expect([
      m.upper,
      m.lower,
      m.base.name,
      m.moving,
      m.mutual.name,
      m.changed.name,
      m.body.name,
      m.reading[0],
      m.target.direction,
    ]).toEqual([
      34,
      43,
      "泽火革",
      1,
      "天风姤",
      "泽山咸",
      "兑",
      "用克体",
      "东北",
    ]);
  });
  it("邻夜叩门借物占，单独验证加时示例", () => {
    const m = derive(1, 5, 1 + 5 + 10);
    expect([m.base.short, m.moving, m.changed.short, m.mutual.short]).toEqual([
      "姤",
      4,
      "巽",
      "乾",
    ]);
    expect(numberHex(1, 5).moving).toBe(6);
  });
  it("九月初十巳时", () =>
    expect(cast(info, "2026-10-19T10:00").x.palace.name).toBe("小吉"));
});
describe("历法与边界", () => {
  it("北京时间跨日与春节", () => {
    expect(beijing(Date.parse("2025-01-28T16:01:00Z"))).toBe(at);
    expect(calendar(at)).toMatchObject({ year: 6, month: 1, day: 1, hour: 1 });
    expect(calendar("2025-01-28T23:59")).toMatchObject({
      year: 5,
      month: 12,
      day: 29,
      hour: 1,
    });
  });
  it("闰六月同号", () => {
    const d = calendar("2025-07-25T10:00");
    expect(d.label).toContain("闰六月");
    expect([d.month, d.day]).toEqual([6, 1]);
  });
  it("十二时辰完整覆盖", () => {
    for (let i = 0; i < 24; i++)
      expect(
        calendar("2024-02-10T" + String(i).padStart(2, "0") + ":00").hour,
      ).toBe(
        [
          1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12,
          12, 1,
        ][i],
      );
  });
  it("非法时间", () => {
    for (const s of [
      "",
      "2025-02-29T12:00",
      "2100-01-01T00:00",
      "2024-01-02T24:01",
    ])
      expect(() => parse(s)).toThrow();
  });
  it("非法报数", () => {
    for (const n of [0, 1.5, NaN, -1, 1000000, Infinity]) {
      expect(() => liuren(1, n, 2)).toThrow();
      expect(() => numberHex(n, 1)).toThrow();
    }
  });
  it("整除与原起点", () => {
    expect(numberHex(8, 16)).toMatchObject({
      base: { short: "坤" },
      moving: 6,
    });
    expect(liuren(1, 1, 1).palace.name).toBe("大安");
    expect(liuren(6, 1, 1).palace.name).toBe("空亡");
  });
});
describe("知识一致性", () => {
  it("六十四卦全部动爻组合", () => {
    expect(new Set(names.flat()).size).toBe(64);
    for (const u of trigrams)
      for (const l of trigrams)
        for (let n = 1; n <= 6; n++) {
          const m = derive(u.number, l.number, n);
          const s = m.base.lines;
          expect(s).toBe(l.lines + u.lines);
          expect(
            m.changed.lines
              .split("")
              .map((v, j) => (v === s[j] ? 0 : j + 1))
              .filter(Boolean),
          ).toEqual([n]);
          expect(m.mutual.lines).toBe(s[1] + s[2] + s[3] + s[2] + s[3] + s[4]);
          expect(m.body).toBe(n < 4 ? u : l);
          expect(m.target).toBe(n < 4 ? m.changed.lower : m.changed.upper);
        }
  });
  it("五行全表", () => {
    const elements = "金木水火土";
    const table = [
      "比和 体克用 体生用 用克体 用生体",
      "用克体 比和 用生体 体生用 体克用",
      "用生体 体生用 比和 体克用 用克体",
      "体克用 用生体 用克体 比和 体生用",
      "体生用 用克体 体克用 用生体 比和",
    ];
    for (let a = 0; a < 5; a++)
      for (let b = 0; b < 5; b++)
        expect(relation(elements[a], elements[b])[0]).toContain(
          table[a].split(" ")[b],
        );
  });
  it("六宫循环与方位分歧", () => {
    for (let a = 1; a <= 12; a++)
      for (let b = 1; b <= 30; b++)
        for (let c = 1; c <= 12; c++)
          expect(liuren(a, b, c).palace).toBe(palaces[(a + b + c - 3) % 6]);
    const results = Array.from({ length: 8 }, (_, i) =>
      Array.from(
        { length: 6 },
        (_, j) => cast(info, at, [i + 1, 2, j + 1]).summary,
      ),
    ).flat();
    for (const word of ["没有指定", "不同", "都指向"])
      expect(results.some((s) => s.includes(word))).toBe(true);
  });
});
it("排查引擎与卦象隔离、报数可复算", () => {
  const a = cast(info, at, [1, 2, 3]),
    b = cast(info, at, [5, 1, 6]);
  expect(a.tasks).toEqual(b.tasks);
  expect(a).toEqual(cast(info, at, [1, 2, 3]));
  expect(a.m).toEqual(cast(info, "2026-01-01T10:00", [1, 2, 3]).m);
});
it("各类别与地点、时间、关键词", () => {
  for (const kind of Object.keys(types) as Info["kind"][])
    for (const scene of Object.keys(scenes) as Info["scene"][]) {
      const tasks = practical(
        { ...info, kind, scene, seen: "2025-01-27T01:00", note: "换包" },
        at,
      );
      expect(tasks).toContain(scenes[scene]);
      expect(tasks).toContain(types[kind][0]);
      expect(tasks.join()).toMatch(/私人地址.*跨过.*旧包/);
    }
});
it("倒置、未来与空白", () => {
  for (const patch of [
    { seen: at, missing: "2024-12-30T01:00" },
    { missing: "2025-02-01T01:00" },
    { name: " " },
  ])
    expect(() => practical({ ...info, ...patch }, at)).toThrow();
});
it("匿名反馈仅白名单", () => {
  const r = entry(cast(info, at));
  expect(anonymous([r])).toEqual([]);
  Object.assign(r.feedback, {
    status: "已找到",
    where: "私人",
    duration: "373",
    useful: [-1, 2],
  });
  expect(anonymous([r])).toEqual([
    {
      结果: "已找到",
      传统对照: "未评价",
      用时: "一天内",
      有用建议数: 2,
      参考小六壬: true,
      参考梅花: false,
    },
  ]);
});
