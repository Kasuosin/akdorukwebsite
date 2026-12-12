/**
 * Sitede hangi sayfaların var olduğunu derleme sırasında bilir.
 * Bağlantılar yalnızca hedef sayfa oluşturulduysa gösterilir; kırık bağlantı oluşmaz.
 */
const pages = import.meta.glob('/src/pages/**/*.astro');

/** "/urunler/cam-sise" → src/pages/urunler/cam-sise.astro ya da .../cam-sise/index.astro var mı? */
export function pageExists(route: string): boolean {
  const clean = route.replace(/[#?].*$/, '').replace(/\/$/, '') || '/';
  if (clean === '/') return '/src/pages/index.astro' in pages;
  return `/src/pages${clean}.astro` in pages || `/src/pages${clean}/index.astro` in pages;
}

/** Sayfa varsa yolu, yoksa undefined döner. */
export function linkIfExists(route: string): string | undefined {
  return pageExists(route) ? route : undefined;
}
