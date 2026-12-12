/**
 * Ekrandaki bir noktanın altındaki bölümün tonu: "deep", "yayla" ya da açık zemin için undefined.
 * Üst menü ve rakım göstergesi kendi renklerini buna göre ayarlar.
 *
 * `exclude`: ölçümü yapan öğenin kendisi (ör. üst menü); onun içindeki öğeler atlanır.
 */
export function toneAt(x: number, y: number, exclude?: Element): string | undefined {
  for (const el of document.elementsFromPoint(x, y)) {
    if (exclude?.contains(el)) continue;
    const toned = el.closest<HTMLElement>('[data-tone]');
    if (toned && exclude?.contains(toned)) continue;
    return toned?.dataset.tone;
  }
  return undefined;
}

/** Öğenin data-tone niteliğini verilen tona eşitler; açık zemin için niteliği kaldırır. */
export function applyTone(el: HTMLElement, tone: string | undefined) {
  if (el.dataset.tone === tone) return;
  if (tone) el.dataset.tone = tone;
  else delete el.dataset.tone;
}
