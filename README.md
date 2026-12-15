# blogs

个人博客。Astro 静态站，推到 `main` 后由 GitHub Actions 发布到 GitHub Pages。

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # 类型和组件参数检查
npm run build
```

## 目录

```
src/posts/<分类>/<文章>/
  zh.mdx  ja.mdx  en.mdx   每种语言一个文件，有哪个就发布哪个
  img/                     插图，三种语言共用
  parts/                   只属于这篇文章的动画
  code/                    文章里的数字由这里的代码跑出来，包括曲线图的 CSV
src/components/            所有文章共用的组件
src/styles/                样式
src/i18n/                  界面文字、分类名、角色译名
```

地址由目录决定：`web/multi-tab-login/zh.mdx` 是 `/web/multi-tab-login/`，日文和英文在前面加 `/ja`、`/en`。
新分类只要建一个目录，再到 `src/i18n/` 三个文件的 `categories` 里加上名字。

## 加一种语言

1. 复制同目录的 `zh.mdx`，改名为 `ja.mdx` 或 `en.mdx`。
2. 翻译这些内容：
   - 开头的 `title`、`description`、`kicker`、`lede`、`context`、`cover`，以及 `toc` 里的 `label`
   - 正文、代码里的注释、代码块的 `title="…"`
   - 组件参数里的文字：`alt`、`scene`、`tease`、`title`、`badge`、`at`、`labels`、`captions`、`caption`、`heads`、`rows`，以及曲线图的 `label` 和 `series` 里的名字
3. 这些保持原样：`import`、`id`、`icon`、`who`、`tone`、`mark`、`ticket`、`leftStamp`、`rightStamp`，以及文字里的 `[A]` `[B]` `[C]` `[X]` `[Y]`（彩色字母）和 `((会话))`（词后面的小字）。
4. `npm run build`。动画的 `captions` 少一条、`labels` 漏一个都会报错，并指出是哪个页面。

角色名不用翻译，会按语言自动显示。台词里的称呼用游戏原文：

| | 中文 | 日文 | 英文 |
| --- | --- | --- | --- |
| 西格莉卡叫达妮娅 | 娅娅 | ニーヤちゃん | Nia |
| 达妮娅叫西格莉卡 | 西西 | シーちゃん | Siggy |

泳道图和动画里的框比较窄，英文尽量用短词。

## 调样式

先看 `src/styles/tokens.css`：颜色、字体、字号、行距、正文宽度都在这里，深色和浅色写在同一行。其余按用途分：

| 文件 | 管什么 |
| --- | --- |
| `base.css` | 全站基础 |
| `site.css` | 页头、首页、分类页 |
| `article.css` | 文章开头、目录、正文、表格、代码、时间线、卡片 |
| `skit.css` | 插图小剧场 |
| `lanes.css` | 泳道图 |
| `stepper.css` | 循环小动画的外框、方框、箭头 |
| `chart.css` | 曲线图 |
| 文章的 `parts/scenes.css` | 那篇文章里每段动画的画面 |

## 写文章用的组件

```mdx
<H2 id="what" icon="chat">小标题</H2>          图标见 src/lib/icons.ts
<Term aka="会话固定">session fixation</Term>   术语首次出现，小字是另一种叫法
<Note>提醒</Note>
<Timeline><Event at="16:25" icon="key" tone="good">…</Event></Timeline>
<Cards><Card icon="check" title="…" badge="…">…</Card></Cards>

<Skit img={what} alt="…" title="…" tease="收起时露出的一句" scene="场景">   加 aside 标成番外
<Say who="sig">
- 一行一个气泡
</Say>
</Skit>
```

`<Lanes>` 的写法见 `src/components/Lanes.astro` 开头的说明，循环动画见 `Stepper.astro`。

### 公式

`$…$` 写在行内，`$$…$$` 单独成行，用 LaTeX 语法，构建时由 KaTeX 渲染。正文、小剧场、表格里都能用，标题等组件参数里不行。

- 写美元金额时用 `\$5`，否则会被当成公式。
- 公式里的中文放进 `\text{…}`，标点用半角。
- 手机上长公式只能左右滑动，尽量用 `\begin{aligned}` 拆成几行。
- 公式写错会让构建失败，并指出位置。

### 曲线图

数据用 CSV，一行一个点，由 `code/` 里的代码写出来，直接导入：

```mdx
import LineChart from '../../../components/LineChart.astro';
import curve from './code/curve.csv?raw';

<LineChart
  title="图想说明的结论"
  csv={curve}
  x={{ col: 'step', label: '训练步数' }}
  y={{ col: 'reward', label: '平均奖励', band: ['lo', 'hi'] }}
  by="run"
  series={{ a: '方法甲', b: '方法乙' }}
  refs={[{ y: 1, label: '满分 1' }]}
  caption="任务、规模、种子数，阴影代表什么"
/>
```

- `col` 是 CSV 的列名。`by` 是区分各条线的列，`series` 把那一列的值对应到显示的名字；只有一条线时两个都不写。
- `band` 是阴影的上下界，`refs` 是水平虚线，都可以不写。
- 对数轴加 `scale: 'log2'` 或 `'log10'`，固定范围加 `domain: [0, 1]`。
- 颜色按 `series` 的顺序分配。同一个方法在几张图里顺序不同时，写成 `{ label: '方法乙', color: 2 }` 固定颜色。
- 最多 6 条线，每条最多 500 个点。重复实验先在代码里汇总，空单元格会断开线。
- 列名写错、数据不是数字等问题会让构建失败。

## 域名

发布流程会向 Pages 询问当前地址，所以 `gliese129.github.io/blogs/` 和自定义域名都能用，不用改代码。换域名时：

1. DNS 加一条 `CNAME`：`blogs` → `gliese129.github.io`（在 Cloudflare 上先关掉代理，证书签发后再决定开不开）。
2. 仓库 Settings → Pages → Custom domain 填 `blogs.isctcomp.app`。
3. 重新运行一次 Deploy。
