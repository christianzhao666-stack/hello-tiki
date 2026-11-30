// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hellomasami.pages.dev',
  trailingSlash: 'always',
  i18n: {
    locales: ['zh', 'ja', 'en'],
    defaultLocale: 'zh',
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: true,
    },
  },
});
