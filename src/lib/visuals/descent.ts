/**
 * İniş manzarası üretici: yukarıdan aşağı üst üste binen, giderek koyulaşan sırtlar
 * ve hepsinin önünden kıvrılarak inen dere. Yayla yeşilinden derin su tonuna geçer.
 * Derleme sırasında çalışır; tarayıcıya hazır SVG yolları gider.
 */
import { VIEW_W, noise1d, ridge, type RidgeLayer } from './plateau';

/** Dikey görüntü: genişlik yayla sahnesiyle aynı, yükseklik inişin uzunluğu. */
export const DESCENT_H = 2800;

/** Yayla yeşilinden derin suya: Kaynak sahnesinin en yakın sırtının rengiyle başlar. */
const TONES = [
  '#2f4639',
  '#29423a',
  '#233d3a',
  '#1c393b',
  '#16363c',
  '#11333d',
  '#0e3440',
  '#0b2c37',
  '#082129',
];

/** İki hex renk arasında doğrusal geçiş. */
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** Ton listesinde t (0–1) konumundaki renk. */
function toneAt(t: number) {
  const pos = t * (TONES.length - 1);
  const i = Math.min(Math.floor(pos), TONES.length - 2);
  return mix(TONES[i]!, TONES[i + 1]!, pos - i);
}

const LAYER_COUNT = 16;

export function descentLayers(seed = 1200): RidgeLayer[] {
  return Array.from({ length: LAYER_COUNT }, (_, i) => {
    const t = i / (LAYER_COUNT - 1);
    return ridge({
      // Üstte sık ve hareketli sırtlar, aşağı indikçe seyrek ve sakin: dağdan vadiye.
      base: 90 + Math.pow(t, 1.2) * (DESCENT_H - 300),
      amp: 110 - t * 75,
      freq: 0.0035 + t * 0.003,
      color: toneAt(t),
      depth: t,
      seed: seed + i * 131,
      bottom: DESCENT_H + 160,
    });
  });
}

/** Görüntünün üstünden altına kıvrılarak inen dere; Kaynak sahnesindeki derenin bittiği yerden başlar. */
export function descentStream(startX = 990, seed = 21) {
  const n = noise1d(seed);
  const steps = 140;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = -20 + (DESCENT_H + 40) * t;
    const x =
      startX + Math.sin(t * 9.5) * (60 + 70 * t) + Math.sin(t * 23) * 14 + n(t * 10) * 50 - 80 * t;
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return points.join(' ');
}

export { VIEW_W };
