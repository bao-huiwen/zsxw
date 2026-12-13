import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  History,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Compass,
  Trash2,
  Download,
  LockKeyhole,
  MapPinned,
} from "lucide-react";
import { Dial, Birds } from "./Art";
import { Form, stamp } from "./Form";
import { Result } from "./Result";
import { rules, sources } from "./knowledge/tradition";
import { type Entry, anonymous, local } from "./services/local";
import "./style.css";
const features = [
  [
    "小六壬",
    "掌上六宫，推寻失物",
    "按农历月、日、时辰或三个报数依次顺数，落在六宫之一。展示口诀、节奏和可考的方位。",
  ],
  [
    "梅花易数",
    "体用生克，取象辨方",
    "显示本卦、互卦、变卦，按《失物占》解读体用关系，并从变后动侧的八卦取环境类象。",
  ],
  [
    "寻物清单",
    "循迹回想，逐项排查",
    "按物品类别、时间、场景和线索关键词整理排查顺序，随时勾选接着找。遇到证件、支付或人身风险，请优先联系相关机构。",
  ],
];
function Home({ go }: { go: (page: string) => void }) {
  return (
    <>
      <main className="hero">
        <Birds />
        <div className="lead">
          <h1>
            寻物<span>中式</span>
          </h1>
          <div className="tag">遗失有迹，寻物有方</div>
          <p>结合传统术数与现实线索，帮你理清寻找方向</p>
          <button className="primary start" onClick={() => go("new")}>
            <Compass />
            开始寻物
            <ArrowRight />
          </button>
        </div>
      </main>
      <div className="features">
        {features.map(([name, desc], i) => (
          <button key={name} onClick={() => go("guide" + i)}>
            <span className="ico">
              {i === 2 ? <MapPinned /> : <Dial six={!i} />}
            </span>
            <span>
              <b>{name}</b>
              <small>{desc}</small>
            </span>
            <ChevronRight />
          </button>
        ))}
      </div>
    </>
  );
}
function About({ index }: { index: number }) {
  return (
    <section className="box">
      <h2>关于寻物</h2>
      <p>
        先回到最后一次确定见过它的地方。术数可以提供联想，但没有科学定位依据，也不能保证找回。不要因卦象放弃寻找、冒险进入危险区域或指认他人。
      </p>
      {features.map(([n, , d], j) => (
        <div className={index === j ? "wash" : ""} key={n}>
          <h3>{n}</h3>
          <p>{d}</p>
        </div>
      ))}
      <h3>隐私与保存</h3>
      <p>
        免费，无需账户。输入、结果与反馈仅保存在此浏览器，未加密，不自动上传。本机其他使用者可能看到，清除站点数据或退出无痕模式可能丢失。外部资料链接需联网。
      </p>
      <details open={index === 0 || index === 1}>
        <summary>
          规则与资料 · 1.0.0
          <ChevronDown />
        </summary>
        {rules.map(([name, grade, ref, note, limit]) => (
          <div key={name}>
            <h4>{name}</h4>
            <small>
              {grade} · {ref.toUpperCase()}
            </small>
            <p>
              {note}
              {limit}
            </p>
          </div>
        ))}
        {Object.entries(sources).map(([k, s]) => (
          <p key={k}>
            <a href={s.split(" ")[1]} target="_blank" rel="noreferrer">
              {k.toUpperCase()}　{s.split(" ")[0]} ↗
            </a>
          </p>
        ))}
      </details>
    </section>
  );
}
function initial() {
  try {
    return { rows: local.read(), error: "" };
  } catch {
    return { rows: [], error: "本地记录无法读取，本次仅临时使用。" };
  }
}
const init = initial();
function App() {
  const [rows, change] = useState<Entry[]>(init.rows),
    [error, warn] = useState(init.error);
  useEffect(() => {
    function sync(e: StorageEvent) {
      if (init.error || (e.key && e.key !== "xunwu.v1")) return;
      try {
        change(local.read());
      } catch {
        warn("其他标签页的修改无法读取，请刷新。");
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const [page, set] = useState(location.hash.slice(1) || "home");
  const r = rows.find((v) => "r-" + v.id === page);
  function route() {
    const hash = location.hash.slice(1);

    set(hash || "home");
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  const go = (p: string) => {
    location.hash = p;
    set(p);
    window.scrollTo(0, 0);
  };
  function persist(list: Entry[]) {
    change(list);
    if (init.error) return;
    try {
      local.save(list);
      warn("");
    } catch {
      warn("本地保存失败，当前修改仅临时有效。请检查浏览器存储空间。");
    }
  }
  const guide = page.startsWith("guide");
  const home = !r && !guide && !["new", "history"].includes(page);
  const feedback = anonymous(rows);
  return (
    <div className={home ? "home" : "inside"}>
      <header>
        <button className="brand" onClick={() => go("home")}>
          <img src="./mark.svg" alt="" />
          寻物
        </button>
        <nav>
          <button onClick={() => go("history")}>
            <History />
            寻物记录
          </button>
          <button onClick={() => go("guide")}>
            <BookOpen />
            使用说明
          </button>
        </nav>
      </header>
      {error && (
        <p className="center" role="alert">
          {error}
        </p>
      )}
      {home ? (
        <Home go={go} />
      ) : (
        <main className="wrap">
          <button
            className="back"
            onClick={() =>
              guide && history.state?.from
                ? history.back()
                : go(r ? "history" : "home")
            }
          >
            <ArrowLeft />
            {r
              ? "寻物记录"
              : guide && history.state?.from
                ? "返回结果"
                : "返回首页"}
          </button>
          {page === "new" ? (
            <Form
              submit={(item) => {
                persist([item, ...rows]);
                go("r-" + item.id);
              }}
            />
          ) : guide ? (
            <About index={Number(page[5])} />
          ) : r ? (
            <Result
              key={r.id}
              r={r}
              save={(v) => persist(rows.map((a) => (a.id === r.id ? v : a)))}
              about={() => {
                go("guide");
                history.replaceState({ from: true }, "");
              }}
            />
          ) : (
            <section className="box">
              <h2>寻物记录</h2>
              <p>共 {rows.length} 条 · 仅此浏览器可见</p>
              {init.error && (
                <button
                  className="sub"
                  onClick={() => {
                    if (
                      confirm(
                        "此操作也将删除无法读取的记录及当前临时数据。确认清空并刷新？",
                      )
                    ) {
                      try {
                        local.save([]);
                        location.reload();
                      } catch {
                        warn("此浏览器禁止访问本地存储。");
                      }
                    }
                  }}
                >
                  清除异常数据
                </button>
              )}
              {rows.map((a) => (
                <div className="row record" key={a.id}>
                  <button onClick={() => go("r-" + a.id)}>
                    <span>
                      <b>{a.info.name}</b>　{a.feedback.status}
                      <small>
                        {stamp(a.at)} · {a.x.palace.name} · {a.m.base.name}
                      </small>
                    </span>
                  </button>
                  <button
                    aria-label={"删除" + a.info.name}
                    onClick={() => {
                      if (confirm("确定删除此记录及反馈？无法恢复。"))
                        persist(rows.filter((v) => v.id !== a.id));
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
              {!rows.length ? (
                <button className="primary wide" onClick={() => go("new")}>
                  开始寻物
                  <ArrowRight />
                </button>
              ) : (
                <>
                  <p>
                    导出仅含已填写的反馈选项、用时区间和建议统计。排除原始时间、数字、地点和所有自由文本。文件由你保管，不自动上传。
                  </p>
                  <div className="row actions">
                    <button
                      className="sub"
                      disabled={!feedback.length}
                      onClick={() => {
                        const a = document.createElement("a");
                        a.href = URL.createObjectURL(
                          new Blob([JSON.stringify(feedback, null, 2)], {
                            type: "application/json",
                          }),
                        );
                        a.download = "寻物匿名反馈.json";
                        a.click();
                        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
                      }}
                    >
                      <Download />
                      导出匿名反馈
                    </button>
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "确认清空全部寻物记录、清单和反馈？此操作无法撤销。",
                          )
                        )
                          persist([]);
                      }}
                    >
                      清空记录
                    </button>
                  </div>
                </>
              )}
            </section>
          )}
          {r && (
            <button className="primary wide" onClick={() => go("new")}>
              再次寻物 <ArrowRight />
            </button>
          )}
        </main>
      )}
      <footer>
        <span>
          <LockKeyhole />
          数据仅存本机
        </span>
        <span>传统术数仅供文化体验，请以实际线索为准</span>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
