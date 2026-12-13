import { useState } from "react";
import {
  Share2,
  ChevronDown,
  CheckCheck,
  BookOpen,
  Download,
} from "lucide-react";
import { type Entry, type Feedback, matches, states } from "./services/local";
import { card } from "./services/card";
import { stamp } from "./Form";
import { Dial } from "./Art";
export function Lines({ lines, moving }: { lines: string; moving?: number }) {
  return (
    <div
      className="lines"
      role="img"
      aria-label={
        "由下到上 " + lines.replaceAll("0", "阴").replaceAll("1", "阳")
      }
    >
      {lines.split("").map((b, j) => (
        <i
          key={j}
          className={
            (b === "0" ? "yin " : "") + (j + 1 === moving ? "moving" : "")
          }
        />
      ))}
    </div>
  );
}
const toggle = (list: number[], n: number) =>
  list.includes(n) ? list.filter((v) => v !== n) : list.concat(n);
export function Result({
  r,
  save,
  about,
}: {
  r: Entry;
  save: (r: Entry) => void;
  about: () => void;
}) {
  const { info: i, m, x, at, nums, date, feedback: f } = r;
  const p = x.palace,
    t = m.target;
  const [url, set] = useState(""),
    [err, warn] = useState(false);
  const update = (patch: Partial<Feedback>) =>
    save({ ...r, feedback: { ...f, ...patch } });
  return (
    <>
      <section className="box">
        <div className="row">
          <h2>{i.name}</h2>
          <button
            className="sub"
            onClick={async () => {
              try {
                set(await card(r));
                warn(false);
              } catch {
                warn(true);
              }
            }}
          >
            <Share2 />
            分享卡片
          </button>
        </div>
        {err && <p role="alert">卡片未生成，请检查本地图片与字体后重试。</p>}
        {url && <Share url={url} close={() => set("")} />}
        <p>
          北京时间 {stamp(at)} · {nums ? "报数 " + nums.join("、") : "时间起卦"}
          <br />
          {date.label} · 规则 {r.version}
        </p>
        <details>
          <summary>
            查看原始线索
            <ChevronDown />
          </summary>
          <p>
            {[
              i.kind,
              i.scene,
              i.place,
              i.seen && "最后见到 " + stamp(i.seen),
              i.missing && "发现遗失 " + stamp(i.missing),
              i.note,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </details>
        <div className="wash">
          <b>传统合参</b>
          <p>{r.summary}</p>
          <small>
            方位为传统类象，没有科学定位依据。请优先核实下方实际线索。
          </small>
        </div>
        <nav className="jumps">
          <button
            onClick={() => document.getElementById("tasks")?.scrollIntoView()}
          >
            排查清单
          </button>
          <button
            onClick={() => document.getElementById("reading")?.scrollIntoView()}
          >
            推演详情
          </button>
          <button
            onClick={() =>
              document.getElementById("feedback")?.scrollIntoView()
            }
          >
            记录反馈
          </button>
        </nav>
      </section>
      <section className="box" id="tasks">
        <div className="row">
          <h3>
            <CheckCheck />
            现实排查清单
          </h3>
          <b>
            {r.done.length} / {r.tasks.length}
          </b>
        </div>
        <p>根据物品和生活线索整理，独立于卦象。</p>
        <progress value={r.done.length} max={r.tasks.length} />
        {r.tasks.map((s, j) => (
          <label
            className={"check " + (r.done.includes(j) ? "done" : "")}
            key={j}
          >
            <input
              type="checkbox"
              checked={r.done.includes(j)}
              onChange={() => save({ ...r, done: toggle(r.done, j) })}
            />
            {s}
          </label>
        ))}
        {r.done.length === r.tasks.length && (
          <p>已排查完这一轮。若仍未找到，可联系沿途失物招领处。</p>
        )}
      </section>
      <section className="box" id="reading">
        <h3>
          <Dial six />
          小六壬
        </h3>
        <div className="wash">
          <h2>
            {p.name}{" "}
            <small>
              {p.spirit} · {p.element} ·{" "}
              {p.direction ? p.direction + "方" : "无明确方位"}
            </small>
          </h2>
          「{p.verse}」
        </div>
        <p>
          时象为{p.period}。{p.meaning}。
          {p.name === "小吉" ? "这里的西南取自失物句中的坤方。" : ""}
        </p>
        <p>
          <b>环境联想</b>　{p.modern}。此为现代联想。
        </p>
        <details>
          <summary>
            起课过程与出处
            <ChevronDown />
          </summary>
          {x.steps.map(({ start, n, end }, j) => (
            <p key={j}>
              {nums ? "第" + (j + 1) + "数" : ["农历月", "农历日", "时支序"][j]}{" "}
              {n}　从{start}起，顺行 {n - 1} 位 → {end}
            </p>
          ))}
          <small>
            依大安、留连、速喜、赤口、小吉、空亡循环，含起点。
            {nums ? "报数采用现代三数顺推。" : ""}
            据《杂占篇·李淳风六壬时课》通行转录及空亡对照本，署名未考。
          </small>
        </details>
      </section>
      <section className="box">
        <h3>
          <Dial />
          梅花易数
        </h3>
        <div className="gua">
          {[m.base, m.mutual, m.changed].map((h, j) => (
            <div key={j}>
              <small>{["本卦", "互卦", "变卦"][j]}</small>
              <Lines lines={h.lines} moving={j === 0 ? m.moving : undefined} />
              <b>{h.name}</b>
            </div>
          ))}
        </div>
        <p>
          第 {m.moving} 爻动（朱色标示，自下而上）
          <br />
          体为{m.body.name}
          {m.body.element}，用为{m.use.name}
          {m.use.element}。<b>{m.reading[0]}</b>，{m.reading[1]}。
        </p>
        <div className="wash">
          <b>
            变后{m.moving <= 3 ? "下" : "上"}卦为{t.name} · {t.direction}方
          </b>
          <p>传统类象　{t.place}</p>
          <small>现代联想　{t.modern}</small>
        </div>
        <details>
          <summary>
            起卦过程与出处
            <ChevronDown />
          </summary>
          <p>
            {nums
              ? "双数简法，前两数各取一卦，相加取爻。"
              : "年支 " +
                date.year +
                " ＋ 月 " +
                date.month +
                " ＋ 日 " +
                date.day +
                " 得上数，再加时支 " +
                date.hour +
                " 得下数，以此取爻。"}
          </p>
          <p>
            上数 {m.upper} 除八取 {m.base.upper.number}（{m.base.upper.name}）
            <br />
            下数 {m.lower} 除八取 {m.base.lower.number}（{m.base.lower.name}）
            <br />
            总数 {m.total} 除六取 {m.moving}，整除取末位。
          </p>
          <p>
            二三四爻组成下互，三四五爻组成上互。动爻阴阳反转得变卦。本卦静侧为体（主），动侧为用（失物），用变后的经卦取方位。
          </p>
          <small>
            据《梅花易数》卷一及卷二《失物占第十五》。取变后动侧是本版对变卦的解释。
          </small>
        </details>
        <button className="source" onClick={about}>
          <BookOpen />
          查阅规则与资料
        </button>
      </section>
      <section className="box" id="feedback">
        <h3>寻物反馈</h3>
        <p>修改即时生效，仅在本机记录。</p>
        <div className="chips">
          {states.map((status) => (
            <button
              key={status}
              aria-pressed={f.status === status}
              onClick={() => update({ status })}
            >
              {status}
            </button>
          ))}
        </div>
        {f.status === "已找到" && (
          <div className="pair">
            <label>
              找到的位置
              <input
                value={f.where}
                maxLength={100}
                onChange={(e) => update({ where: e.target.value })}
              />
            </label>
            <label>
              用时（分钟）
              <input
                inputMode="numeric"
                value={f.duration}
                onChange={(e) => {
                  if (/^\d{0,8}$/.test(e.target.value))
                    update({ duration: e.target.value });
                }}
              />
            </label>
          </div>
        )}
        <label>
          实际结果与传统推演是否一致
          <select
            value={f.match}
            onChange={(e) =>
              update({ match: e.target.value as Feedback["match"] })
            }
          >
            {matches.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <details>
          <summary>
            哪些建议有帮助？（{f.useful.length}）<ChevronDown />
          </summary>
          {["梅花易数", "小六壬", ...r.tasks].map((s, j) => (
            <label key={j} className="check">
              <input
                type="checkbox"
                checked={f.useful.includes(j - 2)}
                onChange={() => update({ useful: toggle(f.useful, j - 2) })}
              />
              {s}
            </label>
          ))}
        </details>
      </section>
    </>
  );
}
function Share({ url, close }: { url: string; close: () => void }) {
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={close}
    >
      <img src={url} alt="寻物分享卡片" />
      <small>仅含卦象与类象，可长按图片保存</small>
      <div className="row">
        <button onClick={close}>关闭</button>
        <a className="primary" download="寻物.png" href={url}>
          <Download />
          保存图片
        </a>
      </div>
    </dialog>
  );
}
