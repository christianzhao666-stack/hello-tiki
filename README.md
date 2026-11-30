# Hello Masami

Chris 的独立个人博客：匹克球爱好者笔记，中文、日文、英文三个完整版本。站上的原创形象叫 Tiki。

生产地址：https://hellomasami.pages.dev  
代码仓库仍为 `christianzhao666-stack/hello-tiki`。

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:4321/ 会跳到 `/zh/`。

```bash
npm run build
npm run preview
```

Cloudflare Pages 项目名：`hellomasami`。构建命令：`npm run build`，输出目录：`dist`，Node.js 22。

## 语言与内容

- 地址前缀：`/zh/`、`/ja/`、`/en/`
- 日志在 `src/content/journal/{zh,ja,en}/`，用同一个 `translationKey` 和英文 `slug` 对应
- 规则漫画文案：`src/data/rules-comic.json`
- 网球转匹克漫画文案：`src/data/tennis-comic.json`
- 界面文案：`src/i18n/ui.ts`

## 还没有做的

- 邮件订阅后台（联系页是演示表单）
- 自己的 YouTube 视频（视频页暂为精选的协会入门片）
