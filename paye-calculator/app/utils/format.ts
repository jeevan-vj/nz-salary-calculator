/** $1,234 or, with cents, $1,234.50 */
export function money(value: number, cents = false): string {
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(value);
}

/** 0.175 -> "17.5%" */
export function percent(fraction: number, maxDigits = 2): string {
  return `${Number((fraction * 100).toFixed(maxDigits))}%`;
}

export interface BandRow {
  from: number;
  upTo: number;
  rate: number;
  label: string;
}

/** Turns tax bands into rows with a readable range, e.g. "$15,601 – $53,500". */
export function describeBands(bands: { upTo: number; rate: number }[]): BandRow[] {
  return bands.map((band, i) => {
    const from = i === 0 ? 0 : bands[i - 1].upTo;
    const start = i === 0 ? '$0' : money(from + 1);
    return {
      from,
      upTo: band.upTo,
      rate: band.rate,
      label: band.upTo === Infinity ? `${start} and over` : `${start} – ${money(band.upTo)}`,
    };
  });
}
