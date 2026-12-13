# 寻物 · 中式寻物助手

A Chinese lost-item assistant combining traditional divination systems with practical search guidance.

遗失有迹，寻物有方。只填物品名就能开始。无需注册、支付、定位授权或 API 密钥。网页资源由本站提供，运行时无需 CDN。

![桌面首页](docs/home-1440.png)

<p>
<img src="docs/home-390.png" alt="手机首页" width="30%" align="top"/>
<img src="docs/form-390.png" alt="补充线索与报数" width="30%" align="top"/>
<img src="docs/card.png" alt="实际下载的分享卡" width="30%" align="top"/>
</p>

[手机完整结果长图](docs/result-390.png) · [桌面结果](docs/result-1440.png) · [测试报告](docs/TESTING.md) · [出处与手算](SOURCES.md)

## 使用

1. 点开始寻物，输入名称。可修改自动选中的类别，补充最后见到的地点、环境、时间及经过。
2. 选择提交时的北京时间或三个正整数。例 3、5、5 可看到两法方位不同。结果分成传统合参、现实清单、详细推演与反馈四部分。
3. 先处理账户与证件风险，然后沿生活路径排查。勾选清单，返回记录可继续。展开过程查看来源。朱色爻自下往上计。
4. 在反馈区保存找回状态、实际位置、分钟数、对照及有用建议。记录页可导出匿名 JSON、单条删除或清空。分享生成 1080 × 1440 PNG，可下载或长按保存。

## 本地启动

推荐 Node.js 24 与 npm 11。在仓库根目录运行以下命令。首次安装需要能访问 npm 的网络。

```sh
npm ci
npm run dev
```

按终端显示的地址访问。构建和验证使用以下命令。

```sh
npm run check
npm test
npm run build
npx playwright install chromium
npm run e2e
npm run preview
```

Linux 若缺系统依赖可改用 `npx playwright install --with-deps chromium`。已有 Chromium 时也可将环境变量 CHROME 设为其可执行文件路径。端到端测试自建临时 HTTP 服务，需先构建，且会更新 docs 的演示截图。

### 直接体验与静态托管

交付 ZIP 随附 offline/xunwu.html，可用现代桌面浏览器直接打开。要重新制作，运行 `npm run offline`，然后用 `node tests/offline.mjs` 检查。单文件版包含字体、图片、算法和许可声明。浏览器对本地文件的持久化支持不同，移动端文件预览器也可能禁用脚本，长期使用建议走 HTTP 或 HTTPS。

将 dist 目录内的全部内容放入静态托管根目录或子目录即可。请保留 NOTICE.txt。多文件版需静态服务器，本地可用 `npm run preview`。资源相对引用，记录路由使用 URL 片段，无需服务器重写。记录链接不能跨设备访问数据。

## 从 ZIP 上传并启用 GitHub Pages

1. 解压，确认当前目录内有 package.json 和 .github/workflows/pages.yml。已有 .git 时跳过初始化命令。dist 和 offline 是可再生交付物，默认忽略，CI 从源代码生成站点。
2. 登录 GitHub，在 [新建仓库](https://github.com/new) 创建名为 xunwu 的空仓库。描述可复制本文第二段英文。自行决定可见性。不要勾选自动创建 README、许可或忽略文件。免费个人账户通常需要公开仓库才可使用 Pages，公开前确认代码与截图可以发布。保持私有时可先本地使用。Pages 站点可能公开可见。
3. 在本地配置好 Git 身份及 GitHub 凭据，把以下 YOUR_NAME 替换成账号或组织名。

```sh
cd xunwu
git init -b main
git add .
git status
git commit -m "Release Xunwu 1.0.0"
git remote add origin https://github.com/YOUR_NAME/xunwu.git
git push -u origin main
```

4. 进入仓库 Settings → Pages → Build and deployment，将 Source 选为 GitHub Actions。若首推时尚未启用，在 Actions → Test and publish 中手动 Run workflow，选择 main。后续 main 推送会自动安装、单测、类型检查、构建、浏览器测试，以及上传并部署 dist。仅发布作业拥有页面和身份令牌写权限，不需手填令牌。
5. 等待 deploy 成功，打开 Actions 显示的地址。通常是 https://YOUR_NAME.github.io/xunwu/ 。若出现 404，核对 Pages 来源、工作流日志及仓库名称，确认使用末尾斜杠。若静态资源过期，清理浏览器缓存，避免清空站点数据。

GitHub Pages 在中国大陆的连通性与速度没有保证，可换用可达的静态托管或单文件。免费方案受平台配额和政策限制。参考 [GitHub Pages 工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)、[Vite 部署](https://vite.dev/guide/static-deploy.html)。

## 技术与目录

React 19、TypeScript、Vite、CSS，Vitest 与 Playwright。计算层不导入 React 或浏览器存储。所有内容在浏览器执行，无服务端、模型请求和第三方统计。

|位置|职责|
|---|---|
|src/knowledge/tradition.ts|来源、规则、六宫、八卦、六十四卦、五行判断|
|src/knowledge/practical.ts|九类物品、六种场景与关键词|
|src/engines/calendar.ts|固定 UTC+8、农历与时辰|
|src/engines/xiaoliuren.ts、meihua.ts|三段顺数与卦象推演|
|src/engines/practical.ts、index.ts|生活线索排查与结果组装|
|src/services/local.ts、card.ts|本地存储适配器、反馈白名单、分享图|
|src/main.tsx、Form.tsx、Result.tsx、Art.tsx、style.css|导航、记录、表单、结果、图形、响应式样式|
|public、scripts、tests、docs、.github/workflows|本地资源、单文件工具、测试、实拍与工作流|

### 引擎调用

```ts
import { cast } from './src/engines'
const result = cast(
  { name: '银色耳机', kind: '耳机', place: '图书馆', scene: '办公学习',
    seen: '', missing: '', note: '换包' },
  '2025-01-29T14:30',
  [3,5,5]
)
console.log(result.x.palace.name, result.m.base.name, result.tasks)
```

省略第三参走时间法。时间为北京时间 YYYY-MM-DDTHH:mm。cast 返回规则版本与快照，记录 ID 在存储层生成，不参与推演。规则变更需更新版本号、说明、验算样例及历史兼容策略。详见 [SOURCES.md](SOURCES.md)。

## 隐私与限制

- LocalStorage 键 xunwu.v1 保存完整记录，含原始文字。未加密，同源其他页面可能读取，请勿输入密码、详细住址或证件号。共享设备用后清空，敏感场景建议使用独立域名。浏览器禁用存储、超限时会显示警告。清理站点、无痕窗口关闭、迁移域名或更换浏览器可能丢失记录。多标签同时编辑有覆盖风险。
- 匿名导出只包含有反馈的条目，保留结果、对照、用时区间、有用建议数及是否参考两套术数。无原始位置、物品名、时间戳、备注、报数、标识或文字建议。不会上传。它不能恢复历史，也不能代表抽样调查。PNG 仅绘制固定标题、卦象结果、类象与说明。
- 浏览器访问站点会向静态主机请求资源，点击出处会访问外部网站。应用不发送寻物输入。设备时钟需准确，日期控件显示形式受系统语言影响。仅支持简体中文，未验证每款内置浏览器。
- 术数仅供传统文化体验，没有经过科学验证的定位或预测能力。不保证找回、不指认他人。现实建议为固定规则和有限关键词，不会追踪设备或代替挂失、报警和现场核实。

## 后续路线

1. 用独立接口扩展其他术数与小程序展示层，复用纯计算模块。以受控实机测试改进日期与长按保存体验。
2. 如增加账户和云历史，新增异步存储适配器、迁移与删除流程，保留本地选项。匿名反馈另行征得同意，再建立最小化数据库。案例统计标注选择偏差，积累有效样本后再评估现实排查排序。
3. 如引入免费与详细版、单次付费，服务端负责下单、微信或支付宝签名验签、幂等回调与权益检查。私钥和支付判断不得进入静态客户端。首版无这些服务。

## 许可

原创代码按 [MIT](LICENSE) 许可。React、React DOM、Scheduler、lunar-javascript、Lucide、Ma Shan Zheng 及其上游许可见 [NOTICE](public/NOTICE.txt)。题字为 Fontsource 分发的马善政字体原始 113、118 两个 WOFF2 分片，适用 SIL OFL 1.1。山水背景为本项目生成的 AI 插画，随项目提供使用和再分发，在可授权范围内按 MIT 使用，不主张独占。图标与鸟群另有自绘 SVG。古籍、各站整理文字及网页保留各自权利，项目许可不覆盖第三方原站。
