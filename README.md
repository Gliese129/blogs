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
   - 组件参数里的文字：`alt`、`scene`、`tease`、`title`、`badge`、`at`、`labels`、`captions`、`caption`、`heads`、`rows`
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

## 域名

发布流程会向 Pages 询问当前地址，所以 `gliese129.github.io/blogs/` 和自定义域名都能用，不用改代码。换域名时：

1. DNS 加一条 `CNAME`：`blogs` → `gliese129.github.io`（在 Cloudflare 上先关掉代理，证书签发后再决定开不开）。
2. 仓库 Settings → Pages → Custom domain 填 `blogs.isctcomp.app`。
3. 重新运行一次 Deploy。
