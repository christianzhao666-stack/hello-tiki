# Hello Masami

Masami 的独立个人博客：匹克球爱好者笔记，中文、日文、英文三个完整版本。

生产地址：https://hellomasami.pages.dev  
代码仓库仍为 `christianzhao666-stack/hello-tiki`。

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:4321/ 会跳到 `/zh-hant/`。

```bash
npm run build
npm run preview
```

Cloudflare Pages 项目名：`hellomasami`。构建命令：`npm run build`，输出目录：`dist`，Node.js 22。

## 语言与内容

- 地址前缀：`/zh-hant/`、`/zh-cn/`、`/ja/`、`/en/`
- 日志在 `src/content/journal/{zh-hant,zh-cn,ja,en}/`，用同一个 `translationKey` 和英文 `slug` 对应
- 规则漫画文案：`src/data/rules-comic.json`
- 网球转匹克漫画文案：`src/data/tennis-comic.json`
- 界面文案：`src/i18n/ui.ts`

## 还没有做的

- 邮件订阅后台（联系页是演示表单）
- 自己的 YouTube 视频（视频页暂为精选的协会入门片）

## Editions (languages)

| Path | Edition | Notes |
| --- | --- | --- |
| `/zh-hant/` | 繁體中文 (default) | Generated from the Simplified source with OpenCC `s2twp` (`python tools/make_zh_hant.py`, needs `opencc-python-reimplemented`). Videos are YouTube. |
| `/zh-cn/` | 简体中文 | Source of truth for Chinese copy (`src/i18n/zh.ts`, `src/content/journal/zh-cn/`, `zh-cn` keys in `src/data/*.json`). Videos are Bilibili (`bilibili` field in `src/data/videos.json`); no Google-hosted assets. |
| `/ja/`, `/en/` | 日本語, English | Unchanged. |

`/zh/*` (the old Simplified URLs) 301-redirects to `/zh-hant/*` via `public/_redirects`.

Edit Simplified text first, then re-run `tools/make_zh_hant.py` to refresh Traditional.

### Standalone mainland-China build

```
SITE_URL=https://your-cn-domain.example npm run build:cn
```

Output: `dist-cn/` (only the Simplified edition, flattened to the site root, with `/zh-cn/` rewritten to `/`; no Google Fonts, no YouTube). Serve it as a static site.

### Journal illustrations

Diary entries may list optional figures in frontmatter (`figures: [{ id, src, alt }]`), with a matching `<div data-journal-figure="id"></div>` slot in the body. The slot renders only if the file exists under `public/`; otherwise it is omitted, so missing art never shows as a broken image.

For the aggressive-dink entry, drop the three drawings (lower-body loading, paddle-down U path, placement targets) in `/workspace/hellotiki/journal/aggressive-dink/` as `power.*`, `spin.*`, and `placement.*`, then run `python3 tools/optimize_art.py`. That writes webp/jpeg into `public/images/journal/aggressive-dink/`.
