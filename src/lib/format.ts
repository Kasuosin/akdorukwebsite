/** Türkçe tarih: "2026-07-02" → "2 Temmuz 2026". */
const dateFormat = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`));
}

const monthFormat = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Kısmi tarih: "2009" → "2009", "2013-05" → "Mayıs 2013", "2021-06-23" → "23 Haziran 2021". */
export function formatPartialDate(value: string): string {
  if (/^\d{4}$/.test(value)) return value;
  if (/^\d{4}-\d{2}$/.test(value)) return monthFormat.format(new Date(`${value}-01T00:00:00Z`));
  return formatDate(value);
}

/** Belge türü: görüntüleyici PDF'i ve görseli farklı gösterir. */
export function documentKind(path: string): 'pdf' | 'image' {
  return path.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image';
}

/** ["330 ml", "750 ml"] → "330 ml ve 750 ml"; ["a", "b", "c"] → "a, b ve c". */
export function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} ve ${items.at(-1)}`;
}
