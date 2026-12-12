// @ts-check
import { defineConfig } from 'astro/config';

// İlk sürüm yalnızca Türkçe, tamamen statik çıktı.
export default defineConfig({
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'directory',
  },
  devToolbar: {
    enabled: false,
  },
});
