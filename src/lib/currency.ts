// SAMPLE RATES. Replace with a daily rates feed before launch.
// Units of each currency per 1 USD.
export const RATES_PER_USD: Record<string, number> = {
  USD: 1,
  EUR: 0.86,
  GBP: 0.75,
  CAD: 1.38,
  AUD: 1.52,
  JPY: 150,
};

export const CURRENCIES = Object.keys(RATES_PER_USD);

export function convert(amount: number, from: string, to: string): number {
  if (from === to) return amount;
  const usd = amount / (RATES_PER_USD[from] ?? 1);
  return usd * (RATES_PER_USD[to] ?? 1);
}

export function formatMoney(amount: number, currency: string, opts: { exact?: boolean } = {}): string {
  const rounded = opts.exact ? amount : amount >= 20 ? Math.round(amount / 5) * 5 : Math.round(amount * 10) / 10;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: rounded < 20 && !Number.isInteger(rounded) ? 2 : 0,
  }).format(rounded);
}
