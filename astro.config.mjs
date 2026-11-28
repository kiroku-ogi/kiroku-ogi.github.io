// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypePlaceholder from './src/lib/rehype-placeholder.mjs';

// 公開URLは環境変数で切り替える（GitHub Actions が自動で設定）。
// 独自ドメインを使う場合は SITE_URL=https://example.com 、BASE_PATH=/ にする。
const site = process.env.SITE_URL || 'https://example.com';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    rehypePlugins: [rehypePlaceholder],
    shikiConfig: { theme: 'github-dark-dimmed' },
  },
});
