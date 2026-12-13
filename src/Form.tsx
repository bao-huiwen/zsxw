import { useState, useEffect } from "react";
import { ArrowRight, Clock3, Hash, ChevronDown } from "lucide-react";
import { types, scenes } from "./knowledge/practical";
import { beijing, calendar } from "./engines/calendar";
import { cast, type Numbers3 } from "./engines";
import { entry, type Entry } from "./services/local";
import type { Info } from "./engines/practical";
export const stamp = (s: string) => s.replace("T", " ");
export function Form({ submit }: { submit: (r: Entry) => void }) {
  const [num, set] = useState(false),
    [now, tick] = useState(beijing()),
    [error, warn] = useState("");
  useEffect(() => {
    const id = setInterval(() => tick(beijing()), 1000);
    return () => clearInterval(id);
  }, []);
  const [kind, choose] = useState<Info["kind"]>("其他物品");
  const [manual, lock] = useState(false);
  return (
    <form
      onChange={() => warn("")}
      className="box"
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        const get = (key: string) => String(d.get(key) ?? "").trim();
        const info: Info = {
          name: get("name"),
          kind,
          scene: get("scene") as Info["scene"],
          place: get("place"),
          seen: get("seen"),
          missing: get("missing"),
          note: get("note"),
        };
        try {
          submit(
            entry(
              cast(
                info,
                beijing(),
                num ? (d.getAll("digit").map(Number) as Numbers3) : undefined,
              ),
            ),
          );
        } catch (err) {
          warn((err as Error).message);
        }
      }}
    >
      <h2>你在找什么？</h2>
      <label>
        物品名称 <small>必填</small>
        <input
          name="name"
          placeholder="例如，银色耳机"
          autoComplete="off"
          maxLength={40}
          required
          onChange={(e) => {
            const value = e.target.value;
            if (!manual)
              choose(
                (Object.keys(types).find((k) => value.includes(k)) ||
                  "其他物品") as Info["kind"],
              );
          }}
        />
      </label>
      <fieldset>
        <legend>物品类别</legend>
        <div className="chips">
          {(Object.keys(types) as Info["kind"][]).map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={kind === k}
              onClick={() => {
                choose(k);
                lock(true);
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="pair">
        <label>
          最后见到的地点
          <input placeholder="选填，如家中玄关" name="place" maxLength={80} />
        </label>
        <label>
          可能遗失的环境
          <select name="scene" defaultValue="暂不确定">
            {Object.keys(scenes).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <details>
        <summary>
          补充时间与经过 <small>选填</small>
          <ChevronDown />
        </summary>
        <div className="pair">
          {["最后见到", "发现遗失"].map((t, i) => (
            <label key={t}>
              {t} · 北京时间
              <input
                name={i ? "missing" : "seen"}
                type="datetime-local"
                min="1901-01-01T00:00"
                max={now}
              />
            </label>
          ))}
        </div>
        <label>
          其他线索
          <textarea
            placeholder="例如，中途换过包。请勿填写身份证号等敏感信息。"
            name="note"
            maxLength={300}
          />
        </label>
      </details>
      <h3>起卦方式</h3>
      <div className="pair modes">
        {["当前时间", "自主报数"].map((t, i) => (
          <button
            key={t}
            type="button"
            aria-pressed={num === !!i}
            onClick={() => set(!!i)}
          >
            {i ? <Hash /> : <Clock3 />}
            {t}
          </button>
        ))}
      </div>
      {num ? (
        <>
          <p>
            输入三个正整数（1 至
            999999）。小六壬依次顺数，梅花易数只取前两个，不另加时辰。
          </p>
          <div className="digits">
            {[1, 2, 3].map((i) => (
              <input
                key={i}
                aria-label={"第" + i + "个数"}
                name="digit"
                inputMode="numeric"
                pattern="[1-9][0-9]{0,5}"
                title="请输入 1 到 999999 的整数"
                maxLength={6}
                required
                placeholder={"第" + i + "数"}
              />
            ))}
          </div>
        </>
      ) : (
        <p>
          按提交时的北京时间起卦
          <br />
          {stamp(now)} · {calendar(now).label}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="primary wide">
        生成寻物结果 <ArrowRight />
      </button>
      <small className="center">仅保存在此浏览器，可在寻物记录中删除</small>
    </form>
  );
}
