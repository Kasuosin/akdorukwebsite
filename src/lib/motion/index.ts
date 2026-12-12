/**
 * Hareket katmanı: GSAP ve ScrollTrigger tek yerden kurulur.
 * Bileşenler GSAP'i doğrudan içe aktarmaz; sahnelerini buradan kaydeder.
 * Böylece reduced-motion ve mobil davranışı tek noktadan yönetilir.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function setupMotion() {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export const media = {
  /** Kullanıcı hareketi azaltmak istemiyor. */
  motionOk: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 64rem)',
  mobile: '(max-width: 63.999rem)',
} as const;

export interface SceneContext {
  gsap: typeof gsap;
  ScrollTrigger: typeof ScrollTrigger;
  isDesktop: boolean;
}

/**
 * Bir sahne kaydeder. Sahne yalnızca hareket serbestken kurulur;
 * reduced-motion açıksa hiçbir şey kurulmaz ve içerik son hâliyle görünür.
 * Medya koşulları değişince GSAP sahneyi otomatik olarak geri alır.
 */
export function registerScene(build: (ctx: SceneContext) => void | (() => void)) {
  const { gsap, ScrollTrigger } = setupMotion();
  const mm = gsap.matchMedia();

  mm.add({ motionOk: media.motionOk, desktop: media.desktop }, (context) => {
    if (!context.conditions?.motionOk) return;
    return build({ gsap, ScrollTrigger, isDesktop: Boolean(context.conditions.desktop) });
  });

  return mm;
}

/** Görseller ve fontlar yüklendikten sonra pin ölçülerini yeniden hesaplar. */
export function refreshAfterLoad() {
  const { ScrollTrigger } = setupMotion();
  const refresh = () => ScrollTrigger.refresh();
  if (document.readyState === 'complete') refresh();
  else window.addEventListener('load', refresh, { once: true });
  document.fonts?.ready.then(refresh);
}
