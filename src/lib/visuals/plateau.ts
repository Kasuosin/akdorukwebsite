/**
 * Yayla manzarası üretici: tohumlu gürültüyle sırt çizgileri ve dere yolu.
 * Derleme sırasında çalışır; tarayıcıya yalnızca hazır SVG yolları gider (sıfır JS maliyeti).
 */

export const VIEW_W = 1600;
export const VIEW_H = 900;

/** Tekrarlanabilir rastgele sayı üreteci (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tek boyutlu, yumuşak değer gürültüsü. */
export function noise1d(seed: number) {
  const rand = rng(seed);
  const table = Array.from({ length: 256 }, () => rand() * 2 - 1);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = table[i & 255]!;
    const b = table[(i + 1) & 255]!;
    return a + (b - a) * smooth(f);
  };
}

export function fbm(n: (x: number) => number, x: number, octaves = 4) {
  let sum = 0;
  let amp = 0.6;
  let freq = 1;
  for (let o = 0; o < octaves; o++) {
    sum += n(x * freq) * amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum;
}

export interface RidgeLayer {
  path: string;
  color: string;
  /** Parallax derinliği: 0 en uzak, 1 en yakın. */
  depth: number;
  /** Sırt yüksekliği fonksiyonu; dere yolunu sırta oturtmak için. */
  heightAt: (x: number) => number;
}

export interface RidgeSpec {
  base: number;
  amp: number;
  freq: number;
  color: string;
  depth: number;
  seed: number;
  /** Dolgunun indiği alt sınır; varsayılan görüntünün biraz altı. */
  bottom?: number;
}

const STEP = 10;

export function ridge({ base, amp, freq, color, depth, seed, bottom = VIEW_H + 120 }: RidgeSpec): RidgeLayer {
  const n = noise1d(seed);
  const heightAt = (x: number) => base + fbm(n, x * freq) * amp;
  // Parallax kayması kenarda boşluk açmasın diye görünür alanın biraz dışına taşar.
  const points: string[] = [];
  for (let x = -40; x <= VIEW_W + 40; x += STEP) {
    points.push(`${x},${heightAt(x).toFixed(1)}`);
  }
  return {
    path: `M-40,${bottom} L${points.join(' L')} L${VIEW_W + 40},${bottom} Z`,
    color,
    depth,
    heightAt,
  };
}

/**
 * Uzaktan yakına beş sırt. Renkler havanın derinliğiyle Buz'dan Yayla'ya koyulaşır.
 * Sırtlar görüntünün alt yarısında kalır; üst kısım metne ayrılmış gökyüzüdür.
 */
export function plateauLayers(seed = 1600): RidgeLayer[] {
  const specs: Omit<RidgeSpec, 'seed'>[] = [
    { base: 520, amp: 70, freq: 0.0035, color: '#bccdcd', depth: 0 },
    { base: 585, amp: 75, freq: 0.0046, color: '#98aea8', depth: 0.25 },
    { base: 655, amp: 62, freq: 0.0058, color: '#6f897c', depth: 0.5 },
    { base: 725, amp: 52, freq: 0.0072, color: '#4c6756', depth: 0.75 },
    { base: 810, amp: 40, freq: 0.0094, color: '#2f4639', depth: 1 },
  ];
  return specs.map((s, i) => ridge({ ...s, seed: seed + i * 97 }));
}

/**
 * Kaynaktan aşağı kıvrılarak inen dere.
 * Bir sırtın üzerinden başlar, görüntünün altına kadar iner.
 */
export function streamPath(source: RidgeLayer, startX = 1080, seed = 7) {
  const n = noise1d(seed);
  const startY = source.heightAt(startX) + 6;
  const points: [number, number][] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = startY + (VIEW_H + 20 - startY) * t;
    // Aşağı indikçe kıvrımlar genişler: perspektif hissi.
    const x = startX - 140 * t + Math.sin(t * 7.5) * (8 + 46 * t) + n(t * 6) * 18 * t;
    points.push([x, y]);
  }
  const d = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');
  return { d, start: { x: startX, y: startY } };
}
