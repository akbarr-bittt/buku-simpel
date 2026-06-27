/**
 * Formats a number as Indonesian Rupiah (e.g., Rp 15.000.000)
 */
export function formatRupiah(value: number): string {
  if (value === undefined || value === null || isNaN(value)) return 'Rp 0';
  
  // Format with dot separator for thousands, no decimal places since Rupiah is generally integer-based
  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  
  return formatter.format(value).replace(/\s/g, ' ');
}

/**
 * Formats a number compactly into Rupiah (e.g., Rp 10 jt, Rp 500 rb)
 */
export function formatRupiahCompact(value: number): string {
  if (value === undefined || value === null || isNaN(value)) return 'Rp 0';
  if (value === 0) return 'Rp 0';

  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (absValue >= 1_000_000_000) {
    const val = absValue / 1_000_000_000;
    return `${sign}Rp ${Number(val.toFixed(1).replace(/\.0$/, ''))} M`;
  }
  if (absValue >= 1_000_000) {
    const val = absValue / 1_000_000;
    return `${sign}Rp ${Number(val.toFixed(1).replace(/\.0$/, ''))} jt`;
  }
  if (absValue >= 1_000) {
    const val = absValue / 1_000;
    return `${sign}Rp ${Number(val.toFixed(1).replace(/\.0$/, ''))} rb`;
  }
  return `${sign}Rp ${absValue}`;
}

/**
 * Formats a raw number string with thousands separators as the user types
 */
export function formatNumberWithDots(valStr: string): string {
  // Clear non-digits
  const clean = valStr.replace(/\D/g, '');
  if (!clean) return '';
  return new Intl.NumberFormat('id-ID').format(parseInt(clean, 10));
}

/**
 * Parses virtual rupiah string (dots etc) back to raw number
 */
export function parseDotsToNumber(valStr: string): number {
  const clean = valStr.replace(/\D/g, '');
  if (!clean) return 0;
  return parseInt(clean, 10);
}

/**
 * Formats date into readable Indonesian format
 */
export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch (error) {
    return dateStr;
  }
}

/**
 * Helper to get short date (e.g., Senin, 22 Jan)
 */
export function formatIndonesianShortDate(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
    }).format(date);
  } catch (error) {
    return dateStr;
  }
}
