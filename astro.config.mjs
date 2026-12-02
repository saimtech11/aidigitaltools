import './scripts/env.mjs';
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL || 'https://aidigitaltools.pk';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      cssCodeSplit: false,
    },
  },
});
