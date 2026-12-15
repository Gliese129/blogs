// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkCjkFriendly from 'remark-cjk-friendly';

// The deploy workflow passes --site and --base, so the same source works at
// gliese129.github.io/blogs/ and at a custom domain.
export default defineConfig({
  site: 'https://blogs.isctcomp.app',
  build: { format: 'directory' },
  integrations: [
    mdx(),
    sitemap({ i18n: { defaultLocale: 'zh', locales: { zh: 'zh-Hans', ja: 'ja', en: 'en' } } }),
  ],
  markdown: {
    // Lets **bold。** be followed directly by Chinese or Japanese text.
    processor: unified({ remarkPlugins: [remarkCjkFriendly] }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      // ```js title="…" reaches components/CodeBlock.astro as data-title.
      transformers: [
        {
          pre(node) {
            const title = this.options.meta?.__raw?.match(/title="([^"]+)"/)?.[1];
            if (title) node.properties['data-title'] = title;
          },
        },
      ],
    },
  },
});
