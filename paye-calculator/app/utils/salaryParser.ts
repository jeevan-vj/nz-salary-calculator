const MAX_AMOUNT = 10_000_000;

/**
 * Reads a typed amount such as "70000", "$70,000", "70k" or "23.95".
 * Cents are kept: they matter for hourly rates.
 * Returns null when the text is not a sensible positive amount.
 */
export function parseAmount(input: string): number | null {
  const text = input.replace(/[$,\s]/g, '').toLowerCase();
  if (!/^(\d+\.?\d*|\.\d+)k?$/.test(text)) return null;
  const value = parseFloat(text) * (text.endsWith('k') ? 1000 : 1);
  return value > 0 && value <= MAX_AMOUNT ? value : null;
}
