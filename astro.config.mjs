// @ts-check
import { defineConfig } from 'astro/config';

// CN_STANDALONE=1 builds only the Simplified (zh-cn) edition into ./dist-cn for a mainland-hosted domain.
// Use `npm run build:cn` (tools/build-cn.mjs), which also flattens /zh-cn/ to the site root.
const cn = process.env.CN_STANDALONE === '1';

export default defineConfig({
  site: cn ? (process.env.SITE_URL ?? 'https://cn.example.com') : 'https://hellomasami.pages.dev',
  outDir: cn ? './dist-cn' : './dist',
  trailingSlash: 'always',
  i18n: {
    locales: cn ? ['zh-cn'] : ['zh-hant', 'zh-cn', 'ja', 'en'],
    defaultLocale: cn ? 'zh-cn' : 'zh-hant',
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: true,
    },
  },
});
