# Hello Masami

Masami 的独立个人博客：匹克球爱好者笔记，简体中文、日文、英文、越南语四个完整版本。

生产地址：https://hellomasami.com  
代码仓库仍为 `christianzhao666-stack/hello-tiki`。

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:4321/ 会跳到 `/zh-cn/`。

```bash
npm run build
npm run preview
```

Cloudflare Pages 项目名：`hellomasami`。构建命令：`npm run build`，输出目录：`dist`，Node.js 22。

## 语言与内容

- 地址前缀：`/zh-cn/`、`/ja/`、`/en/`、`/vi/`
- 日志在 `src/content/journal/{zh-cn,ja,en,vi}/`，用同一个 `translationKey` 和英文 `slug` 对应
- 规则漫画文案：`src/data/rules-comic.json`
- 网球转匹克漫画文案：`src/data/tennis-comic.json`
- 界面文案：`src/i18n/ui.ts`

## 还没有做的

- 邮件订阅后台（联系页是演示表单）
- 自己的 YouTube 视频（视频页暂为精选的协会入门片）

## Editions (languages)

| Path | Edition | Notes |
| --- | --- | --- |
| `/zh-cn/` | 简体中文 (default) | Source of truth for Chinese copy (`src/i18n/zh.ts`, `src/content/journal/zh-cn/`, `zh-cn` keys in `src/data/*.json`). Videos are Bilibili (`bilibili` field in `src/data/videos.json`); no Google-hosted assets. |
| `/ja/`, `/en/` | 日本語, English | Videos are YouTube. |
| `/vi/` | Tiếng Việt | Hand-written translation (`vi` keys in `src/i18n/ui.ts` and `src/data/*.json`, `src/content/journal/vi/`). Videos are YouTube. Fonts: Nunito + Baloo 2 (Vietnamese subsets). |

The Traditional Chinese edition (`/zh-hant/`) was retired on 2026-12-04 and replaced by Vietnamese. `/zh-hant/*` and the older `/zh/*` 301-redirect to `/zh-cn/*`, and `/` goes to `/zh-cn/` (`public/_redirects`). `tools/make_zh_hant.py` is kept for reference only and does nothing unless run with `--force`.

### Standalone mainland-China build

```
SITE_URL=https://your-cn-domain.example npm run build:cn
```

Output: `dist-cn/` (only the Simplified edition, flattened to the site root, with `/zh-cn/` rewritten to `/`; no Google Fonts, no YouTube). Serve it as a static site.

### Journal illustrations

Diary entries may list optional figures in frontmatter (`figures: [{ id, src, alt, caption? }]`), with a matching `<div data-journal-figure="id"></div>` slot in the body. The slot renders only if the file exists under `public/`; otherwise it is omitted, so missing art never shows as a broken image.

美工 drops drawings in `/workspace/hellotiki/journal/<slug>/` as `<slot>.*` and `<slot>@2x.*` (for example `net.jpg`). Then run `python3 tools/optimize_art.py`, which writes webp/jpeg into `public/images/journal/<slug>/`. Do not copy reviewed-pending art into `public/` until it has been approved.
